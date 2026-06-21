// main.js — the "desktop shell" for the Gene Map app.
// This file runs in Node (not the browser). Its jobs:
//   1. Open a desktop window that displays index.html
//   2. Provide a native "Open file..." dialog so the user can load new graph files
//
// You don't need to edit this file. It's wired to talk to index.html automatically.

const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0a0f0d',
    title: 'Gene Map — MINT Intervention Explorer',
    webPreferences: {
      // preload.js safely bridges the window and the file system
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');
  // Uncomment the next line if you ever want the developer console to open automatically:
  // mainWindow.webContents.openDevTools();
}

// When the app is ready, make the window.
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Quit when all windows are closed (standard on Windows/Linux).
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ---- File loading bridge ----
// index.html calls window.geneMap.openGraphFile(); that triggers this code,
// which opens a native file picker, reads the chosen file, and returns its
// text + filename back to the page.
ipcMain.handle('open-graph-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Load a graph file',
    properties: ['openFile'],
    filters: [
      { name: 'Graph files', extensions: ['json', 'graphml', 'xml'] },
      { name: 'All files', extensions: ['*'] }
    ]
  });

  if (result.canceled || !result.filePaths.length) {
    return { canceled: true };
  }

  const filePath = result.filePaths[0];
  try {
    const text = fs.readFileSync(filePath, 'utf8');
    return {
      canceled: false,
      fileName: path.basename(filePath),
      ext: path.extname(filePath).toLowerCase().replace('.', ''),
      text
    };
  } catch (err) {
    return { canceled: false, error: String(err) };
  }
});
