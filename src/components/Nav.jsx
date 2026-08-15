import { useState } from 'react';
import { nav, social, logoUrl, logoInvert } from '../data/site';
import { Button } from './Button';

function LogoBadge() {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = logoUrl && !imgFailed;

  if (showImage) {
    return (
      <img
        className={`nav-logo-mark${logoInvert ? ' is-inverted' : ''}`}
        src={logoUrl}
        alt="Electro Music Factory"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <div className="nav-logo">
      {/* Fallback mark, used until a logo file is dropped in src/assets/brand/. */}
      <svg viewBox="0 0 42 42" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="emfGrad" x1="0" y1="0" x2="42" y2="42">
            <stop offset="0" stopColor="#ff2fb0" />
            <stop offset="1" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        <rect width="42" height="42" rx="10" fill="url(#emfGrad)" />
        <text
          x="50%"
          y="56%"
          textAnchor="middle"
          fontFamily="Anton, sans-serif"
          fontSize="17"
          fill="#08070d"
        >
          EMF
        </text>
      </svg>
    </div>
  );
}

export function Nav({ scrolled }) {
  return (
    <nav className="nav" data-scrolled={scrolled}>
      <div className="nav-brand">
        <LogoBadge />
        <span className="nav-wordmark">
          Electro
          <br />
          Music Factory
        </span>
      </div>

      <div className="nav-links">
        {nav.map((item) => (
          <a key={item.label} href={item.href}>
            {item.label}
          </a>
        ))}
      </div>

      <Button
        variant="pink"
        size="sm"
        href={social.playlist}
        target="_blank"
        rel="noreferrer"
      >
        Retro Addict Playlist
      </Button>
    </nav>
  );
}
