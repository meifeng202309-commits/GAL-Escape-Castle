\set ON_ERROR_STOP on
begin;
-- Teacher 14 Dec slide 7: after the portrait decided ACT6 (two ties), an ACT7 tie must still be reported as "no majority".
select public.s1_create_room('CD297DB','teacher-297','join-g','join-a','join-l');
do $$
declare g jsonb;a jsonb;l jsonb;run uuid;d jsonb;sid uuid;stale uuid;st jsonb;tokens text[];i int;k int;
  q text[]:=array['escape','1897','trapped'];clocks text[]:=array['clock_a','clock_b','clock_c'];
begin
  g:=public.s1_join_player('CD297DB','join-g');a:=public.s1_join_player('CD297DB','join-a');l:=public.s1_join_player('CD297DB','join-l');
  tokens:=array[g->>'session_token',a->>'session_token',l->>'session_token'];
  run:=(public.s9_start_formal_game('CD297DB','teacher-297','normal')->>'run_id')::uuid;
  update public.s3b_run_state set terminal_state='SPRINT3B_COMPLETE' where run_id=run;
  perform public.s5_initialize('CD297DB','teacher-297');
  update public.s3b_player_progress set act6_handoff_observed_at=now() where run_id=run;
  for i in 1..3 loop perform public.s9_enter_act6('CD297DB',tokens[i],run);end loop;
  for i in 1..3 loop perform public.s10_ack_castle_voice_intro('CD297DB',tokens[i],run);end loop;
  -- ACT6: two three-way splits, the portrait decides.
  for k in 1..2 loop
    d:=public.s5_get_discussion_state('CD297DB',tokens[1]);sid:=(d#>>'{discussion,discussion_session_id}')::uuid;
    perform public.s5_teacher_open_vote('CD297DB','teacher-297',run,'act6_vote',k,sid);
    for i in 1..3 loop perform public.s5_submit_vote('CD297DB',tokens[i],sid,k,gen_random_uuid(),q[i]);end loop;
  end loop;
  if (select act6_resolution from public.s5_run_state where run_id=run)<>'portrait_fixed_fallback' then raise exception'ACT6 did not end in the portrait fallback';end if;
  if (select array_agg(resolution_source order by vote_round) from public.s5_rounds where run_id=run and phase_key='act6_vote')<>array['tie','system_fallback'] then
    raise exception'ACT6 round labels are wrong: %',(select array_agg(resolution_source order by vote_round) from public.s5_rounds where run_id=run and phase_key='act6_vote');end if;
  perform public.s5_advance('CD297DB',tokens[1]);
  -- ACT7: tie, tie, wrong clock, right clock.
  for k in 1..2 loop
    d:=public.s5_get_discussion_state('CD297DB',tokens[2]);sid:=(d#>>'{discussion,discussion_session_id}')::uuid;
    perform public.s5_teacher_open_vote('CD297DB','teacher-297',run,'act7_vote',k,sid);
    for i in 1..3 loop perform public.s5_submit_vote('CD297DB',tokens[i],sid,k,gen_random_uuid(),clocks[i]);end loop;
    d:=public.s5_get_discussion_state('CD297DB',tokens[2]);
    if (d#>>'{discussion,vote_round}')::int<>k+1 or d#>>'{discussion,status}'<>'discussion' or d->'vote_history'->(k-1)#>>'{outcome,type}'<>'no_consensus'
       or d->'vote_history'->(k-1)#>>'{outcome,resolution_source}'<>'tie' then raise exception'ACT7 tie % after an ACT6 fallback is not reported as no majority: %',k,d->'vote_history';end if;
  end loop;
  if (select act7_wrong_attempts from public.s5_run_state where run_id=run)<>0 then raise exception'A tie counted as a wrong clock';end if;
  if (select outcome->>'resolution_source' from public.discussion_sessions where discussion_session_id=sid)<>'no_consensus' then raise exception'Canonical discussion outcome of an ACT7 tie is mislabelled';end if;
  stale:=sid;
  d:=public.s5_get_discussion_state('CD297DB',tokens[2]);sid:=(d#>>'{discussion,discussion_session_id}')::uuid;
  perform public.s5_teacher_open_vote('CD297DB','teacher-297',run,'act7_vote',3,sid);
  for i in 1..3 loop perform public.s5_submit_vote('CD297DB',tokens[i],sid,3,gen_random_uuid(),'clock_a');end loop;
  d:=public.s5_get_discussion_state('CD297DB',tokens[2]);
  if d->'vote_history'->2#>>'{outcome,type}'='no_consensus' or (select act7_wrong_attempts from public.s5_run_state where run_id=run)<>1 then raise exception'A wrong majority is reported as a tie: %',d->'vote_history';end if;
  -- A round already stored with the old wrong label is still shown as a tie (ballots decide); the stored row is not rewritten.
  update public.s5_rounds set resolution_source='system_fallback' where discussion_session_id=stale;
  d:=public.s5_get_discussion_state('CD297DB',tokens[2]);
  if d->'vote_history'->1#>>'{outcome,type}'<>'no_consensus' or d->'vote_history'->1#>>'{outcome,resolution_source}'<>'system_fallback' then raise exception'An old mislabelled tie is not recognised from its ballots: %',d->'vote_history';end if;
  sid:=(d#>>'{discussion,discussion_session_id}')::uuid;
  perform public.s5_teacher_open_vote('CD297DB','teacher-297',run,'act7_vote',4,sid);
  for i in 1..3 loop perform public.s5_submit_vote('CD297DB',tokens[i],sid,4,gen_random_uuid(),'clock_c');end loop;
  st:=public.s5_get_player_state('CD297DB',tokens[1]);
  if st#>>'{state,phase_key}'<>'act7_solved' then raise exception'ACT7 was not solved by the right clock: %',st->'state';end if;
  if (select resolution_source from public.s5_rounds where discussion_session_id=sid)<>'player_majority' then raise exception'A player majority after an ACT6 fallback is still labelled %',(select resolution_source from public.s5_rounds where discussion_session_id=sid);end if;
end$$;
rollback;
select 'CD297_DEC14_POSTGRESQL_PASS' as result;
