# Minimal Dishwasher Card

Card Lovelace minimalista per Home Assistant dedicata alla **lavastoviglie**, progettata con lo stesso formato **6 × 5** (`aspect-ratio: 4 / 5`) e scaling fluido `clamp(...cqi...)` di [minimal-washer-card](https://github.com/LuigiPzz/minimal-washer-card) e [dreame-vacuum-card-state-and-error](https://github.com/LuigiPzz/dreame-vacuum-card-state-and-error).

## Funzionalità
- **Stati dedotti automaticamente**: `Spenta`, `Avvio`, `In lavaggio`, `Asciugatura` e stato d'emergenza `Perdita acqua`.
- **Display superiore compatto**: stato ciclo, LED centrale e potenza istantanea (`W`).
- **Animazioni dedicate**: getti d'acqua e bolle in lavaggio, vapore ambrato in asciugatura, goccia rossa pulsante in caso di perdita d'acqua.
- **Footer sintetico**: energia giornaliera (`kWh`) e numero di lavaggi.
- **Editor visuale nativo (`ha-form`)** con **Modalità Test Grafica** integrata.
- **Dimensioni identiche alle altre card**: `columns: 6`, `rows: 5`, `getCardSize() = 5`, `aspect-ratio: 4 / 5`.

## Configurazione YAML di esempio

```yaml
type: custom:minimal-dishwasher-card
state_entity: input_select.lavastoviglie_stato
power_entity: sensor.lavastoviglie_potenza
energy_today_entity: sensor.lavastoviglie_energy_today
monthly_cycles_entity: sensor.lavastoviglie_numero_lavaggi_mensili
total_cycles_entity: counter.lavastoviglie_totale_lavaggi
switch_entity: switch.lavastoviglie
leak_entity: binary_sensor.perdita_d_acqua_lavastoviglie_perdita_acqua
```

## Installazione tramite HACS
1. Apri **HACS → Frontend** (o Marketplace).
2. Aggiungi come repository personalizzato: `https://github.com/LuigiPzz/minimal-dishwasher-card` (categoria **Dashboard / Lovelace**).
3. Installa **Minimal Dishwasher Card** e ricarica la cache del browser.
