-- CA-386 (Teacher report of 2026-12-10). Additive; nothing historical is rewritten.
--   1. Library box: elapsed time no longer fills in or resolves the code in any
--      run mode. Players solve it themselves (attempt hints and the Teacher
--      override are unchanged; the explicit AUDIT probe keeps its fallback).
--   2. Pocket sharing: one action shares everything a player has collected with
--      both team-mates. It no longer needs an open discussion or a specific scene;
--      it only needs the party to be reunited in the Library.
--   3. Room reuse: one idempotent Teacher action prepares the most recent run's
--      room for a new game, and a prepared room no longer shows the previous
--      run's ending to players who rejoin.
-- Apply only after CA audit and a separate Teacher production decision.
begin;

-- 1. Library box -------------------------------------------------------------
-- Elapsed time alone no longer changes the puzzle in any run mode. The fallback
-- body of migration 076 is kept only for the explicit AUDIT-run probe
-- s3b_audit_set_puzzle_elapsed (Teacher token, AUDIT runs only), which the
-- automated lifecycle tests use.
create or replace function public.s3b_refresh_puzzle(p_run uuid)
returns void language plpgsql security definer set search_path=public as $$
declare s public.s3b_run_state%rowtype;t int;n int;room text;k text;prefix text;
begin
  if coalesce(current_setting('app.s3b_audit_fallback_probe',true),'')<>'on' then return;end if;
  select * into s from public.s3b_run_state where run_id=p_run for update;
  if not found or s.puzzle_resolved_at is not null or s.puzzle_deadline is null or now()<s.puzzle_deadline then return;end if;
  t:=least(8,4+floor(extract(epoch from(now()-s.puzzle_deadline))/15)::int);
  select room_code into room from public.game_runs where run_id=p_run;
  for n in s.puzzle_hint_stage+1..t loop
    if n<4 then continue;end if;
    k:=case n when 4 then'act03.014'when 5 then'act03.017'when 6 then'act03.018'when 7 then'act03.019'else'act03.020'end;
    prefix:=left('41739',n-3);
    update public.s3b_run_state set puzzle_hint_stage=n,puzzle_locked_prefix=prefix,updated_at=now()where run_id=p_run;
    perform public.s2_log_event(p_run,room,null,'puzzle_fallback_hint',null,jsonb_build_object(
      'hint_stage',n,'locked_prefix',prefix,'text_key',k,'resolution_source','system_fallback','behavior_scoring',false));
  end loop;
  if t=8 then
    update public.s3b_run_state set puzzle_resolved_at=coalesce(puzzle_resolved_at,now()),updated_at=now()where run_id=p_run;
    perform public.s2_log_event(p_run,room,null,'puzzle_resolved_system_fallback',null,jsonb_build_object(
      'resolution_source','system_fallback','behavior_scoring',false,'text_key','act03.015'));
    perform public.s10_enter_library_discovery(p_run);
  end if;
end;
$$;
revoke execute on function public.s3b_refresh_puzzle(uuid) from public,anon,authenticated;

alter function public.s3b_audit_set_puzzle_elapsed(text,text,integer) rename to s3b_audit_set_puzzle_elapsed_pre082;
revoke all on function public.s3b_audit_set_puzzle_elapsed_pre082(text,text,integer) from public,anon,authenticated;
create function public.s3b_audit_set_puzzle_elapsed(p_room_code text,p_teacher_token text,p_elapsed_seconds integer)
returns jsonb language plpgsql security definer set search_path=public as $$
declare result jsonb;
begin
  perform set_config('app.s3b_audit_fallback_probe','on',true);
  result:=public.s3b_audit_set_puzzle_elapsed_pre082(p_room_code,p_teacher_token,p_elapsed_seconds);
  perform set_config('app.s3b_audit_fallback_probe','',true);
  return result;
end;
$$;
revoke all on function public.s3b_audit_set_puzzle_elapsed(text,text,integer) from public;
grant execute on function public.s3b_audit_set_puzzle_elapsed(text,text,integer) to anon,authenticated;

-- 2. Pocket sharing ----------------------------------------------------------
create table if not exists public.s11_shared_observations (
  run_id uuid not null references public.game_runs(run_id),
  received_by uuid not null references public.s1_room_players(player_id),
  shared_by uuid not null references public.s1_room_players(player_id),
  observation_key text not null references public.s3_observation_catalog(observation_key),
  display_text_key text not null,
  shared_at timestamptz not null default now(),
  primary key (run_id,received_by,shared_by,observation_key)
);
alter table public.s11_shared_observations enable row level security;
revoke all on table public.s11_shared_observations from public,anon,authenticated;

