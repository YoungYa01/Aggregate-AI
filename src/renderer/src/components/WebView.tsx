import React, { useEffect, useRef } from 'react'

interface WebViewProps {
  url: string
}

const WebView: React.FC<WebViewProps> = ({ url }) => {
  const webviewRef = useRef<HTMLWebViewElement>(null)
  const loadTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // 清除之前的超时
    if (loadTimeoutRef.current) {
      clearTimeout(loadTimeoutRef.current)
      loadTimeoutRef.current = null
    }

    // 5秒超时处理，防止loading状态卡死

    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
    const handleLoad = () => {
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current)
        loadTimeoutRef.current = null
      }
    }

    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
    const handleLoadError = () => {
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current)
        loadTimeoutRef.current = null
      }
    }

    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
    const handleDomReady = () => {
      // DOM准备就绪时也可以考虑结束加载状态
      // 某些页面可能在did-finish-load之前就已经可以交互
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current)
        loadTimeoutRef.current = null
      }
    }

    const webview = webviewRef.current
    if (webview) {
      webview.addEventListener('did-finish-load', handleLoad)
      webview.addEventListener('did-fail-load', handleLoadError)
      webview.addEventListener('dom-ready', handleDomReady)

      return () => {
        webview.removeEventListener('did-finish-load', handleLoad)
        webview.removeEventListener('did-fail-load', handleLoadError)
        webview.removeEventListener('dom-ready', handleDomReady)

        if (loadTimeoutRef.current) {
          clearTimeout(loadTimeoutRef.current)
          loadTimeoutRef.current = null
        }
      }
    }
    return undefined
  }, [url])

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current)
        loadTimeoutRef.current = null
      }
    }
  }, [])

  return (
    <div className="webview-wrapper">
      <webview ref={webviewRef} className="webview" src={url} style={{ opacity: 1 }} />
    </div>
  )
}

export default WebView
