import { useEffect, useState } from 'react';
import { HERO_WORDS } from '@electromate/shared';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const wait = (milliseconds: number) => new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));
const randomBetween = (minimum: number, maximum: number) => minimum + Math.random() * (maximum - minimum);

export function GlitchWord() {
  const reducedMotion = useReducedMotion();
  const [word, setWord] = useState('ELECTROMATE');
  const [glitching, setGlitching] = useState(false);
  const [transform, setTransform] = useState('');

  useEffect(() => {
    if (reducedMotion) {
      setWord('ELECTROMATE');
      setGlitching(false);
      setTransform('');
      return undefined;
    }

    let cancelled = false;
    const run = async () => {
      while (!cancelled) {
        await wait(2800);
        for (let index = 0; index < HERO_WORDS.length && !cancelled; index += 1) {
          const isFinal = index === HERO_WORDS.length - 1;
          setWord(HERO_WORDS[index] ?? 'ELECTROMATE');
          setGlitching(true);
          for (let step = 0; step < 3 && !cancelled; step += 1) {
            setTransform(`translateX(${randomBetween(-15, 15).toFixed(1)}px) skewX(${randomBetween(-5, 5).toFixed(1)}deg)`);
            await wait(isFinal ? 100 : 80);
          }
          setTransform('');
          if (isFinal) {
            await wait(160);
            setGlitching(false);
          } else {
            setGlitching(false);
            await wait(40);
          }
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [reducedMotion]);

  return (
    <h1 className={`glitch-word ${glitching ? 'glitching' : ''}`} aria-label="ELECTROMATE" aria-live="off" style={{ transform }}>
      {word}
    </h1>
  );
}
