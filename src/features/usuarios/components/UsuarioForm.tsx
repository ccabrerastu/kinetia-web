import { AtSign, User, UserRound } from 'lucide-react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { PasswordField } from '@/components/ui/password-field'
import { SelectField } from '@/components/ui/select-field'
import type { Catalogos } from '@/features/catalogos/types'
import { CUADRICULA_FORMULARIO } from '@/lib/estilos'
import { opcionesDe } from '@/lib/opciones'
import { capitalizar } from '@/lib/texto'
import type { useUsuarioForm } from '../hooks/useUsuarioForm'

interface UsuarioFormProps extends ReturnType<typeof useUsuarioForm> {
  catalogos: Catalogos
}

export function UsuarioForm({ catalogos, valores, errores, errorServidor, enviando, cambiar, enviar }: UsuarioFormProps) {
  const roles = opcionesDe(catalogos.roles, (rol) => rol.idRol, (rol) => capitalizar(rol.nombre))

  return (
    <form onSubmit={enviar} noValidate className="space-y-6">
      <div className={CUADRICULA_FORMULARIO}>
        <FormField
          label="Nombres"
          name="nombres"
          icon={User}
          autoComplete="off"
          placeholder="Ej. Ana María"
          value={valores.nombres}
          onChange={(e) => cambiar('nombres', e.target.value)}
          error={errores.nombres}
          disabled={enviando}
        />
        <FormField
          label="Apellidos"
          name="apellidos"
          icon={UserRound}
          autoComplete="off"
          placeholder="Ej. López Díaz"
          value={valores.apellidos}
          onChange={(e) => cambiar('apellidos', e.target.value)}
          error={errores.apellidos}
          disabled={enviando}
        />
        <FormField
          label="Usuario para iniciar sesión"
          name="usuario"
          icon={AtSign}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Ej. ana.lopez"
          value={valores.usuario}
          onChange={(e) => cambiar('usuario', e.target.value)}
          error={errores.usuario}
          disabled={enviando}
        />
        <SelectField
          label="Rol"
          name="idRol"
          opciones={roles}
          value={valores.idRol}
          onChange={(valor) => cambiar('idRol', valor)}
          error={errores.idRol}
          disabled={enviando}
        />
        <PasswordField
          label="Contraseña"
          name="password"
          autoComplete="new-password"
          value={valores.password}
          onChange={(e) => cambiar('password', e.target.value)}
          error={errores.password}
          disabled={enviando}
        />
        <PasswordField
          label="Repite la contraseña"
          name="confirmacion"
          autoComplete="new-password"
          value={valores.confirmacion}
          onChange={(e) => cambiar('confirmacion', e.target.value)}
          error={errores.confirmacion}
          disabled={enviando}
        />
      </div>

      <p className="text-sm text-muted-foreground">
        Esta será su contraseña inicial: la persona puede cambiarla después desde su menú de usuario.
      </p>

      {errorServidor && <Alerta>{errorServidor}</Alerta>}

      <Button type="submit" size="lg" className="w-full sm:w-auto sm:min-w-56" loading={enviando}>
        {enviando ? 'Registrando…' : 'Registrar usuario'}
      </Button>
    </form>
  )
}
