'use strict';

function validTitlePage(page) {
 if (page === undefined) return true;
 if (!page || typeof page.enabled !== 'boolean' ||
  !['title', 'author', 'credit', 'draft', 'contact'].every(key => typeof page[key] === 'string')) return false;
 const art = page.art;
 return !art || typeof art.src === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(art.src) &&
  [art.width,art.height].every(size=>Number.isInteger(size)&&size>0&&size<=1000);
}

async function grayscaleTitleArt(file) {
 if (file.type !== 'image/png' || file.size > 12_000_000) throw new Error('Choose a PNG under 12 MB.');
 const url = URL.createObjectURL(file);
 try {
  const image = new Image();
  image.src = url;
  await image.decode();
  const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently:true });
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;
  for (let i = 0; i < pixels.length; i += 4) {
   const gray = Math.round(.299 * pixels[i] + .587 * pixels[i+1] + .114 * pixels[i+2]);
   pixels[i] = pixels[i+1] = pixels[i+2] = gray;
  }
  context.putImageData(imageData, 0, 0);
  return {src:canvas.toDataURL('image/jpeg',.88),width:canvas.width,height:canvas.height};
 } finally {
  URL.revokeObjectURL(url);
 }
}

function titlePageDialog() {
 const existing = SceneProjectExport.titleDetails(data);
 const body = field('Title', 'title', existing.title, 'text', true) +
  field('Writing credit', 'credit', existing.credit) + field('Writer', 'author', existing.author) +
  field('Draft label or date (optional)', 'draft', existing.draft) +
  field('Contact details (optional)', 'contact', existing.contact, 'textarea') +
  '<label>Title artwork (optional PNG)<input type="file" name="image" accept="image/png"></label>' +
  (existing.art ? '<label class="beat-create"><input type="checkbox" name="removeArt"> Remove current artwork</label>' : '') +
  '<p class="muted">Artwork is converted to grayscale. For a text-only cover, export the Plain PDF.</p>';
 const hide = existing.enabled ? btn('trash','hide-title-page','Omit title page','mini','type="button"') : '';
 const projectId = data.projectId;
 formBox(existing.enabled ? 'Edit title page' : 'Add title page',body,'Save title page',async values=>{
  const artwork = values.removeArt ? null : existing.art || null;
  try {
   const art = values.image?.size ? await grayscaleTitleArt(values.image) : artwork;
   if(data?.projectId!==projectId)return;
   const page = {enabled:true,art};
   for(const key of ['title','credit','author','draft','contact'])page[key]=values[key].trim();
   change(()=>data.titlePage=page);
   live('Title page saved');
  } catch(error) {
   live(error.message || 'The PNG could not be read.');
  }
 },hide);
}

function editorTitlePage() {
 const title = SceneProjectExport.titleDetails(data);
 if(!title.enabled)return '';
 const artwork=title.art&&safePhoto(title.art.src) ? '<img src="'+safePhoto(title.art.src)+'" alt="Title artwork in grayscale">' : '';
 return '<article class="paper screenplay-cover" style="zoom:'+(zoom/100)+'" aria-label="Unnumbered title page">'+
  '<div class="screenplay-cover-center">'+artwork+'<h1>'+esc(title.title.toUpperCase())+'</h1>'+
  (title.author?'<p>'+esc(title.credit)+'</p><p>'+esc(title.author)+'</p>':'')+'</div>'+
  '<div class="screenplay-cover-footer">'+esc([title.draft,title.contact].filter(Boolean).join('\n'))+'</div></article>';
}

function markScreenplayPages(layout) {
 const paper = $('.screenplay-body');
 if (!paper) return;
 let lastPage=1;
 const boundaries=[];
 for(const [lineId,page] of layout.blockPages){
  if(page>lastPage)boundaries.push([lineId,lastPage+1,page]);
  lastPage=page;
 }
 const fingerprint=JSON.stringify([boundaries,layout.count]);
 if(paper.dataset.pages===fingerprint)return;
 paper.dataset.pages=fingerprint;
 for(const marker of paper.querySelectorAll('.screenplay-page-start'))marker.remove();
 const markers=(first,last)=>Array.from({length:last-first+1},(_,i)=>{
  const page=first+i;
  return '<div class="screenplay-page-start" aria-label="Page '+page+'"><span>'+page+'.</span></div>';
 }).join('');
 for(const [lineId,first,last] of boundaries){
  const line=paper.querySelector('[data-line="'+CSS.escape(lineId)+'"]');
  if(line)line.insertAdjacentHTML('beforebegin',markers(first,last));
 }
 if(lastPage<layout.count)paper.insertAdjacentHTML('beforeend',markers(lastPage+1,layout.count));
}

function screenplayPageMarkup(page) {
 const color=/^#[0-9a-f]{6}$/i.test(page.stock||'')?page.stock:'#ffffff';
 return '<section class="printed-script-page" style="--page-stock:'+color+'">'+page.map(part=>{
  if(part.image)return '<img src="'+safePhoto(part.image.src)+'" alt="" style="left:'+part.x+'pt;bottom:'+part.y+'pt;width:'+part.width+'pt;height:'+part.height+'pt">';
  return '<span style="left:'+part.x+'pt;bottom:'+(part.y-part.size*.23)+'pt;font-size:'+part.size+'pt;font-weight:'+(part.bold?'bold':'normal')+'">'+esc(part.text)+'</span>';
 }).join('')+'</section>';
}

async function printScreenplayLayout(layout=SceneProjectExport.scriptLayout(data)) {
 $('#script-print')?.remove();
 const area = document.createElement('div');
 area.id = 'script-print';
 area.innerHTML = layout.pages.map(screenplayPageMarkup).join('');
 document.body.append(area);
 window.addEventListener('afterprint',()=>area.remove(),{once:true});
 await Promise.all([...area.querySelectorAll('img')].map(image=>image.decode().catch(()=>{})));
 requestAnimationFrame(()=>window.print());
}
