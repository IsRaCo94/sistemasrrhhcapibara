import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { InterpreteMensajes, nombreCompleto } from '../../../../common/utils'
import {
  ConfiguracionAplicacion,
  Constantes,
  EstadosReportes,
  GruposParametricas,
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
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material'
import {
  ArchivoType,
  FormInputDate,
  FormInputDropdown,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useFetch, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'

import {
  CrearEditarReporteCRUDType,
  DocumentoReporteType,
  FechaCorteType,
  PeriodoType,
} from '../types/reportesCRUDTypes'
import PdfPreview from '../../../../common/components/ui/preview/PdfPreview'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import { AlertDialog, Icono } from '../../../../common/components/ui'
import { OpcionesType } from '../../permisos/types/tipoPermisoCRUDType'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { FormInputAutocompleteMultiCheck } from '../../../../common/components/ui/form/FormInputAutocompleteMultiCheck'
import { FechaCorteEstado } from '../../fechaCorte/types/fechaCortesCRUDTypes'
import { UsuarioCRUDType } from '../../permisos/types/usuarioCRUDType'
import BotonDescargarReporte from './BotonDescargarReporte'
export interface ModalReporteType {
  lectura?: boolean
  fechaCorte: FechaCorteType
  reporte: DocumentoReporteType
  idFechaCorte?: string | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalReporte = ({
  lectura,
  fechaCorte,
  reporte,
  accionCorrecta,
  accionCancelar,
}: ModalReporteType) => {
  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()
  const { handleSubmit, control, setValue, getValues, watch, reset } =
    useForm<CrearEditarReporteCRUDType>({
      defaultValues: {
        id: fechaCorte?.id,
        gestion: fechaCorte?.gestion,
        mes: fechaCorte?.mes,
        fechaInicial: fechaCorte?.fechaInicial,
        fechaFinal: fechaCorte?.fechaFinal,
        idsFuncionarios: [TODOS_OPTION_TYPE.value],
      },
    })

  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [pdfBase, setPdfBase] = useState(null)
  const [filtroRangoInicio, setFiltroRangoInicio] = useState<string>(
    fechaCorte?.fechaInicial
  )
  const [filtroRangoFin, setFiltroRangoFin] = useState<string>(
    fechaCorte?.fechaFinal
  )
  const [idPeriodo, setIdPeriodo] = useState<string>(fechaCorte?.mes)
  const [archivoRecuperado, setArchivoRecuperado] = useState<ArchivoType>()

  const [usuariosAprobaron, setUsuariosAprobaron] = useState<Array<any>>([])

  const [modalAlerta, setModalAlerta] = useState<boolean>(false)

  const [botonPrevisualizar, setBotonPrevisualizar] = useState<boolean>(false)
  const [botonGuardar, setBotonGuardar] = useState<boolean>(false)

  const [rangoPeriodo, setRangoPeriodo] = useState<boolean>(true)
  const [tipoDescarga, setTipoDescarga] = useState<string | undefined>(
    undefined
  )

  const {
    data: opcionesGrupo = [],
    error: errorOpciones,
    isLoading: loadingOpciones,
  } = useFetch<OpcionesType[]>({
    url: `/parametros/${GruposParametricas.TIPO_EMPLEADO}/listado/tipo-empleado`,
  })

  const {
    data: periodos = [],
    error: errorPeriodos,
    isLoading: loadingPeriodos,
  } = useFetch<PeriodoType[]>({
    url: `/fechas-cortes/periodos?tipo=${TipoCorte.ASISTENCIA}&estados=${[
      FechaCorteEstado.CLOSED,
    ]}  `,
  })

  const [existeDocumento, setExisteDocumento] = useState<boolean>(true)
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
              variant="caption"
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

  const [loadingUsuarios, setLoadingUsuarios] = useState<boolean>(false)
  const [usuarioOptiones, setUsuarioOpciones] = useState<UsuarioCRUDType[]>([])
  const ObtenerUsuarioOpciones = async (
    idParametricaTipoFuncionario: String,
    periodoId?: string | null,
    fechaInicio?: String | null,
    fechaFin?: string | null
  ) => {
    try {
      setLoadingUsuarios(true)
      const tienePeriodo = rangoPeriodo && periodoId
      const tieneRango = !rangoPeriodo && fechaInicio && fechaFin

      if (tienePeriodo || tieneRango) {
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/usuarios/listar/con-puesto`,
          params: {
            idParametricaTipoFuncionario: idParametricaTipoFuncionario,
            ...(rangoPeriodo && periodoId ? { periodoId: periodoId } : {}),
            ...(!rangoPeriodo && fechaFin && fechaInicio
              ? { fechaInicio: fechaInicio, fechaFin: fechaFin }
              : {}),
          },
        })
        setUsuarioOpciones(respuesta.datos)
      }
    } catch (error) {
      imprimir(`Error al detalles del usuario`, error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    } finally {
      setLoadingUsuarios(false)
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
          url: `${Constantes.baseUrl}/reporte/consolidado-asistencia`,
          tipo: 'post',
          body: {
            idFechaCorte: idPeriodo,
            filtro: {
              ...(filtroRangoInicio.length === 0
                ? {}
                : {
                    fechaDesde:
                      LibreriaFechas.formatearYYYYMMDD(filtroRangoInicio),
                  }),
              ...(filtroRangoFin.length === 0
                ? {}
                : {
                    fechaHasta:
                      LibreriaFechas.formatearYYYYMMDD(filtroRangoFin),
                  }),
              tipoFuncionario: [getValues('tipoFuncionario')],
              usuarios: ['-1'],
              tipoArchivo: tipoDescarga,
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
          tipoCorte: TipoCorte.ASISTENCIA,
        },
      })
      imprimir('Solicitando aprobacion', resultado)
      const a = document.createElement('a')
      a.href = resultado.datos.link
      a.click()
    } catch (error) {
      imprimir('Error al cerrar el reporte', error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    } finally {
      setLoadingModal(false)
    }
  }

  const obtenerResultadoReporte = async () => {
    if (tipoDescarga === 'pdf') {
      return `${pdfBase}`
    } else {
      return await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/asistencia-pdf`,
        params: {
          ...(getValues('idsFuncionarios')?.length === 0
            ? {}
            : { usuarios: getValues('idsFuncionarios') }),
          tipoFuncionario: [getValues('tipoFuncionario')],
          ...(filtroRangoInicio.length === 0
            ? {}
            : {
                fechaDesde: LibreriaFechas.formatearYYYYMMDD(filtroRangoInicio),
              }),
          ...(filtroRangoFin.length === 0
            ? {}
            : {
                fechaHasta: LibreriaFechas.formatearYYYYMMDD(filtroRangoFin),
              }),
          ...(tipoDescarga
            ? {
                tipoArchivo: tipoDescarga,
              }
            : {}),
        },
      })
    }
  }

  const sonFiltrosValidos = async () => {
    const idsFuncionarios = getValues('idsFuncionarios') ?? []
    if (idsFuncionarios && idsFuncionarios.length > 0) {
      if (
        idsFuncionarios?.find((id) => id === '-1') &&
        idsFuncionarios?.length > 1
      ) {
        Alerta({
          mensaje: `No se puede seleccionar la opción todos y funcionarios especificos`,
          variant: 'error',
        })
        return false
      }
    }
    const fechaFinal = getValues('fechaFinal') ?? null
    const fechaInicial = getValues('fechaInicial') ?? null
    if (!fechaFinal || !fechaInicial) {
      Alerta({
        mensaje: `Seleccionar mes de cierre`,
        variant: 'error',
      })
      return false
    }
    return true
  }

  const previsualizarReporte = async () => {
    if (!sonFiltrosValidos()) return
    try {
      setLoadingModal(true)
      let resultado = await obtenerResultadoReporte()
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

  const generarReporte = async () => {
    if (!sonFiltrosValidos()) return
    try {
      setLoadingModal(true)
      let resultado = await obtenerResultadoReporte()
      setBotonGuardar(true)
      setBotonPrevisualizar(false)
      descargarReporte(tipoDescarga, resultado)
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

  const descargarReporte = (
    tipoArchivo: string | undefined,
    contenido: any
  ) => {
    const linkSource = contenido
    const downloadLink = document.createElement('a')
    const fileName = `reporte-asistencia.${tipoArchivo}`

    downloadLink.href = linkSource
    downloadLink.download = fileName
    downloadLink.click()
    URL.revokeObjectURL(downloadLink.href)
    downloadLink.remove()
  }

  useEffect(() => {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const tipoFuncionario = watch('tipoFuncionario')
    const periodoId = watch('mes')
    const fechaInicial = watch('fechaInicial')
    const fechaFinal = watch('fechaFinal')
    if (!tipoFuncionario) {
      return
    }
    ObtenerUsuarioOpciones(
      tipoFuncionario,
      periodoId,
      fechaInicial,
      fechaFinal
    ).finally(() => {})
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('tipoFuncionario'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('mes'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('fechaInicial'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('fechaFinal'),
  ])

  useEffect(() => {
    setValue('idsFuncionarios', ['-1'])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('tipoFuncionario'),
  ])

  useEffect(() => {
    if (tipoDescarga) {
      generarReporte().finally(() => {
        setTipoDescarga(undefined)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoDescarga])

  useEffect(() => {
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }, [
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

  const estaDentroPeriodoCierre = (fechaFin: string) => {
    const fechaEntrada = LibreriaFechas.convertirFecha(fechaFin)
    const periodo = periodos.find((periodo) =>
      LibreriaFechas.RangoEntreDosFechas(
        fechaEntrada,
        periodo.fechaInicial,
        periodo.fechaFinal
      )
    )
    return periodo ? periodo : undefined
  }

  const modificarFechaFinal = (fechaFin: string) => {
    setFiltroRangoFin(fechaFin)
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }

  const cerrarReportes = async () => {
    await cerrarReporte(fechaCorte, reporte)
    setModalAlerta(false)
  }

  const tipoRango = (valor: string) => {
    if (valor === 'periodo') {
      setRangoPeriodo(true)
    } else {
      setRangoPeriodo(false)
    }

    setFiltroRangoFin('')
    reset({
      fechaInicial: undefined,
      fechaFinal: undefined,
    })

    setBotonPrevisualizar(false)
    setBotonGuardar(false)
  }

  const estadoCerrado = reporte?.estado === EstadosReportes.CERRADO
  const estadoCreado = reporte?.estado === EstadosReportes.CREADO
  const estadoSolicitado = reporte?.estado === EstadosReportes.SOLICITADO
  const estadoAprobado = reporte?.estado === EstadosReportes.APROBADO_CD
  const estadosCerradoAprobado =
    estadoCerrado || estadoAprobado || estadoSolicitado || estadoCreado

  if (errorOpciones || errorPeriodos) {
    Alerta({
      mensaje: `${InterpreteMensajes(errorOpciones || errorPeriodos)}`,
      variant: 'error',
    })
  }

  return (
    <>
      <AlertDialog
        isOpen={modalAlerta}
        titulo={`${
          estadoCreado || estadoCerrado ? 'Confirmar Acción' : 'Ver Reporte'
        }`}
        texto={`¿Está seguro de ${estadoCreado ? 'cerrar' : 'ver'} el reporte ${
          fechaCorte?.gestion
        }/${LibreriaCadena.formatearTextoMayusculas(
          LibreriaFechas.obtenerNombreMesPorNumero(Number(fechaCorte?.mes))
        )}? ${
          estadoCreado ? 'Tendra que aprobar con ciudadania Digital.' : ''
        }`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button onClick={() => setModalAlerta(false)}>Cancelar</Button>
          <Button
            onClick={() =>
              estadoCreado
                ? cerrarReportes()
                : setModalAlerta(false)
            }
          >
            Confirmar
          </Button>
        </Grid>
      </AlertDialog>
      <form onSubmit={handleSubmit(previsualizarReporte)}>
        <DialogContent dividers>
          <Grid container direction={'column'} justifyContent="space-evenly">
            {estadoCerrado && (
              <Grid>
                <Alert severity="info">
                  <AlertTitle>Este reporte fue cerrado.</AlertTitle>
                  <Box display={'flex'}>
                    <Typography variant="body1" sx={{ ml: 1 }}>
                      <strong>Periodo:</strong> {fechaCorte.gestion}/
                      {LibreriaCadena.formatearTextoMayusculas(
                        LibreriaFechas.obtenerNombreMesPorNumero(
                          Number(fechaCorte.mes)
                        )
                      )}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Cerrado:</strong>{' '}
                      {LibreriaFechas.formatearDDMMYYYYHHmm(
                        reporte.fechaModificacion
                      )}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Estado:</strong> {reporte?.estado}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Tipo Funcionario:</strong> {reporte?.tipoReporte}
                    </Typography>
                  </Box>{' '}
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
                  <Box display={'flex'}>
                    <Typography variant="body1" sx={{ ml: 1 }}>
                      <strong>Periodo:</strong> {fechaCorte.gestion}/
                      {LibreriaCadena.formatearTextoMayusculas(
                        LibreriaFechas.obtenerNombreMesPorNumero(
                          Number(fechaCorte.mes)
                        )
                      )}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Solicitado:</strong>{' '}
                      {LibreriaFechas.formatearDDMMYYYYHHmm(
                        reporte.fechaModificacion
                      )}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Estado:</strong> {reporte?.estado}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Tipo Funcionario:</strong> {reporte?.tipoReporte}
                    </Typography>
                  </Box>{' '}
                </Alert>
              </Grid>
            )}
            {estadoAprobado && (
              <Grid>
                <Alert severity="info">
                  <AlertTitle>Este reporte fue aprobado.</AlertTitle>
                  <Box display={'flex'}>
                    <Typography variant="body1" sx={{ ml: 1 }}>
                      <strong>Periodo:</strong> {fechaCorte.gestion}/
                      {LibreriaCadena.formatearTextoMayusculas(
                        LibreriaFechas.obtenerNombreMesPorNumero(
                          Number(fechaCorte.mes)
                        )
                      )}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Aprobado:</strong>{' '}
                      {LibreriaFechas.formatearDDMMYYYYHHmm(
                        reporte.fechaModificacion
                      )}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Estado:</strong> {reporte?.estado}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Tipo Funcionario:</strong> {reporte?.tipoReporte}
                    </Typography>
                  </Box>{' '}
                </Alert>
              </Grid>
            )}
            {estadoCreado && (
              <Grid>
                <Alert severity="info">
                  <AlertTitle>Este reporte fue guardado.</AlertTitle>
                  <Box display={'flex'}>
                    <Typography variant="body1" sx={{ ml: 1 }}>
                      <strong>Periodo:</strong> {fechaCorte.gestion}/
                      {LibreriaCadena.formatearTextoMayusculas(
                        LibreriaFechas.obtenerNombreMesPorNumero(
                          Number(fechaCorte.mes)
                        )
                      )}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Guardado:</strong>{' '}
                      {LibreriaFechas.formatearDDMMYYYYHHmm(
                        reporte.fechaCreacion
                      )}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Estado:</strong> {reporte?.estado}
                    </Typography>
                    <Typography sx={{ ml: 1 }}>
                      <strong>Tipo Funcionario:</strong> {reporte?.tipoReporte}
                    </Typography>
                  </Box>{' '}
                </Alert>
              </Grid>
            )}
            {!estadosCerradoAprobado && (
              <>
                <FormControl>
                  <FormLabel id="grupo-botones-rango">
                    <Typography
                      variant={'subtitle2'}
                      sx={{
                        fontWeight: 'fontWeightMedium',
                        color: 'text.primary',
                      }}
                    >
                      Rango
                    </Typography>
                  </FormLabel>
                  <RadioGroup
                    row
                    defaultValue={'periodo'}
                    onChange={(event) => {
                      tipoRango(event.target.value)
                      setValue('mes', '')
                    }}
                    name="grupo"
                  >
                    <FormControlLabel
                      value="periodo"
                      control={<Radio />}
                      label="Por periodo"
                    />
                    <FormControlLabel
                      value="fechas"
                      control={<Radio />}
                      label="Por fechas"
                    />
                  </RadioGroup>
                </FormControl>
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
                          label="Fecha final"
                          rules={{
                            required: 'Este campo es requerido',
                            onChange: (event) => {
                              const value = event.target.value
                              if (
                                value &&
                                LibreriaFechas.validarFecha(String(value))
                              ) {
                                modificarFechaFinal(
                                  LibreriaFechas.formatearYYYYMMDD(
                                    String(value)
                                  )
                                )
                              }

                              const periodo = estaDentroPeriodoCierre(value)
                              if (!periodo) {
                                return 'La fecha debe estar dentro de un periodo de corte'
                              } else {
                                setIdPeriodo(periodo.id)
                              }
                            },
                            validate: (value) => {
                              if (
                                !LibreriaFechas.fechaAntesIgualDe(
                                  filtroRangoFin,
                                  value
                                )
                              ) {
                                return 'La fecha final debe ser mayor o igual a la inical'
                              }
                              if (!estaDentroPeriodoCierre(value)) {
                                return 'La fecha debe estar dentro de un periodo de corte'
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
                        disabled={loadingPeriodos}
                        onChange={modificarFechas}
                        options={periodos?.map((m) => ({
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
                      id="tipoFuncionario"
                      disabled={loadingOpciones}
                      options={opcionesGrupo?.map((opcionGrupo) => ({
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
                <Grid
                  container
                  direction="row"
                  spacing={{ xs: 2, sm: 1, md: 2 }}
                >
                  <Grid item xs={12} sm={12} md={12}>
                    <FormInputAutocompleteMultiCheck
                      label="Funcionarios"
                      name="idsFuncionarios"
                      id="idsFuncionarios"
                      control={control}
                      loading={loadingUsuarios}
                      options={[
                        TODOS_OPTION_TYPE,
                        ...usuarioOptiones.map((usuario, index) => {
                          return {
                            key: `usuario ${usuario.id}-${index}`,
                            label: nombreCompleto(usuario.persona),
                            value: usuario.id,
                            data: `Usuario: ${usuario.estado}`,
                          }
                        }),
                      ]}
                      disabled={loadingModal}
                      rules={{ required: 'Este campo es requerido' }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={12} md={12}>
                    <Alert severity="info">
                      <Typography variant="subtitle2">
                        Los reportes de funcionarios específicos deberán ser
                        descargados desde el visualizador, estos reportes no se
                        guardarán en la bandeja.
                      </Typography>
                    </Alert>
                  </Grid>
                </Grid>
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
        {!lectura && (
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
                  {botonGuardar && (
                    <Stack direction="row" spacing={1}>
                      <BotonDescargarReporte
                        obtenerTipoArchivo={setTipoDescarga}
                        disabled={loadingModal}
                      />
                      <Button
                        variant={'contained'}
                        disabled={loadingModal}
                        onClick={guardarReporte}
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
        )}
      </form>
    </>
  )
}
