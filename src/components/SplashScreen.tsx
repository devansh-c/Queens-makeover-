import { useEffect } from 'react';
import { APP_MODE } from '../firebase';

/**
 * Seamlessly hands off and fades out the zero-JS HTML boot splash (#qm-boot-splash)
 * after React has painted at least two frames. Eliminates white flash, double-splash,
 * and WebView GPU glitches while keeping cold startup fast.
 */
export function SplashScreen({ onFinish }: { onFinish?: () => void }) {
  useEffect(() => {
    const splashEl = document.getElementById('qm-boot-splash');
    if (!splashEl) {
      document.body.style.backgroundColor = '#FFF9FB';
      onFinish?.();
      return;
    }

    if (APP_MODE === 'admin') {
      const subEl = document.getElementById('qm-boot-splash-sub');
      if (subEl) subEl.textContent = 'STUDIO ADMIN CONSOLE';
    }

    let removed = false;
    let raf1 = 0;
    let raf2 = 0;
    let timer = 0;

    const dismiss = () => {
      if (removed) return;
      removed = true;
      document.body.style.backgroundColor = '#FFF9FB';
      splashEl.classList.add('qm-splash-hide');
      window.setTimeout(() => {
        splashEl.remove();
        onFinish?.();
      }, 280);
    };

    splashEl.addEventListener('click', dismiss, { once: true });

    // Wait 2 painted frames + brief settle window so underlying screen is 100% ready
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        timer = window.setTimeout(dismiss, 360);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
      splashEl.removeEventListener('click', dismiss);
    };
  }, [onFinish]);

  return null;
}
