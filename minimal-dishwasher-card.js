import {
  LitElement,
  html,
  svg,
  css
} from "https://unpkg.com/lit-element@3.3.3/lit-element.js?module";

class MinimalDishwasherCardEditor extends LitElement {
  static get properties() {
    return {
      hass: { attribute: false },
      _config: { state: true }
    };
  }

  setConfig(config) {
    this._config = { ...(config || {}) };
  }

  get _schema() {
    return [
      {
        name: "state_entity",
        label: "Sensore Stato Lavastoviglie (Spenta, Avvio, In lavaggio, Asciugatura)",
        required: true,
        selector: { entity: { domain: ["input_select", "sensor", "select"] } }
      },
      {
        name: "power_entity",
        label: "Sensore Potenza Istantanea (W)",
        selector: { entity: { domain: ["sensor"] } }
      },
      {
        name: "energy_today_entity",
        label: "Sensore Energia Giornaliera (kWh)",
        selector: { entity: { domain: ["sensor"] } }
      },
      {
        name: "energy_month_entity",
        label: "Sensore Energia Mensile (kWh)",
        selector: { entity: { domain: ["sensor"] } }
      },
      {
        name: "daily_cycles_entity",
        label: "Contatore Lavaggi Giornalieri",
        selector: { entity: { domain: ["sensor", "counter"] } }
      },
      {
        name: "monthly_cycles_entity",
        label: "Contatore Lavaggi Mensili",
        selector: { entity: { domain: ["sensor", "counter"] } }
      },
      {
        name: "total_cycles_entity",
        label: "Contatore Lavaggi Totali",
        selector: { entity: { domain: ["counter", "sensor"] } }
      },
      {
        name: "switch_entity",
        label: "Presa Smart / Alimentazione (LED stato)",
        selector: { entity: { domain: ["switch", "binary_sensor"] } }
      },
      {
        name: "leak_entity",
        label: "Sensore Perdita d'Acqua (Allarme)",
        selector: { entity: { domain: ["binary_sensor"] } }
      }
    ];
  }

