'use strict';
const $=(s)=>document.querySelector(s);
const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>crypto.randomUUID?.() || Math.random().toString(36).slice(2);
const icons={
settings:'<path d="M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4"/>',
more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
folder:'<path d="M3 6h7l2 3h9v10H3z"/>',
image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 4-4 3 3 4-5 5 6"/>',
brand:'<path d="M4 18V7l8-4 8 4v11M8 21V10h8v11M3 21h18"/><path d="M11 13l3 2-3 2z"/>',
file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
board:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16M5.5 8h1m5 0h1m5 0h1"/>',
users:'<circle cx="10" cy="8" r="3"/><path d="M4 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6m1 4a4 4 0 0 1 3 4v1"/>',
clap:'<path d="m3 9 16-5-1-3L2 6l1 3zm0 1h18v10H3zM6 5l4 3m2-5 4 3M7 14h10m-10 3h6"/>',
deck:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8M7 13l3-3 3 2 4-5"/>',
note:'<path d="M5 3h14v12l-6 6H5zM13 21v-6h6M8 8h8m-8 3h6"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .6-1 1.1-1 2m0 3h.01"/>',
chevron:'<path d="m6 9 6 6 6-6"/>',
cloud:'<path d="M6 18a4 4 0 0 1-1-8 6 6 0 0 1 11-2 5 5 0 0 1 3 9.5"/><path d="m9 16 2 2 4-5"/>',
search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16m-7-10 2 2-2 2"/>',
expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
undo:'<path d="M5 10h9a5 5 0 0 1 0 10h-3M9 6l-4 4 4 4"/>',
redo:'<path d="M19 10h-9a5 5 0 0 0 0 10h3m2-14 4 4-4 4"/>',
type:'<path d="M4 6V4h16v2M12 4v16m-4 0h8"/>',
edit:'<path d="m4 17 12-12 3 3L7 20H4zM14 7l3 3"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
check:'<path d="m5 12 4 4L19 6"/>',
trash:'<path d="M4 6h16m-12 0V3h8v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
arrowUp:'<path d="m6 14 6-6 6 6"/>',arrowDown:'<path d="m6 10 6 6 6-6"/>',
play:'<path d="m8 4 12 8-12 8z"/>',
copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
upload:'<path d="M12 16V4m-4 4 4-4 4 4M4 16v5h16v-5"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
camera:'<path d="M3 6h13v13H3zm13 4 5-3v11l-5-3"/><circle cx="9" cy="12.5" r="2"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>'
};
const svg=(name)=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.file)+'</svg>';
const ic=(name)=>'<i aria-hidden="true">'+svg(name)+'</i>';
const iconBtn=(name,action,label,more='')=>'<button class="icon-button" data-action="'+action+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" '+more+'>'+ic(name)+'</button>';
const btn=(name,action,label,cls='outline-button',more='')=>'<button class="'+cls+'" data-action="'+action+'" '+more+'>'+(name?ic(name):'')+esc(label)+'</button>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
const types={scene:'Scene heading',action:'Action',character:'Character',dialogue:'Dialogue',paren:'Parenthetical',transition:'Transition',subheading:'Subheading',montage:'Montage',series:'Series of shots'};
const blockTypes=Object.keys(types).slice(1);
const uppercaseTypes=new Set(['scene','character','transition','subheading','montage','series']);
function formatBlockText(type,text){
 const clean=uppercaseTypes.has(type)?text.toUpperCase():text;
 const prefix=type==='montage'?'MONTAGE':type==='series'?'SERIES OF SHOTS':'';
 if(!prefix||clean.includes(prefix))return clean;
 return prefix+':'+(clean?' '+clean:'');
}
const statuses=['Outlined','Draft','Revised'];
const currencies=['USD','INR','GBP','EUR','CAD','AUD'];
const scene=(key,slug,synopsis,status,body,notes='',tags=[])=>({id:key,slug,synopsis,status,body:body.map(([type,text])=>({id:id(),type,text})),notes,tags:tags.map(([kind,name])=>({id:id(),kind,name}))});
const sample=()=>{
 const scenes=[
 scene('s1','EXT. NORTH POINT LIGHTHOUSE - DAWN','Ada arrives on the last ferry.','Revised',[
  ['action','The last ferry cuts a seam through a steel-grey sea. On the headland, a lighthouse stands with its lamp dark.'],
  ['action','ADA VALE, 32, steps onto the landing. One bag. A tape recorder wrapped in her coat. She waits for the ferry to leave before she looks up.'],
  ['character','ADA'],['dialogue','You could’ve left a light on.'],
  ['action','She presses PLAY. A faint breath on the tape, then the sound of a door closing.']
 ],'Hold on Ada after the ferry leaves. Wait for the engine to disappear before she speaks.',[['Cast','Ada Vale'],['Prop','Tape recorder'],['Location','North Point']]),
 scene('s2','INT. LIGHTHOUSE KITCHEN - MORNING','A familiar voice on the tape.','Draft',[
  ['action','A kettle clicks off. ADA sets the cassette on the table between two untouched cups.'],
  ['character','LEON'],['dialogue','Where did you find that?'],['character','ADA'],['dialogue','It was in the box with your letters.']
 ],'Keep the recording indistinct in this scene.',[['Cast','Ada Vale'],['Cast','Leon Cross'],['Prop','Cassette']]),
 scene('s3','EXT. COAST ROAD - DAY','Leon takes the long way home.','Draft',[['action','The road runs above the water. LEON walks along the white line. Ada follows a few steps behind.']]),
 scene('s4','INT. RADIO ROOM - NIGHT','They try to make contact.','Outlined',[['action','The transmitter hums. Static breaks over the room like rain.']]),
 scene('s5','EXT. HARBOUR - NIGHT','A signal out beyond the bay.','Outlined',[['action','A light flashes twice in the distance. Ada counts the pause.']]),
 scene('s6','INT. LIGHTHOUSE LANTERN - DAWN','Ada switches the lamp back on.','Outlined',[['action','First light touches the glass. Ada rests her hand on the switch.']])
 ];
 return {projectId:id(),demo:true,storyMap:demoStoryMap(),currency:'USD',budget:[
  {id:'b1',department:'Locations',name:'Lighthouse access',quantity:3,rate:250},
  {id:'b2',department:'Camera',name:'Camera package',quantity:3,rate:475},
  {id:'b3',department:'Sound',name:'Location sound kit',quantity:3,rate:125}
 ],title:'The Quiet Between',author:'Mara Ellis',draft:'Draft 01',logline:'A sound archivist returns to an island lighthouse and hears a recording that should not exist.',scenes,characters:[
  {id:'c1',name:'Ada Vale',role:'Protagonist',bio:'A sound archivist who trusts recordings more than memory. Returning to North Point means listening to the parts she left out.'},
  {id:'c2',name:'Leon Cross',role:'Supporting',bio:'The last keeper at North Point. He knows which sounds the island gives back and which ones it keeps.'}
 ],shots:[
  {id:'a1',scene:'s1',size:'Wide',move:'Static',description:'Ferry crossing toward the headland',done:false},
  {id:'a2',scene:'s1',size:'Close-up',move:'Slow push',description:'Ada waits on the empty landing',done:false},
  {id:'a3',scene:'s2',size:'Insert',move:'Static',description:'Cassette slides onto the kitchen table',done:false}
 ],schedule:[{id:'d1',scene:'s1',date:'',call:'06:00',location:'North Point landing'},{id:'d2',scene:'s2',date:'',call:'10:30',location:'Lighthouse kitchen'}],
 notes:[{id:'n1',title:'Sound motif',text:'The ferry engine, the kettle and the transmitter should share a similar low hum.'}],
 revisions:[],slides:[
  {id:'p1',type:'Cover',kicker:'A FEATURE FILM BY MARA ELLIS',title:'The Quiet\nBetween',copy:'A coastal mystery',layout:'cover',theme:'Atlantic',image:''},
  {id:'p2',type:'Logline',kicker:'LOGLINE',title:'Some sounds won’t stay buried.',copy:'A sound archivist returns to an island lighthouse and hears a recording that should not exist.',layout:'quote',theme:'Midnight',image:''},
  {id:'p3',type:'Story',kicker:'THE STORY',title:'The last ferry.',copy:'Ada Vale arrives at North Point to catalogue the lighthouse’s audio archive. A voice on an unmarked tape sets her against the island’s last keeper and the gaps in her own memory.',layout:'split',theme:'Atlantic',image:''},
  {id:'p4',type:'Tone',kicker:'TONE & WORLD',title:'Stillness with a pulse.',copy:'Cold daylight. Narrow interiors. Long stretches of quiet interrupted by sounds that arrive a beat too early.',layout:'cover',theme:'Ember',image:''},
  {id:'p5',type:'Production',kicker:'PRODUCTION',title:'A contained coastal shoot.',copy:'Two leads. A central lighthouse location. Practical lighting and a story built around sound.',layout:'split',theme:'Midnight',image:''},
  {id:'p6',type:'References',kicker:'CASTING & PERFORMANCE',title:'Casting references',copy:'Performance references for Ada and Leon.',layout:'references',theme:'Paper',image:'',references:[
   {id:'r1',kind:'Actor',name:'Rebecca Hall',film:'The Night House',performer:'',role:'Ada',note:'Guarded intensity in quiet scenes.',image:''},
   {id:'r2',kind:'Character',name:'Marge Gunderson',film:'Fargo',performer:'Frances McDormand',role:'Leon',note:'Plainspoken warmth under pressure.',image:''}
  ]}
 ]};
};
const key='scenehouse.studio.v1';
const libraryKey='scenehouse.library.v1';
let data;
let library=[];
let localRealDemos=[];
let bundledRealDemos=[];
let showRealDemos=false;
try{
 const stored=localStorage.getItem(key);
 if(stored!==null)data=JSON.parse(stored);
}catch{}
try{ library=JSON.parse(localStorage.getItem(libraryKey))||[]; }catch{}
if(data!==null&&(!data?.scenes?.length||!data.slides?.length))data=library.length?null:sample();
function normaliseProject(project){
 project.projectId||=id();
 project.budget||=[];
 if(!currencies.includes(project.currency))project.currency='USD';
 const history=SceneDrafts.initialise(project,id);
 for(const draft of [project,...history.archived]){
  assignShotNumbers(draft.shots);
  draft.storyMap ||= blankStoryMap();
 }
 return project;
}
if(data)normaliseProject(data);
let view='home',sub='Screenplay',selected=data?.scenes[0].id,slideId=data?.slides[0].id,inspect='Overview',focusMode=false,inspectorOpen=false,inspectorHidden=false,navOpen=false;
let search='',zoom=100,selectedLine=null,filter='All scenes', undoStack=[],redoStack=[],dirtyTimer,toastTimer,lastCapture=0,presentIndex=0, dragged=null, pendingEdits=false;
const sceneRegister={key:'',stage:'All scenes',search:'',page:0};
const scenesPerRegisterPage=30;
const modules=[['write','file','Write'],['board','board','Outline'],['cast','users','Cast'],['production','clap','Produce'],['deck','deck','Pitch'],['notes','note','Notes']];
const writingTabs=['Screenplay','Drafts','Final script','Outline','Revisions'];
const projectTabs={write:writingTabs,board:storyMapTabs,cast:['Characters'],production:productionTabs,deck:['Pitch deck'],notes:['Project notes']};
const layoutLabels={top:'Project bar',rail:'Workspace menu',tabs:'Workspace tabs',toolbar:'Formatting toolbar',navigator:'Scene navigator',inspector:'Scene details',status:'Status bar',paper:'Draft and title controls'};
let collapsedBars=[],previousBars=null;
function readLayout(value){
 return Array.isArray(value)?Object.keys(layoutLabels).filter(key=>value.includes(key)):[];
}
function deviceLayout(){
 try{return readLayout(JSON.parse(localStorage.getItem('scene.layout')));}
 catch{return [];}
}
collapsedBars=deviceLayout();
const getScene=()=>data.scenes.find(s=>s.id===selected)||data.scenes[0];
const getSlide=()=>data.slides.find(s=>s.id===slideId)||data.slides[0];
const screenplayEditorOpen=()=>view==='write'&&sub==='Screenplay';
const sceneRegisterOpen=()=>view==='board'&&sub==='Scene board'||view==='write'&&sub==='Outline';
const sceneIndex=(sid)=>data.scenes.findIndex(s=>s.id===sid);
const number=(i)=>String(i+1);
const lower=(s)=>s.toLowerCase();
const freshLine=(type='action',text='')=>({id:id(),type,text});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function live(label,tone='info'){
 const toast=$('#toast');
 toast.dataset.tone=tone;
 const mark=tone==='success'?ic('check'):tone==='error'?ic('help'):'';
 toast.innerHTML='<span class="toast-message">'+mark+esc(label)+'</span>';
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>toast.replaceChildren(),tone==='error'?4600:2600);
}
function setSaveStatus(state){
 const status=$('#save-status');
 if(status.parentElement.dataset.state===state)return;
 status.parentElement.dataset.state=state;
 status.textContent={saving:'Saving…',saved:'Saved locally',error:'Storage full'}[state];
}
function save(now=false,captureWorkspace=true){
 clearTimeout(dirtyTimer);
 if(captureWorkspace&&view!=='home'&&data?.sharedWorkspace)data.sharedWorkspace=workspaceSnapshot();
 if(!now)setSaveStatus('saving');
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify(data));localStorage.setItem(libraryKey,JSON.stringify(library));setSaveStatus('saved');return true;}catch{setSaveStatus('error');live('Storage is full. Export a project backup.','error');return false;}};
 if(now)return persist();
 dirtyTimer=setTimeout(persist,350);
}
function checkpoint(){undoStack.push(JSON.stringify(data));if(undoStack.length>24)undoStack.shift();redoStack=[];}
function change(fn,shouldRender=true){checkpoint();fn();save();if(shouldRender)render();}
function editHistory(direction){const from=direction==='undo'?undoStack:redoStack,to=direction==='undo'?redoStack:undoStack;if(!from.length){live(direction==='undo'?'Nothing to undo':'Nothing to redo');return;}to.push(JSON.stringify(data));data=JSON.parse(from.pop());save();selectedLine=null;render();live(direction==='undo'?'Change undone':'Change restored','success');}
function stats(){
 const words=data.scenes.flatMap(s=>[s.slug,...s.body.map(l=>l.text)]).join(' ').trim().split(/\s+/).filter(Boolean).length;
 const layout=SceneProjectExport.scriptLayout(data);
 if(view==='write'&&sub==='Screenplay')markScreenplayPages(layout);
 $('#footer-stats').textContent=words.toLocaleString()+' words · '+data.scenes.length+' scenes · '+layout.count+' script '+(layout.count===1?'page':'pages');
}
function switchView(next,tab){
 if(!data)next='home';
 const previous=view+'/'+sub;
 view=next;sub=tab||({write:'Screenplay',board:'Story Map',cast:'Characters',production:'Breakdown',deck:'Pitch deck',notes:'Project notes'}[next]);navOpen=false;inspectorOpen=false;render();
 if(previous!==view+'/'+sub)playWorkspaceEntrance();
 const hash=next==='home'?'':'#'+(next==='deck'?'pitch':next);
 if(location.hash!==hash)window.history.replaceState(null,'',location.pathname+location.search+hash);
}
function playWorkspaceEntrance(){
 if(reducedMotion.matches)return;
 const surface=view==='home'?$('.library-content'):$('#work > :is(.content-scroll,.paper-scroll,.deck-editor)');
 surface?.animate([{opacity:.80},{opacity:1}],{duration:145,easing:'ease-out'});
}
function applyTheme(dark){
 document.documentElement.dataset.theme=dark?'dark':'light';
 const button=$('.theme-switch');
 button.setAttribute('aria-pressed',String(dark));
 button.querySelector('.theme-label').textContent=dark?'Light mode':'Dark mode';
}
applyTheme(localStorage.getItem('scene.theme')==='dark');
const pageColors=['App theme','White','Version color'];
function setPageColor(value){
 const root=document.documentElement;
 root.dataset.pageColor=pageColors.includes(value)?value:'App theme';
 root.toggleAttribute('data-white-page',root.dataset.pageColor==='White');
}
setPageColor(localStorage.getItem('scene.page-color')||(localStorage.getItem('scene.white-page')==='true'?'White':'App theme'));
let paperBrightness=100;
function applyPaperBrightness(value){
 paperBrightness=Math.max(50,Math.min(150,Number(value)||100));
 const style=document.documentElement.style;
 style.setProperty('--paper-shift',Math.abs(paperBrightness-100)/2+'%');
 style.setProperty('--paper-light',paperBrightness>=100?'white':'black');
}
applyPaperBrightness(localStorage.getItem('scene.paper-brightness'));
function openLibrary(){
 if(view!=='home'){
  showRealDemos=!!data?.realDemo;
  save(true);
  if(data?.sharedWorkspace)restoreWorkspace(null);
  window.history.pushState(null,'',location.pathname+location.search);
 }else showRealDemos=false;
 switchView('home');
}
function libraryProjects(){
 const seen=new Set();
 return [data,...library,...localRealDemos,...bundledRealDemos].filter(project=>{
  if(!project?.projectId)return false;
  const key=project.realDemo&&project.source?.file?'reference:'+project.source.file:project.projectId;
  return !seen.has(key)&&!!seen.add(key);
 });
}
function projectArtwork(project,index=0){
 const art=safePhoto(project.titleCard);
 if(art)return '<span class="library-card-art with-image"><img src="'+art+'" alt=""></span>';
 const films={'ee-nagaraniki-emaindi.pdf':'ene','the-batman.pdf':'batman','the-prestige.pdf':'prestige'};
 const style=project.realDemo&&Object.hasOwn(films,project.source?.file)?films[project.source.file]:null;
 return '<span class="library-card-art"'+(style?' data-film="'+style+'"':'')+'><span class="project-card-title" data-title-type="'+(index%5)+'">'+esc(project.title)+'</span></span>';
}
function renderLibrary(){
 const projects=libraryProjects(), real=projects.filter(p=>p.realDemo);
 const shelf=showRealDemos?real:projects.filter(p=>!p.realDemo);
 const cards=shelf.map((p,index)=>{
  const credit=p.author?'<span class="project-author"><span>Written by</span> '+esc(p.author)+'</span>':'';
  return '<article class="project-tile" data-color="'+(index%3)+'"><button class="project-card" data-action="open-library-project" data-id="'+esc(p.projectId)+'" aria-label="Open '+esc(p.title)+'">'+projectArtwork(p,index)+credit+'</button></article>';
 }).join('');
 const quote='<figure class="library-quote"><blockquote>“With a good script a good director can produce a masterpiece.”</blockquote><figcaption>Akira Kurosawa, <cite>Something Like an Autobiography</cite></figcaption></figure>';
 const content=cards?'<div class="project-grid">'+cards+'</div>':'<p class="library-empty">No projects yet. Start a new project or import a backup.</p>';
 const demo=projects.some(p=>p.demo)?'':btn('file','restore-demo','Add demo project');
 const folder='<button class="real-demos-folder" data-action="real-demos">'+ic('folder')+
  '<span><strong>REAL DEMOS</strong><small>'+real.length+' '+(real.length===1?'reference project':'reference projects')+'</small></span>'+ic('chevron')+'</button>';
 const tools=showRealDemos?btn('upload','import-real-demo','Add reference demo'):demo+btn('upload','restore-json','Import project')+btn('plus','new-project','New project','primary');
 const breadcrumb=showRealDemos?'<button class="all-projects" data-action="home">Back to Projects</button>':'';
 const contents=showRealDemos?(cards?content:'<p class="library-empty">Add a SCENE project backup to keep it as a reference demo.</p>'):folder+content+quote;
 $('#library-home').innerHTML='<div class="library-content">'+breadcrumb+'<header class="library-title"><h1>'+(showRealDemos?'REAL DEMOS':'Projects')+'</h1>'+
  '<div class="library-actions">'+tools+'</div></header>'+contents+'</div>';
}
function frame(tabs,actions=''){
 const navigator=sceneRegisterOpen()?'':'<div class="mobile-only">'+iconBtn('menu','nav','Show navigator')+'</div>';
 return '<div class="workspace-head"><div class="tabs">'+navigator+tabs.map(t=>'<button class="tab '+(sub===t?'active':'')+'" '+(sub===t?'aria-current="page" ':'')+'data-action="tab" data-tab="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div><div class="head-actions">'+actions+'</div></div>';
}
function section(title,description,action,body){
 return '<div class="content-scroll"><div class="content-inner"><div class="view-top"><div><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>'+action+'</div>'+body+'</div></div>';
}
function render(){
 closeSceneMenu();
 const home=view==='home';
 $('.app').classList.toggle('at-home',home);
 for(const selector of ['.project-header','.header-right','.shell','.statusbar'])$(selector).hidden=home;
 $('.layout-menu').hidden=home;
 $('#library-home').hidden=!home;
 if(home){applyLayout();renderLibrary();return;}
 if(!data.scenes.some(s=>s.id===selected))selected=data.scenes[0].id;
 if(!data.slides.some(s=>s.id===slideId))slideId=data.slides[0].id;
 const old=$('.paper-scroll')?.scrollTop||0;
 $('#open-project-title').textContent=data.title;
 $('#navigation').innerHTML=modules.map(([v,i,n])=>'<button class="rail-button '+(v===view?'active':'')+'" data-action="view" data-view="'+v+'" '+(v===view?'aria-current="page"':'')+'>'+ic(i)+'<span>'+n+'</span></button>').join('');
 const wide=view!=='write'||sub!=='Screenplay';
 const needsNavigator=!sceneRegisterOpen()&&!['cast','notes'].includes(view)&&!(view==='production'&&sub==='Production desk');
 $('.shell').className='shell '+(wide||inspectorHidden?'wide ':'')+(needsNavigator?'':'no-nav ')+(focusMode&&!wide?'focus ':'')+(inspectorOpen?'show-inspector ':'')+(navOpen?'show-nav':'');
 if(needsNavigator)renderNav();else $('#navigator').replaceChildren();
 if(view==='write')renderWrite();
 if(view==='board')renderBoard();
 if(view==='cast')renderCast();
 if(view==='production')renderProduction();
 if(view==='deck')renderDeck();
 if(view==='notes')renderNotes();
 renderInspector();
 applyLayout();
 if($('.paper-scroll'))$('.paper-scroll').scrollTop=old;
 $('#footer-context').textContent=sub;
 stats();
}
function renderNav(){
 const el=$('#navigator');
 if(view==='deck'){
  el.innerHTML='<div class="pane-title"><h2>Slides</h2>'+btn('plus','add-slide','New','mini')+'</div><div class="deck-nav" id="slide-nav"></div>';
  renderSlidesNav();return;
 }
 el.innerHTML='<div class="pane-title"><h2>Scene navigator</h2>'+iconBtn('plus','add-scene','New scene')+'</div><label class="nav-search">'+ic('search')+'<input id="scene-search" aria-label="Filter scenes" placeholder="Filter scenes…" value="'+esc(search)+'"></label><div class="group-label"><span>Scenes</span><span>'+data.scenes.length+'</span></div><div id="scene-list" class="scene-list"></div><div class="nav-foot">'+btn('plus','add-scene','New scene','add-scene')+'</div>';
 sceneList();
}
function sceneList(){
 if(!$('#scene-list'))return;
 const filtered=data.scenes.filter(s=>[s.slug,s.synopsis].join(' ').toLowerCase().includes(search.toLowerCase()));
 $('#scene-list').innerHTML=filtered.map(s=>{
  const n=number(sceneIndex(s.id)),label='Scene '+n+' · '+(s.slug||'Untitled scene');
  const digits=[...n].map(d=>'<img src="digits/'+d+'.png" alt="">').join('');
  return '<button class="scene-item '+(s.id===selected?'active':'')+'" data-action="scene" data-id="'+s.id+'"'+(s.id===selected?' aria-current="true"':'')+(screenplayEditorOpen()?'':' aria-haspopup="dialog"')+' aria-label="'+esc(label)+'" title="'+esc(label)+'"><span class="number">'+n+'</span><span class="compact-number" aria-hidden="true">'+digits+'</span><span class="scene-label"><strong>'+esc(s.slug||'UNTITLED SCENE')+'</strong><small>'+esc(s.synopsis||'No synopsis')+'</small></span><span class="dot '+lower(s.status)+'" title="'+esc(s.status)+'"></span></button>';
 }).join('')||'<div class="empty">No matching scenes.</div>';
}
function highlightNavigatorScene(){
 for(const button of document.querySelectorAll('.scene-item')){
  const current=button.dataset.id===selected;
  button.classList.toggle('active',current);
  if(current)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
 }
}
function closeSceneMenu(restoreFocus=false){
 const menu=$('#scene-menu');
 if(menu.hidden)return;
 menu.hidden=true;
 if(restoreFocus)document.querySelector('.scene-item[data-id="'+CSS.escape(menu.dataset.scene)+'"]')?.focus();
}
function openSceneMenu(button,x,y){
 const menu=$('#scene-menu'),sid=button.dataset.id;
 const attributes='role="menuitem" tabindex="-1" data-id="'+esc(sid)+'"';
 const noDelete=data.scenes.length<=1?' disabled title="A draft needs one scene"':'';
 menu.dataset.scene=sid;
 menu.innerHTML=btn('expand','expand-scene','Expand scene','scene-menu-item',attributes)+
  btn('trash','delete-scene','Delete scene','scene-menu-item danger',attributes+noDelete);
 menu.hidden=false;
 const rect=menu.getBoundingClientRect();
 menu.style.left=Math.max(8,Math.min(x,innerWidth-rect.width-8))+'px';
 menu.style.top=Math.max(8,Math.min(y,innerHeight-rect.height-8))+'px';
 menu.querySelector('button').focus({preventScroll:true});
}
function line(s,l,idx){
 return '<div class="line '+l.type+'" tabindex="0" contenteditable="plaintext-only" spellcheck="'+!uppercaseTypes.has(l.type)+'" aria-label="'+types[l.type]+'" data-line="'+l.id+'" data-scene="'+s.id+'" data-type="'+l.type+'" '+(l.type==='scene'?'data-number="'+number(idx)+'" ':'')+'data-placeholder="'+esc(types[l.type])+'">'+esc(l.text)+'</div>';
}
function renderWrite(){
 const actions=btn('clap','shot-panel','Shots','mini shot-panel-toggle','aria-pressed="'+String(inspect==='Shots'&&!inspectorHidden&&!focusMode)+'"')+iconBtn('expand','focus',focusMode?'Exit focus mode':'Focus mode')+iconBtn('panel','inspector','Toggle scene details');
 if(sub==='Revisions'){renderNotes(true);return;}
 if(sub==='Outline'){renderBoard(true);return;}
 if(sub==='Final script'){renderFinalScript();return;}
 const blocks=data.scenes.map((s,i)=>'<section class="script-scene" id="scene-'+s.id+'">'+line(s,{id:'heading-'+s.id,type:'scene',text:s.slug},i)+s.body.map(l=>line(s,l,i)).join('')+'</section>').join('');
 const typeStrip=Object.entries(types).map(([key,label],index)=>'<button class="format-key" data-action="format" data-format="'+key+'" aria-pressed="false" aria-keyshortcuts="Alt+'+(index+1)+'" title="'+label+' (Alt / Option + '+(index+1)+')">'+esc(label)+'</button>').join('');
 if(sub==='Drafts'){renderDrafts();return;}
 const root=document.documentElement;
 const stock=SceneDrafts.color(data.draftHistory.current.colorIndex);
 root.style.setProperty('--version-paper',stock.name==='Production White'?'#ffffff':stock.swatch);
 const pageColor='<label class="paper-brightness paper-color-picker"><span>Page color</span><select id="paper-color">'+
  opts(pageColors,root.dataset.pageColor)+'</select></label>';
 const brightness='<label class="paper-brightness"><span>Page brightness</span><input type="range" id="paper-brightness" min="50" max="150" step="5" value="'+paperBrightness+'"></label>';
 const titleButton=btn('edit','title-page',data.titlePage?.enabled===false?'Add title page':'Edit title page','mini','aria-keyshortcuts="Alt+0" title="Alt / Option + 0"');
 $('#work').innerHTML=frame(writingTabs,actions)+'<div class="toolbar screenplay-toolbar"><div class="bar-left">'+iconBtn('undo','undo','Undo')+iconBtn('redo','redo','Redo')+'</div><div class="format-strip" role="group" aria-label="Screenplay formatting">'+typeStrip+'</div><div class="bar-right">'+pageColor+brightness+'<button data-action="zoom-out" aria-label="Zoom out">−</button><span id="zoom-value">'+zoom+'%</span><button data-action="zoom-in" aria-label="Zoom in">+</button><span class="vline trim"></span>'+btn('file','print-script','Print','mini trim')+'</div></div><div class="paper-scroll"><div class="paper-top">'+btn('file','show-drafts',data.draft||'Draft','draft-label')+titleButton+'</div>'+editorTitlePage()+'<article class="paper screenplay-body" style="zoom:'+(zoom/100)+'" aria-label="Screenplay editor">'+blocks+'</article></div>';
 syncFormatKeys(document.querySelector('[data-line="'+CSS.escape(selectedLine||'heading-'+selected)+'"]')?.dataset.type||'scene');
}
function syncFormatKeys(type){
 document.querySelectorAll('.format-key').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.format===type)));
}
function renderDrafts(){
 const drafts=SceneDrafts.list(data);
 const cards=drafts.map((draft,index)=>{
  const parent=drafts.find(d=>d.id===draft.parentId)?.title||draft.parentTitle;
  const source=parent?'Branched from '+parent+(draft.revisionTitle?' · '+draft.revisionTitle:''):'Original draft';
  const date=draft.createdAt?new Date(draft.createdAt).toLocaleDateString(undefined,{dateStyle:'medium'}):'';
  const key='data-id="'+esc(draft.id)+'"';
  const color=SceneDrafts.color(draft.colorIndex);
  const badge=btn(null,'draft-color',color.label,'draft-color',key+' aria-label="Change revision color for '+esc(draft.title)+'"');
  return '<article class="draft-card'+(index===0?' is-current':'')+'" style="--draft-stock:'+color.swatch+'"><div class="draft-card-head"><span class="draft-origin">'+ic(index===0?'file':'copy')+esc(source)+'</span>'+(index===0?'<span class="draft-active">Current draft</span>':'')+'</div><h2>'+esc(draft.title||'Untitled draft')+'</h2>'+badge+' <small class="revision-date">'+
   esc(draft.revisionDate||'')+'</small><p>'+draft.scenes.length+' '+(draft.scenes.length===1?'scene':'scenes')+(date?' · '+esc(date):'')+'</p><div class="draft-card-actions">'+btn('file','open-draft',index===0?'Continue writing':'Open draft','outline-button',key)+btn('copy','branch-draft','Branch this draft','outline-button',key)+'</div></article>';
 }).join('');
 const primary=btn('copy','branch-draft','Branch current draft','primary','data-id="'+esc(drafts[0].id)+'"');
 $('#work').innerHTML=frame(writingTabs)+section('Drafts','Start a rewrite from any draft and keep each version editable.',primary,'<div class="draft-shelf">'+cards+'</div>');
}
function afterDraftChange(){
 selected=data.scenes[0].id;
 selectedLine=null;
 undoStack=[];redoStack=[];lastCapture=0;
 filter='All scenes';
 save(true);
 switchView('write');
}
function branchDraftDialog(source,revision){
 if(!source)return;
 const used=new Set(SceneDrafts.list(data).map(draft=>draft.title.toLowerCase()));
 let next=2;
 while(used.has('draft '+String(next).padStart(2,'0')))next++;
 const label='Draft '+String(next).padStart(2,'0');
 formBox('Branch draft','<p>Start from <strong>'+esc(source.title)+(revision?' · '+esc(revision.title):'')+'</strong>. Scenes, shots and the shoot schedule are copied into the new draft.</p>'+field('Draft name','title',label,'text',true),'Create branch',f=>{
  SceneDrafts.branch(data,source,f.title.trim()||label,id(),revision);
  afterDraftChange();
  live('Draft created');
 });
}
function renderInspector(){
 const s=getScene(), shots=data.shots.filter(a=>a.scene===s.id);
 const header='<div class="inspect-head"><div class="inspect-top"><div class="inspect-kicker">SCENE '+number(sceneIndex(s.id))+'</div><div class="head-actions">'+iconBtn('arrowUp','move-scene-up','Move scene up',sceneIndex(s.id)===0?'disabled':'')+iconBtn('arrowDown','move-scene-down','Move scene down',sceneIndex(s.id)===data.scenes.length-1?'disabled':'')+iconBtn('edit','edit-scene','Edit scene details')+'</div></div><h2>'+esc(s.slug||'Untitled scene')+'</h2><div class="inspect-meta"><span class="pill '+lower(s.status)+'"><span class="dot '+lower(s.status)+'"></span>'+s.status+'</span></div></div><div class="inspect-tabbar">'+['Overview','Shots','Notes'].map(t=>'<button class="tab '+(t===inspect?'active':'')+'" data-action="inspect" data-tab="'+t+'">'+t+'</button>').join('')+'</div>';
 const block=(t,action,label,body)=>'<section class="inspect-section"><div class="sec-head"><h3>'+t+'</h3>'+(action?iconBtn(action==='edit-scene'?'edit':'plus',action,label):'')+'</div>'+body+'</section>';
 const tags=s.tags.map(t=>'<button class="pill '+lower(t.kind)+'" data-action="tag-edit" data-id="'+t.id+'" title="'+esc(t.kind)+'">'+esc(t.name)+'</button>').join(' ');
 const shotCards=shots.slice().sort(sortShotNumbers).map(shot=>'<button class="shot-ticket" data-action="edit-shot" data-id="'+esc(shot.id)+'"><span class="shot-ticket-head"><b>'+esc(shot.number)+'</b>'+shotBadge(shot.size)+(shot.done?'<span class="shot-done">'+ic('check')+'</span>':'')+'</span><span class="shot-description">'+esc(shot.description)+'</span><small>'+esc([shot.move,shot.equipment].filter(Boolean).join(' · '))+'</small></button>').join('');
 const camera=block('Shot list','add-shot','Add shot','<div class="shot-stack">'+(shotCards||'<p>No shots planned for this scene.</p>')+'</div>'+btn('clap','show-production-shots','Open in Produce','mini'));
 const content=inspect==='Shots'?camera:inspect==='Notes'?block('Scene notes',null,'','<textarea class="inline-edit" id="scene-notes" aria-label="Scene notes" rows="9" placeholder="Write a note for this scene…">'+esc(s.notes)+'</textarea>'):
 block('Synopsis','edit-scene','Edit synopsis','<p>'+esc(s.synopsis||'Add a short description of this scene.')+'</p>')+
 block('Breakdown','add-tag','Add breakdown tag','<div class="inspect-meta">'+(tags||'<p>No items tagged.</p>')+'</div>')+
 block('Shot list',null,'',btn('clap','shot-panel',shots.length+' '+(shots.length===1?'shot':'shots')+' planned','mini'))+
 block('Scene note',null,'','<p>'+esc(s.notes||'No scene notes yet.')+'</p><button class="clicktext" data-action="inspect" data-tab="Notes">Edit notes</button>');
 $('#inspector').innerHTML=header+'<div class="inspector-body">'+content+'</div>';
}
function renderBoard(inWrite=false){
 if(!inWrite&&sub!=='Scene board'){renderStoryMap();return;}
 const key=data.projectId+'/'+data.draftHistory.current.id;
 if(sceneRegister.key!==key)Object.assign(sceneRegister,{key,stage:'All scenes',search:'',page:0});
 $('#work').innerHTML=frame(inWrite?writingTabs:storyMapTabs)+
  '<div class="content-scroll scene-register-scroll"><div class="content-inner scene-register">'+
  '<header class="view-top"><h1>Scene board</h1>'+btn('plus','add-scene','New scene','primary')+'</header>'+
  '<div class="scene-register-controls"><div id="scene-register-stages" role="group" aria-label="Filter by writing stage"></div>'+
  '<label class="scene-register-search">'+ic('search')+'<input id="scene-register-search" type="search" aria-label="Search scene board" placeholder="Find a scene…" value="'+esc(sceneRegister.search)+'"></label></div>'+
  '<div id="scene-register-results"></div></div></div>';
 renderSceneRegister();
}
function renderSceneRegister(){
 const counts=new Map(statuses.map(stage=>[stage,0]));
 const query=sceneRegister.search.trim().toLowerCase();
 const matching=data.scenes.map((scene,index)=>({scene,number:index+1})).filter(({scene,number})=>{
  counts.set(scene.status,(counts.get(scene.status)||0)+1);
  return (sceneRegister.stage==='All scenes'||scene.status===sceneRegister.stage)&&
   (!query||[number,scene.slug,scene.synopsis].join(' ').toLowerCase().includes(query));
 });
 $('#scene-register-stages').innerHTML=['All scenes',...statuses].map(stage=>{
  const isAll=stage==='All scenes';
  return '<button type="button" class="scene-stage-filter" data-action="scene-register-stage" data-stage="'+esc(stage)+'" '+
   (isAll?'':'data-lane="'+esc(stage)+'" ')+'aria-pressed="'+(sceneRegister.stage===stage)+'"><span>'+esc(stage)+'</span><span>'+ (isAll?data.scenes.length:counts.get(stage))+'</span></button>';
 }).join('');
 const total=matching.length;
 const totalPages=Math.max(1,Math.ceil(total/scenesPerRegisterPage));
 sceneRegister.page=Math.min(sceneRegister.page,totalPages-1);
 const start=sceneRegister.page*scenesPerRegisterPage;
 const rows=matching.slice(start,start+scenesPerRegisterPage).map(({scene,number})=>{
  const key='data-id="'+esc(scene.id)+'"';
  const title=scene.slug||'Untitled scene';
  return '<li class="scene-register-row" draggable="true" data-drag="'+esc(scene.id)+'">'+
   '<button class="scene-register-open" data-action="scene-detail" '+key+' aria-haspopup="dialog" aria-label="'+esc('Scene '+number+' · '+title)+'">'+
   '<span class="scene-register-number">'+number+'</span><span class="scene-register-copy"><strong>'+esc(title)+'</strong>'+
   (scene.synopsis?'<span>'+esc(scene.synopsis)+'</span>':'')+'</span></button>'+
   '<select class="scene-register-status" data-register-status="'+esc(scene.id)+'" aria-label="Writing stage for scene '+number+'">'+opts(statuses,scene.status)+'</select>'+
   iconBtn('file','open-script','Open scene '+number+' in screenplay',key)+
   iconBtn('edit','edit-scene','Edit scene '+number,key)+'</li>';
 }).join('');
 const empty=query?'No scenes match this search.':'No scenes in this stage yet.';
 const pageButton=(label,delta,disabled)=>btn(delta<0?'arrowUp':'arrowDown','scene-register-page',label,'mini',
  'data-delta="'+delta+'"'+(disabled?' disabled':''));
 const range=total?(start+1)+'–'+Math.min(start+scenesPerRegisterPage,total)+' of '+total+' scenes':'0 scenes';
 $('#scene-register-results').innerHTML=rows?'<ol class="scene-register-list" start="'+(start+1)+'">'+rows+'</ol>'+
  '<footer class="scene-register-pages"><span role="status">'+range+'</span>'+
  (totalPages>1?'<div>'+pageButton('Previous',-1,sceneRegister.page===0)+pageButton('Next',1,sceneRegister.page===totalPages-1)+'</div>':'')+'</footer>':
  '<p class="scene-register-empty">'+empty+'</p>';
}
function updateRegisterStage(scene,stage){
 if(!scene||!statuses.includes(stage)||scene.status===stage)return;
 const stageControl=document.activeElement?.dataset.registerStatus===scene.id;
 change(()=>scene.status=stage);
 if(stageControl){
  const control=document.querySelector('[data-register-status="'+CSS.escape(scene.id)+'"]')||$('#scene-register-stages button[aria-pressed="true"]');
  control?.focus({preventScroll:true});
 }
 live('Scene '+sceneNumber(scene.id)+' moved to '+stage,'success');
}
function renderCast(){
 const cards=data.characters.map(character=>'<div class="cast-record" data-cast-search="'+esc([character.name,character.role,character.casting?.actor].filter(Boolean).join(' ').toLowerCase())+'">'+characterCard(character)+'</div>').join('');
 const search=data.characters.length>6?'<label class="cast-filter"><span>Find cast</span><input type="search" id="cast-search" placeholder="Character or actor"></label>':'';
 const content=cards?search+'<div class="card-grid cast-grid">'+cards+'</div><p class="empty" id="cast-no-match" hidden>No matching cast.</p>':'<p class="empty">No characters yet.</p>';
 $('#work').innerHTML=frame(['Characters'])+section('Characters','Character profiles and casting references.',btn('plus','add-cast','New character','primary'),content);
}
function table(head,rows){return '<div class="table-wrap"><table><thead><tr>'+head.map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';}
const tr=(...cols)=>'<tr>'+cols.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
const sceneLabel=(sid)=>{const s=data.scenes.find(s=>s.id===sid);return s?number(sceneIndex(sid))+' · '+s.slug:'Unassigned';};
const sceneNumber=sid=>sceneIndex(sid)>=0?number(sceneIndex(sid)):'—';
const shotTypes={'Wide / long':'wide',Medium:'medium','Close-up':'close','Extreme close-up':'close',Aerial:'aerial',Insert:'detail','Over the shoulder':'detail',POV:'detail',Other:'other'};
const shotBadge=type=>'<span class="shot-type" data-shot-type="'+(Object.hasOwn(shotTypes,type)?shotTypes[type]:'other')+'">'+esc(type)+'</span>';
const sortShotNumbers=(a,b)=>a.number.localeCompare(b.number,undefined,{numeric:true,sensitivity:'base'});
function availableShotNumber(numbers){
 let n=1;
 while(numbers.has(String(n)))n++;
 return String(n).padStart(2,'0');
}
function shotNumberKey(value){
 return value.trim().toLowerCase().replace(/^0+(?=\d)/,'');
}
function assignShotNumbers(shots){
 const used=new Map();
 for(const shot of shots){
  if(!used.has(shot.scene))used.set(shot.scene,new Set());
  if(typeof shot.number==='string'&&shot.number.trim())used.get(shot.scene).add(shotNumberKey(shot.number));
 }
 for(const shot of shots){
  if(shot.size==='Wide')shot.size='Wide / long';
  if(typeof shot.number!=='string'||!shot.number.trim()){
   shot.number=availableShotNumber(used.get(shot.scene));
   used.get(shot.scene).add(shotNumberKey(shot.number));
  }
 }
}
function renderProduction(){
 if(sub==='Production desk'){renderProductionDesk();return;}
 let content,action,title,desc;
 const reference=data.realDemo?data.source:null;
 const picker='<select id="production-filter" aria-label="Filter scene"><option>All scenes</option>'+data.scenes.map(s=>'<option value="'+s.id+'" '+(s.id===filter?'selected':'')+'>'+sceneNumber(s.id)+'</option>').join('')+'</select>';
 if(sub==='Breakdown'){
  title='Script breakdown';desc='Tag what each scene needs on set.';action=btn('plus','add-tag','Add item','primary');
  content=table(['Scene','Department','Item',''],data.scenes.filter(s=>filter==='All scenes'||s.id===filter).flatMap(s=>s.tags.map(t=>tr(sceneNumber(s.id),'<span class="pill '+lower(t.kind)+'">'+esc(t.kind)+'</span>',esc(t.name),iconBtn('edit','tag-edit','Edit breakdown item','data-id="'+t.id+'" data-scene="'+s.id+'"')))).join(''));
 }else if(sub==='Shot list'){
  title='Shot list';desc=reference?'Camera cues transcribed from this screenplay. The production shot log is unavailable.':'Plan coverage and mark shots complete.';action=btn('plus','add-shot','New shot','primary');
  const rows=data.shots.filter(a=>filter==='All scenes'||a.scene===filter).sort((a,b)=>sceneIndex(a.scene)-sceneIndex(b.scene)||sortShotNumbers(a,b));
  content=table(['Done','Scene','Shot','Shot type','Movement','Equipment','Description',''],rows.map(a=>tr('<input type="checkbox" aria-label="Mark shot '+esc(a.number)+' complete" data-shot-check="'+a.id+'" '+(a.done?'checked':'')+'>',sceneNumber(a.scene),esc(a.number),shotBadge(a.size),esc(a.move||'—'),esc(a.equipment||'—'),esc(a.description),iconBtn('edit','edit-shot','Edit shot','data-id="'+a.id+'"'))).join(''));
 }else if(sub==='Schedule'){
  title=reference?'Production milestones':'Shoot schedule';desc=reference?'Documented milestones. Original call sheets are unavailable.':'Set shoot dates, call times and locations.';action=btn('plus','add-day','Add shoot block','primary');
  const milestones=Array.isArray(reference?.milestones)?table(['Date','Documented event'],reference.milestones.map(event=>tr(esc(event.date),esc(event.event))).join('')):'';
  content=milestones+(data.schedule.length||!reference?table(['Date','Call','Scene','Location',''],data.schedule.filter(d=>filter==='All scenes'||d.scene===filter).map(d=>tr(esc(d.date||'Unscheduled'),esc(d.call||'—'),sceneNumber(d.scene),esc(d.location),iconBtn('edit','edit-day','Edit shoot block','data-id="'+d.id+'"'))).join('')):'');
 }else{
  title='Budget';desc=reference?'Published financial context. The original itemized production ledger is unavailable.':'Build a draft estimate by department.';action=btn('plus','add-budget','Add expense','primary');
  const total=data.budget.reduce((sum,b)=>sum+Number(b.quantity)*Number(b.rate),0);
  const report=reference?'<div class="budget-total"><div><span>Production budget</span><strong>'+esc(reference.budgetEstimate||'No verified figure')+'</strong></div></div>':'';
  content=report+(data.budget.length||!reference?'<div class="budget-total"><div><span>Estimated total</span><strong>'+money(total)+'</strong></div>'+btn('download','budget-csv','Export CSV')+'</div>'+
   table(['Department','Expense','Qty','Rate','Amount',''],data.budget.map(b=>tr(esc(b.department),esc(b.name),esc(b.quantity),money(b.rate),money(b.quantity*b.rate),iconBtn('edit','edit-budget','Edit expense','data-id="'+b.id+'"'))).join('')):'');
 }
 $('#work').innerHTML=frame(productionTabs)+section(title,desc,action,(sub==='Budget'?'':'<div style="margin-bottom:13px">'+picker+'</div>')+content);
}
const money=(value)=>new Intl.NumberFormat(undefined,{style:'currency',currency:data.currency}).format(Number(value));
function renderNotes(revisions=false){
 const a=revisions?data.revisions:data.notes;
 const cards=a.map(n=>{
  const key='data-id="'+esc(n.id)+'"';
  if(!revisions)return noteCard(n);
  const actions=btn('copy','branch-revision','Branch snapshot','outline-button',key)+btn('undo','restore','Restore snapshot','mini',key);
  return '<article class="card"><h3>'+esc(n.title)+'</h3><p class="plot">'+esc(n.date)+'</p><div class="card-actions">'+actions+'</div></article>';
 }).join('');
 $('#work').innerHTML=frame(revisions?writingTabs:['Project notes'])+section(revisions?'Revisions':'Project notes',revisions?'Save a snapshot or use one to start a draft branch.':'Keep research, story ideas and production notes together.',btn('plus',revisions?'snapshot':'add-note',revisions?'Save snapshot':'New note','primary'),cards?'<div class="card-grid">'+cards+'</div>':'<div class="empty">'+(revisions?'No snapshots yet.':'No notes yet.')+'</div>');
}
const themes={
 Atlantic:['#293639','#f8edd6','#d8b88e','repeating-linear-gradient(0deg,#d8be8e10 0 1px,transparent 1px 5px),linear-gradient(168deg,#596969 0 53%,#384c4f 53.3% 64%,#23363b 64.2% 100%)'],
 Midnight:['#302822','#f7ebd2','#d5ab72','repeating-linear-gradient(0deg,#dfbb8110 0 1px,transparent 1px 4px),linear-gradient(110deg,#382d25 0 57%,#463729 57.2% 100%)'],
 Ember:['#693c31','#fff1d7','#eac59c','repeating-linear-gradient(0deg,#dfbb8115 0 1px,transparent 1px 5px),linear-gradient(120deg,#744534 0 66%,#8d5741 66.2% 100%)'],
 Paper:['#f0e3c6','#33271e','#843e30','repeating-linear-gradient(0deg,#5b422010 0 1px,transparent 1px 5px),linear-gradient(103deg,#f1e5cd 0 63%,#dfcba4 63.2% 100%)']
};
const templates={
 Cover:['A FEATURE FILM','Film title','Genre and filmmaker','cover'],
 Logline:['LOGLINE','The hook','Write the story in one or two sentences.','quote'],
 Story:['THE STORY','What happens','Summarize the premise, turning points and stakes.','split'],
 Characters:['CHARACTERS','Meet the leads','Introduce your main characters and what they want.','split'],
 Tone:['TONE & WORLD','How it feels','Describe the setting, visual language and use of sound.','cover'],
 Comps:['COMPARABLE TITLES','Where it fits','Name relevant films and explain the connection.','split'],
 Audience:['AUDIENCE','Who it is for','Describe the audience and how you would reach them.','quote'],
 Director:['DIRECTOR’S STATEMENT','Why this film','Share your relationship to the story and your approach.','split'],
 Team:['THE TEAM','The filmmakers','Introduce the director, producers and attached collaborators.','split'],
 Production:['PRODUCTION','The plan','Include locations, shoot length and the current production stage.','split'],
 Budget:['BUDGET & FINANCING','What it takes','Summarize the budget, financing secured and the remaining gap.','split'],
 Ask:['THE ASK','What we need','State the specific next step, funding request or partnership.','quote'],
 Contact:['CONTACT','Get in touch','Add your production company, email and contact details.','cover'],
 References:['CASTING & PERFORMANCE','Casting references','','references']
};
function deckStyle(s){const [bg,fg,accent]=themes[s.theme]||themes.Atlantic;return '--slide-bg:'+bg+';--slide-fg:'+fg+';--slide-accent:'+accent;}
function safePhoto(value){return /^data:image\/(png|jpeg|webp|gif);base64,[\w+/=]+$/i.test(value||'')?value:'';}
function deckArt(s){return safePhoto(s.image)?'url('+s.image+')':(themes[s.theme]||themes.Atlantic)[3];}
const references=s=>s.references||[];
const isReferenceSlide=s=>s.layout==='references';
const initials=name=>name.trim().split(/\s+/).slice(0,2).map(p=>p[0]).join('').toUpperCase();
function referencePortrait(r,slide=false){
 const image=safePhoto(r.image);
 return image?'<img '+(slide?'class="ref-photo" ':'')+'src="'+image+'" alt="">':'<span class="ref-initials" aria-hidden="true">'+esc(initials(r.name))+'</span>';
}
function referenceSlideCards(s){
 return '<div class="ref-grid">'+references(s).map(r=>'<div class="ref-card">'+referencePortrait(r,true)+'<div><div class="ref-kind">'+esc(r.kind)+'</div><h3>'+esc(r.name)+'</h3><p class="ref-film">'+esc([r.film,r.performer].filter(Boolean).join(' · '))+'</p>'+(r.role?'<p class="ref-role">For '+esc(r.role)+'</p>':'')+(r.note?'<p class="ref-note">'+esc(r.note)+'</p>':'')+'</div></div>').join('')+'</div>';
}
function slideHTML(s){
 return '<article class="slide" data-layout="'+esc(s.layout)+'" style="'+deckStyle(s)+'"><div class="slide-art" style="background-image:'+deckArt(s)+'"></div>'+(s.image?'<div class="slide-tint"></div>':'')+'<p class="slide-kicker">'+esc(s.kicker)+'</p><h2 class="slide-title">'+esc(s.title)+'</h2>'+(s.copy?'<p class="slide-copy">'+esc(s.copy)+'</p>':'')+(isReferenceSlide(s)?referenceSlideCards(s):'')+'<span class="slide-line"></span></article>';
}
function renderSlidesNav(){
 if(!$('#slide-nav'))return;
 $('#slide-nav').innerHTML=data.slides.map((s,i)=>'<button class="slide-thumb '+(s.id===slideId?'active':'')+'" data-action="slide" data-id="'+s.id+'" draggable="true" data-slide-drag="'+s.id+'"><span class="number">'+number(i)+'</span><span class="thumb-preview" style="'+deckStyle(s)+'background-image:'+deckArt(s)+'"><small>'+esc(s.type)+'</small><strong>'+esc(s.title.replace(/\n/g,' '))+'</strong></span></button>').join('');
}
function renderDeck(){
 const s=getSlide(), n=data.slides.indexOf(s);
 const refs=isReferenceSlide(s);
 const head=iconBtn('arrowUp','slide-up','Move slide up',n===0?'disabled':'')+iconBtn('arrowDown','slide-down','Move slide down',n===data.slides.length-1?'disabled':'')+iconBtn('copy','slide-copy','Duplicate slide')+iconBtn('trash','slide-delete','Delete slide',data.slides.length===1?'disabled':'');
 const addRef='<button class="outline-button pitch-reference-button" data-action="add-reference" aria-label="Add reference">'+ic('users')+'<span class="ref-btn-label">Add reference</span></button>';
 const referenceList=references(s).map(r=>'<div class="reference-item">'+referencePortrait(r)+'<div><strong>'+esc(r.name)+'</strong><small>'+esc([r.kind,r.film,r.role?'For '+r.role:''].filter(Boolean).join(' · '))+'</small></div>'+iconBtn('edit','edit-reference','Edit '+r.name,'data-id="'+r.id+'"')+'</div>').join('');
 const referenceEditor=refs?'<section class="reference-section"><div class="deck-controls"><h3>Actor &amp; character references</h3><span class="muted">'+references(s).length+' / 4 on this slide</span></div><div class="reference-list">'+(referenceList||'<p class="empty">Add an actor or film character as a performance reference.</p>')+'</div></section>':'';
 const layout=refs?'':'<label>Layout<select data-slide-field="layout">'+opts(['cover','split','quote'],s.layout)+'</select></label>';
 const image=refs?'':'<label>Slide image<input type="file" id="slide-image" accept="image/png,image/jpeg,image/webp,image/gif"></label>';
 $('#work').innerHTML=frame(['Pitch deck'],addRef+btn('play','present','Present','primary'))+'<div class="deck-editor"><div class="deck-stage"><div class="deck-controls"><div><strong>'+esc(s.type)+'</strong> <span class="muted">· Slide '+(n+1)+' of '+data.slides.length+'</span></div><div class="deck-control-group">'+head+'</div></div><div id="slide-preview">'+slideHTML(s)+'</div>'+referenceEditor+'<div class="deck-form"><label>Eyebrow<input data-slide-field="kicker" maxlength="'+(refs?60:100)+'" value="'+esc(s.kicker)+'"></label>'+layout+'<label class="span">Title<textarea data-slide-field="title" rows="'+(refs?1:2)+'" maxlength="'+(refs?44:160)+'">'+esc(s.title)+'</textarea></label><label class="span">'+(refs?'Caption':'Body')+'<textarea data-slide-field="copy" rows="'+(refs?2:3)+'" maxlength="'+(refs?100:700)+'">'+esc(s.copy)+'</textarea></label><label>Palette<select data-slide-field="theme">'+opts(Object.keys(themes),s.theme)+'</select></label>'+image+'</div><div class="deck-tools-row">'+(s.image?btn('trash','remove-image','Remove image'):'')+btn('download','deck-export','Download deck HTML')+'</div></div></div>';
}
function makeReferenceSlide(){
 const [kicker,title,copy,layout]=templates.References;
 return {id:id(),type:'References',kicker,title,copy,layout,theme:'Paper',image:'',references:[]};
}
async function referencePhoto(file,maxEdge=580){
 if(!file?.size)return '';
 if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>12_000_000)throw new Error('Choose a PNG, JPEG, WebP or GIF under 12 MB.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const canvas=document.createElement('canvas');
  const scale=Math.min(1,maxEdge/Math.max(img.width,img.height));
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#e8d9b7';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',.83);
 }catch{throw new Error('This image could not be read. Choose another image.');}finally{URL.revokeObjectURL(url);}
}
function referenceDialog(item){
 const active=getSlide();
 const target=item||isReferenceSlide(active)?active:data.slides.find(s=>isReferenceSlide(s)&&references(s).length<4);
 const needsSlide=!target||(!item&&references(target).length>=4);
 const input=(label,name,max,required=false)=>'<label>'+esc(label)+'<input name="'+name+'" maxlength="'+max+'" value="'+esc(item?.[name]||'')+'" '+(required?'required':'')+'></label>';
 const content=select('Reference type','kind',['Actor','Character'],item?.kind||'Actor')+
  input('Actor or character name','name',52,true)+input('Film or series','film',55,true)+input('Played by (for characters)','performer',42)+
  input('Role in your film','role',28)+input('What to borrow from this reference','note',86)+
  '<label>Reference photo (optional)<input type="file" name="photo" accept="image/png,image/jpeg,image/webp,image/gif"></label>'+
  (item?.image?'<label class="remove-reference-photo"><span><input type="checkbox" name="clearPhoto"> Remove the current photo</span></label>':'')+
  (needsSlide?'<p>A new casting reference slide will be added.</p>':'');
 formBox(item?'Edit reference':'Add a casting reference',content,item?'Save':'Add reference',async f=>{
  const name=f.name.trim(),film=f.film.trim();
  if(!name||!film){live('Enter a name and a film.');return;}
  let photo=f.clearPhoto?'':item?.image||'';
  try{if(f.photo?.size)photo=await referencePhoto(f.photo);}catch(e){live(e.message);return;}
  const entry={id:item?.id||id(),kind:f.kind,name,film,performer:f.kind==='Character'?f.performer.trim():'',role:f.role.trim(),note:f.note.trim(),image:photo};
  change(()=>{
   let s=target;
   if(needsSlide){s=makeReferenceSlide();data.slides.splice(data.slides.indexOf(active)+1,0,s);}
   if(item)Object.assign(item,entry);else (s.references||=[]).push(entry);
   slideId=s.id;
  });
 },item?btn('trash','delete-reference','Remove reference','mini','type="button" data-id="'+item.id+'"'):'');
}
function presentation(n){
 presentIndex=(n+data.slides.length)%data.slides.length;
 modal(slideHTML(data.slides[presentIndex])+'<div class="deck-controls"><div class="deck-control-group">'+btn(null,'prev-slide','Previous')+btn(null,'next-slide','Next')+'</div><span class="muted">'+(presentIndex+1)+' / '+data.slides.length+'</span>'+iconBtn('close','close','Close presentation')+'</div>',true);
}
function opts(list,value){return list.map(a=>'<option '+(a===value?'selected':'')+' value="'+esc(a)+'">'+esc(a)+'</option>').join('');}
function field(label,name,value='',type='text',required=false){
 const req=required?' required':'';
 return '<label>'+esc(label)+(type==='textarea'?'<textarea name="'+name+'" rows="4"'+req+'>'+esc(value)+'</textarea>':'<input type="'+type+'" name="'+name+'" value="'+esc(value)+'"'+req+'>')+'</label>';
}
function select(label,name,options,value){return '<label>'+esc(label)+'<select name="'+name+'">'+opts(options,value)+'</select></label>';}
function sceneSelect(value){return '<label>Scene<select name="scene">'+data.scenes.map(s=>'<option value="'+s.id+'" '+(s.id===value?'selected':'')+'>'+sceneNumber(s.id)+'</option>').join('')+'</select></label>';}
const dialog=$('#dialog');
function modal(html,present=false){
 dialog.className=present?'present':'';
 dialog.removeAttribute('aria-label');
 dialog.innerHTML=html;if(!dialog.open)dialog.showModal();
}
function modalBox(title,content){
 modal('<div class="dialog-shell"><div class="dialog-head"><h2>'+esc(title)+'</h2>'+iconBtn('close','close','Close')+'</div>'+content+'</div>');
}
let submitHandler=null;
function formBox(title,body,submit='Save',callback,extra=''){
 submitHandler=callback;
 modalBox(title,'<form class="form" id="active-form">'+body+'<div class="dialog-actions">'+extra+btn(null,'close','Cancel','outline-button','type="button"')+'<button class="primary" type="submit">'+submit+'</button></div></form>');
}
dialog.addEventListener('submit',e=>{
 if(e.target.id!=='active-form')return;
 e.preventDefault();
 const f=Object.fromEntries(new FormData(e.target));
 dialog.close();
 submitHandler?.(f);
});
function findScript(q){
 const trimmed=q.toLowerCase().trim();
 if(!trimmed)return [];
 return data.scenes.flatMap(s=>[{text:s.slug,id:'heading-'+s.id},...s.body].filter(l=>l.text.toLowerCase().includes(trimmed)).map(l=>({s,l}))).slice(0,30);
}
function renderSearch(q){
 const hits=findScript(q);
 $('#search-results').innerHTML=hits.length?hits.map(({s,l})=>'<button class="search-result" data-action="result" data-id="'+s.id+'" data-line="'+l.id+'">'+esc(l.text.slice(0,150))+'<small>'+esc(sceneLabel(s.id))+'</small></button>').join(''):'<div class="empty">'+(q.trim()?'No matching lines.':'Search scene headings, action or dialogue.')+'</div>';
}
function scrollScene(sid,lineId){
 selected=sid;
 selectedLine=lineId||'heading-'+sid;
 syncFormatKeys(lineId?document.querySelector('[data-line="'+CSS.escape(lineId)+'"]')?.dataset.type||'scene':'scene');
 if(screenplayEditorOpen()){
  const node=lineId?document.querySelector('[data-line="'+CSS.escape(lineId)+'"]'):$('#scene-'+CSS.escape(sid));
  node?.scrollIntoView({block:'start',behavior:reducedMotion.matches?'instant':'smooth'});
  document.querySelectorAll('.match,.scene-jump').forEach(n=>n.classList.remove('match','scene-jump'));
  const highlight=lineId?'match':'scene-jump';
  node?.classList.add(highlight);
  setTimeout(()=>node?.classList.remove(highlight),1800);
 }
 highlightNavigatorScene();renderInspector();
}
function openSceneDetails(sceneId){
 const scene=find(data.scenes,sceneId);
 if(!scene)return;
 selected=scene.id;selectedLine='heading-'+scene.id;
 highlightNavigatorScene();renderInspector();
 const original=Number.isInteger(scene.sourcePage)?' · Source page '+scene.sourcePage:'';
 const index=sceneIndex(scene.id);
 const key='data-id="'+esc(scene.id)+'"';
 const details=scene.body.filter(block=>block.text.trim()).map(block=>'<div class="read-line '+esc(block.type)+'">'+esc(block.text)+'</div>').join('');
 const tags=scene.tags.map(tag=>'<span class="pill" title="'+esc(tag.kind)+'">'+esc(tag.name)+'</span>').join(' ');
 const notes=scene.notes?'<p class="scene-detail-note">'+esc(scene.notes)+'</p>':'';
 const shots=data.shots.filter(shot=>shot.scene===scene.id).sort(sortShotNumbers);
 const production=shots.length?'<details class="scene-detail-shots"><summary>'+shots.length+' '+(shots.length===1?'shot':'shots')+'</summary><ul>'+
  shots.map(shot=>'<li>'+shotBadge(shot.size)+' '+esc(shot.description)+'</li>').join('')+'</ul></details>':'';
 const nav=(label,offset,icon)=>btn(icon,'scene-detail',label,'mini',data.scenes[index+offset]?'data-id="'+esc(data.scenes[index+offset].id)+'"':'disabled');
 modalBox(scene.slug||'Untitled scene','<div class="scene-detail-body"><p class="scene-detail-meta">Scene '+(index+1)+original+'</p>'+
  (scene.synopsis?'<p class="scene-detail-synopsis">'+esc(scene.synopsis)+'</p>':'')+
  (tags?'<div class="inspect-meta">'+tags+'</div>':'')+notes+production+
  '<section class="scene-detail-script" aria-label="Scene text">'+(details||'<p class="empty">This scene has no lines yet.</p>')+'</section></div>'+
  '<div class="scene-detail-actions">'+nav('Previous scene',-1,'arrowUp')+nav('Next scene',1,'arrowDown')+
  btn('file','open-script','Open in screenplay','primary',key)+'</div>');
 dialog.classList.add('scene-details-dialog');
 dialog.setAttribute('aria-label','Scene '+(index+1)+' details');
 dialog.querySelector('.dialog-head h2')?.setAttribute('tabindex','-1');
 dialog.querySelector('.dialog-head h2')?.focus();
}
function projectSettings(){
 const key='type="button" data-id="'+esc(data.projectId)+'"';
 const source=localRealDemos.find(project=>project.projectId===data.projectId)?.source;
 const sourceLink=source?.file?'<a class="outline-button project-source" href="scene://writing-room/demo-source/'+esc(source.file)+'" target="_blank" rel="noopener">Original PDF</a>':'';
 const art='<div class="settings-art">'+projectArtwork(data)+'<div class="settings-art-actions">'+
  (data.realDemo?sourceLink:btn('image','title-card',data.titleCard?'Change title card':'Add title card','outline-button',key))+'</div></div>';
 const count=data.scenes.length;
 const info='<p class="project-settings-meta">'+esc(data.draft)+' · '+count+' '+(count===1?'scene':'scenes')+
  (source?.pages?' · '+source.pages+' original PDF pages':'')+(data.realDemo?' · Protected demo':'')+'</p>';
 const remove=data.realDemo?'':btn('trash','delete-project','Delete project','mini settings-delete',key);
 const advanced='<details class="beat-details"><summary>More project settings</summary>'+field('Draft label','draft',data.draft)+
  field('Logline','logline',data.logline,'textarea')+select('Budget currency','currency',currencies,data.currency)+'</details>';
 formBox('Project settings',art+field('Title','title',data.title,'text',true)+field('Written by','author',data.author)+info+advanced,'Save changes',f=>{change(()=>Object.assign(data,f));live('Project settings updated','success');},remove);
}
function titleCardDialog(project){
 const input='<label>Title card PNG<input type="file" name="image" accept="image/png" required></label>';
 formBox('Title card for '+project.title,input,'Save title card',async f=>{
  const file=f.image;
  if(file.type!=='image/png'||file.size>15_000_000){live('Choose a PNG under 15 MB.');return;}
  const url=URL.createObjectURL(file);
  try{
   const image=new Image();image.src=url;await image.decode();
   const scale=Math.min(1,1000/Math.max(image.width,image.height));
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   const card=canvas.toDataURL('image/png');
   if(card.length>1_400_000){live('This PNG is too large to store as a title card.');return;}
   project.titleCard=card;save(true);render();live('Title card saved');
  }catch{live('This PNG could not be read.');}finally{URL.revokeObjectURL(url);}
 },project.titleCard?btn('trash','remove-title-card','Remove title card','mini','type="button" data-id="'+esc(project.projectId)+'"'):'');
}
function workspaceSnapshot(){
 return {view,tab:sub,selected,slideId,inspect,filter,deskSection,zoom,inspectorHidden,focusMode,
  collapsedBars:[...collapsedBars],
  theme:document.documentElement.dataset.theme,pageColor:document.documentElement.dataset.pageColor,paperBrightness,
  navigatorWidth:parseInt(resizeShell.style.getPropertyValue('--navigator-width'),10)||null,
  inspectorWidth:parseInt(resizeShell.style.getPropertyValue('--inspector-width'),10)||null};
}
function restoreWorkspace(snapshot){
 const settings=snapshot||{};
 collapsedBars=snapshot?readLayout(settings.collapsedBars):deviceLayout();
 previousBars=null;
 applyTheme((settings.theme??localStorage.getItem('scene.theme'))==='dark');
 setPageColor(settings.pageColor??(localStorage.getItem('scene.page-color')||(localStorage.getItem('scene.white-page')==='true'?'White':'App theme')));
 applyPaperBrightness(settings.paperBrightness??localStorage.getItem('scene.paper-brightness'));
 for(const pane of ['navigator','inspector']){
  const width=settings[pane+'Width']??Number(localStorage.getItem('scene.pane-width.'+pane));
  const min=pane==='navigator'?66:193,max=pane==='navigator'?365:410;
  if(Number.isFinite(width)&&width>=min&&width<=max)resizeShell.style.setProperty('--'+pane+'-width',width+'px');
  else resizeShell.style.removeProperty('--'+pane+'-width');
 }
 inspect=['Overview','Shots','Notes'].includes(settings.inspect)?settings.inspect:'Overview';
 zoom=Number.isFinite(settings.zoom)?Math.max(75,Math.min(145,settings.zoom)):100;
 inspectorHidden=settings.inspectorHidden===true;focusMode=settings.focusMode===true;
 deskSection=Object.hasOwn(deskSections,settings.deskSection)?settings.deskSection:'Stripboard';
 if(snapshot){selected=settings.selected;slideId=settings.slideId;filter=data.scenes.some(scene=>scene.id===settings.filter)?settings.filter:'All scenes';}
}
function applyLayout(){
 const active=view==='home'?[]:collapsedBars;
 const app=$('.app');
 for(const key of Object.keys(layoutLabels))app.classList.toggle('hide-'+key,active.includes(key));
 $('.layout-recovery').hidden=!active.includes('top');
 for(const [key,selector] of Object.entries({top:'.topbar',rail:'.rail',tabs:'.workspace-head',toolbar:'.screenplay-toolbar',navigator:'.navigator',inspector:'.inspector',status:'.statusbar',paper:'.paper-top'})){
  const section=$(selector);
  if(section)section.inert=active.includes(key);
 }
}
function setLayout(value){
 collapsedBars=readLayout(value);
 if(data?.sharedWorkspace)save(true);
 else localStorage.setItem('scene.layout',JSON.stringify(collapsedBars));
 applyLayout();
}
function layoutDialog(){
 const choices=Object.entries(layoutLabels).map(([key,label])=>
  '<label><input type="checkbox" data-layout-bar="'+key+'" '+(collapsedBars.includes(key)?'':'checked')+'> '+label+'</label>').join('');
 modalBox('Workspace layout','<div class="layout-choices">'+choices+'</div><div class="dialog-actions">'+
  btn(null,'layout-all','Show all','outline-button')+btn(null,'layout-paper','Page only','outline-button')+
  btn(null,'close','Done','primary')+'</div>');
}
function toggleQuietLayout(){
 if(collapsedBars.length===Object.keys(layoutLabels).length){
  setLayout(previousBars||[]);previousBars=null;
 }else{
  previousBars=[...collapsedBars];
  setLayout(Object.keys(layoutLabels));
 }
}
function selectProject(next){
 const fromLibrary=view==='home';
 const previous=data, previousLibrary=library;
 if(!fromLibrary&&data?.sharedWorkspace)save(true);
 if(next.projectId!==data?.projectId){
 library=library.filter(p=>p.projectId!==data?.projectId&&p.projectId!==next.projectId);
 if(data)library.unshift(data);
 data=normaliseProject(next);
 undoStack=[];redoStack=[];search='';filter='All scenes';selectedLine=null;
 selected=data.scenes[0].id;slideId=data.slides[0].id;
 }else if(fromLibrary){selectedLine=null;}
 const snapshot=data.sharedWorkspace;
 const destination=snapshot&&Object.hasOwn(projectTabs,snapshot.view)?snapshot.view:'write';
 const savedTab=snapshot?.tab==='Beat sheet'&&destination==='board'?beatSheetTab:snapshot?.tab;
 const tab=projectTabs[destination].includes(savedTab)?savedTab:undefined;
 restoreWorkspace(snapshot);
 if(!save(true,false)){
  data=previous;library=previousLibrary;restoreWorkspace(view==='home'?null:data?.sharedWorkspace);save(true,false);render();
  live('There is not enough local storage to open this project.');return false;
 }
 if(fromLibrary)window.history.pushState(null,'',location.pathname+location.search+'#'+(destination==='deck'?'pitch':destination));
 switchView(destination,tab);
 if(destination==='write'&&sub==='Screenplay'&&snapshot?.selected)scrollScene(selected);
 return true;
}
function confirmDeleteProject(project){
 if(project.realDemo)return;
 formBox('Delete project?','<p>Permanently delete <strong>'+esc(project.title)+'</strong> and all its drafts, title art, and production notes from this device?</p>','Delete project',()=>{
  const remaining=library.filter(p=>p.projectId!==project.projectId);
  const isActive=data?.projectId===project.projectId;
  try{
   if(remaining.length!==library.length)localStorage.setItem(libraryKey,JSON.stringify(remaining));
   if(isActive)localStorage.setItem(key,'null');
  }catch{
   live('Could not delete the project from local storage.');
   return;
  }
  library=remaining;
  if(isActive){
   clearTimeout(dirtyTimer);
   data=null;
   undoStack=[];redoStack=[];selectedLine=null;
  }
  if(isActive)openLibrary();else render();
  $('[data-action="new-project"]')?.focus();
  live('Project deleted');
 });
}
function createScene(f){
 const s=scene(id(),f.slug.trim().toUpperCase(),f.synopsis,f.status,[['action','']]);
 change(()=>{data.scenes.push(s);selected=s.id;});
 if(view==='write'&&sub==='Screenplay'){scrollScene(selected);document.querySelector('#scene-'+CSS.escape(selected)+' .line.action')?.focus();}
}
function sceneDialog(s){
 const body=field('Scene heading','slug',s?.slug||'','text',true)+field('Synopsis','synopsis',s?.synopsis||'','textarea')+select('Stage','status',statuses,s?.status||'Outlined');
 formBox(s?'Edit scene':'New scene',body,s?'Save':'Add scene',f=>{
  if(s)change(()=>{s.slug=f.slug.trim().toUpperCase();s.synopsis=f.synopsis;s.status=f.status;});
  else createScene(f);
  live(s?'Scene updated':'Scene added','success');
 },s&&data.scenes.length>1?btn('trash','delete-scene','Delete','mini','type="button" data-id="'+s.id+'"'):'');
}
function entityDialog(kind,obj,values=obj,error=''){
 const isTag=kind==='tag', isShot=kind==='shot', isDay=kind==='day';
 const s=getScene();
 const array=isTag?s.tags:isShot?data.shots:data.schedule;
 const title=isTag?'breakdown item':isShot?'shot':'shoot block';
 let body;
 if(isTag)body=(!obj?sceneSelect(selected):'')+select('Department','kind',['Cast','Prop','Location','Equipment','Wardrobe','Makeup','SFX','Sound','Set dressing','Vehicle','Other'],obj?.kind||'Cast')+field('Item','name',obj?.name||'','text',true);
 else if(isShot){
  const type=values?.size||'Wide / long';
  const options=Array.from(new Set([...Object.keys(shotTypes),type]));
  body=(error?'<p class="form-error" role="alert">'+esc(error)+'</p>':'')+
   '<div class="shot-fields">'+sceneSelect(values?.scene||selected)+
   '<label>Shot number<input name="number" maxlength="16" placeholder="Auto" value="'+esc(values?.number||'')+'"></label>'+
   select('Shot type','size',options,type)+field('Movement','move',values?.move??'Static')+'</div>'+
   field('Equipment','equipment',values?.equipment||'')+field('Description','description',values?.description||'','textarea',true);
 }
 else if(isDay)body=sceneSelect(obj?.scene||selected)+field('Date','date',obj?.date||'','date')+field('Call time','call',obj?.call||'07:00','time')+field('Location','location',obj?.location||'','text',true);
 formBox((obj?'Edit ':'Add ')+title,body,obj?'Save':'Add',f=>{
  if(isShot){
   const used=new Set(data.shots.filter(shot=>shot!==obj&&shot.scene===f.scene).map(shot=>shotNumberKey(shot.number)));
   f.number=f.number.trim()||availableShotNumber(used);
   if(used.has(shotNumberKey(f.number))){
    entityDialog(kind,obj,f,'That shot number already exists in scene '+sceneNumber(f.scene)+'.');
    return;
   }
  }
  change(()=>{
   if(obj)Object.assign(obj,f);
   else if(isTag){const dest=find(data.scenes,f.scene)||s;selected=dest.id;dest.tags.push({id:id(),kind:f.kind,name:f.name});}
   else array.push({id:id(),...(isShot?{done:false}:{}),...f});
  });
 },obj?btn('trash','delete-entity','Delete','mini','type="button" data-kind="'+kind+'" data-id="'+obj.id+'"'):'');
}
function budgetDialog(obj){
 const numeric=(label,name,v)=>'<label>'+label+'<input type="number" min="0" max="999999999" step="0.01" name="'+name+'" required value="'+esc(v)+'"></label>';
 const body=select('Department','department',['Development','Cast','Crew','Locations','Camera','Sound','Art','Transport','Post-production','Other'],obj?.department||'Crew')+field('Expense','name',obj?.name||'','text',true)+numeric('Quantity','quantity',obj?.quantity??1)+numeric('Rate ('+data.currency+')','rate',obj?.rate??0);
 formBox(obj?'Edit expense':'Add expense',body,'Save',f=>change(()=>{
  const entry={...f,quantity:Number(f.quantity),rate:Number(f.rate)};
  if(obj)Object.assign(obj,entry);else data.budget.push({id:id(),...entry});
 }),obj?btn('trash','delete-entity','Delete','mini','type="button" data-kind="budget" data-id="'+obj.id+'"'):'');
}
function budgetCsvText(){
 const cell=(value)=>{
  const s=String(value);
  return '"'+(/^[=+\-@\t\r]/.test(s)?"'":"")+s.replace(/"/g,'""')+'"';
 };
 const rows=[['Department','Expense','Quantity','Rate','Amount','Currency'],...data.budget.map(b=>[b.department,b.name,b.quantity,b.rate,(b.quantity*b.rate).toFixed(2),data.currency])];
 return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n');
}
function budgetCSV(){
 download(filename()+'-budget.csv',budgetCsvText(),'text/csv;charset=utf-8');
}
function download(name,content,type){
 const href=URL.createObjectURL(new Blob([content],{type}));
 const a=document.createElement('a');a.href=href;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(href),1500);
 live('Download ready');
}
const filename=()=>data.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'scene';
function fountain(){
 const b=data.scenes.map(s=>'.'+s.slug+'\n\n'+s.body.map((l,i)=>{
  const prefix=l.type==='character'?'@':l.type==='transition'?'>':['subheading','montage','series'].includes(l.type)?'!':'';
  const text=l.type==='paren'?'('+l.text.replace(/^\(|\)$/g,'')+')':l.text;
  const next=s.body[i+1];
  return prefix+text+(['character','paren','dialogue'].includes(l.type)&&['paren','dialogue'].includes(next?.type)?'\n':'\n\n');
 }).join('').trimEnd()).join('\n\n');
 return 'Title: '+data.title+'\nAuthor: '+data.author+'\nDraft date: '+data.draft+'\n\n'+b+'\n';
}
function parseFountain(content){
 const lines=content.replace(/^\uFEFF/,'').replace(/\r/g,'').split('\n');
 const meta={}; let i=0;
 while(i<lines.length&&/^(Title|Author|Authors|Draft date|Credit|Contact):/i.test(lines[i])){
  const [k,...v]=lines[i++].split(':');meta[k.toLowerCase()]=v.join(':').trim();
 }
 let current=null, dialogue=false;const scenes=[];
 function create(heading){current=scene(id(),heading,'','Draft',[]);scenes.push(current);dialogue=false;}
 for(;i<lines.length;i++){
  const raw=lines[i].trim();if(!raw){dialogue=false;continue;}
  if(/^\.(?!\.)/.test(raw)||/^(INT\.?[ /-]*EXT\.?|I\/E\.?|INT\.|EXT\.|EST\.)\s/i.test(raw)){create(raw.replace(/^\./,'').toUpperCase());continue;}
  if(!current)create('INT. UNTITLED - DAY');
  const char=raw.startsWith('@')||(!dialogue&&/^[A-Z][A-Z0-9 .’'()_-]{1,38}$/.test(raw)&&Boolean(lines[i+1]?.trim()));
  let kind='action', str=raw;
  const forcedAction=raw.startsWith('!');
  const plain=forcedAction?raw.slice(1):raw;
  if(!dialogue&&/^(?:(?:END|BEGIN)\s+)?MONTAGE\b/i.test(plain)&&plain===plain.toUpperCase()){kind='montage';str=plain;}
  else if(!dialogue&&/^SERIES OF SHOTS\b/i.test(plain)&&plain===plain.toUpperCase()){kind='series';str=plain;}
  else if(forcedAction){kind=/^[A-Z][A-Z0-9 .’'()_–—:-]{1,58}$/.test(plain)?'subheading':'action';str=plain;dialogue=false;}
  else if(raw.startsWith('>')||/^.* TO:$/.test(raw)){kind='transition';str=raw.replace(/^>/,'').trim();dialogue=false;}
  else if(char){kind='character';str=raw.replace(/^@/,'');dialogue=true;}
  else if(dialogue){kind=raw.startsWith('(')&&raw.endsWith(')')?'paren':'dialogue';}
  current.body.push(freshLine(kind,str));
 }
 return {meta,scenes};
}
function printScript(){
 printScreenplayLayout();
}
function pitchHtml(){
 const css=Array.from(document.styleSheets).flatMap(sheet=>{
  try{return Array.from(sheet.cssRules,rule=>rule.cssText);}catch{return [];}
 }).join('\n');
 return '<!doctype html><html lang="en"><meta charset="utf-8"><title>'+esc(data.title)+' — Pitch deck</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'\nmain{padding:20px;max-width:1240px;margin:auto}.slide{margin:0 0 20px;break-inside:avoid}@page{size:landscape;margin:0}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}main{padding:0;max-width:none}.slide{margin:0;box-shadow:none;break-after:page}.slide:last-child{break-after:auto}}</style><main>'+data.slides.map(slideHTML).join('')+'</main></html>';
}
function deckExport(){
 download(filename()+'-pitch.html',pitchHtml(),'text/html;charset=utf-8');
}
function exportProject(button){
 if(button.disabled)return;
 save(true);
 button.disabled=true;button.classList.add('is-busy');button.setAttribute('aria-busy','true');
 const label=button.querySelector('span');if(label)label.textContent='Packing ZIP…';
 const project={...data,sharedWorkspace:workspaceSnapshot()}, name=filename(), extras={pitch:pitchHtml(),budget:budgetCsvText(),fountain:fountain(),notes:projectNotesHtml(data)};
 setTimeout(()=>{
  try{download(name+'-project.zip',SceneProjectExport.bundle(project,extras),'application/zip');live('Project ZIP ready','success');}
  catch(error){console.error('Project export failed',error);live('Could not export this project.','error');}
  finally{button.disabled=false;button.classList.remove('is-busy');button.removeAttribute('aria-busy');if(label)label.textContent='Export project';}
 },20);
}
function exportModal(){
 const options=[['file','fountain','Screenplay · Fountain','Editable plain-text screenplay'],['file','script-pdf','Screenplay · PDF','Download the formatted screenplay'],['file','plain-script-pdf','Screenplay · Plain PDF','Text-only cover for submission'],['deck','print-deck','Pitch deck · Print / PDF','Print slides in landscape'],['deck','deck-export','Pitch deck · HTML','Open your slides offline'],['download','json','Project backup · JSON','Save screenplay, production and slides together'],['upload','import','Import Fountain','Load a screenplay from a text file'],['upload','restore-json','Restore project backup','Load a SCENE project JSON']];
 modalBox('Import & export','<div class="form"><div class="option-list">'+options.map(([i,a,t,n])=>'<button class="option-button" data-action="'+a+'">'+ic(i)+'<span><strong>'+t+'</strong><small>'+n+'</small></span></button>').join('')+'</div></div>');
}
function closeModal(){if(dialog.open)dialog.close();}
function padScenes(s){return { ...s, notes:s.notes||'', tags:Array.isArray(s.tags)?s.tags:[], body:Array.isArray(s.body)?s.body:[] };}
function validBackup(p){
 const list=(items,pred)=>Array.isArray(items)&&items.every(pred);
 const token=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x);
 const named=(o,keys)=>o&&token(o.id)&&keys.every(k=>typeof o[k]==='string');
 const scenes=items=>list(items,s=>named(s,['slug','synopsis','notes'])&&statuses.includes(s.status)&&list(s.body,l=>named(l,['text'])&&Object.hasOwn(types,l.type)&&l.type!=='scene')&&list(s.tags,t=>named(t,['kind','name'])));
 const work=d=>d.scenes?.length&&scenes(d.scenes)&&validStoryMap(d.storyMap)&&
  list(d.shots,a=>named(a,['size','move','description'])&&token(a.scene)&&['number','equipment'].every(k=>a[k]===undefined||typeof a[k]==='string'))&&
  list(d.schedule,x=>named(x,['date','call','location'])&&token(x.scene))&&
  list(d.revisions,r=>named(r,['title','date'])&&r.scenes?.length&&scenes(r.scenes));
 const history=p?.draftHistory;
 return p&&typeof p.title==='string'&&typeof p.author==='string'&&typeof p.draft==='string'&&typeof p.logline==='string'&&
  work(p)&&validTitlePage(p.titlePage)&&validFinalScript(p.finalScript)&&validProductionDesk(p.productionDesk)&&(!history||(token(history.current?.id)&&list(history.archived,d=>named(d,['title'])&&work(d))))&&
  p.slides?.length&&list(p.slides,s=>named(s,['type','kicker','title','copy','image'])&&Object.hasOwn(themes,s.theme)&&['cover','split','quote','references'].includes(s.layout)&&
   (s.references===undefined||(s.references.length<=4&&list(s.references,r=>named(r,['kind','name','film','performer','role','note','image'])&&['Actor','Character'].includes(r.kind)))))&&
  list(p.characters,c=>named(c,['name','role','bio'])&&validCharacterDetails(c))&&list(p.notes,n=>named(n,['title','text'])&&validNoteBlocks(n))&&
  (p.budget===undefined||list(p.budget,b=>named(b,['department','name'])&&Number.isFinite(b.quantity)&&Number.isFinite(b.rate)&&b.quantity>=0&&b.rate>=0));
}
function startImport(backup=false,realDemo=false){closeModal();const input=$('#import-file');input.accept=backup?'.json,.zip':'.fountain,.txt';input.dataset.mode=realDemo?'real-demo':backup?'json':'fountain';input.click();}
$('#import-file').addEventListener('change',async e=>{
 const f=e.target.files[0]; if(!f)return;
 const mode=e.target.dataset.mode;e.target.value='';
 const zipped=/\.zip$/i.test(f.name);
 if(f.size>(zipped?50_000_000:8_000_000)){live('The import file is too large.');return;}
 let raw;
 try{raw=zipped?SceneProjectExport.readBackupZip(await f.arrayBuffer()):await f.text();}
 catch(error){live(error.message);return;}
 if(mode==='json'||mode==='real-demo'){
  try{
   const backup=JSON.parse(raw);
   if(!validBackup(backup))throw Error();
   if(mode==='real-demo'){
    formBox('Add a reference demo?', '<p>Add <strong>'+esc(backup.title)+'</strong> to REAL DEMOS as a protected project.</p>', 'Add demo',()=>{
     const project=normaliseProject({...backup,projectId:id(),demo:false,realDemo:true});
     library.unshift(project);
     if(save(true)){showRealDemos=true;render();live('Reference demo added');}else library.shift();
    });
 }else formBox('Import project?', '<p>Open <strong>'+esc(backup.title)+'</strong> as a separate editable copy.</p>', 'Import project',()=>{if(selectProject({...backup,projectId:id(),demo:false,realDemo:false}))live('Project imported');});
  }catch{live('Choose a SCENE project ZIP or JSON backup.');}
 }else{
  const {meta,scenes}=parseFountain(raw);if(!scenes.length){live('No screenplay text found.');return;}
  formBox('Import screenplay','<p>Replace this project’s screenplay and its scene-linked production entries with '+scenes.length+' imported scenes.</p>', 'Import',()=>{change(()=>{data.scenes=scenes.map(padScenes);data.shots=[];data.schedule=[];if(meta.title)data.title=meta.title;if(meta.author||meta.authors)data.author=meta.author||meta.authors;if(meta['draft date'])data.draft=meta['draft date'];selected=scenes[0].id;},false);switchView('write');live('Screenplay imported');});
 }
});
function focusLine(lid,atEnd=true){
 const node=document.querySelector('[data-line="'+CSS.escape(lid)+'"]');if(!node)return;
 node.focus();const range=document.createRange();range.selectNodeContents(node);range.collapse(!atEnd);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
}
function setLineType(type){
 const node=document.querySelector('[data-line="'+CSS.escape(selectedLine||'heading-'+selected)+'"]');
 const s=node&&data.scenes.find(x=>x.id===node.dataset.scene);if(!s)return;
 if(node.dataset.type==='scene'){
  if(type==='scene'){focusLine(node.dataset.line);return;}
  const first=s.body[0];
  if(first&&!first.text)change(()=>{first.type=type;first.text=formatBlockText(type,'');});
  else{
   const next=freshLine(type,formatBlockText(type,''));
   change(()=>s.body.unshift(next));
  }
  focusLine(s.body[0].id,Boolean(s.body[0].text));
  return;
 }
 const l=s.body.find(x=>x.id===selectedLine);if(!l)return;
 if(l.type===type){focusLine(l.id);return;}
 if(type==='scene'){
  const tail=s.body.slice(s.body.indexOf(l)+1);
  const created=scene(id(),l.text.toUpperCase()||'INT. NEW LOCATION - DAY','','Draft',[]);
  created.body=tail.length?tail:[freshLine()];
  change(()=>{s.body.splice(s.body.indexOf(l));data.scenes.splice(sceneIndex(s.id)+1,0,created);selected=created.id;});
  focusLine('heading-'+created.id);return;
 }
 change(()=>{l.type=type;l.text=formatBlockText(type,l.text);});
 focusLine(l.id);
}
function moveScene(s,delta){
 const a=sceneIndex(s.id),b=a+delta;if(b<0||b>=data.scenes.length)return;
 change(()=>{[data.scenes[a],data.scenes[b]]=[data.scenes[b],data.scenes[a]];selected=s.id;});scrollScene(s.id);
}
function removeScene(s){
 change(()=>{
  data.scenes=data.scenes.filter(x=>x.id!==s.id);
  data.shots=data.shots.filter(a=>a.scene!==s.id);
  data.schedule=data.schedule.filter(a=>a.scene!==s.id);
  for(const entry of data.storyMap.beatSheet?.entries||[])if(entry.scene===s.id)entry.scene='';
  if(filter===s.id)filter='All scenes';
 });live('Scene deleted');
}
function splitSelection(node,e,s){
 const sel=window.getSelection();let offset=node.textContent.length;
 if(sel.rangeCount&&node.contains(sel.anchorNode)){
  const ran=sel.getRangeAt(0),before=ran.cloneRange();before.selectNodeContents(node);before.setEnd(ran.startContainer,ran.startOffset);offset=before.toString().length;
 }
 const i=s.body.findIndex(l=>l.id===node.dataset.line);
 const type=node.dataset.type;
 const next=e.shiftKey?type:(type==='character'||type==='paren'?'dialogue':'action');
 const text=node.textContent;
 const l=freshLine(next,i===-1?'':text.slice(offset));
 change(()=>{
  if(i>=0)s.body[i].text=text.slice(0,offset);
  s.body.splice(i+1,0,l);
 });
 focusLine(l.id,false);
}
const resizeShell = $('.shell');
for (const grip of resizeShell.querySelectorAll('.pane-grip')) {
 const pane = document.getElementById(grip.dataset.pane);
 const property = '--' + pane.id + '-width';
 const storageKey = 'scene.pane-width.' + pane.id;
 const isNavigator = pane.id === 'navigator';
 const minimum = isNavigator ? 66 : 193;
 const direction = isNavigator ? 1 : -1;
 const maximum = () => Math.floor(Math.min(isNavigator ? 365 : 410, innerWidth * (isNavigator ? 0.29 : 0.30)));
 const stored = Number(localStorage.getItem(storageKey));
 if (stored >= minimum) resizeShell.style.setProperty(property, stored + 'px');
 const width = () => Math.round(pane.getBoundingClientRect().width);
 const setWidth = next => resizeShell.style.setProperty(property, Math.max(minimum, Math.min(maximum(), next)) + 'px');
 const rememberWidth = () => {if(!data?.sharedWorkspace)localStorage.setItem(storageKey,String(width()));};
 let drag;

 new ResizeObserver(() => {
  if (!width()) return;
  grip.setAttribute('aria-valuemin', minimum);
  grip.setAttribute('aria-valuemax', Math.max(maximum(), width()));
  grip.setAttribute('aria-valuenow', width());
 }).observe(pane);

 grip.addEventListener('pointerdown', event => {
  if (event.button !== 0 || drag) return;
  drag = { id: event.pointerId, start: event.clientX, width: width() };
  grip.setPointerCapture(event.pointerId);
  grip.classList.add('is-dragging');
  resizeShell.classList.add('is-resizing');
 });
 grip.addEventListener('pointermove', event => {
  if (drag?.id === event.pointerId) setWidth(drag.width + direction * (event.clientX - drag.start));
 });
 grip.addEventListener('lostpointercapture', event => {
  if (drag?.id !== event.pointerId) return;
  drag = null;
  grip.classList.remove('is-dragging');
  resizeShell.classList.remove('is-resizing');
  rememberWidth();
 });
 grip.addEventListener('keydown', event => {
  const sizes = { ArrowLeft: width() - direction * 16, ArrowRight: width() + direction * 16, Home: minimum, End: maximum() };
  if (!Object.hasOwn(sizes, event.key)) return;
  event.preventDefault();
  setWidth(sizes[event.key]);
  rememberWidth();
 });
}

document.addEventListener('contextmenu',e=>{
 const scene=e.target.closest('.scene-item');
 if(!scene)return;
 e.preventDefault();
 openSceneMenu(scene,e.clientX,e.clientY);
});
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#scene-menu'))closeSceneMenu();
 if(e.target.closest('.toolbar'))return;
 if(e.target.closest('[data-action]'))lastCapture=0;
});
window.addEventListener('resize',()=>closeSceneMenu());
document.addEventListener('focusin',e=>{
 const n=e.target.closest('.line');if(!n)return;
 selectedLine=n.dataset.line;lastCapture=0;
 if(selected!==n.dataset.scene){selected=n.dataset.scene;sceneList();renderInspector();}
 syncFormatKeys(n.dataset.type);
});
document.addEventListener('input',e=>{
 const n=e.target;
 if(n.id==='scene-register-search'){
  sceneRegister.search=n.value;sceneRegister.page=0;renderSceneRegister();return;
 }
 if(n.id==='cast-search'){
  const query=n.value.trim().toLowerCase();
  let matches=0;
  for(const card of document.querySelectorAll('[data-cast-search]')){
   card.hidden=!card.dataset.castSearch.includes(query);
   if(!card.hidden)matches++;
  }
  $('#cast-no-match').hidden=matches>0;
  return;
 }
 if(n.id==='paper-brightness'){
  applyPaperBrightness(n.value);
  if(!data?.sharedWorkspace)localStorage.setItem('scene.paper-brightness',String(paperBrightness));
  return;
 }
 if(n.id==='scene-search'){search=n.value;sceneList();return;}
 if(n.id==='global-search'){renderSearch(n.value);return;}
 if(n.id==='scene-notes'){if(!lastCapture){checkpoint();lastCapture=Date.now();}getScene().notes=n.value;save();return;}
 if(n.matches('.line')){
  if(Date.now()-lastCapture>900){checkpoint();lastCapture=Date.now();}
  const s=data.scenes.find(x=>x.id===n.dataset.scene);if(!s)return;
  if(n.dataset.type==='scene'){s.slug=n.textContent.toUpperCase();sceneList();pendingEdits=true;}
  else{const l=s.body.find(x=>x.id===n.dataset.line);if(!l)return;l.text=n.textContent;}
  save();stats();return;
 }
 if(n.dataset.slideField){
  if(Date.now()-lastCapture>850){checkpoint();lastCapture=Date.now();}
  getSlide()[n.dataset.slideField]=n.value;save();
  $('#slide-preview').innerHTML=slideHTML(getSlide());renderSlidesNav();return;
 }
});
document.addEventListener('focusout',e=>{
 if(e.target.matches('.line[data-type=scene]')&&pendingEdits){
  e.target.textContent=data.scenes.find(s=>s.id===e.target.dataset.scene)?.slug||'';
  renderInspector();pendingEdits=false;
 }
 const line=e.target.closest('.line[data-type="subheading"],.line[data-type="montage"],.line[data-type="series"]');
 const block=line&&find(find(data.scenes,line.dataset.scene)?.body||[],line.dataset.line);
 if(block?.text){
  const formatted=formatBlockText(block.type,block.text);
  if(block.text!==formatted){line.textContent=block.text=formatted;save();}
 }
});
document.addEventListener('change',async e=>{
 const n=e.target;
 if(n.dataset.registerStatus){updateRegisterStage(find(data.scenes,n.dataset.registerStatus),n.value);return;}
 if(n.dataset.layoutBar){
  const key=n.dataset.layoutBar;
  setLayout(n.checked?collapsedBars.filter(item=>item!==key):[...collapsedBars,key]);return;
 }
 if(n.id==='paper-color'){
  setPageColor(n.value);if(!data?.sharedWorkspace)localStorage.setItem('scene.page-color',n.value);return;
 }
 if(n.id==='production-filter'){filter=n.value;renderProduction();}
 if(n.dataset.shotCheck){const shot=data.shots.find(a=>a.id===n.dataset.shotCheck);if(shot)change(()=>shot.done=n.checked,false);}
 if(n.id==='slide-image'){
  const f=n.files[0];if(!f)return;
  if(!/^image\/(png|jpeg|webp|gif)$/.test(f.type)||f.size>1_500_000){n.value='';live('Choose a PNG, JPEG, WebP or GIF under 1.5 MB.');return;}
  const target=slideId;
  const reader=new FileReader();
  reader.onload=()=>change(()=>{const s=data.slides.find(x=>x.id===target);if(s)s.image=reader.result;});
  reader.readAsDataURL(f);
 }
});
document.addEventListener('paste',e=>{
 const node=e.target.closest('.line');if(!node)return;
 const plain=e.clipboardData.getData('text/plain');if(!plain.includes('\n'))return;
 e.preventDefault();const s=data.scenes.find(x=>x.id===node.dataset.scene);
 const lines=plain.replace(/\r/g,'').split('\n').filter(x=>x.trim()).map(x=>freshLine('action',x.trim()));
 if(!lines.length)return;
 const i=s.body.findIndex(x=>x.id===node.dataset.line);
 change(()=>s.body.splice(i+1,0,...lines));focusLine(lines.at(-1).id);
});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.code==='KeyL'&&view!=='home'&&!dialog.open){
  e.preventDefault();toggleQuietLayout();return;
 }
 const cmd=e.ctrlKey||e.metaKey;
 const scene=e.target.closest('.scene-item');
 if(scene&&(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))){
  e.preventDefault();
  const rect=scene.getBoundingClientRect();
  openSceneMenu(scene,rect.left,rect.bottom);
  return;
 }
 if(e.target.closest('#scene-menu')){
  if(e.key==='Escape'||e.key==='Tab'){
   if(e.key==='Escape')e.preventDefault();
   closeSceneMenu(true);
  }else if(['ArrowUp','ArrowDown','Home','End'].includes(e.key)){
   e.preventDefault();
   const items=Array.from($('#scene-menu').querySelectorAll('button:not(:disabled)'));
   const current=items.indexOf(e.target);
   const next=e.key==='Home'?0:e.key==='End'?items.length-1:(current+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
   items[next].focus();
  }
  return;
 }
 if(dialog.classList.contains('present')&&dialog.open){
  if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();presentation(presentIndex+1);}
  if(e.key==='ArrowLeft'){e.preventDefault();presentation(presentIndex-1);}
  return;
 }
 if(cmd&&e.key.toLowerCase()==='k'&&view!=='home'){e.preventDefault();$('[data-action="search"]').click();return;}
 if(cmd&&e.key.toLowerCase()==='s'){
  e.preventDefault();
  const editor=dialog.open&&dialog.querySelector('.note-editor,.story-form');
  if(editor)editor.requestSubmit();else if(save(true))live('Saved locally');
  return;
 }
 if(e.altKey&&!e.shiftKey&&!cmd&&!e.getModifierState('AltGraph')&&!dialog.open&&view==='write'&&sub==='Screenplay'&&/^(?:Digit|Numpad)[0-9]$/.test(e.code)){
  e.preventDefault();
  const shortcut=Number(e.code.slice(-1));
  if(shortcut===0)titlePageDialog();else setLineType(Object.keys(types)[shortcut-1]);
  return;
 }
 const node=e.target.closest('.line');
 if(cmd&&e.key.toLowerCase()==='z'&&(node||!dialog.open&&e.target.closest('.idea-viewport'))){e.preventDefault();editHistory(e.shiftKey?'redo':'undo');return;}
 if(!node)return;
 const s=data.scenes.find(x=>x.id===node.dataset.scene);
 if(e.key==='Enter'){e.preventDefault();splitSelection(node,e,s);}
 if(e.key==='Tab'&&!e.shiftKey&&node.dataset.type!=='scene'){e.preventDefault();setLineType(blockTypes[(blockTypes.indexOf(node.dataset.type)+1)%blockTypes.length]);}
 if(e.key==='Backspace'&&!node.textContent&&node.dataset.type!=='scene'){
  const i=s.body.findIndex(l=>l.id===node.dataset.line);
  if(i>=0){e.preventDefault();const prev=i>0?s.body[i-1].id:'heading-'+s.id;change(()=>s.body.splice(i,1));focusLine(prev);}
 }
});
document.addEventListener('dragstart',e=>{
 const card=e.target.closest('[data-drag],[data-slide-drag]');if(!card)return;
 dragged={scene:card.dataset.drag,slide:card.dataset.slideDrag};
 e.dataTransfer.setData('text/plain',dragged.scene||dragged.slide);e.dataTransfer.effectAllowed='move';
});
document.addEventListener('dragover',e=>{
 const target=e.target.closest('[data-lane],[data-slide-drag]');if(!target||!dragged)return;
 e.preventDefault();target.classList.add('over');
});
document.addEventListener('dragleave',e=>{e.target.closest('.over')?.classList.remove('over');});
document.addEventListener('dragend',()=>{dragged=null;document.querySelectorAll('.over').forEach(el=>el.classList.remove('over'));});
document.addEventListener('drop',e=>{
 const target=e.target.closest('[data-lane],[data-slide-drag]');if(!target||!dragged)return;
 e.preventDefault();target.classList.remove('over');
 if(dragged.scene&&target.dataset.lane){
  const s=data.scenes.find(x=>x.id===dragged.scene);
  updateRegisterStage(s,target.dataset.lane);
 }else if(dragged.slide&&target.dataset.slideDrag&&dragged.slide!==target.dataset.slideDrag){
  const from=data.slides.findIndex(x=>x.id===dragged.slide),to=data.slides.findIndex(x=>x.id===target.dataset.slideDrag);
  if(from>=0&&to>=0)change(()=>{const [s]=data.slides.splice(from,1);data.slides.splice(to,0,s);slideId=s.id;});
 }
 dragged=null;
});
function help(){
 const format=Object.values(types).map((label,i)=>['Alt / Option + '+(i+1),label]);
 format.push(['Alt / Option + 0','Open the title page editor.']);
 const groups=[
  ['Screenplay',[['Enter','Split the current line. After a character cue, create dialogue.'],['Shift + Enter','Split the current line and keep its format.'],['Tab','Cycle to the next line format.'],['Backspace','Remove an empty non-heading line and return to the previous line.'],['Ctrl / ⌘ + K','Find text across the screenplay.'],['Ctrl / ⌘ + S','Save now. Changes also autosave.'],['Ctrl / ⌘ + Z','Undo while writing.'],['Ctrl / ⌘ + Shift + Z','Redo while writing.']]],
  ['Script elements · Alt on Windows/Linux, Option on macOS',format],
  ['Panels and presentation',[['Ctrl / ⌘ + Shift + L','Hide or restore workspace controls.'],['Right-click / Shift + F10','Open the scene menu to expand or delete the focused scene.'],['← / →','Resize a focused divider. In presentation mode, move between slides.'],['Home / End','Move a focused divider to its minimum or maximum width.'],['Space','Advance to the next slide in presentation mode.'],['Esc','Close a menu or dialog, or exit presentation mode.']]],
  ['Idea board',[['Drag background','Pan around the board.'],['Arrow keys','Move a focused grip, resize handle, or arrow handle. Hold Shift for larger steps.'],['Ctrl / ⌘ + Z','Undo your last change while the board is focused.'],['Esc','Cancel the connection you are drawing.']]],
  ['Project commands',[['Drafts','Open a draft or branch it to create an editable copy.'],['Revisions','Save, restore or branch a screenplay snapshot.'],['Shots','View and edit the current scene’s shots beside the screenplay.'],['Produce → Shot list','Plan the same shots by scene, equipment and completion status.'],['Export project','Download deliverables and an editable project with its layout.'],['Projects → Import project','Open a SCENE ZIP or JSON backup as a separate project.'],['Dark mode / Light mode','Change the room’s appearance.']]]
 ];
 const content=groups.map(([title,rows],index)=>'<section class="help-group"><h3>'+esc(title)+'</h3><dl>'+rows.map(([command,meaning])=>'<div><dt>'+(index===3?'<b>'+esc(command)+'</b>':'<kbd class="kbd">'+esc(command)+'</kbd>')+'</dt><dd>'+esc(meaning)+'</dd></div>').join('')+'</dl></section>').join('');
 modalBox('Commands & shortcuts','<div class="help-guide">'+content+'</div>');
}
function newProject(){
 formBox('New project',field('Project title','title','','text',true)+field('Written by','author'),'Create',f=>{
  const s=scene(id(),'INT. NEW LOCATION - DAY','','Draft',[['action','']]);
  selectProject({projectId:id(),currency:data?.currency,budget:[],title:f.title,author:f.author,draft:'Draft 01',logline:'',scenes:[s],characters:[],shots:[],schedule:[],notes:[],revisions:[],slides:[{id:id(),type:'Cover',kicker:'A FEATURE FILM',title:f.title,copy:f.author?'Written by '+f.author:'',layout:'cover',theme:'Atlantic',image:''}]});
  live('Project created');
 });
}
const find=(arr,i)=>arr.find(x=>x.id===i);
function doAction(a,b){
 const i=b.dataset.id;
 switch(a){
 case 'home':openLibrary();break;
 case 'real-demos':showRealDemos=true;render();playWorkspaceEntrance();break;
 case 'import-real-demo':startImport(true,true);break;
 case 'restore-demo':{
  if([data,...library].some(p=>p?.demo))break;
  library.unshift(normaliseProject(sample()));
  if(save(true)){render();live('Demo project added');}else library.shift();
  break;
 }
 case 'story-map':handleStoryMapAction(b);break;
 case 'assemble-script':handleAssemblyAction(b);break;
 case 'desk':handleDeskAction(b);break;
 case 'layout':layoutDialog();break;
 case 'layout-all':setLayout([]);layoutDialog();break;
 case 'layout-paper':setLayout(Object.keys(layoutLabels));layoutDialog();break;
 case 'title-page':titlePageDialog();break;
 case 'hide-title-page':{
  closeModal();const {title,author,credit,contact,draft,art}=SceneProjectExport.titleDetails(data);
  change(()=>data.titlePage={title,author,credit,contact,draft,art,enabled:false});break;
 }
 case 'theme':{
  const dark=document.documentElement.dataset.theme!=='dark';
  if(view==='home'||!data?.sharedWorkspace)localStorage.setItem('scene.theme',dark?'dark':'light');applyTheme(dark);break;
 }
 case 'show-drafts':switchView('write','Drafts');break;
 case 'open-draft':if(SceneDrafts.open(data,i))afterDraftChange();else switchView('write');break;
 case 'branch-draft':branchDraftDialog(find(SceneDrafts.list(data),i));break;
 case 'draft-color':{
  const draft=find(SceneDrafts.list(data),i);
  if(draft)formBox('Draft revision',select('Paper color','color',SceneDrafts.colors,SceneDrafts.color(draft.colorIndex).name)+
   field('Revision date','date',draft.revisionDate,'date',true),
   'Save revision details',values=>change(()=>SceneDrafts.setRevision(data,i,values.color,values.date)));break;
 }
 case 'branch-revision':{const revision=find(data.revisions,i);if(revision)branchDraftDialog(SceneDrafts.list(data)[0],revision);break;}
 case 'open-library-project':{const p=libraryProjects().find(p=>p.projectId===i);if(p)selectProject(structuredClone(p));break;}
 case 'delete-project':{const p=libraryProjects().find(p=>p.projectId===i);if(p)confirmDeleteProject(p);break;}
 case 'title-card':{const p=libraryProjects().find(p=>p.projectId===i);if(p)titleCardDialog(p);break;}
 case 'remove-title-card':{const p=libraryProjects().find(p=>p.projectId===i);if(p){closeModal();delete p.titleCard;save(true);render();}break;}
 case 'view':switchView(b.dataset.view);$('.rail-button.active')?.focus({preventScroll:true});break;
 case 'format':setLineType(b.dataset.format);break;
 case 'tab':
  if(sub!==b.dataset.tab){sub=b.dataset.tab;render();playWorkspaceEntrance();$('.workspace-head .tab.active')?.focus({preventScroll:true});}
  break;
 case 'inspect':inspect=b.dataset.tab;renderInspector();$('.shot-panel-toggle')?.setAttribute('aria-pressed',String(inspect==='Shots'));break;
 case 'shot-panel':inspect='Shots';inspectorHidden=false;focusMode=false;inspectorOpen=true;navOpen=false;render();break;
 case 'show-production-shots':filter=selected;switchView('production','Shot list');break;
 case 'focus':focusMode=!focusMode;render();break;
 case 'inspector':if(matchMedia('(max-width: 990px)').matches){inspectorOpen=!inspectorOpen;navOpen=false;}else{inspectorHidden=!inspectorHidden;if(focusMode)focusMode=false;}render();break;
 case 'nav':navOpen=!navOpen;inspectorOpen=false;render();break;
 case 'scene':
  navOpen=false;$('.shell').classList.remove('show-nav');
  if(screenplayEditorOpen())scrollScene(i);else openSceneDetails(i);
  break;
 case 'scene-detail':openSceneDetails(i);break;
 case 'scene-register-stage':
  sceneRegister.stage=b.dataset.stage;sceneRegister.page=0;renderSceneRegister();
  $('#scene-register-stages button[aria-pressed="true"]')?.focus({preventScroll:true});break;
 case 'scene-register-page':
  sceneRegister.page+=Number(b.dataset.delta);renderSceneRegister();
  $('.scene-register-scroll').scrollTop=0;
  $('.scene-register-open')?.focus({preventScroll:true});break;
 case 'expand-scene':{
  closeSceneMenu();
  openSceneDetails(i);
  break;
 }
 case 'open-script':closeModal();selected=i;switchView('write');scrollScene(i);break;
 case 'add-scene':sceneDialog();break;
 case 'edit-scene':if(i)selected=i;sceneDialog(getScene());break;
 case 'move-scene-up':moveScene(getScene(),-1);break;
 case 'move-scene-down':moveScene(getScene(),1);break;
 case 'delete-scene':{
   closeSceneMenu(true);
   const s=find(data.scenes,i);if(s&&data.scenes.length>1)formBox('Delete scene?','<p>Delete <strong>'+esc(s.slug||'this scene')+'</strong> and its shots and schedule items from the current draft? You can undo this.</p>','Delete',()=>removeScene(s));break;}
 case 'undo':case 'redo':editHistory(a);break;
 case 'zoom-in':case 'zoom-out':zoom=Math.max(75,Math.min(145,zoom+(a==='zoom-in'?10:-10)));for(const paper of document.querySelectorAll('.paper'))paper.style.zoom=zoom/100;$('#zoom-value').textContent=zoom+'%';break;
 case 'add-tag':if(view==='production'&&filter!=='All scenes')selected=filter;entityDialog('tag');break;
 case 'tag-edit':if(b.dataset.scene)selected=b.dataset.scene;entityDialog('tag',find(getScene().tags,i));break;
 case 'add-shot':if(view==='production'&&filter!=='All scenes')selected=filter;entityDialog('shot');break;
 case 'edit-shot':entityDialog('shot',find(data.shots,i));break;
 case 'add-day':entityDialog('day');break;
 case 'edit-day':entityDialog('day',find(data.schedule,i));break;
 case 'add-budget':budgetDialog();break;
 case 'edit-budget':budgetDialog(find(data.budget,i));break;
 case 'budget-csv':budgetCSV();break;
 case 'add-cast':characterEditor();break;
 case 'edit-cast':characterEditor(find(data.characters,i),b.dataset.tab);break;
 case 'add-note':noteEditor();break;
 case 'edit-note':noteEditor(find(data.notes,i));break;
 case 'delete-entity':{
  const list={tag:getScene().tags,shot:data.shots,day:data.schedule,cast:data.characters,note:data.notes,budget:data.budget}[b.dataset.kind];
  closeModal();if(list)change(()=>{const n=list.findIndex(x=>x.id===i);if(n>=0)list.splice(n,1);});break;}
 case 'snapshot':formBox('Save revision',field('Snapshot name','title',data.draft,'text',true),'Save snapshot',f=>{change(()=>data.revisions.unshift({id:id(),title:f.title,date:new Date().toLocaleString(),scenes:JSON.parse(JSON.stringify(data.scenes))}));live('Revision saved');});break;
 case 'restore':{
  const r=find(data.revisions,i);if(r)formBox('Restore revision?','<p>Restore the screenplay from <strong>'+esc(r.title)+'</strong>. Existing production entries for restored scenes are kept.</p>','Restore',()=>change(()=>{data.scenes=JSON.parse(JSON.stringify(r.scenes));const liveIds=new Set(data.scenes.map(s=>s.id));data.shots=data.shots.filter(a=>liveIds.has(a.scene));data.schedule=data.schedule.filter(a=>liveIds.has(a.scene));}));break;}
 case 'slide':slideId=i;navOpen=false;render();break;
 case 'add-reference':referenceDialog();break;
 case 'edit-reference':{const r=find(references(getSlide()),i);if(r)referenceDialog(r);break;}
 case 'delete-reference':{closeModal();const s=getSlide();change(()=>s.references=references(s).filter(r=>r.id!==i));live('Reference removed');break;}
 case 'add-slide':
  formBox('New slide',select('Template','type',Object.keys(templates),'Story'),'Add slide',f=>{
   const [kicker,title,copy,layout]=templates[f.type];
   const s=f.type==='References'?makeReferenceSlide():{id:id(),type:f.type,kicker,title:f.type==='Cover'?data.title:title,copy:f.type==='Logline'&&data.logline?data.logline:copy,layout,theme:'Atlantic',image:''};
   change(()=>{data.slides.splice(data.slides.indexOf(getSlide())+1,0,s);slideId=s.id;});});break;
 case 'slide-up':case 'slide-down':{
  const from=data.slides.indexOf(getSlide()), to=from+(a==='slide-up'?-1:1);if(to>=0&&to<data.slides.length)change(()=>[data.slides[from],data.slides[to]]=[data.slides[to],data.slides[from]]);break;}
 case 'slide-copy':{
  const current=getSlide(),s={...current,id:id(),references:references(current).map(r=>({...r,id:id()}))};change(()=>{data.slides.splice(data.slides.indexOf(current)+1,0,s);slideId=s.id;});break;}
 case 'slide-delete':if(data.slides.length>1)change(()=>{const n=data.slides.indexOf(getSlide());data.slides.splice(n,1);slideId=data.slides[Math.min(n,data.slides.length-1)].id;});break;
 case 'remove-image':change(()=>getSlide().image='');break;
 case 'present':presentation(data.slides.indexOf(getSlide()));break;
 case 'prev-slide':presentation(presentIndex-1);break;
 case 'next-slide':presentation(presentIndex+1);break;
 case 'print-script':closeModal();printScript();break;
 case 'print-deck':closeModal();printDeck();break;
 case 'project-settings':projectSettings();break;
 case 'new-project':newProject();break;
 case 'export':exportModal();break;
 case 'export-project':exportProject(b);break;
 case 'fountain':closeModal();download(filename()+'.fountain',fountain(),'text/plain;charset=utf-8');break;
 case 'script-pdf':closeModal();download(filename()+'.pdf',SceneProjectExport.pdf(data),'application/pdf');break;
 case 'plain-script-pdf':closeModal();download(filename()+'-plain.pdf',SceneProjectExport.pdf(data,{plain:true}),'application/pdf');break;
 case 'json':closeModal();download(filename()+'.scenehouse.json',JSON.stringify(data,null,2),'application/json');break;
 case 'deck-export':closeModal();deckExport();break;
 case 'import':startImport();break;
 case 'restore-json':startImport(true);break;
 case 'search':
  modalBox('Find in script','<input id="global-search" aria-label="Find in script" placeholder="Search dialogue, action or scene headings…" style="width:100%"><div class="search-results" id="search-results"></div>');renderSearch('');$('#global-search').focus();break;
 case 'result':closeModal();selected=i;switchView('write');scrollScene(i,b.dataset.line);break;
 case 'help':help();break;
 case 'close':closeModal();break;
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(b&&!b.disabled)doAction(b.dataset.action,b);});
function printDeck(){
 const style=document.createElement('style'), area=document.createElement('div');
 style.textContent='@page {size:landscape;margin:0} #deck-print{display:none}@media print{body .app{display:none!important}#deck-print{display:block!important}.slide{break-after:page;break-inside:avoid;box-shadow:none;border-radius:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}#deck-print .slide:last-child{break-after:auto}}';
 area.id='deck-print';area.innerHTML=data.slides.map(slideHTML).join('');document.head.append(style);document.body.append(area);
 window.addEventListener('afterprint',()=>{style.remove();area.remove();},{once:true});window.print();
}
window.addEventListener('pagehide',()=>save(true));
function route(){
 const hash=location.hash.slice(1), next=hash==='pitch'?'deck':hash;
 if(!data||!Object.hasOwn(projectTabs,next)){switchView('home');return;}
 const snapshot=data.sharedWorkspace;
 if(snapshot)restoreWorkspace(snapshot);
 const tab=snapshot?.tab==='Beat sheet'&&next==='board'?beatSheetTab:snapshot?.tab;
 switchView(next,snapshot?.view===next&&projectTabs[next].includes(tab)?tab:undefined);
}
window.addEventListener('hashchange',route);
route();
function referenceFingerprint(value){
 const json=JSON.stringify(value??null);
 let hash=2166136261;
 for(let i=0;i<json.length;i++)hash=Math.imul(hash^json.charCodeAt(i),16777619);
 return (hash>>>0).toString(16);
}
function refreshReferenceStoryMap(current,reference,baseline){
 if(referenceFingerprint(current)===baseline.map)return structuredClone(reference);
 const currentIds=new Set(current.beats.map(beat=>beat.id));
 const incoming=new Map(reference.beats.map(beat=>[beat.id,beat]));
 const additions=reference.beats.filter(beat=>!Object.hasOwn(baseline.beats,beat.id)&&!currentIds.has(beat.id));
 const lanes=new Set(current.lanes.map(lane=>lane.id));
 const beats=[...current.beats.map(beat=>incoming.has(beat.id)&&referenceFingerprint(beat)===baseline.beats[beat.id]?
  {...structuredClone(incoming.get(beat.id)),lane:beat.lane}:beat),
  ...additions.map(beat=>({...structuredClone(beat),lane:lanes.has(beat.lane)?beat.lane:current.lanes[0].id}))];
 const beatIDs=new Set(beats.map(beat=>beat.id));
 const linkIDs=new Set(current.links.map(link=>link.id));
 const addedLinks=reference.links.filter(link=>!baseline.links.includes(link.id)&&!linkIDs.has(link.id)&&beatIDs.has(link.from)&&beatIDs.has(link.to));
 const canvas=current.canvas||structuredClone(reference.canvas);
 if(current.canvas&&additions.length){
  const highest=Math.max(200,...Object.values(canvas.rects).map(box=>box.y+box.h));
  additions.forEach((beat,index)=>{
   canvas.rects[beat.id]={x:45+(index%3)*270,y:highest+65+Math.floor(index/3)*245,w:235,h:184};
  });
 }
 const plan={...current,beats,links:[...current.links,...structuredClone(addedLinks)],canvas};
 pruneIdeaBoard(plan);
 return plan;
}
function refreshReferenceProject(project,reference,patch){
 if(!project?.realDemo||project.projectId!==reference.projectId||(project.source?.revision||0)>=reference.source.revision)return false;
 const unchanged=(value,before)=>referenceFingerprint(value)===before;
 for(const [field,before] of Object.entries(patch.fields)){
  if(unchanged(project[field],before))project[field]=structuredClone(reference[field]);
 }
 for(const scene of project.scenes){
  const replacement=find(reference.scenes,scene.id), previous=patch.scenes[scene.id];
  if(!replacement||!previous)continue;
  for(const field of ['body','slug','synopsis','tags'])if(unchanged(scene[field],previous[field]))scene[field]=structuredClone(replacement[field]);
 }
 const existing=new Set(project.characters.map(character=>character.id));
 project.characters.push(...reference.characters.filter(character=>!existing.has(character.id)).map(character=>structuredClone(character)));
 if(patch.plan)project.storyMap=refreshReferenceStoryMap(project.storyMap,reference.storyMap,patch.plan);
 if(!project.storyMap.beatSheet&&reference.storyMap.beatSheet)project.storyMap.beatSheet=structuredClone(reference.storyMap.beatSheet);
 if(!project.storyMap.canvas&&reference.storyMap.canvas){
  project.storyMap.canvas=structuredClone(reference.storyMap.canvas);
  pruneIdeaBoard(project.storyMap);
 }
 project.source={...project.source,revision:reference.source.revision};
 return true;
}
async function loadDemoCatalog(file){
 try{
  const response=await fetch(file);
  const projects=response.ok?await response.json():[];
  return Array.isArray(projects)?projects.filter(project=>project?.realDemo&&project.projectId&&validBackup(project)):[];
 }catch(error){console.warn('Could not load reference demos from '+file,error);return [];}
}
function referenceContents(project){
 const {title,author,draft,logline,currency,scenes,characters,slides,notes,shots,schedule,budget,revisions,storyMap,productionDesk,titlePage,titleCard,finalScript}=project;
 return {title,author,draft,logline,currency,scenes,characters,slides,notes,shots,schedule,budget,revisions,storyMap,productionDesk,titlePage,titleCard,finalScript};
}
function upgradeCachedReference(cached,full,known){
 if(!cached?.realDemo||!full||(cached.source?.revision||0)>=full.source.revision)return cached;
 const content=referenceFingerprint(referenceContents(cached));
 const preserve=(cached.draftHistory?.archived?.length||0)>0||cached.sharedWorkspace||!known.has(content);
 if(preserve)return {...cached,projectId:id(),realDemo:false,title:cached.title+' (saved copy)'};
 return normaliseProject(structuredClone(full));
}
Promise.all([
 loadDemoCatalog('reference-demos.json'),
 location.protocol==='scene:'?loadDemoCatalog('real-demos.json'):[]
]).then(([bundled,local])=>{
  bundledRealDemos=bundled.map(normaliseProject);
  let refreshed=false;
  const previousReferences=new Map();
  localRealDemos=local.map(project=>{
   const {referencePatch,previousReference,...reference}=project;
   if(reference.source?.edition==='full'&&typeof previousReference==='string')previousReferences.set(reference.source.file,previousReference);
   if(referencePatch)for(const cached of [data,...library])refreshed=refreshReferenceProject(cached,reference,referencePatch)||refreshed;
   return normaliseProject(reference);
  });
  function updateCached(cached){
   const file=cached?.source?.file;
   const full=file&&previousReferences.has(file)&&localRealDemos.find(project=>project.source?.file===file);
   if(!full)return cached;
   const known=new Set([previousReferences.get(file)]);
   const study=bundledRealDemos.find(project=>project.source?.file===file);
   if(study)known.add(referenceFingerprint(referenceContents(study)));
   const updated=upgradeCachedReference(cached,full,known);
   refreshed=updated!==cached||refreshed;
   return updated;
  }
  data=updateCached(data);
  library=library.map(updateCached);
  if(refreshed)save(true);
  if(view==='home'||refreshed)render();
}).catch(error=>console.warn('Could not refresh reference demos',error));
