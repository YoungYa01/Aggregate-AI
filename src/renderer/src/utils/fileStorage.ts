// 使用window.electron中的fs和path API
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
const fs = typeof window !== 'undefined' ? window.electron?.fs : null

// 定义pathJoin函数，确保即使window.electron.path.join不可用也能正常工作
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
const pathJoin = typeof window !== 'undefined' && window.electron?.path?.join
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
  ? window.electron.path.join
  : (...paths: string[]) => {
      return paths.join('/').replace(/\\+/g, '/').replace(/\/+/g, '/')
    }

// 获取应用的用户数据目录
const getUserDataPath = (): string => {
  console.log(import.meta.env)
  try {
    // 在渲染进程中，使用window.electron获取用户数据目录
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    if (typeof window !== 'undefined' && window.electron?.app?.getPath) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const userDataPath = window.electron.app.getPath('userData')
      if (userDataPath) {
        return userDataPath
      }
    }
  } catch (error) {
    console.error('Failed to get user data path:', error)
  }
  // 降级方案
  const appName = import.meta.env['APP_NAME'] || 'Aggregate AI'
  return pathJoin(import.meta.env['APPDATA'] || '', appName)
}

// 配置文件目录
const configDir = pathJoin(getUserDataPath(), 'config')
// 自定义AI服务配置文件
const customServicesFile = pathJoin(configDir, 'custom_ai_services.json')

// 确保配置目录存在
const ensureConfigDir = (): void => {
  try {
    if (fs && !fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true })
    }
  } catch (error) {
    console.error('Failed to create config directory:', error)
  }
}

// 保存数据到文件
export const saveToFile = <T>(data: T, filePath: string = customServicesFile): boolean => {
  try {
    ensureConfigDir()
    if (fs) {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')
      return true
    }
    return false
  } catch (error) {
    console.error('Failed to save data to file:', error)
    return false
  }
}

// 从文件加载数据
export const loadFromFile = <T>(defaultValue: T, filePath: string = customServicesFile): T => {
  try {
    if (fs && fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8')
      return JSON.parse(data) as T
    }
    return defaultValue
  } catch (error) {
    console.error('Failed to load data from file:', error)
    return defaultValue
  }
}

// 删除文件
export const deleteFile = (filePath: string = customServicesFile): boolean => {
  try {
    if (fs && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
      return true
    }
    return false
  } catch (error) {
    console.error('Failed to delete file:', error)
    return false
  }
}

// 检查文件是否存在
export const fileExists = (filePath: string = customServicesFile): boolean => {
  try {
    return fs ? fs.existsSync(filePath) : false
  } catch (error) {
    console.error('Failed to check if file exists:', error)
    return false
  }
}

// 获取文件信息
export const getFileInfo = (filePath: string = customServicesFile): any => {
  try {
    if (fs && fs.existsSync(filePath)) {
      // 注意：这里我们不返回fs.Stats对象，因为它可能无法通过contextBridge传递
      return { exists: true }
    }
    return null
  } catch (error) {
    console.error('Failed to get file info:', error)
    return null
  }
}

// 文件存储系统
class FileStorage {
  // 保存数据
  save<T>(key: string, data: T): boolean {
    const filePath = pathJoin(configDir, `${key}.json`)
    return saveToFile(data, filePath)
  }

  // 加载数据
  load<T>(key: string, defaultValue: T): T {
    const filePath = pathJoin(configDir, `${key}.json`)
    return loadFromFile(defaultValue, filePath)
  }

  // 删除数据
  remove(key: string): boolean {
    const filePath = pathJoin(configDir, `${key}.json`)
    return deleteFile(filePath)
  }

  // 检查数据是否存在
  exists(key: string): boolean {
    const filePath = pathJoin(configDir, `${key}.json`)
    return fileExists(filePath)
  }

  // 获取所有存储的键
  getAllKeys(): string[] {
    try {
      ensureConfigDir()
      if (fs) {
        const files = fs.readdirSync(configDir)
        return files
          .filter((file) => file.endsWith('.json'))
          .map((file) => file.replace('.json', ''))
      }
      return []
    } catch (error) {
      console.error('Failed to get all keys:', error)
      return []
    }
  }
}

// 导出单例实例
export const fileStorage = new FileStorage()
export default fileStorage
