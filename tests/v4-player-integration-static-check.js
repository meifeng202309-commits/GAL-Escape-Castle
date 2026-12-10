const fs=require("fs");
const assert=(value,message)=>{if(!value)throw new Error(message)};
const html=fs.readFileSync("index.html","utf8"),css=fs.readFileSync("src/styles/app.css","utf8"),app=fs.readFileSync("src/game/app.js","utf8");
{// CD288: one release tag on every file the two pages load, so browsers cannot mix old and new files after a release.
  const teacherHtml=fs.readFileSync("teacher.html","utf8"),teacherJs=fs.readFileSync("src/teacher/teacher-console.js","utf8"),tags=new Set();
  for(const [name,source,pattern] of [["index.html",html,/(?:href|src)="(\.\/src\/[^"]+)"/g],["teacher.html",teacherHtml,/(?:href|src)="(\.\/src\/[^"]+)"/g],["src/game/app.js",app,/^import [^\n]*? from "(\.[^"]+)";$/gm],["src/teacher/teacher-console.js",teacherJs,/^import [^\n]*? from "(\.[^"]+)";$/gm]]){
    const links=[...source.matchAll(pattern)].map(match=>match[1]);assert(links.length>=2,name+" has no local file links to tag");
    for(const link of links){const tag=/\?v=([\w-]+)$/.exec(link);assert(tag,name+" loads "+link+" without a release tag");tags.add(tag[1])}
  }
  assert(tags.size===1,"release tags differ between files: "+[...tags].join(", "));
  for(const token of["--key-depth:8px","0 var(--key-depth) 0 var(--key-edge)","translateY(var(--key-depth))","@keyframes key-spring-back"])assert(css.includes(token),"strong 3D key style is missing "+token);
}
for(const id of["sceneText","choiceArea","revealArea","formalSceneMount","discussionPanel","transcript","messageText","sprint3bPanel","sprint3bText","sprint3bActions","sprint3bStatus","sprint6DiscussionMount","pocketMount"])assert((html.match(new RegExp(`id=["']${id}["']`,"g"))||[]).length===1,`stable runtime ID ${id} is not unique`);
for(const token of["v4-runtime-grid","v4-scene-region","v4-action-region","v4-discussion-region","v4-story-region","v4-pocket-region","@media(max-width:1399px)","@media(max-width:999px)"])assert(html.includes(token)||css.includes(token),`missing Player-first layout contract ${token}`);
for(const token of["compositionstart","compositionend","captureDiscussionViewport","restoreDiscussionViewport","acknowledgePendingMessage","selectedPocketItem","setStableHtml","applyResolvedAsset"])assert(app.includes(token),`missing lifecycle contract ${token}`);
for(const key of["prop_gitte_castle_map","prop_gitte_number_note_front","prop_gitte_number_note_back","prop_anna_diary_open","prop_linda_watch_face","prop_linda_watch_back","prop_linda_closure_order","prop_linda_star_key"])assert(app.includes(key),`missing canonical Pocket asset mapping ${key}`);
assert(css.includes('grid-template-areas:"scene action" "story discussion" "story pocket"'),"Teacher Scene/Runtime/Action desktop placement missing");
for(const token of["routeFormalPresentation","formalSceneMount.append(node)","sprint3bText.append(node)"])assert(app.includes(token),`formal content ownership routing missing: ${token}`);
assert(css.includes("font-size:11pt"),"11pt bilingual display contract missing");
assert(app.includes('if(!pocket?.active)return""'),"inactive/pre-game Pocket visibility gate missing");
for(const forbidden of["MutationObserver","__GAL_A1_TEST_HOOKS__?.stopPolling","__GAL_A1_TEST_HOOKS__?.startPolling"])assert(!app.includes(forbidden),`production source contains pilot-only hook ${forbidden}`);
console.log("V4 Player integration static checks passed.");
