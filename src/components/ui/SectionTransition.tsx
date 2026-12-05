/**
 * SectionTransition v3 -- Cinematic dark seam. No white fog, no dark band.
 *
 * Two asymmetric gradient strategies:
 *
 *   dark-to-light : hold dark 30% then ease to light.
 *                   Prevents white fog bloom in dark sections.
 *
 *   light-to-dark : simple linear. The gradient naturally darkens --
 *                   no fog problem exists here, so no correction needed.
 *                   (Previous v2 "arrive dark by 65%" created an ugly
 *                   visible dark band at the bottom of white sections.)
 *
 *   same family   : returns null -- no element rendered.
 */

interface SectionTransitionProps {
  from:    'dark' | 'light' | 'warm';
  to:      'dark' | 'light' | 'warm';
  height?: number;
}

const BG: Record<'dark' | 'light' | 'warm', string> = {
  dark:  'var(--color-surface-dark)',
  light: 'var(--color-surface)',
  warm:  'var(--color-surface-warm)',
};

function buildGradient(fromColor: string, toColor: string, isDarkOrigin: boolean): string {
  if (isDarkOrigin) {
    // dark-to-light: hold dark for 30%, slide to light in remaining 70%.
    // Keeps dark section edge clean; light section sees only a short shadow.
    return `${fromColor} 0%, ${fromColor} 30%, ${toColor} 100%`;
  } else {
    // light-to-dark: plain linear -- no brightness artifact, no correction needed.
    return `${fromColor} 0%, ${toColor} 100%`;
  }
}

export default function SectionTransition({
  from,
  to,
  height = 48,
}: SectionTransitionProps) {
  if (from === to)                        return null;
  if (from === 'light' && to === 'warm')  return null;
  if (from === 'warm'  && to === 'light') return null;

  const fromColor    = BG[from];
  const toColor      = BG[to];
  const isDarkOrigin = from === 'dark';
  const gradient     = buildGradient(fromColor, toColor, isDarkOrigin);

  return (
    <div
      aria-hidden="true"
      style={{
        height:        `${height}px`,
        marginTop:     `-${Math.round(height / 2)}px`,
        marginBottom:  `-${Math.round(height / 2)}px`,
        background:    `linear-gradient(to bottom, ${gradient})`,
        position:      'relative',
        zIndex:        1,
        pointerEvents: 'none',
      }}
    />
  );
}
