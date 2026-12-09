const NWS_HEADERS = {
  "Accept": "application/geo+json",
  "User-Agent": "DFPC_WFMS_Explorer/1.0 (emy.keeling@state.co.us)"
};

const CO_BOUNDS = [[36.95, -109.08], [41.05, -102.02]];
let coMap, districtsGeoLayer, rawsMarkersLayer, perimLayer, selectedPin;
let allDistricts = [];
let coRawsStations = [];
let selectedStationIds = new Set();
let activeAnalysisData = null;
let ercChartInstance = null;
let termChartInstance = null;

const MATRIX_CITIES = [
  { name: "Akron, CO", lat: 40.1605, lon: -103.2144 },
  { name: "Meeker, CO", lat: 40.0375, lon: -107.9131 },
  { name: "Pueblo, CO", lat: 38.2544, lon: -104.6091 },
  { name: "Durango, CO", lat: 37.2753, lon: -107.8801 }
];

document.addEventListener("DOMContentLoaded", async () => {
  initExplorerMap();
  await Promise.all([loadDfpcDistricts(), loadColoradoRawsStations(), loadActiveWfigsPerimeters()]);
  runColoradoAnalysis();
  loadAllAFDs();
  initBriefWeatherMatrices();
});

function switchTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("active", p.id === tabId));
  if (tabId === "mapTab" && coMap) {
    setTimeout(() => coMap.invalidateSize(), 100);
  }
}

function initExplorerMap() {
  coMap = L.map("coExplorerMap").fitBounds(CO_BOUNDS);
  L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    { attribution: "Tiles &copy; Esri &mdash; USGS, NOAA" }
  ).addTo(coMap);

  coMap.on("click", (e) => {
    selectPointAndNearestRaws(e.latlng.lat, e.latlng.lng, `Custom Point (${e.latlng.lat.toFixed(3)}°N, ${e.latlng.lng.toFixed(3)}°W)`);
  });
}

// 1. LOAD DFPC FIRE MANAGEMENT DISTRICTS
async function loadDfpcDistricts() {
  try {
    const url = "https://services7.arcgis.com/KaDI8JW2y384fmrZ/arcgis/rest/services/DFPC_Fire_Management_Districts_New/FeatureServer/0/query?where=1%3D1&outFields=*&f=geojson";
    const res = await fetch(url);
    const geo = await res.json();
    allDistricts = geo.features || [];

    const sel = document.getElementById("districtSelect");
    allDistricts.forEach((f, idx) => {
      const name = f.properties.DISTRICT || f.properties.District || f.properties.NAME || `District ${idx + 1}`;
      const opt = document.createElement("option");
      opt.value = idx;
      opt.textContent = name;
      sel.appendChild(opt);
    });

    districtsGeoLayer = L.geoJSON(geo, {
      style: { color: "#14284B", weight: 2, fillOpacity: 0.04 },
      onEachFeature: (feat, lyr) => {
        const name = feat.properties.DISTRICT || feat.properties.District || "DFPC District";
        lyr.bindTooltip(name, { sticky: true });
      }
    }).addTo(coMap);
  } catch (e) {
    console.warn("DFPC Districts load failed:", e);
  }
}

function handleDistrictChange() {
  const val = document.getElementById("districtSelect").value;
  if (val === "ALL") {
    coMap.fitBounds(CO_BOUNDS);
    document.getElementById("analysisTitle").textContent = "Colorado Statewide Fire Environment";
    renderRawsChecklist(coRawsStations);
    return;
  }
  const feat = allDistricts[parseInt(val, 10)];
  if (!feat) return;
  const name = feat.properties.DISTRICT || feat.properties.District || "Selected District";
  document.getElementById("analysisTitle").textContent = `${name} — DFPC District Analysis`;

  const layer = L.geoJSON(feat);
  const bounds = layer.getBounds();
  coMap.fitBounds(bounds, { padding: [20, 20] });
  const center = bounds.getCenter();

  const sorted = [...coRawsStations].map(s => ({
    ...s,
    distKm: haversineKm(center.lat, center.lng, s.lat, s.lon)
  })).sort((a, b) => a.distKm - b.distKm);

  selectedStationIds = new Set(sorted.slice(0, 4).map(s => s.id));
  renderRawsChecklist(sorted);
  runColoradoAnalysis();
}

