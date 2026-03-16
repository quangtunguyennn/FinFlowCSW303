'use client'

import React from 'react'
import { Calendar, BarChart3, Settings } from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
  currentTab: 'calendar' | 'insights' | 'settings'
  onTabChange: (tab: 'calendar' | 'insights' | 'settings') => void
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  currentTab,
  onTabChange,
}) => {
  const navItems = [
    { label: 'Calendar', value: 'calendar' as const, icon: Calendar },
    { label: 'Insights', value: 'insights' as const, icon: BarChart3 },
    { label: 'Settings', value: 'settings' as const, icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-30 bg-white border-b border-slate-200/50 shadow-subtle">
        <div className="max-w-7xl mx-auto px-lg sm:px-2xl">
          <div className="flex items-center justify-between h-16">
            {/* Logo/Brand */}
            <div className="flex items-center gap-md">
              <div className="w-8 h-8 bg-slate-900 rounded-md flex items-center justify-center">
                <span className="text-white font-bold text-sm">CF</span>
              </div>
              <h1 className="text-lg font-semibold text-slate-900 hidden sm:block">
                Cash Flow
              </h1>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-xs">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = currentTab === item.value

                return (
                  <button
                    key={item.value}
                    onClick={() => onTabChange(item.value)}
                    className={`
                      flex items-center gap-sm px-md sm:px-lg py-md rounded-md
                      transition-colors text-sm font-medium
                      ${
                        isActive
                          ? 'bg-slate-100 text-slate-900'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }
                    `}
                  >
                    <Icon size={18} />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-lg sm:px-2xl py-2xl">
        {children}
      </main>
    </div>
  )
}
