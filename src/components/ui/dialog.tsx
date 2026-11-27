import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface DialogoProps {
  open: boolean
  onOpenChange: (abierto: boolean) => void
  titulo: string
  /** Frase corta que explica para qué es la ventana (también la leen los lectores de pantalla). */
  descripcion: string
  /** `amplio` para contenido grande, como un formulario largo. */
  ancho?: 'normal' | 'amplio'
  children: ReactNode
}

/** Ventana que se abre encima de la pantalla. En el celular ocupa casi todo el ancho; Esc o tocar fuera la cierran. */
export function Dialogo({ open, onOpenChange, titulo, descripcion, ancho = 'normal', children }: DialogoProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-brand-950/60 backdrop-blur-sm data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <DialogPrimitive.Content
          className={cn(
            'fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-1.5rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-background p-5 shadow-2xl outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in sm:p-7',
            ancho === 'amplio' ? 'max-w-4xl' : 'max-w-md',
          )}
        >
          <DialogPrimitive.Title className="pr-10 text-xl font-extrabold tracking-tight">{titulo}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="mt-1 text-sm text-muted-foreground">{descripcion}</DialogPrimitive.Description>
          <div className="mt-5">{children}</div>
          {/* Va al final del contenido para que al abrir el foco caiga en el primer campo, no en la X. */}
          <DialogPrimitive.Close
            aria-label="Cerrar"
            className="absolute top-3 right-3 grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            <X className="size-5" aria-hidden />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
