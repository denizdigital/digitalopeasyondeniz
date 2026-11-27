import { CHANNELS, channelLabel, type Channel } from '../corporate/business';
import './channelLinks.css';

// Line icons in the site's 24px glyph grid; simple outlines that name the platform without copying its artwork.
const ICON: Record<Channel['id'], React.ReactNode> = {
  instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor" stroke="none"/></>,
  linkedin: <><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8 10.5v6M8 7.6v.1M11.5 16.5v-6M11.5 13c0-1.5 1-2.6 2.4-2.6s2.1 1 2.1 2.6v3.5"/></>,
  tiktok: <path d="M13.5 4v10.6a3.1 3.1 0 1 1-3.1-3.1M13.5 4c.4 2.3 2 3.9 4.5 4.1"/>,
  whatsapp: <><path d="M4.4 19.6l1.1-3.6a8 8 0 1 1 3 2.8z"/><path d="M9.3 8.6c.2 2.6 2.6 5.3 5.6 5.9l.9-1.3-1.6-.9-.7.7c-1-.4-2.1-1.5-2.5-2.5l.7-.7-.9-1.6z"/></>,
  form: <><rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8 8.5h8M8 12h8M8 15.5h5"/></>,
};

/** Instagram, LinkedIn, TikTok, WhatsApp and the contact form as round shortcuts; `compact` hides the text labels. */
export function ChannelLinks({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  return <ul className={'channel-links ' + className + (compact ? ' is-compact' : '')}>
    {CHANNELS.map(c => <li key={c.id}>
      <a href={c.href} aria-label={channelLabel(c)} data-verified={c.verified} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        <span className="channel-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[c.id]}</svg></span>
        {!compact && <span className="channel-text"><b>{c.label}</b><small>{c.id === 'form' ? 'Proje talebi' : c.verified ? c.handle : 'Platformu aç'}</small></span>}
      </a>
    </li>)}
  </ul>;
}
