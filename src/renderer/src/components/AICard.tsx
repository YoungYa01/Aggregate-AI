import React, { useState, useRef } from 'react'
import { Rnd } from 'react-rnd'
import { AI_SERVICES } from '../config/aiServices'

interface AICardProps {
  id: string
  serviceId: string
  x: number
  y: number
  width: number
  height: number
  isSelected: boolean
  onSelect: () => void
  onDragStop: (id: string, x: number, y: number) => void
  onResizeStop: (id: string, width: number, height: number) => void
  onDelete: () => void
}

const AICard: React.FC<AICardProps> = ({
  id,
  serviceId,
  x,
  y,
  width,
  height,
  isSelected,
  onSelect,
  onDragStop,
  onResizeStop,
  onDelete
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const webviewRef = useRef<HTMLWebViewElement>(null)
  const service = AI_SERVICES.find(s => s.id === serviceId) || AI_SERVICES[0]

  // 右键菜单
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    onSelect()
  }

  // 双击最大化/还原
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleDoubleClick = () => {
    setIsFullscreen(!isFullscreen)
    if (isFullscreen) {
      // 还原到原始位置
      onResizeStop(id, width, height)
      onDragStop(id, x, y)
    } else {
      // 最大化
      onResizeStop(id, window.innerWidth, window.innerHeight)
      onDragStop(id, 0, 0)
    }
  }

  // 刷新页面
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleRefresh = () => {
    if (webviewRef.current) {
      // 重新创建webview来模拟刷新
      const webview = webviewRef.current
      const parent = webview.parentElement
      if (parent) {
        const newWebview = document.createElement('webview')
        newWebview.className = webview.className
        newWebview.src = service.url
        newWebview.allowpopups = true
        // 直接设置webpreferences属性
        ;(newWebview as any).webpreferences = 'contextIsolation=no, nodeIntegration=yes'
        parent.replaceChild(newWebview, webview)
        webviewRef.current = newWebview as HTMLWebViewElement
      }
    }
  }

  // 在独立窗口中打开
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleOpenExternal = () => {
    // 使用IPC调用主进程的open-independent-window方法
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.invoke('open-independent-window', service.url, service.name, undefined, service.id)
    } else {
      // 降级方案：使用默认的window.open
      window.open(service.url, '_blank')
    }
  }

  return (
    <Rnd
      size={{ width, height }}
      position={{ x, y }}
      minWidth={320}
      minHeight={240}
      bounds="parent"
      onDragStop={(_, d) => onDragStop(id, d.x, d.y)}
      onResizeStop={(_, __, ref, ___, position) => {
        onResizeStop(id, ref.offsetWidth, ref.offsetHeight)
        onDragStop(id, position.x, position.y)
      }}
      onMouseDown={() => onSelect()}
      className={`ai-card ${isSelected ? 'selected' : ''}`}
      enableResizing={{
        top: false,
        right: true,
        bottom: true,
        left: false,
        topRight: false,
        bottomRight: true,
        bottomLeft: false,
        topLeft: false
      }}
      resizeHandleClasses={{
        right: 'resize-handle resize-handle-e',
        bottom: 'resize-handle resize-handle-s',
        bottomRight: 'resize-handle resize-handle-se'
      }}
    >
      <div className="ai-header" onDoubleClick={handleDoubleClick}>
        <div className="ai-header-left" onMouseDown={(e) => e.stopPropagation()}>
          <div className="service-icon" style={{ backgroundColor: service.color }}>
            {service.icon}
          </div>
          <div className="service-name">{service.name}</div>
        </div>

        <div className="ai-header-right" onMouseDown={(e) => e.stopPropagation()}>
          <button className="header-btn" onClick={handleRefresh} title="刷新">
            ↻
          </button>
          <button className="header-btn" onClick={handleOpenExternal} title="在浏览器中打开">
            ↗
          </button>
          {/* 只允许删除非核心服务的卡片 */}
           {(service.id !== 'doubao' && service.id !== 'deepseek') && (
             <button className="header-btn danger" onClick={() => onDelete()} title="关闭">
               ×
             </button>
           )}
        </div>
      </div>

      <div className="ai-content" onContextMenu={handleContextMenu}>
        <div className="webview-wrapper">
          <webview
            ref={webviewRef}
            className="webview-container"
            src={service.url}
            allowpopups={true}
            webpreferences="contextIsolation=no, nodeIntegration=yes"
            style={{ opacity: 1 }}
          />
        </div>
      </div>
    </Rnd>
  )
}

export default AICard
