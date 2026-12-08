// 1. DEFAULT 4 COLORADO LOCATIONS & PRESETS
const CITY_PRESETS = [
  { name: "Estes Park, CO", lat: 40.3772, lon: -105.5217 },
  { name: "Grand Junction, CO", lat: 39.0639, lon: -108.5506 },
  { name: "Pueblo, CO", lat: 38.2544, lon: -104.6091 },
  { name: "Durango, CO", lat: 37.2753, lon: -107.8801 },
  { name: "Fort Collins, CO", lat: 40.5853, lon: -105.0844 },
  { name: "Idaho Springs, CO", lat: 39.7425, lon: -105.5136 },
  { name: "Gold Hill, CO", lat: 40.0636, lon: -105.4114 },
  { name: "Colorado Springs, CO", lat: 38.8339, lon: -104.8214 },
  { name: "Gunnison, CO", lat: 38.5458, lon: -106.9253 },
  { name: "Steamboat Springs, CO", lat: 40.4850, lon: -106.8317 },
  { name: "Trinidad, CO", lat: 37.1695, lon: -104.5005 },
  { name: "Alamosa, CO", lat: 37.4694, lon: -105.8700 }
];

const DEFAULT_SLOTS = [0, 1, 2, 3]; // Estes Park, Grand Junction, Pueblo, Durango
let fireCatalog = [];
let alertsMap, districtsLayer, alertsLayer;

// INITIALIZATION
document.addEventListener("DOMContentLoaded", () => {
  initHeaderDates();
  initAlertsMap();
  loadAllAFDs();
  initWeatherMatrices();
  loadFireCatalogCsv();
});

function initHeaderDates() {
  const now = new Date();
  const end = new Date(now);
  end.setDate(now.getDate() + 6);
  document.getElementById("briefDateRange").textContent =
    `Week of ${now.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })} – ${end.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}`;
  document.getElementById("generatedTimestamp").textContent =
    `Generated: ${now.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}`;
}

function toggleAdvisoryMode() {
  const badge = document.getElementById("advisoryBadge");
  const title = document.getElementById("briefTitle");
  const isSpecial = badge.classList.toggle("special");
  badge.textContent = isSpecial ? "SPECIAL WIND / RED FLAG ADVISORY" : "STANDARD WEEKLY OUTLOOK";
  if (isSpecial && !title.textContent.includes("Advisory")) {
    title.textContent = "DFPC Fire Environment / Wx Brief - Special Advisory";
  }
}

// 2. NWS AREA FORECAST DISCUSSIONS / FIRE WEATHER FORECASTS
async function loadAllAFDs() {
  const offices = ["BOU", "PUB", "GJT", "GLD"];
  for (const wfo of offices) {
    const el = document.getElementById(`afd-${wfo}`);
    try {
      const listRes = await fetch(`https://api.weather.gov/products/types/FWF/locations/${wfo}`);
      const listData = await listRes.json();
      const latestUrl = listData["@graph"]?.[0]?.["@id"];
      if (!latestUrl) throw new Error("No FWF found");
      const prodRes = await fetch(latestUrl);
      const prodData = await prodRes.json();
      const text = prodData.productText || "";
      const discMatch = text.match(/\.DISCUSSION\.\.\.([\s\S]*?)(?:\n&&|\n\.[A-Z])/);
      el.textContent = discMatch ? discMatch[1].trim() : text.slice(0, 1400).trim();
    } catch (err) {
      el.textContent = `Unable to auto-fetch ${wfo} FWF (${err.message}). Click Link ↗ above to paste highlights.`;
    }
  }
}

// 3. LEAFLET ALERTS MAP + DFPC DISTRICTS REST SERVICE
function initAlertsMap() {
  alertsMap = L.map("alertsMap").setView([39.0, -105.5], 6);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
    attribution: "&copy; OpenStreetMap &copy; CARTO"
  }).addTo(alertsMap);

  loadDfpcDistricts();
  loadActiveNwsAlerts();
}

async function loadDfpcDistricts() {
  try {
    const url = "https://services7.arcgis.com/KaDI8JW2y384fmrZ/arcgis/rest/services/DFPC_Fire_Management_Districts_New/FeatureServer/0/query?where=1%3D1&outFields=*&f=geojson";
    const res = await fetch(url);
    const geojson = await res.json();
    districtsLayer = L.geoJSON(geojson, {
      style: { color: "#14284b", weight: 1.5, fillOpacity: 0.04 }
    }).addTo(alertsMap);
  } catch (e) {
    console.warn("DFPC Districts layer failed to load:", e);
  }
}

