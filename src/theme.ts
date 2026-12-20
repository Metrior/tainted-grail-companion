import { alpha, createTheme } from '@mui/material/styles'
import { assetUrl } from './utils/assetUrl'

export const PAPER = {
  light: '#f6edd6',
  base: '#ecdfbf',
  deep: '#dcc79b',
  edge: '#c4a774',
  ink: '#2f2113',
  inkSoft: '#6a5238',
  leather: '#4a2a14',
  leatherDark: '#2e1a0c',
  gold: '#b8924a',
  blood: '#7d2621',
}

export const HEADING_FONT = '"IM Fell English SC", "IM Fell English", Georgia, serif'
export const DISPLAY_FONT = '"IM Fell English", Georgia, serif'
export const BODY_FONT = '"EB Garamond", Garamond, Georgia, serif'

export const PAPER_TEXTURE = `url("${assetUrl('textures/paper-grain.svg')}")`

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#6b3f1f', light: '#8f5d34', dark: PAPER.leather, contrastText: PAPER.light },
    secondary: { main: PAPER.blood, contrastText: PAPER.light },
    background: { default: PAPER.base, paper: PAPER.light },
    text: { primary: PAPER.ink, secondary: PAPER.inkSoft },
    divider: alpha(PAPER.inkSoft, 0.28),
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: BODY_FONT,
    fontSize: 16,
    h1: { fontFamily: HEADING_FONT, letterSpacing: '0.02em' },
    h2: { fontFamily: HEADING_FONT, letterSpacing: '0.02em' },
    h3: { fontFamily: HEADING_FONT, letterSpacing: '0.02em' },
    h4: { fontFamily: HEADING_FONT, letterSpacing: '0.02em' },
    h5: { fontFamily: HEADING_FONT },
    h6: { fontFamily: HEADING_FONT },
    subtitle1: { fontFamily: DISPLAY_FONT, fontStyle: 'italic' },
    overline: { fontFamily: HEADING_FONT, letterSpacing: '0.16em', fontSize: '0.78rem' },
    button: { fontFamily: HEADING_FONT, textTransform: 'none', letterSpacing: '0.04em', fontSize: '1rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: PAPER.base,
          backgroundImage: [
            'radial-gradient(ellipse at 18% 8%, rgba(255, 250, 232, 0.65), transparent 55%)',
            'radial-gradient(ellipse at 88% 92%, rgba(122, 78, 30, 0.2), transparent 55%)',
            'radial-gradient(ellipse at center, transparent 58%, rgba(84, 52, 20, 0.3) 100%)',
            PAPER_TEXTURE,
          ].join(', '),
          backgroundAttachment: 'fixed',
        },
        '::selection': { backgroundColor: alpha(PAPER.blood, 0.25) },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: `linear-gradient(${alpha('#fffaf0', 0.35)}, ${alpha('#fffaf0', 0.35)}), ${PAPER_TEXTURE}`,
          border: `1px solid ${alpha(PAPER.edge, 0.6)}`,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        contained: {
          boxShadow: `inset 0 1px 0 ${alpha('#fff', 0.15)}, 0 2px 6px ${alpha(PAPER.leatherDark, 0.35)}`,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontFamily: HEADING_FONT,
          textTransform: 'none',
          fontSize: '1.05rem',
          minHeight: 44,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: PAPER.blood, height: 3, borderRadius: 2 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: PAPER.leatherDark,
          color: PAPER.light,
          fontFamily: BODY_FONT,
          fontSize: '0.9rem',
          border: `1px solid ${alpha(PAPER.gold, 0.5)}`,
        },
        arrow: { color: PAPER.leatherDark },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { minWidth: 240, boxShadow: `0 10px 30px ${alpha(PAPER.leatherDark, 0.35)}` },
      },
    },
    MuiListSubheader: {
      styleOverrides: {
        root: {
          fontFamily: HEADING_FONT,
          backgroundColor: 'transparent',
          color: PAPER.inkSoft,
          lineHeight: '36px',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontFamily: HEADING_FONT, letterSpacing: '0.03em' },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { border: `1px solid ${PAPER.edge}` },
      },
    },
  },
})
