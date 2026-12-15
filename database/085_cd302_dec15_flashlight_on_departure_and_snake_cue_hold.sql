-- 085 / CD-302 — Teacher 15 Dec 2026 visual amendment (CA-410, design CD-301, go CA-411).
-- Functions only. No table, row, grant or historical-record change. Prospective.
--
-- 1. Gitte carries the flashlight when she grabs her things and leaves her room,
--    whatever her first ACT1 choice was (CA-410 decision 3). The item was granted
--    only when fact gitte_flashlight_found existed (choice search_room). The grant
--    now follows the player's role. The ACT1 trigger that records
--    gitte_flashlight_found for search_room only is not touched, so the recorded
--    first choice and discovery facts stay truthful.
-- 2. ACT12 cinematic: stage 3 (cue audio.snakes_approaching) is held 2 seconds
--    instead of 1, so the blackout falls about 10 s after the cue (CA-410
--    decision 5, CA-411). Body otherwise identical to migration 036.

create or replace function public.s3b_add_optional_grab_item()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not old.grab_complete and new.grab_complete and exists(select 1 from public.s1_room_players where player_id=new.player_id and role_slot='GAL-A') then
    insert into public.s3_player_items(run_id,item_key,physical_owner_id) values(new.run_id,'gitte_flashlight',new.player_id) on conflict do nothing;
    insert into public.s3_player_item_view_state(run_id,player_id,item_key,current_view) values(new.run_id,new.player_id,'gitte_flashlight','front') on conflict do nothing;
  end if;
  return new;
end; $$;
revoke execute on function public.s3b_add_optional_grab_item() from public,anon,authenticated;

create or replace function public.s6_tick_cinematic(p_run uuid)returns void language plpgsql security definer set search_path=public as $$declare s public.s6_run_state%rowtype;nextstage int;keys text[];audio text;begin select*into s from public.s6_run_state where run_id=p_run for update;if s.phase_key<>'act12_cinematic'or s.stage_started_at+(case when s.cinematic_stage in(3,10) then interval'2 seconds'else interval'1 second'end)>now()then return;end if;nextstage:=s.cinematic_stage+1;keys:=case nextstage when 2 then array['act12.017','act12.018','act12.019']when 3 then(case when s.gold_key then array['act12.020']else array['act12.018']end)when 4 then array['act12.021']when 5 then array['act12.022']when 6 then array['act12.023']when 7 then array['act12.024']when 8 then array['act12.025']when 9 then array['act12.026']when 10 then '{}'::text[]when 11 then '{}'::text[]when 12 then '{}'::text[]else array['act12.027','act13.001','act13.002','act13.003','act02.024']end;audio:=case nextstage when 3 then'audio.snakes_approaching'when 11 then'audio.mechanism_clang'when 12 then'audio.gate_opening'else null end;if nextstage>=13 then update public.s6_run_state set act_no=13,phase_key='act13_escape',cinematic_stage=13,stage_started_at=now(),failure_resolution='cinematic_auto_resolution',mechanism_failure_active=false,escape_success=true,feedback_text_keys=keys,feedback_audio_key=null,updated_at=now()where run_id=p_run;perform public.s6_set_scene(p_run,'act13_escape','act13_escape','castle_exterior','CINEMATIC_MESSAGE','act13.001');else update public.s6_run_state set cinematic_stage=nextstage,stage_started_at=now(),feedback_text_keys=keys,feedback_audio_key=audio,updated_at=now()where run_id=p_run;end if;end$$;
