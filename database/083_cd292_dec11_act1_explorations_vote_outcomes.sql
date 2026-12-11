-- CD-292 (Teacher report of 2026-12-11, decisions recorded in CD-291). Additive;
-- nothing historical is rewritten and no existing rule of any vote is changed.
--   1. ACT1: after the locked first choice a player may examine her remaining
--      clues. The first choice and its timing stay the recorded first choice;
--      later examinations are stored separately and exported.
--   2. ACT6/7/8: the player state now reports earlier rounds of the same vote, so
--      the approved no-majority text can be shown; the locked vote carries its
--      player-facing label instead of the internal id.
--   3. ACT2/ACT5/ACT8: the player state reports whether a result came from the
--      players or from the system fallback / an unanimous first choice, so the
--      page no longer presents a system decision as a team decision.
-- Apply only after CA audit and a separate Teacher production decision.
begin;

-- 1. ACT1 further examinations -------------------------------------------------
create table public.s3b_act1_explorations(
  run_id uuid not null references public.game_runs(run_id),
  player_id uuid not null references public.s1_room_players(player_id),
  choice_id text not null,
  exploration_no int not null check(exploration_no between 2 and 4),
  explored_at timestamptz not null default now(),
  primary key(run_id,player_id,choice_id),
  unique(run_id,player_id,exploration_no)
);
alter table public.s3b_act1_explorations enable row level security;
revoke all on table public.s3b_act1_explorations from public,anon,authenticated;

