import { AIService } from '../types'
import { AI_SERVICES } from './aiServices'
import { fileStorage } from '../utils/fileStorage'

// AI配置管理类
class AIConfigManager {
  private defaultServices: AIService[]
  private customServices: AIService[]

  constructor() {
    this.defaultServices = AI_SERVICES
    this.customServices = []
    this.loadCustomServices()
  }

  // 获取所有可用的AI服务（默认 + 自定义）
  getAllServices(): AIService[] {
    return [...this.defaultServices, ...this.customServices]
  }

  // 获取默认AI服务
  getDefaultServices(): AIService[] {
    return this.defaultServices
  }

  // 获取自定义AI服务
  getCustomServices(): AIService[] {
    return this.customServices
  }

  // 根据ID获取AI服务
  getServiceById(id: string): AIService | undefined {
    return this.getAllServices().find((service) => service.id === id)
  }

  // 添加自定义AI服务
  addCustomService(service: Omit<AIService, 'id'>): AIService {
    const newService: AIService = {
      ...service,
      id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }

    this.customServices.push(newService)
    this.saveCustomServices()
    return newService
  }

  // 更新自定义AI服务
  updateCustomService(id: string, updates: Partial<AIService>): boolean {
    const index = this.customServices.findIndex((service) => service.id === id)
    if (index === -1) return false

    this.customServices[index] = {
      ...this.customServices[index],
      ...updates
    }

    this.saveCustomServices()
    return true
  }

  // 删除自定义AI服务
  deleteCustomService(id: string): boolean {
    const initialLength = this.customServices.length
    this.customServices = this.customServices.filter((service) => service.id !== id)

    if (this.customServices.length !== initialLength) {
      this.saveCustomServices()
      return true
    }
    return false
  }

  // 保存自定义服务到文件存储
  private saveCustomServices(): void {
    try {
      fileStorage.save('custom_ai_services', this.customServices)
    } catch (error) {
      console.error('Failed to save custom AI services:', error)
    }
  }

  // 从文件存储加载自定义服务
  private loadCustomServices(): void {
    try {
      this.customServices = fileStorage.load('custom_ai_services', [])
    } catch (error) {
      console.error('Failed to load custom AI services:', error)
      this.customServices = []
    }
  }
}

// 导出单例实例
export const aiConfigManager = new AIConfigManager()
export default aiConfigManager
