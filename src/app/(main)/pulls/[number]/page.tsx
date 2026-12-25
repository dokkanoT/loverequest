import { OutingDetail } from '@/features/outings/components/outing-detail'

export default async function OutingPage({
  params,
}: PageProps<'/pulls/[number]'>) {
  const { number } = await params

  return <OutingDetail number={number} />
}
