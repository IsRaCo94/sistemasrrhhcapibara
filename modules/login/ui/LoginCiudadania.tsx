import { Constantes } from '@/config'
import { useThemeContext } from '@/context/ui/ThemeContext'
import { Grid, Link, Typography } from '@mui/material'
import Image from 'next/image'
import { BotonCiudadania } from './BotonCiudadania'
import { useAuth } from '@/context/auth'

const LoginCiudadania = () => {
  const { progresoLogin } = useAuth()
  const { themeMode } = useThemeContext()
  return (
    <Grid
      container
      direction="column"
      textAlign={'center'}
      spacing={{
        xs: 1,
        sm: 2,
      }}
    >
      <Grid item sx={{ mx: 5 }}>
        <Image
          src={`${Constantes.sitePath}/cd3-logo-light.svg`}
          alt={`${Constantes.siteName}`}
          width={75}
          height={113}
          priority
        />
      </Grid>
      <Grid item container>
        <Grid width={'100%'} paddingX={{ xs: 6, md: 14 }}>
          <BotonCiudadania
            disabled={progresoLogin}
            fullWidth
            altText={'Ingresar con Ciudadanía Digital'}
            accion={() => {
              window.location.href = `${Constantes.baseUrl}/ciudadania-auth`
            }}
            forzarColor="#2B3486"
          >
            <Typography variant="subtitle2" color={'#fff'}>
              Ingresar
            </Typography>
          </BotonCiudadania>
        </Grid>
        <Grid item container>
          <Grid
            container
            justifyContent="center"
            alignItems="center"
            sx={{ height: '100%', mt: 1 }}
          >
            <Link
              href={`${Constantes.ciudadaniaDigitalRecuperarContrasena}`}
              target="_blank"
              rel="noreferrer"
              sx={{
                color: themeMode == 'light' ? '#2B3486' : '#B3C5FF',
                textDecorationColor:
                  themeMode == 'light'
                    ? 'rgb(43, 52, 134, 0.5)'
                    : 'rgb(179, 197, 255, 0.5)',
                '&:hover': {
                  textDecorationColor:
                    themeMode == 'light' ? '#2B3486' : '#B3C5FF',
                },
              }}
            >
              <Typography
                style={{ marginTop: 4 }}
                variant="subtitle2"
                color={'#2B3486'}
              >
                ¿Olvidaste tu contraseña?
              </Typography>
            </Link>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  )
}
export default LoginCiudadania
