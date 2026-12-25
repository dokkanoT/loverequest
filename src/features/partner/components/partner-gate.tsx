'use client'

import type { ReactNode } from 'react'
import { NicknameForm } from '@/features/partner/components/nickname-form'
import { usePartner } from '@/features/partner/hooks/use-partner'

// 相手が決まるまではデートを作れないので、どの画面を開いても、先に呼び名を聞く。
export function PartnerGate({ children }: { children: ReactNode }) {
  const { data: partner } = usePartner()

  // undefined(読み込み中)では止めない。登録が済んでいる人を、毎回待たせないため。
  return partner === null ? <NicknameForm /> : children
}
