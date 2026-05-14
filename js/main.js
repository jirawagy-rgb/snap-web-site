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

function getSnapConfig() {
  const runtimeConfig = window.SNAP_CONFIG || {};

  return {
    ...SNAP_CONFIG_DEFAULTS,
    ...runtimeConfig,
    business: {
      ...SNAP_CONFIG_DEFAULTS.business,
      ...(runtimeConfig.business || {})
    },
    contact: {
      ...SNAP_CONFIG_DEFAULTS.contact,
      ...(runtimeConfig.contact || {})
    },
    form: {
      ...SNAP_CONFIG_DEFAULTS.form,
      ...(runtimeConfig.form || {})
    },
    scripts: {
      ...SNAP_CONFIG_DEFAULTS.scripts,
      ...(runtimeConfig.scripts || {})
    }
  };
}

const SNAP_CONFIG = getSnapConfig();

function initRevealAnimations() {
  const revealElements = document.querySelectorAll('.fade-up');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    revealElements.forEach((element) => element.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), index * 80);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((element) => observer.observe(element));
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

function getLastSubmitTimestamp(storageKey) {
  try {
    return Number(localStorage.getItem(storageKey) || 0);
  } catch {
    return 0;
  }
}

function rememberSubmitTimestamp(storageKey) {
  try {
    localStorage.setItem(storageKey, String(Date.now()));
  } catch {
    // Ignore storage failures.
  }
}

function validateFormFields(form) {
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

function showFormError(formError, message) {
  if (!formError) {
    return;
  }

  formError.textContent = message;
  formError.hidden = false;
  formError.classList.add('show');
}

function clearFormError(formError) {
  if (!formError) {
    return;
  }

  formError.textContent = '';
  formError.hidden = true;
  formError.classList.remove('show');
}

function setFormAvailability({
  form,
  formEndpoint,
  formUnavailable,
  hasRealFormEndpoint,
  submitButton,
  submitLabel
}) {
  if (form && formEndpoint) {
    form.setAttribute('action', formEndpoint);
  }

  if (hasRealFormEndpoint) {
    if (formUnavailable) {
      formUnavailable.hidden = true;
    }
    if (submitButton) {
      submitButton.type = 'submit';
    }
    if (submitLabel) {
      submitLabel.textContent = 'Odeslat poptávku';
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

function getFormErrorMessage(payload) {
  if (
    payload &&
    Array.isArray(payload.errors) &&
    payload.errors.length > 0 &&
    payload.errors[0].message
  ) {
    return payload.errors[0].message;
  }

  return 'Nepodařilo se odeslat formulář. Zkuste to prosím znovu.';
}

async function parseFormErrorMessage(response) {
  try {
    return getFormErrorMessage(await response.json());
  } catch {
    return 'Nepodařilo se odeslat formulář. Zkuste to prosím znovu.';
  }
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const formContent = document.getElementById('form-content');
  const formSuccess = document.getElementById('form-success');
  const formError = document.getElementById('form-error');
  const formUnavailable = document.getElementById('form-unavailable');
  const submitButton = document.getElementById('contactSubmitBtn');
  const submitLabel = document.getElementById('contactSubmitLabel');
  const formEndpointPlaceholder = SNAP_CONFIG.form.endpointPlaceholder;
  const formEndpoint = (
    SNAP_CONFIG.form.endpoint ||
    (form ? form.getAttribute('action') || '' : '') ||
    ''
  ).trim();
  const hasRealFormEndpoint =
    Boolean(formEndpoint) && !formEndpoint.includes(formEndpointPlaceholder);
  const minSecondsBetweenSubmissions = Number(SNAP_CONFIG.form.minSecondsBetweenSubmissions) || 20;
  const lastSubmitStorageKey = SNAP_CONFIG.form.lastSubmitStorageKey;

  setFormAvailability({
    form,
    formEndpoint,
    formUnavailable,
    hasRealFormEndpoint,
    submitButton,
    submitLabel
  });

  if (!form || !formContent || !formSuccess) {
    return;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormError(formError);

    const honeypotField = form.querySelector('input[name="_gotcha"]');
    if (honeypotField && honeypotField.value.trim() !== '') {
      return;
    }

    if (!hasRealFormEndpoint) {
      showFormError(
        formError,
        `Online formulář zatím není připojený. Nejrychleji se prosím ozvěte telefonicky na ${SNAP_CONFIG.contact.phoneDisplay}.`
      );
      return;
    }

    const validationMessage = validateFormFields(form);
    if (validationMessage) {
      showFormError(formError, validationMessage);
      return;
    }

    const lastSubmitTimestamp = getLastSubmitTimestamp(lastSubmitStorageKey);
    if (lastSubmitTimestamp > 0) {
      const secondsSinceLastSubmit = Math.floor((Date.now() - lastSubmitTimestamp) / 1000);
      if (secondsSinceLastSubmit < minSecondsBetweenSubmissions) {
        showFormError(
          formError,
          `Další odeslání je možné za ${minSecondsBetweenSubmissions - secondsSinceLastSubmit} s.`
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
        throw new Error(await parseFormErrorMessage(response));
      }

      rememberSubmitTimestamp(lastSubmitStorageKey);
      formContent.style.display = 'none';
      formSuccess.classList.add('show');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      form.reset();
    } catch (error) {
      showFormError(formError, error.message || 'Nepodařilo se odeslat formulář.');
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
      if (submitLabel) {
        submitLabel.textContent = originalLabel || 'Odeslat poptávku';
      }
    }
  });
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

function initScrollUi() {
  const header = document.querySelector('.header');
  const backToTop = document.getElementById('backToTop');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-menu a');
  let sectionTops = [];

  function recalculateSectionTops() {
    sectionTops = Array.from(sections).map((section) => ({
      id: section.id,
      top: section.offsetTop
    }));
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
}

function closeNavMenu(navToggle, navMenu) {
  navMenu.classList.remove('open');
  navToggle.classList.remove('active');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Otevřít menu');
}

function initMobileNavigation() {
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (!navToggle || !navMenu) {
    return;
  }

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.classList.toggle('active');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Zavřít menu' : 'Otevřít menu');
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeNavMenu(navToggle, navMenu));
  });

  document.addEventListener('click', (event) => {
    if (
      navMenu.classList.contains('open') &&
      !navMenu.contains(event.target) &&
      !navToggle.contains(event.target)
    ) {
      closeNavMenu(navToggle, navMenu);
    }
  });
}

function initFaqAccordion() {
  document.querySelectorAll('.faq-question').forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.parentElement;
      const isOpen = item.classList.contains('open');
      item.classList.toggle('open');
      button.setAttribute('aria-expanded', String(!isOpen));
    });
  });
}

