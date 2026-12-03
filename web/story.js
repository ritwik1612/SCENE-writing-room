'use strict';

const characterProfiles = {
 behavior: 'Behavior and temperament',
 appearance: 'Physical attributes',
 voice: 'Voice and mannerisms',
 motivation: 'Goals, fears, and contradictions',
 backstory: 'Backstory and relationships'
};
const portraitStyles = ['Unspecified', 'Male', 'Female'];
const storyImageTypes = 'image/png,image/jpeg,image/webp,image/gif';

function commonsLink(value, image = false) {
 try {
  const url = new URL(value);
  const origins = image ? ['https://upload.wikimedia.org', 'https://thumb.wikimedia.org'] : ['https://commons.wikimedia.org'];
  const prefix = image ? '/wikipedia/commons/' : '/wiki/File:';
  if (!origins.includes(url.origin) || !url.pathname.startsWith(prefix)) return '';
  if (image) url.search = '';
  return url.href;
 } catch {
  return '';
 }
}

function validCharacterDetails(character) {
 const { silhouette, profile, casting } = character;
 return (silhouette === undefined || portraitStyles.includes(silhouette)) &&
  (profile === undefined || profile && Object.keys(characterProfiles).every(key => typeof profile[key] === 'string')) &&
  (casting === undefined || casting && typeof casting.actor === 'string' &&
   typeof casting.image === 'string' && (!casting.image || safePhoto(casting.image)) &&
   ['source', 'credit'].every(key => typeof casting[key] === 'string') &&
   (!casting.source || commonsLink(casting.source)));
}

function validNoteBlocks(note) {
 return note.blocks === undefined || Array.isArray(note.blocks) &&
  note.blocks.every(block => block && typeof block.text === 'string' &&
   (block.type === 'text' || block.type === 'image' && typeof block.image === 'string' && safePhoto(block.image)));
}

function saveStoryEntry(collection, original, entry) {
 const list = data[collection], index = list.indexOf(original);
 const entries = list.slice();
 if (index < 0) entries.push(entry);
 else entries[index] = entry;
 const previous = data;
 const updated = { ...data, [collection]: entries };
 data = updated;
 if (!save(true)) {
  data = previous;
  return false;
 }
 data = previous;
 checkpoint();
 data = updated;
 closeModal();
 render();
 return true;
}

function characterPortrait(character) {
 const image = safePhoto(character.casting?.image);
 if (image) return '<img class="cast-portrait" src="' + image + '" alt="">';
 const female = character.silhouette === 'Female';
 const hair = female ? '<path d="M22 43c0-17 8-28 18-28s18 11 18 28v17H22z" fill="currentColor" opacity=".75"/>' : '';
 const shoulders = female ? 'M14 84c0-13 10-22 22-24v-8h8v8c12 2 22 11 22 24z' : 'M9 84c1-13 12-20 25-23v-9h12v9c13 3 24 10 25 23z';
 return '<span class="cast-portrait cast-silhouette" aria-hidden="true"><svg viewBox="0 0 80 84">' + hair +
  '<ellipse cx="40" cy="37" rx="' + (female ? 13 : 15) + '" ry="19"/><path d="' + shoulders + '"/></svg></span>';
}

function characterCard(character) {
 const key = 'data-id="' + esc(character.id) + '"';
 const actor = character.casting?.actor;
 return '<article class="card cast-card">' + characterPortrait(character) + '<h3>' + esc(character.name) +
  '</h3><span class="pill cast">' + esc(character.role) + '</span>' +
  (actor ? '<p class="casting-credit"><strong>' + (data.realDemo ? 'Film cast' : 'Reference actor') + '</strong> ' + esc(actor) + '</p>' : '') +
  (character.bio ? '<p class="cast-summary">' + esc(character.bio) + '</p>' : '') +
  '<div class="card-actions">' + btn('edit', 'edit-cast', 'Open profile', 'outline-button', key) +
  btn('users', 'edit-cast', 'Personality', 'mini', key + ' data-tab="Personality"') + '</div></article>';
}

function imageUpload(label, name) {
 return '<label>' + esc(label) + '<input type="file" name="' + name + '" accept="' + storyImageTypes + '"></label>';
}

