import { findPartnerFacts } from '@/server/repositories/partner-fact-repository'
import {
  findPartner,
  insertPartner,
  type NewPartner,
} from '@/server/repositories/partner-repository'

export async function getPartner(userId: string) {
  const partner = await findPartner(userId)
  if (!partner) {
    return null
  }

  return { ...partner, facts: await findPartnerFacts(userId, partner.id) }
}

// 画面は1人分だけなので、別の人がもう登録されていたら、何もせずnullを返す。
export async function createPartner(userId: string, newPartner: NewPartner) {
  if (!(await findPartner(userId))) {
    await insertPartner(userId, newPartner)
  }

  const partner = await findPartner(userId)
  return partner?.id === newPartner.id ? partner : null
}
