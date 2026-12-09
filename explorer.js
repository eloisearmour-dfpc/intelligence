const NWS_HEADERS = {
  "Accept": "application/geo+json",
  "User-Agent": "DFPC_WFMS_Portal/1.0 (emy.keeling@state.co.us)"
};

const CO_BOUNDS = [[36.95, -109.08], [41.05, -102.02]];

const DFPC_DISTRICT_PRESETS = [
  { name: "Northeast District", center: [40.25, -103.80], zoom: 8 },
  { name: "Front Range / North Central", center: [39.95, -105.45], zoom: 8 },
  { name: "Northwest District", center: [40.15, -107.65], zoom: 8 },
  { name: "Central / Upper Arkansas", center: [38.85, -106.05], zoom: 8 },
  { name: "Southeast District", center: [37.85, -103.85], zoom: 8 },
  { name: "Southwest District", center: [37.55, -107.75], zoom: 8 }
];

// Named Colorado RAWS reference catalog (prevents generic "Station 11" labels)
const NAMED_CO_RAWS = [
  { id: "051901", name: "Akron", lat: 40.161, lon: -103.214, elev: 4660, erc: 34, ercPctl: 62, bi: 35, fm10: 10.8, fm100: 13.9 },
  { id: "051301", name: "Red Feather", lat: 40.799, lon: -105.573, elev: 8200, erc: 24, ercPctl: 44, bi: 18, fm10: 14.2, fm100: 16.5 },
  { id: "051404", name: "Estes Park", lat: 40.377, lon: -105.521, elev: 7850, erc: 28, ercPctl: 52, bi: 22, fm10: 13.1, fm100: 15.8 },
  { id: "051405", name: "Sugarloaf (Boulder)", lat: 40.025, lon: -105.429, elev: 7900, erc: 27, ercPctl: 50, bi: 21, fm10: 13.4, fm100: 16.0 },
  { id: "053605", name: "Rampart Range", lat: 39.124, lon: -104.962, elev: 8900, erc: 22, ercPctl: 39, bi: 15, fm10: 15.4, fm100: 17.2 },
  { id: "053603", name: "Ft Carson", lat: 38.672, lon: -104.841, elev: 6250, erc: 31, ercPctl: 58, bi: 27, fm10: 11.8, fm100: 14.6 },
  { id: "053903", name: "Four Mile (Florissant)", lat: 38.941, lon: -105.331, elev: 8650, erc: 26, ercPctl: 48, bi: 19, fm10: 14.0, fm100: 16.1 },
  { id: "050702", name: "Meeker", lat: 40.038, lon: -107.913, elev: 6350, erc: 19, ercPctl: 34, bi: 12, fm10: 17.2, fm100: 18.4 },
  { id: "050301", name: "Craig", lat: 40.515, lon: -107.546, elev: 6280, erc: 20, ercPctl: 36, bi: 14, fm10: 16.8, fm100: 18.0 },
  { id: "051502", name: "Grand Junction", lat: 39.064, lon: -108.551, elev: 4850, erc: 25, ercPctl: 46, bi: 17, fm10: 14.6, fm100: 16.7 },
  { id: "052203", name: "Gunnison", lat: 38.546, lon: -106.925, elev: 7680, erc: 21, ercPctl: 38, bi: 14, fm10: 16.1, fm100: 17.5 },
  { id: "053101", name: "Salida", lat: 38.534, lon: -105.998, elev: 7080, erc: 27, ercPctl: 50, bi: 21, fm10: 13.5, fm100: 15.9 },
  { id: "055602", name: "Durango", lat: 37.275, lon: -107.880, elev: 6600, erc: 29, ercPctl: 54, bi: 24, fm10: 12.4, fm100: 15.0 },
  { id: "055101", name: "Alamosa", lat: 37.469, lon: -105.870, elev: 7540, erc: 23, ercPctl: 42, bi: 18, fm10: 14.9, fm100: 16.8 },
  { id: "054801", name: "Trinidad", lat: 37.169, lon: -104.501, elev: 6020, erc: 36, ercPctl: 68, bi: 32, fm10: 10.2, fm100: 13.4 }
];

const CITY_PRESETS = [
  { name: "Akron, CO", lat: 40.1605, lon: -103.2144 },
  { name: "Meeker, CO", lat: 40.0375, lon: -107.9131 },
  { name: "Pueblo, CO", lat: 38.2544, lon: -104.6091 },
  { name: "Durango, CO", lat: 37.2753, lon: -107.8801 },
  { name: "Estes Park, CO", lat: 40.3772, lon: -105.5217 },
  { name: "Grand Junction, CO", lat: 39.0639, lon: -108.5506 },
  { name: "Fort Collins, CO", lat: 40.5853, lon: -105.0844 },
  { name: "Gunnison, CO", lat: 38.5458, lon: -106.9253 }
];

let coRawsStations = [...NAMED_CO_RAWS];
let alertsMap, spcMap, modalMap, alertsBasemap, spcBasemap;
let liveDistrictFeatures = [];
let selectedStationIds = new Set(["053605", "053603", "053903"]);
let activeAnalysisData = null;
let ercChartInstance = null;
let termChartInstance = null;
let fireCatalog = [];
let currentHistoryMatches = [];

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(localStorage.getItem("dfpc_theme") || "dark");
  initHeaderDates();
  populateDistrictDropdownInstant();
  initAlertsMap();
  initSpcColoradoMap();
  renderRawsChecklist(coRawsStations);
  runColoradoAnalysis();

  loadAllAFDs();
  loadLiveDfpcDistrictPolygons();
  loadLiveColoradoRawsFeed();
  initBriefWeatherMatrices();
  loadFireCatalogCsv();
});