function editorButton(label, action, attributes = '') {
 return '<button type="button" class="outline-button" data-editor="' + action + '" ' + attributes + '>' + esc(label) + '</button>';
}

function editorMessage(target, message) {
 target.textContent = message;
}

async function searchActorPhotos(name) {
 const params = new URLSearchParams({
  action: 'query', format: 'json', origin: '*', generator: 'search',
  gsrnamespace: '6', gsrlimit: '12', gsrsearch: '"' + name.replaceAll('"', '') + '" filetype:bitmap',
  prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '480',
  iiextmetadatafilter: 'Artist|LicenseShortName'
 });
 const response = await fetch('https://commons.wikimedia.org/w/api.php?' + params, {
  credentials: 'omit', signal: AbortSignal.timeout(12000)
 });
 if (!response.ok) throw new Error('Image search is unavailable right now.');
 const result = await response.json();
 if (result.error) throw new Error('Image search is unavailable right now.');
 const plain = value => {
  const template = document.createElement('template');
  template.innerHTML = value ?? '';
  return template.content.textContent.trim().slice(0, 200);
 };
 const mentionsActor = page => page.title.toLowerCase().includes(name.toLowerCase());
 return Object.values(result.query?.pages || {}).sort((a,b) => Number(mentionsActor(b)) - Number(mentionsActor(a)) || a.index - b.index).flatMap(page => {
  const info = page.imageinfo?.[0], thumb = commonsLink(info?.thumburl, true);
  const source = commonsLink(info?.descriptionurl);
  if (!thumb || !source) return [];
  const meta = info.extmetadata || {};
  return [{ thumb, source, title: page.title.replace(/^File:/, '').replace(/\.[^.]+$/, ''),
   credit: [plain(meta.Artist?.value), plain(meta.LicenseShortName?.value)].filter(Boolean).join(' · ') }];
 });
}

