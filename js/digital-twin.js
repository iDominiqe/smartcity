/**
 * Smart-City-Led.com — Isometric Architectural Digital-Twin Engine (SVG + Frosted Glass)
 * Zero-WebGL 60fps interactive schematic inspired by Navexa / Floware / Factory Monitor AI.
 */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TWIN_COPY = {
  en: {
    headerTitle: 'SMART-CITY-LED LIVE TOPOLOGY',
    headerTag: 'EU-MICROGRID-01',
    solarLabel: 'APER Canopy 41 kWc',
    bufferLabel: 'Na-ion Buffer 100 kWh',
    chargerLabel: 'SafeCharge X1 500V',
    hvacLabel: 'NEO Clim A+++',
    windLabel: 'Wind Hybrid',
    calloutSolarTitle: 'PV Array Output',
    calloutBufferTitle: 'Storage State',
    calloutSecTitle: 'Copper Loop Security',
    chartTitle: 'Real-Time Microgrid Load',
    scenarios: {
      solar: {
        label: 'Solar Peak',
        solarKw: '41.2 kW',
        bufferVal: '88% SoC · +14 kW',
        chargerVal: 'LOCKED · 0.38 Ω OK',
        statusBadge: 'NORMAL',
        flowClass: 'is-solar',
        bars: [38, 46, 54, 68, 84, 92, 88, 76, 82, 95]
      },
      ev: {
        label: 'EV Fast Charge',
        solarKw: '39.8 kW',
        bufferVal: '74% SoC · -22 kW',
        chargerVal: '60 kW DC · Session Active',
        statusBadge: 'CHARGING',
        flowClass: 'is-ev',
        bars: [42, 55, 72, 85, 96, 100, 94, 88, 92, 90]
      },
      night: {
        label: 'Night Na-ion',
        solarKw: '1.4 kW (Wind)',
        bufferVal: '62% SoC · Discharging',
        chargerVal: 'LOCKED · PIN/QR Ready',
        statusBadge: 'NIGHT ECO',
        flowClass: 'is-night',
        bars: [65, 58, 52, 48, 44, 40, 38, 42, 45, 41]
      },
      alarm: {
        label: 'Anti-Theft Alert',
        solarKw: '36.5 kW',
        bufferVal: '84% SoC · Isolated',
        chargerVal: 'TAMPER · HF 88 dB · OPEN!',
        statusBadge: 'ALARM',
        flowClass: 'is-alarm',
        bars: [44, 48, 46, 52, 98, 96, 99, 94, 92, 95]
      }
    }
  },
  fr: {
    headerTitle: 'TOPOLOGIE LIVE SMART-CITY-LED',
    headerTag: 'EU-MICROGRID-01',
    solarLabel: 'Ombrière APER 41 kWc',
    bufferLabel: 'Tampon Na-ion 100 kWh',
    chargerLabel: 'SafeCharge X1 500V',
    hvacLabel: 'NEO Clim A+++',
    windLabel: 'Éolienne Hybride',
    calloutSolarTitle: 'Production PV',
    calloutBufferTitle: 'Batterie Tampon',
    calloutSecTitle: 'Boucle Cuivre Anti-Vol',
    chartTitle: 'Charge Micro-Réseau Live',
    scenarios: {
      solar: {
        label: 'Pic Solaire',
        solarKw: '41,2 kW',
        bufferVal: '88% SoC · +14 kW',
        chargerVal: 'VERROUILLÉ · 0,38 Ω OK',
        statusBadge: 'NORMAL',
        flowClass: 'is-solar',
        bars: [38, 46, 54, 68, 84, 92, 88, 76, 82, 95]
      },
      ev: {
        label: 'Charge Rapide VE',
        solarKw: '39,8 kW',
        bufferVal: '74% SoC · -22 kW',
        chargerVal: '60 kW DC · En Charge',
        statusBadge: 'ACTIF',
        flowClass: 'is-ev',
        bars: [42, 55, 72, 85, 96, 100, 94, 88, 92, 90]
      },
      night: {
        label: 'Nuit Na-ion',
        solarKw: '1,4 kW (Éolien)',
        bufferVal: '62% SoC · Décharge',
        chargerVal: 'VERROUILLÉ · PIN/QR',
        statusBadge: 'NUIT ÉCO',
        flowClass: 'is-night',
        bars: [65, 58, 52, 48, 44, 40, 38, 42, 45, 41]
      },
      alarm: {
        label: 'Alerte Anti-Vol',
        solarKw: '36,5 kW',
        bufferVal: '84% SoC · Isolé',
        chargerVal: 'EFFRACTION · HF 88 dB!',
        statusBadge: 'ALARME',
        flowClass: 'is-alarm',
        bars: [44, 48, 46, 52, 98, 96, 99, 94, 92, 95]
      }
    }
  },
  bg: {
    headerTitle: 'ТОПОЛОГИЯ SMART-CITY-LED В РЕАЛНО ВРЕМЕ',
    headerTag: 'EU-MICROGRID-01',
    solarLabel: 'APER Навес 41 kWc',
    bufferLabel: 'Буфер Na-ion 100 kWh',
    chargerLabel: 'SafeCharge X1 500V',
    hvacLabel: 'NEO Clim A+++',
    windLabel: 'Вятърна Турбина',
    calloutSolarTitle: 'PV Производство',
    calloutBufferTitle: 'Батериен Буфер',
    calloutSecTitle: 'Защита Меден Кабел',
    chartTitle: 'Натоварване на Микромрежата',
    scenarios: {
      solar: {
        label: 'Соларен Пик',
        solarKw: '41,2 kW',
        bufferVal: '88% SoC · +14 kW',
        chargerVal: 'ЗАКЛЮЧЕНА · 0,38 Ω OK',
        statusBadge: 'НОРМА',
        flowClass: 'is-solar',
        bars: [38, 46, 54, 68, 84, 92, 88, 76, 82, 95]
      },
      ev: {
        label: 'Бързо Зареждане',
        solarKw: '39,8 kW',
        bufferVal: '74% SoC · -22 kW',
        chargerVal: '60 kW DC · Активна',
        statusBadge: 'ЗАРЕЖДА',
        flowClass: 'is-ev',
        bars: [42, 55, 72, 85, 96, 100, 94, 88, 92, 90]
      },
      night: {
        label: 'Нощ Na-ion',
        solarKw: '1,4 kW (Вятър)',
        bufferVal: '62% SoC · Разряд',
        chargerVal: 'ЗАКЛЮЧЕНА · PIN/QR',
        statusBadge: 'НОЩ ЕКО',
        flowClass: 'is-night',
        bars: [65, 58, 52, 48, 44, 40, 38, 42, 45, 41]
      },
      alarm: {
        label: 'Анти-Кражба Аларма',
        solarKw: '36,5 kW',
        bufferVal: '84% SoC · Изолиран',
        chargerVal: 'ВЗЛОМ · ВЧ 88 dB!',
        statusBadge: 'АЛАРМА',
        flowClass: 'is-alarm',
        bars: [44, 48, 46, 52, 98, 96, 99, 94, 92, 95]
      }
    }
  },
  ro: {
    headerTitle: 'TOPOLOGIE LIVE SMART-CITY-LED',
    headerTag: 'EU-MICROGRID-01',
    solarLabel: 'Copertină APER 41 kWc',
    bufferLabel: 'Tampon Na-ion 100 kWh',
    chargerLabel: 'SafeCharge X1 500V',
    hvacLabel: 'NEO Clim A+++',
    windLabel: 'Turbină Eoliană',
    calloutSolarTitle: 'Producție PV',
    calloutBufferTitle: 'Stare Stocare',
    calloutSecTitle: 'Buclă Cupru Anti-Furt',
    chartTitle: 'Sarcină Micro-Rețea Live',
    scenarios: {
      solar: {
        label: 'Vârf Solar',
        solarKw: '41,2 kW',
        bufferVal: '88% SoC · +14 kW',
        chargerVal: 'BLOCAT · 0,38 Ω OK',
        statusBadge: 'NORMAL',
        flowClass: 'is-solar',
        bars: [38, 46, 54, 68, 84, 92, 88, 76, 82, 95]
      },
      ev: {
        label: 'Încărcare Rapidă EV',
        solarKw: '39,8 kW',
        bufferVal: '74% SoC · -22 kW',
        chargerVal: '60 kW DC · Activ',
        statusBadge: 'ACTIV',
        flowClass: 'is-ev',
        bars: [42, 55, 72, 85, 96, 100, 94, 88, 92, 90]
      },
      night: {
        label: 'Noapte Na-ion',
        solarKw: '1,4 kW (Eolian)',
        bufferVal: '62% SoC · Descărcare',
        chargerVal: 'BLOCAT · PIN/QR',
        statusBadge: 'ECO NOAPTE',
        flowClass: 'is-night',
        bars: [65, 58, 52, 48, 44, 40, 38, 42, 45, 41]
      },
      alarm: {
        label: 'Alertă Anti-Furt',
        solarKw: '36,5 kW',
        bufferVal: '84% SoC · Izolat',
        chargerVal: 'TENTATIVĂ · HF 88 dB!',
        statusBadge: 'ALARMĂ',
        flowClass: 'is-alarm',
        bars: [44, 48, 46, 52, 98, 96, 99, 94, 92, 95]
      }
    }
  }
};

