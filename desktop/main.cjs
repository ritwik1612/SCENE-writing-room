'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { app, BrowserWindow, Menu, net, protocol, shell } = require('electron');

const origin = 'scene://writing-room';
const webDirectory = path.join(__dirname, '..', 'web');
const files = new Set([
  'index.html', 'app.js', 'drafts.js', 'project-export.js', 'story.js', 'story-map.js', 'idea-board.js', 'screenplay.js', 'final-script.js', 'production-desk.js',
  'style.css', 'typewriter.css', 'scene.css', 'studio.css', 'scene-logo.png', 'reference-demos.json'
]);

protocol.registerSchemesAsPrivileged([{
  scheme: 'scene',
  privileges: { standard: true, secure: true, supportFetchAPI: true }
}]);

function referenceFile(name) {
  const installed = path.join(process.resourcesPath, 'full-reference-demos', name);
  return fs.existsSync(installed) ? installed : path.join(app.getPath('userData'), 'real-demos', name);
}

function serveApp(request) {
  const url = new URL(request.url);
  const name = url.pathname.slice(1) || 'index.html';
  if (url.hostname === 'writing-room' && name === 'real-demos.json') {
    const catalog = referenceFile('projects.json');
    return net.fetch(pathToFileURL(catalog).href).catch(() => new Response('[]', {
      headers: { 'Content-Type': 'application/json' }
    }));
  }
  if (url.hostname !== 'writing-room' || (!files.has(name) && !/^digits\/[0-9]\.png$/.test(name))) {
    return new Response(null, { status: 404 });
  }
  return net.fetch(pathToFileURL(path.join(webDirectory, name)).href);
}

function openWritingRoom() {
  const window = new BrowserWindow({
    title: 'SCENE Writing Room',
    width: 1340,
    height: 920,
    minWidth: 460,
    minHeight: 550,
    icon: path.join(__dirname, 'icon.ico'),
    backgroundColor: '#000000',
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });
  window.once('ready-to-show', () => window.show());
  window.webContents.setWindowOpenHandler(({ url }) => {
    const link = new URL(url);
    const source = link.pathname.match(/^\/demo-source\/([a-z0-9-]{1,60}\.pdf)$/);
    if (link.protocol === 'scene:' && link.hostname === 'writing-room' && source) {
      const filename = referenceFile(source[1]);
      shell.openPath(filename).then(error => { if (error) console.error(error); }).catch(console.error);
    }
    if (link.origin === 'https://commons.wikimedia.org' &&
        (link.pathname.startsWith('/wiki/File:') || link.pathname === '/wiki/Special:MediaSearch')) {
      shell.openExternal(link.href).catch(console.error);
    }
    return { action: 'deny' };
  });
  window.webContents.on('will-navigate', event => event.preventDefault());
  window.webContents.on('will-redirect', event => event.preventDefault());
  window.loadURL(origin + '/');
}

app.setAppUserModelId('com.scene.writingroom');
if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    const [window] = BrowserWindow.getAllWindows();
    if (!window) return;
    if (window.isMinimized()) window.restore();
    window.focus();
  });
  app.whenReady().then(() => {
    protocol.handle('scene', serveApp);
    Menu.setApplicationMenu(null);
    openWritingRoom();
  });
  app.on('window-all-closed', () => app.quit());
} else {
  app.quit();
}
