import http from "node:http";
import path from "node:path";
import {readFile,mkdir} from "node:fs/promises";
import {createRequire} from "node:module";
import {resolveApprovedRuntimePage} from "../src/content/runtime-page-text.generated.js";
const require=createRequire(import.meta.url),{chromium}=require("playwright"),{createPilotState,installPlayerRoutes,installTeacherRoutes}=require("./helpers/v4-two-scene-pilot-driver.js");
const root=process.cwd(),chrome=process.env.GAL_A1_BROWSER||(process.platform==="win32"?"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe":null),out=path.join(root,"docs/reports/remediation/ui/v4-player/screenshots");
const assert=(value,message)=>{if(!value)throw new Error(message)},wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function mime(file){return file.endsWith(".html")?"text/html":file.endsWith(".css")?"text/css":file.endsWith(".js")||file.endsWith(".mjs")?"text/javascript":file.endsWith(".webp")?"image/webp":"application/octet-stream"}
async function server(){const instance=http.createServer(async(req,res)=>{try{const relative=decodeURIComponent(new URL(req.url,"http://x").pathname).replace(/^\/+/,"")||"index.html",file=path.resolve(root,relative);assert(file.startsWith(root+path.sep),"path escape");const bytes=await readFile(file),range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||"");if(file.endsWith(".mp4")&&range){const from=Number(range[1]),to=range[2]?Number(range[2]):bytes.length-1;res.writeHead(206,{"Content-Type":"video/mp4","Accept-Ranges":"bytes","Content-Range":`bytes ${from}-${to}/${bytes.length}`,"Content-Length":to-from+1,"Cache-Control":"no-store"});res.end(bytes.subarray(from,to+1));return}res.writeHead(200,{"Content-Type":file.endsWith(".mp4")?"video/mp4":mime(file),...(file.endsWith(".mp4")?{"Accept-Ranges":"bytes"}:{}),"Cache-Control":"no-store"});res.end(bytes)}catch{res.writeHead(404);res.end()}});await new Promise(resolve=>instance.listen(0,"127.0.0.1",resolve));return{instance,url:`http://127.0.0.1:${instance.address().port}`}}

async function openPlayer(browser,base,state,index,viewport={width:1366,height:768},healthyAssets=false){const context=await browser.newContext({viewport,deviceScaleFactor:1}),page=await context.newPage();await page.addInitScript(()=>{globalThis.__GAL_A1_TEST_HOOKS__={}});await installPlayerRoutes(page,state.sceneMode,{state,playerIndex:index});if(healthyAssets){const paths={prop_anna_diary_open:"assets/staging/prop_anna_diary_open/v001/prop_anna_diary_open__v001.webp",prop_linda_watch_face:"assets/staging/prop_linda_watch_face/v001/prop_linda_watch_face__v001.webp",prop_linda_watch_back:"assets/staging/prop_linda_watch_back/v001/prop_linda_watch_back__v001.webp",prop_gitte_castle_map:"assets/staging/prop_gitte_castle_map/v001/prop_gitte_castle_map__v001.webp",prop_gitte_number_note_front:"assets/staging/prop_gitte_number_note_front/v001/prop_gitte_number_note_front__v001.webp",prop_gitte_number_note_back:"assets/staging/prop_gitte_number_note_back/v001/prop_gitte_number_note_back__v001.webp",prop_linda_closure_order:"assets/staging/prop_linda_closure_order/v001/prop_linda_closure_order__v001.webp",prop_linda_star_key:"assets/staging/prop_linda_star_key/v001/prop_linda_star_key__v001.webp","shared.portrait_hall":"assets/staging/shared.portrait_hall/v001/shared.portrait_hall__v001.webp","shared.west_tower_payoff":"assets/staging/shared.west_tower_payoff/v001/shared.west_tower_payoff__v001.webp","overlay.portrait_eyes_open":"assets/staging/overlay.portrait_eyes_open/v001/overlay.portrait_eyes_open__v001.webp"};await page.route("**/rest/v1/rpc/asset_resolve",route=>{const key=route.request().postDataJSON()?.p_asset_key,file=paths[key];return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(file?{ok:true,storage_path:file}:{ok:false})})});await page.route("**/storage/v1/object/public/**",async route=>{const marker="/storage/v1/object/public/",relative=new URL(route.request().url()).pathname.split(marker)[1],file=path.resolve(root,relative);return route.fulfill({status:200,contentType:"image/webp",body:await readFile(file)})})}await page.goto(`${base}/index.html`,{waitUntil:"networkidle"});await page.locator(state.sceneMode==="page"?"#sprint3bText .localized-line":["act9","act10"].includes(state.sceneMode)?"#s6MessageText":["act6","act8"].includes(state.sceneMode)?"#s5SceneImage":"#libraryCode").first().waitFor();return{context,page}}

async function act10Gate(browser,base){const state=createPilotState("act10"),clients=[];try{
  state.privateChoices=[{role_slot:"GAL-A",choice_id:"take"},{role_slot:"GAL-B",choice_id:"leave"},{role_slot:"GAL-C",choice_id:"take"}];
  for(let i=0;i<3;i++)clients.push(await openPlayer(browser,base,state,i));
  const composer=clients[0].page,receiver=clients[1].page,selector="#sprint6DiscussionMount .transcript";
  assert(await composer.locator('#sprint3bActions [data-s6-rpc="s6_close_discussion_v2"]').count()===1,"ACT10 progression control is not in ACTION");
  assert(await composer.locator('#sprint6DiscussionMount [data-s6-rpc="s6_close_discussion_v2"]').count()===0,"ACT10 progression control remained in Discussion");
  assert(!(await composer.locator("#sprint3bText").innerText()).includes("GAL-A:"),"ACT10 private role choices appeared in Runtime");
  assert(await receiver.locator(selector).evaluate(node=>node.scrollHeight-node.scrollTop-node.clientHeight<=24),"fresh transcript did not start at bottom");
  await composer.locator("#s6MessageText").evaluate(node=>{globalThis.__integratedImeNode=node;node.focus();node.dispatchEvent(new CompositionEvent("compositionstart",{bubbles:true,data:"ni"}));node.value="ni";node.dispatchEvent(new InputEvent("input",{bubbles:true,data:"ni",inputType:"insertCompositionText",isComposing:true}))});
  for(let i=0;i<3;i++)await composer.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
  assert(await composer.locator("#s6MessageText").evaluate(node=>node===globalThis.__integratedImeNode&&node.value==="ni"),"native IME node/value changed across three production refreshes");
  await composer.locator("#s6MessageText").evaluate(node=>{node.value="你好";node.dispatchEvent(new CompositionEvent("compositionend",{bubbles:true,data:"你好"}))});await composer.locator("#s6MessageForm button").click();
  await receiver.waitForFunction(s=>document.querySelector(s)?.textContent.includes("你好"),selector);await composer.waitForFunction(()=>document.querySelector("#s6MessageText")?.value==="");
  for(let i=0;i<3;i++){const text=`integrated-player-${i+1}`;await clients[i].page.fill("#s6MessageText",text);await clients[i].page.locator("#s6MessageForm button").click();await receiver.waitForFunction(({s,text})=>document.querySelector(s)?.textContent.includes(text),{s:selector,text})}
  await receiver.locator(selector).evaluate(node=>{node.scrollTop=40});await composer.fill("#s6MessageText","anchor-check");await composer.locator("#s6MessageForm button").click();await receiver.waitForFunction(s=>document.querySelector(s)?.textContent.includes("anchor-check"),selector);assert(Math.abs(await receiver.locator(selector).evaluate(node=>node.scrollTop)-40)<=2,"scrolled-up anchor changed");
  await mkdir(out,{recursive:true});for(const size of[{width:1366,height:768},{width:1280,height:720}]){await receiver.setViewportSize(size);const metrics=await receiver.evaluate(()=>({overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,zoom:devicePixelRatio}));assert(!metrics.overflow&&metrics.zoom===1,`ACT10 viewport gate failed at ${size.width}x${size.height}`);await receiver.screenshot({path:path.join(out,`integrated-act10-${size.width}x${size.height}.png`),fullPage:true})}
  const teacherContext=await browser.newContext({viewport:{width:1366,height:768},deviceScaleFactor:1}),teacher=await teacherContext.newPage();await installTeacherRoutes(teacher,state);await teacher.goto(`${base}/teacher.html`,{waitUntil:"networkidle"});await teacher.fill("#roomCode","V4PILOT");await teacher.fill("#teacherToken","PILOT-TEACHER");await teacher.click("#watchButton");await teacher.locator("#openVoteButton:not([disabled])").waitFor();await teacher.click("#openVoteButton");await teacher.waitForFunction(()=>["Voting opened.","Canonical gameplay controls the discussion phases."].includes(document.querySelector("#discussionTeacherStatus")?.textContent));assert(state.teacherOpenVote.length===1&&state.phase==="act10_final_vote","Teacher Open Vote was not committed exactly once");await teacherContext.close();
  await composer.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
  assert((await composer.locator("#sprint3bText").innerText()).includes("Stem nu over de vraag of jullie de gouden sleutel zullen meenemen."),"ACT10 formal vote cue missing after discussion closure");
  assert(!(await composer.locator("#sprint3bText").innerText()).includes("GAL-A:"),"ACT10 private choices reappeared after vote opened");
  return{messages:state.sent.length,teacherOpenVote:state.teacherOpenVote.length};
}finally{for(const client of clients)await client.context.close()}}

async function act3AndViewportGate(browser,base){const state=createPilotState("act3"),client=await openPlayer(browser,base,state,1,{width:1280,height:720},true),{page,context}=client;try{
  assert(await page.locator("#formalSceneMount #s3bSceneImage").count()===1,"formal ACT3 scene media was not routed to Scene");assert(await page.locator("#sprint3bText #s3bSceneImage").count()===0,"formal ACT3 scene media remained in Runtime");assert(await page.locator("#sprint3bActions #libraryCodeForm").count()===1,"ACT3 executable input did not remain in Action");
  await page.fill("#libraryCode","739");await page.locator("#libraryCodeForm button").click();await page.waitForFunction(()=>document.querySelector("#libraryCode")?.value==="");assert(state.librarySubmits.length===1&&state.librarySubmits[0].p_code==="41739","ACT3 did not submit 41739 exactly once");
  await page.locator("#pocketMount [data-select-pocket-item=anna_servant_diary]").click();await page.locator("#pocketMount [data-inspect-item=anna_servant_diary]").click();await page.locator("#pocketMount [data-pocket-item=anna_servant_diary]").waitFor();
  await page.locator("#pocketMount [data-select-pocket-item=linda_stopped_watch]").click();await page.locator("#pocketMount [data-flip-item=linda_stopped_watch]").click();await page.waitForFunction(()=>document.querySelector("#pocketMount [data-flip-item=linda_stopped_watch]")?.dataset.targetView==="front");
  const media=[];for(const item of["gitte_number_note","anna_servant_diary","linda_stopped_watch","linda_closure_order","linda_star_key"]){await page.locator(`#pocketMount [data-select-pocket-item=${item}]`).click();const inspect=page.locator(`#pocketMount [data-inspect-item=${item}]`);if(await inspect.count())await inspect.click();const image=page.locator(`#pocketMount [data-pocket-item=${item}] img[data-pocket-asset]`);await image.waitFor();await page.waitForFunction(item=>document.querySelector(`#pocketMount [data-pocket-item="${item}"] img`)?.naturalWidth>0,item);media.push(await image.evaluate(node=>({key:node.dataset.pocketAsset,naturalWidth:node.naturalWidth,naturalHeight:node.naturalHeight,clientWidth:node.clientWidth,clientHeight:node.clientHeight,fit:getComputedStyle(node).objectFit})))}assert(media.every(item=>item.naturalWidth>0&&item.naturalHeight>0&&item.clientWidth>0&&item.clientHeight>0&&item.fit==="contain"),"healthy canonical Pocket media did not render with complete contain geometry");
  await page.reload({waitUntil:"networkidle"});await page.locator("#pocketMount [data-select-pocket-item=linda_stopped_watch]").click();await page.locator("#pocketMount [data-flip-item=linda_stopped_watch]").waitFor();assert(await page.locator("#pocketMount [data-flip-item=linda_stopped_watch]").getAttribute("data-target-view")==="front","authoritative watch back view did not survive reconnect");
  await page.locator("#pocketMount [data-select-pocket-item=linda_star_key]").click();await page.waitForFunction(()=>document.querySelector('img[data-pocket-asset="prop_linda_star_key"]')?.naturalWidth>0);await mkdir(out,{recursive:true});for(const size of[{width:1366,height:768},{width:1280,height:720}]){await page.setViewportSize(size);await wait(50);const metrics=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,zoom:devicePixelRatio,columns:getComputedStyle(document.querySelector(".v4-runtime-grid")).gridTemplateColumns}));assert(!metrics.overflow&&metrics.zoom===1,`viewport gate failed at ${size.width}x${size.height}`);assert(metrics.columns.split(" ").length>=2,`two-column layout missing at ${size.width}x${size.height}`);await page.screenshot({path:path.join(out,`integrated-act3-${size.width}x${size.height}.png`),fullPage:true});const accessible=await page.evaluate(()=>{const panel=document.querySelector("#pocketMount"),later=document.querySelector('img[data-pocket-asset="prop_linda_star_key"]');panel.scrollTop=panel.scrollHeight;const p=panel.getBoundingClientRect(),w=later.getBoundingClientRect();return{internalScroll:panel.scrollHeight>panel.clientHeight,reachedBottom:Math.abs(panel.scrollTop-(panel.scrollHeight-panel.clientHeight))<=1,laterItemReachable:w.bottom>p.top&&w.top<p.bottom,fit:getComputedStyle(later).objectFit}});assert(accessible.internalScroll&&accessible.reachedBottom&&accessible.laterItemReachable&&accessible.fit==="contain",`Later Pocket item was not accessible through contained internal scroll at ${size.width}x${size.height}`);await page.screenshot({path:path.join(out,`integrated-act3-pocket-bottom-${size.width}x${size.height}.png`),fullPage:true})}
  const laterMedia=media.map(node=>node.key);for(const key of["prop_gitte_number_note_front","prop_linda_closure_order","prop_linda_star_key"])assert(laterMedia.includes(key),`later Pocket media missing: ${key}`);
  return{submits:state.librarySubmits.length,inspects:state.inspected.length,flips:state.flips.length,healthyMedia:media,laterMedia};
}finally{await context.close()}}