function buildSparklineBars(bars, isAlarm) {
  return bars
    .map((val, i) => {
      const h = Math.max(12, Math.min(100, val));
      const x = i * 11 + 2;
      const y = 34 - Math.round((h / 100) * 30);
      const height = 34 - y;
      const cls = isAlarm && i >= 4 ? 'twin-bar is-alarm' : i >= 7 ? 'twin-bar is-peak' : 'twin-bar';
      return `<rect class="${cls}" x="${x}" y="${y}" width="6" height="${height}" rx="2" />`;
    })
    .join('');
}

function buildHeroTwinMarkup(copy, scenarioKey = 'solar') {
  const sc = copy.scenarios[scenarioKey] || copy.scenarios.solar;
  const isAlarm = scenarioKey === 'alarm';

  const pillsHtml = Object.keys(copy.scenarios)
    .map((key) => {
      const item = copy.scenarios[key];
      const active = key === scenarioKey ? ' active' : '';
      const dangerCls = key === 'alarm' ? ' is-danger' : '';
      return `<button type="button" class="twin-pill${active}${dangerCls}" data-twin-scenario="${escapeHtml(key)}">${escapeHtml(item.label)}</button>`;
    })
    .join('');

  return `
    <div class="twin-stage ${escapeHtml(sc.flowClass)}" data-active-scenario="${escapeHtml(scenarioKey)}">
      <div class="twin-stage-top">
        <div class="twin-stage-id">
          <span class="pulse-dot ${isAlarm ? 'is-alarm' : 'is-online'}"></span>
          <strong>${escapeHtml(copy.headerTitle)}</strong>
          <span class="twin-tag">${escapeHtml(copy.headerTag)}</span>
        </div>
        <span class="twin-status-pill ${isAlarm ? 'is-alarm' : 'is-ok'}">${escapeHtml(sc.statusBadge)}</span>
      </div>

      <div class="twin-canvas-wrap">
        <svg class="twin-svg" viewBox="0 0 640 340" role="img" aria-label="${escapeHtml(copy.headerTitle)}">
          <defs>
            <pattern id="twinIsoGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1" fill="currentColor" opacity="0.16" />
            </pattern>
            <linearGradient id="twinSolarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#2563eb" stop-opacity="0.92" />
              <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0.72" />
            </linearGradient>
            <linearGradient id="twinGreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#10b981" stop-opacity="0.88" />
              <stop offset="100%" stop-color="#059669" stop-opacity="0.68" />
            </linearGradient>
          </defs>

          <!-- Architectural Dot Floor -->
          <rect x="0" y="0" width="640" height="340" fill="url(#twinIsoGrid)" class="twin-grid-fill" />

          <!-- Isometric Floor Connecting Bus Traces -->
          <path d="M 145 128 L 285 170 L 420 130" class="twin-trace-base" />
          <path d="M 285 170 L 285 245 L 485 235" class="twin-trace-base" />
          <path d="M 145 128 L 145 225 L 285 245" class="twin-trace-base" />
          <path d="M 520 96 L 420 130" class="twin-trace-base" />

          <!-- Animated Energy Flows -->
          <path d="M 145 128 L 285 170 L 420 130" class="twin-flow-primary" />
          <path d="M 285 170 L 285 245 L 485 235" class="${isAlarm ? 'twin-flow-alert' : 'twin-flow-secondary'}" />
          <path d="M 145 128 L 145 225 L 285 245" class="twin-flow-secondary" />
          <path d="M 520 96 L 420 130" class="twin-flow-primary" />

          <!-- Node 1: APER Solar Canopy (Isometric Roof Array) -->
          <g class="twin-node" transform="translate(65, 58)">
            <polygon points="80,8 158,36 80,68 2,36" fill="url(#twinSolarGrad)" stroke="#60a5fa" stroke-width="1.2" />
            <polygon points="2,36 80,68 80,82 2,50" class="twin-iso-side-a" />
            <polygon points="158,36 80,68 80,82 158,50" class="twin-iso-side-b" />
            <line x1="41" y1="22" x2="119" y2="52" stroke="rgba(255,255,255,0.45)" stroke-width="1" />
            <line x1="119" y1="22" x2="41" y2="52" stroke="rgba(255,255,255,0.45)" stroke-width="1" />
            <text x="80" y="102" text-anchor="middle" class="twin-node-label">${escapeHtml(copy.solarLabel)}</text>
          </g>

          <!-- Node 2: 100 kWh Na-ion Buffer Hub -->
          <g class="twin-node" transform="translate(230, 126)">
            <polygon points="55,6 108,26 55,46 2,26" fill="url(#twinGreenGrad)" stroke="#34d399" stroke-width="1.2" />
            <polygon points="2,26 55,46 55,74 2,54" class="twin-iso-side-a" />
            <polygon points="108,26 55,46 55,74 108,54" class="twin-iso-side-b" />
            <rect x="20" y="38" width="12" height="5" rx="1" fill="#34d399" transform="skewY(20)" />
            <rect x="36" y="38" width="12" height="5" rx="1" fill="#34d399" transform="skewY(20)" />
            <text x="55" y="92" text-anchor="middle" class="twin-node-label">${escapeHtml(copy.bufferLabel)}</text>
          </g>

          <!-- Node 3: SafeCharge X1 500V DC Armored Bay -->
          <g class="twin-node" transform="translate(365, 86)">
            <polygon points="55,6 105,24 55,42 5,24" class="${isAlarm ? 'twin-iso-roof-alarm' : 'twin-iso-roof'}" />
            <polygon points="5,24 55,42 55,76 5,58" class="twin-iso-side-a" />
            <polygon points="105,24 55,42 55,76 105,58" class="twin-iso-side-b" />
            <circle cx="80" cy="48" r="5" class="${isAlarm ? 'twin-beacon-alarm' : 'twin-beacon-ok'}" />
            <text x="55" y="94" text-anchor="middle" class="twin-node-label">${escapeHtml(copy.chargerLabel)}</text>
          </g>

          <!-- Node 4: Wind Hybrid Mast -->
          <g class="twin-node" transform="translate(495, 36)">
            <polygon points="25,46 48,56 25,66 2,56" class="twin-iso-roof" />
            <line x1="25" y1="56" x2="25" y2="16" stroke="currentColor" stroke-width="2.4" opacity="0.6" />
            <circle cx="25" cy="16" r="4" class="twin-beacon-ok" />
            <path d="M 25 16 L 12 6 M 25 16 L 39 10 M 25 16 L 26 30" class="twin-turbine-blades" />
            <text x="25" y="82" text-anchor="middle" class="twin-node-label">${escapeHtml(copy.windLabel)}</text>
          </g>

          <!-- Node 5: NEO Clim Solar HVAC Facility -->
          <g class="twin-node" transform="translate(425, 198)">
            <polygon points="60,6 118,28 60,50 2,28" class="twin-iso-roof" />
            <polygon points="2,28 60,50 60,72 2,50" class="twin-iso-side-a" />
            <polygon points="118,28 60,50 60,72 118,50" class="twin-iso-side-b" />
            <text x="60" y="90" text-anchor="middle" class="twin-node-label">${escapeHtml(copy.hvacLabel)}</text>
          </g>
        </svg>

        <!-- Floating Frosted-Glass Telemetry Callouts (Navexa / Floware style) -->
        <div class="twin-callout twin-callout-solar">
          <span class="twin-callout-k">${escapeHtml(copy.calloutSolarTitle)}</span>
          <strong class="tabular-nums">${escapeHtml(sc.solarKw)}</strong>
        </div>

        <div class="twin-callout twin-callout-buffer">
          <span class="twin-callout-k">${escapeHtml(copy.calloutBufferTitle)}</span>
          <strong class="tabular-nums">${escapeHtml(sc.bufferVal)}</strong>
        </div>

        <div class="twin-callout twin-callout-sec ${isAlarm ? 'is-alarm' : ''}">
          <span class="twin-callout-k">${escapeHtml(copy.calloutSecTitle)}</span>
          <strong class="tabular-nums">${escapeHtml(sc.chargerVal)}</strong>
        </div>
      </div>

      <div class="twin-stage-bottom">
        <div class="twin-controls" role="group" aria-label="Digital twin scenarios">
          ${pillsHtml}
        </div>
        <div class="twin-mini-chart">
          <span class="twin-mini-chart-label">${escapeHtml(copy.chartTitle)}</span>
          <svg class="twin-sparkline" viewBox="0 0 112 36" width="112" height="36" aria-hidden="true">
            ${buildSparklineBars(sc.bars, isAlarm)}
          </svg>
        </div>
      </div>
    </div>
  `;
}

