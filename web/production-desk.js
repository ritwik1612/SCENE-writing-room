'use strict';

const productionTabs=['Breakdown','Shot list','Schedule','Budget','Production desk'];
const deskSections={
 Stripboard:'Group scene strips by shoot day.',
 'Call sheets':'Build printable call sheets from your shoot blocks.',
 'Script sides':'Export selected scenes as a screenplay PDF.',
 Storyboards:'Build image panels around a scene or shot.',
 Lookbook:'Collect references for the look and feel.',
 Contacts:'Keep cast and crew details with the project.',
 Locations:'Track places and scouting notes.',
 Calendar:'See shoot days, milestones, and due dates.',
 Tasks:'Organize work by status and owner.',
 Media:'Keep image and PDF references inside the project.',
 Reports:'Review scene summaries, element counts, and cast work days.',
 'A/V script':'Write picture and sound side by side.'
};
const deskGroups={
 'Shoot planning':['Stripboard','Call sheets','Script sides','Reports'],
 'Visual planning':['Storyboards','Lookbook','Media','A/V script'],
 'People and logistics':['Contacts','Locations','Calendar','Tasks']
};
const deskForms={
 Storyboards:[['title','Frame title'],['scene','Scene','scene'],['shot','Shot','shot'],['text','Picture and movement','textarea'],['audio','Sound notes','textarea']],
 Lookbook:[['title','Reference title'],['category','Category'],['text','Visual notes','textarea']],
 Contacts:[['title','Name'],['role','Role or department'],['email','Email','email'],['phone','Phone','tel'],['text','Notes','textarea']],
 Locations:[['title','Location name'],['address','Address or setting'],['contact','Location contact'],['text','Scouting notes and access','textarea']],
 Calendar:[['title','Event'],['date','Date','date'],['time','Time','time'],['text','Notes','textarea']],
 Tasks:[['title','Task'],['status','Status',['To do','In progress','Done']],['owner','Owner'],['date','Due date','date'],['text','Checklist or notes','textarea']],
 Media:[['title','File name'],['category','Category'],['text','Reference notes','textarea']],
 'A/V script':[['title','Beat or timecode'],['text','Picture','textarea'],['audio','Sound','textarea']]
};
const deskImageSections=new Set(['Storyboards','Lookbook','Locations','Media']);
let deskSection='Stripboard';

function validProductionDesk(value){
 if(value===undefined)return true;
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 return Object.entries(value).every(([key,rows])=>Object.hasOwn(deskForms,key)&&Array.isArray(rows)&&rows.every(row=>
  row&&typeof row.id==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(row.id)&&typeof row.title==='string'&&
  Object.values(row).every(item=>typeof item==='string')));
}

function deskButton(action,label,iconName,attributes='',cls='outline-button'){
 return btn(iconName,'desk',label,cls,'data-desk="'+action+'" '+attributes);
}
const deskRecords=(section=deskSection)=>data.productionDesk?.[section]||[];

