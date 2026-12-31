import { Heading, Stack, Text } from '@primer/react'
import { IdeaBrowser } from '@/features/ideas/components/idea-browser'

export default function IssuesPage() {
  return (
    <Stack>
      <Stack direction="horizontal" gap="condensed" align="baseline">
        <Heading as="h1" variant="medium">
          Issues
        </Heading>
        <Text>＝行きたい場所と話したいこと</Text>
      </Stack>
      <IdeaBrowser />
    </Stack>
  )
}
