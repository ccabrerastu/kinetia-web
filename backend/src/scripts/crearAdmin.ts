/**
 * Crea el primer usuario administrador.
 * Uso: npm run crear-admin -- <usuario> <contraseña> "<Nombres>" "<Apellidos>"
 */
import { cerrarPool, db } from '../config/db'
import { ROLES } from '../config/negocio'
import { crearUsuarioSchema } from '../schemas/usuario.schema'
import * as usuarioService from '../services/usuario.service'

async function main() {
  const [usuario, password, nombres, apellidos] = process.argv.slice(2)
  const [rol] = await db.select<{ idRol: number }>('SELECT idRol FROM tbRol WHERE nombre = ?', [ROLES.ADMIN])
  if (!rol) throw new Error('No existe el rol admin: ejecuta primero database/kinetia_schema.sql')

  const datos = crearUsuarioSchema.parse({ usuario, password, nombres, apellidos, idRol: rol.idRol })
  const creado = await usuarioService.crear(datos, null) // el primer administrador no lo crea nadie
  console.log('Administrador creado:', creado)
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(cerrarPool)
