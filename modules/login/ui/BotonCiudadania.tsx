import { styled } from '@mui/system'
import { Button, ButtonProps } from '@mui/material'
import { FC, MouseEventHandler, PropsWithChildren } from 'react'
import { useThemeContext } from '../../../context/ui/ThemeContext'

export interface BotonCiudadaniaType {
  altText: string
  disabled?: boolean | undefined
  accion: MouseEventHandler<any> | undefined
  fullWidth?: boolean
  forzarColor?: string
}

interface ColorButtonProps extends ButtonProps {
  forzarColor?: string
}

const ColorButton = styled(({ ...props }: ColorButtonProps) => (
  <Button {...props} />
))<ColorButtonProps>(({ forzarColor }) => {
  const { themeMode } = useThemeContext()

  return {
    backgroundColor:
      forzarColor || (themeMode === 'light' ? '#2B3486' : '#B3C5FF'),
    '&:hover': {
      backgroundColor:
        forzarColor || (themeMode === 'light' ? '#404892' : '#8E9DCC'),
    },
  }
})

export const BotonCiudadania: FC<PropsWithChildren<BotonCiudadaniaType>> = ({
  accion,
  disabled,
  children,
  fullWidth,
  forzarColor,
}) => {
  return (
    <ColorButton
      type="button"
      size="small"
      sx={{ borderRadius: 4 }}
      variant="contained"
      fullWidth={fullWidth}
      style={{ textTransform: 'none' }}
      disabled={disabled}
      onClick={accion}
      forzarColor={forzarColor}
    >
      {children}
    </ColorButton>
  )
}
