'use strict';

const beatSheetTab = 'Save the Cat';
const storyMapTabs = ['Story Map', 'Story Flow', 'Scene board', beatSheetTab];
const saveTheCatActs = [
 ['Act I', [
  ['Opening Image','What picture introduces life as it is now?'],
  ['Theme Stated','What idea will the story put to the test?'],
  ['Set-Up','What do we need to see before things change?'],
  ['Catalyst','What event makes carrying on as usual impossible?'],
  ['Debate','Why does the main character hesitate?']
 ]],
 ['Act II', [
  ['Break into Two','What choice commits the character to a new course?'],
  ['B Story','What second relationship or storyline tests the theme?'],
  ['Fun and Games','What situations deliver the promise of the premise?'],
  ['Midpoint','What changes the stakes halfway through?'],
  ['Bad Guys Close In','Where does pressure increase from within or outside?'],
  ['All Is Lost','What failure leaves the character without their old answers?'],
  ['Dark Night of the Soul','What does the character realize after that loss?']
 ]],
 ['Act III', [
  ['Break into Three','What new approach comes out of that realization?'],
  ['Finale','How does the character put that approach to the test?'],
  ['Final Image','What closing picture shows the change?']
 ]]
];
const saveTheCatBeats = saveTheCatActs.flatMap(([,beats])=>beats);
const storyLinkTypes = ['Causes', 'Sets up', 'Pays off', 'Contrasts with'];
let storyThread = '';

function blankStoryMap() {
 return { lanes: ['Setup', 'Confrontation', 'Resolution'].map((title, i) => ({id: 'act-' + (i + 1), title})), beats: [], links: [] };
}

function demoStoryMap() {
 const map = blankStoryMap();
 const beats = [
  ['Ada hears a voice on the tape', 'Ada returns to the lighthouse with a tape recorder.', 'She hears a sound she cannot explain.', 'Ada Vale'],
  ['Ada shows Leon the cassette', 'Ada asks Leon about the recording over breakfast.', 'His answer gives her a reason to doubt him.', 'Ada Vale, Leon Cross'],
  ['Leon takes the long way home', 'Ada follows him along the coast road.', 'They run out of ways to avoid talking.', 'Ada Vale, Leon Cross'],
  ['They try the radio', 'Ada and Leon try to make contact.', 'Static gives way to a signal they can follow.', 'Ada Vale, Leon Cross'],
  ['A light answers from the harbour', 'Ada watches a light flash across the bay.', 'She recognizes the timing.', 'Ada Vale'],
  ['Ada switches the lamp back on', 'At dawn, Ada returns to the lantern.', 'She makes the decision she avoided on arrival.', 'Ada Vale']
 ];
 map.beats = beats.map(([title, summary, turn, threads], i) => ({
  id: 'beat-' + (i + 1), lane: 'act-' + (i < 2 ? 1 : i < 5 ? 2 : 3), title, summary, turn, threads,
  goal: '', obstacle: '', scene: 's' + (i + 1), setup: i === 0 || i === 3
 }));
 map.links = [
  {id: 'link-1', from: 'beat-1', to: 'beat-2', kind: 'Causes'},
  {id: 'link-2', from: 'beat-4', to: 'beat-5', kind: 'Causes'},
  {id: 'link-3', from: 'beat-6', to: 'beat-1', kind: 'Pays off'}
 ];
 return map;
}

