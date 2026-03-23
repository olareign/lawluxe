// components/admin/AdminSidebarContext.tsx
'use client'

import { createContext, useContext, useState, useCallback } from 'react'

interface SidebarContextType {
  open:         boolean   // mobile drawer open
  collapsed:    boolean   // desktop collapsed to icon rail
  toggleOpen:   () => void
  toggleCollapse: () => void
  closeDrawer:  () => void
}

const SidebarContext = createContext<SidebarContextType>({
  open:           false,
  collapsed:      false,
  toggleOpen:     () => {},
  toggleCollapse: () => {},
  closeDrawer:    () => {},
})

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [open,      setOpen]      = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const toggleOpen     = useCallback(() => setOpen((v) => !v),      [])
  const toggleCollapse = useCallback(() => setCollapsed((v) => !v), [])
  const closeDrawer    = useCallback(() => setOpen(false),           [])

  return (
    <SidebarContext.Provider value={{ open, collapsed, toggleOpen, toggleCollapse, closeDrawer }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  return useContext(SidebarContext)
}
