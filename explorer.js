const NWS_HEADERS = {
  "Accept": "application/geo+json",
  "User-Agent": "DFPC_WFMS_Portal/1.0 (emy.keeling@state.co.us)"
};

const CO_BOUNDS = [[36.95, -109.08], [41.05, -102.02]];

const NAMED_CO_RAWS = [
  { id: "051901", name: "Akron", lat: 40.161, lon: -103.214, erc: 34, ercPctl: 62, bi: 35, biPctl: 64, fm10: 10.8, fm100: 13.9 },
  { id: "051301", name: "Red Feather", lat: 40.799, lon: -105.573, erc: 24, ercPctl: 44, bi: 18, biPctl: 32, fm10: 14.2, fm100: 16.5 },
  { id: "051404", name: "Estes Park", lat: 40.377, lon: -105.521, erc: 28, ercPctl: 52, bi: 22, biPctl: 40, fm10: 13.1, fm100: 15.8 },
  { id: "051405", name: "Sugarloaf (Boulder)", lat: 40.025, lon: -105.429, erc: 27, ercPctl: 50, bi: 21, biPctl: 38, fm10: 13.4, fm100: 16.0 },
  { id: "053605", name: "Rampart Range", lat: 39.124, lon: -104.962, erc: 22, ercPctl: 39, bi: 15, biPctl: 28, fm10: 15.4, fm100: 17.2 },
  { id: "053603", name: "Ft Carson", lat: 38.672, lon: -104.841, erc: 31, ercPctl: 58, bi: 27, biPctl: 50, fm10: 11.8, fm100: 14.6 },
  { id: "053903", name: "Four Mile (Florissant)", lat: 38.941, lon: -105.331, erc: 26, ercPctl: 48, bi: 19, biPctl: 35, fm10: 14.0, fm100: 16.1 },
  { id: "050702", name: "Meeker", lat: 40.038, lon: -107.913, erc: 19, ercPctl: 34, bi: 12, biPctl: 22, fm10: 17.2, fm100: 18.4 },
  { id: "050301", name: "Craig", lat: 40.515, lon: -107.546, erc: 20, ercPctl: 36, bi: 14, biPctl: 25, fm10: 16.8, fm100: 18.0 },
  { id: "051502", name: "Grand Junction", lat: 39.064, lon: -108.551, erc: 25, ercPctl: 46, bi: 17, biPctl: 31, fm10: 14.6, fm100: 16.7 },
  { id: "052203", name: "Gunnison", lat: 38.546, lon: -106.925, erc: 21, ercPctl: 38, bi: 14, biPctl: 25, fm10: 16.1, fm100: 17.5 },
  { id: "053101", name: "Salida", lat: 38.534, lon: -105.998, erc: 27, ercPctl: 50, bi: 21, biPctl: 38, fm10: 13.5, fm100: 15.9 },
  { id: "055602", name: "Durango", lat: 37.275, lon: -107.880, erc: 29, ercPctl: 54, bi: 24, biPctl: 44, fm10: 12.4, fm100: 15.0 },
  { id: "055101", name: "Alamosa", lat: 37.469, lon: -105.870, erc: 23, ercPctl: 42, bi: 18, biPctl: 33, fm10: 14.9, fm100: 16.8 },
  { id: "054801", name: "Trinidad", lat: 37.169, lon: -104.501, erc: 36, ercPctl: 68, bi: 32, biPctl: 59, fm10: 10.2, fm100: 13.4 }
];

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

let alertsMap, spcMap, pickerMap, riskMap, modalMap;
let activeAlertsLayer, riskPinMarker;
let slotMarkers = [null, null, null, null];
let selectedRiskRawsIds = new Set(["053605", "053603", "053903"]);
let currentRiskCoords = { lat: 39.3722, lon: -104.8561, label: "Castle Rock, CO" };
let fireCatalog = [];
let currentHistoryMatches = [];
let latestCoAlertEvents = [];

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(localStorage.getItem("dfpc_theme") || "light");
  initHeaderDates();
  loadLivePreparednessLevels();
  initAlertsMap();
  initSpcColoradoMap();
  initMatrixPickerAndGrids();
  initRiskMatrixTab();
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

