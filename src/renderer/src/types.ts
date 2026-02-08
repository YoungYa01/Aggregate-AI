export interface AIService {
  id: string
  name: string
  url: string
  color: string
  icon: string
}

export interface FreeCard {
  id: string
  serviceId: string
  x: number
  y: number
  width: number
  height: number
  zIndex: number
}

export interface StackedView {
  id: string
  serviceId: string
}

export type LayoutMode = 'free' | 'stacked'
export type StackedLayout = 1 | 2 | 3 | 4
