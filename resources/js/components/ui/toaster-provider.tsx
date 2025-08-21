import * as React from "react"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { cn } from "@/lib/utils"

export type ToastType = {
  id: string
  title?: string
  description?: string
  variant?: "default" | "destructive"
  duration?: number
}

type ToastContextType = {
  showToast: (toast: Omit<ToastType, "id">) => void
}

const ToastContext = React.createContext<ToastContextType | null>(null)

export const useToast = () => {
  const context = React.useContext(ToastContext)
  if (!context) throw new Error("useToast must be used within <ToastProvider>")
  return context
}

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = React.useState<ToastType[]>([])

  const showToast = (toast: Omit<ToastType, "id">) => {
    const id = Date.now().toString()
    const toastWithId: ToastType = { id, ...toast }
    setToasts((prev) => [...prev, toastWithId])

    // Auto remove after timeout
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, toast.duration || 3000)
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed z-50 bottom-4 right-4 space-y-3 w-[320px]">
        {toasts.map((toast) => (
          <Alert key={toast.id} variant={toast.variant}>
            {toast.title && <AlertTitle>{toast.title}</AlertTitle>}
            {toast.description && <AlertDescription>{toast.description}</AlertDescription>}
          </Alert>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
