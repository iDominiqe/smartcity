export const EV_AND_GROUP_PAGES = {
  'safecharge-x1': {
    category: 'ev',
    badge: {
      en: '500V DC · 100 KWH NA-ION · ANTI-THEFT',
      fr: '500V DC · NA-ION 100 KWH · ANTI-VOL',
      bg: '500V DC · 100 KWH NA-ION · АНТИ-КРАЖБА',
      ro: '500V DC · 100 KWH NA-ION · ANTI-FURT'
    },
    title: {
      en: 'NEO® SafeCharge X1 — 60 kW DC Fast Charger & 100 kWh Na-ion Storage',
      fr: 'NEO® SafeCharge X1 — Borne Rapide 60 kW DC & Batterie Na-ion 100 kWh Anti-Vol',
      bg: 'NEO® SafeCharge X1 — Бърза Зарядна Станция 60 kW DC и 100 kWh Na-ion Батерия',
      ro: 'NEO® SafeCharge X1 — Stație Rapidă 60 kW DC & Stocare Na-ion 100 kWh'
    },
    subtitle: {
      en: 'Armored industrial EV fast charger engineered for commercial parking hubs, fleets, and remote sites — featuring a PIN/QR-locked armored glass copper-protection bay, Sodium-Ion energy buffer, and 24/7 SCADA security telemetry.',
      fr: 'Borne de recharge rapide DC industrielle conçue pour parkings commerciaux, flottes et sites isolés : porte vitrée blindée PIN/QR anti-vol de cuivre, tampon Sodium-Ion 100 kWh et télémétrie SCADA 24/7.',
      bg: 'Индустриална бърза зарядна станция за търговски паркинги и автопаркове с бронирана PIN/QR врата против кражба на мед, буферна Na-ion батерия 100 kWh и 24/7 SCADA телеметрия.',
      ro: 'Stație de încărcare rapidă DC industrială pentru parcări comerciale și flote: ușă blindată cu PIN/QR anti-furt cupru, tampon Na-ion 100 kWh și telemetrie SCADA 24/7.'
    },
    specs: [
      { label: { en: 'DC Fast Output', fr: 'Puissance DC', bg: 'DC Мощност', ro: 'Putere DC Rapidă' }, value: '60 kW · 500V Direct DC' },
      { label: { en: 'Buffer Battery', fr: 'Batterie Tampon', bg: 'Буферна Батерия', ro: 'Baterie Tampon' }, value: '100 kWh Sodium-Ion (Na-ion)' },
      { label: { en: 'Copper Protection', fr: 'Protection Cuivre', bg: 'Защита на кабела', ro: 'Protecție Cupru' }, value: 'PIN / QR Armored Glass Door' },
      { label: { en: 'Anti-Theft Telemetry', fr: 'Capteurs Anti-Vol', bg: 'Сензори за сигурност', ro: 'Telemetrie Anti-Furt' }, value: 'HF Grinder · 3-Axis Vib · Loop' },
      { label: { en: 'Payment Terminal', fr: 'Terminal Paiement', bg: 'Плащане', ro: 'Plată Contactless' }, value: 'Nayax Contactless · OCPP' },
      { label: { en: 'Remote Supervision', fr: 'Supervision', bg: 'Наблюдение', ro: 'Supervizare' }, value: '4G LTE / Wi-Fi SCADA Portal' }
    ],
    highlights: {
      en: [
        'PIN/QR-locked armored glass bay physically encloses the high-value copper CCS2 cable when idle, defeating rapid angle-grinder cable theft.',
        'Continuous SCADA telemetry tracks cable loop resistance (0.38 Ohm baseline), HF acoustic grinder signatures, door tamper contacts, and 3-axis shock sensors in real time.',
        'Integrated 100 kWh Sodium-Ion thermal-safe battery stores daytime Solar PV / Wind generation and delivers 60 kW DC fast charging even on constrained 22 kVA grid connections.',
        'Seamless supervision in the Client SCADA Portal with instant OPERATOR / ADMIN alarm triage, WebSocket push alerts, and multi-site fleet grouping.'
      ],
      fr: [
        'Compartiment vitré blindé déverrouillé par PIN/QR protégeant physiquement le câble CCS2 en cuivre hors session de charge.',
        'Télémétrie anti-vol continue : contrôle de résistance de boucle câble (0,38 Ohm), détection acoustique HF de disqueuse, capteur d’ouverture et accéléromètre 3 axes.',
        'Stockage Sodium-Ion 100 kWh sûr thermiquement pour stocker la production solaire/éolienne de jour et délivrer 60 kW DC même sur raccordement réseau limité.',
        'Supervision directe dans le Portail SCADA Client avec gestion des alertes temps réel et historique de télémétrie par station.'
      ],
      bg: [
        'Брониран стъклен отсек с PIN/QR заключване физически защитава скъпия меден CCS2 кабел извън времето на зареждане.',
        'Непрекъсната SCADA телеметрия следи съпротивлението на кабелната верига, високочестотен звук от ъглошлайф, отваряне на вратата и вибрации.',
        'Вградена термично устойчива батерия Sodium-Ion 100 kWh съхранява дневната соларна или вятърна енергия за 60 kW бързо зареждане без скъп мрежов капацитет.',
        'Директно управление и аларми в реално време през клиентския SCADA портал.'
      ],
      ro: [
        'Compartimentul din sticlă blindată blocat prin PIN/QR protejează fizic cablul CCS2 din cupru când stația nu este utilizată.',
        'Telemetria SCADA monitorizează continuu bucla cablului, semnătura acustică HF de polizor unghiular, contactul ușii și vibrațiile pe 3 axe.',
        'Bateria integrată Sodium-Ion de 100 kWh stochează energia solară/eoliană din timpul zilei și oferă încărcare rapidă la 60 kW DC fără branșament industrial costisitor.',
        'Supervizare completă în Portalul SCADA Client cu alerte instantanee și jurnal de evenimente.'
      ]
    },
    faqs: [
      {
        q: {
          en: 'How does SafeCharge X1 stop EV charger cable theft?',
          fr: 'Comment SafeCharge X1 empêche-t-il le vol des câbles de recharge ?',
          bg: 'Как SafeCharge X1 предотвратява кражбата на зарядни кабели?',
          ro: 'Cum previne SafeCharge X1 furtul cablurilor de încărcare?'
        },
        a: {
          en: 'Between charging sessions the CCS2 cable stays locked behind an armored glass door opened only via driver PIN, Nayax tap, or QR code. Any forced opening, HF cutting signature, or resistance break triggers an immediate SCADA ALARM.',
          fr: 'Entre chaque session, le câble reste verrouillé derrière une porte vitrée blindée accessible uniquement par code PIN, QR ou paiement sans contact. Toute tentative de coupe ou effraction déclenche une alarme SCADA immédiate.',
          bg: 'Между сесиите кабелът остава заключен зад бронирана стъклена врата, която се отваря с PIN/QR или плащане. Всеки опит за срязване или удар задейства мигновена SCADA аларма.',
          ro: 'Între sesiuni cablul rămâne încuiat în spatele ușii din sticlă blindată, deblocată doar prin PIN/QR sau plată. Orice tentativă de tăiere declanșează instantaneu o alarmă SCADA.'
        }
      },
      {
        q: {
          en: 'Why Sodium-Ion (Na-ion) 100 kWh instead of standard Lithium batteries?',
          fr: 'Pourquoi choisir une batterie Sodium-Ion (Na-ion) 100 kWh ?',
          bg: 'Защо Sodium-Ion (Na-ion) 100 kWh вместо стандартна литиева батерия?',
          ro: 'De ce baterie Sodium-Ion (Na-ion) 100 kWh?'
        },
        a: {
          en: 'Sodium-Ion chemistry offers superior thermal stability outdoors, wide winter/summer operating tolerance, zero cobalt dependency, and high cycle durability for daily fast-charging buffers.',
          fr: 'La chimie Sodium-Ion offre une excellente stabilité thermique en extérieur, une large plage de température, zéro cobalt et une grande longévité de cyclage.',
          bg: 'Na-ion технологията осигурява висока термична стабилност на открито, работа при ниски зимни температури, липса на кобалт и дълъг експлоатационен ресурс.',
          ro: 'Tehnologia Sodium-Ion oferă stabilitate termică superioară la exterior, toleranță extinsă la temperaturi extreme și durată mare de viață la ciclare.'
        }
      }
    ],
    links: [
      { type: 'page', target: 'ombriere-aper-recharge-dc', labelKey: 'relatedLaw' },
      { type: 'page', target: 'decryptage-loi-aper', labelKey: 'docsTitle' }
    ],
    quoteSubject: 'Demande de prix NEO SafeCharge X1 60 kW + 100 kWh Na-ion'
  },

  'ombriere-aper-recharge-dc': {
    category: 'ev',
    badge: { en: '100% OFF-GRID DC', fr: '100 % HORS RÉSEAU DC', bg: '100% АВТОНОМНО DC', ro: '100% OFF-GRID DC' },
    title: {
      en: 'NEO® APER Solar Canopy 80 kW Direct Solar-to-EV Fast Charger',
      fr: 'NEO® Ombrière APER Charge Solaire — 80 kW DC/DC 100 % Hors Réseau',
      bg: 'NEO® Соларен Навес APER — 80 kW Автономна DC Зарядна Станция',
      ro: 'NEO® Copertină APER Încărcare Solară — 80 kW DC/DC Off-Grid'
    },
    subtitle: {
      en: '"From the Sun to the Tank": 41 kWc solar canopy + 60 kWh HV buffer battery + 80 kW DC/DC fast charger + Nayax contactless terminal.',
      fr: '« Du soleil au réservoir » : ombrière APER 41 kWc (132 m²), batterie tampon HV 60 kWh, borne rapide DC/DC 80 kW et paiement sans contact Nayax.',
      bg: '„От слънцето директно в батерията“: 41 kWc навес (132 м²), 60 kWh HV батерия, 80 kW DC/DC зарядно и безконтактен терминал Nayax.',
      ro: '„Direct de la soare în baterie”: copertină 41 kWc (132 m²), baterie HV 60 kWh, încărcător rapid 80 kW DC/DC și terminal Nayax.'
    },
    specs: [
      { label: { en: 'Solar Canopy', fr: 'Ombrière Solaire', bg: 'Соларен навес', ro: 'Copertină Solară' }, value: '41 kWc (132 m² covered)' },
      { label: { en: 'Annual Production', fr: 'Production Moyenne', bg: 'Годишно производство', ro: 'Producție Anuală' }, value: '46,800 kWh / year' },
      { label: { en: 'Fast Charger', fr: 'Borne DC/DC', bg: 'Бързо зарядно', ro: 'Stație Rapidă' }, value: '80 kW Direct DC to DC' },
      { label: { en: 'HV Buffer Battery', fr: 'Batterie Tampon HV', bg: 'HV Буферна батерия', ro: 'Baterie Tampon HV' }, value: '60 kWh High-Voltage' },
      { label: { en: 'Payment & Resale', fr: 'Paiement Nayax', bg: 'Плащане & Тарифа', ro: 'Plată & Tarif' }, value: '0.19–0.25 €/kWh vs 0.35–0.80 €' },
      { label: { en: 'Payback & Telemetry', fr: 'ROI & Supervision', bg: 'Възвръщаемост', ro: 'Amortizare' }, value: 'From 36 Months · 4G & Wi-Fi' }
    ],
    highlights: {
      en: [
        'Operates 100% off-grid or in hybrid grid-backed mode — eliminates costly utility transformer upgrades.',
        'Nayax contactless card terminal enables public EV kWh resale at 0.19–0.25 €/kWh while undercutting highway tariffs (0.35–0.80 €).',
        'Full APER Law compliance combined with fast EV charging revenue and ROI starting from 36 months.'
      ],
      fr: [
        'Fonctionne 100 % hors réseau ou en mode hybride : évite les renforcements coûteux de raccordement Enedis.',
        'Terminal sans contact Nayax intégré : revente d’électricité solaire entre 0,19 et 0,25 €/kWh face aux 0,35–0,80 €/kWh du réseau.',
        'Gestion complète par application 4G & Wi-Fi et retour sur investissement à partir de 36 mois.'
      ],
      bg: [
        'Работи 100% без връзка към мрежата или хибридно — спестява скъпи такси за присъединяване.',
        'Вграден безконтактен терминал Nayax с конкурентна цена на зареждане 0,19–0,25 €/kWh.',
        'Управление чрез 4G & Wi-Fi приложение и възвръщаемост от 36 месеца.'
      ],
      ro: [
        'Funcționează 100% off-grid sau hibrid — elimină costurile mari de branșament de putere.',
        'Terminal contactless Nayax pentru vânzare kWh la 0,19–0,25 €/kWh față de 0,35–0,80 € pe autostradă.',
        'Administrare 4G & Wi-Fi și amortizare începând de la 36 de luni.'
      ]
    },
    links: [{ type: 'page', target: 'decryptage-loi-aper', labelKey: 'relatedLaw' }],
    quoteSubject: 'Demande de prix Ombrière APER Recharge DC 80 kW'
  },

  'recharge-intelligente': {
    category: 'ev',
    badge: { en: 'SMART EV CHARGING', fr: 'RECHARGE INTELLIGENTE', bg: 'УМНО ЗАРЕЖДАНЕ', ro: 'ÎNCĂRCARE INTELIGENTĂ' },
    title: {
      en: 'NEO® Smart Home RSO Charge & Existing Solar Retrofit Kits',
      fr: 'NEO® Smart Home Charge RSO & Kits Rétrofit Installation Existante',
      bg: 'NEO® Smart Home Зареждане и Ретрофит Комплекти за Съществуващи Системи',
      ro: 'NEO® Smart Home Charge RSO & Kituri Retrofit pentru Instalații Existente'
    },
    subtitle: {
      en: 'Drive 100% on sunshine: choose a complete 8 kWc solar carport + 22 kW smart charger (99% self-consumption) or add our battery-free 7 kW / 22 kW retrofit kit to your existing solar roof.',
      fr: 'Carport solaire complet 8 kWc avec borne pilotée 22 kWh (jusqu’à 99 % d’autoconsommation), ou kit rétrofit sans batterie pour installation solaire existante.',
      bg: 'Пълен соларен навес 8 kWc + умна зарядна станция 22 kW (до 99% собствено потребление) или ретрофит комплект 7/22 kW без нужда от батерия.',
      ro: 'Carport complet de 8 kWc cu stație smart 22 kW (până la 99% autoconsum) sau kit retrofit fără baterii pentru panourile existente.'
    },
    specs: [
      { label: { en: 'Carport Package', fr: 'Pack Carport Complet', bg: 'Навес Пакет', ro: 'Pachet Carport' }, value: '8 kWc Bifacial (805 W) + 8 kW Inv.' },
      { label: { en: 'Smart EV Charger', fr: 'Borne Pilotée', bg: 'Умна станция', ro: 'Stație Smart' }, value: '22 kWh App-Controlled' },
      { label: { en: 'Self-Consumption', fr: 'Autoconsommation', bg: 'Ефективност', ro: 'Autoconsum' }, value: 'Up to 99% Optimized' },
      { label: { en: 'Retrofit Single-Phase', fr: 'Kit Rétrofit Mono', bg: 'Комплект Монофазен', ro: 'Kit Monofazat' }, value: '7 kWh Controlled (No Battery)' },
      { label: { en: 'Retrofit Three-Phase', fr: 'Kit Rétrofit Triphasé', bg: 'Комплект Трифазен', ro: 'Kit Trifazat' }, value: '22 kWh Controlled (No Battery)' }
    ],
    highlights: {
      en: [
        'Dynamic smartphone app switches cleanly between Solar-Only mode (zero grid import) and Mixed Solar + Grid fast top-ups.',
        'Existing Solar Retrofit Kits (7 kWh single-phase or 22 kWh three-phase) direct excess solar surplus straight into your EV without needing a stationary home battery.'
      ],
      fr: [
        'Application smartphone dédiée : choisissez le mode 100 % solaire pur ou mixte solaire + réseau selon votre urgence de trajet.',
        'Kits Rétrofit sans batterie (mono 7 kWh ou triphasé 22 kWh) pour valoriser le surplus de votre toiture solaire directement dans la voiture.'
      ],
      bg: [
        'Смартфон приложение с режими „Само от слънцето“ или комбинирано соларно + мрежово зареждане.',
        'Ретрофит комплекти (7 kWh монофазен или 22 kWh трифазен) без нужда от домашна батерия.'
      ],
      ro: [
        'Aplicație mobilă dedicată pentru mod 100% Solar sau Mixt Solar + Rețea.',
        'Kituri Retrofit fără baterie (7 kWh monofazat / 22 kWh trifazat) pentru direcționarea surplusului solar în mașină.'
      ]
    },
    quoteSubject: 'Demande de prix Recharge Intelligente / Kit Retrofit'
  },

  'neo-kiosk': {
    category: 'group',
    badge: { en: 'WORLD-FIRST SOLAR BARISTA', fr: 'PREMIER BARISTA AUTONOME', bg: 'АВТОНОМЕН СОЛАРЕН КИОСК', ro: 'PRIMUL BARISTA AUTONOM' },
    title: {
      en: 'NEO Kiosk Sun Café® — 100% Outdoor Solar Bean-to-Cup Barista',
      fr: 'NEO Kiosk Sun Café® — Barista Outdoor du Grain à la Tasse 100 % Autonome',
      bg: 'NEO Kiosk Sun Café® — Първият 100% Автономен Външен Соларен Кафе Киоск',
      ro: 'NEO Kiosk Sun Café® — Primul Barista Outdoor 100% Autonom Solar'
    },
    subtitle: {
      en: 'Autonomous outdoor fresh-bean espresso & hot beverage kiosk powered by 2.5 kWc solar + wind + 5 kWh lithium storage. Expo model visible at Pont de Claix (Grenoble).',
      fr: 'Distributeur barista extérieur PMR du grain à la tasse alimenté par 2,5 kWc solaire + éolien et batterie lithium 5 kWh. Modèle d’expo visible à Pont-de-Claix (Grenoble).',
      bg: 'Автономен външен киоск за прясно смляно кафе с 2,5 kWc солар + вятърна турбина и 5 kWh литиева батерия. Мострена бройка в Pont-de-Claix (Гренобъл).',
      ro: 'Chioșc outdoor autonom pentru cafea proaspăt măcinată cu 2,5 kWc solar + eolian și baterie litiu 5 kWh. Model expus la Pont-de-Claix (Grenoble).'
    },
    specs: [
      { label: { en: 'Autonomous Power', fr: 'Énergie Autonome', bg: 'Захранване', ro: 'Alimentare' }, value: '2.5 kWc Solar + Wind + 5 kWh Li' },
      { label: { en: 'Drinks & Grinder', fr: 'Boissons & Moulin', bg: 'Напитки и мелачка', ro: 'Băuturi & Râșniță' }, value: '8 Drinks · Italian 100k-cycle' },
      { label: { en: 'Capacity', fr: 'Capacité', bg: 'Капацитет', ro: 'Capacitate' }, value: '1.5 kg Beans (~190) · 19–38 L Water' },
      { label: { en: 'Hygiene & Comfort', fr: 'Hygiène & Extras', bg: 'Хигиена и екстри', ro: 'Igienă & Extras' }, value: 'UVC 222/254 nm · 120 m³/h · 2× USB' },
      { label: { en: 'Security', fr: 'Sécurité', bg: 'Сигурност', ro: 'Securitate' }, value: '10 mm Lexan · Accel. Alarm · Cam' },
      { label: { en: 'Payment & Mobility', fr: 'Paiement & Mobilité', bg: 'Плащане & Мобилност', ro: 'Plată & Mobilitate' }, value: 'MDB L3 Nayax · Electric Trolley' }
    ],
    highlights: {
      en: [
        'PMR-accessible outdoor chassis with integrated LED lighting, cup-sorting bin, external ashtray, and 2 public USB charging ports.',
        'Fortified security: 10 mm unbreakable Lexan front shield, 3-point steel rear door, invisible under-floor anchor, hidden cameras, tilt/lift alarm, and 4G/5G telemetry.',
        'Includes an all-terrain electric transport trolley with the first kiosk and moves easily by pallet jack or forklift.'
      ],
      fr: [
        'Châssis extérieur accessible PMR avec éclairage LED intégré, poubelle de tri gobelets, cendrier extérieur et 2 ports USB.',
        'Sécurité renforcée : face avant Lexan incassable 10 mm, porte arrière acier 3 points, ancrage invisible, alarme anti-soulèvement, caméras et télémétrie 4G/5G.',
        'Livré avec chariot électrique tout-terrain sur le premier kiosque ; expo visible à Pont-de-Claix près de Grenoble.'
      ],
      bg: [
        'Достъпен за хора с увреждания, вградено LED осветление, кош за сортиране на чаши и 2 USB порта за зареждане.',
        'Висока защита: 10 мм нечуплив Lexan, 3-точкова стоманена врата, скрито анкериране, камери и 4G/5G телеметрия.',
        'Включва електрическа всъдеходна количка за преместване; мостра в Pont-de-Claix (Гренобъл).'
      ],
      ro: [
        'Accesibil PMR, iluminare LED integrată, coș sortare pahare și 2 porturi USB publice.',
        'Securitate maximă: Lexan incasabil 10 mm, ușă oțel în 3 puncte, ancoră invizibilă, camere și telemetrie 4G/5G.',
        'Include cărucior electric all-terrain la prima unitate; showroom la Pont-de-Claix (Grenoble).'
      ]
    },
    pdfUrl: 'https://www.smart-city-led.com/_files/ugd/7f0f0c_c43fb8f85fdf44aa887d7649f98faa13.pdf',
    pdfLabel: 'Fiche technique Sun Café (PDF)',
    quoteSubject: 'Demande d’informations NEO Kiosk Sun Café'
  },

  'inquiry-services': {
    category: 'group',
    badge: { en: 'SERVICES & SUPPORT', fr: 'NOS SERVICES', bg: 'УСЛУГИ И ПОДДРЪЖКА', ro: 'SERVICII & SUPORT' },
    title: {
      en: 'Explore NEO Services — Solar HVAC, Custom Planning & Expert Support',
      fr: 'Explorez nos services : Climatisation Solaire, Planification & Accompagnement',
      bg: 'Нашите Услуги — Соларна Климатизация, Персонално Планиране и Експертна Подкрепа',
      ro: 'Serviciile Noastre — Climatizare Solară, Planificare & Asistență Expertă'
    },
    subtitle: {
      en: 'From initial energy audit and Eurocode engineering to installation and commissioning across France and Europe.',
      fr: '01. Climatisation solaire (80–90 % d’économies), 02. Planification personnalisée, 03. Accompagnement expert jusqu’à la mise en service.',
      bg: '01. Соларна климатизация (80–90% спестяване), 02. Индивидуално проектиране, 03. Експертно съдействие до пускане в експлоатация.',
      ro: '01. Climatizare solară (economii 80–90%), 02. Planificare personalizată, 03. Suport expert până la punerea în funcțiune.'
    },
    specs: [
      { label: { en: '01. Solar HVAC', fr: '01. Clim Solaire', bg: '01. Соларна клима', ro: '01. Climă Solară' }, value: 'Inverter A+++ (80–90% Savings)' },
      { label: { en: '02. Custom Planning', fr: '02. Planification', bg: '02. Проектиране', ro: '02. Planificare' }, value: 'Tailored ROI & Engineering' },
      { label: { en: '03. Turnkey Support', fr: '03. Accompagnement', bg: '03. Изпълнение', ro: '03. Suport Complet' }, value: 'Manufacturing to Commissioning' }
    ],
    formType: 'service',
    quoteSubject: 'Demande de service NEO / SCL'
  },

  'equipe-engagement': {
    category: 'group',
    badge: { en: 'SINCE 2015 · SCL / NEO®', fr: 'DEPUIS 2015 · GROUPE SCL', bg: 'ОТ 2015 · ЕКИП NEO®', ro: 'DIN 2015 · GRUPUL SCL' },
    title: {
      en: 'Smart City Led® / NEO® — Our Team & 4 Climate Commitments',
      fr: "L'Équipe NEO® & Nos Engagements Climatiques depuis 2015",
      bg: 'Екипът на Smart City Led® / NEO® и Нашите 4 Климатични Ангажимента',
      ro: 'Echipa Smart City Led® / NEO® & Cele 4 Angajamente Climatice'
    },
    subtitle: {
      en: '"Creator of energy savings, self-consumption, and energy storage at your service since 2015" — across France, Bulgaria, Romania, and Europe.',
      fr: '« Créateur d’économies d’énergie, autoconsommation et stockage énergie à votre service depuis 2015 » — avec humour, exigence technique et portée européenne.',
      bg: '„Създател на енергийни спестявания, собствено потребление и съхранение на енергия от 2015 г.“ — в цяла Европа.',
      ro: '„Creator de economii de energie, autoconsum și stocare din 2015” — în Franța, România, Bulgaria și toată Europa.'
    },
    models: [
      {
        name: { en: 'Franck — Director', fr: 'Franck — Directeur', bg: 'Franck — Директор', ro: 'Franck — Director' },
        price: { en: '35+ yrs Solar & Thermal', fr: '35+ ans Solaire & Thermique', bg: '35+ год. Солар & Термика', ro: '35+ ani Solar & Termic' },
        area: { en: 'Full-Time Solution Creator', fr: 'Créateur de solutions à plein temps', bg: 'Създател на решения', ro: 'Creator de soluții' },
        solar: { en: 'NEO® Line & Patent R&D', fr: 'Conception gammes NEO® & brevets', bg: 'Разработка на NEO® и патенти', ro: 'R&D gamă NEO® & brevete' },
        battery: 'LinkedIn : franck-neo-4411442b8',
        details: {
          en: 'Leads R&D for APER/Huwart canopies, autonomous NEO Home villas, and ZEPHYR Sun Cooler.',
          fr: 'Pilotage R&D, ombrières APER/Huwart, maison autonome NEO Home et Zephyr Sun Cooler.',
          bg: 'Ръководи R&D за навеси APER/Huwart, автономни къщи NEO Home и ZEPHYR Sun Cooler.',
          ro: 'Coordonează R&D pentru copertine APER/Huwart, case autonome NEO Home și ZEPHYR Sun Cooler.'
        }
      },
      {
        name: { en: 'Adriana — Admin Management', fr: 'Adriana — Gestion administrative', bg: 'Adriana — Административно управление', ro: 'Adriana — Management Administrativ' },
        price: { en: 'Multilingual (5 Languages)', fr: 'Multilingue (5 langues)', bg: 'Многоезична (5 езика)', ro: 'Multilingv (5 limbi)' },
        area: 'FR · EN · RO · PL · BG',
        solar: { en: 'European Partner Relations', fr: 'Relation partenaires Europe', bg: 'Европейски партньорства', ro: 'Relații parteneri Europa' },
        battery: { en: 'Project File Coordination', fr: 'Coordination dossiers', bg: 'Координация на проекти', ro: 'Coordonare dosare' },
        details: {
          en: 'International administrative support in French, English, Romanian, Polish, and Bulgarian.',
          fr: 'Accompagnement administratif international en français, anglais, roumain, polonais et bulgare.',
          bg: 'Международно административно обслужване на френски, английски, румънски, полски и български.',
          ro: 'Suport administrativ internațional în franceză, engleză, română, poloneză și bulgară.'
        }
      },
      {
        name: { en: 'Ivan — Commercial Director', fr: 'Ivan — Directeur commercial', bg: 'Ivan — Търговски директор', ro: 'Ivan — Director Comercial' },
        price: { en: '30+ yrs Solar & Efficiency', fr: '30+ ans Solaire & Efficacité', bg: '30+ год. Солар & Ефективност', ro: '30+ ani Solar & Eficiență' },
        area: { en: 'Commercial & Campsite Rollouts', fr: 'Déploiement Pro & Campings', bg: 'Бизнес и къмпинг проекти', ro: 'Proiecte Pro & Campinguri' },
        solar: { en: 'Self-Consumption Strategy', fr: 'Stratégie autoconsommation', bg: 'Стратегии за автономия', ro: 'Strategie autoconsum' },
        battery: { en: 'Key Accounts & Municipalities', fr: 'Grands comptes & Collectivités', bg: 'Корпоративни клиенти и общини', ro: 'Clienți cheie & Municipalități' },
        details: {
          en: 'Commercial deployment of solar canopies, solar AC, and EV fast-charging hubs.',
          fr: 'Développement commercial des solutions solaires, climatisation et bornes de recharge VE.',
          bg: 'Търговско развитие на соларни системи, климатизация и зарядни станции.',
          ro: 'Dezvoltare comercială pentru soluții solare, climatizare și stații de încărcare EV.'
        }
      }
    ],
    highlights: {
      en: [
        'Virtuous: Reversible solar A+++ air conditioning reducing peak grid strain.',
        'Profitable: Non-invasive Sunman eArc solar retrofit without heavy works.',
        'Economical: 100% off-grid solar EV fast-charging hubs.',
        'For Everyone: High-efficiency Season 2027 mobile air conditioning rentals.'
      ],
      fr: [
        'Vertueux : Climatisation solaire réversible A+++.',
        'Rentable : Rétrofit solaire eArc sans travaux invasifs.',
        'Économique : Stations de recharge VE solaires hors réseau.',
        'Pour tous : Location de climatisations mobiles haut de gamme.'
      ],
      bg: [
        'Екологично: Реверсивна соларна климатизация A+++.',
        'Рентабилно: Ултралек соларен ретрофит без пробиване.',
        'Икономично: Автономни соларни зарядни станции за електромобили.',
        'За всички: Висок клас мобилна климатизация под наем.'
      ],
      ro: [
        'Virtuos: Climatizare solară reversibilă A+++.',
        'Rentabil: Retrofit solar eArc fără lucrări invazive.',
        'Economic: Stații de încărcare EV solare off-grid.',
        'Pentru toți: Închiriere climatizare mobilă de înaltă eficiență.'
      ]
    },
    quoteSubject: 'Prise de contact Équipe NEO / Smart City Led'
  },

  blog: {
    category: 'group',
    badge: { en: '17 ARTICLES ARCHIVE', fr: 'BLOG · 17 ARTICLES', bg: 'БЛОГ · 17 СТАТИИ', ro: 'BLOG · 17 ARTICOLE' },
    title: {
      en: 'Smart City Led® / NEO® Blog & Energy Insights',
      fr: 'Blog NEO® — Actualités Solaire, Loi APER & Autoconsommation',
      bg: 'Блог NEO® — Новини за Соларни Навеси, Закон APER и Автономия',
      ro: 'Blog NEO® — Noutăți Energie Solară, Legea APER & Autoconsum'
    },
    subtitle: {
      en: 'Explore all 17 articles from smart-city-led.com covering the APER/Huwart law, solar fencing, battery storage economics, and EV charging.',
      fr: 'Retrouvez l’intégralité des 17 articles publiés sur smart-city-led.com : loi APER, clôture solaire, stockage, Linky, panneaux balcon et VE.',
      bg: 'Всички 17 статии от smart-city-led.com за закона APER, соларните огради, батериите, електромерите и електромобилите.',
      ro: 'Toate cele 17 articole de pe smart-city-led.com despre legea APER, garduri solare, baterii și mobilitate electrică.'
    },
    interactiveType: 'blog'
  },

  contact: {
    category: 'group',
    badge: { en: 'DIRECT CONTACT', fr: 'NOUS CONTACTER', bg: 'КОНТАКТИ', ro: 'CONTACT DIRECT' },
    title: {
      en: 'Contact Smart City Led® / NEO® — France & Europe',
      fr: 'Nous Contacter — Smart City Led® / Gamme NEO®',
      bg: 'Свържете се със Smart City Led® / NEO® — Франция и Европа',
      ro: 'Contactați Smart City Led® / NEO® — Franța & Europa'
    },
    subtitle: {
      en: 'Direct inquiries for solar parking canopies, NEO Home/Motel, ZEPHYR coolers, Season 2027 campsite AC, EV charging hubs, and showroom visits.',
      fr: 'Échangez directement avec notre équipe technique et commerciale pour vos projets d’ombrières, maisons autonomes, climatisation solaire ou bornes VE.',
      bg: 'Свържете се с нашия екип за оферти за соларни навеси, автономни къщи, соларни климатици, зарядни станции или посещение на шоурума.',
      ro: 'Luați legătura direct cu echipa noastră pentru copertine solare, case autonome, climatizare solară, stații EV sau vizite showroom.'
    },
    specs: [
      { label: { en: 'Email', fr: 'E-mail', bg: 'Имейл', ro: 'Email' }, value: 'info@smart-city-led.com' },
      { label: { en: 'Primary Phone', fr: 'Téléphone Principal', bg: 'Основен телефон', ro: 'Telefon Principal' }, value: '+33 (0)2 18 88 64 18' },
      { label: { en: 'Mobile / Direct', fr: 'Mobile / Direct', bg: 'Мобилен / Директен', ro: 'Mobil / Direct' }, value: '+33 (0)6 84 30 14 95' },
      { label: { en: 'Neo Clim® Line', fr: 'Ligne Neo Clim®', bg: 'Линия Neo Clim®', ro: 'Linie Neo Clim®' }, value: '05 62 42 50 15' },
      { label: { en: 'Showroom Expo', fr: 'Modèle Expo', bg: 'Шоурум мостра', ro: 'Showroom Expo' }, value: 'Pont de Claix (Grenoble, FR)' },
      { label: { en: 'Workshop & Eng.', fr: 'Ingénierie & Atelier', bg: 'Инженеринг и цех', ro: 'Inginerie & Atelier' }, value: 'France · Plovdiv (BG)' }
    ],
    formType: 'contact',
    quoteSubject: 'Contact site Smart-City-Led.com'
  },

  'mentions-legales': {
    category: 'group',
    badge: { en: 'LEGAL · CGU · GDPR', fr: 'MENTIONS LÉGALES · RGPD', bg: 'ПРАВНА ИНФОРМАЦИЯ', ro: 'MENȚIUNI LEGALE & GDPR' },
    title: {
      en: 'Legal Notices, Terms of Use (CGU) & GDPR Privacy Policy',
      fr: 'Mentions Légales, CGU & Politique de Confidentialité (RGPD)',
      bg: 'Правна Информация, Общи Условия и Политика за Поверителност (GDPR)',
      ro: 'Mențiuni Legale, Termeni de Utilizare & Politică de Confidențialitate (GDPR)'
    },
    subtitle: {
      en: 'Regulatory disclosures for Smart City Led® / NEO® / NEO CLIM® services and static GitHub Pages / Cloudflare web hosting.',
      fr: 'Informations réglementaires des marques Smart City Led®, NEO® et NEO CLIM®, conditions générales d’utilisation et protection des données personnelles.',
      bg: 'Регулаторна информация за марките Smart City Led®, NEO® и NEO CLIM®, общи условия и защита на личните данни.',
      ro: 'Informații legale pentru mărcile Smart City Led®, NEO® și NEO CLIM®, condiții de utilizare și protecția datelor GDPR.'
    },
    specs: [
      { label: { en: 'Brand / Publisher', fr: 'Éditeur / Marque', bg: 'Издател / Марка', ro: 'Editor / Marcă' }, value: 'Smart City Led® / NEO CLIM®' },
      { label: { en: 'Contact Email', fr: 'E-mail Contact', bg: 'Имейл за връзка', ro: 'Email Contact' }, value: 'info@smart-city-led.com' },
      { label: { en: 'Phone', fr: 'Téléphone', bg: 'Телефон', ro: 'Telefon' }, value: '05 62 42 50 15 / +33 (0)2 18 88 64 18' },
      { label: { en: 'Copyright', fr: 'Droits d’auteur', bg: 'Авторски права', ro: 'Drepturi de autor' }, value: '2021–2027 Copyright SCL®' }
    ],
    highlights: {
      en: [
        'Part 1 — Legal Notices: Published under Smart City Led® / NEO® / NEO CLIM® (contact: info@smart-city-led.com).',
        'Part 2 — Terms of Use (CGU): Technical estimates, prices (HT factory direct), and ROI simulations are provided for project planning and confirmed upon personalized engineering audit.',
        'Part 3 — Privacy & GDPR: Data submitted through quote/callback forms is strictly used to process your energy or rental inquiry in compliance with EU GDPR & CNIL guidelines.'
      ],
      fr: [
        'Partie 1 — Mentions légales : Édité pour Smart City Led® / NEO® / NEO CLIM® (E-mail : info@smart-city-led.com · Tél : 05 62 42 50 15).',
        'Partie 2 — CGU : Les études techniques, prix indicatifs HT usine et simulations sont confirmés après validation par notre bureau d’étude.',
        'Partie 3 — Politique de confidentialité (RGPD / CNIL) : Les informations transmises servent exclusivement au traitement de votre demande de devis ou de rappel.'
      ],
      bg: [
        'Част 1 — Правна информация: Smart City Led® / NEO® / NEO CLIM® (info@smart-city-led.com).',
        'Част 2 — Общи условия: Показаните цени без ДДС и симулации се потвърждават с индивидуална оферта.',
        'Част 3 — Поверителност (GDPR): Данните от формите за контакт се използват единствено за отговор на вашето запитване.'
      ],
      ro: [
        'Partea 1 — Mențiuni legale: Smart City Led® / NEO® / NEO CLIM® (info@smart-city-led.com).',
        'Partea 2 — Termeni de utilizare: Prețurile fără TVA și simulările se confirmă prin ofertă tehnică personalizată.',
        'Partea 3 — Confidențialitate (GDPR): Datele trimise prin formulare sunt utilizate strict pentru procesarea solicitării dumneavoastră.'
      ]
    }
  }
};
