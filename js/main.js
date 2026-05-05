const SNAP_CONFIG_DEFAULTS = {
  business: {
    address: 'Alšova 815, Nový Bor',
    openingHoursLabel: 'Po–Ne 8:00–20:00'
  },
  contact: {
    phoneDisplay: '722 190 905',
    phoneHref: 'tel:+420722190905'
  },
  form: {
    endpoint: '',
    endpointPlaceholder: '__SNAP_FORM_ENDPOINT__',
    minSecondsBetweenSubmissions: 20,
    lastSubmitStorageKey: 'snap_last_form_submit_ts'
  },
  scripts: {
    analyticsSource: '',
    marketingSource: ''
  }
};

const SNAP_CONFIG = {
  ...SNAP_CONFIG_DEFAULTS,
  ...(window.SNAP_CONFIG || {}),
  business: {
    ...SNAP_CONFIG_DEFAULTS.business,
    ...((window.SNAP_CONFIG && window.SNAP_CONFIG.business) || {})
  },
  contact: {
    ...SNAP_CONFIG_DEFAULTS.contact,
    ...((window.SNAP_CONFIG && window.SNAP_CONFIG.contact) || {})
  },
  form: {
    ...SNAP_CONFIG_DEFAULTS.form,
    ...((window.SNAP_CONFIG && window.SNAP_CONFIG.form) || {})
  },
  scripts: {
    ...SNAP_CONFIG_DEFAULTS.scripts,
    ...((window.SNAP_CONFIG && window.SNAP_CONFIG.scripts) || {})
  }
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
  document.querySelectorAll('.fade-up').forEach((el) => el.classList.add('visible'));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 80);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll('.fade-up').forEach((el) => observer.observe(el));
}

const form = document.getElementById('contact-form');
const formContent = document.getElementById('form-content');
const formSuccess = document.getElementById('form-success');
const formError = document.getElementById('form-error');
const formUnavailable = document.getElementById('form-unavailable');
const submitButton = document.getElementById('contactSubmitBtn');
const submitLabel = document.getElementById('contactSubmitLabel');

const FORM_ENDPOINT_PLACEHOLDER = SNAP_CONFIG.form.endpointPlaceholder;
const formEndpoint = (
  SNAP_CONFIG.form.endpoint ||
  (form ? form.getAttribute('action') || '' : '') ||
  ''
).trim();
const hasRealFormEndpoint =
  Boolean(formEndpoint) && !formEndpoint.includes(FORM_ENDPOINT_PLACEHOLDER);
const MIN_SECONDS_BETWEEN_SUBMISSIONS = Number(SNAP_CONFIG.form.minSecondsBetweenSubmissions) || 20;
const LAST_SUBMIT_TS_KEY = SNAP_CONFIG.form.lastSubmitStorageKey;

if (form && formEndpoint) {
  form.setAttribute('action', formEndpoint);
}

function applyBusinessConfig() {
  document.querySelectorAll('[data-contact-link]').forEach((element) => {
    element.setAttribute('href', SNAP_CONFIG.contact.phoneHref);
  });

  document.querySelectorAll('[data-contact-display]').forEach((element) => {
    element.textContent = SNAP_CONFIG.contact.phoneDisplay;
  });

  document.querySelectorAll('[data-opening-hours]').forEach((element) => {
    element.textContent = SNAP_CONFIG.business.openingHoursLabel;
  });

  document.querySelectorAll('[data-address]').forEach((element) => {
    element.textContent = SNAP_CONFIG.business.address;
  });
}

applyBusinessConfig();

function getLastSubmitTimestamp() {
  try {
    return Number(localStorage.getItem(LAST_SUBMIT_TS_KEY) || 0);
  } catch {
    return 0;
  }
}

function rememberSubmitTimestamp() {
  try {
    localStorage.setItem(LAST_SUBMIT_TS_KEY, String(Date.now()));
  } catch {
    // Ignore storage failures.
  }
}