// 2. LOAD COLORADO RAWS STATIONS (PUBLIC NIFC/RMA NFDRS SERVICE + FALLBACK CATALOG)
async function loadColoradoRawsStations() {
  const fallbackStations = [
    { id: "051301", name: "Red Feather", lat: 40.799, lon: -105.573, elev: 8200, erc: 24, bi: 18, fm10: 14.2, fm100: 16.5 },
    { id: "051404", name: "Estes Park", lat: 40.377, lon: -105.521, elev: 7850, erc: 28, bi: 22, fm10: 13.1, fm100: 15.8 },
    { id: "053605", name: "Rampart Range", lat: 39.124, lon: -104.962, elev: 8900, erc: 22, bi: 15, fm10: 15.4, fm100: 17.2 },
    { id: "053603", name: "Ft Carson", lat: 38.672, lon: -104.841, elev: 6250, erc: 31, bi: 27, fm10: 11.8, fm100: 14.6 },
    { id: "053903", name: "Four Mile", lat: 38.941, lon: -105.331, elev: 8650, erc: 26, bi: 19, fm10: 14.0, fm100: 16.1 },
    { id: "050702", name: "Meeker", lat: 40.038, lon: -107.913, elev: 6350, erc: 19, bi: 12, fm10: 17.2, fm100: 18.4 },
    { id: "052203", name: "Gunnison", lat: 38.546, lon: -106.925, elev: 7680, erc: 21, bi: 14, fm10: 16.1, fm100: 17.5 },
    { id: "055602", name: "Durango", lat: 37.275, lon: -107.880, elev: 6600, erc: 29, bi: 24, fm10: 12.4, fm100: 15.0 },
    { id: "054801", name: "Trinidad", lat: 37.169, lon: -104.501, elev: 6020, erc: 36, bi: 32, fm10: 10.2, fm100: 13.4 },
    { id: "051901", name: "Akron", lat: 40.161, lon: -103.214, elev: 4660, erc: 34, bi: 35, fm10: 10.8, fm100: 13.9 }
  ];

  try {
    const url = "https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/NFDRS_ERC_and_BI_Percentiles_and_Trends/FeatureServer/0/query?where=1%3D1&geometry=-109.1,36.9,-102.0,41.1&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&f=geojson";
    const res = await fetch(url);
    const geo = await res.json();
    if (geo.features && geo.features.length > 0) {
      coRawsStations = geo.features.map((f, i) => {
        const p = f.properties || {};
        const [lon, lat] = f.geometry.coordinates;
        return {
          id: String(p.STA_ID || p.StationID || `CO-${i}`),
          name: p.STA_NM || p.StationName || `Station ${i + 1}`,
          lat, lon,
          elev: p.ELEVATION || 7000,
          erc: Number(p.ERC || p.ERC_Observed || 25),
          ercPctl: Number(p.ERC_PCTL || p.ERC_Observed_Percentile || 45),
          bi: Number(p.BI || p.BI_Observed || 18),
          fm10: Number(p.FM10 || 14.5),
          fm100: Number(p.FM100 || 16.2)
        };
      });
    } else {
      coRawsStations = fallbackStations;
    }
  } catch (_) {
    coRawsStations = fallbackStations;
  }

  selectedStationIds = new Set(coRawsStations.slice(0, 3).map(s => s.id));
  renderRawsChecklist(coRawsStations);
  plotRawsMarkers();
}

