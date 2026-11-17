/** Descarga un archivo generado en el navegador (un Excel, por ejemplo) con el nombre indicado. */
export function descargarArchivo(contenido: Blob, nombre: string) {
  const direccion = URL.createObjectURL(contenido)
  const enlace = document.createElement('a')
  enlace.href = direccion
  enlace.download = nombre
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  URL.revokeObjectURL(direccion)
}