function readCookieConsent() {
  try {
    return JSON.parse(localStorage.getItem('snap_cookie_consent'));
  } catch {
    return null;
  }
}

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

function initCookieConsent() {
  let cookieConsent = readCookieConsent();
  let analyticsScriptLoaded = false;
  let marketingScriptLoaded = false;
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

  function syncConsentScripts() {
    const analyticsSource = (SNAP_CONFIG.scripts.analyticsSource || '').trim();
    const marketingSource = (SNAP_CONFIG.scripts.marketingSource || '').trim();

    if (cookieConsent && cookieConsent.analytics) {
      if (!analyticsScriptLoaded) {
        injectScriptOnce('snap-analytics-script', analyticsSource);
        analyticsScriptLoaded = true;
      }
    } else {
      removeScript('snap-analytics-script');
      analyticsScriptLoaded = false;
    }

    if (cookieConsent && cookieConsent.marketing) {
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
    if (cookieConsent) {
      if (cookieAnalyticsToggle) {
        cookieAnalyticsToggle.checked = Boolean(cookieConsent.analytics);
      }
      if (cookieMarketingToggle) {
        cookieMarketingToggle.checked = Boolean(cookieConsent.marketing);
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

  function applyConsent() {
    try {
      localStorage.setItem('snap_cookie_consent', JSON.stringify(cookieConsent));
    } catch {
      // Ignore localStorage write failures.
    }
    syncConsentScripts();
  }

  function acceptAllCookies() {
    cookieConsent = {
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
    cookieConsent = {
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
    cookieConsent = {
      necessary: true,
      analytics: cookieAnalyticsToggle ? cookieAnalyticsToggle.checked : false,
      marketing: cookieMarketingToggle ? cookieMarketingToggle.checked : false,
      ts: Date.now()
    };
    hideCookieBanner();
    closeCookieSettings();
    applyConsent();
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

  if (cookieConsent) {
    syncConsentScripts();
  } else {
    showCookieBanner();
  }
}

function initSite() {
  applyBusinessConfig();
  initRevealAnimations();
  initContactForm();
  initScrollUi();
  initMobileNavigation();
  initFaqAccordion();
  initCookieConsent();
}

initSite();
