const NWS_HEADERS = {
  "Accept": "application/geo+json",
  "User-Agent": "DFPC_WFMS_Portal/1.0 (emy.keeling@state.co.us)"
};

const CO_BOUNDS = [[36.95, -109.08], [41.05, -102.02]];

const CO_TOWNS = [
  { name: "Akron, CO", lat: 40.1605, lon: -103.2144 },
  { name: "Meeker, CO", lat: 40.0375, lon: -107.9131 },
  { name: "Pueblo, CO", lat: 38.2544, lon: -104.6091 },
  { name: "Durango, CO", lat: 37.2753, lon: -107.8801 },
  { name: "Alamosa, CO", lat: 37.4694, lon: -105.8700 },
  { name: "Aspen, CO", lat: 39.1911, lon: -106.8175 },
  { name: "Boulder, CO", lat: 40.0150, lon: -105.2705 },
  { name: "Breckenridge, CO", lat: 39.4817, lon: -106.0384 },
  { name: "Buena Vista, CO", lat: 38.8422, lon: -106.1311 },
  { name: "Burlington, CO", lat: 39.3061, lon: -102.2694 },
  { name: "Canon City, CO", lat: 38.4410, lon: -105.2424 },
  { name: "Castle Rock, CO", lat: 39.3722, lon: -104.8561 },
  { name: "Colorado Springs, CO", lat: 38.8339, lon: -104.8214 },
  { name: "Cortez, CO", lat: 37.3489, lon: -108.5859 },
  { name: "Craig, CO", lat: 40.5153, lon: -107.5464 },
  { name: "Creede, CO", lat: 37.8492, lon: -106.9264 },
  { name: "Del Norte, CO", lat: 37.6789, lon: -106.3534 },
  { name: "Delta, CO", lat: 38.7422, lon: -108.0690 },
  { name: "Denver, CO", lat: 39.7392, lon: -104.9903 },
  { name: "Dove Creek, CO", lat: 37.7661, lon: -108.9059 },
  { name: "Eagle, CO", lat: 39.6553, lon: -106.8287 },
  { name: "Estes Park, CO", lat: 40.3772, lon: -105.5217 },
  { name: "Fairplay, CO", lat: 39.2247, lon: -106.0020 },
  { name: "Fort Collins, CO", lat: 40.5853, lon: -105.0844 },
  { name: "Fort Morgan, CO", lat: 40.2503, lon: -103.8000 },
  { name: "Glenwood Springs, CO", lat: 39.5505, lon: -107.3248 },
  { name: "Golden, CO", lat: 39.7555, lon: -105.2211 },
  { name: "Granby, CO", lat: 40.0861, lon: -105.9395 },
  { name: "Grand Junction, CO", lat: 39.0639, lon: -108.5506 },
  { name: "Greeley, CO", lat: 40.4233, lon: -104.7091 },
  { name: "Gunnison, CO", lat: 38.5458, lon: -106.9253 },
  { name: "Idaho Springs, CO", lat: 39.7425, lon: -105.5136 },
  { name: "Julesburg, CO", lat: 40.9883, lon: -102.2644 },
  { name: "Kremmling, CO", lat: 40.0589, lon: -106.3889 },
  { name: "La Junta, CO", lat: 37.9850, lon: -103.5438 },
  { name: "Lake City, CO", lat: 38.0300, lon: -107.3153 },
  { name: "Lamar, CO", lat: 38.0872, lon: -102.6207 },
  { name: "Leadville, CO", lat: 39.2508, lon: -106.2925 },
  { name: "Limon, CO", lat: 39.2639, lon: -103.6922 },
  { name: "Montrose, CO", lat: 38.4783, lon: -107.8762 },
  { name: "Ouray, CO", lat: 38.0228, lon: -107.6714 },
  { name: "Pagosa Springs, CO", lat: 37.2694, lon: -107.0098 },
  { name: "Rangely, CO", lat: 40.0875, lon: -108.8048 },
  { name: "Rifle, CO", lat: 39.5347, lon: -107.7831 },
  { name: "Salida, CO", lat: 38.5347, lon: -105.9989 },
  { name: "Silverton, CO", lat: 37.8119, lon: -107.6645 },
  { name: "Springfield, CO", lat: 37.4083, lon: -102.6144 },
  { name: "Steamboat Springs, CO", lat: 40.4850, lon: -106.8317 },
  { name: "Sterling, CO", lat: 40.6255, lon: -103.2077 },
  { name: "Telluride, CO", lat: 37.9375, lon: -107.8123 },
  { name: "Trinidad, CO", lat: 37.1695, lon: -104.5005 },
  { name: "Walden, CO", lat: 40.7316, lon: -106.2836 },
  { name: "Walsenburg, CO", lat: 37.6242, lon: -104.7803 },
  { name: "Woodland Park, CO", lat: 38.9939, lon: -105.0569 },
  { name: "Wray, CO", lat: 40.0758, lon: -102.2232 }
];