async function act9RuntimeScrollProbe(browser,base){const state=createPilotState("act9"),client=await openPlayer(browser,base,state,0),{page,context}=client;try{assert(await page.locator('[data-s6-rpc="s6_close_discussion_v2"]').isDisabled(),"NORMAL ACT9 exposed Player discussion close");const panel=page.locator(".v4-story-region"),scene=page.locator("#s6SceneImage");await scene.evaluate(node=>node.dataset.identityProbe="stable");const before=await panel.evaluate(node=>{node.scrollTop=Math.floor((node.scrollHeight-node.clientHeight)/2);return{top:node.scrollTop,max:node.scrollHeight-node.clientHeight}});assert(before.max>0&&before.top>0,"ACT9 Runtime fixture did not overflow");await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());const after=await panel.evaluate(node=>node.scrollTop);assert(Math.abs(after-before.top)<=2,"ACT9 Runtime scroll changed after post-routing refresh");assert(await scene.getAttribute("data-identity-probe")==="stable","unchanged ACT9 refresh replaced the Scene image node");state.sceneMode="act10";await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());assert(await page.locator("#s6SceneImage").count()===0,"ACT9→ACT10 state/asset change retained the old Scene image node");return{reproduced:false,preserved:true,sceneIdentityStable:true,sceneIdentityReplacedOnChange:true,before,after}}finally{await context.close()}}

async function act6ImageCycleGate(browser,base){const state=createPilotState("act6"),client=await openPlayer(browser,base,state,2,{width:1280,height:720},true),{page,context}=client;try{const scene=page.locator("#s5SceneImage");await page.waitForFunction(()=>document.querySelector("#s5SceneImage")?.naturalWidth>0);await scene.evaluate(node=>node.dataset.identityProbe="act6-stable");for(let i=0;i<3;i++)await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());assert(await scene.getAttribute("data-identity-probe")==="act6-stable","unchanged ACT6 polls replaced the Scene image node");const act6=await scene.evaluate(node=>({connected:node.isConnected,key:node.dataset.assetKey,width:node.naturalWidth,height:node.naturalHeight,state:node.dataset.assetState}));assert(act6.connected&&act6.key==="shared.portrait_hall"&&act6.width>0&&act6.height>0&&act6.state==="decoded","ACT6 Scene was not the connected decoded portrait asset");await page.locator("#pocketMount [data-select-pocket-item=linda_stopped_watch]").click();await page.locator('#pocketMount img[data-pocket-asset="prop_linda_watch_face"]').waitFor();await page.waitForFunction(()=>document.querySelector('img[data-pocket-asset="prop_linda_watch_face"]')?.naturalWidth>0);state.sceneMode="act8";await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());const changed=page.locator("#s5SceneImage");await page.waitForFunction(()=>document.querySelector("#s5SceneImage")?.naturalWidth>0&&document.querySelector("#s5SceneImage")?.dataset.assetKey==="shared.west_tower_payoff");const act8=await changed.evaluate(node=>({sameProbe:node.dataset.identityProbe||null,connected:node.isConnected,key:node.dataset.assetKey,width:node.naturalWidth,height:node.naturalHeight,state:node.dataset.assetState}));assert(act8.sameProbe===null&&act8.connected&&act8.key==="shared.west_tower_payoff"&&act8.width>0&&act8.height>0&&act8.state==="decoded","genuine ACT6→ACT8 visual change did not replace with the decoded west-tower Scene");return{unchangedPolls:3,act6,act8,role:"GAL-C",pocketAsset:"prop_linda_watch_face"}}finally{await context.close()}}

const pageRole=["GITTE","ANNA","LINDA"];
async function dec03Act9ControlsGate(browser,base){const state=createPilotState("act9"),{page,context}=await openPlayer(browser,base,state,0);try{assert(await page.locator('#sprint3bActions [data-s6-rpc="s6_close_discussion_v2"]').count()===1,"ACT9 Continue is missing from Action");assert(await page.locator('#sprint6DiscussionMount [data-s6-rpc="s6_close_discussion_v2"]').count()===0,"ACT9 Continue remains in Discussion");await page.locator('[data-s6-volume="full"]').click();assert(await page.evaluate(()=>localStorage.getItem("gal.s6.audio-mode"))==="full","ACT9 audio volume choice was not retained");state.sceneMode="act10";await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());assert(await page.locator('[data-s6-volume="full"]').getAttribute("aria-pressed")==="true","Audio volume choice disappeared after phase refresh");return{continueInAction:true,volumePersists:true}}finally{await context.close()}}
async function annaAct6VoiceAckGate(browser,base){
  const state=createPilotState("page"),s3b=pageS3b({scene_id:"act6_portrait",phase_key:"act6_vote",text_key:"act06.001"},{act6_entered_at:"2026-11-27T00:00:00Z"});
  state.s3bOverride=s3b;
  // CA386 slide 12: the acknowledgement is offered only once all three have entered (canonical discussion exists); the waiting frame is covered in ca386Dec10Gate.
  state.s5Override={...pageS5({act_no:6,phase_key:"act6_vote"}),run_id:"page-run",castle_voice_intro_acknowledged:false,castle_voice_intro_key:"runtime.castle_voice.first_audible",canonical_discussion:{discussion_session_id:"page-discussion"}};
  state.s5DiscussionOverride={active:false};
  const {page,context}=await openPlayer(browser,base,state,1);
  try{
    await page.route("**/rest/v1/rpc/s10_ack_castle_voice_intro",route=>{const body=route.request().postDataJSON();assert(body.p_expected_run_id==="page-run","Anna ACK sent wrong run identity");state.s5Override.castle_voice_intro_acknowledged=true;state.s5Override.canonical_discussion={discussion_session_id:"page-discussion"};state.s5DiscussionOverride={active:true,discussion:{discussion_session_id:"page-discussion",vote_round:1,status:"voting",phase_deadline:"2099-01-01T00:00:00Z",topic:"act06.001",require_final_vote:true,vote_options:[{id:"escape",label:"act06.007"}]},messages:[],initial_choices:[],revealed_votes:[],vote_history:[],submitted_vote_count:0,my_vote:null};return route.fulfill({status:200,contentType:"application/json",body:'{"acknowledged":true}'})});
    const ack=page.locator('[data-s5-rpc="s10_ack_castle_voice_intro"]');await ack.waitFor();assert(await ack.isVisible()&&await ack.isEnabled(),"Anna ACT6 voice ACK unavailable before ballot");await ack.click();await page.locator('[data-vote-id="escape"]').waitFor();assert(await page.locator('[data-vote-id="escape"]').isEnabled(),"Anna ACT6 ballot unavailable after voice ACK");assert((await page.locator('#sprint3bText').innerText()).includes("Het grote portret kijkt jullie aan."),"Shared portrait introduction disappeared after ACK");assert((await page.locator('#sprint3bText').innerText()).includes("Stem nu bij Action"),"Open ballot guidance is missing from Runtime");assert(!(await page.locator('#discussionPanel').innerText()).includes("Stem nu bij Action"),"Open ballot guidance leaked into Discussion");assert(await page.locator('[data-vote-id="escape"]').evaluate(node=>Boolean(node.closest(".v4-action-region"))),"ACT6 ballot is not in the Action region");
    return{role:"GAL-B",ack:"visible_and_accepted",vote:"eligible"};
  }finally{await context.close()}
}
function pageS3b(scene,me={},flow={}){return{active:true,run_id:"page-run",scene,flow:{puzzle_resolved_at:null,puzzle_locked_prefix:"",puzzle_hint_stage:0,...flow},me:{first_meeting_locked_at:"locked",grab_complete:true,left_start_room:true,route_update_ack_at:null,player_location:"library",act1_stage:"complete",...me},queued_first_messages:[],act4_revealed:[]}}
function pageS5(state,presentation_text_key="act06.001"){return{active:true,state:{run_id:"page-run",vote_round:1,...state},presentation_text_key,private_choices_revealed:[],my_private_choice:null,castle_voice_intro_acknowledged:true}}
function pageS6(state,extra={}){return{active:true,run_id:"page-run",state:{run_id:"page-run",act9_step:1,round_no:1,gold_key:false,red_activated:false,blue_activated:false,feedback_text_keys:[],...state},scene_asset_key:null,discussion:null,private_choices_revealed:[],audio_occurrence:null,...extra}}
async function ca376NoticeUniquenessGate(browser,base){
 const state=createPilotState("page");
 state.s3bOverride=pageS3b({scene_id:"act6_portrait",phase_key:"act6_discussion",text_key:"act06.001"},{act6_entered_at:"2026-12-06T00:00:00Z"});
 state.s5Override=pageS5({act_no:6,phase_key:"act6_discussion"});
 state.s5DiscussionOverride={active:true,discussion:{discussion_session_id:"ca376-round-1",topic:"act06.001",status:"discussion",vote_round:1,phase_deadline:null,require_final_vote:true,vote_options:[]},initial_choices:[],messages:[],submitted_vote_count:0,my_vote:null,revealed_votes:[],vote_history:[]};
 const {page,context}=await openPlayer(browser,base,state,0);
 try{
  for(let i=0;i<3;i++)await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
  assert(await page.locator("#sprint3bText [data-discussion-runtime-guidance]").count()===1,"ACT6 Runtime guidance duplicated across repeated polls");
  state.s5DiscussionOverride.discussion={...state.s5DiscussionOverride.discussion,discussion_session_id:"ca376-round-2",vote_round:2};
  state.s5DiscussionOverride.vote_history=[{vote_round:1,outcome:{type:"no_consensus"},votes:[]}];
  for(let i=0;i<3;i++)await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
  assert(await page.locator("#sprint3bText .tie-retry-instruction").count()===1,"ACT6 no-consensus cue duplicated on new round");
  assert(await page.locator("#sprint3bText [data-discussion-runtime-guidance]").count()===0,"Generic vote cue contradicted no-consensus retry");
  state.s5DiscussionOverride.discussion={...state.s5DiscussionOverride.discussion,discussion_session_id:"ca377-topic",vote_round:1,topic:"CA377 unchanged topic"};
  state.s5DiscussionOverride.vote_history=[];
  for(let i=0;i<3;i++){
   await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
   const notices=page.locator("#sprint3bText [data-discussion-runtime-guidance]");
   assert(await notices.count()===1&&((await notices.textContent()).match(/CA377 unchanged topic/g)||[]).length===1,"Eligible topic disappeared or duplicated on unchanged frame");
  }
  return{sameRoundNotice:1,newRoundRetry:1,stableEligibleTopic:1};
 }finally{await context.close()}
}
async function ca376ClockGate(browser,base){const state=createPilotState("page");state.s3bOverride=pageS3b({scene_id:"act7_clock_room",phase_key:"act7_vote",text_key:"act07.001"},{act6_entered_at:"2026-12-06T00:00:00Z"});state.s5Override=pageS5({act_no:7,phase_key:"act7_vote",act7_wrong_attempts:0});const {page,context}=await openPlayer(browser,base,state,0);try{const dials=page.locator("#formalSceneMount .clock-dials .clock");assert(await dials.count()===3,"ACT7 lost one animated dial");const geometry=await page.locator("#formalSceneMount .clock-stage").evaluate(stage=>{const image=stage.querySelector("#s5SceneImage").getBoundingClientRect(),dials=[...stage.querySelectorAll(".clock-dials .clock")].map(node=>({top:node.getBoundingClientRect().top,name:getComputedStyle(node.querySelector(".hand")).animationName,direction:getComputedStyle(node.querySelector(".hand")).animationDirection}));return{imageBottom:image.bottom,dials,times:[...stage.querySelectorAll(".clock-unit>span")].map(node=>node.textContent)}});assert(geometry.dials.every(dial=>dial.top>=geometry.imageBottom-1),"ACT7 dials obscure the scene artwork");assert(geometry.dials[0].name==="clock-turn"&&geometry.dials[0].direction==="normal"&&geometry.dials[1].direction==="reverse"&&geometry.dials[2].name==="none","ACT7 clockwise/counterclockwise/stopped hands are incorrect");assert(geometry.times.join() === "23:54,11:54,23:49","ACT7 clock times or A/B/C association changed");return geometry}finally{await context.close()}}
async function ca376SharedMapGate(browser,base){const state=createPilotState("page");state.s3bOverride=pageS3b({scene_id:"act5_inspect_first",phase_key:"post_inspection_route",text_key:"act04-05.016"});state.s5Override={active:false};state.pocketOverride={active:true,items:[],group_items:[],observations:[],shared_photos:[{source_item_key:"gitte_castle_map",label_text_key:"item.castle_map"}],inspected_item_keys:[],scene:{allow_share_photo:false}};const clients=[];try{for(const role of [1,2])clients.push(await openPlayer(browser,base,state,role,{width:1280,height:720},true));for(const {page} of clients){const image=page.locator('#pocketMount img[data-pocket-asset="prop_gitte_castle_map"]');await image.waitFor();await page.waitForFunction(()=>document.querySelector('#pocketMount img[data-pocket-asset="prop_gitte_castle_map"]')?.naturalWidth>0);assert(await image.isVisible(),"Shared map graphic did not appear in recipient Pocket")};return{anna:true,linda:true,decoded:true}}finally{for(const client of clients)await client.context.close()}}
async function runtimePageCoverageGate(browser,base){
  const cases=[];
  for(let role=0;role<3;role++)cases.push({role,page:1,s3b:pageS3b({scene_id:"act1_wake_up",phase_key:"opening",text_key:"act01-g.001"},{act1_stage:"opening",act1_text_keys:[]})});
  cases.push({role:0,page:7,s3b:pageS3b({scene_id:"act2_first_meeting",phase_key:"route_update",current_route_target:"library",text_key:"act02.032"})});
  cases.push({role:2,page:11,s3b:pageS3b({scene_id:"act2_first_meeting",phase_key:"route_update",current_route_target:"chapel",text_key:"act02.032"})});
  cases.push({role:1,page:28,s3b:pageS3b({scene_id:"act5_inspect_first",phase_key:"post_inspection_route",text_key:"act04-05.016"})});
  for(const [route,page] of [["known",29],["unknown",30]])cases.push({role:1,page,s3b:pageS3b({scene_id:"act5_route",phase_key:"complete",text_key:"act04-05.019"},{act6_entered_at:null},{terminal_state:"SPRINT3B_COMPLETE",group_route:route}),s5:pageS5({act_no:5,phase_key:"act5_complete"})});
  for(let role=0;role<3;role++)for(const [key,page] of [["act06.008",31],["act06.006",32],["act06.007",33],["act06.009",34],["act06.010",35]])cases.push({role,page,s3b:pageS3b({scene_id:"act6_portrait",phase_key:"act6_answer",text_key:key}),s5:pageS5({act_no:6,phase_key:"act6_answer"},key)});
  for(const attempts of [0,3])cases.push({role:0,page:36+attempts,s3b:pageS3b({scene_id:"act7_clock",phase_key:"act7_vote",text_key:"act07.001"}),s5:pageS5({act_no:7,phase_key:"act7_vote",act7_wrong_attempts:attempts})});
  for(const [route,page] of [["main_gate",40],["west_tower",41]])cases.push({role:2,page,s3b:pageS3b({scene_id:"act8_route",phase_key:"act8_route",text_key:"act08.005"}),s5:pageS5({act_no:8,phase_key:"act8_route",route_taken_act8:route})});
  for(let role=0;role<3;role++)cases.push({role,page:42,s3b:pageS3b({scene_id:"act9_hall",phase_key:"act9_discussion",text_key:"act09.004"}),s6:pageS6({act_no:9,phase_key:"act9_discussion"},{private_clue:{text_key:"act09.006"}})});
  for(const [keys,page] of [[['act09.017','act09.018'],45],[['act09.023','act09.024','act09.006'],49],[['act09.007'],50],[['act09.023','act09.024'],51],[['act09.026','act09.027'],52]])cases.push({role:1,page,s3b:pageS3b({scene_id:"act9_hall",phase_key:"act9_console",text_key:"act09.004"}),s6:pageS6({act_no:9,phase_key:"act9_console",feedback_text_keys:keys})});
  for(const [gold,page] of [[true,54],[false,55]])cases.push({role:0,page,s3b:pageS3b({scene_id:"act10_key",phase_key:"act10_result",text_key:gold?"act10.008":"act10.009"}),s6:pageS6({act_no:10,phase_key:"act10_result",gold_key:gold})});
  cases.push({role:0,page:56,s3b:pageS3b({scene_id:"act11_gate",phase_key:"act11_discussion",text_key:"act11.001"}),s6:pageS6({act_no:11,phase_key:"act11_discussion"})});
  for(const [stage,page,gold] of [[1,60,false],[2,61,false],[3,70,false],[13,68,true]])cases.push({role:2,page,s3b:pageS3b({scene_id:"act12_gate",phase_key:"act12_cinematic",text_key:"act12.017"}),s6:pageS6({act_no:12,phase_key:"act12_cinematic",cinematic_stage:stage,gold_key:gold})});
  cases.push({role:1,page:71,s3b:pageS3b({scene_id:"act13_escape",phase_key:"act13_escape",text_key:"act13.001"}),s6:pageS6({act_no:13,phase_key:"act13_escape"},{act13_continue_at:"2099-01-01T00:00:00Z"})});
  const checked=[];
  for(let role=0;role<3;role++){const roleCases=cases.filter(item=>item.role===role),state=createPilotState("page"),first=roleCases[0];state.s3bOverride=first.s3b;state.s5Override=first.s5||{active:false};state.s6Override=first.s6||{active:false};state.pocketOverride={active:false};const {context,page}=await openPlayer(browser,base,state,role);try{for(let index=0;index<roleCases.length;index++){const item=roleCases[index],id=`${pageRole[role]}-${String(item.page).padStart(3,"0")}`;console.log(`GA152 browser probe ${id}`);state.s3bOverride=item.s3b;state.s5Override=item.s5||{active:false};state.s6Override=item.s6||{active:false};if(index)await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());const expected=resolveApprovedRuntimePage(id);assert(expected,`manifest page missing: ${id}`);let displayed;for(let attempt=0;attempt<30;attempt++){displayed=await page.locator("#sprint3bText").evaluate(node=>({nl:[...node.querySelectorAll('[lang="nl"]')].map(x=>x.textContent),zh:[...node.querySelectorAll('[lang="zh"]')].map(x=>x.textContent)}));if(displayed.nl.includes(expected.nl)&&displayed.zh.includes(expected.zh))break;await wait(200)}/* CD292: the page is polled briefly; a refresh already in flight may commit the previous frame first. */assert(displayed.nl.includes(expected.nl)&&displayed.zh.includes(expected.zh),`exact bilingual Runtime page was not displayed: ${id}`);checked.push(id)}}finally{await context.close()}}
  return{checked:checked.length,pageIds:checked,notRun:["remaining aliases sharing the same 41 exact text pairs","ACT7 attempts 1/2","ACT9 STAY page 047"]};
}

