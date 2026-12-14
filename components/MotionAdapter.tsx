'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from 'gsap';

export function MotionAdapter() {
  const router = useRouter();
  const pathname = usePathname();
  const transitioning = useRef(false);
  const firstMount = useRef(true);

  useEffect(() => {
    const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onClick = (event: MouseEvent) => {
      if (
        isReduced() ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = (event.target as Element | null)?.closest('a');
      if (
        !target ||
        (target.target && target.target !== '_self') ||
        target.hasAttribute('download') ||
        target.hasAttribute('data-no-transition')
      ) {
        return;
      }

      let dest: URL;
      try {
        dest = new URL(target.href, window.location.href);
      } catch {
        return;
      }

      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
        return;
      }

      const curtain = document.getElementById('curtain');
      const panel = curtain?.querySelector('.curtain__panel');
      if (!curtain || !panel) return;

      event.preventDefault();
      if (transitioning.current) return;
      transitioning.current = true;

      const href = dest.pathname + dest.search + dest.hash;
      router.prefetch(href);

      gsap.killTweensOf([curtain, panel]);
      gsap
        .timeline({
          onComplete: () => {
            router.push(href);
          },
        })
        .set(curtain, { autoAlpha: 1, pointerEvents: 'auto' })
        .fromTo(
          panel,
          { scaleY: 0, transformOrigin: 'bottom center' },
          { scaleY: 1, duration: 0.36, ease: 'expo.inOut' }
        );
    };

    const onPopState = () => {
      transitioning.current = false;
      const curtain = document.getElementById('curtain');
      if (curtain) {
        gsap.set(curtain, { autoAlpha: 0, pointerEvents: 'none' });
      }
    };

    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPopState);
    };
  }, [router]);

  useEffect(() => {
    if (firstMount.current) {
      firstMount.current = false;
      return;
    }

    const curtain = document.getElementById('curtain');
    const panel = curtain?.querySelector('.curtain__panel');
    transitioning.current = false;

    if (!curtain || !panel) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(curtain, { autoAlpha: 0, pointerEvents: 'none' });
      gsap.set(panel, { scaleY: 0 });
      return;
    }

    gsap.killTweensOf([curtain, panel]);
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(curtain, { autoAlpha: 0, pointerEvents: 'none' });
        },
      })
      .to(panel, {
        scaleY: 0,
        transformOrigin: 'top center',
        duration: 0.44,
        ease: 'expo.out',
      });
  }, [pathname]);

  return null;
}
