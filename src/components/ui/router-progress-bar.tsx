import { useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

export function RouterProgressBar() {
  const isLoading = useRouterState({ select: (s) => s.isLoading })
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([])

  useEffect(() => {
    // 清除所有定时器
    const clearTimers = () => {
      timersRef.current.forEach(clearTimeout)
      timersRef.current = []
    }

    if (isLoading) {
      clearTimers()
      setVisible(true)
      setProgress(0)

      // 阶段性增长进度
      timersRef.current.push(setTimeout(() => setProgress(30), 50))
      timersRef.current.push(setTimeout(() => setProgress(60), 200))
      timersRef.current.push(setTimeout(() => setProgress(80), 500))
    } else if (visible) {
      clearTimers()
      // 加载完成，快速到 100%
      setProgress(100)

      // 淡出后重置
      timersRef.current.push(
        setTimeout(() => {
          setVisible(false)
          setProgress(0)
        }, 300),
      )
    }

    return clearTimers
  }, [isLoading, visible])

  if (!visible) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-transparent">
      <div
        className="h-full bg-primary transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
