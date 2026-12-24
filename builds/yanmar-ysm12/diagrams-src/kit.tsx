// Shared drawing kit. Every visible word in a diagram goes through <Label>, so
// tests/diagrams.test.ts can check that each one is in the build's own text.
import { useId, type ReactNode, type SVGProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { artFrom } from '../../../scripts/diagram-art';

export const NOT_TO_SCALE = 'not to scale';

/**
 * The shared metals have fixed gradient IDs, and one page can hold several diagrams. This gives each diagram its own,
 * and leaves out the ones it doesn't use.
 */
function ownIds(children: ReactNode, uid: string) {
  // Drawn inside an <svg>, so React knows these are SVG elements, then taken back out of it.
  const markup = renderToStaticMarkup(<svg>{children}</svg>).slice('<svg>'.length, -'</svg>'.length);
  const used = new Set([...markup.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]));
  return markup
    .replace(/<(linearGradient|radialGradient) id="([^"]+)".*?<\/\1>/g, (all, _tag, id) => (used.has(id) ? all : ''))
    .replace(/<g><\/g>/g, '')
    .replace(/(id="|url\(#)(m-|steel-ball|tang)/g, `$1${uid}$2`);
}

export function Diagram({
  title,
  width = 640,
  height,
  children,
}: {
  title: string;
  width?: number;
  height: number;
  children: (ids: { arrow: string; arrowBlue: string }) => ReactNode;
}) {
  const uid = useId().replace(/:/g, '');
  const ids = { arrow: `a${uid}`, arrowBlue: `b${uid}` };
  return (
    <svg
      className="dg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${title} (${NOT_TO_SCALE})`}
      preserveAspectRatio="xMidYMid meet"
    >
      <title>{title}</title>
      <defs>
        <marker id={ids.arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="dg-arrowhead" />
        </marker>
        <marker id={ids.arrowBlue} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="dg-arrowhead-blue" />
        </marker>
      </defs>
      <g dangerouslySetInnerHTML={{ __html: ownIds(children(ids), uid) }} />
      <g className="dg-nts" transform={`translate(${width - 10} ${height - 10})`}>
        <text textAnchor="end" className="dg-nts-text">
          {NOT_TO_SCALE}
        </text>
      </g>
    </svg>
  );
}

type Anchor = 'start' | 'middle' | 'end';

/** Text label. `lines` stacks several phrases; each line is checked separately. */
export function Label({
  x,
  y,
  children,
  lines,
  anchor = 'start',
  size = 'md',
  tone,
  weight,
}: {
  x: number;
  y: number;
  children?: string;
  lines?: string[];
  anchor?: Anchor;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'muted' | 'blue' | 'confirm' | 'stop' | 'inverse';
  weight?: 'bold';
}) {
  const cls = ['dg-label', `dg-${size}`, tone && `dg-tone-${tone}`, weight && 'dg-bold'].filter(Boolean).join(' ');
  const rows = lines ?? [children ?? ''];
  const lh = size === 'sm' ? 18 : size === 'lg' ? 26 : 20;
  return (
    <text x={x} y={y} textAnchor={anchor} className={cls}>
      {rows.map((r, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : lh}>
          {r}
        </tspan>
      ))}
    </text>
  );
}

/** A thin leader line from a part to its label. */
export function Leader({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <g className="dg-leader">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <circle cx={x1} cy={y1} r={2.5} />
    </g>
  );
}

/** Numbered disc for numbered sequences (torque order, assembly order). */
export function Num({ x, y, n, tone = 'ink', r = 12 }: { x: number; y: number; n: string; tone?: 'ink' | 'blue' | 'outline'; r?: number }) {
  return (
    <g className={`dg-num dg-num-${tone}`}>
      <circle cx={x} cy={y} r={r} />
      <text x={x} y={y} dy="0.35em" textAnchor="middle">
        {n}
      </text>
    </g>
  );
}

/** A tag drawn like the site's badges: CONFIRM (amber) or STOP (red). */
export function Tag({ x, y, kind, text, anchor = 'start' }: { x: number; y: number; kind: 'confirm' | 'stop'; text: string; anchor?: Anchor }) {
  const w = text.length * 10 + 16;
  const left = anchor === 'start' ? x : anchor === 'middle' ? x - w / 2 : x - w;
  return (
    <g className={`dg-tag dg-tag-${kind}`}>
      <rect x={left} y={y - 17} width={w} height={24} rx={3} />
      <text x={left + w / 2} y={y} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

export function Arrow({ d, id, className = 'dg-flow' }: { d: string; id: string; className?: string }) {
  return <path d={d} className={className} markerEnd={`url(#${id})`} />;
}

export const P = (props: SVGProps<SVGPathElement>) => <path className="dg-part" {...props} />;
export const R = (props: SVGProps<SVGRectElement>) => <rect className="dg-part" {...props} />;
export const C = (props: SVGProps<SVGCircleElement>) => <circle className="dg-part" {...props} />;

/** Finished art from diagrams-src/art/. See scripts/diagram-art.tsx. */
export const Art = artFrom(import.meta.url);
