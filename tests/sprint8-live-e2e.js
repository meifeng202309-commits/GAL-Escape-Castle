const {rpc,assert,auth,fixture,sprint6,vote,state}=require('./sprint5-live-e2e');
async function completeSprint5(f){
 await sprint8Vote(f,['escape','1897','trapped']);await sprint8Vote(f,['escape','1897','trapped']);await rpc('s5_advance',auth(f,0));
 await rpc('s9_inspect_pocket_item',{...auth(f,2),p_item_key:'linda_stopped_watch'});
 await rpc('s3_set_item_view',{...auth(f,2),p_item_key:'linda_stopped_watch',p_target_view:'back'});
 await sprint8Vote(f,['clock_a','clock_a','clock_c']);await sprint8Vote(f,['clock_c','clock_c','clock_b']);await rpc('s5_advance',auth(f,0));
 for(const [i,p_choice_id]of [[0,'main_gate'],[1,'west_tower'],[2,'compare']])await rpc('s5_submit_private_choice',{...auth(f,i),p_client_request_id:crypto.randomUUID(),p_choice_id});
 await rpc('s3_share_photo',{...auth(f,2),p_recipient_role:'GAL-B',p_source_item_key:'linda_closure_order',p_source_view:'front'});
 f.sharedObservationCopies=0;for(const i of [0,1,2]){const shared=await rpc('s11_share_pocket_with_team',auth(f,i));f.sharedObservationCopies+=shared.new_observation_copies;const repeat=await rpc('s11_share_pocket_with_team',auth(f,i));assert(repeat.ok&&repeat.new_observation_copies===0&&repeat.new_photo_copies===0,'repeat team share created copies')}
 assert(f.sharedObservationCopies>=2&&f.sharedObservationCopies%2===0,'fixture shared no real observation with both teammates');
 await sprint8Vote(f,['west_tower','west_tower','main_gate']);await rpc('s5_advance',auth(f,0));
 const s=await state(f);assert(s.state.phase_key==='complete','Sprint5 setup did not complete');
}
async function sprint8Vote(f,choices){
 if((process.env.S8_MODE||'audit')==='audit')return vote(f,choices);
 const before=await rpc('s5_get_discussion_state',auth(f,0));
 await rpc('s5_teacher_open_vote',{p_room_code:f.room,p_teacher_token:f.teacher});
 const voting=await rpc('s5_get_discussion_state',auth(f,0));assert(voting.discussion.status==='voting','Teacher-governed NORMAL vote did not open');
 for(let i=0;i<3;i++)await rpc('s5_submit_vote',{...auth(f,i),p_expected_discussion_session_id:before.discussion.discussion_session_id,p_expected_vote_round:before.discussion.vote_round,p_client_request_id:crypto.randomUUID(),p_choice_id:choices[i]});
}
async function main(){
 const mode=process.env.S8_MODE||'audit',f=await fixture(mode,mode==='audit');await completeSprint5(f);await sprint6(f,'take');
 const ready=await rpc('s6_get_player_state',auth(f,0));const expectedRunId=ready.state.run_id;
 const requests=[0,1,2].map(i=>({...auth(f,i),p_client_request_id:crypto.randomUUID(),p_expected_run_id:expectedRunId}));
 const finals=await Promise.all(requests.map(body=>rpc('s8_finalize',body)));const finalized=finals.find(x=>x.session_integrity_verified)||finals[0];
 assert(finalized.session_integrity_verified&&finalized.game_completed&&finalized.export_ready,'final flags missing');
 assert(finals.every(x=>x.ok),'concurrent finalizers did not converge successfully');
 const body=requests[0];
 const replay=await rpc('s8_finalize',body);assert(replay.idempotent_replay,'duplicate finalization was not idempotent');
 const player=await rpc('s8_get_player_state',auth(f,1));assert(player.active&&player.phase_key==='act14_complete'&&player.text_keys.join(',')==='act14.001,act14.002,act14.003,act14.004,act14.005','ACT14 reconnect state failed');
 if(mode==='audit')assert(player.integrity_report?.obligations?.['act3.puzzle_resolution']?.evidence_identity?.resolution_source==='system_fallback','ACT3 fallback did not survive actual finalization');
 const result=await rpc('s8_export_session',{p_room_code:f.room,p_teacher_token:f.teacher,p_run_id:finalized.run_id});
 assert(new Date(result.json.header.exported_at).getTime()>Date.now()-30000,'exported_at is not export-generation time');
 const suffix=mode==='audit'?'_audit':'';assert(result.json_filename.endsWith(`${finalized.run_id}${suffix}.json`)&&result.csv_filename.endsWith(`${finalized.run_id}${suffix}.csv`),`${mode} filenames invalid`);
 const finalState=await rpc('s8_get_finalization_state',{p_room_code:f.room,p_teacher_token:f.teacher});
 assert(result.json.header.export_schema_version==='1.1'&&finalState.export_schema_version===result.json.header.export_schema_version&&finalized.export_schema_version===result.json.header.export_schema_version,'schema-version authorities diverged');
 assert(result.json.header.session_integrity_verified,'canonical header invalid');
 const ids=new Set(f.players.map(p=>p.player_id)),sharedRows=result.json.evidence.shared_observations,rowsOk=rows=>Array.isArray(rows)&&rows.length===f.sharedObservationCopies&&rows.every(x=>ids.has(x.shared_by)&&ids.has(x.received_by)&&x.shared_by!==x.received_by&&x.observation_key&&/^act\d/.test(x.display_text_key)&&x.shared_at)&&new Set(rows.map(x=>`${x.shared_by}.${x.observation_key}`)).size*2===rows.length;
 assert(rowsOk(sharedRows),'completed export lost the actual shared-observation rows');
 assert(result.csv.split('\n').filter(line=>line.includes('"observation_shared"')).length===f.sharedObservationCopies,'completed CSV does not carry one row per shared observation');
 const snapshot=await rpc('s10_export_session_snapshot',{p_room_code:f.room,p_teacher_token:f.teacher,p_run_id:finalized.run_id});
 assert(snapshot.snapshot_type==='final_snapshot'&&rowsOk(snapshot.json.evidence.shared_observations)&&Array.isArray(snapshot.json.evidence.shared_photos),'snapshot export lost the actual shared-observation rows');
 for(const key of ['early_choices','knowledge_provenance','discussion_transcript','votes','pressure_choices','teacher_overrides','behavior_validity'])assert(Array.isArray(result.json[key]),`missing ${key}`);
 assert(result.json.early_choices.length===3&&result.json.early_choices.every(x=>x.act1.locked_at&&x.act2_first_meeting.locked_at&&x.act4.locked_at),'early behavior evidence incomplete');
 const serialized=JSON.stringify(result.json);for(const secret of ['teacher_token','join_code','session_token','service_role','supabase_key'])assert(!serialized.toLowerCase().includes(secret),'secret-like export field found');
 assert(result.csv.split('\n')[0]==='timestamp,event_type,run_id,scene_id,phase_key,step_key,actor_id,payload_json,validity','CSV columns invalid');
 assert(player.integrity_report.obligations['act12.station_c'].state==='not_applicable'&&player.integrity_report.obligations['act12.station_c'].reason_code==='golden_key_watcher_path','legitimate branch absence was not accepted');
 assert(result.json.header.run_mode===mode&&result.json.header.behavior_dataset_eligible===(mode==='normal'),'run mode metadata invalid');
 await rpc('s10_prepare_room_for_next_run',{p_room_code:f.room,p_teacher_token:f.teacher,p_expected_run_id:finalized.run_id});
 await Promise.all(f.joins.map(p_join_code=>rpc('s1_join_player',{p_room_code:f.room,p_join_code})));
 const next=await rpc('s9_start_formal_game',{p_room_code:f.room,p_teacher_token:f.teacher,p_run_mode:mode});assert(next.run_id!==finalized.run_id,'completed run still blocks a new run');
 const prior=await rpc('s8_export_session',{p_room_code:f.room,p_teacher_token:f.teacher,p_run_id:finalized.run_id});assert(prior.json.header.run_id===finalized.run_id,'completed export was lost after next run start');
 assert(rowsOk(prior.json.evidence.shared_observations),'completed export lost shared observations after next run start');
 const nextSnapshot=await rpc('s10_export_session_snapshot',{p_room_code:f.room,p_teacher_token:f.teacher,p_run_id:next.run_id});assert(nextSnapshot.json.evidence.shared_observations.length===0,'previous-run shared observations leaked into the next run snapshot');
 console.log(`Sprint 8 ${mode.toUpperCase()} live E2E passed.`);
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1});
