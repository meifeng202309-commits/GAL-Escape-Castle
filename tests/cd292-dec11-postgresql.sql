\set ON_ERROR_STOP on
begin;

create or replace function pg_temp.expect_error(command text,expected text)returns void language plpgsql as $$
begin execute command;raise exception'Expected error containing %, but command succeeded',expected;
exception when others then if sqlerrm like'Expected error containing %'then raise;end if;if position(expected in sqlerrm)=0 then raise exception'Expected %, got %',expected,sqlerrm;end if;end$$;

select public.s1_create_room('CD292DB','teacher-292','join-g','join-a','join-l');

do $$
declare
  g jsonb;a jsonb;l jsonb;run uuid;gitte uuid;linda uuid;state jsonb;receipt jsonb;export jsonb;d jsonb;sid uuid;opened jsonb;
  tokens text[];choices text[]:=array['escape','1897','trapped'];i int;
begin
  g:=public.s1_join_player('CD292DB','join-g');a:=public.s1_join_player('CD292DB','join-a');l:=public.s1_join_player('CD292DB','join-l');
  tokens:=array[g->>'session_token',a->>'session_token',l->>'session_token'];
  run:=(public.s9_start_formal_game('CD292DB','teacher-292','normal')->>'run_id')::uuid;
  gitte:=(g->>'player_id')::uuid;linda:=(l->>'player_id')::uuid;

  -- Slide 1. Further examination is closed until the first choice is locked.
  update public.s3b_player_progress set act1_stage='action',act1_choice_id=null,act1_locked_at=null where run_id=run;
  perform pg_temp.expect_error(format('select public.s3b_explore_act1_more(%L,%L,%L)','CD292DB',l->>'session_token','check_mirror'),'ACT 1 further examination is unavailable.');
  perform public.s3b_submit_act1_choice('CD292DB',l->>'session_token','try_star_key');
  perform public.s3b_submit_act1_choice('CD292DB',g->>'session_token','study_map');
  state:=public.s3b_get_player_state('CD292DB',l->>'session_token');
  if state#>'{me,act1_examined}'<>'["try_star_key"]'::jsonb then raise exception'First choice is not the first examined clue: %',state#>'{me,act1_examined}';end if;
  if state->'flow'->'meeting_resolution_source'<>'null'::jsonb or state->'flow'->'route_ballot_resolution_source'<>'null'::jsonb then raise exception'Resolution sources must be null before any vote: %',state->'flow';end if;
  perform pg_temp.expect_error(format('select public.s3b_explore_act1_more(%L,%L,%L)','CD292DB',l->>'session_token','study_map'),'Invalid canonical ACT 1 choice for this role.');
  receipt:=public.s3b_explore_act1_more('CD292DB',l->>'session_token','check_mirror');
  if (receipt->>'exploration_no')::int<>2 then raise exception'Second examination has the wrong number: %',receipt;end if;
  receipt:=public.s3b_explore_act1_more('CD292DB',l->>'session_token','check_mirror');
  if not coalesce((receipt->>'already_examined')::boolean,false) then raise exception'Replay was not idempotent: %',receipt;end if;
  receipt:=public.s3b_explore_act1_more('CD292DB',l->>'session_token','try_star_key');
  if not coalesce((receipt->>'already_examined')::boolean,false) then raise exception'First choice was accepted as a further examination: %',receipt;end if;
  perform public.s3b_explore_act1_more('CD292DB',l->>'session_token','read_notice');
  perform public.s3b_explore_act1_more('CD292DB',l->>'session_token','study_watch');
  state:=public.s3b_get_player_state('CD292DB',l->>'session_token');
  if state#>'{me,act1_examined}'<>'["try_star_key","check_mirror","read_notice","study_watch"]'::jsonb then raise exception'Examined order is wrong: %',state#>'{me,act1_examined}';end if;
  if state#>>'{me,act1_choice_id}'<>'try_star_key' or state#>>'{me,act1_stage}'<>'consequence' then raise exception'First choice or stage changed: %',state->'me';end if;
  if (select count(*) from public.s3b_player_facts where run_id=run and player_id=linda and fact_key in('linda_tested_star_key','linda_knows_warm_air_warning','linda_knows_tower_reason','linda_knows_watch_message'))<>4 then raise exception'Linda did not receive the knowledge of all four clues';end if;
  if not exists(select 1 from public.s3_player_observations where run_id=run and player_id=linda and observation_key='warm_air_warning') then raise exception'Mirror observation was not recorded';end if;
  -- Gitte finds the flashlight on a later examination as well.
  perform public.s3b_explore_act1_more('CD292DB',g->>'session_token','search_room');
  if not exists(select 1 from public.s3b_player_facts where run_id=run and player_id=gitte and fact_key='gitte_flashlight_found') then raise exception'Flashlight fact missing after later room search';end if;
  if public.s3b_get_player_state('CD292DB',a->>'session_token')#>'{me,act1_examined}'<>'[]'::jsonb then raise exception'Anna has examined clues without choosing';end if;
  -- Continue closes ACT1 for the player; no further examination afterwards.
  perform public.s3b_complete_act1('CD292DB',l->>'session_token');
  perform pg_temp.expect_error(format('select public.s3b_explore_act1_more(%L,%L,%L)','CD292DB',l->>'session_token','read_notice'),'ACT 1 further examination is unavailable.');
  -- Export: first choice untouched, further examinations listed in order.
  export:=public.s10_export_session_snapshot('CD292DB','teacher-292',run);
  if jsonb_array_length(export#>'{json,evidence,act1_additional_explorations}')<>4 then raise exception'Snapshot export lacks the further examinations: %',export#>'{json,evidence,act1_additional_explorations}';end if;
  if export#>>'{json,evidence,act1_additional_explorations,1,role_slot}'<>'GAL-C' or export#>>'{json,evidence,act1_additional_explorations,1,choice_id}'<>'check_mirror'
     or (export#>>'{json,evidence,act1_additional_explorations,1,exploration_no}')::int<>2 then raise exception'Snapshot export order is wrong: %',export#>'{json,evidence,act1_additional_explorations}';end if;

  -- ACT2 / ACT5: the state names a system fallback as such.
  perform public.s3b_set_scene(run,'act2_first_contact','meeting_discussion','discussion','ACTION_SCREEN','act02.023');
  insert into public.discussion_sessions(run_id,scene_id,phase_key,round_no,vote_round,topic,status,outcome,discussion_time_limit_sec,vote_time_limit_sec)
    values(run,'act2_first_contact','meeting_discussion',1,1,'act02.023','resolved','{"type":"no_consensus"}',30,30),
          (run,'act2_first_contact','meeting_discussion',2,2,'act02.023','resolved','{"type":"fallback","resolution_id":"library","resolution_source":"system_fallback"}',30,30);
  state:=public.s3b_get_player_state('CD292DB',a->>'session_token');
  if state#>>'{flow,meeting_resolution_source}'<>'system_fallback' or state->'flow'->'route_ballot_resolution_source'<>'null'::jsonb then raise exception'Resolution sources are wrong: %',state->'flow';end if;
  update public.discussion_sessions set outcome='{"type":"majority","choice_id":"library","resolution_source":"player_majority"}' where run_id=run and scene_id='act2_first_contact' and round_no=2;
  if public.s3b_get_player_state('CD292DB',a->>'session_token')#>>'{flow,meeting_resolution_source}'<>'player_majority' then raise exception'A player majority is reported as something else';end if;

  -- Slides 2-4: ACT6 first tie is reported to the players; the locked vote carries its label; second tie is the scripted fallback.
  update public.s3b_run_state set terminal_state='SPRINT3B_COMPLETE' where run_id=run;
  perform public.s5_initialize('CD292DB','teacher-292');
  update public.s3b_player_progress set act6_handoff_observed_at=now() where run_id=run;
  for i in 1..3 loop perform public.s9_enter_act6('CD292DB',tokens[i],run);end loop;
  for i in 1..3 loop perform public.s10_ack_castle_voice_intro('CD292DB',tokens[i],run);end loop;
  d:=public.s5_get_discussion_state('CD292DB',tokens[1]);sid:=(d#>>'{discussion,discussion_session_id}')::uuid;
  if d->'vote_history'<>'[]'::jsonb or (d#>>'{discussion,vote_round}')::int<>1 then raise exception'Round 1 must have an empty history: %',d->'vote_history';end if;
  opened:=public.s5_teacher_open_vote('CD292DB','teacher-292',run,'act6_vote',1,sid);
  perform public.s5_submit_vote('CD292DB',tokens[1],sid,1,gen_random_uuid(),'trapped');
  d:=public.s5_get_discussion_state('CD292DB',tokens[1]);
  if d#>>'{my_vote,choice_id}'<>'trapped' or d#>>'{my_vote,choice_label}'<>'act06.005' then raise exception'Locked vote does not carry its label: %',d->'my_vote';end if;
  if public.s5_get_discussion_state('CD292DB',tokens[2])->'my_vote'<>'null'::jsonb then raise exception'Another player sees a vote that is not hers';end if;
  perform public.s5_submit_vote('CD292DB',tokens[2],sid,1,gen_random_uuid(),'escape');
  perform public.s5_submit_vote('CD292DB',tokens[3],sid,1,gen_random_uuid(),'1897');
  d:=public.s5_get_discussion_state('CD292DB',tokens[2]);
  if (d#>>'{discussion,vote_round}')::int<>2 or d#>>'{discussion,status}'<>'discussion' or jsonb_array_length(d->'vote_history')<>1
     or d#>>'{vote_history,0,outcome,type}'<>'no_consensus' or (d#>>'{vote_history,0,vote_round}')::int<>1 then raise exception'First ACT6 tie is not reported: %',d;end if;
  if (select phase_key from public.s5_run_state where run_id=run)<>'act6_vote' then raise exception'A first-round tie left the vote';end if;
  sid:=(d#>>'{discussion,discussion_session_id}')::uuid;
  perform public.s5_teacher_open_vote('CD292DB','teacher-292',run,'act6_vote',2,sid);
  for i in 1..3 loop perform public.s5_submit_vote('CD292DB',tokens[i],sid,2,gen_random_uuid(),choices[i]);end loop;
  state:=public.s5_get_player_state('CD292DB',tokens[1]);
  if state#>>'{state,phase_key}'<>'act6_answer' or state#>>'{state,act6_resolution}'<>'portrait_fixed_fallback' or state->>'presentation_text_key'<>'act06.006' then raise exception'Second ACT6 tie did not use the scripted fallback: %',state;end if;
  if state ? 'act8_resolution_source' then raise exception'ACT8 resolution reported before ACT8';end if;

  -- Slide 5: ACT8 says whether the route came from three identical first choices or from the vote.
  update public.s5_run_state set phase_key='act8_route',route_taken_act8='main_gate' where run_id=run;
  if public.s5_get_player_state('CD292DB',tokens[1])->>'act8_resolution_source'<>'private_unanimous' then raise exception'Unanimous ACT8 first choice is not reported';end if;
  insert into public.s5_rounds(run_id,phase_key,vote_round,topic_text_key,status,resolution_source)values(run,'act8_final_vote',1,'act08.001','resolved','player_majority');
  if public.s5_get_player_state('CD292DB',tokens[1])->>'act8_resolution_source'<>'player_majority' then raise exception'ACT8 vote result is not reported';end if;
end$$;

rollback;
select 'CD292_DEC11_POSTGRESQL_PASS' as result;
