import { STANDALONE } from '../data/site';
import heroPosterImg from '../assets/media/hero-poster.jpg';
import heroLoopMp4 from '../assets/media/hero-loop.mp4';
import heroLoopLiteMp4 from '../assets/media/hero-loop-lite.mp4';
import heroLoopWebm from '../assets/media/hero-loop.webm';
import heroLoopLiteWebm from '../assets/media/hero-loop-lite.webm';

// Tried in order. H.264/MP4 first because Safari's WebM support is unreliable
// and it silently shows a frozen poster instead; WebM stays as the fallback.
// The standalone build uses the lighter encodes to keep the single file small.
const heroVideo = STANDALONE
  ? [heroLoopLiteMp4, heroLoopLiteWebm]
  : [heroLoopMp4, heroLoopWebm];

/**
 * Three fixed layers drifting at different rates behind the page: two blurred
 * colour orbs and the looping concert clip under a dark scrim.
 */
export function Background({ scrollY, reducedMotion }) {
  const shift = (rate) =>
    reducedMotion ? undefined : `translate3d(0, ${(scrollY * rate).toFixed(1)}px, 0)`;

  return (
    <>
      <div className="bg-layer" style={{ transform: shift(0.12) }}>
        <div className="bg-orb bg-orb--violet" />
        <div className="bg-orb bg-orb--cyan" />
      </div>

      <div className="bg-layer" style={{ transform: shift(-0.08) }}>
        <div className="bg-orb bg-orb--pink" />
      </div>

      <div className="bg-video-layer" style={{ transform: shift(0.25) }}>
        <video
          className="bg-video"
          poster={heroPosterImg}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
        >
          {heroVideo.map((src) => (
            <source
              key={src}
              src={src}
              type={src.endsWith('.webm') ? 'video/webm' : 'video/mp4'}
            />
          ))}
        </video>
        <div className="bg-video-scrim" />
      </div>
    </>
  );
}
