\set ON_ERROR_STOP on
begin;
-- CD-302 / migration 085 (Teacher 15 Dec, CA-410): Gitte carries the flashlight on
-- departure whatever her first ACT1 choice; the snake cue stage is held 2 seconds.

create or replace function pg_temp.play_to_departure(room text,gitte_choice text)returns jsonb language plpgsql as $$
declare g jsonb;a jsonb;l jsonb;run uuid;t text;req uuid;
begin
  perform public.s1_create_room(room,'teacher-302','join-g','join-a','join-l');
  g:=public.s1_join_player(room,'join-g');a:=public.s1_join_player(room,'join-a');l:=public.s1_join_player(room,'join-l');
  run:=(public.s9_start_formal_game(room,'teacher-302','normal')->>'run_id')::uuid;
  foreach t in array array[g->>'session_token',a->>'session_token',l->>'session_token'] loop perform public.s3b_ack_act1_opening(room,t);end loop;
  perform public.s3b_submit_act1_choice(room,g->>'session_token',gitte_choice);
  perform public.s3b_submit_act1_choice(room,a->>'session_token','check_phone');
  perform public.s3b_submit_act1_choice(room,l->>'session_token','study_watch');
  if exists(select 1 from public.s3_player_items where run_id=run and item_key='gitte_flashlight') then raise exception'Flashlight granted before departure (%)',gitte_choice;end if;
  foreach t in array array[g->>'session_token',a->>'session_token',l->>'session_token'] loop perform public.s3b_complete_act1(room,t);end loop;
  foreach t in array array[g->>'session_token',a->>'session_token',l->>'session_token'] loop perform public.s3b_submit_first_meeting(room,t,'library');end loop;
  if exists(select 1 from public.s3_player_items where run_id=run and item_key='gitte_flashlight') then raise exception'Flashlight granted before departure (%)',gitte_choice;end if;
  foreach t in array array[g->>'session_token',a->>'session_token',l->>'session_token'] loop
    req:=gen_random_uuid();
    perform public.s3b_grab_and_leave(room,t,req,run);
    perform public.s3b_grab_and_leave(room,t,req,run); -- replay of the same request
  end loop;
  return jsonb_build_object('run',run,'gitte',g->>'player_id','anna',a->>'player_id','linda',l->>'player_id','gitte_token',g->>'session_token');
end$$;

do $$
declare r jsonb;run uuid;gitte uuid;pocket jsonb;choice text;s public.s6_run_state%rowtype;room text;
begin
  foreach choice in array array['study_map','search_room'] loop
    room:=case choice when 'study_map' then 'CD302A' else 'CD302B' end;
    r:=pg_temp.play_to_departure(room,choice);run:=(r->>'run')::uuid;gitte:=(r->>'gitte')::uuid;
    if (select count(*) from public.s3_player_items where run_id=run and item_key='gitte_flashlight')<>1 then raise exception'Expected exactly one flashlight after departure (%): %',choice,(select count(*) from public.s3_player_items where run_id=run and item_key='gitte_flashlight');end if;
    if (select physical_owner_id from public.s3_player_items where run_id=run and item_key='gitte_flashlight')<>gitte then raise exception'Flashlight is not held by Gitte (%)',choice;end if;
    if exists(select 1 from public.s3_player_item_view_state where run_id=run and item_key='gitte_flashlight' and player_id<>gitte) then raise exception'Another player has a flashlight view (%)',choice;end if;
    -- The discovery fact stays truthful: only the search_room choice records it.
    if exists(select 1 from public.s3b_player_facts where run_id=run and player_id=gitte and fact_key='gitte_flashlight_found')<>(choice='search_room') then raise exception'Discovery fact does not match the first choice (%)',choice;end if;
    if (select act1_choice_id from public.s3b_player_progress where run_id=run and player_id=gitte)<>choice then raise exception'First choice changed (%)',choice;end if;
    -- The other items of the three players are as before.
    if (select count(*) from public.s3_player_items where run_id=run and physical_owner_id in((r->>'anna')::uuid,(r->>'linda')::uuid) and item_key like 'gitte_%')<>0 then raise exception'Anna or Linda holds a Gitte item (%)',choice;end if;
    pocket:=public.s3_get_player_state(room,r->>'gitte_token');
    if not exists(select 1 from jsonb_array_elements(pocket->'items') i where i->>'item_key'='gitte_flashlight' and i->>'name_text_key'='item.flashlight') then raise exception'Pocket does not list the flashlight with its item label (%): %',choice,pocket->'items';end if;
  end loop;

  -- ACT12 cinematic: stage 3 holds 2 seconds; the other stages keep 1 second (stage 10: 2).
  insert into public.s6_run_state(run_id,act_no,phase_key,cinematic_stage,stage_started_at,gold_key)
  values(run,12,'act12_cinematic',2,now()-interval'1100 milliseconds',false)
  on conflict(run_id) do update set act_no=12,phase_key='act12_cinematic',cinematic_stage=2,stage_started_at=excluded.stage_started_at,gold_key=false;
  perform public.s6_tick_cinematic(run);select * into s from public.s6_run_state where run_id=run;
  if s.cinematic_stage<>3 or s.feedback_audio_key<>'audio.snakes_approaching' or s.feedback_text_keys<>array['act12.018'] then raise exception'Stage 3 did not start as before: % % %',s.cinematic_stage,s.feedback_audio_key,s.feedback_text_keys;end if;
  update public.s6_run_state set stage_started_at=clock_timestamp()-interval'1500 milliseconds' where run_id=run;
  perform public.s6_tick_cinematic(run);
  if (select cinematic_stage from public.s6_run_state where run_id=run)<>3 then raise exception'Stage 3 advanced before 2 seconds';end if;
  update public.s6_run_state set stage_started_at=clock_timestamp()-interval'2100 milliseconds' where run_id=run;
  perform public.s6_tick_cinematic(run);select * into s from public.s6_run_state where run_id=run;
  if s.cinematic_stage<>4 or s.feedback_audio_key is not null or s.feedback_text_keys<>array['act12.021'] then raise exception'Stage 4 did not follow after 2 seconds: % %',s.cinematic_stage,s.feedback_text_keys;end if;
  update public.s6_run_state set stage_started_at=clock_timestamp()-interval'1100 milliseconds' where run_id=run;
  perform public.s6_tick_cinematic(run);
  if (select cinematic_stage from public.s6_run_state where run_id=run)<>5 then raise exception'Stage 4 no longer advances after 1 second';end if;
  -- Gold branch reaches the same cue with its own text.
  update public.s6_run_state set cinematic_stage=2,gold_key=true,stage_started_at=clock_timestamp()-interval'1100 milliseconds' where run_id=run;
  perform public.s6_tick_cinematic(run);select * into s from public.s6_run_state where run_id=run;
  if s.cinematic_stage<>3 or s.feedback_audio_key<>'audio.snakes_approaching' or s.feedback_text_keys<>array['act12.020'] then raise exception'Gold branch stage 3 changed: % %',s.cinematic_stage,s.feedback_text_keys;end if;

  if has_function_privilege('anon','public.s3b_add_optional_grab_item()','execute') or has_function_privilege('authenticated','public.s3b_add_optional_grab_item()','execute') or has_function_privilege('anon','public.s6_tick_cinematic(uuid)','execute') or has_function_privilege('authenticated','public.s6_tick_cinematic(uuid)','execute') then raise exception'Internal function became callable by clients';end if;
end$$;

rollback;
\echo CD302_DEC15_POSTGRESQL_PASS
