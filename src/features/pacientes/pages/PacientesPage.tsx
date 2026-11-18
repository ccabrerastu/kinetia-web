import { Pagina } from '@/components/layout/Pagina'
import { Alerta } from '@/components/ui/alert'
import { CampoBusqueda } from '@/components/ui/campo-busqueda'
import { Cargando } from '@/components/ui/cargando'
import { Paginacion } from '@/components/ui/paginacion'
import { useListaPaginada } from '@/lib/useListaPaginada'
import { cn } from '@/lib/utils'
import { TablaPacientes } from '../components/TablaPacientes'
import { ESTADOS_PACIENTE } from '../estado'
import { listarPacientes } from '../pacientes.api'

/** Todos los pacientes (12 por página) con cómo llegaron, qué compraron y su estado; se busca por nombre o DNI. */
export default function PacientesPage() {
  const { buscar, filtro: estado, lista, cambiarBusqueda, cambiarFiltro, irAPagina } = useListaPaginada(listarPacientes)

  return (
    <Pagina
      ancho="amplio"
      titulo="Pacientes"
      descripcion="Cómo llegó cada paciente, qué compró, cuánto ha pagado y en qué estado está."
    >
      <div className="space-y-5">
        <CampoBusqueda value={buscar} onChange={cambiarBusqueda} />

        <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
          {[undefined, ...ESTADOS_PACIENTE].map((opcion) => (
            <button
              key={opcion ?? 'todos'}
              type="button"
              aria-pressed={estado === opcion}
              onClick={() => cambiarFiltro(opcion)}
              className={cn(
                'min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none',
                estado === opcion ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-brand-300',
              )}
            >
              {opcion ?? 'Todos'}
            </button>
          ))}
        </div>

        {lista.estado === 'error' && <Alerta>{lista.mensaje}</Alerta>}
        {lista.estado === 'cargando' && <Cargando texto="Cargando pacientes…" />}
        {lista.estado === 'listo' && (
          <div className="space-y-4">
            <TablaPacientes pacientes={lista.datos.pacientes} filtrando={buscar.trim() !== '' || estado !== undefined} />
            <Paginacion
              pagina={lista.datos.pagina}
              totalPaginas={lista.datos.totalPaginas}
              total={lista.datos.total}
              porPagina={lista.datos.porPagina}
              onCambiar={irAPagina}
            />
          </div>
        )}
      </div>
    </Pagina>
  )
}
