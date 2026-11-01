import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'

interface SheetProps {
  open: boolean
  onOpenChange: (abierto: boolean) => void
  /** Título para lectores de pantalla (no se ve). */
  titulo: string
  /** Debe incluir su propio botón para cerrar; también se cierra con Esc o tocando fuera. */
  children: ReactNode
}

/** Cajón lateral que se desliza desde la izquierda. Solo se usa en pantallas pequeñas. */
export function Sheet({ open, onOpenChange, titulo, children }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-brand-950/60 backdrop-blur-sm data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in lg:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(evento) => {
            // No saltar al primer botón: el foco queda en el cajón y Tab recorre las opciones.
            evento.preventDefault()
            if (evento.currentTarget instanceof HTMLElement) evento.currentTarget.focus()
          }}
          tabIndex={-1}
          className="fixed inset-y-0 left-0 z-50 w-[min(20rem,85vw)] shadow-2xl outline-none data-[state=closed]:animate-slide-out-left data-[state=open]:animate-slide-in-left lg:hidden"
        >
          <Dialog.Title className="sr-only">{titulo}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
