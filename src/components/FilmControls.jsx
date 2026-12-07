import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { hoverable } from '../styles/GlobalStyle.js';

// A thin control bar under a <video>: play / pause icon, a seek bar, sound icon.
// Clicking the video itself also plays / pauses.
//
//   const film = useFilm();
//   <video ref={film.ref} {...film.events} />      (no muted attribute)
//   <FilmControls film={film} />
//   film.start()   // play with sound, from code (scrolled into view, …)
//
// Sound is on by default. Browsers refuse to play sound before the visitor has clicked
// or typed anywhere on the site; then start() plays muted and the sound comes on at
// their first click / key (unless they turned it off themselves).
// film.userPaused is true after the viewer pressed Pause, so code that starts the
// video by itself (scrolling into view...) can leave it paused.

export function useFilm() {
  const ref = useRef(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState({ now: 0, total: 0 });   // seconds
  const userMuted = useRef(false);   // pressed "Sound off" themselves
  const waiting = useRef(null);      // remover of the first-gesture listener

  const stopWaiting = () => { waiting.current?.(); waiting.current = null; };
  useEffect(() => stopWaiting, []);

  // Unmute at the first click / key anywhere, except on the film's own controls
  // (those handle sound themselves)
  const unmuteOnGesture = () => {
    if (waiting.current) return;
    const on = (e) => {
      if (e.target.closest?.('[data-film-controls]')) return;
      stopWaiting();
      const v = ref.current;
      if (v && !userMuted.current) v.muted = false;
    };
    const opts = { capture: true };
    ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, on, opts));
    waiting.current = () => ['pointerdown', 'keydown'].forEach((t) => window.removeEventListener(t, on, opts));
  };

  const start = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = userMuted.current;
    v.play().catch(() => {
      if (v.muted) return;           // refused even muted: Play still works
      v.muted = true;                // sound refused: play muted for now
      v.play().catch(() => {});
      unmuteOnGesture();
    });
  };

  const togglePlay = () => {
    const v = ref.current;
    if (v.paused) { userPaused.current = false; v.play(); }
    else { userPaused.current = true; v.pause(); }
  };

  const toggleSound = () => {
    const v = ref.current;
    v.muted = !v.muted;
    userMuted.current = v.muted;
    stopWaiting();
    setMuted(v.muted);
    if (!v.muted && v.paused) { userPaused.current = false; v.play(); }
  };

  return {
    ref,
    userPaused,
    start,
    playing,
    muted,
    togglePlay,
    toggleSound,
    time,
    seek: (t) => { const v = ref.current; if (v) v.currentTime = t; },
    events: {
      onClick: () => togglePlay(),
      onTimeUpdate: (e) => setTime({ now: e.currentTarget.currentTime, total: e.currentTarget.duration || 0 }),
      onLoadedMetadata: (e) => setTime({ now: 0, total: e.currentTarget.duration || 0 }),
      onPlay: () => setPlaying(true),
      onPause: () => setPlaying(false),
      onVolumeChange: (e) => setMuted(e.currentTarget.muted),
    },
  };
}

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: .875rem;
  margin-top: .625rem;
  color: var(--navy);
`;

const Icon = styled.button`
  flex: none;
  display: grid;
  place-items: center;
  width: 1.5rem; height: 1.5rem;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;

  svg { width: 1rem; height: 1rem; display: block; }
  ${hoverable} { &:hover { opacity: .6; } }
  &:focus-visible { outline: .125rem solid var(--navy); outline-offset: .125rem; }
`;

/* The seek bar: a thin navy line that fills as the film plays (a real range input) */
const Seek = styled.input`
  flex: 1;
  min-width: 0;
  height: 1.5rem;
  margin: 0;
  background: transparent;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  --fill: 0%;

  &::-webkit-slider-runnable-track {
    height: .125rem;
    background: linear-gradient(var(--navy), var(--navy)) 0 0 / var(--fill) 100% no-repeat, rgba(7, 38, 71, .2);
  }
  &::-moz-range-track { height: .125rem; background: rgba(7, 38, 71, .2); }
  &::-moz-range-progress { height: .125rem; background: var(--navy); }

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: .625rem; height: .625rem;
    margin-top: -.25rem;
    border-radius: 50%;
    background: var(--navy);
    opacity: 0;
    transition: opacity .2s ease;
  }
  &::-moz-range-thumb { width: .625rem; height: .625rem; border: 0; border-radius: 50%; background: var(--navy); opacity: 0; }

  &:focus-visible::-webkit-slider-thumb { opacity: 1; }
  &:focus-visible::-moz-range-thumb { opacity: 1; }
  ${hoverable} {
    &:hover::-webkit-slider-thumb { opacity: 1; }
    &:hover::-moz-range-thumb { opacity: 1; }
  }
  &:focus-visible { outline: .125rem solid var(--navy); outline-offset: .125rem; }
`;

const PlayIcon = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>;
const PauseIcon = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>;
const SoundIcon = ({ off }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M2 6h2.5L8 3v10L4.5 10H2z" fill="currentColor" stroke="none" />
    {off
      ? <path d="M10.5 6l4 4M14.5 6l-4 4" strokeLinecap="round" />
      : <path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6.3 6.3 0 0 1 0 9" strokeLinecap="round" />}
  </svg>
);

const clock = (t) => `${Math.floor(t / 60)}.${String(Math.floor(t % 60)).padStart(2, '0')}`;

const FullIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
  </svg>
);

// Full screen: the video itself (iPhone Safari only allows its own video player)
const fullscreen = (v) => {
  if (!v) return;
  if (v.requestFullscreen) v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
  else if (v.webkitRequestFullscreen) v.webkitRequestFullscreen();
  else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
};

export default function FilmControls({ film, className }) {
  const { now, total } = film.time;
  const fill = total ? `${(now / total) * 100}%` : '0%';
  return (
    <Bar className={className} data-film-controls>
      <Icon type="button" onClick={film.togglePlay} aria-label={film.playing ? 'Pause' : 'Play'}>
        {film.playing ? <PauseIcon /> : <PlayIcon />}
      </Icon>
      <Seek
        type="range"
        min={0}
        max={total || 1}
        step={0.1}
        value={now}
        onChange={(e) => film.seek(Number(e.target.value))}
        style={{ '--fill': fill }}
        aria-label="Seek"
        aria-valuetext={`${clock(now)} of ${clock(total)}`}
      />
      <Icon type="button" onClick={film.toggleSound} aria-label={film.muted ? 'Sound on' : 'Sound off'}>
        <SoundIcon off={film.muted} />
      </Icon>
      <Icon type="button" onClick={() => fullscreen(film.ref.current)} aria-label="Full screen">
        <FullIcon />
      </Icon>
    </Bar>
  );
}