function toggleDistrictsLayer() {
  if (!districtsLayer) return;
  if (document.getElementById("chkDistricts").checked) {
    districtsLayer.addTo(alertsMap);
  } else {
    alertsMap.removeLayer(districtsLayer);
  }
}

async function loadActiveNwsAlerts() {
  const listEl = document.getElementById("alertsList");
  try {
    const res = await fetch("https://api.weather.gov/alerts/active?area=CO");
    const data = await res.json();
    const features = data.features || [];

    alertsLayer = L.geoJSON(data, {
      style: (feat) => {
        const ev = feat.properties?.event || "";
        const isRedFlag = ev.includes("Red Flag") || ev.includes("Fire");
        return {
          color: isRedFlag ? "#b71c1c" : "#d97706",
          weight: 2,
          fillOpacity: 0.25
        };
      },
      onEachFeature: (feat, layer) => {
        layer.bindPopup(`<strong>${feat.properties.event}</strong><br>${feat.properties.areaDesc}`);
      }
    }).addTo(alertsMap);

    if (features.length === 0) {
      listEl.innerHTML = `<div class="alert-item wind">No active NWS watches or warnings in Colorado.</div>`;
      return;
    }

    listEl.innerHTML = features.map(f => {
      const p = f.properties;
      const isWind = p.event.toLowerCase().includes("wind");
      return `<div class="alert-item ${isWind ? "wind" : ""}">
        <strong>${p.event}</strong><br>
        <span>${p.areaDesc}</span><br>
        <small>Expires: ${new Date(p.expires).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</small>
      </div>`;
    }).join("");
  } catch (e) {
    listEl.innerHTML = `<div class="alert-item">Error loading NWS alerts: ${e.message}</div>`;
  }
}

// 4. IMAGE PASTE / UPLOAD HANDLERS FOR EXTERNAL PORTALS
function triggerSlotUpload(container) {
  container.querySelector("input[type='file']").click();
}

function handleSlotFile(event, input) {
  const file = event.target.files?.[0];
  if (!file) return;
  renderImageIntoSlot(file, input.parentElement);
}

function handlePasteImage(event, container) {
  const items = event.clipboardData?.items || [];
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      renderImageIntoSlot(file, container);
      event.preventDefault();
      break;
    }
  }
}

function renderImageIntoSlot(file, container) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const existingImg = container.querySelector("img");
    if (existingImg) existingImg.remove();
    const img = document.createElement("img");
    img.src = e.target.result;
    container.querySelector("span").style.display = "none";
    container.appendChild(img);
  };
  reader.readAsDataURL(file);
}

// 5. 4-LOCATION 7-DAY NWS WEATHER MATRICES
function initWeatherMatrices() {
  const grid = document.getElementById("matricesGrid");
  grid.innerHTML = "";

  DEFAULT_SLOTS.forEach((presetIdx, slotIdx) => {
    const preset = CITY_PRESETS[presetIdx];
    const card = document.createElement("div");
    card.className = "matrix-card";
    card.innerHTML = `
      <div class="matrix-controls no-print">
        <select id="citySelect-${slotIdx}" onchange="selectPresetCity(${slotIdx})">
          ${CITY_PRESETS.map((c, i) => `<option value="${i}" ${i === presetIdx ? "selected" : ""}>${c.name}</option>`).join("")}
        </select>
        <input type="text" id="customCoord-${slotIdx}" placeholder="or lat, lon" value="${preset.lat}, ${preset.lon}" />
        <button class="btn-sm" onclick="fetchCityMatrix(${slotIdx})">Load</button>
      </div>
      <div class="matrix-title" id="matrixTitle-${slotIdx}">${preset.name} — 7-Day Fire Weather Summary</div>
      <div id="matrixBody-${slotIdx}">Loading NWS 7-day grid...</div>
    `;
    grid.appendChild(card);
    fetchCityMatrix(slotIdx);
  });
}

function selectPresetCity(slotIdx) {
  const idx = parseInt(document.getElementById(`citySelect-${slotIdx}`).value, 10);
  const preset = CITY_PRESETS[idx];
  document.getElementById(`customCoord-${slotIdx}`).value = `${preset.lat}, ${preset.lon}`;
  document.getElementById(`matrixTitle-${slotIdx}`).textContent = `${preset.name} — 7-Day Fire Weather Summary`;
  fetchCityMatrix(slotIdx, preset.name);
}

