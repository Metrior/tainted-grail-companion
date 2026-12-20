import { Box, Stack, Tab, Tabs } from '@mui/material'
import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import { isJournalSectionId, JOURNAL_SECTIONS } from '../campaigns'
import { findSecretVersePage, sectionAtPage } from '../campaigns/journal'
import { activeEntryFor } from '../campaigns/locations'
import type { JournalSectionId } from '../campaigns/types'
import { BookHeader } from '../components/book/BookHeader'
import { EntryTabs } from '../components/book/EntryTabs'
import { PdfBook } from '../components/book/PdfBook'
import { VerseJumpField } from '../components/book/VerseJumpField'
import { JournalToolbar } from '../components/JournalToolbar'
import { useChapterProgress } from '../hooks/useChapterProgress'
import { useSkullCoin } from '../hooks/useSkullCoin'
import { useStoredState } from '../hooks/useStoredState'
import { useActiveCampaign } from '../state/useCampaign'
import { readPageParam } from '../utils/readPageParam'
import { isPageNumber, isRecord } from '../utils/storedValueGuards'

interface JournalBookmark {
  page: number
  sectionPages: Partial<Record<JournalSectionId, number>>
}

const DEFAULT_BOOKMARK: JournalBookmark = { page: 1, sectionPages: {} }

const isJournalBookmark = (value: unknown): value is JournalBookmark =>
  isRecord(value) &&
  isPageNumber(value.page) &&
  isRecord(value.sectionPages) &&
  Object.entries(value.sectionPages).every(([section, page]) => isJournalSectionId(section) && isPageNumber(page))

export const JournalPage = () => {
  const campaign = useActiveCampaign()
  const journal = campaign.journal
  const [params, setParams] = useSearchParams()
  const [bookmark, setBookmark] = useStoredState<JournalBookmark>(
    `tainted-grail:journal:${campaign.id}`,
    DEFAULT_BOOKMARK,
    isJournalBookmark,
  )

  const [veilKey, setVeilKey] = useState(0)
  const [pickedEntryLabel, setPickedEntryLabel] = useState<string | null>(null)
  const coin = useSkullCoin(campaign.id)
  const chapterProgress = useChapterProgress(campaign)
  const coinMenuProps = {
    steps: coin.steps,
    isUpright: coin.isUpright,
    onTurn: coin.turnClockwise,
    onStraighten: coin.straighten,
  }
  const page = readPageParam(params.get('page')) ?? bookmark.page
  const sectionId = sectionAtPage(journal, page)
  const section = journal.sections[sectionId]
  const sectionLabel = JOURNAL_SECTIONS.find((item) => item.id === sectionId)?.label ?? ''

  const goTo = useCallback(
    (nextPage: number) => {
      const nextSection = sectionAtPage(journal, nextPage)
      setBookmark((current) =>
        current.page === nextPage && current.sectionPages[nextSection] === nextPage
          ? current
          : { page: nextPage, sectionPages: { ...current.sectionPages, [nextSection]: nextPage } },
      )
      if (params.get('page') !== String(nextPage)) setParams({ page: String(nextPage) }, { replace: true })
    },
    [journal, params, setParams, setBookmark],
  )

  const openSection = (nextSection: JournalSectionId) => {
    if (nextSection === sectionId) return
    setVeilKey((current) => current + 1)
    goTo(bookmark.sectionPages[nextSection] ?? journal.sections[nextSection].startPage)
  }

  const pickedEntry = section.entries.find((entry) => entry.label === pickedEntryLabel && entry.page === page)
  const activeEntry = pickedEntry ?? activeEntryFor(section.entries, page)
  const showVerseJump = sectionId === 'bos' && journal.secretVerses.length > 0

  return (
    <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <BookHeader>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1, px: { xs: 1, md: 3 } }}>
          <Tabs
            value={sectionId}
            onChange={(_, value: JournalSectionId) => openSection(value)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Journal sections"
            sx={{ flex: 1, minWidth: 0 }}
          >
            {JOURNAL_SECTIONS.map((item) => (
              <Tab key={item.id} value={item.id} label={item.label} sx={{ fontSize: '1.15rem', px: { xs: 1.5, sm: 3 } }} />
            ))}
          </Tabs>
          <JournalToolbar chapterProgress={chapterProgress} coin={coinMenuProps} />
        </Stack>
        {(section.entries.length > 0 || showVerseJump) && (
          <Stack direction="row" sx={{ alignItems: 'center' }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <EntryTabs
                entries={section.entries}
                activeLabel={activeEntry?.label ?? null}
                ariaLabel={`${sectionLabel} entries`}
                onSelect={(entry) => {
                  setPickedEntryLabel(entry.label)
                  goTo(entry.page)
                }}
              />
            </Box>
            {showVerseJump && (
              <VerseJumpField findPage={(verse) => findSecretVersePage(journal, verse)} onJump={goTo} />
            )}
          </Stack>
        )}
      </BookHeader>
      <PdfBook
        file={journal.file}
        page={page}
        veilKey={veilKey}
        fullscreenActions={<JournalToolbar chapterProgress={chapterProgress} coin={coinMenuProps} inline />}
        onPageChange={goTo}
      />
    </Box>
  )
}
