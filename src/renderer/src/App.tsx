import React, { useState, useEffect, useCallback } from 'react'
import './App.css'

// 导入类型定义
import { LayoutMode, StackedLayout, FreeCard, StackedView } from './types'

// 导入AI服务配置
import { aiConfigManager } from './config/aiConfigManager'

// 导入组件
import FreeAICard from './components/FreeAICard'
import WebView from './components/WebView'

const App: React.FC = () => {
  // 布局模式
  const [mode, setMode] = useState<LayoutMode>('stacked')
  const [stackedLayout, setStackedLayout] = useState<StackedLayout>(2)

  // 平铺模式下的卡片
  const [freeCards, setFreeCards] = useState<FreeCard[]>([
    { id: '1', serviceId: 'doubao', x: 20, y: 20, width: 800, height: 600, zIndex: 1 },
    { id: '2', serviceId: 'deepseek', x: 840, y: 100, width: 800, height: 700, zIndex: 2 }
  ])

  // 堆叠模式下的视图
  const [stackedViews, setStackedViews] = useState<StackedView[]>([
    { id: 's1', serviceId: 'doubao' },
    { id: 's2', serviceId: 'deepseek' }
  ])

  // 当前选中的卡片/视图
  const [selectedId, setSelectedId] = useState<string>('1')

  // 添加AI面板
  const [showAddPanel, setShowAddPanel] = useState(false)
  const [selectedService, setSelectedService] = useState('doubao')

  // 自定义AI服务面板
  const [showCustomServicePanel, setShowCustomServicePanel] = useState(false)
  const [isEditingService, setIsEditingService] = useState(false)
  const [editingServiceId, setEditingServiceId] = useState<string>('')
  const [customServiceForm, setCustomServiceForm] = useState({
    name: '',
    url: '',
    color: '#4CAF50',
    icon: 'A'
  })

  // 确认对话框
  const [confirmDialog, setConfirmDialog] = useState({
    visible: false,
    title: '',
    message: '',
    onConfirm: () => {}
  })

  // 右键菜单
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean
    x: number
    y: number
    targetId: string | null
  }>({ visible: false, x: 0, y: 0, targetId: null })

  // 获取下一个z-index
  const getNextZIndex = useCallback(() => {
    const cards = mode === 'free' ? freeCards : []
    return Math.max(0, ...cards.map((card) => card.zIndex)) + 1
  }, [mode, freeCards])

  // 添加新卡片（平铺模式）
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const addFreeCard = (serviceId: string) => {
    // eslint-disable-next-line react-hooks/purity
    const newId = Date.now().toString()
    const newCard: FreeCard = {
      id: newId,
      serviceId,
      // eslint-disable-next-line react-hooks/purity
      x: Math.random() * 200,
      // eslint-disable-next-line react-hooks/purity
      y: Math.random() * 200,
      width: 600,
      height: 500,
      zIndex: getNextZIndex()
    }
    setFreeCards([...freeCards, newCard])
    setSelectedId(newId)
    setShowAddPanel(false)
  }

  // 添加新视图（堆叠模式）
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const addStackedView = (serviceId: string) => {
    if (stackedViews.length >= 4) {
      alert('最多只能添加4个视图')
      return
    }

    // eslint-disable-next-line react-hooks/purity
    const newId = `s${Date.now()}`
    const newView: StackedView = {
      id: newId,
      serviceId
    }
    setStackedViews([...stackedViews, newView])
    setSelectedId(newId)
    setShowAddPanel(false)
  }

  // 删除卡片/视图
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const deleteItem = (id: string) => {
    if (mode === 'free') {
      if (freeCards.length <= 1) return
      setFreeCards(freeCards.filter((card) => card.id !== id))
      if (selectedId === id) {
        const remaining = freeCards.filter((card) => card.id !== id)
        if (remaining.length > 0) {
          setSelectedId(remaining[0].id)
        }
      }
    } else {
      if (stackedViews.length <= 1) return // 确保至少保留1个视图（豆包和DeepSeek）
      setStackedViews(stackedViews.filter((view) => view.id !== id))
      if (selectedId === id) {
        const remaining = stackedViews.filter((view) => view.id !== id)
        if (remaining.length > 0) {
          setSelectedId(remaining[0].id)
        }
      }
    }
    setStackedLayout((stackedLayout - 1) as StackedLayout)
  }

  // 更新卡片位置和大小
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const updateCardPosition = (id: string, x: number, y: number) => {
    setFreeCards(
      freeCards.map((card) => (card.id === id ? { ...card, x, y, zIndex: getNextZIndex() } : card))
    )
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const updateCardSize = (id: string, width: number, height: number) => {
    setFreeCards(freeCards.map((card) => (card.id === id ? { ...card, width, height } : card)))
  }

  // 更新视图服务
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const updateViewService = (id: string, serviceId: string) => {
    if (mode === 'free') {
      setFreeCards(freeCards.map((card) => (card.id === id ? { ...card, serviceId } : card)))
    } else {
      setStackedViews(stackedViews.map((view) => (view.id === id ? { ...view, serviceId } : view)))
    }
  }

  // 右键菜单
  useEffect(() => {
    console.log(window)
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
    const handleClick = () => {
      setContextMenu({ ...contextMenu, visible: false })
    }

    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [contextMenu])

  // 键盘快捷键
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault()
        setShowAddPanel(true)
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'w') {
        e.preventDefault()
        if (selectedId) {
          deleteItem(selectedId)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedId, mode, freeCards, stackedViews, deleteItem])

  // 渲染平铺模式
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const renderFreeMode = () => {
    return (
      <div className="free-container">
        {freeCards.map((card) => {
          const service =
            aiConfigManager.getServiceById(card.serviceId) || aiConfigManager.getAllServices()[0]
          return (
            <FreeAICard
              key={card.id}
              card={card}
              service={service}
              isSelected={selectedId === card.id}
              onSelect={() => setSelectedId(card.id)}
              onPositionChange={updateCardPosition}
              onSizeChange={updateCardSize}
              onServiceChange={(serviceId) => updateViewService(card.id, serviceId)}
              onDelete={() => deleteItem(card.id)}
              onContextMenu={(e) => {
                e.preventDefault()
                setSelectedId(card.id)
                setContextMenu({
                  visible: true,
                  x: e.clientX,
                  y: e.clientY,
                  targetId: card.id
                })
              }}
            />
          )
        })}

        {freeCards.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🤖</div>
            <div className="empty-text">点击右上角 + 按钮添加第一个AI助手</div>
          </div>
        )}
      </div>
    )
  }

  // 渲染堆叠模式
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const renderStackedMode = () => {
    const visibleViews = stackedViews.slice(0, stackedLayout)

    return (
      <div className={`stacked-container layout-${stackedLayout}`}>
        {visibleViews.map((view) => {
          const service =
            aiConfigManager.getServiceById(view.serviceId) || aiConfigManager.getAllServices()[0]
          return (
            <div key={view.id} className="stacked-view">
              <div className="stacked-header">
                <div className="service-info">
                  <div className="service-icon" style={{ backgroundColor: service.color }}>
                    {service.icon}
                  </div>
                  <span>{service.name}</span>
                </div>
                <div className="view-controls">
                  <select
                    value={view.serviceId}
                    onChange={(e) => updateViewService(view.id, e.target.value)}
                    className="service-select"
                  >
                    {aiConfigManager.getAllServices().map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  {
                    <button className="close-btn" onClick={() => deleteItem(view.id)}>
                      ×
                    </button>
                  }
                </div>
              </div>
              <div className="stacked-content">
                <WebView url={service.url} />
              </div>
            </div>
          )
        })}

        {visibleViews.length < stackedLayout && (
          <div className="empty-view">
            <button className="add-view-btn" onClick={() => setShowAddPanel(true)}>
              + 添加AI助手
            </button>
          </div>
        )}
      </div>
    )
  }

  // 处理添加自定义AI服务
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleAddCustomService = () => {
    if (!customServiceForm.name || !customServiceForm.url) {
      alert('请填写服务名称和URL')
      return
    }

    if (isEditingService) {
      // 更新现有服务
      const success = aiConfigManager.updateCustomService(editingServiceId, customServiceForm)
      if (success) {
        setShowCustomServicePanel(false)
        // 重置表单
        resetCustomServiceForm()
      } else {
        alert('更新服务失败')
      }
    } else {
      // 添加新服务
      const newService = aiConfigManager.addCustomService(customServiceForm)
      setSelectedService(newService.id)
      setShowCustomServicePanel(false)
      // 重置表单
      resetCustomServiceForm()
    }
  }

  // 重置自定义服务表单
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const resetCustomServiceForm = () => {
    setCustomServiceForm({
      name: '',
      url: '',
      color: '#4CAF50',
      icon: 'A'
    })
    setIsEditingService(false)
    setEditingServiceId('')
  }

  // 处理编辑自定义AI服务
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleEditCustomService = (serviceId: string) => {
    const service = aiConfigManager.getServiceById(serviceId)
    if (service) {
      setCustomServiceForm({
        name: service.name,
        url: service.url,
        color: service.color,
        icon: service.icon
      })
      setIsEditingService(true)
      setEditingServiceId(serviceId)
      setShowCustomServicePanel(true)
    }
  }

  // 处理删除自定义AI服务
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleDeleteCustomService = (serviceId: string) => {
    setConfirmDialog({
      visible: true,
      title: '删除自定义AI服务',
      message: '确定要删除此自定义AI服务吗？此操作不可撤销。',
      onConfirm: () => {
        const success = aiConfigManager.deleteCustomService(serviceId)
        if (success) {
          // 从所有卡片中移除使用此服务的引用
          setFreeCards(
            freeCards.map((card) =>
              card.serviceId === serviceId ? { ...card, serviceId: 'doubao' } : card
            )
          )
          setStackedViews(
            stackedViews.map((view) =>
              view.serviceId === serviceId ? { ...view, serviceId: 'doubao' } : view
            )
          )
        }
        setConfirmDialog({ ...confirmDialog, visible: false })
      }
    })
  }

  // 渲染添加面板
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const renderAddPanel = () => {
    const addFunction = mode === 'free' ? addFreeCard : addStackedView
    const allServices = aiConfigManager.getAllServices()
    const defaultServices = aiConfigManager.getDefaultServices()
    const customServices = aiConfigManager.getCustomServices()

    return (
      <div className={`add-panel-overlay ${showAddPanel ? 'visible' : ''}`}>
        <div className="add-panel">
          <h3>添加AI助手</h3>

          {defaultServices.length > 0 && (
            <div className="service-section">
              <h4>默认AI服务</h4>
              <div className="service-grid">
                {defaultServices.map((service) => (
                  <button
                    key={service.id}
                    className={`service-option ${selectedService === service.id ? 'selected' : ''}`}
                    onClick={() => setSelectedService(service.id)}
                  >
                    <div className="service-icon-large" style={{ backgroundColor: service.color }}>
                      {service.icon}
                    </div>
                    <span style={{ color: '#fff' }}>{service.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {customServices.length > 0 && (
            <div className="service-section">
              <h4>自定义AI服务</h4>
              <div className="service-grid">
                {customServices.map((service) => (
                  <div key={service.id} className="service-option-with-controls">
                    <button
                      className={`service-option ${selectedService === service.id ? 'selected' : ''}`}
                      onClick={() => setSelectedService(service.id)}
                    >
                      <div
                        className="service-icon-large"
                        style={{ backgroundColor: service.color }}
                      >
                        {service.icon}
                      </div>
                      <span style={{ color: '#fff' }}>{service.name}</span>
                    </button>
                    <div className="service-controls">
                      <button
                        className="service-control-btn edit-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleEditCustomService(service.id)
                          setShowAddPanel(false)
                        }}
                        title="编辑"
                      >
                        编辑
                      </button>
                      <button
                        className="service-control-btn delete-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteCustomService(service.id)
                        }}
                        title="删除"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="panel-actions">
            <button
              className="custom-btn"
              onClick={() => {
                setShowAddPanel(false)
                setShowCustomServicePanel(true)
              }}
            >
              + 自定义AI服务
            </button>
            <button className="cancel-btn" onClick={() => setShowAddPanel(false)}>
              取消
            </button>
            <button className="add-btn" onClick={() => addFunction(selectedService)}>
              添加
            </button>
          </div>
        </div>
      </div>
    )
  }

  // 渲染自定义AI服务面板
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const renderCustomServicePanel = () => {
    return (
      <div className={`add-panel-overlay ${showCustomServicePanel ? 'visible' : ''}`}>
        <div className="add-panel">
          <h3>{isEditingService ? '编辑自定义AI服务' : '添加自定义AI服务'}</h3>
          <div className="form-group">
            <label>服务名称</label>
            <input
              type="text"
              value={customServiceForm.name}
              onChange={(e) => setCustomServiceForm({ ...customServiceForm, name: e.target.value })}
              placeholder="请输入AI服务名称"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>服务URL</label>
            <input
              type="url"
              value={customServiceForm.url}
              onChange={(e) => setCustomServiceForm({ ...customServiceForm, url: e.target.value })}
              placeholder="请输入AI服务网址"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>图标颜色</label>
            <input
              type="color"
              value={customServiceForm.color}
              onChange={(e) =>
                setCustomServiceForm({ ...customServiceForm, color: e.target.value })
              }
              className="form-color"
            />
          </div>
          <div className="form-group">
            <label>服务图标</label>
            <input
              type="text"
              value={customServiceForm.icon}
              onChange={(e) =>
                setCustomServiceForm({ ...customServiceForm, icon: e.target.value.substring(0, 2) })
              }
              placeholder="请输入1-2个字符作为图标"
              maxLength={2}
              className="form-input"
            />
          </div>
          <div className="panel-actions">
            <button
              className="cancel-btn"
              onClick={() => {
                setShowCustomServicePanel(false)
                // 重置表单
                resetCustomServiceForm()
              }}
            >
              取消
            </button>
            <button className="add-btn" onClick={handleAddCustomService}>
              {isEditingService ? '保存更改' : '保存并添加'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      {/* 极简头部 */}
      <header className="header">
        <div className="drag-region" />

        <div className="mode-switcher">
          <button
            className={`mode-btn ${mode === 'free' ? 'active' : ''}`}
            onClick={() => setMode('free')}
          >
            自由
          </button>
          <button
            className={`mode-btn ${mode === 'stacked' ? 'active' : ''}`}
            onClick={() => setMode('stacked')}
          >
            水平
          </button>
        </div>

        {mode === 'stacked' && (
          <div className="layout-controls">
            {[1, 2, 3, 4].map((num) => (
              <button
                key={num}
                className={`layout-btn ${stackedLayout === num ? 'active' : ''}`}
                onClick={() => setStackedLayout(num as StackedLayout)}
              >
                {num}
              </button>
            ))}
          </div>
        )}

        <div className="header-controls">
          <button
            className="icon-btn"
            onClick={() => setShowAddPanel(true)}
            title="添加AI助手 (⌘N)"
          >
            +
          </button>
        </div>
      </header>

      {/* 主要内容区域 */}
      <main className="main-content" onContextMenu={(e) => e.preventDefault()}>
        {mode === 'free' ? renderFreeMode() : renderStackedMode()}
      </main>

      {/* 添加面板 */}
      {renderAddPanel()}

      {/* 自定义AI服务面板 */}
      {renderCustomServicePanel()}

      {/* 确认对话框 */}
      {confirmDialog.visible && (
        <div className="confirm-dialog-overlay">
          <div className="confirm-dialog">
            <h3>{confirmDialog.title}</h3>
            <p>{confirmDialog.message}</p>
            <div className="dialog-actions">
              <button
                className="cancel-btn"
                onClick={() => setConfirmDialog({ ...confirmDialog, visible: false })}
              >
                取消
              </button>
              <button className="confirm-btn" onClick={() => confirmDialog.onConfirm()}>
                确认
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 右键菜单 */}
      {contextMenu.visible && (
        <div
          className="context-menu"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={() => setContextMenu({ ...contextMenu, visible: false })}
        >
          <div
            className="context-item"
            onClick={() => {
              if (contextMenu.targetId) {
                deleteItem(contextMenu.targetId)
              }
            }}
          >
            删除
          </div>
        </div>
      )}
    </div>
  )
}

export default App
