import { app, BrowserWindow, session, ipcMain } from 'electron'
import { join, extname } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import * as fs from 'fs'
import * as https from 'https'
import * as http from 'http'

// 获取应用图标路径
const getAppIconPath = (): string => {
  const iconPath = join(__dirname, '../../resources/favicon.ico')
  console.log(iconPath)
  if (fs.existsSync(iconPath)) {
    return iconPath
  }
  // 如果图标文件不存在，返回空字符串
  return ''
}

// 创建主窗口
function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      webviewTag: true,
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  // 设置 User-Agent 以更好地模拟浏览器
  mainWindow.webContents.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  )

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  // 设置窗口标题
  mainWindow.setTitle(import.meta.env['APP_NAME'] || 'Aggregate AI')

  // 设置窗口图标
  const appIconPath = getAppIconPath()
  if (appIconPath) {
    try {
      mainWindow.setIcon(appIconPath)
    } catch (error) {
      console.error('Failed to set window icon:', error)
    }
  }

  // 加载应用页面
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // 开发工具
  if (is.dev) {
    mainWindow.webContents.openDevTools()
  }
}

// 创建独立窗口
function createIndependentWindow(
  url: string,
  title: string,
  icon?: string,
  serviceId?: string
): void {
  const independentWindow = new BrowserWindow({
    width: 800,
    height: 600,
    show: false,
    autoHideMenuBar: true,
    frame: false, // 移除默认窗口框架，使用自定义标题栏
    resizable: true,
    maximizable: true,
    minimizable: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      webviewTag: true,
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  // 设置窗口标题
  independentWindow.setTitle(title)

  // 如果提供了图标，则设置窗口图标
  if (icon) {
    try {
      independentWindow.setIcon(icon)
    } catch (error) {
      console.error('Failed to set window icon:', error)
      // 如果提供的图标失败，尝试使用应用默认图标
      const appIconPath = getAppIconPath()
      if (appIconPath) {
        try {
          independentWindow.setIcon(appIconPath)
        } catch (error) {
          console.error('Failed to set default window icon:', error)
        }
      }
    }
  } else {
    // 如果没有提供图标，使用应用默认图标
    const appIconPath = getAppIconPath()
    if (appIconPath) {
      try {
        independentWindow.setIcon(appIconPath)
      } catch (error) {
        console.error('Failed to set default window icon:', error)
      }
    }
  }

  // 设置 User-Agent 以更好地模拟浏览器
  independentWindow.webContents.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  )

  // 加载独立窗口HTML文件
  const newWinHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
          background-color: #f5f5f5;
          color: #333;
          overflow: hidden;
        }

        .window-container {
          width: 100vw;
          height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .custom-titlebar {
          height: 40px;
          background-color: #ffffff;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 16px;
          -webkit-app-region: drag;
        }

        .titlebar-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ai-logo {
          width: 24px;
          height: 24px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: white;
        }

        .ai-title {
          font-size: 14px;
          font-weight: 500;
        }

        .titlebar-right {
          display: flex;
          align-items: center;
          gap: 8px;
          -webkit-app-region: no-drag;
        }

        .window-control-btn {
          width: 28px;
          height: 28px;
          border: none;
          border-radius: 4px;
          background-color: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 12px;
          transition: background-color 0.2s ease;
        }

        .window-control-btn:hover {
          background-color: #e0e0e0;
        }

        .close-btn:hover {
          background-color: #ff5f57;
          color: white;
        }

        .content-container {
          flex: 1;
          position: relative;
          overflow: hidden;
        }

        .webview-container {
          width: 100%;
          height: 100%;
        }

        @media (max-width: 600px) {
          .ai-title {
            font-size: 12px;
          }

          .window-control-btn {
            width: 24px;
            height: 24px;
          }
        }
      </style>
    </head>
    <body>
      <div class="window-container">
        <!-- 自定义标题栏 -->
        <div class="custom-titlebar">
          <div class="titlebar-left">
            <div class="ai-logo" id="aiLogo">${serviceId ? serviceId.charAt(0).toUpperCase() : 'A'}</div>
            <div class="ai-title">${title}</div>
          </div>
          <div class="titlebar-right">
            <button class="window-control-btn minimize-btn" id="minimizeBtn">−</button>
            <button class="window-control-btn maximize-btn" id="maximizeBtn">☐</button>
            <button class="window-control-btn close-btn" id="closeBtn">×</button>
          </div>
        </div>

        <!-- 内容区域 -->
        <div class="content-container">
          <webview
            class="webview-container"
            id="aiWebview"
            src="${url}"
            allowpopups="true"
            webpreferences="contextIsolation=no, nodeIntegration=yes"
          ></webview>
        </div>
      </div>

      <script>
        // 获取窗口控制按钮
        const minimizeBtn = document.getElementById('minimizeBtn');
        const maximizeBtn = document.getElementById('maximizeBtn');
        const closeBtn = document.getElementById('closeBtn');

        // 实现窗口控制功能
        if (minimizeBtn) {
          minimizeBtn.addEventListener('click', () => {
            if (window.electron?.ipcRenderer) {
              window.electron.ipcRenderer.send('window-control', 'minimize');
            }
          });
        }

        if (maximizeBtn) {
          maximizeBtn.addEventListener('click', () => {
            if (window.electron?.ipcRenderer) {
              window.electron.ipcRenderer.send('window-control', 'maximize');
            }
          });
        }

        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            if (window.electron?.ipcRenderer) {
              window.electron.ipcRenderer.send('window-control', 'close');
            }
          });
        }

        // 设置AI logo的背景颜色
        const aiLogo = document.getElementById('aiLogo');
        if (aiLogo) {
          // 根据服务ID设置不同的背景颜色
          const serviceId = '${serviceId || ''}';
          const colorMap = {
            doubao: '#FF6B6B',
            deepseek: '#1E88E5',
            chatgpt: '#10A37F',
            qianwen: '#4ECDC4',
            yiyan: '#45B7D1',
            claude: '#FFEAA7',
            spark: '#DDA0DD',
            gemini: '#4285F4',
            perplexity: '#7C3AED',
            cohere: '#FF6C37',
            llama: '#008060',
            mistral: '#FF5733',
            kimi: '#6B46C1'
          };

          aiLogo.style.backgroundColor = colorMap[serviceId] || '#4CAF50';
        }
      </script>
    </body>
    </html>
  `

  // 将HTML内容保存到临时文件并加载
  const appName = import.meta.env['APP_NAME'] || 'Aggregate AI'
  const tempDir = join(app.getPath('temp'), appName, 'independent-windows')
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true })
  }

  const fileName = `independent-window-${Date.now()}.html`
  const filePath = join(tempDir, fileName)

  fs.writeFileSync(filePath, newWinHTML)
  independentWindow.loadFile(filePath)

  independentWindow.on('ready-to-show', () => {
    independentWindow.show()
  })

  // 开发工具
  if (is.dev) {
    independentWindow.webContents.openDevTools()
  }

  // 实现窗口控制功能
  const windowControlHandler = (event, action) => {
    // 检查窗口是否仍然存在
    if (!independentWindow.isDestroyed() && event.sender === independentWindow.webContents) {
      switch (action) {
        case 'minimize':
          independentWindow.minimize()
          break
        case 'maximize':
          if (independentWindow.isMaximized()) {
            independentWindow.unmaximize()
          } else {
            independentWindow.maximize()
          }
          break
        case 'close':
          independentWindow.close()
          break
      }
    }
  }

  // 添加事件监听器
  ipcMain.on('window-control', windowControlHandler)

  // 窗口关闭时移除事件监听器
  independentWindow.on('closed', () => {
    ipcMain.removeListener('window-control', windowControlHandler)
  })

  // 尝试获取并设置网站的favicon作为窗口图标
  independentWindow.webContents.on('page-favicon-updated', (_event, favicons) => {
    if (favicons && favicons.length > 0) {
      const faviconUrl = favicons[0]
      console.log('Favicon updated:', faviconUrl)

      // 下载favicon并设置为窗口图标
      downloadFavicon(faviconUrl, independentWindow)
    }
  })

  // 窗口关闭时清理临时文件
  independentWindow.on('closed', () => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }
    } catch (error) {
      console.error('Failed to delete temporary file:', error)
    }
  })
}

// 下载favicon并设置为窗口图标
function downloadFavicon(url: string, window: BrowserWindow): void {
  try {
    // 创建临时目录来存储favicon
    const appName = import.meta.env['APP_NAME'] || 'Aggregate AI'
    const tempDir = join(app.getPath('temp'), appName, 'favicons')
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true })
    }

    // 生成唯一的文件名
    const fileName = `favicon_${Date.now()}${extname(url) || '.ico'}`
    const filePath = join(tempDir, fileName)

    // 确定使用http还是https模块
    const protocol = url.startsWith('https://') ? https : http

    // 下载favicon
    const request = protocol.get(url, (response) => {
      if (response.statusCode === 200) {
        const file = fs.createWriteStream(filePath)
        response.pipe(file)

        file.on('finish', () => {
          file.close()
          try {
            // 设置窗口图标
            window.setIcon(filePath)
            console.log('Successfully set favicon as window icon:', filePath)
          } catch (error) {
            console.error('Failed to set favicon as window icon:', error)
          }
        })
      } else {
        console.error('Failed to download favicon. Status code:', response.statusCode)
      }
    })

    request.on('error', (error) => {
      console.error('Error downloading favicon:', error)
    })

    request.end()
  } catch (error) {
    console.error('Failed to download favicon:', error)
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.multi-ai.app')

  // 设置默认 session 的 user-agent
  session.defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
    details.requestHeaders['User-Agent'] =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    callback({ requestHeaders: details.requestHeaders })
  })

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC处理程序：打开独立窗口

  ipcMain.handle(
    'open-independent-window',
    (_, url: string, title: string, icon?: string, serviceId?: string) => {
      createIndependentWindow(url, title, icon, serviceId)
      return true
    }
  )

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
