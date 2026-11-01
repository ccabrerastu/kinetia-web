const aCamel = (clave: string) => clave.replace(/_([a-zA-Z0-9])/g, (_, letra: string) => letra.toUpperCase())

/** Convierte las claves snake_case de las filas de MySQL a camelCase (solo el primer nivel). */
export function camelCase<T>(valor: unknown): T {
  if (Array.isArray(valor)) return valor.map((item) => camelCase(item)) as T
  if (valor !== null && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor).map(([clave, v]) => [aCamel(clave), v])) as T
  }
  return valor as T
}
