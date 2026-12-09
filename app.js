const NWS_HEADERS = {
  "Accept": "application/geo+json",
  "User-Agent": "DFPC_WFMS_Automation/1.0 (emy.keeling@state.co.us)"
};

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

const DEFAULT_SLOTS = [0, 1, 2, 3];
const CO_BOUNDS = [[36.95, -109.08], [41.05, -102.02]];
let fireCatalog = [];
let alertsMap, districtsLayer, alertsLayer, spcMap;

document.addEventListener("DOMContentLoaded", () => {
  initHeaderDates();
  initAlertsMap();
  initSpcColoradoMap();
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

// OPTIONAL GOOGLE SHEET URL_CONFIG SYNC
async function syncFromGoogleSheet() {
  const url = document.getElementById("sheetCsvUrl").value.trim();
  if (!url) {
    alert("Paste your published URL_Config CSV link first.");
    return;
  }
  try {
    const res = await fetch(url);
    const text = await res.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    lines.slice(1).forEach(line => {
      const cols = parseCsvLine(line);
      const key = (cols[0] || "").trim();
      const imgUrl = (cols[1] || "").trim();
      if (!key || !imgUrl) return;
      const target = document.querySelector(`.drop-target[data-asset="${key}"]`);
      if (target) {
        const existingImg = target.querySelector("img");
        if (existingImg) existingImg.remove();
        const img = document.createElement("img");
        img.src = imgUrl;
        target.querySelector("span").style.display = "none";
        target.appendChild(img);
      }
    });
  } catch (e) {
    alert("Failed to sync Google Sheet CSV: " + e.message);
  }
}

// 1. NWS FIRE WEATHER FORECASTS (BOU, PUB, GJT, GLD)
async function loadAllAFDs() {
  const offices = ["BOU", "PUB", "GJT", "GLD"];
  for (const wfo of offices) {
    const el = document.getElementById(`afd-${wfo}`);
    try {
      const listRes = await fetch(`https://api.weather.gov/products/types/FWF/locations/${wfo}`, { headers: NWS_HEADERS });
      const listData = await listRes.json();
      const latestUrl = listData["@graph"]?.[0]?.["@id"];
      if (!latestUrl) throw new Error("No FWF found");
      const prodRes = await fetch(latestUrl, { headers: NWS_HEADERS });
      const prodData = await prodRes.json();
      const text = prodData.productText || "";
      const discMatch = text.match(/\.DISCUSSION\.\.\.([\s\S]*?)(?:\n&&|\n\.[A-Z])/);
      el.textContent = discMatch ? discMatch[1].trim() : text.slice(0, 1500).trim();
    } catch (err) {
      el.textContent = `Unable to fetch ${wfo} FWF (${err.message}). Click FWF ↗ to copy highlights.`;
    }
  }
}

// 2. ACTIVE WATCHES & WARNINGS MAP (WITH ZONE GEOMETRY RESOLUTION)
function initAlertsMap() {
  alertsMap = L.map("alertsMap").fitBounds(CO_BOUNDS);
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
      style: { color: "#14284B", weight: 1.8, fillOpacity: 0.03 }
    }).addTo(alertsMap);
  } catch (e) {
    console.warn("DFPC Districts layer failed:", e);
  }
}

function toggleDistrictsLayer() {
  if (!districtsLayer) return;
  if (document.getElementById("chkDistricts").checked) districtsLayer.addTo(alertsMap);
  else alertsMap.removeLayer(districtsLayer);
}

