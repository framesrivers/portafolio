// Floating arrow that appears after scrolling down and returns to the top of the page
(() => {
  const button = document.createElement('button');
  button.className = 'back-to-top';
  button.type = 'button';
  button.setAttribute('aria-label', 'Back to top');
  button.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(button);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const update = () => button.classList.toggle('is-visible', window.scrollY > window.innerHeight * .8);
  window.addEventListener('scroll', update, { passive: true });
  update();

  button.addEventListener('click', () => {
    const calm = reducedMotion.matches || document.documentElement.classList.contains('motion-off');
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    // Move keyboard focus back to the start of the page too
    document.querySelector('.nav-logo, .case-study-header .wordmark')?.focus({ preventScroll: true });
  });
})();