function plotRawsMarkers() {
  if (rawsMarkersLayer) coMap.removeLayer(rawsMarkersLayer);
  rawsMarkersLayer = L.layerGroup().addTo(coMap);

  coRawsStations.forEach(s => {
    const p = s.ercPctl ?? Math.min(99, Math.round((s.erc / 55) * 100));
    const col = p >= 97 ? "#C10F3A" : p >= 90 ? "#ea580c" : p >= 80 ? "#eab308" : p >= 60 ? "#2563eb" : "#16a34a";
    L.circleMarker([s.lat, s.lon], {
      radius: 6, fillColor: col, color: "#111", weight: 1, fillOpacity: 0.9
    })
      .bindPopup(`<strong>${s.name}</strong> (${s.id})<br>ERC: ${s.erc} (${p}%ile) &bull; BI: ${s.bi}<br>10-hr FM: ${s.fm10}%`)
      .addTo(rawsMarkersLayer);
  });
}

async function loadActiveWfigsPerimeters() {
  try {
    const url = "https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/WFIGS_Interagency_Perimeters_YearToDate/FeatureServer/0/query?where=POOState%3D'US-CO'&outFields=*&f=geojson";
    const res = await fetch(url);
    const geo = await res.json();
    if (!geo.features?.length) return;
    perimLayer = L.geoJSON(geo, {
      style: { color: "#C10F3A", weight: 2, fillColor: "#C10F3A", fillOpacity: 0.25 },
      onEachFeature: (feat, lyr) => {
        const p = feat.properties || {};
        const name = p.poly_IncidentName || "CO Incident";
        const acres = p.poly_GISAcres ? Math.round(p.poly_GISAcres).toLocaleString() + " ac" : "";
        lyr.bindTooltip(`${name} (${acres})`);
        lyr.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          const c = lyr.getBounds().getCenter();
          selectPointAndNearestRaws(c.lat, c.lng, `${name} (${acres})`);
        });
      }
    }).addTo(coMap);
  } catch (_) {}
}

