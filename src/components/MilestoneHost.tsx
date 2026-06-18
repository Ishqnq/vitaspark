/**
 * Global one-time MILESTONE celebration host (§ Prompt PART 4).
 *
 * Milestones are positive, one-time moments (first check-in, first week, Nth
 * check-in, first report). They are evaluated server-side in the entitlements
 * service and surfaced via `pendingMilestone` on the app state. Celebrated when
 * reached — NEVER shown as a countdown, never comparative to other users, never
 * guilt if unreached. Mounted app-wide so an earn on any screen can celebrate.
 */
import React, { useEffect } from 'react';
import { colors } from '../theme/theme';
import { CelebrationModal } from './celebrate';
import { useAppState } from '../state/AppStateContext';
import { milestones } from '../data/mockData';

export function MilestoneHost() {
  const { pendingMilestone, clearMilestone } = useAppState();
  // The Reports spend ceremony owns the first-report moment, so don't double-pop
  // it here — quietly consume it instead.
  useEffect(() => {
    if (pendingMilestone === 'first_report') clearMilestone();
  }, [pendingMilestone, clearMilestone]);
  const def = pendingMilestone && pendingMilestone !== 'first_report' ? milestones.find((m) => m.id === pendingMilestone) : null;
  return (
    <CelebrationModal
      visible={!!def}
      emoji={def?.emoji ?? '🌟'}
      title={def?.title ?? 'Milestone'}
      blurb={def?.blurb ?? ''}
      accentColor={colors.primary}
      ctaLabel="Nice"
      onClose={clearMilestone}
    />
  );
}
