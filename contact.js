// Contact section: "Contact me" scrolls to it, and "Copy email" copies the address.
// Without JavaScript the links still work.
(() => {
  const section = document.querySelector('#contact');
  const heading = section.querySelector('h2');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Images that load on the way down make the page taller, so keep aiming at the section until things settle
  function goToContact(behavior) {
    const calm = reducedMotion.matches || document.documentElement.classList.contains('motion-off');
    const scroll = () => section.scrollIntoView({ behavior: calm ? 'auto' : behavior });
    document.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
    const watcher = new ResizeObserver(scroll);
    const stop = () => { watcher.disconnect(); ['wheel', 'touchstart', 'keydown'].forEach(type => window.removeEventListener(type, stop)); };
    watcher.observe(document.body);
    ['wheel', 'touchstart', 'keydown'].forEach(type => window.addEventListener(type, stop, { passive: true }));
    setTimeout(stop, 3000);
    scroll();
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#contact"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== '#contact') history.pushState(null, '', '#contact');
    goToContact('smooth');
    heading.focus({ preventScroll: true });
  });
  if (location.hash === '#contact') goToContact('auto');

  // Copy email: the button only shows when this script runs
  const copy = section.querySelector('.contact-copy');
  const address = section.querySelector('.contact-address');
  const result = section.querySelector('.contact-result');
  let clear;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(clear);
    try {
      await navigator.clipboard.writeText(address.textContent);
      result.textContent = 'Email address copied.';
      clear = setTimeout(() => { result.textContent = ''; }, 4000);
    } catch {
      // Copying is blocked: select the address so the visitor can copy it
      getSelection().selectAllChildren(address);
      result.textContent = 'Copying didn’t work. The address is selected so you can copy it.';
    }
  });
})();