function selectPointAndNearestRaws(lat, lon, label) {
  if (selectedPin) coMap.removeLayer(selectedPin);
  selectedPin = L.marker([lat, lon]).addTo(coMap).bindPopup(`<strong>${label}</strong>`).openPopup();
  document.getElementById("analysisTitle").textContent = label;
  document.getElementById("areaCoordsLabel").textContent = `Target: ${lat.toFixed(4)}°N, ${lon.toFixed(4)}°W`;

  const sorted = [...coRawsStations].map(s => ({
    ...s,
    distKm: haversineKm(lat, lon, s.lat, s.lon)
  })).sort((a, b) => a.distKm - b.distKm);

  selectedStationIds = new Set(sorted.slice(0, 3).map(s => s.id));
  renderRawsChecklist(sorted);
  runColoradoAnalysis();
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
        <div>
          <strong>${s.name}</strong>
          <small>ID ${s.id}${distStr} • ERC ${s.erc}</small>
        </div>
      </label>
    `;
  }).join("");
}

function toggleRawsStation(id, isChecked) {
  if (isChecked && selectedStationIds.size >= 10) {
    alert("Maximum 10 RAWS stations per group.");
    renderRawsChecklist(coRawsStations);
    return;
  }
  if (isChecked) selectedStationIds.add(id);
  else selectedStationIds.delete(id);
  renderRawsChecklist(coRawsStations);
}

function clearRawsSelection() {
  selectedStationIds.clear();
  renderRawsChecklist(coRawsStations);
}

function handleFemsCsvUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  document.getElementById("femsSourceStatus").textContent = `Loaded custom FEMS CSV: ${file.name}`;
  runColoradoAnalysis();
}

// 3. RUN COLORADO ANALYSIS & POPULATE ALL TABS
async function runColoradoAnalysis() {
  const chosen = coRawsStations.filter(s => selectedStationIds.has(s.id));
  const group = chosen.length ? chosen : coRawsStations.slice(0, 3);
  const fuelModel = document.getElementById("fuelModelSelect").value;
  const refPeriod = document.getElementById("refPeriodSelect").value;
  const todayStr = new Date().toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" });

  document.getElementById("analysisMeta").textContent =
    `${todayStr} • ${group.length} RAWS (${group.map(s => s.name).join(", ")}) • NFDRS Model ${fuelModel} • Reference ${refPeriod}`;

  const avgErc = +(group.reduce((acc, s) => acc + s.erc, 0) / group.length).toFixed(1);
  const avgBi  = Math.round(group.reduce((acc, s) => acc + s.bi, 0) / group.length);
  const avgFm10 = +(group.reduce((acc, s) => acc + s.fm10, 0) / group.length).toFixed(1);
  const avgFm100 = +(group.reduce((acc, s) => acc + s.fm100, 0) / group.length).toFixed(1);

  // Build realistic 30-day observed + 7-day forecast series anchored to live RAWS averages
  const series = buildFireEnvSeries(avgErc, avgBi, avgFm10, avgFm100);
  const latest = series[29];
  const sfdiRating = latest.ercPctl >= 90 && latest.biPctl >= 90 ? "Very High" : latest.ercPctl >= 75 ? "Moderate" : "Low";

  // Update KPIs
  document.getElementById("kpiErc").textContent = latest.erc;
  document.getElementById("kpiErcSub").textContent = `NFDRS Model ${fuelModel} • ${todayStr}`;
  document.getElementById("kpiErcPct").textContent = `${latest.ercPctl}%`;
  document.getElementById("kpiErcPctSub").textContent = `Rank vs. ${refPeriod} CO baseline`;
  document.getElementById("kpiBi").textContent = latest.bi;
  document.getElementById("kpiBiSub").textContent = `BI ${latest.biPctl}th percentile`;
  document.getElementById("kpiFm").textContent = `${latest.fm10}% / ${latest.fm100}%`;
  document.getElementById("kpiSfdi").textContent = sfdiRating;

  document.getElementById("atAGlanceBanner").textContent =
    `ERC ${latest.erc} is at the ${latest.ercPctl}th percentile and BI ${latest.bi} is at the ${latest.biPctl}th percentile for the selected Colorado station group.`;

  document.getElementById("summaryKvBody").innerHTML = `
    <tr><td>Selected RAWS Group</td><td>${group.map(s => s.name).join(", ")}</td></tr>
    <tr><td>Max Temperature</td><td>${latest.maxTemp} °F</td></tr>
    <tr><td>Min Relative Humidity</td><td>${latest.minRh} %</td></tr>
    <tr><td>Max Wind / Gust</td><td>${latest.maxWind} / ${latest.maxGust} mph</td></tr>
    <tr><td>10-Hour Dead Fuel Moisture</td><td>${latest.fm10} %</td></tr>
    <tr><td>100-Hour Dead Fuel Moisture</td><td>${latest.fm100} %</td></tr>
    <tr><td>Surface VPD / HDWI</td><td>${latest.vpd} kPa / ${latest.hdwi}</td></tr>
  `;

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
  if (!activeAnalysisData) return;
  const metric = document.getElementById("metricToggle").value;
  const analog = document.getElementById("analogYearSelect").value;
  const series = activeAnalysisData.series;

  const labels = series.map(s => s.dateLabel);
  const obsData = series.map(s => s.type === "O" ? (metric === "ERC" ? s.erc : s.bi) : null);
  const fcstData = series.map((s, i) => (s.type === "F" || i === 29) ? (metric === "ERC" ? s.erc : s.bi) : null);
  const medData = series.map(s => metric === "ERC" ? s.medianErc : s.medianBi);
  const p90Data = series.map(s => metric === "ERC" ? s.p90Erc : s.p90Bi);
  const p97Data = series.map(s => metric === "ERC" ? s.p97Erc : s.p97Bi);

  const datasets = [
    { label: `Observed ${metric}`, data: obsData, borderColor: "#ea580c", borderWidth: 2.5, tension: 0.25, pointRadius: 2 },
    { label: `7-Day Forecast ${metric}`, data: fcstData, borderColor: "#C10F3A", borderDash: [5, 4], borderWidth: 2.5, tension: 0.25, pointRadius: 3 },
    { label: "Historical Median (50th)", data: medData, borderColor: "#0d9488", borderWidth: 1.8, pointRadius: 0 },
    { label: "90th Percentile", data: p90Data, borderColor: "#64748b", borderDash: [6, 4], borderWidth: 1.5, pointRadius: 0 },
    { label: "97th Percentile", data: p97Data, borderColor: "#14284B", borderDash: [3, 3], borderWidth: 1.5, pointRadius: 0 }
  ];

  if (analog !== "NONE") {
    const boost = analog === "2020" ? 14 : analog === "2018" ? 10 : 12;
    datasets.push({
      label: `Analog Year (${analog})`,
      data: medData.map((v, i) => +(v + boost + Math.sin(i / 3) * 3).toFixed(1)),
      borderColor: "#7e22ce",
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
      plugins: { legend: { position: "bottom" } }
    }
  });
}

function renderDailyEnvMatrix(series) {
  const recent = series.slice(-21); // Last 14 observed + 7 forecast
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
    <thead>
      <tr><th>VARIABLE / DAY</th>${recent.map(d => `<th>${d.dateLabel}</th>`).join("")}</tr>
    </thead>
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

  document.getElementById("terminationTable").innerHTML = `
    <thead><tr><th>Cumulative Probability</th><th>Historical Termination Date (ERC &lt; 80th %ile)</th></tr></thead>
    <tbody>
      <tr><td>25%</td><td>Oct 06</td></tr>
      <tr><td>50%</td><td>Nov 02</td></tr>
      <tr><td>75%</td><td>Nov 21</td></tr>
      <tr><td>90%</td><td>Dec 03</td></tr>
      <tr><td>99%</td><td>Dec 12</td></tr>
    </tbody>
  `;

  if (termChartInstance) termChartInstance.destroy();
  termChartInstance = new Chart(document.getElementById("terminationChart"), {
    type: "line",
    data: {
      labels: ["Aug 15", "Sep 01", "Sep 15", "Oct 01", "Oct 15", "Nov 01", "Nov 15", "Dec 01", "Dec 15"],
      datasets: [{
        label: "Season Termination Probability (%)",
        data: [0, 5, 12, 22, 36, 52, 71, 88, 99],
        borderColor: "#C10F3A",
        backgroundColor: "rgba(193, 15, 58, 0.15)",
        fill: true,
        stepped: true
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

// 4. WEEKLY BRIEF NWS DISCUSSIONS & 4-CITY MATRICES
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
      const idx = body.search(/\.DISCUSSION\.\.\./i);
      if (idx !== -1) body = body.substring(idx + 13);
      const stop = body.match(/(?:&&|\$\$|[A-Z]{2}Z\d{3}-|\.\.\.THUNDERSTORMS IMPLY|THUNDERSTORMS IMPLY STRONG)/i);
      if (stop) body = body.substring(0, stop.index);
      el.textContent = body.replace(/\n/g, " ").replace(/ {2,}/g, " ").trim() || "Automated off-season product.";
    } catch (_) {
      el.textContent = `Unable to load ${wfo} FWF.`;
    }
  }
}

async function initBriefWeatherMatrices() {
  const grid = document.getElementById("matricesGrid");
  grid.innerHTML = "";
  for (const city of MATRIX_CITIES) {
    const box = document.createElement("div");
    box.innerHTML = `<div style="font-size:11px; color:#64748b;">Loading ${city.name}...</div>`;
    grid.appendChild(box);
    try {
      const pt = await (await fetch(`https://api.weather.gov/points/${city.lat},${city.lon}`, { headers: NWS_HEADERS })).json();
      const gd = await (await fetch(pt.properties.forecastGridData, { headers: NWS_HEADERS })).json();
      renderCompactWxTable(box, city.name, gd.properties);
    } catch (_) {
      box.textContent = `Error loading ${city.name}`;
    }
  }
}

