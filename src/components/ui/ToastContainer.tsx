import { useUIStore } from '../../stores/uiStore'
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react'

export function ToastContainer() {
  const toasts = useUIStore((s) => s.toasts)
  const removeToast = useUIStore((s) => s.removeToast)

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {toasts.map((toast) => {
        const icons = {
          success: <CheckCircle className="text-green-500" size={20} />,
          error: <XCircle className="text-red-500" size={20} />,
          info: <Info className="text-blue-500" size={20} />,
          warning: <AlertTriangle className="text-yellow-500" size={20} />,
        }

        const bgColors = {
          success: 'bg-green-50 border-green-200',
          error: 'bg-red-50 border-red-200',
          info: 'bg-blue-50 border-blue-200',
          warning: 'bg-yellow-50 border-yellow-200',
        }

        return (
          <div
            key={toast.id}
            className={`
              ${bgColors[toast.type]}
              border rounded-lg p-4 shadow-lg
              flex items-start gap-3
              animate-slide-in-right
            `}
          >
            {icons[toast.type]}
            <p className="flex-1 text-sm text-gray-900">{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={16} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