create function public.s3b_explore_act1_more(p_room_code text,p_session_token text,p_choice_id text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  room text:=upper(trim(p_room_code));
  player public.s1_room_players%rowtype;
  run public.game_runs%rowtype;
  progress public.s3b_player_progress%rowtype;
  n int;
  fact text;
  observation text;
begin
  player:=public.s1_get_player_by_session(room,p_session_token);
  run:=public.s2_get_active_run(room);
  if not exists(select 1 from public.s3_runtime_scene_state where run_id=run.run_id and scene_id='act1_wake_up' and phase_key='private_first_action') then
    raise exception 'ACT 1 choice is out of phase.';
  end if;
  if not((player.role_slot='GAL-A' and p_choice_id in('study_map','check_sound','study_number_note','search_room'))
      or(player.role_slot='GAL-B' and p_choice_id in('read_diary','check_door','check_phone','check_vent'))
      or(player.role_slot='GAL-C' and p_choice_id in('read_notice','study_watch','try_star_key','check_mirror'))) then
    raise exception 'Invalid canonical ACT 1 choice for this role.';
  end if;
  select * into progress from public.s3b_player_progress where run_id=run.run_id and player_id=player.player_id for update;
  if not found or progress.act1_stage<>'consequence' or progress.act1_choice_id is null then
    raise exception 'ACT 1 further examination is unavailable.';
  end if;
  if progress.act1_choice_id=p_choice_id or exists(select 1 from public.s3b_act1_explorations where run_id=run.run_id and player_id=player.player_id and choice_id=p_choice_id) then
    return jsonb_build_object('ok',true,'already_examined',true);
  end if;
  select count(*)+2 into n from public.s3b_act1_explorations where run_id=run.run_id and player_id=player.player_id;
  insert into public.s3b_act1_explorations(run_id,player_id,choice_id,exploration_no) values(run.run_id,player.player_id,p_choice_id,n);
  -- Same knowledge the first choice grants for this option (migration 009).
  fact:=case p_choice_id
    when 'study_map' then 'gitte_map_detail' when 'check_sound' then 'gitte_saw_shadow'
    when 'study_number_note' then 'gitte_knows_star' when 'search_room' then 'gitte_flashlight_found'
    when 'read_diary' then 'anna_knows_snake_rule' when 'check_door' then 'anna_knows_library_passage'
    when 'check_phone' then 'anna_detected_devices' when 'check_vent' then 'anna_heard_vent_movement'
    when 'read_notice' then 'linda_knows_tower_reason' when 'study_watch' then 'linda_knows_watch_message'
    when 'try_star_key' then 'linda_tested_star_key' else 'linda_knows_warm_air_warning' end;
  insert into public.s3b_player_facts values(run.run_id,player.player_id,fact,now()) on conflict do nothing;
  observation:=case p_choice_id when 'check_sound' then 'corridor_shadow' when 'check_vent' then 'warm_vent_movement' when 'check_mirror' then 'warm_air_warning' end;
  if observation is not null then perform public.s3_record_observation(run.run_id,player.player_id,observation,'act1_wake_up');end if;
  return jsonb_build_object('ok',true,'exploration_no',n,'choice_id',p_choice_id);
end$$;
revoke all on function public.s3b_explore_act1_more(text,text,text) from public;
grant execute on function public.s3b_explore_act1_more(text,text,text) to anon,authenticated;

-- 1b + 3a. Player state for ACT1–5: examined clues in order (first choice first),
-- and how the ACT2 meeting vote and the ACT5 route ballot were resolved.
alter function public.s3b_get_player_state(text,text) rename to s3b_get_player_state_pre083;
revoke all on function public.s3b_get_player_state_pre083(text,text) from public,anon,authenticated;
create function public.s3b_get_player_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  result jsonb:=public.s3b_get_player_state_pre083(p_room_code,p_session_token);
  run uuid:=(result->>'run_id')::uuid;
  player uuid;
  examined jsonb;
begin
  if run is null or jsonb_typeof(result->'me')<>'object' then return result;end if;
  player:=(public.s1_get_player_by_session(upper(trim(p_room_code)),p_session_token)).player_id;
  select coalesce(jsonb_agg(x.choice_id order by x.exploration_no),'[]') into examined
  from(select result#>>'{me,act1_choice_id}' as choice_id,1 as exploration_no where result#>>'{me,act1_choice_id}' is not null
       union all select e.choice_id,e.exploration_no from public.s3b_act1_explorations e where e.run_id=run and e.player_id=player)x;
  result:=jsonb_set(result,'{me,act1_examined}',examined,true);
  if jsonb_typeof(result->'flow')='object' then
    result:=jsonb_set(result,'{flow,meeting_resolution_source}',coalesce((select to_jsonb(d.outcome->>'resolution_source') from public.discussion_sessions d
      where d.run_id=run and d.scene_id='act2_first_contact' and d.status='resolved' and coalesce(d.outcome->>'choice_id',d.outcome->>'resolution_id') is not null
      order by d.round_no desc limit 1),'null'::jsonb),true);
    result:=jsonb_set(result,'{flow,route_ballot_resolution_source}',coalesce((select to_jsonb(d.outcome->>'resolution_source') from public.discussion_sessions d
      where d.run_id=run and d.scene_id='act5_route_discussion' and d.status='resolved' and coalesce(d.outcome->>'choice_id',d.outcome->>'resolution_id') is not null
      order by d.round_no desc limit 1),'null'::jsonb),true);
  end if;
  return result;
end$$;
revoke all on function public.s3b_get_player_state(text,text) from public;
grant execute on function public.s3b_get_player_state(text,text) to anon,authenticated;

-- 1c. Both export paths carry the further examinations next to the first choice.
alter function public.s10_export_session_snapshot(text,text,uuid) rename to s10_export_session_snapshot_pre083;
revoke all on function public.s10_export_session_snapshot_pre083(text,text,uuid) from public,anon,authenticated;
create function public.s10_export_session_snapshot(p_room_code text,p_teacher_token text,p_run_id uuid default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare result jsonb:=public.s10_export_session_snapshot_pre083(p_room_code,p_teacher_token,p_run_id);
begin
  return jsonb_set(result,'{json,evidence,act1_additional_explorations}',
    (select coalesce(jsonb_agg(jsonb_build_object('player_id',x.player_id,'role_slot',rp.role_slot,'choice_id',x.choice_id,
        'exploration_no',x.exploration_no,'explored_at',x.explored_at)order by rp.role_slot,x.exploration_no),'[]')
     from public.s3b_act1_explorations x join public.s1_room_players rp using(player_id) where x.run_id=(result->>'run_id')::uuid),true);
end;
$$;
revoke all on function public.s10_export_session_snapshot(text,text,uuid) from public;
grant execute on function public.s10_export_session_snapshot(text,text,uuid) to anon,authenticated;

alter function public.s8_export_session(text,text) rename to s8_export_session_pre083;
revoke all on function public.s8_export_session_pre083(text,text) from public,anon,authenticated;
create function public.s8_export_session(p_room_code text,p_teacher_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare result jsonb:=public.s8_export_session_pre083(p_room_code,p_teacher_token);
begin
  return jsonb_set(result,'{json,evidence,act1_additional_explorations}',
    (select coalesce(jsonb_agg(jsonb_build_object('player_id',x.player_id,'role_slot',rp.role_slot,'choice_id',x.choice_id,
        'exploration_no',x.exploration_no,'explored_at',x.explored_at)order by rp.role_slot,x.exploration_no),'[]')
     from public.s3b_act1_explorations x join public.s1_room_players rp using(player_id) where x.run_id=(result#>>'{json,header,run_id}')::uuid),true);
end;
$$;
revoke all on function public.s8_export_session(text,text) from public;
grant execute on function public.s8_export_session(text,text) to anon,authenticated;

-- 2. ACT6/7/8 discussion state: earlier rounds of the current vote and the label
-- of the player's own locked vote. Shape of vote_history follows ACT2/ACT5
-- (vote_round + outcome.type) so the client uses one rule for every act.
alter function public.s5_get_discussion_state(text,text) rename to s5_get_discussion_state_pre083;
revoke all on function public.s5_get_discussion_state_pre083(text,text) from public,anon,authenticated;
create function public.s5_get_discussion_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  result jsonb:=public.s5_get_discussion_state_pre083(p_room_code,p_session_token);
  sid uuid:=(result#>>'{discussion,discussion_session_id}')::uuid;
  current public.s5_rounds%rowtype;
  history jsonb;
  label text;
begin
  if sid is null then return result;end if;
  select * into current from public.s5_rounds where discussion_session_id=sid;
  if not found then return result;end if;
  select coalesce(jsonb_agg(jsonb_build_object('vote_round',r.vote_round,'outcome',jsonb_build_object(
      'type',case r.resolution_source when 'tie' then 'no_consensus' when 'wrong_majority' then 'wrong_majority' else coalesce(r.resolution_source,'unresolved') end,
      'resolution_source',r.resolution_source))order by r.vote_round),'[]') into history
  from public.s5_rounds r where r.run_id=current.run_id and r.phase_key=current.phase_key and r.vote_round<current.vote_round;
  result:=jsonb_set(result,'{vote_history}',history,true);
  if jsonb_typeof(result->'my_vote')='object' then
    select option->>'label' into label from jsonb_array_elements(coalesce(result#>'{discussion,vote_options}','[]'::jsonb)) option
    where option->>'id'=result#>>'{my_vote,choice_id}' limit 1;
    if label is not null then result:=jsonb_set(result,'{my_vote,choice_label}',to_jsonb(label),true);end if;
  end if;
  return result;
end$$;
revoke all on function public.s5_get_discussion_state(text,text) from public;
grant execute on function public.s5_get_discussion_state(text,text) to anon,authenticated;

-- 3b. ACT8: was the route taken directly from three identical first choices, or
-- decided by the formal vote?
alter function public.s5_get_player_state(text,text) rename to s5_get_player_state_pre083;
revoke all on function public.s5_get_player_state_pre083(text,text) from public,anon,authenticated;
create function public.s5_get_player_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  result jsonb:=public.s5_get_player_state_pre083(p_room_code,p_session_token);
  run uuid:=coalesce(result->>'run_id',result#>>'{state,run_id}')::uuid;
begin
  if run is null or result#>>'{state,route_taken_act8}' is null then return result;end if;
  return jsonb_set(result,'{act8_resolution_source}',to_jsonb(case when exists(
      select 1 from public.s5_rounds r where r.run_id=run and r.phase_key='act8_final_vote')
    then 'player_majority' else 'private_unanimous' end),true);
end$$;
revoke all on function public.s5_get_player_state(text,text) from public;
grant execute on function public.s5_get_player_state(text,text) to anon,authenticated;

commit;