function validStoryMap(map) {
 if (map === undefined) return true;
 const token = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,120}$/.test(value);
 if (!map || !Array.isArray(map.lanes) || !map.lanes.length || !Array.isArray(map.beats) || !Array.isArray(map.links)) return false;
 if (!map.lanes.every(lane => lane && token(lane.id) && typeof lane.title === 'string')) return false;
 const lanes = new Set(map.lanes.map(lane => lane.id));
 if (lanes.size !== map.lanes.length || !map.beats.every(beat => beat && token(beat.id) && lanes.has(beat.lane) &&
  ['title', 'summary', 'goal', 'obstacle', 'turn', 'threads'].every(key => typeof beat[key] === 'string') &&
  (beat.image===undefined||typeof beat.image==='string'&&(!beat.image||safePhoto(beat.image))) &&
  (beat.scene === '' || token(beat.scene)) && (beat.setup === undefined || typeof beat.setup === 'boolean'))) return false;
 const beats = new Set(map.beats.map(beat => beat.id));
 const sheet=map.beatSheet;
 const validSheet=sheet===undefined||(sheet&&typeof sheet.enabled==='boolean'&&Array.isArray(sheet.entries)&&
  sheet.entries.length===saveTheCatBeats.length&&sheet.entries.every(entry=>entry&&typeof entry.note==='string'&&(entry.scene===''||token(entry.scene))));
 return validSheet && validIdeaBoard(map.canvas,beats,map.links) && beats.size === map.beats.length && map.links.every(link => link && token(link.id) && beats.has(link.from) &&
  beats.has(link.to) && link.from !== link.to && storyLinkTypes.includes(link.kind));
}

const orderedBeats = map => map.lanes.flatMap(lane => map.beats.filter(beat => beat.lane === lane.id));
const beatThreads = beat => beat.threads.split(',').map(thread => thread.trim()).filter(Boolean);

function mapButton(action, label, iconName, attributes = '', cls = 'outline-button') {
 return btn(iconName, 'story-map', label, cls, 'type="button" data-map="' + action + '" ' + attributes);
}
function beatImagePreview(beat){
 const image=safePhoto(beat.image);
 return image?'<button type="button" class="beat-image-preview" data-action="story-map" data-map="view-image" data-id="'+esc(beat.id)+
  '" aria-label="View image for '+esc(beat.title)+'" aria-haspopup="dialog"><img alt="" src="'+image+'" loading="lazy"></button>':'';
}

function missingStoryPayoffs(map, positions) {
 const setups = new Set(map.beats.filter(beat=>beat.setup).map(beat=>beat.id));
 for(const link of map.links)if(link.kind==='Sets up')setups.add(link.from);
 for(const link of map.links){
  if(link.kind==='Pays off'&&positions.get(link.from)>positions.get(link.to))setups.delete(link.to);
 }
 return setups;
}

function beatCard(beat, position, needsPayoff) {
 const attributes = 'data-id="' + esc(beat.id) + '"';
 const scene = find(data.scenes, beat.scene);
 const tags = beatThreads(beat).map(thread => '<span class="pill">' + esc(thread) + '</span>').join('');
 return '<article class="beat-card" draggable="true" data-beat="' + esc(beat.id) + '">' +
  '<div class="beat-card-top"><span class="beat-number">' + position + '</span>' +
  (scene ? '<span class="beat-linked">Scene ' + sceneNumber(scene.id) + '</span>' : '<span class="beat-unwritten">Unlinked beat</span>') + '</div>' +
  '<h3>' + mapButton('edit', beat.title, null, attributes, 'beat-open') + '</h3>' +
  beatImagePreview(beat) +
  (needsPayoff ? '<span class="beat-warning">Payoff missing</span>' : '') +
  (beat.summary ? '<p>' + esc(beat.summary) + '</p>' : '') + (beat.turn ? '<p class="beat-turn"><strong>Turn</strong> ' + esc(beat.turn) + '</p>' : '') +
  (tags ? '<div class="beat-tags">' + tags + '</div>' : '') + '<div class="beat-tools">' +
  mapButton('earlier', 'Move earlier', 'arrowUp', attributes, 'beat-move') +
  mapButton('later', 'Move later', 'arrowDown', attributes, 'beat-move') +
  (scene ? mapButton('open-scene', 'Open script', 'file', 'data-id="' + esc(scene.id) + '"', 'mini') : '') +
  '</div></article>';
}