async function ca372PassiveAudioWarning(browser,base){
  const state=createPilotState("page");state.s6Override=pageS6({act_no:9,phase_key:"act9_console",act9_step:2,feedback_text_keys:["act09.014"]});state.pocketOverride={active:false};
  const {page,context}=await openPlayer(browser,base,state,0),warning=page.locator("#sprint6AudioWarning");
  try{
    assert(!(await warning.isVisible()),"Audio warning appeared before the blue door opened");
    state.s6Override.state={...state.s6Override.state,act_no:10,phase_key:"act10_private",act9_step:4,feedback_text_keys:["act09.026","act09.027"]};
    await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
    assert(await warning.isVisible()&&(await warning.innerText()).includes("Let op! In het volgende deel"),"Canonical ACTION warning missing at Golden Key appearance");
    assert(!(await page.locator("#sprint3bText").innerText()).includes("Let op! In het volgende deel"),"ACTION warning leaked into Runtime");
    state.s6Override.state={...state.s6Override.state,phase_key:"act10_result",gold_key:true,feedback_text_keys:["act10.008"],feedback_audio_key:"audio.old_alarm_bell"};
    state.s6Override.audio_occurrence_id="22222222-2222-4222-8222-222222222222";
    await page.route("**/rest/v1/rpc/asset_resolve",route=>route.fulfill({status:200,contentType:"application/json",body:'{"ok":true,"storage_path":"audio.old_alarm_bell/v002/alarm.ogg"}'}));
    await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
    assert(await warning.isVisible(),"Audio warning vanished during ACT10 result");
    assert(await page.locator('#sprint3bActions [data-s6-rpc="s6_advance_v2"]').count()===1&&await page.locator("#s6ConfirmAlarm").count()===0,"Superseded confirmation gate still blocks ACT10 progression");
    state.s6Override.state={...state.s6Override.state,act_no:11,phase_key:"act11_allocation",feedback_text_keys:["act11.001"],feedback_audio_key:null};state.s6Override.audio_occurrence_id=null;
    await page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
    assert(!(await warning.isVisible()),"Audio warning persisted into the next ACT");
    return{actionOnly:true,visibleThroughAct10:true,hiddenAtAct11:true,noConfirmationGate:true};
  }finally{await context.close()}
}

