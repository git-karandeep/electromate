import { useCallback, useEffect, useState, type RefObject } from 'react';

export const useFullscreen = <T extends HTMLElement>(targetRef: RefObject<T | null>, onChange?: () => void) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggle = useCallback(() => {
    const target = targetRef.current;
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      } else if (target?.requestFullscreen) {
        void target.requestFullscreen().catch(() => undefined);
      }
    } catch {
      // Fullscreen is a progressive enhancement and fails silently.
    }
  }, [targetRef]);

  useEffect(() => {
    const update = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(() => onChange?.(), 150);
    };
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, [onChange]);

  return { isFullscreen, toggleFullscreen: toggle };
};