function validateFormFields() {
  if (!form) {
    return '';
  }

  const nameValue = String(form.elements.name?.value || '').trim();
  const phoneValue = String(form.elements.phone?.value || '').trim();
  const problemValue = String(form.elements.problem?.value || '').trim();
  const phonePattern = /^[0-9+()\s-]{9,20}$/;

  if (nameValue.length < 2) {
    return 'Zadejte prosím jméno (alespoň 2 znaky).';
  }
  if (!phonePattern.test(phoneValue)) {
    return 'Telefonní číslo je ve špatném formátu.';
  }
  if (problemValue.length < 10) {
    return 'Popis problému musí mít alespoň 10 znaků.';
  }

  return '';
}

function showFormError(message) {
  if (!formError) {
    return;
  }
  formError.textContent = message;
  formError.hidden = false;
  formError.classList.add('show');
}

function clearFormError() {
  if (!formError) {
    return;
  }
  formError.textContent = '';
  formError.hidden = true;
  formError.classList.remove('show');
}

function initialiseFormAvailability() {
  if (hasRealFormEndpoint) {
    if (submitButton) {
      submitButton.type = 'submit';
    }
    return;
  }

  if (formUnavailable) {
    formUnavailable.hidden = false;
  }

  if (submitButton) {
    submitButton.type = 'button';
    submitButton.addEventListener('click', () => {
      window.location.href = SNAP_CONFIG.contact.phoneHref;
    });
  }

  if (submitLabel) {
    submitLabel.textContent = `Zavolat ${SNAP_CONFIG.contact.phoneDisplay}`;
  }
}

initialiseFormAvailability();

if (form && formContent && formSuccess) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormError();

    const honeypotField = form.querySelector('input[name="_gotcha"]');
    if (honeypotField && honeypotField.value.trim() !== '') {
      return;
    }

    if (!hasRealFormEndpoint) {
      showFormError(
        `Online formulář zatím není připojený. Nejrychleji se prosím ozvěte telefonicky na ${SNAP_CONFIG.contact.phoneDisplay}.`
      );
      return;
    }

    const validationMessage = validateFormFields();
    if (validationMessage) {
      showFormError(validationMessage);
      return;
    }

    const lastSubmitTimestamp = getLastSubmitTimestamp();
    if (lastSubmitTimestamp > 0) {
      const secondsSinceLastSubmit = Math.floor((Date.now() - lastSubmitTimestamp) / 1000);
      if (secondsSinceLastSubmit < MIN_SECONDS_BETWEEN_SUBMISSIONS) {
        showFormError(
          `Další odeslání je možné za ${MIN_SECONDS_BETWEEN_SUBMISSIONS - secondsSinceLastSubmit} s.`
        );
        return;
      }
    }

    const originalLabel = submitLabel ? submitLabel.textContent : '';

    try {
      if (submitButton) {
        submitButton.disabled = true;
      }
      if (submitLabel) {
        submitLabel.textContent = 'Odesíláme...';
      }

      const response = await fetch(formEndpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: {
          Accept: 'application/json'
        }
      });

      if (!response.ok) {
        let errorMessage = 'Nepodařilo se odeslat formulář. Zkuste to prosím znovu.';
        try {
          const payload = await response.json();
          if (
            payload &&
            Array.isArray(payload.errors) &&
            payload.errors.length > 0 &&
            payload.errors[0].message
          ) {
            errorMessage = payload.errors[0].message;
          }
        } catch {
          // Keep default error message.
        }
        throw new Error(errorMessage);
      }

      rememberSubmitTimestamp();
      formContent.style.display = 'none';
      formSuccess.classList.add('show');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      form.reset();
    } catch (error) {
      showFormError(error.message || 'Nepodařilo se odeslat formulář.');
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
      if (submitLabel) {
        submitLabel.textContent = originalLabel || 'Odeslat poptávku →';
      }
    }
  });
}

