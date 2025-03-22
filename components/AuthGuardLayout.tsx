"use client"

import React from 'react'
import { RouteGuard } from './RouteGuard'

export default function AuthGuardLayout({ children }: { children: React.ReactNode }) {
  return <RouteGuard>{children}</RouteGuard>
}