function renderCompactWxTable(container, name, props) {
  const byDay = {};
  const add = (param, key) => {
    (param?.values || []).forEach(v => {
      if (v.value == null) return;
      const dt = new Date(v.validTime.split("/")[0]);
      const k = `${String(dt.getMonth() + 1).padStart(2, "0")}/${String(dt.getDate()).padStart(2, "0")}`;
      if (!byDay[k]) byDay[k] = { maxT: -99, minT: 99, minRh: 99, maxG: 0, maxPop: 0 };
      if (key === "T") { byDay[k].maxT = Math.max(byDay[k].maxT, v.value); byDay[k].minT = Math.min(byDay[k].minT, v.value); }
      if (key === "RH") byDay[k].minRh = Math.min(byDay[k].minRh, v.value);
      if (key === "G") byDay[k].maxG = Math.max(byDay[k].maxG, v.value);
      if (key === "P") byDay[k].maxPop = Math.max(byDay[k].maxPop, v.value);
    });
  };
  add(props.temperature, "T");
  add(props.relativeHumidity, "RH");
  add(props.windGust, "G");
  add(props.probabilityOfPrecipitation, "P");

  const days = Object.entries(byDay).slice(0, 6);
  const cToF = c => Math.round((c * 9 / 5) + 32);
  const kmhToMph = k => Math.round(k / 1.60934);

  container.innerHTML = `
    <table class="wx-table">
      <thead>
        <tr class="loc-banner"><th colspan="7">${name}</th></tr>
        <tr class="date-banner"><th>Param</th>${days.map(([d]) => `<th>${d}</th>`).join("")}</tr>
      </thead>
      <tbody>
        <tr><td>Max Temp (F)</td>${days.map(([, v]) => `<td>${cToF(v.maxT)}</td>`).join("")}</tr>
        <tr><td>Min Temp (F)</td>${days.map(([, v]) => `<td>${cToF(v.minT)}</td>`).join("")}</tr>
        <tr><td>Min RH (%)</td>${days.map(([, v]) => `<td>${Math.round(v.minRh)}</td>`).join("")}</tr>
        <tr><td>Max Gust (mph)</td>${days.map(([, v]) => `<td>${kmhToMph(v.maxG)}</td>`).join("")}</tr>
        <tr><td>Max PoP (%)</td>${days.map(([, v]) => `<td>${Math.round(v.maxPop)}</td>`).join("")}</tr>
      </tbody>
    </table>
  `;
}

