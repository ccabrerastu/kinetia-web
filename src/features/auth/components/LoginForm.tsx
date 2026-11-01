import { User } from 'lucide-react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { PasswordField } from '@/components/ui/password-field'
import { useLoginForm } from '../hooks/useLoginForm'

export function LoginForm() {
  const { valores, errores, errorServidor, enviando, actualizar, enviar } = useLoginForm()

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      {errorServidor && <Alerta>{errorServidor}</Alerta>}

      <FormField
        label="Usuario"
        name="usuario"
        icon={User}
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        placeholder="tu.usuario"
        value={valores.usuario}
        onChange={actualizar('usuario')}
        error={errores.usuario}
        disabled={enviando}
      />

      <PasswordField
        label="Contraseña"
        name="password"
        autoComplete="current-password"
        placeholder="••••••••"
        value={valores.password}
        onChange={actualizar('password')}
        error={errores.password}
        disabled={enviando}
      />

      <Button type="submit" size="lg" className="w-full" loading={enviando}>
        {enviando ? 'Ingresando…' : 'Ingresar'}
      </Button>
    </form>
  )
}