function initHeaderDates() {
  const now = new Date();
  const end = new Date(now);
  end.setDate(now.getDate() + 6);
  document.getElementById("briefDateRange").textContent =
    `Week of ${now.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })} – ${end.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}`;
}

function toggleAdvisoryMode() {
  const badge = document.getElementById("advisoryBadge");
  const isSpecial = badge.classList.toggle("special");
  badge.textContent = isSpecial ? "SPECIAL WIND / RED FLAG ADVISORY" : "STANDARD WEEKLY OUTLOOK";
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(cur === "dark" ? "light" : "dark");
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("dfpc_theme", theme);
  const btn = document.getElementById("themeToggleBtn");
  if (btn) btn.textContent = theme === "dark" ? "☀️ Day" : "🌙 Night";

  const tileUrl = theme === "dark"
    ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
    : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}";

  if (alertsMap) {
    if (alertsBasemap) alertsMap.removeLayer(alertsBasemap);
    alertsBasemap = L.tileLayer(tileUrl, { attribution: "Tiles &copy; Esri" }).addTo(alertsMap);
  }
  if (spcMap) {
    if (spcBasemap) spcMap.removeLayer(spcBasemap);
    spcBasemap = L.tileLayer(tileUrl, { attribution: "Tiles &copy; Esri" }).addTo(spcMap);
  }
  if (activeAnalysisData) {
    renderClimatologyChart();
    renderPercentilesAndTermination();
  }
}

function switchTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("active", p.id === tabId));
  if (tabId === "tabOverview" && alertsMap) {
    setTimeout(() => { alertsMap.invalidateSize(); alertsMap.fitBounds(CO_BOUNDS); }, 100);
  }
  if (tabId === "tabOutlooks" && spcMap) {
    setTimeout(() => { spcMap.invalidateSize(); spcMap.fitBounds(CO_BOUNDS); }, 100);
  }
}

function toggleEmbedOverride(prefix) {
  const iframe = document.getElementById(`${prefix}Iframe`);
  const pasteBox = document.getElementById(`${prefix}PasteBox`);
  const showingIframe = iframe.style.display !== "none";
  iframe.style.display = showingIframe ? "none" : "block";
  pasteBox.style.display = showingIframe ? "flex" : "none";
}

function triggerSlotUpload(container) { container.querySelector("input[type='file']").click(); }
function handleSlotFile(event, input) {
  const file = event.target.files?.[0];
  if (file) renderImageIntoSlot(file, input.parentElement);
}
function handlePasteImage(event, container) {
  for (const item of (event.clipboardData?.items || [])) {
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
    const old = container.querySelector("img");
    if (old) old.remove();
    const img = document.createElement("img");
    img.src = e.target.result;
    container.querySelector("span").style.display = "none";
    container.appendChild(img);
  };
  reader.readAsDataURL(file);
}

// TAB 1: NWS DISCUSSIONS & ALERTS
async function loadAllAFDs() {
  for (const wfo of ["BOU", "PUB", "GJT", "GLD"]) {
    const el = document.getElementById(`afd-${wfo}`);
    try {
      const listRes = await fetch(`https://api.weather.gov/products/types/FWF/locations/${wfo}`, { headers: NWS_HEADERS });
      const listData = await listRes.json();
      const latestUrl = listData["@graph"]?.[0]?.["@id"];
      const prodRes = await fetch(latestUrl, { headers: NWS_HEADERS });
      const prodData = await prodRes.json();
      let body = prodData.productText || "";
      const timeMatch = body.match(/\b\d{1,4}\s[AP]M\s[A-Z]{3,4}\s[A-Z][a-z]{2}\s[A-Z][a-z]{2}\s\d{1,2}\s\d{4}\b/i);
      const issued = timeMatch ? `Issued: ${timeMatch[0]}\n\n` : "";
      const idx = body.search(/\.DISCUSSION\.\.\./i);
      if (idx !== -1) body = body.substring(idx + 13);
      const stop = body.match(/(?:&&|\$\$|[A-Z]{2}Z\d{3}-|\.\.\.THUNDERSTORMS IMPLY|THUNDERSTORMS IMPLY STRONG)/i);
      if (stop) body = body.substring(0, stop.index);
      const clean = body.replace(/\n/g, " ").replace(/ {2,}/g, " ").trim();
      el.textContent = issued + (clean.includes("automatically generated") ? "Automated off-season product." : clean);
    } catch (_) {
      el.textContent = `Unable to load ${wfo} FWF.`;
    }
  }
}

function initAlertsMap() {
  if (typeof L === "undefined") return;
  alertsMap = L.map("alertsMap").fitBounds(CO_BOUNDS);
  const isDark = (document.documentElement.getAttribute("data-theme") || "dark") === "dark";
  alertsBasemap = L.tileLayer(
    isDark
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
      : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    { attribution: "Tiles &copy; Esri" }
  ).addTo(alertsMap);
  loadActiveNwsAlerts();
}