function deskRecord(key){
 const item=find(deskRecords(),key), form=deskForms[deskSection], section=deskSection, project=data.projectId;
 const choices=[['','Any scene'],...data.scenes.map(scene=>[scene.id,sceneLabel(scene.id)])];
 const shots=[['','No linked shot'],...data.shots.map(shot=>[shot.id,sceneNumber(shot.scene)+' · '+shot.number+' '+shot.size])];
 const inputs=form.map(([name,label,type])=>{
  if(type==='scene'||type==='shot')return mapSelect(label,name,type==='scene'?choices:shots,item?.[name]||'');
  if(Array.isArray(type))return select(label,name,type,item?.[name]||type[0]);
  return field(label,name,item?.[name]||'',type||'text',name==='title');
 }).join('');
 const attachments=deskImageSections.has(section)?
  '<label>'+ (section==='Media'?'Attach image or PDF':'Attach image') +
  '<input name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif'+(section==='Media'?',application/pdf':'')+'"></label>'+
  (item?.image||item?.document?'<label class="beat-create"><input type="checkbox" name="clear"> Remove attachment</label>':''):'';
 const remove=item?deskButton('delete','Delete','trash','type="button" data-id="'+esc(item.id)+'"','mini'):'';
 formBox(item?'Edit '+item.title:'Add item',inputs+attachments,'Save item',async values=>{
  const {file,clear,...fields}=values;
  const title=fields.title.trim();
  if(!title)return;
  const entry={id:item?.id||id(),...fields,title,image:clear?'':item?.image||'',document:clear?'':item?.document||''};
  try{
   if(file?.size&&file.type==='application/pdf'&&section==='Media'){
    if(file.size>1_000_000)throw new Error('Choose a PDF under 1 MB.');
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-')throw new Error('This file could not be read as a PDF.');
    entry.document=await new Promise((resolve,reject)=>{
     const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
    });
    entry.image='';
   }else if(file?.size){entry.image=await referencePhoto(file,850);entry.document='';}
  }catch(error){live(error.message||'Attachment could not be saved.');return;}
  if(data?.projectId!==project)return;
  const current=deskRecords(section);
  const updated={...data.productionDesk,[section]:item?current.map(row=>row.id===item.id?entry:row):[...current,entry]};
  const previous=data.productionDesk;
  data.productionDesk=updated;
  if(!save(true)){data.productionDesk=previous;return;}
  data.productionDesk=previous;checkpoint();data.productionDesk=updated;render();
 },remove);
}

function deskCard(row) {
 const key='data-id="'+esc(row.id)+'"';
 const details=deskForms[deskSection].slice(1).map(([name,label,type])=>{
  const value=row[name];
  const shot=type==='shot'&&find(data.shots,value);
  return value?'<div><dt>'+esc(label)+'</dt><dd>'+esc(type==='scene'?sceneLabel(value):shot?shot.description:value)+'</dd></div>':'';
 }).filter(Boolean).join('');
 return '<article class="card desk-card">'+
  (safePhoto(row.image)?'<img class="desk-image" src="'+safePhoto(row.image)+'" alt="">':'')+
  '<h3>'+esc(row.title)+'</h3>'+(details?'<dl class="desk-meta">'+details+'</dl>':'')+
  '<div class="card-actions">'+deskButton('edit','Edit','edit',key,'mini')+
  (row.image||row.document?deskButton('media','Download attachment','download',key,'mini'):'')+'</div></article>';
}

function dateGroups(){
 const groups=new Map();
 for(const entry of data.schedule){
  const group=groups.get(entry.date)||[];
  group.push(entry);groups.set(entry.date,group);
 }
 return [...groups.entries()].sort(([a],[b])=>(a||'9999').localeCompare(b||'9999'))
  .map(([date,blocks])=>[date,blocks.slice().sort((a,b)=>(a.call||'99').localeCompare(b.call||'99'))]);
}

function stripboard() {
 const groups=dateGroups();
 if(!groups.length)return '<p class="empty">Add a shoot block to put a scene on the stripboard.</p>';
 return groups.map(([date,blocks])=>'<section class="desk-panel"><header><h3>'+esc(date||'Unscheduled')+'</h3>'+
  (date?deskButton('call-preview','Call sheet','file','data-day="'+esc(date)+'"','mini'):'')+'</header><ol class="desk-strips">'+
  blocks.map(block=>'<li><strong>'+esc(block.call||'TBD')+'</strong><span>'+esc(sceneLabel(block.scene))+'</span><span>'+esc(block.location)+'</span>'+
   btn('edit','edit-day','Edit block','mini','data-id="'+esc(block.id)+'"')+'</li>').join('')+'</ol></section>').join('');
}

