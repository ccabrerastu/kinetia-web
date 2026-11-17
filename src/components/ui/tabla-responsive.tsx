import { Fragment, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface Columna<T> {
  titulo: string
  celda: (fila: T) => ReactNode
  /** En el celular es el título de la tarjeta. */
  principal?: boolean
  /** En el celular va al pie de la tarjeta, sin etiqueta (por ejemplo, los botones de acciones). */
  acciones?: boolean
  /** Lo que se escribe como título de la tarjeta en el celular, si debe ser distinto de la celda de la tabla. */
  tituloMovil?: (fila: T) => ReactNode
  /** En el celular no sale en la tarjeta (ya está en el título, por ejemplo). */
  soloEscritorio?: boolean
  /** Solo sale en la tarjeta del celular (en la tabla ya va dentro de otra celda). */
  soloMovil?: boolean
  /** Números y montos: alineados a la derecha. */
  numerica?: boolean
  /** Clases de la celda en la tabla (ancho, alineación...). */
  className?: string
}

interface TablaResponsiveProps<T> {
  columnas: Columna<T>[]
  filas: T[]
  clave: (fila: T) => string | number
  /** Qué contiene la tabla (la leen los lectores de pantalla). */
  descripcion: string
  /** Se muestra cuando no hay filas. */
  vacio: ReactNode
}

/** Tabla en pantallas grandes; en el celular, una tarjeta por fila (el título, los datos con su etiqueta y las acciones al pie). */
export function TablaResponsive<T>({ columnas, filas, clave, descripcion, vacio }: TablaResponsiveProps<T>) {
  if (filas.length === 0) return <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">{vacio}</p>

  const principal = columnas.find((columna) => columna.principal)
  const acciones = columnas.find((columna) => columna.acciones)
  const enTabla = columnas.filter((columna) => !columna.soloMovil)
  const datos = columnas.filter((columna) => !columna.principal && !columna.acciones && !columna.soloEscritorio)

  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-background md:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{descripcion}</caption>
          <thead className="bg-muted text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              {enTabla.map((columna) => (
                <th key={columna.titulo} scope="col" className={cn('px-4 py-3 font-semibold', columna.numerica && 'text-right')}>
                  {columna.titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filas.map((fila) => (
              <tr key={clave(fila)}>
                {enTabla.map((columna) => (
                  <td key={columna.titulo} className={cn('px-4 py-3 align-top', columna.numerica && 'text-right', columna.className)}>
                    {columna.celda(fila)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden" aria-label={descripcion}>
        {filas.map((fila) => (
          <li key={clave(fila)} className="rounded-2xl border border-border bg-background p-4">
            {principal && <div className="font-bold">{(principal.tituloMovil ?? principal.celda)(fila)}</div>}
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              {datos.map((columna) => (
                <Fragment key={columna.titulo}>
                  <dt className="text-muted-foreground">{columna.titulo}</dt>
                  <dd className="min-w-0 break-words">{columna.celda(fila)}</dd>
                </Fragment>
              ))}
            </dl>
            {acciones && <div className="mt-3 flex flex-wrap gap-2">{acciones.celda(fila)}</div>}
          </li>
        ))}
      </ul>
    </>
  )
}
