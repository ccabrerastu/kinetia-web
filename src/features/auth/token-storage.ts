export const CLAVE_TOKEN = 'kinetia.token'
const CLAVE = CLAVE_TOKEN

/** El almacenamiento puede no estar disponible (modo privado, datos bloqueados): nunca debe romper la app. */
export const tokenStorage = {
  obtener(): string | null {
    try {
      return localStorage.getItem(CLAVE)
    } catch {
      return null
    }
  },

  guardar(token: string): void {
    try {
      localStorage.setItem(CLAVE, token)
    } catch {
      /* sin almacenamiento: la sesión dura solo hasta recargar la página */
    }
  },

  limpiar(): void {
    try {
      localStorage.removeItem(CLAVE)
    } catch {
      /* nada que limpiar */
    }
  },
}
