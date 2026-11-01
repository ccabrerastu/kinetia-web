/**
 * Arma un filtro SQL para buscar por varias palabras en varias columnas:
 * cada palabra debe aparecer en alguna de las columnas (así "perez juan" y "juan perez" coinciden).
 * Las columnas son siempre constantes del código, nunca datos del usuario.
 */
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
