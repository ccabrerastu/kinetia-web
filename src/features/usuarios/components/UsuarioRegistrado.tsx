import { CircleCheck, Home, UserCog } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { capitalizar } from '@/lib/texto'
import type { UsuarioCreado } from '../types'

interface UsuarioRegistradoProps {
  usuario: UsuarioCreado
  alRegistrarOtro: () => void
}

/** Confirmación tras crear el usuario: sus datos de acceso (sin la contraseña) y los siguientes pasos. */
export function UsuarioRegistrado({ usuario, alRegistrarOtro }: UsuarioRegistradoProps) {
  const filas: [string, string][] = [
    ['Nombre', `${usuario.nombres} ${usuario.apellidos}`],
    ['Usuario', usuario.usuario],
    ['Rol', capitalizar(usuario.rol)],
  ]

  return (
    <div className="animate-fade-up py-4 text-center sm:py-6" role="status">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
        <CircleCheck className="size-8" aria-hidden />
      </span>
      <h2 className="mt-5 text-2xl font-extrabold tracking-tight">Usuario registrado</h2>
      <p className="mt-1 text-muted-foreground">Ya puede iniciar sesión con el usuario y la contraseña que le asignaste.</p>

      <dl className="mx-auto mt-6 max-w-md divide-y divide-border rounded-2xl border border-border text-left">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:justify-between sm:gap-6">
            <dt className="text-sm text-muted-foreground">{etiqueta}</dt>
            <dd className="font-semibold break-all sm:text-right">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button size="lg" onClick={alRegistrarOtro}>
          <UserCog className="size-5" aria-hidden />
          Registrar otro usuario
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link to="/">
            <Home className="size-5" aria-hidden />
            Volver al inicio
          </Link>
        </Button>
      </div>
    </div>
  )
}
