import type { Tier } from '../types';
import { tierColor } from '../lib/engine';
import { TIER_LABELS } from '../data/snark';

export function TierBadge({ tier, size = 'sm' }: { tier: Tier; size?: 'sm' | 'lg' }) {
  const cls = tierColor(tier);
  const sizeCls =
    size === 'lg' ? 'px-3 py-1 text-sm font-bold' : 'px-2 py-0.5 text-xs font-semibold';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border ${cls} ${sizeCls}`}>
      <span className="opacity-70">T{tier}</span>
      <span>{TIER_LABELS[tier]}</span>
    </span>
  );
}
