-- Disposable Postgres only, after the GA147 three-player fixture and migration081.
begin;
select set_config('gal.ca376_run_id',(
  select run_id::text from public.game_runs where room_code like 'G147%'
  order by run_started_at desc limit 1
),true);

do $$declare fixture_id uuid:=nullif(current_setting('gal.ca376_run_id',true),'')::uuid;begin
  if fixture_id is null then raise exception 'GA147 fixture run missing';end if;
  if (select count(*) from public.s3b_library_attempts where s3b_library_attempts.run_id=fixture_id and correct)<1 then
    raise exception 'GA147 fixture lacks a correct ACT3 attempt';
  end if;
end$$;

-- Simulate the alternate ACT3 authority in this rolled-back fixture only.
set local session_replication_role=replica;
delete from public.s3b_library_attempts
where run_id=current_setting('gal.ca376_run_id')::uuid and correct;
update public.s3b_run_state set puzzle_hint_stage=8
where run_id=current_setting('gal.ca376_run_id')::uuid;
set local session_replication_role=origin;

do $$declare report jsonb;begin
  report:=public.s8_verify_integrity(current_setting('gal.ca376_run_id')::uuid);
  if report#>>'{obligations,act3.puzzle_resolution,state}' is distinct from 'missing_technical_evidence' then
    raise exception 'ACT3 missing evidence was accepted before fallback event: %',report;
  end if;
end$$;

select public.s2_log_event(
  current_setting('gal.ca376_run_id')::uuid,
  (select room_code from public.game_runs where run_id=current_setting('gal.ca376_run_id')::uuid),
  null,'puzzle_resolved_system_fallback',null,
  jsonb_build_object('resolution_source','system_fallback','behavior_scoring',false,'text_key','act03.015')
);

do $$declare report jsonb;begin
  report:=public.s8_verify_integrity(current_setting('gal.ca376_run_id')::uuid);
  if report#>>'{obligations,act3.puzzle_resolution,state}' is distinct from 'present'
    or report#>>'{obligations,act3.puzzle_resolution,evidence_identity,resolution_source}' is distinct from 'system_fallback' then
    raise exception 'Durable ACT3 system fallback was not accepted: %',report;
  end if;
end$$;
select 'PASS CA376 private projections and ACT3 fallback verifier' as result;
rollback;
