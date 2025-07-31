import type { NextPage } from 'next'
import {
  Avatar,
  Button,
  // DialogActions,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAuth } from '../../context/auth'
import { LayoutUser } from '../../common/components/layouts'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes, ColumnaType } from '../../common/types'
import {
  AlertDialog,
  CustomDataGrid,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../common/components/ui'
import { InterpreteMensajes, delay, siteName } from '../../common/utils'
import { Constantes } from '../../config'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../common/hooks'
import { imprimir } from '../../common/utils/imprimir'
import { EntidadCRUDType } from '../../modules/admin/entidades/types/entidadesCRUDTypes'
import { Programa } from '../../modules/admin/entidades/ui/programa/Programa'
import { convertBase64ToBlob } from '@/common/utils/images'

const Entidades: NextPage = () => {
  const [entidadesData, setEntidadesData] = useState<EntidadCRUDType[]>([])
  useState<Partial<EntidadCRUDType>>()
  const [loading, setLoading] = useState<boolean>(true)
  const [codigoEntidad, setCodigoEntidad] = useState<string | null>(null)
  const [verNrosPrograma, setVerNumerosPrograma] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const [errorEntidadesData, setErrorEntidadesData] = useState<any>()

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [filtroEntidad, setFiltroEntidad] = useState<string>('')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mostrarFiltroEntidades, setMostrarFiltroEntidades] = useState(false)

  const [mostrarAlertaSincronizar, setMostrarAlertaSincronizar] =
    useState<boolean>(false)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'logo', nombre: 'Logo' },
    { campo: 'nombre', nombre: 'Nombre' },
    { campo: 'sigla', nombre: 'Sigla' },
    { campo: 'codigoEntidad', nombre: 'Código Entidad' },
    { campo: 'direccion', nombre: 'Dirección' },
    { campo: 'nit', nombre: 'NIT' },
    { campo: 'telefono', nombre: 'Telefono' },
    { campo: 'correoElectronico', nombre: 'Correo Electrónico' },
    { campo: 'fuente', nombre: 'Fuente' },
    { campo: 'codigoFuente', nombre: 'Código Fuente' },
    { campo: 'organismo', nombre: 'Organismo' },
    { campo: 'codigoOrganismo', nombre: 'Código Organismo' },
  ]

  const cancelarMostrarAlertaSincronizar = () => {
    setMostrarAlertaSincronizar(false)
  }

  const aceptarMostrarAlertaSincronizar = async () => {
    setMostrarAlertaSincronizar(false)
    await sincronizarEntidadPeticion()
    await delay(500)
  }

  const contenidoDataGrid: Array<Array<ReactNode>> = entidadesData.map(
    (entidadData, indexEntidad) => [
      <Grid key={`${entidadData.id}-${indexEntidad}-logo`}>
        <Avatar
          sx={{
            translate: sm || xs ? '0 -0px' : '0px 0px',
            width: sm || xs ? '200px' : '150px',
            height: sm || xs ? '200px' : '150px',
            margin: sm || xs ? 'auto' : '0',
            fontSize: '3em',
            bgcolor: theme.palette.primary.main,
            border: `8px solid ${theme.palette.grey[200]}`,
          }}
          src={
            entidadData.logoBase64
              ? URL.createObjectURL(
                  convertBase64ToBlob(entidadData?.logoBase64)
                )
              : ''
          }
        >
          <Icono
            fontSize="large"
            sx={{
              color: theme.palette.getContrastText(theme.palette.primary.main),
            }}
          >
            apartment
          </Icono>
        </Avatar>
      </Grid>,
      <Typography
        key={`${entidadData.id}-${indexEntidad}-nombre`}
        variant={'subtitle2'}
      >
        {`${entidadData.nombre}`}
      </Typography>,

      <Typography
        key={`${entidadData.id}-${indexEntidad}-sigla`}
        variant={'subtitle2'}
      >
        {`${entidadData.sigla}`}
      </Typography>,
      <Typography
        key={`${entidadData.id}-${indexEntidad}-codigoEntidad`}
        variant={'subtitle2'}
      >{`${entidadData.codigoEntidad}`}</Typography>,

      <Typography
        key={`${entidadData.id}-${indexEntidad}-direccion`}
        variant={'subtitle2'}
      >
        {`${entidadData.direccion}`}
      </Typography>,
      <Typography
        key={`${entidadData.id}-${indexEntidad}-nit`}
        variant={'subtitle2'}
      >{`${entidadData.nit}`}</Typography>,

      <Typography
        key={`${entidadData.id}-${indexEntidad}-telefono`}
        variant={'subtitle2'}
      >{`${entidadData.telefono}`}</Typography>,

      <Typography
        key={`${entidadData.id}-${indexEntidad}-correoElectronico`}
        variant={'subtitle2'}
      >{`${entidadData.correoElectronico}`}</Typography>,

      <Typography
        key={`${entidadData.id}-${indexEntidad}-fuente`}
        variant={'subtitle2'}
      >{`${entidadData.fuente}`}</Typography>,

      <Typography
        key={`${entidadData.id}-${indexEntidad}-codigoFuente`}
        variant={'subtitle2'}
      >
        {`${entidadData.codigoFuente}`}
      </Typography>,

      <Typography
        key={`${entidadData.id}-${indexEntidad}-organismo`}
        variant={'subtitle2'}
      >{`${entidadData.organismo}`}</Typography>,

      <Typography
        key={`${entidadData.id}-${indexEntidad}-codigoOrganismo`}
        variant={'subtitle2'}
      >{`${entidadData.codigoOrganismo}`}</Typography>,
    ]
  )

  imprimir('grilla grid', contenidoDataGrid)
  imprimir('entidadesData grid', entidadesData)

  const acciones: Array<ReactNode> = [
    permisos.update && (
      <IconoTooltip
        id={'NroPrograma'}
        titulo={'Nro Programa'}
        key={`accionActualizarEntidad`}
        accion={() => {
          verProgramas()
        }}
        icono={'table_view'}
        name={'Numeros de Programa'}
      />
    ),
    <IconoTooltip
      id={'actualizarEntidad'}
      titulo={'Sincronizar entidad'}
      key={`accionActualizarEntidad`}
      accion={() => {
        setMostrarAlertaSincronizar(true)
      }}
      icono={'cloud_sync'}
      name={'Actualizar lista de entidades'}
    />,
  ]

  const verProgramas = () => {
    setCodigoEntidad(entidadesData[0].id)
    setVerNumerosPrograma(true)
  }
  const cerrarProgramas = () => {
    setCodigoEntidad(null)
    setVerNumerosPrograma(false)
  }
  const obtenerEntidadesPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/entidades`,
      })
      setEntidadesData(respuesta.datos)
      setErrorEntidadesData(null)
    } catch (e) {
      imprimir(`Error al obtener entidades`, e)
      setErrorEntidadesData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const sincronizarEntidadPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/entidades/sincronizar`,
      })
      await obtenerEntidadesPeticion()
      Alerta({ mensaje: InterpreteMensajes(respuesta), variant: 'success' })
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) obtenerEntidadesPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, filtroEntidad])

  useEffect(() => {
    if (!mostrarFiltroEntidades) {
      setFiltroEntidad('')
    }
  }, [mostrarFiltroEntidades])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaSincronizar}
        titulo="Confirmar acción"
        texto="¿Está seguro que desea realizar la sincronización de los datos de la entidad con el sistema Wara?"
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={cancelarMostrarAlertaSincronizar}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            onClick={async () => await aceptarMostrarAlertaSincronizar()}
          >
            Si, sincronizar
          </Button>
        </Grid>
      </AlertDialog>
      <LayoutUser>
        <CustomDialog
          isOpen={verNrosPrograma}
          handleClose={cerrarProgramas}
          title={`Entidades - ${siteName()}`}
          noTitle
        >
          {codigoEntidad && (
            <Programa
              codigoEntidad={codigoEntidad}
              cerrarCarDerecha={cerrarProgramas}
            />
          )}
        </CustomDialog>

        <Grid container direction={'row'} spacing={0}>
          <CustomDataGrid
            titulo={'Entidad'}
            error={!!errorEntidadesData}
            cargando={loading}
            acciones={acciones}
            columnas={columnas}
            contenidoDataGrid={contenidoDataGrid}
          />
        </Grid>
      </LayoutUser>
    </>
  )
}
export default Entidades