// CA380/CA381 Dec08 six-slide checks (existing mock-driven real-runtime browser lane).
async function ca380Dec08Gate(browser,base){
  const refresh=page=>page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
  const runtime=page=>page.locator("#sprint3bText").evaluate(node=>({text:node.textContent,nl:[...node.querySelectorAll('[lang="nl"]')].map(x=>x.textContent),zh:[...node.querySelectorAll('[lang="zh"]')].map(x=>x.textContent),bare:[...node.querySelectorAll("[lang]")].filter(x=>getComputedStyle(x).display==="inline").length}));
  const {LOCALIZATION_CATALOG:catalog}=await import("../src/content/localization.generated.js");
  const result={};
  // Slide 1: after this player's own Continue, the wait for the others is stated above the discoveries.
  {const state=createPilotState("page"),discovery=ack=>pageS3b({scene_id:"act3_library",phase_key:"library_discovery",step_key:"box_opened",text_key:"act03.015"},{library_discovery_ack_at:ack},{puzzle_resolved_at:"2026-12-08T00:00:00Z"});
    state.s3bOverride=discovery(null);state.s5Override={active:false};state.s6Override={active:false};state.pocketOverride={active:false};
    const {page,context}=await openPlayer(browser,base,state,1);try{
    await page.locator('[data-s3b-rpc="s3b_ack_library_discovery"]').waitFor();
    assert(await page.locator("[data-library-discovery-waiting]").count()===0,"ACT3 discovery showed the waiting notice before this player continued");
    await page.locator('[data-s3b-rpc="s3b_ack_library_discovery"]').click();
    assert(state.discoveryAcks.has(1),"ACT3 discovery Continue did not send the acknowledgement");
    state.s3bOverride=discovery("2026-12-08T00:00:05Z");await refresh(page);
    const waiting=page.locator("#sprint3bText [data-library-discovery-waiting]");await waiting.waitFor();
    const order=await page.evaluate(()=>{const wait=document.querySelector("[data-library-discovery-waiting]").getBoundingClientRect(),found=document.querySelector(".library-discovery").getBoundingClientRect();return{waitBottom:wait.bottom,foundTop:found.top}});
    assert(order.waitBottom<=order.foundTop+1,"ACT3 discovery waiting notice is not above the discovery images");
    assert((await waiting.textContent()).includes(catalog["act01-g.031"].zh),"ACT3 discovery waiting notice does not use the canonical waiting copy");
    assert(await page.locator("#sprint3bActions button").count()===0,"ACT3 discovery kept an action after acknowledgement");
    await refresh(page);await refresh(page);assert(await page.locator("[data-library-discovery-waiting]").count()===1,"ACT3 discovery waiting notice duplicated across refresh");
    result.slide1={waitingAboveDiscoveries:true};
  }finally{await context.close()}}
  // Slide 2 was superseded by CA386 slides 3-5 (the wayfinding page is no longer shown); see ca386Dec10Gate.
  // Slide 3: ACT7 solved shows only the current narrative, first, as one bilingual block; animation kept.
  {const state=createPilotState("page");state.s3bOverride=pageS3b({scene_id:"act7_clock_room",phase_key:"act7_vote",text_key:"act07.001"},{act6_entered_at:"2026-12-06T00:00:00Z"});state.s5Override=pageS5({act_no:7,phase_key:"act7_solved",act7_wrong_attempts:0});state.s6Override={active:false};state.pocketOverride={active:false};
    const {page,context}=await openPlayer(browser,base,state,1);try{
      await page.locator('#sprint3bActions [data-s5-rpc="s5_advance"]').waitFor();
      const shown=await runtime(page),solved=["act07.015","act07.016","act07.017"].map(key=>catalog[key]);
      assert(!shown.text.includes(catalog["act07.002"].nl)&&!shown.text.includes(catalog["act07.006"].zh),"ACT7 solved still shows obsolete puzzle instructions");
      assert(shown.nl[0]===solved.map(x=>x.nl).join("\n")&&shown.zh[0]===solved.map(x=>x.zh).join("\n"),"ACT7 solved narrative is not the first bilingual Runtime block");
      assert(shown.bare===0,"ACT7 solved Runtime runs Dutch and Chinese together on one line");
      assert(await page.locator("#formalSceneMount .clock-dials .clock").count()===3,"ACT7 solved lost the clock animation");
      assert(await page.locator("#sprint3bActions > span[lang]").count()===0&&await page.locator("#sprint3bActions button").count()===1,"ACT7 solved Action is not exactly the continue control");
      // same routing mechanism elsewhere: ACT6 answer instruction is routed as a formatted block, not bare inline spans
      state.s5Override=pageS5({act_no:6,phase_key:"act6_answer"},"act06.008");await refresh(page);await page.locator('#sprint3bActions [data-s5-rpc="s5_advance"]').waitFor();
      const act6=await runtime(page);assert(act6.bare===0&&await page.locator('#sprint3bText > .bilingual[data-formal-routed-action] > span[lang="nl"]').count()===1,"ACT6 Runtime or routed Action copy runs Dutch and Chinese together on one line");
      result.slide3={solvedNarrativeFirst:true,obsoleteInstructionsRemoved:true,animationKept:true,routedCopyFormatted:true};
    }finally{await context.close()}}
  // Slides 4 and 5: Gitte and Linda see the new private advice; Anna's is unchanged; each role sees only its own.
  {const advice={0:"act10.001",1:"act10.002",2:"act10.003"},expectNl={0:"Anders hebben jullie niet genoeg mensen om de hoofdpoort te openen.",1:"Anders gaat het alarm af en kunnen ze hier sneller zijn.",2:"Neem zelf je beslissing en draag zelf de gevolgen."},expectZh={0:"带走金钥匙。否则你们打开主门时会人手不够。",1:"不要拿走金钥匙。否则警报会响，它们可能更快来到这里。",2:"自己做决定，自己承担后果"};
    for(const role of [0,1,2]){const state=createPilotState("page");state.s3bOverride=pageS3b({scene_id:"act10_golden_key",phase_key:"act10_private",text_key:"act10.004"},{act6_entered_at:"2026-12-06T00:00:00Z"});state.s5Override={active:false};state.s6Override=pageS6({act_no:10,phase_key:"act10_private",act9_step:4,gold_key:false},{private_clue:{text_key:advice[role]}});state.pocketOverride={active:false};
      const {page,context}=await openPlayer(browser,base,state,role);try{
        await page.locator('#sprint3bActions [data-s6-rpc="s6_submit_private_choice_v2"]').first().waitFor();
        const shown=await runtime(page);
        assert(shown.bare===0,"ACT10 private Runtime runs Dutch and Chinese together on one line");
        for(const other of [0,1,2])assert(shown.text.includes(expectNl[other])===(other===role)&&shown.text.includes(expectZh[other])===(other===role),`ACT10 private advice wrong or leaked for role ${role} versus ${other}`);
      }finally{await context.close()}}
    result.slides4and5={gitteNew:true,lindaNew:true,annaUnchanged:true,isolated:true};}
  // Slide 6: click enlarges a Pocket image to the viewport, survives polling, second click restores, phase change closes.
  {const state=createPilotState("page");state.s3bOverride=pageS3b({scene_id:"act5_inspect_first",phase_key:"post_inspection_route",text_key:"act04-05.016"});state.s5Override={active:false};state.pocketOverride={active:true,items:[],group_items:[],observations:[],shared_photos:[{source_item_key:"gitte_castle_map",label_text_key:"item.castle_map"}],inspected_item_keys:[],scene:{allow_share_photo:false}};
    const viewport={width:1280,height:720},{page,context}=await openPlayer(browser,base,state,1,viewport,true);try{
      const selector='#pocketMount img[data-pocket-asset="prop_gitte_castle_map"]',image=page.locator(selector);await image.waitFor();await page.waitForFunction(sel=>document.querySelector(sel)?.naturalWidth>0,selector);
      const mutating=[];page.on("request",request=>{const name=new URL(request.url()).pathname.split("/").pop();if(/rpc\//.test(request.url())&&!/_get_|asset_resolve|performance|trace/.test(name))mutating.push(name)});
      await image.scrollIntoViewIfNeeded();const before=await image.boundingBox();await image.click();
      const zoom=page.locator(".image-zoom");await zoom.waitFor();
      const box=await zoom.locator("img").boundingBox(),fit=await zoom.locator("img").evaluate(node=>({fit:getComputedStyle(node).objectFit,same:node.src===document.querySelector('#pocketMount img[data-pocket-asset="prop_gitte_castle_map"]').currentSrc}));
      assert(Math.abs(box.width-viewport.width)<=1&&Math.abs(box.height-viewport.height)<=1&&fit.fit==="contain"&&fit.same,"Enlarged image does not fill the viewport with preserved aspect ratio");
      await refresh(page);await refresh(page);assert(await zoom.count()===1,"Polling closed or duplicated the enlarged image");
      await zoom.click();assert(await zoom.count()===0,"Second click did not close the enlarged image");
      const after=await image.boundingBox();assert(Math.abs(after.x-before.x)<=1&&Math.abs(after.y-before.y)<=1&&Math.abs(after.width-before.width)<=1,"Image did not return to its original position");
      await image.click();await zoom.waitFor();await page.keyboard.press("Escape");assert(await zoom.count()===0,"Escape did not close the enlarged image");
      await image.click();await zoom.waitFor();state.s3bOverride=pageS3b({scene_id:"act5_route_discussion",phase_key:"route_discussion",text_key:"act04-05.009"});await refresh(page);assert(await zoom.count()===0,"Phase change left a stale enlarged image open");
      assert(mutating.length===0,`Image enlargement triggered gameplay requests: ${mutating.join()}`);
      result.slide6={fillsViewport:true,survivesPolling:true,secondClickRestores:true,escapeCloses:true,phaseChangeCloses:true,noGameplayRequests:true};
    }finally{await context.close()}}
  return result;
}
// CA386 Dec10 report checks (Teacher PPTX of 2026-12-10).
async function ca386Dec10Gate(browser,base){
  const refresh=page=>page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState());
  const runtime=page=>page.locator("#sprint3bText").evaluate(node=>({text:node.textContent,nl:[...node.querySelectorAll('[lang="nl"]')].map(x=>x.textContent),zh:[...node.querySelectorAll('[lang="zh"]')].map(x=>x.textContent)}));
  const record=async(page,names,calls)=>{for(const name of names)await page.route(`**/rest/v1/rpc/${name}`,route=>{calls.push({name,body:route.request().postDataJSON()});return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true})})})};
  const {LOCALIZATION_CATALOG:catalog}=await import("../src/content/localization.generated.js");
  const quiet=state=>{state.s5Override={active:false};state.s6Override={active:false};state.pocketOverride={active:false}};
  const result={};
  // Slides 3, 4, 5: main-gate consequence has the signpost line; one Continue goes straight to the Library; no wayfinding page.
  {const state=createPilotState("page"),away={player_location:"corridor",route_update_ack_at:"ack"},calls=[];quiet(state);
    const consequence=pageS3b({scene_id:"act2_rendezvous",phase_key:"route_consequence",step_key:"main_gate",text_key:"act02.043",current_route_target:"main_gate"},away,{final_meeting_result:"main_gate"});
    const wayfinding=(me,result)=>pageS3b({scene_id:"act3_library",phase_key:"wayfinding",step_key:"follow_sign",text_key:"act03.001",current_route_target:"library"},me,{final_meeting_result:result});
    state.s3bOverride=consequence;
    const {page,context}=await openPlayer(browser,base,state,2);try{
      await record(page,["s3b_complete_foldback","s3b_follow_sign"],calls);
      const button=page.locator('#sprint3bActions [data-s3b-rpc="s3b_complete_foldback"]');await button.waitFor();
      const mainGate=["act02.043","act02.044","act02.045","runtime.act2.main_gate_signpost"].map(key=>catalog[key]);
      let shown=await runtime(page);
      const fourLines=view=>mainGate.every(line=>view.nl.includes(line.nl)&&view.zh.includes(line.zh))&&view.zh.indexOf(mainGate[3].zh)===view.zh.indexOf(mainGate[0].zh)+3;
      assert(fourLines(shown),"Main-gate consequence does not show the four Teacher lines in order");
      assert(catalog["act02.045"].zh==="看来你无法到达汇合地点。"&&catalog["runtime.act2.main_gate_signpost"].zh==="但是你看到路边有一块路牌，指向图书馆。","Main-gate consequence wording differs from the Teacher text");
      await button.click();await page.waitForFunction(()=>true);await page.waitForTimeout(300);
      assert(calls.map(x=>x.name).join(",")==="s3b_complete_foldback,s3b_follow_sign","Continue did not go from the consequence straight to the Library");
      // Another player pressed first: this player still sees the consequence (not a wayfinding page) and one Continue.
      state.s3bOverride=wayfinding(away,"main_gate");await refresh(page);
      const follow=page.locator('#sprint3bActions [data-s3b-rpc="s3b_follow_sign"]');await follow.waitFor();
      shown=await runtime(page);
      assert(fourLines(shown),"Pending fold-back lost the main-gate consequence");
      assert(!shown.text.includes(catalog["act03.001"].nl)&&!shown.text.includes(catalog["runtime.act3.wayfinding_blocked_route"].nl),"Wayfinding page copy is still shown");
      assert((await follow.textContent()).includes(catalog["act02.042"].nl)&&!(await follow.textContent()).includes(catalog["act03.003"].nl),"Follow-sign button is still shown");
      state.s3bOverride=wayfinding(away,"great_hall");await refresh(page);
      shown=await runtime(page);assert(shown.nl.includes(catalog["act02.038"].nl)&&!shown.text.includes(catalog["act03.001"].nl),"Pending fold-back lost the route-specific consequence");
      // 14 Dec slide 3: every non-library destination says why the way is blocked and that the detour goes via the library.
      for(const[route,zh]of[["great_hall","你们被一道锁着的铁门挡住了去路。\n一个指示牌写着：为了安全，此路已经封死，请从图书馆绕道。"],["west_tower","旁边一块残存的黄铜指示牌写着：请从图书馆绕道。"],["chapel","路上毒蛇遍地，你们不敢再往前走。\n门边的一块指示牌指向图书馆。"],["main_gate","但是你看到路边有一块路牌，指向图书馆。"]]){state.s3bOverride=wayfinding(away,route);await refresh(page);await page.waitForFunction(text=>document.getElementById("sprint3bText").innerText.includes(text.split("\n")[0]),zh);const rt=await page.locator("#sprint3bText").innerText();assert(zh.split("\n").every(line=>rt.includes(line))&&/bibliotheek/.test(rt),"Blocked route "+route+" does not explain the library detour: "+rt)}
      // Slide 5: in the Library, waiting for the others.
      state.s3bOverride=wayfinding({player_location:"library",route_update_ack_at:"ack"},"main_gate");await refresh(page);
      await page.locator("#sprint3bActions .accepted-waiting, #sprint3bText .accepted-waiting").first().waitFor();
      shown=await runtime(page);
      assert(shown.nl.includes(catalog["runtime.act3.entered_library"].nl)&&shown.zh.includes("你们跟随指示牌进入图书馆。"),"Library arrival text is missing");
      assert(await page.locator("#sprint3bActions button").count()===0,"Library waiting state still has an action");
      result.slides3to5={mainGateFourLines:true,singleContinue:true,noWayfindingPage:true,libraryArrival:true};
    }finally{await context.close()}}
  // Slides 7 and 9: discovery text once, without the old duplicate; the ★ overlay only for Linda, frame for everyone.
  {for(const role of [1,2]){const state=createPilotState("page");quiet(state);
    state.s3bOverride=pageS3b({scene_id:"act3_library",phase_key:"library_discovery",step_key:"box_opened",text_key:"act03.015"},{library_discovery_ack_at:null},{puzzle_resolved_at:"2026-12-10T00:00:00Z"});
    const {page,context}=await openPlayer(browser,base,state,role);try{
      await page.locator('[data-s3b-rpc="s3b_ack_library_discovery"]').waitFor();
      const shown=await runtime(page),line=catalog["act03.015"];
      assert(line.zh==="锁发出一声干涩的“卡塔”，打开了。\n你们把里面的东西拿出来看。","Discovery wording differs from the Teacher text");
      assert(shown.zh.filter(x=>x===line.zh).length===1&&shown.text.split(line.nl.split("\n")[0]).length===2,"Discovery text is missing or repeated");
      state.s3bOverride=pageS3b({scene_id:"act4_known_unknown",phase_key:"private_route_choice",step_key:"choice",text_key:"act04-05.001"},{act4_locked_at:null});await refresh(page);
      const marker=page.locator(".act4-door-marker");await marker.waitFor({state:"attached"});
      assert((await marker.textContent()).trim()===(role===2?"★":""),`Door star overlay is wrong for role ${role}`);
    }finally{await context.close()}}
    result.slides7and9={discoveryOnce:true,starOnlyLinda:true};}
  // Slide 12: while the others are still entering ACT6 there is a waiting notice, never a Continue that cannot succeed.
  {const state=createPilotState("page");state.s3bOverride=pageS3b({scene_id:"act6_portrait",phase_key:"act6_vote",text_key:"act06.001"},{act6_entered_at:"2026-12-10T00:00:00Z"});
    state.s5Override={...pageS5({act_no:6,phase_key:"act6_vote"}),run_id:"page-run",castle_voice_intro_acknowledged:false,canonical_discussion:null};state.s6Override={active:false};state.pocketOverride={active:false};
    const {page,context}=await openPlayer(browser,base,state,1);try{
      await page.locator("#sprint3bActions [data-act6-entry-waiting], #sprint3bText [data-act6-entry-waiting]").first().waitFor();
      assert(await page.locator('[data-s5-rpc="s10_ack_castle_voice_intro"]').count()===0&&await page.locator("#sprint3bActions button").count()===0,"ACT6 entry wait still offers a Continue that the server rejects");
      result.slide12={waitingInsteadOfFailingContinue:true};
    }finally{await context.close()}}
  // Slides 2 and 13: independent scrolling with a discussion open; the final vote sits in Action; buttons press and release.
  {const state=createPilotState("page");quiet(state);
    state.s3bOverride=pageS3b({scene_id:"act2_first_contact",phase_key:"meeting_discussion",step_key:"discussion",text_key:"act02.023"},{player_location:"corridor"});
    state.s3bOverride.queued_first_messages=Array.from({length:12},(_,i)=>({display_name:["Gitte","Anna","Linda"][i%3],template_text_key:"act02.029",location_text_key:null}));
    const {page,context}=await openPlayer(browser,base,state,2,{width:1366,height:700});try{
      let discussion={discussion_session_id:"d386",vote_round:1,status:"discussion",phase_deadline:new Date(Date.now()+9e5).toISOString(),require_final_vote:true,vote_options:[{id:"library",label:"Bibliotheek"},{id:"main_gate",label:"Hoofdpoort"}]};
      await page.route("**/rest/v1/rpc/s2_get_player_state",route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({active:true,discussion,messages:[{display_name:"Anna",created_at:new Date().toISOString(),message_text:"hallo"}],vote_history:[],revealed_votes:[],submitted_vote_count:0,my_vote:null})}));
      await refresh(page);await page.locator("#transcript .message").first().waitFor();
      const before=await page.evaluate(()=>{const story=document.getElementById("sprint3bPanel");story.scrollTop=story.scrollHeight;window.scrollTo(0,document.documentElement.scrollHeight);return{story:story.scrollTop,page:scrollY}});
      assert(before.story>100&&before.page>100,`Scroll fixture is not scrollable: ${JSON.stringify(before)}`);
      for(let i=0;i<3;i++)await refresh(page);await page.waitForTimeout(2600);
      const after=await page.evaluate(()=>({story:document.getElementById("sprint3bPanel").scrollTop,page:scrollY}));
      assert(Math.abs(after.page-before.page)<=2&&Math.abs(after.story-before.story)<=2,`Page scroll moved while Runtime was at the bottom: ${JSON.stringify({before,after})}`);
      discussion={...discussion,status:"voting"};await refresh(page);
      const vote=page.locator("#voteArea [data-vote-id]").first();await vote.waitFor();
      assert(await page.locator("#voteArea").evaluate(node=>Boolean(node.closest(".v4-action-region"))&&!node.closest(".v4-discussion-region")),"Final vote is not in the Action region");
      const style=await vote.evaluate(node=>getComputedStyle(node).boxShadow);assert(style&&style!=="none","Buttons have no raised 3D edge");
      assert(/0px 8px 0px 0px/.test(style)&&await vote.evaluate(node=>getComputedStyle(node).marginBottom)==="8px","Buttons do not show the strong 8px key edge");
      result.slides2and13={scrollIndependent:true,voteInAction:true,raisedButtons:true};
    }finally{await context.close()}}
  // Slide 2b: a pressed button stays down while its request is in flight and springs back when it has been executed.
  {const state=createPilotState("page");quiet(state);state.s3bOverride=pageS3b({scene_id:"act2_rendezvous",phase_key:"route_consequence",step_key:"main_gate",text_key:"act02.043",current_route_target:"main_gate"},{player_location:"corridor",route_update_ack_at:"ack"},{final_meeting_result:"main_gate"});
    const {page,context}=await openPlayer(browser,base,state,0);try{
      let release;const held=new Promise(resolve=>{release=resolve});
      await page.route("**/rest/v1/rpc/s3b_complete_foldback",async route=>{await held;return route.fulfill({status:400,contentType:"application/json",body:JSON.stringify({message:"Synthetic failure"})})});
      const button=page.locator('#sprint3bActions [data-s3b-rpc="s3b_complete_foldback"]');await button.waitFor();await button.click();
      await page.waitForTimeout(500);
      assert(await button.evaluate(node=>node.classList.contains("is-pressed")&&getComputedStyle(node).transform!=="none"&&getComputedStyle(node).transform==="matrix(1, 0, 0, 1, 0, 8)"),"Button did not stay pressed while the instruction was in flight");
      release();await page.waitForFunction(()=>!document.querySelector('#sprint3bActions [data-s3b-rpc="s3b_complete_foldback"]')?.classList.contains("is-pressed"),null,{timeout:4000});
      result.slide2b={pressedWhileInFlight:true,releasedWhenExecuted:true};
    }finally{await context.close()}}
  // Slide 16: wrong red-door decision shows the mysterious voice in Runtime.
  {const state=createPilotState("page");state.s3bOverride=pageS3b({scene_id:"act9_great_hall",phase_key:"act9_discussion",text_key:"act09.004"},{act6_entered_at:"2026-12-10T00:00:00Z"});state.s5Override={active:false};state.pocketOverride={active:false};
    state.s6Override=pageS6({act_no:9,phase_key:"act9_discussion",act9_step:1,round_no:2,feedback_text_keys:["act09.023","act09.024","act09.006"]},{private_clue:{text_key:"act09.005"}});
    const {page,context}=await openPlayer(browser,base,state,1);try{
      const voice=page.locator("#sprint3bText [data-red-door-voice]");await voice.waitFor();
      assert((await voice.textContent()).includes("愚蠢的人类，已经告诉你们不能进入红门。让我勉强救你们一次。")&&(await voice.textContent()).includes("重新做决定"),"Red-door voice message differs from the Teacher text");
      state.s6Override=pageS6({act_no:9,phase_key:"act9_discussion",act9_step:1,round_no:2,feedback_text_keys:["act09.022"]},{private_clue:{text_key:"act09.005"}});await refresh(page);
      await page.waitForFunction(()=>!document.querySelector("#sprint3bText [data-red-door-voice]"));
      // 14 Dec slide 8: every repeated ACT9 discussion says why, above the private clue.
      const retry=page.locator("#sprint3bText [data-act9-retry]");await retry.waitFor();
      let rt=await page.locator("#sprint3bText").innerText();assert(rt.includes("门没有反应。")&&rt.indexOf("门没有反应。")<rt.indexOf("你得到一条只对你可见的线索"),"ACT9 wrong-door message is missing or below the clue: "+rt);
      for(const[key,zh]of[["act09.009","这轮投票没有形成共识，所以系统没有执行开门或进入的动作。"],["act09.007","蓝门必须在红门之后才能启动。"]]){state.s6Override=pageS6({act_no:9,phase_key:"act9_discussion",act9_step:1,round_no:3,feedback_text_keys:[key]},{private_clue:{text_key:"act09.005"}});await refresh(page);await page.waitForFunction(text=>document.querySelector("#sprint3bText [data-act9-retry]")?.innerText.includes(text),zh);rt=await page.locator("#sprint3bText").innerText();assert(rt.indexOf(zh)<rt.indexOf("你得到一条只对你可见的线索"),"ACT9 retry message "+key+" is not above the clue")}
      state.s6Override=pageS6({act_no:9,phase_key:"act9_discussion",act9_step:1,round_no:1,feedback_text_keys:[]},{private_clue:{text_key:"act09.005"}});await refresh(page);await page.waitForFunction(()=>!document.querySelector("#sprint3bText [data-act9-retry]"));
      result.dec14slide8={act9RetryExplained:true};
      // CA404-01: page 45 keeps the vote instruction only until this player's own vote is locked.
      {const p45=()=>pageS6({act_no:9,phase_key:"act9_console",feedback_text_keys:["act09.017","act09.018"]}),waitRoute="**/rest/v1/rpc/s9_get_player_wait_state";
        state.s6Override=p45();await refresh(page);await page.waitForFunction(()=>document.querySelector("#sprint3bText").innerText.includes("请投票决定下一步行动。"));
        rt=await page.locator("#sprint3bText").innerText();assert(rt.includes("你们没有进入红门。")&&rt.includes("Stem over jullie volgende actie."),"Page 45 unlocked lost the approved text: "+rt);
        await page.route(waitRoute,route=>route.fulfill({status:200,contentType:"application/json",body:'{"active":true,"my_choice_locked":true}'}));await refresh(page);await page.waitForFunction(()=>!document.querySelector("#sprint3bText").innerText.includes("请投票决定下一步行动。"));
        rt=await page.locator("#sprint3bText").innerText();assert(rt.includes("你们没有进入红门。")&&rt.includes("Jullie zijn niet door de rode deur gegaan.")&&!rt.includes("Stem over jullie volgende actie.")&&!/指示灯|lampje/.test(rt),"Page 45 locked text is wrong: "+rt);
        console.log("CA404-01 locked Runtime:",JSON.stringify(rt),"Action:",JSON.stringify(await page.locator("#sprint3bActions").innerText()));
        await page.unroute(waitRoute);result.ca404={page45LockedHasNoVoteInstruction:true}}
      result.slide16={voiceAfterWrongRedDoor:true,notAfterOtherMistakes:true};
    }finally{await context.close()}}
  // Slide 17: station A has no code entry; one activation press completes and engages the station.
  {const state=createPilotState("page"),calls=[];state.s3bOverride=pageS3b({scene_id:"act12_main_gate",phase_key:"act12_tasks",text_key:"act11.001"},{act6_entered_at:"2026-12-10T00:00:00Z"});state.s5Override={active:false};state.pocketOverride={active:false};
    state.s6Override=pageS6({act_no:12,phase_key:"act12_tasks",act9_step:4,gold_key:false},{allocation:"A",station_task:null});
    const {page,context}=await openPlayer(browser,base,state,0);try{
      await record(page,["s6_complete_station_v2","s6_engage_v2"],calls);
      const activate=page.locator('#sprint3bActions [data-s6-rpc="s6_complete_station_v2"]');await activate.waitFor();
      assert(await page.locator("#s6StationValue, #s6StationForm, #sprint3bActions input").count()===0,"Station A still asks for a code");
      assert(!(await page.locator("#sprint3bText").textContent()).includes(catalog["act11.005"].nl)&&!(await page.locator("#sprint3bActions").textContent()).includes(catalog["act11.005"].nl),"Station A still tells the player to set the year");
      assert((await activate.textContent()).includes(catalog["act12.001"].nl),"Station A control is not the activation button");
      assert((await page.locator("#sprint3bText").textContent()).includes(catalog["act11.002"].nl),"Station label routed to Runtime was dropped by the second presentation pass");
      state.s6Override=pageS6({act_no:12,phase_key:"act12_tasks",act9_step:4,gold_key:false},{allocation:"C",station_task:null});await refresh(page);
      await page.locator('#sprint3bActions [data-s6-value="silver_key_inserted"]').waitFor();
      assert((await page.locator("#sprint3bText").textContent()).includes(catalog["act11.008"].nl),"Station C instruction is missing from Runtime");
      state.s6Override=pageS6({act_no:12,phase_key:"act12_tasks",act9_step:4,gold_key:false},{allocation:"A",station_task:null});await refresh(page);await activate.waitFor();
      await activate.click();await page.waitForTimeout(400);
      assert(calls.map(x=>x.name).join(",")==="s6_complete_station_v2,s6_engage_v2"&&calls[0].body.p_task_value==="1897"&&calls[1].body.p_role_key==="A","Station A activation did not complete and engage in one press");
      result.slide17={noCodeEntry:true,singleActivation:true};
    }finally{await context.close()}}
  // Slides 11 and 14: one share button, no per-recipient buttons; received items open like own items.
  {const state=createPilotState("page"),calls=[];state.s3bOverride=pageS3b({scene_id:"act5_route_discussion",phase_key:"discussion",step_key:"discussion",text_key:"act04-05.009"},{},{party_physically_reunited:true});state.s5Override={active:false};state.s6Override={active:false};
    state.pocketOverride={active:true,run_id:"page-run",scene:{allow_share_photo:false},items:[{item_key:"linda_star_key",name_text_key:"item.silver_star_key",current_view:"front"}],inspected_item_keys:["linda_star_key"],observations:[{observation_key:"warm_vent_movement",display_text_key:"act02.021"}],group_items:[],knowledge:[],
      shared_photos:[{photo_copy_id:"copy-1",shared_by_role:"GAL-B",source_item_key:"anna_servant_diary",source_view:"open",label_text_key:"item.servant_diary"},{photo_copy_id:"copy-2",shared_by_role:"GAL-A",source_item_key:"gitte_number_note",source_view:"back",label_text_key:"item.number_note"}],
      shared_observations:[{shared_by_role:"GAL-B",observation_key:"chapel_warning",display_text_key:"act02.019"}]};
    const {page,context}=await openPlayer(browser,base,state,2,{width:1366,height:768},true);try{
      await record(page,["s11_share_pocket_with_team"],calls);
      const share=page.locator("#pocketMount [data-share-all]");await share.waitFor();
      assert(await page.locator("#pocketMount [data-share-all]").count()===1&&await page.locator("[data-share-role]").count()===0,"Pocket does not have exactly one general share button");
      assert((await share.textContent()).includes("把我搜集的信息/物品分享给同伴"),"Share button wording differs from the Teacher text");
      await refresh(page);await refresh(page);await share.click();await page.locator("#pocketMount [data-share-all-done]").waitFor();
      assert(calls.length===1&&calls[0].name==="s11_share_pocket_with_team"&&!("p_recipient_role"in calls[0].body),`Share-all did not send exactly one team share: ${calls.length}`);
      // CA387: a repeat with unchanged Pocket markup must leave the same button usable, with one request per press.
      const again=page.locator("#pocketMount [data-share-all]");assert(await again.isEnabled(),"Share-all button stayed disabled after the first share");
      await refresh(page);const marked=await again.evaluate(node=>{node.dataset.ca387="same";return true});
      await again.click();await page.waitForFunction(()=>{const node=document.querySelector("#pocketMount [data-share-all]");return node&&!node.disabled});
      assert(calls.length===2&&marked&&await again.getAttribute("data-ca387")==="same","Repeat share did not send exactly one more request on the unchanged button");
      await refresh(page);await again.click();await page.waitForFunction(()=>{const node=document.querySelector("#pocketMount [data-share-all]");return node&&!node.disabled});
      assert(calls.length===3&&await page.locator("#pocketMount [data-share-all-done]").count()===1,"Share-all is not repeatable or duplicated its confirmation");
      assert(await page.locator("#pocketMount [data-select-pocket-item]").count()===3,"Received items are not listed with own items");
      await page.locator('#pocketMount [data-select-pocket-item="shared:copy-1"]').click();
      const diary=page.locator('#pocketMount .pocket-item-detail[data-pocket-item="anna_servant_diary"]');await diary.waitFor();
      assert(await diary.locator('img[data-pocket-asset="prop_anna_diary_open"]').count()===1&&(await diary.textContent()).includes(catalog["act01-a.010"].nl)&&(await diary.textContent()).includes("Anna"),"Received diary is not shown like the owner's diary");
      await page.locator('#pocketMount [data-select-pocket-item="shared:copy-2"]').click();
      const note=page.locator('#pocketMount .pocket-item-detail[data-pocket-item="gitte_number_note"]');await note.waitFor();
      assert(await note.locator('img[data-pocket-asset="prop_gitte_number_note_back"]').count()===1&&await note.locator("[data-flip-item]").count()===0,"Received note copy is not the shared view or can be flipped by the recipient");
      assert((await page.locator('#pocketMount [data-shared-observation="chapel_warning"]').textContent()).includes(catalog["act02.019"].nl),"Received observation text is missing");
      result.slides11and14={singleShareButton:true,repeatShareUsable:true,noDiscussionNeeded:true,receivedLikeOwn:true,receivedObservation:true};
    }finally{await context.close()}}
  // Slide 18: one "Reuse this room" button; no separate prepare-next-run button; a running game is never stopped silently.
  {const state=createPilotState("act10"),context=await browser.newContext({viewport:{width:1366,height:768}}),teacher=await context.newPage(),calls=[];try{
      await installTeacherRoutes(teacher,state);
      let next={ok:true,action:"prepared"};
      await teacher.route("**/rest/v1/rpc/s11_reuse_room",route=>{calls.push(route.request().postDataJSON());return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(next)})});
      teacher.on("dialog",dialog=>dialog.dismiss());
      await teacher.goto(`${base}/teacher.html`,{waitUntil:"networkidle"});
      assert((await teacher.locator("#watchButton").textContent()).trim()==="Reuse this room"&&await teacher.locator("#clearRoomButton").count()===0&&!(await teacher.content()).includes("准备下一场"),"Teacher console does not have the single Reuse this room button");
      await teacher.fill("#roomCode","V4PILOT");await teacher.fill("#teacherToken","PILOT-TEACHER");await teacher.click("#watchButton");
      await teacher.waitForFunction(()=>document.getElementById("teacherStatus").textContent.includes("Room prepared for a new game"));
      assert(calls.length===1&&calls[0].p_room_code==="V4PILOT"&&calls[0].p_interrupt_active===false,"Reuse did not send one non-interrupting reuse request");
      next={ok:true,action:"active_run"};await teacher.locator("#watchButton.accepted").waitFor();await teacher.locator("#watchButton").dispatchEvent("pointerleave");await teacher.locator("#watchButton:not([disabled])").waitFor();await teacher.click("#watchButton");
      await teacher.waitForFunction(()=>/^Watching room V4PILOT$/.test(document.getElementById("teacherStatus").textContent));
      assert(calls.length===2&&calls.every(call=>call.p_interrupt_active===false),"A running game was interrupted without the Teacher confirming");
      await teacher.reload({waitUntil:"networkidle"});
      assert(await teacher.inputValue("#roomCode")==="V4PILOT"&&await teacher.inputValue("#teacherToken")==="PILOT-TEACHER","The most recently used room is not offered for reuse");
      result.slide18={singleReuseButton:true,prepareButtonRemoved:true,noSilentInterrupt:true,lastRoomRemembered:true};
    }finally{await context.close()}}
  // Slides 1, 8, 10, 15: Teacher wording present in the shipped catalogue and page bundle.
  {const bundle=JSON.stringify(await import("../src/content/runtime-page-text.generated.js"));
    assert(bundle.includes("在另一页上写着")&&bundle.includes("幸亏逃进了图书馆，否则我今天必然会")&&!/ANNA-002[^}]*这是日记中留下的线索/.test(bundle),"Anna diary page wording differs from the Teacher text");
    assert(catalog["act04-05.003"].zh==="你发现这个新发现的门上的钥匙孔旁边有一个★，和你钥匙和怀表上的标记一致。","Linda recognition wording differs from the Teacher text");
    assert(catalog["act04-05.009"].zh.includes("请到随身物品区分享你已经搜集到的信息/物品给同伴。然后讨论下一步怎么走")&&!catalog["act04-05.009"].zh.includes("Discussion"),"ACT5 instruction wording differs from the Teacher text");
    assert(catalog["act07.017"].zh==="一行字出现在石墙里的石头上：西塔 → 出路","ACT7 solved wording differs from the Teacher text");
    result.wording={slide1:true,slide8:true,slide10:true,slide15:true}}
  return result;
}
// CD292 — Teacher report of 2026-12-11 (eight slides), decisions recorded in CD-291.
async function cd292Dec11Gate(browser,base){
  const refresh=page=>page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState()),result={};
  const quiet=state=>{state.s5Override={active:false};state.s6Override={active:false};state.pocketOverride={active:false}};
  const runtime=page=>page.locator("#sprint3bText").innerText(),action=page=>page.locator(".v4-action-region").innerText();
  const questions=[{id:"escape",label:"act06.002"},{id:"1897",label:"act06.003"},{id:"time_stopped",label:"act06.004"},{id:"trapped",label:"act06.005"}];
  const talk=(extra={},view={})=>({active:true,discussion:{discussion_session_id:"d292",status:"discussion",vote_round:1,round_no:1,phase_deadline:null,require_final_vote:true,show_initial_choices:false,silent_texting_mode:true,vote_options:questions,...extra},initial_choices:[],messages:[],submitted_vote_count:0,my_vote:null,revealed_votes:[],vote_history:[],...view});
  // 14 Dec slide 2 (supersedes 11 Dec slide 1): one clue per player. Recorded further examinations of earlier runs change nothing on the page.
  {const state=createPilotState("page");quiet(state);
    const act1=examined=>pageS3b({scene_id:"act1_wake_up",phase_key:"private_first_action",text_key:"act01-l.001"},{first_meeting_locked_at:null,grab_complete:false,left_start_room:false,player_location:"start_room",act1_stage:"consequence",act1_choice_id:"try_star_key",act1_text_keys:["act01-l.018","act01-l.019"],...(examined?{act1_examined:examined}:{})});
    state.s3bOverride=act1(["try_star_key","check_mirror"]);
    const {page,context}=await openPlayer(browser,base,state,2);try{
      await page.locator('#sprint3bActions [data-s3b-rpc="s3b_complete_act1"]').waitFor();
      assert(await page.locator('#sprint3bActions button').count()===1&&await page.locator('#sprint3bActions [data-s3b-choice]').count()===0,"ACT1 offers more than Continue after the one clue");
      const text=await runtime(page);assert(text.includes("你把带五角星（★）标记的银钥匙插进房门锁孔。")&&text.includes("请点击 Action 区的“继续”，进入下一步。")&&text.includes("Klik op Doorgaan bij Action om verder te gaan.")&&!text.includes("研究其他线索")&&!text.includes("Onderzoek nog een aanwijzing"),"ACT1 result page is not the first clue with the plain Continue line");
      // 14 Dec slide 4: the unchanged Action block survives refreshes; one press must send one request.
      let calls=0;await page.route("**/rest/v1/rpc/s3b_complete_act1",route=>{calls+=1;return route.fulfill({status:200,contentType:"application/json",body:'{"ok":true}'})});
      for(let i=0;i<4;i++)await refresh(page);
      await page.locator('#sprint3bActions [data-s3b-rpc="s3b_complete_act1"]').click();await page.waitForTimeout(400);
      assert(calls===1,`One press of an ACT1-5 key sent ${calls} requests`);
      result.dec14slide2and4={oneClue:true,plainContinueLine:true,onePressOneRequest:true};
    }finally{await context.close()}}
  // Slides 2 and 3: ACT6 tie text, locked vote by its label, Castle Voice confirmation never beside the vote keys, fallback explained.
  {const state=createPilotState("page");state.s6Override={active:false};state.pocketOverride={active:false};
    state.s3bOverride=pageS3b({scene_id:"act6_portrait",phase_key:"act6_vote",text_key:"act06.001"},{act6_entered_at:"2026-12-11T00:00:00Z"});
    state.s5Override={...pageS5({act_no:6,phase_key:"act6_vote",vote_round:2}),run_id:"page-run",canonical_discussion:{discussion_session_id:"d292"}};
    state.s5DiscussionOverride=talk({topic:"act06.001",vote_round:2,round_no:2},{vote_history:[{vote_round:1,outcome:{type:"no_consensus",resolution_source:"tie"}}]});
    const {page,context}=await openPlayer(browser,base,state,1);try{
      await page.locator("#sprint3bText .tie-retry-instruction").waitFor();
      let text=await runtime(page);assert(text.includes("一个冰冷的声音嘲笑道：“三个女孩，三个问题。我说过，只能问一个。”")&&text.includes("没有形成多数票，请在 Discussion 区重新讨论，然后再次投票。")&&text.includes("如果你们再次无法决定，肖像将不再等待。")&&text.includes("Een koude stem spot")&&!text.includes("讨论结束后开放投票。"),"ACT6 first tie is not explained in Runtime: "+text);
      assert(text.indexOf("Een koude stem spot")<text.indexOf("那幅巨大的肖像注视着你们")&&text.indexOf("那幅巨大的肖像注视着你们")>0,"ACT6 tie message is not above the earlier portrait introduction (14 Dec slide 6): "+text);
      state.s5DiscussionOverride=talk({topic:"act06.001",vote_round:2,round_no:2,status:"voting"},{vote_history:[{vote_round:1,outcome:{type:"no_consensus"}}],submitted_vote_count:1,my_vote:{choice_id:"trapped",choice_label:"trapped",locked_at:"x"}});
      await refresh(page);await page.locator('#voteArea [data-my-vote="trapped"]').waitFor();
      text=await action(page);assert(text.includes("是谁把我们困在这里")&&!/\btrapped\b|time_stopped/.test(text),"Locked ACT6 vote is shown by its internal id: "+text);
      state.s5Override={...state.s5Override,castle_voice_intro_acknowledged:false};state.s5DiscussionOverride=talk({topic:"act06.001",status:"voting"});
      await refresh(page);await page.locator('#sprint3bActions [data-s5-rpc="s10_ack_castle_voice_intro"]').waitFor();
      assert(await page.locator("#voteArea [data-vote-id]").count()===0,"Vote keys are offered before the Castle Voice is confirmed");
      await page.locator('#sprint3bActions [data-s5-rpc="s10_ack_castle_voice_intro"]').evaluate(node=>{node.dataset.sameNode="1"});
      for(let i=0;i<3;i++)await refresh(page);
      assert(await page.locator('#sprint3bActions [data-s5-rpc="s10_ack_castle_voice_intro"][data-same-node="1"]').count()===1,"The Castle Voice key is rebuilt on every refresh");
      state.s5Override={...state.s5Override,castle_voice_intro_acknowledged:true};await refresh(page);await page.locator("#voteArea [data-vote-id]").first().waitFor();
      assert(await page.locator("#voteArea [data-vote-id]").count()===4&&await page.locator('[data-s5-rpc="s10_ack_castle_voice_intro"]').count()===0,"Vote keys do not appear after the Castle Voice confirmation");
      state.s5Override={...pageS5({act_no:6,phase_key:"act6_answer",act6_resolution:"portrait_fixed_fallback"},"act06.006"),run_id:"page-run"};state.s5DiscussionOverride={active:true,discussion:null};
      await refresh(page);await page.waitForFunction(()=>document.getElementById("sprint3bText").innerText.includes("太慢了"));
      text=await runtime(page);assert(text.indexOf("你们两次都没有形成多数票。肖像不再等待，替你们做了决定：")>=0&&text.indexOf("你们两次都没有形成多数票")<text.indexOf("太慢了。去找时间停止的房间。"),"ACT6 fallback is not explained before the portrait's answer");
      result.slides2and3={tieVoice:true,voteByLabel:true,confirmationBeforeVote:true,stableKey:true,fallbackExplained:true};
    }finally{await context.close()}}
  // Slide 4: ACT7 tie.
  {const state=createPilotState("page");state.s6Override={active:false};state.pocketOverride={active:false};
    state.s3bOverride=pageS3b({scene_id:"act7_clock_room",phase_key:"act7_vote",text_key:"act07.001"},{act6_entered_at:"2026-12-11T00:00:00Z"});
    state.s5Override=pageS5({act_no:7,phase_key:"act7_vote",act7_wrong_attempts:0,vote_round:2});
    const clocks=[{id:"clock_a",label:"act07.008"},{id:"clock_b",label:"act07.009"},{id:"clock_c",label:"act07.010"}];
    state.s5DiscussionOverride=talk({topic:"act07.001",vote_round:2,round_no:2,vote_options:clocks},{vote_history:[{vote_round:1,outcome:{type:"no_consensus"}}]});
    const {page,context}=await openPlayer(browser,base,state,0);try{
      await page.locator("#sprint3bText .tie-retry-instruction").waitFor();
      let text=await runtime(page);assert(text.includes("三个人，三只钟。你们没有触碰任何一只钟。")&&text.includes("没有形成多数票，请在 Discussion 区重新讨论，然后再次投票。")&&!text.includes("讨论结束后开放投票。"),"ACT7 tie is not explained in Runtime");
      state.s5Override=pageS5({act_no:7,phase_key:"act7_vote",act7_wrong_attempts:1,vote_round:2});
      state.s5DiscussionOverride=talk({topic:"act07.001",vote_round:2,round_no:2,vote_options:clocks},{vote_history:[{vote_round:1,outcome:{type:"wrong_majority"}}]});
      await refresh(page);await page.waitForFunction(()=>!document.querySelector("#sprint3bText .tie-retry-instruction"));
      assert(!(await runtime(page)).includes("三个人，三只钟"),"ACT7 shows the tie text after a wrong majority");
      result.slide4={tieText:true,notAfterWrongMajority:true};
    }finally{await context.close()}}
  // Slide 5: ACT8 never shows the bare option text as if it were a result.
  {const state=createPilotState("page");state.s6Override={active:false};state.pocketOverride={active:false};
    state.s3bOverride=pageS3b({scene_id:"act8_route",phase_key:"act8_final_vote",text_key:"act08.001"},{act6_entered_at:"2026-12-11T00:00:00Z"});
    state.s5Override=pageS5({act_no:8,phase_key:"act8_final_vote"},"act08.001");
    state.s5DiscussionOverride=talk({topic:"act08.001",vote_options:[{id:"main_gate",label:"act08.001"},{id:"west_tower",label:"act08.002"}]});
    const {page,context}=await openPlayer(browser,base,state,0);try{
      await page.waitForFunction(()=>document.getElementById("sprint3bText").innerText.includes("路线还没有决定"));
      let text=await runtime(page);assert(text.includes("你们的初步选择不一致，路线还没有决定。")&&text.includes("Jullie eerste keuzes zijn niet gelijk")&&!/(^|\n)\s*前往主门。\s*(\n|$)/.test(text)&&!/(^|\n)\s*Ga naar de Hoofdpoort\.\s*(\n|$)/.test(text),"ACT8 discussion still shows the bare Main Gate line: "+text);
      state.s5DiscussionOverride={active:true,discussion:null};
      state.s5Override={...pageS5({act_no:8,phase_key:"act8_route",route_taken_act8:"main_gate"},"act08.005"),act8_resolution_source:"private_unanimous"};await refresh(page);
      await page.waitForFunction(()=>document.getElementById("sprint3bText").innerText.includes("不需要投票"));
      assert((await runtime(page)).includes("你们三人的初步选择一致：前往主门。不需要投票。"),"ACT8 unanimous first choice is not explained");
      state.s5Override={...pageS5({act_no:8,phase_key:"act8_route",route_taken_act8:"west_tower"},"act08.010"),act8_resolution_source:"player_majority"};await refresh(page);
      await page.waitForFunction(()=>document.getElementById("sprint3bText").innerText.includes("多数人决定尝试西塔路线"));
      result.slide5={discussionExplained:true,unanimous:true,majority:true};
    }finally{await context.close()}}
  // Slide 8 and the ACT2/ACT5 fallbacks: star key on the inspection page; a system decision is not shown as the players' decision.
  {const state=createPilotState("page");quiet(state);
    state.s3bOverride=pageS3b({scene_id:"act5_inspect_first",phase_key:"post_inspection_route",text_key:"act04-05.016"});
    const {page,context}=await openPlayer(browser,base,state,0);try{
      await page.waitForFunction(()=>document.getElementById("sprint3bText").innerText.includes("带★标记的银钥匙打开门"));
      let text=await runtime(page);assert(text.includes("投票结果：多数人决定先初步查看一下")&&text.includes("你们用带★标记的银钥匙打开门，向里张望")&&text.includes("Jullie openen de deur met de zilveren sleutel met het ★-teken en kijken naar binnen."),"Inspection page does not mention the star key");
      state.s3bOverride=pageS3b({scene_id:"act5_inspect_first",phase_key:"post_inspection_route",text_key:"act04-05.016"},{},{route_ballot_resolution_source:"system_fallback"});await refresh(page);
      await page.waitForFunction(()=>document.getElementById("sprint3bText").innerText.includes("还没决定？很好"));
      text=await runtime(page);assert(!text.includes("多数人决定")&&!text.includes("de meerderheid heeft besloten")&&text.includes("还没决定？很好。先看看门后有什么，再做选择。你们用带★标记的银钥匙打开门")&&text.includes("Nog steeds niet beslist? Prima."),"ACT5 fallback is still shown as a majority decision: "+text);
      state.s3bOverride=pageS3b({scene_id:"act2_first_meeting",phase_key:"route_update",current_route_target:"library",text_key:"act02.032"},{player_location:"corridor"},{final_meeting_result:"library",meeting_resolution_source:"system_fallback"});await refresh(page);
      await page.waitForFunction(()=>document.getElementById("sprint3bText").innerText.includes("真令人失望"));
      text=await runtime(page);assert(text.includes("三个女孩。三个答案。真令人失望。")&&text.includes("去图书馆。路上尽量别死。")&&!text.includes("你们已经决定在图书馆会合。")&&text.includes("你的目标地点已更新为图书馆。"),"ACT2 fallback is still shown as a team decision: "+text);
      state.s3bOverride=pageS3b({scene_id:"act2_first_meeting",phase_key:"route_update",current_route_target:"library",text_key:"act02.032"},{player_location:"corridor"},{final_meeting_result:"library",meeting_resolution_source:"player_majority"});await refresh(page);
      await page.waitForFunction(()=>document.getElementById("sprint3bText").innerText.includes("你们已经决定在图书馆会合。"));
      result.slide8AndFallbacks={starKeyOnInspection:true,act5Fallback:true,act2Fallback:true,majorityUnchanged:true};
    }finally{await context.close()}}
  // Alarm loops from the golden-key result until all players pressed ACTIVEREN (14 Dec slide 10); the volume keys act on it.
  {const state=createPilotState("page");state.s3bOverride=pageS3b({scene_id:"act10_golden_key",phase_key:"act10_result",text_key:"act10.008"},{act6_entered_at:"2026-12-11T00:00:00Z"});state.s5Override={active:false};state.pocketOverride={active:false};
    const alarm=(patch,extra={})=>pageS6({act_no:10,phase_key:"act10_result",gold_key:true,feedback_text_keys:["act10.008"],feedback_audio_key:"audio.old_alarm_bell",...patch},{audio_occurrence_id:"occ-292",audio_consumed:false,...extra});
    state.s6Override=alarm({});
    const {page,context}=await openPlayer(browser,base,state,0);try{
      await page.route("**/rest/v1/rpc/asset_resolve",route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true,storage_path:"game-assets/audio/alarm.mp3"})}));
      await page.route("**/rest/v1/rpc/s6_mark_audio_consumed",route=>route.fulfill({status:200,contentType:"application/json",body:"{}"}));
      await page.evaluate(()=>{const Native=window.Audio;window.__galAudios=[];window.Audio=function(url){const audio=new Native();audio.__url=url;audio.__plays=0;audio.__paused=false;audio.play=()=>{audio.__plays++;audio.__paused=false;return Promise.resolve()};audio.pause=()=>{audio.__paused=true};audio.load=()=>{};window.__galAudios.push(audio);return audio}});
      await page.locator("#sprint3bText").click({position:{x:5,y:5}});await refresh(page);await refresh(page);
      await page.waitForFunction(()=>document.body.dataset.s6Alarm==="ringing",null,{timeout:8000});
      const ringing=()=>page.evaluate(()=>window.__galAudios.filter(audio=>audio.loop&&!audio.__paused&&audio.__plays>0).map(audio=>({url:audio.__url,volume:audio.volume})));
      let loops=await ringing();assert(loops.length===1&&loops[0].url.includes("alarm.mp3"),"Alarm is not exactly one looping sound: "+JSON.stringify(loops));
      for(const patch of[{act_no:11,phase_key:"act11_discussion",feedback_audio_key:null},{act_no:11,phase_key:"act11_allocation",feedback_audio_key:null},{act_no:12,phase_key:"act12_tasks",feedback_audio_key:null}]){state.s6Override=alarm(patch,{audio_occurrence_id:null});await refresh(page);await page.waitForTimeout(150);loops=await ringing();assert(loops.length===1,"Alarm stopped or doubled in "+patch.phase_key+" stage "+(patch.cinematic_stage||"")+": "+JSON.stringify(loops))}
      for(let sample=0;sample<7;sample++){assert(await page.locator("#sprint3bActions [data-s6-volume]").count()===3,"Volume keys disappeared from Action after the page was drawn (sample "+sample+")");await page.waitForTimeout(400)}
      await page.locator('[data-s6-volume="mute"]').first().dispatchEvent("click");assert((await ringing())[0].volume===0,"Mute does not silence the alarm");
      await page.locator('[data-s6-volume="reduced"]').first().dispatchEvent("click");assert(Math.abs((await ringing())[0].volume-.35)<.001,"Lower volume does not apply to the alarm");
      await page.locator('[data-s6-volume="full"]').first().dispatchEvent("click");
      // Another window of the same browser mutes: this window follows.
      await page.evaluate(()=>window.dispatchEvent(new StorageEvent("storage",{key:"gal.s6.audio-mode",newValue:"mute"})));assert((await ringing())[0].volume===0&&await page.locator('[data-s6-volume="mute"]').first().getAttribute("aria-pressed")==="true","Volume choice of another window is not followed");
      await page.locator('[data-s6-volume="full"]').first().dispatchEvent("click");
      // 14 Dec slide 10 (supersedes 11 Dec): the alarm stops as soon as all three have pressed ACTIVEREN, i.e. when the station tasks are over.
      state.s6Override=alarm({act_no:12,phase_key:"act12_pressure",feedback_audio_key:null},{audio_occurrence_id:null});await refresh(page);
      await page.waitForFunction(()=>!document.body.dataset.s6Alarm,null,{timeout:8000});
      assert((await ringing()).length===0,"Alarm keeps ringing after all players pressed ACTIVEREN");
      for(const stage of[1,10,12]){state.s6Override=alarm({act_no:12,phase_key:"act12_cinematic",cinematic_stage:stage,feedback_audio_key:null},{audio_occurrence_id:null});await refresh(page);await page.waitForTimeout(150);assert((await ringing()).length===0,"Alarm rings again in the ending sequence, stage "+stage)}
      state.s6Override=pageS6({act_no:11,phase_key:"act11_discussion",gold_key:false});await refresh(page);await page.waitForTimeout(300);
      assert((await ringing()).length===0&&!(await page.evaluate(()=>document.body.dataset.s6Alarm)),"Alarm rings although the golden key was left");
      result.slide6={loops:true,throughStations:true,volumeKeys:true,stopsAtGateOpening:true,silentWhenKeyLeft:true};
    }finally{await context.close()}}
  // Slide 7: three different station inscriptions, one per player, stable for the run.
  {const seen=[];
    for(const index of[0,1,2]){const state=createPilotState("page");state.s3bOverride=pageS3b({scene_id:"act11_main_gate",phase_key:"act11_discussion",text_key:"act11.001"},{act6_entered_at:"2026-12-11T00:00:00Z"});state.s5Override={active:false};state.pocketOverride={active:false};
      state.s6Override=pageS6({act_no:11,phase_key:"act11_discussion",gold_key:true});
      const {page,context}=await openPlayer(browser,base,state,index);try{
        const note=page.locator("#sprint3bText [data-station-inscription], .v4-runtime-region [data-station-inscription]");await note.first().waitFor();
        assert(await note.count()===1,"Station inscription is missing or repeated");const station=await note.first().getAttribute("data-station-inscription"),text=await note.first().innerText();
        assert(text.includes({a:"你快速地查看了A站，发现上面写着一行字：“灵巧的手指才能拨动转盘。”",b:"你快速地查看了B站，发现上面写着一行字：“力气小的不要靠近。”",c:"你快速地查看了C站，发现上面写着一行字：“我只听从带★的银钥匙和它的主人。见到金钥匙我会自动打开。”"}[station]),"Station inscription wording differs from the Teacher text: "+text);
        state.s6Override=pageS6({act_no:11,phase_key:"act11_allocation",gold_key:true});await refresh(page);await page.waitForTimeout(200);
        assert(await note.first().getAttribute("data-station-inscription")===station,"Station inscription changed within the run");seen.push(station);
        state.s6Override=pageS6({act_no:12,phase_key:"act12_tasks",gold_key:true});await refresh(page);await page.waitForFunction(()=>!document.querySelector("[data-station-inscription]"));
      }finally{await context.close()}}
    assert([...seen].sort().join("")==="abc","The three players do not hold three different inscriptions: "+seen.join(""));
    result.slide7={threeDifferent:true,stable:true,onlyBeforeTasks:true,assignment:seen.join("")};}
  return result;
}
// CD-302 (Teacher 15 Dec, CA-410): silent 10 s Scene video from the approaching-snakes cue until the blackout.
async function cd302Dec15VideoGate(browser,base){
  const refresh=page=>page.evaluate(()=>globalThis.__GAL_A1_TEST_HOOKS__.refreshState()),result={};
  const cine=(stage,extra={})=>pageS6({act_no:12,phase_key:"act12_cinematic",cinematic_stage:stage,gold_key:false,feedback_text_keys:({3:[extra.gold_key?"act12.020":"act12.018"],4:["act12.021"],5:["act12.022"],6:["act12.023"],7:["act12.024"],8:["act12.025"],9:["act12.026"]})[stage]||[],...extra});
  const probe=page=>page.evaluate(()=>{const v=document.getElementById("s6CinematicVideo");return{hidden:v.hidden,src:v.getAttribute("src")||"",paused:v.paused,muted:v.muted,loop:v.loop,controls:v.controls,t:v.currentTime,plays:globalThis.__snakePlays||0,same:v===globalThis.__snakeNode,stage:document.body.dataset.s6Stage,fading:document.body.classList.contains("s6-fading"),blackout:document.body.classList.contains("s6-blackout")}});
  const watch=page=>page.evaluate(()=>{const v=document.getElementById("s6CinematicVideo");globalThis.__snakeNode=v;globalThis.__snakePlays=0;v.addEventListener("play",()=>{globalThis.__snakePlays++})});
  const open=async(state,role)=>{const opened=await openPlayer(browser,base,state,role);opened.errors=[];opened.page.on("pageerror",error=>opened.errors.push(String(error)));return opened};
  const newState=s6=>{const state=createPilotState("page");state.s6Override=s6;state.pocketOverride={active:false};return state};
  // 1. One start at stage 3; polls and stage changes do not restart it; mute does not stop it; blackout and the next phase remove it.
  {const state=newState(pageS6({act_no:12,phase_key:"act12_pressure",feedback_text_keys:["act12.006"]})),{page,context,errors}=await open(state,0);
    try{
      await page.waitForFunction(()=>document.getElementById("s6CinematicVideo")?.getAttribute("src"));
      const supported=await page.evaluate(()=>document.createElement("video").canPlayType('video/mp4; codecs="avc1.640028"')!=="");
      await watch(page);let v=await probe(page);
      assert(v.hidden&&v.muted&&!v.loop&&!v.controls&&v.src.endsWith("video.act12_snakes_approaching__v001.mp4"),"Video is not preloaded hidden, muted, without loop or controls before the cue: "+JSON.stringify(v));
      state.s6Override=cine(2);await refresh(page);assert((await probe(page)).hidden,"Video shown before the approaching-snakes stage");
      state.s6Override=cine(3);await refresh(page);
      if(supported){
        await page.waitForFunction(()=>{const n=document.getElementById("s6CinematicVideo");return !n.hidden&&!n.paused&&n.currentTime>0});
        for(let i=0;i<4;i++)await refresh(page);
        for(const stage of[4,5,6,7,8,9]){state.s6Override=cine(stage);await refresh(page)}
        v=await probe(page);assert(!v.hidden&&!v.paused&&v.plays===1&&v.same&&v.t>0&&v.t<9&&v.stage==="9"&&v.fading,"Video restarted, stopped or was replaced during polls and stage changes: "+JSON.stringify(v));
        assert((await page.locator("#s6CinematicVideo").evaluate(node=>Boolean(node.closest(".shell")))),"Video is outside the fading shell");
        await page.locator('[data-s6-volume="mute"]').first().click();await page.waitForTimeout(300);v=await probe(page);assert(!v.hidden&&!v.paused&&v.plays===1,"Muting sound stopped or restarted the video: "+JSON.stringify(v));
        result.playback="played once across 4 polls and 6 stage changes; unaffected by mute";
      }else{await page.waitForTimeout(800);assert((await probe(page)).hidden,"Undecodable video became visible");result.playback="NOT_RUN: this browser has no H.264 decoder; only the hidden fallback was checked"}
      state.s6Override=cine(10);await refresh(page);v=await probe(page);assert(v.hidden&&v.paused&&!v.src&&v.blackout,"Video survived the blackout: "+JSON.stringify(v));
      state.s6Override=pageS6({act_no:13,phase_key:"act13_escape"},{act13_continue_at:"2099-01-01T00:00:00Z"});await refresh(page);v=await probe(page);assert(v.hidden&&!v.src,"Video present after the cinematic");
      assert(errors.length===0,"Page errors during the video sequence: "+errors.join(" | "));result.supported=supported;
    }finally{await context.close()}}
  // 2. First sight at a later stage (reload, reconnect), key branch: seeks instead of replaying; a new run starts afresh; leaving removes it.
  {const state=newState(cine(6,{gold_key:true})),{page,context,errors}=await open(state,2);
    try{
      await page.waitForFunction(()=>document.getElementById("s6CinematicVideo")?.getAttribute("src"));
      if(result.supported){
        await page.waitForFunction(()=>{const n=document.getElementById("s6CinematicVideo");return !n.hidden&&!n.paused});
        let v=await probe(page);assert(v.t>=4.5&&v.t<8,"Late first sight replayed the video from the beginning: "+JSON.stringify(v));
        await watch(page);state.s6Override=cine(7,{gold_key:true,run_id:"page-run-2"});state.s6Override.run_id="page-run-2";await refresh(page);
        await page.waitForFunction(()=>globalThis.__snakePlays>=1||document.getElementById("s6CinematicVideo").currentTime>=5.5);
        result.lateJoin="seeks to the stage position; no replay";
      }else result.lateJoin="NOT_RUN: no H.264 decoder";
      if(result.supported){await page.evaluate(()=>document.getElementById("s6CinematicVideo").dispatchEvent(new Event("error")));assert((await probe(page)).hidden,"A media error during playback left the video visible");for(let i=0;i<2;i++)await refresh(page);assert((await probe(page)).hidden,"A failed video reappeared on the next poll");result.midPlayError="hidden; not shown again in this run"}
      await page.locator("#leaveButton").click();const v=await probe(page);assert(v.hidden&&!v.src,"Video kept after leaving the session: "+JSON.stringify(v));
      assert(errors.length===0,"Page errors on late first sight or leave: "+errors.join(" | "));
    }finally{await context.close()}}
  // 3. Media failure: the node stays hidden; Runtime and progression continue.
  {const state=newState(cine(3)),context=await browser.newContext({viewport:{width:1366,height:768}}),page=await context.newPage(),errors=[];
    try{
      page.on("pageerror",error=>errors.push(String(error)));await page.addInitScript(()=>{globalThis.__GAL_A1_TEST_HOOKS__={}});await installPlayerRoutes(page,state.sceneMode,{state,playerIndex:1});
      await page.route("**/assets/video/**",route=>route.fulfill({status:404,body:""}));
      await page.goto(`${base}/index.html?test=cd302-video-failure`);await page.waitForFunction(()=>document.querySelector("#sprint3bText")?.innerText.includes("声音越来越近"));
      await page.waitForTimeout(600);assert((await probe(page)).hidden,"Failed video became visible");
      state.s6Override=cine(4);await refresh(page);await page.waitForFunction(()=>document.body.dataset.s6Stage==="4");assert((await probe(page)).hidden&&errors.length===0,"Video failure disturbed the next stage: "+errors.join(" | "));
      result.failure="hidden; Runtime and next stage unaffected";
    }finally{await context.close()}}
  // 4. CA412-01: a confirmed frame that is not an active cinematic one, and an expired session, both remove the video;
  //    no earlier callback restores it; a rejoin to a prepared room stays clean; a new run plays its own video.
  {const state=newState(cine(5)),{page,context,errors}=await open(state,0),s2="**/rest/v1/rpc/s2_get_player_state",s8="**/rest/v1/rpc/s8_get_player_state",json=body=>({status:200,contentType:"application/json",body:JSON.stringify(body)});
    const shown=()=>page.waitForFunction(()=>{const n=document.getElementById("s6CinematicVideo");return !n.hidden&&!n.paused}),gone=async label=>{const v=await probe(page);assert(v.hidden&&v.paused&&!v.src,label+": "+JSON.stringify(v))};
    const stale=async label=>{await page.evaluate(()=>{const n=document.getElementById("s6CinematicVideo");n.dispatchEvent(new Event("loadedmetadata"));document.dispatchEvent(new Event("visibilitychange"))});await page.waitForTimeout(400);await gone(label)};
    try{
      await page.waitForFunction(()=>document.getElementById("s6CinematicVideo")?.getAttribute("src"));
      if(result.supported)await shown();
      // pre-run frame (room interrupted and prepared again) while the video is showing
      await page.route(s2,route=>route.fulfill(json({active:false})));await refresh(page);await page.waitForFunction(()=>document.getElementById("sceneTitle")?.textContent.includes("Waiting for formal run"));
      await gone("Video survived a pre-run frame");await stale("A stale media callback restored the video after a pre-run frame");
      // the next legitimate run gets its own video
      await page.unroute(s2);state.s6Override=cine(3,{run_id:"page-run-next"});state.s6Override.run_id="page-run-next";await watch(page);await refresh(page);
      if(result.supported){await shown();const v=await probe(page);assert(v.plays===1&&v.t<3,"New run did not start its own video from the beginning: "+JSON.stringify(v))}
      // session invalidated during the cinematic
      await page.route(s8,route=>route.fulfill({status:400,contentType:"application/json",body:JSON.stringify({message:"Invalid or expired player session."})}));await refresh(page).catch(()=>{});
      await page.waitForFunction(()=>!document.getElementById("joinPanel")?.classList.contains("hidden")&&document.getElementById("joinStatus")?.textContent.includes("expired"));
      await gone("Video survived session expiry");await stale("A stale media callback restored the video after session expiry");
      // rejoin to the prepared room: pre-run frame, nothing of the old cinematic left
      await page.unroute(s8);await page.route(s2,route=>route.fulfill(json({active:false})));
      await page.route("**/rest/v1/rpc/s1_join_player",route=>route.fulfill(json({player_id:"00000000-0000-4000-8000-0000000000aa",display_name:"Gitte",role_slot:"GAL-A",session_token:"rejoined-token"})));
      await page.fill("#roomCode","PAGE1");await page.fill("#joinCode","join-g");await page.click("#joinButton");
      await page.waitForFunction(()=>!document.getElementById("gamePanel").classList.contains("hidden")&&document.getElementById("sceneTitle")?.textContent.includes("Waiting for formal run"));
      await gone("Old cinematic video present after rejoining a prepared room");
      assert(errors.length===0,"Page errors in the invalidation and rejoin sequence: "+errors.join(" | "));
      result.ca412=result.supported?"removed on pre-run frame and on session expiry; stale callbacks ignored; clean after rejoin; next run plays from the start":"removal checked; playback NOT_RUN (no H.264 decoder)";
    }finally{await context.close()}}
  return result;
}

