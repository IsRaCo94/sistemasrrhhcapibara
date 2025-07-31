import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { InterpreteMensajes, nombreCompleto } from '../../../../common/utils'
import {
  ConfiguracionAplicacion,
  Constantes,
  EstadosReportes,
  GruposParametricas,
  TODOS,
  TODOS_OPTION_TYPE,
  TipoCorte,
} from '../../../../config'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardActionArea,
  DialogContent,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import {
  ArchivoType,
  FormInputDate,
  FormInputDropdown,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'

import {
  CrearEditarReporteCRUDType,
  DocumentoReporteType,
  PeriodoType,
  FechaCorteType,
} from '../types/reportesCRUDTypes'
import PdfPreview from '../../../../common/components/ui/preview/PdfPreview'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import { AlertDialog, Icono } from '../../../../common/components/ui'
import { OpcionesType } from '../../permisos/types/tipoPermisoCRUDType'
import { UsuariosConPuestoType } from '../../usuarios/types/usuariosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import BotonDescargarReporte from './BotonDescargarReporte'
export interface ModalReporteType {
  fechaCorte: FechaCorteType
  reporte: DocumentoReporteType
  idFechaCorte?: string | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalRefrigerioReporte = ({
  fechaCorte,
  reporte,
  accionCorrecta,
  accionCancelar,
}: ModalReporteType) => {
  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()
  const { handleSubmit, control, setValue, getValues, watch } =
    useForm<CrearEditarReporteCRUDType>({
      defaultValues: {
        id: reporte?.id,
        gestion: fechaCorte?.gestion,
        mes: fechaCorte?.mes,
        fechaInicial: fechaCorte?.fechaInicial,
        fechaFinal: fechaCorte?.fechaFinal,
        idsFuncionarios: [],
      },
    })
  const [tipoDescarga, setTipoDescarga] = useState<string>()
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [pdfBase, setPdfBase] = useState(null)
  const [filtroRangoInicio, setFiltroRangoInicio] = useState<string>(
    fechaCorte?.fechaInicial
  )
  const [filtroRangoFin, setFiltroRangoFin] = useState<string>(
    fechaCorte?.fechaFinal
  )
  const [periodos, setPeriodos] = useState<PeriodoType[]>([])
  const [existePeriodos, setExistePeriodos] = useState<boolean>(false)
  const [idPeriodo, setIdPeriodo] = useState<string>(fechaCorte?.mes)
  const [archivoRecuperado, setArchivoRecuperado] = useState<ArchivoType>()

  const [errorDataUsuarios, setErrorDataUsuarios] = useState<any>()
  const [dataUsuarios, setDataUsuarios] = useState<UsuariosConPuestoType[]>([])
  const [usuariosAprobaron, setUsuariosAprobaron] = useState<Array<any>>([])
  const [opcionesGrupo, setOpcionesGrupo] = useState<Array<OpcionesType>>([])

  const [modalAlerta, setModalAlerta] = useState<boolean>(false)

  const [botonPrevisualizar, setBotonPrevisualizar] = useState<boolean>(false)
  const [botonGuardar, setBotonGuardar] = useState<boolean>(false)

  const [rangoPeriodo, setRangoPeriodo] = useState<boolean>(true)
  const [existeDocumento, setExisteDocumento] = useState<boolean>(true)
  const [verAlertConfirmarGuardar, setVerAlertConfirmarGuardar] =
    useState<boolean>(false)
  const ContenidoCardFilePreview = ({
    nombre,
    icono,
  }: {
    nombre: string
    icono: string
  }) => (
    <Card
      variant={'outlined'}
      sx={{
        borderRadius: 3,
        p: 1,
      }}
    >
      <Stack
        direction="row"
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Stack direction={'row'} spacing={1} alignItems={'center'}>
          <Icono fontSize="large">{icono}</Icono>
          <Stack direction={'column'} sx={{ display: 'grid' }}>
            <Typography
              sx={{
                width: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
              variant="subtitle2"
            >
              {nombre}
            </Typography>
          </Stack>
        </Stack>
      </Stack>
    </Card>
  )

  const archivo: ArchivoType = {
    nombre: 'reporte-generado',
    tipo: 'BASE64',
    espacio: 10,
    imgUrlLocal: `${pdfBase}`,
  }

  const verificarAprobacion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/verificar/${reporte?.nombre}`,
      })
      setUsuariosAprobaron(respuesta.datos.registros)
    } catch (error) {
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    }
  }

  const aprobarReporteConCiudadania = async () => {
    try {
      setLoadingModal(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/aprobarCD/${reporte?.nombre}`,
        tipo: 'POST',
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      imprimir('Documento aprobado', respuesta)
      const a = document.createElement('a')
      a.href = respuesta.datos.link
      // a.target = '__blank'
      a.click()
      setLoadingModal(false)
    } catch (error) {
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
      imprimir(
        `Ocurrio un error al solicitar aprobacion con ciudadania digital`,
        error
      )
      setLoadingModal(false)
    }
  }

  const obtenerDocumentoPorNombre = async (nombreArchivo: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/reporte/${nombreArchivo}`,
        responseType: 'blob',
      })
      setExisteDocumento(true)
      const url = URL.createObjectURL(
        new Blob([respuesta], { type: 'application/pdf' })
      )
      setArchivoRecuperado({
        nombre: 'reporte-recuperado',
        tipo: 'BASE64',
        espacio: 10,
        imgUrlLocal: url,
      })
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
      Alerta({
        mensaje: `Ocurrio un error al obtener el documento`,
        variant: 'error',
      })
      setExisteDocumento(false)
    }
  }

  const obtenerPeriodos = async () => {
    try {
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/fechas-cortes/sin-reporte?tipo=${TipoCorte.REFRIGERIO}`,
      })
      setPeriodos(resultado.datos)
      setExistePeriodos(resultado.datos.length > 0 ? true : false)
    } catch (error) {
      setExistePeriodos(false)
      imprimir('Error al obtener los periodos pdf', error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    }
  }
  const guardarReporte = async () => {
    if (!filtroRangoFin) {
      Alerta({
        mensaje: `Seleccionar mes de cierre`,
        variant: 'error',
      })
    } else {
      try {
        setLoadingModal(true)
        const resultado = await sesionPeticion({
          url: `${Constantes.baseUrl}/reporte/consolidado-refrigerio`,
          tipo: 'post',
          body: {
            idFechaCorte: idPeriodo,
            filtro: {
              tipoFuncionario: [getValues('tipoFuncionario')],
              ...(filtroRangoInicio.length === 0
                ? {}
                : {
                    fechaDesde: filtroRangoInicio,
                  }),
              ...(filtroRangoFin.length === 0
                ? {}
                : {
                    fechaHasta: filtroRangoFin,
                  }),
              tipoArchivo: 'pdf',
            },
          },
        })
        imprimir('Exito al guardar el archivo pdf')
        Alerta({
          mensaje: `${InterpreteMensajes(resultado)}`,
          variant: 'success',
        })
        accionCorrecta()
        setLoadingModal(false)
      } catch (error) {
        imprimir('Error al guardar el archivo pdf', error)
        Alerta({
          mensaje: `${InterpreteMensajes(error)}`,
          variant: 'error',
        })
        setLoadingModal(false)
      }
    }
  }

  const cerrarReporte = async (
    fechaCorte: FechaCorteType,
    reporte: DocumentoReporteType
  ) => {
    try {
      setLoadingModal(true)
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/cerrar`,
        tipo: 'patch',
        body: {
          idDocumento: reporte.id,
          idFechaCorte: fechaCorte.id,
          fechaInicial: fechaCorte.fechaInicial,
          fechaFinal: fechaCorte.fechaFinal,
          documento: {
            estado: reporte.estado,
            nombre: reporte.nombre,
            tipoReporte: reporte.tipoReporte,
          },
          tipoCorte: TipoCorte.REFRIGERIO,
        },
      })
      imprimir('Exito al cerrar el reporte')
      Alerta({
        mensaje: `${InterpreteMensajes(resultado)}`,
        variant: 'success',
      })
      accionCorrecta()
      setLoadingModal(false)
    } catch (error) {
      imprimir('Error al cerrar el reporte', error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
      setLoadingModal(false)
    }
  }

  const obtenerUsuariosPeticion = async (
    idParametricaTipoFuncionario: String,
    periodoId?: string | null,
    fechaInicio?: String | null,
    fechaFin?: string | null,
    idUnidadOrganizacional?: string[]
  ) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar/con-puesto`,
        params: {
          idParametricaTipoFuncionario: idParametricaTipoFuncionario,
          ...(rangoPeriodo && periodoId ? { periodoId: periodoId } : {}),
          ...(!rangoPeriodo && fechaFin && fechaInicio
            ? { fechaInicio: fechaInicio, fechaFin: fechaFin }
            : {}),
          ...(idUnidadOrganizacional && idUnidadOrganizacional.length > 0
            ? { idsUnidadOrganizacional: idUnidadOrganizacional }
            : {}),
        },
      })
      setDataUsuarios(respuesta.datos)
      setErrorDataUsuarios(null)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, errorDataUsuarios, e)
      setErrorDataUsuarios(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerTipoEmpleado = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.TIPO_EMPLEADO}/listado/tipo-empleado`,
      })
      setOpcionesGrupo(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const descargarArchivo = async (
    descargarArchivo: CrearEditarReporteCRUDType
  ) => {
    if (!descargarArchivo.fechaFinal || !descargarArchivo.fechaInicial) {
      Alerta({
        mensaje: `Seleccionar mes de cierre`,
        variant: 'error',
      })
    } else {
      try {
        setLoadingModal(true)

        const resultado = await sesionPeticion({
          url: `${Constantes.baseUrl}/reporte/refrigerio-pdf`,
          params: {
            ...(getValues('idsFuncionarios')?.length === 0
              ? {}
              : { usuarios: getValues('idsFuncionarios') }),
            tipoFuncionario: [getValues('tipoFuncionario')],
            ...(filtroRangoInicio.length === 0
              ? {}
              : {
                  fechaDesde: filtroRangoInicio,
                }),
            ...(filtroRangoFin.length === 0
              ? {}
              : {
                  fechaHasta: filtroRangoFin,
                }),
            tipoArchivo: 'pdf',
          },
        })
        setPdfBase(resultado)
        setBotonGuardar(true)
        setBotonPrevisualizar(false)
        setLoadingModal(false)
      } catch (e) {
        imprimir('Error al descargar el archivo pdf', e)
        Alerta({
          mensaje: `${InterpreteMensajes(e)}`,
          variant: 'error',
        })
        setLoadingModal(false)
      }
    }
  }

  useEffect(() => {
    obtenerTipoEmpleado()
    if (estadoSolicitado || estadoAprobado) {
      setRangoPeriodo(false)
    }
    if (reporte) {
      if (estadosCerradoAprobado) {
        obtenerDocumentoPorNombre(reporte.nombre)
      }
      if (estadoAprobado) {
        verificarAprobacion()
          .catch(() => {})
          .finally(() => {})
      }
    }
    obtenerPeriodos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const periodo = watch('mes')
    const tipoFuncionario = watch('tipoFuncionario')
    if (!tipoFuncionario) {
      return
    }
    obtenerUsuariosPeticion(tipoFuncionario, periodo).finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('mes'), watch('tipoFuncionario')])

  const usuariosSeleccionables = useMemo(() => {
    let usuariosFiltrados: UsuariosConPuestoType[] = []
    const tipoFuncionario = watch('tipoFuncionario')

    if (tipoFuncionario) {
      const opcionElegida = opcionesGrupo.find(
        (opcion) => opcion.id === tipoFuncionario
      )

      if (opcionElegida?.nombre === TODOS) {
        usuariosFiltrados = dataUsuarios
      } else {
        usuariosFiltrados = dataUsuarios.filter(
          (usuario) => usuario.tipoAsignacion === opcionElegida?.nombre
        )
      }
    }

    const opciones = [
      TODOS_OPTION_TYPE,
      ...usuariosFiltrados.map((usuario) => ({
        label: nombreCompleto(usuario),
        key: usuario.id,
        value: usuario.id,
      })),
    ]
    return opciones
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('tipoFuncionario')])

  useEffect(() => {
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }, [
    usuariosSeleccionables,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('tipoFuncionario'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('idsFuncionarios'),
  ])

  const modificarFechas = (event: any) => {
    const idPeriodo = event.target.value
    const fechasPeriodo = periodos.find((periodo) => periodo.id === idPeriodo)
    setIdPeriodo(idPeriodo)
    setFiltroRangoInicio(fechasPeriodo?.fechaInicial ?? '')
    setFiltroRangoFin(fechasPeriodo?.fechaFinal ?? '')
    setValue('fechaFinal', fechasPeriodo?.fechaFinal ?? '')
    setValue('fechaInicial', fechasPeriodo?.fechaInicial ?? '')
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }

  const modificarFechaInicial = (fechaInicial: string) => {
    setFiltroRangoInicio(fechaInicial)
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }
  const modificarFechaFinal = (fechaFin: string) => {
    setFiltroRangoFin(fechaFin)
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }
  const aprobarReporte = () => {
    aprobarReporteConCiudadania()
    setModalAlerta(false)
  }
  const cerrarReportes = () => {
    cerrarReporte(fechaCorte, reporte)
    setModalAlerta(false)
  }
  const confimarGuardar = async () => {
    setVerAlertConfirmarGuardar(false)
    await guardarReporte()
  }
  const estadoCerrado = reporte?.estado === EstadosReportes.CERRADO
  const estadoCreado = reporte?.estado === EstadosReportes.CREADO
  const estadoSolicitado = reporte?.estado === EstadosReportes.SOLICITADO
  const estadoAprobado = reporte?.estado === EstadosReportes.APROBADO_CD
  const estadosCerradoAprobado =
    estadoCerrado || estadoAprobado || estadoSolicitado || estadoCreado

  const exportarArchivo = async () => {
    if (filtroRangoInicio.length === 0 || filtroRangoFin.length === 0) {
      Alerta({
        mensaje: `Seleccionar mes de cierre`,
        variant: 'error',
      })
      return
    }
    try {
      setLoadingModal(true)
      if (tipoDescarga === 'pdf') {
        const contenido = `${pdfBase}`
        descargarReporte(tipoDescarga, contenido)
      } else {
        const resultado = await sesionPeticion({
          url: `${Constantes.baseUrl}/reporte/refrigerio-pdf`,
          params: {
            ...(getValues('idsFuncionarios')?.length === 0
              ? {}
              : { usuarios: getValues('idsFuncionarios') }),
            tipoFuncionario: [getValues('tipoFuncionario')],
            ...(filtroRangoInicio.length === 0
              ? {}
              : {
                  fechaDesde: filtroRangoInicio,
                }),
            ...(filtroRangoFin.length === 0
              ? {}
              : {
                  fechaHasta: filtroRangoFin,
                }),
            ...(tipoDescarga ? { tipoArchivo: tipoDescarga } : {}),
          },
        })
        descargarReporte(tipoDescarga, resultado)
      }
    } catch (e) {
      imprimir('Error al descargar el archivo pdf', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
        variant: 'error',
      })
    } finally {
      setLoadingModal(false)
    }
  }
  const descargarReporte = (
    tipoArchivo: string | undefined,
    contenido: any
  ) => {
    const linkSource = contenido
    const downloadLink = document.createElement('a')
    const fileName = `reporte-refrigerio.${tipoArchivo}`

    downloadLink.href = linkSource
    downloadLink.download = fileName
    downloadLink.click()
    URL.revokeObjectURL(downloadLink.href)
    downloadLink.remove()
  }
  useEffect(() => {
    if (tipoDescarga) {
      exportarArchivo().finally(() => {
        setTipoDescarga(undefined)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoDescarga])
  return (
    <>
      <AlertDialog
        isOpen={modalAlerta}
        titulo={`${
          estadoCreado || estadoCerrado ? 'Confirmar Acción' : 'Ver Reporte'
        }`}
        texto={`¿Está seguro de ${
          estadoCreado ? 'cerrar' : estadoCerrado ? 'aprobar' : 'ver'
        } el reporte de ${reporte?.tipoReporte} de ${
          fechaCorte?.gestion
        }/${LibreriaCadena.formatearTextoMayusculas(
          LibreriaFechas.obtenerNombreMesPorNumero(Number(fechaCorte?.mes))
        )}?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant={'outlined'} onClick={() => setModalAlerta(false)}>
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            onClick={() =>
              estadoCreado
                ? cerrarReportes()
                : estadoCerrado
                ? aprobarReporte()
                : setModalAlerta(false)
            }
          >
            Confirmar
          </Button>
        </Grid>
      </AlertDialog>
      <AlertDialog
        isOpen={verAlertConfirmarGuardar}
        titulo={'Confirmar Acción'}
        texto={`¿Está 
        seguro de guardar el reporte emitido, considerando que luego de guardar deberá realizar la aprobación con Ciudadanía Digital?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={() => setVerAlertConfirmarGuardar(false)}
          >
            Cancelar
          </Button>
          <Button variant={'contained'} onClick={confimarGuardar}>
            Confirmar
          </Button>
        </Grid>
      </AlertDialog>
      <form onSubmit={handleSubmit(descargarArchivo)}>
        <DialogContent dividers>
          <Grid container direction={'column'} justifyContent="space-evenly">
            {!existePeriodos && (
              <Alert severity="warning">
                <AlertTitle>
                  No existen meses de corte para refrigerio
                </AlertTitle>
                No existen periodos en curso para el cierre de refrigerio o ya
                se generaron todos los reportes correspondientes.
              </Alert>
            )}
            {estadoCerrado && (
              <Grid>
                <Alert severity="info">
                  <AlertTitle>Este reporte fue cerrado.</AlertTitle>
                  <Typography variant="subtitle2">
                    <strong>Periodo:</strong> {fechaCorte.gestion}/
                    {LibreriaCadena.formatearTextoMayusculas(
                      LibreriaFechas.obtenerNombreMesPorNumero(
                        Number(fechaCorte.mes)
                      )
                    )}
                  </Typography>
                  <Typography variant="subtitle2">
                    <strong>Cerrado:</strong>{' '}
                    {LibreriaFechas.formatearDDMMYYYYHHmm(
                      reporte.fechaModificacion
                    )}
                  </Typography>
                </Alert>
              </Grid>
            )}
            {estadoSolicitado && (
              <Grid>
                <Alert severity="info">
                  <AlertTitle>
                    Este reporte fue solicitado para aprobación con ciudadania
                    digital.
                  </AlertTitle>
                  <Typography variant="subtitle2">
                    <strong>Periodo:</strong> {fechaCorte.gestion}/
                    {LibreriaCadena.formatearTextoMayusculas(
                      LibreriaFechas.obtenerNombreMesPorNumero(
                        Number(fechaCorte.mes)
                      )
                    )}
                  </Typography>
                  <Typography variant={'subtitle2'}>
                    <strong>Solicitado:</strong>{' '}
                    {LibreriaFechas.formatearDDMMYYYYHHmm(
                      reporte.fechaModificacion
                    )}
                  </Typography>
                </Alert>
              </Grid>
            )}
            {estadoAprobado && (
              <Grid>
                <Alert severity="info">
                  <AlertTitle>Este reporte fue aprobado.</AlertTitle>
                  <Typography variant={'subtitle2'}>
                    <strong>Periodo:</strong> {fechaCorte.gestion}/
                    {LibreriaCadena.formatearTextoMayusculas(
                      LibreriaFechas.obtenerNombreMesPorNumero(
                        Number(fechaCorte.mes)
                      )
                    )}
                  </Typography>
                  <Typography variant={'subtitle2'}>
                    <strong>Aprobado:</strong>{' '}
                    {LibreriaFechas.formatearDDMMYYYYHHmm(
                      reporte.fechaModificacion
                    )}
                  </Typography>
                </Alert>
              </Grid>
            )}
            {estadoCreado && (
              <Grid>
                <Alert severity="info">
                  <AlertTitle>Este reporte fue guardado.</AlertTitle>
                  <Typography variant={'subtitle2'}>
                    <strong>Periodo:</strong> {fechaCorte.gestion}/
                    {LibreriaCadena.formatearTextoMayusculas(
                      LibreriaFechas.obtenerNombreMesPorNumero(
                        Number(fechaCorte.mes)
                      )
                    )}
                  </Typography>
                  <Typography variant={'subtitle2'}>
                    <strong>Guardado:</strong>{' '}
                    {LibreriaFechas.formatearDDMMYYYYHHmm(
                      reporte.fechaCreacion
                    )}
                  </Typography>
                </Alert>
              </Grid>
            )}
            {!estadosCerradoAprobado && (
              <>
                <Box height={'10px'} />
                <Grid
                  container
                  direction="row"
                  spacing={{ xs: 2, sm: 1, md: 2 }}
                >
                  {!rangoPeriodo && (
                    <>
                      <Grid item xs={6} sm={3} md={3}>
                        <FormInputDate
                          id={'fechaInicial'}
                          name="fechaInicial"
                          control={control}
                          maxDate={LibreriaFechas.convertirADayJs(
                            filtroRangoFin
                          )}
                          onChange={(value) => {
                            modificarFechaInicial(
                              LibreriaFechas.convertirFecha(value?.toString())
                            )
                          }}
                          label="Fecha inicial"
                          rules={{
                            required: 'Este campo es requerido',
                            validate: (value) => {
                              if (
                                !LibreriaFechas.fechaAntesIgualDe(
                                  value,
                                  filtroRangoFin
                                )
                              ) {
                                return 'La fecha inicial debe ser menor o igual a la final'
                              }
                            },
                          }}
                        />
                      </Grid>
                      <Grid item xs={6} sm={3} md={3}>
                        <FormInputDate
                          id={'fechaFinal'}
                          name="fechaFinal"
                          control={control}
                          maxDate={LibreriaFechas.obtenerFechaActual()}
                          onChange={(value) => {
                            modificarFechaFinal(
                              LibreriaFechas.convertirFecha(value?.toString())
                            )
                          }}
                          label="Fecha final"
                          rules={{
                            required: 'Este campo es requerido',
                            validate: (value) => {
                              if (
                                !LibreriaFechas.fechaAntesIgualDe(
                                  filtroRangoFin,
                                  value
                                )
                              ) {
                                return 'La fecha final debe ser mayor o igual a la inical'
                              }
                            },
                          }}
                        />
                      </Grid>
                    </>
                  )}
                  {!reporte && rangoPeriodo && (
                    <Grid item xs={12} sm={12} md={6}>
                      <FormInputDropdown
                        id={'mesdecierre'}
                        control={control}
                        name="mes"
                        label="Mes de cierre"
                        disabled={loadingModal}
                        onChange={modificarFechas}
                        options={periodos.map((m) => ({
                          key: m.id,
                          value: m.id,
                          label: `${
                            m.gestion
                          }/${LibreriaCadena.formatearTextoMayusculas(
                            LibreriaFechas.obtenerNombreMesPorNumero(
                              Number(m.mes)
                            )
                          )}`,
                        }))}
                        rules={{
                          required: 'Este campo es requerido',
                        }}
                      />
                    </Grid>
                  )}
                  <Grid item xs={12} sm={12} md={6}>
                    <FormInputDropdown
                      control={control}
                      name="tipoFuncionario"
                      label="Tipo funcionario"
                      // TODO: hacer que "TODOS" este seleccionado por defecto
                      id="tipoFuncionario"
                      options={opcionesGrupo.map((opcionGrupo) => ({
                        label: opcionGrupo.nombre,
                        key: opcionGrupo.id,
                        value: opcionGrupo.id,
                      }))}
                      rules={{
                        required: 'Este campo es requerido',
                      }}
                    />
                  </Grid>
                </Grid>
                <Box height={'10px'} />
              </>
            )}
            <Box height={'10px'} />
            <Grid container spacing={{ xs: 2, sm: 1, md: 2 }}>
              {!estadosCerradoAprobado && (
                <>
                  {estadoAprobado && (
                    <Grid item xs={2} sm={2} md={2}>
                      <Typography
                        sx={{ fontWeight: 'medium' }}
                        align={'center'}
                        variant={'subtitle2'}
                      >
                        Usuarios aprobadores
                      </Typography>
                      {usuariosAprobaron.map((d, index) => (
                        <CardActionArea
                          key={`${d.nombre} ${index}`}
                          sx={{ my: 1 }}
                        >
                          {ContenidoCardFilePreview({
                            nombre: `${d.nombres} ${d.primer_apellido} ${d.segundo_apellido}`,
                            icono: 'face',
                          })}
                        </CardActionArea>
                      ))}
                    </Grid>
                  )}
                  <Grid
                    item
                    xs={estadoAprobado ? 10 : 12}
                    sm={estadoAprobado ? 10 : 12}
                    md={estadoAprobado ? 10 : 12}
                  >
                    {pdfBase && <PdfPreview archivo={archivo} />}
                  </Grid>
                </>
              )}
              {estadosCerradoAprobado && (
                <>
                  {usuariosAprobaron.length > 0 && (
                    <Grid item xs={2} sm={2} md={2}>
                      <Typography
                        sx={{ fontWeight: 'medium' }}
                        align={'center'}
                        variant={'subtitle2'}
                      >
                        Usuarios aprobadores
                      </Typography>
                      {usuariosAprobaron.map((d, index) => (
                        <CardActionArea
                          key={`${d.nombre} ${index}`}
                          sx={{ my: 1 }}
                        >
                          {ContenidoCardFilePreview({
                            nombre: `${d.nombres} ${d.primer_apellido} ${d.segundo_apellido}`,
                            icono: 'face',
                          })}
                        </CardActionArea>
                      ))}
                    </Grid>
                  )}
                  <Grid
                    item
                    xs={estadoAprobado ? 10 : 12}
                    sm={estadoAprobado ? 10 : 12}
                    md={estadoAprobado ? 10 : 12}
                  >
                    <PdfPreview archivo={archivoRecuperado} />
                  </Grid>
                </>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <ProgresoLineal mostrar={loadingModal} />
        <CustomDialogActions>
          <Button
            variant="outlined"
            disabled={loadingModal}
            onClick={accionCancelar}
          >
            Cancelar
          </Button>
          <>
            {estadoCreado && (
              <Button
                variant={'contained'}
                disabled={loadingModal}
                onClick={() => setModalAlerta(true)}
              >
                Cerrar Reporte
              </Button>
            )}
            {!reporte && filtroRangoFin && filtroRangoInicio && (
              <>
                {botonPrevisualizar && (
                  <Button
                    variant="contained"
                    disabled={loadingModal}
                    type={'submit'}
                  >
                    Previsualizar
                  </Button>
                )}
                {botonGuardar && rangoPeriodo && (
                  <Stack direction="row" spacing={1}>
                    <BotonDescargarReporte
                      obtenerTipoArchivo={setTipoDescarga}
                      disabled={loadingModal}
                    />
                    <Button
                      variant={'contained'}
                      disabled={loadingModal}
                      onClick={() => {
                        setVerAlertConfirmarGuardar(true)
                      }}
                    >
                      Guardar
                    </Button>
                  </Stack>
                )}
              </>
            )}
            {estadoCerrado &&
              existeDocumento &&
              Constantes.configuracionAplicacion ===
                ConfiguracionAplicacion.CIUDADANIA && (
                <Button
                  variant={'contained'}
                  disabled={loadingModal}
                  onClick={() => setModalAlerta(true)}
                >
                  Aprobar con ciudadanía
                </Button>
              )}
          </>
        </CustomDialogActions>
      </form>
    </>
  )
}
