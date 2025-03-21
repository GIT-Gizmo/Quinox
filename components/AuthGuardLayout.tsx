"use client"

import { RouteGuard } from "./RouteGuard"

interface AuthGuardLayoutProps {
  children: React.ReactNode
}

export default function AuthGuardLayout({ children }: AuthGuardLayoutProps) {
  return (
    <RouteGuard>
      {children}
    </RouteGuard>
  )
}
