/**
 * The Realms model (§2).
 *
 *  Active (MVP):        Physical, Emotional, Environmental, Digital Wellbeing
 *  Fast-follow:         Social, Intellectual   (selectable = false, "Coming soon")
 *  Permanently excluded — DO NOT ADD: Financial, Spiritual, Occupational
 *    (Spiritual is folded into Emotional as a "Reflection & Meaning" module.)
 */

import { colors } from '../theme/theme';

export type RealmId =
  | 'physical'
  | 'emotional'
  | 'environmental'
  | 'digital'
  | 'social'
  | 'intellectual';

export type RealmStatus = 'active' | 'coming-soon';

export interface RealmMeta {
  id: RealmId;
  name: string;
  /** Short verb-y subtitle for selection / cards. */
  tagline: string;
  emoji: string;
  accent: string;
  status: RealmStatus;
  /** Whether onboarding lets the user pick it (Coming-soon realms are disabled). */
  selectable: boolean;
  /** Heavy permission requested inline, value-first, during onboarding (§3.3). */
  permission?: {
    key: string;
    title: string;
    why: string;
  };
}

export const REALMS: Record<RealmId, RealmMeta> = {
  physical: {
    id: 'physical',
    name: 'Physical',
    tagline: 'Movement, sleep & energy',
    emoji: '🏃',
    accent: colors.primary,
    status: 'active',
    selectable: true,
    permission: {
      key: 'health',
      title: 'Health & activity',
      why: 'So we can notice how movement and sleep connect to the rest of your days. Stays on your device.',
    },
  },
  emotional: {
    id: 'emotional',
    name: 'Emotional',
    tagline: 'Mood, reflection & meaning',
    emoji: '💛',
    accent: colors.calories,
    status: 'active',
    selectable: true,
  },
  environmental: {
    id: 'environmental',
    name: 'Environmental',
    tagline: 'Air, weather & surroundings',
    emoji: '🌤️',
    accent: colors.emerald,
    status: 'active',
    selectable: true,
    permission: {
      key: 'location',
      title: 'Approximate location',
      why: 'Only to fetch your local air quality and weather. We never store where you are.',
    },
  },
  digital: {
    id: 'digital',
    name: 'Digital Wellbeing',
    tagline: 'Screen time & balance',
    emoji: '📱',
    accent: colors.screen,
    status: 'active',
    selectable: true,
    permission: {
      key: 'usage',
      title: 'App usage access',
      why: 'To passively summarise your screen time. The breakdown never leaves your phone.',
    },
  },
  social: {
    id: 'social',
    name: 'Social',
    tagline: 'Connection & relationships',
    emoji: '🤝',
    accent: colors.heart,
    status: 'coming-soon',
    selectable: false,
  },
  intellectual: {
    id: 'intellectual',
    name: 'Intellectual',
    tagline: 'Learning & focus',
    emoji: '📚',
    accent: colors.sleep,
    status: 'coming-soon',
    selectable: false,
  },
};

/** Stable display order. */
export const REALM_ORDER: RealmId[] = [
  'physical',
  'emotional',
  'environmental',
  'digital',
  'social',
  'intellectual',
];

export const ACTIVE_REALM_IDS: RealmId[] = REALM_ORDER.filter(
  (id) => REALMS[id].status === 'active'
);

export const COMING_SOON_REALM_IDS: RealmId[] = REALM_ORDER.filter(
  (id) => REALMS[id].status === 'coming-soon'
);

export function getRealm(id: RealmId): RealmMeta {
  return REALMS[id];
}

/** Sort an arbitrary set of realm ids into canonical display order. */
export function orderRealms(ids: RealmId[]): RealmId[] {
  return REALM_ORDER.filter((id) => ids.includes(id));
}