function characterEditor(original, openingTab = 'Overview') {
 const character = {
  id: original?.id || id(), name: original?.name || '', role: original?.role || 'Supporting', bio: original?.bio || '',
  silhouette: original?.silhouette || 'Unspecified',
  profile: Object.fromEntries(Object.keys(characterProfiles).map(key => [key, original?.profile?.[key] || ''])),
  casting: { actor: '', image: '', source: '', credit: '', ...original?.casting }
 };
 let tab = openingTab, busy = false;
 const tabs = ['Overview', 'Personality', 'Casting'];
 const tabId = label => 'character-tab-' + label.toLowerCase();

 function portraitPanel() {
  const { source, credit, image } = character.casting;
  return characterPortrait(character) + (credit ? '<small class="portrait-credit">' + esc(credit) + '</small>' : '') +
   (source ? '<a class="portrait-source" href="' + esc(source) + '" target="_blank" rel="noopener noreferrer">Photo source</a>' : '') +
   (image ? editorButton('Remove portrait', 'remove-portrait') : '');
 }

 function panel() {
  if (tab === 'Personality') return Object.entries(characterProfiles).map(([key, label]) =>
   field(label, key, character.profile[key], 'textarea')).join('');
  if (tab === 'Casting') return '<div class="casting-fields"><div class="casting-current">' + portraitPanel() +
   '</div><div class="casting-search">' + field('Reference actor name', 'actor', character.casting.actor) +
   '<div class="story-actions">' + editorButton('Search web images', 'search-portraits') + '</div>' +
   imageUpload('Upload a portrait', 'portrait') + '</div></div><div class="portrait-results"></div>';
  return field('Character name', 'name', character.name, 'text', true) + field('Story role', 'role', character.role) +
   select('Fallback silhouette', 'silhouette', portraitStyles, character.silhouette) + field('Character summary', 'bio', character.bio, 'textarea');
 }

 function show(focusTab = false) {
  const tabsHTML = tabs.map(label => '<button type="button" class="tab' + (label === tab ? ' active' : '') +
   '" id="' + tabId(label) + '" role="tab" aria-selected="' + (label === tab) +
   '" aria-controls="character-panel" data-editor="tab" data-tab="' + label + '">' + label + '</button>').join('');
  const remove = original ? btn('trash', 'delete-entity', 'Delete character', 'mini',
   'type="button" data-kind="cast" data-id="' + esc(character.id) + '"') : '';
  modalBox(original ? character.name : 'New character', '<form class="form story-form" id="character-form">' +
   '<div class="tabs story-tabs" role="tablist" aria-label="Character profile">' + tabsHTML + '</div>' +
   '<div id="character-panel" role="tabpanel" aria-labelledby="' + tabId(tab) + '">' + panel() +
   '</div><p class="story-message" role="status"></p><div class="dialog-actions">' + remove +
   '<button type="button" data-action="close" class="outline-button">Cancel</button><button class="primary" type="submit">Save character</button></div></form>');
  dialog.className = 'story-dialog';
  const form = $('#character-form');
  const status = form.querySelector('.story-message');
  const panelResults = form.querySelector('.portrait-results');
  let results = [], searchAttempt = 0;

  form.addEventListener('input', event => {
   const control = event.target;
   if (control.name === 'actor') {
    character.casting.actor = control.value;
    searchAttempt++;
    results = [];
    panelResults.replaceChildren();
    editorMessage(status, '');
   }
   else if (Object.hasOwn(characterProfiles, control.name)) character.profile[control.name] = control.value;
   else if (['name', 'role', 'bio', 'silhouette'].includes(control.name)) character[control.name] = control.value;
  });
  form.addEventListener('submit', event => {
   event.preventDefault();
   if (busy) return;
   character.name = character.name.trim();
   character.casting.actor = character.casting.actor.trim();
   if (!character.name) {
    tab = 'Overview';
    show();
    $('#character-form [name="name"]').focus();
    return;
   }
   if (!saveStoryEntry('characters', original, character)) editorMessage(status, 'Storage is full. Remove the portrait or free some project storage, then save again.');
  });

  async function usePortrait(fileTask, credit = '', source = '') {
   if (busy) return;
   busy = true;
   editorMessage(status, 'Preparing portrait…');
   try {
    const image = await referencePhoto(await fileTask(), 580);
    if (!form.isConnected || !dialog.open) return;
    Object.assign(character.casting, { image, credit, source });
    form.querySelector('.casting-current').innerHTML = portraitPanel();
    editorMessage(status, 'Portrait selected. Save the character to keep it.');
   } catch (error) {
    editorMessage(status, error.message);
   } finally {
    busy = false;
   }
  }

  form.addEventListener('change', event => {
   if (event.target.name === 'portrait' && event.target.files[0]) usePortrait(() => event.target.files[0]);
  });
  form.addEventListener('click', async event => {
   const button = event.target.closest('[data-editor]');
   if (!button) return;
   if (button.dataset.editor === 'tab') {
    if (busy) return;
    tab = button.dataset.tab;
    show(true);
   } else if (button.dataset.editor === 'remove-portrait' && !busy) {
    Object.assign(character.casting, { image: '', credit: '', source: '' });
    form.querySelector('.casting-current').innerHTML = portraitPanel();
   } else if (button.dataset.editor === 'search-portraits' && !busy) {
    const query = character.casting.actor.trim().slice(0, 100);
    if (!query) {
     editorMessage(status, 'Enter an actor’s name to search.');
     form.elements.actor.focus();
     return;
    }
    const attempt = ++searchAttempt;
    panelResults.replaceChildren();
    editorMessage(status, 'Searching Wikimedia Commons…');
    const more = '<a class="portrait-source" href="https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&amp;search=' +
     esc(encodeURIComponent(query)) + '" target="_blank" rel="noopener noreferrer">Search in browser</a>';
    try {
     const photos = await searchActorPhotos(query);
     if (attempt !== searchAttempt || !form.isConnected) return;
     results = photos;
     const choices = photos.map((photo, index) => '<button type="button" class="portrait-choice" data-editor="choose-portrait" data-index="' + index +
      '" aria-label="Use photo ' + esc(photo.title) + '"><img src="' + esc(photo.thumb) + '" alt="" loading="lazy" referrerpolicy="no-referrer"><span>' +
      esc(photo.title) + '</span></button>').join('');
     panelResults.innerHTML = (choices ? '<div class="portrait-grid">' + choices + '</div>' : '') + more;
     editorMessage(status, photos.length ? 'Choose a photo to attach.' : 'No web images found. Try a different spelling or upload a portrait.');
    } catch (error) {
     if (attempt !== searchAttempt || !form.isConnected) return;
     panelResults.innerHTML = more;
     editorMessage(status, 'Web search is unavailable. Search in your browser or upload a portrait.');
    }
   } else if (button.dataset.editor === 'choose-portrait') {
    const photo = results[Number(button.dataset.index)];
    if (!photo) return;
    await usePortrait(async () => {
     const response = await fetch(photo.thumb, { credentials: 'omit', signal: AbortSignal.timeout(12000) });
     if (!response.ok) throw new Error('This photo could not be downloaded. Try another image.');
     return response.blob();
    }, (photo.credit ? photo.credit + ' · ' : '') + 'Wikimedia Commons', photo.source);
   }
  });
  form.addEventListener('keydown', event => {
   if (event.target.getAttribute('role') !== 'tab' || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
   event.preventDefault();
   if (busy) return;
   tab = tabs[(tabs.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
   show(true);
  });
  if (focusTab) document.getElementById(tabId(tab)).focus();
 }
 show();
}

function noteCard(note) {
 const images = (note.blocks || []).filter(block => block.type === 'image');
 const open = btn('expand', 'edit-note', 'Open full screen', 'outline-button', 'data-id="' + esc(note.id) + '"');
 return '<article class="card note-card"><h3>' + esc(note.title) + '</h3>' +
  (note.text ? '<p class="note-preview">' + esc(note.text) + '</p>' : '') +
  (images.length ? '<small class="muted">' + images.length + (images.length === 1 ? ' image' : ' images') + '</small>' : '') +
  '<div class="card-actions">' + open + '</div></article>';
}

function projectNotesHtml(project) {
 if (!project.notes.some(note => note.blocks?.some(block => block.type === 'image'))) return '';
 const sections = project.notes.map(note => {
  const blocks = note.blocks || [{ type: 'text', text: note.text }];
  const content = blocks.map(block => block.type === 'image' ?
   '<figure><img src="' + safePhoto(block.image) + '" alt="' + esc(block.text) + '">' +
    (block.text ? '<figcaption>' + esc(block.text) + '</figcaption>' : '') + '</figure>' :
   '<p>' + esc(block.text) + '</p>').join('');
  return '<section><h2>' + esc(note.title) + '</h2>' + content + '</section>';
 }).join('');
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>' + esc(project.title) + ' — Project notes</title><style>body{font:17px/1.65 Georgia,serif;margin:30px auto;max-width:760px;padding:0 20px;color:#211c17;background:#fbf7ee}' +
  'section{border-top:1px solid #bca98c;margin:26px 0}p{white-space:pre-wrap}figure{margin:1em 0}img{max-width:100%;height:auto}figcaption{font-size:14px}</style>' +
  '<main><h1>' + esc(project.title) + ' — Project notes</h1>' + sections + '</main></html>';
}

function noteEditor(original) {
 const note = { id: original?.id || id(), title: original?.title || '',
  blocks: structuredClone(original?.blocks || [{ type: 'text', text: original?.text || '' }]) };
 let insertion = { index: 0 }, busy = false;
 const remove = original ? btn('trash', 'delete-entity', 'Delete note', 'mini',
  'type="button" data-kind="note" data-id="' + esc(note.id) + '"') : '';
 const actions = '<div class="story-actions">' + remove + '<button type="button" data-action="close" class="outline-button">Close</button>' +
  '<button type="submit" class="primary">Save note</button></div>';
 modal('<form class="note-editor" id="note-form"><header class="note-header">' + field('Note title', 'title', note.title, 'text', true) +
  actions + '</header><div class="note-scroll"><div class="note-sheet"><p class="story-message" role="status"></p>' +
  '<div class="story-actions">' + editorButton('Add text at top', 'note-text', 'data-index="0"') +
  editorButton('Insert image at top', 'note-image', 'data-index="0"') + '</div><div class="note-blocks"></div></div></div>' +
  '<input type="file" name="note-image" accept="' + storyImageTypes + '" hidden></form>');
 dialog.className = 'note-dialog';
 const form = $('#note-form'), canvas = form.querySelector('.note-blocks'), status = form.querySelector('.story-message');
 const picker = form.elements['note-image'];

 function showBlocks(focus = -1) {
  canvas.innerHTML = note.blocks.map((block, index) => {
   const image = block.type === 'image';
   const control = image ? '<figure><img src="' + safePhoto(block.image) + '" alt="' + esc(block.text) + '">' +
    '<figcaption><input class="note-block-input" aria-label="Image caption" placeholder="Image caption (optional)" value="' + esc(block.text) + '"></figcaption></figure>' :
    '<textarea class="note-block-input" aria-label="Note text ' + (index + 1) + '" rows="3" placeholder="Write here…">' + esc(block.text) + '</textarea>';
   return '<section class="note-block" data-block="' + index + '">' + control + '<div class="story-actions note-block-actions">' +
    editorButton('Add text below', 'note-text', 'data-index="' + (index + 1) + '"') +
    editorButton(image ? 'Insert image below' : 'Insert image at cursor', 'note-image',
     'data-index="' + (index + 1) + '"' + (image ? '' : ' data-split="true"')) +
    editorButton('Remove block', 'note-remove', 'data-index="' + index + '"') + '</div></section>';
  }).join('');
  if (focus >= 0) canvas.querySelector('[data-block="' + focus + '"] .note-block-input')?.focus();
 }

 async function addImage(file, { index, offset }) {
  if (busy) return;
  busy = true;
  editorMessage(status, 'Preparing image…');
  try {
   const image = await referencePhoto(file, 1000);
   if (!form.isConnected || !dialog.open) return;
   const photo = { type: 'image', image, text: '' };
   const textBlock = note.blocks[index - 1];
   if (textBlock?.type === 'text' && offset === 0 && textBlock.text) {
    index--;
   } else if (textBlock?.type === 'text' && offset > 0 && offset < textBlock.text.length) {
    const after = textBlock.text.slice(offset);
    textBlock.text = textBlock.text.slice(0, offset);
    note.blocks.splice(index, 0, { type: 'text', text: after });
   }
   note.blocks.splice(index, 0, photo);
   showBlocks(index);
   editorMessage(status, '');
  } catch (error) {
   editorMessage(status, error.message);
  } finally {
   busy = false;
  }
 }

 form.addEventListener('click', event => {
  const button = event.target.closest('[data-editor]');
  if (!button || busy) return;
  const index = Number(button.dataset.index);
  if (button.dataset.editor === 'note-image') {
   insertion = { index, offset: button.dataset.split && button.closest('.note-block').querySelector('textarea').selectionStart };
   picker.click();
  } else if (button.dataset.editor === 'note-remove') {
   note.blocks.splice(index, 1);
   showBlocks(Math.min(index, note.blocks.length - 1));
  } else if (button.dataset.editor === 'note-text') {
   note.blocks.splice(index, 0, { type: 'text', text: '' });
   showBlocks(index);
  }
 });
 form.addEventListener('input', event => {
  const block = event.target.closest('[data-block]');
  if (block && event.target.matches('.note-block-input')) {
   note.blocks[Number(block.dataset.block)].text = event.target.value;
   if (event.target.tagName === 'INPUT') block.querySelector('img').alt = event.target.value;
  }
 });
 picker.addEventListener('change', () => {
  const file = picker.files[0];
  picker.value = '';
  if (file) addImage(file, insertion);
 });
 form.addEventListener('paste', event => {
  const file = [...event.clipboardData.files].find(item => storyImageTypes.includes(item.type));
  const block = event.target.closest('[data-block]');
  if (!file || !block) return;
  event.preventDefault();
  addImage(file, { index: Number(block.dataset.block) + 1, offset: event.target.tagName === 'TEXTAREA' ? event.target.selectionStart : undefined });
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  if (busy) return;
  const title = form.elements.title.value.trim();
  if (!title) {
   form.elements.title.focus();
   return;
  }
  const text = note.blocks.filter(block => block.type === 'text').map(block => block.text).join('\n\n');
  if (!saveStoryEntry('notes', original, { ...note, title, text })) {
   editorMessage(status, 'Storage is full. Remove an image or free some project storage, then save again.');
  }
 });
 showBlocks();
 if (!original) form.elements.title.focus();
}
