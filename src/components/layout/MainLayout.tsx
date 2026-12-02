import { Outlet, Link, matchPath, useLocation } from 'react-router-dom'
import { BarChart3, Map, Sparkles, Menu, X, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getStage, isStageSlug } from '../../journey/stages'
import { AiToggle } from './AiToggle'
import clsx from 'clsx'

const navigation = [
  { name: 'Journey', href: '/', icon: Map },
  { name: 'API Costs', href: '/costs', icon: BarChart3 },
]

export function MainLayout() {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const stageSlug = matchPath('/stages/:slug', location.pathname)?.params.slug
  const stage = isStageSlug(stageSlug) ? getStage(stageSlug) : null
  const isActive = (href: string) =>
    href === '/' ? location.pathname === '/' || stage !== null : location.pathname === href

  // Generate breadcrumbs from current path
  const getBreadcrumbs = () => {
    const breadcrumbs: { label: string; href: string }[] = [{ label: 'Journey', href: '/' }]
    if (stage) {
      breadcrumbs.push({ label: `Stage ${stage.number}: ${stage.title}`, href: location.pathname })
    } else {
      const page = navigation.find((item) => item.href !== '/' && item.href === location.pathname)
      if (page) breadcrumbs.push({ label: page.name, href: page.href })
    }
    return breadcrumbs
  }

  // Each page should start at the top, not where the previous one was scrolled to
  const mainRef = useRef<HTMLElement>(null)
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0)
  }, [location.pathname])

  const breadcrumbs = getBreadcrumbs()

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600/75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-linear-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Goldmine</span>
          </div>
          <button
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const active = isActive(item.href)
            const Icon = item.icon

            return (
              <Link
                key={item.name}
                to={item.href}
                className={clsx(
                  'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  active
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 space-y-2">
          <AiToggle />
          <div className="px-3 py-2 text-xs text-gray-500">
            <p className="font-semibold">Goldmine</p>
            <p className="mt-1">Start your business, step by step</p>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white shadow-xs border-b border-gray-200 lg:hidden">
          <div className="flex items-center justify-between h-16 px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-linear-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">Goldmine</span>
            </div>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
        </header>

        {/* Page content */}
        <main ref={mainRef} className="flex-1 overflow-y-auto bg-gray-50">
          {/* Breadcrumbs */}
          {breadcrumbs.length > 1 && (
            <div className="bg-white border-b border-gray-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                <nav className="flex items-center space-x-2 text-sm">
                  {breadcrumbs.map((crumb, index) => {
                    const isLast = index === breadcrumbs.length - 1
                    return (
                      <div key={crumb.href} className="flex items-center">
                        {index > 0 && (
                          <ChevronRight className="w-4 h-4 text-gray-400 mx-2" />
                        )}
                        {isLast ? (
                          <span className="font-medium text-gray-900">
                            {crumb.label}
                          </span>
                        ) : (
                          <Link
                            to={crumb.href}
                            className="text-gray-500 hover:text-gray-900 transition-colors"
                          >
                            {crumb.label}
                          </Link>
                        )}
                      </div>
                    )
                  })}
                </nav>
              </div>
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  )
}
