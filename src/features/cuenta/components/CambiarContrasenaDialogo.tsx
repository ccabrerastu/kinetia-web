import { useCallback, useEffect } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialogo } from '@/components/ui/dialog'
import { PasswordField } from '@/components/ui/password-field'
import { useCambiarContrasena } from '../hooks/useCambiarContrasena'

const ESPERA_ANTES_DE_CERRAR_MS = 1600

interface CambiarContrasenaDialogoProps {
  open: boolean
  onOpenChange: (abierto: boolean) => void
}

export function CambiarContrasenaDialogo({ open, onOpenChange }: CambiarContrasenaDialogoProps) {
  const cerrar = useCallback(() => onOpenChange(false), [onOpenChange])

  return (
    <Dialogo
      open={open}
      onOpenChange={onOpenChange}
      titulo="Cambiar contraseña"
      descripcion="Escribe tu contraseña actual y la nueva. Tu sesión sigue abierta."
    >
      <Formulario alCerrar={cerrar} />
    </Dialogo>
  )
}

/** Se monta solo mientras la ventana está abierta, así cada vez que se abre empieza vacío. */
function Formulario({ alCerrar }: { alCerrar: () => void }) {
  const { valores, errores, errorServidor, enviando, actualizada, cambiar, enviar } = useCambiarContrasena()

  // Tras confirmar el cambio, la ventana se cierra sola
  useEffect(() => {
    if (!actualizada) return
    const temporizador = setTimeout(alCerrar, ESPERA_ANTES_DE_CERRAR_MS)
    return () => clearTimeout(temporizador)
  }, [actualizada, alCerrar])

  if (actualizada) {
    return (
      <Alerta tono="exito">
        <p className="font-bold">Contraseña actualizada</p>
        <p className="font-normal">Desde ahora usa la nueva para iniciar sesión.</p>
      </Alerta>
    )
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      <PasswordField
        label="Contraseña actual"
        name="contrasenaActual"
        autoComplete="current-password"
        value={valores.contrasenaActual}
        onChange={(e) => cambiar('contrasenaActual', e.target.value)}
        error={errores.contrasenaActual}
        disabled={enviando}
      />
      <PasswordField
        label="Nueva contraseña"
        name="contrasenaNueva"
        autoComplete="new-password"
        value={valores.contrasenaNueva}
        onChange={(e) => cambiar('contrasenaNueva', e.target.value)}
        error={errores.contrasenaNueva}
        disabled={enviando}
      />
      <PasswordField
        label="Repite la nueva contraseña"
        name="confirmacion"
        autoComplete="new-password"
        value={valores.confirmacion}
        onChange={(e) => cambiar('confirmacion', e.target.value)}
        error={errores.confirmacion}
        disabled={enviando}
      />

      {errorServidor && <Alerta>{errorServidor}</Alerta>}

      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" onClick={alCerrar} disabled={enviando}>
          Cancelar
        </Button>
        <Button type="submit" size="lg" loading={enviando}>
          {enviando ? 'Guardando…' : 'Guardar contraseña'}
        </Button>
      </div>
    </form>
  )
}
