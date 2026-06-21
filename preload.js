// preload.js — a safe bridge between the desktop shell (main.js) and the
// web page (index.html). It exposes exactly one function to the page:
//   window.geneMap.openGraphFile()
// and nothing else, which keeps the app secure.
//
// You don't need to edit this file.

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('geneMap', {
  openGraphFile: () => ipcRenderer.invoke('open-graph-file')
});
