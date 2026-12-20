import { Box, Typography } from '@mui/material'
import type { ChapterCard } from '../../campaigns/types'
import { HEADING_FONT, PAPER, PAPER_TEXTURE } from '../../theme'

const CARD_ASPECT_RATIO = '1070 / 790'

interface ChapterCardViewProps {
  card: ChapterCard
  chapterTitle: string
}

export const ChapterCardView = ({ card, chapterTitle }: ChapterCardViewProps) => {
  if (card.image) {
    return (
      <Box
        key={card.id}
        component="img"
        src={card.image}
        alt={`${chapterTitle} – ${card.label}`}
        draggable={false}
        sx={{
          display: 'block',
          width: '100%',
          aspectRatio: CARD_ASPECT_RATIO,
          objectFit: 'contain',
          filter: 'drop-shadow(0 8px 14px rgba(30, 16, 6, 0.45))',
          animation: 'chapter-card-in 0.35s ease-out',
        }}
      />
    )
  }

  return (
    <Box
      key={card.id}
      sx={{
        width: '100%',
        aspectRatio: CARD_ASPECT_RATIO,
        borderRadius: 3,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        textAlign: 'center',
        px: 3,
        color: PAPER.light,
        backgroundColor: PAPER.leather,
        backgroundImage: `radial-gradient(ellipse at 50% 40%, rgba(184, 146, 74, 0.25), transparent 65%), ${PAPER_TEXTURE}`,
        boxShadow: `inset 0 0 0 3px ${PAPER.leatherDark}, inset 0 0 0 5px rgba(184, 146, 74, 0.5), 0 8px 16px rgba(30, 16, 6, 0.4)`,
        animation: 'chapter-card-in 0.35s ease-out',
      }}
    >
      <Typography sx={{ fontFamily: HEADING_FONT, fontSize: '2rem', lineHeight: 1.1 }}>{chapterTitle}</Typography>
      <Typography sx={{ fontFamily: HEADING_FONT, fontSize: '1.25rem', color: PAPER.gold }}>{card.label}</Typography>
      <Typography variant="body2" sx={{ color: 'rgba(246, 237, 214, 0.7)', mt: 1 }}>
        The card image has not been added yet.
      </Typography>
    </Box>
  )
}
