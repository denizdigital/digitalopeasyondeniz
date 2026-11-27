// A lightweight original vector fallback. Never substitutes for the WebGL model.
export function StaticSphere() {
  return <svg className="static-sphere" viewBox="0 0 400 400" role="img" aria-label="Dokuz uzmanlığın oluşturduğu grafit küre">
    <defs>
      <radialGradient id="shell" cx="29%" cy="23%" r="78%"><stop stopColor="#41494c"/><stop offset=".3" stopColor="#242c2e"/><stop offset=".7" stopColor="#111719"/><stop offset="1" stopColor="#040606"/></radialGradient>
      <clipPath id="round"><circle cx="200" cy="200" r="146"/></clipPath>
    </defs>
    <circle cx="200" cy="200" r="146" fill="url(#shell)" stroke="#737d80" strokeWidth=".7"/>
    <g clipPath="url(#round)" fill="none" stroke="#080a0b" strokeWidth="2.2">
      <path d="M141 130 243 113 284 210 219 277 125 241Z M141 130 112 73 M243 113 280 65 M284 210 346 200 M219 277 234 346 M125 241 68 264 M112 73 Q78 169 68 264 M280 65 Q326 112 346 200 M68 264 Q129 322 234 346"/>
    </g>
    <path d="m125 241 94 36 65-67" fill="none" stroke="#1fa5a0" strokeWidth=".6" opacity=".65"/>
  </svg>;
}
