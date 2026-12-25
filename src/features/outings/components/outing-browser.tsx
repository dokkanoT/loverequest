'use client'

import { Stack } from '@primer/react'
import { useState } from 'react'
import { OutingList } from '@/features/outings/components/outing-list'
import { OutingSearchResults } from '@/features/outings/components/outing-search-results'
import { SearchForm } from '@/features/outings/components/search-form'

export function OutingBrowser() {
  const [input, setInput] = useState('')
  // 1文字ごとに送らないよう、確定した言葉を分けて持つ。
  const [search, setSearch] = useState('')

  function clearSearch() {
    setInput('')
    setSearch('')
  }

  return (
    <Stack>
      <SearchForm
        input={input}
        onChange={setInput}
        onSubmit={() => setSearch(input.trim())}
      />
      {search ? (
        <OutingSearchResults search={search} onClear={clearSearch} />
      ) : (
        <OutingList />
      )}
    </Stack>
  )
}
