'use strict';

const SceneDrafts = (() => {
 const fields = ['scenes', 'shots', 'schedule', 'revisions'];

 function initialise(project, id) {
  const history = project.draftHistory;
  if (!history?.current?.id || !Array.isArray(history.archived)) {
   project.draftHistory = { current: { id: id(), createdAt: null }, archived: [] };
  }
  return project.draftHistory;
 }

 function current(project) {
  return { ...project.draftHistory.current, title: project.draft,
   ...Object.fromEntries(fields.map(field => [field, project[field]])) };
 }

 function select(project, next, archived) {
  const { id, createdAt, parentId, parentTitle, revisionTitle } = next;
  project.draftHistory = { current: { id, createdAt, parentId, parentTitle, revisionTitle }, archived };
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

 return { initialise, list, open, branch };
})();
