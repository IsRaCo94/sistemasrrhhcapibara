import { ReactNode, useEffect, useState } from 'react'
import {
  Constantes,
  GrupoParametricasFichaPersonal,
} from '../../../../../config'
import { useAlerts, useSession } from '../../../../../common/hooks'
import { useAuth } from '../../../../../context/auth'
import { ParametroCRUDType } from '../../../parametros/types/parametrosCRUDTypes'
import { ColumnaType } from '../../../../../common/types'
import {
  Box,
  Divider,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { imprimir } from '../../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../../common/utils'
import { IconoTooltip } from '../../../../../common/components/ui'
import { IconoBoton } from '../../../../../common/components/ui/botones/IconoBoton'
import { CustomDataTableCard } from '../../../../../common/components/ui/CustomDataTableCard'
import { FormPrograma } from './formPrograma'

interface ProgramaProps {
  codigoEntidad?: string
  cerrarCarDerecha: () => void
}
export const Programa = ({
  codigoEntidad,
  cerrarCarDerecha,
}: ProgramaProps) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { estaAutenticado } = useAuth()
  const [loading, setLoading] = useState<boolean>(false)
  const [editPrograma, setEditPrograma] = useState<ParametroCRUDType | null>(
    null
  )
  const [programasData, setProgramasData] = useState<ParametroCRUDType[]>([])
  const [verFormPrograma, setVerFormPrograma] = useState<boolean>(false)
  const columnasPrograma: Array<ColumnaType> = [
    { campo: 'codigo', nombre: 'Codigo' },
    { campo: 'nombre', nombre: 'Nombre' },
    { campo: 'grupo', nombre: 'Grupo' },
    { campo: 'descripcion', nombre: 'Descripción' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const accionesPrograma: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarEntidad'}
      titulo={'Actualizar'}
      key={`accionActualizarEntidad`}
      accion={async () => {
        await obtenerProgramasParametricasPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de entidades'}
    />,
    <IconoBoton
      key={'crearPrograma'}
      id={'crearPrograma'}
      texto={'Nuevo'}
      descripcion={'Nuevo Programa'}
      accion={() => {
        nuevoPrograma()
      }}
      variante={xs ? 'icono' : 'boton'}
      icono={'add'}
    />,
  ]
  const contenidoTableProgramas: Array<Array<ReactNode>> = programasData.map(
    (programaData, indexPrograma) => [
      <Typography
        key={`${programaData.id}-${indexPrograma}-codigoEntidad`}
        variant={'subtitle2'}
      >{`${programaData.codigo}`}</Typography>,

      <Typography
        key={`${programaData.id}-${indexPrograma}-nombre`}
        variant={'subtitle2'}
      >
        {`${programaData.nombre}`}
      </Typography>,

      <Typography
        key={`${programaData.id}-${indexPrograma}-nit`}
        variant={'subtitle2'}
      >{`${programaData.grupo}`}</Typography>,

      <Typography
        key={`${programaData.id}-${indexPrograma}-direccion`}
        variant={'subtitle2'}
      >
        {`${programaData.descripcion}`}
      </Typography>,
      <Grid key={`${programaData.id}-${indexPrograma}-accion`}>
        <IconoTooltip
          id={'editarPrograma'}
          name={'editPrograma'}
          titulo={'Editar'}
          color={'success'}
          accion={() => {
            imprimir(`Editaremos`, programaData)
            editar(programaData)
          }}
          icono={'edit'}
        />
      </Grid>,
    ]
  )

  const nuevoPrograma = () => {
    setEditPrograma(null)
    setVerFormPrograma(true)
  }

  const editar = (programaData: ParametroCRUDType) => {
    setEditPrograma(programaData)
    setVerFormPrograma(true)
  }

  const obtenerProgramasParametricasPeticion = async () => {
    if (!codigoEntidad) return

    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GrupoParametricasFichaPersonal.NRO_PROGRAMA}/listado`,
      })
      setProgramasData(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener nro programa`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  const accionGuardar = async () => {
    setEditPrograma(null)
    setVerFormPrograma(false)
    await obtenerProgramasParametricasPeticion()
  }
  const accionCancelar = () => {
    setEditPrograma(null)
    setVerFormPrograma(false)
  }
  useEffect(() => {
    if (codigoEntidad && estaAutenticado) {
      obtenerProgramasParametricasPeticion()
        .then(() => {})
        .finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <Grid container p={2}>
      <Grid
        item
        xs={12}
        display={'flex'}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Typography
          variant="subtitle2"
          sx={{ mt: 2 }}
          fontWeight={600}
          fontSize={20}
        >
          Programas
        </Typography>
        <Box sx={{ mr: 2, mt: 1 }}>
          <IconoTooltip
            id={'CerrarNroPrograma'}
            titulo={'Cerrar'}
            key={`cerrar`}
            accion={() => {
              cerrarCarDerecha()
            }}
            icono={'close'}
            name={'close'}
          />
        </Box>
      </Grid>
      {codigoEntidad && verFormPrograma && (
        <Grid container item xs={12} sx={{ mb: 3 }}>
          <FormPrograma
            programa={editPrograma ? editPrograma : undefined}
            accionGuardar={accionGuardar}
            accionCancelar={accionCancelar}
            titulo={`${editPrograma ? 'Editar' : 'Nuevo'} Programa`}
          />
          <Grid item xs={12} sx={{ mt: 3 }}>
            <Divider />
          </Grid>
        </Grid>
      )}
      <Grid item xs={12} sx={{ mr: 1 }}>
        <CustomDataTableCard
          cargando={loading}
          acciones={accionesPrograma}
          columnas={columnasPrograma}
          contenidoTabla={contenidoTableProgramas}
          card={true}
        />
      </Grid>
    </Grid>
  )
}
