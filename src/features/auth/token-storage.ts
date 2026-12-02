export const CLAVE_TOKEN = 'kinetia.token'
const CLAVE = CLAVE_TOKEN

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
    }
  },

  limpiar(): void {
    try {
      localStorage.removeItem(CLAVE)
    } catch {
    }
  },
}
