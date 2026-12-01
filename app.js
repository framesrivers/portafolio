'use strict';

const mobileMenu = document.querySelector('#mobile-menu');
const menuButton = document.querySelector('.mobile-menu-button');

menuButton.addEventListener('click', () => {
  mobileMenu.showModal(); document.body.classList.add('dialog-open'); menuButton.setAttribute('aria-expanded', 'true');
  if (motionEnabled && window.gsap) gsap.fromTo(mobileMenu.querySelectorAll('nav a'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .07, ease: 'power3.out' });
});
document.querySelector('.menu-close').addEventListener('click', () => mobileMenu.close());
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => mobileMenu.close()));
mobileMenu.addEventListener('close', () => { document.body.classList.remove('dialog-open'); menuButton.setAttribute('aria-expanded', 'false'); });

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let motionPreference = null;
try { motionPreference = localStorage.getItem('marcos-motion'); } catch {}
let motionEnabled = motionPreference ? motionPreference === 'on' : !reducedMotion.matches;
let motionContext;
let motionMedia;

function updateMotionLabel() {
  document.documentElement.classList.toggle('motion-off', !motionEnabled);
}
function clearMotion() {
  if (motionMedia) { motionMedia.revert(); motionMedia = null; }
  if (motionContext) { motionContext.revert(); motionContext = null; }
}
function reveal(target, trigger, vars = {}) {
  gsap.from(target, { y: 45, opacity: 0, duration: 1.1, ease: 'power3.out', ...vars, scrollTrigger: { trigger: trigger || target, start: 'top 92%', once: true } });
}
function initMotion(animateIntro = true) {
  clearMotion(); updateMotionLabel();
  if (!motionEnabled || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  motionContext = gsap.context(() => {
    if (animateIntro) {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro.from('.hero .line > span', { yPercent: 110, opacity: 0, duration: 1.15, stagger: .12 }, .12)
        .from('.hero-intro', { y: 24, opacity: 0, duration: .9 }, .5);
    }
    gsap.to('.scroll-progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .4 } });
    document.querySelectorAll('.project-visual').forEach(visual => {
      const timeline = gsap.timeline({ scrollTrigger: { trigger: visual, start: 'top 98%', end: 'bottom -30%', scrub: .7 } });
      timeline.fromTo(visual, { scale: .86, opacity: .7 }, { scale: 1, opacity: 1, duration: .35, ease: 'power1.out' })
        .to(visual, { scale: 1, opacity: 1, duration: .4 })
        .to(visual, { scale: .98, opacity: .25, duration: .25, ease: 'none' });
    });
    reveal('.design-quote');
  });
  motionMedia = gsap.matchMedia();
  motionMedia.add('(min-width: 851px)', () => {
    const sidebar = document.querySelector('.work-sidebar');
    ScrollTrigger.create({ trigger: sidebar, start: 'top 130px', end: () => '+=' + Math.max(0, document.querySelector('.project-gallery').offsetHeight - sidebar.offsetHeight), pin: sidebar, pinSpacing: false, invalidateOnRefresh: true });
    gsap.to('.hero-copy', { y: 70, opacity: .35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 } });
  });
  ScrollTrigger.refresh();
}

reducedMotion.addEventListener('change', event => { if (motionPreference === null) { motionEnabled = !event.matches; initMotion(false); } });
const projectObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) { document.querySelectorAll('[data-index]').forEach(link => link.classList.toggle('is-active', link.dataset.index === entry.target.dataset.project)); } });
}, { rootMargin: '-25% 0px -40% 0px', threshold: 0 });
document.querySelectorAll('.project').forEach(project => projectObserver.observe(project));

initMotion();
window.addEventListener('load', () => { if (window.ScrollTrigger && motionEnabled) ScrollTrigger.refresh(); }, { once: true });
document.fonts.ready.then(() => { if (window.ScrollTrigger && motionEnabled) ScrollTrigger.refresh(); });

// Hero name: hovering the heading cycles "I'm Marcos." through other phrases; a tap steps through them on touch screens
const heroTitle = document.querySelector('#hero-title');
const heroSwap = document.querySelector('.hero-swap-text');
const heroLine = heroSwap.closest('.line');
const heroPhrases = [
  { text: 'Marcos', style: 'name' },
  { text: 'a designer', style: 'serif' },
  { text: 'a creative', style: 'bubble' },
  { text: 'a dreamer', style: 'blue' },
  { text: 'a doer', style: 'mono' },
  { text: 'a go-getter', style: 'bold' }
];
let heroIndex = 0;
let heroTimer = null;

function showHeroPhrase(index) {
  heroIndex = index;
  const phrase = heroPhrases[index];
  heroSwap.textContent = phrase.text;
  heroSwap.dataset.style = phrase.style;
  heroSwap.style.fontSize = '';
  // Keep long phrases on one line: shrink until the line fits its column
  const max = heroLine.clientWidth;
  let size = 1;
  while (heroLine.firstElementChild.scrollWidth > max && size > .6) {
    size -= .05;
    heroSwap.style.fontSize = size + 'em';
  }
  if (motionEnabled) { heroSwap.classList.remove('is-swapping'); void heroSwap.offsetWidth; heroSwap.classList.add('is-swapping'); }
}
function nextHeroPhrase() { showHeroPhrase(heroIndex % (heroPhrases.length - 1) + 1); }
function stopHeroPhrases() { clearInterval(heroTimer); heroTimer = null; if (heroIndex !== 0) showHeroPhrase(0); }

heroTitle.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse' || heroTimer) return;
  nextHeroPhrase();
  heroTimer = setInterval(nextHeroPhrase, 650);
});
heroTitle.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') stopHeroPhrases(); });
heroTitle.addEventListener('click', () => { if (!heroTimer) heroIndex === heroPhrases.length - 1 ? showHeroPhrase(0) : nextHeroPhrase(); });
