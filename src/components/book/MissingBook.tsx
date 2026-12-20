import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined'
import { Box, Paper, Typography } from '@mui/material'

export const MissingBook = () => (
  <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', p: 2 }}>
    <Paper elevation={4} sx={{ p: { xs: 3, sm: 5 }, maxWidth: 520, textAlign: 'center' }}>
      <AutoStoriesOutlinedIcon sx={{ fontSize: 60, color: 'primary.main', opacity: 0.55 }} />
      <Typography variant="h5" component="h2" sx={{ mt: 1 }}>
        This tome has not been bound yet
      </Typography>
    </Paper>
  </Box>
)
