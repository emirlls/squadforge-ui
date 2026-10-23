import { zodResolver } from '@hookform/resolvers/zod';
import type { TFunction } from 'i18next';
import { useEffect, useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { CitySelect } from '@/features/lookups/components/CitySelect';
import { isHexColor } from '@/shared/lib/color';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import type { TeamCreateInput, TeamProfileInput } from '../types';
import { TeamCrest } from './TeamCrest';

const optionalText = (max: number, t: TFunction) => z.string().trim().max(max, t('validation.maxLength', { count: max }));
const optionalColor = (t: TFunction) =>
  z.union([z.literal(''), z.string().regex(/^#[0-9A-Fa-f]{6}$/, t('validation.hexColor'))]);

const createSchema = (t: TFunction) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(2, t('validation.minLength', { count: 2 }))
      .max(64, t('validation.maxLength', { count: 64 })),
    shortName: optionalText(5, t),
    description: optionalText(512, t),
    homeGround: optionalText(128, t),
    primaryColor: optionalColor(t),
    secondaryColor: optionalColor(t),
    cityCode: z.number().int().nullable(),
    displayName: optionalText(64, t),
  });

type Values = z.infer<ReturnType<typeof createSchema>>;

const orNull = (value: string) => (value.trim() ? value.trim() : null);

const ColorField = ({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) => (
  <Field label={label} error={error}>
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={isHexColor(value) ? value : '#16a34a'}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-border bg-surface p-1"
        aria-label={label}
      />
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="#16A34A" maxLength={7} className="font-mono uppercase" />
    </div>
  </Field>
);

interface TeamProfileFormProps {
  formId: string;
  defaultValues?: Partial<TeamProfileInput>;
  /** Shows the coach display name field (team creation). */
  withDisplayName?: boolean;
  onSubmit: (input: TeamCreateInput) => void;
  onDirtyChange?: (dirty: boolean) => void;
}

const toValues = (input?: Partial<TeamProfileInput>): Values => ({
  name: input?.name ?? '',
  shortName: input?.shortName ?? '',
  description: input?.description ?? '',
  homeGround: input?.homeGround ?? '',
  primaryColor: input?.primaryColor ?? '#16a34a',
  secondaryColor: input?.secondaryColor ?? '#0b1220',
  cityCode: input?.cityCode ?? null,
  displayName: '',
});

/** Team profile fields with a live crest preview; used for creating and editing a team. */
export function TeamProfileForm({ formId, defaultValues, withDisplayName, onSubmit, onDirtyChange }: TeamProfileFormProps) {
  const { t } = useTranslation();
  const schema = useMemo(() => createSchema(t), [t]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(defaultValues) });

  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);

  useEffect(() => {
    if (defaultValues) reset(toValues(defaultValues));
  }, [defaultValues, reset]);

  const preview = useWatch({ control });

  return (
    <form
      id={formId}
      noValidate
      className="grid gap-5 md:grid-cols-[1fr_auto]"
      onSubmit={handleSubmit((values) =>
        onSubmit({
          name: values.name.trim(),
          shortName: orNull(values.shortName)?.toLocaleUpperCase() ?? null,
          description: orNull(values.description),
          homeGround: orNull(values.homeGround),
          primaryColor: orNull(values.primaryColor),
          secondaryColor: orNull(values.secondaryColor),
          cityCode: values.cityCode,
          displayName: orNull(values.displayName),
        }),
      )}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field label={t('teams.name')} error={errors.name?.message}>
          <Input autoFocus {...register('name')} />
        </Field>
        <Field label={t('teams.shortName')} error={errors.shortName?.message}>
          <Input maxLength={5} className="uppercase" {...register('shortName')} />
        </Field>
        <Field
          className="sm:col-span-2"
          label={t('teams.homeGround')}
          error={errors.homeGround?.message}
          optional
          optionalLabel={t('common.optional')}
        >
          <Input placeholder={t('teams.homeGroundPlaceholder')} {...register('homeGround')} />
        </Field>
        <Controller
          control={control}
          name="cityCode"
          render={({ field }) => (
            <Field
              className="sm:col-span-2"
              label={t('teams.city')}
              hint={t('teams.cityHint')}
              optional
              optionalLabel={t('common.optional')}
            >
              <CitySelect
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder={t('teams.noCity')}
              />
            </Field>
          )}
        />
        <Controller
          control={control}
          name="primaryColor"
          render={({ field, fieldState }) => (
            <ColorField label={t('teams.primaryColor')} value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />
        <Controller
          control={control}
          name="secondaryColor"
          render={({ field, fieldState }) => (
            <ColorField label={t('teams.secondaryColor')} value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />
        <Field
          className="sm:col-span-2"
          label={t('teams.description')}
          error={errors.description?.message}
          optional
          optionalLabel={t('common.optional')}
        >
          <Textarea rows={3} {...register('description')} />
        </Field>
        {withDisplayName && (
          <Field
            className="sm:col-span-2"
            label={t('teams.coachDisplayName')}
            hint={t('teams.coachDisplayNameHint')}
            error={errors.displayName?.message}
          >
            <Input {...register('displayName')} />
          </Field>
        )}
      </div>

      <div className="hidden w-40 flex-col items-center gap-3 rounded-2xl border border-border bg-surface-2 p-4 md:flex">
        <span className="text-xs font-medium tracking-wide text-muted uppercase">{t('teams.preview')}</span>
        <TeamCrest
          size="xl"
          team={{
            name: preview.name || '?',
            shortName: preview.shortName,
            primaryColor: preview.primaryColor,
            secondaryColor: preview.secondaryColor,
            logoUrl: null,
          }}
        />
        <span className="w-full truncate text-center font-display text-lg font-bold uppercase">{preview.name || '—'}</span>
      </div>
    </form>
  );
}
