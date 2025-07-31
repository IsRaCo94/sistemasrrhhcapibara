import { FC, MouseEventHandler, ReactNode, useState } from 'react'
import { IconButton, IconPropsSizeOverrides, Tooltip } from '@mui/material'
import { Icono } from './Icono'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import InfoIcon from '@mui/icons-material/Info'
import { OverridableStringUnion } from '@mui/types'

interface Props {
  color?:
    | 'inherit'
    | 'action'
    | 'disabled'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
  titulo: string
  icono: ReactNode
  accion: MouseEventHandler<any> | undefined
  desactivado?: boolean
  name: string
  id: string
  overlayIcon?: 'nuevo' | 'total' | 'parcial'
  fontSize?: OverridableStringUnion<
    'inherit' | 'large' | 'medium' | 'small',
    IconPropsSizeOverrides
  >
}

export const IconoTooltip: FC<Props> = ({
  color = 'primary',
  icono,
  titulo,
  accion,
  desactivado = false,
  name,
  id,
  overlayIcon,
  fontSize = 'medium',
}) => {
  const [openTooltip, setOpenTooltip] = useState(false)

  const handleTooltipClose = () => {
    setOpenTooltip(false)
  }

  const handleTooltipOpen = () => {
    setOpenTooltip(true)
  }

  const getIconOverlay = () => {
    switch (overlayIcon) {
      case 'total':
        return <CheckCircleIcon color="primary" style={{ width: '15px' }} />
      case 'nuevo':
        return <CancelIcon color="error" style={{ width: '15px' }} />
      default:
        return <InfoIcon color="warning" style={{ width: '15px' }} />
    }
  }

  return (
    <Tooltip
      title={titulo}
      onClose={handleTooltipClose}
      open={openTooltip}
      onMouseOver={handleTooltipOpen}
    >
      <span>
        <IconButton
          id={id}
          name={name}
          disabled={desactivado}
          classes={{
            root: 'icon-button-root',
            disabled: 'icon-button-disabled',
          }}
          aria-label={titulo}
          onClick={(event) => {
            handleTooltipClose()
            if (accion) {
              accion(event)
            }
          }}
        >
          <Icono fontSize={fontSize} color={desactivado ? 'disabled' : color}>
            {' '}
            {icono}
          </Icono>
          {overlayIcon && (
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', top: -5, right: -3 }}>
                {getIconOverlay()}
              </div>
            </div>
          )}
        </IconButton>
      </span>
    </Tooltip>
  )
}
