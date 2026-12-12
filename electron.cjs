const { app, BrowserWindow, shell } = require('electron')
const path = require('path')
const { execFile } = require('child_process')

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 390,
    minHeight: 700,
    title: 'Melrose Public School',
    backgroundColor: '#173b32',
    icon: path.join(__dirname, 'public', 'melrose-logo.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  win.loadFile(path.join(__dirname, 'dist', 'index.html'))

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

function startBackendServices() {
  if (process.platform !== 'win32') return
  execFile('cmd.exe', ['/d', '/c', 'C:\\xampp\\apache_start.bat'], { windowsHide: true }, () => {})
  execFile('cmd.exe', ['/d', '/c', 'C:\\xampp\\mysql_start.bat'], { windowsHide: true }, () => {})
}

app.whenReady().then(() => {
  startBackendServices()
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