function calendar() {
 const events=[...deskRecords('Calendar').map(row=>({...row,kind:'Event'})),
  ...deskRecords('Tasks').filter(task=>task.date).map(row=>({...row,kind:'Task'})),
  ...data.schedule.map(row=>({date:row.date,time:row.call,title:row.location,kind:'Shoot'})),
  ...(data.realDemo&&Array.isArray(data.source?.milestones)?data.source.milestones.map(row=>({date:row.date,title:row.event,kind:'Milestone'})):[])];
 return table(['Date','Time','Type','Item',''],events.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'99').localeCompare(b.time||'99'))
  .map(row=>tr(esc(row.date||'Unscheduled'),esc(row.time||'—'),esc(row.kind),esc(row.title),
   row.kind==='Event'?deskButton('edit','Edit','edit','data-id="'+esc(row.id)+'"','mini'):'')).join(''))+
  (events.length?'':'<p class="empty">No calendar entries yet.</p>');
}

function deskCallSheet(date) {
 const blocks=dateGroups().find(group=>group[0]===date)?.[1]||[];
 const known=deskRecords('Contacts');
 const cast=[...new Set(blocks.flatMap(block=>(find(data.scenes,block.scene)?.tags||[])
  .filter(tag=>tag.kind==='Cast').map(tag=>tag.name)))];
 const places=blocks.map(block=>block.location).filter(Boolean);
 const matching=deskRecords('Locations').filter(location=>places.includes(location.title));
 const castMarkup=cast.length?'<h2>Cast required</h2><ul>'+cast.map(name=>'<li>'+esc(name)+'</li>').join('')+'</ul>':'';
 const locationMarkup=matching.length?'<h2>Location and access</h2><ul>'+matching.map(location=>'<li>'+esc([location.title,location.address,location.text].filter(Boolean).join(' · '))+'</li>').join('')+'</ul>':'';
 const contacts=known.length?'<h2>Production contacts</h2><ul>'+known.map(person=>'<li>'+esc([person.title,person.role,person.email,person.phone].filter(Boolean).join(' · '))+'</li>').join('')+'</ul>':'';
 return '<h1>'+esc(data.title)+' · Call sheet</h1><p>'+esc(date)+'</p>'+
  table(['Call','Scene','Location'],blocks.map(block=>tr(esc(block.call||'TBD'),esc(sceneLabel(block.scene)),esc(block.location))).join(''))+
  castMarkup+locationMarkup+contacts;
}

function deskReports() {
 const use=new Map();
 for(const scene of data.scenes)for(const tag of scene.tags){
  const key=tag.kind+' · '+tag.name;
  use.set(key,(use.get(key)||0)+1);
 }
 const groups=dateGroups().filter(group=>group[0]);
 const actors=[...new Set(data.scenes.flatMap(scene=>scene.tags.filter(tag=>tag.kind==='Cast').map(tag=>tag.name)))];
 const work=actors.map(actor=>{
  const dates=groups.filter(([,blocks])=>blocks.some(block=>find(data.scenes,block.scene)?.tags.some(tag=>tag.kind==='Cast'&&tag.name===actor))).map(group=>group[0]);
  return tr(esc(actor),String(dates.length),esc(dates.join(', ')||'—'));
 }).join('');
 return '<h2>One-line scene list</h2>'+table(['Scene','Synopsis'],data.scenes.map(scene=>tr(esc(sceneLabel(scene.id)),esc(scene.synopsis))).join(''))+
  '<h2>Elements by scene count</h2>'+table(['Element','Scenes'],Array.from(use.entries()).sort().map(([name,count])=>tr(esc(name),String(count))).join(''))+
  '<h2>Cast work days</h2>'+table(['Cast','Work days','Dates'],work);
}

