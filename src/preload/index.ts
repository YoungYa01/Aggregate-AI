import { contextBridge, ipcRenderer } from 'electron'
import * as fs from 'fs'
import * as path from 'path'

// 获取app对象
const { app } = require('electron')

// 暴露 API 给渲染进程
contextBridge.exposeInMainWorld('electron', {
  app: {
    getPath: (name: string) => {
      try {
        return app.getPath(name)
      } catch (error) {
        console.error('Failed to get path:', error)
        return ''
      }
    }
  },
  fs: {
    existsSync: (path: string) => {
      try {
        return fs.existsSync(path)
      } catch (error) {
        console.error('Failed to check if file exists:', error)
        return false
      }
    },
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    mkdirSync: (path: string, options?: any) => {
      try {
        return fs.mkdirSync(path, options)
      } catch (error) {
        console.error('Failed to create directory:', error)
      }
    },
    writeFileSync: (path: string, data: any, options?: any) => {
      try {
        return fs.writeFileSync(path, data, options)
      } catch (error) {
        console.error('Failed to write file:', error)
      }
    },
    readFileSync: (path: string, options?: any) => {
      try {
        return fs.readFileSync(path, options)
      } catch (error) {
        console.error('Failed to read file:', error)
        return ''
      }
    },
    unlinkSync: (path: string) => {
      try {
        return fs.unlinkSync(path)
      } catch (error) {
        console.error('Failed to delete file:', error)
      }
    },
    readdirSync: (path: string) => {
      try {
        return fs.readdirSync(path)
      } catch (error) {
        console.error('Failed to read directory:', error)
        return []
      }
    }
  },
  path: {
    join: (...paths: string[]) => path.join(...paths),
    dirname: (_path: string) => path.dirname(_path),
    extname: (_path: string) => path.extname(_path)
  },
  ipcRenderer: {
    send: (channel: string, ...args: any[]) => {
      try {
        ipcRenderer.send(channel, ...args)
      } catch (error) {
        console.error('Failed to send IPC message:', error)
      }
    },
    invoke: async (channel: string, ...args: any[]) => {
      try {
        return await ipcRenderer.invoke(channel, ...args)
      } catch (error) {
        console.error('Failed to invoke IPC method:', error)
        return null
      }
    }
  }
})
