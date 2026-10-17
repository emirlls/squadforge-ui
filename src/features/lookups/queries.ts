import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  getPositionCode,
  type MatchAwardType,
  type MatchFormat,
  type PlayerPosition,
  type PreferredFoot,
  type SkillAttribute,
} from '@/shared/domain/enums';
import { lookupApi } from './api';
import type { LookupItem } from './types';

export const lookupKeys = {
  all: (language: string) => ['lookups', language] as const,
  formations: (format: MatchFormat | 'all') => ['formations', format] as const,
};

export const useLookups = () => {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? 'tr';
  return useQuery({
    queryKey: lookupKeys.all(language),
    queryFn: lookupApi.get,
    staleTime: Infinity,
    gcTime: Infinity,
  });
};

export const useFormations = (format?: MatchFormat) =>
  useQuery({
    queryKey: lookupKeys.formations(format ?? 'all'),
    queryFn: () => lookupApi.formations(format),
    staleTime: Infinity,
    gcTime: Infinity,
  });

const toMap = (items: LookupItem[] | undefined) => new Map(items?.map((item) => [item.value, item]) ?? []);

/** Server-localized labels for enum values, with readable fallbacks while lookups load. */
export const useLabels = () => {
  const { data } = useLookups();

  const maps = useMemo(
    () => ({
      positions: new Map(data?.positions.map((p) => [p.value, p]) ?? []),
      skills: toMap(data?.skillAttributes),
      feet: toMap(data?.preferredFeet),
      formats: toMap(data?.matchFormats),
      awards: toMap(data?.awardTypes),
    }),
    [data],
  );

  const position = useCallback(
    (value: PlayerPosition | null | undefined) =>
      value == null ? '' : (maps.positions.get(value)?.displayName ?? getPositionCode(value)),
    [maps],
  );

  return useMemo(
    () => ({
      ready: !!data,
      positions: data?.positions ?? [],
      skillAttributes: data?.skillAttributes ?? [],
      preferredFeet: data?.preferredFeet ?? [],
      matchFormats: data?.matchFormats ?? [],
      awardTypes: data?.awardTypes ?? [],
      position,
      positionCode: (value: PlayerPosition | null | undefined) =>
        value == null ? '' : (maps.positions.get(value)?.code ?? getPositionCode(value)),
      skill: (value: SkillAttribute) => maps.skills.get(value)?.displayName ?? String(value),
      foot: (value: PreferredFoot | null | undefined) =>
        value == null ? '' : (maps.feet.get(value)?.displayName ?? String(value)),
      format: (value: MatchFormat) => maps.formats.get(value)?.displayName ?? `${value}v${value}`,
      award: (value: MatchAwardType) => maps.awards.get(value)?.displayName ?? String(value),
    }),
    [data, maps, position],
  );
};
