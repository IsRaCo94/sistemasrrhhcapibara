import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertCasbinEliminarAsistenciaHorario1738090156197
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/asistencias/:id', 'DELETE', 'backend');
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {}
}
