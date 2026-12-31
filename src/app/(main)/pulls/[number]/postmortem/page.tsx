import { OutingPostmortem } from '@/features/outings/components/outing-postmortem'

export default async function PostmortemPage({
  params,
}: PageProps<'/pulls/[number]/postmortem'>) {
  const { number } = await params

  return <OutingPostmortem number={number} />
}
