import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, KeyRound, LogOut, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useAuth } from '@/features/auth/context/auth-context'
import { CambiarContrasenaDialogo } from '@/features/cuenta/components/CambiarContrasenaDialogo'
import { ANILLO_FOCO_OSCURO } from '@/lib/estilos'
import { iniciales, primerNombre } from '@/lib/texto'
import { cn } from '@/lib/utils'

interface OpcionProps {
  icono: LucideIcon
  onSelect: () => void
  /** Acción que cierra o destruye algo: se pinta en rojo suave. */
  peligro?: boolean
  children: ReactNode
}

function Opcion({ icono: Icono, onSelect, peligro, children }: OpcionProps) {
  return (
    <DropdownMenu.Item
      onSelect={onSelect}
      className={cn(
        'flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-semibold outline-none select-none',
        peligro ? 'text-destructive data-[highlighted]:bg-destructive-soft' : 'data-[highlighted]:bg-brand-50',
      )}
    >
      <Icono className="size-[1.125rem]" aria-hidden />
      {children}
    </DropdownMenu.Item>
  )
}

/**
 * Usuario con la sesión abierta, siempre visible en la barra superior. Al tocarlo se despliega
 * un menú con "Cambiar contraseña" y "Cerrar sesión". En el celular solo se ven las iniciales.
 */
export function MenuUsuario() {
  const { sesion, cerrarSesion } = useAuth()
  const [cambiandoContrasena, setCambiandoContrasena] = useState(false)
  if (sesion.estado !== 'autenticado') return null
  const { usuario } = sesion

  return (
    <>
      {/* modal={false}: así el menú no bloquea la página mientras se abre la ventana de contraseña */}
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger
          aria-label={`Menú de ${usuario.nombres}`}
          className={cn(
            'flex min-h-11 items-center gap-2 rounded-xl py-1 pr-2 pl-1 transition-colors hover:bg-white/10 data-[state=open]:bg-white/10',
            ANILLO_FOCO_OSCURO,
          )}
        >
          <span className="grid size-9 place-items-center rounded-full bg-white/15 text-sm font-bold" aria-hidden>
            {iniciales(usuario.nombres, usuario.apellidos)}
          </span>
          <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">{primerNombre(usuario.nombres)}</span>
          <ChevronDown className="size-4 text-brand-200" aria-hidden />
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={8}
            collisionPadding={12}
            className="z-50 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-background p-1.5 text-foreground shadow-xl shadow-brand-950/20 ring-1 ring-brand-900/10 data-[state=open]:animate-fade-in"
          >
            <div className="px-3 py-2.5">
              <p className="truncate font-bold">
                {usuario.nombres} {usuario.apellidos}
              </p>
              <p className="text-sm text-muted-foreground capitalize">{usuario.rol}</p>
            </div>
            <DropdownMenu.Separator className="my-1 h-px bg-border" />
            <Opcion icono={KeyRound} onSelect={() => setCambiandoContrasena(true)}>
              Cambiar contraseña
            </Opcion>
            <Opcion icono={LogOut} onSelect={cerrarSesion} peligro>
              Cerrar sesión
            </Opcion>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <CambiarContrasenaDialogo open={cambiandoContrasena} onOpenChange={setCambiandoContrasena} />
    </>
  )
}
