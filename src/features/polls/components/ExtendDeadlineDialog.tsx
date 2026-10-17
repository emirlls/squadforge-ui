import { CalendarClock } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNow } from '@/shared/hooks/useNow';
import { fromDateTimeLocalInput, toDateTimeLocalInput } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Input } from '@/shared/ui/Form';
import { useExtendPollDeadline } from '../queries';
import type { Poll } from '../types';

export function ExtendDeadlineDialog({ poll }: { poll: Poll }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const extend = useExtendPollDeadline(poll.id);
  const now = useNow(15_000);
  const iso = fromDateTimeLocalInput(value);
  const valid = !!iso && new Date(iso).getTime() > now;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setValue(toDateTimeLocalInput(poll.closesAt));
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary">
          <CalendarClock /> {t('polls.extend')}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          size="sm"
          title={t('polls.extendTitle')}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                disabled={!valid}
                loading={extend.isPending}
                onClick={() => iso && extend.mutate(iso, { onSuccess: () => setOpen(false) })}
              >
                {t('common.save')}
              </Button>
            </>
          }
        >
          <Field label={t('polls.closesAt')} error={value && !valid ? t('validation.future') : undefined}>
            <Input
              type="datetime-local"
              value={value}
              min={toDateTimeLocalInput(new Date())}
              onChange={(e) => setValue(e.target.value)}
            />
          </Field>
        </DialogContent>
      )}
    </Dialog>
  );
}
