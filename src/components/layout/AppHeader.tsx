import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined'
import CastleOutlinedIcon from '@mui/icons-material/CastleOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import MapOutlinedIcon from '@mui/icons-material/MapOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import { AppBar, Box, Button, Chip, Stack, Toolbar, Tooltip, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { useCampaign } from '../../state/useCampaign'
import { HEADING_FONT, PAPER, PAPER_TEXTURE } from '../../theme'
import { assetUrl } from '../../utils/assetUrl'

interface NavItem {
  to: string
  label: string
  icon: ReactNode
  needsCampaign: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: <CastleOutlinedIcon />, needsCampaign: false },
  { to: '/map', label: 'Map', icon: <MapOutlinedIcon />, needsCampaign: true },
  { to: '/journal', label: 'Journal', icon: <MenuBookOutlinedIcon />, needsCampaign: true },
  { to: '/characters', label: 'Characters', icon: <GroupsOutlinedIcon />, needsCampaign: true },
]

const NavButton = ({ item, disabled }: { item: NavItem; disabled: boolean }) => {
  const button = (
    <Button
      component={NavLink}
      to={item.to}
      end={item.to === '/'}
      disabled={disabled}
      startIcon={item.icon}
      sx={{
        color: alpha(PAPER.light, 0.82),
        px: { xs: 1.25, sm: 1.75 },
        minWidth: 0,
        borderRadius: 999,
        '& .MuiButton-startIcon': { mr: { xs: 0, sm: 1 }, ml: { xs: 0, sm: -0.5 } },
        '&:hover': { backgroundColor: alpha(PAPER.gold, 0.16), color: PAPER.light },
        '&.active': {
          color: PAPER.light,
          backgroundColor: alpha(PAPER.gold, 0.22),
          boxShadow: `inset 0 0 0 1px ${alpha(PAPER.gold, 0.55)}`,
        },
        '&.Mui-disabled': { color: alpha(PAPER.light, 0.32) },
      }}
    >
      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
        {item.label}
      </Box>
    </Button>
  )

  if (!disabled) return button
  return (
    <Tooltip title="Choose a campaign first" arrow>
      <span>{button}</span>
    </Tooltip>
  )
}

export const AppHeader = () => {
  const { campaign } = useCampaign()

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        color: PAPER.light,
        backgroundColor: PAPER.leatherDark,
        backgroundImage: `linear-gradient(180deg, rgba(110, 66, 32, 0.55), rgba(30, 16, 6, 0.2)), ${PAPER_TEXTURE}`,
        borderBottom: `2px solid ${alpha(PAPER.gold, 0.7)}`,
        boxShadow: '0 4px 18px rgba(30, 16, 6, 0.45)',
      }}
    >
      <Toolbar sx={{ gap: { xs: 1, md: 2 }, minHeight: { xs: 56, sm: 64 } }}>
        <Box
          component={Link}
          to="/"
          sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'inherit', textDecoration: 'none', flexShrink: 0 }}
        >
          <Box
            component="img"
            src={assetUrl('favicon.png')}
            alt=""
            sx={{ width: 34, height: 34, borderRadius: '50%', border: `1px solid ${alpha(PAPER.gold, 0.8)}` }}
          />
          <Typography
            component="span"
            sx={{ fontFamily: HEADING_FONT, fontSize: '1.35rem', letterSpacing: '0.06em', display: { xs: 'none', md: 'block' } }}
          >
            Tainted Grail
          </Typography>
        </Box>
        <Stack component="nav" direction="row" spacing={0.5} sx={{ flex: 1, justifyContent: { xs: 'flex-end', md: 'center' } }}>
          {NAV_ITEMS.map((item) => (
            <NavButton key={item.to} item={item} disabled={item.needsCampaign && !campaign} />
          ))}
        </Stack>
        {campaign && (
          <Chip
            component={Link}
            to="/"
            clickable
            icon={<AutoStoriesOutlinedIcon />}
            label={campaign.title}
            sx={{
              display: { xs: 'none', md: 'flex' },
              color: PAPER.light,
              borderColor: alpha(PAPER.gold, 0.6),
              backgroundColor: alpha(campaign.accent, 0.55),
              '& .MuiChip-icon': { color: PAPER.gold },
            }}
            variant="outlined"
          />
        )}
      </Toolbar>
    </AppBar>
  )
}