export function renderHeroDigitalTwin(container, lang = 'en', scenarioKey = 'solar') {
  const copy = TWIN_COPY[lang] || TWIN_COPY.en;
  const html = buildHeroTwinMarkup(copy, scenarioKey);

  if (container && typeof container.querySelectorAll === 'function') {
    container.innerHTML = html;
    container.querySelectorAll('[data-twin-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextScenario = btn.getAttribute('data-twin-scenario') || 'solar';
        renderHeroDigitalTwin(container, lang, nextScenario);
      });
    });
  }

  return html;
}

const RIBBON_TOPOLOGY = {
  solar: {
    nodes: ['PV Bifacial Array', 'MPPT 500V DC Bus', 'Site Self-Consumption'],
    bars: [42, 58, 72, 88, 96, 91, 80, 68]
  },
  ev: {
    nodes: ['Solar + Na-ion 100 kWh', 'SafeCharge X1 60 kW', 'Copper Loop + HF SCADA'],
    bars: [50, 64, 82, 95, 90, 86, 92, 98]
  },
  climatisation: {
    nodes: ['PV / Double-Flow Input', 'Inverter A+++ / ZEPHYR', 'Thermal Reduction -85%'],
    bars: [36, 48, 62, 78, 86, 82, 74, 60]
  },
  group: {
    nodes: ['French BE Design', 'Plovdiv Assembly Hub', 'EU Live Telemetry'],
    bars: [60, 66, 70, 75, 82, 88, 92, 95]
  }
};

