-- CA-376: private decisions belong to their submitting player. Existing Teacher
-- projections and stored audit evidence remain unchanged. Apply only after CA
-- audit and a separate Teacher production decision.
begin;

alter function public.s1_get_player_state(text,text) rename to s1_get_player_state_pre081;
revoke execute on function public.s1_get_player_state_pre081(text,text) from public,anon,authenticated;
create function public.s1_get_player_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
begin
  return jsonb_set(public.s1_get_player_state_pre081(p_room_code,p_session_token),'{revealed_decisions}','[]'::jsonb,true);
end$$;

alter function public.s2_get_player_state(text,text) rename to s2_get_player_state_pre081;
revoke execute on function public.s2_get_player_state_pre081(text,text) from public,anon,authenticated;
create function public.s2_get_player_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare result jsonb;
begin
  result:=public.s2_get_player_state_pre081(p_room_code,p_session_token);
  return jsonb_set(result,'{initial_choices}','[]'::jsonb,true);
end$$;

alter function public.s3b_get_player_state(text,text) rename to s3b_get_player_state_pre081;
revoke execute on function public.s3b_get_player_state_pre081(text,text) from public,anon,authenticated;
create function public.s3b_get_player_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare result jsonb;
begin
  result:=public.s3b_get_player_state_pre081(p_room_code,p_session_token);
  return jsonb_set(result,'{act4_revealed}','[]'::jsonb,true);
end$$;

alter function public.s5_get_player_state(text,text) rename to s5_get_player_state_pre081;
revoke execute on function public.s5_get_player_state_pre081(text,text) from public,anon,authenticated;
create function public.s5_get_player_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
begin
  return jsonb_set(public.s5_get_player_state_pre081(p_room_code,p_session_token),'{private_choices_revealed}','[]'::jsonb,true);
end$$;

alter function public.s5_get_discussion_state(text,text) rename to s5_get_discussion_state_pre081;
revoke execute on function public.s5_get_discussion_state_pre081(text,text) from public,anon,authenticated;
create function public.s5_get_discussion_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare result jsonb;
begin
  result:=public.s5_get_discussion_state_pre081(p_room_code,p_session_token);
  return jsonb_set(result,'{initial_choices}','[]'::jsonb,true);
end$$;

alter function public.s6_get_player_state(text,text) rename to s6_get_player_state_pre081;
revoke execute on function public.s6_get_player_state_pre081(text,text) from public,anon,authenticated;
create function public.s6_get_player_state(p_room_code text,p_session_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
begin
  return jsonb_set(public.s6_get_player_state_pre081(p_room_code,p_session_token),'{private_choices_revealed}','[]'::jsonb,true);
end$$;

revoke execute on function public.s1_get_player_state(text,text),public.s2_get_player_state(text,text),public.s3b_get_player_state(text,text),public.s5_get_player_state(text,text),public.s5_get_discussion_state(text,text),public.s6_get_player_state(text,text) from public;
grant execute on function public.s1_get_player_state(text,text),public.s2_get_player_state(text,text),public.s3b_get_player_state(text,text),public.s5_get_player_state(text,text),public.s5_get_discussion_state(text,text),public.s6_get_player_state(text,text) to anon,authenticated;

-- The ACT3 timer fallback records a durable system event, not a correct manual
-- library attempt. Migration049's verifier accepts only the latter, which
-- prevents an otherwise valid ACT13 boundary from completing.
alter function public.s8_verify_integrity(uuid) rename to s8_verify_integrity_pre081;
revoke execute on function public.s8_verify_integrity_pre081(uuid) from public,anon,authenticated;
create function public.s8_verify_integrity(p_run_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare report jsonb;fallback_count integer;verified boolean;
begin
  report:=public.s8_verify_integrity_pre081(p_run_id);
  if report#>>'{obligations,act3.puzzle_resolution,state}'='missing_technical_evidence' then
    select count(*) into fallback_count from public.runtime_events e
    join public.s3b_run_state s on s.run_id=e.run_id
    where e.run_id=p_run_id and e.event_type='puzzle_resolved_system_fallback'
      and e.details->>'resolution_source'='system_fallback'
      and s.puzzle_resolved_at is not null and s.puzzle_hint_stage=8;
    if fallback_count>0 then
      report:=jsonb_set(report,'{obligations,act3.puzzle_resolution}',
        jsonb_build_object('state','present','evidence_identity',jsonb_build_object('resolution_source','system_fallback','events',fallback_count)),false);
      select not exists(select 1 from jsonb_each(report->'obligations') x where x.value->>'state'='missing_technical_evidence') into verified;
      report:=jsonb_set(report,'{verified}',to_jsonb(verified),false);
    end if;
  end if;
  return report;
end$$;
revoke execute on function public.s8_verify_integrity(uuid) from public,anon,authenticated;
commit;
