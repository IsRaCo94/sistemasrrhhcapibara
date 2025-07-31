import {
  Alert,
  AlertTitle,
  Box,
  Checkbox,
  Grid,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import {
  CrearHorariosCRUDType,
  HoraCRUDType,
  TypeConfig,
} from '../types/CrearEditarHorarioType'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../common/utils'
import { Constantes } from '../../../../config'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { IconoTooltip } from '../../../../common/components/ui'
import { InfoTooltip } from '@/common/components/ui/InfoTooltip'
import { FormInputText } from '@/common/components/ui/form'
import { Control, UseFormSetValue } from 'react-hook-form'
export interface tablaHoraPeriodosType {
  //horasTrabajo: number
  esRefrigerioOriginal: boolean
  items: HoraCRUDType[]
  periodos: number | undefined
  control: Control<CrearHorariosCRUDType>
  setValueForm: UseFormSetValue<CrearHorariosCRUDType>
  guardar: (
    horas: HoraCRUDType[],
    periodos: number,
    esRefrigerio: boolean
  ) => void
}
export const TablaHorasPeriodos = ({
  esRefrigerioOriginal,
  items,
  periodos,
  control,
  setValueForm,
  guardar,
}: tablaHoraPeriodosType) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [config, setConfig] = useState<TypeConfig[]>([])
  const [desactivado, setDesactivado] = useState(false)
  const [esRefrigerio, setEsRefrigerio] =
    useState<boolean>(esRefrigerioOriginal)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [data, setData] = useState<HoraCRUDType[]>(items)
  const [elementos, setCantidadElementos] = useState(periodos ? periodos : 2)
  const emptyObject = {
    id: elementos + 1,
    horaEntrada: '08:30',
    entradaMaxima: '09:30',
    entradaMinima: '08:30',
    horaSalida: '12:30',
    salidaMaxima: '13:00',
    salidaMinima: '12:30',
    minutosTolerancia: '5',
    incluirMinutosTolerancia: true,
  }

  const obtenerConfigPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/configuracion-sistema/cantidad-maxima-periodos`,
      })
      setConfig(respuesta.datos?.filas)
    } catch (e) {
      imprimir(`Error al obtener configuraciones`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
    }
  }

  const handleInputChange = (values: string, id: any, field: string) => {
    let value = values
    value = values.replace(/[^0-9:]/g, (match) => {
      return /^[0-9:]$/.test(match) ? match : ''
    })
    const updatedData = data.map((row) => {
      if (row.id === id) {
        return {
          ...row,
          [field]: value,
        }
      }
      return row
    })
    setData(updatedData)
  }

  const handleInputChangeBoolean = (value: boolean, id: any, field: string) => {
    const updatedData = data.map((row) => {
      if (row.id === id) {
        return {
          ...row,
          [field]: value,
        }
      }
      return row
    })
    setData(updatedData)
  }

  const configCantidadPeridos: TypeConfig[] = config.filter(
    (Obj) => Obj.definicion === Constantes.cantidadPeriodos
  )
  let arrayDinamico: number[] = Array(elementos).fill(null)

  const eliminarElemento = async (i: number) => {
    arrayDinamico.splice(i, 1)
    setData(data.filter((item, index) => index !== i))
    setCantidadElementos(elementos - 1)
  }

  const aumentarCantidadElementos = async () => {
    setCantidadElementos(elementos + 1)
    const newId = elementos + 1
    const newData = data.map((item) => {
      const newItem = { ...item, id: item.id < newId ? item.id : item.id + 1 }
      return newItem
    })
    setData([...newData, emptyObject])
  }
  const saveItem = (
    data: HoraCRUDType[],
    elementos: number,
    esRefrigerio: boolean
  ) => {
    guardar(data, elementos, esRefrigerio)
  }

  useEffect(() => {
    obtenerConfigPeticion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    saveItem(data, elementos, esRefrigerio)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, elementos, esRefrigerio])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value
    if (!/^[0-9]\d*(\.\d+)?$/.test(inputValue)) {
      setError('(Formato Incorrecto) Solo admite números')
    } else if (inputValue.length > 3) {
      setError(
        '(Formato Incorrecto) Este campo solo admite números (3 dígitos)'
      )
    } else if (inputValue.length === 0) {
      setError('Este campo es requerido')
    } else {
      setError('')
    }
    setValue(inputValue)
  }

  const handleChecboxChange = (value: boolean) => {
    setEsRefrigerio(value)
    if (!value) {
      setValueForm('horasTrabajo', 0)
    }
  }

  const tablaPeriodos = arrayDinamico.map((_, index) => {
    return (
      <Grid
        key={index}
        container
        direction="column"
        sx={{ width: '100%', padding: '5px' }}
      >
        <Grid
          container
          direction="column"
          sx={{
            width: '100%',
            padding: '5px',
            border: '1px solid #c6c6c6ff',
            borderRadius: '5px',
          }}
        >
          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-between'}
          >
            <Typography
              variant={'subtitle2'}
              display="flex"
              flexDirection="row"
              alignItems={'center'}
              justifyContent={'space-between'}
            >
              <strong>
                Periodo Nro. {data !== undefined ? index + 1 : ''}
              </strong>
            </Typography>
            <Grid>
              {elementos > 1 ? (
                <IconoTooltip
                  color="primary"
                  id={'botonQuitarHorario'}
                  titulo={'Quitar periodo'}
                  key={'accionFiltrarUsuarioToggle'}
                  icono={'do_not_disturb_on'}
                  desactivado={desactivado}
                  name={'Agregar Horario'}
                  accion={() => {
                    if (elementos > 1) {
                      eliminarElemento(index)
                    } else {
                      setDesactivado(true)
                      Alerta({
                        mensaje: `No puedes tener menos de un periodo`,
                        variant: 'warning',
                      })
                    }
                  }}
                />
              ) : (
                <Box
                  sx={{
                    width: '30px',
                    height: '30px',
                  }}
                ></Box>
              )}
            </Grid>
          </Grid>

          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-between'}
          >
            <Typography variant={'subtitle2'}>Datos de entrada:</Typography>
          </Grid>
          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-around'}
          >
            <Grid
              item
              xs={12}
              md={4}
              display={'flex'}
              justifyContent={'center'}
            >
              <TextField
                value={data[index].entradaMinima}
                placeholder="23:59"
                type="hour"
                onChange={(e) =>
                  handleInputChange(
                    e.target.value.toString(),
                    data[index].id ?? '',
                    'entradaMinima'
                  )
                }
                error={
                  !LibreriaFechas.errorHorasMinimo(
                    data[index].horaEntrada,
                    data[index].entradaMinima
                  )
                }
                helperText={
                  !LibreriaFechas.errorHorasMinimo(
                    data[index].horaEntrada,
                    data[index].entradaMinima
                  )
                    ? 'Debe ser Menor o Igual a Hora Entrada'
                    : ''
                }
                sx={{
                  width: '160px',
                }}
                label="Entrada minima"
                variant="outlined"
                defaultValue={data[index].entradaMinima}
              />
            </Grid>
            <Grid
              item
              xs={12}
              md={4}
              display={'flex'}
              justifyContent={'center'}
            >
              <TextField
                value={data[index].horaEntrada}
                placeholder="23:59"
                type="hour"
                onChange={(e) =>
                  handleInputChange(
                    e.target.value.toString(),
                    data[index].id ?? '',
                    'horaEntrada'
                  )
                }
                error={
                  !LibreriaFechas.errorHoras(data[index].horaEntrada, '00:00')
                }
                helperText={
                  !LibreriaFechas.errorHoras(data[index].horaEntrada, '00:00')
                    ? 'Error de hora'
                    : ''
                }
                sx={{
                  width: '160px',
                }}
                label="Hora entrada"
                variant="outlined"
                defaultValue={data[index].horaEntrada}
              />
            </Grid>
            <Grid
              item
              xs={12}
              md={4}
              display={'flex'}
              justifyContent={'center'}
            >
              <TextField
                value={data[index].entradaMaxima}
                placeholder="23:59"
                type="hour"
                onChange={(e) =>
                  handleInputChange(
                    e.target.value.toString(),
                    data[index].id ?? '',
                    'entradaMaxima'
                  )
                }
                error={
                  !LibreriaFechas.errorHoras(
                    data[index].entradaMaxima,
                    data[index].horaEntrada
                  )
                }
                helperText={
                  !LibreriaFechas.errorHoras(
                    data[index].entradaMaxima,
                    data[index].horaEntrada
                  )
                    ? 'Debe ser Mayor a Hora Entrada'
                    : ''
                }
                sx={{
                  width: '160px',
                }}
                label="Entrada maxima"
                variant="outlined"
                defaultValue={data[index].entradaMaxima}
              />
            </Grid>
          </Grid>

          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-between'}
          >
            <Typography variant={'subtitle2'}>Datos de salida:</Typography>
          </Grid>

          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-around'}
          >
            <Grid
              item
              xs={12}
              md={4}
              display={'flex'}
              justifyContent={'center'}
            >
              <TextField
                value={data[index].salidaMinima}
                placeholder="23:59"
                type="hour"
                onChange={(e) =>
                  handleInputChange(
                    e.target.value.toString(),
                    data[index].id ?? '',
                    'salidaMinima'
                  )
                }
                error={
                  !LibreriaFechas.errorHorasMinimo(
                    data[index].horaSalida,
                    data[index].salidaMinima
                  )
                }
                helperText={
                  !LibreriaFechas.errorHorasMinimo(
                    data[index].horaSalida,
                    data[index].salidaMinima
                  )
                    ? 'Debe ser Menor o Igual a Hora Salida'
                    : ''
                }
                sx={{
                  width: '160px',
                }}
                label="Salida minima"
                variant="outlined"
                defaultValue={data[index].salidaMinima}
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={4}
              display={'flex'}
              justifyContent={'center'}
            >
              <TextField
                value={data[index].horaSalida}
                placeholder="23:59"
                type="hour"
                onChange={(e) =>
                  handleInputChange(
                    e.target.value.toString(),
                    data[index].id ?? '',
                    'horaSalida'
                  )
                }
                error={
                  !LibreriaFechas.errorHoras(
                    data[index].horaSalida,
                    data[index].horaEntrada
                  )
                }
                helperText={
                  !LibreriaFechas.errorHoras(
                    data[index].horaSalida,
                    data[index].horaEntrada
                  )
                    ? 'Debe ser Mayor a la Hora de Entrada'
                    : ''
                }
                sx={{
                  width: '160px',
                }}
                label="Hora salida"
                variant="outlined"
                defaultValue={data[index].horaSalida}
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={4}
              display={'flex'}
              justifyContent={'center'}
            >
              <TextField
                value={data[index].salidaMaxima}
                placeholder="23:59"
                type="hour"
                onChange={(e) =>
                  handleInputChange(
                    e.target.value.toString(),
                    data[index].id ?? '',
                    'salidaMaxima'
                  )
                }
                error={
                  !LibreriaFechas.errorHoras(
                    data[index].salidaMaxima,
                    data[index].horaSalida
                  )
                }
                helperText={
                  !LibreriaFechas.errorHoras(
                    data[index].salidaMaxima,
                    data[index].horaSalida
                  )
                    ? 'Debe ser Mayor a Hora Salida'
                    : ''
                }
                sx={{
                  width: '160px',
                }}
                label="Salida maxima"
                variant="outlined"
                defaultValue={data[index].salidaMaxima}
              />
            </Grid>
          </Grid>

          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-between'}
          >
            <Typography variant={'subtitle2'}>Datos de tolerancia:</Typography>
          </Grid>
          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-around'}
            alignItems={'center'}
          >
            <Grid item display="flex" flexDirection="row" alignItems={'center'}>
              <Typography variant={'subtitle2'}>Minutos tolerancia:</Typography>
              <TextField
                sx={{ maxWidth: '100px', margin: '6px' }}
                type="number"
                value={data[index] ? data[index].minutosTolerancia : value}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                  const inputValue = event.target.value
                  handleChange(event)
                  handleInputChange(
                    inputValue,
                    data[index] !== undefined ? data[index].id : '',
                    'minutosTolerancia'
                  )
                }}
                error={!!error}
                helperText={error}
              />
            </Grid>
            <Grid item display="flex" flexDirection="row" alignItems={'center'}>
              <Checkbox
                defaultChecked={data[index].incluirMinutosTolerancia}
                onChange={(e) =>
                  handleInputChangeBoolean(
                    e.target.checked,
                    data[index] !== undefined ? data[index].id : '',
                    'incluirMinTolerancia'
                  )
                }
              />
              <Typography variant={'subtitle2'}>
                Incluir minutos de tolerancia
              </Typography>
            </Grid>
          </Grid>
        </Grid>
        <Box sx={{ height: '10px', backgroundColor: 'transparent' }}></Box>
      </Grid>
    )
  })

  return (
    <>
      <Grid
        container
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          margin: '15px 0px 15px 0px',
        }}
      >
        <Alert
          severity="info"
          sx={{ width: '100%' }}
          action={
            <Grid item>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  margin: '0px 3.6px 0px 0px',
                }}
              >
                <IconoTooltip
                  id={'botonAdicionarPeriodo'}
                  icono={'add_circle'}
                  titulo={'Agregar Periodo'}
                  name={'Agregar Periodo'}
                  accion={() => {
                    if (
                      elementos <
                      parseInt(configCantidadPeridos[0].configuracionDefault)
                    ) {
                      aumentarCantidadElementos()
                      setDesactivado(false)
                    } else {
                      Alerta({
                        mensaje: `No puedes crear más de ${configCantidadPeridos[0].configuracionDefault} periodos`,
                        variant: 'warning',
                      })
                    }
                  }}
                />
              </Box>
            </Grid>
          }
        >
          <AlertTitle>
            <strong>Detalles de horario:</strong>
          </AlertTitle>
          <Grid
            container
            sx={{ width: '100%', position: 'relatve' }}
            display="flex"
            flexDirection="row"
            justifyContent={'space-between'}
            alignItems={'center'}
          >
            <Grid item>
              <Typography variant={'subtitle2'}>
                <strong>Cantidad de periodos:</strong> {elementos}
              </Typography>
              <Typography variant={'subtitle2'}>
                <strong>Total minutos tolerancia:</strong>{' '}
                {data
                  .map((total) => parseInt(total.minutosTolerancia))
                  .reduce((a, b) => a + b, 0)}
              </Typography>
            </Grid>
          </Grid>
        </Alert>
      </Grid>
      <Grid
        style={{
          overflowY: 'scroll',
          maxHeight: 450,
          minWidth: '101%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Grid
          container
          direction="column"
          sx={{ width: '100%', padding: '5px' }}
        >
          <Grid
            container
            direction="column"
            sx={{
              width: '100%',
              padding: '5px',
              border: '1px solid #c6c6c6ff',
              borderRadius: '5px',
            }}
          >
            <Grid
              container
              direction="row"
              sx={{ padding: '5px', xs: 12, md: 12 }}
              justifyContent={'space-between'}
            >
              <Typography
                variant={'subtitle2'}
                display="flex"
                flexDirection="row"
                alignItems={'center'}
                justifyContent={'space-between'}
              >
                <strong>Pago de Refrigerio</strong>
              </Typography>
            </Grid>
            <Grid
              container
              direction="row"
              sx={{ padding: '5px', xs: 12, md: 12 }}
              justifyContent={'space-between'}
            >
              <Grid
                container
                direction="row"
                sx={{ padding: '5px', xs: 12, md: 12 }}
                justifyContent={'space-around'}
                alignItems={'center'}
              >
                <Grid
                  item
                  display="flex"
                  flexDirection="row"
                  alignItems={'center'}
                >
                  <Checkbox
                    defaultChecked={esRefrigerio}
                    onChange={(e) => handleChecboxChange(e.target.checked)}
                  />
                  <Typography variant={'subtitle2'}>
                    Pago de Refrigerio
                  </Typography>
                </Grid>
                {esRefrigerio && (
                  <Grid
                    item
                    display="flex"
                    flexDirection="row"
                    sx={{ padding: '5px', xs: 12, md: 12 }}
                    justifyContent={'space-around'}
                    alignItems={'center'}
                  >
                    <Typography variant={'subtitle2'}>
                      Horas de trabajo:
                    </Typography>
                    <Grid item xs={4} md={4}>
                      <FormInputText
                        id={'horasTrabajo'}
                        control={control}
                        name="horasTrabajo"
                        label=""
                        disabled={!esRefrigerio}
                        type="number"
                        rules={{
                          required: 'Este campo es requerido',
                          maxLength: {
                            value: 2,
                            message: 'Máximo de 2 caracteres',
                          },
                          validate: (value) => {
                            if (Number(value) > 8) {
                              return 'Las horas de trabajo máximo es 8.'
                            }
                            if (Number(value) < 0) {
                              return 'No se aceptan horas negativas.'
                            }
                            if (esRefrigerio && Number(value) <= 0) {
                              return 'Debe especificar las horas de trabajo mínimo para refrigerio.'
                            }
                          },
                        }}
                      />
                    </Grid>
                    <Grid
                      item
                      display="flex"
                      flexDirection="row"
                      alignItems={'center'}
                    >
                      <InfoTooltip
                        texto={
                          'Es necesario especificar la cantidad mínima de horas de trabajo para recibir el pago del refrigerio.'
                        }
                      />
                    </Grid>
                  </Grid>
                )}
              </Grid>
            </Grid>
          </Grid>
          <Box sx={{ height: '10px', backgroundColor: 'transparent' }}></Box>
        </Grid>
        {tablaPeriodos}
      </Grid>
    </>
  )
}
