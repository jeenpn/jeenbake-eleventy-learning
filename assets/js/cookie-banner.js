document.addEventListener('DOMContentLoaded', function () {
  console.log("🍪 Cookie banner initialized");

  const banner = document.getElementById("cookie-consent-banner");
  if (!banner) return;

  const acceptBtn = document.getElementById("accept-cookies");
  const rejectBtn = document.getElementById("reject-cookies");

  const MAX_AGE_DAYS = 180;

  // Helpers
  function daysSince(timestamp) {
    const now = Date.now();
    return (now - timestamp) / (1000 * 60 * 60 * 24); // days
  }

  function getConsentData() {
    try {
      return JSON.parse(localStorage.getItem("cookieConsentData")) || null;
    } catch (e) {
      return null;
    }
  }

  function setConsentData(value) {
    localStorage.setItem("cookieConsent", value);
    localStorage.setItem("cookieConsentData", JSON.stringify({
      value: value,
      timestamp: Date.now()
    }));
  }

  function isConsentExpired(data) {
    return !data || daysSince(data.timestamp) > MAX_AGE_DAYS;
  }

  const consentData = getConsentData();
  const hasSeenBanner = sessionStorage.getItem("hasSeenBanner");

  // Show banner only if:
  // 1. No valid consent exists OR it's expired
  // 2. Banner hasn't already shown in this session
  if ((isConsentExpired(consentData)) && !hasSeenBanner) {
    setTimeout(() => {
      banner.classList.add("visible");
      sessionStorage.setItem("hasSeenBanner", "true");
    }, 500);
  }

  if (consentData?.value === "accepted" && !isConsentExpired(consentData)) {
    loadTracking();
  }

  acceptBtn?.addEventListener("click", () => {
    setConsentData("accepted");
    banner.classList.remove("visible");
    loadTracking();
  });

  rejectBtn?.addEventListener("click", () => {
    setConsentData("rejected");
    banner.classList.remove("visible");
  });

  function loadTracking() {
    console.log("Loading analytics...");
    // Add your analytics script here
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', 'YOUR_GA_ID');

    const gaScript = document.createElement("script");
    gaScript.src = "https://www.googletagmanager.com/gtag/js?id=YOUR_GA_ID";
    gaScript.async = true;
    document.head.appendChild(gaScript);
  }

  // Optional: Add dev-only reset shortcut
  window.resetConsent = function () {
    localStorage.removeItem("cookieConsent");
    localStorage.removeItem("cookieConsentData");
    sessionStorage.removeItem("hasSeenBanner");
    location.reload();
  };
});
