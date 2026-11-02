import { Pagina } from '@/components/layout/Pagina'
import { Tarjeta } from '@/components/ui/card'
import { ConCatalogos } from '@/features/catalogos/components/ConCatalogos'
import { UsuarioForm } from '../components/UsuarioForm'
import { UsuarioRegistrado } from '../components/UsuarioRegistrado'
import { useUsuarioForm } from '../hooks/useUsuarioForm'

export default function RegistrarUsuarioPage() {
  const formulario = useUsuarioForm()

  return (
    <Pagina
      titulo="Registrar usuario"
      descripcion="Da acceso al sistema a una persona del equipo. El rol define lo que puede hacer."
    >
      <Tarjeta className="p-5 sm:p-8">
        {formulario.registrado ? (
          <UsuarioRegistrado usuario={formulario.registrado} alRegistrarOtro={formulario.reiniciar} />
        ) : (
          <ConCatalogos>{(catalogos) => <UsuarioForm catalogos={catalogos} {...formulario} />}</ConCatalogos>
        )}
      </Tarjeta>
    </Pagina>
  )
}
