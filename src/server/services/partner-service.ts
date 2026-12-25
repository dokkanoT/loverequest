import {
  findPartner,
  insertPartner,
  type NewPartner,
} from '@/server/repositories/partner-repository'

export async function getPartner(userId: string) {
  return (await findPartner(userId)) ?? null
}

// 画面は1人分だけなので、別の人がもう登録されていたら、何もせずnullを返す。
export async function createPartner(userId: string, newPartner: NewPartner) {
  if (!(await findPartner(userId))) {
    await insertPartner(userId, newPartner)
  }

  const partner = await findPartner(userId)
  return partner?.id === newPartner.id ? partner : null
}