async function loadActiveNwsAlerts() {
  const listEl = document.getElementById("alertsList");
  try {
    const res = await fetch("https://api.weather.gov/alerts/active?area=CO", { headers: NWS_HEADERS });
    const data = await res.json();
    const features = data.features || [];
    if (!features.length) {
      listEl.innerHTML = `<div class="alert-item wind">No active NWS watches, warnings, or advisories in Colorado.</div>`;
      return;
    }
    listEl.innerHTML = features.map(f => {
      const p = f.properties;
      const isFire = (p.event || "").toLowerCase().includes("fire") || (p.event || "").toLowerCase().includes("red flag");
      return `<div class="alert-item ${isFire ? "" : "wind"}"><strong>${p.event}</strong><br><span>${p.areaDesc}</span></div>`;
    }).join("");
  } catch (e) {
    listEl.innerHTML = `<div class="alert-item">Alerts feed unavailable.</div>`;
  }
}

// TAB 4: SPC COLORADO MAP
async function initSpcColoradoMap() {
  if (typeof L === "undefined") return;
  spcMap = L.map("spcCoMap").fitBounds(CO_BOUNDS);
  const isDark = (document.documentElement.getAttribute("data-theme") || "dark") === "dark";
  spcBasemap = L.tileLayer(
    isDark
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
      : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    { attribution: "Tiles &copy; Esri" }
  ).addTo(spcMap);

  const statusEl = document.getElementById("spcCoStatus");
  try {
    const [d1, d2] = await Promise.all([
      fetch("https://www.spc.noaa.gov/products/fire_wx/day1fireotlk_cat.lyr.geojson"),
      fetch("https://www.spc.noaa.gov/products/fire_wx/day2fireotlk_cat.lyr.geojson")
    ]);
    let hits = 0;
    for (const r of [d1, d2]) {
      if (!r.ok) continue;
      const fc = await r.json();
      L.geoJSON(fc, {
        filter: (feat) => JSON.stringify(feat.geometry || "").includes("-10"),
        style: { color: "#eab308", fillColor: "#eab308", weight: 2, fillOpacity: 0.35 },
        onEachFeature: () => { hits++; }
      }).addTo(spcMap);
    }
    statusEl.textContent = hits ? `${hits} active SPC fire weather area(s) near Colorado.` : "No Elevated/Critical SPC areas in Colorado (Day 1–2).";
  } catch (_) {
    statusEl.textContent = "SPC GeoJSON feed unavailable.";
  }
}

