export function BrandLogo({ large = false }: { large?: boolean }) {
  return <span className={`brand-logo ${large ? 'brand-logo-large' : ''}`}>
    <img src="/brand/ddo-transparent.webp" width="1563" height="1563" alt="DDO — Deniz Digital Operate" fetchPriority="high" draggable={false}/>
  </span>;
}
