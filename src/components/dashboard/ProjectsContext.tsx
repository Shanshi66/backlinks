import { createContext, useContext } from 'react'

type Project = {
  id: string
  name: string
}

type ProjectsContextType = {
  projects: Array<Project>
  refreshProjects: () => Promise<void>
}

const ProjectsContext = createContext<ProjectsContextType | null>(null)

export function ProjectsProvider({
  children,
  value,
}: {
  children: React.ReactNode
  value: ProjectsContextType
}) {
  return (
    <ProjectsContext.Provider value={value}>
      {children}
    </ProjectsContext.Provider>
  )
}

export function useProjects() {
  const context = useContext(ProjectsContext)
  if (!context) {
    throw new Error('useProjects must be used within a ProjectsProvider')
  }
  return context
}