function renderStoryMap() {
 const map = data.storyMap;
 if(sub===beatSheetTab){renderBeatSheet();return;}
 if(sub==='Story Flow'){renderIdeaBoard();return;}
 const ordered = orderedBeats(map);
 const threads = [...new Set(ordered.flatMap(beatThreads))].sort((a,b)=>a.localeCompare(b));
 if (!threads.includes(storyThread)) storyThread = '';
 const visible = beat => !storyThread || beatThreads(beat).includes(storyThread);
 const filters = '<label class="story-thread">Character or subplot <select aria-label="Filter character or subplot" id="story-thread">' +
  '<option value="">All threads</option>' + opts(threads, storyThread) + '</select></label>';
 const tools = '<div class="story-map-tools">'+
  '<details class="story-map-menu"><summary>Plan options</summary><div>'+
  mapButton('lane', 'Add sequence', 'plus') +
  mapButton('apply-order', 'Apply order to script', 'file', ordered.some(beat=>beat.scene) ? '' : 'disabled') +
  mapButton('template', 'Planning template', null)+'</div></details>'+
  mapButton('add', 'Add beat', 'plus', '', 'primary') + '</div>';
 const positions = new Map(ordered.map((beat, i)=>[beat.id,i+1]));
 const missing = missingStoryPayoffs(map,positions);
 const body = '<div class="story-map-lanes">'+map.lanes.map(lane=>{
   const cards = ordered.filter(beat=>beat.lane===lane.id && visible(beat));
   const key = 'data-id="'+esc(lane.id)+'"';
   return '<section class="story-map-lane" data-sequence="'+esc(lane.id)+'"><header>'+
    '<h2>'+esc(lane.title)+'</h2>'+mapButton('lane','Edit sequence','edit',key,'mini')+'</header>'+
    '<div class="beat-stack">'+cards.map(beat=>beatCard(beat, positions.get(beat.id),missing.has(beat.id))).join('')+
    (cards.length?'':'<p class="empty">No beats here yet.</p>')+'</div>'+
    mapButton('add','Add beat here','plus','data-lane="'+esc(lane.id)+'"','story-add-beat')+'</section>';
  }).join('')+'</div>';
 $('#work').innerHTML = frame(storyMapTabs) + section(sub, 'Drag beats between sequences to plan this draft.', tools, filters + body);
 $('#story-thread').addEventListener('change', event => {
  storyThread = event.target.value;
  renderStoryMap();
  $('#story-thread').focus();
 });
 const lanes = $('.story-map-lanes');
 if (lanes) bindBeatDragging(lanes);
}

function renderBeatSheet(){
 if(!data.storyMap.beatSheet?.enabled){
  $('#work').innerHTML=frame(storyMapTabs)+section(beatSheetTab,'Optional framework for exploring the story in 15 beats.','',
   '<div class="beat-sheet-start">'+mapButton('enable-template','Enable beat sheet','plus','','primary')+'</div>');
  return;
 }
 const {entries}=data.storyMap.beatSheet;
 let offset=0;
 const groups=saveTheCatActs.map(([act,beats])=>{
  const rows=beats.map(([title],index)=>{
   const i=offset+index, entry=entries[i], scene=find(data.scenes,entry.scene);
   return '<li class="beat-sheet-item"><button class="beat-sheet-row" type="button" data-action="story-map" data-map="edit-template-beat" data-id="'+i+'">'+
    '<span class="beat-sheet-title">'+esc(title)+'</span>'+
    (entry.note?'<span class="beat-sheet-note">'+esc(entry.note)+'</span>':'')+
    '</button>'+(scene?btn('file','scene-detail','Scene '+sceneNumber(scene.id),'mini','data-id="'+esc(scene.id)+'" aria-haspopup="dialog"'):'')+'</li>';
  }).join('');
  offset+=beats.length;
  return '<section class="beat-sheet-act"><h2>'+act+'</h2><ul>'+rows+'</ul></section>';
 }).join('');
 $('#work').innerHTML=frame(storyMapTabs)+section(beatSheetTab,'Select a beat to edit its note.',
  mapButton('template','Planning template',null),'<div class="beat-sheet">'+groups+'</div>');
}