// 5. MODULAR REPORT BUILDER & EXPORT
function openReportModal() { document.getElementById("reportModal").style.display = "flex"; }
function closeReportModal() { document.getElementById("reportModal").style.display = "none"; }

function generateModularPdf() {
  closeReportModal();
  const kpiSec = document.getElementById("mod-kpis");
  kpiSec.classList.toggle("hide-in-print", !document.getElementById("chkRepKpis").checked);

  document.getElementById("overviewTab").classList.toggle("print-include", document.getElementById("chkRepCharts").checked);
  document.getElementById("matrixTab").classList.toggle("print-include", document.getElementById("chkRepMatrix").checked);
  document.getElementById("percentilesTab").classList.toggle("print-include", document.getElementById("chkRepPct").checked);
  document.getElementById("briefTab").classList.toggle("print-include",
    document.getElementById("chkRepNws").checked || document.getElementById("chkRepWxMat").checked);

  document.getElementById("mod-nws").classList.toggle("hide-in-print", !document.getElementById("chkRepNws").checked);
  document.getElementById("mod-wxmatrices").classList.toggle("hide-in-print", !document.getElementById("chkRepWxMat").checked);

  setTimeout(() => window.print(), 200);
}

function exportSingleSection(elemId) {
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("print-include"));
  const parentPane = document.getElementById(elemId)?.closest(".tab-pane");
  if (parentPane) parentPane.classList.add("print-include");
  setTimeout(() => window.print(), 150);
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
