import dotenv from 'dotenv'
import { DataSource } from 'typeorm'
import { TextService } from './src/common/lib/text.service'
import * as glob from 'glob'
import * as path from 'path'

dotenv.config()

// Cargar todas las entidades
const entityFiles = glob.sync(__dirname + '/src/**/*.entity{.ts,.js}')
const allEntities: any[] = []
entityFiles.forEach((file) => {
  const module = require(path.resolve(file))
  Object.keys(module).forEach((key) => {
    if (typeof module[key] === 'function') {
      allEntities.push(module[key])
    }
  })
})

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'database',
  entities: allEntities,
  synchronize: false,
})

async function updatePassword() {
  try {
    await AppDataSource.initialize()
    
    const newPassword = await TextService.encrypt('123')
    console.log('Nueva contraseña encriptada:', newPassword)
    
    await AppDataSource.query(
      'UPDATE usuarios.usuarios SET contrasena = $1, intentos = 0, fecha_bloqueo = NULL WHERE nombre_usuario = $2',
      [newPassword, 'admin']
    )
    
    console.log('✅ Contraseña actualizada exitosamente')
    console.log('📝 Usuario: admin | Contraseña: 123')
    
    await AppDataSource.destroy()
    process.exit(0)
  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  }
}

updatePassword()
