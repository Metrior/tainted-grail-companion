import { CssBaseline } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { AppLayout } from './components/layout/AppLayout'
import { RequireCampaign } from './components/layout/RequireCampaign'
import { CharactersPage } from './pages/CharactersPage'
import { HomePage } from './pages/HomePage'
import { JournalPage } from './pages/JournalPage'
import { MapPage } from './pages/MapPage'
import { CampaignProvider } from './state/CampaignProvider'
import { theme } from './theme'

const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        element: <RequireCampaign />,
        children: [
          { path: 'map', element: <MapPage /> },
          { path: 'journal', element: <JournalPage /> },
          { path: 'characters', element: <CharactersPage /> },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
], { basename: ROUTER_BASENAME })

const App = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <CampaignProvider>
      <RouterProvider router={router} />
    </CampaignProvider>
  </ThemeProvider>
)

export default App
