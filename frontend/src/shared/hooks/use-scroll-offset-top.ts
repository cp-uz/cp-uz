import { useRef, useState, useEffect } from 'react';

import { getPageScrollElement } from '../lib/page-scroll';

export function useScrollOffsetTop(offset = 0) {
  const elementRef = useRef<HTMLElement | null>(null);
  const [offsetTop, setOffsetTop] = useState(false);

  useEffect(() => {
    const page = getPageScrollElement();
    const target = page ?? window;
    const update = () => {
      const threshold = elementRef.current ? elementRef.current.offsetTop - offset : offset;
      setOffsetTop((page?.scrollTop ?? window.scrollY) > threshold);
    };
    update();
    target.addEventListener('scroll', update, { passive: true });
    return () => target.removeEventListener('scroll', update);
  }, [offset]);

  return { elementRef, offsetTop };
}
