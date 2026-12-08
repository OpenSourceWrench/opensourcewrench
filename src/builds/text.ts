// Splits text into tokens. It knows the syntax, not what's in any build.
export type Token =
  | { type: 'text'; text: string }
  | { type: 'stop' }
  | { type: 'url'; href: string }
  | { type: 'ref'; id: string; part?: 'stages' | { stage: number } }
  | { type: 'diagram'; id: string }
  | { type: 'src'; id: string; at?: string }
  | { type: 'confirm'; text: string }
  | { type: 'bad'; raw: string };

const SPLIT = /(\{[^{}]*\}|[{}]|\bSTOP\b|https?:\/\/[^\s{}]+)/;

function parseReference(raw: string): Token {
  const inner = raw.slice(1, -1);
  let m: RegExpMatchArray | null;
  if (/^[A-MPST][1-9]\d?$/.test(inner)) return { type: 'ref', id: inner };
  if ((m = inner.match(/^(T[1-9]\d?)\.stages$/))) return { type: 'ref', id: m[1], part: 'stages' };
  if ((m = inner.match(/^(T[1-9]\d?)\.stage([1-9])$/))) return { type: 'ref', id: m[1], part: { stage: Number(m[2]) } };
  if ((m = inner.match(/^diagram:([a-z0-9-]+)$/))) return { type: 'diagram', id: m[1] };
  if ((m = inner.match(/^src:([a-z0-9-]+)(?:\|(.+))?$/))) return m[2] ? { type: 'src', id: m[1], at: m[2] } : { type: 'src', id: m[1] };
  if ((m = inner.match(/^confirm:(.*\S.*)$/))) return { type: 'confirm', text: m[1].trim() };
  return { type: 'bad', raw };
}

export function parseText(text: string): Token[] {
  const tokens: Token[] = [];
  const addText = (t: string) => {
    if (!t) return;
    const last = tokens.at(-1);
    if (last?.type === 'text') last.text += t;
    else tokens.push({ type: 'text', text: t });
  };
  for (const piece of text.split(SPLIT)) {
    if (piece === 'STOP') tokens.push({ type: 'stop' });
    else if (piece === '{' || piece === '}') tokens.push({ type: 'bad', raw: piece });
    else if (piece.startsWith('{')) tokens.push(parseReference(piece));
    else if (/^https?:\/\//.test(piece)) {
      const href = piece.replace(/[.,;:)]+$/, '');
      tokens.push({ type: 'url', href });
      addText(piece.slice(href.length));
    } else addText(piece);
  }
  return tokens;
}