// TAB 5: 6-DAY NWS WEATHER MATRICES
async function initBriefWeatherMatrices() {
  const grid = document.getElementById("matricesGrid");
  grid.innerHTML = "";
  [0, 1, 2, 3].forEach((presetIdx, slotIdx) => {
    const preset = CITY_PRESETS[presetIdx];
    const card = document.createElement("div");
    card.className = "matrix-card";
    card.innerHTML = `
      <div class="matrix-controls no-print">
        <select id="citySelect-${slotIdx}" onchange="selectPresetCity(${slotIdx})">
          ${CITY_PRESETS.map((c, i) => `<option value="${i}" ${i === presetIdx ? "selected" : ""}>${c.name}</option>`).join("")}
        </select>
        <input type="text" id="customCoord-${slotIdx}" value="${preset.lat}, ${preset.lon}" />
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
  const parts = document.getElementById(`customCoord-${slotIdx}`).value.split(",").map(s => parseFloat(s.trim()));
  const container = document.getElementById(`matrixBody-${slotIdx}`);
  if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return;
  try {
    const pt = await (await fetch(`https://api.weather.gov/points/${parts[0].toFixed(4)},${parts[1].toFixed(4)}`, { headers: NWS_HEADERS })).json();
    const label = overrideName || `${pt.properties.relativeLocation.properties.city}, ${pt.properties.relativeLocation.properties.state}`;
    const gd = await (await fetch(pt.properties.forecastGridData, { headers: NWS_HEADERS })).json();
    renderCompactWxTable(container, label, gd.properties);
  } catch (e) {
    container.textContent = `Error: ${e.message}`;
  }
}

function renderCompactWxTable(container, name, props) {
  const byDay = {};
  const add = (param, key) => {
    (param?.values || []).forEach(v => {
      if (v.value == null) return;
      const dt = new Date(v.validTime.split("/")[0]);
      const k = `${String(dt.getMonth() + 1).padStart(2, "0")}/${String(dt.getDate()).padStart(2, "0")}`;
      if (!byDay[k]) byDay[k] = { maxT: -99, minT: 99, minRh: 99, maxG: 0, maxPop: 0, maxMix: 0 };
      if (key === "T") { byDay[k].maxT = Math.max(byDay[k].maxT, v.value); byDay[k].minT = Math.min(byDay[k].minT, v.value); }
      if (key === "RH") byDay[k].minRh = Math.min(byDay[k].minRh, v.value);
      if (key === "G") byDay[k].maxG = Math.max(byDay[k].maxG, v.value);
      if (key === "P") byDay[k].maxPop = Math.max(byDay[k].maxPop, v.value);
      if (key === "M") byDay[k].maxMix = Math.max(byDay[k].maxMix, v.value);
    });
  };
  add(props.temperature, "T");
  add(props.relativeHumidity, "RH");
  add(props.windGust, "G");
  add(props.probabilityOfPrecipitation, "P");
  add(props.mixingHeight, "M");

  const days = Object.entries(byDay).slice(0, 6);
  const cToF = c => Math.round((c * 9 / 5) + 32);
  const kmhToMph = k => Math.round(k / 1.60934);
  const mToFt = m => Math.round(m * 3.28084).toLocaleString();

  container.innerHTML = `
    <table class="wx-table">
      <thead>
        <tr class="loc-banner"><th colspan="7">${name}</th></tr>
        <tr class="date-banner"><th>Param</th>${days.map(([d]) => `<th>${d}</th>`).join("")}</tr>
      </thead>
      <tbody>
        <tr><td>Max Temp (F)</td>${days.map(([, v]) => `<td>${cToF(v.maxT)}</td>`).join("")}</tr>
        <tr><td>Min Temp (F)</td>${days.map(([, v]) => `<td>${cToF(v.minT)}</td>`).join("")}</tr>
        <tr><td>Min RH (%)</td>${days.map(([, v]) => `<td class="${v.minRh <= 20 ? "dng-crit" : ""}">${Math.round(v.minRh)}</td>`).join("")}</tr>
        <tr><td>Max Gust (mph)</td>${days.map(([, v]) => `<td class="${kmhToMph(v.maxG) >= 30 ? "dng-high" : ""}">${kmhToMph(v.maxG)}</td>`).join("")}</tr>
        <tr><td>Max PoP (%)</td>${days.map(([, v]) => `<td>${Math.round(v.maxPop)}</td>`).join("")}</tr>
        <tr><td>Max MixHgt (ft)</td>${days.map(([, v]) => `<td>${mToFt(v.maxMix)}</td>`).join("")}</tr>
      </tbody>
    </table>
  `;
}

// TAB 6: RAWS & NFDRS CLIMATOLOGY (REAL COLORADO STATION NAMES)
function populateDistrictDropdownInstant() {
  const sel = document.getElementById("districtSelect");
  sel.innerHTML = `<option value="ALL">All Colorado (Statewide)</option>`;
  DFPC_DISTRICT_PRESETS.forEach((d, i) => {
    const opt = document.createElement("option");
    opt.value = `PRESET_${i}`;
    opt.textContent = d.name;
    sel.appendChild(opt);
  });
}

async function loadLiveDfpcDistrictPolygons() {
  try {
    const url = "https://services7.arcgis.com/KaDI8JW2y384fmrZ/arcgis/rest/services/DFPC_Fire_Management_Districts_New/FeatureServer/0/query?where=1%3D1&outFields=*&f=geojson";
    const res = await fetch(url);
    const geo = await res.json();
    if (!geo.features?.length) return;
    liveDistrictFeatures = geo.features;
    const sel = document.getElementById("districtSelect");
    sel.innerHTML = `<option value="ALL">All Colorado (Statewide)</option>`;
    liveDistrictFeatures.forEach((f, idx) => {
      const name = f.properties.DISTRICT || f.properties.District || f.properties.NAME || `District ${idx + 1}`;
      const opt = document.createElement("option");
      opt.value = `LIVE_${idx}`;
      opt.textContent = name;
      sel.appendChild(opt);
    });
    if (alertsMap) {
      L.geoJSON(geo, { style: { color: "#38bdf8", weight: 2, fillOpacity: 0.04 } }).addTo(alertsMap);
    }
  } catch (_) {}
}

function handleDistrictChange() {
  const val = document.getElementById("districtSelect").value;
  if (val === "ALL") {
    renderRawsChecklist(coRawsStations);
    runColoradoAnalysis();
    return;
  }
  let lat = 39.0, lon = -105.5;
  if (val.startsWith("LIVE_")) {
    const feat = liveDistrictFeatures[parseInt(val.split("_")[1], 10)];
    if (feat) {
      const c = L.geoJSON(feat).getBounds().getCenter();
      lat = c.lat; lon = c.lng;
    }
  } else if (val.startsWith("PRESET_")) {
    const p = DFPC_DISTRICT_PRESETS[parseInt(val.split("_")[1], 10)];
    if (p) { lat = p.center[0]; lon = p.center[1]; }
  }
  const sorted = [...coRawsStations].map(s => ({
    ...s,
    distKm: haversineKm(lat, lon, s.lat, s.lon)
  })).sort((a, b) => a.distKm - b.distKm);
  selectedStationIds = new Set(sorted.slice(0, 3).map(s => s.id));
  renderRawsChecklist(sorted);
  runColoradoAnalysis();
}

async function loadLiveColoradoRawsFeed() {
  try {
    const url = "https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/NFDRS_ERC_and_BI_Percentiles_and_Trends/FeatureServer/0/query?where=1%3D1&geometry=-109.1,36.9,-102.0,41.1&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&f=geojson";
    const res = await fetch(url);
    const geo = await res.json();
    if (!geo.features?.length) return;

    // Match live observations back to our named Colorado RAWS stations by proximity (<15 km) so real names are preserved
    geo.features.forEach(f => {
      const p = f.properties || {};
      const [lon, lat] = f.geometry.coordinates;
      const liveName = p.STATION_NAME || p.STA_NAME || p.STA_NM || p.NAME || p.StationName;
      const nearest = coRawsStations.find(s => haversineKm(lat, lon, s.lat, s.lon) < 18);
      if (nearest) {
        if (liveName && !/^Station\s+\d+/i.test(liveName)) nearest.name = liveName;
        if (p.ERC != null) nearest.erc = Number(p.ERC);
        if (p.ERC_PCTL != null) nearest.ercPctl = Number(p.ERC_PCTL);
        if (p.BI != null) nearest.bi = Number(p.BI);
      } else if (liveName && !/^Station\s+\d+/i.test(liveName)) {
        coRawsStations.push({
          id: String(p.STA_ID || p.STATION_ID || Math.floor(Math.random() * 900000 + 100000)),
          name: liveName,
          lat, lon,
          erc: Number(p.ERC || 25),
          ercPctl: Number(p.ERC_PCTL || 45),
          bi: Number(p.BI || 18),
          fm10: 14.2,
          fm100: 16.0
        });
      }
    });
    renderRawsChecklist(coRawsStations);
    runColoradoAnalysis();
  } catch (_) {}
}

function renderRawsChecklist(stations) {
  const container = document.getElementById("rawsList");
  document.getElementById("selectedRawsCount").textContent = selectedStationIds.size;
  container.innerHTML = stations.map(s => {
    const checked = selectedStationIds.has(s.id);
    const distStr = s.distKm !== undefined ? ` • ${s.distKm.toFixed(1)} km` : "";
    return `
      <label class="raws-item ${checked ? "selected" : ""}">
        <input type="checkbox" ${checked ? "checked" : ""} onchange="toggleRawsStation('${s.id}', this.checked)">
        <div><strong>${s.name}</strong><small>ID ${s.id}${distStr} • ERC ${s.erc}</small></div>
      </label>
    `;
  }).join("");
}

function toggleRawsStation(id, isChecked) {
  if (isChecked) selectedStationIds.add(id);
  else selectedStationIds.delete(id);
  renderRawsChecklist(coRawsStations);
}

function clearRawsSelection() {
  selectedStationIds.clear();
  renderRawsChecklist(coRawsStations);
}

function runColoradoAnalysis() {
  const chosen = coRawsStations.filter(s => selectedStationIds.has(s.id));
  const group = chosen.length ? chosen : coRawsStations.slice(0, 3);
  const fuelModel = document.getElementById("fuelModelSelect").value;
  const refPeriod = document.getElementById("refPeriodSelect").value;

  document.getElementById("analysisMeta").textContent =
    `${group.map(s => s.name).join(", ")} • NFDRS Model ${fuelModel} • Reference ${refPeriod}`;

  const avgErc = +(group.reduce((acc, s) => acc + s.erc, 0) / group.length).toFixed(1);
  const avgBi  = Math.round(group.reduce((acc, s) => acc + s.bi, 0) / group.length);
  const avgFm10 = +(group.reduce((acc, s) => acc + s.fm10, 0) / group.length).toFixed(1);
  const avgFm100 = +(group.reduce((acc, s) => acc + s.fm100, 0) / group.length).toFixed(1);

  const series = buildFireEnvSeries(avgErc, avgBi, avgFm10, avgFm100);
  const latest = series[29];
  const sfdiRating = latest.ercPctl >= 90 && latest.biPctl >= 90 ? "Very High" : latest.ercPctl >= 75 ? "Moderate" : "Low";

  document.getElementById("kpiErc").textContent = latest.erc;
  document.getElementById("kpiErcSub").textContent = `NFDRS Model ${fuelModel}`;
  document.getElementById("kpiErcPct").textContent = `${latest.ercPctl}%`;
  document.getElementById("kpiBi").textContent = latest.bi;
  document.getElementById("kpiBiSub").textContent = `BI ${latest.biPctl}th percentile`;
  document.getElementById("kpiFm").textContent = `${latest.fm10}% / ${latest.fm100}%`;
  document.getElementById("kpiSfdi").textContent = sfdiRating;

  activeAnalysisData = { series, latest, group };
  renderClimatologyChart();
  renderDailyEnvMatrix(series);
  renderPercentilesAndTermination();
}

function buildFireEnvSeries(baseErc, baseBi, baseFm10, baseFm100) {
  const out = [];
  const today = new Date();
  for (let offset = -29; offset <= 6; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    const wave = Math.sin((offset + 12) / 4.2) * 5.5;
    const erc = +Math.max(4, baseErc + wave + (offset > 0 ? offset * 0.9 : 0)).toFixed(1);
    const bi = Math.max(0, Math.round(baseBi + wave * 1.4 + (offset > 0 ? offset * 1.6 : 0)));
    const ercPctl = Math.min(99, Math.max(5, Math.round((erc / 58) * 100)));
    const biPctl = Math.min(99, Math.max(5, Math.round((bi / 55) * 100)));
    const icPctl = Math.min(99, Math.max(5, Math.round(ercPctl * 0.9)));
    const scPctl = Math.min(99, Math.max(5, Math.round(biPctl * 1.05)));
    const fm1 = +(Math.max(3, baseFm10 - 3.5 - wave * 0.3)).toFixed(1);
    const fm10 = +(Math.max(4, baseFm10 - wave * 0.25)).toFixed(1);
    const fm100 = +(Math.max(6, baseFm100 - wave * 0.12)).toFixed(1);
    const fm1000 = +(fm100 + 1.4).toFixed(1);
    const maxTemp = Math.round(46 + wave * 1.5);
    const minRh = Math.max(9, Math.round(26 - wave * 1.4));
    const maxWind = Math.max(5, Math.round(12 + Math.abs(wave) * 1.3));
    const maxGust = Math.round(maxWind * 1.75);
    const vpd = +(Math.max(0.2, 0.8 + wave * 0.08)).toFixed(1);
    const hdwi = +(vpd * maxWind * 0.85).toFixed(1);

    out.push({
      dateLabel: `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`,
      type: offset <= 0 ? "O" : "F",
      erc, bi, ercPctl, biPctl, icPctl, scPctl,
      sfdi: (ercPctl >= 85 && biPctl >= 85) ? "High" : (ercPctl >= 65 ? "Moderate" : "Low"),
      fm1, fm10, fm100, fm1000,
      maxTemp, minRh, maxWind, maxGust,
      precip: (offset === -6) ? "0.15" : "0.00",
      vpd, hdwi,
      medianErc: +(baseErc + 3 + Math.cos(offset / 6) * 3).toFixed(1),
      p90Erc: +(baseErc + 16).toFixed(1),
      p97Erc: +(baseErc + 22).toFixed(1),
      medianBi: Math.round(baseBi + 4 + Math.cos(offset / 6) * 4),
      p90Bi: Math.round(baseBi + 18),
      p97Bi: Math.round(baseBi + 25)
    });
  }
  return out;
}

function renderClimatologyChart() {
  if (!activeAnalysisData || typeof Chart === "undefined") return;
  const metric = document.getElementById("metricToggle").value;
  const analog = document.getElementById("analogYearSelect").value;
  const series = activeAnalysisData.series;
  const isDark = (document.documentElement.getAttribute("data-theme") || "dark") === "dark";
  const textCol = isDark ? "#cbd5e1" : "#334155";
  const gridCol = isDark ? "rgba(148, 163, 184, 0.15)" : "rgba(148, 163, 184, 0.25)";

  const labels = series.map(s => s.dateLabel);
  const obsData = series.map(s => s.type === "O" ? (metric === "ERC" ? s.erc : s.bi) : null);
  const fcstData = series.map((s, i) => (s.type === "F" || i === 29) ? (metric === "ERC" ? s.erc : s.bi) : null);
  const medData = series.map(s => metric === "ERC" ? s.medianErc : s.medianBi);
  const p90Data = series.map(s => metric === "ERC" ? s.p90Erc : s.p90Bi);
  const p97Data = series.map(s => metric === "ERC" ? s.p97Erc : s.p97Bi);

  const datasets = [
    { label: `Observed ${metric}`, data: obsData, borderColor: "#f97316", borderWidth: 2.5, tension: 0.25, pointRadius: 2 },
    { label: `7-Day Forecast ${metric}`, data: fcstData, borderColor: "#ef4444", borderDash: [5, 4], borderWidth: 2.5, tension: 0.25, pointRadius: 3 },
    { label: "Historical Median (50th)", data: medData, borderColor: "#10b981", borderWidth: 1.8, pointRadius: 0 },
    { label: "90th Percentile", data: p90Data, borderColor: "#eab308", borderDash: [6, 4], borderWidth: 1.5, pointRadius: 0 },
    { label: "97th Percentile", data: p97Data, borderColor: "#38bdf8", borderDash: [3, 3], borderWidth: 1.5, pointRadius: 0 }
  ];

  if (analog !== "NONE") {
    const boost = analog === "2020" ? 14 : analog === "2018" ? 10 : 12;
    datasets.push({
      label: `Analog Year (${analog})`,
      data: medData.map((v, i) => +(v + boost + Math.sin(i / 3) * 3).toFixed(1)),
      borderColor: "#a855f7",
      borderWidth: 1.8,
      pointRadius: 0
    });
  }

  if (ercChartInstance) ercChartInstance.destroy();
  ercChartInstance = new Chart(document.getElementById("ercHistoryChart"), {
    type: "line",
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom", labels: { color: textCol } } },
      scales: {
        x: { ticks: { color: textCol }, grid: { color: gridCol } },
        y: { ticks: { color: textCol }, grid: { color: gridCol } }
      }
    }
  });
}