function deskDocument(title,body,print=false){
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><title>'+esc(title)+'</title><style>'+
  'body{font:16px/1.5 system-ui;margin:28px auto;max-width:900px;padding:0 18px;color:#221b16}h1,h2{font-family:Georgia,serif}'+
  'table{border-collapse:collapse;width:100%}th,td{border:1px solid #bcb2a6;padding:6px;text-align:left}img{max-width:100%;height:auto}</style><main>'+body+'</main></html>';
 if(!print){download(filename()+'-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.html',html,'text/html;charset=utf-8');return;}
 const area=document.createElement('div'), style=document.createElement('style');
 area.id='desk-print';area.innerHTML=body;
 style.textContent='#desk-print{display:none}@media print{body .app,body dialog{display:none!important}#desk-print{display:block;color:#000;background:#fff}#desk-print h1,#desk-print h2{color:#000}#desk-print td,#desk-print th{color:#000;background:#fff}}';
 document.head.append(style);document.body.append(area);
 window.addEventListener('afterprint',()=>{area.remove();style.remove();},{once:true});
 requestAnimationFrame(()=>window.print());
}

function deskSides(){
 const days=dateGroups().filter(group=>group[0]);
 const roles=[...new Set(data.scenes.flatMap(scene=>scene.tags.filter(tag=>tag.kind==='Cast').map(tag=>tag.name)))];
 const places=[...new Set(data.scenes.flatMap(scene=>scene.tags.filter(tag=>tag.kind==='Location').map(tag=>tag.name)))];
 const list=options=>options.map(value=>[value,value]);
 const body=mapSelect('Scene','scene',[['','All scenes'],...data.scenes.map(scene=>[scene.id,sceneLabel(scene.id)])],'')+
  mapSelect('Shoot day','day',[['','Any scheduled day'],...list(days.map(group=>group[0]))],'')+
  mapSelect('Character','actor',[['','All characters'],...list(roles)],'')+
  mapSelect('Location','location',[['','All locations'],...list(places)],'');
 formBox('Export script sides',body,'Download sides',values=>{
  const scheduled=days.find(group=>group[0]===values.day)?.[1].map(block=>block.scene)||[];
  const scenes=data.scenes.filter(scene=>(!values.scene||scene.id===values.scene)&&(!values.day||scheduled.includes(scene.id))&&
   (!values.actor||scene.tags.some(tag=>tag.kind==='Cast'&&tag.name===values.actor))&&
   (!values.location||scene.tags.some(tag=>tag.kind==='Location'&&tag.name===values.location)));
  if(!scenes.length){live('No scenes match these filters.');return;}
  download(filename()+'-script-sides.pdf',SceneProjectExport.pdf({...data,scenes,titlePage:{enabled:false}}),'application/pdf');
 });
}

