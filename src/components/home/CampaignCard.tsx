import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import MapOutlinedIcon from '@mui/icons-material/MapOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import { Box, Button, Paper, Stack, Typography } from '@mui/material'
import { alpha, darken } from '@mui/material/styles'
import { Link } from 'react-router'
import type { Campaign } from '../../campaigns/types'
import { DISPLAY_FONT, PAPER } from '../../theme'
import { WaxSeal } from './WaxSeal'

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

interface CampaignCardProps {
  campaign: Campaign
  isActive: boolean
  onSelect: () => void
}

export const CampaignCard = ({ campaign, isActive, onSelect }: CampaignCardProps) => (
  <Paper
    elevation={isActive ? 10 : 3}
    sx={{
      position: 'relative',
      display: 'flex',
      height: '100%',
      overflow: 'hidden',
      borderRadius: '4px 10px 10px 4px',
      outline: isActive ? `2px solid ${PAPER.gold}` : 'none',
      outlineOffset: 3,
      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
      '&:hover': { transform: 'translateY(-4px)' },
    }}
  >
    <Box
      aria-hidden
      sx={{
        width: 22,
        flexShrink: 0,
        backgroundColor: campaign.accent,
        backgroundImage: [
          `linear-gradient(90deg, ${darken(campaign.accent, 0.45)}, ${campaign.accent} 45%, ${darken(campaign.accent, 0.3)})`,
          `repeating-linear-gradient(180deg, transparent 0 46px, ${alpha(PAPER.gold, 0.75)} 46px 48px, transparent 48px 54px, ${alpha(PAPER.gold, 0.75)} 54px 56px)`,
        ].join(', '),
        backgroundBlendMode: 'normal, screen',
        boxShadow: 'inset -3px 0 6px rgba(0, 0, 0, 0.35)',
      }}
    />
    <Stack spacing={1.5} sx={{ p: { xs: 2.5, sm: 3 }, flex: 1, minWidth: 0 }}>
      <Typography variant="overline" color="text.secondary" sx={{ pr: isActive ? 9 : 0 }}>
        {`${ROMAN_NUMERALS[campaign.order - 1] ?? campaign.order} · ${campaign.kind}`}
      </Typography>
      <Typography variant="h4" component="h3" sx={{ fontSize: { xs: '1.8rem', sm: '2rem' }, lineHeight: 1.1, pr: isActive ? 8 : 0 }}>
        {campaign.title}
      </Typography>
      <Typography sx={{ fontFamily: DISPLAY_FONT, fontStyle: 'italic', color: 'text.secondary', fontSize: '1.08rem' }}>
        {campaign.description}
      </Typography>
      <Box sx={{ flex: 1 }} />
      {isActive ? (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <Button variant="contained" component={Link} to="/map" startIcon={<MapOutlinedIcon />}>
            Map
          </Button>
          <Button variant="outlined" component={Link} to="/journal" startIcon={<MenuBookOutlinedIcon />}>
            Journal
          </Button>
          <Button variant="outlined" component={Link} to="/characters" startIcon={<GroupsOutlinedIcon />}>
            Characters
          </Button>
        </Stack>
      ) : (
        <Button variant="outlined" onClick={onSelect} endIcon={<ArrowForwardIcon />} sx={{ alignSelf: 'flex-start' }}>
          Begin this campaign
        </Button>
      )}
    </Stack>
    {isActive && (
      <Box sx={{ position: 'absolute', top: 10, right: 10, transform: 'rotate(-14deg)', pointerEvents: 'none' }}>
        <WaxSeal />
      </Box>
    )}
  </Paper>
)