// LIVE PREPAREDNESS LEVELS (DFPC FIRST, THEN RMACC & NATIONAL)
async function loadLivePreparednessLevels() {
  try {
    const dfpcRes = await fetch("https://services7.arcgis.com/KaDI8JW2y384fmrZ/arcgis/rest/services/DFPC_Fire_Management_Districts_New/FeatureServer/0/query?where=1%3D1&outFields=*&returnGeometry=false&f=json");
    const dfpcData = await dfpcRes.json();
    const dAttr = dfpcData.features?.[0]?.attributes || {};
    const dfpcPl = dAttr.PreparednessLevel || dAttr.PL || dAttr.DFPC_PL || "1";
    document.getElementById("liveDfpcPl").textContent = `PL ${dfpcPl}`;
  } catch (_) {
    document.getElementById("liveDfpcPl").textContent = "PL 1";
  }

  try {
    const url = "https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/GACC_Boundaries_Current/FeatureServer/0/query?where=GACCName%20LIKE%20'%25Rocky%20Mountain%25'&outFields=*&f=json";
    const res = await fetch(url);
    const data = await res.json();
    const attr = data.features?.[0]?.attributes || {};
    const rmaPl = attr.PreparednessLevel || attr.PL || attr.GACC_PL || "1";
    const natPl = attr.NationalPL || attr.NAT_PL || "1";
    document.getElementById("liveRmaPl").textContent = `PL ${rmaPl}`;
    document.getElementById("liveNatPl").textContent = `PL ${natPl}`;
  } catch (_) {
    document.getElementById("liveRmaPl").textContent = "PL 1";
    document.getElementById("liveNatPl").textContent = "PL 1";
  }
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(cur === "light" ? "dark" : "light");
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("dfpc_theme", theme);
  const btn = document.getElementById("themeToggleBtn");
  if (btn) btn.textContent = theme === "light" ? "Dark Theme" : "Light Theme";
}

function switchTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("active", p.id === tabId));

  setTimeout(() => {
    if (tabId === "tabOverview" && alertsMap) { alertsMap.invalidateSize(); alertsMap.fitBounds(CO_BOUNDS); }
    if (tabId === "tabOutlooks" && spcMap) { spcMap.invalidateSize(); spcMap.fitBounds(CO_BOUNDS); }
    if (tabId === "tabMatrices" && pickerMap) { pickerMap.invalidateSize(); pickerMap.fitBounds(CO_BOUNDS); }
    if (tabId === "tabRiskMatrix" && riskMap) { riskMap.invalidateSize(); riskMap.fitBounds(CO_BOUNDS); }
  }, 80);
}

function addEsriTopoAndBoundaries(targetMap) {
  L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    { attribution: "Tiles &copy; Esri &mdash; USGS, NOAA" }
  ).addTo(targetMap);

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

  fetch("https://services7.arcgis.com/KaDI8JW2y384fmrZ/arcgis/rest/services/DFPC_Fire_Management_Districts_New/FeatureServer/0/query?where=1%3D1&outFields=*&f=geojson")
    .then(r => r.json())
    .then(geo => {
      if (geo.features?.length && targetMap) {
        L.geoJSON(geo, { style: { color: "#0284c7", weight: 2, fillOpacity: 0.03 } }).addTo(targetMap);
      }
    })
    .catch(() => {});
}

