import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Grid,
  Link,
  Typography,
} from '@mui/material'
import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { LayoutUser } from '../common/components/layouts'
import { siteName } from '../common/utils'
import { useEffect, useState } from 'react'

export interface RespuestaAprobacionCDType {
  estado: boolean
  severity: 'warning' | 'success'
  mensaje: string | undefined
  linkVerificacionUnico: string | undefined
}

const AprobacionCiudadania: NextPage = () => {
  const router = useRouter()
  const [respuestaAprobacion, setRespuestaAprobacion] =
    useState<RespuestaAprobacionCDType>({
      estado: false,
      severity: 'warning',
      mensaje: '',
      linkVerificacionUnico: '',
    })
  useEffect(() => {
    if (router.isReady) {
      const respuestaCiudadania = router.query
      const estado = respuestaCiudadania?.estado === 'true' ? true : false
      const mensaje = estado
        ? `La aprobación del documento con Ciudadania Digital se ha realizado exitosamente.`
        : `La aprobación del documento con Ciudadania Digital ha sido rechazada.`
      setRespuestaAprobacion({
        estado: estado,
        severity: !estado ? 'warning' : 'success',
        mensaje: mensaje,
        linkVerificacionUnico:
          respuestaCiudadania.linkVerificacionUnico?.toString(),
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady])
  return (
    <LayoutUser title={`Aprobación con Ciudadanía Digital - ${siteName()}`}>
      <Box
        display={'flex'}
        justifyContent={'center'}
        alignItems={'center'}
        flexDirection={'column'}
        sx={{ minHeight: 1 }}
      >
        <Grid
          container
          justifyContent="center"
          alignItems="center"
          flexDirection="column"
          display="flex"
        >
          <Grid style={{ marginTop: 10, marginBottom: 10 }} item>
            <Alert severity={respuestaAprobacion.severity}>
              <AlertTitle>
                <Typography variant="subtitle2">
                  {respuestaAprobacion.mensaje}
                </Typography>
                <Typography variant="subtitle2" gutterBottom>
                  {respuestaAprobacion.estado && (
                    <Link
                      sx={{ my: 5 }}
                      href={`${respuestaAprobacion.linkVerificacionUnico}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Verificar aprobación.
                    </Link>
                  )}
                </Typography>
              </AlertTitle>
            </Alert>
          </Grid>
          <Grid
            style={{ marginTop: 5 }}
            item
            justifyContent="center"
            alignItems="center"
          >
            <Link href="/admin/reportes/refrigerio" rel="noreferrer">
              <Button variant="contained">Ir a la bandeja de reportes</Button>
            </Link>
          </Grid>
        </Grid>
      </Box>
    </LayoutUser>
  )
}
export default AprobacionCiudadania