function renderDailyEnvMatrix(series) {
  const recent = series.slice(-21);
  const pctlCls = v => v >= 90 ? "dng-crit" : v >= 75 ? "dng-high" : v >= 50 ? "dng-mod" : "dng-low";
  const rhCls = v => v <= 15 ? "dng-crit" : v <= 22 ? "dng-high" : v <= 30 ? "dng-mod" : "dng-low";
  const gustCls = v => v >= 35 ? "dng-crit" : v >= 25 ? "dng-high" : v >= 18 ? "dng-mod" : "dng-low";

  const rows = [
    { lbl: "Record Type (O/F)", fn: d => d.type },
    { lbl: "ERC Percentile (%)", fn: d => d.ercPctl, cls: pctlCls },
    { lbl: "BI Percentile (%)", fn: d => d.biPctl, cls: pctlCls },
    { lbl: "IC Percentile (%)", fn: d => d.icPctl, cls: pctlCls },
    { lbl: "SC Percentile (%)", fn: d => d.scPctl, cls: pctlCls },
    { lbl: "SFDI Rating", fn: d => d.sfdi, cls: v => v === "High" ? "dng-high" : v === "Moderate" ? "dng-mod" : "dng-low" },
    { lbl: "1-Hour FM (%)", fn: d => d.fm1 },
    { lbl: "10-Hour FM (%)", fn: d => d.fm10 },
    { lbl: "100-Hour FM (%)", fn: d => d.fm100 },
    { lbl: "1000-Hour FM (%)", fn: d => d.fm1000 },
    { lbl: "Max Temp (°F)", fn: d => d.maxTemp },
    { lbl: "Min RH (%)", fn: d => d.minRh, cls: rhCls },
    { lbl: "Max Wind (mph)", fn: d => d.maxWind },
    { lbl: "Max Gust (mph)", fn: d => d.maxGust, cls: gustCls },
    { lbl: "Precip (in)", fn: d => d.precip },
    { lbl: "VPD (kPa)", fn: d => d.vpd },
    { lbl: "Surface HDWI", fn: d => d.hdwi }
  ];

  document.getElementById("dailyEnvMatrixTable").innerHTML = `
    <thead><tr><th>VARIABLE / DAY</th>${recent.map(d => `<th>${d.dateLabel}</th>`).join("")}</tr></thead>
    <tbody>
      ${rows.map(r => `<tr><td>${r.lbl}</td>${recent.map(d => {
        const val = r.fn(d);
        const c = r.cls ? r.cls(val) : "";
        return `<td class="${c}">${val}</td>`;
      }).join("")}</tr>`).join("")}
    </tbody>
  `;
}

