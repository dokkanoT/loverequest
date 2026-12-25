import { Heading, Stack, Text } from '@primer/react'
import { NewOutingLink } from '@/features/outings/components/new-outing-link'
import { OutingBrowser } from '@/features/outings/components/outing-browser'

export default function OutingsPage() {
  return (
    <Stack>
      <Stack direction="horizontal" align="center" justify="space-between">
        <Stack direction="horizontal" gap="condensed" align="baseline">
          <Heading as="h1" variant="medium">
            Pull requests
          </Heading>
          <Text>＝デート</Text>
        </Stack>
        <NewOutingLink />
      </Stack>
      <OutingBrowser />
    </Stack>
  )
}
