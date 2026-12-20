import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined'
import { Box, Typography } from '@mui/material'
import { Page } from 'react-pdf'
import type { LocationVariant } from '../../campaigns/types'
import type { PdfDocument } from '../../pdf/loadPdf'
import { HEADING_FONT, PAPER, PAPER_TEXTURE } from '../../theme'

const MAX_CARD_PIXEL_RATIO = 3

interface LocationFaceProps {
  variant: LocationVariant
  cardsPdf: PdfDocument | null
  width: number
}

export const LocationFace = ({ variant, cardsPdf, width }: LocationFaceProps) => {
  if (variant.image) {
    return (
      <Box sx={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#1c130b' }}>
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: '-12%',
            backgroundImage: `url("${variant.image}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(9px) brightness(0.5) saturate(0.85)',
          }}
        />
        <Box
          component="img"
          src={variant.image}
          alt={variant.name}
          draggable={false}
          sx={{ position: 'relative', display: 'block', width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </Box>
    )
  }

  if (cardsPdf && variant.cardPage) {
    return (
      <Box sx={{ width: '100%', height: '100%', '& canvas': { width: '100% !important', height: '100% !important' } }}>
        <Page
          pdf={cardsPdf}
          pageNumber={variant.cardPage}
          width={width}
          devicePixelRatio={Math.min(MAX_CARD_PIXEL_RATIO, (window.devicePixelRatio || 1) * 1.5)}
          renderTextLayer={false}
          renderAnnotationLayer={false}
          suspense={false}
          loading={null}
          error={null}
        />
      </Box>
    )
  }

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.5,
        color: PAPER.ink,
        backgroundColor: PAPER.light,
        backgroundImage: `radial-gradient(circle at 50% 45%, rgba(255, 250, 236, 0.85), rgba(196, 167, 116, 0.35) 75%), ${PAPER_TEXTURE}`,
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 10,
          border: `2px solid ${PAPER.edge}`,
          outline: `1px solid ${PAPER.edge}`,
          outlineOffset: -6,
          borderRadius: '4px',
        },
      }}
    >
      <ExploreOutlinedIcon sx={{ position: 'absolute', fontSize: width * 0.62, color: PAPER.edge, opacity: 0.22 }} />
      <Typography variant="overline" sx={{ color: PAPER.inkSoft, position: 'relative' }}>
        Location
      </Typography>
      <Typography sx={{ fontFamily: HEADING_FONT, fontSize: width * 0.22, lineHeight: 1, position: 'relative' }}>
        {variant.number}
      </Typography>
      <Typography
        sx={{ fontFamily: HEADING_FONT, fontSize: '1.05rem', color: PAPER.inkSoft, position: 'relative', px: 3, textAlign: 'center' }}
      >
        {variant.name}
      </Typography>
    </Box>
  )
}
