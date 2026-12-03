'use strict';

const ideaCardSize={w:232,h:152};
const ideaWorldLimit=12000;
const ideaBoardView={project:'',zoom:1,source:'',activeLink:'',activeCard:''};

function validIdeaBoard(canvas,beats,links){
 if(canvas===undefined)return true;
 const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
 const within=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;
 if(!record(canvas)||!record(canvas.rects)||!record(canvas.bends))return false;
 const linkIds=new Set(links.map(link=>link?.id));
 return Object.entries(canvas.rects).every(([key,rect])=>beats.has(key)&&record(rect)&&
  within(rect.x,0,ideaWorldLimit)&&within(rect.y,0,ideaWorldLimit)&&within(rect.w,160,720)&&within(rect.h,104,600))&&
  Object.entries(canvas.bends).every(([key,bend])=>linkIds.has(key)&&record(bend)&&
   within(bend.x,-1600,1600)&&within(bend.y,-1600,1600));
}

function pruneIdeaBoard(map){
 if(!map.canvas)return;
 const beats=new Set(map.beats.map(beat=>beat.id));
 const links=new Set(map.links.map(link=>link.id));
 for(const key of Object.keys(map.canvas.rects))if(!beats.has(key))delete map.canvas.rects[key];
 for(const key of Object.keys(map.canvas.bends))if(!links.has(key))delete map.canvas.bends[key];
}

function ideaAnchor(rect,horizontal,direction){
 return horizontal?{x:rect.x+(direction>0?rect.w:0),y:rect.y+rect.h/2}:{x:rect.x+rect.w/2,y:rect.y+(direction>0?rect.h:0)};
}

function ideaCurve(from,to,bend){
 const dx=to.x+to.w/2-from.x-from.w/2, dy=to.y+to.h/2-from.y-from.h/2;
 const horizontal=Math.abs(dx)>=Math.abs(dy);
 const direction=Math.sign(horizontal?dx:dy)||1;
 const a=ideaAnchor(from,horizontal,direction), b=ideaAnchor(to,horizontal,-direction);
 const spread=Math.max(40,Math.min(280,Math.hypot(b.x-a.x,b.y-a.y)*.46));
 const x=horizontal?direction*spread:0, y=horizontal?0:direction*spread;
 const [c,d]=[{x:a.x+x+bend.x,y:a.y+y+bend.y},{x:b.x-x+bend.x,y:b.y-y+bend.y}];
 return {
  path:'M '+a.x+' '+a.y+' C '+c.x+' '+c.y+' '+d.x+' '+d.y+' '+b.x+' '+b.y,
  center:{x:(a.x+3*c.x+3*d.x+b.x)/8,y:(a.y+3*c.y+3*d.y+b.y)/8}
 };
}

function writeIdeaGeometry(kind,key,box){
 const map=data.storyMap;
 const bucket=map.canvas?.[kind];
 if(!box&&!bucket?.[key])return;
 checkpoint();
 const geometry=map.canvas||={rects:{},bends:{}};
 if(box)Object.defineProperty(geometry[kind],key,{value:box,enumerable:true,writable:true,configurable:true});
 else delete geometry[kind][key];
 save();
}

