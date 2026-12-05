// Optional backend endpoint for waitlist submissions (e.g., Cloudflare Worker or Formspree URL).
// When null, emails are stored locally in the browser and the confirmation state is shown immediately.
const WAITLIST_ENDPOINT = null;

const STORAGE_KEY = "safecable_waitlist_email";
const LANG_STORAGE_KEY = "safecable_lang_v2";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SUPPORTED_LANGS = ["fr", "en", "ru", "bg"];

const TRANSLATIONS = {
  fr: {
    pageTitle: "SafeCable — Protection antivol pour câbles de recharge VE",
    metaDescription:
      "Site en cours de développement. Dispositif intelligent pour protéger les câbles et fils des bornes de recharge contre le vol et le vandalisme. Laissez votre e-mail pour l'annonce.",
    brandAria: "SafeCable — accueil",
    langSwitcherAria: "Choix de la langue",
    headerStatusAria: "Statut du projet",
    headerStatus: "EN DÉVELOPPEMENT",
    heroBadge: "Site en cours de développement",
    heroTitleMain: "Protection des câbles de recharge",
    heroTitleAccent: "contre le vol",
    heroSubtitle:
      "Nous concevons un dispositif intelligent pour protéger les câbles et fils des bornes de recharge contre la coupe, l'arrachement et le vandalisme. Laissez votre e-mail pour être averti en premier.",
    emailLabel: "Votre e-mail",
    emailPlaceholder: "nom@exemple.com",
    submitButton: "Être informé",
    privacyNote: "Aucun spam — un seul e-mail le jour du lancement de l'appareil.",
    demo3dLink: "Simulation 3D interactive",
    successTitle: "Vous êtes sur la liste d'attente",
    successPrefix: "Nous enverrons l'annonce de lancement à",
    successSuffix: ".",
    resetEmailButton: "Utiliser un autre e-mail",
    errorEmpty: "Veuillez saisir votre adresse e-mail.",
    errorInvalid: "Vérifiez le format de l'e-mail — ex. nom@exemple.com.",
    errorRequest: "Impossible d'envoyer votre demande. Veuillez réessayer plus tard.",
    guardPanelAria: "Aperçu interactif du dispositif SafeCable",
    svgAria: "Schéma du module de protection SafeCable sur un câble de recharge VE",
    svgStationLabel: "BORNE",
    svgStationPower: "22 kW",
    svgSensorTag: "CAPTEUR VERROU",
    telemetryAria: "Télémétrie de protection",
    telemetryCircuitLabel: "CIRCUIT",
    telemetryLockLabel: "VERROU",
    telemetrySignalLabel: "SIGNAL",
    guardArmed: "SOUS PROTECTION",
    guardAlert: "ALERTE VOL",
    circuitArmed: "FERMÉ",
    circuitAlert: "COUPÉ",
    lockArmed: "ACTIF",
    lockAlert: "VERROUILLÉ",
    signalArmed: "GARDE 24/7",
    signalAlert: "ALARME + PUSH",
    simulateArmedBtn: "Tester le capteur",
    simulateAlertBtn: "Réinitialiser l'alerte",
    panelHint: "Aperçu interactif",
    featuresAria: "Points clés du dispositif",
    feature1Title: "Blindage et verrou physique",
    feature1Desc:
      "Protection du câble et du connecteur de recharge contre la coupe, l'arrachement et le retrait non autorisé.",
    feature2Title: "Alerte instantanée",
    feature2Desc:
      "Les capteurs de tension, de vibration et de coupure détectent toute tentative de vol en une fraction de seconde.",
    feature3Title: "Bornes privées et publiques",
    feature3Desc:
      "Compatible avec les bornes murales Wallbox et les stations publiques AC et DC.",
    footerCopyright: "SafeCable — Protection des câbles de recharge",
    footerStatus: "Site en cours de développement",
  },
  en: {
    pageTitle: "SafeCable — Anti-Theft Protection for EV Charging Cables",
    metaDescription:
      "Website is under construction. Smart hardware protecting EV charger wires and cables from cutting, theft, and vandalism. Leave your email for the launch announcement.",
    brandAria: "SafeCable — home",
    langSwitcherAria: "Language selection",
    headerStatusAria: "Project status",
    headerStatus: "IN DEVELOPMENT",
    heroBadge: "Website is under construction",
    heroTitleMain: "EV charging cable protection",
    heroTitleAccent: "against theft",
    heroSubtitle:
      "We are building a smart security device to protect EV charger wires and cables from cutting, pulling, and vandalism. Leave your email to be notified first at launch.",
    emailLabel: "Your email",
    emailPlaceholder: "name@example.com",
    submitButton: "Notify me at launch",
    privacyNote: "No spam — we will send just one email on launch day.",
    demo3dLink: "Interactive 3D demo",
    successTitle: "You're on the waitlist",
    successPrefix: "We will send the product launch announcement to",
    successSuffix: ".",
    resetEmailButton: "Use another email",
    errorEmpty: "Please enter your email address.",
    errorInvalid: "Please check your email format — e.g. name@example.com.",
    errorRequest: "Could not submit your request. Please try again later.",
    guardPanelAria: "Interactive SafeCable device preview",
    svgAria: "Diagram of the SafeCable security module mounted on an EV charging cable",
    svgStationLabel: "EVSE",
    svgStationPower: "22 kW",
    svgSensorTag: "LOCK SENSOR",
    telemetryAria: "Protection telemetry",
    telemetryCircuitLabel: "CIRCUIT",
    telemetryLockLabel: "LOCK",
    telemetrySignalLabel: "SIGNAL",
    guardArmed: "ARMED",
    guardAlert: "TAMPER ALERT",
    circuitArmed: "CLOSED",
    circuitAlert: "BREACHED",
    lockArmed: "LOCKED",
    lockAlert: "REINFORCED",
    signalArmed: "24/7 GUARD",
    signalAlert: "SIREN + PUSH",
    simulateArmedBtn: "Test tamper sensor",
    simulateAlertBtn: "Reset alert",
    panelHint: "Interactive preview",
    featuresAria: "Key device features",
    feature1Title: "Physical armor & lock",
    feature1Desc:
      "Protects the charging cable and connector against cutting, forced pulling, and unauthorized removal.",
    feature2Title: "Instant tamper alert",
    feature2Desc:
      "Tension, vibration, and loop-continuity sensors detect tampering attempts within fractions of a second.",
    feature3Title: "Home & commercial EVSE",
    feature3Desc:
      "Compatible with residential wallboxes as well as public AC and DC fast-charging stations.",
    footerCopyright: "SafeCable — EV Charging Cable Protection",
    footerStatus: "Website is under construction",
  },
  ru: {
    pageTitle: "SafeCable — Защита кабелей электрозарядок от кражи",
    metaDescription:
      "Сайт находится в разработке. Умное устройство для защиты проводов и зарядных кабелей электромобилей от кражи и вандализма. Оставьте ваш email для анонса выпуска.",
    brandAria: "SafeCable — на главную",
    langSwitcherAria: "Выбор языка",
    headerStatusAria: "Статус проекта",
    headerStatus: "В РАЗРАБОТКЕ",
    heroBadge: "Сайт находится в разработке",
    heroTitleMain: "Защита кабелей электрозарядок",
    heroTitleAccent: "от кражи",
    heroSubtitle:
      "Мы создаём умное устройство для охраны проводов и зарядных кабелей электромобилей от среза, срыва и вандализма. Оставьте ваш email — мы сообщим о выпуске устройства первыми.",
    emailLabel: "Ваш email",
    emailPlaceholder: "name@example.com",
    submitButton: "Сообщить о запуске",
    privacyNote: "Без спама — отправим только одно письмо в день анонса устройства.",
    demo3dLink: "3D-демо работы системы",
    successTitle: "Вы в списке ожидания",
    successPrefix: "Мы отправим анонс выпуска устройства на",
    successSuffix: ".",
    resetEmailButton: "Указать другой email",
    errorEmpty: "Пожалуйста, введите ваш email.",
    errorInvalid: "Проверьте корректность email — например, name@example.com.",
    errorRequest: "Не удалось отправить заявку. Попробуйте ещё раз позже.",
    guardPanelAria: "Интерактивный предпросмотр устройства SafeCable",
    svgAria: "Схема работы защитного модуля SafeCable на зарядном кабеле электромобиля",
    svgStationLabel: "ЭЗС",
    svgStationPower: "22 кВт",
    svgSensorTag: "ДАТЧИК ЗАМКА",
    telemetryAria: "Показатели защиты",
    telemetryCircuitLabel: "ЦЕПЬ",
    telemetryLockLabel: "ЗАМОК",
    telemetrySignalLabel: "СИГНАЛ",
    guardArmed: "ПОД ОХРАНОЙ",
    guardAlert: "ТРЕВОГА ВЗЛОМА",
    circuitArmed: "ЗАМКНУТА",
    circuitAlert: "НАРУШЕНА",
    lockArmed: "АКТИВЕН",
    lockAlert: "БЛОКИРОВКА",
    signalArmed: "24/7 ОХРАНА",
    signalAlert: "ТРЕВОГА + PUSH",
    simulateArmedBtn: "Проверить датчик взлома",
    simulateAlertBtn: "Сбросить тревогу",
    panelHint: "Интерактивный предпросмотр",
    featuresAria: "Ключевые особенности устройства",
    feature1Title: "Физическая броня и замок",
    feature1Desc:
      "Защита кабеля и зарядного коннектора от перекусывания, срыва и несанкционированного снятия.",
    feature2Title: "Мгновенная тревога",
    feature2Desc:
      "Датчики натяжения, вибрации и разрыва цепи фиксируют попытку кражи за доли секунды.",
    feature3Title: "Для дома и коммерческих ЭЗС",
    feature3Desc:
      "Совместимость с настенными зарядками Wallbox и общественными станциями переменного и постоянного тока.",
    footerCopyright: "SafeCable — Защита кабелей зарядных станций",
    footerStatus: "Сайт находится в разработке",
  },
  bg: {
    pageTitle: "SafeCable — Защита на кабели за електромобили от кражба",
    metaDescription:
      "Сайтът е в процес на разработка. Интелигентно устройство за защита на проводници и зарядни кабели за електромобили от кражба и вандализъм. Оставете имейл за анонса.",
    brandAria: "SafeCable — към началото",
    langSwitcherAria: "Избор на език",
    headerStatusAria: "Статус на проекта",
    headerStatus: "В РАЗРАБОТКА",
    heroBadge: "Сайтът е в процес на разработка",
    heroTitleMain: "Защита на зарядните кабели",
    heroTitleAccent: "от кражба",
    heroSubtitle:
      "Създаваме интелигентно устройство за охрана на проводниците и зарядните кабели за електромобили от срязване, изтръгване и вандализъм. Оставете вашия имейл — ще ви известим първи при пускането.",
    emailLabel: "Вашият имейл",
    emailPlaceholder: "name@example.com",
    submitButton: "Извести ме за старта",
    privacyNote: "Без спам — ще изпратим само едно писмо в деня на представянето.",
    demo3dLink: "Интерактивно 3D демо",
    successTitle: "Вече сте в списъка на чакащите",
    successPrefix: "Ще изпратим анонса за пускането на устройството на",
    successSuffix: ".",
    resetEmailButton: "Посочете друг имейл",
    errorEmpty: "Моля, въведете вашия имейл адрес.",
    errorInvalid: "Проверете дали имейлът е коректен — напр. name@example.com.",
    errorRequest: "Неуспешно изпращане на заявката. Моля, опитайте по-късно.",
    guardPanelAria: "Интерактивен преглед на устройството SafeCable",
    svgAria: "Схема на защитния модул SafeCable върху заряден кабел за електромобил",
    svgStationLabel: "ЗС",
    svgStationPower: "22 kW",
    svgSensorTag: "ДАТЧИК КАБЕЛ",
    telemetryAria: "Показатели на защитата",
    telemetryCircuitLabel: "ВЕРИГА",
    telemetryLockLabel: "ЗАКЛЮЧВАНЕ",
    telemetrySignalLabel: "СИГНАЛ",
    guardArmed: "ПОД ОХРАНА",
    guardAlert: "ТРЕВОГА ВЗЛОМ",
    circuitArmed: "ЗАТВОРЕНА",
    circuitAlert: "ПРЕКЪСНАТА",
    lockArmed: "АКТИВНО",
    lockAlert: "БЛОКИРАНО",
    signalArmed: "24/7 ОХРАНА",
    signalAlert: "АЛАРМА + PUSH",
    simulateArmedBtn: "Тест на датчика",
    simulateAlertBtn: "Изключи тревогата",
    panelHint: "Интерактивен преглед",
    featuresAria: "Ключови предимства на устройството",
    feature1Title: "Физическа броня и заключване",
    feature1Desc:
      "Защита на кабела и зарядния конектор от прерязване, изтръгване и неоторизирано премахване.",
    feature2Title: "Мигновена тревога",
    feature2Desc:
      "Сензорите за опън, вибрация и прекъсване на веригата засичат опит за кражба за части от секундата.",
    feature3Title: "За дома и публични станции",
    feature3Desc:
      "Съвместимост с домашни стенни зарядни Wallbox и обществени AC/DC станции.",
    footerCopyright: "SafeCable — Защита на кабели за зарядни станции",
    footerStatus: "Сайтът е в процес на разработка",
  },
};

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("waitlist-form");
  const inputGroup = document.getElementById("input-group");
  const emailInput = document.getElementById("email-input");
  const feedbackEl = document.getElementById("form-feedback");
  const submitBtn = document.getElementById("submit-btn");
  const successPanel = document.getElementById("form-success");
  const savedEmailEl = document.getElementById("saved-email");
  const resetBtn = document.getElementById("reset-email-btn");
  const metaDescription = document.getElementById("meta-description");

  const guardPanel = document.getElementById("guard-panel");
  const guardStatusText = document.getElementById("guard-status-text");
  const metricCircuit = document.getElementById("metric-circuit");
  const metricLock = document.getElementById("metric-lock");
  const metricSignal = document.getElementById("metric-signal");
  const simulateBtn = document.getElementById("simulate-btn");
  const simulateBtnText = document.getElementById("simulate-btn-text");
  const svgStationLabel = document.getElementById("svg-station-label");
  const svgStationPower = document.getElementById("svg-station-power");
  const svgSensorTag = document.getElementById("svg-sensor-tag");
  const langButtons = document.querySelectorAll(".lang-btn");
  const featureCards = document.querySelectorAll(".feature-card");

  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  let currentLang = "fr";
  let currentErrorKey = "";
  let isAlert = false;

  function readStorage(key) {
    try {
      return localStorage.getItem(key) || "";
    } catch {
      return "";
    }
  }

  function writeStorage(key, value) {
    try {
      if (value) {
        localStorage.setItem(key, value);
      } else {
        localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage quota or privacy mode restrictions
    }
  }

  function triggerTransientClass(el, className, durationMs = 380) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    window.setTimeout(() => el.classList.remove(className), durationMs);
  }

  function resolveInitialLanguage() {
    const queryLang = new URLSearchParams(window.location.search).get("lang");
    if (queryLang && SUPPORTED_LANGS.includes(queryLang)) {
      return queryLang;
    }
    const savedLang = readStorage(LANG_STORAGE_KEY);
    if (savedLang && SUPPORTED_LANGS.includes(savedLang)) {
      return savedLang;
    }
    return "fr";
  }

  function setError(errorKey) {
    currentErrorKey = errorKey || "";
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.fr;
    const message = currentErrorKey ? dict[currentErrorKey] || "" : "";

    if (inputGroup) {
      inputGroup.classList.toggle("is-error", Boolean(message));
    }
    if (feedbackEl) {
      feedbackEl.textContent = message;
    }
  }

  function applyGuardState() {
    if (!guardPanel) return;
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.fr;

    guardPanel.classList.toggle("is-alert", isAlert);
    if (simulateBtn) {
      simulateBtn.setAttribute("aria-pressed", String(isAlert));
    }
    if (guardStatusText) {
      guardStatusText.textContent = isAlert ? dict.guardAlert : dict.guardArmed;
    }
    if (metricCircuit) {
      metricCircuit.textContent = isAlert ? dict.circuitAlert : dict.circuitArmed;
    }
    if (metricLock) {
      metricLock.textContent = isAlert ? dict.lockAlert : dict.lockArmed;
    }
    if (metricSignal) {
      metricSignal.textContent = isAlert ? dict.signalAlert : dict.signalArmed;
    }
    if (simulateBtnText) {
      simulateBtnText.textContent = isAlert ? dict.simulateAlertBtn : dict.simulateArmedBtn;
    }
  }

  function applyLanguage(lang) {
    const nextLang = SUPPORTED_LANGS.includes(lang) ? lang : "fr";
    currentLang = nextLang;
    const dict = TRANSLATIONS[nextLang];

    document.documentElement.lang = nextLang;
    document.title = dict.pageTitle;
    if (metaDescription) {
      metaDescription.setAttribute("content", dict.metaDescription);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && dict[key] !== undefined) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (key && dict[key] !== undefined) {
        el.setAttribute("aria-label", dict[key]);
      }
    });

    if (svgStationLabel) svgStationLabel.textContent = dict.svgStationLabel;
    if (svgStationPower) svgStationPower.textContent = dict.svgStationPower;
    if (svgSensorTag) svgSensorTag.textContent = dict.svgSensorTag;

    langButtons.forEach((btn) => {
      const isSelected = btn.getAttribute("data-lang") === nextLang;
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    writeStorage(LANG_STORAGE_KEY, nextLang);

    setError(currentErrorKey);
    applyGuardState();
  }

  function showSuccess(email) {
    if (!form || !successPanel || !savedEmailEl) return;
    savedEmailEl.textContent = email;
    form.hidden = true;
    successPanel.hidden = false;
    successPanel.classList.remove("is-visible");
    void successPanel.offsetWidth;
    successPanel.classList.add("is-visible");
    setError("");
  }

  function showForm() {
    if (!form || !successPanel) return;
    successPanel.classList.remove("is-visible");
    successPanel.hidden = true;
    form.hidden = false;
    if (emailInput) {
      emailInput.focus();
    }
  }

  // Interactive cursor spotlight & subtle 3D tilt on fine-pointer devices
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canHover && !prefersReducedMotion) {
    featureCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });

    if (guardPanel) {
      guardPanel.addEventListener("pointermove", (e) => {
        const rect = guardPanel.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const normX = (x / rect.width - 0.5) * 2;
        const normY = (y / rect.height - 0.5) * 2;
        guardPanel.style.setProperty("--mx", `${x}px`);
        guardPanel.style.setProperty("--my", `${y}px`);
        guardPanel.style.setProperty("--rx", `${(-normY * 2.2).toFixed(2)}deg`);
        guardPanel.style.setProperty("--ry", `${(normX * 2.2).toFixed(2)}deg`);
      });

      guardPanel.addEventListener("pointerleave", () => {
        guardPanel.style.setProperty("--rx", "0deg");
        guardPanel.style.setProperty("--ry", "0deg");
      });
    }
  }

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetLang = btn.getAttribute("data-lang");
      if (targetLang && targetLang !== currentLang) {
        applyLanguage(targetLang);
      }
    });
  });

  applyLanguage(resolveInitialLanguage());

  const existingEmail = readStorage(STORAGE_KEY);
  if (existingEmail && EMAIL_PATTERN.test(existingEmail)) {
    showSuccess(existingEmail);
  }

  if (emailInput) {
    emailInput.addEventListener("input", () => {
      if (currentErrorKey) {
        setError("");
      }
    });
  }

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!emailInput) return;

      const value = emailInput.value.trim();
      if (!value) {
        setError("errorEmpty");
        triggerTransientClass(inputGroup, "is-shake");
        emailInput.focus();
        return;
      }

      if (!EMAIL_PATTERN.test(value)) {
        setError("errorInvalid");
        triggerTransientClass(inputGroup, "is-shake");
        emailInput.focus();
        return;
      }

      if (WAITLIST_ENDPOINT) {
        try {
          if (submitBtn) submitBtn.disabled = true;
          const response = await fetch(WAITLIST_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: value, lang: currentLang }),
          });
          if (!response.ok) {
            throw new Error("Request failed");
          }
        } catch {
          setError("errorRequest");
          triggerTransientClass(inputGroup, "is-shake");
          if (submitBtn) submitBtn.disabled = false;
          return;
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      }

      writeStorage(STORAGE_KEY, value);
      showSuccess(value);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      writeStorage(STORAGE_KEY, "");
      if (emailInput) {
        emailInput.value = "";
      }
      showForm();
    });
  }

  if (simulateBtn && guardPanel) {
    simulateBtn.addEventListener("click", () => {
      isAlert = !isAlert;
      applyGuardState();
      if (isAlert && !prefersReducedMotion) {
        triggerTransientClass(guardPanel, "is-shake");
      }
    });
  }
});
