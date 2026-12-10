\set ON_ERROR_STOP on
begin;

create or replace function pg_temp.expect_error(command text,expected text)returns void language plpgsql as $$
begin execute command;raise exception'Expected error containing %, but command succeeded',expected;
exception when others then if sqlerrm like'Expected error containing %'then raise;end if;if position(expected in sqlerrm)=0 then raise exception'Expected %, got %',expected,sqlerrm;end if;end$$;

select public.s1_create_room('CA386DB','teacher-386','join-g','join-a','join-l');

do $$
declare
  g jsonb;a jsonb;l jsonb;run_a uuid;run_b uuid;anna uuid;state jsonb;receipt jsonb;flow public.s3b_run_state%rowtype;
begin
  g:=public.s1_join_player('CA386DB','join-g');
  a:=public.s1_join_player('CA386DB','join-a');
  l:=public.s1_join_player('CA386DB','join-l');
  run_a:=(public.s9_start_formal_game('CA386DB','teacher-386','normal')->>'run_id')::uuid;
  anna:=(a->>'player_id')::uuid;

  -- Sharing still waits for the Library reunion.
  perform pg_temp.expect_error(format('select public.s11_share_pocket_with_team(%L,%L)','CA386DB',a->>'session_token'),
    'Photo sharing becomes available after all players reach the Library.');

  -- Slide 6: a long-expired puzzle deadline no longer fills in or resolves the code.
  perform public.s3b_set_scene(run_a,'act3_library','wayfinding','follow_sign','ACTION_SCREEN','act03.001');
  update public.s3b_run_state set party_physically_reunited=true,puzzle_started_at=now()-interval'20 minutes',
    puzzle_deadline=now()-interval'10 minutes' where s3b_run_state.run_id=run_a;
  perform public.s3b_set_scene(run_a,'act3_library','library_box','enter_code','ACTION_SCREEN','act03.009');
  state:=public.s3b_get_player_state('CA386DB',a->>'session_token');
  select * into flow from public.s3b_run_state where s3b_run_state.run_id=run_a;
  if flow.puzzle_resolved_at is not null or flow.puzzle_hint_stage<>0 or coalesce(flow.puzzle_locked_prefix,'')<>'' then
    raise exception'Library box was filled in or resolved by the system: %',to_jsonb(flow);
  end if;
  if exists(select 1 from public.s1_game_events where room_code='CA386DB' and event_type in('puzzle_fallback_hint','puzzle_resolved_system_fallback'))
    then raise exception'System fallback event was logged';end if;
  if state#>>'{scene,phase_key}'<>'library_box' then raise exception'Library box phase changed: %',state->'scene';end if;

  -- Slides 11 and 14: one action, no open discussion, no share-enabled scene.
  if exists(select 1 from public.discussion_sessions where run_id=run_a and status='discussion') then raise exception'Fixture unexpectedly has an open discussion';end if;
  if (select allow_share_photo from public.s3_runtime_scene_state where run_id=run_a) then raise exception'Fixture scene unexpectedly allows sharing';end if;
  delete from public.s3_player_item_view_state where run_id=run_a and player_id=anna;
  delete from public.s3_player_items where run_id=run_a and physical_owner_id=anna;
  insert into public.s3_player_items(run_id,item_key,physical_owner_id)values(run_a,'anna_servant_diary',anna);
  insert into public.s3_player_item_view_state(run_id,player_id,item_key,current_view)values(run_a,anna,'anna_servant_diary','open');
  insert into public.s3_player_observations(run_id,player_id,observation_key,display_text_key,discovered_at_scene)
    values(run_a,anna,'chapel_warning','act02.019','act1_wake_up') on conflict do nothing;
  receipt:=public.s11_share_pocket_with_team('CA386DB',a->>'session_token');
  if (receipt->>'new_photo_copies')::int<>2 or (receipt->>'new_observation_copies')::int<>2 then raise exception'Share-all receipt is wrong: %',receipt;end if;
  receipt:=public.s11_share_pocket_with_team('CA386DB',a->>'session_token');
  if (receipt->>'new_photo_copies')::int<>0 or (receipt->>'new_observation_copies')::int<>0 then raise exception'Share-all replay created copies: %',receipt;end if;
  state:=public.s3_get_player_state('CA386DB',l->>'session_token');
  if jsonb_array_length(state->'shared_photos')<>1 or state#>>'{shared_photos,0,source_item_key}'<>'anna_servant_diary'
     or state#>>'{shared_photos,0,source_view}'<>'open' or state#>>'{shared_photos,0,shared_by_role}'<>'GAL-B' then
    raise exception'Linda did not receive the diary copy: %',state->'shared_photos';end if;
  if jsonb_array_length(state->'shared_observations')<>1 or state#>>'{shared_observations,0,display_text_key}'<>'act02.019'
     or state#>>'{shared_observations,0,shared_by_role}'<>'GAL-B' then
    raise exception'Linda did not receive the observation copy: %',state->'shared_observations';end if;
  state:=public.s3_get_player_state('CA386DB',g->>'session_token');
  if jsonb_array_length(state->'shared_photos')<>1 or jsonb_array_length(state->'shared_observations')<>1 then raise exception'Gitte did not receive the copies';end if;
  state:=public.s3_get_player_state('CA386DB',a->>'session_token');
  if jsonb_array_length(state->'shared_photos')<>0 or jsonb_array_length(state->'shared_observations')<>0 then raise exception'Sender received her own copies';end if;
  if jsonb_array_length(state->'items')<>1 or jsonb_array_length(state->'observations')<1 then raise exception'Sender lost her own Pocket';end if;
  if (select count(*) from public.runtime_events where run_id=run_a and event_type='photo_shared')<>2 then raise exception'photo_shared evidence missing';end if;
  if (select count(*) from public.runtime_events e where e.run_id=run_a and e.event_type='observation_shared' and e.actor_player_id=anna
        and e.details->>'observation_key'='chapel_warning' and e.details->>'display_text_key'='act02.019'
        and (e.details->>'received_by')::uuid in((g->>'player_id')::uuid,(l->>'player_id')::uuid))<>2
    then raise exception'Per-recipient observation_shared evidence missing';end if;
  -- CA387: the existing Teacher snapshot export carries the two actual rows, not only an aggregate.
  state:=public.s10_export_session_snapshot('CA386DB','teacher-386',run_a);
  if jsonb_array_length(state#>'{json,evidence,shared_observations}')<>2
     or (select count(*) from jsonb_array_elements(state#>'{json,evidence,shared_observations}') x
         where (x->>'shared_by')::uuid=anna and x->>'observation_key'='chapel_warning' and x->>'display_text_key'='act02.019'
           and x->>'shared_at' is not null and (x->>'run_id')::uuid=run_a
           and (x->>'received_by')::uuid in((g->>'player_id')::uuid,(l->>'player_id')::uuid))<>2
     or (select count(distinct x->>'received_by') from jsonb_array_elements(state#>'{json,evidence,shared_observations}') x)<>2 then
    raise exception'Snapshot export lost the shared observation rows: %',state#>'{json,evidence,shared_observations}';end if;
  if jsonb_array_length(state#>'{json,evidence,shared_photos}')<>2 or jsonb_array_length(state#>'{json,evidence,observations}')<1 then raise exception'Snapshot export lost existing evidence';end if;
  if (length(state->>'csv')-length(replace(state->>'csv','observation_shared','')))/length('observation_shared')<>2 then raise exception'Snapshot CSV does not carry the two observation_shared rows';end if;

  -- Slide 18: reuse while a game is running only interrupts on explicit request.
  receipt:=public.s11_reuse_room('CA386DB','teacher-386');
  if receipt->>'action'<>'active_run' or (select status from public.game_runs where run_id=run_a)<>'active' then raise exception'Reuse touched a running game: %',receipt;end if;
  perform public.s1_get_player_by_session('CA386DB',a->>'session_token');

  update public.game_runs set status='completed',completed_at=clock_timestamp(),game_completed=true,export_ready=true,session_integrity_verified=true where run_id=run_a;
  state:=public.s8_get_player_state('CA386DB',a->>'session_token');
  if (state->>'run_id')::uuid is distinct from run_a then raise exception'Completed run is not projected before reuse: %',state;end if;
  perform pg_temp.expect_error(format('select public.s1_join_player(%L,%L)','CA386DB','join-a'),'This role is already claimed.');

  receipt:=public.s11_reuse_room('CA386DB','teacher-386');
  if receipt->>'action'<>'prepared' or receipt->>'previous_run_status'<>'completed' then raise exception'Reuse did not prepare the room: %',receipt;end if;
  if (select status from public.game_runs where run_id=run_a)<>'completed' then raise exception'Completed run changed';end if;
  a:=public.s1_join_player('CA386DB','join-a');
  state:=public.s8_get_player_state('CA386DB',a->>'session_token');
  if state<>jsonb_build_object('active',false) then raise exception'Rejoined player still sees the previous ending: %',state;end if;

  -- Pressing the button again must not expel players who already rejoined.
  receipt:=public.s11_reuse_room('CA386DB','teacher-386');
  if receipt->>'action'<>'already_prepared' then raise exception'Second reuse was not idempotent: %',receipt;end if;
  perform public.s1_get_player_by_session('CA386DB',a->>'session_token');
  g:=public.s1_join_player('CA386DB','join-g');
  l:=public.s1_join_player('CA386DB','join-l');
  run_b:=(public.s9_start_formal_game('CA386DB','teacher-386','normal')->>'run_id')::uuid;
  if run_b=run_a then raise exception'Run identity was reused';end if;
  state:=public.s3_get_player_state('CA386DB',l->>'session_token');
  if (state->>'run_id')::uuid<>run_b or jsonb_array_length(state->'shared_photos')<>0 or jsonb_array_length(state->'shared_observations')<>0 then
    raise exception'Run A sharing leaked into Run B: %',state;end if;
  if jsonb_array_length(public.s10_export_session_snapshot('CA386DB','teacher-386',run_b)#>'{json,evidence,shared_observations}')<>0 then raise exception'Run A shared observations leaked into the Run B snapshot';end if;
  if jsonb_array_length(public.s10_export_session_snapshot('CA386DB','teacher-386',run_a)#>'{json,evidence,shared_observations}')<>2 then raise exception'Run A snapshot lost its shared observations after Run B started';end if;

  receipt:=public.s11_reuse_room('CA386DB','teacher-386',true);
  if receipt->>'action'<>'prepared' or (select status from public.game_runs where run_id=run_b)<>'interrupted' then raise exception'Explicit interrupt-and-reuse failed: %',receipt;end if;
  perform pg_temp.expect_error(format('select public.s11_reuse_room(%L,%L)','CA386DB','wrong-token'),'');
end$$;

select 'CA386_DEC10_LIBRARY_SHARING_ROOM_REUSE_PASS' result;
rollback;
