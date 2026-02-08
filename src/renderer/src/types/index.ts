// 布局模式
export type LayoutMode = 'free' | 'stacked'
export type StackedLayout = 1 | 2 | 3 | 4

// AI服务配置
export interface AIService {
  id: string
  name: string
  url: string
  color: string
  icon: string
}

// 平铺模式下的卡片类型
export interface FreeCard {
  id: string
  serviceId: string
  x: number
  y: number
  width: number
  height: number
  zIndex: number
}

// 堆叠模式下的视图类型
export interface StackedView {
  id: string
  serviceId: string
}

// 右键菜单状态
export interface ContextMenuState {
  visible: boolean
  x: number
  y: number
  targetId: string | null
}

// FreeAICard组件属性
export interface FreeAICardProps {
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

// WebView组件属性
export interface WebViewProps {
  url: string
}

// AICard组件属性
export interface AICardProps {
  id: string
  serviceId: string
  x: number
  y: number
  width: number
  height: number
  zIndex: number
  service: AIService
  isSelected: boolean
  onSelect: () => void
  onDragStop: (id: string, x: number, y: number) => void
  onResizeStop: (id: string, width: number, height: number) => void
  onServiceChange: (serviceId: string) => void
  onDelete: () => void
}
