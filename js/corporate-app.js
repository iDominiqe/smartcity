import { PagesRouter } from './pages-router.js';
import { renderHeroDigitalTwin } from './digital-twin.js';
import { init3DPreloader } from './preload-3d.js';

const PRELOAD_LABELS = {
  en: {
    idle: '3D Engine: Standby',
    loading: '3D Engine: Preloading',
    ready: '3D Engine: Preloaded & Ready',
    deferred: '3D Engine: On-Demand (Data Saver)'
  },
  fr: {
    idle: 'Moteur 3D : En attente',
    loading: 'Moteur 3D : Préchargement',
    ready: 'Moteur 3D : Préchargé & Prêt',
    deferred: 'Moteur 3D : À la demande'
  },
  bg: {
    idle: '3D Двигател: В готовност',
    loading: '3D Двигател: Предзареждане',
    ready: '3D Двигател: Предзареден и Готов',
    deferred: '3D Двигател: При отваряне'
  },
  ro: {
    idle: 'Motor 3D: Pregătire',
    loading: 'Motor 3D: Preîncărcare',
    ready: 'Motor 3D: Preîncărcat & Gata',
    deferred: 'Motor 3D: La cerere'
  }
};

const CORP_COPY = {
  en: {
    utilRegion: 'France & European Union Engineering · Since 2015',
    utilPortal: 'Client SCADA Portal',
    utilCityDemo: '3D Solar Microgrid Demo',
    brandTag: 'SOLAR · EV CHARGING · CLIMATE',
    portalBtn: 'Client Portal',
    themeWhite: 'White',
    themeLight: 'Light',
    themeDark: 'Dark',
    heroEyebrow: 'EUROPEAN CLEAN ENERGY & INFRASTRUCTURE ENGINEERING',
    heroTitle: 'Autonomous Solar Microgrids, APER Carports & Protected EV Infrastructure',
    heroSubtitle:
      'Smart-City-Led.com designs and deploys industrial photovoltaic canopies, Na-ion buffered DC fast chargers with anti-theft monitoring, and solar HVAC systems for commercial sites, hospitality, and municipalities.',
    heroCtaPrimary: 'Explore Engineering Solutions',
    heroCtaSecondary: 'Request Technical Study',
    kpi1Val: '11+ Years',
    kpi1Label: 'European Field Deployment',
    kpi2Val: '80 kW DC',
    kpi2Label: 'Off-Grid Solar-to-EV Charging',
    kpi3Val: '100 kWh',
    kpi3Label: 'Sodium-Ion Buffer Storage',
    kpi4Val: '-80% to -90%',
    kpi4Label: 'Solar HVAC Energy Reduction',
    heroCaption: 'NEO® HUWART Commercial Photovoltaic Canopy — APER & Huwart Law Compliant',
    heroCaptionLink: 'View APER Canopy Specs →',
    divEyebrow: 'CORE BUSINESS DIVISIONS',
    divTitle: 'Integrated Hardware & Grid Intelligence',
    divSubtitle:
      'Turnkey photovoltaic structures, rapid DC charging bays with active copper protection, and autonomous climate engineering.',
    div1Kicker: 'DIVISION 01 · SOLAR & APER LAW',
    div1Title: 'Photovoltaic Parking Canopies & Rooftop Microgrids',
    div1Desc:
      'Modular Magnelis ZM310 solar canopies (NEO® HUWART), lightweight glass-free eArc retrofits, RE2020 autonomous homes, and structural BE certifications.',
    div1Btn1: 'NEO® HUWART Canopy',
    div1Btn2: 'Solar Retrofit eArc',
    div1Btn3: '3D Microgrid Demo',
    div2Kicker: 'DIVISION 02 · EV INFRASTRUCTURE',
    div2Title: 'SafeCharge X1 500V DC & Anti-Theft Monitoring',
    div2Desc:
      '60–80 kW direct DC/DC fast chargers paired with 100 kWh Sodium-Ion storage, Nayax contactless payment, and 24/7 acoustic/vibration/cable-loop protection.',
    div2Btn1: 'APER 80 kW DC Canopy',
    div2Btn2: 'Smart RSO Charging',
    div2Btn3: 'SCADA Fleet Portal',
    div2Btn4: 'SafeCable 3D Demo',
    div3Kicker: 'DIVISION 03 · NEO CLIM® & ZEPHYR',
    div3Title: 'Solar Air Conditioning & Zero-Refrigerant Cooling',
    div3Desc:
      'Hybrid AC/DC A+++ solar inverter splits, Season 2027 zero-Capex hospitality mobile AC rentals, and patented ZEPHYR Sun Cooler® thermal shading.',
    div3Btn1: 'NEO Clim® Rental',
    div3Btn2: 'NEO Solar HVAC',
    div3Btn3: 'ZEPHYR Sun Cooler®',
    div4Kicker: 'DIVISION 04 · HYBRID MICROGRIDS',
    div4Title: 'Wind Turbines, Smart LED & Multi-Asset Telemetry',
    div4Desc:
      'Combine solar PV, vertical-axis wind generation, adaptive municipal LED lighting, and real-time asset supervision from one centralized platform.',
    div4Btn1: 'NEO All In One® Storage',
    div4Btn2: 'Engineering & Certs',
    capEyebrow: 'TECHNICAL & REGULATORY ADVANTAGES',
    capTitle: 'Engineered for Grid Autonomy, Compliance & Asset Security',
    capSubtitle:
      'Every installation is backed by structural engineering notes, direct DC efficiency, and continuous remote telemetry.',
    cap1Title: 'APER & Huwart Law Ready',
    cap1Desc:
      'Full compliance roadmaps for commercial car parks (>= 1,500 m²) with vegetated + photovoltaic options and accelerated ROI.',
    cap1Link: 'Read APER Law Guide →',
    cap2Title: 'Anti-Theft Hardware Security',
    cap2Desc:
      'Armored glass cable bays, continuous copper-loop telemetry, HF angle-grinder acoustic detection, and instant operator alerts.',
    cap2Link: 'Open Security Portal →',
    cap2DemoLink: '3D Sleeve & Alarm Demo →',
    cap3Title: 'French Engineering & Plovdiv Hub',
    cap3Desc:
      'Conceived by Smart City Led® in France since 2015 with dedicated assembly and quality control in Plovdiv, Bulgaria.',
    cap3Link: 'Meet Our Team →',
    cap4Title: 'Campsite & Resort Economics',
    cap4Desc:
      'Evaluate electrical simultaneity across mobile-homes and calculate zero-Capex seasonal climate rental margins.',
    cap4Link: 'Open Simultaneity Tool →',
    secDemoEyebrow: 'SECONDARY VISUAL DEMONSTRATION',
    secDemoTitle: 'Interactive 3D Solar Microgrid & City Showcase',
    secDemoDesc:
      'For presentations and municipal workshops, our interactive 3D diorama illustrates daytime PV generation, EV canopy charging, and evening battery dispatch.',
    secDemoBtn: 'Open Secondary 3D City Demo →',
    calcBadge: 'ENGINEERING ESTIMATOR',
    calcTitle: 'Solar PV, Smart LED & EV Autonomy Calculator',
    calcSubtitle:
      'Estimate annual clean energy yield, electricity cost savings, CO2 reduction, and solar EV driving range for your facility.',
    calcRoofLabel: 'Solar Roof / Canopy Area (m²)',
    calcPolesLabel: 'Adaptive Smart LED Luminaires',
    calcEvLabel: 'Daily Fleet / EV Mileage (km)',
    calcSunLabel: 'European Solar Irradiance Profile',
    calcSunSouth: 'Southern Europe / Mediterranean (1,650 kWh/kWp)',
    calcSunCentral: 'Central / Eastern Europe (1,320 kWh/kWp)',
    calcSunNorth: 'Northern Europe (1,050 kWh/kWp)',
    calcOutSolar: 'Annual Solar Generation',
    calcOutSavings: 'Estimated Annual Savings',
    calcOutCo2: 'CO2 Emissions Avoided',
    calcOutEvKm: 'Solar EV Range / Year',
    footerAbout:
      'Engineering autonomous solar canopies, off-grid DC EV charging hubs, smart LED infrastructure, and solar HVAC systems across Europe since 2015.',
    footerDivCol: 'Divisions',
    footerResCol: 'Resources',
    footerContactCol: 'Corporate Contact',
    footerLegal: 'Legal Notices & GDPR',
    footerBlog: 'Engineering Blog (17 Posts)',
    footerSafeCable3d: '3D Cable Anti-Theft Demo',
    footerBottomRight: 'Smart-City-Led.com · European Clean Energy Engineering'
  },
  fr: {
    utilRegion: 'Ingénierie France & Europe · Depuis 2015',
    utilPortal: 'Portail SCADA Client',
    utilCityDemo: 'Démo 3D Micro-Réseau Solaire',
    brandTag: 'SOLAIRE · BORNES VE · CLIMATISATION',
    portalBtn: 'Portail Client',
    themeWhite: 'Blanc',
    themeLight: 'Clair',
    themeDark: 'Sombre',
    heroEyebrow: 'INGÉNIERIE EUROPÉENNE ÉNERGIE SOLAIRE & INFRASTRUCTURES',
    heroTitle: 'Ombrières Solaires APER, Bornes DC Protégées & Micro-Réseaux Autonomes',
    heroSubtitle:
      'Smart-City-Led.com conçoit et déploie des ombrières photovoltaïques industrielles, des bornes rapides DC avec stockage Sodium-Ion anti-vol et des systèmes climatiques solaires pour entreprises, hôtellerie de plein air et collectivités.',
    heroCtaPrimary: 'Découvrir nos Solutions',
    heroCtaSecondary: 'Demander une Étude Technique',
    kpi1Val: '11+ Ans',
    kpi1Label: 'Déploiement Industriel Européen',
    kpi2Val: '80 kW DC',
    kpi2Label: 'Charge Solaire Hors Réseau',
    kpi3Val: '100 kWh',
    kpi3Label: 'Tampon Batterie Sodium-Ion',
    kpi4Val: '-80 à -90 %',
    kpi4Label: 'Économie Climatisation Solaire',
    heroCaption: 'Ombrière Photovoltaïque Commerciale NEO® HUWART — Conforme Loi APER',
    heroCaptionLink: 'Voir la fiche NEO® HUWART →',
    divEyebrow: 'PÔLES D’INGÉNIERIE',
    divTitle: 'Matériel Industriel & Pilotage Énergétique Intégré',
    divSubtitle:
      'Structures photovoltaïques clés en main, stations de charge rapide sécurisées et génie climatique autonome.',
    div1Kicker: 'PÔLE 01 · SOLAIRE & LOI APER',
    div1Title: 'Ombrières de Parking & Micro-Réseaux Toiture',
    div1Desc:
      'Ombrières modulaires Magnelis ZM310 (NEO® HUWART), rétrofit ultra-léger eArc sans verre, maisons autonomes RE2020 et notes de calcul BE certifiées.',
    div1Btn1: 'Ombrière NEO® HUWART',
    div1Btn2: 'Rétrofit Solaire eArc',
    div1Btn3: 'Démo 3D Micro-Réseau',
    div2Kicker: 'PÔLE 02 · INFRASTRUCTURE VE',
    div2Title: 'SafeCharge X1 500V DC & Protection Anti-Vol',
    div2Desc:
      'Bornes rapides DC/DC 60–80 kW couplées au stockage Na-ion 100 kWh, paiement Nayax et surveillance 24/7 acoustique, vibratoire et boucle cuivre.',
    div2Btn1: 'Ombrière APER 80 kW DC',
    div2Btn2: 'Recharge Intelligente RSO',
    div2Btn3: 'Portail Flotte SCADA',
    div2Btn4: 'Démo 3D SafeCable',
    div3Kicker: 'PÔLE 03 · NEO CLIM® & ZEPHYR',
    div3Title: 'Climatisation Solaire & Rafraîchissement Sans Freon',
    div3Desc:
      'Splits inverter hybrides A+++ couplés au solaire, offre Saison 2027 sans investissement pour campings et store thermique breveté ZEPHYR Sun Cooler®.',
    div3Btn1: 'NEO Clim® Location',
    div3Btn2: 'NEO Clim Solaire',
    div3Btn3: 'ZEPHYR Sun Cooler®',
    div4Kicker: 'PÔLE 04 · MICRO-RÉSEAUX HYBRIDES',
    div4Title: 'Éolien Vertical, Éclairage LED & Télémétrie Unifiée',
    div4Desc:
      'Combinez production solaire, éolien vertical, luminaires LED adaptatifs et supervision temps réel multi-sites sur une plateforme unique.',
    div4Btn1: 'Batteries NEO All In One®',
    div4Btn2: 'Notes de Calcul BE',
    capEyebrow: 'ENGAGEMENTS TECHNIQUES & RÉGLEMENTAIRES',
    capTitle: 'Conçu pour l’Autonomie Réseau, la Conformité et la Sécurité',
    capSubtitle:
      'Chaque déploiement s’appuie sur des études structurelles, un rendement DC direct et une télémétrie continue.',
    cap1Title: 'Conformité Loi APER & Huwart',
    cap1Desc:
      'Accompagnement complet des parkings (>= 1 500 m²) avec solutions végétalisées + solaires et rentabilité accélérée.',
    cap1Link: 'Décryptage Loi APER →',
    cap2Title: 'Sécurité Matérielle Anti-Vol',
    cap2Desc:
      'Porte vitrée blindée, boucle de continuité cuivre, détection acoustique meuleuse et alertes opérateur en temps réel.',
    cap2Link: 'Ouvrir le Portail Sécurité →',
    cap2DemoLink: 'Démo 3D Gaine & Alarme →',
    cap3Title: 'Conception France & Atelier Plovdiv',
    cap3Desc:
      'Ingénierie Smart City Led® en France depuis 2015 avec atelier d’assemblage dédié et contrôle qualité à Plovdiv.',
    cap3Link: 'Découvrir l’Équipe →',
    cap4Title: 'Dimensionnement Campings & Hôtellerie',
    cap4Desc:
      'Calculez la simultanéité électrique de vos mobil-homes et estimez vos revenus locatifs saisonniers sans Capex.',
    cap4Link: 'Calculateur Simultanéité →',
    secDemoEyebrow: 'DÉMONSTRATION VISUELLE SECONDAIRE',
    secDemoTitle: 'Démonstration 3D Interactive du Micro-Réseau Solaire',
    secDemoDesc:
      'Pour les présentations commerciales et ateliers techniques, notre maquette 3D secondaire illustre la production solaire, la charge VE et le pilotage nocturne.',
    secDemoBtn: 'Ouvrir la Démo 3D Secondaire →',
    calcBadge: 'ESTIMATEUR D’INGÉNIERIE',
    calcTitle: 'Calculateur de Rendement Solaire, LED & Mobilité VE',
    calcSubtitle:
      'Estimez la production annuelle d’énergie propre, les économies sur facture, le CO2 évité et l’autonomie VE solaire de votre site.',
    calcRoofLabel: 'Surface Solaire Toiture / Ombrière (m²)',
    calcPolesLabel: 'Luminaires Smart LED Adaptatifs',
    calcEvLabel: 'Kilométrage VE Quotidien (km)',
    calcSunLabel: 'Profil d’Ensoleillement Européen',
    calcSunSouth: 'Europe du Sud / Méditerranée (1 650 kWh/kWc)',
    calcSunCentral: 'Europe Centrale / France Nord-Est (1 320 kWh/kWc)',
    calcSunNorth: 'Europe du Nord (1 050 kWh/kWc)',
    calcOutSolar: 'Production Solaire Annuelle',
    calcOutSavings: 'Économies Annuelles Estimées',
    calcOutCo2: 'Émissions CO2 Évitées',
    calcOutEvKm: 'Autonomie VE Solaire / An',
    footerAbout:
      'Conception d’ombrières solaires autonomes, stations de charge DC hors réseau, éclairage LED intelligent et climatisation solaire en Europe depuis 2015.',
    footerDivCol: 'Pôles',
    footerResCol: 'Ressources',
    footerContactCol: 'Contact Direction',
    footerLegal: 'Mentions Légales & RGPD',
    footerBlog: 'Blog Technique (17 Articles)',
    footerSafeCable3d: 'Démo 3D Antivol Câble',
    footerBottomRight: 'Smart-City-Led.com · Ingénierie Énergétique Européenne'
  },
  bg: {
    utilRegion: 'Инженеринг за Франция и Европа · От 2015 г.',
    utilPortal: 'SCADA Портал',
    utilCityDemo: '3D Соларна Демонстрация',
    brandTag: 'СОЛАР · ЗАРЯДНИ СТАНЦИИ · КЛИМАТ',
    portalBtn: 'Клиентски Портал',
    themeWhite: 'Бяла',
    themeLight: 'Светла',
    themeDark: 'Тъмна',
    heroEyebrow: 'ЕВРОПЕЙСКИ ИНЖЕНЕРИНГ ЗА СОЛАРНИ И ЕНЕРГИЙНИ ИНФРАСТРУКТУРИ',
    heroTitle: 'Автономни Соларни Микромрежи, Паркинг Навеси APER и Защитени EV Станции',
    heroSubtitle:
      'Smart-City-Led.com проектира и внедрява индустриални фотоволтаични навеси, бързи DC зарядни станции с Na-ion батерии и анти-кражба мониторинг, както и соларни климатични системи.',
    heroCtaPrimary: 'Разгледай Решенията',
    heroCtaSecondary: 'Заяви Техническо Проучване',
    kpi1Val: '11+ год.',
    kpi1Label: 'Европейски Инженерингов Опит',
    kpi2Val: '80 kW DC',
    kpi2Label: 'Автономно Соларно Зареждане',
    kpi3Val: '100 kWh',
    kpi3Label: 'Натриево-Йонно Съхранение',
    kpi4Val: '-80 до -90%',
    kpi4Label: 'Икономия със Соларен Климатик',
    heroCaption: 'Търговски Фотоволтаичен Навес NEO® HUWART — Съвместим със Закон APER',
    heroCaptionLink: 'Спецификации NEO® HUWART →',
    divEyebrow: 'ОСНОВНИ БИЗНЕС НАПРАВЛЕНИЯ',
    divTitle: 'Интегриран Хардуер и Енергийно Управление',
    divSubtitle:
      'Готови фотоволтаични конструкции, защитени DC зарядни станции и автономни климатични решения.',
    div1Kicker: 'НАПРАВЛЕНИЕ 01 · СОЛАР & APER',
    div1Title: 'Соларни Паркинг Навеси и Покривни Микромрежи',
    div1Desc:
      'Модулни конструкции Magnelis ZM310 (NEO® HUWART), ултралеки панели eArc без стъкло, автономни сгради RE2020 и пълни инженерни сертификати.',
    div1Btn1: 'Навес NEO® HUWART',
    div1Btn2: 'Соларен Ретрофит eArc',
    div1Btn3: '3D Демо Микромрежа',
    div2Kicker: 'НАПРАВЛЕНИЕ 02 · EV ИНФРАСТРУКТУРА',
    div2Title: 'SafeCharge X1 500V DC и Анти-Кражба Мониторинг',
    div2Desc:
      'Бързи DC/DC станции 60–80 kW със 100 kWh Na-ion батерия, безконтактно плащане Nayax и 24/7 акустичен, вибро и кабелен контрол.',
    div2Btn1: 'Навес APER 80 kW DC',
    div2Btn2: 'Умно Зареждане RSO',
    div2Btn3: 'SCADA Портал',
    div2Btn4: '3D Демо SafeCable',
    div3Kicker: 'НАПРАВЛЕНИЕ 03 · NEO CLIM® & ZEPHYR',
    div3Title: 'Соларна Климатизация и Охлаждане без Фреон',
    div3Desc:
      'Хибридни AC/DC инвертори A+++, програма за наем Сезон 2027 без начална инвестиция и патентована щора ZEPHYR Sun Cooler®.',
    div3Btn1: 'NEO Clim® под Наем',
    div3Btn2: 'NEO Соларен Климатик',
    div3Btn3: 'ZEPHYR Sun Cooler®',
    div4Kicker: 'НАПРАВЛЕНИЕ 04 · ХИБРИДНИ МИКРОМРЕЖИ',
    div4Title: 'Вятърни Турбини, Умно LED Осветление и Телеметрия',
    div4Desc:
      'Комбинирайте соларна енергия, вертикални вятърни турбини, адаптивно LED осветление и централизиран мониторинг в реално време.',
    div4Btn1: 'Батерии NEO All In One®',
    div4Btn2: 'Инженерни Сертификати',
    capEyebrow: 'ТЕХНИЧЕСКИ И РЕГУЛАТОРНИ ПРЕДИМСТВА',
    capTitle: 'Създадено за Енергийна Автономност и Сигурност',
    capSubtitle:
      'Всяка система включва инженерни изчисления, висока DC ефективност и непрекъсната отдалечена телеметрия.',
    cap1Title: 'Готовност за Закон APER / Huwart',
    cap1Desc:
      'Пълно съответствие за търговски паркинги (>= 1 500 м²) с озеленени и соларни решения.',
    cap1Link: 'Ръководство APER →',
    cap2Title: 'Анти-Кражба Защита на Медта',
    cap2Desc:
      'Бронирана стъклена врата, контролен шлейф на кабела, ВЧ-детекция на ъглошлайф и мигновени аларми.',
    cap2Link: 'Отвори Портала →',
    cap2DemoLink: '3D Демо Оплетка и Аларма →',
    cap3Title: 'Френски Инженеринг и Цех в Пловдив',
    cap3Desc:
      'Проектирано от Smart City Led® във Франция с монтажен и производствен център в Пловдив, България.',
    cap3Link: 'Нашият Екип →',
    cap4Title: 'Икономика за Къмпинги и Хотели',
    cap4Desc:
      'Калкулатор за електрическа едновременност и оценка на сезонните приходи без начална инвестиция.',
    cap4Link: 'Калкулатор Едновременност →',
    secDemoEyebrow: 'ВТОРОСТЕПЕННА ВИЗУАЛНА ДЕМОНСТРАЦИЯ',
    secDemoTitle: 'Интерактивна 3D Демонстрация на Соларен Град',
    secDemoDesc:
      'Като допълнителна презентационна страница към соларните решения можете да разгледате нашата 3D сцена с дневно производство и зареждане.',
    secDemoBtn: 'Отвори 3D Демонстрацията →',
    calcBadge: 'ИНЖЕНЕРЕН КАЛКУЛАТОР',
    calcTitle: 'Калкулатор за Соларна Енергия, LED и EV Пробег',
    calcSubtitle:
      'Изчислете годишното производство, финансовите спестявания, спестените CO2 емисии и безплатния соларен пробег.',
    calcRoofLabel: 'Соларна Площ (м²)',
    calcPolesLabel: 'Адаптивни Smart LED Осветители',
    calcEvLabel: 'Дневен EV Пробег (км)',
    calcSunLabel: 'Регионален Соларен Профил',
    calcSunSouth: 'Южна Европа / Средиземноморие (1 650 kWh/kWp)',
    calcSunCentral: 'Централна / Източна Европа (1 320 kWh/kWp)',
    calcSunNorth: 'Северна Европа (1 050 kWh/kWp)',
    calcOutSolar: 'Годишно Производство',
    calcOutSavings: 'Годишни Спестявания',
    calcOutCo2: 'Спестени CO2 Емисии',
    calcOutEvKm: 'Соларен EV Пробег / Год.',
    footerAbout:
      'Инженеринг на соларни навеси, автономни DC зарядни станции, адаптивно LED осветление и соларна климатизация в Европа от 2015 г.',
    footerDivCol: 'Направления',
    footerResCol: 'Ресурси',
    footerContactCol: 'Контакти',
    footerLegal: 'Правна Информация & GDPR',
    footerBlog: 'Инженерен Блог (17 Статии)',
    footerSafeCable3d: '3D Анти-Кражба Демо',
    footerBottomRight: 'Smart-City-Led.com · Европейски Енергиен Инженеринг'
  },
  ro: {
    utilRegion: 'Inginerie Franța & Europa · Din 2015',
    utilPortal: 'Portal SCADA Client',
    utilCityDemo: 'Demo 3D Micro-Rețea Solară',
    brandTag: 'SOLAR · STAȚII EV · CLIMATIZARE',
    portalBtn: 'Portal Client',
    themeWhite: 'Albă',
    themeLight: 'Deschisă',
    themeDark: 'Întunecată',
    heroEyebrow: 'INGINERIE EUROPEANĂ ENERGIE SOLARĂ & INFRASTRUCTURĂ',
    heroTitle: 'Micro-Rețele Solare Autonome, Copertine APER & Infrastructură EV Protejată',
    heroSubtitle:
      'Smart-City-Led.com proiectează și instalează copertine fotovoltaice industriale, stații rapide DC cu stocare Na-ion și protecție anti-furt, precum și sisteme HVAC solare.',
    heroCtaPrimary: 'Explorează Soluțiile',
    heroCtaSecondary: 'Solicită Studiu Tehnic',
    kpi1Val: '11+ Ani',
    kpi1Label: 'Experiență Industrială Europeană',
    kpi2Val: '80 kW DC',
    kpi2Label: 'Încărcare Solară Off-Grid',
    kpi3Val: '100 kWh',
    kpi3Label: 'Stocare Sodiu-Ion',
    kpi4Val: '-80% la -90%',
    kpi4Label: 'Economie Climatizare Solară',
    heroCaption: 'Copertină Fotovoltaică Comercială NEO® HUWART — Conformă Legii APER',
    heroCaptionLink: 'Vezi Specificații NEO® HUWART →',
    divEyebrow: 'DIVIZII PRINCIPALE',
    divTitle: 'Hardware Industrial & Inteligență Energetică Integrată',
    divSubtitle:
      'Structuri fotovoltaice la cheie, stații rapide DC securizate și inginerie climatică autonomă.',
    div1Kicker: 'DIVIZIA 01 · SOLAR & LEGEA APER',
    div1Title: 'Copertine Parcări Fotovoltaice & Micro-Rețele Acoperiș',
    div1Desc:
      'Structuri modulare Magnelis ZM310 (NEO® HUWART), retrofit ultra-ușor eArc fără sticlă, case autonome RE2020 și note de calcul BE certificate.',
    div1Btn1: 'Copertină NEO® HUWART',
    div1Btn2: 'Retrofit Solar eArc',
    div1Btn3: 'Demo 3D Micro-Rețea',
    div2Kicker: 'DIVIZIA 02 · INFRASTRUCTURĂ EV',
    div2Title: 'SafeCharge X1 500V DC & Monitorizare Anti-Furt',
    div2Desc:
      'Stații rapide DC/DC 60–80 kW cu stocare Na-ion 100 kWh, plată contactless Nayax și protecție 24/7 acustică, vibrații și buclă cupru.',
    div2Btn1: 'Copertină APER 80 kW DC',
    div2Btn2: 'Încărcare Smart RSO',
    div2Btn3: 'Portal Flotă SCADA',
    div2Btn4: 'Demo 3D SafeCable',
    div3Kicker: 'DIVIZIA 03 · NEO CLIM® & ZEPHYR',
    div3Title: 'Climatizare Solară & Răcire Fără Freon',
    div3Desc:
      'Sisteme split inverter hibride A+++, program de închiriere Sezon 2027 fără investiție inițială și jaluzea termică brevetată ZEPHYR Sun Cooler®.',
    div3Btn1: 'Închiriere NEO Clim®',
    div3Btn2: 'Climatizare Solară NEO',
    div3Btn3: 'ZEPHYR Sun Cooler®',
    div4Kicker: 'DIVIZIA 04 · MICRO-REȚELE HIBRIDE',
    div4Title: 'Turbine Eoliene, Iluminat LED & Telemetrie Unificată',
    div4Desc:
      'Combinați energia solară, turbine eoliene verticale, iluminat LED adaptiv și monitorizare în timp real pe o singură platformă.',
    div4Btn1: 'Baterii NEO All In One®',
    div4Btn2: 'Certificări & Note BE',
    capEyebrow: 'AVANTAJE TEHNICE ȘI DE REGLEMENTARE',
    capTitle: 'Proiectat pentru Autonomie Energetică, Conformitate și Securitate',
    capSubtitle:
      'Fiecare proiect include note de calcul structurale, eficiență DC directă și telemetrie continuă.',
    cap1Title: 'Conformitate Legea APER & Huwart',
    cap1Desc:
      'Soluții complete pentru parcări comerciale (>= 1.500 m²) cu opțiuni vegetale + fotovoltaice.',
    cap1Link: 'Ghid Legea APER →',
    cap2Title: 'Securitate Hardware Anti-Furt',
    cap2Desc:
      'Ușă blindată din sticlă, monitorizare buclă cupru, detecție acustică polizor și alerte imediate.',
    cap2Link: 'Deschide Portalul →',
    cap2DemoLink: 'Demo 3D Manșon & Alarmă →',
    cap3Title: 'Inginerie Franța & Atelier Plovdiv',
    cap3Desc:
      'Dezvoltat de Smart City Led® în Franța din 2015, cu atelier de asamblare dedicat în Plovdiv.',
    cap3Link: 'Echipa Noastră →',
    cap4Title: 'Economie Campinguri & Turism',
    cap4Desc:
      'Evaluați simultaneitatea electrică și calculați veniturile sezoniere fără investiție inițială.',
    cap4Link: 'Calculator Simultaneitate →',
    secDemoEyebrow: 'DEMONSTRAȚIE VIZUALĂ SECUNDARĂ',
    secDemoTitle: 'Demonstrație 3D Interactivă a Micro-Rețelei Solare',
    secDemoDesc:
      'Ca pagină secundară de prezentare pentru soluțiile solare, puteți accesa diorama 3D cu producția fotovoltaică și încărcarea EV.',
    secDemoBtn: 'Deschide Demo-ul 3D Secundar →',
    calcBadge: 'CALCULATOR DE INGINERIE',
    calcTitle: 'Estimator Producție Solară, LED & Autonomie EV',
    calcSubtitle:
      'Estimați producția anuală de energie curată, economiile la factură, reducerea CO2 și autonomia electrică solară.',
    calcRoofLabel: 'Suprafață Solară (m²)',
    calcPolesLabel: 'Corpuri Smart LED Adaptive',
    calcEvLabel: 'Rulaj Zilnic EV (km)',
    calcSunLabel: 'Profil Solar European',
    calcSunSouth: 'Europa de Sud / Mediterană (1.650 kWh/kWp)',
    calcSunCentral: 'Europa Centrală / de Est (1.320 kWh/kWp)',
    calcSunNorth: 'Europa de Nord (1.050 kWh/kWp)',
    calcOutSolar: 'Producție Solară Anuală',
    calcOutSavings: 'Economii Anuale Estimate',
    calcOutCo2: 'Emisii CO2 Evitate',
    calcOutEvKm: 'Autonomie EV Solară / An',
    footerAbout:
      'Inginerie pentru copertine solare autonome, stații de încărcare DC off-grid, iluminat LED inteligent și climatizare solară în Europa din 2015.',
    footerDivCol: 'Divizii',
    footerResCol: 'Resurse',
    footerContactCol: 'Contact Corporativ',
    footerLegal: 'Mențiuni Legale & GDPR',
    footerBlog: 'Blog Tehnic (17 Articole)',
    footerSafeCable3d: 'Demo 3D Anti-Furt Cablu',
    footerBottomRight: 'Smart-City-Led.com · Inginerie Energetică Europeană'
  }
};