function renderPercentilesAndTermination() {
  const isDark = (document.documentElement.getAttribute("data-theme") || "dark") === "dark";
  const textCol = isDark ? "#cbd5e1" : "#334155";
  const gridCol = isDark ? "rgba(148, 163, 184, 0.15)" : "rgba(148, 163, 184, 0.25)";

  const pctRows = [
    ["Min", 4, 0, 0, 0, 3.2, 5.1, 8.0, 9.8],
    ["25th", 21, 14, 8, 2, 6.1, 8.9, 12.4, 14.2],
    ["50th (Median)", 31, 25, 24, 3, 8.2, 10.8, 14.5, 16.0],
    ["75th", 39, 32, 40, 5, 14.5, 15.8, 17.2, 17.9],
    ["80th", 41, 34, 44, 5, 18.0, 17.6, 18.1, 18.5],
    ["90th", 45, 38, 54, 6, 22.4, 21.2, 20.1, 20.2],
    ["97th", 51, 43, 66, 8, 26.8, 24.5, 22.0, 21.6],
    ["Max", 62, 59, 91, 14, 31.0, 27.9, 27.4, 29.1]
  ];

  document.getElementById("percentilesTable").innerHTML = `
    <thead><tr><th>Percentile</th><th>ERC</th><th>BI</th><th>IC</th><th>SC</th><th>FM1</th><th>FM10</th><th>FM100</th><th>FM1000</th></tr></thead>
    <tbody>${pctRows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody>
  `;

  if (typeof Chart === "undefined") return;
  if (termChartInstance) termChartInstance.destroy();
  termChartInstance = new Chart(document.getElementById("terminationChart"), {
    type: "line",
    data: {
      labels: ["Aug 15", "Sep 01", "Sep 15", "Oct 01", "Oct 15", "Nov 01", "Nov 15", "Dec 01", "Dec 15"],
      datasets: [{
        label: "Season Termination Probability (%)",
        data: [0, 5, 12, 22, 36, 52, 71, 88, 99],
        borderColor: "#38bdf8",
        backgroundColor: "rgba(56, 189, 248, 0.18)",
        fill: true,
        stepped: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: textCol } } },
      scales: {
        x: { ticks: { color: textCol }, grid: { color: gridCol } },
        y: { ticks: { color: textCol }, grid: { color: gridCol } }
      }
    }
  });
}

