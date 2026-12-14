-- CD-297 (Teacher report of 2026-12-14, slide 7; Teacher go-ahead to write and test
-- of 2026-12-14). No table, column or stored row is changed.
--
-- Defect: migration 029 labelled a finished ACT6/7/8 vote round as system_fallback
-- whenever the run-level field act6_resolution was 'portrait_fixed_fallback'. That
-- field stays set for the rest of the run, so after the portrait decided ACT6 every
-- later round (ACT7 ties, ACT7 wrong clocks, ACT8 final vote) was stored as
-- system_fallback and an ACT7 tie was never reported to the players as "no majority".
--
--   1. A round is labelled system_fallback only when it is the ACT6 round the
--      portrait actually decided. Every other round keeps its own result.
--   2. The earlier-rounds list of the player state recognises a three-way split
--      from the ballots themselves, so runs in progress and rounds already stored
--      with the wrong label are shown correctly without rewriting them.
-- Development source only. Apply only after CA audit and a separate Teacher
-- production decision.
begin;

create or replace function public.s5_submit_vote_pre031(p_room_code text,p_session_token text,p_expected_discussion_session_id uuid,p_expected_vote_round int,p_client_request_id uuid,p_choice_id text) returns jsonb
language plpgsql security definer set search_path=public as $$
declare ds public.discussion_sessions%rowtype; result jsonb; g public.game_runs%rowtype; s public.s5_run_state%rowtype; next_sid uuid; round_phase text; portrait_decided boolean;
begin
 select * into ds from public.discussion_sessions where discussion_session_id=p_expected_discussion_session_id for update;
 if not found or ds.status not in('voting','waiting_for_missing_player') then raise exception 'Sprint 5 voting is not open; complete the DiscussionRoom first.'; end if;
 select phase_key into round_phase from public.s5_rounds where discussion_session_id=p_expected_discussion_session_id;
 result:=public.s5_submit_vote_pre029(p_room_code,p_session_token,p_expected_discussion_session_id,p_expected_vote_round,p_client_request_id,p_choice_id);
 g:=public.s2_get_active_run(upper(trim(p_room_code)));select * into s from public.s5_run_state where run_id=g.run_id;
 portrait_decided:=round_phase='act6_vote' and s.act6_resolution='portrait_fixed_fallback';
 if coalesce((result->>'resolved')::boolean,false) or coalesce((result->>'tie')::boolean,false) then
  update public.discussion_sessions set status='resolved',ended_at=now(),phase_deadline=null,
   outcome=jsonb_build_object('resolution_source',case when portrait_decided then 'system_fallback' when result->>'tie'='true' then 'no_consensus' else 'player_majority' end,'choice_id',result->>'choice_id')
  where discussion_session_id=p_expected_discussion_session_id;
  update public.s5_rounds set status='resolved',resolved_at=now(),resolution_source=case when portrait_decided then 'system_fallback' when result->>'tie'='true' then 'tie' else 'player_majority' end where discussion_session_id=p_expected_discussion_session_id;
 end if;
 select discussion_session_id into next_sid from public.s5_rounds where run_id=g.run_id and phase_key=s.phase_key and vote_round=s.vote_round and status='discussion';
 if next_sid is not null and next_sid<>p_expected_discussion_session_id then perform public.s5_configure_discussion(next_sid,s.phase_key);end if;
 return result;
end$$;
revoke execute on function public.s5_submit_vote_pre031(text,text,uuid,integer,uuid,text) from public,anon,authenticated;

create or replace function public.s5_get_discussion_state(p_room_code text,p_session_token text)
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
  -- An earlier round of a vote that is still open ended either in a three-way split or,
  -- in ACT7, in a wrong majority. The ballots decide which; the stored label is kept as information.
  select coalesce(jsonb_agg(jsonb_build_object('vote_round',r.vote_round,'outcome',jsonb_build_object(
      'type',case when r.resolution_source='tie' or (select count(*)=3 and count(distinct v.choice_id)=3 from public.s5_votes v
                    where v.run_id=r.run_id and v.phase_key=r.phase_key and v.vote_round=r.vote_round) then 'no_consensus'
                  when r.resolution_source='wrong_majority' then 'wrong_majority'
                  else coalesce(r.resolution_source,'unresolved') end,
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

commit;
