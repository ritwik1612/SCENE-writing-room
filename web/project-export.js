'use strict';

window.SceneProjectExport=(()=>{
 const encoder=new TextEncoder();
 const utf=value=>typeof value==='string'?encoder.encode(value):value;
 function concat(parts){
  const size=parts.reduce((n,p)=>n+p.length,0), buffer=new Uint8Array(size);
  let offset=0;for(const part of parts){buffer.set(part,offset);offset+=part.length;}
  return buffer;
 }
 const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);
  return n>>>0;
 });
 function crc(bytes){
  let n=-1;
  for(const byte of bytes)n=(n>>>8)^crcTable[(n^byte)&255];
  return (n^-1)>>>0;
 }
 function record(length,fields){
  const bytes=new Uint8Array(length), d=new DataView(bytes.buffer);
  for(const [offset,width,value] of fields)if(width===4)d.setUint32(offset,value,true);else d.setUint16(offset,value,true);
  return bytes;
 }
 function zip(entries){
  const now=new Date(), date=((Math.max(1980,now.getFullYear())-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  const time=(now.getHours()<<11)|(now.getMinutes()<<5)|Math.floor(now.getSeconds()/2);
  const local=[],central=[];let offset=0;
  for(const [name,value] of entries){
   const path=utf(name), bytes=utf(value), checksum=crc(bytes), n=bytes.length;
   local.push(record(30,[[0,4,0x04034b50],[4,2,20],[6,2,0x800],[10,2,time],[12,2,date],[14,4,checksum],[18,4,n],[22,4,n],[26,2,path.length]]),path,bytes);
   central.push(record(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,0x800],[12,2,time],[14,2,date],[16,4,checksum],[20,4,n],[24,4,n],[28,2,path.length],[42,4,offset]]),path);
   offset+=30+path.length+n;
  }
  const directory=concat(central);
  return concat([...local,directory,record(22,[[0,4,0x06054b50],[8,2,entries.length],[10,2,entries.length],[12,4,directory.length],[16,4,offset]])]);
 }
 const xml=value=>String(value??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const declaration='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const wordNS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const packageNS='http://schemas.openxmlformats.org/package/2006/relationships';
 const relationshipBase='http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
 function paragraph(text,style='Normal',right=false){
  const lines=String(text??'').replace(/\r\n?/g,'\n').split('\n');
  return '<w:p><w:pPr><w:pStyle w:val="'+style+'"/>'+(right?'<w:jc w:val="right"/>':'')+'</w:pPr><w:r>'+lines.map((s,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(s)+'</w:t>').join('')+'</w:r></w:p>';
 }
 function table(columns,rows,numeric=[]){
  if(!rows.length)return paragraph('No entries yet.');
  const width=9360,sum=columns.reduce((n,col)=>n+col[1],0);
  const widths=columns.map(col=>Math.floor(width*col[1]/sum));
  const border=['top','left','bottom','right','insideH','insideV'].map(n=>'<w:'+n+' w:val="single" w:sz="4" w:color="D9D9D9"/>').join('');
  const all=[columns.map(c=>c[0]),...rows];
  const grid='<w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>';
  const properties='<w:tblPr><w:tblW w:w="'+width+'" w:type="dxa"/><w:tblBorders>'+border+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="105" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="105" w:type="dxa"/></w:tblCellMar></w:tblPr>';
  return '<w:tbl>'+properties+grid+all.map((r,i)=>'<w:tr>'+(i===0?'<w:trPr><w:tblHeader/></w:trPr>':'')+r.map((s,c)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[c]+'" w:type="dxa"/>'+(i===0?'<w:shd w:fill="E9EDF0"/>':'')+'<w:vAlign w:val="top"/></w:tcPr>'+paragraph(s,i===0?'TableHeading':'TableText',numeric.includes(c))+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';
 }
 const heading=text=>paragraph(text,'Heading1');
 function docx(body){
  const types=declaration+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
  const root=declaration+'<Relationships xmlns="'+packageNS+'"><Relationship Id="rId1" Type="'+relationshipBase+'officeDocument" Target="word/document.xml"/></Relationships>';
  const rels=declaration+'<Relationships xmlns="'+packageNS+'"><Relationship Id="rId1" Type="'+relationshipBase+'styles" Target="styles.xml"/></Relationships>';
  const style=(id,name,size,props='',run='')=>'<w:style w:type="paragraph" w:styleId="'+id+'"'+(id==='Normal'?' w:default="1"':'')+'><w:name w:val="'+name+'"/>'+(id!=='Normal'?'<w:basedOn w:val="Normal"/>':'')+'<w:qFormat/><w:pPr>'+props+'</w:pPr><w:rPr>'+run+'<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:color w:val="1F1F1F"/><w:sz w:val="'+size+'"/><w:szCs w:val="'+size+'"/></w:rPr></w:style>';
  const styles=declaration+'<w:styles xmlns:w="'+wordNS+'">'+
   style('Normal','Normal',24,'<w:spacing w:after="120" w:line="264" w:lineRule="auto"/>')+
   style('Title','Title',36,'<w:keepNext/><w:spacing w:after="120"/>','<w:b/>')+
   style('Heading1','heading 1',30,'<w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/>','<w:b/>')+
   style('TableText','Table Text',22,'<w:spacing w:after="0" w:line="248" w:lineRule="auto"/>')+
   style('TableHeading','Table Heading',22,'<w:keepNext/><w:spacing w:after="0"/>','<w:b/>')+'</w:styles>';
  const document=declaration+'<w:document xmlns:w="'+wordNS+'"><w:body>'+body+'<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>';
  return zip([['[Content_Types].xml',types],['_rels/.rels',root],['word/document.xml',document],['word/_rels/document.xml.rels',rels],['word/styles.xml',styles]]);
 }
 function money(value,currency){
  return new Intl.NumberFormat('en-US',{style:'currency',currency,currencyDisplay:'code'}).format(value);
 }
 const pad=n=>String(n).padStart(2,'0');
 const sceneName=(project,sid)=>{
  const i=project.scenes.findIndex(s=>s.id===sid);
  return i<0?'Unassigned scene':String(i+1)+' '+project.scenes[i].slug;
 };
 const titleBlock=(project,kind)=>paragraph(project.title+' - '+kind,'Title')+paragraph([project.author,project.draft].filter(Boolean).join(', '));
 function planning(project){
  const outline=project.scenes.map((s,n)=>[String(n+1),s.slug,s.status,s.synopsis||'']);
  const detailLabels={behavior:'Behavior',appearance:'Physical attributes',voice:'Voice and mannerisms',motivation:'Goals and fears',backstory:'Backstory and relationships'};
  const cast=(project.characters||[]).map(c=>[c.name,c.role,
   [c.bio,c.casting?.actor?'Reference actor: '+c.casting.actor:'',
    ...Object.entries(detailLabels).filter(([key])=>c.profile?.[key]).map(([key,label])=>label+': '+c.profile[key])].filter(Boolean).join('\n')]);
  const notes=(project.notes||[]).map(n=>paragraph(n.title,'Heading1')+(n.blocks ?
   n.blocks.map(b=>paragraph(b.type==='image'?'[Image: '+(b.text||'see Project Notes.html')+']':b.text)).join('') :
   paragraph(n.text))).join('');
  const sceneNotes=project.scenes.filter(s=>s.notes?.trim()).map(s=>[sceneName(project,s.id),s.notes]);
  const refs=(project.slides||[]).flatMap(s=>(s.references||[]).map(r=>[r.kind+' - '+r.name,[r.film,r.performer].filter(Boolean).join(', '),r.role,r.note]));
  const story=project.storyMap;
  const beats=story?.lanes.flatMap(lane=>story.beats.filter(beat=>beat.lane===lane.id).map(beat=>
   [lane.title,beat.title,[beat.summary,beat.goal&&'Goal: '+beat.goal,beat.obstacle&&'Obstacle: '+beat.obstacle,beat.turn&&'Turn: '+beat.turn].filter(Boolean).join('\n')]));
  const sheet=story?.beatSheet;
  const sheetRows=sheet?.enabled?sheet.entries.map((entry,index)=>[saveTheCatBeats[index][0],entry.scene?sceneName(project,entry.scene):'',entry.note]):[];
  return docx(titleBlock(project,'Planning')+(project.logline?heading('Logline')+paragraph(project.logline):'')+
   (beats?.length?heading('Story map')+table([['Sequence',14],['Beat',21],['Story notes',34]],beats):'')+
   (sheetRows.length?heading('Save the Cat beat sheet')+table([['Beat',16],['Linked scene',21],['Notes',32]],sheetRows):'')+
   heading('Scene outline')+table([['No.',5],['Scene',23],['Stage',12],['Synopsis',29]],outline)+
   heading('Characters')+table([['Character',17],['Role',14],['Description',38]],cast)+
   heading('Scene notes')+table([['Scene',25],['Note',44]],sceneNotes)+
   (refs.length?heading('Casting and performance references')+table([['Reference',18],['Film and performer',19],['Role',10],['Note',22]],refs):'')+
   heading('Project notes')+(notes||paragraph('No project notes yet.')));
 }
 function production(project){
  const currency=project.currency||'USD',budget=project.budget||[],shots=project.shots||[];
  const schedule=(project.schedule||[]).slice().sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.call.localeCompare(b.call));
  const breakdown=project.scenes.flatMap(s=>(s.tags||[]).map(t=>[sceneName(project,s.id),t.kind,t.name]));
  const indices=new Map();
  return docx(titleBlock(project,'Production')+
   heading('Shoot schedule')+table([['Date',14],['Call time',10],['Scene',24],['Location',21]],schedule.map(d=>[d.date||'Unscheduled',d.call||'',sceneName(project,d.scene),d.location]))+
   heading('Scene breakdown')+table([['Scene',28],['Department',16],['Item',25]],breakdown)+
   heading('Shot list')+table([['Shot',7],['Scene',16],['Type / movement',13],['Equipment',11],['Description',15],['Status',7]],shots.map(a=>{
    const position=project.scenes.findIndex(s=>s.id===a.scene);
    const next=(indices.get(a.scene)||0)+1;indices.set(a.scene,next);
    return [(position>=0?String(position+1):'--')+'.'+(a.number||pad(next)),sceneName(project,a.scene),[a.size,a.move].filter(Boolean).join(', '),a.equipment||'',a.description,a.done?'Done':'Planned'];
   }))+
   heading('Budget')+paragraph('Estimated total: '+money(budget.reduce((n,b)=>n+Number(b.quantity)*Number(b.rate),0),currency))+
   table([['Department',13],['Expense',20],['Qty',7],['Rate',14],['Amount',15]],budget.map(b=>[b.department,b.name,b.quantity,money(b.rate,currency),money(b.quantity*b.rate,currency)]),[2,3,4]));
 }
 const winExtra=Array.from('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ');
 const winBytes=[128,130,131,132,133,134,135,136,137,138,139,140,142,145,146,147,148,149,150,151,152,153,154,155,156,158,159];
 const ansiCode=c=>{
  const n=c.codePointAt(0);
  return n>=32&&n<=126||n>=160&&n<=255?n:winBytes[winExtra.indexOf(c)];
 };
 const pdfText=text=>'('+Array.from(text,c=>{
  const n=ansiCode(c);
  return n>=32&&n<=126&&!['(',')','\\'].includes(c)?c:'\\'+n.toString(8).padStart(3,'0');
 }).join('')+')';
 const clean=text=>String(text??'').replace(/\t/g,'    ').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g,'');
 const length=text=>Array.from(text).length;
 function wrapped(text,width){
  return clean(text).split('\n').flatMap(line=>{
   const words=line.trim().split(/\s+/);let result=[],current='';
   for(const word of words){
    if(length(word)>width){
     if(current)result.push(current);
     const chars=Array.from(word);for(let i=0;i<chars.length;i+=width)result.push(chars.slice(i,i+width).join(''));
     current='';continue;
    }
    if(current&&length(current)+1+length(word)>width){result.push(current);current=word;}
    else current=current?current+' '+word:word;
   }
   result.push(current);return result;
  });
 }
 function titleDetails(project){
  const cover=project.titlePage||{};
  return {enabled:cover.enabled!==false,title:cover.title||project.title,author:cover.author??project.author,
   credit:cover.credit||'Written by',contact:cover.contact||'',draft:cover.draft??project.draft,art:cover.art};
 }
 function scriptLayout(project,{plain=false}={}){
  const center=(text,y,bold=false,size=12)=>({text,x:(612-length(text)*size*.6)/2,y,bold,size});
  const title=titleDetails(project);
  const titleLines=wrapped(title.title.toUpperCase(),52).slice(0,5);
  const cover=titleLines.map((text,i)=>center(text,434-i*16,true));
  if(title.art&&!plain&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(title.art.src)&&title.art.width>0&&title.art.height>0){
   const scale=Math.min(360/title.art.width,144/title.art.height);
   const width=title.art.width*scale,height=title.art.height*scale;
   cover.push({image:title.art,x:(612-width)/2,y:462,width,height});
  }
  if(title.author){
   const y=403-titleLines.length*16;
   cover.push(center(clean(title.credit).slice(0,65),y));
   wrapped(title.author,60).slice(0,4).forEach((text,i)=>cover.push(center(text,y-18-i*14)));
  }
  const footer=[title.draft,title.contact].filter(Boolean).flatMap(value=>wrapped(value,50)).slice(0,6);
  footer.forEach((text,i)=>cover.push({text,x:108,y:72+(footer.length-i-1)*14,size:12}));
  const pages=title.enabled?[cover]:[];
  let page=null,row=0,bodyPage=0,character='';
  const blockPages=new Map();
  function pageStart(){
   page=[];pages.push(page);row=0;bodyPage++;
   if(bodyPage>1){const text=String(bodyPage)+'.';page.push({text,x:540-length(text)*7.2,y:756,size:12,pageNumber:true});}
  }
  function put(text,x,bold=false){
   if(row>=54)pageStart();
   page.push({text,x,y:720-row*12,bold,size:12});
   row++;
  }
  const formats={scene:[108,60],action:[108,60],character:[266,37],dialogue:[180,35],paren:[223,28],transition:[108,60]};
  const blocks=project.scenes.flatMap(s=>[{id:'heading-'+s.id,type:'scene',text:s.slug},...s.body]);
  const visible=blocks.filter(b=>b.type==='scene'||b.text.trim());
  pageStart();
  visible.forEach((block,i)=>{
   const [left,max,bold]=formats[block.type]||formats.action;
   const lines=wrapped(block.text,max);
   const follows=visible[i+1]?.type;
   const heading=['scene','subheading','montage','series'].includes(block.type);
   const lead=heading||['action','character','transition'].includes(block.type)?1:0;
   let followingRows=0;
   if(block.type==='scene'&&follows==='action')followingRows=2;
   if(block.type==='character'&&(follows==='paren'||follows==='dialogue')){
    followingRows=Math.min(2,wrapped(visible[i+1].text,formats[follows][1]).length);
    if(follows==='paren'&&visible[i+2]?.type==='dialogue')followingRows+=Math.min(2,wrapped(visible[i+2].text,35).length);
   }
   if(row&&row+lead+(followingRows?lines.length:Math.min(lines.length,2))+followingRows>54)pageStart();
   if(lead&&row)row++;
   if(block.type==='character')character=clean(block.text).trim();
   else if(block.type!=='dialogue'&&block.type!=='paren')character='';
   if(block.type==='dialogue'&&character&&row===54)pageStart();
   blockPages.set(block.id,bodyPage);
   for(let n=0;n<lines.length;n++){
    const t=lines[n];
    if(block.type==='dialogue'&&character&&row===53&&n<lines.length-1){
     put('(MORE)',266);
     pageStart();
     put(character.replace(/\s*\(CONT'D\)$/i,'').slice(0,27)+" (CONT'D)",266);
    }
    const x=block.type==='transition'?Math.max(left,540-length(t)*7.2):left;
    put(t,x,Boolean(bold));
   }
  });
  return {pages,blockPages,count:bodyPage,title};
 }
 function pdf(project,options){
  const objects=[null,null], pageIds=[];
  const add=value=>(objects.push(utf(value)),objects.length);
  const stream=(meta,body)=>concat([utf('<< /Length '+body.length+' '+meta+' >>\nstream\n'),body,utf('\nendstream')]);
  const normal=add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');
  const bold=add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>');
  const {pages}=options?.layout||scriptLayout(project,options);
  for(const page of pages){
   let commands,resource;
   const lines=page.filter(line=>!line.image);
   const artwork=page.find(line=>line.image);
   const imageBytes=image=>Uint8Array.from(atob(image.split(',')[1]),c=>c.charCodeAt(0));
   if(lines.some(line=>Array.from(line.text).some(c=>ansiCode(c)===undefined))){
    const canvas=document.createElement('canvas'), scale=2;
    canvas.width=612*scale;canvas.height=792*scale;
    const ctx=canvas.getContext('2d');ctx.scale(scale,scale);ctx.fillStyle=page.stock||'#fff';ctx.fillRect(0,0,612,792);ctx.fillStyle='#171717';
    for(const line of lines){
     ctx.font=(line.bold?'bold ':'')+line.size+'px "Courier New", monospace';
     ctx.fillText(line.text,line.x,792-line.y,Math.max(12,length(line.text)*line.size*.6));
    }
    const image=imageBytes(canvas.toDataURL('image/jpeg',.92));
    const img=add(stream('/Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode',image));
    commands='q 612 0 0 792 0 0 cm /Im0 Do Q';resource='/XObject << /Im0 '+img+' 0 R >>';
   }else{
    commands=lines.map(line=>'BT /'+(line.bold?'F2':'F1')+' '+line.size+' Tf 1 0 0 1 '+line.x.toFixed(2)+' '+line.y+' Tm '+pdfText(line.text)+' Tj ET').join('\n');
    if(/^#[0-9a-f]{6}$/i.test(page.stock||'')){
     const rgb=page.stock.slice(1).match(/../g).map(channel=>(parseInt(channel,16)/255).toFixed(4)).join(' ');
     commands='q '+rgb+' rg 0 0 612 792 re f Q\n'+commands;
    }
    resource='/Font << /F1 '+normal+' 0 R /F2 '+bold+' 0 R >>';
   }
   if(artwork){
    const image=artwork.image;
    const object=add(stream('/Type /XObject /Subtype /Image /Width '+image.width+' /Height '+image.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',imageBytes(image.src)));
    const draw='q '+artwork.width.toFixed(2)+' 0 0 '+artwork.height.toFixed(2)+' '+artwork.x.toFixed(2)+' '+artwork.y+' cm /CoverArt Do Q';
    if(resource.startsWith('/XObject'))resource=resource.replace('/XObject <<','/XObject << /CoverArt '+object+' 0 R');
    else resource+=' /XObject << /CoverArt '+object+' 0 R >>';
    commands+='\n'+draw;
   }
   const content=add(stream('',utf(commands)));
   pageIds.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << '+resource+' >> /Contents '+content+' 0 R >>'));
  }
  objects[0]=utf('<< /Type /Catalog /Pages 2 0 R >>');
  objects[1]=utf('<< /Type /Pages /Count '+pageIds.length+' /Kids ['+pageIds.map(n=>n+' 0 R').join(' ')+'] >>');
  const parts=[utf('%PDF-1.4\n'), Uint8Array.from([37,226,227,207,211,10])];let offset=parts[0].length+parts[1].length;
  const offsets=[];
  objects.forEach((obj,index)=>{
   offsets.push(offset);
   const head=utf((index+1)+' 0 obj\n'), tail=utf('\nendobj\n');
   parts.push(head,obj,tail);offset+=head.length+obj.length+tail.length;
  });
  const xref='xref\n0 '+(offsets.length+1)+'\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+(offsets.length+1)+' /Root 1 0 R >>\nstartxref\n'+offset+'\n%%EOF\n';
  return concat([...parts,utf(xref)]);
 }
 function bundle(project,extras){
  const entries=[
   ['Screenplay.pdf',pdf(project)],['Planning.docx',planning(project)],['Production.docx',production(project)],
   ['Pitch Deck.html',extras.pitch],['Budget.csv',extras.budget],['Screenplay.fountain',extras.fountain],
   ['SCENE Project Backup.json',JSON.stringify(project,null,2)]
  ];
  if(extras.notes)entries.push(['Project Notes.html',extras.notes]);
  return zip(entries);
 }
 function readBackupZip(buffer){
  const bytes=new Uint8Array(buffer), header=new DataView(buffer), decoder=new TextDecoder('utf-8',{fatal:true});
  let offset=0;
  while(offset+30<=bytes.length&&header.getUint32(offset,true)===0x04034b50){
   const flags=header.getUint16(offset+6,true),method=header.getUint16(offset+8,true),size=header.getUint32(offset+18,true);
   const nameLength=header.getUint16(offset+26,true),extraLength=header.getUint16(offset+28,true);
   const nameStart=offset+30,start=nameStart+nameLength+extraLength,end=start+size;
   if((flags&9)||end>bytes.length)break;
   if(decoder.decode(bytes.subarray(nameStart,nameStart+nameLength))==='SCENE Project Backup.json'){
    const backup=bytes.subarray(start,end);
    if(method!==0||size>8_000_000||crc(backup)!==header.getUint32(offset+14,true))break;
    return decoder.decode(backup);
   }
   offset=end;
  }
  throw new Error('This ZIP does not contain a readable SCENE project backup.');
 }
 return {bundle,pdf,scriptLayout,titleDetails,readBackupZip};
})();