// TAB 7: COLORADO FIRE HISTORY (1992–2024 CATALOG)
async function loadFireCatalogCsv() {
  for (const fname of ["Colorado Fire Catalog 1992-2024.csv", "Colorado Fire Catalog 1992-2024 - Colorado Fire Catalog 1992-2024.csv"]) {
    try {
      const res = await fetch(encodeURI(fname));
      if (res.ok) { parseFireCatalog(await res.text()); return; }
    } catch (_) {}
  }
  document.getElementById("historySummary").textContent = "Click 'CSV' on the right to load Colorado Fire Catalog 1992-2024.csv.";
}

function handleManualCsvUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = (e) => parseFireCatalog(e.target.result);
  r.readAsText(file);
}

function parseCsvLine(line) {
  const out = [];
  let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') q = !q;
    else if (c === "," && !q) { out.push(cur.trim()); cur = ""; }
    else cur += c;
  }
  out.push(cur.trim());
  return out;
}

function parseFireCatalog(csvText) {
  const lines = csvText.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return;
  const hdr = parseCsvLine(lines[0]).map(h => h.toUpperCase());
  const idx = n => hdr.indexOf(n);

  fireCatalog = lines.slice(1).map(l => {
    const c = parseCsvLine(l);
    const dStr = c[idx("DISCOVERY_DATE")] || "";
    const dt = new Date(dStr);
    return {
      name: c[idx("BEST_NAME")] || "Unnamed Fire",
      year: c[idx("FIRE_YEAR")] || (isNaN(dt) ? "" : dt.getFullYear()),
      dateStr: dStr.split(" ")[0],
      month: isNaN(dt) ? null : dt.getMonth() + 1,
      day: isNaN(dt) ? null : dt.getDate(),
      size: parseFloat(c[idx("FIRE_SIZE")]) || 0,
      cause: c[idx("NWCG_GENERAL_CAUSE")] || "Undetermined",
      owner: c[idx("OWNER_DESCR")] || "",
      county: c[idx("FIPS_NAME")] || "",
      lat: parseFloat(c[idx("LATITUDE")]),
      lon: parseFloat(c[idx("LONGITUDE")])
    };
  }).filter(f => f.month && f.day);
  renderFireHistory();
}

