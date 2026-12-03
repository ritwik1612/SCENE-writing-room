'use strict';

function validFinalScript(pages) {
 return pages===undefined||Array.isArray(pages)&&pages.length>0&&pages.length<=2000&&pages.every(page=>
  page&&typeof page.draft==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(page.draft)&&Number.isSafeInteger(page.page)&&page.page>0);
}

function assemblySources() {
 return SceneDrafts.list(data).map(draft=>{
  const { pages }=SceneProjectExport.scriptLayout({...data,scenes:draft.scenes,titlePage:{enabled:false}});
  return { draft,pages,color:SceneDrafts.color(draft.colorIndex) };
 });
}

function assemblySelection(sources) {
 return data.finalScript || sources[0].pages.map((_,index)=>({draft:sources[0].draft.id,page:index+1}));
}

function assemblyButton(action,label,iconName,attributes='',cls='outline-button') {
 return btn(iconName,'assemble-script',label,cls,'data-assembly="'+action+'" '+attributes);
}

function assemblyLayout(sources,selection) {
 const original=SceneProjectExport.scriptLayout(data);
 const pages=original.title.enabled?[original.pages[0]]:[];
 for(const [index,entry] of selection.entries()){
  const source=sources.find(item=>item.draft.id===entry.draft);
  const manuscriptPage=source?.pages[entry.page-1];
  if(!manuscriptPage)return null;
  const sheet=manuscriptPage.filter(line=>!line.pageNumber);
  sheet.stock=source.color.name==='Production White'?'#ffffff':source.color.swatch;
  const pageNumber=String(index+1)+'.';
  const label=(source.color.label+' · '+source.draft.revisionDate).slice(0,47);
  sheet.push({text:label,x:108,y:756,size:12});
  if(index>0)sheet.push({text:pageNumber,x:540-pageNumber.length*7.2,y:756,size:12,pageNumber:true});
  pages.push(sheet);
 }
 return { pages };
}

function renderFinalScript() {
 const sources=assemblySources(), selection=assemblySelection(sources);
 const empty=selection.some(entry=>!sources.find(source=>source.draft.id===entry.draft)?.pages[entry.page-1]);
 const rows=selection.map((entry,index)=>{
  const source=sources.find(item=>item.draft.id===entry.draft), exists=!!source?.pages[entry.page-1];
  const key='data-index="'+index+'"';
  const items=sources.map(item=>'<option value="'+esc(item.draft.id)+'" '+(item.draft.id===entry.draft?'selected':'')+'>'+
   esc(item.draft.title||'Untitled draft')+' · '+esc(item.color.label)+'</option>').join('');
  const missing=source?'':'<option selected value="'+esc(entry.draft)+'">Missing draft</option>';
  const color=source?'<span class="draft-color" style="--draft-stock:'+source.color.swatch+'">'+esc(source.color.label)+'</span> '+
   '<small class="revision-date">'+esc(source.draft.revisionDate)+'</small>':'';
  return '<li class="assembly-row" '+key+'><strong>'+String(index+1)+'</strong><label>Draft<select aria-label="Draft for final page '+(index+1)+'" data-assembly-field="draft">'+missing+items+'</select></label>'+
   '<label>Source page<input type="number" min="1" max="'+(source?.pages.length||1)+'" value="'+entry.page+'" aria-label="Source page for final page '+(index+1)+'" data-assembly-field="page"></label>'+
   '<div class="assembly-color">'+color+(exists?'':'<small class="beat-warning">Choose an available page</small>')+'</div><div class="assembly-row-tools">'+
   assemblyButton('preview','Preview','file',key+(exists?'':' disabled'),'mini')+
   assemblyButton('up','Move page up','arrowUp',key+(index===0?' disabled':''),'beat-move')+
   assemblyButton('down','Move page down','arrowDown',key+(index===selection.length-1?' disabled':''),'beat-move')+
   assemblyButton('remove','Remove page','trash',key+(selection.length===1?' disabled':''),'beat-move')+'</div></li>';
 }).join('');
 const operations='<div class="story-map-tools">'+assemblyButton('add','Add page','plus')+
  assemblyButton('print','Print final script','file',empty?'disabled':'')+
  assemblyButton('pdf','Download PDF','download',empty?'disabled':'','primary')+'</div>';
 const reset=data.finalScript?assemblyButton('reset','Start from current draft','undo','','mini'):'';
 const body='<p class="muted">The first script page and optional title page stay unnumbered. Page content follows its saved source draft.</p>'+
  '<ol class="assembly-list">'+rows+'</ol>'+reset;
 $('#work').innerHTML=frame(writingTabs)+section('Final script','Choose the draft and source page for each sheet.',operations,body);
 $('.assembly-list').addEventListener('change',event=>{
  const field=event.target.dataset.assemblyField;
  if(!field)return;
  const index=Number(event.target.closest('.assembly-row').dataset.index);
  const revised=selection.map(page=>({...page}));
  if(field==='draft'){
   const source=sources.find(item=>item.draft.id===event.target.value);
   revised[index]={draft:source.draft.id,page:Math.min(revised[index].page,source.pages.length)};
  }else{
   const current=sources.find(source=>source.draft.id===revised[index].draft);
   if(!current||!event.target.valueAsNumber||!event.target.checkValidity()){
    event.target.reportValidity();
    return;
   }
   revised[index].page=event.target.valueAsNumber;
  }
  change(()=>data.finalScript=revised);
  document.querySelector('.assembly-row[data-index="'+index+'"] [data-assembly-field="'+field+'"]')?.focus();
 });
}

function handleAssemblyAction(button) {
 const sources=assemblySources(), selection=assemblySelection(sources);
 const action=button.dataset.assembly, index=Number(button.dataset.index);
 if(action==='print'||action==='pdf'||action==='preview'){
  const layout=assemblyLayout(sources,action==='preview'?[selection[index]]:selection);
  if(!layout)return;
  if(action==='print')printScreenplayLayout(layout);
  if(action==='pdf')download(filename()+'-final-script.pdf',SceneProjectExport.pdf(data,{layout}),'application/pdf');
  if(action==='preview'){
   const page=layout.pages.at(-1);
   const numberText=String(index+1)+'.';
   if(index>0)page.push({text:numberText,x:540-numberText.length*7.2,y:756,size:12,pageNumber:true});
   modalBox('Final page '+(index+1),'<div class="assembly-preview">'+screenplayPageMarkup(page)+'</div>');
  }
  return;
 }
 if(action==='reset'){
  formBox('Reset the final script?','<p>Replace the assembled page selections with the current draft.</p>','Reset pages',
   ()=>change(()=>delete data.finalScript));
  return;
 }
 const next=selection.map(page=>({...page}));
 if(action==='add'){
  if(next.length>=2000){live('The final script can hold up to 2,000 sheets.');return;}
  const previous=next.at(-1);
  const source=sources.find(item=>item.draft.id===previous.draft);
  next.push(source&&previous.page<source.pages.length?{draft:previous.draft,page:previous.page+1}:{draft:sources[0].draft.id,page:1});
 }else if(action==='remove'&&next.length>1){
  next.splice(index,1);
 }else if(action==='up'||action==='down'){
  const target=index+(action==='up'?-1:1);
  [next[target],next[index]]=[next[index],next[target]];
 }else return;
 change(()=>data.finalScript=next);
}
