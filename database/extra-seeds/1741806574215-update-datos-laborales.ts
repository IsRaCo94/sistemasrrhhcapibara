import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateDatosLaborales1741806574215 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      RENAME COLUMN "tipoFuncionario" TO tipo_funcionario;
    `)

    await queryRunner.query(`
      CREATE TYPE tipos_movimientos_enum AS ENUM ('INCORPORACION','CAMBIO_ITEM','COMISION','INTERINATO','DESVINCULACION','REGISTRO_CONTRATO','ADENDA','RESCISION_CONTRATO');
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales 
      ADD COLUMN tipo_movimiento tipos_movimientos_enum 
      CHECK (tipo_movimiento IN ('INCORPORACION','CAMBIO_ITEM','COMISION','INTERINATO','DESVINCULACION','REGISTRO_CONTRATO','ADENDA','RESCISION_CONTRATO'));
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      ADD COLUMN fecha_documento DATE;
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      ADD COLUMN nro_documento VARCHAR(50);
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      ADD COLUMN unidad_organizacional VARCHAR;
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      ADD COLUMN es_puesto_anterior BOOLEAN;
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