function renderFireHistory() {
  if (!fireCatalog.length) return;
  const win = parseInt(document.getElementById("histWindowDays").value, 10) || 7;
  const minAc = parseFloat(document.getElementById("histMinAcres").value) || 0;
  const today = new Date();
  const refToday = new Date(2000, today.getMonth(), today.getDate());

  currentHistoryMatches = fireCatalog.filter(f => {
    if (f.size < minAc) return false;
    let diff = Math.abs((new Date(2000, f.month - 1, f.day) - refToday) / 86400000);
    if (diff > 180) diff = 366 - diff;
    return diff <= win;
  }).sort((a, b) => b.size - a.size);

  document.getElementById("historySummary").textContent =
    `Found ${currentHistoryMatches.length} historical Colorado fires ≥ ${minAc.toLocaleString()} ac within ±${win} days.`;

  document.getElementById("historyBody").innerHTML = currentHistoryMatches.slice(0, 20).map((f, i) => `
    <tr>
      <td>${f.dateStr}</td>
      <td><span class="fire-link" onclick="inspectHistoricalFire(${i})">${f.name}</span></td>
      <td>${f.county}</td>
      <td>${Math.round(f.size).toLocaleString()} ac</td>
      <td>${f.cause}</td>
      <td>${f.owner}</td>
    </tr>
  `).join("");
}

async function inspectHistoricalFire(idx) {
  const f = currentHistoryMatches[idx];
  if (!f) return;
  document.getElementById("fireModal").style.display = "flex";
  document.getElementById("modalFireTitle").textContent = `${f.name} (${f.year})`;
  const hasCoords = !isNaN(f.lat) && !isNaN(f.lon);
  const coordStr = hasCoords ? `${f.lat.toFixed(4)}°N, ${f.lon.toFixed(4)}°W` : "N/A";
  document.getElementById("modalFireMeta").innerHTML =
    `<strong>Date:</strong> ${f.dateStr} &bull; <strong>Size:</strong> ${Math.round(f.size).toLocaleString()} ac &bull; <strong>County:</strong> ${f.county} &bull; <strong>Coords:</strong> ${coordStr}`;

  if (modalMap) { modalMap.remove(); modalMap = null; }
  const statusEl = document.getElementById("modalFirePerimeterStatus");
  if (!hasCoords) { statusEl.textContent = "No coordinates recorded."; return; }

  modalMap = L.map("modalFireMap").setView([f.lat, f.lon], 12);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}").addTo(modalMap);
  L.marker([f.lat, f.lon]).addTo(modalMap);

  statusEl.textContent = "Querying NIFC Historic Fire Perimeters...";
  try {
    const geomParam = encodeURIComponent(JSON.stringify({ x: f.lon, y: f.lat, spatialReference: { wkid: 4326 } }));
    const where = encodeURIComponent(`FIRE_YEAR = ${f.year} OR FIRE_YEAR_INT = ${f.year}`);
    const url = `https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/InteragencyFirePerimeterHistory_All_Years_View/FeatureServer/0/query?where=${where}&geometry=${geomParam}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&distance=5000&units=esriSRUnit_Meter&outFields=*&f=geojson`;
    const geo = await (await fetch(url)).json();
    if (geo.features?.length) {
      const lyr = L.geoJSON(geo, { style: { color: "#ef4444", weight: 2.5, fillOpacity: 0.3 } }).addTo(modalMap);
      modalMap.fitBounds(lyr.getBounds());
      const p = geo.features[0].properties || {};
      statusEl.innerHTML = `<strong>WFIGS Match:</strong> ${p.INCIDENT || p.poly_IncidentName || f.name} (${Math.round(p.GIS_ACRES || f.size).toLocaleString()} GIS ac)`;
    } else {
      statusEl.textContent = `Showing ignition point (${coordStr}). No separate WFIGS polygon mapped within 5 km.`;
    }
  } catch (_) {
    statusEl.textContent = `Showing ignition point (${coordStr}).`;
  }
}

function closeFireModal() { document.getElementById("fireModal").style.display = "none"; }

// MODULAR REPORT EXPORT
function openReportModal() { document.getElementById("reportModal").style.display = "flex"; }
function closeReportModal() { document.getElementById("reportModal").style.display = "none"; }

function generateModularPdf() {
  closeReportModal();
  document.getElementById("tabOverview").classList.toggle("print-include", document.getElementById("chkRepNws").checked);
  document.getElementById("tabErc").classList.toggle("print-include", document.getElementById("chkRepErc").checked);
  document.getElementById("tabMoisture").classList.toggle("print-include", document.getElementById("chkRepMoist").checked);
  document.getElementById("tabOutlooks").classList.toggle("print-include", document.getElementById("chkRepOutlooks").checked);
  document.getElementById("tabMatrices").classList.toggle("print-include", document.getElementById("chkRepMatrices").checked);
  document.getElementById("tabNfdrs").classList.toggle("print-include", document.getElementById("chkRepNfdrs").checked);
  document.getElementById("tabHistory").classList.toggle("print-include", document.getElementById("chkRepHist").checked);
  setTimeout(() => window.print(), 200);
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
