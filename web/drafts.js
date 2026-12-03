'use strict';

const SceneDrafts = (() => {
 const fields = ['scenes', 'shots', 'schedule', 'revisions', 'storyMap'];
 const colors = [
  ['Production White','#f7f6f1'], ['Blue','#a9c8eb'], ['Pink','#f0b8cf'], ['Yellow','#f6e377'],
  ['Green','#a9cfaa'], ['Goldenrod','#eab950'], ['Buff','#ead3aa'], ['Salmon','#ecad97'],
  ['Cherry','#da8798'], ['Tan','#cba57f']
 ];
 const isColorIndex = value => Number.isSafeInteger(value) && value >= 0;
 function revisionDay(value=new Date()) {
  const date=new Date(value);
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
 }

 function initialise(project, id) {
  const history = project.draftHistory;
  if (!history?.current?.id || !Array.isArray(history.archived)) {
   project.draftHistory = { current: { id: id(), createdAt: null, colorIndex: 0 }, archived: [] };
  }
  const state = project.draftHistory;
  [state.current, ...state.archived].sort((a,b)=>String(a.createdAt||'').localeCompare(String(b.createdAt||'')))
   .forEach((entry,i)=>{
    if (!isColorIndex(entry.colorIndex)) entry.colorIndex = i;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(entry.revisionDate||''))entry.revisionDate=revisionDay(entry.createdAt||new Date());
   });
  return state;
 }

 function current(project) {
  return { ...project.draftHistory.current, title: project.draft,
   ...Object.fromEntries(fields.map(field => [field, project[field]])) };
 }

 function select(project, next, archived) {
  const { id, createdAt, parentId, parentTitle, revisionTitle, colorIndex, revisionDate } = next;
  project.draftHistory = { current: { id, createdAt, parentId, parentTitle, revisionTitle, colorIndex, revisionDate }, archived };
  project.draft = next.title;
  for (const field of fields) project[field] = next[field];
 }

 function list(project) {
  return [current(project), ...project.draftHistory.archived];
 }

 function open(project, id) {
  const { current: active, archived } = project.draftHistory;
  const next = archived.find(draft => draft.id === id);
  if (active.id === id || !next) return false;
  select(project, next, [current(project), ...archived.filter(draft => draft.id !== id)]);
  return true;
 }

 function branch(project, source, title, id, revision) {
  const copy = structuredClone(source);
  copy.id = id;
  copy.title = title;
  copy.createdAt = new Date().toISOString();
  copy.revisionDate = revisionDay();
  copy.colorIndex = Math.max(...list(project).map(draft=>draft.colorIndex)) + 1;
  copy.parentId = source.id;
  copy.parentTitle = source.title;
  copy.revisionTitle = revision?.title;
  copy.revisions = [];
  if (revision) {
   copy.scenes = structuredClone(revision.scenes);
   const ids = new Set(copy.scenes.map(scene => scene.id));
   copy.shots = copy.shots.filter(shot => ids.has(shot.scene));
   copy.schedule = copy.schedule.filter(day => ids.has(day.scene));
  }
  select(project, copy, [current(project), ...project.draftHistory.archived]);
 }

 function color(index) {
  const [name, swatch] = colors[index % colors.length] || colors[0];
  const round=Math.floor(index/colors.length)+1;
  const suffix=round%100>=11&&round%100<=13?'th':({1:'st',2:'nd',3:'rd'}[round%10]||'th');
  return {name,label:round>1?round+suffix+' '+name:name,swatch};
 }
 function setRevision(project, id, name, date) {
  const { current, archived }=project.draftHistory;
  const entry=current.id===id?current:archived.find(draft=>draft.id===id);
  const choice=colors.findIndex(color=>color[0]===name);
  if(entry&&choice>=0){
   entry.colorIndex=Math.floor(entry.colorIndex/colors.length)*colors.length+choice;
   entry.revisionDate=date||revisionDay();
  }
 }
 return { initialise, list, open, branch, color, colors:colors.map(entry=>entry[0]), setRevision };
})();
