import 'dotenv/config'
import { DataSource } from 'typeorm'

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
})

async function fix() {
  await AppDataSource.initialize()
  const queryRunner = AppDataSource.createQueryRunner()
  await queryRunner.connect()

  try {
    console.log('🔧 Corrigiendo enum tipo_asignacion...')

    // 1. Renombrar enum antiguo
    await queryRunner.query(
      `ALTER TYPE parametricas.fechas_cortes_tipo_asignacion_enum RENAME TO fechas_cortes_tipo_asignacion_enum_old`
    )
    console.log('✅ Enum antiguo renombrado')

    // 2. Crear nuevo enum con valores correctos
    await queryRunner.query(
      `CREATE TYPE parametricas.fechas_cortes_tipo_asignacion_enum AS ENUM ('CONSULTORÍA', 'ÍTEM')`
    )
    console.log('✅ Nuevo enum creado con valores correctos')

    // 3. Quitar default de la columna
    await queryRunner.query(
      `ALTER TABLE parametricas.fechas_cortes ALTER COLUMN tipo_asignacion DROP DEFAULT`
    )
    console.log('✅ Default eliminado')

    // 4. Convertir datos existentes si los hay
    const hasData = await queryRunner.query(
      `SELECT COUNT(*) as count FROM parametricas.fechas_cortes`
    )
    
    if (parseInt(hasData[0].count) > 0) {
      // Actualizar valores corruptos a ÍTEM
      await queryRunner.query(
        `UPDATE parametricas.fechas_cortes 
         SET tipo_asignacion = CASE 
           WHEN tipo_asignacion::text LIKE '%TEM%' THEN 'ÍTEM'
           WHEN tipo_asignacion::text LIKE '%CONSUL%' THEN 'CONSULTORÍA'
           ELSE 'ÍTEM'
         END::text::parametricas.fechas_cortes_tipo_asignacion_enum`
      )
      console.log(`✅ ${hasData[0].count} registros actualizados`)
    }

    // 5. Cambiar tipo de columna
    await queryRunner.query(
      `ALTER TABLE parametricas.fechas_cortes 
       ALTER COLUMN tipo_asignacion TYPE parametricas.fechas_cortes_tipo_asignacion_enum 
       USING tipo_asignacion::text::parametricas.fechas_cortes_tipo_asignacion_enum`
    )
    console.log('✅ Columna convertida al nuevo tipo')

    // 6. Establecer nuevo default
    await queryRunner.query(
      `ALTER TABLE parametricas.fechas_cortes ALTER COLUMN tipo_asignacion SET DEFAULT 'ÍTEM'`
    )
    console.log('✅ Default establecido a ÍTEM')

    // 7. Eliminar enum antiguo
    await queryRunner.query(
      `DROP TYPE IF EXISTS parametricas.fechas_cortes_tipo_asignacion_enum_old`
    )
    console.log('✅ Enum antiguo eliminado')

    // Verificar valores finales
    const enumValues = await queryRunner.query(
      `SELECT unnest(enum_range(NULL::parametricas.fechas_cortes_tipo_asignacion_enum)) as valor`
    )
    console.log('\n📋 Valores del enum:')
    enumValues.forEach((row: any) => console.log(`   - ${row.valor}`))

    console.log('\n✅ ¡Corrección completada exitosamente!')
  } catch (error) {
    console.error('❌ Error:', error.message)
    throw error
  } finally {
    await queryRunner.release()
    await AppDataSource.destroy()
  }
}

fix()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
