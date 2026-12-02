export function filtroBusqueda(texto: string, columnas: string[]) {
  const palabras = texto.trim().split(/\s+/).filter(Boolean)
  const params: string[] = []

  const condiciones = palabras.map((palabra) => {
    const patron = `%${palabra.replace(/[\\%_]/g, '\\$&')}%`
    params.push(...columnas.map(() => patron))
    return `(${columnas.map((columna) => `${columna} LIKE ?`).join(' OR ')})`
  })

  return { sql: condiciones.length > 0 ? condiciones.join(' AND ') : '1 = 1', params }
}