export function renderSubpageTelemetryRibbon(category = 'solar', slug = '', firstSpecText = '') {
  const topo = RIBBON_TOPOLOGY[category] || RIBBON_TOPOLOGY.solar;
  const specBadge = firstSpecText ? escapeHtml(firstSpecText) : escapeHtml(slug.toUpperCase());
  const barsSvg = topo.bars
    .map((v, i) => {
      const h = Math.max(8, Math.round((v / 100) * 24));
      return `<rect class="twin-bar${i >= 5 ? ' is-peak' : ''}" x="${i * 9 + 1}" y="${26 - h}" width="5" height="${h}" rx="1.5" />`;
    })
    .join('');

  return `
    <div class="twin-ribbon">
      <div class="twin-ribbon-nodes">
        <span class="twin-ribbon-node"><span class="pulse-dot is-online"></span>${escapeHtml(topo.nodes[0])}</span>
        <svg class="twin-ribbon-connector" viewBox="0 0 60 12" width="60" height="12" aria-hidden="true">
          <line x1="0" y1="6" x2="60" y2="6" class="twin-trace-base" />
          <line x1="0" y1="6" x2="60" y2="6" class="twin-flow-primary" />
        </svg>
        <span class="twin-ribbon-node">${escapeHtml(topo.nodes[1])}</span>
        <svg class="twin-ribbon-connector" viewBox="0 0 60 12" width="60" height="12" aria-hidden="true">
          <line x1="0" y1="6" x2="60" y2="6" class="twin-trace-base" />
          <line x1="0" y1="6" x2="60" y2="6" class="twin-flow-secondary" />
        </svg>
        <span class="twin-ribbon-node">${escapeHtml(topo.nodes[2])}</span>
      </div>
      <div class="twin-ribbon-metrics">
        <span class="twin-tag tabular-nums">${specBadge}</span>
        <svg class="twin-sparkline" viewBox="0 0 74 28" width="74" height="28" aria-hidden="true">${barsSvg}</svg>
      </div>
    </div>
  `;
}