function renderIdeaBoard(){
 const map=data.storyMap, beats=orderedBeats(map);
 const key=data.projectId+'-'+data.draftHistory.current.id;
 const prev=$('.idea-viewport');
 const sameBoard=ideaBoardView.project===key;
 if(!sameBoard)Object.assign(ideaBoardView,{project:key,zoom:1,source:'',activeLink:'',activeCard:''});
 const scroll=sameBoard&&prev?{x:prev.scrollLeft,y:prev.scrollTop}:{x:0,y:0};
 const draftLayouts=new Map(beats.map((beat,index)=>{
  const stored=Object.hasOwn(map.canvas?.rects||{},beat.id)?map.canvas.rects[beat.id]:null;
  const col=index%3,row=Math.floor(index/3);
  return [beat.id,stored||{x:40+col*292,y:52+row*238+(col===1?42:0),...ideaCardSize,h:beat.image?218:ideaCardSize.h}];
 }));
 const bends=new Map(Object.entries(map.canvas?.bends||{}));
 const links=new Map(map.links.map(link=>[link.id,link]));
 const missing=missingStoryPayoffs(map,new Map(beats.map((beat,index)=>[beat.id,index])));
 const cards=beats.map(beat=>{
  const box=draftLayouts.get(beat.id), scene=find(data.scenes,beat.scene);
  const label=esc(beat.title);
  return '<article class="idea-card" data-card="'+esc(beat.id)+'" style="left:'+box.x+'px;top:'+box.y+'px;width:'+box.w+'px;height:'+box.h+'px">'+
   '<header class="idea-card-top"><button class="idea-drag" type="button" data-board-move aria-label="Move '+label+'" title="Drag to move or use arrow keys">⠿</button>'+
   '<button type="button" class="idea-card-title" data-board-edit>'+label+'</button>'+
   '<button type="button" class="idea-port" data-board-port aria-label="Connect '+label+'" title="Connect this card">↗</button></header>'+
   '<div class="idea-card-body">'+beatImagePreview(beat)+(beat.summary?'<p>'+esc(beat.summary)+'</p>':'')+
   (beat.turn?'<p class="idea-card-turn"><strong>Turn</strong> '+esc(beat.turn)+'</p>':'')+
   (missing.has(beat.id)?mapButton('payoff','Payoff missing',null,'data-id="'+esc(beat.id)+'"','beat-warning'):'')+
   (scene?btn('file','scene-detail','Scene '+sceneNumber(scene.id),'mini','data-id="'+esc(scene.id)+'" aria-haspopup="dialog"'):'')+'</div>'+
   '<button type="button" class="idea-resize" data-board-resize aria-label="Resize '+label+'" title="Drag to resize or use arrow keys"></button></article>';
 }).join('');
 const arrowLayer='<svg class="idea-wires" width="100%" height="100%" aria-hidden="true"><defs>'+
  '<marker id="idea-arrowhead" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M 1 1 L 8 5 L 1 9" fill="none" stroke="context-stroke" stroke-width="1.5"></path></marker>'+
  '</defs>'+map.links.map(link=>'<path class="idea-wire" data-wire="'+esc(link.id)+'" marker-end="url(#idea-arrowhead)"></path>').join('')+
  '<path class="idea-preview" marker-end="url(#idea-arrowhead)"></path></svg>';
 const labels=map.links.map(link=>'<div class="idea-link" data-link="'+esc(link.id)+'">'+
  '<button type="button" data-board-link aria-pressed="false">'+esc(link.kind)+'</button>'+
  '<button type="button" data-board-bend class="idea-bend" aria-label="Bend '+esc(link.kind)+' arrow" title="Drag to bend or use arrow keys" hidden></button></div>').join('');
 const action='<div class="story-map-tools">'+mapButton('add','Add card','plus','','primary')+
  '<button class="outline-button" type="button" data-board-command="connect"'+(beats.length<2?' disabled':'')+'>Connect</button>'+
  '<button class="outline-button" type="button" data-board-command="fit">Fit board</button>'+
  iconBtn('undo','undo','Undo board edit')+'</div>';
 $('#work').innerHTML=frame(storyMapTabs)+section('Idea board','Move cards from their grip. Connect cards to map how the story fits together.',action,
  '<div class="idea-controls"><output class="idea-status" aria-live="polite"></output><button type="button" class="mini idea-link-edit" data-board-command="edit-link" hidden>Edit connection</button><div class="idea-zoom" aria-label="Board zoom">'+
  '<button type="button" data-board-command="out" aria-label="Zoom out of board">−</button><output class="idea-zoom-value"></output>'+
  '<button type="button" data-board-command="in" aria-label="Zoom in on board">+</button></div></div>'+
  '<div class="idea-viewport" role="region" aria-label="Story idea board" tabindex="0"><div class="idea-stage">'+arrowLayer+cards+labels+
  (!cards?'<p class="idea-empty">Add a card to start mapping your story.</p>':'')+'</div></div>');
 const viewport=$('.idea-viewport'), stage=$('.idea-stage'), status=$('.idea-status');
 const cardNodes=new Map([...stage.querySelectorAll('[data-card]')].map(node=>[node.dataset.card,node]));
 const labelNodes=new Map([...stage.querySelectorAll('[data-link]')].map(node=>[node.dataset.link,node]));
 const wireNodes=new Map([...stage.querySelectorAll('[data-wire]')].map(node=>[node.dataset.wire,node]));
 const preview=$('.idea-preview');
 if(!draftLayouts.has(ideaBoardView.source))ideaBoardView.source='';
 if(!links.has(ideaBoardView.activeLink))ideaBoardView.activeLink='';

 function redraw(){
  let width=840,height=475;
  for(const [id,box] of draftLayouts){
   Object.assign(cardNodes.get(id).style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});
   width=Math.max(width,box.x+box.w+56);
   height=Math.max(height,box.y+box.h+56);
  }
  for(const [id,link] of links){
   const from=draftLayouts.get(link.from),to=draftLayouts.get(link.to);
   if(!from||!to)continue;
   const graph=ideaCurve(from,to,bends.get(id)||{x:0,y:8});
   wireNodes.get(id).setAttribute('d',graph.path);
   wireNodes.get(id).classList.toggle('active',ideaBoardView.activeLink===id);
   const label=labelNodes.get(id);
   const x=Math.max(32,graph.center.x),y=Math.max(22,graph.center.y);
   label.style.left=x+'px';label.style.top=y+'px';
   label.querySelector('[data-board-link]').setAttribute('aria-pressed',String(ideaBoardView.activeLink===id));
   label.querySelector('[data-board-bend]').hidden=ideaBoardView.activeLink!==id;
   width=Math.max(width,x+85);height=Math.max(height,y+52);
  }
  stage.style.width=width+'px';stage.style.height=height+'px';stage.style.zoom=ideaBoardView.zoom;
  $('.idea-zoom-value').textContent=Math.round(ideaBoardView.zoom*100)+'%';
  for(const [id,node] of cardNodes){
   node.classList.toggle('is-source',ideaBoardView.source===id);
   node.classList.toggle('is-active',ideaBoardView.activeCard===id);
   node.querySelector('[data-board-port]').setAttribute('aria-pressed',String(ideaBoardView.source===id));
  }
  const source=find(map.beats,ideaBoardView.source);
  const link=links.get(ideaBoardView.activeLink);
  $('.idea-link-edit').hidden=!link;
  status.textContent=source?'Connect from '+source.title+' · choose another card or press Esc':
   link?'Drag the handle to bend this arrow.':
   beats.length===1?'1 card':beats.length+' cards';
 }

 function connection(from,to){
  if(from===to){live('Choose a different card to connect');return;}
  ideaBoardView.source='';preview.removeAttribute('d');redraw();
  formBox('Connect cards',select('Relationship','kind',storyLinkTypes,storyLinkTypes[0]),'Connect',({kind})=>{
   if(map.links.some(link=>link.from===from&&link.to===to&&link.kind===kind)){live('That connection already exists');return;}
   change(()=>{const link={id:id(),from,to,kind};map.links.push(link);ideaBoardView.activeLink=link.id;});live('Cards connected');
  });
 }

 function editLink(link){
  const options=beats.map(beat=>[beat.id,beat.title]);
  const fields=mapSelect('From card','from',options,link.from)+select('Relationship','kind',storyLinkTypes,link.kind)+mapSelect('To card','to',options,link.to);
  formBox('Edit connection',fields,'Save',values=>{
   if(values.from===values.to){live('Choose two different cards');return;}
   if(map.links.some(other=>other!==link&&other.from===values.from&&other.to===values.to&&other.kind===values.kind)){live('That connection already exists');return;}
   change(()=>Object.assign(link,values));live('Connection saved');
  },mapButton('unlink','Remove arrow','trash','data-id="'+esc(link.id)+'"','mini'));
 }

 viewport.closest('.content-scroll').addEventListener('click',event=>{
  const command=event.target.closest('[data-board-command]')?.dataset.boardCommand;
  const card=event.target.closest('[data-card]')?.dataset.card;
  const link=event.target.closest('[data-link]')?.dataset.link;
  if(command==='connect'){handleStoryMapAction({dataset:{map:'connect'}});return;}
  if(command==='edit-link'){editLink(links.get(ideaBoardView.activeLink));return;}
  if(command){
   if(command==='fit'){
    ideaBoardView.zoom=Math.min(1,Math.max(.25,Math.min(viewport.clientWidth/parseFloat(stage.style.width),viewport.clientHeight/parseFloat(stage.style.height))));
    viewport.scrollLeft=0;viewport.scrollTop=0;
   }else ideaBoardView.zoom=Math.max(.25,Math.min(1.6,ideaBoardView.zoom+(command==='in'?.1:-.1)));
   redraw();return;
  }
  if(event.target.closest('[data-board-link]')){ideaBoardView.activeLink=ideaBoardView.activeLink===link?'':link;redraw();return;}
  if(!card)return;
  ideaBoardView.activeCard=card;
  redraw();
  const source=ideaBoardView.source;
  if(event.target.closest('[data-board-port]')){
   if(source&&source!==card)connection(source,card);
   else{ideaBoardView.source=source===card?'':card;preview.removeAttribute('d');redraw();}
  }else if(event.target.closest('[data-board-edit]')){
   if(source)connection(source,card);
   else beatDialog(find(map.beats,card));
  }
 });
 stage.addEventListener('dblclick',event=>{
  const button=event.target.closest('[data-board-link]');
  const link=button&&links.get(button.closest('[data-link]').dataset.link);
  if(link)editLink(link);
 });

 const clamp=(value,min,max)=>Math.round(Math.min(max,Math.max(min,value)));
 function moveGeometry(operation,box,dx,dy){
  if(operation==='bend')return {x:clamp(box.x+dx/.75,-1600,1600),y:clamp(box.y+dy/.75,-1600,1600)};
  if(operation==='resize')return {...box,w:clamp(box.w+dx,160,720),h:clamp(box.h+dy,104,600)};
  return {...box,x:clamp(box.x+dx,0,ideaWorldLimit),y:clamp(box.y+dy,0,ideaWorldLimit)};
 }

 function geometryTarget(target){
  const control=target.closest('[data-board-move],[data-board-resize],[data-board-bend]');
  if(!control)return null;
  const operation=control.hasAttribute('data-board-bend')?'bend':control.hasAttribute('data-board-resize')?'resize':'move';
  const key=operation==='bend'?control.closest('[data-link]').dataset.link:control.closest('[data-card]').dataset.card;
  const collection=operation==='bend'?bends:draftLayouts;
  return {control,operation,key,collection,original:collection.get(key)||{x:0,y:8},stored:operation==='bend'?'bends':'rects'};
 }

 let drag,pan;
 stage.addEventListener('pointerdown',event=>{
  if(event.button!==0)return;
  const target=geometryTarget(event.target);
  if(!target&&event.target===stage&&event.pointerType==='mouse'){
   pan={pointer:event.pointerId,x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};
   stage.setPointerCapture(event.pointerId);
   stage.classList.add('is-panning');
   return;
  }
  if(!target)return;
  if(target.operation!=='bend'){ideaBoardView.activeCard=target.key;redraw();}
  target.control.setPointerCapture(event.pointerId);
  drag={...target,pointer:event.pointerId,x:event.clientX,y:event.clientY,changed:false};
  target.control.classList.add('is-dragged');
 });
 stage.addEventListener('pointermove',event=>{
  if(pan?.pointer===event.pointerId){
   viewport.scrollLeft=pan.left+pan.x-event.clientX;
   viewport.scrollTop=pan.top+pan.y-event.clientY;
  }else if(drag?.pointer===event.pointerId){
   const dx=(event.clientX-drag.x)/ideaBoardView.zoom,dy=(event.clientY-drag.y)/ideaBoardView.zoom;
   if(Math.hypot(dx,dy)<3&&!drag.changed)return;
   drag.changed=true;
   drag.collection.set(drag.key,moveGeometry(drag.operation,drag.original,dx,dy));
   redraw();
  }else if(ideaBoardView.source){
   const rect=stage.getBoundingClientRect();
   const from=draftLayouts.get(ideaBoardView.source);
   const to={x:(event.clientX-rect.left)/ideaBoardView.zoom,y:(event.clientY-rect.top)/ideaBoardView.zoom,w:0,h:0};
   preview.setAttribute('d',ideaCurve(from,to,{x:0,y:0}).path);
  }
 });
 function endDrag(event){
  if(pan?.pointer===event.pointerId){pan=null;stage.classList.remove('is-panning');return;}
  if(drag?.pointer!==event.pointerId)return;
  drag.control.classList.remove('is-dragged');
  if(drag.changed&&event.type==='pointerup'){
   writeIdeaGeometry(drag.stored,drag.key,drag.collection.get(drag.key));
   live(drag.operation==='bend'?'Arrow adjusted':drag.operation==='resize'?'Card resized':'Card moved','success');
  }else{
   drag.collection.set(drag.key,drag.original);
   redraw();
  }
  drag=null;
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,endDrag);
 stage.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&ideaBoardView.source){ideaBoardView.source='';preview.removeAttribute('d');redraw();return;}
  if(event.target.closest('[data-board-link]')&&(event.key==='e'||event.key==='F2')){
   event.preventDefault();editLink(links.get(event.target.closest('[data-link]').dataset.link));return;
  }
  const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const target=geometryTarget(event.target);
  if(!target||!Object.hasOwn(arrows,event.key))return;
  event.preventDefault();
  const units=event.shiftKey?24:6;
  const [x,y]=arrows[event.key];
  const box=moveGeometry(target.operation,target.original,x*units,y*units);
  target.collection.set(target.key,box);
  writeIdeaGeometry(target.stored,target.key,box);
  redraw();
 });
 redraw();
 viewport.scrollLeft=scroll.x;viewport.scrollTop=scroll.y;
}