async function loadActiveNwsAlerts() {
  const listEl = document.getElementById("alertsList");
  listEl.innerHTML = "Fetching active Colorado NWS alerts...";
  if (alertsLayer) alertsMap.removeLayer(alertsLayer);

  try {
    const res = await fetch("https://api.weather.gov/alerts/active?area=CO", { headers: NWS_HEADERS });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const features = data.features || [];

    // Resolve zone polygons for alerts where geometry is null (standard for Red Flag / High Wind)
    const zoneCache = {};
    const resolvedFeatures = [];

    for (const f of features) {
      const ev = f.properties?.event || "";
      if (f.geometry) {
        resolvedFeatures.push(f);
      } else if (Array.isArray(f.properties?.affectedZones)) {
        for (const zUrl of f.properties.affectedZones.slice(0, 12)) {
          try {
            if (!zoneCache[zUrl]) {
              const zRes = await fetch(zUrl, { headers: NWS_HEADERS });
              if (zRes.ok) zoneCache[zUrl] = await zRes.json();
            }
            if (zoneCache[zUrl]?.geometry) {
              resolvedFeatures.push({
                type: "Feature",
                geometry: zoneCache[zUrl].geometry,
                properties: f.properties
              });
            }
          } catch (_) {}
        }
      }
    }

    alertsLayer = L.geoJSON({ type: "FeatureCollection", features: resolvedFeatures }, {
      style: (feat) => {
        const ev = (feat.properties?.event || "").toLowerCase();
        const isFire = ev.includes("red flag") || ev.includes("fire");
        return {
          color: isFire ? "#C10F3A" : "#D0A12B",
          weight: 2,
          fillColor: isFire ? "#C10F3A" : "#D0A12B",
          fillOpacity: 0.35
        };
      },
      onEachFeature: (feat, layer) => {
        layer.bindPopup(`<strong>${feat.properties.event}</strong><br>${feat.properties.areaDesc}`);
      }
    }).addTo(alertsMap);

    if (features.length === 0) {
      listEl.innerHTML = `<div class="alert-item wind">No active NWS watches, warnings, or advisories in Colorado.</div>`;
      return;
    }

    listEl.innerHTML = features.map(f => {
      const p = f.properties;
      const isFire = (p.event || "").toLowerCase().includes("fire") || (p.event || "").toLowerCase().includes("red flag");
      return `<div class="alert-item ${isFire ? "" : "wind"}">
        <strong>${p.event}</strong><br>
        <span>${p.areaDesc}</span><br>
        <small>Expires: ${new Date(p.expires).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</small>
      </div>`;
    }).join("");
  } catch (e) {
    listEl.innerHTML = `<div class="alert-item">NWS Alerts error: ${e.message}</div>`;
  }
}

// 8. SPC FIRE WEATHER OUTLOOK CLIPPED TO COLORADO
async function initSpcColoradoMap() {
  spcMap = L.map("spcCoMap", { zoomControl: true }).fitBounds(CO_BOUNDS);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
    attribution: "&copy; OpenStreetMap &copy; CARTO"
  }).addTo(spcMap);

  // Add Colorado state outline from DFPC Districts dissolved/stroked
  try {
    const distUrl = "https://services7.arcgis.com/KaDI8JW2y384fmrZ/arcgis/rest/services/DFPC_Fire_Management_Districts_New/FeatureServer/0/query?where=1%3D1&outFields=DISTRICT&f=geojson";
    const dRes = await fetch(distUrl);
    const dJson = await dRes.json();
    L.geoJSON(dJson, { style: { color: "#14284B", weight: 1.5, fillOpacity: 0.02 } }).addTo(spcMap);
  } catch (_) {}

  const summaryEl = document.getElementById("spcCoSummary");
  try {
    const [d1Res, d2Res] = await Promise.all([
      fetch("https://www.spc.noaa.gov/products/fire_wx/day1fireotlk_cat.lyr.geojson"),
      fetch("https://www.spc.noaa.gov/products/fire_wx/day2fireotlk_cat.lyr.geojson")
    ]);
    const d1 = d1Res.ok ? await d1Res.json() : { features: [] };
    const d2 = d2Res.ok ? await d2Res.json() : { features: [] };

    const coHits = [];
    const renderSpcLayer = (fc, dayLabel, dash) => {
      L.geoJSON(fc, {
        filter: (feat) => intersectsColorado(feat.geometry),
        style: (feat) => {
          const lbl = feat.properties?.LABEL2 || feat.properties?.LABEL || "Elevated";
          coHits.push(`${dayLabel}: ${lbl}`);
          const isCrit = lbl.toLowerCase().includes("crit") || lbl.toLowerCase().includes("ext");
          return {
            color: isCrit ? "#C10F3A" : "#D0A12B",
            fillColor: isCrit ? "#C10F3A" : "#D0A12B",
            weight: 2,
            dashArray: dash,
            fillOpacity: 0.35
          };
        },
        onEachFeature: (feat, lyr) => {
          lyr.bindPopup(`<strong>SPC ${dayLabel} Fire Wx:</strong> ${feat.properties?.LABEL2 || feat.properties?.LABEL}`);
        }
      }).addTo(spcMap);
    };

    renderSpcLayer(d1, "Day 1", null);
    renderSpcLayer(d2, "Day 2", "5,4");

    summaryEl.textContent = coHits.length
      ? `SPC Colorado Highlights: ${[...new Set(coHits)].join(" | ")}`
      : "SPC Day 1 & Day 2 Fire Weather Outlooks: No Elevated, Critical, or Extreme risk areas delineated inside Colorado.";
  } catch (e) {
    summaryEl.textContent = "Unable to load live SPC GeoJSON layers (" + e.message + ").";
  }
}

