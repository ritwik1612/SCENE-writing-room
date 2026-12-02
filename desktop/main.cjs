'use strict';

const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { app, BrowserWindow, Menu, net, protocol, shell } = require('electron');

const origin = 'scene://writing-room';
const webDirectory = path.join(__dirname, '..', 'web');
const files = new Set([
  'index.html', 'app.js', 'drafts.js', 'project-export.js', 'story.js',
  'style.css', 'typewriter.css', 'scene.css', 'studio.css', 'scene-logo.png'
]);

protocol.registerSchemesAsPrivileged([{
  scheme: 'scene',
  privileges: { standard: true, secure: true, supportFetchAPI: true }
}]);

function serveApp(request) {
  const url = new URL(request.url);
  const name = url.pathname.slice(1) || 'index.html';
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
    backgroundColor: '#211d1b',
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