create function public.s11_share_pocket_with_team(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  room text:=upper(trim(p_room_code));
  sender public.s1_room_players%rowtype;
  g public.game_runs%rowtype;
  shared record;
  photo_count integer:=0;
  observation_count integer:=0;
begin
  sender:=public.s1_get_player_by_session(room,p_session_token);
  g:=public.s2_get_active_run(room);
  if g.run_id is null then raise exception 'No active formal run.';end if;
  if not exists(select 1 from public.s3b_run_state where run_id=g.run_id and party_physically_reunited) then
    raise exception 'Photo sharing becomes available after all players reach the Library.';
  end if;
  for shared in
    insert into public.s3_shared_photos(run_id,received_by,shared_by,source_item_key,source_view,label_text_key)
    select g.run_id,r.player_id,sender.player_id,i.item_key,v.current_view,c.name_text_key
    from public.s3_player_items i
    join public.s3_item_catalog c using(item_key)
    join public.s3_player_item_view_state v
      on v.run_id=i.run_id and v.player_id=i.physical_owner_id and v.item_key=i.item_key
    join public.s1_room_players r on r.room_code=room and r.player_id<>sender.player_id
    where i.run_id=g.run_id and i.physical_owner_id=sender.player_id and c.shareable_views ? v.current_view
    on conflict(run_id,received_by,shared_by,source_item_key,source_view) do nothing
    returning photo_copy_id,received_by,source_item_key,source_view
  loop
    photo_count:=photo_count+1;
    perform public.s3b_log_formal_event(g.run_id,'photo_shared',sender.player_id,'player',
      jsonb_build_object('photo_copy_id',shared.photo_copy_id,'received_by',shared.received_by,
        'source_item_key',shared.source_item_key,'source_view',shared.source_view,'share_action','share_all'),
      'valid',true);
  end loop;
  for shared in
    insert into public.s11_shared_observations(run_id,received_by,shared_by,observation_key,display_text_key)
    select g.run_id,r.player_id,sender.player_id,o.observation_key,o.display_text_key
    from public.s3_player_observations o
    join public.s1_room_players r on r.room_code=room and r.player_id<>sender.player_id
    where o.run_id=g.run_id and o.player_id=sender.player_id
    on conflict do nothing
    returning received_by,observation_key,display_text_key
  loop
    observation_count:=observation_count+1;
    perform public.s3b_log_formal_event(g.run_id,'observation_shared',sender.player_id,'player',
      jsonb_build_object('received_by',shared.received_by,'observation_key',shared.observation_key,
        'display_text_key',shared.display_text_key,'share_action','share_all'),
      'valid',true);
  end loop;
  return jsonb_build_object('ok',true,'new_photo_copies',photo_count,'new_observation_copies',observation_count);
end;
$$;
revoke all on function public.s11_share_pocket_with_team(text,text) from public;
grant execute on function public.s11_share_pocket_with_team(text,text) to anon,authenticated;

alter function public.s3_get_player_state(text,text) rename to s3_get_player_state_pre082;
revoke all on function public.s3_get_player_state_pre082(text,text) from public,anon,authenticated;
create function public.s3_get_player_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  room text:=upper(trim(p_room_code));
  p public.s1_room_players%rowtype;
  base jsonb:=public.s3_get_player_state_pre082(p_room_code,p_session_token);
  run uuid;
begin
  if not coalesce((base->>'active')::boolean,false) then return base;end if;
  p:=public.s1_get_player_by_session(room,p_session_token);
  run:=(base->>'run_id')::uuid;
  return base||jsonb_build_object(
    'shared_photos',(select coalesce(jsonb_agg(jsonb_build_object(
        'photo_copy_id',ph.photo_copy_id,'shared_by',ph.shared_by,'shared_by_role',s.role_slot,
        'source_item_key',ph.source_item_key,'source_view',ph.source_view,
        'label_text_key',ph.label_text_key,'shared_at',ph.shared_at)
        order by ph.shared_at,s.role_slot,ph.source_item_key,ph.source_view),'[]')
      from public.s3_shared_photos ph join public.s1_room_players s on s.player_id=ph.shared_by
      where ph.run_id=run and ph.received_by=p.player_id),
    'shared_observations',(select coalesce(jsonb_agg(jsonb_build_object(
        'shared_by_role',s.role_slot,'observation_key',o.observation_key,
        'display_text_key',o.display_text_key,'shared_at',o.shared_at)
        order by o.shared_at,s.role_slot,o.observation_key),'[]')
      from public.s11_shared_observations o join public.s1_room_players s on s.player_id=o.shared_by
      where o.run_id=run and o.received_by=p.player_id));
end;
$$;
revoke all on function public.s3_get_player_state(text,text) from public;
grant execute on function public.s3_get_player_state(text,text) to anon,authenticated;

-- Research evidence: the exact shared-observation rows (sender, recipient,
-- observation and canonical text key, time) are part of both existing export
-- paths. Older runs simply export an empty list.
alter function public.s10_export_session_snapshot(text,text,uuid) rename to s10_export_session_snapshot_pre082;
revoke all on function public.s10_export_session_snapshot_pre082(text,text,uuid) from public,anon,authenticated;
create function public.s10_export_session_snapshot(p_room_code text,p_teacher_token text,p_run_id uuid default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare result jsonb:=public.s10_export_session_snapshot_pre082(p_room_code,p_teacher_token,p_run_id);
begin
  return jsonb_set(result,'{json,evidence,shared_observations}',
    (select coalesce(jsonb_agg(to_jsonb(x)order by x.shared_at,x.shared_by,x.received_by,x.observation_key),'[]')
     from public.s11_shared_observations x where x.run_id=(result->>'run_id')::uuid),true);
end;
$$;
revoke all on function public.s10_export_session_snapshot(text,text,uuid) from public;
grant execute on function public.s10_export_session_snapshot(text,text,uuid) to anon,authenticated;

alter function public.s8_export_session(text,text) rename to s8_export_session_pre082;
revoke all on function public.s8_export_session_pre082(text,text) from public,anon,authenticated;
create function public.s8_export_session(p_room_code text,p_teacher_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare result jsonb:=public.s8_export_session_pre082(p_room_code,p_teacher_token);
begin
  return jsonb_set(result,'{json,evidence,shared_observations}',
    (select coalesce(jsonb_agg(jsonb_build_object('received_by',x.received_by,'shared_by',x.shared_by,
        'observation_key',x.observation_key,'display_text_key',x.display_text_key,'shared_at',x.shared_at)
        order by x.shared_at,x.shared_by,x.received_by,x.observation_key),'[]')
     from public.s11_shared_observations x where x.run_id=(result#>>'{json,header,run_id}')::uuid),true);
end;
$$;
revoke all on function public.s8_export_session(text,text) from public;
grant execute on function public.s8_export_session(text,text) to anon,authenticated;

-- 3. Room reuse --------------------------------------------------------------
create function public.s11_reuse_room(p_room_code text,p_teacher_token text,p_interrupt_active boolean default false)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  room text:=upper(trim(p_room_code));
  g public.game_runs%rowtype;
begin
  perform public.s1_assert_teacher(room,p_teacher_token);
  select * into g from public.game_runs where room_code=room and status='active'
    order by run_started_at desc limit 1;
  if found then
    if not coalesce(p_interrupt_active,false) then
      return jsonb_build_object('ok',true,'action','active_run','run_id',g.run_id);
    end if;
    perform public.s10_prepare_room_for_next_run(room,p_teacher_token,g.run_id);
    return jsonb_build_object('ok',true,'action','prepared','previous_run_id',g.run_id,'previous_run_status','active');
  end if;
  select * into g from public.game_runs where room_code=room and status='completed'
    order by completed_at desc nulls last,run_started_at desc limit 1;
  if not found then return jsonb_build_object('ok',true,'action','ready');end if;
  if exists(select 1 from public.s1_game_events e where e.room_code=room
      and e.event_type='teacher_room_prepared_for_next_run' and e.details->>'previous_run_id'=g.run_id::text) then
    return jsonb_build_object('ok',true,'action','already_prepared','previous_run_id',g.run_id);
  end if;
  perform public.s10_prepare_room_for_next_run(room,p_teacher_token,g.run_id);
  return jsonb_build_object('ok',true,'action','prepared','previous_run_id',g.run_id,'previous_run_status','completed');
end;
$$;
revoke all on function public.s11_reuse_room(text,text,boolean) from public;
grant execute on function public.s11_reuse_room(text,text,boolean) to anon,authenticated;

-- A room that was prepared after its latest completed run is waiting for a new
-- game: players who rejoin must see the waiting room, not the old ending.
create or replace function public.s8_get_player_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare room text:=upper(trim(p_room_code));p public.s1_room_players%rowtype;g public.game_runs%rowtype;f public.s8_finalizations%rowtype;
begin
 p:=public.s1_get_player_by_session(room,p_session_token);g:=public.s2_get_active_run(room);
 if g.run_id is null then
  g:=public.s8_latest_completed_run(room);
  if g.run_id is not null and exists(select 1 from public.s1_game_events e where e.room_code=room
     and e.event_type='teacher_room_prepared_for_next_run' and e.details->>'previous_run_id'=g.run_id::text) then
   return jsonb_build_object('active',false);
  end if;
 end if;
 if g.run_id is null then return jsonb_build_object('active',false);end if;
 select * into f from public.s8_finalizations where run_id=g.run_id;
 return jsonb_build_object('active',found,'run_id',g.run_id,'scene_id',case when found then'act14_final_reveal'end,'phase_key',case when found then'act14_complete'end,'text_keys',case when found then jsonb_build_array('act14.001','act14.002','act14.003','act14.004','act14.005')else'[]'::jsonb end,'session_integrity_verified',g.session_integrity_verified,'game_completed',g.game_completed,'export_ready',g.export_ready,'integrity_report',case when found then f.integrity_report end);
end$$;

commit;