const header = document.querySelector('.header');
const backToTop = document.getElementById('backToTop');
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-menu a');
let sectionTops = [];

function recalculateSectionTops() {
  sectionTops = Array.from(sections).map((section) => ({ id: section.id, top: section.offsetTop }));
}

function normalizePathname(pathname) {
  return pathname.replace(/\/index\.html$/, '/');
}

function getSamePageHash(link) {
  const href = link.getAttribute('href') || '';

  if (href.startsWith('#')) {
    return href;
  }

  try {
    const url = new URL(href, window.location.href);
    const currentPath = normalizePathname(window.location.pathname);
    const linkPath = normalizePathname(url.pathname);

    if (url.origin === window.location.origin && linkPath === currentPath) {
      return url.hash;
    }
  } catch {
    // Ignore invalid href values.
  }

  return '';
}

function updateScrollUi() {
  const y = window.scrollY;

  if (header) {
    header.style.boxShadow = y > 50 ? '0 4px 20px rgba(15, 23, 41, 0.08)' : 'none';
  }

  if (backToTop) {
    backToTop.classList.toggle('show', y > 600);
  }

  let current = '';
  sectionTops.forEach((section) => {
    if (y >= section.top - 120) {
      current = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle('active', getSamePageHash(link) === `#${current}`);
  });
}

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

window.addEventListener('scroll', updateScrollUi, { passive: true });
window.addEventListener('resize', () => {
  recalculateSectionTops();
  updateScrollUi();
});
window.addEventListener('load', () => {
  recalculateSectionTops();
  updateScrollUi();
});
recalculateSectionTops();
updateScrollUi();

const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

function closeNavMenu() {
  if (!navToggle || !navMenu) {
    return;
  }
  navMenu.classList.remove('open');
  navToggle.classList.remove('active');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Otevřít menu');
}

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.classList.toggle('active');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Zavřít menu' : 'Otevřít menu');
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNavMenu);
  });

  document.addEventListener('click', (event) => {
    if (
      navMenu.classList.contains('open') &&
      !navMenu.contains(event.target) &&
      !navToggle.contains(event.target)
    ) {
      closeNavMenu();
    }
  });
}

document.querySelectorAll('.faq-question').forEach((button) => {
  button.addEventListener('click', () => {
    const item = button.parentElement;
    const isOpen = item.classList.contains('open');
    item.classList.toggle('open');
    button.setAttribute('aria-expanded', String(!isOpen));
  });
});

// ===== COOKIE CONSENT =====
let _cookieConsent = (() => {
  try {
    return JSON.parse(localStorage.getItem('snap_cookie_consent'));
  } catch {
    return null;
  }
})();

const cookieBanner = document.getElementById('cookieBanner');
const cookieModal = document.getElementById('cookieModal');
const cookieAnalyticsToggle = document.getElementById('cookieAnalytics');
const cookieMarketingToggle = document.getElementById('cookieMarketing');
const cookieSettingsLink = document.getElementById('cookieSettingsLink');
const cookieRejectAllBtn = document.getElementById('cookieRejectAllBtn');
const cookieOpenSettingsBtn = document.getElementById('cookieOpenSettingsBtn');
const cookieAcceptAllBtn = document.getElementById('cookieAcceptAllBtn');
const cookieRejectFromModalBtn = document.getElementById('cookieRejectFromModalBtn');
const cookieSaveSettingsBtn = document.getElementById('cookieSaveSettingsBtn');

let analyticsScriptLoaded = false;
let marketingScriptLoaded = false;

function injectScriptOnce(scriptId, sourceUrl) {
  if (!sourceUrl || document.getElementById(scriptId)) {
    return;
  }

  const script = document.createElement('script');
  script.id = scriptId;
  script.src = sourceUrl;
  script.async = true;
  document.head.appendChild(script);
}

function removeScript(scriptId) {
  const script = document.getElementById(scriptId);
  if (script) {
    script.remove();
  }
}

