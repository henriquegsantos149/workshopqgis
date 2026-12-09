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
