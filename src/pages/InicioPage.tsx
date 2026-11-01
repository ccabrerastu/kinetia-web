import { ArrowRight, UserPlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Pagina } from '@/components/layout/Pagina'
import { useAuth } from '@/features/auth/context/auth-context'

/** Pantalla de inicio provisional; aquí irá la agenda del día. */
export default function InicioPage() {
  const { sesion } = useAuth()
  if (sesion.estado !== 'autenticado') return null

  return (
    <Pagina titulo={`Hola, ${sesion.usuario.nombres}`} descripcion="¿Qué quieres hacer hoy?">
      <Link
        to="/paciente/nuevo"
        className="group flex items-center gap-4 rounded-2xl bg-background p-5 shadow-lg shadow-brand-900/5 ring-1 ring-brand-900/5 transition-all hover:-translate-y-0.5 hover:shadow-xl focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <UserPlus className="size-6" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">Registrar paciente nuevo</span>
          <span className="block text-sm text-muted-foreground">Datos personales y canal de captación</span>
        </span>
        <ArrowRight className="size-5 text-brand-400 transition-transform group-hover:translate-x-1" aria-hidden />
      </Link>
    </Pagina>
  )
}
