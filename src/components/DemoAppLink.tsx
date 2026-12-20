import { radius, space, touchTarget, type as typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/** Web demo only. A plain link leaves the sample kitchen open and passes no state. */
export function DemoAppLink() {
  const { color } = useTheme();
  return (
    <aside
      aria-label="Demo kitchen"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: space.md,
        padding: space.xs,
        paddingInline: space.md,
        paddingTop: `max(env(safe-area-inset-top), ${space.xs}px)`,
        backgroundColor: color.surfaceAlt,
        borderBottom: `1px solid ${color.border}`,
        color: color.text,
        fontSize: typeScale.caption.fontSize,
        lineHeight: 1.35,
      }}
    >
      <span id="demo-note">Demo changes won’t transfer.</span>
      <a
        href="https://decisioneats.pages.dev/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open full app in a new tab"
        aria-describedby="demo-note"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: space.sm,
          minHeight: touchTarget.standard,
          paddingInline: space.md,
          borderRadius: radius.full,
          backgroundColor: color.accent,
          color: color.accentText,
          textDecoration: 'none',
          fontWeight: typeScale.bodyStrong.fontWeight,
          whiteSpace: 'nowrap',
        }}
      >
        Open full app <span aria-hidden="true">↗</span>
      </a>
    </aside>
  );
}