async function main(){const local=await server(),browser=await chromium.launch({headless:true,...(chrome?{executablePath:chrome}:{})}),base=process.env.GAL_PUBLIC_BASE_URL?.replace(/\/$/,"")||local.url;try{const cd292Dec11=await cd292Dec11Gate(browser,base),ca386Dec10=await ca386Dec10Gate(browser,base),ca380Dec08=await ca380Dec08Gate(browser,base),runtimePages=await runtimePageCoverageGate(browser,base),annaVoiceAck=await annaAct6VoiceAckGate(browser,base),dec03Act9Controls=await dec03Act9ControlsGate(browser,base),ca372AudioWarning=await ca372PassiveAudioWarning(browser,base),ca376NoticeUniqueness=await ca376NoticeUniquenessGate(browser,base),ca376Clock=await ca376ClockGate(browser,base),ca376SharedMap=await ca376SharedMapGate(browser,base),act6ImageCycle=await act6ImageCycleGate(browser,base),act10=await act10Gate(browser,base),act3=await act3AndViewportGate(browser,base),act9RuntimeScroll=await act9RuntimeScrollProbe(browser,base),cd302Dec15Video=await cd302Dec15VideoGate(browser,base);console.log(JSON.stringify({actualRuntime:"index.html + src/game/app.js",base,players:3,cd292Dec11,ca386Dec10,ca380Dec08,runtimePages,annaVoiceAck,dec03Act9Controls,ca372AudioWarning,ca376NoticeUniqueness,ca376Clock,ca376SharedMap,act6ImageCycle,act10,act3,act9RuntimeScroll,cd302Dec15Video,screenshots:6},null,2));console.log("V4 integrated Player real-runtime browser gate passed; representative GA-152 Runtime pages matched the exact manifest.")}finally{await browser.close();await new Promise(resolve=>local.instance.close(resolve))}}
main().catch(error=>{console.error(error.stack||error);if(process.env.GITHUB_ACTIONS)console.log(`::error title=Integrated Runtime browser gate::${String(error.stack||error).slice(0,1500).replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}`);process.exitCode=1});
