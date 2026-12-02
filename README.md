# SCENE Writing Room

An offline screenwriting and film pre-production workspace for Windows, with a browser version built from the same files.

- Start from any existing draft or revision snapshot. Each draft keeps separate scenes, shots, and shoot schedules. The cast, pitch deck, notes, and budget are shared within a project.
- Plan color-coded shots beside the screenplay or in Produce. Shot numbers, equipment, movement, and completion are shared across both views.
- Export a project ZIP with a screenplay PDF, Planning and Production Word documents, pitch deck, budget, Fountain file, and a restorable backup of all drafts.
- Switch between paper and dark themes. The in-app Help panel lists keyboard shortcuts and project commands.

## Run and build

On Windows with Node.js installed:

```powershell
npm ci
npm start
npm run build:win
```

The portable Windows x64 executable is written to `release/`. The executable is unsigned.

Browser and desktop copies save data separately on their own device. To transfer a project, export its JSON backup and open **Projects → Import backup** in the other copy.
