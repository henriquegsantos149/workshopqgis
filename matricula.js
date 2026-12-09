// Switch the access period and checkout together at midnight in Brasília.
const accessOfferDeadline = Date.parse('2026-12-10T00:00:00-03:00');
const extendedCheckout = 'https://pay.voompcreators.com.br/RsPxw4zNyx2w5yL1/offer/Dj7u0z';
const standardCheckout = 'https://pay.voompcreators.com.br/D5ImS6WfXBMAGAzc/offer/I6iVNO';
const checkoutLinks = document.querySelectorAll('[data-pap-checkout]');
const accessLabels = document.querySelectorAll('[data-pap-access-duration]');
let extendedOffer;
const updateCheckoutUrl = link => {
  const checkout = new URL(extendedOffer ? extendedCheckout : standardCheckout);
  const attribution = window.getQgisAttribution();
  for (const [key, value] of Object.entries(attribution)) {
    if (value) checkout.searchParams.set(key, value);
  }
  link.href = checkout.toString();
};
const refreshAccessOffer = () => {
  const extended = Date.now() < accessOfferDeadline;
  if (extended === extendedOffer) return;
  extendedOffer = extended;
  accessLabels.forEach(element => {
    element.textContent = extended ? '2 anos' : '1 ano';
  });
  checkoutLinks.forEach(updateCheckoutUrl);
};
refreshAccessOffer();
checkoutLinks.forEach(link => {
  link.addEventListener('click', () => {
    refreshAccessOffer();
    updateCheckoutUrl(link);
  });
});
// Also update tabs left open across the deadline or restored from the background.
setInterval(refreshAccessOffer, 1000);
window.addEventListener('pageshow', refreshAccessOffer);
document.addEventListener('visibilitychange', refreshAccessOffer);

const bonusBanner = document.getElementById('pap-bonus-banner');
if (bonusBanner) {
  // Midnight after Friday in Brasília: the entire 23:59 minute is included.
  const deadline = Date.parse('2026-12-12T00:00:00-03:00');
  const accessMessage = bonusBanner.querySelector('[data-access-banner-message]');
  const countdownLabel = bonusBanner.querySelector('[data-countdown-label]');
  const parts = ['days', 'hours', 'minutes', 'seconds'].map(name =>
    bonusBanner.querySelector(`[data-bonus-${name}]`));
  const updateCountdown = () => {
    const now = Date.now();
    const accessPromotionActive = now < accessOfferDeadline;
    const remaining = (accessPromotionActive ? accessOfferDeadline : deadline) - now;
    accessMessage.hidden = !accessPromotionActive;
    countdownLabel.textContent = accessPromotionActive ? 'Oferta termina em' : 'Bônus terminam em';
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
