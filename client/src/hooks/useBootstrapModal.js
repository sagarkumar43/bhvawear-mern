import { useCallback, useEffect, useRef } from 'react';
import { Modal } from 'bootstrap';

/**
 * Drive a Bootstrap 5 modal from React.
 * Returns [ref, show, hide]. onHidden runs after the modal finishes closing.
 */
export default function useBootstrapModal(onHidden) {
  const ref = useRef(null);
  const hiddenCb = useRef(onHidden);
  hiddenCb.current = onHidden;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = () => hiddenCb.current?.();
    el.addEventListener('hidden.bs.modal', handler);
    return () => {
      el.removeEventListener('hidden.bs.modal', handler);
      const wasOpen = el.classList.contains('show');
      Modal.getInstance(el)?.dispose();
      if (wasOpen) { // unmounted while open (e.g. route change): clean up Bootstrap's body state
        document.querySelectorAll('.modal-backdrop').forEach(b => b.remove());
        document.body.classList.remove('modal-open');
        document.body.style.removeProperty('overflow');
        document.body.style.removeProperty('padding-right');
      }
    };
  }, []);

  const show = useCallback(() => ref.current && Modal.getOrCreateInstance(ref.current).show(), []);
  const hide = useCallback(() => ref.current && Modal.getInstance(ref.current)?.hide(), []);
  return [ref, show, hide];
}
