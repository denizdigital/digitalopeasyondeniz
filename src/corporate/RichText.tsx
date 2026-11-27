import { parse, type Inline } from '../../server/markdown';

// Blog content as React elements; the source is never inserted as HTML (see server/markdown.ts).
function Parts({ parts }: { parts: Inline[] }) {
  return <>{parts.map((p, i) => p.t === 'b' ? <strong key={i}>{p.v}</strong>
    : p.t === 'link' ? <a key={i} href={p.href} {...(p.href.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{p.v}</a>
    : <span key={i}>{p.v}</span>)}</>;
}
export function RichText({ source }: { source: string }) {
  return <>{parse(source).map((b, i) => {
    if ('text' in b) return b.t === 'h2' ? <h2 key={i}>{b.text}</h2> : <h3 key={i}>{b.text}</h3>;
    if ('parts' in b) return b.t === 'p' ? <p key={i}><Parts parts={b.parts}/></p> : <blockquote key={i}><Parts parts={b.parts}/></blockquote>;
    if ('url' in b) return <figure key={i}><img src={b.url} alt={b.alt} loading="lazy" decoding="async"/></figure>;
    const items = b.items.map((item, j) => <li key={j}><Parts parts={item}/></li>);
    return b.t === 'ul' ? <ul key={i}>{items}</ul> : <ol key={i}>{items}</ol>;
  })}</>;
}
