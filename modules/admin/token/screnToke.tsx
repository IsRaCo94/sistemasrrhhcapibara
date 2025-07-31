import {
  Card,
  Grid,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useForm } from 'react-hook-form'
import {
  FormInputDropdown,
  FormInputText,
} from '../../../common/components/ui/form'
import { RolType } from '../usuarios/types/usuariosCRUDTypes'
import { useRef, useState } from 'react'
import { Constantes, CriteriosToken } from '../../../config'
import { useAlerts, useSession } from '../../../common/hooks'
import { delay, InterpreteMensajes } from '../../../common/utils'
import { IconoTooltip } from '../../../common/components/ui'
import { LoadingButton } from '@mui/lab'
import VpnKeyIcon from '@mui/icons-material/VpnKey'

interface CrearTokenTipe {
  criterio?: any
  cantidad?: string | number
  idrol?: string | number
}

interface ScreenTokenProps {
  arroyRoles: RolType[]
}

export const ScreenToken = ({ arroyRoles }: ScreenTokenProps) => {
  const textoRef = useRef<HTMLSpanElement>(null)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(false)

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const criterios = [
    { key: 1, value: CriteriosToken.DIAS, label: 'Dias' },
    { key: 2, value: CriteriosToken.MES, label: 'Meses' },
    { key: 3, value: CriteriosToken.AÑOS, label: 'Años' },
  ]
  const { handleSubmit, control, watch } = useForm<CrearTokenTipe>({
    defaultValues: {
      criterio: undefined,
      cantidad: undefined,
      idrol: undefined,
    },
  })
  const generarToken = async (data: CrearTokenTipe) => {
    if (
      data.cantidad &&
      !isNaN(data.cantidad as number) &&
      data.idrol &&
      !isNaN(data.idrol as number)
    ) {
      data.cantidad = parseInt(data.cantidad as string)
      data.idrol = parseInt(data.idrol as string)
    }
    setLoading(true)
    await delay(2000)
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/generar-token-rol`,
        tipo: 'POST',
        body: data,
      })
      if (respuesta.access_token.access_token) {
        setToken(respuesta.access_token.access_token)
      }
      setLoading(false)
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      setLoading(false)
      throw e
    }
  }
  const copiartToken = () => {
    if (textoRef.current && token) {
      const texto = textoRef.current.innerText
      const tempTextArea = document.createElement('textarea')
      tempTextArea.value = texto
      document.body.appendChild(tempTextArea)
      tempTextArea.select()
      document.execCommand('copy')
      document.body.removeChild(tempTextArea)

      Alerta({ mensaje: `Token copiado al portapapeles.`, variant: 'success' })
    }
  }
  return (
    <Grid container direction="row" justifyContent="center" alignItems="center">
      <Grid item xs={12}>
        <Typography fontWeight={500} variant="h5" sx={{ mb: 3 }}>
          Generación de Token
        </Typography>
      </Grid>
      <Grid item xs={12}>
        <Card
          sx={{
            borderRadius: sm || xs ? 0 : 5,
            px: sm || xs ? 0 : 2,
            pt: 1,
            pb: 5,
            width: '100%',
          }}
        >
          <form onSubmit={handleSubmit(generarToken)}>
            <Grid
              container
              direction="row"
              justifyContent="center"
              alignItems="center"
              spacing={xs ? 0 : 2}
              sx={{ mt: 1, ml: xs ? 0 : 3 }}
            >
              <Grid item xs={9} md={3} lg={3} sm={3}>
                <FormInputDropdown
                  id="criterio"
                  name="criterio"
                  control={control}
                  label="Criterio"
                  options={criterios}
                  rules={{ required: 'este campo es requerido' }}
                />
              </Grid>
              <Grid item xs={9} md={3} lg={3} sm={3}>
                <FormInputText
                  id="cantidad"
                  name="cantidad"
                  control={control}
                  label="Cantidad"
                  disabled={watch('criterio') ? false : true}
                  rules={{
                    required: 'este campo es requerido',
                    validate: (value) => {
                      const regex = /^[0-9]+$/
                      if (!regex.test(value)) {
                        return 'el valor tiene que se un numero.'
                      }
                      const cantidad = parseInt(value)
                      if (
                        watch('criterio') === CriteriosToken.DIAS &&
                        (cantidad > 365 || cantidad < 1)
                      ) {
                        return 'la cantidad de dias tiene que ser de 1 a 365'
                      }
                      if (
                        watch('criterio') === CriteriosToken.MES &&
                        (cantidad > 12 || cantidad < 1)
                      ) {
                        return 'la cantidad de meses tiene que ser de 1 a 12'
                      }
                      if (
                        watch('criterio') === CriteriosToken.AÑOS &&
                        cantidad !== 1
                      ) {
                        return 'la cantidad de años tiene que ser 1'
                      }
                    },
                  }}
                />
              </Grid>
              <Grid item xs={9} md={3} lg={3} sm={3}>
                <FormInputDropdown
                  id="rol"
                  name="idrol"
                  control={control}
                  label="Rol"
                  options={arroyRoles.map((rol) => {
                    return {
                      key: rol.id,
                      value: rol.id,
                      label: rol.rol,
                    }
                  })}
                  rules={{ required: 'este campo es requerido' }}
                />
              </Grid>

              <Grid item xs={12} md={3} sx={{ ml: xs ? 5 : 0 }}>
                <LoadingButton
                  loading={loading}
                  loadingPosition="start"
                  variant="contained"
                  type="submit"
                  sx={{ mt: 4 }}
                  startIcon={<VpnKeyIcon />}
                >
                  {loading ? 'Generando Token... ' : 'Generar Token'}
                </LoadingButton>
              </Grid>
            </Grid>

            <Grid
              container
              spacing={xs ? 1 : 2}
              justifyContent="center"
              alignItems="center"
              sx={{ mt: 0.5, ml: 3 }}
            >
              <Grid item xs={9}>
                <ListItemText
                  sx={{
                    p: 2,
                    border: '0.5px solid',
                    borderColor: token ? '#c4c4c4' : 'divider',
                    borderRadius: 1,
                  }}
                  primary={
                    <Typography
                      color={!token ? 'text.secondary' : 'text.primary'}
                      sx={{ pb: 1, fontWeight: 'bold' }}
                    >
                      Token:
                    </Typography>
                  }
                  secondary={
                    !token ? (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        style={{ wordBreak: 'break-word' }}
                      >
                        genere un token JWT. Ejemplo:{' '}
                        eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                      </Typography>
                    ) : (
                      <Typography
                        variant="body1"
                        style={{ wordWrap: 'break-word' }}
                        ref={textoRef}
                      >
                        {token}
                      </Typography>
                    )
                  }
                />
              </Grid>
              <Grid item xs={3}>
                <IconoTooltip
                  id="copiar"
                  fontSize="large"
                  name="copiar"
                  titulo="Copiar Token"
                  icono="copy_all"
                  desactivado={!token}
                  accion={() => {
                    copiartToken()
                  }}
                />
              </Grid>
            </Grid>
          </form>
        </Card>
      </Grid>
    </Grid>
  )
}