function templateDialog(){
 const current=data.storyMap.beatSheet;
 formBox('Planning template',
  mapSelect('Structure','template',[['','Freeform'],['save-the-cat','Save the Cat · 15 beats']],current?.enabled?'save-the-cat':'')+
  '<p class="project-settings-meta">Freeform keeps your beat-sheet notes for later.</p>',
  'Apply',({template})=>{
   const enabled=template==='save-the-cat';
   if(enabled){
    enableBeatSheet();
   }else if(current?.enabled){
    change(()=>current.enabled=false,false);
    switchView('board','Story Map');
   }
  });
}
function enableBeatSheet(){
 const previous=data.storyMap.beatSheet;
 change(()=>data.storyMap.beatSheet={enabled:true,entries:previous?.entries||saveTheCatBeats.map(()=>({note:'',scene:''}))},false);
 switchView('board',beatSheetTab);
 live('Beat sheet enabled');
}

function templateBeatDialog(index){
 const sheet=data.storyMap.beatSheet;
 const beat=saveTheCatBeats[index];
 const entry=sheet?.entries[index];
 if(!beat||!entry)return;
 const [title,prompt]=beat;
 const choices=[['','No linked scene'],...data.scenes.map(scene=>[scene.id,sceneLabel(scene.id)])];
 formBox(title,'<p>'+esc(prompt)+'</p>'+field('Your beat','note',entry.note,'textarea')+
  mapSelect('Link scene','scene',choices,entry.scene),'Save beat',values=>{change(()=>Object.assign(entry,values));live('Beat saved');});
}

function moveBeatTo(beat, lane, target, insertAfter = false) {
 const beats = data.storyMap.beats;
 if (target === beat) return;
 change(() => {
  beats.splice(beats.indexOf(beat), 1);
  const destination = target ? beats.indexOf(target) + Number(insertAfter) : beats.length;
  beat.lane = lane;
  beats.splice(destination, 0, beat);
 });
}

function bindBeatDragging(lanes) {
 let dragging;
 lanes.addEventListener('dragstart', event => {
  const card = event.target.closest('[data-beat]');
  if (!card) return;
  dragging = card.dataset.beat;
  event.dataTransfer.setData('text/plain', dragging);
  event.dataTransfer.effectAllowed = 'move';
 });
 lanes.addEventListener('dragover', event => {
  const lane = event.target.closest('[data-sequence]');
  if (!dragging || !lane) return;
  event.preventDefault();
  for (const other of lanes.querySelectorAll('.map-drop')) other.classList.toggle('map-drop', other === lane);
  lane.classList.add('map-drop');
 });
 lanes.addEventListener('drop', event => {
  const lane = event.target.closest('[data-sequence]');
  if (!lane || !dragging) return;
  event.preventDefault();
  lane.classList.remove('map-drop');
  const card = event.target.closest('[data-beat]');
  const rect = card?.getBoundingClientRect();
  const beat = find(data.storyMap.beats,dragging);
  if (beat) moveBeatTo(beat,lane.dataset.sequence,find(data.storyMap.beats,card?.dataset.beat),!!rect && event.clientY>rect.top+rect.height/2);
  dragging = '';
 });
 lanes.addEventListener('dragend', () => {
  dragging = '';
  for (const lane of lanes.querySelectorAll('.map-drop')) lane.classList.remove('map-drop');
 });
}

