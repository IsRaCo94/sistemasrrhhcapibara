import 'tsconfig-paths/register'
import dotenv from 'dotenv'
import { DataSource } from 'typeorm'
import { insertDepartamentos1611171041785 } from './database/seeds/1611171041785-insert-departamentos'
import { usuario1611171041790 } from './database/seeds/1611171041790-insert-usuarios'
import { rol1611498173795 } from './database/seeds/1611498173795-insert-rol'
import { usuarioRol1611516017924 } from './database/seeds/1611516017924-insert-usuario-rol'
import { modulo1611497480901 } from './database/seeds/1611497480901-insert-modulo'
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

console.log(`📦 Cargadas ${allEntities.length} entidades`)

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  schema: process.env.DB_SCHEMA,
  synchronize: false,
  logging: false,
  entities: allEntities,
})

async function runSeeds() {
  try {
    await AppDataSource.initialize()
    const queryRunner = AppDataSource.createQueryRunner()
    
    // Nota: Departamentos y usuarios ya insertados previamente
    
    console.log('1/3 Ejecutando: insert-modulo...')
    const modulos = new modulo1611497480901()
    await modulos.up(queryRunner)
    
    console.log('2/3 Ejecutando: insert-rol...')
    const roles = new rol1611498173795()
    await roles.up(queryRunner)
    
    console.log('3/3 Ejecutando: insert-usuario-rol...')
    const usuarioRoles = new usuarioRol1611516017924()
    await usuarioRoles.up(queryRunner)
    
    await queryRunner.release()
    await AppDataSource.destroy()
    
    console.log('✅ Todas las semillas ejecutadas correctamente')
    console.log('\n🎉 Ahora el usuario admin tiene roles asignados')
    console.log('📝 Usuario: admin | Contraseña: 123')
    process.exit(0)
  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  }
}

runSeeds()
