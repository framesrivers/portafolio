// "Contact me" in the menu (and the case-study footer link) opens an email card.
// Without JavaScript the homepage link opens the mail app; case-study links go to the homepage.
(() => {
  const EMAIL = 'hola@marcosuriel.com';
  const dialog = document.createElement('dialog');
  dialog.className = 'contact-dialog';
  dialog.setAttribute('aria-labelledby', 'contact-dialog-title');
  dialog.innerHTML = `
    <div class="contact-card">
      <button class="contact-close" type="button" aria-label="Close">×</button>
      <h2 id="contact-dialog-title">Let’s work <span>together.</span></h2>
      <a class="contact-email" href="mailto:${EMAIL}">${EMAIL}</a>
      <a class="contact-linkedin" href="https://www.linkedin.com/in/marcos-rios-/" target="_blank" rel="noopener">LinkedIn <span aria-hidden="true">↗</span><span class="visually-hidden"> (opens in a new tab)</span></a>
      <div class="contact-actions">
        <button class="contact-copy" type="button">Copy email</button>
        <a class="contact-write" href="mailto:${EMAIL}">Write an email</a>
      </div>
      <p class="contact-status" role="status" aria-live="polite"></p>
    </div>`;
  document.body.appendChild(dialog);

  const copyButton = dialog.querySelector('.contact-copy');
  const status = dialog.querySelector('.contact-status');
  let opener = null;
  let resetTimer;

  const close = () => dialog.close();
  dialog.querySelector('.contact-close').addEventListener('click', close);
  // Clicking the dimmed area outside the card closes it
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('contact-open-page');
    opener?.focus({ preventScroll: true });
  });

  copyButton.addEventListener('click', async () => {
    clearTimeout(resetTimer);
    try {
      await navigator.clipboard.writeText(EMAIL);
      copyButton.textContent = 'Copied';
      status.textContent = 'Email copied.';
    } catch {
      // Clipboard blocked: select the address so it can be copied by hand
      const range = document.createRange();
      range.selectNodeContents(dialog.querySelector('.contact-email'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      status.textContent = 'Press Command or Ctrl + C to copy.';
    }
    resetTimer = setTimeout(() => { copyButton.textContent = 'Copy email'; status.textContent = ''; }, 2400);
  });

  // The menu's Contact me links and the case-study footer link open the card
  const menuLinks = '.nav-island a[href^="mailto:"], #mobile-menu a[href^="mailto:"], .case-study-nav a[href$="#contact"], .linos-template-footer a[href$="#contact"]';
  document.addEventListener('click', event => {
    const link = event.target.closest(menuLinks);
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    opener = link;
    document.querySelector('#mobile-menu[open]')?.close();
    document.documentElement.classList.add('contact-open-page');
    dialog.showModal();
  });
})();