async function fetchCityMatrix(slotIdx, overrideName = null) {
  const raw = document.getElementById(`customCoord-${slotIdx}`).value;
  const parts = raw.split(",").map(s => parseFloat(s.trim()));
  const container = document.getElementById(`matrixBody-${slotIdx}`);
  if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) {
    container.textContent = "Invalid coordinates.";
    return;
  }

  const [lat, lon] = parts;
  container.textContent = "Fetching NWS forecast grid...";

  try {
    const ptRes = await fetch(`https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`);
    const ptData = await ptRes.json();
    const cityLabel = overrideName || `${ptData.properties.relativeLocation.properties.city}, ${ptData.properties.relativeLocation.properties.state}`;
    document.getElementById(`matrixTitle-${slotIdx}`).textContent = `${cityLabel} (${lat.toFixed(2)}, ${lon.toFixed(2)}) — 7-Day Fire Wx`;

    const gridRes = await fetch(ptData.properties.forecastGridData);
    const gridData = await gridRes.json();
    const props = gridData.properties;

    const days = build7DaySummary(props);
    renderMatrixTable(container, days);
  } catch (err) {
    container.textContent = `NWS Grid Error: ${err.message}`;
  }
}

function build7DaySummary(props) {
  const dayMap = {};
  const ensureDay = (dateKey) => {
    if (!dayMap[dateKey]) {
      dayMap[dateKey] = { dateKey, maxT: [], minT: [], minRH: [], maxRH: [], maxWind: [], maxGust: [], pop: [], mixH: [], vent: [] };
    }
    return dayMap[dateKey];
  };

  const ingest = (series, bucket, transform = (v) => v) => {
    (series?.values || []).forEach(item => {
      if (item.value === null || item.value === undefined) return;
      const d = item.validTime.split("T")[0];
      ensureDay(d)[bucket].push(transform(item.value));
    });
  };

  ingest(props.maxTemperature, "maxT", c => Math.round(c * 9/5 + 32));
  ingest(props.minTemperature, "minT", c => Math.round(c * 9/5 + 32));
  ingest(props.temperature, "maxT", c => Math.round(c * 9/5 + 32));
  ingest(props.temperature, "minT", c => Math.round(c * 9/5 + 32));
  ingest(props.relativeHumidity, "minRH");
  ingest(props.relativeHumidity, "maxRH");
  ingest(props.windSpeed, "maxWind", kmh => Math.round(kmh * 0.621371));
  ingest(props.windGust, "maxGust", kmh => Math.round(kmh * 0.621371));
  ingest(props.probabilityOfPrecipitation, "pop");
  ingest(props.mixingHeight, "mixH", m => Math.round(m * 3.28084));

  // Compute Ventilation Rate (Mixing Height ft * Transport Wind kt / 1000)
  const mixVals = props.mixingHeight?.values || [];
  const twVals = props.transportWindSpeed?.values || [];
  mixVals.forEach(mItem => {
    if (mItem.value === null) return;
    const tStr = mItem.validTime.split("/")[0];
    const d = tStr.split("T")[0];
    const matchTw = twVals.find(w => w.validTime.startsWith(tStr.slice(0, 13)));
    if (matchTw && matchTw.value !== null) {
      const vent = Math.round(((mItem.value * 3.28084) * (matchTw.value * 0.539957)) / 1000);
      ensureDay(d).vent.push(vent);
    }
  });

  return Object.values(dayMap).sort((a, b) => a.dateKey.localeCompare(b.dateKey)).slice(0, 7);
}

function renderMatrixTable(container, days) {
  const fmt = (arr, fn) => arr.length ? fn(...arr) : "—";
  const headers = days.map(d => {
    const dt = new Date(d.dateKey + "T12:00:00");
    return `<th>${dt.toLocaleDateString("en-US", { weekday: "short" })}<br><small>${dt.getMonth()+1}/${dt.getDate()}</small></th>`;
  }).join("");

  const row = (label, getter, cellClassFn = () => "") =>
    `<tr><td>${label}</td>${days.map(d => {
      const v = getter(d);
      return `<td class="${cellClassFn(v)}">${v}</td>`;
    }).join("")}</tr>`;

  container.innerHTML = `
    <table class="wx-table">
      <thead><tr><th>Parameter</th>${headers}</tr></thead>
      <tbody>
        ${row("Max / Min Temp (°F)", d => `${fmt(d.maxT, Math.max)} / ${fmt(d.minT, Math.min)}`)}
        ${row("Min / Max RH (%)", d => `${fmt(d.minRH, Math.min)} / ${fmt(d.maxRH, Math.max)}`, v => {
          const minVal = parseInt(v, 10);
          return (!isNaN(minVal) && minVal <= 15) ? "rh-low" : "";
        })}
        ${row("Max Wind / Gust (mph)", d => `${fmt(d.maxWind, Math.max)} / ${fmt(d.maxGust, Math.max)}`, v => {
          const gust = parseInt(v.split("/")[1], 10);
          return (!isNaN(gust) && gust >= 30) ? "wind-high" : "";
        })}
        ${row("Max Precip Prob (%)", d => `${fmt(d.pop, Math.max)}%`)}
        ${row("Max Mix Hgt (ft)", d => fmt(d.mixH, Math.max))}
        ${row("Max Vent (kt-ft)", d => fmt(d.vent, Math.max))}
      </tbody>
    </table>
  `;
}

