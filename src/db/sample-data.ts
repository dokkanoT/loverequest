import { randomUUID } from 'node:crypto'
import { eq } from 'drizzle-orm'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { users } from './schema/auth.ts'
import { ideas } from './schema/ideas.ts'
import { outingChecks } from './schema/outing-checks.ts'
import { outingRecords } from './schema/outing-records.ts'
import { outingStops } from './schema/outing-stops.ts'
import { outings } from './schema/outings.ts'
import { partnerFacts } from './schema/partner-facts.ts'
import { partners } from './schema/partners.ts'

// 「次のデート」や草がいつ入れても出るよう、日付は今日から数える。
function daysFromToday(days: number) {
  return Temporal.Now.plainDateISO().add({ days }).toString()
}

// 中身は全部架空。実在の人の情報を書かない。
export async function insertSampleData(
  database: NodePgDatabase,
  ownerEmail: string,
) {
  const [owner] = await database
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, ownerEmail))

  if (!owner) {
    throw new Error('先に /login で、OWNER_EMAILのアドレスを登録してください')
  }

  const userId = owner.id
  const existingPartners = await database
    .select({ id: partners.id })
    .from(partners)
    .where(eq(partners.userId, userId))

  // 本物の記録に、架空のデータを混ぜないため。
  if (existingPartners.length > 0) {
    throw new Error('もうデータが入っているので、何も入れませんでした')
  }

  const partnerId = randomUUID()
  const aquariumId = randomUUID()
  const fireworksId = randomUUID()
  const planetariumId = randomUUID()
  const zooId = randomUUID()
  const bookMarketId = randomUUID()
  const seasideId = randomUUID()
  const potteryId = randomUUID()

  const newRow = () => ({ id: randomUUID(), userId })
  const newPartnerRow = () => ({ ...newRow(), partnerId })

  await database.transaction(async (transaction) => {
    await transaction.insert(partners).values({
      id: partnerId,
      userId,
      nickname: 'とも',
      anniversary: daysFromToday(-120),
      memo: '架空の人。開発とテストのためのデータ。',
      nextNumber: 11,
    })

    await transaction.insert(outings).values([
      {
        ...newPartnerRow(),
        id: aquariumId,
        number: 1,
        title: '水族館でペンギンを見る',
        status: 'merged',
        heldOn: daysFromToday(-150),
        area: '海の近く',
        budgetYen: 8000,
      },
      {
        ...newPartnerRow(),
        id: fireworksId,
        number: 3,
        title: '友だちと花火大会',
        status: 'merged',
        heldOn: daysFromToday(-110),
        area: '川沿い',
        isGroup: true,
      },
      {
        ...newPartnerRow(),
        id: planetariumId,
        number: 4,
        title: 'プラネタリウムと夜ごはん',
        status: 'merged',
        heldOn: daysFromToday(-60),
        area: '駅前',
        budgetYen: 10000,
      },
      {
        ...newPartnerRow(),
        id: zooId,
        number: 6,
        title: '雨で中止になった動物園',
        status: 'closed',
        heldOn: daysFromToday(-45),
      },
      {
        ...newPartnerRow(),
        id: bookMarketId,
        number: 7,
        title: '古本市めぐり',
        status: 'merged',
        heldOn: daysFromToday(-6),
        area: '公園',
      },
      {
        ...newPartnerRow(),
        id: seasideId,
        number: 9,
        title: '海沿いの町を散歩',
        description: 'のんびり歩いて、夕日を見て帰る。',
        heldOn: daysFromToday(9),
        area: '海沿いの町',
        meeting: '11:00 改札の前',
        budgetYen: 7000,
      },
      {
        ...newPartnerRow(),
        id: potteryId,
        number: 10,
        title: '陶芸体験',
      },
    ])

    await transaction.insert(outingStops).values([
      {
        ...newRow(),
        outingId: aquariumId,
        position: 1,
        timeLabel: '13:00',
        place: '水族館',
        activity: 'ペンギンの散歩を見る',
      },
      {
        ...newRow(),
        outingId: seasideId,
        position: 1,
        timeLabel: '12:00',
        place: 'タイ料理の店',
        activity: '昼ごはん',
        memo: 'パクチー抜きにできるか聞く',
      },
      {
        ...newRow(),
        outingId: seasideId,
        position: 2,
        timeLabel: '夕方',
        place: '砂浜',
        activity: '夕日を見る',
      },
    ])

    // #7 には、わざと記録を付けない。「記録がまだ」の表示を確かめるため。
    await transaction.insert(outingRecords).values([
      {
        ...newRow(),
        outingId: aquariumId,
        costYen: 7600,
        impression: 'ペンギンの前から30分動かなかった。',
        fun: 'H',
        talk: 'H',
        closeness: 'L',
        nextPlan: 'L',
        discovery: 'H',
        incident: 'N',
        submittedAt: new Date(),
      },
      {
        ...newRow(),
        outingId: fireworksId,
        costYen: 3000,
        impression: '人が多くて、あまり話せなかった。',
        fun: 'L',
        talk: 'L',
        closeness: 'N',
        nextPlan: 'N',
        discovery: 'L',
        incident: 'H',
        submittedAt: new Date(),
      },
      {
        ...newRow(),
        outingId: planetariumId,
        costYen: 9800,
        impression: '星の話が帰り道まで続いた。',
        fun: 'H',
        talk: 'H',
        closeness: 'L',
        nextPlan: 'H',
        discovery: 'H',
        incident: 'N',
        submittedAt: new Date(),
      },
    ])

    await transaction.insert(partnerFacts).values([
      {
        ...newPartnerRow(),
        kind: 'like',
        content: 'ペンギン',
        learnedOn: daysFromToday(-150),
        sourceOutingId: aquariumId,
      },
      { ...newPartnerRow(), kind: 'dislike', content: 'パクチー' },
      {
        ...newPartnerRow(),
        kind: 'note',
        content: '星座の本を読み始めた',
        learnedOn: daysFromToday(-60),
        sourceOutingId: planetariumId,
      },
      { ...newPartnerRow(), kind: 'unknown', content: '好きな映画' },
    ])

    await transaction.insert(ideas).values([
      {
        ...newPartnerRow(),
        number: 2,
        kind: 'place',
        content: 'プラネタリウム',
        sourceOutingId: aquariumId,
        usedOutingId: planetariumId,
        closedAt: new Date(),
      },
      {
        ...newPartnerRow(),
        number: 5,
        kind: 'topic',
        content: '最近読んだ本',
        sourceOutingId: planetariumId,
      },
      { ...newPartnerRow(), number: 8, kind: 'place', content: '朝の市場' },
    ])

    await transaction.insert(outingChecks).values([
      {
        ...newPartnerRow(),
        kind: 'carryover',
        content: '人が多い場所では、先に座れる店を探しておく',
        sourceOutingId: fireworksId,
      },
      {
        ...newPartnerRow(),
        kind: 'carryover',
        content: '閉館の時間を調べておく',
        sourceOutingId: aquariumId,
        completedAt: new Date(),
      },
      {
        ...newPartnerRow(),
        kind: 'todo',
        content: '帰りの電車を調べる',
        outingId: seasideId,
      },
    ])
  })
}
