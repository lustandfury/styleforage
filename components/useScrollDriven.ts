import { useEffect, useRef } from 'react';

/**
 * Runs `update` on mount and then at most once a frame while the page scrolls or resizes. With reduced motion it
 * runs `still` once instead (show the finished state).
 */
export const useScrollDriven = (reduced: boolean, update: () => void, still: () => void) => {
  const fns = useRef({ update, still });
  fns.current = { update, still };
  useEffect(() => {
    if (reduced) {
      fns.current.still();
      return;
    }
    let frame = 0;
    const run = () => {
      frame = 0;
      fns.current.update();
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(run);
    };
    run();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduced]);
};
