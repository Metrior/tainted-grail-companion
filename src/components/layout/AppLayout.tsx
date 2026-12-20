import { Box } from '@mui/material'
import { Outlet } from 'react-router'
import { AppHeader } from './AppHeader'

export const AppLayout = () => (
  <Box sx={{ height: '100dvh', display: 'flex', flexDirection: 'column' }}>
    <AppHeader />
    <Box component="main" sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <Outlet />
    </Box>
  </Box>
)
