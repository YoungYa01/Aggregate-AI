import React, { useState, useEffect, useRef, useCallback } from 'react'
import { AI_SERVICES } from '../config/aiServices'
import WebView from './WebView'

interface FreeCard {
  id: string
  serviceId: string
  x: number
  y: number
  width: number
  height: number
  zIndex: number
}

interface AIService {
  id: string
  name: string
  url: string
  color: string
  icon: string
}

interface FreeAICardProps {
  card: FreeCard
  service: AIService
  isSelected: boolean
  onSelect: () => void
  onPositionChange: (id: string, x: number, y: number) => void
  onSizeChange: (id: string, width: number, height: number) => void
  onServiceChange: (serviceId: string) => void
  onDelete: () => void
  onContextMenu: (e: React.MouseEvent) => void
}

const FreeAICard: React.FC<FreeAICardProps> = ({
  card,
  service,
  isSelected,
  onSelect,
  onPositionChange,
  onSizeChange,
  onServiceChange,
  onDelete,
  onContextMenu
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [position, setPosition] = useState({ x: card.x, y: card.y })
  const [size, setSize] = useState({ width: card.width, height: card.height })

  const cardRef = useRef<HTMLDivElement>(null)
  const dragStartPos = useRef({ x: 0, y: 0 })
  const resizeStartState = useRef({ width: 0, height: 0, x: 0, y: 0 })
  const isDraggingRef = useRef(isDragging)
  const isResizingRef = useRef(isResizing)
  const positionRef = useRef(position)
  const sizeRef = useRef(size)

  // 同步状态到ref
  useEffect(() => {
    isDraggingRef.current = isDragging
    isResizingRef.current = isResizing
    positionRef.current = position
    sizeRef.current = size
  }, [isDragging, isResizing, position, size])

  // 开始拖拽
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleDragStart = (e: React.MouseEvent) => {
    // 允许标题栏和卡片根元素触发拖拽
    const target = e.target as HTMLElement
    const isCardRoot = target === e.currentTarget
    const isHeader = target.closest('.card-header') !== null

    if (!isCardRoot && !isHeader) return

    e.preventDefault()
    setIsDragging(true)
    onSelect()

    dragStartPos.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    }

    document.addEventListener('mousemove', handleDragMove)
    // eslint-disable-next-line react-hooks/immutability
    document.addEventListener('mouseup', handleDragEnd)
  }

  // 拖拽移动
  const handleDragMove = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current) return

    const newX = e.clientX - dragStartPos.current.x
    const newY = e.clientY - dragStartPos.current.y

    // 限制在窗口内
    const maxX = window.innerWidth - sizeRef.current.width
    const maxY = window.innerHeight - sizeRef.current.height

    const clampedX = Math.max(0, Math.min(newX, maxX))
    const clampedY = Math.max(0, Math.min(newY, maxY))

    setPosition({ x: clampedX, y: clampedY })
  }, [])

  // 拖拽结束
  const handleDragEnd = useCallback(() => {
    if (!isDraggingRef.current) return

    setIsDragging(false)
    onPositionChange(card.id, positionRef.current.x, positionRef.current.y)

    document.removeEventListener('mousemove', handleDragMove)
    document.removeEventListener('mouseup', handleDragEnd)
  }, [card.id, onPositionChange, handleDragMove])

  // 开始调整大小
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    setIsResizing(true)
    onSelect()

    resizeStartState.current = {
      width: size.width,
      height: size.height,
      x: e.clientX,
      y: e.clientY
    }

    document.addEventListener('mousemove', handleResizeMove)
    // eslint-disable-next-line react-hooks/immutability
    document.addEventListener('mouseup', handleResizeEnd)
  }

  // 调整大小移动
  const handleResizeMove = useCallback((e: MouseEvent) => {
    if (!isResizingRef.current) return

    const deltaX = e.clientX - resizeStartState.current.x
    const deltaY = e.clientY - resizeStartState.current.y

    let newWidth = Math.max(400, resizeStartState.current.width + deltaX)
    let newHeight = Math.max(300, resizeStartState.current.height + deltaY)

    // 限制最大尺寸
    const maxX = window.innerWidth - positionRef.current.x
    const maxY = window.innerHeight - positionRef.current.y
    newWidth = Math.min(newWidth, maxX)
    newHeight = Math.min(newHeight, maxY)

    setSize({ width: newWidth, height: newHeight })
  }, [])

  // 调整大小结束
  const handleResizeEnd = useCallback(() => {
    if (!isResizingRef.current) return

    setIsResizing(false)
    onSizeChange(card.id, sizeRef.current.width, sizeRef.current.height)

    document.removeEventListener('mousemove', handleResizeMove)
    document.removeEventListener('mouseup', handleResizeEnd)
  }, [card.id, onSizeChange, handleResizeMove])

  // 清理事件监听器
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleDragMove)
      document.removeEventListener('mouseup', handleDragEnd)
      document.removeEventListener('mousemove', handleResizeMove)
      document.removeEventListener('mouseup', handleResizeEnd)
    }
  }, [handleDragMove, handleDragEnd, handleResizeMove, handleResizeEnd])

  // 窗口大小变化时调整边界
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
    const handleResize = () => {
      const maxX = window.innerWidth - size.width
      const maxY = window.innerHeight - size.height

      setPosition((prev) => ({
        x: Math.max(0, Math.min(prev.x, maxX)),
        y: Math.max(0, Math.min(prev.y, maxY))
      }))
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [size.width, size.height])

  return (
    <div
      ref={cardRef}
      className={`ai-card ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
        zIndex: isSelected ? 1000 : card.zIndex
      }}
      onMouseDown={handleDragStart}
      onContextMenu={onContextMenu}
    >
      <div className="card-header">
        <div className="header-left">
          <div className="service-icon" style={{ backgroundColor: service.color }}>
            {service.icon}
          </div>
          <select
            value={service.id}
            onChange={(e) => onServiceChange(e.target.value)}
            className="service-select"
            onClick={(e) => e.stopPropagation()}
          >
            {AI_SERVICES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="header-right">
          <button
            className="card-btn"
            onClick={(e) => {
              e.stopPropagation()
              // 使用IPC调用主进程的open-independent-window方法
              if (window.electron?.ipcRenderer) {
                window.electron.ipcRenderer.invoke(
                  'open-independent-window',
                  service.url,
                  service.name,
                  undefined,
                  service.id
                )
              } else {
                // 降级方案：使用默认的window.open
                window.open(service.url, '_blank')
              }
            }}
            title="在独立窗口中打开"
          >
            ↗
          </button>
          <button
            className="card-btn close-btn"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            title="关闭"
          >
            ×
          </button>
        </div>
      </div>

      <div className="card-content">
        <WebView url={service.url} />
      </div>

      {/* 调整大小手柄 */}
      <div className="resize-handle se" onMouseDown={handleResizeStart} />
    </div>
  )
}

export default FreeAICard
