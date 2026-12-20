import { Alert, Box, Container, Grid, Stack, Typography } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import { useLocation } from 'react-router'
import { CAMPAIGNS } from '../campaigns'
import { CampaignCard } from '../components/home/CampaignCard'
import type { BlockedNavigationState } from '../components/layout/RequireCampaign'
import { useCampaign } from '../state/useCampaign'
import { DISPLAY_FONT, HEADING_FONT, PAPER } from '../theme'

const PAGE_NAMES: Record<string, string> = {
  '/map': 'the map',
  '/journal': 'the expedition journal',
  '/characters': 'the character stories',
}

const coverArrival = keyframes`
  from {
    opacity: 0;
    transform: rotate(-6deg) scale(0.94);
    filter: sepia(0.8) brightness(0.7);
  }
  to {
    opacity: 1;
    transform: rotate(-2.5deg);
    filter: none;
  }
`

const Fleuron = () => (
  <Stack direction="row" spacing={2} aria-hidden sx={{ alignItems: 'center', my: { xs: 4, md: 5 }, color: PAPER.edge }}>
    <Box sx={{ flex: 1, height: '1px', background: `linear-gradient(90deg, transparent, ${PAPER.edge})` }} />
    <Typography sx={{ fontSize: '1.6rem', lineHeight: 1, color: PAPER.inkSoft }}>❦</Typography>
    <Box sx={{ flex: 1, height: '1px', background: `linear-gradient(90deg, ${PAPER.edge}, transparent)` }} />
  </Stack>
)

export const HomePage = () => {
  const { campaign: activeCampaign, selectCampaign } = useCampaign()
  const location = useLocation()
  const blockedFrom = (location.state as BlockedNavigationState | null)?.blockedFrom
  const heroCampaign = activeCampaign ?? CAMPAIGNS[0]

  return (
    <Box sx={{ flex: 1, overflowY: 'auto' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 6 } }}>
        {blockedFrom && !activeCampaign && (
          <Alert severity="warning" variant="outlined" sx={{ mb: 4, backgroundColor: 'rgba(246, 237, 214, 0.7)' }}>
            Choose a campaign before opening {PAGE_NAMES[blockedFrom] ?? 'that page'}.
          </Alert>
        )}

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 3, md: 6 }} sx={{ alignItems: 'center' }}>
          <Box
            key={heroCampaign.id}
            component="img"
            src={heroCampaign.cover}
            alt={`Tainted Grail: ${heroCampaign.title} cover`}
            sx={{
              animation: `${coverArrival} 0.7s cubic-bezier(0.2, 0.7, 0.3, 1) both`,
              width: { xs: 200, md: 260 },
              aspectRatio: '1',
              objectFit: 'cover',
              borderRadius: '4px',
              border: `8px solid ${PAPER.light}`,
              outline: `1px solid ${PAPER.edge}`,
              boxShadow: '0 18px 40px rgba(46, 26, 12, 0.45)',
              transform: 'rotate(-2.5deg)',
              flexShrink: 0,
            }}
          />
          <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
            <Typography variant="overline" color="text.secondary">
              A companion for the board game
            </Typography>
            <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '2.6rem', md: '3.75rem' }, lineHeight: 1 }}>
              Tainted Grail
            </Typography>
            <Typography
              sx={{ fontFamily: DISPLAY_FONT, fontStyle: 'italic', fontSize: { xs: '1.25rem', md: '1.5rem' }, color: 'text.secondary', mt: 1 }}
            >
              Expedition journal, map of Avalon and the stories of its wanderers
            </Typography>
            <Typography sx={{ mt: 2, maxWidth: 600, fontSize: '1.1rem' }}>
              Choose the campaign you are playing. The map, the journal and the character stories follow it, and the
              explored locations are kept separately for every campaign.
            </Typography>
          </Box>
        </Stack>

        <Fleuron />

        <Typography variant="h4" component="h2" sx={{ fontFamily: HEADING_FONT, mb: 3, textAlign: { xs: 'center', md: 'left' } }}>
          Choose your campaign
        </Typography>
        <Grid container spacing={3}>
          {CAMPAIGNS.map((campaign) => (
            <Grid key={campaign.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <CampaignCard
                campaign={campaign}
                isActive={activeCampaign?.id === campaign.id}
                onSelect={() => selectCampaign(campaign.id)}
              />
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  )
}
