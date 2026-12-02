import logoBlanco from '@logo/Kinetia - Texto PNG.png'

export interface LogoImagen {
  dataUrl: string
  ancho: number
  alto: number
}

export function cargarLogo(): Promise<LogoImagen> {
  return new Promise((resolver, rechazar) => {
    const imagen = new Image()
    imagen.onload = () => {
      const lienzo = document.createElement('canvas')
      lienzo.width = imagen.naturalWidth
      lienzo.height = imagen.naturalHeight
      lienzo.getContext('2d')?.drawImage(imagen, 0, 0)
      resolver({ dataUrl: lienzo.toDataURL('image/png'), ancho: imagen.naturalWidth, alto: imagen.naturalHeight })
    }
    imagen.onerror = () => rechazar(new Error('No se pudo cargar el logo'))
    imagen.src = logoBlanco
  })
}
