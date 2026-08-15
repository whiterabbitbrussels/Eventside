import { useState } from 'react';
import { media, social } from '../data/site';
import { Button } from './Button';

const CENTER = { x: 0, y: 0 };

export function Hero({ reducedMotion }) {
  const [pointer, setPointer] = useState(CENTER);

  const handleMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPointer({
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
    });
  };

  const { x, y } = reducedMotion ? CENTER : pointer;

  const titleTransform = `translate3d(${(x * -8).toFixed(1)}px, ${(y * -8).toFixed(1)}px, 0)`;
  const stackTransform =
    `translateY(-50%) rotateY(${(x * 24).toFixed(1)}deg) rotateX(${(y * -18).toFixed(1)}deg) ` +
    `translate3d(${(x * 10).toFixed(1)}px, ${(y * 10).toFixed(1)}px, 0)`;
  const mainPhotoShadow =
    `${(x * -35).toFixed(0)}px ${(45 - y * 35).toFixed(0)}px 80px rgba(0,0,0,0.55), ` +
    `0 0 0 1px rgba(255,255,255,0.08)`;

  return (
    <section
      className="hero"
      onMouseMove={handleMove}
      onMouseLeave={() => setPointer(CENTER)}
    >
      <div className="hero-copy">
        <div className="hero-eyebrow">Wallonie · Électro · Live</div>
        <h1 className="hero-title" style={{ transform: titleTransform }}>
          Electro
          <br />
          Music
          <br />
          Factory
        </h1>
        <p className="hero-lede">
          Retro Addict &middot; Furax 30 ans &middot; Coone — les plus grandes nuits
          électro de Wallonie.
        </p>
        <div className="hero-actions">
          <Button variant="pink" href="#events">
            Voir les événements
          </Button>
          <Button
            variant="ghost"
            href={social.facebook}
            target="_blank"
            rel="noreferrer"
          >
            Facebook
          </Button>
        </div>
      </div>

      <div className="hero-stack" style={{ transform: stackTransform }}>
        <div className="hero-stack-glow" />

        <div className="hero-photo-accent">
          <div className="hero-photo-accent-inner">
            <img src={media.heroCrowd} alt="Dancefloor Electro Music Factory" />
            <div className="photo-scrim photo-scrim--accent" />
          </div>
        </div>

        <div className="hero-photo-main" style={{ boxShadow: mainPhotoShadow }}>
          <img src={media.heroMain} alt="DJ set Electro Music Factory" />
          <div className="photo-scrim photo-scrim--sheen" />
          <div className="photo-scrim photo-scrim--foot" />
          <div className="photo-scrim photo-scrim--inner" />
        </div>
      </div>
    </section>
  );
}
