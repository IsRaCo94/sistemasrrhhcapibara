import { BaseService } from '../../../common/base/base-service'
import {
  Inject,
  Injectable,
  PreconditionFailedException,
  UnauthorizedException,
} from '@nestjs/common'
import { UsuarioService } from '../../usuario/service/usuario.service'
import { JwtService } from '@nestjs/jwt'
import { TextService } from '../../../common/lib/text.service'
import { RefreshTokensService } from './refreshTokens.service'
import { Status } from '../../../common/constants'
import { Configurations } from '../../../common/params'
import { Messages } from '../../../common/constants/response-messages'
import dayjs from 'dayjs'
import { MensajeriaService } from '../../external-services/mensajeria/mensajeria.service'
import { PersonaDto } from '../../usuario/dto/persona.dto'
import { ConfigService } from '@nestjs/config'
import { TemplateEmailService } from '../../../common/templates/templates-email.service'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { CambioRolDto, GeneraTokenRolDto } from '../dto/index.dto'
import { criterioDuracion } from '../../../common/constants/generacion.token.rol'
import { ExternalServiceException } from '../../../common/exceptions/external-service.exception'

@Injectable()
export class AuthenticationService extends BaseService {
  // eslint-disable-next-line max-params
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
    private readonly refreshTokensService: RefreshTokensService,
    private readonly mensajeriaService: MensajeriaService,
    @Inject(ConfigService) private readonly configService: ConfigService
  ) {
    super()
  }

  private async verificarBloqueo(usuario) {
    if (usuario.intentos < Configurations.WRONG_LOGIN_LIMIT) {
      return false
    }

    if (usuario.fechaBloqueo) {
      return !(usuario.fechaBloqueo && dayjs().isAfter(usuario.fechaBloqueo))
    }

    const codigo = TextService.generateUuid()
    const fechaBloqueo = dayjs().add(
      Configurations.MINUTES_LOGIN_LOCK,
      'minute'
    )
    await this.usuarioService.actualizarDatosBloqueo(
      usuario.id,
      codigo,
      fechaBloqueo
    )

    const urlDesbloqueo = `${this.configService.get(
      'URL_FRONTEND'
    )}/desbloqueo?q=${codigo}`

    const template =
      TemplateEmailService.armarPlantillaBloqueoCuenta(urlDesbloqueo)

    await this.mensajeriaService
      .sendEmail(
        usuario.correoElectronico,
        Messages.SUBJECT_EMAIL_ACCOUNT_LOCKED,
        template
      )
      .catch((error) => {
        this.logger.error(
          'Error al enviar email en  servicio de mensajeria',
          error
        )
        throw new ExternalServiceException(
          'MENSAJERIA:CORREO: error al enviar al servicio de mensajeria'
        )
      })
    return true
  }

  async generarIntentoBloqueo(usuario: Usuario) {
    if (dayjs().isAfter(usuario.fechaBloqueo)) {
      await this.usuarioService.actualizarDatosBloqueo(usuario.id, null, null)
      await this.usuarioService.actualizarContadorBloqueos(usuario.id, 1)
      return
    }
    const intento = usuario.intentos + 1
    await this.usuarioService.actualizarContadorBloqueos(usuario.id, intento)
  }

  async validarUsuario(usuario: string, contrasena: string) {
    const respuesta = await this.usuarioService.buscarUsuario(usuario)

    if (!respuesta) {
      return null
    }

    if (respuesta?.usuarioRol.length === 0) {
      throw new UnauthorizedException(Messages.NO_PERMISSION_USER)
    }

    if (respuesta?.estado === Status.PENDING) {
      throw new UnauthorizedException(Messages.PENDING_USER)
    }

    if (respuesta?.estado === Status.INACTIVE) {
      throw new UnauthorizedException(Messages.INACTIVE_USER)
    }

    const verificacionBloqueo = await this.verificarBloqueo(respuesta)

    if (verificacionBloqueo) {
      throw new UnauthorizedException(Messages.USER_BLOCKED)
    }

    const pass = TextService.decodeBase64(contrasena)

    if (!(await TextService.compare(pass, respuesta.contrasena))) {
      await this.generarIntentoBloqueo(respuesta)
      throw new UnauthorizedException(Messages.INVALID_USER_CREDENTIALS)
    }

    if (respuesta.intentos > 0) {
      await this.usuarioService.actualizarContadorBloqueos(respuesta.id, 0)
    }

    return {
      id: respuesta.id,
      roles: respuesta.usuarioRol
        .filter((usuarioRol) => usuarioRol.estado === Status.ACTIVE)
        .map((usuarioRol) => usuarioRol.rol.rol),
    }
  }

  async autenticar(user: PassportUser) {
    const usuario = await this.usuarioService.buscarUsuarioId(user.id)

    const rol = this.usuarioService.obtenerRolActual(usuario.roles, user.idRol)

    const payload: PayloadType = {
      id: user.id,
      roles: user.roles,
      idRol: rol.idRol,
      rol: rol.rol,
    }

    const refreshToken = await this.refreshTokensService.create(user.id)

    const data = {
      access_token: this.jwtService.sign(payload),
      ...usuario,
      idRol: rol.idRol,
      rol: rol.rol,
    }
    return {
      refresh_token: { id: refreshToken.id },
      data,
    }
  }

  async cambiarRol(user: PassportUser, data: CambioRolDto) {
    const usuarioRol = {
      ...user,
      idRol: data.idRol,
    }

    return await this.autenticar(usuarioRol)
  }

  async validarUsuarioOidc(persona: PersonaDto) {
    const respuesta = await this.usuarioService.buscarUsuarioPorCI(persona)

    if (!respuesta) {
      return null
    }

    if (respuesta?.usuarioRol.length === 0) {
      throw new UnauthorizedException(Messages.NO_PERMISSION_USER)
    }

    const { persona: datosPersona } = respuesta

    if (respuesta.estado === Status.INACTIVE) {
      throw new UnauthorizedException(Messages.INACTIVE_USER)
    }

    if (
      datosPersona.nombres !== persona.nombres &&
      datosPersona.primerApellido !== persona.primerApellido &&
      datosPersona.segundoApellido !== persona.segundoApellido &&
      datosPersona.fechaNacimiento !== persona.fechaNacimiento
    ) {
      await this.usuarioService.actualizarDatosPersona(persona)
    }

    return {
      id: respuesta.id,
      roles: respuesta.usuarioRol.map((usuarioRol) => usuarioRol.rol.rol),
    }
  }

  async validarOCrearUsuarioOidc(persona: PersonaDto) {
    const respuesta = await this.usuarioService.buscarUsuarioPorCI(persona)
    if (!respuesta) {
      const nuevoUsuario =
        await this.usuarioService.crearUsuarioCiudadaniaDigital(persona)

      if (!nuevoUsuario) throw new UnauthorizedException(Messages.INVALID_USER)

      return {
        id: nuevoUsuario.id,
        roles: nuevoUsuario.usuarioRol.map((usuarioRol) => usuarioRol.rol.rol),
      }
    }

    const { estado, persona: datosPersona } = respuesta

    if (estado === Status.INACTIVE) {
      throw new UnauthorizedException(Messages.INACTIVE_USER)
    }

    if (estado === Status.DELETE) {
      throw new UnauthorizedException(Messages.DELETE_USER)
    }

    if (
      datosPersona.nombres !== persona.nombres &&
      datosPersona.primerApellido !== persona.primerApellido &&
      datosPersona.segundoApellido !== persona.segundoApellido &&
      datosPersona.fechaNacimiento !== persona.fechaNacimiento
    ) {
      await this.usuarioService.actualizarDatosPersona(persona)
    }

    return {
      id: respuesta.id,
      roles: respuesta.usuarioRol.map((usuarioRol) => usuarioRol.rol.rol),
    }
  }

  async autenticarOidc(user: PassportUser) {
    const usuario = await this.usuarioService.buscarUsuarioId(user.id)

    const rol = this.usuarioService.obtenerRolActual(usuario.roles, user.idRol)

    const payload: PayloadType = {
      id: user.id,
      roles: user.roles,
      idRol: rol.idRol,
      rol: rol.rol,
    }

    const refreshToken = await this.refreshTokensService.create(user.id)

    const data = {
      access_token: this.jwtService.sign(payload),
    }
    return {
      refresh_token: { id: refreshToken.id },
      data,
    }
  }

  async CrearTokenConRol(data: GeneraTokenRolDto) {
    this.validarDatosAlGenerarToken(data)

    const response = await this.usuarioService.buscarRolPorId(
      String(data.idrol)
    )
    if (!response) {
      throw new UnauthorizedException(`El rol no existe.`)
    }
    const rol = { idRol: response.id, rol: response.rol, roles: [response.rol] }

    const segundosEnDia = 60 * 60 * 24
    if (data.criterio === criterioDuracion.DIAS) {
      const segundosTokenDia = data.cantidad * segundosEnDia
      const token = {
        access_token: this.jwtService.sign(rol, {
          expiresIn: segundosTokenDia,
        }),
      }
      return { access_token: token }
    }

    if (data.criterio === criterioDuracion.MESES) {
      const segundosTokenMes = data.cantidad * 30 * segundosEnDia
      const token = {
        access_token: this.jwtService.sign(rol, {
          expiresIn: segundosTokenMes,
        }),
      }
      return { access_token: token }
    }

    if (data.criterio === criterioDuracion.ANOS) {
      const segundosTokenMes = data.cantidad * 365 * segundosEnDia
      const token = {
        access_token: this.jwtService.sign(rol, {
          expiresIn: segundosTokenMes,
        }),
      }
      return { access_token: token }
    }
    throw new UnauthorizedException(`Criterios no validos`)
  }

  validarDatosAlGenerarToken(datos: GeneraTokenRolDto) {
    if (datos.idrol !== 7) {
      throw new PreconditionFailedException(
        'Soló se puede generar el Token para el rol de Ciudadania Digital'
      )
    }
    if (
      ![
        criterioDuracion.DIAS,
        criterioDuracion.MESES,
        criterioDuracion.ANOS,
      ].includes(datos.criterio)
    ) {
      throw new PreconditionFailedException(
        'Los criterios para la creación no son validos.'
      )
    }

    if (datos.criterio === criterioDuracion.ANOS && datos.cantidad !== 1) {
      throw new PreconditionFailedException(
        'Soló se Puede Generar El token con 1 año de vigencia.'
      )
    }
    if (
      datos.criterio === criterioDuracion.MESES &&
      (datos.cantidad > 12 || datos.cantidad < 1)
    ) {
      throw new PreconditionFailedException(
        'Solo se Puede Generar El Token de 1 a 12 meses de vigencia.'
      )
    }
    if (
      datos.criterio === criterioDuracion.DIAS &&
      (datos.cantidad > 365 || datos.cantidad < 1)
    ) {
      throw new PreconditionFailedException(
        'Solo se Puede Generar Token de 1 a 365 dias de vigencia.'
      )
    }
  }
}
