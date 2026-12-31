import { and, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm'
import { getDatabase } from '@/db/client'
import { outingRecords } from '@/db/schema/outing-records'
import { outingStops } from '@/db/schema/outing-stops'
import { outings } from '@/db/schema/outings'
import type { Transaction } from '@/server/repositories/run-in-transaction'

type OutingStatus = (typeof outings.$inferSelect)['status']

export type NewOuting = Pick<
  typeof outings.$inferInsert,
  | 'id'
  | 'title'
  | 'description'
  | 'heldOn'
  | 'area'
  | 'meeting'
  | 'budgetYen'
  | 'isGroup'
>

// LIKEでは % と _ が「何でもよい」の意味になるので、ただの文字として探す。
function matchWord(word: string) {
  const pattern = `%${word.replace(/[\\%_]/g, '\\$&')}%`

  return or(
    ilike(outings.title, pattern),
    ilike(outings.area, pattern),
    ilike(outings.description, pattern),
    ilike(outingRecords.impression, pattern),
  )
}

export function findOutings(
  userId: string,
  { statuses, words }: { statuses: OutingStatus[]; words: string[] },
) {
  return (
    getDatabase()
      .select({
        id: outings.id,
        number: outings.number,
        title: outings.title,
        status: outings.status,
        heldOn: outings.heldOn,
        area: outings.area,
        isGroup: outings.isGroup,
        budgetYen: outings.budgetYen,
        costYen: outingRecords.costYen,
        submittedAt: outingRecords.submittedAt,
        dvssValues: {
          fun: outingRecords.fun,
          talk: outingRecords.talk,
          closeness: outingRecords.closeness,
          nextPlan: outingRecords.nextPlan,
          discovery: outingRecords.discovery,
          incident: outingRecords.incident,
        },
      })
      .from(outings)
      .leftJoin(outingRecords, eq(outingRecords.outingId, outings.id))
      .where(
        and(
          eq(outings.userId, userId),
          inArray(outings.status, statuses),
          ...words.map(matchWord),
        ),
      )
      // PostgreSQLの降順では、空の値が先に来る。日にちが未定のデートは、これからのものなので一番上でよい。
      .orderBy(desc(outings.heldOn), desc(outings.number))
  )
}

export type NewStop = Pick<
  typeof outingStops.$inferInsert,
  'id' | 'timeLabel' | 'place' | 'activity' | 'memo'
>

export type OutingChanges = Partial<Omit<NewOuting, 'id'>>

export async function findOutingByNumber(userId: string, number: number) {
  const [outing] = await getDatabase()
    .select({
      id: outings.id,
      number: outings.number,
      title: outings.title,
      description: outings.description,
      status: outings.status,
      heldOn: outings.heldOn,
      area: outings.area,
      meeting: outings.meeting,
      budgetYen: outings.budgetYen,
      isGroup: outings.isGroup,
    })
    .from(outings)
    .where(and(eq(outings.userId, userId), eq(outings.number, number)))

  return outing
}

export function findStops(
  userId: string,
  outingId: string,
  database: Transaction | ReturnType<typeof getDatabase> = getDatabase(),
) {
  return database
    .select({
      id: outingStops.id,
      timeLabel: outingStops.timeLabel,
      place: outingStops.place,
      activity: outingStops.activity,
      memo: outingStops.memo,
    })
    .from(outingStops)
    .where(
      and(eq(outingStops.userId, userId), eq(outingStops.outingId, outingId)),
    )
    .orderBy(outingStops.position)
}

export async function findOutingById(
  userId: string,
  id: string,
  transaction: Transaction,
) {
  const [outing] = await transaction
    .select({ id: outings.id, number: outings.number })
    .from(outings)
    .where(and(eq(outings.userId, userId), eq(outings.id, id)))

  return outing
}

export async function insertOuting(
  userId: string,
  outing: NewOuting & { partnerId: string; number: number },
  transaction: Transaction,
) {
  await transaction.insert(outings).values({ ...outing, userId })
}

export async function updateOuting(
  userId: string,
  number: number,
  changes: OutingChanges,
) {
  const [outing] = await getDatabase()
    .update(outings)
    .set(changes)
    .where(and(eq(outings.userId, userId), eq(outings.number, number)))
    .returning({ id: outings.id, number: outings.number })

  return outing
}

// 同時に2回保存しても、流れや状態が混ざらないよう、トランザクションが終わるまで、ほかの保存を待たせる。
export async function lockOuting(
  userId: string,
  number: number,
  transaction: Transaction,
) {
  const [outing] = await transaction
    .select({
      id: outings.id,
      number: outings.number,
      status: outings.status,
      heldOn: outings.heldOn,
    })
    .from(outings)
    .where(and(eq(outings.userId, userId), eq(outings.number, number)))
    .for('update')

  return outing
}

export async function updateOutingStatus(
  userId: string,
  id: string,
  changes: { status: OutingStatus; heldOn?: string },
  transaction: Transaction,
) {
  await transaction
    .update(outings)
    .set(changes)
    .where(and(eq(outings.userId, userId), eq(outings.id, id)))
}

export async function deleteStops(
  userId: string,
  outingId: string,
  transaction: Transaction,
) {
  await transaction
    .delete(outingStops)
    .where(
      and(eq(outingStops.userId, userId), eq(outingStops.outingId, outingId)),
    )
}

export async function insertStops(
  userId: string,
  outingId: string,
  stops: NewStop[],
  transaction: Transaction,
) {
  await transaction
    .insert(outingStops)
    .values(
      stops.map((stop, position) => ({ ...stop, userId, outingId, position })),
    )
}

export async function insertLastStop(
  userId: string,
  outingId: string,
  stop: NewStop,
  transaction: Transaction,
) {
  const [last] = await transaction
    .select({
      position: sql<number>`coalesce(max(${outingStops.position}), 0)`,
    })
    .from(outingStops)
    .where(
      and(eq(outingStops.userId, userId), eq(outingStops.outingId, outingId)),
    )

  await transaction
    .insert(outingStops)
    .values({ ...stop, userId, outingId, position: (last?.position ?? 0) + 1 })
}