function renderProductionDesk() {
 const sections=Object.entries(deskGroups).map(([group,names])=>'<div class="desk-group"><h3>'+esc(group)+'</h3>'+
  names.map(name=>deskButton('section',name,null,'data-section="'+esc(name)+'" aria-pressed="'+(deskSection===name)+'"','desk-nav-item')).join('')+'</div>').join('');
 const records=deskRecords();
 let content='',action='';
 if(deskSection==='Stripboard'){
  content=stripboard();action=btn('plus','add-day','Add shoot block','primary');
 }else if(deskSection==='Call sheets'){
  const rows=dateGroups().filter(group=>group[0]);
  content=rows.length?rows.map(([date,blocks])=>'<section class="desk-panel"><header><h3>'+esc(date)+'</h3>'+
    deskButton('call-preview','Preview call sheet','file','data-day="'+esc(date)+'"','mini')+'</header><p>'+blocks.length+' shoot blocks</p></section>').join(''):
    '<p class="empty">Give a shoot block a date to generate its call sheet.</p>';
 }else if(deskSection==='Reports'){
  content=deskReports();action=deskButton('reports','Download report','download');
 }else if(deskSection==='Script sides'){
  content='<p class="empty">Select the part of the screenplay you want to take to set or share with cast.</p>';action=deskButton('sides','Choose pages','file','','primary');
 }else{
  action=deskButton('add',deskSection==='Tasks'?'New task':deskSection==='Calendar'?'New event':deskSection==='A/V script'?'New row':'Add item','plus','','primary');
  if(deskSection==='Calendar')content=calendar();
  else if(deskSection==='Tasks')content='<div class="story-map-lanes">'+['To do','In progress','Done'].map(status=>'<section class="story-map-lane"><h3>'+status+'</h3>'+
   records.filter(row=>row.status===status).map(deskCard).join('')+'</section>').join('')+'</div>';
  else if(deskSection==='A/V script')content=table(['Beat / Time','Picture','Sound',''],records.map(row=>tr(esc(row.title),esc(row.text),esc(row.audio),deskButton('edit','Edit','edit','data-id="'+esc(row.id)+'"','mini'))).join(''));
  else content=records.length?'<div class="card-grid">'+records.map(deskCard).join('')+'</div>':'<p class="empty">No entries yet.</p>';
  if(records.length&&['Storyboards','Lookbook','A/V script'].includes(deskSection))action+=deskButton('export-view','Download','download');
 }
 $('#work').innerHTML=frame(productionTabs)+'<div class="content-scroll"><div class="content-inner desk-layout">'+
  '<nav aria-label="Production desk" class="desk-nav">'+sections+'</nav><section class="desk-work"><header class="view-top"><div><h1>'+esc(deskSection)+
  '</h1><p>'+esc(deskSections[deskSection])+'</p></div><div class="story-map-tools">'+action+'</div></header>'+content+'</section></div></div>';
}

function handleDeskAction(button){
 const {desk:action,id:key,day}=button.dataset;
 switch(action){
 case 'section': deskSection=button.dataset.section;renderProductionDesk();break;
 case 'add': deskRecord();break;
 case 'edit': deskRecord(key);break;
 case 'delete': {
  const row=find(deskRecords(),key);
  if(row)formBox('Delete item?','<p>Remove <strong>'+esc(row.title)+'</strong> from the production desk.</p>','Delete',
   ()=>change(()=>data.productionDesk[deskSection]=deskRecords().filter(item=>item.id!==key)));
  break;
 }
 case 'media':{
  const row=find(deskRecords(),key);
  const photo=safePhoto(row.image);
  const doc=/^data:application\/pdf;base64,[\w+/=]+$/.test(row.document||'')?row.document:'';
  const src=doc||photo;
  if(src){const anchor=document.createElement('a');anchor.href=src;anchor.download=(row.title||'attachment')+(doc?'.pdf':'.jpg');anchor.click();}
  break;
 }
 case 'call-preview': modalBox('Call sheet',deskCallSheet(day)+'<div class="dialog-actions">'+deskButton('call-print','Print','file','data-day="'+esc(day)+'"')+
  deskButton('call-save','Download HTML','download','data-day="'+esc(day)+'"','primary')+'</div>');break;
 case 'call-save': deskDocument('Call sheet '+day,deskCallSheet(day));break;
 case 'call-print': closeModal();deskDocument('Call sheet '+day,deskCallSheet(day),true);break;
 case 'sides': deskSides();break;
 case 'reports': deskDocument('Production report','<h1>'+esc(data.title)+'</h1>'+deskReports());break;
 case 'export-view': {
  const cards=deskSection==='A/V script'?table(['Beat / Time','Picture','Sound'],deskRecords().map(row=>tr(esc(row.title),esc(row.text),esc(row.audio))).join('')):
   deskRecords().map(row=>'<article><h2>'+esc(row.title)+'</h2>'+(safePhoto(row.image)?'<img src="'+safePhoto(row.image)+'" alt="">':'')+'<p>'+esc(row.text)+'</p>'+(row.audio?'<p>Sound: '+esc(row.audio)+'</p>':'')+'</article>').join('');
  deskDocument(deskSection,'<h1>'+esc(data.title)+' · '+esc(deskSection)+'</h1>'+cards);
  break;
 }
 }
}
