import { Banner, FormControl, Stack, Textarea, TextInput } from '@primer/react'
import { type SubmitEvent, useState } from 'react'
import { DvssFields } from '@/features/outings/components/dvss-fields'
import { DvssScore } from '@/features/outings/components/dvss-score'
import { RecordActions } from '@/features/outings/components/record-actions'
import { SectionBox } from '@/features/outings/components/section-box'
import { toEditableRecord, toRecord } from '@/features/outings/editable-record'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import type { RecordToSave } from '@/features/outings/hooks/use-save-outing-record'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './outing-record-form.module.css'

type OutingRecordFormProps = {
  outing: OutingWithStops
  isPending: boolean
  error: Error | null
  onSubmit: (recordToSave: RecordToSave) => void
}

export function OutingRecordForm({
  outing,
  isPending,
  error,
  onSubmit,
}: OutingRecordFormProps) {
  const [record, setRecord] = useState(() => toEditableRecord(outing.record))

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const button = event.nativeEvent.submitter as HTMLButtonElement | null
    onSubmit({
      record: toRecord(record),
      isSubmitting: button?.value === 'submit',
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <SectionBox title="DVSS v1.0" note="デートの深刻度">
        <Stack>
          <DvssScore values={record} />
          <DvssFields record={record} onChange={setRecord} />
        </Stack>
      </SectionBox>
      <SectionBox title="Review">
        <Stack>
          <FormControl>
            <FormControl.Label>かかったお金（円）</FormControl.Label>
            <TextInput
              block
              className={formControlStyles.control}
              type="number"
              inputMode="numeric"
              min={0}
              value={record.costYen}
              onChange={(event) =>
                setRecord({ ...record, costYen: event.target.value })
              }
            />
          </FormControl>
          <FormControl>
            <FormControl.Label>所感</FormControl.Label>
            <Textarea
              block
              className={formControlStyles.control}
              rows={4}
              resize="vertical"
              placeholder="LGTM"
              value={record.impression}
              onChange={(event) =>
                setRecord({ ...record, impression: event.target.value })
              }
            />
          </FormControl>
        </Stack>
      </SectionBox>
      <Stack>
        {error && (
          <Banner
            variant="critical"
            title={describeRequestError(error)}
            role="alert"
          />
        )}
        <RecordActions
          isMerged={outing.status === 'merged'}
          isSubmitted={outing.record?.submittedAt != null}
          isPending={isPending}
        />
      </Stack>
    </form>
  )
}