function intersectsColorado(geom) {
  if (!geom || !geom.coordinates) return false;
  let hit = false;
  const scan = (coords) => {
    if (typeof coords[0] === "number") {
      const [lon, lat] = coords;
      if (lon >= -109.1 && lon <= -102.0 && lat >= 36.9 && lat <= 41.1) hit = true;
    } else {
      coords.forEach(scan);
    }
  };
  scan(geom.coordinates);
  return hit;
}

// IMAGE PASTE / UPLOAD HANDLERS
function triggerSlotUpload(container) {
  container.querySelector("input[type='file']").click();
}
function handleSlotFile(event, input) {
  const file = event.target.files?.[0];
  if (file) renderImageIntoSlot(file, input.parentElement);
}
function handlePasteImage(event, container) {
  const items = event.clipboardData?.items || [];
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      renderImageIntoSlot(item.getAsFile(), container);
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

// 10. 4-LOCATION 6-DAY WEATHER MATRICES (EXACT APPS SCRIPT SCHEMA)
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
      <div id="matrixBody-${slotIdx}">Loading NWS 6-day grid...</div>
    `;
    grid.appendChild(card);
    fetchCityMatrix(slotIdx, preset.name);
  });
}

function selectPresetCity(slotIdx) {
  const idx = parseInt(document.getElementById(`citySelect-${slotIdx}`).value, 10);
  const preset = CITY_PRESETS[idx];
  document.getElementById(`customCoord-${slotIdx}`).value = `${preset.lat}, ${preset.lon}`;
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
  container.textContent = "Fetching NWS grid...";

  try {
    const ptRes = await fetch(`https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`, { headers: NWS_HEADERS });
    const ptData = await ptRes.json();
    const cityLabel = overrideName || `${ptData.properties.relativeLocation.properties.city}, ${ptData.properties.relativeLocation.properties.state}`;

    const gridRes = await fetch(ptData.properties.forecastGridData, { headers: NWS_HEADERS });
    const gridData = await gridRes.json();
    const days = extractAppsScriptDailyData(gridData.properties);
    renderAppsScriptMatrix(container, cityLabel, days);
  } catch (err) {
    container.textContent = `NWS Grid Error: ${err.message}`;
  }
}

function extractAppsScriptDailyData(props) {
  const days = {};
  const dirValues = (props.windDirection?.values || []).map(v => ({
    time: new Date(v.validTime.split("/")[0]).getTime(),
    val: v.value
  })).sort((a, b) => a.time - b.time);

  const getDirAtTime = (isoStr) => {
    if (!isoStr) return null;
    const targetMs = new Date(isoStr).getTime();
    let best = null;
    for (const d of dirValues) {
      if (d.time <= targetMs) best = d.val;
      else break;
    }
    return best;
  };

  const processParam = (paramObj, key) => {
    if (!paramObj?.values) return;
    paramObj.values.forEach(item => {
      if (item.value === null || item.value === undefined) return;
      const timeStr = item.validTime.split("/")[0];
      const dt = new Date(timeStr);
      const dateKey = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;

      if (!days[dateKey]) {
        days[dateKey] = {
          dateKey, maxT: -999, minT: 999, maxRh: -999, minRh: 999,
          maxDew: -999, minDew: 999, maxW: -999, minW: 999,
          maxG: -999, maxGTimeRaw: null, maxPop: -999,
          maxSky: -999, minSky: 999, maxMix: -999, minMix: 99999
        };
      }
      const d = days[dateKey];
      const v = item.value;
      if (key === "T") { d.maxT = Math.max(d.maxT, v); d.minT = Math.min(d.minT, v); }
      if (key === "Rh") { d.maxRh = Math.max(d.maxRh, v); d.minRh = Math.min(d.minRh, v); }
      if (key === "Dew") { d.maxDew = Math.max(d.maxDew, v); d.minDew = Math.min(d.minDew, v); }
      if (key === "W") { d.maxW = Math.max(d.maxW, v); d.minW = Math.min(d.minW, v); }
      if (key === "Pop") { d.maxPop = Math.max(d.maxPop, v); }
      if (key === "Sky") { d.maxSky = Math.max(d.maxSky, v); d.minSky = Math.min(d.minSky, v); }
      if (key === "Mix") { d.maxMix = Math.max(d.maxMix, v); d.minMix = Math.min(d.minMix, v); }
      if (key === "G" && v > d.maxG) { d.maxG = v; d.maxGTimeRaw = timeStr; }
    });
  };

  processParam(props.temperature, "T");
  processParam(props.relativeHumidity, "Rh");
  processParam(props.dewpoint, "Dew");
  processParam(props.windSpeed, "W");
  processParam(props.windGust, "G");
  processParam(props.probabilityOfPrecipitation, "Pop");
  processParam(props.skyCover, "Sky");
  processParam(props.mixingHeight, "Mix");

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  return Object.values(days)
    .filter(d => d.dateKey >= todayKey)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .slice(0, 6)
    .map(d => {
      const deg = getDirAtTime(d.maxGTimeRaw);
      const cardDirs = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
      d.maxGDir = (deg !== null && !isNaN(deg)) ? cardDirs[Math.floor((deg / 22.5) + 0.5) % 16] : "-";
      if (d.maxGTimeRaw) {
        const gt = new Date(d.maxGTimeRaw);
        d.maxGTime = `${String(gt.getHours()).padStart(2, "0")}${String(gt.getMinutes()).padStart(2, "0")}`;
      } else {
        d.maxGTime = "-";
      }
      ["maxT","minT","maxRh","minRh","maxDew","minDew","maxW","minW","maxG","maxPop","maxSky","minSky","maxMix","minMix"].forEach(k => {
        if (d[k] === -999 || d[k] === 999 || d[k] === 99999) d[k] = 0;
      });
      return d;
    });
}

function renderAppsScriptMatrix(container, locName, days) {
  const cToF = c => Math.round((c * 9 / 5) + 32);
  const kmhToMph = k => Math.round(k / 1.60934);
  const mToFt = m => Math.round(m * 3.28084).toLocaleString();

  const dateHeaders = days.map(d => {
    const parts = d.dateKey.split("-");
    return `<th>${parts[1]}/${parts[2]}</th>`;
  }).join("");

  const rows = [
    { label: "Max Temp (F)", fn: d => cToF(d.maxT) },
    { label: "Min Temp (F)", fn: d => cToF(d.minT) },
    { label: "Max RH (%)", fn: d => Math.round(d.maxRh) },
    { label: "Min RH (%)", fn: d => Math.round(d.minRh), cls: v => v <= 15 ? "rh-low" : "" },
    { label: "Max Dew (F)", fn: d => cToF(d.maxDew) },
    { label: "Min Dew (F)", fn: d => cToF(d.minDew) },
    { label: "Max Wind (mph)", fn: d => kmhToMph(d.maxW) },
    { label: "Min Wind (mph)", fn: d => kmhToMph(d.minW) },
    { label: "Max Gust (mph)", fn: d => kmhToMph(d.maxG), cls: v => v >= 30 ? "wind-high" : "" },
    { label: "Max Gust Time", fn: d => d.maxGTime },
    { label: "Max Gust Dir", fn: d => d.maxGDir },
    { label: "Max PoP (%)", fn: d => Math.round(d.maxPop) },
    { label: "Max Sky (%)", fn: d => Math.round(d.maxSky) },
    { label: "Min Sky (%)", fn: d => Math.round(d.minSky) },
    { label: "Max MixHgt (ft)", fn: d => mToFt(d.maxMix) },
    { label: "Min MixHgt (ft)", fn: d => mToFt(d.minMix) }
  ];

  container.innerHTML = `
    <table class="wx-table">
      <thead>
        <tr class="loc-banner"><th colspan="${days.length + 1}">${locName}</th></tr>
        <tr class="date-banner"><th>Parameter</th>${dateHeaders}</tr>
      </thead>
      <tbody>
        ${rows.map(r => `<tr><td>${r.label}</td>${days.map(d => {
          const val = r.fn(d);
          const c = r.cls ? r.cls(val) : "";
          return `<td class="${c}">${val}</td>`;
        }).join("")}</tr>`).join("")}
      </tbody>
    </table>
  `;
}

// 11. THIS WEEK IN COLORADO FIRE HISTORY (1992-2024 CATALOG)
async function loadFireCatalogCsv() {
  try {
    const res = await fetch(encodeURI("Colorado Fire Catalog 1992-2024.csv"));
    if (!res.ok) throw new Error("CSV not found");
    parseFireCatalog(await res.text());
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
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === "," && !inQuotes) { result.push(cur.trim()); cur = ""; }
    else cur += ch;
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
  const refYear = 2000;
  const todayRef = new Date(refYear, today.getMonth(), today.getDate());

  const matches = fireCatalog.filter(f => {
    if (f.size < minAcres) return false;
    const fRef = new Date(refYear, f.month - 1, f.day);
    let diffDays = Math.abs((fRef - todayRef) / 86400000);
    if (diffDays > 180) diffDays = 366 - diffDays;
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
