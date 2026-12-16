// CD288: every file this page loads carries the same release tag, so a browser never mixes old and new files after a release. Change the tag in index.html, teacher.html and both entry modules together.
import { getScene } from "../content/scenes.js?v=20261215-cd302";
import { loadSession, saveSession, clearSession } from "../state/session.js?v=20261215-cd302";
import { rpc as baseRpc } from "../supabase/client.js?v=20261215-cd302";
import { installPerformanceTrace } from "../trace/performance-trace.js?v=20261215-cd302";
import { escapeHtml } from "../utils/html.js?v=20261215-cd302";
import { resolveLocalizedText } from "../content/localization.generated.js?v=20261215-cd302";
import { resolveApprovedRuntimePage } from "../content/runtime-page-text.generated.js?v=20261215-cd302";
import { createAssetResolver } from "./asset-runtime.js?v=20261215-cd302";

const joinPanel = document.getElementById("joinPanel");
const gamePanel = document.getElementById("gamePanel");
const roomCodeInput = document.getElementById("roomCode");
const joinCodeInput = document.getElementById("joinCode");
const joinButton = document.getElementById("joinButton");
const leaveButton = document.getElementById("leaveButton");
const joinStatus = document.getElementById("joinStatus");
const gameStatus = document.getElementById("gameStatus");
const playerLabel = document.getElementById("playerLabel");
const sceneTitle = document.getElementById("sceneTitle");
const sceneText = document.getElementById("sceneText");
const choiceArea = document.getElementById("choiceArea");
const revealArea = document.getElementById("revealArea");
const discussionPanel = document.getElementById("discussionPanel");
const discussionTopic = document.getElementById("discussionTopic");
const discussionDeadline = document.getElementById("discussionDeadline");
const discussionMeta = document.getElementById("discussionMeta");
const initialChoiceArea = document.getElementById("initialChoiceArea");
const transcript = document.getElementById("transcript");
const messageComposer = document.getElementById("messageComposer");
const messageText = document.getElementById("messageText");
const sendMessageButton = document.getElementById("sendMessageButton");
const voteArea = document.getElementById("voteArea");
const voteHistory = document.getElementById("voteHistory");
const discussionStatus = document.getElementById("discussionStatus");
const sprint3bPanel = document.getElementById("sprint3bPanel");
const sprint3bText = document.getElementById("sprint3bText");
const sprint3bActions = document.getElementById("sprint3bActions");
const sprint6AudioWarning = document.getElementById("sprint6AudioWarning");
const sprint3bStatus = document.getElementById("sprint3bStatus");
const formalSceneMount = document.getElementById("formalSceneMount");
const sprint6DiscussionMount = document.getElementById("sprint6DiscussionMount");
const pocketMount = document.getElementById("pocketMount");
// CA386 slide 13: voting controls belong to the Action region for every DiscussionRoom vote.
sprint3bActions.after(voteArea);
function hideDiscussionPanel(){discussionPanel.classList.add("hidden");voteArea.innerHTML=""}

let session = loadSession();
let pollTimer = null;
let pollingEnabled = false;
let playerSessionEpoch = 0;
let refreshGeneration = 0;
let refreshInFlight = null;
let refreshQueued = null;
let lastConfirmedFrame = null;
const refreshDisabledControls = new Set();
let currentDiscussion = null;
let discussionRuntimeGuidance = "";
let castleVoiceAckPending = false; // CD292: ACT6 vote keys stay hidden until this player has confirmed the Castle Voice.
let sprint6AlarmLoop = null, sprint6AlarmWanted = false, sprint6AlarmStarting = false, sprint6FrameActive = false;
let currentSprint5State = null;
let currentSprint6State = null;
let currentSprint3bState = null;
const performanceTrace = installPerformanceTrace({ role: "Player", rpc: baseRpc, phase: () => currentSprint6State?.state?.phase_key || currentSprint5State?.state?.phase_key || currentSprint3bState?.scene?.phase_key || null, version: () => currentSprint6State?.state?.state_version || currentSprint5State?.state?.state_version || null });
const rpc = performanceTrace.rpc;
let sprint8RevealRunId = "";
let sprint8RevealTimer = null;
const SPRINT8_LAST_PRESENTED_RUN_KEY = "gal.s8.last-presented-run-id";
let sprint6AudioIdentity = "";
const sprint6AudioHandles = new Map();
const sprint6AudioUrls = new Map();
let sprint6AudioArmed = false;
let sprint6PendingAudio = null;
let sprint6LeverTimer = null;
let sprint6VolumeMode = localStorage.getItem("gal.s6.audio-mode") || "full";
let lastObservedRunId = "";
const SPRINT6_AUDIO_OUTBOX_KEY = "gal.s6.audio-consumption-outbox";
const trialAssetResolver=createAssetResolver(rpc);
const discussionViewportState=new Map(),pendingMessageAcks=new Map();
let pendingInteraction=null;
function beginInteractionStatus(element){
  const marker={element,activeSession:session,epoch:playerSessionEpoch};
  pendingInteraction=marker;
  element.innerHTML=localizedHtml("act01-g.033");
  element.setAttribute("role","status");
  element.setAttribute("aria-busy","true");
  return marker;
}
function endInteractionStatus(marker){
  if(pendingInteraction!==marker)return;
  pendingInteraction=null;
  marker.element.removeAttribute("aria-busy");
  if(session===marker.activeSession&&playerSessionEpoch===marker.epoch)marker.element.textContent="";
}
function interactionStatusActive(element){return pendingInteraction?.element===element&&pendingInteraction.activeSession===session&&pendingInteraction.epoch===playerSessionEpoch}
const stableHtmlByNode=new WeakMap(),assetUrlCache=new Map();
let selectedPocketItem="";
let playerCompositionActive=false,deferredCompositionFrame=null,playerCompositionTarget=null;
// CA380 slide 6: click a meaningful Scene/Pocket image to enlarge it; click again to return.
// The enlarged copy lives outside the re-rendered regions, so polling does not close or duplicate it.
const ZOOMABLE_IMAGE_SELECTOR="#formalSceneMount img,#pocketMount img.v4-pocket-media,#sprint3bText img.v4-pocket-media,#sprint3bText img.s5-scene";
let imageZoom=null;
function framePhaseIdentity(frame){return `${frame?.kind||""}|${frameRunId(frame)}|${frame?.sprint6State?.active?frame.sprint6State.state.phase_key:frame?.sprint5State?.active?frame.sprint5State.state.phase_key:`${frame?.sprint3bState?.scene?.scene_id||""}.${frame?.sprint3bState?.scene?.phase_key||""}`}`}
function zoomSourceImage(target){
  if(!(target instanceof Element)||target.closest("button,a,input,textarea,select,summary,label,form"))return null;
  const stage=target.closest(".s6-scene-wrap,.portrait-stage,.act4-media");
  const image=target.matches("img")&&!target.classList.contains("portrait-overlay")?target:stage?.querySelector("img:not(.portrait-overlay)");
  if(!image||!image.matches(ZOOMABLE_IMAGE_SELECTOR)||image.classList.contains("trial-asset-placeholder")||!image.currentSrc||!image.naturalWidth)return null;
  return image;
}
function closeImageZoom(){if(!imageZoom)return;imageZoom.node.remove();imageZoom=null}
function openImageZoom(image){
  closeImageZoom();
  const node=document.createElement("div"),copy=document.createElement("img");
  node.className="image-zoom";node.setAttribute("role","dialog");node.setAttribute("aria-modal","true");node.setAttribute("aria-label","Enlarged image · 放大的图片");
  copy.src=image.currentSrc;copy.alt=image.alt||"";node.append(copy);
  node.addEventListener("click",closeImageZoom);
  document.body.append(node);
  imageZoom={node,src:image.currentSrc,id:image.id||"",key:image.dataset.pocketAsset||image.dataset.assetKey||"",phase:framePhaseIdentity(lastConfirmedFrame)};
}
function syncImageZoomSource(){
  if(!imageZoom)return;
  const live=[...document.querySelectorAll(ZOOMABLE_IMAGE_SELECTOR)].find(image=>imageZoom.id?image.id===imageZoom.id:(image.dataset.pocketAsset||image.dataset.assetKey||"")===imageZoom.key);
  if(!live||(live.currentSrc&&live.currentSrc!==imageZoom.src))closeImageZoom();
}
document.addEventListener("click",event=>{if(imageZoom)return;const image=zoomSourceImage(event.target);if(image)openImageZoom(image)});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeImageZoom()});

function finishPlayerComposition(target=playerCompositionTarget,commitDeferred=true){
  if(!playerCompositionActive&&!playerCompositionTarget&&!deferredCompositionFrame)return;
  if(target&&playerCompositionTarget&&target!==playerCompositionTarget)return;
  playerCompositionActive=false;playerCompositionTarget=null;
  const frame=deferredCompositionFrame;deferredCompositionFrame=null;
  if(commitDeferred&&frame)commitPlayerFrame(frame);
  if(commitDeferred)queueMicrotask(()=>void refreshState());
}
document.addEventListener("compositionstart",event=>{if(event.target?.matches?.("#messageText,#s6MessageText,#libraryCode")){playerCompositionActive=true;playerCompositionTarget=event.target}},true);
document.addEventListener("compositionend",event=>{if(event.target?.matches?.("#messageText,#s6MessageText,#libraryCode"))finishPlayerComposition(event.target)},true);
document.addEventListener("focusout",event=>{if(event.target!==playerCompositionTarget)return;queueMicrotask(()=>{if(event.target!==document.activeElement)finishPlayerComposition(event.target)})},true);
window.addEventListener("blur",()=>finishPlayerComposition());

