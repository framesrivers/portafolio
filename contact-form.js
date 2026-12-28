// Contact form: "Contact me" scrolls to it, and messages are sent through FormSubmit without leaving the page.
// Without JavaScript the link still jumps to the form and the form still posts to FormSubmit.
(() => {
  const section = document.querySelector('#contact');
  const form = section.querySelector('.contact-form');
  const heading = section.querySelector('h2');
  const send = form.querySelector('.contact-send');
  const result = form.querySelector('.contact-result');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Images that load on the way down make the page taller, so keep aiming at the form until things settle
  function goToForm(behavior) {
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
    goToForm('smooth');
    heading.focus({ preventScroll: true });
  });
  if (location.hash === '#contact') goToForm('auto');

  const messages = {
    name: () => 'Enter your name.',
    email: field => field.validity.valueMissing ? 'Enter your email so I can reply.' : 'Enter a full email address, like name@example.com.',
    message: () => 'Write a short message.'
  };
  const fields = Object.keys(messages).map(name => form.elements[name]);
  form.noValidate = true;

  function check(field) {
    if (field.type !== 'email') field.setCustomValidity(field.value.trim() ? '' : 'empty');
    const ok = field.validity.valid;
    field.toggleAttribute('aria-invalid', !ok);
    if (!ok) field.setAttribute('aria-invalid', 'true');
    document.getElementById(field.getAttribute('aria-describedby')).textContent = ok ? '' : messages[field.name](field);
    return ok;
  }
  fields.forEach(field => field.addEventListener('input', () => { if (field.hasAttribute('aria-invalid')) check(field); }));

  let sending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    const wrong = fields.filter(field => !check(field));
    if (wrong.length) { wrong[0].focus(); return; }

    sending = true;
    send.setAttribute('aria-disabled', 'true');
    send.textContent = 'Sending…';
    result.textContent = '';
    try {
      const response = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form), signal: AbortSignal.timeout(20000)
      });
      const reply = await response.json();
      if (!response.ok || String(reply.success) !== 'true') throw new Error(reply.message);
      form.classList.add('is-sent');
      result.textContent = 'Gracias! Your message is on its way. I’ll reply by email.';
      result.focus({ preventScroll: true });
    } catch {
      // The visitor's text stays in the form; the link opens it in their mail app
      const mail = document.createElement('a');
      mail.href = 'mailto:hola@marcosuriel.com?body=' + encodeURIComponent(form.elements.message.value);
      mail.textContent = 'email it to hola@marcosuriel.com';
      result.replaceChildren('Your message didn’t send. Try again, or ', mail, '.');
    }
    sending = false;
    send.removeAttribute('aria-disabled');
    send.textContent = 'Send message';
  });
})();