let alertsMap, spcMap, pickerMap, modalMap;
let alertsBasemap, spcBasemap, pickerBasemap, activeAlertsLayer;
let slotMarkers = [null, null, null, null];
let fireCatalog = [];
let currentHistoryMatches = [];

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(localStorage.getItem("dfpc_theme") || "dark");
  initHeaderDates();
  initAlertsMap();
  initSpcColoradoMap();
  initMatrixPickerAndGrids();
  loadAllAFDs();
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
  if (pickerMap) {
    if (pickerBasemap) pickerMap.removeLayer(pickerBasemap);
    pickerBasemap = L.tileLayer(tileUrl, { attribution: "Tiles &copy; Esri" }).addTo(pickerMap);
  }
}

function switchTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("active", p.id === tabId));

  setTimeout(() => {
    if (tabId === "tabOverview" && alertsMap) { alertsMap.invalidateSize(); alertsMap.fitBounds(CO_BOUNDS); }
    if (tabId === "tabOutlooks" && spcMap) { spcMap.invalidateSize(); spcMap.fitBounds(CO_BOUNDS); }
    if (tabId === "tabMatrices" && pickerMap) { pickerMap.invalidateSize(); pickerMap.fitBounds(CO_BOUNDS); }
  }, 80);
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

// SHARED COLORADO REFERENCE LAYERS (DFPC DISTRICTS + COLORADO COUNTIES)
function addColoradoBoundaries(targetMap) {
  // 1. Colorado Counties (light dashed lines)
  fetch("https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/USA_Counties_Generalized_Boundaries/FeatureServer/0/query?where=STATE_NAME%3D'Colorado'&outFields=NAME&f=geojson")
    .then(r => r.json())
    .then(geo => {
      if (geo.features?.length && targetMap) {
        L.geoJSON(geo, {
          style: { color: "#64748b", weight: 1, dashArray: "3,3", fillOpacity: 0 },
          onEachFeature: (f, lyr) => { if (f.properties?.NAME) lyr.bindTooltip(`${f.properties.NAME} County`, { sticky: true }); }
        }).addTo(targetMap);
      }
    })
    .catch(() => {});

  // 2. DFPC Fire Management Districts (cyan boundaries)
  fetch("https://services7.arcgis.com/KaDI8JW2y384fmrZ/arcgis/rest/services/DFPC_Fire_Management_Districts_New/FeatureServer/0/query?where=1%3D1&outFields=*&f=geojson")
    .then(r => r.json())
    .then(geo => {
      if (geo.features?.length && targetMap) {
        L.geoJSON(geo, { style: { color: "#38bdf8", weight: 2, fillOpacity: 0.03 } }).addTo(targetMap);
      }
    })
    .catch(() => {});
}

// TAB 1: NWS DISCUSSIONS & ACTIVE ALERTS (WITH MAP POLYGONS)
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

  addColoradoBoundaries(alertsMap);
  loadActiveNwsAlerts();
}

