import type { NextPage } from 'next'
import {
  Button,
  DialogContent,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAuth } from '../../../context/auth'
import { LayoutUser } from '../../../common/components/layouts'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../common/components/ui'
import { delay, InterpreteMensajes, siteName } from '../../../common/utils'
import {
  ConfiguracionAplicacion,
  Constantes,
  EstadosReportes,
} from '../../../config'

import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import {
  DocumentoReporteType,
  RegistroReporteAsistencia,
  FechaCorteType,
} from '../../../modules/admin/reportes/types/reportesCRUDTypes'
import { VistaModalReporte } from '../../../modules/admin/reportes/ui'
import { LibreriaCadena } from '../../../common/lib/libreria-cadena'
import CustomDialogActions from '../../../common/components/ui/CustomDialogActions'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'

const Reportes: NextPage = () => {
  const [listaPeriodos, setListaPeriodos] = useState<
    RegistroReporteAsistencia[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)
  const [archivo, setArchivo] = useState<string>('')

  const { Alerta } = useAlerts()
  const [errorReportesDatos, setErrorReportesDatos] = useState<any>()

  const [modaReporte, setModalReporte] = useState(false)
  const [verModalDetalleReporte, setVerModalDetalleReporte] = useState(false)
  const [reporteEdicion, setReporteEdicion] = useState<
    DocumentoReporteType | undefined
  >()

  const [fechaCorteEdicion, setFechaCorteEdicion] = useState<
    FechaCorteType | undefined
  >()

  const [mostrarAlertaEliminarReporte, setMostrarAlertaEliminarReporte] =
    useState(false)
  const [mostrarPrevisualizacionPDF, setMostrarPrevisualizacionPDF] =
    useState(false)
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [filtroFeriado, setFiltroFeriado] = useState<string>('')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mostrarFiltroFeriados, setMostrarFiltroFeriados] = useState(false)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'no', nombre: 'Nro.' },
    { campo: 'periodo', nombre: 'Periodo de Reporte' },
    { campo: 'tipo_reporte', nombre: 'Tipo de Reporte' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'fechaCreacion', nombre: 'Fecha de Creación' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const armarBandejaReporteAsistencia = () => {
    const resultado: Array<Array<ReactNode>> = []
    let index = 1
    for (const documento of listaPeriodos) {
      const estadoDocumento =
        documento?.estado === EstadosReportes.APROBADO_CD ||
        documento?.estado === EstadosReportes.CERRADO ||
        documento?.estado === EstadosReportes.SOLICITADO
      resultado.push([
        <Typography
          key={`${documento.id}-${documento.id}-no`}
          variant={'subtitle2'}
        >{`${index}`}</Typography>,
        <Typography
          key={`${documento.id}-${documento.id}-periodo`}
          variant={'subtitle2'}
        >
          {`${
            documento.fechaCorte.gestion
          }/${LibreriaCadena.formatearTextoMayusculas(
            LibreriaFechas.obtenerNombreMesPorNumero(
              Number(documento.fechaCorte.mes)
            )
          )}`}
        </Typography>,
        <Typography
          key={`${documento.id}-${documento.id}-periodo`}
          variant={'subtitle2'}
        >
          {`${documento.tipoReporte}`}
        </Typography>,
        <Grid key={`${documento.fechaCorte.id}-${documento.id}-estado`}>
          <Typography
            variant={'subtitle2'}
          >{`${LibreriaCadena.reemplazarGuionBajoPorEspacio(
            documento.estado
          )}`}</Typography>
        </Grid>,
        <Grid key={`${documento.fechaCorte.id}-${documento.id}-estado`}>
          <Typography
            variant={'subtitle2'}
          >{`${LibreriaFechas.formatearDDMMYYYY(
            documento.fechaCreacion
          )}`}</Typography>
        </Grid>,
        <Grid key={`${documento.fechaCorte.id}-${documento.id}-acciones`}>
          {permisos.update &&
            documento.estado !== EstadosReportes.APROBADO_CD && (
              <IconoTooltip
                id={'flujoReportes'}
                name={'Flujo'}
                titulo={
                  !documento.archivoExiste
                    ? 'Reporte Inexistente'
                    : documento.estado === EstadosReportes.CREADO
                    ? 'Cerrar Reporte'
                    : documento.estado === EstadosReportes.CERRADO &&
                      Constantes.configuracionAplicacion ===
                        ConfiguracionAplicacion.CIUDADANIA
                    ? 'Solicitar Aprobación'
                    : 'Ver Detalle Reporte'
                }
                color={'primary'}
                accion={() => {
                  setReporteEdicion(documento)
                  setFechaCorteEdicion(documento.fechaCorte)
                  imprimir(
                    `Ver reporte ${documento.fechaCorte.mes}-${documento.fechaCorte.gestion}`
                  )
                  setModalReporte(true)
                }}
                icono={
                  documento.estado === EstadosReportes.CREADO
                    ? 'lock'
                    : documento.estado === EstadosReportes.CERRADO &&
                      Constantes.configuracionAplicacion ===
                        ConfiguracionAplicacion.CIUDADANIA
                    ? 'send'
                    : 'visibility'
                }
                desactivado={!documento.archivoExiste ? true : false}
              />
            )}
          {permisos.read && (
            <IconoTooltip
              id={'VerDetalle'}
              name={'verDetalle'}
              titulo={
                documento.archivoExiste ? 'Ver Reporte' : 'Reporte Inexistente'
              }
              color={'primary'}
              accion={() => {
                setReporteEdicion(documento)
                setFechaCorteEdicion(documento.fechaCorte)
                imprimir(
                  `Ver reporte ${documento.fechaCorte.mes}-${documento.fechaCorte.gestion}`
                )
                setVerModalDetalleReporte(true)
              }}
              icono={'visibility'}
              desactivado={!documento.archivoExiste ? true : false}
            />
          )}

          {permisos.read && (
            <IconoTooltip
              id={'previsualizarPDF'}
              name={'Ver reporte'}
              titulo={
                documento.archivoExiste ? 'Ver Reporte' : 'Reporte Inexistente'
              }
              color={'primary'}
              accion={() => {
                obtenerDocumentoPorNombre(documento.nombre)
                verPrevisualizacionPDF()
                imprimir(`Descargamos`)
              }}
              icono={'picture_as_pdf'}
              desactivado={!documento.archivoExiste ? true : false}
            />
          )}
          {permisos.delete && !estadoDocumento && (
            <IconoTooltip
              id={'eliminarReporte'}
              titulo={'Eliminar Reporte'}
              color={'error'}
              accion={() => {
                eliminarReporteModal(documento.fechaCorte, documento)
                imprimir(
                  `Eliminaremos el reporte ${
                    documento.fechaCorte.gestion
                  }/${LibreriaCadena.formatearTextoMayusculas(
                    LibreriaFechas.obtenerNombreMesPorNumero(
                      Number(documento.fechaCorte.mes)
                    )
                  )}`
                )
              }}
              icono={'delete'}
              name={'Eliminar reporte'}
            />
          )}
        </Grid>,
      ])
      index++
    }
    return resultado
  }

  const contenidoTabla: Array<Array<ReactNode>> =
    armarBandejaReporteAsistencia()

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarBandeja'}
      titulo={'Actualizar'}
      key={`accionActualizarBandeja`}
      accion={async () => {
        await obtenerReportePeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de reportes'}
    />,
    permisos.create && (
      <IconoBoton
        id={'accionGenerarReporteBoton'}
        key={`accionGenerarReporteBoton`}
        variant={'contained'}
        accion={() => {
          agregarReporteModal()
        }}
        texto={'Generar Reporte'}
        descripcion={'Generar Reporte'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
      />
    ),
  ]

  const obtenerDocumentoPorNombre = async (nombreArchivo: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/reporte/${nombreArchivo}`,
        responseType: 'blob',
      })
      const url = URL.createObjectURL(
        new Blob([respuesta], { type: 'application/pdf' })
      ) // creamos una URL con el archivo
      setArchivo(url)
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const obtenerReportePeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/consolidado-asistencia`,
        params: {
          limite,
          pagina,
        },
      })
      setListaPeriodos(respuesta?.datos.filas)
      setTotal(respuesta.datos.total)
      setErrorReportesDatos(null)
    } catch (e) {
      imprimir(`Error al obtener reportes`, e)
      setErrorReportesDatos(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const eliminarReportePeticion = async (reporte: DocumentoReporteType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/${reporte.id}`,
        tipo: 'delete',
        body: {
          idDocumento: reporte.id,
          documento: {
            estado: reporte.estado,
            nombre: reporte.nombre,
          },
        },
      })
      imprimir(`respuesta eliminar reporte: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerReportePeticion()
    } catch (e) {
      imprimir(`Error al eliminar reporte`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerDepartamentosPeticion = async () => {
    try {
    } catch (e) {
      imprimir(`Error al obtener`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const agregarReporteModal = () => {
    setReporteEdicion(undefined)
    setModalReporte(true)
  }

  const cerrarModalVerDetalleReporte = async () => {
    setVerModalDetalleReporte(false)
    await delay(500)
    setReporteEdicion(undefined)
    setFechaCorteEdicion(undefined)
  }
  const cerrarModalReporte = async () => {
    setModalReporte(false)
    await delay(500)
    setReporteEdicion(undefined)
    setFechaCorteEdicion(undefined)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerReportePeticion()
      obtenerDepartamentosPeticion().finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite, filtroFeriado])

  useEffect(() => {
    if (!mostrarFiltroFeriados) {
      setFiltroFeriado('')
    }
  }, [mostrarFiltroFeriados])

  const eliminarReporteModal = (
    fechaCorte: FechaCorteType,
    reporte: DocumentoReporteType
  ) => {
    setFechaCorteEdicion(fechaCorte)
    setReporteEdicion(reporte)
    setMostrarAlertaEliminarReporte(true)
  }

  const aceptarAlertaEliminarReporte = async () => {
    setMostrarAlertaEliminarReporte(false)
    if (reporteEdicion) {
      await eliminarReportePeticion(reporteEdicion)
    }
  }

  const cancelarAlertaEliminarReporte = () => {
    setMostrarAlertaEliminarReporte(false)
    setReporteEdicion(undefined)
  }

  const verPrevisualizacionPDF = () => {
    setMostrarPrevisualizacionPDF(true)
  }

  const cerrarPrevisualizacionPDF = () => {
    setMostrarPrevisualizacionPDF(false)
    setArchivo('')
  }

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEliminarReporte}
        titulo={'Confirmar Acción'}
        texto={`¿Está seguro de eliminar el reporte ${
          fechaCorteEdicion?.gestion
        }/${LibreriaCadena.formatearTextoMayusculas(
          LibreriaFechas.obtenerNombreMesPorNumero(
            Number(fechaCorteEdicion?.mes)
          )
        )}?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant={'outlined'} onClick={cancelarAlertaEliminarReporte}>
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            onClick={aceptarAlertaEliminarReporte}
            color="error"
          >
            Si, eliminar
          </Button>
        </Grid>
      </AlertDialog>

      <CustomDialog
        isOpen={mostrarPrevisualizacionPDF}
        handleClose={cerrarPrevisualizacionPDF}
        title={'Reporte'}
        maxWidth="lg"
      >
        <DialogContent>
          <Grid item xs={8}>
            <iframe
              title={'Reporte'}
              src={archivo}
              width="100%"
              height="450px"
            />
          </Grid>
        </DialogContent>
        <CustomDialogActions>
          <Button variant={'outlined'} onClick={cerrarPrevisualizacionPDF}>
            Cerrar
          </Button>
        </CustomDialogActions>
      </CustomDialog>
      <CustomDialog
        maxWidth="lg"
        isOpen={modaReporte}
        handleClose={cerrarModalReporte}
        disableBackdropClick={true}
        title={
          reporteEdicion?.estado
            ? reporteEdicion?.estado === EstadosReportes.CREADO
              ? 'Cerrar Reporte'
              : reporteEdicion?.estado === EstadosReportes.CERRADO
              ? 'Reporte Cerrado'
              : ''
            : 'Generar Reporte'
        }
      >
        <VistaModalReporte
          fechaCorte={fechaCorteEdicion!}
          reporte={reporteEdicion!}
          accionCorrecta={() => {
            cerrarModalReporte().finally()
            obtenerReportePeticion().finally()
          }}
          accionCancelar={cerrarModalReporte}
        />
      </CustomDialog>
      <CustomDialog
        maxWidth="lg"
        isOpen={verModalDetalleReporte}
        handleClose={cerrarModalVerDetalleReporte}
      >
        <VistaModalReporte
          lectura
          fechaCorte={fechaCorteEdicion!}
          reporte={reporteEdicion!}
          accionCorrecta={() => {
            cerrarModalReporte().finally()
            obtenerReportePeticion().finally()
          }}
          accionCancelar={cerrarModalReporte}
        />
      </CustomDialog>
      <LayoutUser title={`Consolidado de Asistencia - ${siteName()}`}>
        <CustomDataTable
          titulo={'Consolidado de Asistencia'}
          error={!!errorReportesDatos}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
        ></CustomDataTable>
      </LayoutUser>
    </>
  )
}

export default Reportes
