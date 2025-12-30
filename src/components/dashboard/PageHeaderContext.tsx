import {
  
  createContext,
  useCallback,
  useContext,
  useState
} from 'react'
import type {ReactNode} from 'react';

type PageHeaderContent = {
  title: string
  subtitle?: string
  actions?: ReactNode
}

type PageHeaderContextType = {
  header: PageHeaderContent | null
  setHeader: (header: PageHeaderContent | null) => void
}

const PageHeaderContext = createContext<PageHeaderContextType | null>(null)

export function PageHeaderProvider({ children }: { children: ReactNode }) {
  const [header, setHeaderState] = useState<PageHeaderContent | null>(null)

  const setHeader = useCallback((h: PageHeaderContent | null) => {
    setHeaderState(h)
  }, [])

  return (
    <PageHeaderContext.Provider value={{ header, setHeader }}>
      {children}
    </PageHeaderContext.Provider>
  )
}

export function usePageHeader() {
  const context = useContext(PageHeaderContext)
  if (!context) {
    throw new Error('usePageHeader must be used within a PageHeaderProvider')
  }
  return context
}

export function useSetPageHeader(header: PageHeaderContent | null) {
  const { setHeader } = usePageHeader()

  // Use layout effect to set header before paint
  // This runs on every render, but setHeader is stable
  if (header) {
    setHeader(header)
  }
}