async function loadActiveNwsAlerts() {
  const listEl = document.getElementById("alertsList");
  listEl.innerHTML = "Fetching live Colorado NWS alerts...";
  if (activeAlertsLayer && alertsMap) alertsMap.removeLayer(activeAlertsLayer);

  try {
    const res = await fetch("https://api.weather.gov/alerts/active?area=CO", { headers: NWS_HEADERS });
    const data = await res.json();
    const features = data.features || [];

    if (!features.length) {
      listEl.innerHTML = `<div class="alert-item wind">No active NWS watches, warnings, or advisories in Colorado right now.</div>`;
      return;
    }

    // Resolve zone geometries when direct alert geometry is null
    const zoneCache = {};
    const resolvedFeatures = [];
    for (const f of features) {
      if (f.geometry) {
        resolvedFeatures.push(f);
      } else if (Array.isArray(f.properties?.affectedZones)) {
        for (const zUrl of f.properties.affectedZones.slice(0, 15)) {
          try {
            if (!zoneCache[zUrl]) {
              const zr = await fetch(zUrl, { headers: NWS_HEADERS });
              if (zr.ok) zoneCache[zUrl] = await zr.json();
            }
            if (zoneCache[zUrl]?.geometry) {
              resolvedFeatures.push({ type: "Feature", geometry: zoneCache[zUrl].geometry, properties: f.properties });
            }
          } catch (_) {}
        }
      }
    }

    if (alertsMap && resolvedFeatures.length) {
      activeAlertsLayer = L.geoJSON({ type: "FeatureCollection", features: resolvedFeatures }, {
        style: (feat) => {
          const ev = (feat.properties?.event || "").toLowerCase();
          const isFire = ev.includes("red flag") || ev.includes("fire");
          return {
            color: isFire ? "#ef4444" : "#eab308",
            weight: 2,
            fillColor: isFire ? "#ef4444" : "#eab308",
            fillOpacity: 0.35
          };
        },
        onEachFeature: (feat, lyr) => {
          lyr.bindPopup(`<strong>${feat.properties.event}</strong><br>${feat.properties.areaDesc}`);
        }
      }).addTo(alertsMap);
    }

    listEl.innerHTML = features.map(f => {
      const p = f.properties;
      const isFire = (p.event || "").toLowerCase().includes("fire") || (p.event || "").toLowerCase().includes("red flag");
      return `<div class="alert-item ${isFire ? "" : "wind"}"><strong>${p.event}</strong><br><span>${p.areaDesc}</span></div>`;
    }).join("");
  } catch (_) {
    listEl.innerHTML = `<div class="alert-item">Alerts feed unavailable.</div>`;
  }
}

