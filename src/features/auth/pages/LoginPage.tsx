import { EncabezadoPagina } from '@/components/layout/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/card'
import { ANIO_ACTUAL } from '@/lib/constantes'
import { BrandPanel } from '../components/BrandPanel'
import { LoginForm } from '../components/LoginForm'

export default function LoginPage() {
  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-[1.05fr_1fr]">
      <BrandPanel />

      <section className="relative -mt-14 px-4 pb-10 sm:px-6 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:bg-muted lg:px-12 lg:pb-0">
        <Tarjeta className="mx-auto w-full max-w-md animate-fade-up p-6 shadow-brand-900/10 sm:p-8 lg:shadow-2xl">
          <EncabezadoPagina
            titulo="Iniciar sesión"
            descripcion="Ingresa con tu usuario para continuar."
            className="mb-7"
          />

          {/* Al iniciar sesión, el guard de la ruta (RutaPublica) lleva a la pantalla que se quería abrir. */}
          <LoginForm />

          <p className="mt-6 text-center text-sm text-muted-foreground">
            ¿Problemas para ingresar? Consulta con el administrador.
          </p>
        </Tarjeta>

        <p className="mt-8 text-center text-xs text-muted-foreground lg:hidden">© {ANIO_ACTUAL} Kinetia</p>
      </section>
    </main>
  )
}
