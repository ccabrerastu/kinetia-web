import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState } from 'react'
import { Button } from './button'
import { FormField, type FormFieldProps } from './form-field'

type PasswordFieldProps = Omit<FormFieldProps, 'type' | 'icon' | 'endAdornment'>

/** Campo de contraseña con botón para mostrar u ocultar lo escrito. */
export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...props}
      type={visible ? 'text' : 'password'}
      icon={Lock}
      endAdornment={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9 text-brand-500"
          onClick={() => setVisible((actual) => !actual)}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="size-[1.125rem]" aria-hidden /> : <Eye className="size-[1.125rem]" aria-hidden />}
        </Button>
      }
    />
  )
}