class CorporateI18n {
  constructor(initial = 'en') {
    const saved = localStorage.getItem('scl_site_lang');
    this.lang = ['en', 'fr', 'bg', 'ro'].includes(saved) ? saved : initial;
    this.listeners = [];
  }

  get(key) {
    return (CORP_COPY[this.lang] && CORP_COPY[this.lang][key]) || CORP_COPY.en[key] || key;
  }

  setLanguage(lang) {
    if (!CORP_COPY[lang]) return;
    this.lang = lang;
    localStorage.setItem('scl_site_lang', lang);
    document.documentElement.lang = lang;
    this.applyToDOM();
    this.listeners.forEach((fn) => fn(lang));
  }

  onChange(fn) {
    this.listeners.push(fn);
  }

  applyToDOM() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = this.get(key);
    });
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.getAttribute('data-lang') === this.lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }
}

const VALID_THEMES = ['white', 'light', 'dark'];
const THEME_COLORS = {
  white: '#ffffff',
  light: '#0f172a',
  dark: '#020617'
};

function applySiteTheme(theme) {
  const safeTheme = VALID_THEMES.includes(theme) ? theme : 'light';
  document.documentElement.setAttribute('data-theme', safeTheme);
  localStorage.setItem('scl_theme', safeTheme);
  localStorage.setItem('scl_portal_theme', safeTheme);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', THEME_COLORS[safeTheme]);
  }

  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    const active = btn.getAttribute('data-set-theme') === safeTheme;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function initCorporateApp() {
  const savedTheme = localStorage.getItem('scl_theme') || localStorage.getItem('scl_portal_theme') || 'light';
  applySiteTheme(savedTheme);

  const i18n = new CorporateI18n('en');
  i18n.applyToDOM();

  const heroTwinStage = document.getElementById('hero-twin-stage');
  if (heroTwinStage) {
    renderHeroDigitalTwin(heroTwinStage, i18n.lang);
  }

  let lastPreloadStatus = { state: 'idle', percent: 0 };
  const preloadStatusEl = document.getElementById('preload-3d-status');
  function updatePreloadBadge() {
    if (!preloadStatusEl) return;
    const labels = PRELOAD_LABELS[i18n.lang] || PRELOAD_LABELS.en;
    const baseText = labels[lastPreloadStatus.state] || labels.idle;
    preloadStatusEl.textContent =
      lastPreloadStatus.state === 'loading' && lastPreloadStatus.percent > 0
        ? `${baseText} (${lastPreloadStatus.percent}%)`
        : baseText;
  }

  init3DPreloader({
    onStatusChange: (status) => {
      lastPreloadStatus = status;
      updatePreloadBadge();
    }
  });

  const corpMain = document.getElementById('corporate-main');

  const pagesRouter = new PagesRouter({
    i18n,
    onNavigateHome: (_type, target) => {
      if (target && target.startsWith('#')) {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    onOpenAcStudio: () => {
      window.location.href = 'city-demo.html#ac-studio';
    },
    onOpenHomeStudio: () => {
      window.location.href = 'city-demo.html#home-studio';
    },
    onOpenParkingStudio: () => {
      window.location.href = 'city-demo.html#parking-studio';
    },
    onOpenChargerStudio: () => {
      window.location.href = 'city-demo.html#charger-studio';
    },
    onSubpageToggle: (isOpen) => {
      if (corpMain) corpMain.hidden = isOpen;
    }
  });

  document.addEventListener('click', (e) => {
    const langBtn = e.target.closest('.lang-btn[data-lang]');
    if (langBtn) {
      i18n.setLanguage(langBtn.getAttribute('data-lang'));
      updateCalculator();
      return;
    }
    const themeBtn = e.target.closest('[data-set-theme]');
    if (themeBtn) {
      applySiteTheme(themeBtn.getAttribute('data-set-theme'));
    }
  });

  i18n.onChange(() => {
    pagesRouter.renderMenus();
    i18n.applyToDOM();
    applySiteTheme(document.documentElement.getAttribute('data-theme') || 'light');
    if (heroTwinStage) {
      const currentScenario = heroTwinStage.querySelector('.twin-stage')?.dataset.activeScenario || 'solar';
      renderHeroDigitalTwin(heroTwinStage, i18n.lang, currentScenario);
    }
    updatePreloadBadge();
    if (pagesRouter.activeSlug) {
      pagesRouter.renderSubpage(pagesRouter.activeSlug);
    }
  });

  document.querySelectorAll('[data-open-page]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const slug = el.getAttribute('data-open-page');
      if (slug) {
        e.preventDefault();
        pagesRouter.openPage(slug);
      }
    });
  });

  document.getElementById('btn-brand-home')?.addEventListener('click', (e) => {
    if (pagesRouter.activeSlug) {
      e.preventDefault();
      pagesRouter.closeSubpage();
    }
  });

  // Solar & Smart LED ROI Estimator
  const inputRoof = document.getElementById('calc-roof');
  const inputPoles = document.getElementById('calc-poles');
  const inputEv = document.getElementById('calc-ev');
  const inputSun = document.getElementById('calc-sun');

  function updateCalculator() {
    if (!inputRoof || !inputPoles || !inputEv || !inputSun) return;
    const roofArea = Number(inputRoof.value);
    const ledPoles = Number(inputPoles.value);
    const evDailyKm = Number(inputEv.value);
    const yieldPerKwp = Number(inputSun.value);

    const valRoof = document.getElementById('calc-roof-val');
    const valPoles = document.getElementById('calc-poles-val');
    const valEv = document.getElementById('calc-ev-val');
    if (valRoof) valRoof.textContent = `${roofArea} m²`;
    if (valPoles) valPoles.textContent = `${ledPoles}`;
    if (valEv) valEv.textContent = `${evDailyKm} km`;

    const installedKwp = roofArea * 0.21;
    const annualSolarKwh = Math.round(installedKwp * yieldPerKwp);
    const ledSavedKwh = ledPoles * 310;
    const totalCleanKwh = annualSolarKwh + ledSavedKwh;
    const annualEurSavings = Math.round(totalCleanKwh * 0.24);
    const co2Tonnes = ((totalCleanKwh * 0.38) / 1000).toFixed(1);
    const maxAnnualSolarEvKm = Math.round((annualSolarKwh * 0.35) / 0.16);
    const freeSolarKm = Math.min(maxAnnualSolarEvKm, evDailyKm * 365);

    const outSolar = document.getElementById('calc-res-solar');
    const outSavings = document.getElementById('calc-res-savings');
    const outCo2 = document.getElementById('calc-res-co2');
    const outEvKm = document.getElementById('calc-res-evkm');
    if (outSolar) outSolar.textContent = `${annualSolarKwh.toLocaleString()} kWh`;
    if (outSavings) outSavings.textContent = `€${annualEurSavings.toLocaleString()}`;
    if (outCo2) outCo2.textContent = `${co2Tonnes} t`;
    if (outEvKm) outEvKm.textContent = `${freeSolarKm.toLocaleString()} km`;
  }

  [inputRoof, inputPoles, inputEv, inputSun].forEach((ctrl) => {
    ctrl?.addEventListener('input', updateCalculator);
    ctrl?.addEventListener('change', updateCalculator);
  });
  updateCalculator();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCorporateApp);
} else {
  initCorporateApp();
}
