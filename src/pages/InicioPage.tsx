import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ACCESOS_INICIO, visiblesPara } from '@/app/navegacion'
import { Pagina } from '@/components/layout/Pagina'
import { useAuth } from '@/features/auth/context/auth-context'
import { ANILLO_FOCO_OSCURO } from '@/lib/estilos'
import { cn } from '@/lib/utils'

/** Pantalla de inicio provisional; aquí irá la agenda del día. */
export default function InicioPage() {
  const { sesion } = useAuth()
  if (sesion.estado !== 'autenticado') return null

  return (
    <Pagina titulo={`Hola, ${sesion.usuario.nombres}`} descripcion="¿Qué quieres hacer hoy?">
      <ul className="grid gap-4 sm:grid-cols-2">
        {visiblesPara(ACCESOS_INICIO, sesion.usuario.rol).map(({ ruta, etiqueta, descripcion, icono: Icono }) => (
          <li key={ruta}>
            <Link
              to={ruta}
              className={cn(
                'group flex h-full items-center gap-4 rounded-2xl bg-background p-5 shadow-lg shadow-brand-900/5 ring-1 ring-brand-900/5 transition-all',
                'hover:-translate-y-0.5 hover:shadow-xl',
                ANILLO_FOCO_OSCURO,
              )}
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Icono className="size-6" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{etiqueta}</span>
                <span className="block text-sm text-muted-foreground">{descripcion}</span>
              </span>
              <ArrowRight className="size-5 text-brand-400 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </Pagina>
  )
}
