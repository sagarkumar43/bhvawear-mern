import { forwardRef, useEffect, useRef, useState } from 'react';

/* One shared IntersectionObserver for every <Reveal> on the page */
let observer;
const callbacks = new WeakMap();
function getObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') return observer;
  observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        callbacks.get(e.target)?.();
        observer.unobserve(e.target);
        callbacks.delete(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  return observer;
}

/**
 * Fades its content up when it scrolls into view (adds .reveal / .visible).
 * <Reveal as="p" className="lead">…</Reveal>
 */
const Reveal = forwardRef(function Reveal({ as: Tag = 'div', className = '', children, ...rest }, fwdRef) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const io = getObserver();
    if (!el || !io) { setVisible(true); return; }
    callbacks.set(el, () => setVisible(true));
    io.observe(el);
    return () => { io.unobserve(el); callbacks.delete(el); };
  }, []);

  const setRefs = node => {
    ref.current = node;
    if (typeof fwdRef === 'function') fwdRef(node);
    else if (fwdRef) fwdRef.current = node;
  };

  return (
    <Tag ref={setRefs} className={`${className} reveal${visible ? ' visible' : ''}`.trim()} {...rest}>
      {children}
    </Tag>
  );
});

export default Reveal;
