import { Loader2 } from 'lucide-react'

export function Spinner({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }

  return (
    <Loader2 className={`animate-spin text-indigo-600 ${sizeClasses[size]} ${className}`} />
  )
}

export function FullPageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Spinner size="lg" />
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    </div>
  )
}

export function InlineLoader({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex items-center justify-center py-8">
      <Spinner size="md" />
      <span className="ml-3 text-gray-600">{text}</span>
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="border border-gray-200 rounded-lg p-4 animate-pulse">
      <div className="h-4 bg-gray-200 rounded-sm w-3/4 mb-3"></div>
      <div className="h-3 bg-gray-200 rounded-sm w-full mb-2"></div>
      <div className="h-3 bg-gray-200 rounded-sm w-5/6"></div>
    </div>
  )
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  )
}

export function ThreadCardSkeleton() {
  return (
    <div className="border border-gray-200 rounded-lg p-4 animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-3 bg-gray-200 rounded-sm w-16"></div>
            <div className="h-3 bg-gray-200 rounded-sm w-20"></div>
          </div>
          <div className="h-4 bg-gray-200 rounded-sm w-full mb-2"></div>
          <div className="h-4 bg-gray-200 rounded-sm w-4/5 mb-3"></div>
          <div className="h-3 bg-gray-200 rounded-sm w-full mb-2"></div>
          <div className="h-3 bg-gray-200 rounded-sm w-3/4"></div>
          <div className="flex items-center gap-4 mt-3">
            <div className="h-3 bg-gray-200 rounded-sm w-20"></div>
            <div className="h-3 bg-gray-200 rounded-sm w-24"></div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="h-9 bg-gray-200 rounded-sm w-20"></div>
          <div className="h-9 bg-gray-200 rounded-sm w-20"></div>
        </div>
      </div>
    </div>
  )
}

export function ButtonLoader() {
  return (
    <Spinner size="sm" className="inline-block" />
  )
}