function sprint6AudioOutbox() {
  try {
    return JSON.parse(localStorage.getItem(SPRINT6_AUDIO_OUTBOX_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveSprint6AudioOutbox(outbox) {
  localStorage.setItem(SPRINT6_AUDIO_OUTBOX_KEY, JSON.stringify(outbox));
}

function requestIdentity(kind, identity, payload) {
  const key = `gal.pending.${kind}.${identity}`;
  const encoded = JSON.stringify(payload);
  const existing = JSON.parse(sessionStorage.getItem(key) || "null");
  if (existing?.payload === encoded && existing?.requestId) return { key, requestId: existing.requestId };
  const requestId = crypto.randomUUID();
  sessionStorage.setItem(key, JSON.stringify({ payload: encoded, requestId }));
  return { key, requestId };
}

function clearRequestIdentity(key) {
  sessionStorage.removeItem(key);
}

function cancelSprint8Reveal() {
  if (sprint8RevealTimer) clearTimeout(sprint8RevealTimer);
  sprint8RevealTimer = null;
}

// Declared here, ahead of every caller, because session expiry and the join view also clear the cinematic video.
const S6_SNAKE_VIDEO_SRC="./assets/video/act12_snakes_approaching/v001/video.act12_snakes_approaching__v001.mp4",S6_SNAKE_VIDEO_STAGE_OFFSET={3:0,4:2.4,5:3.7,6:4.9,7:6.2,8:7.4,9:8.7};
let sprint6SnakeVideoRun="",sprint6SnakeVideoStartedAt=0,sprint6SnakeVideoToken=0;
function resetRunScopedClientState() {
  syncSprint6SnakeVideo(null);
  currentDiscussion=null;currentSprint3bState=null;currentSprint5State=null;currentSprint6State=null;
  cancelSprint8Reveal();
  sprint8RevealRunId="";sprint6AudioIdentity="";sprint6PendingAudio=null;selectedPocketItem="";
  discussionViewportState.clear();pendingMessageAcks.clear();localStorage.removeItem(SPRINT6_AUDIO_OUTBOX_KEY);
  for(let i=sessionStorage.length-1;i>=0;i--){const key=sessionStorage.key(i);if(key?.startsWith("gal.pending."))sessionStorage.removeItem(key)}
}

function frameRunId(frame){return frame?.completedState?.run_id||frame?.discussionState?.run?.run_id||frame?.sprint3bState?.run_id||frame?.sprint5State?.state?.run_id||frame?.sprint6State?.state?.run_id||""}
function expiredPlayerSession(error){return /invalid or expired player session/i.test(`${error?.message||""} ${error?.cause?.message||""}`)}
function expirePlayerSession(){stopPolling();clearSession();session=null;lastObservedRunId="";resetRunScopedClientState();showJoin();joinStatus.textContent="Your previous run session expired. Rejoin for the next run."}

joinButton.addEventListener("click", joinRoom);
document.addEventListener("pointerdown", armSprint6Audio, { once: true });
document.addEventListener("pointerdown", retryPendingSprint6Audio);
sendMessageButton.addEventListener("click", sendMessage);
messageText.addEventListener("keydown", (event) => {
  if (event.isComposing || event.keyCode === 229 || playerCompositionActive) return;
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
function switchPlayerSession() {
  syncSprint6SnakeVideo(null);
  clearSession();
  session = null;
  stopPolling();
  messageText.value = "";
  pendingMessageAcks.clear();
  showJoin();
}
leaveButton.addEventListener("click", switchPlayerSession);

if (session && session.room_code && session.session_token) {
  roomCodeInput.value = session.room_code;
  showGame();
  refreshState();
  startPolling();
}

async function joinRoom() {
  const roomCode = roomCodeInput.value.trim().toUpperCase();
  const joinCode = joinCodeInput.value.trim();
  if (!roomCode || !joinCode) {
    joinStatus.textContent = "Enter both room code and join code.";
    return;
  }

  joinButton.disabled = true;
  joinStatus.textContent = "Joining...";
  try {
    const result = await rpc("s1_join_player", {
      p_room_code: roomCode,
      p_join_code: joinCode,
    });
    stopPolling();
    messageText.value = "";
    pendingMessageAcks.clear();
    session = {
      room_code: roomCode,
      player_id: result.player_id,
      display_name: result.display_name,
      role_slot: result.role_slot,
      session_token: result.session_token,
    };
    saveSession(session);
    joinCodeInput.value = "";
    showGame();
    await refreshState();
    startPolling();
  } catch (error) {
    joinStatus.textContent = `Join failed: ${error.message}`;
  } finally {
    joinButton.disabled = false;
  }
}

function createRefreshDeferred() {
  let resolve;
  const promise = new Promise((settle) => { resolve = settle; });
  return { promise, resolve };
}

function refreshCanCommit(run) {
  return !run.cancelled
    && session === run.activeSession
    && playerSessionEpoch === run.epoch
    && refreshGeneration === run.generation;
}

async function readPlayerProjection(name, payload) {
  let value;
  try {
    value = await rpc(name, payload);
  } catch (error) {
    const wrapped = new Error(`${name} refresh failed: ${error.message}`);
    wrapped.name = "PlayerRefreshReadError";
    wrapped.projection = name;
    wrapped.cause = error;
    throw wrapped;
  }
  if (!value || typeof value !== "object") {
    const invariant = new Error(`${name} returned an invalid projection.`);
    invariant.name = "PlayerRefreshInvariantError";
    invariant.projection = name;
    throw invariant;
  }
  return value;
}

function statementTimeout(error) {
  return /statement timeout|canceling statement/i.test(String(error?.message || ""));
}
// A request that arrives after a team-mate has already moved the game on is not a failure for the player: redraw the current step and show nothing. Every other server message is shown.
function actionFailureText(error){const message=String(error?.message||"");if(/^(FOLLOW SIGN|ACT 4|Castle Voice introduction) transition is unavailable\.?$|^Castle Voice introduction is unavailable\.?$|^Stale Sprint 6 interaction identity\.?$/i.test(message)){console.warn("Action phase changed before request",error);void refreshState();return ""}return message}

async function settlePlayerProjectionReads(reads) {
  const settled = await Promise.allSettled(reads);
  const failed = settled.find((result) => result.status === "rejected");
  if (failed) throw failed.reason;
  return settled.map((result) => result.value);
}

async function loadPlayerFrame(activeSession) {
  const auth = { p_room_code: activeSession.room_code, p_session_token: activeSession.session_token };
  // Completion remains the first lifecycle authority even though no active run remains.
  // Static lifecycle contract marker: rpc("s8_get_player_state") precedes active-run dispatch.
  const completedState = await readPlayerProjection("s8_get_player_state", auth);
  if (completedState.active && completedState.game_completed) return { kind: "completed", completedState };

  // Static lifecycle contract marker: rpc("s2_get_player_state") follows the completed-state read.
  const discussionState = await readPlayerProjection("s2_get_player_state", auth);
  if (!discussionState.active) return { kind: "pre-run", discussionState };

  const [sprint3bState, sprint5State, sprint6State, sprint8State, pocketState] = await settlePlayerProjectionReads([
    readPlayerProjection("s3b_get_player_state", auth),
    readPlayerProjection("s5_get_player_state", auth),
    readPlayerProjection("s6_get_player_state", auth),
    readPlayerProjection("s8_get_player_state", auth),
    readPlayerProjection("s3_get_player_state", auth),
  ]);
  const [sprint5Discussion, sprint6WaitState] = await settlePlayerProjectionReads([
    sprint5State.active ? readPlayerProjection("s5_get_discussion_state", auth) : Promise.resolve(null),
    sprint6State.active ? readPlayerProjection("s9_get_player_wait_state", auth) : Promise.resolve(null),
  ]);
  if (sprint6State.active) sprint6State.wait_state = sprint6WaitState;

  if (!sprint3bState.active || !sprint3bState.scene) {
    return { kind: "starting", discussionState, sprint3bState, sprint5State, sprint6State, sprint8State, pocketState, sprint5Discussion };
  }
  const act5Handoff = sprint3bState.flow?.terminal_state==="SPRINT3B_COMPLETE" && sprint5State.active && !sprint3bState.me?.act6_entered_at;
  if (act5Handoff) return { kind: "act5-handoff", sprint3bState, sprint5State };
  const act6Waiting = sprint5State.active && sprint5State.state?.phase_key==="act6_vote" && sprint3bState.me?.act6_entered_at && !sprint5State.canonical_discussion;
  if (act6Waiting) return { kind: "act6-waiting", sprint5State };
  return {
    kind: "active",
    discussionView: sprint6State.active ? {active:false} : sprint5State.active ? sprint5Discussion : discussionState,
    sprint3bState,
    sprint5State,
    sprint6State,
    sprint8State,
    pocketState,
  };
}

function commitPlayerFrame(frame) {
  // CA412-01: every confirmed frame of any kind decides the cinematic video, before any early return.
  syncSprint6SnakeVideo(frame.kind==="active"&&frame.sprint6State?.active&&!frame.sprint8State?.active?frame.sprint6State.state:null);
  if(playerCompositionActive&&playerCompositionTarget?.id!=="messageText"){deferredCompositionFrame=frame;return}
  if(imageZoom&&imageZoom.phase!==framePhaseIdentity(frame))closeImageZoom();
  sprint6AudioWarning.hidden=true;
  if(frame.kind==="active"||frame.kind==="completed")sprint3bPanel.append(gameStatus);
  else sprint3bActions.before(gameStatus);
  const observedRunId=frameRunId(frame);if(observedRunId&&lastObservedRunId&&observedRunId!==lastObservedRunId)resetRunScopedClientState();if(observedRunId)lastObservedRunId=observedRunId;
  currentSprint5State = frame.kind === "active" && frame.sprint5State?.active ? frame.sprint5State : null;
  if(frame.kind==="active")currentSprint3bState=frame.sprint3bState;
  restoreRefreshDisabledPlayerMutations();
  gameStatus.textContent = "";
  if (frame.kind === "completed") {
    currentDiscussion = null;
    hideDiscussionPanel();
    renderSprint8(frame.completedState);
    return;
  }
  if (frame.kind === "pre-run") {
    renderLifecycleNotice("pre-run", "You are connected. Wait for the Teacher to start the formal run.");
    return;
  }
  if (frame.kind === "starting") {
    renderLifecycleNotice("starting", "Formal game initialization is still completing. Please wait; no action has been lost.");
    return;
  }
  if (frame.kind === "act5-handoff") {
    currentDiscussion = null;
    hideDiscussionPanel();
    renderAct5Handoff(frame.sprint3bState, frame.sprint5State);
    return;
  }
  if (frame.kind === "act6-waiting") {
    currentDiscussion = null;
    hideDiscussionPanel();
    renderAct6EntryBarrier(frame.sprint5State);
    return;
  }
  sceneTitle.textContent="";
  const runtimeViewport={top:sprint3bPanel.scrollTop,identity:sprint3bPanel.dataset.runtimeIdentity||""};
  const activeAct=frame.sprint6State?.active?frame.sprint6State.state.act_no:frame.sprint5State?.active?frame.sprint5State.state.act_no:Number(frame.sprint3bState?.scene?.scene_id?.match(/^act(\d+)/)?.[1]);
  castleVoiceAckPending=Boolean(frame.sprint5State?.active&&frame.sprint5State.state?.phase_key?.startsWith("act6")&&!frame.sprint5State.castle_voice_intro_acknowledged);
  sprint6FrameActive=Boolean(frame.sprint6State?.active);
  if(!sprint6FrameActive)stopSprint6Alarm();
  renderDiscussion(frame.discussionView,activeAct);
  if (frame.sprint8State.active) renderSprint8(frame.sprint8State);
  else if (frame.sprint6State.active) {
    const priorSprint6Identity=sprint6DiscussionIdentity(currentSprint6State);
    const priorSprint6Draft=captureSprint6DiscussionDraft();
    captureDiscussionViewport(sprint6DiscussionMount.querySelector(".transcript"),priorSprint6Identity);
    renderSprint6(frame.sprint6State);
    relocateSprint6Discussion();
    restoreSprint6DiscussionDraft(priorSprint6Draft,frame.sprint6State);
    const nextSprint6Identity=sprint6DiscussionIdentity(frame.sprint6State);
    restoreDiscussionViewport(sprint6DiscussionMount.querySelector(".transcript"),nextSprint6Identity);
    acknowledgePendingMessage(nextSprint6Identity,document.getElementById("s6MessageText"),sprint6DiscussionMount);
    renderPocket(frame.pocketState,frame.sprint6State.state.phase_key);
    if(renderSprint6AcceptedWaiting(frame.sprint6State))routeFormalPresentation();
  } else if (frame.sprint5State.active){renderSprint5(frame.sprint5State, frame.pocketState,frame.discussionView);renderPocket(frame.pocketState,frame.sprint5State.state.phase_key)}
  else {renderSprint3b(frame.sprint3bState, frame.pocketState);renderPocket(frame.pocketState,frame.sprint3bState.scene?.phase_key||"")}
  sprint3bText.querySelectorAll(":scope > [data-discussion-runtime-guidance], :scope > .tie-retry-instruction").forEach(node=>node.remove());
  const topic=frame.discussionView?.discussion?.topic;
  if(topic&&topic!=="act06.001"&&topic!=="act08.001"&&topic!=="act10.004"&&topic!=="act11.001"){
    const topicHtml=topic.includes(".")?localizedHtml(topic):escapeHtml(topic),probe=document.createElement("div");probe.innerHTML=topicHtml;
    if(!sprint3bText.textContent.includes(probe.textContent.trim()))discussionRuntimeGuidance=`${topicHtml}${discussionRuntimeGuidance}`;
  }
  if(discussionRuntimeGuidance)sprint3bText.insertAdjacentHTML("beforeend",`<div class="notice bilingual" data-discussion-runtime-guidance="true">${discussionRuntimeGuidance}</div>`);
  const d=frame.discussionView?.discussion;
  if(d?.status==="discussion"&&Number(d.vote_round)>1&&(frame.discussionView?.vote_history||[]).some(round=>Number(round.vote_round)===Number(d.vote_round)-1&&round.outcome?.type==="no_consensus")){
    const banner=document.createElement("div");banner.className="notice bilingual tie-retry-instruction";banner.dataset.tieSession=d.discussion_session_id;banner.dataset.tieRound=String(d.vote_round);banner.innerHTML=activeAct===6?localizedHtml("runtime.act6.first_tie_voice")+localizedHtml("act04-05.runtime.no_majority")+localizedHtml("runtime.act6.second_tie_warning"):activeAct===7?localizedHtml("runtime.act7.tie_no_clock_touched")+localizedHtml("act04-05.runtime.no_majority"):localizedHtml("act04-05.runtime.no_majority");
    // 14 Dec slide 6: the newest message is read first, above the text it follows.
    const actLabel=sprint3bText.querySelector(":scope > .eyebrow");if(actLabel)actLabel.after(banner);else sprint3bText.prepend(banner);
  }
  const nextRuntimeIdentity=sprint3bPanel.dataset.runtimeIdentity||"";
  if(runtimeViewport.identity&&runtimeViewport.identity===nextRuntimeIdentity)sprint3bPanel.scrollTop=runtimeViewport.top;
  syncImageZoomSource();
}

function disableUnverifiedPlayerMutations() {
  for (const root of [choiceArea, discussionPanel, sprint3bActions]) {
    root.querySelectorAll("button,input,textarea,select").forEach((control) => {
      if (control.disabled) return;
      control.disabled = true;
      refreshDisabledControls.add(control);
    });
  }
}

function restoreRefreshDisabledPlayerMutations() {
  for (const control of refreshDisabledControls) {
    if (control.isConnected) control.disabled = false;
  }
  refreshDisabledControls.clear();
}

function showPlayerRefreshFailure(error) {
  disableUnverifiedPlayerMutations();
  const prefix = lastConfirmedFrame ? "Refresh failed; showing the last confirmed state." : "Unable to load a confirmed game state.";
  gameStatus.innerHTML = `<span class="bad">${escapeHtml(`${prefix} ${error.message}`)}</span>`;
}

function scheduleNextPlayerPoll() {
  if (!pollingEnabled || !session || refreshInFlight || refreshQueued || pollTimer) return;
  pollTimer = setTimeout(() => {
    pollTimer = null;
    void refreshState();
  }, 1200);
}

function startQueuedPlayerRefresh() {
  const queued = refreshQueued;
  refreshQueued = null;
  if (!queued) return false;
  if (queued.epoch !== playerSessionEpoch || queued.activeSession !== session) {
    performanceTrace.record("refresh_discarded", { generation: queued.generation, session_epoch: queued.epoch, status: "invalidated" });
    queued.deferred.resolve({ status: "invalidated" });
    return false;
  }
  startPlayerRefresh(queued.activeSession, queued.epoch, queued.generation, queued.deferred);
  return true;
}

function startPlayerRefresh(activeSession, epoch, generation, deferred = createRefreshDeferred()) {
  const run = { activeSession, epoch, generation, deferred, cancelled: false, settled: false };
  refreshInFlight = run;
  performanceTrace.record("refresh_in_flight", { generation, session_epoch: epoch });
  void (async () => {
    let result;
    try {
      let frame;
      try {
        frame = await loadPlayerFrame(activeSession);
      } catch (error) {
        if (!statementTimeout(error) || !refreshCanCommit(run)) throw error;
        performanceTrace.record("refresh_timeout_retry", { generation, session_epoch: epoch, projection: error.projection || "unknown" });
        gameStatus.innerHTML = `<span class="muted">Processing... a little more patience<br>正在处理，请再耐心等一下</span>`;
        await new Promise(resolve => setTimeout(resolve, 1500));
        if (!refreshCanCommit(run)) throw error;
        frame = await loadPlayerFrame(activeSession);
      }
      if (!refreshCanCommit(run)) { performanceTrace.record("refresh_discarded", { generation, session_epoch: epoch }); result = { status: "discarded" }; }
      else {
        commitPlayerFrame(frame);
        performanceTrace.record("refresh_committed", { generation, session_epoch: epoch });
        performanceTrace.recordVisibleAction("#sprint3bActions button:not([disabled]),#choiceArea button:not([disabled]),#voteArea button:not([disabled])");
        lastConfirmedFrame = frame;
        result = { status: "committed", generation };
      }
    } catch (error) {
      performanceTrace.record("refresh_error", { generation, session_epoch: epoch, error_category: error.name || "Error" });
      if (refreshCanCommit(run)&&expiredPlayerSession(error))expirePlayerSession();
      else if (refreshCanCommit(run)) showPlayerRefreshFailure(error);
      const failedStatus = error.name === "PlayerRefreshInvariantError" ? "invariant_breach" : "fetch_error";
      result = { status: refreshCanCommit(run) ? failedStatus : "discarded", error };
    } finally {
      if (!run.settled) {
        run.settled = true;
        deferred.resolve(result || { status: "discarded" });
      }
      if (refreshInFlight === run) {
        refreshInFlight = null;
        if (!startQueuedPlayerRefresh()) scheduleNextPlayerPoll();
      }
    }
  })();
  return deferred.promise;
}

function refreshState() {
  const activeSession = session;
  if (!activeSession) return Promise.resolve({ status: "no_session" });
  const epoch = playerSessionEpoch;
  if (refreshInFlight) {
    if (!refreshQueued || refreshQueued.epoch !== epoch || refreshQueued.activeSession !== activeSession) {
      const deferred = createRefreshDeferred();
      refreshQueued = { activeSession, epoch, generation: ++refreshGeneration, deferred, promise: deferred.promise };
      performanceTrace.record("refresh_queued", { generation: refreshGeneration, session_epoch: epoch });
    }
    return refreshQueued.promise;
  }
  return startPlayerRefresh(activeSession, epoch, ++refreshGeneration);
}

if (globalThis.__GAL_A1_TEST_HOOKS__) {
  Object.assign(globalThis.__GAL_A1_TEST_HOOKS__, {
    refreshState,
    startPolling,
    stopPolling,
    coordinatorState: () => ({
      epoch: playerSessionEpoch,
      generation: refreshGeneration,
      inFlight: Boolean(refreshInFlight),
      queued: Boolean(refreshQueued),
      pollingEnabled,
    }),
  });
}

function renderAct6EntryBarrier(sprint5State){
  formalSceneMount.replaceChildren();
  choiceArea.classList.add("hidden");
  revealArea.classList.add("hidden");
  sprint3bPanel.classList.remove("hidden");
  sprint3bText.innerHTML=`<div class="notice"><p>${localizedHtml("act04-05.022")}</p></div>`;
  sprint3bActions.innerHTML=`<div class="notice accepted-waiting bilingual" data-act6-entry-waiting="true">${localizedHtml("act01-g.031")}</div>`;
  sprint3bStatus.textContent="";
}

function renderLifecycleNotice(state,message){
  currentDiscussion=null;
  selectedPocketItem="";
  formalSceneMount.replaceChildren();
  choiceArea.classList.add("hidden");
  revealArea.classList.add("hidden");
  hideDiscussionPanel();
  sprint3bPanel.classList.remove("hidden");
  playerLabel.textContent=`${session.display_name} · ${session.room_code}`;
  sceneTitle.textContent=state==="pre-run"?"Waiting for formal run":"Formal game starting";
  sceneText.textContent="";
  sprint3bText.innerHTML=`<div class="notice"><p>${escapeHtml(message)}</p></div>`;
  sprint3bActions.innerHTML="";
  sprint3bStatus.textContent="";
  gameStatus.textContent="";
  setStableHtml(pocketMount,'<p class="v4-region-title">Pocket · 随身物品</p><p class="muted">No projected items.</p>');
  pocketMount.scrollTop=0;
}

function renderAct5Handoff(sprint3bState,sprint5State){
  formalSceneMount.replaceChildren();
  choiceArea.classList.add("hidden");
  revealArea.classList.add("hidden");
  sprint3bPanel.classList.remove("hidden");
  sprint3bStatus.textContent="";
  const route=sprint3bState.flow?.group_route;
  const keys=route==="known"?["act04-05.019","act04-05.020","act04-05.021","act04-05.022","act04-05.023"]:["act04-05.024","act04-05.025","act04-05.026","act04-05.027","act04-05.022","act04-05.023"];
  sprint3bText.innerHTML=`<div class="bilingual">${approvedRuntimePageHtml(route==="known"?29:30)||localizedKeys(keys)}</div>`;
  sprint3bActions.innerHTML=`<button id="enterAct6" type="button" disabled>${localizedHtml("act04-05.023")}</button>`;
  const enterButton=document.getElementById("enterAct6");
  rpc("s9_observe_act5_handoff",{p_room_code:session.room_code,p_session_token:session.session_token,p_expected_run_id:sprint5State.state.run_id})
    .then(()=>{if(document.getElementById("enterAct6")===enterButton)enterButton.disabled=false;})
    .catch(error=>{if(document.getElementById("enterAct6")===enterButton)sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(actionFailureText(error))}</span>`;});
  enterButton?.addEventListener("click",async(event)=>{
    event.currentTarget.disabled=true;
    try{
      await rpc("s9_enter_act6",{p_room_code:session.room_code,p_session_token:session.session_token,p_expected_run_id:sprint5State.state.run_id});
      await refreshState();
    }catch(error){sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(actionFailureText(error))}</span>`;event.currentTarget.disabled=false;}
  });
}

const ACT1_CHOICES = {
  "GAL-A": [["study_map","act01-g.019"],["check_sound","act01-g.020"],["study_number_note","act01-g.021"],["search_room","act01-g.022"]],
  "GAL-B": [["read_diary","act01-a.006"],["check_door","act01-a.007"],["check_phone","act01-a.008"],["check_vent","act01-a.009"]],
  "GAL-C": [["read_notice","act01-l.012"],["study_watch","act01-l.013"],["try_star_key","act01-l.014"],["check_mirror","act01-l.015"]],
};
const MEETING_CHOICES = [["library","act02.004"],["great_hall","act02.005"],["main_gate","act02.006"],["west_tower","act02.007"],["chapel","act02.008"],["help","act02.009"]];
const LOCATION_KEYS = {library:"act01-g.009",great_hall:"act01-g.010",main_gate:"act01-g.011",west_tower:"act01-g.012",chapel:"act01-g.013"};
const ROUTE_CHOICES = [["known","act04-05.005"],["unknown","act04-05.006"],["inspect","act04-05.007"],["ask","act04-05.008"]];
const LIBRARY_AJAR_ASSET_KEY="shared.library.hidden_door_ajar",HIDDEN_PASSAGE_ASSET_KEY="shared.library.hidden_passage";
function sprint3bSceneAssetKey(state){const scene=state?.scene,me=state?.me;if(scene?.scene_id==="act5_inspect_first"&&scene.phase_key==="post_inspection_route")return HIDDEN_PASSAGE_ASSET_KEY;if(scene?.scene_id==="act3_library"&&me?.player_location==="library")return"shared.library";return null}
const S5_PRIVATE=[["main_gate","act08.001"],["west_tower","act08.002"],["compare","act08.003"],["follow_group","act08.004"]];
const S6_DOORS=[["red","act09.011"],["blue","act09.012"],["black","act09.013"]];
const DISPLAY_NAME_BY_ROLE={"GAL-A":"Gitte","GAL-B":"Anna","GAL-C":"Linda"};
const PAGE_ROLE_BY_SLOT={"GAL-A":"GITTE","GAL-B":"ANNA","GAL-C":"LINDA"};
const S6_SCENE_ASSETS=new Set(["shared.great_hall","shared.great_hall.red_first","shared.great_hall.both_open","prop.golden_key","shared.main_gate","ending.castle_exterior"]);
function sprint6SceneAssetKey(payload){const s=payload.state;if(s?.act_no!==9)return payload.scene_asset_key;if(s.red_activated&&s.blue_activated)return"shared.great_hall.both_open";if(s.red_activated)return"shared.great_hall.red_first";return"shared.great_hall"}
const TRIAL_PLACEHOLDER_PATHS={"opening.gitte_room":"assets/staging/opening.gitte_room/v001/opening.gitte_room__v001.svg","opening.anna_room":"assets/staging/opening.anna_room/v001/opening.anna_room__v001.svg","opening.linda_study":"assets/staging/opening.linda_study/v001/opening.linda_study__v001.svg","ending.castle_exterior":"assets/staging/ending.castle_exterior/v001/ending.castle_exterior__v001.svg"};
const EMPTY_IMAGE="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

function localizedHtml(key) {
  try { const value=resolveLocalizedText(key); return `<span class="localized-line" lang="nl">${escapeHtml(value.nl)}</span>${value.zh ? `<span class="localized-line" lang="zh">${escapeHtml(value.zh)}</span>` : ""}`; }
  catch { return `<span class="bad">Missing text: ${escapeHtml(key)}</span>`; }
}

function runtimePageId(number){return `${PAGE_ROLE_BY_SLOT[session.role_slot]}-${String(number).padStart(3,"0")}`}
function approvedRuntimePageHtml(number){const value=resolveApprovedRuntimePage(runtimePageId(number));return value?`<span class="localized-line" lang="nl">${escapeHtml(value.nl)}</span><span class="localized-line" lang="zh">${escapeHtml(value.zh)}</span>`:""}
function approvedRuntimePageFirstLines(number,count){const value=resolveApprovedRuntimePage(runtimePageId(number));return value?`<span class="localized-line" lang="nl">${escapeHtml(value.nl.split("\n").slice(0,count).join("\n"))}</span><span class="localized-line" lang="zh">${escapeHtml(value.zh.split("\n").slice(0,count).join("\n"))}</span>`:""}
function runtimePageLinesHtml(nl,zh){return `<span class="localized-line" lang="nl">${escapeHtml(nl)}</span><span class="localized-line" lang="zh">${escapeHtml(zh)}</span>`}
// CD292: a system fallback is never presented as a decision of the players.
function inspectFirstPageHtml(locked,fallback){const value=resolveApprovedRuntimePage(runtimePageId(28));if(!value)return"";let nl=value.nl,zh=value.zh;if(locked){nl=nl.replace(/ Kies bij Action opnieuw een route\.$/,"");zh=zh.replace(/请在 Action 区重新选择路线。$/,"")}if(fallback){const voice=resolveLocalizedText("act04-05.013");nl=nl.replace(/^Uitslag van de stemming:[^.]*\. /,`${voice.nl} `);zh=zh.replace(/^投票结果：[^。]*。/,voice.zh)}return runtimePageLinesHtml(nl,zh)}
function meetingRoutePageHtml(number,fallback){const value=resolveApprovedRuntimePage(runtimePageId(number));if(!value||!fallback)return approvedRuntimePageHtml(number);const first=resolveLocalizedText("act02.036"),second=resolveLocalizedText("act02.037"),swap=(text,a,b)=>[a,b,...text.split("\n").slice(1)].join("\n");return runtimePageLinesHtml(swap(value.nl,first.nl,second.nl),swap(value.zh,first.zh,second.zh))}
function act1RuntimePage(me){if(me.act1_stage==="opening")return 1;if(me.act1_stage!=="consequence")return null;return({"GAL-A":{study_map:2,check_sound:3,study_number_note:4,search_room:5},"GAL-B":{read_diary:2,check_door:3,check_phone:4,check_vent:5},"GAL-C":{read_notice:2,study_watch:3,try_star_key:4,check_mirror:5}}[session.role_slot]||{})[me.act1_choice_id]||null}

function localizedTemplateHtml(key, replacements={}) {
  try {
    const value=resolveLocalizedText(key);
    const apply=(text,language)=>Object.entries(replacements).reduce((result,[token,replacement])=>result.replaceAll(`{${token}}`,typeof replacement==="object" ? replacement[language]||"" : replacement||""),text||"");
    return `<span lang="nl">${escapeHtml(apply(value.nl,"nl"))}</span>${value.zh ? `<span lang="zh">${escapeHtml(apply(value.zh,"zh"))}</span>` : ""}`;
  } catch { return `<span class="bad">Missing text: ${escapeHtml(key)}</span>`; }
}

function actionButtons(items, rpcName) {
  return `<div class="choice-list">${items.map(([id,key])=>`<button type="button" data-s3b-rpc="${rpcName}" data-s3b-choice="${escapeHtml(id)}">${localizedHtml(key)}</button>`).join("")}</div>`;
}

function localizedKeys(keys=[]) { return keys.map(key=>localizedHtml(key==="act11.010"?"runtime.act11.wrong_key_voice":key)).join(""); }
function localizedKeysBlock(keys=[]){try{const values=keys.map(key=>resolveLocalizedText(key));return `<span class="localized-line" lang="nl">${escapeHtml(values.map(value=>value.nl).join("\n"))}</span><span class="localized-line" lang="zh">${escapeHtml(values.map(value=>value.zh||"").join("\n"))}</span>`}catch{return localizedKeys(keys)}}
function acceptedWaiting(progress=""){return `<div class="notice accepted-waiting"><p class="good">${localizedHtml("runtime.action.accepted_waiting")}</p>${progress?`<p class="muted">${escapeHtml(progress)}</p>`:""}</div>`}

function setStableHtml(node,html){if(stableHtmlByNode.get(node)===html&&node.childNodes.length)return false;node.innerHTML=html;stableHtmlByNode.set(node,html);return true}

function routeFormalPresentation(){
  const desired=[];
  for(const selector of[":scope > #s3bSceneImage",":scope > .act4-comparison",":scope > #s5SceneImage",":scope > .portrait-stage",":scope > .clock-stage",":scope > .route-evidence",":scope > .act8-evidence",":scope > .s6-stage > .s6-scene-wrap",":scope > .s6-stage > .s6-station-legend"]){
    const node=sprint3bText.querySelector(selector);
    if(node){desired.push(node);if(node.parentElement!==formalSceneMount)formalSceneMount.append(node)}
  }
  if(desired.length)for(const node of[...formalSceneMount.children])if(!desired.includes(node))node.remove();
  for(const node of sprint3bText.querySelectorAll(":scope > [data-formal-routed-action]"))node.remove();
  let routedCopy=null;
  for(const node of sprint3bActions.querySelectorAll(":scope > .notice, :scope > .bilingual, :scope > .warn, :scope > span[lang]")){
    if(node.matches("span[lang]")){if(!routedCopy){routedCopy=document.createElement("div");routedCopy.className="bilingual";routedCopy.dataset.formalRoutedAction="true";sprint3bText.append(routedCopy)}routedCopy.append(node);continue}
    node.dataset.formalRoutedAction="true";sprint3bText.append(node);
  }
  const audioControls=sprint3bText.querySelector(":scope > .s6-audio-controls");
  if(audioControls)sprint3bActions.prepend(audioControls);
  // CD292: the Action block is rebuilt on every refresh while unchanged Runtime text is not, which used to drop the volume keys a moment after each page was drawn.
  else if(sprint6FrameActive&&!sprint3bActions.querySelector(":scope > .s6-audio-controls"))sprint3bActions.insertAdjacentHTML("afterbegin",sprint6AudioControls());
}

function act4ComparisonHtml() {
  const lindaRecognition=session.role_slot==="GAL-C"?`<div class="notice act4-linda-recognition">${localizedHtml("act04-05.003")}</div>`:"";
  return `<section class="act4-comparison" aria-label="Known route and unknown passage comparison">
    <article class="act4-evidence-card">
      <div class="act4-media"><img id="act4MapImage" class="s5-scene" alt=""></div>
    </article>
    <article class="act4-evidence-card">
      <div class="act4-media"><img id="act4LibraryImage" class="s5-scene" alt=""><span class="act4-door-marker" data-anchor="library_unknown_door" hidden aria-hidden="true">${session.role_slot==="GAL-C"?"★":""}</span></div>
      ${lindaRecognition}
    </article>
  </section>`;
}

function act4RevealHtml(){return""}

async function hydrateAct4Comparison() {
  // Teacher 15 Dec (CA-410): from the discovery of the unmapped door the library is shown with the door ajar.
  // The door marker is drawn only when the picture actually shown carries the door anchor.
  const placeMarker=asset=>{
    const marker=document.querySelector('.act4-door-marker[data-anchor="library_unknown_door"]'),door=anchor(asset,"library_unknown_door");
    if(!marker)return;
    if(!door){marker.hidden=true;return}
    Object.assign(marker.style,{left:`${door.x_percent}%`,top:`${door.y_percent}%`,width:`${door.width_percent}%`,height:`${door.height_percent}%`});
    marker.hidden=false;
  };
  const [,library]=await Promise.all([setS5Asset("act4MapImage","prop_gitte_castle_map"),setS5Asset("act4LibraryImage",LIBRARY_AJAR_ASSET_KEY,{fallbackKey:"shared.library",onFallback:()=>void trialAssetResolver.resolve("shared.library").then(placeMarker)})]);
  placeMarker(library);
}

function renderSprint3b(state,pocket) {
  const libraryDraft=captureLibraryDraft();
  currentSprint3bState=state;
  if (!state.active || !state.scene || !state.flow || !state.me) { sprint3bPanel.classList.add("hidden"); choiceArea.classList.remove("hidden"); revealArea.classList.remove("hidden"); return; }
  choiceArea.classList.add("hidden"); revealArea.classList.add("hidden");
  sprint3bPanel.classList.remove("hidden"); sprint3bStatus.textContent="";
  const me=state.me, scene=state.scene; let html="";
  const routeLocationKey=LOCATION_KEYS[scene.current_route_target];
  const showAct4Comparison=["act4_known_unknown","act5_route_discussion","act5_inspect_first"].includes(scene.scene_id)&&scene.phase_key!=="post_inspection_route";
  const act1OutcomeAsset=me.act1_stage==="consequence"?({study_map:"prop_gitte_castle_map",study_number_note:"prop_gitte_number_note_front",read_diary:"prop_anna_diary_open",read_notice:"prop_linda_closure_order",study_watch:"prop_linda_watch_face",try_star_key:"prop_linda_star_key"}[me.act1_choice_id]||null):null;
  const sceneAsset=act1OutcomeAsset||(scene.scene_id==="act1_wake_up"?({"GAL-A":"opening.gitte_room","GAL-B":"opening.anna_room","GAL-C":"opening.linda_study"}[session.role_slot]):sprint3bSceneAssetKey(state));
  if(!showAct4Comparison&&!sceneAsset)formalSceneMount.replaceChildren();
  const libraryDiscovery=scene.phase_key==="library_discovery";
  const libraryDiscoveryHtml=libraryDiscovery?`<section class="notice library-discovery" data-library-discovery="${escapeHtml(state.run_id)}"><article><h3>${localizedHtml("item.photo_1897")}</h3><img id="libraryDiscoveryPhoto" class="v4-pocket-media" alt=""></article><article><h3>${localizedHtml("item.torn_note")}</h3><img id="libraryDiscoveryNote" class="v4-pocket-media" alt="">${localizedHtml("act03.016")}</article></section>`:"";
  const libraryDiscoveryWaitingHtml=libraryDiscovery&&me.library_discovery_ack_at?`<div class="notice accepted-waiting bilingual" data-library-discovery-waiting="true">${localizedHtml("act01-g.031")}</div>`:"";
  const act1Page=act1RuntimePage(me);
  const routePage=({library:7,great_hall:8,main_gate:9,west_tower:10,chapel:11})[scene.current_route_target];
  const runtimePage=scene.phase_key==="route_update"?routePage:scene.scene_id==="act4_known_unknown"&&!me.act4_locked_at?26:scene.scene_id==="act5_route_discussion"?27:scene.phase_key==="post_inspection_route"?28:scene.scene_id==="act1_wake_up"?act1Page:null;
  const wayfindingPhase=scene.phase_key==="wayfinding",pendingFoldback=wayfindingPhase&&me.player_location!=="library",routeResult=pendingFoldback?state.flow.final_meeting_result:"";
  const routeConsequenceHtml=scene.phase_key==="route_consequence"&&scene.current_route_target==="main_gate"||routeResult==="main_gate"?localizedKeys(["act02.043","act02.044","act02.045","runtime.act2.main_gate_signpost"]):localizedHtml(wayfindingPhase&&!pendingFoldback?"runtime.act3.entered_library":pendingFoldback&&routeResult?({library:"act03.001",great_hall:"act02.038",west_tower:"act02.046"}[routeResult]||"act02.049"):state.scene.text_key);
  setStableHtml(sprint3bText,(showAct4Comparison?act4ComparisonHtml():sceneAsset?`<img id="s3bSceneImage" class="s5-scene" data-asset-key="${escapeHtml(sceneAsset)}" alt="">`:"")+(scene.phase_key==="route_update"
    ? `<div class="bilingual">${meetingRoutePageHtml(runtimePage,state.flow?.meeting_resolution_source==="system_fallback")||`${localizedTemplateHtml("act02.032",{location:routeLocationKey ? resolveLocalizedText(routeLocationKey) : ""})}${localizedHtml("act02.033")}`}</div>`
    : `<div class="bilingual">${runtimePage===28?inspectFirstPageHtml(Boolean(state.my_post_inspection_vote),state.flow?.route_ballot_resolution_source==="system_fallback"):approvedRuntimePageHtml(runtimePage)||routeConsequenceHtml}</div>${libraryDiscoveryWaitingHtml}${libraryDiscoveryHtml}${state.scene.phase_key==="post_inspection_route"&&!runtimePage ? `<div class="bilingual">${localizedHtml("act04-05.016")}${localizedHtml("act04-05.017")}</div>` : ""}`)+act4RevealHtml(state.act4_revealed));
  if(sceneAsset)void setS5Asset("s3bSceneImage",sceneAsset,sceneAsset===HIDDEN_PASSAGE_ASSET_KEY?{fallbackKey:LIBRARY_AJAR_ASSET_KEY}:{});
  if(libraryDiscovery)void hydrateLibraryDiscovery();
  if(showAct4Comparison)hydrateAct4Comparison();
  if (scene.scene_id==="act1_wake_up" && me.act1_stage==="opening") html=`<button type="button" data-s3b-rpc="s3b_ack_act1_opening">${localizedHtml("common.004")}</button>`;
  else if (scene.scene_id==="act1_wake_up" && me.act1_stage==="action") html=actionButtons(ACT1_CHOICES[session.role_slot]||[],"s3b_submit_act1_choice");
  else if (scene.scene_id==="act1_wake_up" && me.act1_stage==="consequence") html=`${act1Page?"":`<div class="notice">${localizedKeys(me.act1_text_keys)}</div>`}<button type="button" data-s3b-rpc="s3b_complete_act1">${localizedHtml("common.004")}</button>`;
  else if (scene.scene_id==="act1_wake_up") html=`<p class="warn">${localizedHtml("act01-g.031")}</p>`;
  else if (!me.first_meeting_locked_at) html=actionButtons(MEETING_CHOICES,"s3b_submit_first_meeting");
  else if (!me.grab_complete && !me.left_start_room) html=`<button type="button" data-s3b-rpc="s3b_grab_and_leave" data-s3b-run="${escapeHtml(state.run_id)}">${localizedHtml("act02.022")}</button>`;
  else if (scene.phase_key==="private_first_meeting") html=acceptedWaiting();
  else if (scene.phase_key==="route_update" && !me.route_update_ack_at) html=`<button type="button" data-s3b-rpc="s3b_ack_route_update">${localizedHtml("common.004")}</button>`;
  else if (scene.phase_key==="route_update" && me.route_update_ack_at) html=acceptedWaiting();
  else if (scene.phase_key==="route_consequence") html=`<button type="button" data-s3b-rpc="s3b_complete_foldback" data-s3b-then="s3b_follow_sign">${localizedHtml("act02.042")}</button>`;
  else if (scene.phase_key==="wayfinding" && me.player_location!=="library") html=`<button type="button" data-s3b-rpc="s3b_follow_sign">${localizedHtml("act02.042")}</button>`;
  else if (scene.phase_key==="wayfinding" && me.player_location==="library") html=acceptedWaiting();
  else if (scene.phase_key==="library_box" && !state.flow.puzzle_resolved_at) { const locked=state.flow.puzzle_locked_prefix||""; const remaining=5-locked.length; html=`<form id="libraryCodeForm" class="composer"><div class="locked-wheels"><b>${escapeHtml(locked)}</b><input id="libraryCode" inputmode="numeric" maxlength="${remaining}" pattern="[0-9]{${remaining}}" data-locked-prefix="${escapeHtml(locked)}"></div><button>${localizedHtml("act03.009")}</button></form>${state.flow.puzzle_hint_stage ? `<div class="notice">${localizedHtml([null,"act03.011","act03.012","act03.013","act03.014","act03.017","act03.018","act03.019","act03.020"][state.flow.puzzle_hint_stage])}</div>` : ""}`; }
  else if (scene.phase_key==="library_discovery" && !me.library_discovery_ack_at) html=`<button type="button" data-s3b-rpc="s3b_ack_library_discovery" data-s3b-run="${escapeHtml(state.run_id)}">${localizedHtml("common.004")}</button>`;
  else if (scene.phase_key==="library_discovery") html="";
  else if (scene.scene_id==="act4_known_unknown" && !me.act4_locked_at) html=actionButtons(ROUTE_CHOICES,"s3b_submit_act4_choice");
  else if (scene.scene_id==="act4_known_unknown" && me.act4_locked_at) html=acceptedWaiting();
  else if (scene.phase_key==="post_inspection_route") {
    if (state.my_post_inspection_vote) {
      html=`<div class="notice"><p class="good">${localizedHtml("discussion.vote_locked")}</p><p class="muted">${escapeHtml(String(state.post_inspection_vote_count || 0))}/3</p></div>`;
    } else {
      html=actionButtons([["known","act04-05.010"],["unknown","act04-05.011"]],"s3b_submit_post_inspection_route_vote");
    }
  }
  else html="";
  if (state.queued_first_messages?.length) html+=`<div class="notice">${state.queued_first_messages.map(x=>{
    const location=x.location_text_key ? resolveLocalizedText(x.location_text_key) : {nl:"",zh:""};
    return `<p class="queued-first-message">${localizedTemplateHtml(x.template_text_key,{player_display_name:x.display_name,location})}</p>`;
  }).join("")}</div>`;
  setStableHtml(sprint3bActions,html);
  sprint3bPanel.dataset.runtimeIdentity=`${state.run_id}.${scene.scene_id}.${scene.phase_key}.${me.act1_stage||""}.${me.act1_choice_id||""}`;
  routeFormalPresentation();
  // 14 Dec slide 4: the Action block is kept while unchanged, so a handler added on every refresh made one press send the same request several times; the rejected copies were shown as an error.
  sprint3bActions.querySelectorAll("[data-s3b-rpc]").forEach(button=>{if(button.dataset.bound)return;button.dataset.bound="1";button.addEventListener("click",()=>runSprint3bAction(button))});
  const libraryForm=document.getElementById("libraryCodeForm");if(libraryForm&&!libraryForm.dataset.bound){libraryForm.dataset.bound="1";libraryForm.addEventListener("submit",submitLibraryCode)}
  restoreLibraryDraft(libraryDraft,state);
}

async function hydrateLibraryDiscovery(){await Promise.all([setS5Asset("libraryDiscoveryPhoto","prop.photo_1897"),setS5Asset("libraryDiscoveryNote","prop.library_clock_clue_note")])}

function inputDraft(input,identity,viewport=false){return input?{identity,value:input.value,focused:document.activeElement===input,selectionStart:input.selectionStart,selectionEnd:input.selectionEnd,scrollX:viewport?window.scrollX:null,scrollY:viewport?window.scrollY:null}:null}
function restoreInputDraft(draft,input,identity,viewport=false){if(!draft||!input||draft.identity!==identity)return;input.value=draft.value;if(draft.focused){input.focus({preventScroll:true});if(draft.selectionStart!==null&&draft.selectionEnd!==null)input.setSelectionRange(draft.selectionStart,draft.selectionEnd)}if(viewport&&draft.scrollX!==null&&draft.scrollY!==null)window.scrollTo(draft.scrollX,draft.scrollY)}
function captureDiscussionViewport(node,identity){if(!node||!identity)return null;const state={identity,top:node.scrollTop,nearBottom:node.scrollHeight-node.scrollTop-node.clientHeight<=24};discussionViewportState.set(identity,state);return state}
function restoreDiscussionViewport(node,identity){if(!node||!identity)return;const state=discussionViewportState.get(identity);if(!state){node.scrollTop=node.scrollHeight;discussionViewportState.set(identity,{identity,top:node.scrollTop,nearBottom:true});return}node.scrollTop=state.nearBottom?node.scrollHeight:state.top}
function acknowledgePendingMessage(identity,input,root){const pending=pendingMessageAcks.get(identity);if(!pending||!input||!root)return;const acknowledged=[...root.querySelectorAll(".message")].some(node=>node.querySelector("b")?.textContent.trim()===pending.displayName&&node.querySelector("p")?.textContent===pending.text);if(acknowledged){input.value="";input.focus({preventScroll:true});input.setSelectionRange(0,0);pendingMessageAcks.delete(identity)}}
function libraryIdentity(state){const scene=state?.scene;return state?.active&&scene?.phase_key==="library_box"&&!state.flow?.puzzle_resolved_at?`${state.run_id}.${scene.scene_id}.${scene.phase_key}.${state.flow?.puzzle_locked_prefix||""}`:""}
function captureLibraryDraft(){const identity=libraryIdentity(currentSprint3bState);return identity?inputDraft(document.getElementById("libraryCode"),identity):null}
function restoreLibraryDraft(draft,state){const identity=libraryIdentity(state);if(identity)restoreInputDraft(draft,document.getElementById("libraryCode"),identity)}

function s5Buttons(items,rpcName){const doorLabels={"act09.011":"<span lang=\"nl\">Open de rode deur</span><span lang=\"zh\">开启红门</span>","act09.012":"<span lang=\"nl\">Open de blauwe deur</span><span lang=\"zh\">开启蓝门</span>","act09.013":"<span lang=\"nl\">Open de zwarte deur</span><span lang=\"zh\">开启黑门</span>"};return `<div class="choice-list">${items.map(([id,key])=>`<button type="button" data-s5-rpc="${rpcName}" data-s5-choice="${id}">${doorLabels[key]||localizedHtml(key)}</button>`).join("")}</div>`}
function pocketItemContent(item,readOnly=false){
  const flip=readOnly?"":`<button type="button" data-flip-item="${escapeHtml(item.item_key)}" data-target-view="${item.current_view==="back"?"front":"back"}">${localizedHtml("act01-g.028")}</button>`;
  const assetKey=item.item_key==="gitte_castle_map"?"prop_gitte_castle_map":item.item_key==="gitte_number_note"?(item.current_view==="back"?"prop_gitte_number_note_back":"prop_gitte_number_note_front"):item.item_key==="anna_servant_diary"?"prop_anna_diary_open":item.item_key==="linda_stopped_watch"?(item.current_view==="back"?"prop_linda_watch_back":"prop_linda_watch_face"):item.item_key==="linda_closure_order"?"prop_linda_closure_order":item.item_key==="linda_star_key"?"prop_linda_star_key":"";
  const media=assetKey?`<img class="v4-pocket-media" data-pocket-asset="${escapeHtml(assetKey)}" alt="">`:"";
  if(item.item_key==="gitte_castle_map")return `${media}${localizedKeys(["act01-g.023","act01-g.024"])}`;
  if(item.item_key==="gitte_number_note")return `${media}${item.current_view==="back"?localizedHtml("act01-g.029"):""}${flip}`;
  if(item.item_key==="gitte_flashlight")return localizedHtml("act01-g.030");
  if(item.item_key==="anna_servant_diary")return `${media}${localizedHtml("act01-a.010")}`;
  if(item.item_key==="linda_stopped_watch")return `${media}${localizedHtml(item.current_view==="back"?"act01-l.017":"act01-l.002")}${flip}`;
  if(item.item_key==="linda_star_key")return `${media}${localizedHtml("act01-l.005")}`;
  if(item.item_key==="linda_closure_order")return `${media}${localizedKeys(["act01-l.009","act01-l.010","act01-l.016"])}`;
  return"";
}
function groupItemContent(item){
  if(item.item_key==="library_photo_1897")return `<img class="v4-pocket-media" data-pocket-asset="prop.photo_1897" alt="">${localizedHtml("item.photo_1897")}`;
  if(item.item_key==="library_torn_note")return `<img class="v4-pocket-media" data-pocket-asset="prop.library_clock_clue_note" alt="">${localizedHtml("act03.016")}`;
  return localizedHtml(item.label_text_key);
}
let pocketShareDoneRun="";
function pocketEvidencePanel(pocket,phase){
  if(!pocket?.active)return"";
  const inspected=new Set(pocket.inspected_item_keys||[]);
  const items=pocket.items||[];
  // CA386: items received from team-mates are opened exactly like own items (read-only copies).
  const received=(pocket.shared_photos||[]).map(photo=>({tab_key:`shared:${photo.photo_copy_id}`,item_key:photo.source_item_key,current_view:photo.source_view,name_text_key:photo.label_text_key,from:DISPLAY_NAME_BY_ROLE[photo.shared_by_role]||""}));
  const tabs=[...items.map(item=>({...item,tab_key:item.item_key})),...received];
  if(!tabs.some(item=>item.tab_key===selectedPocketItem))selectedPocketItem=tabs[0]?.tab_key||"";
  const selected=tabs.find(item=>item.tab_key===selectedPocketItem),selectedReceived=Boolean(selected?.tab_key.startsWith("shared:"));
  const itemTabs=`<div class="pocket-item-selector" role="tablist">${tabs.map(item=>`<button type="button" role="tab" class="secondary" data-select-pocket-item="${escapeHtml(item.tab_key)}" aria-selected="${item.tab_key===selectedPocketItem}">${item.from?`<span class="pocket-shared-from">${escapeHtml(item.from)} → </span>`:""}${localizedHtml(item.name_text_key)}</button>`).join("")}</div>`;
  const itemHtml=!selected?"":selectedReceived
    ? `<article class="evidence-item pocket-item-detail" data-pocket-item="${escapeHtml(selected.item_key)}" data-pocket-received-from="${escapeHtml(selected.from)}"><p class="muted">${escapeHtml(selected.from)} · ${escapeHtml(selected.current_view||"")}</p>${pocketItemContent(selected,true)}</article>`
    : inspected.has(selected.item_key)
    ? `<article class="evidence-item pocket-item-detail" data-pocket-item="${escapeHtml(selected.item_key)}"><p class="muted">${escapeHtml(selected.current_view||"")}</p>${pocketItemContent(selected)}</article>`
    : `<button type="button" class="evidence-item" data-inspect-item="${escapeHtml(selected.item_key)}" aria-expanded="false">${localizedHtml(selected.name_text_key)}</button>`;
  const groupHtml=(pocket.group_items||[]).map(item=>`<details class="evidence-item" data-group-item="${escapeHtml(item.item_key)}"><summary>${localizedHtml(item.label_text_key)}</summary>${groupItemContent(item)}</details>`).join("");
  const memoryHtml=(pocket.observations||[]).map(item=>localizedHtml(item.display_text_key)).join("")+(pocket.shared_observations||[]).map(item=>`<div class="pocket-shared-observation" data-shared-observation="${escapeHtml(item.observation_key)}"><p class="muted">${escapeHtml(DISPLAY_NAME_BY_ROLE[item.shared_by_role]||"")} →</p>${localizedHtml(item.display_text_key)}</div>`).join("");
  const shareHtml=currentSprint3bState?.flow?.party_physically_reunited&&(items.some(item=>item.current_view)||(pocket.observations||[]).length)?`<div class="button-row"><button type="button" data-share-all="true">${localizedHtml("pocket.share_all")}</button></div>${pocketShareDoneRun===pocket.run_id?`<p class="good" data-share-all-done="true">${localizedHtml("pocket.share_done")}</p>`:""}`:"";
  return `<section class="notice evidence-panel" data-s5-evidence-phase="${escapeHtml(phase)}">${itemTabs}${itemHtml}${groupHtml}${memoryHtml}${shareHtml}</section>`;
}
async function hydratePocketAssets(){await Promise.all([...pocketMount.querySelectorAll("[data-pocket-asset]")].map(async requested=>{const key=requested.dataset.pocketAsset,result=await trialAssetResolver.resolve(key),node=pocketMount.querySelector(`[data-pocket-asset="${CSS.escape(key)}"]`);if(!node||!node.isConnected||node.dataset.pocketAsset!==key)return;if(!result?.ok){applyTrialPlaceholder(node,key);return}applyResolvedAsset(node,key,result)}))}
function renderPocket(pocket,phase){const top=pocketMount.scrollTop,html=`<p class="v4-region-title">Pocket · 随身物品</p>${pocketEvidencePanel(pocket,phase)||'<p class="muted">No projected items.</p>'}`;if(setStableHtml(pocketMount,html)){pocketMount.scrollTop=top;bindPocketActions()}void hydratePocketAssets()}
function renderSprint5(payload,pocket,discussionView){
  currentSprint5State=payload;
  choiceArea.classList.add("hidden");revealArea.classList.add("hidden");sprint3bPanel.classList.remove("hidden");sprint3bStatus.textContent="";
  const s=payload.state;let visual="",actions="";
  if(s.phase_key.startsWith("act6")){const intro=s.phase_key!=="act6_answer"?`<div class="notice">${localizedHtml("runtime.portrait.shared_intro")}</div>`:"",guidance=payload.castle_voice_intro_acknowledged&&s.phase_key==="act6_discussion"?localizedHtml("runtime.portrait.discussion_guidance"):s.phase_key==="act6_vote"&&payload.castle_voice_intro_acknowledged&&!discussionView?.my_vote&&discussionView?.discussion?.status==="voting"?localizedHtml("runtime.portrait.vote_open"):"",answerPage=s.phase_key==="act6_answer"?({"act06.008":31,"act06.006":32,"act06.007":33,"act06.009":34,"act06.010":35})[payload.presentation_text_key]:null,narrative=answerPage?`${answerPage===32?localizedHtml("runtime.act6.second_tie_fallback"):""}${approvedRuntimePageHtml(answerPage)}`:"";visual=`<div class="portrait-stage"><img id="s5SceneImage" alt=""><img id="s5OverlayImage" class="portrait-overlay" alt=""></div>${intro}${narrative}${guidance}${s.phase_key==="act6_answer"?`<div class="route-evidence"><img id="s5MapImage" class="s5-scene" alt=""><div class="route-board"><b>${localizedHtml("act01-g.014")}</b><span aria-hidden="true">→</span><b>${localizedHtml("act01-g.015")}</b></div></div>`:""}`;}
  if(s.phase_key.startsWith("act7")){const page=s.act7_wrong_attempts?Math.min(39,36+s.act7_wrong_attempts):36,narrative=s.phase_key==="act7_vote"?approvedRuntimePageHtml(page):s.phase_key==="act7_solved"?localizedKeysBlock(["act07.015","act07.016","act07.017"]):localizedKeys(["act07.001","act07.002","act07.003","act07.004","act07.005","act07.006","act07.007"]);visual=`<div class="clock-stage"><img id="s5SceneImage" class="s5-scene" alt=""><div class="clock-dials"><div class="clock-unit"><div class="clock"><b>A</b><i class="hand clockwise"></i></div><span>23:54</span></div><div class="clock-unit"><div class="clock"><b>B</b><i class="hand counterclockwise"></i></div><span>11:54</span></div><div class="clock-unit"><div class="clock"><b>C</b><i class="hand stopped"></i></div><span>23:49</span></div></div></div><div class="bilingual">${narrative}</div>`;}
  const pocketHtml="";
  if(s.phase_key.startsWith("act6")||s.phase_key.startsWith("act7"))visual+=pocketHtml;
  if(s.phase_key.startsWith("act8"))visual=`${["act8_private","act8_final_vote"].includes(s.phase_key)?`<div class="act8-evidence"><img id="s5MapImage" class="s5-scene" alt=""><img id="s5PhotoImage" class="s5-scene" alt="">${localizedHtml("item.photo_1897")}</div>`:`<img id="s5SceneImage" class="s5-scene" alt="">`}<div class="bilingual">${s.phase_key==="act8_final_vote"?localizedHtml("runtime.act8.first_choices_differ"):s.phase_key==="act8_route"?`${payload.act8_resolution_source?localizedHtml(`runtime.act8.${payload.act8_resolution_source==="private_unanimous"?"unanimous":"majority"}_${s.route_taken_act8==="main_gate"?"main_gate":"west_tower"}`):""}${approvedRuntimePageHtml(s.route_taken_act8==="main_gate"?40:41)}`:""}</div>${pocketHtml}`;
  if(["act6_vote","act7_vote","act8_final_vote"].includes(s.phase_key))actions="";
  else if(s.phase_key==="act8_private")actions=payload.my_private_choice?acceptedWaiting(`${payload.private_choices_revealed?.length||1}/3`):s5Buttons(S5_PRIVATE,"s5_submit_private_choice");
  else if(s.phase_key==="act6_answer")actions=`${localizedHtml("act06.011")}<button type="button" data-s5-rpc="s5_advance">${localizedHtml("act06.012")}</button>`;
  else if(s.phase_key==="act7_solved")actions=`<button type="button" data-s5-rpc="s5_advance">${localizedHtml("act07.018")}</button>`;
  else if(s.phase_key==="act8_route")actions=`<button type="button" data-s5-rpc="s5_advance">${localizedHtml(s.route_taken_act8==="main_gate"?"act08.008":"act08.012")}</button>`;
  else actions=localizedHtml(s.route_taken_act8==="main_gate"?"act08.009":"act08.013");
  if(s.phase_key.startsWith("act6")&&!payload.castle_voice_intro_acknowledged)actions=`<button type="button" data-s5-rpc="s10_ack_castle_voice_intro" data-s5-run="${escapeHtml(payload.run_id||s.run_id)}">${localizedHtml("common.004")}</button>`;
  setStableHtml(sprint3bText,`<p class="eyebrow">ACT ${s.act_no}</p>${visual}`);
  // CD292: an unchanged Action block is not rebuilt on every refresh, so a key is never replaced under the player's finger.
  if(!(actions&&sprint3bActions.dataset.s5Html===actions&&sprint3bActions.querySelector("[data-s5-stable]"))){sprint3bActions.innerHTML=actions;sprint3bActions.dataset.s5Html=actions;sprint3bActions.querySelector("[data-s5-rpc]")?.setAttribute("data-s5-stable","1");sprint3bActions.querySelectorAll("[data-s5-rpc]").forEach(button=>button.addEventListener("click",()=>runSprint5Action(button)))}
  routeFormalPresentation();
  hydrateS5Assets(s);
}
function anchor(asset,name){return asset?.ui_anchors?.find(item=>item.anchor_name===name)}
function applyTrialPlaceholder(node,key){node.classList.add("trial-asset-placeholder");node.dataset.placeholderAssetKey=key;node.dataset.assetState="placeholder";node.alt=`Temporary media placeholder: ${key}`;node.src=TRIAL_PLACEHOLDER_PATHS[key]||EMPTY_IMAGE}
function applyResolvedAsset(node,key,result,onFailure=null){const url=assetUrlCache.get(key)||`https://qdcbdcjobzytzhnhfwyn.supabase.co/storage/v1/object/public/${result.storage_path}`;assetUrlCache.set(key,url);node.classList.remove("trial-asset-placeholder");node.removeAttribute("data-placeholder-asset-key");node.dataset.assetKey=key;node.dataset.assetState="loading";node.alt="";node.onload=()=>{if(node.dataset.assetKey===key)node.dataset.assetState="decoded"};node.onerror=()=>{node.onerror=null;trialAssetResolver.reportActiveLoadFailure(result);if(node.isConnected&&node.dataset.assetKey===key){if(onFailure)onFailure();else applyTrialPlaceholder(node,key)}};if(node.src!==url)node.src=url;else if(node.naturalWidth>0)node.dataset.assetState="decoded"}
async function setS5Asset(id,key,options={}){const requested=document.getElementById(id);if(!requested)return null;requested.dataset.assetKey=key;const result=await trialAssetResolver.resolve(key),node=document.getElementById(id);if(!node||!node.isConnected||node.dataset.assetKey!==key)return null;if(!result?.ok){if(options.fallbackKey){const fallback=await setS5Asset(id,options.fallbackKey);if(fallback)options.onFallback?.();return fallback}applyTrialPlaceholder(node,key);return null}applyResolvedAsset(node,key,result,options.fallbackKey?()=>void setS5Asset(id,options.fallbackKey).then(fallback=>{if(fallback)options.onFallback?.()}):null);return result}
async function hydrateS5Assets(s){await Promise.all([document.getElementById("s5MapImage")?setS5Asset("s5MapImage","prop_gitte_castle_map"):null,document.getElementById("s5PhotoImage")?setS5Asset("s5PhotoImage","prop.photo_1897"):null]);const key=s.act_no===6?"shared.portrait_hall":s.act_no===7?"shared.clock_room":s.route_taken_act8==="west_tower"?"shared.west_tower_payoff":s.route_taken_act8==="main_gate"?"shared.main_gate":null;if(!key)return;const result=await setS5Asset("s5SceneImage",key);if(!result)return;if(s.act_no===6){const overlay=await trialAssetResolver.resolve("overlay.portrait_eyes_open"),node=document.getElementById("s5OverlayImage"),base=anchor(result,"portrait_main_face"),over=anchor(overlay,"portrait_main_face");if(!overlay?.ok||!base||!over){sprint3bStatus.textContent="ANCHOR_UNAVAILABLE · portrait_main_face";return}const scale=base.width_percent/over.width_percent;Object.assign(node.style,{left:`${base.x_percent-over.x_percent*scale}%`,top:`${base.y_percent-over.y_percent*scale}%`,width:`${100*scale}%`});node.onerror=()=>{node.onerror=null;trialAssetResolver.reportActiveLoadFailure(overlay);node.classList.remove("ready")};node.src=`https://qdcbdcjobzytzhnhfwyn.supabase.co/storage/v1/object/public/${overlay.storage_path}`;node.classList.add("ready")}if(s.act_no===7)document.querySelectorAll("[data-anchor]").forEach(node=>{const a=anchor(result,node.dataset.anchor);if(!a){node.hidden=true;sprint3bStatus.textContent=`ANCHOR_UNAVAILABLE · ${node.dataset.anchor}`;return}Object.assign(node.style,{left:`${a.x_percent}%`,top:`${a.y_percent}%`,width:`${a.width_percent}%`,height:`${a.height_percent}%`})})}
async function sharePocketWithTeam(button){button.disabled=true;try{await rpc("s11_share_pocket_with_team",{p_room_code:session.room_code,p_session_token:session.session_token});pocketShareDoneRun=lastConfirmedFrame?.pocketState?.run_id||"";await refreshState();if(button.isConnected)button.disabled=false}catch(error){sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(error.message)}</span>`;button.disabled=false}}
async function flipSprint5Item(button){button.disabled=true;try{await rpc("s3_set_item_view",{p_room_code:session.room_code,p_session_token:session.session_token,p_item_key:button.dataset.flipItem,p_target_view:button.dataset.targetView});await refreshState()}catch(error){sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(error.message)}</span>`;button.disabled=false}}
async function inspectPocketItem(button){button.disabled=true;try{await rpc("s9_inspect_pocket_item",{p_room_code:session.room_code,p_session_token:session.session_token,p_item_key:button.dataset.inspectItem});await refreshState()}catch(error){sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(error.message)}</span>`;button.disabled=false}}
function bindPocketActions(){pocketMount.querySelectorAll("[data-select-pocket-item]").forEach(button=>button.addEventListener("click",()=>{selectedPocketItem=button.dataset.selectPocketItem;stableHtmlByNode.delete(pocketMount);const state=currentSprint6State?.active?currentSprint6State:currentSprint5State?.active?currentSprint5State:currentSprint3bState;renderPocket(lastConfirmedFrame?.pocketState,state?.state?.phase_key||state?.scene?.phase_key||"")}));pocketMount.querySelectorAll("[data-inspect-item]").forEach(button=>button.addEventListener("click",()=>inspectPocketItem(button)));pocketMount.querySelectorAll("[data-share-all]").forEach(button=>button.addEventListener("click",()=>sharePocketWithTeam(button)));pocketMount.querySelectorAll("[data-flip-item]").forEach(button=>button.addEventListener("click",()=>flipSprint5Item(button)))}
function sprint6Identity(){const s=currentSprint6State.state;return{p_expected_phase:s.phase_key,p_expected_step:s.act9_step,p_expected_round:s.round_no}}
function sprint6AudioVolume(){return sprint6VolumeMode==="mute"?0:sprint6VolumeMode==="reduced"?.35:1}
async function armSprint6Audio(){sprint6AudioArmed=true;for(const key of["audio.snake_hiss_short","audio.old_alarm_bell","audio.wet_scraping","audio.snakes_approaching","audio.mechanism_clang","audio.gate_opening"]){const asset=await rpc("asset_resolve",{p_asset_key:key}).catch(()=>null);if(!asset?.ok)continue;const url=`https://qdcbdcjobzytzhnhfwyn.supabase.co/storage/v1/object/public/${asset.storage_path}`,audio=new Audio(url);audio.preload="auto";audio.load();sprint6AudioUrls.set(key,url)}}
// 14 Dec slide 10 (supersedes CD292): once the golden key is taken the alarm rings until all three players have pressed ACTIVEREN, so the sounds that follow can be heard.
function sprint6AlarmShouldRing(s){if(!s?.gold_key)return false;return s.phase_key==="act10_result"||s.act_no===11||s.phase_key==="act12_tasks"}
function stopSprint6Alarm(){sprint6AlarmWanted=false;if(sprint6AlarmLoop){sprint6AlarmLoop.pause();sprint6AlarmLoop=null}delete document.body.dataset.s6Alarm}
async function syncSprint6Alarm(payload){if(!sprint6AlarmShouldRing(payload.state)){stopSprint6Alarm();return}sprint6AlarmWanted=true;if(sprint6AlarmLoop||sprint6AlarmStarting||!sprint6AudioArmed)return;sprint6AlarmStarting=true;try{let url=sprint6AudioUrls.get("audio.old_alarm_bell");if(!url){const asset=await rpc("asset_resolve",{p_asset_key:"audio.old_alarm_bell"}).catch(()=>null);if(!asset?.ok)return;url=`https://qdcbdcjobzytzhnhfwyn.supabase.co/storage/v1/object/public/${asset.storage_path}`}if(!sprint6AlarmWanted)return;const audio=new Audio(url);audio.loop=true;audio.preload="auto";audio.volume=sprint6AudioVolume();try{await audio.play();if(!sprint6AlarmWanted){audio.pause();return}sprint6AlarmLoop=audio;document.body.dataset.s6Alarm="ringing";if(sprint3bStatus.dataset.sprint6Status==="audio-blocked")clearSprint6Status()}catch(error){console.warn("Alarm loop could not start",error);sprint3bStatus.dataset.sprint6Status="audio-blocked";sprint3bStatus.innerHTML=localizedHtml("runtime.audio.blocked")}}finally{sprint6AlarmStarting=false}}
function setSprint6Volume(mode,store=true){sprint6VolumeMode=mode;if(store)localStorage.setItem("gal.s6.audio-mode",mode);for(const audio of sprint6AudioHandles.values())audio.volume=sprint6AudioVolume();if(sprint6AlarmLoop)sprint6AlarmLoop.volume=sprint6AudioVolume();document.querySelectorAll("[data-s6-volume]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.s6Volume===mode)));if(!store)return;if(!sprint6AudioArmed)void armSprint6Audio();retryPendingSprint6Audio()}
function fadeSprint6Audio(audio,duration){const started=performance.now();audio.volume=0;const timer=setInterval(()=>{const progress=Math.min(1,(performance.now()-started)/duration);audio.volume=sprint6AudioVolume()*progress;if(progress===1)clearInterval(timer)},50)}
async function flushSprint6AudioConsumptions(){if(!session)return;const outbox=sprint6AudioOutbox();for(const[occurrenceId,outcome]of Object.entries(outbox)){try{await rpc("s6_mark_audio_consumed",{p_room_code:session.room_code,p_session_token:session.session_token,p_occurrence_id:occurrenceId,p_outcome:outcome});delete outbox[occurrenceId];saveSprint6AudioOutbox(outbox)}catch(error){console.warn("Sprint6 audio consumption remains queued",occurrenceId,error)}}}
async function markSprint6AudioConsumed(occurrenceId,outcome="ended"){if(!occurrenceId)return;const outbox=sprint6AudioOutbox();outbox[occurrenceId]=outcome;saveSprint6AudioOutbox(outbox);await flushSprint6AudioConsumptions()}
function clearSprint6Status(){if(interactionStatusActive(sprint3bStatus))return;sprint3bStatus.textContent="";delete sprint3bStatus.dataset.sprint6Status}
async function playSprint6Audio(key,asset,occurrenceId){const url=sprint6AudioUrls.get(key)||`https://qdcbdcjobzytzhnhfwyn.supabase.co/storage/v1/object/public/${asset.storage_path}`,audio=new Audio(url);audio.preload="auto";audio.volume=key==="audio.wet_scraping"?0:sprint6AudioVolume();audio.dataset.occurrenceId=occurrenceId||"";sprint6AudioHandles.set(key,audio);audio.addEventListener("ended",()=>{sprint6AudioHandles.delete(key);markSprint6AudioConsumed(occurrenceId)},{once:true});try{await audio.play();sprint6PendingAudio=null;if(sprint3bStatus.dataset.sprint6Status==="audio-blocked")clearSprint6Status();if(key==="audio.wet_scraping")fadeSprint6Audio(audio,1500)}catch(error){sprint6PendingAudio={key,asset,occurrenceId};console.warn("Sprint6 audio playback paused",key,error);sprint3bStatus.dataset.sprint6Status="audio-blocked";sprint3bStatus.innerHTML=localizedHtml("runtime.audio.blocked")}}
function retryPendingSprint6Audio(){if(sprint6AudioArmed&&sprint6PendingAudio){const pending=sprint6PendingAudio;sprint6PendingAudio=null;playSprint6Audio(pending.key,pending.asset,pending.occurrenceId)}}
// Teacher 15 Dec (CA-410): silent 10 s Scene video from the approaching-snakes cue (cinematic stage 3) until the blackout.
// One static node in index.html, so polls and stage changes never recreate it; it sits inside .shell, so the existing
// darkening and blackout cover it. The sound path is not touched. Any failure leaves it hidden.
function syncSprint6SnakeVideo(state){
  const video=document.getElementById("s6CinematicVideo");if(!video)return;
  const stage=state?.phase_key==="act12_cinematic"?Number(state.cinematic_stage):0,active=stage>=3&&stage<=9;
  if(!active){
    sprint6SnakeVideoRun="";sprint6SnakeVideoToken++;video.hidden=true;video.pause();
    const near=["act12_tasks","act12_pressure"].includes(state?.phase_key)||stage===1||stage===2;
    if(near){if(!video.getAttribute("src")){video.src=S6_SNAKE_VIDEO_SRC;video.load()}}
    else if(video.getAttribute("src")){video.pause();video.removeAttribute("src");video.load()}
    return;
  }
  const run=`${state.run_id||""}`;
  if(sprint6SnakeVideoRun===run)return;
  sprint6SnakeVideoRun=run;sprint6SnakeVideoStartedAt=performance.now()-1000*(S6_SNAKE_VIDEO_STAGE_OFFSET[stage]||0);
  if(!video.getAttribute("src")){video.src=S6_SNAKE_VIDEO_SRC;video.load()}
  const token=++sprint6SnakeVideoToken,start=()=>{if(sprint6SnakeVideoToken===token)playSprint6SnakeVideo(video,token)};
  if(video.readyState>=1)start();else video.addEventListener("loadedmetadata",start,{once:true});
}
function playSprint6SnakeVideo(video,token){
  const position=(performance.now()-sprint6SnakeVideoStartedAt)/1000;
  try{if(position>.3)video.currentTime=Math.min(position,Math.max(0,(video.duration||10)-.05))}catch{}
  video.play().then(()=>{if(sprint6SnakeVideoToken===token&&sprint6SnakeVideoRun)video.hidden=false;else video.pause()}).catch(()=>{});
}
// A read or decode error after playback began hides the node again, so the ordinary Scene picture returns.
document.getElementById("s6CinematicVideo")?.addEventListener("error",event=>{event.currentTarget.hidden=true});
document.addEventListener("visibilitychange",()=>{const video=document.getElementById("s6CinematicVideo");if(video&&!document.hidden&&sprint6SnakeVideoRun&&video.getAttribute("src")&&!video.error)playSprint6SnakeVideo(video,sprint6SnakeVideoToken)});
function setSprint6CinematicMode(state){const cinematic=state.phase_key==="act12_cinematic",stage=cinematic?state.cinematic_stage:0;document.body.classList.toggle("s6-fading",stage>=4&&stage<=9);document.body.classList.toggle("s6-blackout",stage===10);document.body.dataset.s6Stage=String(stage)}
function scheduleSprint6LeverCenter(payload){if(payload.station_b_stage!=="lever_held"||payload.station_task||sprint6LeverTimer)return;const body={p_room_code:session.room_code,p_session_token:session.session_token,...sprint6Identity(),p_task_value:"lever_center"},pending=requestIdentity("s6_complete_station_v2",`${body.p_expected_phase}.${body.p_expected_step}.${body.p_expected_round}.lever-center`,body);body.p_client_request_id=pending.requestId;sprint6LeverTimer=setTimeout(async()=>{sprint6LeverTimer=null;try{await rpc("s6_complete_station_v2",body);clearRequestIdentity(pending.key);await refreshState()}catch(error){sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(error.message)}</span>`}},1200)}
// CD292: each player privately reads one of the three station inscriptions; which one is fixed for the run by the run id.
function stationInscriptionHtml(payload){const run=String(payload.run_id||payload.state?.run_id||""),role=["GAL-A","GAL-B","GAL-C"].indexOf(session?.role_slot);if(!run||role<0)return"";let hash=2166136261;for(const character of run){hash^=character.charCodeAt(0);hash=Math.imul(hash,16777619)}const station="abc"[[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]][(hash>>>0)%6][role]];return `<div class="notice bilingual" data-station-inscription="${station}">${localizedHtml(`runtime.act11.inscription_${station}`)}</div>`}
function sprint6AudioControls(){return `<div class="s6-audio-controls" role="group">${[["full","runtime.audio.full"],["reduced","runtime.audio.reduced"],["mute","runtime.audio.mute"]].map(([mode,key])=>`<button type="button" class="secondary" data-s6-volume="${mode}" aria-pressed="${sprint6VolumeMode===mode}">${localizedHtml(key)}</button>`).join("")}</div>`}
function sprint6Discussion(payload){const d=payload.discussion;if(!d)return"";const ready=!d.teacher_open_required&&Date.parse(d.phase_deadline)<=Date.now();return `<section class="discussion-room"><h3>Discussion · 讨论</h3><p class="muted">${escapeHtml(formatDeadline(d.phase_deadline,"discussion"))}</p><div class="transcript">${d.messages.length?d.messages.map(m=>`<article class="message"><b>${escapeHtml(m.display_name)}</b><p>${escapeHtml(m.message_text)}</p></article>`).join(""):localizedHtml("discussion.no_messages")}</div><form id="s6MessageForm" class="composer"><input id="s6MessageText" maxlength="1000" required><button>${localizedHtml("discussion.send_message")}</button></form><button data-s6-rpc="s6_close_discussion_v2" data-s6-discussion="${d.discussion_session_id}" ${ready?"":"disabled"}>${localizedHtml("common.004")}</button></section>`}
function relocateSprint6Discussion(){const node=sprint3bActions.querySelector(".discussion-room:has(#s6MessageForm)");if(!node){sprint6DiscussionMount.replaceChildren();return}const continueButton=node.querySelector('[data-s6-rpc="s6_close_discussion_v2"]');if(continueButton)sprint3bActions.append(continueButton);sprint6DiscussionMount.replaceChildren(node)}
function renderSprint6AcceptedWaiting(payload){
  const wait=payload.wait_state,s=payload.state;
  if(!wait||wait.phase_key!==s.phase_key)return;
  const choiceBarrier=["act9_console","act10_private","act10_final_vote","act12_pressure"].includes(s.phase_key)&&wait.my_choice_locked;
  const allocationBarrier=s.phase_key==="act11_allocation"&&wait.my_allocation_locked;
  const engageBarrier=s.phase_key==="act12_tasks"&&payload.station_task&&wait.my_engaged;
  if(choiceBarrier||allocationBarrier||engageBarrier){
    const progress=engageBarrier?`${wait.engaged_count}/3`:`${wait.submitted_count}/3`;
    sprint3bActions.innerHTML=acceptedWaiting(progress);
    return true;
  }
  return false;
}
function sprint6RuntimePage(payload){
  const s=payload.state,signature=(s.feedback_text_keys||[]).join("|");
  if(s.phase_key==="act9_discussion"&&payload.private_clue)return 42;
  if(s.act_no===9){return({"act09.014":44,"act09.017|act09.018":45,"act09.021":47,"act09.023|act09.024|act09.006":49,"act09.007":50,"act09.023|act09.024":51,"act09.026|act09.027":52})[signature]||null}
  if(s.phase_key==="act10_result")return s.gold_key?54:55;
  if(s.phase_key==="act11_discussion")return 56;
  if(s.phase_key==="act12_cinematic"&&s.cinematic_stage===1)return 60;
  if(s.phase_key==="act12_cinematic"&&s.cinematic_stage===2)return 61;
  if(s.phase_key==="act12_cinematic"&&s.cinematic_stage===3&&!s.gold_key)return 70;
  if(s.phase_key==="act12_cinematic"&&s.cinematic_stage===13)return 68;
  if(s.phase_key==="act13_escape")return 71;
  return null;
}
const sprint5EvidencePanel=pocketEvidencePanel;
function mainGateOverlayHtml(){return""}
function mainGateLegendHtml(){return""}
function sprint6StationIdentity(payload){const s=payload?.state;return s&&payload.allocation==="A"&&!payload.station_task&&s.phase_key==="act12_tasks"?`${s.run_id}.${s.phase_key}.${s.act9_step}.${s.round_no}`:""}
function captureSprint6StationDraft(){const identity=sprint6StationIdentity(currentSprint6State);return identity?inputDraft(document.getElementById("s6StationValue"),identity,true):null}
function restoreSprint6StationDraft(draft,payload){const identity=sprint6StationIdentity(payload);if(identity)restoreInputDraft(draft,document.getElementById("s6StationValue"),identity,true)}
function sprint6DiscussionIdentity(payload){const s=payload?.state,d=payload?.discussion;return s&&d&&["act9_discussion","act10_discussion","act11_discussion"].includes(s.phase_key)&&d.phase_key===s.phase_key?`${s.run_id}.${s.phase_key}.${d.discussion_session_id}`:""}
function captureSprint6DiscussionDraft(){const identity=sprint6DiscussionIdentity(currentSprint6State);return identity?inputDraft(document.getElementById("s6MessageText"),identity):null}
function restoreSprint6DiscussionDraft(draft,payload){const identity=sprint6DiscussionIdentity(payload);if(identity)restoreInputDraft(draft,document.getElementById("s6MessageText"),identity)}
function renderSprint6(payload){const stationDraft=captureSprint6StationDraft(),discussionDraft=captureSprint6DiscussionDraft();currentSprint6State=payload;sprint6AudioWarning.hidden=payload.state.act_no!==10;if(!sprint6AudioWarning.hidden)sprint6AudioWarning.innerHTML=localizedHtml("runtime.audio.passive_warning");const s=payload.state,page=sprint6RuntimePage(payload),choiceLocked=Boolean(payload.wait_state?.my_choice_locked);let pageHtml=page?approvedRuntimePageHtml(page):"";if(s.phase_key==="act9_discussion"&&(s.feedback_text_keys||[]).join("|")==="act09.023|act09.024|act09.006")pageHtml=`<div class="notice" data-red-door-voice="true">${localizedHtml("runtime.act9.red_door_voice")}</div>`+pageHtml;
  // 14 Dec slide 8: the renewed ACT9 discussion says why the vote is repeated (no agreement, or a door that did not respond), above the private clue.
  if(s.phase_key==="act9_discussion"&&["act09.009","act09.022","act09.007"].includes((s.feedback_text_keys||[]).join("|")))pageHtml=`<div class="notice bilingual" data-act9-retry="true">${localizedKeys(s.feedback_text_keys)}</div>`+pageHtml;
  if(s.phase_key==="act9_console"&&page===44)pageHtml=approvedRuntimePageFirstLines(44,1)+(choiceLocked?"":localizedHtml("runtime.act9.next_action_vote"));if(s.phase_key==="act9_console"&&page===45&&choiceLocked)pageHtml=approvedRuntimePageFirstLines(45,1);clearSprint6Status();setSprint6CinematicMode(s);choiceArea.classList.add("hidden");revealArea.classList.add("hidden");sprint3bPanel.classList.remove("hidden");const black=s.phase_key==="act12_cinematic"&&s.cinematic_stage===10;const hall=s.act_no===9?`<div class="s6-door-layer"><span data-anchor="great_hall_red_door" class="s6-door red ${s.act9_step>=2?"open":""}">${localizedHtml("act09.001")}</span><span data-anchor="great_hall_blue_door" class="s6-door blue ${s.act9_step>=3?"available":""} ${s.act9_step>=4?"open":""}">${localizedHtml("act09.002")}</span><span data-anchor="great_hall_black_door" class="s6-door black">${localizedHtml("act09.003")}</span></div>`:"",mainGate=mainGateOverlayHtml(s),mainGateLegend=mainGateLegendHtml(s);let body=`<div class="s6-stage ${black?"blackout":""}">${black?"":`<p class="eyebrow">ACT ${s.act_no}</p>${payload.scene_asset_key?`<div class="s6-scene-wrap"><img id="s6SceneImage" class="s5-scene" alt="">${hall}${mainGate}</div>${mainGateLegend}`:""}${pageHtml||`${payload.private_clue?`<div class="notice">${localizedHtml(payload.private_clue.text_key)}</div>`:""}${s.phase_key==="act10_discussion"?localizedHtml("runtime.act10.discussion_open"):localizedKeys(s.feedback_text_keys||[])}`}`}</div>`,actions="";if(s.phase_key==="act9_console"&&s.act9_step===1&&!payload.wait_state?.my_choice_locked)body+=localizedHtml("runtime.act9.first_action_vote");if(s.phase_key==="act10_private"&&!payload.wait_state?.my_choice_locked)body+=localizedHtml("runtime.act10.private_preference");if(s.phase_key==="act10_final_vote"&&!choiceLocked)body+=localizedHtml("runtime.act10.final_vote_open");if(s.phase_key==="act11_allocation"&&!s.gold_key)body+=localizedHtml("runtime.act11.leave_key_guidance");if(["act11_discussion","act11_allocation"].includes(s.phase_key))body+=stationInscriptionHtml(payload);body+=sprint6AudioControls();if(payload.discussion)actions=sprint6Discussion(payload);if(s.phase_key==="act9_console"){const choices=s.act9_step===1||s.act9_step===3?S6_DOORS:s.act9_step===2?[["enter_red","act09.015"],["do_not_enter","act09.016"]]:[["enter_blue","act09.020"],["stay","act09.021"]];actions=s5Buttons(choices,"s6_submit_group_choice_v2").replaceAll("data-s5-","data-s6-")}if(s.phase_key==="act10_private")actions=s5Buttons([["take","act10.004"],["leave","act10.005"]],"s6_submit_private_choice_v2").replaceAll("data-s5-","data-s6-");if(s.phase_key==="act10_final_vote")actions=s5Buttons([["take","act10.006"],["leave","act10.007"]],"s6_submit_group_choice_v2").replaceAll("data-s5-","data-s6-");if(s.phase_key==="act10_result")actions=`<button data-s6-rpc="s6_advance_v2">${localizedHtml("act10.010")}</button>`;if(s.phase_key==="act11_allocation")actions=s5Buttons((s.gold_key?[["A","act11.012"],["B","act11.013"],["WATCHER","act11.014"]]:[["A","act11.012"],["B","act11.013"],["C","act11.004"]]),"s6_submit_allocation_v2").replaceAll("data-s5-","data-s6-");if(s.phase_key==="act12_tasks"&&payload.allocation){const task={A:["act11.005","1897"],B:["act11.007",payload.station_b_stage==="lever_held"?"lever_center":"lever_hold"],C:["act11.008","silver_key_inserted"],WATCHER:["act11.015","corridor_watched"]}[payload.allocation];actions=payload.station_task?`<button data-s6-rpc="s6_engage_v2" data-s6-role="${escapeHtml(payload.allocation)}">${localizedHtml(payload.allocation==="WATCHER"?"act12.004":"act12.001")}</button>`:`${localizedHtml(payload.allocation==="A"?"act11.002":task[0])}${payload.allocation==="B"&&payload.station_b_stage==="lever_held"?`<span class="s6-lever-track" aria-hidden="true"><span></span></span>`:""}${payload.allocation==="A"?`<button data-s6-rpc="s6_complete_station_v2" data-s6-value="1897" data-s6-then-engage="A">${localizedHtml("act12.001")}</button>`:payload.allocation==="B"&&payload.station_b_stage==="lever_held"?"":`<button data-s6-rpc="s6_complete_station_v2" data-s6-value="${task[1]}">${localizedHtml(payload.allocation==="B"?"act12.002":payload.allocation==="C"?"act12.003":"act12.004")}</button>`}`}if(s.phase_key==="act12_pressure"){const failing=payload.allocation===s.mechanism_failure_station;actions=s5Buttons(failing?[["one","act12.008"],["two","act12.009"],["three","act12.010"],["four","act12.011"]]:[["hold","act12.012"],["encourage","act12.013"],["watch","act12.014"],["prepare","act12.015"]],"s6_submit_private_choice_v2").replaceAll("data-s5-","data-s6-")}if(s.phase_key==="act13_escape"&&Date.parse(payload.act13_continue_at)<=Date.now())actions=`<button data-s6-rpc="s6_advance_v2">${localizedHtml("common.004")}</button>`;if(s.phase_key==="act13_boundary")actions=`<button id="s8Finalize">${localizedHtml("common.004")}</button>`;setStableHtml(sprint3bText,body);if(!payload.scene_asset_key)formalSceneMount.replaceChildren();sprint3bActions.innerHTML=actions;routeFormalPresentation();restoreSprint6StationDraft(stationDraft,payload);restoreSprint6DiscussionDraft(discussionDraft,payload);hydrateSprint6(payload);sprint3bActions.querySelectorAll("[data-s6-rpc]").forEach(b=>b.addEventListener("click",()=>runSprint6Action(b)));document.getElementById("s8Finalize")?.addEventListener("click",finalizeSprint8);document.getElementById("s6MessageForm")?.addEventListener("submit",sendSprint6Message);document.getElementById("s6StationForm")?.addEventListener("submit",submitSprint6Station);scheduleSprint6LeverCenter(payload)}
// CD292: one delegated listener, so volume keys work wherever and whenever they are drawn.
document.addEventListener("click",event=>{const button=event.target instanceof Element?event.target.closest("[data-s6-volume]"):null;if(button)setSprint6Volume(button.dataset.s6Volume)});
// 14 Dec slide 10: several players open in windows of one browser share the volume choice, so muting one window mutes them all.
window.addEventListener("storage",event=>{if(event.key==="gal.s6.audio-mode"&&event.newValue&&event.newValue!==sprint6VolumeMode)setSprint6Volume(event.newValue,false)});

async function finalizeSprint8(){const button=document.getElementById("s8Finalize");if(button)button.disabled=true;try{await flushSprint6AudioConsumptions();const runId=currentSprint6State?.state?.run_id;if(!runId)throw new Error("Finalization run identity is unavailable.");const pending=requestIdentity("s8-finalize",runId,{boundary:"act14",run_id:runId});await rpc("s8_finalize",{p_room_code:session.room_code,p_session_token:session.session_token,p_client_request_id:pending.requestId,p_expected_run_id:runId});clearRequestIdentity(pending.key);await refreshState()}catch(error){sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(error.message)}</span>`;if(button)button.disabled=false}}
function renderSprint8(payload){
  setSprint6CinematicMode({phase_key:"act14_complete"});
  formalSceneMount.replaceChildren();
  choiceArea.classList.add("hidden");
  revealArea.classList.add("hidden");
  hideDiscussionPanel();
  sprint3bPanel.classList.remove("hidden");
  sprint3bActions.innerHTML="";
  sprint3bStatus.textContent="";
  if(sprint8RevealRunId===payload.run_id)return;
  sprint8RevealRunId=payload.run_id;
  cancelSprint8Reveal();

  const previousExteriorSrc=document.getElementById("s6SceneImage")?.src||"";
  const alreadyPresented=localStorage.getItem(SPRINT8_LAST_PRESENTED_RUN_KEY)===payload.run_id;
  localStorage.setItem(SPRINT8_LAST_PRESENTED_RUN_KEY,payload.run_id);
  let stage=alreadyPresented?5:0;
  const stageNames=["fade","mission","escaped","remembered","they","end"];
  const frames=[
    `<div class="s8-exterior-stage"><img id="s8ExteriorImage" class="s8-exterior-image" ${previousExteriorSrc?`src="${escapeHtml(previousExteriorSrc)}"`:""} alt=""><div class="s8-fade" aria-hidden="true"></div></div>`,
    `<p>${localizedHtml("act14.001")}</p>`,
    `<p>${localizedHtml("act14.002")}</p>`,
    `<strong>${localizedHtml("act14.003")}</strong>`,
    `<strong class="s8-separate-screen">${localizedHtml("act14.004")}</strong>`,
    `<p>${localizedHtml("act14.005")}</p>`
  ];

  const advance=()=>{
    const fadeClass=stage===0?" s8-fade-stage":"";
    const next=stage>0&&stage<frames.length-1?`<button id="s8NextFrame" type="button">Volgende / 下一步</button>`:"";
    sprint3bText.innerHTML=`<section class="s8-ending${fadeClass} s8-stage-${stage}" data-s8-stage="${stageNames[stage]}" aria-live="polite"><div class="s8-ending-frame">${frames[stage]}</div>${next}<button id="s8SwitchSession" type="button" class="secondary s8-switch-session">Switch session</button></section>`;
    document.getElementById("s8SwitchSession")?.addEventListener("click",switchPlayerSession);
    document.getElementById("s8NextFrame")?.addEventListener("click",event=>{event.currentTarget.disabled=true;stage+=1;advance()},{once:true});
    if(stage===0&&!previousExteriorSrc)setS5Asset("s8ExteriorImage","ending.castle_exterior");
    if(stage===0)sprint8RevealTimer=setTimeout(()=>{stage=1;advance()},900);
  };
  advance();
}
async function hydrateSprint6(payload){let scene=null,key=sprint6SceneAssetKey(payload),restoreBase=()=>document.querySelectorAll(".s6-door[data-anchor]").forEach(node=>node.classList.remove("artwork-state"));if(S6_SCENE_ASSETS.has(key))scene=await setS5Asset("s6SceneImage",key,key!==payload.scene_asset_key?{fallbackKey:payload.scene_asset_key,onFallback:restoreBase}:{});key=document.getElementById("s6SceneImage")?.dataset.assetKey||key;if(scene&&payload.state.act_no===9){const anchorScene=key==="shared.great_hall"?scene:await trialAssetResolver.resolve("shared.great_hall");document.querySelectorAll(".s6-door[data-anchor]").forEach(node=>{const a=anchor(anchorScene,node.dataset.anchor);if(!a){node.hidden=true;return}Object.assign(node.style,{left:`${a.x_percent}%`,top:`${a.y_percent}%`,width:`${a.width_percent}%`,height:`${a.height_percent}%`});node.classList.toggle("artwork-state",key!=="shared.great_hall");node.hidden=false})}if(scene&&[11,12].includes(payload.state.act_no)){const embeddedStations=key==="shared.main_gate"&&Number(scene.version)>=3;document.querySelectorAll(".s6-station-label[data-anchor]").forEach(node=>{const a=anchor(scene,node.dataset.anchor);if(!a){node.hidden=true;return}Object.assign(node.style,{left:`${a.x_percent}%`,top:`${a.y_percent}%`,width:`${a.width_percent}%`,height:`${a.height_percent}%`});node.classList.toggle("artwork-state",embeddedStations&&node.dataset.stationRole!=="WATCHER");node.hidden=false});document.querySelectorAll(".s6-station-legend [data-station-role]").forEach(node=>node.classList.toggle("artwork-state",embeddedStations&&node.dataset.stationRole!=="WATCHER"))}if(payload.state.phase_key==="act12_cinematic"&&payload.state.cinematic_stage===10){for(const audio of sprint6AudioHandles.values()){audio.pause();audio.currentTime=0;markSprint6AudioConsumed(audio.dataset.occurrenceId,"stopped")}sprint6AudioHandles.clear()}void syncSprint6Alarm(payload);const audioKey=payload.state.feedback_audio_key,identity=payload.audio_occurrence_id,locallyConsumed=Boolean(sprint6AudioOutbox()[identity]);await flushSprint6AudioConsumptions();if(audioKey==="audio.old_alarm_bell"&&sprint6AlarmShouldRing(payload.state)){if(identity&&!payload.audio_consumed&&!locallyConsumed)await markSprint6AudioConsumed(identity,"ended");return}if(!audioKey||!identity||payload.audio_consumed||locallyConsumed||identity===sprint6AudioIdentity)return;sprint6AudioIdentity=identity;const asset=await rpc("asset_resolve",{p_asset_key:audioKey}).catch(()=>null);if(!asset?.ok){await markSprint6AudioConsumed(identity,"stopped");return}if(!sprint6AudioArmed){sprint6PendingAudio={key:audioKey,asset,occurrenceId:identity};return}await playSprint6Audio(audioKey,asset,identity)}
async function sendSprint6Message(event){event.preventDefault();const input=document.getElementById("s6MessageText"),d=currentSprint6State.discussion,text=input.value,pending=requestIdentity("s6-message",d.discussion_session_id,{session:d.discussion_session_id,text});try{await rpc("s6_send_message_v2",{p_room_code:session.room_code,p_session_token:session.session_token,p_expected_discussion_session_id:d.discussion_session_id,p_client_request_id:pending.requestId,p_message_text:text});clearRequestIdentity(pending.key);pendingMessageAcks.set(sprint6DiscussionIdentity(currentSprint6State),{text,displayName:session.display_name});await refreshState()}catch(error){sprint3bStatus.textContent=error.message}}
async function submitSprint6Station(event){event.preventDefault();const button=event.currentTarget.querySelector("button");button.dataset.s6Rpc="s6_complete_station_v2";button.dataset.s6Value=document.getElementById("s6StationValue").value;await runSprint6Action(button)}
async function runSprint6Action(button){if(!sprint6AudioArmed)void armSprint6Audio();retryPendingSprint6Audio();button.disabled=true;const rpcName=button.dataset.s6Rpc,body={p_room_code:session.room_code,p_session_token:session.session_token,...sprint6Identity()};if(rpcName==="s6_close_discussion_v2")body.p_expected_discussion_session_id=button.dataset.s6Discussion;if(button.dataset.s6Choice)body[rpcName==="s6_submit_allocation_v2"?"p_role_key":"p_choice_id"]=button.dataset.s6Choice;if(button.dataset.s6Role)body.p_role_key=button.dataset.s6Role;if(button.dataset.s6Value)body.p_task_value=button.dataset.s6Value;const identity=`${body.p_expected_phase}.${body.p_expected_step}.${body.p_expected_round}.${button.dataset.s6Discussion||""}`,pending=requestIdentity(rpcName,identity,body);body.p_client_request_id=pending.requestId;const status=beginInteractionStatus(sprint3bStatus);try{await rpc(rpcName,body);clearRequestIdentity(pending.key);if(button.dataset.s6ThenEngage){const engage={p_room_code:body.p_room_code,p_session_token:body.p_session_token,p_expected_phase:body.p_expected_phase,p_expected_step:body.p_expected_step,p_expected_round:body.p_expected_round,p_role_key:button.dataset.s6ThenEngage},next=requestIdentity("s6_engage_v2",identity,engage);engage.p_client_request_id=next.requestId;await rpc("s6_engage_v2",engage);clearRequestIdentity(next.key)}await refreshState()}catch(error){endInteractionStatus(status);sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(actionFailureText(error))}</span>`;button.disabled=false}finally{endInteractionStatus(status)}}
async function runSprint5Action(button){button.disabled=true;const payload={p_room_code:session.room_code,p_session_token:session.session_token};let request;if(button.dataset.s5Choice){payload.p_choice_id=button.dataset.s5Choice;request=requestIdentity("s5",`${button.dataset.s5Rpc}.${currentSprint5State.state.phase_key}.${currentSprint5State.state.vote_round}`,{choice:payload.p_choice_id});payload.p_client_request_id=request.requestId}if(button.dataset.s5Rpc==="s5_submit_vote"){payload.p_expected_discussion_session_id=currentSprint5State.discussion.discussion_session_id;payload.p_expected_vote_round=currentSprint5State.discussion.vote_round}if(button.dataset.s5Rpc==="s10_ack_castle_voice_intro")payload.p_expected_run_id=button.dataset.s5Run;try{await rpc(button.dataset.s5Rpc,payload);if(request)clearRequestIdentity(request.key);await refreshState()}catch(error){sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(actionFailureText(error))}</span>`;button.disabled=false}}

async function runSprint3bAction(button) {
  button.disabled=true; const payload={p_room_code:session.room_code,p_session_token:session.session_token};
  if (button.dataset.s3bChoice) payload.p_choice_id=button.dataset.s3bChoice;
  let pending;
  if(button.dataset.s3bRpc==="s3b_grab_and_leave"){
    const runId=button.dataset.s3bRun;
    pending=requestIdentity("s3b-grab-leave",runId,{action:"grab_leave",expected_run_id:runId});
    payload.p_client_request_id=pending.requestId;payload.p_expected_run_id=runId;
  }
  if(button.dataset.s3bRpc==="s3b_ack_library_discovery")payload.p_expected_run_id=button.dataset.s3bRun;
  try {
    const then=button.dataset.s3bThen;
    try{await rpc(button.dataset.s3bRpc,payload)}catch(error){if(!then||!/^Fold-back is out of phase/i.test(String(error?.message||"")))throw error}
    if(then)await rpc(then,payload);
    if(pending)clearRequestIdentity(pending.key);await refreshState(); }
  catch(error){sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(actionFailureText(error))}</span>`;button.disabled=false;}
}

async function submitLibraryCode(event) {
  event.preventDefault(); const input=document.getElementById("libraryCode");
  const code=`${input.dataset.lockedPrefix||""}${input.value}`;
  const request=requestIdentity("library",session.room_code,{code});
  try { await rpc("s3b_submit_library_code",{p_room_code:session.room_code,p_session_token:session.session_token,p_client_request_id:request.requestId,p_code:code}); clearRequestIdentity(request.key); const current=document.getElementById("libraryCode");if(current)current.value=""; await refreshState(); }
  catch(error){sprint3bStatus.innerHTML=`<span class="bad">${escapeHtml(error.message)}</span>`;}
}

function renderDiscussion(state,activeAct) {
  discussionRuntimeGuidance="";
  const priorIdentity=currentDiscussion?.discussion_session_id||"";
  captureDiscussionViewport(transcript,priorIdentity);
  if (!state.active || !state.discussion) {
    currentDiscussion = null;
    hideDiscussionPanel();
    return;
  }

  const discussion = state.discussion;
  currentDiscussion = {
    discussion_session_id: discussion.discussion_session_id,
    vote_round: discussion.vote_round,
    status: discussion.status,
  };
  discussionPanel.classList.remove("hidden");
  discussionTopic.textContent = "Discussion · 讨论";
  discussionMeta.innerHTML = localizedTemplateHtml("discussion.vote_round", {round_no:String(discussion.vote_round)});
  discussionDeadline.textContent = formatDeadline(discussion.phase_deadline, discussion.status);
  if(!interactionStatusActive(discussionStatus))discussionStatus.textContent = "";

  initialChoiceArea.innerHTML = "";

  transcript.innerHTML = state.messages.length
    ? state.messages.map((message) => `
      <article class="message">
        <div><b>${escapeHtml(message.display_name)}</b><time>${escapeHtml(formatTime(message.created_at))}</time></div>
        <p>${escapeHtml(message.message_text)}</p>
      </article>`).join("")
    : `<p class="muted">${localizedHtml("discussion.no_messages")}</p>`;
  restoreDiscussionViewport(transcript,discussion.discussion_session_id);

  messageComposer.classList.toggle("hidden", discussion.status !== "discussion");
  renderVote(state,activeAct);
  renderVoteHistory(state.vote_history);
  acknowledgePendingMessage(discussion.discussion_session_id,messageText,discussionPanel);
}

function renderVote(state,activeAct) {
  const discussion = state.discussion;
  if (!discussion.require_final_vote) {
    voteArea.innerHTML = "";
    return;
  }

  if (discussion.status === "discussion") {
    const priorNoMajority=Number(discussion.vote_round)>1&&(state.vote_history||[]).some(round=>Number(round.vote_round)===Number(discussion.vote_round)-1&&round.outcome?.type==="no_consensus");
    if(!priorNoMajority)discussionRuntimeGuidance+=localizedHtml("discussion.voting_after_discussion");
    voteArea.innerHTML = "";
    return;
  }

  if (discussion.status === "waiting_for_missing_player") {
    discussionRuntimeGuidance+=localizedHtml("discussion.waiting_missing_player")+localizedTemplateHtml("discussion.votes_received_progress", {submitted:String(state.submitted_vote_count)});
    voteArea.innerHTML = "";
    return;
  }

  if (discussion.status === "resolved") {
    voteArea.innerHTML = state.revealed_votes.length ? `<div class="notice">${state.revealed_votes.map((vote) =>
      `<p>${escapeHtml(vote.display_name)}: <b>${vote.choice_label.includes(".") ? localizedHtml(vote.choice_label) : escapeHtml(vote.choice_label)}</b></p>`
    ).join("")}</div>` : "";
    return;
  }

  if (castleVoiceAckPending) { voteArea.innerHTML = ""; return; }

  if (state.my_vote) {
    const myVoteLabel=(discussion.vote_options||[]).find(option=>option.id===state.my_vote.choice_id)?.label||state.my_vote.choice_label;
    discussionRuntimeGuidance+=localizedHtml("discussion.vote_locked")+localizedTemplateHtml("discussion.submitted_progress", {submitted:String(state.submitted_vote_count)});
    voteArea.innerHTML = `<div class="notice" data-my-vote="${escapeHtml(state.my_vote.choice_id)}"><b>${myVoteLabel.includes(".") ? localizedHtml(myVoteLabel) : escapeHtml(myVoteLabel)}</b></div>`;
    return;
  }

  if(activeAct===5)discussionRuntimeGuidance+=localizedHtml("act04-05.runtime.group_ballot_open");
  discussionRuntimeGuidance+=localizedTemplateHtml("discussion.submitted_progress", {submitted:String(state.submitted_vote_count)});
  voteArea.innerHTML = `<h4>${localizedHtml("discussion.final_vote")}</h4>
    <div class="choice-list">${discussion.vote_options.map((option) =>
      `<button type="button" data-vote-id="${escapeHtml(option.id)}">${option.label.includes(".") ? localizedHtml(option.label) : escapeHtml(option.label)}</button>`
    ).join("")}</div>`;
  voteArea.querySelectorAll("[data-vote-id]").forEach((button) => {
    button.addEventListener("click", () => submitVote(button.dataset.voteId));
  });
}

function renderVoteHistory(history) {
  voteHistory.innerHTML = history.length
    ? `<details><summary>${localizedHtml("discussion.previous_vote_rounds")}</summary>${history.map((round) => `
      <div class="history-round"><b>${localizedTemplateHtml("discussion.vote_round", {round_no:String(round.vote_round)})}</b></div>`
    ).join("")}</details>`
    : "";
}

async function sendMessage() {
  const text = messageText.value.trim();
  if (!text || !session || !currentDiscussion) return;
  const request = requestIdentity("message", currentDiscussion.discussion_session_id, { text });
  sendMessageButton.disabled = true;
  const status=beginInteractionStatus(discussionStatus);
  try {
    await rpc(currentSprint5State?.active ? "s5_send_message" : "s2_send_message", {
      p_room_code: session.room_code,
      p_session_token: session.session_token,
      p_expected_discussion_session_id: currentDiscussion.discussion_session_id,
      p_expected_vote_round: currentDiscussion.vote_round,
      p_client_request_id: request.requestId,
      p_message_text: text,
    });
    clearRequestIdentity(request.key);
    pendingMessageAcks.set(currentDiscussion.discussion_session_id,{text,displayName:session.display_name});
    await refreshState();
  } catch (error) {
    endInteractionStatus(status);
    discussionStatus.innerHTML = `<span class="bad">${escapeHtml(error.message)}</span>`;
  } finally {
    endInteractionStatus(status);
    sendMessageButton.disabled = false;
  }
}

async function submitVote(choiceId) {
  if (!currentDiscussion) return;
  voteArea.querySelectorAll("button").forEach((button) => { button.disabled = true; });
  const status=beginInteractionStatus(discussionStatus);
  try {
    const request=requestIdentity("s5-vote",currentDiscussion.discussion_session_id,{choiceId});
    await rpc(currentSprint5State?.active ? "s5_submit_vote" : "s2_submit_vote", {
      p_room_code: session.room_code,
      p_session_token: session.session_token,
      p_expected_discussion_session_id: currentDiscussion.discussion_session_id,
      p_expected_vote_round: currentDiscussion.vote_round,
      ...(currentSprint5State?.active ? {p_client_request_id:request.requestId} : {}),
      p_choice_id: choiceId,
    });
    clearRequestIdentity(request.key);
    await refreshState();
  } catch (error) {
    endInteractionStatus(status);
    discussionStatus.innerHTML = `<span class="bad">${escapeHtml(error.message)}</span>`;
    voteArea.querySelectorAll("button").forEach((button) => { button.disabled = false; });
  } finally {
    endInteractionStatus(status);
  }
}

function formatDeadline(value, status) {
  if (!value) return "";
  const seconds = Math.max(0, Math.ceil((new Date(value).getTime() - Date.now()) / 1000));
  return `${seconds}s`;
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function renderState(state) {
  const scene = getScene(state.current_scene);
  playerLabel.textContent = `${state.display_name} · ${state.room_code}`;
  sceneTitle.textContent = scene.title;
  sceneText.textContent = scene.text;
  gameStatus.textContent = "";

  const mine = state.my_decision;
  const isRevealed = state.phase === "revealed" || state.phase === "completed";

  if (state.phase === "completed") {
    choiceArea.innerHTML = "";
    revealArea.innerHTML = "<div class='notice'><h3>Mission complete</h3><p class='good'>Sprint 1 room state, reveal, and reconnect are working.</p></div>";
    return;
  }

  if (mine) {
    choiceArea.innerHTML = `<div class="notice"><p class="good">Your first choice is locked: <b>${escapeHtml(mine.choice_label)}</b></p></div>`;
  } else {
    choiceArea.innerHTML = `<div class="choice-list">${scene.choices.map((choice) =>
      `<button data-choice-id="${escapeHtml(choice.id)}" data-choice-label="${escapeHtml(choice.label)}">${escapeHtml(choice.label)}</button>`
    ).join("")}</div>`;
    choiceArea.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => submitChoice(button.dataset.choiceId, button.dataset.choiceLabel));
    });
  }

  if (isRevealed) {
    revealArea.innerHTML = "";
  } else {
    revealArea.innerHTML = `<p class="warn">Waiting for private choices: ${state.submitted_count}/3 submitted.</p>`;
  }
}

async function submitChoice(choiceId, choiceLabel) {
  choiceArea.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });
  try {
    await rpc("s1_submit_private_choice", {
      p_room_code: session.room_code,
      p_session_token: session.session_token,
      p_choice_id: choiceId,
      p_choice_label: choiceLabel,
    });
    await refreshState();
  } catch (error) {
    gameStatus.innerHTML = `<span class="bad">Submit failed: ${escapeHtml(error.message)}</span>`;
    choiceArea.querySelectorAll("button").forEach((button) => {
      button.disabled = false;
    });
  }
}

function showJoin() {
  syncSprint6SnakeVideo(null);
  closeImageZoom();
  joinPanel.classList.remove("hidden");
  gamePanel.classList.add("hidden");
  hideDiscussionPanel();
  joinStatus.textContent = "";
}

function showGame() {
  joinPanel.classList.add("hidden");
  gamePanel.classList.remove("hidden");
}

function startPolling() {
  pollingEnabled = true;
  scheduleNextPlayerPoll();
}

function stopPolling() {
  pollingEnabled = false;
  playerSessionEpoch += 1;
  currentSprint5State = null;
  finishPlayerComposition(playerCompositionTarget,false);
  cancelSprint8Reveal();
  if (pollTimer) clearTimeout(pollTimer);
  pollTimer = null;
  lastConfirmedFrame = null;
  restoreRefreshDisabledPlayerMutations();
  if (refreshQueued) {
    refreshQueued.deferred.resolve({ status: "invalidated" });
    refreshQueued = null;
  }
  if (refreshInFlight) {
    refreshInFlight.cancelled = true;
    if (!refreshInFlight.settled) {
      refreshInFlight.settled = true;
      refreshInFlight.deferred.resolve({ status: "invalidated" });
    }
    refreshInFlight = null;
  }
}

// CA386: a pressed button stays down while its instruction is in flight and springs back once it has been executed.
document.addEventListener("click",event=>{const button=event.target instanceof Element?event.target.closest("button"):null;if(!button)return;button.classList.add("is-pressed");const started=Date.now(),release=()=>{if(button.isConnected&&button.disabled&&Date.now()-started<15000){setTimeout(release,120);return}button.classList.remove("is-pressed");button.classList.add("is-released");setTimeout(()=>button.classList.remove("is-released"),500)};setTimeout(release,220)},true);