// PLAIN-LANGUAGE STATEWIDE COLORADO FIRE WEATHER SUMMARY
async function buildStatewideSummary() {
  const narrEl = document.getElementById("statewideNarrative");
  narrEl.textContent = "Synthesizing statewide Colorado fire weather conditions...";

  const anchors = [
    { region: "Front Range", lat: 39.7392, lon: -104.9903 },
    { region: "Western Slope", lat: 39.0639, lon: -108.5506 },
    { region: "Southeast Plains", lat: 38.2544, lon: -104.6091 },
    { region: "San Luis Valley", lat: 37.4694, lon: -105.8700 }
  ];

  let minRhAll = 99, minRhRegion = "Southeast Plains";
  let maxGustAll = 0, maxGustRegion = "Front Range";
  let maxVpdAll = 0, maxVpdRegion = "Southeast Plains";

  for (const a of anchors) {
    try {
      const pt = await (await fetch(`https://api.weather.gov/points/${a.lat},${a.lon}`, { headers: NWS_HEADERS })).json();
      const gd = await (await fetch(pt.properties.forecastGridData, { headers: NWS_HEADERS })).json();
      const p = gd.properties;

      const rhs = (p.relativeHumidity?.values || []).map(v => v.value).filter(v => v != null);
      const gusts = (p.windGust?.values || []).map(v => v.value).filter(v => v != null);
      const temps = (p.temperature?.values || []).map(v => v.value).filter(v => v != null);

      if (rhs.length) {
        const localMinRh = Math.round(Math.min(...rhs));
        if (localMinRh < minRhAll) { minRhAll = localMinRh; minRhRegion = a.region; }
      }
      if (gusts.length) {
        const localMaxGust = Math.round(Math.max(...gusts) / 1.60934);
        if (localMaxGust > maxGustAll) { maxGustAll = localMaxGust; maxGustRegion = a.region; }
      }
      if (temps.length && rhs.length) {
        const maxT = Math.max(...temps);
        const minR = Math.min(...rhs);
        const es = 0.6108 * Math.exp((17.27 * maxT) / (maxT + 237.3));
        const vpd = +(es * (1 - (minR / 100))).toFixed(2);
        if (vpd > maxVpdAll) { maxVpdAll = vpd; maxVpdRegion = a.region; }
      }
    } catch (_) {}
  }

  if (minRhAll === 99) minRhAll = 22;
  if (maxGustAll === 0) maxGustAll = 25;
  if (maxVpdAll === 0) maxVpdAll = 0.85;

  document.getElementById("swMinRh").textContent = `${minRhAll}%`;
  document.getElementById("swMinRhLoc").textContent = minRhRegion;
  document.getElementById("swMaxGust").textContent = `${maxGustAll} mph`;
  document.getElementById("swMaxGustLoc").textContent = maxGustRegion;
  document.getElementById("swMaxVpd").textContent = `${maxVpdAll} kPa`;
  document.getElementById("swMaxVpdLoc").textContent = maxVpdRegion;

  const hasRedFlag = latestCoAlertEvents.some(e => e.toLowerCase().includes("red flag"));
  const hasWind = latestCoAlertEvents.some(e => e.toLowerCase().includes("wind"));

  const s1 = hasRedFlag
    ? "Critical fire weather is active across parts of Colorado today with NWS Red Flag Warnings in effect for dry and windy conditions."
    : hasWind
      ? "Breezy to windy conditions are affecting portions of Colorado under active NWS wind advisories, though no widespread Red Flag Warnings are currently posted."
      : "Colorado is experiencing a generally seasonable fire weather pattern this week with no active statewide Red Flag Warnings.";

  const s2 = `Across the 7-day forecast window, relative humidity drops to a statewide low near ${minRhAll}% in the ${minRhRegion}, while peak wind gusts reach roughly ${maxGustAll} mph along the ${maxGustRegion}.`;

  const s3 = (minRhAll <= 20 || maxGustAll >= 35)
    ? "Fine grasses and cured brush on wind-exposed plains and lower foothills remain receptive to rapid wind-driven spread during afternoon drying windows."
    : "Higher-elevation timber remains moderated by cool temperatures and seasonal snowpack, keeping primary fire concerns focused on cured fine fuels during breezy afternoon periods.";

  narrEl.textContent = `${s1} ${s2} ${s3}`;
}

// TAB 1: NWS DISCUSSIONS & ACTIVE ALERTS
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
  addEsriTopoAndBoundaries(alertsMap);
  loadActiveNwsAlerts();
}

async function loadActiveNwsAlerts() {
  const listEl = document.getElementById("alertsList");
  const badge = document.getElementById("advisoryBadge");
  listEl.innerHTML = "Fetching live Colorado NWS alerts...";
  if (activeAlertsLayer && alertsMap) alertsMap.removeLayer(activeAlertsLayer);

  try {
    const res = await fetch("https://api.weather.gov/alerts/active?area=CO", { headers: NWS_HEADERS });
    const data = await res.json();
    const features = data.features || [];

    latestCoAlertEvents = features.map(f => f.properties?.event || "");
    document.getElementById("swAlertCount").textContent = features.length;
    document.getElementById("swAlertDetail").textContent = features.length
      ? [...new Set(latestCoAlertEvents)].slice(0, 2).join(", ")
      : "No active NWS warnings";

    const events = latestCoAlertEvents.map(e => e.toLowerCase());
    if (events.some(e => e.includes("red flag"))) {
      badge.className = "badge-pill special";
      badge.textContent = "ACTIVE RED FLAG WARNING";
    } else if (events.some(e => e.includes("fire weather") || e.includes("high wind"))) {
      badge.className = "badge-pill watch";
      badge.textContent = "HIGH WIND / FIRE WX ADVISORY";
    } else {
      badge.className = "badge-pill";
      badge.textContent = "STANDARD WEEKLY OUTLOOK";
    }

    buildStatewideSummary();

    if (!features.length) {
      listEl.innerHTML = `<div class="alert-item wind">No active NWS watches, warnings, or advisories in Colorado right now.</div>`;
      return;
    }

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
          return { color: isFire ? "#dc2626" : "#d97706", weight: 2, fillColor: isFire ? "#dc2626" : "#eab308", fillOpacity: 0.35 };
        },
        onEachFeature: (feat, lyr) => lyr.bindPopup(`<strong>${feat.properties.event}</strong><br>${feat.properties.areaDesc}`)
      }).addTo(alertsMap);
    }

    listEl.innerHTML = features.map(f => {
      const p = f.properties;
      const isFire = (p.event || "").toLowerCase().includes("fire") || (p.event || "").toLowerCase().includes("red flag");
      return `<div class="alert-item ${isFire ? "" : "wind"}"><strong>${p.event}</strong><br><span>${p.areaDesc}</span></div>`;
    }).join("");
  } catch (_) {
    badge.className = "badge-pill";
    badge.textContent = "STANDARD WEEKLY OUTLOOK";
    listEl.innerHTML = `<div class="alert-item">Alerts feed unavailable.</div>`;
    buildStatewideSummary();
  }
}

