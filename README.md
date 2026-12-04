# SCENE Writing Room

An offline screenwriting and film pre-production workspace for Windows, with a browser version built from the same files. Download the setup wizard or portable executable from [GitHub Releases](https://github.com/ritwik1612/SCENE-writing-room/releases/latest).

- Start from any existing draft or revision snapshot. Each draft keeps separate scenes, shots, and shoot schedules. The cast, pitch deck, notes, and budget are shared within a project.
- Plan color-coded shots beside the screenplay or in Produce. Shot numbers, equipment, movement, and completion are shared across both views.
- Export a project ZIP with a screenplay PDF, Planning and Production Word documents, pitch deck, budget, Fountain file, and a restorable backup of all drafts.
- Switch between paper and dark themes. The in-app Help panel lists keyboard shortcuts and project commands.
- Right-click a scene number to expand it in the editor or open the delete confirmation.

## Run and build

On Windows with Node.js installed:

```powershell
npm ci
npm start
npm run build:win
```

The Windows x64 setup wizard and portable executable are written to `release/`. The installer defaults to Program Files and offers a folder picker. The executables are unsigned.

To build a private reference installer, set `SCENE_FULL_DEMOS_PATH` to a directory containing `projects.json` and its original PDFs. Run `npx electron-builder --win nsis --x64 --config electron-builder.full.cjs`. Keep that reference directory outside this repository.

**Projects → REAL DEMOS** includes study editions of *Ee Nagaraniki Emaindi*, *The Batman*, and *The Prestige*. These editions contain story analysis, beat sheets, cast profiles, and planning notes. Original screenplay files are separate.

Browser and desktop copies save data separately on their own device. To transfer a project, export its ZIP or JSON backup and open **Projects → Import project** in the other copy.