function syncConsentScripts() {
  const analyticsSource = (SNAP_CONFIG.scripts.analyticsSource || '').trim();
  const marketingSource = (SNAP_CONFIG.scripts.marketingSource || '').trim();

  if (_cookieConsent && _cookieConsent.analytics) {
    if (!analyticsScriptLoaded) {
      injectScriptOnce('snap-analytics-script', analyticsSource);
      analyticsScriptLoaded = true;
    }
  } else {
    removeScript('snap-analytics-script');
    analyticsScriptLoaded = false;
  }

  if (_cookieConsent && _cookieConsent.marketing) {
    if (!marketingScriptLoaded) {
      injectScriptOnce('snap-marketing-script', marketingSource);
      marketingScriptLoaded = true;
    }
  } else {
    removeScript('snap-marketing-script');
    marketingScriptLoaded = false;
  }
}

function showCookieBanner() {
  if (!cookieBanner) {
    return;
  }
  setTimeout(() => cookieBanner.classList.add('show'), 800);
}

function hideCookieBanner() {
  if (cookieBanner) {
    cookieBanner.classList.remove('show');
  }
}

function openCookieSettings() {
  if (_cookieConsent) {
    if (cookieAnalyticsToggle) {
      cookieAnalyticsToggle.checked = Boolean(_cookieConsent.analytics);
    }
    if (cookieMarketingToggle) {
      cookieMarketingToggle.checked = Boolean(_cookieConsent.marketing);
    }
  }

  if (cookieModal) {
    cookieModal.classList.add('show');
  }
}

function closeCookieSettings() {
  if (cookieModal) {
    cookieModal.classList.remove('show');
  }
}

function acceptAllCookies() {
  _cookieConsent = {
    necessary: true,
    analytics: true,
    marketing: true,
    ts: Date.now()
  };
  hideCookieBanner();
  closeCookieSettings();
  applyConsent();
}

function rejectCookies() {
  _cookieConsent = {
    necessary: true,
    analytics: false,
    marketing: false,
    ts: Date.now()
  };
  hideCookieBanner();
  closeCookieSettings();
  applyConsent();
}

function saveCookieSettings() {
  _cookieConsent = {
    necessary: true,
    analytics: cookieAnalyticsToggle ? cookieAnalyticsToggle.checked : false,
    marketing: cookieMarketingToggle ? cookieMarketingToggle.checked : false,
    ts: Date.now()
  };
  hideCookieBanner();
  closeCookieSettings();
  applyConsent();
}

function applyConsent() {
  try {
    localStorage.setItem('snap_cookie_consent', JSON.stringify(_cookieConsent));
  } catch {
    // Ignore localStorage write failures.
  }
  syncConsentScripts();
}

if (cookieSettingsLink) {
  cookieSettingsLink.addEventListener('click', (event) => {
    event.preventDefault();
    openCookieSettings();
  });
}

if (cookieRejectAllBtn) {
  cookieRejectAllBtn.addEventListener('click', rejectCookies);
}
if (cookieOpenSettingsBtn) {
  cookieOpenSettingsBtn.addEventListener('click', openCookieSettings);
}
if (cookieAcceptAllBtn) {
  cookieAcceptAllBtn.addEventListener('click', acceptAllCookies);
}
if (cookieRejectFromModalBtn) {
  cookieRejectFromModalBtn.addEventListener('click', rejectCookies);
}
if (cookieSaveSettingsBtn) {
  cookieSaveSettingsBtn.addEventListener('click', saveCookieSettings);
}

if (cookieModal) {
  cookieModal.addEventListener('click', (event) => {
    if (event.target === cookieModal) {
      closeCookieSettings();
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && cookieModal && cookieModal.classList.contains('show')) {
    closeCookieSettings();
  }
});

if (_cookieConsent) {
  syncConsentScripts();
} else {
  showCookieBanner();
}