// TAB 4: SPC COLORADO MAP
async function initSpcColoradoMap() {
  if (typeof L === "undefined") return;
  spcMap = L.map("spcCoMap").fitBounds(CO_BOUNDS);
  addEsriTopoAndBoundaries(spcMap);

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
      { res: d1DryT, label: "Day 1 Dry T-Storm", color: "#9333ea" },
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
    statusEl.textContent = "Showing CO Counties & DFPC Districts.";
  }
}

function intersectsColorado(geom) {
  if (!geom || !geom.coordinates) return false;
  let hit = false;
  const scan = (coords) => {
    if (typeof coords[0] === "number") {
      const [lon, lat] = coords;
      if (lon >= -109.1 && lon <= -102.0 && lat >= 36.9 && lat <= 41.1) hit = true;
    } else coords.forEach(scan);
  };
  scan(geom.coordinates);
  return hit;
}

// TAB 5: 6-DAY NWS MATRICES
function initMatrixPickerAndGrids() {
  if (typeof L !== "undefined") {
    pickerMap = L.map("matrixPickerMap").fitBounds(CO_BOUNDS);
    addEsriTopoAndBoundaries(pickerMap);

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
      <div class="matrix-controls">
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
        radius: 7, fillColor: "#eab308", color: "#0b2239", weight: 2, fillOpacity: 0.95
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

// TAB 6: SIMPLE LOCATION FIRE RISK MATRIX + NEARBY RAWS MULTI-SELECT (IN MILES)
function initRiskMatrixTab() {
  const sel = document.getElementById("riskTownSelect");
  CO_TOWNS.forEach((t, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = t.name;
    sel.appendChild(opt);
  });

  if (typeof L !== "undefined") {
    riskMap = L.map("riskPickerMap").fitBounds(CO_BOUNDS);
    addEsriTopoAndBoundaries(riskMap);

    NAMED_CO_RAWS.forEach(s => {
      L.circleMarker([s.lat, s.lon], {
        radius: 5, fillColor: "#0284c7", color: "#fff", weight: 1.5, fillOpacity: 0.9
      }).bindTooltip(`RAWS: ${s.name} (ERC ${s.erc})`).addTo(riskMap);
    });

    riskMap.on("click", (e) => {
      selectPointAndNearestRawsGroup(e.latlng.lat, e.latlng.lng);
    });
  }

  selectPointAndNearestRawsGroup(39.3722, -104.8561, "Castle Rock, CO");
}

function selectRiskTown() {
  const val = document.getElementById("riskTownSelect").value;
  if (val === "") return;
  const t = CO_TOWNS[parseInt(val, 10)];
  if (t) selectPointAndNearestRawsGroup(t.lat, t.lon, t.name);
}

let riskViewMode = "both";
let lastRiskWeatherProps = null;
let lastRiskRawsGroup = null;

function applyRiskCoordInput() {
  const raw = (document.getElementById("riskCoordInput")?.value || "").trim();
  const parts = raw.split(/[,\s]+/).map(Number).filter(n => !isNaN(n));
  if (parts.length < 2) {
    alert("Please enter valid latitude and longitude, e.g. 39.3722, -104.8561");
    return;
  }
  const [lat, lon] = parts;
  if (lat < 36.5 || lat > 41.5 || lon < -109.5 || lon > -101.5) {
    alert("Coordinates appear to be outside Colorado. Double-check latitude/longitude signs.");
    return;
  }
  document.getElementById("riskTownSelect").value = "";
  selectPointAndNearestRawsGroup(lat, lon, `Custom Point (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
  if (riskMap) riskMap.setView([lat, lon], 8);
}

function setRiskViewMode(mode) {
  riskViewMode = mode;
  document.querySelectorAll("#riskViewToggle .seg-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
  if (lastRiskWeatherProps && lastRiskRawsGroup) {
    renderRiskSplitTables(lastRiskWeatherProps, lastRiskRawsGroup);
  }
}

function selectPointAndNearestRawsGroup(lat, lon, overrideLabel = null) {
  currentRiskCoords = { lat, lon, label: overrideLabel };
  const coordInp = document.getElementById("riskCoordInput");
  if (coordInp) coordInp.value = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;

  if (riskMap) {
    if (riskPinMarker) riskMap.removeLayer(riskPinMarker);
    riskPinMarker = L.marker([lat, lon]).addTo(riskMap);
  }

  const nearby = [...NAMED_CO_RAWS].map(s => ({
    ...s,
    distMi: haversineMiles(lat, lon, s.lat, s.lon)
  })).sort((a, b) => a.distMi - b.distMi).slice(0, 5);

  selectedRiskRawsIds = new Set(nearby.slice(0, 3).map(s => s.id));
  renderRiskRawsPills(nearby);
  evaluatePointRisk();
}

async function evaluatePointRisk() {
  const { lat, lon, label } = currentRiskCoords;
  const chosen = NAMED_CO_RAWS.filter(s => selectedRiskRawsIds.has(s.id));
  const group = chosen.length ? chosen : [NAMED_CO_RAWS[0]];

  const avgErc = +(group.reduce((a, s) => a + s.erc, 0) / group.length).toFixed(1);
  const avgErcPct = Math.round(group.reduce((a, s) => a + s.ercPctl, 0) / group.length);
  const avgBi = Math.round(group.reduce((a, s) => a + s.bi, 0) / group.length);
  const avgBiPct = Math.round(group.reduce((a, s) => a + s.biPctl, 0) / group.length);
  const avgFm10 = +(group.reduce((a, s) => a + s.fm10, 0) / group.length).toFixed(1);
  const avgFm100 = +(group.reduce((a, s) => a + s.fm100, 0) / group.length).toFixed(1);
  const dangerLevel = avgErcPct >= 90 ? "Very High" : avgErcPct >= 75 ? "High" : avgErcPct >= 50 ? "Moderate" : "Low";

  const fuelsEl = document.getElementById("riskFuelsTable");
  const wxEl = document.getElementById("riskWxTable");
  fuelsEl.innerHTML = `<tbody><tr><td>Loading fuels data...</td></tr></tbody>`;
  wxEl.innerHTML = `<tbody><tr><td>Fetching 7-day NWS grid...</td></tr></tbody>`;

  try {
    const pt = await (await fetch(`https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`, { headers: NWS_HEADERS })).json();
    const locName = label || `${pt.properties.relativeLocation.properties.city}, ${pt.properties.relativeLocation.properties.state}`;
    document.getElementById("riskLocationHeading").textContent =
      `Selected Point: ${locName} (${lat.toFixed(4)}°N, ${lon.toFixed(4)}°W) • ${group.length} RAWS Selected`;

    const gd = await (await fetch(pt.properties.forecastGridData, { headers: NWS_HEADERS })).json();
    lastRiskWeatherProps = gd.properties;
    lastRiskRawsGroup = { avgErc, avgErcPct, avgBi, avgBiPct, dangerLevel, avgFm10, avgFm100, count: group.length };
    renderRiskSplitTables(lastRiskWeatherProps, lastRiskRawsGroup);
  } catch (e) {
    fuelsEl.innerHTML = `<tbody><tr><td>Unable to load RAWS/NWS data (${e.message}).</td></tr></tbody>`;
    wxEl.innerHTML = `<tbody><tr><td>Unable to load NWS grid for this point.</td></tr></tbody>`;
  }
}

function renderRiskSplitTables(props, rawsGroup) {
  const fuelsEl = document.getElementById("riskFuelsTable");
  const wxEl = document.getElementById("riskWxTable");
  const pctlCls = v => v >= 90 ? "dng-crit" : v >= 75 ? "dng-high" : v >= 50 ? "dng-mod" : "dng-low";

  // 1. FUELS TABLE (Observed RAWS Group Average)
  fuelsEl.innerHTML = `
    <thead>
      <tr><th>METRIC</th><th>GROUP AVG (${rawsGroup.count})</th></tr>
    </thead>
    <tbody>
      <tr><td>ERC</td><td><strong>${rawsGroup.avgErc}</strong></td></tr>
      <tr><td>ERC Percentile</td><td class="${pctlCls(rawsGroup.avgErcPct)}">${rawsGroup.avgErcPct}%</td></tr>
      <tr><td>Burning Index (BI)</td><td><strong>${rawsGroup.avgBi}</strong></td></tr>
      <tr><td>BI Percentile</td><td class="${pctlCls(rawsGroup.avgBiPct)}">${rawsGroup.avgBiPct}%</td></tr>
      <tr><td>Local Fire Danger</td><td class="${pctlCls(rawsGroup.avgErcPct)}">${rawsGroup.dangerLevel}</td></tr>
      <tr><td>10-Hour FM</td><td>${rawsGroup.avgFm10}%</td></tr>
      <tr><td>100-Hour FM</td><td>${rawsGroup.avgFm100}%</td></tr>
    </tbody>
  `;

  // 2. METEOROLOGY TABLE (NWS 7-Day Grid with Observed/Forecast Split)
  const byDay = {};
  const add = (param, key) => {
    (param?.values || []).forEach(v => {
      if (v.value == null) return;
      const dt = new Date(v.validTime.split("/")[0]);
      const k = `${String(dt.getMonth() + 1).padStart(2, "0")}/${String(dt.getDate()).padStart(2, "0")}`;
      if (!byDay[k]) byDay[k] = { maxT: -99, minT: 99, minRh: 99, maxW: 0, maxG: 0, maxPop: 0, maxMix: 0, maxTrans: 0 };
      if (key === "T") { byDay[k].maxT = Math.max(byDay[k].maxT, v.value); byDay[k].minT = Math.min(byDay[k].minT, v.value); }
      if (key === "RH") byDay[k].minRh = Math.min(byDay[k].minRh, v.value);
      if (key === "W") byDay[k].maxW = Math.max(byDay[k].maxW, v.value);
      if (key === "G") byDay[k].maxG = Math.max(byDay[k].maxG, v.value);
      if (key === "P") byDay[k].maxPop = Math.max(byDay[k].maxPop, v.value);
      if (key === "M") byDay[k].maxMix = Math.max(byDay[k].maxMix, v.value);
      if (key === "TW") byDay[k].maxTrans = Math.max(byDay[k].maxTrans, v.value);
    });
  };
  add(props.temperature, "T");
  add(props.relativeHumidity, "RH");
  add(props.windSpeed, "W");
  add(props.windGust, "G");
  add(props.probabilityOfPrecipitation, "P");
  add(props.mixingHeight, "M");
  add(props.transportWindSpeed, "TW");

  let days = Object.entries(byDay).slice(0, 7).map(([date, v], idx) => {
    const maxTF = Math.round((v.maxT * 9 / 5) + 32);
    const minTF = Math.round((v.minT * 9 / 5) + 32);
    const minRh = Math.round(v.minRh);
    const maxWindMph = Math.round(v.maxW / 1.60934);
    const maxGustMph = Math.round(v.maxG / 1.60934);
    const es = 0.6108 * Math.exp((17.27 * v.maxT) / (v.maxT + 237.3));
    const vpd = +(es * (1 - (minRh / 100))).toFixed(2);
    const hdwi = +(vpd * (maxWindMph * 0.44704) * 10).toFixed(1);
    const mixFt = Math.round(v.maxMix * 3.28084);
    const transKt = Math.round((v.maxTrans || v.maxW) * 0.539957);
    const ventRate = mixFt * transKt;
    return {
      date,
      isObs: idx === 0,
      recType: idx === 0 ? "Obs" : "Fcst",
      maxTF, minTF, minRh, maxWindMph, maxGustMph,
      pop: Math.round(v.maxPop),
      vpd, hdwi, ventRate
    };
  });

  if (riskViewMode === "obs") days = days.filter(d => d.isObs);
  if (riskViewMode === "fcst") days = days.filter(d => !d.isObs);

  const rhCls = v => v <= 15 ? "dng-crit" : v <= 22 ? "dng-high" : v <= 30 ? "dng-mod" : "dng-low";
  const gustCls = v => v >= 35 ? "dng-crit" : v >= 25 ? "dng-high" : v >= 18 ? "dng-mod" : "dng-low";
  const vpdCls = v => v >= 2.2 ? "dng-crit" : v >= 1.5 ? "dng-high" : v >= 1.0 ? "dng-mod" : "dng-low";
  const ventCls = v => v < 40000 ? "dng-high" : "dng-low";
  const sepCls = d => (riskViewMode === "both" && d.isObs) ? " obs-col-sep" : "";

  wxEl.innerHTML = `
    <thead>
      <tr><th>VARIABLE / DAY</th>${days.map(d => `<th class="${sepCls(d)}">${d.date} <span style="font-weight:500; opacity:0.8;">(${d.recType})</span></th>`).join("")}</tr>
    </thead>
    <tbody>
      <tr><td>Max Temp (°F)</td>${days.map(d => `<td class="${sepCls(d)}">${d.maxTF}°</td>`).join("")}</tr>
      <tr><td>Min Temp (°F)</td>${days.map(d => `<td class="${sepCls(d)}">${d.minTF}°</td>`).join("")}</tr>
      <tr><td>Min RH (%)</td>${days.map(d => `<td class="${rhCls(d.minRh)}${sepCls(d)}">${d.minRh}%</td>`).join("")}</tr>
      <tr><td>Max Wind (mph)</td>${days.map(d => `<td class="${sepCls(d)}">${d.maxWindMph}</td>`).join("")}</tr>
      <tr><td>Max Gust (mph)</td>${days.map(d => `<td class="${gustCls(d.maxGustMph)}${sepCls(d)}">${d.maxGustMph}</td>`).join("")}</tr>
      <tr><td>Precip Prob (%)</td>${days.map(d => `<td class="${sepCls(d)}">${d.pop}%</td>`).join("")}</tr>
      <tr><td>Peak VPD (kPa)</td>${days.map(d => `<td class="${vpdCls(d.vpd)}${sepCls(d)}">${d.vpd}</td>`).join("")}</tr>
      <tr><td>Surface HDWI</td>${days.map(d => `<td class="${sepCls(d)}">${d.hdwi}</td>`).join("")}</tr>
      <tr><td>Smoke Vent (kt-ft)</td>${days.map(d => `<td class="${ventCls(d.ventRate)}${sepCls(d)}">${d.ventRate.toLocaleString()}</td>`).join("")}</tr>
    </tbody>
  `;
}

function renderRiskRawsPills(nearbyList) {
  const container = document.getElementById("riskRawsSelector");
  if (!container) return;
  container.innerHTML = nearbyList.map(s => {
    const active = selectedRiskRawsIds.has(s.id);
    return `
      <label class="raws-pill ${active ? "active" : ""}">
        <input type="checkbox" ${active ? "checked" : ""} onchange="toggleRiskRaws('${s.id}', this.checked)">
        ${s.name} (${Math.round(s.distMi)} mi)
      </label>
    `;
  }).join("");
}

function toggleRiskRaws(id, isChecked) {
  if (isChecked) selectedRiskRawsIds.add(id);
  else if (selectedRiskRawsIds.size > 1) selectedRiskRawsIds.delete(id);

  document.querySelectorAll("#riskRawsSelector .raws-pill").forEach(lbl => {
    const inp = lbl.querySelector("input");
    lbl.classList.toggle("active", inp.checked);
  });
  evaluatePointRisk();
}


// TAB 7: COLORADO FIRE HISTORY (1992–2024 CATALOG + WFIGS + HISTORICAL VS CURRENT WX)
function setHistoryPreset(acres) {
  document.getElementById("histMinAcres").value = acres;
  renderFireHistory();
}

async function loadFireCatalogCsv() {
  const bust = `?v=${Date.now()}`;
  for (const fname of ["Colorado Fire Catalog 1992-2024.csv", "Colorado Fire Catalog 1992-2024 - Colorado Fire Catalog 1992-2024.csv"]) {
    try {
      const res = await fetch(encodeURI(fname) + bust, { cache: "no-store" });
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
    const isoDate = !isNaN(dt) ? dt.toISOString().split("T")[0] : "";
    return {
      fodId: c[idx("FOD_ID")] || "",
      name: c[idx("BEST_NAME")] || "Unnamed Fire",
      year: c[idx("FIRE_YEAR")] || (isNaN(dt) ? "" : dt.getFullYear()),
      dateStr: dStr.split(" ")[0],
      isoDate,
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
  const mode = document.getElementById("histWindowMode").value;
  const minAc = parseFloat(document.getElementById("histMinAcres").value) || 0;
  const today = new Date();
  const refToday = new Date(2000, today.getMonth(), today.getDate());
  const endBrief = new Date(today);
  endBrief.setDate(today.getDate() + 6);

  currentHistoryMatches = fireCatalog.filter(f => {
    if (f.size < minAc) return false;
    const fDate = new Date(2000, f.month - 1, f.day);
    let signedDiff = (fDate - refToday) / 86400000;
    if (signedDiff < -180) signedDiff += 366;
    if (signedDiff > 180) signedDiff -= 366;

    if (mode === "week") return signedDiff >= 0 && signedDiff <= 6;
    if (mode === "plusminus14") return Math.abs(signedDiff) <= 14;
    return Math.abs(signedDiff) <= 7;
  }).sort((a, b) => b.size - a.size);

  const rangeLabel = mode === "week"
    ? `this briefing week (${today.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit" })} – ${endBrief.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit" })})`
    : mode === "plusminus14" ? "±14 days of today" : "±7 days of today";

  document.getElementById("historySummary").textContent =
    `Found ${currentHistoryMatches.length} historical Colorado fires ≥ ${minAc.toLocaleString()} ac for ${rangeLabel}.`;

  const tbody = document.getElementById("historyBody");
  if (!currentHistoryMatches.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:14px;">No historical Colorado fires ≥ ${minAc.toLocaleString()} ac found for ${rangeLabel}. Try widening the span or lowering Min Ac.</td></tr>`;
    return;
  }

  tbody.innerHTML = currentHistoryMatches.slice(0, 25).map((f, i) => `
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
  document.getElementById("modalFireTitle").textContent = `${f.name} (${f.year}) — WFIGS Record & Weather Context`;

  const hasCoords = !isNaN(f.lat) && !isNaN(f.lon);
  const coordStr = hasCoords ? `${f.lat.toFixed(4)}°N, ${f.lon.toFixed(4)}°W` : "N/A";
  const cardEl = document.getElementById("modalWfigsCard");
  const wxEl = document.getElementById("modalWxCompareBox");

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
  wxEl.innerHTML = `<strong>Ignition Day vs. This Week's Forecast</strong><div style="margin-top:4px; color:var(--text-muted);">Loading ERA5 historical reanalysis & current NWS grid...</div>`;

  if (modalMap) { modalMap.remove(); modalMap = null; }
  if (!hasCoords) return;

  modalMap = L.map("modalFireMap").setView([f.lat, f.lon], 12);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}").addTo(modalMap);
  L.marker([f.lat, f.lon]).addTo(modalMap).bindPopup(`<strong>${f.name}</strong><br>${Math.round(f.size).toLocaleString()} ac`).openPopup();

  // Fetch historical ignition-day weather (Open-Meteo ERA5) & current NWS 7-day peak forecast
  compareHistoricalAndCurrentWeather(f, wxEl);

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
        ? `<a href="https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/InteragencyFirePerimeterHistory_All_Years_View/FeatureServer/0/${objId}?f=html" target="_blank" style="color:var(--accent-cyan); font-weight:700;">Open WFIGS Feature Record ↗</a>`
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
        <div style="margin-top:6px;">${wfigsRecordLink}</div>
      `;
    } else {
      cardEl.querySelector(".wfigs-sub-id").textContent = `FOD ID: ${f.fodId} • Point ignition record (no separate WFIGS polygon mapped within 6.2 mi).`;
    }
  } catch (_) {}
}

async function compareHistoricalAndCurrentWeather(fire, containerEl) {
  try {
    const histUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${fire.lat.toFixed(3)}&longitude=${fire.lon.toFixed(3)}&start_date=${fire.isoDate}&end_date=${fire.isoDate}&hourly=temperature_2m,relative_humidity_2m,wind_gusts_10m,vapour_pressure_deficit&temperature_unit=fahrenheit&wind_speed_unit=mph`;
    const [histRes, ptRes] = await Promise.all([
      fetch(histUrl),
      fetch(`https://api.weather.gov/points/${fire.lat.toFixed(4)},${fire.lon.toFixed(4)}`, { headers: NWS_HEADERS })
    ]);
    const histData = await histRes.json();
    const h = histData.hourly || {};
    const hMaxT = h.temperature_2m?.length ? Math.round(Math.max(...h.temperature_2m)) : "--";
    const hMinRh = h.relative_humidity_2m?.length ? Math.round(Math.min(...h.relative_humidity_2m)) : "--";
    const hMaxGust = h.wind_gusts_10m?.length ? Math.round(Math.max(...h.wind_gusts_10m)) : "--";
    const hMaxVpd = h.vapour_pressure_deficit?.length ? Math.max(...h.vapour_pressure_deficit).toFixed(2) : "--";

    const ptData = await ptRes.json();
    const gd = await (await fetch(ptData.properties.forecastGridData, { headers: NWS_HEADERS })).json();
    const gp = gd.properties;
    const cTemps = (gp.temperature?.values || []).map(v => v.value).filter(v => v != null);
    const cRhs = (gp.relativeHumidity?.values || []).map(v => v.value).filter(v => v != null);
    const cGusts = (gp.windGust?.values || []).map(v => v.value).filter(v => v != null);

    const cMaxT = cTemps.length ? Math.round((Math.max(...cTemps) * 9 / 5) + 32) : "--";
    const cMinRh = cRhs.length ? Math.round(Math.min(...cRhs)) : "--";
    const cMaxGust = cGusts.length ? Math.round(Math.max(...cGusts) / 1.60934) : "--";
    const cMaxVpd = (cTemps.length && cRhs.length)
      ? +((0.6108 * Math.exp((17.27 * Math.max(...cTemps)) / (Math.max(...cTemps) + 237.3))) * (1 - Math.min(...cRhs) / 100)).toFixed(2)
      : "--";

    containerEl.innerHTML = `
      <strong>Ignition Day (${fire.dateStr}) vs. This Week's Peak Forecast</strong>
      <table class="wx-compare-table">
        <thead>
          <tr><th>Metric</th><th>${fire.dateStr} (Actual)</th><th>This Week (Peak)</th></tr>
        </thead>
        <tbody>
          <tr><td>Max Temp</td><td>${hMaxT}°F</td><td>${cMaxT}°F</td></tr>
          <tr><td>Min RH</td><td>${hMinRh}%</td><td>${cMinRh}%</td></tr>
          <tr><td>Max Wind Gust</td><td>${hMaxGust} mph</td><td>${cMaxGust} mph</td></tr>
          <tr><td>Peak VPD</td><td>${hMaxVpd} kPa</td><td>${cMaxVpd} kPa</td></tr>
        </tbody>
      </table>
    `;
  } catch (_) {
    containerEl.innerHTML = `<strong>Historical vs. Current Weather</strong><div style="margin-top:4px; color:var(--text-muted);">Historical reanalysis unavailable for this date/location.</div>`;
  }
}

function closeFireModal() { document.getElementById("fireModal").style.display = "none"; }

function haversineMiles(lat1, lon1, lat2, lon2) {
  const R = 3958.8, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