// 6. THIS WEEK IN COLORADO FIRE HISTORY (1992-2024 CSV)
async function loadFireCatalogCsv() {
  try {
    const res = await fetch(encodeURI("Colorado Fire Catalog 1992-2024.csv"));
    if (!res.ok) throw new Error("CSV not found in repo root");
    const text = await res.text();
    parseFireCatalog(text);
  } catch (e) {
    document.getElementById("historySummary").textContent =
      "Place 'Colorado Fire Catalog 1992-2024.csv' in your repo root (or click Load CSV above).";
  }
}

function handleManualCsvUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => parseFireCatalog(e.target.result);
  reader.readAsText(file);
}

function parseCsvLine(line) {
  const result = [];
  let cur = "", inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { inQuotes = !inQuotes; }
    else if (ch === "," && !inQuotes) { result.push(cur.trim()); cur = ""; }
    else { cur += ch; }
  }
  result.push(cur.trim());
  return result;
}

function parseFireCatalog(csvText) {
  const lines = csvText.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length < 2) return;
  const headers = parseCsvLine(lines[0]).map(h => h.toUpperCase());
  const idx = (name) => headers.indexOf(name);

  fireCatalog = lines.slice(1).map(line => {
    const cols = parseCsvLine(line);
    const discRaw = cols[idx("DISCOVERY_DATE")] || "";
    const parsedDate = new Date(discRaw);
    return {
      name: cols[idx("BEST_NAME")] || "Unnamed Fire",
      year: cols[idx("FIRE_YEAR")] || "",
      dateStr: discRaw.split(" ")[0],
      month: isNaN(parsedDate) ? null : parsedDate.getMonth() + 1,
      day: isNaN(parsedDate) ? null : parsedDate.getDate(),
      size: parseFloat(cols[idx("FIRE_SIZE")]) || 0,
      cause: cols[idx("NWCG_GENERAL_CAUSE")] || cols[idx("NWCG_CAUSE_CLASSIFICATION")] || "Undetermined",
      owner: cols[idx("OWNER_DESCR")] || "",
      county: cols[idx("FIPS_NAME")] || ""
    };
  }).filter(f => f.month !== null && f.day !== null);

  renderFireHistory();
}

function renderFireHistory() {
  if (!fireCatalog.length) return;
  const windowDays = parseInt(document.getElementById("histWindowDays").value, 10) || 7;
  const minAcres = parseFloat(document.getElementById("histMinAcres").value) || 0;

  const today = new Date();
  const refYear = 2000; // Leap-year safe reference
  const todayRef = new Date(refYear, today.getMonth(), today.getDate());

  const matches = fireCatalog.filter(f => {
    if (f.size < minAcres) return false;
    const fRef = new Date(refYear, f.month - 1, f.day);
    let diffDays = Math.abs((fRef - todayRef) / 86400000);
    if (diffDays > 180) diffDays = 366 - diffDays; // Handle year-end wrap
    return diffDays <= windowDays;
  }).sort((a, b) => b.size - a.size);

  document.getElementById("historySummary").textContent =
    `Found ${matches.length} historical Colorado fires ≥ ${minAcres.toLocaleString()} acres within ±${windowDays} days of ${today.toLocaleDateString("en-US", { month: "short", day: "numeric" })}. Check fires below to include in PDF export:`;

  const tbody = document.getElementById("historyBody");
  tbody.innerHTML = matches.slice(0, 25).map((f, i) => `
    <tr class="${i >= 8 ? "unselected-row" : ""}">
      <td class="no-print"><input type="checkbox" ${i < 8 ? "checked" : ""} onchange="this.closest('tr').classList.toggle('unselected-row', !this.checked)"></td>
      <td>${f.dateStr}</td>
      <td><strong>${f.name}</strong></td>
      <td>${f.county}</td>
      <td>${Math.round(f.size).toLocaleString()} ac</td>
      <td>${f.cause}</td>
      <td>${f.owner}</td>
    </tr>
  `).join("");
}
