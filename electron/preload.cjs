const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('vectrBenchmark', {
  getMemory: () => ipcRenderer.invoke('benchmark:memory'),
  reportResult: (result) => ipcRenderer.invoke('benchmark:result', result),
})

/** Image import and project files (issues #17 and #19): dialogs and disk IO live in main. */
contextBridge.exposeInMainWorld('vectrFiles', {
  openImage: () => ipcRenderer.invoke('image:open'),
  openProject: () => ipcRenderer.invoke('file:open'),
  openProjectAt: (directory) => ipcRenderer.invoke('file:open-at', directory),
  saveProject: (payload) => ipcRenderer.invoke('file:save', payload),
  exportFile: (payload) => ipcRenderer.invoke('file:export', payload),
  exportReact: (payload) => ipcRenderer.invoke('file:export-react', payload),
  readTextAt: (filePath) => ipcRenderer.invoke('file:read-text-at', filePath),
  importSvg: (payload) => ipcRenderer.invoke('file:import-svg', payload),
  importPdf: (payload) => ipcRenderer.invoke('file:import-pdf', payload),
  importAi: (payload) => ipcRenderer.invoke('file:import-ai', payload),
  defaultDirectory: () => ipcRenderer.invoke('file:default-directory'),
  scratchDirectory: () => ipcRenderer.invoke('file:scratch-directory'),
  writeRecovery: (snapshot) => ipcRenderer.invoke('recovery:write', snapshot),
  readRecovery: () => ipcRenderer.invoke('recovery:read'),
  clearRecovery: () => ipcRenderer.invoke('recovery:clear'),
  allowClose: () => ipcRenderer.invoke('app:allow-close'),
  finishSmoke: (passed, reports) => ipcRenderer.send('smoke:finish', { passed, reports }),
  onBeforeClose: (handler) => {
    ipcRenderer.on('app:before-close', () => handler())
  },
})
