// Preserve campaign attribution on every direct PAP checkout link.
document.querySelectorAll('[data-pap-checkout]').forEach(link => {
  const baseUrl = link.href;
  const updateUrl = () => {
    const checkout = new URL(baseUrl);
    const attribution = window.getQgisAttribution();
    for (const [key, value] of Object.entries(attribution)) {
      if (value) checkout.searchParams.set(key, value);
    }
    link.href = checkout.toString();
  };
  updateUrl();
  link.addEventListener('click', updateUrl);
});

const bonusBanner = document.getElementById('pap-bonus-banner');
if (bonusBanner) {
  // Midnight after Friday in Brasília: the entire 23:59 minute is included.
  const deadline = Date.parse('2026-12-12T00:00:00-03:00');
  const parts = ['days', 'hours', 'minutes', 'seconds'].map(name =>
    bonusBanner.querySelector(`[data-bonus-${name}]`));
  const updateCountdown = () => {
    const remaining = deadline - Date.now();
    const active = remaining > 0;
    bonusBanner.hidden = !active;
    document.body.classList.toggle('pap-bonus-active', active);
    if (!active) return false;
    const total = Math.ceil(remaining / 1000);
    const values = [Math.floor(total / 86400), Math.floor(total % 86400 / 3600),
      Math.floor(total % 3600 / 60), total % 60];
    parts.forEach((element, index) => {
      element.textContent = String(values[index]).padStart(2, '0');
    });
    return true;
  };
  if (updateCountdown()) {
    // Reserve the actual banner height, including wrapped text and safe area.
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => {
        document.body.style.setProperty('--pap-bonus-height', `${bonusBanner.getBoundingClientRect().height}px`);
      }).observe(bonusBanner);
    }
    const interval = setInterval(() => {
      if (!updateCountdown()) clearInterval(interval);
    }, 1000);
  }
}

const floatingCta = document.getElementById('pap-floating-cta');
const hero = document.getElementById('hero');
if (floatingCta && hero) {
  const updateFloatingCta = () => {
    floatingCta.hidden = hero.getBoundingClientRect().bottom > 0;
  };
  updateFloatingCta();
  new IntersectionObserver(updateFloatingCta, { threshold: 0 }).observe(hero);
}
