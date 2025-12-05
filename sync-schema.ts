import { DataSource } from 'typeorm'
import dotenv from 'dotenv'
import * as glob from 'glob'
import * as path from 'path'

dotenv.config()

// Cargar todas las entidades
const entities = glob.sync(__dirname + '/src/**/*.entity{.ts,.js}').map((file) => {
  return require(path.resolve(file))
})

const allEntities: any[] = []
entities.forEach((module) => {
  Object.keys(module).forEach((key) => {
    if (typeof module[key] === 'function') {
      allEntities.push(module[key])
    }
  })
})

console.log(`📦 Encontradas ${allEntities.length} entidades`)

// Crear DataSource para cada esquema
const schemas = [
  process.env.DB_SCHEMA,
  process.env.DB_SCHEMA_USUARIOS,
  process.env.DB_SCHEMA_GESTIONES,
  process.env.DB_SCHEMA_DOCUMENTOS,
  process.env.DB_SCHEMA_ASISTENCIAS,
  process.env.DB_SCHEMA_APROBACIONES,
  process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
  process.env.DB_SCHEMA_PARAMETRICAS,
].filter(Boolean) // Remove undefined

async function syncSchema(schema: string) {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    schema,
    synchronize: true,
    logging: false,
    entities: allEntities,
  })

  try {
    await dataSource.initialize()
    console.log(`✅ Schema "${schema}" sincronizado`)
    await dataSource.destroy()
  } catch (error) {
    console.error(`❌ Error en schema "${schema}":`, error.message)
  }
}

async function main() {
  for (const schema of schemas) {
    if (schema) {
      await syncSchema(schema as string)
    }
  }
  console.log('\n🎉 Sincronización completada para todos los esquemas!')
  process.exit(0)
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})