function mapSelect(label, name, entries, selectedValue) {
 return '<label>'+esc(label)+'<select name="'+name+'">'+entries.map(([value, text]) =>
  '<option value="'+esc(value)+'" '+(value===selectedValue?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
}

function beatDialog(beat, laneId) {
 const map = data.storyMap;
 const projectId=data.projectId;
 const values = beat || { title:'', summary:'', goal:'', obstacle:'', turn:'', threads:'', scene:'' };
 const lane = values.lane || laneId || map.lanes[0].id;
 const linked = data.scenes.some(scene=>scene.id===values.scene) ? values.scene : '';
 const choices = [['','Unlinked beat'],...data.scenes.map(scene=>[scene.id,sceneLabel(scene.id)])];
 const body = field('Beat title','title',values.title,'text',true) +
  mapSelect('Sequence','lane',map.lanes.map(entry=>[entry.id,entry.title]),lane) +
  field('What happens?','summary',values.summary,'textarea') +
  '<div class="beat-image-input">'+(safePhoto(values.image)?'<img src="'+safePhoto(values.image)+'" alt="Current card image">':'')+
  '<div>'+imageUpload(safePhoto(values.image)?'Replace card image':'Card image (optional)','image')+
  (safePhoto(values.image)?'<label class="beat-create"><input type="checkbox" name="removeImage"> Remove image</label>':'')+'</div></div>'+
  '<details class="beat-details"><summary>Goal, obstacle, and turn</summary>' +
  field('What does the character want?','goal',values.goal) + field('What gets in the way?','obstacle',values.obstacle) +
  field('What changes by the end?','turn',values.turn) + '</details>' +
  '<label class="beat-create"><input type="checkbox" name="setup" '+(values.setup?'checked':'')+'> This beat plants a setup</label>' +
  field('Characters or subplots (comma separated)','threads',values.threads) + mapSelect('Link screenplay scene','scene',choices,linked) +
  (!linked ? '<label class="beat-create"><input type="checkbox" name="createScene"> Create a screenplay scene for this beat</label>' : '') +
  (!linked ? field('Scene heading if creating one','slug','INT. NEW LOCATION - DAY') : '');
 const attributes = 'data-id="'+esc(beat?.id || '')+'"';
 const remove = beat ? mapButton('delete-beat','Delete beat','trash',attributes,'mini') : '';
 formBox(beat?'Edit beat':'Add beat',body,beat?'Save beat':'Add beat',async values=>{
  const title = values.title.trim();
  if (!title) { live('Enter a title for the beat.'); return; }
  const { lane, summary, goal, obstacle, turn, threads, scene: sceneId, slug } = values;
  const needsScene = !sceneId && values.createScene;
  const linkedScene = needsScene ? scene(id(),(slug.trim() || 'INT. NEW LOCATION - DAY').toUpperCase(),summary || title,'Outlined',[['action','']]) : null;
  let image=values.removeImage?'':beat?.image||'';
  if(values.image.size){
   try{image=await referencePhoto(values.image,760);}
   catch(error){live(error.message,'error');return;}
  }
  if(data?.projectId!==projectId||data.storyMap!==map)return;
  const entry = {id:beat?.id || id(),title,lane,summary,goal,obstacle,turn,threads,scene:linkedScene?.id || sceneId,setup:!!values.setup,image};
  const previous=data;
  const updated={...data,storyMap:{...map,beats:beat?map.beats.map(row=>row.id===beat.id?entry:row):[...map.beats,entry]},
   scenes:linkedScene?[...data.scenes,linkedScene]:data.scenes};
  data=updated;
  if(!save(true)){data=previous;save(true);live('Could not save the card. Local storage is full.','error');return;}
  data=previous;checkpoint();data=updated;
  render();live(linkedScene?'Screenplay scene created':beat?'Card updated':'Card added','success');
 },remove);
}

function applyStoryOrder() {
 const beats = orderedBeats(data.storyMap);
 const linked = [...new Set(beats.map(beat=>beat.scene))].map(key=>find(data.scenes,key)).filter(Boolean);
 const ids = new Set(linked.map(scene=>scene.id));
 let index = 0;
 const preview = data.scenes.map(scene=>ids.has(scene.id)?linked[index++]:scene);
 if (data.scenes.every((scene,i)=>scene===preview[i])) { live('The screenplay already follows these linked beats.'); return; }
 const list = '<ol class="order-preview">'+preview.map(scene=>'<li>'+esc(scene.slug || 'Untitled scene')+'</li>').join('')+'</ol>';
 formBox('Apply story order to screenplay?','<p>Review the new scene order. Unlinked scenes keep their current positions. You can undo this from Write.</p>'+list,
  'Apply order',()=>{change(()=>data.scenes=preview);live('Screenplay order updated');});
}

function handleStoryMapAction(button) {
 const map = data.storyMap, key = button.dataset.id;
 const beat = find(map.beats,key), lane = find(map.lanes,key);
 switch(button.dataset.map){
 case 'view-image':
  if(beat&&safePhoto(beat.image)){
   modalBox(beat.title,'<figure class="beat-image-full"><img src="'+safePhoto(beat.image)+'" alt="'+esc('Reference image for '+beat.title)+'"></figure>'+
    '<div class="dialog-actions">'+mapButton('edit','Edit card','edit','data-id="'+esc(beat.id)+'"')+'</div>');
   dialog.classList.add('beat-image-dialog');
  }
  break;
 case 'enable-template':enableBeatSheet();break;
 case 'template': templateDialog();break;
 case 'edit-template-beat':templateBeatDialog(Number(key));break;
 case 'add': beatDialog(null,button.dataset.lane); break;
 case 'edit': if(beat)beatDialog(beat); break;
 case 'open-scene':openSceneDetails(key);break;
 case 'lane': {
  formBox(lane ? 'Edit sequence' : 'Add sequence',field('Sequence name','title',lane?.title || '', 'text',true),lane?'Save sequence':'Add sequence',values=>{
   const title=values.title.trim();
   if (!title) return;
   change(()=>{ if(lane)lane.title=title;else map.lanes.push({id:id(),title}); });
  });
  break;
 }
 case 'earlier': case 'later': {
  if (!beat) break;
  const peers=map.beats.filter(entry=>entry.lane===beat.lane);
  const later=button.dataset.map==='later';
  const target=peers[peers.indexOf(beat)+(later?1:-1)];
  if(target)moveBeatTo(beat,beat.lane,target,later);else live('This beat is already at the edge of the sequence.');
  break;
 }
 case 'delete-beat':
  if (beat) formBox('Delete beat?','<p>Remove <strong>'+esc(beat.title)+'</strong> and its connections. Any linked screenplay scene stays in the script.</p>','Delete beat',()=>change(()=>{
   map.beats=map.beats.filter(entry=>entry.id!==key);
   map.links=map.links.filter(link=>link.from!==key&&link.to!==key);
   pruneIdeaBoard(map);
  }));
  break;
 case 'connect': case 'payoff': {
  const ordered=orderedBeats(map);
  const choices=ordered.map(entry=>[entry.id,entry.title]);
  if(choices.length<2){live('Add another beat to connect these points in the story.');break;}
  const payoff=button.dataset.map==='payoff';
  const later=payoff ? choices.slice(ordered.indexOf(beat)+1) : choices;
  if(!later.length){live('Add a later beat before linking its payoff.');break;}
  const body=mapSelect('From beat','from',later,later[0][0])+select('Connection','kind',payoff?['Pays off']:storyLinkTypes,payoff?'Pays off':'Causes')+
   mapSelect('To beat','to',payoff?[[beat.id,beat.title]]:choices,payoff?beat.id:choices[1][0]);
  formBox('Connect two beats',body,'Add connection',values=>{
   if(values.from===values.to){live('Choose two different beats.');return;}
   if(map.links.some(link=>link.from===values.from&&link.to===values.to&&link.kind===values.kind)){live('That connection already exists.');return;}
   change(()=>map.links.push({id:id(),...values}));
  });
  break;
 }
 case 'unlink': closeModal();change(()=>{map.links=map.links.filter(link=>link.id!==key);pruneIdeaBoard(map);});live('Connection removed');break;
 case 'apply-order': applyStoryOrder();break;
 }
}
