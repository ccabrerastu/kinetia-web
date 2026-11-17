import { Pagina } from '@/components/layout/Pagina'
import { Alerta } from '@/components/ui/alert'
import { Cargando } from '@/components/ui/cargando'
import { CampoBusqueda } from '@/components/ui/campo-busqueda'
import { useListaPaginada } from '@/lib/useListaPaginada'
import { ListaPacientes } from '../components/ListaPacientes'
import { listarHistoria } from '../historia.api'

/** Lista de pacientes (12 por página) para ver su historia clínica o exportarla a PDF. */
export default function HistoriaClinicaPage() {
  const { buscar, lista, cambiarBusqueda, irAPagina } = useListaPaginada(listarHistoria)

  return (
    <Pagina ancho="amplio" titulo="Historia clínica" descripcion="Elige a un paciente para ver su historial o exportarlo a PDF.">
      <div className="space-y-5">
        <CampoBusqueda value={buscar} onChange={cambiarBusqueda} />

        {lista.estado === 'error' && <Alerta>{lista.mensaje}</Alerta>}
        {lista.estado === 'cargando' && <Cargando texto="Cargando pacientes…" />}
        {lista.estado === 'listo' && <ListaPacientes lista={lista.datos} onCambiarPagina={irAPagina} buscando={buscar.trim() !== ''} />}
      </div>
    </Pagina>
  )
}
