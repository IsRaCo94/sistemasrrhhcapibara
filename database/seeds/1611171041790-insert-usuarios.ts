import { Usuario } from '../../src/core/usuario/entity/usuario.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'
import { TextService } from '../../src/common/lib/text.service'
import {
  Genero,
  Status,
  TipoDocumento,
  Transaccion,
  USUARIO_SISTEMA,
} from '../../src/common/constants'
import { Persona } from '../../src/core/usuario/entity/persona.entity'
import { DateService } from '../../src/common/lib/date.service'
import { FichaPersonal } from '../../src/application/ficha-personal/entities/ficha-personal.entity'

export class usuario1611171041790 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const DEFAULT_PASS = '123'
    const pass = await TextService.encrypt(DEFAULT_PASS)
    const items = [
      {
        nombreUsuario: 'nombre.usuario',
        correoElectronicoInstitucional: 'correo.institucional@dominio.org',
        idDepartamento: '2',
        persona: {
          nombres: 'NOMBRE USUARIO',
          nroDocumento: '0000000',
          tipoDocumento: TipoDocumento.CI,
          primerApellido: 'APELLIDO_USUARIO',
          fechaNacimiento: 'YYYY-MM-DD',
          segundoApellido: 'APELLIDO_USUARIO',
          correoElectronicoPersonal: 'correo.personal@agetic.gob.bo',
          telefono: '7894561',
          genero: Genero.MASCULINO,
        },
      },
    ]

    for (const item of items) {
      const persona = new Persona({
        fechaNacimiento: DateService.obtenerFormatoYYYYMMDD(
          item.persona.fechaNacimiento
        ),
        genero: item.persona.genero,
        nombres: item.persona.nombres,
        nroDocumento: item.persona.nroDocumento,
        primerApellido: item.persona.primerApellido,
        segundoApellido: item.persona.segundoApellido,
        tipoDocumento: item.persona.tipoDocumento,
        correoElectronicoPersonal: item.persona.correoElectronicoPersonal,
        telefono: item.persona.telefono,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })

      const { id: idPersona } = await queryRunner.manager.save(persona)

      const usuario = new Usuario({
        ciudadaniaDigital: false,
        contrasena: pass,
        intentos: 0,
        nombreUsuario: item.nombreUsuario,
        correoElectronicoInstitucional: item.correoElectronicoInstitucional,
        idPersona: idPersona,
        idDepartamento: item.idDepartamento,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })
      await queryRunner.manager.save(usuario)

      const fichaPersonal = new FichaPersonal({
        idPersona: idPersona,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })

      await queryRunner.manager.save(fichaPersonal)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
