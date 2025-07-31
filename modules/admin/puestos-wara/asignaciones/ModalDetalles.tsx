import { puestoType } from '@/common/components/ui/baseTree/base-tree-types'
import { convertBase64ToBlob } from '@/common/utils/images'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  DialogContent,
  Grid,
  Paper,
  Typography,
} from '@mui/material'
import { AsignacionCRUDType } from './types'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
interface CardAsignacionProps {
  puesto: puestoType | undefined | null
  accionCancelar: () => void
}

export const CardAsignacion = ({
  puesto,
  accionCancelar,
}: CardAsignacionProps) => {
  function getAsignacion(
    asignacion: AsignacionCRUDType | string
  ): AsignacionCRUDType {
    if (typeof asignacion === 'string') {
      return {
        funcionario: {
          idUsuario: '',
          nombres: 'ACEFALO',
          primerApellido: '',
          segundoApellido: '',
          nroDocumento: 'SIN DOCUMENTO',
          telefono: 'SIN TELEFONO',
          correo: 'SIN CORREO',
          foto: undefined,
        },
        id: '',
        nroItem: 0,
        tipoAsignacion: 'SIN ASIGNACION',
        asignacion: 'SIN ASIGNACION',
        estado: '-',
        fechaInicio: null,
        fechaFin: null,
        rol: null,
      }
    }

    return {
      funcionario: {
        idUsuario: asignacion?.funcionario?.idUsuario || '',
        nombres: asignacion?.funcionario?.nombres || '-',
        primerApellido: asignacion?.funcionario?.primerApellido || '',
        segundoApellido: asignacion?.funcionario?.segundoApellido || '',
        nroDocumento: asignacion?.funcionario?.nroDocumento || '-',
        telefono: asignacion?.funcionario?.telefono || '-',
        correo: asignacion?.funcionario?.correo || '',
        foto: asignacion?.funcionario?.foto || undefined,
      },
      id: asignacion.id || '-',
      nroItem: asignacion.nroItem || 0,
      tipoAsignacion: asignacion.tipoAsignacion || '-',
      asignacion: asignacion.asignacion || '-',
      estado: asignacion.estado || '-',
      fechaInicio: asignacion.fechaInicio,
      fechaFin: asignacion.fechaFin,
      rol: asignacion.rol,
    }
  }

  const asignacion = getAsignacion(puesto?.asignacion ?? '')

  const datosAsignacion: AsignacionCRUDType = asignacion
  return (
    <>
      <DialogContent dividers sx={{ p: '0', px: 4 }}>
        <Card>
          <Paper>
            <CardContent sx={{ p: '0' }}>
              <Grid
                container
                direction="column"
                spacing={{ xs: 2, sm: 1, md: 2 }}
              >
                <Grid item xl={6} md={6} xs={12}>
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      transition: 'all 0.1s ease-out !important',
                    }}
                  >
                    <Grid
                      container
                      display={'flex'}
                      direction={'column'}
                      alignItems={'center'}
                      paddingY={2}
                      spacing={1.5}
                    >
                      <Grid item>
                        <Avatar
                          sx={{ width: '150px', height: '150px' }}
                          src={
                            datosAsignacion.funcionario.foto
                              ? URL.createObjectURL(
                                  convertBase64ToBlob(
                                    datosAsignacion.funcionario.foto
                                  )
                                )
                              : ''
                          }
                        />
                      </Grid>

                      <Grid
                        item
                        display={'flex'}
                        direction={'column'}
                        alignItems={'center'}
                      >
                        <Typography variant={'subtitle2'}>
                          {LibreriaCadena.concatenarElementos(
                            [
                              `${datosAsignacion.funcionario.nombres}
                              ${datosAsignacion.funcionario.primerApellido}
                              ${datosAsignacion.funcionario.segundoApellido}`,
                            ],
                            true
                          )}
                        </Typography>
                        <Typography
                          variant="subtitle2"
                          color={'text.secondary'}
                        >
                          {` CI: ${datosAsignacion.funcionario.nroDocumento} TEL: ${datosAsignacion.funcionario.telefono}`}
                        </Typography>
                        <Typography variant={'subtitle2'} color={'teal'}>
                          {puesto?.nombre ?? ''}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </Grid>
                <Grid
                  item
                  xl={6}
                  md={6}
                  xs={12}
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderTop: '1px solid gray',
                  }}
                >
                  <Grid
                    container
                    direction={'row'}
                    sx={{
                      justifyContent: {
                        md: 'space-around',
                        sx: 'space-between',
                      },
                    }}
                    spacing={2}
                  >
                    <Grid item justifyContent="space-between">
                      <Typography
                        variant={'subtitle2'}
                        color={'text.secondary'}
                      >
                        Rol
                      </Typography>
                      <Typography variant={'subtitle2'}>
                        {LibreriaCadena.reemplazarGuionBajoPorEspacio(
                          datosAsignacion.rol?.rol ?? 'Usuario'
                        )}
                      </Typography>
                    </Grid>
                    <Grid item justifyContent="space-between">
                      <Typography
                        variant={'subtitle2'}
                        color={'text.secondary'}
                      >
                        Nro. de ítem
                      </Typography>
                      <Typography variant={'subtitle2'}>
                        {datosAsignacion.nroItem}
                      </Typography>
                    </Grid>
                    <Grid item justifyContent="space-between">
                      <Typography
                        variant={'subtitle2'}
                        color={'text.secondary'}
                      >
                        Asignación
                      </Typography>
                      <Typography variant={'subtitle2'}>
                        {datosAsignacion.asignacion}
                      </Typography>
                    </Grid>
                    {datosAsignacion.fechaInicio &&
                      datosAsignacion.fechaFin && (
                        <>
                          <Grid item>
                            <Grid container direction={'column'}>
                              <Typography
                                variant={'subtitle2'}
                                color={'text.secondary'}
                              >{`Tiempo de ${datosAsignacion.asignacion.toLocaleLowerCase()}`}</Typography>
                              <Grid item justifyContent="space-between">
                                <Typography variant={'subtitle2'}>
                                  {`${LibreriaFechas.formatearDDMMYYYY(
                                    datosAsignacion.fechaInicio
                                  )} - ${LibreriaFechas.formatearDDMMYYYY(
                                    datosAsignacion.fechaFin
                                  )}`}
                                </Typography>
                              </Grid>
                            </Grid>
                          </Grid>
                        </>
                      )}
                  </Grid>
                </Grid>
              </Grid>
            </CardContent>
          </Paper>
        </Card>
      </DialogContent>
      <CustomDialogActions>
        <Button variant={'outlined'} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