  render() {
    if (!this.hass || !this._config) return html``;
    const currentTestMode = this._config.test_mode || "";

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${this._schema}
        .computeLabel=${s => s.label || s.name}
        @value-changed=${this._valueChanged}
      ></ha-form>

      <div class="test-panel">
        <div class="test-title">Modalità Test Grafica</div>
        <div class="test-desc">
          Anteprima immediata degli stati della lavastoviglie senza attendere un ciclo reale.
        </div>
        <div class="test-buttons">
          <button type="button" class="test-btn ${!currentTestMode ? "active" : ""}" @click=${() => this._setTestMode("")}>
            Reale (Live)
          </button>
          <button type="button" class="test-btn ${currentTestMode === "off" ? "active" : ""}" @click=${() => this._setTestMode("off")}>
            Spenta
          </button>
          <button type="button" class="test-btn ${currentTestMode === "start" ? "active" : ""}" @click=${() => this._setTestMode("start")}>
            Avvio
          </button>
          <button type="button" class="test-btn ${currentTestMode === "wash" ? "active" : ""}" @click=${() => this._setTestMode("wash")}>
            In lavaggio
          </button>
          <button type="button" class="test-btn ${currentTestMode === "dry" ? "active" : ""}" @click=${() => this._setTestMode("dry")}>
            Asciugatura
          </button>
          <button type="button" class="test-btn danger ${currentTestMode === "leak" ? "active" : ""}" @click=${() => this._setTestMode("leak")}>
            Perdita acqua
          </button>
        </div>
      </div>
    `;
  }

  _valueChanged(ev) {
    if (!this._config) return;
    const newConfig = { ...ev.detail.value };
    this._config = newConfig;
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: newConfig },
      bubbles: true,
      composed: true
    }));
  }

  _setTestMode(mode) {
    if (!this._config) return;
    const newConfig = { ...this._config };
    if (mode) {
      newConfig.test_mode = mode;
    } else {
      delete newConfig.test_mode;
    }
    this._config = newConfig;
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: newConfig },
      bubbles: true,
      composed: true
    }));
  }

  static styles = css`
    .test-panel {
      margin-top: 16px;
      padding: 12px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(255, 255, 255, 0.04));
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.08));
    }
    .test-title {
      font-weight: 600;
      font-size: 0.92rem;
      margin-bottom: 4px;
    }
    .test-desc {
      font-size: 0.78rem;
      opacity: 0.75;
      margin-bottom: 10px;
    }
    .test-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .test-btn {
      background: rgba(255, 255, 255, 0.06);
      color: var(--primary-text-color, #e6e6e6);
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.12));
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 0.78rem;
      cursor: pointer;
      transition: background 0.2s ease, border-color 0.2s ease;
    }
    .test-btn:hover {
      background: rgba(255, 255, 255, 0.12);
    }
    .test-btn.active {
      background: rgba(0, 176, 255, 0.2);
      border-color: #00b0ff;
      color: #fff;
    }
    .test-btn.danger.active {
      background: rgba(255, 77, 79, 0.25);
      border-color: #ff4d4f;
      color: #fff;
    }
  `;
}

customElements.define("minimal-dishwasher-card-editor", MinimalDishwasherCardEditor);

class MinimalDishwasherCard extends LitElement {
  static get properties() {
    return {
      hass: { attribute: false },
      _config: { state: true }
    };
  }

  static getConfigElement() {
    return document.createElement("minimal-dishwasher-card-editor");
  }

  static getStubConfig() {
    return {
      state_entity: "input_select.lavastoviglie_stato",
      power_entity: "sensor.lavastoviglie_potenza",
      energy_today_entity: "sensor.lavastoviglie_energy_today",
      monthly_cycles_entity: "sensor.lavastoviglie_numero_lavaggi_mensili",
      total_cycles_entity: "counter.lavastoviglie_totale_lavaggi",
      switch_entity: "switch.lavastoviglie",
      leak_entity: "binary_sensor.perdita_d_acqua_lavastoviglie_perdita_acqua"
    };
  }

  setConfig(config) {
    if (!config || !config.state_entity) {
      throw new Error("Specifica state_entity (es. input_select.lavastoviglie_stato).");
    }
    this._config = { ...config };
  }

  static getGridOptions() {
    return {
      columns: 6,
      min_columns: 6,
      max_columns: 12,
      rows: 5,
      min_rows: 5
    };
  }

  getGridOptions() {
    return {
      columns: 6,
      min_columns: 6,
      max_columns: 12,
      rows: 5,
      min_rows: 5
    };
  }

  getCardSize() {
    return 5;
  }

  _getEntityState(entityId) {
    if (!this.hass || !entityId) return null;
    const obj = this.hass.states[entityId];
    if (!obj) return null;
    const s = String(obj.state ?? "").trim();
    if (!s || s === "unavailable" || s === "unknown") return null;
    return s;
  }

  _formatNumber(raw, decimals = 0) {
    if (raw === null || raw === undefined || raw === "") return "--";
    const num = Number(String(raw).replace(",", "."));
    if (!Number.isFinite(num)) return String(raw);
    return decimals > 0 ? num.toFixed(decimals).replace(".", ",") : String(Math.round(num));
  }

  _resolveMode() {
    const tm = this._config?.test_mode;
    if (tm === "leak") {
      return { key: "leak", label: "Perdita acqua", powerText: "0 W", led: "red", isLeak: true };
    }
    if (tm === "wash") {
      return { key: "wash", label: "In lavaggio", powerText: "1840 W", led: "blue", isLeak: false };
    }
    if (tm === "dry") {
      return { key: "dry", label: "Asciugatura", powerText: "620 W", led: "amber", isLeak: false };
    }
    if (tm === "start") {
      return { key: "start", label: "Avvio", powerText: "110 W", led: "violet", isLeak: false };
    }
    if (tm === "off") {
      return { key: "off", label: "Spenta", powerText: "0 W", led: "green", isLeak: false };
    }

    const leakState = (this._getEntityState(this._config?.leak_entity) || "").toLowerCase();
    const isLeak = leakState === "on" || leakState === "true" || leakState === "detected";

    const rawPower = this._getEntityState(this._config?.power_entity);
    const powerUnit = this.hass?.states?.[this._config?.power_entity]?.attributes?.unit_of_measurement || "W";
    const powerText = rawPower !== null ? `${this._formatNumber(rawPower, 0)} ${powerUnit}` : "-- W";

    const switchState = (this._getEntityState(this._config?.switch_entity) || "").toLowerCase();
    const isSwitchOn = switchState === "on" || switchState === "true";

    const rawState = this._getEntityState(this._config?.state_entity) || "Spenta";
    const s = rawState.toLowerCase();

    if (isLeak) {
      return { key: "leak", label: "Perdita acqua", powerText, led: "red", isLeak: true };
    }
    if (s.includes("asciug") || s.includes("dry")) {
      return { key: "dry", label: rawState, powerText, led: "amber", isLeak: false };
    }
    if (s.includes("lavagg") || s.includes("wash") || s.includes("risciacq") || s.includes("rinse")) {
      return { key: "wash", label: rawState, powerText, led: "blue", isLeak: false };
    }
    if (s.includes("avvio") || s.includes("start") || s.includes("caric") || s.includes("fill")) {
      return { key: "start", label: rawState, powerText, led: "violet", isLeak: false };
    }
    return {
      key: "off",
      label: rawState,
      powerText,
      led: isSwitchOn ? "green" : "off",
      isLeak: false
    };
  }

  _handleMoreInfo() {
    const entityId = this._config?.state_entity || this._config?.power_entity;
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", {
      detail: { entityId },
      bubbles: true,
      composed: true
    }));
  }

  _renderStageSvg(modeKey) {
    return html`
      <svg class="dish-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Base rack -->
        <line x1="22" y1="88" x2="98" y2="88" class="rack-line" />
        <line x1="28" y1="88" x2="28" y2="82" class="rack-line" />
        <line x1="52" y1="88" x2="52" y2="82" class="rack-line" />
        <line x1="76" y1="88" x2="76" y2="82" class="rack-line" />
        <line x1="92" y1="88" x2="92" y2="82" class="rack-line" />

        ${modeKey === "leak"
          ? svg`
              <g class="leak-group">
                <path
                  class="leak-drop"
                  d="M60 22 C44 46, 36 58, 36 70 C36 83.25 46.75 94 60 94 C73.25 94 84 83.25 84 70 C84 58, 76 46, 60 22 Z"
                />
                <line x1="60" y1="52" x2="60" y2="71" class="leak-mark" />
                <circle cx="60" cy="80" r="2.8" class="leak-dot" />
              </g>
            `
          : svg`
              <!-- Start radar pulse (only in Avvio) -->
              ${modeKey === "start"
                ? svg`
                    <g class="start-pulse-group">
                      <rect x="20" y="20" width="80" height="80" rx="14" class="start-ring sr1" />
                      <rect x="20" y="20" width="80" height="80" rx="14" class="start-ring sr2" />
                    </g>
                  `
                : svg``}

              <!-- Plate -->
              <circle cx="50" cy="63" r="23" class="dish-outline dish-plate" />
              <circle cx="50" cy="63" r="14" class="dish-inner" />

              <!-- Glass -->
              <path
                d="M77 45 H97 L94 74 C93.5 79.5 80.5 79.5 80 74 Z"
                class="dish-outline dish-glass"
              />
              <line x1="87" y1="78" x2="87" y2="87" class="dish-outline" />

              <!-- Wash spray droplets (ONLY in In lavaggio) -->
              ${modeKey === "wash"
                ? svg`
                    <g class="spray-group">
                      <line x1="34" y1="100" x2="26" y2="80" class="spray-ray ray-1" />
                      <line x1="60" y1="101" x2="60" y2="76" class="spray-ray ray-2" />
                      <line x1="86" y1="100" x2="94" y2="80" class="spray-ray ray-3" />
                    </g>
                    <g class="bubbles-group">
                      <circle cx="38" cy="36" r="3" class="bubble b1" />
                      <circle cx="63" cy="29" r="2.2" class="bubble b2" />
                      <circle cx="84" cy="34" r="2.6" class="bubble b3" />
                      <circle cx="52" cy="24" r="1.8" class="bubble b4" />
                    </g>
                  `
                : svg``}

              <!-- Dry steam waves -->
              ${modeKey === "dry"
                ? svg`
                    <g class="steam-group">
                      <path d="M40 36 C36 30, 44 24, 40 18" class="steam-line s1" />
                      <path d="M60 33 C56 27, 64 21, 60 15" class="steam-line s2" />
                      <path d="M82 36 C78 30, 86 24, 82 18" class="steam-line s3" />
                    </g>
                  `
                : svg``}
            `}
      </svg>
    `;
  }

  render() {
    if (!this._config) return html``;

    const mode = this._resolveMode();
    const isDark = this.hass?.themes?.darkMode !== false;

    const energyToday = this._config.energy_today_entity
      ? this._getEntityState(this._config.energy_today_entity)
      : null;
    const energyUnit = this.hass?.states?.[this._config.energy_today_entity]?.attributes?.unit_of_measurement || "kWh";

    const dailyCycles = this._config.daily_cycles_entity
      ? this._getEntityState(this._config.daily_cycles_entity)
      : null;
    const monthlyCycles = this._config.monthly_cycles_entity
      ? this._getEntityState(this._config.monthly_cycles_entity)
      : null;
    const totalCycles = this._config.total_cycles_entity
      ? this._getEntityState(this._config.total_cycles_entity)
      : null;

    const cycleBadgeValue = this._config.test_mode
      ? "5"
      : monthlyCycles ?? dailyCycles ?? totalCycles;
    const cycleBadgeLabel = monthlyCycles !== null
      ? "Mese"
      : dailyCycles !== null
        ? "Oggi"
        : "Tot.";

    const energyBadgeValue = this._config.test_mode
      ? `0,96 ${energyUnit}`
      : energyToday !== null
        ? `${this._formatNumber(energyToday, 2)} ${energyUnit}`
        : null;

    const hasFooter = energyBadgeValue !== null || cycleBadgeValue !== null;

    return html`
      <ha-card
        class="dishwasher-card ${isDark ? "theme-dark" : "theme-light"} mode-${mode.key}"
        @click=${this._handleMoreInfo}
      >
        <div class="dashboard-top">
          <div class="display-panel">
            <div class="display-col left">
              <div class="display-label">STATO</div>
              <div class="display-value state-value">${mode.label}</div>
            </div>

            <div class="status-led-wrap" title=${mode.label}>
              <div class="status-led led-${mode.led}"></div>
            </div>
          </div>
        </div>

        <div class="stage-area">
          <div class="stage-frame mode-${mode.key}">
            <div class="stage-glow"></div>
            ${mode.key === "wash"
              ? html`
                  <div class="water-layer">
                    <div class="water-wave wave-back"></div>
                    <div class="water-wave wave-front"></div>
                  </div>
                `
              : html``}
            ${this._renderStageSvg(mode.key)}
          </div>
        </div>
      </ha-card>
    `;
  }

  static styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      width: 100%;
      height: 100%;
      min-height: 0;
    }

    .dishwasher-card {
      container-type: inline-size;
      border-radius: var(--ha-card-border-radius, 12px);
      padding: clamp(4px, 2.4cqi, 10px) clamp(6px, 3.2cqi, 12px) clamp(4px, 2.4cqi, 10px);
      display: flex;
      flex-direction: column;
      gap: clamp(4px, 2cqi, 8px);
      box-sizing: border-box;
      user-select: none;
      position: relative;
      overflow: hidden;
      background: var(--mdc-card-bg);
      border: 1px solid var(--mdc-card-border);
      box-shadow: var(--mdc-card-shadow);
      transition: background 0.3s ease, border-color 0.3s ease;
      width: 100%;
      height: 100%;
      min-height: 0;
      aspect-ratio: 4 / 5;
      margin: 0;
      justify-content: flex-start;
      cursor: pointer;
    }

    .dishwasher-card.mode-leak {
      border-color: rgba(255, 77, 79, 0.7);
      box-shadow: var(--mdc-card-shadow);
    }

    .theme-dark {
      --mdc-card-bg: var(--ha-card-background, var(--card-background-color, #181818));
      --mdc-card-border: var(--ha-card-border-color, var(--divider-color, rgba(255, 255, 255, 0.07)));
      --mdc-card-shadow: var(--ha-card-box-shadow, none);
      --mdc-display-bg: #222222;
      --mdc-display-border: rgba(255, 255, 255, 0.07);
      --mdc-label-color: #888888;
      --mdc-value-color: #f5f5f5;
      --mdc-stage-bg: radial-gradient(circle at 50% 50%, #242424 0%, #0c0c0c 100%);
      --mdc-stage-border: #202020;
      --mdc-icon-color: rgba(235, 235, 235, 0.72);
      --mdc-chip-bg: #222222;
      --mdc-chip-border: rgba(255, 255, 255, 0.07);
    }

    .theme-light {
      --mdc-card-bg: var(--ha-card-background, var(--card-background-color, #ffffff));
      --mdc-card-border: var(--ha-card-border-color, var(--divider-color, rgba(0, 0, 0, 0.08)));
      --mdc-card-shadow: var(--ha-card-box-shadow, 0 2px 8px rgba(0, 0, 0, 0.06));
      --mdc-display-bg: rgba(0, 0, 0, 0.03);
      --mdc-display-border: rgba(0, 0, 0, 0.06);
      --mdc-label-color: #6b7280;
      --mdc-value-color: #111827;
      --mdc-stage-bg: #f3f5f9;
      --mdc-stage-border: #e1e6ee;
      --mdc-icon-color: rgba(30, 41, 59, 0.8);
      --mdc-chip-bg: rgba(0, 0, 0, 0.03);
      --mdc-chip-border: rgba(0, 0, 0, 0.06);
    }

    .dashboard-top {
      display: flex;
      align-items: center;
      width: 100%;
      flex: none;
      z-index: 3;
    }

    .display-panel {
      background: var(--mdc-display-bg);
      border: 1px solid var(--mdc-display-border);
      border-radius: clamp(7px, 3.8cqi, 14px);
      padding: clamp(3px, 1.8cqi, 8px) clamp(5px, 2.8cqi, 12px);
      min-height: calc(clamp(36px, 19.1cqi, 64px) + 2 * clamp(3px, 1.8cqi, 8px) + 2px);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: clamp(4px, 2.5cqi, 10px);
      width: 100%;
      box-sizing: border-box;
    }

    .display-col {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: clamp(1px, 0.6cqi, 3px);
      flex: 1;
    }

    .display-col.left {
      text-align: left;
    }

    .display-col.right {
      text-align: right;
    }

    .display-label {
      font-size: clamp(7.5px, 3.8cqi, 12px);
      font-weight: 600;
      letter-spacing: 0.6px;
      color: var(--mdc-label-color);
      text-transform: uppercase;
      line-height: 1.2;
    }

    .display-value {
      font-size: clamp(10.5px, 5.5cqi, 17px);
      font-weight: 700;
      color: var(--mdc-value-color);
      letter-spacing: 0.3px;
      line-height: 1.15;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .power-value {
      font-variant-numeric: tabular-nums;
    }

    .mode-leak .state-value {
      color: #ff4d4f;
    }

    .status-led-wrap {
      flex: none;
      display: flex;
      align-items: center;
      justify-content: center;
      width: clamp(20px, 8cqi, 30px);
      height: clamp(20px, 8cqi, 30px);
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.18);
      border: 1px solid var(--mdc-display-border);
    }

    .status-led {
      width: clamp(6px, 2.8cqi, 9px);
      height: clamp(6px, 2.8cqi, 9px);
      border-radius: 50%;
      background: #475569;
      transition: background 0.3s ease, box-shadow 0.3s ease;
    }

    .led-green {
      background: #00e676;
      box-shadow: 0 0 6px rgba(0, 230, 118, 0.8);
    }

    .led-violet {
      background: #a78bfa;
      box-shadow: 0 0 8px rgba(167, 139, 250, 0.9);
      animation: ledPulse 1.8s infinite ease-in-out;
    }

    .led-cyan {
      background: #22d3ee;
      box-shadow: 0 0 8px rgba(34, 211, 238, 0.9);
      animation: ledPulse 1.8s infinite ease-in-out;
    }

    .led-blue {
      background: #00b0ff;
      box-shadow: 0 0 8px rgba(0, 176, 255, 0.9);
      animation: ledPulse 1.4s infinite ease-in-out;
    }

    .led-amber {
      background: #ff9800;
      box-shadow: 0 0 8px rgba(255, 152, 0, 0.9);
      animation: ledPulse 2s infinite ease-in-out;
    }

    .led-red {
      background: #ff4d4f;
      box-shadow: 0 0 10px rgba(255, 77, 79, 1);
      animation: ledPulse 0.7s infinite ease-in-out;
    }

    .stage-area {
      position: relative;
      width: 100%;
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 clamp(8px, 3.6cqi, 12px);
      box-sizing: border-box;
      container-type: size;
    }

    .stage-frame {
      position: relative;
      width: 100%;
      height: auto;
      max-height: 100%;
      aspect-ratio: 1 / 1;
      border-radius: clamp(10px, 5cqi, 16px);
      background: var(--mdc-stage-bg);
      border: clamp(4px, 2.2cqi, 6px) solid var(--mdc-stage-border);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35), inset 0 2px 8px rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      box-sizing: border-box;
      transition: border-color 0.35s ease, box-shadow 0.35s ease;
    }

    .stage-frame.mode-wash {
      border-color: rgba(0, 176, 255, 0.45);
      box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.5);
    }

    .stage-frame.mode-start {
      border-color: rgba(167, 139, 250, 0.5);
      box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.5);
    }

    .stage-frame.mode-dry {
      border-color: rgba(255, 152, 0, 0.45);
      box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.5);
    }

    .stage-frame.mode-leak {
      border-color: rgba(255, 77, 79, 0.75);
      box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.5);
    }

    .stage-glow {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.4s ease;
    }

    .mode-start .stage-glow {
      opacity: 1;
      background: linear-gradient(180deg, rgba(167, 139, 250, 0.05) 0%, rgba(167, 139, 250, 0.18) 100%);
      box-shadow: inset 0 0 28px rgba(167, 139, 250, 0.24);
    }

    .mode-wash .stage-glow {
      opacity: 1;
      background: linear-gradient(180deg, rgba(0, 176, 255, 0.04) 0%, rgba(0, 176, 255, 0.18) 100%);
      box-shadow: inset 0 0 32px rgba(0, 176, 255, 0.28);
    }

    .mode-dry .stage-glow {
      opacity: 1;
      background: linear-gradient(180deg, rgba(255, 152, 0, 0.05) 0%, rgba(255, 152, 0, 0.18) 100%);
      box-shadow: inset 0 0 32px rgba(255, 152, 0, 0.26);
      animation: dryGlow 2.8s infinite ease-in-out;
    }

    .mode-leak .stage-glow {
      opacity: 1;
      background: linear-gradient(180deg, rgba(255, 77, 79, 0.06) 0%, rgba(255, 77, 79, 0.2) 100%);
      box-shadow: inset 0 0 32px rgba(255, 77, 79, 0.34);
    }

    .water-layer {
      position: absolute;
      left: -25%;
      right: -25%;
      bottom: -8%;
      height: 36%;
      pointer-events: none;
      overflow: hidden;
    }

    .mode-start .water-layer {
      height: 22%;
    }

    .water-wave {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 200%;
      height: 100%;
      border-radius: 42% 48% 0 0;
    }

    .wave-back {
      background: rgba(0, 176, 255, 0.22);
      animation: waveShift 6s linear infinite;
    }

    .wave-front {
      background: rgba(0, 176, 255, 0.34);
      height: 82%;
      animation: waveShift 4.2s linear infinite reverse;
    }

    .dish-svg {
      position: relative;
      z-index: 2;
      width: 78%;
      height: 78%;
      overflow: visible;
    }

    .rack-line {
      stroke: var(--mdc-icon-color);
      stroke-width: 2.2;
      stroke-linecap: round;
      opacity: 0.45;
    }

    .dish-outline {
      fill: none;
      stroke: var(--mdc-icon-color);
      stroke-width: 2.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .dish-inner {
      fill: none;
      stroke: var(--mdc-icon-color);
      stroke-width: 1.5;
      opacity: 0.45;
    }

    .mode-off .dish-outline,
    .mode-off .rack-line,
    .mode-off .dish-inner {
      opacity: 0.42;
    }

    .mode-start .dish-outline {
      stroke: #ede9fe;
    }

    .start-ring {
      fill: none;
      stroke: #a78bfa;
      stroke-width: 1.8;
      transform-origin: 60px 60px;
      animation: startPulse 2.4s ease-out infinite;
    }

    .sr2 {
      animation-delay: 1.2s;
    }

    .mode-wash .dish-outline {
      stroke: #e0f2fe;
    }

    .mode-dry .dish-outline {
      stroke: #ffedd5;
    }

    .spray-ray {
      stroke: #38bdf8;
      stroke-width: 2.2;
      stroke-linecap: round;
      stroke-dasharray: 4 6;
      animation: sprayFlow 1.1s linear infinite;
    }

    .ray-2 { animation-delay: 0.2s; }
    .ray-3 { animation-delay: 0.4s; }

    .bubble {
      fill: rgba(56, 189, 248, 0.78);
      transform-box: fill-box;
      transform-origin: center;
      animation: bubbleFloat 2.4s ease-in-out infinite;
    }

    .b2 { animation-delay: 0.6s; }
    .b3 { animation-delay: 1.2s; }
    .b4 { animation-delay: 1.8s; }

    .steam-line {
      fill: none;
      stroke: #ff9800;
      stroke-width: 2.4;
      stroke-linecap: round;
      opacity: 0.85;
      animation: steamRise 2.2s ease-in-out infinite;
    }

    .s2 { animation-delay: 0.55s; }
    .s3 { animation-delay: 1.1s; }

    .leak-group {
      transform-origin: 60px 64px;
      animation: leakDropPulse 1.4s ease-in-out infinite;
    }

    .leak-drop {
      fill: rgba(255, 77, 79, 0.18);
      stroke: #ff4d4f;
      stroke-width: 3;
      stroke-linejoin: round;
    }

    .leak-mark {
      stroke: #ff4d4f;
      stroke-width: 3.4;
      stroke-linecap: round;
    }

    .leak-dot {
      fill: #ff4d4f;
    }

    .footer-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: clamp(4px, 2cqi, 8px);
      flex: none;
      width: 100%;
    }

    .meta-chip {
      display: inline-flex;
      align-items: center;
      gap: clamp(3px, 1.4cqi, 5px);
      padding: clamp(2px, 1cqi, 4px) clamp(6px, 2.6cqi, 10px);
      border-radius: 999px;
      background: var(--mdc-chip-bg);
      border: 1px solid var(--mdc-chip-border);
      font-size: clamp(8.5px, 3.6cqi, 12px);
      line-height: 1.15;
      white-space: nowrap;
    }

    .chip-lbl {
      color: var(--mdc-label-color);
      font-weight: 600;
    }

    .chip-val {
      color: var(--mdc-value-color);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    @keyframes waveShift {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }

    @keyframes sprayFlow {
      0% { stroke-dashoffset: 20; opacity: 0.35; }
      50% { opacity: 1; }
      100% { stroke-dashoffset: 0; opacity: 0.35; }
    }

    @keyframes bubbleFloat {
      0% { transform: translateY(8px) scale(0.75); opacity: 0; }
      45% { opacity: 0.9; }
      100% { transform: translateY(-10px) scale(1.1); opacity: 0; }
    }

    @keyframes steamRise {
      0% { transform: translateY(6px); opacity: 0; }
      45% { opacity: 0.95; }
      100% { transform: translateY(-8px); opacity: 0; }
    }

    @keyframes dryGlow {
      0%, 100% { opacity: 0.7; }
      50% { opacity: 1; }
    }

    @keyframes ledPulse {
      0%, 100% { opacity: 0.6; transform: scale(0.95); }
      50% { opacity: 1; transform: scale(1.08); }
    }

    @keyframes leakPulseBorder {
      0%, 100% { border-color: rgba(255, 77, 79, 0.45); }
      50% { border-color: rgba(255, 77, 79, 0.95); }
    }

    @keyframes leakDropPulse {
      0%, 100% { transform: scale(0.97); }
      50% { transform: scale(1.03); }
    }

    @keyframes startPulse {
      0% { transform: scale(0.68); opacity: 0.85; }
      100% { transform: scale(1.22); opacity: 0; }
    }
  `;
}

customElements.define("minimal-dishwasher-card", MinimalDishwasherCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "minimal-dishwasher-card",
  name: "Minimal Dishwasher Card",
  description: "Card minimalista per lavastoviglie con stato, potenza, contatori, allarme perdita acqua e scaling fluido 6x5"
});
