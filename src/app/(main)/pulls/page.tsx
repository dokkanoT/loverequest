import { Heading, Stack, Text } from '@primer/react'
import { OutingList } from '@/features/outings/components/outing-list'

export default function OutingsPage() {
  return (
    <Stack>
      <Stack direction="horizontal" gap="condensed" align="baseline">
        <Heading as="h1" variant="medium">
          Pull requests
        </Heading>
        <Text>＝デート</Text>
      </Stack>
      <OutingList />
    </Stack>
  )
}
