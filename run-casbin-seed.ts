import 'tsconfig-paths/register'
import dotenv from 'dotenv'
import { DataSource } from 'typeorm'
import { insertCasbinRules1617712857472 } from './database/seeds/1617712857472-insert-casbin-rules'
import * as glob from 'glob'
import * as path from 'path'

dotenv.config()

// Cargar todas las entidades
const entityFiles = glob.sync(__dirname + '/src/**/*.entity{.ts,.js}')
const allEntities: any[] = []
entityFiles.forEach((file) => {
  const module = require(path.resolve(file))
  Object.keys(module).forEach((key) => {
    const entity = module[key]
    if (typeof entity === 'function' && entity.prototype) {
      allEntities.push(entity)
    }
  })
})

console.log(`✅ Entidades cargadas: ${allEntities.length}`)

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: allEntities,
  synchronize: false,
})

async function runSeeds() {
  try {
    await dataSource.initialize()
    console.log('✅ Conexión a base de datos establecida')

    const queryRunner = dataSource.createQueryRunner()
    await queryRunner.connect()

    console.log('\n🚀 Ejecutando seed de Casbin...')
    const casbinSeed = new insertCasbinRules1617712857472()
    await casbinSeed.up(queryRunner)
    console.log('✅ Seed de Casbin ejecutado correctamente')

    await queryRunner.release()
    await dataSource.destroy()
    console.log('\n✅ ¡Proceso completado exitosamente!')
  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  }
}

runSeeds()