// TAB 4: SPC COLORADO MAP WITH COUNTIES + DISTRICTS + WIND/RH & DRY T-STORMS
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

  addColoradoBoundaries(spcMap);

  const statusEl = document.getElementById("spcCoStatus");
  try {
    const [d1Wind, d2Wind, d1DryT, d2DryT] = await Promise.all([
      fetch("https://www.spc.noaa.gov/products/fire_wx/day1fireotlk_cat.lyr.geojson"),
      fetch("https://www.spc.noaa.gov/products/fire_wx/day2fireotlk_cat.lyr.geojson"),
      fetch("https://www.spc.noaa.gov/products/fire_wx/day1fireotlk_dryt.lyr.geojson"),
      fetch("https://www.spc.noaa.gov/products/fire_wx/day2fireotlk_dryt.lyr.geojson")
    ]);

    const layers = [
      { res: d1Wind, label: "Day 1 Wind/RH", color: "#eab308" },
      { res: d2Wind, label: "Day 2 Wind/RH", color: "#f97316" },
      { res: d1DryT, label: "Day 1 Dry T-Storm", color: "#a855f7" },
      { res: d2DryT, label: "Day 2 Dry T-Storm", color: "#c084fc" }
    ];

    const hits = [];
    for (const item of layers) {
      if (!item.res.ok) continue;
      const fc = await item.res.json();
      L.geoJSON(fc, {
        filter: (feat) => intersectsColorado(feat.geometry),
        style: { color: item.color, fillColor: item.color, weight: 2, fillOpacity: 0.35 },
        onEachFeature: (feat, lyr) => {
          const lbl = feat.properties?.LABEL2 || feat.properties?.LABEL || "Risk";
          hits.push(`${item.label}: ${lbl}`);
          lyr.bindPopup(`<strong>SPC ${item.label}:</strong> ${lbl}`);
        }
      }).addTo(spcMap);
    }
    statusEl.textContent = hits.length
      ? `Active SPC CO Areas: ${[...new Set(hits)].join(" | ")}`
      : "Showing CO Counties & DFPC Districts. No Elevated/Critical SPC areas in Colorado (Day 1–2).";
  } catch (_) {
    statusEl.textContent = "Showing CO Counties & DFPC Districts (SPC live polygons unavailable).";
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

// TAB 5: INTERACTIVE MAP PICKER + 55 COLORADO TOWNS
function initMatrixPickerAndGrids() {
  if (typeof L !== "undefined") {
    pickerMap = L.map("matrixPickerMap").fitBounds(CO_BOUNDS);
    const isDark = (document.documentElement.getAttribute("data-theme") || "dark") === "dark";
    pickerBasemap = L.tileLayer(
      isDark
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Tiles &copy; Esri" }
    ).addTo(pickerMap);

    addColoradoBoundaries(pickerMap);

    pickerMap.on("click", (e) => {
      const slotIdx = parseInt(document.getElementById("mapTargetSlot").value, 10) || 0;
      document.getElementById(`customCoord-${slotIdx}`).value = `${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)}`;
      fetchCityMatrix(slotIdx);
      document.getElementById("mapTargetSlot").value = String((slotIdx + 1) % 4);
    });
  }

  const grid = document.getElementById("matricesGrid");
  grid.innerHTML = "";
  [0, 1, 2, 3].forEach((townIdx, slotIdx) => {
    const town = CO_TOWNS[townIdx];
    const card = document.createElement("div");
    card.className = "matrix-card";
    card.innerHTML = `
      <div class="matrix-controls no-print">
        <select id="citySelect-${slotIdx}" onchange="selectPresetCity(${slotIdx})">
          ${CO_TOWNS.map((c, i) => `<option value="${i}" ${i === townIdx ? "selected" : ""}>${c.name}</option>`).join("")}
        </select>
        <input type="text" id="customCoord-${slotIdx}" value="${town.lat}, ${town.lon}" />
        <button class="btn-sm" onclick="fetchCityMatrix(${slotIdx})">Load</button>
      </div>
      <div id="matrixBody-${slotIdx}">Loading NWS 6-day grid...</div>
    `;
    grid.appendChild(card);
    fetchCityMatrix(slotIdx, town.name);
  });
}

function selectPresetCity(slotIdx) {
  const idx = parseInt(document.getElementById(`citySelect-${slotIdx}`).value, 10);
  const town = CO_TOWNS[idx];
  document.getElementById(`customCoord-${slotIdx}`).value = `${town.lat}, ${town.lon}`;
  fetchCityMatrix(slotIdx, town.name);
}

async function fetchCityMatrix(slotIdx, overrideName = null) {
  const parts = document.getElementById(`customCoord-${slotIdx}`).value.split(",").map(s => parseFloat(s.trim()));
  const container = document.getElementById(`matrixBody-${slotIdx}`);
  if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return;
  const [lat, lon] = parts;

  try {
    const pt = await (await fetch(`https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`, { headers: NWS_HEADERS })).json();
    const label = overrideName || `${pt.properties.relativeLocation.properties.city}, ${pt.properties.relativeLocation.properties.state}`;

    if (pickerMap) {
      if (slotMarkers[slotIdx]) pickerMap.removeLayer(slotMarkers[slotIdx]);
      slotMarkers[slotIdx] = L.circleMarker([lat, lon], {
        radius: 7, fillColor: "#eab308", color: "#061321", weight: 2, fillOpacity: 0.95
      }).bindTooltip(`Slot ${slotIdx + 1}: ${label}`).addTo(pickerMap);
    }

    const gd = await (await fetch(pt.properties.forecastGridData, { headers: NWS_HEADERS })).json();
    renderCompactWxTable(container, `Slot ${slotIdx + 1}: ${label}`, gd.properties);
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

// TAB 6: COLORADO FIRE HISTORY (1992–2024 CATALOG + WFIGS INCIDENT CARD)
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
      fodId: c[idx("FOD_ID")] || "",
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
  document.getElementById("modalFireTitle").textContent = `${f.name} (${f.year}) — WFIGS Incident Record`;

  const hasCoords = !isNaN(f.lat) && !isNaN(f.lon);
  const coordStr = hasCoords ? `${f.lat.toFixed(4)}°N, ${f.lon.toFixed(4)}°W` : "N/A";
  const cardEl = document.getElementById("modalWfigsCard");

  cardEl.innerHTML = `
    <div class="wfigs-inc-title">${f.name}</div>
    <div class="wfigs-sub-id">FOD ID: ${f.fodId || "N/A"} &bull; Querying WFIGS perimeter & attributes...</div>
    <div><strong>Discovered:</strong> ${f.dateStr}</div>
    <div><strong>Catalog Size:</strong> ${Math.round(f.size).toLocaleString()} ac</div>
    <div><strong>County:</strong> ${f.county}</div>
    <div><strong>Reported Cause:</strong> ${f.cause}</div>
    <div><strong>Ownership:</strong> ${f.owner}</div>
    <div><strong>Coordinates:</strong> ${coordStr}</div>
  `;

  if (modalMap) { modalMap.remove(); modalMap = null; }
  if (!hasCoords) return;

  modalMap = L.map("modalFireMap").setView([f.lat, f.lon], 12);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}").addTo(modalMap);
  L.marker([f.lat, f.lon]).addTo(modalMap).bindPopup(`<strong>${f.name}</strong><br>${Math.round(f.size).toLocaleString()} ac`).openPopup();

  try {
    const geomParam = encodeURIComponent(JSON.stringify({ x: f.lon, y: f.lat, spatialReference: { wkid: 4326 } }));
    const where = encodeURIComponent(`FIRE_YEAR = ${f.year} OR FIRE_YEAR_INT = ${f.year}`);
    const url = `https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/InteragencyFirePerimeterHistory_All_Years_View/FeatureServer/0/query?where=${where}&geometry=${geomParam}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&distance=10000&units=esriSRUnit_Meter&outFields=*&f=geojson`;
    const geo = await (await fetch(url)).json();

    if (geo.features?.length) {
      const lyr = L.geoJSON(geo, { style: { color: "#ef4444", weight: 2.5, fillColor: "#ef4444", fillOpacity: 0.3 } }).addTo(modalMap);
      modalMap.fitBounds(lyr.getBounds());
      const p = geo.features[0].properties || {};
      const wName = p.INCIDENT || p.poly_IncidentName || f.name;
      const irwin = p.IRWINID || p.attr_UniqueFireIdentifier || p.LOCAL_NUM || "N/A";
      const forid = p.FORID || p.OBJECTID || "N/A";
      const gisAcres = p.GIS_ACRES ? `${Math.round(p.GIS_ACRES).toLocaleString()} ac` : `${Math.round(f.size).toLocaleString()} ac`;
      const method = p.MAP_METHOD || p.FEATURE_CAT || "WFIGS Perimeter";
      const objId = p.OBJECTID;
      const wfigsRecordLink = objId
        ? `<a href="https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/InteragencyFirePerimeterHistory_All_Years_View/FeatureServer/0/${objId}?f=html" target="_blank" style="color:var(--accent-cyan); font-weight:700;">Open WFIGS Attribute Table ↗</a>`
        : "";

      cardEl.innerHTML = `
        <div class="wfigs-inc-title">${wName}</div>
        <div class="wfigs-sub-id">
          IRWIN / Local ID: ${irwin}<br>
          WFIGS Record ID: ${forid} &bull; Type: WF - Wildfire
        </div>
        <div><strong>Discovered:</strong> ${f.dateStr}</div>
        <div><strong>WFIGS Calculated Size:</strong> ${gisAcres}</div>
        <div><strong>County:</strong> ${f.county}</div>
        <div><strong>Reported Cause:</strong> ${p.CAUSE || f.cause}</div>
        <div><strong>Ownership:</strong> ${p.AGENCY || f.owner}</div>
        <div><strong>Perimeter Source:</strong> ${method}</div>
        <div style="margin-top:8px;">${wfigsRecordLink}</div>
      `;
    } else {
      cardEl.querySelector(".wfigs-sub-id").textContent = `FOD ID: ${f.fodId} • Point ignition record (no separate WFIGS polygon mapped within 10 km).`;
    }
  } catch (_) {}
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
  document.getElementById("tabHistory").classList.toggle("print-include", document.getElementById("chkRepHist").checked);
  setTimeout(() => window.print(), 200);
}
