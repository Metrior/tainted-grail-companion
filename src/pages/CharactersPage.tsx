import { Box } from '@mui/material'
import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { activeEntryFor } from '../campaigns/locations'
import { BookHeader } from '../components/book/BookHeader'
import { EntryTabs } from '../components/book/EntryTabs'
import { PdfBook } from '../components/book/PdfBook'
import { useStoredState } from '../hooks/useStoredState'
import { useActiveCampaign } from '../state/useCampaign'
import { readPageParam } from '../utils/readPageParam'
import { isPageNumber } from '../utils/storedValueGuards'

export const CharactersPage = () => {
  const campaign = useActiveCampaign()
  const book = campaign.characters
  const [params, setParams] = useSearchParams()
  const [storedPage, setStoredPage] = useStoredState(`tainted-grail:characters:${campaign.id}`, book.startPage, isPageNumber)
  const page = readPageParam(params.get('page')) ?? storedPage

  const goTo = useCallback(
    (nextPage: number) => {
      setStoredPage(nextPage)
      if (params.get('page') !== String(nextPage)) setParams({ page: String(nextPage) }, { replace: true })
    },
    [params, setParams, setStoredPage],
  )

  const activeEntry = activeEntryFor(book.entries, page)

  return (
    <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {book.entries.length > 0 && (
        <BookHeader>
          <Box sx={{ px: { xs: 0, md: 2 } }}>
            <EntryTabs
              entries={book.entries}
              activeLabel={activeEntry?.label ?? null}
              ariaLabel="Characters"
              onSelect={(entry) => goTo(entry.page)}
            />
          </Box>
        </BookHeader>
      )}
      <PdfBook file={book.file} page={page} onPageChange={goTo} />
    </Box>
  )
}
