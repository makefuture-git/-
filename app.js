// 대한민국 3D 실시간 강수·침수 위험 지도 + 시간별 7일 예보

const FALLBACK_SCENARIOS = {
  "heavy-rain": {
    label: "집중호우 테스트 — 수도권·남해안 빨강(침수 심각) / 중부 파랑(주의) / 강원·제주 초록(안전)",
    map: {
      seoul: ["rain", 82, 23],
      incheon: ["rain", 74, 22],
      suwon: ["rain", 68, 23],
      chuncheon: ["rain", 12, 21],
      gangneung: ["clear", 0, 22],
      sokcho: ["clear", 0, 21],
      daejeon: ["rain", 28, 24],
      cheongju: ["rain", 32, 23],
      jeonju: ["rain", 25, 24],
      gwangju: ["rain", 48, 25],
      mokpo: ["rain", 55, 25],
      daegu: ["rain", 22, 25],
      andong: ["rain", 6, 23],
      pohang: ["rain", 18, 24],
      ulsan: ["rain", 62, 24],
      busan: ["rain", 88, 24],
      jeju: ["clear", 0, 25]
    }
  },
  typhoon: {
    label: "태풍 북상 테스트 — 제주·남부 빨강(침수 매우 위험) / 충청 파랑(주의) / 수도권 초록(안전)",
    map: {
      seoul: ["clear", 0, 24],
      incheon: ["clear", 0, 23],
      suwon: ["rain", 6, 24],
      chuncheon: ["clear", 0, 23],
      gangneung: ["rain", 10, 22],
      sokcho: ["rain", 8, 21],
      daejeon: ["rain", 24, 24],
      cheongju: ["rain", 20, 24],
      jeonju: ["rain", 42, 24],
      gwangju: ["rain", 72, 25],
      mokpo: ["rain", 86, 25],
      daegu: ["rain", 45, 25],
      andong: ["rain", 18, 24],
      pohang: ["rain", 65, 25],
      ulsan: ["rain", 78, 25],
      busan: ["rain", 92, 25],
      jeju: ["rain", 105, 26]
    }
  },
  "heavy-snow": {
    label: "한파 대설 테스트 — 충남·전북·강원 영동 빨강(대설·결빙 위험) / 영남 초록(안전)",
    map: {
      seoul: ["snow", 26, -5],
      incheon: ["snow", 34, -4],
      suwon: ["snow", 28, -5],
      chuncheon: ["snow", 42, -8],
      gangneung: ["snow", 78, -4],
      sokcho: ["snow", 72, -5],
      daejeon: ["snow", 52, -4],
      cheongju: ["snow", 46, -5],
      jeonju: ["snow", 68, -3],
      gwangju: ["snow", 62, -2],
      mokpo: ["snow", 70, -1],
      daegu: ["clear", 0, -2],
      andong: ["snow", 14, -6],
      pohang: ["clear", 0, 0],
      ulsan: ["clear", 0, 1],
      busan: ["clear", 0, 2],
      jeju: ["snow", 32, 0]
    }
  }
};

const state = {
  mapMode: "live",
  globalRainActive: false,
  activeWeather: "clear",
  activeIntensity: 0,
  forecastOpen: false,
  hourlyForecast: [],
  selectedForecastIdx: 0
};

const els = {
  mapContainer: document.getElementById("mapContainer"),
  mapWeatherFx: document.getElementById("mapWeatherFx"),
  mapOverlayStatus: document.getElementById("mapOverlayStatus"),
  searchResultsBox: document.getElementById("searchResultsBox"),
  addressSearchForm: document.getElementById("addressSearchForm"),
  addressInput: document.getElementById("addressInput"),
  geoBtn: document.getElementById("geoBtn"),
  liveNationalBtn: document.getElementById("liveNationalBtn"),
  globalRainBtn: document.getElementById("globalRainBtn"),
  globalRainLegend: document.getElementById("globalRainLegend"),
  globalRainUpdated: document.getElementById("globalRainUpdated"),
  forecastToggleBtn: document.getElementById("forecastToggleBtn"),
  overviewBtn: document.getElementById("overviewBtn"),
  zoom3dBtn: document.getElementById("zoom3dBtn"),
  tiltToggleBtn: document.getElementById("tiltToggleBtn"),
  pickLocationToggle: document.getElementById("pickLocationToggle"),
  userLocBadge: document.getElementById("userLocBadge"),

  hudRegionName: document.getElementById("hudRegionName"),
  hudRiskBadge: document.getElementById("hudRiskBadge"),
  hudPrecip: document.getElementById("hudPrecip"),
  hudTemp: document.getElementById("hudTemp"),
  hudRiskPct: document.getElementById("hudRiskPct"),
  hudAdvisory: document.getElementById("hudAdvisory"),
  hudNationalAlert: document.getElementById("hudNationalAlert"),
  hudOpenForecastBtn: document.getElementById("hudOpenForecastBtn"),
  typhoonLegend: document.getElementById("typhoonLegend"),

  forecastDrawer: document.getElementById("forecastDrawer"),
  forecastCloseBtn: document.getElementById("forecastCloseBtn"),
  forecastTimeline: document.getElementById("forecastTimeline"),
  forecastTimelineValue: document.getElementById("forecastTimelineValue"),
  forecastRegionTag: document.getElementById("forecastRegionTag"),
  forecastSummary: document.getElementById("forecastSummary"),
  weeklyChartCanvas: document.getElementById("weeklyChartCanvas"),
  forecastDayDetail: document.getElementById("forecastDayDetail"),
  forecastSelectedIcon: document.getElementById("forecastSelectedIcon"),
  forecastSelectedCondition: document.getElementById("forecastSelectedCondition"),
  forecastSelectedDate: document.getElementById("forecastSelectedDate"),
  forecastSelectedTemperature: document.getElementById("forecastSelectedTemperature"),
  forecastSelectedRain: document.getElementById("forecastSelectedRain"),
  forecastSelectedProbability: document.getElementById("forecastSelectedProbability"),
  forecastSelectedSnow: document.getElementById("forecastSelectedSnow")
};

const weeklyCtx = els.weeklyChartCanvas.getContext("2d");
const forecastCache = new Map();
let scenarioPresets = FALLBACK_SCENARIOS;
let koreaMap = null;
let forecastChartObserver = null;
let forecastRequestId = 0;

function resizeForecastChart() {
  const rect = els.weeklyChartCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const pixelRatio = Math.min(3, window.devicePixelRatio || 1);
  const width = Math.round(rect.width * pixelRatio);
  const height = Math.round(rect.height * pixelRatio);
  if (els.weeklyChartCanvas.width === width && els.weeklyChartCanvas.height === height) return;
  els.weeklyChartCanvas.width = width;
  els.weeklyChartCanvas.height = height;
  weeklyCtx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawWeeklyChart();
}

if (typeof ResizeObserver !== "undefined") {
  forecastChartObserver = new ResizeObserver(resizeForecastChart);
  forecastChartObserver.observe(els.weeklyChartCanvas);
} else {
  window.addEventListener("resize", resizeForecastChart);
}

async function loadScenarioPresets() {
  try {
    const res = await fetch("./assets/presets.json?v=20261206");
    if (res.ok) {
      const json = await res.json();
      if (json.mapScenarios) scenarioPresets = json.mapScenarios;
    }
  } catch {
    scenarioPresets = FALLBACK_SCENARIOS;
  }
}

function getActiveStation() {
  if (!koreaMap) return null;
  const targetId = koreaMap.selectedStationId || "user";
  return targetId === "user"
    ? koreaMap.userLocation
    : koreaMap.stations.find((s) => s.id === targetId) || koreaMap.userLocation;
}

let lastNationalAlertText = "";

function updateMapRiskHud(station, includeNational = true) {
  if (!station) return;
  const risk = window.Korea3DMap.assessFloodRisk(
    station.weather,
    station.intensity,
    station.temperature
  );

  state.activeWeather = station.weather;
  state.activeIntensity = station.intensity;

  const wLabel = station.weather === "snow" ? "❄️ 눈" : station.weather === "rain" ? "🌧️ 비" : "☀️ 맑음";
  const nextRegion = station.name;
  if (els.hudRegionName.textContent !== nextRegion) {
    els.hudRegionName.textContent = nextRegion;
  }
  const nextBadgeClass = `badge ${risk.badgeClass}`;
  if (els.hudRiskBadge.className !== nextBadgeClass) {
    els.hudRiskBadge.className = nextBadgeClass;
  }
  if (els.hudRiskBadge.textContent !== risk.badgeLabel) {
    els.hudRiskBadge.textContent = risk.badgeLabel;
  }
  els.hudPrecip.textContent = `${wLabel} ${station.intensity.toFixed(1)} mm/h`;
  els.hudTemp.textContent = `${Math.round(station.temperature)}°C`;
  els.hudRiskPct.textContent = `${risk.pct}%`;
  if (els.hudAdvisory.textContent !== risk.advisory) {
    els.hudAdvisory.textContent = risk.advisory;
  }

  if (includeNational && koreaMap) {
    const dangerList = koreaMap.stations
      .filter((s) => s.intensity >= 15)
      .sort((a, b) => b.intensity - a.intensity)
      .slice(0, 3);

    const nextNationalText =
      dangerList.length > 0
        ? `주요 위험: ${dangerList
            .map((s) => {
              const r = window.Korea3DMap.assessFloodRisk(s.weather, s.intensity, s.temperature);
              return `${s.name} ${Math.round(s.intensity)}mm(${r.shortLabel})`;
            })
            .join(", ")}`
        : "전국 17개 주요 거점 침수 안전";

    if (lastNationalAlertText !== nextNationalText) {
      lastNationalAlertText = nextNationalText;
      els.hudNationalAlert.textContent = nextNationalText;
    }
  }

  scheduleLoop();
}

// 선택 지역의 향후 7일 시간별 예보를 조회
async function fetchRegional7DayForecast(station) {
  if (!station) return;
  const requestId = ++forecastRequestId;
  const key = `${station.lat.toFixed(2)},${station.lon.toFixed(2)}`;
  els.forecastRegionTag.textContent = `선택 지역 · ${station.name}`;

  if (forecastCache.has(key)) {
    renderHourlyForecast(station.name, forecastCache.get(key));
    return;
  }

  els.forecastSummary.textContent = "시간별 예보를 불러오는 중...";
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${station.lat.toFixed(4)}&longitude=${station.lon.toFixed(4)}&forecast_days=8&hourly=temperature_2m,precipitation_probability,precipitation,rain,snowfall,weather_code&timezone=Asia%2FSeoul`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("API 오류");
    const data = await res.json();
    const hourly = data.hourly;
    if (!hourly || !Array.isArray(hourly.time) || !hourly.time.length) {
      throw new Error("시간별 예보를 찾을 수 없습니다.");
    }

    const koreaNow = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).format(new Date()).replace(" ", "T");
    const startIndex = hourly.time.findIndex((time) => time >= koreaNow);
    if (startIndex < 0) throw new Error("현재 시각 이후의 예보가 없습니다.");
    const times = hourly.time.slice(startIndex, startIndex + 168);
    if (!times.length) throw new Error("앞으로 7일 예보가 비어 있습니다.");

    const rows = times.map((time, index) => {
      const sourceIndex = startIndex + index;
      const valueAt = (values, fallback = 0) => {
        const value = Number(values && values[sourceIndex]);
        return Number.isFinite(value) ? value : fallback;
      };
      return {
        time,
        temperature: valueAt(hourly.temperature_2m, 15),
        precipitation: valueAt(hourly.precipitation),
        probability: valueAt(hourly.precipitation_probability),
        rain: valueAt(hourly.rain),
        snowfall: valueAt(hourly.snowfall),
        weatherCode: valueAt(hourly.weather_code)
      };
    });

    if (requestId !== forecastRequestId) return;
    forecastCache.set(key, rows);
    renderHourlyForecast(station.name, rows);
  } catch (error) {
    if (requestId !== forecastRequestId) return;
    els.forecastRegionTag.textContent = `선택 지역 · ${station.name}`;
    els.forecastSummary.textContent = `예보를 불러오지 못했습니다: ${error.message}`;
    state.hourlyForecast = [];
    drawWeeklyChart();
  }
}

function renderHourlyForecast(regionName, rows) {
  state.hourlyForecast = rows;
  state.selectedForecastIdx = 0;
  els.forecastRegionTag.textContent = `선택 지역 · ${regionName}`;
  els.forecastTimeline.max = String(Math.max(0, rows.length - 1));
  els.forecastTimeline.value = "0";
  els.forecastTimeline.setAttribute("aria-valuemax", String(Math.max(0, rows.length - 1)));

  const peak = rows.reduce((highest, row) => row.precipitation > highest.precipitation ? row : highest, rows[0]);
  const rainyHours = rows.filter((row) => row.precipitation >= 0.1).length;
  els.forecastSummary.textContent =
    `강수 예보 ${rainyHours}시간 · 최대 시간당 강수 ${peak.precipitation.toFixed(1)} mm`;

  resizeForecastChart();
  renderSelectedForecastHour();
}

function forecastDate(time) {
  return new Date(`${time}:00+09:00`);
}

function forecastWeatherLabel(code) {
  if (code === 0) return "맑음";
  if (code <= 3) return "구름";
  if (code === 45 || code === 48) return "안개";
  if (code >= 71 && code <= 77) return "눈";
  if (code >= 85 && code <= 86) return "눈 소나기";
  if (code >= 51 && code <= 67) return "비";
  if (code >= 80 && code <= 82) return "소나기";
  if (code >= 95) return "뇌우";
  return "구름";
}

function forecastWeatherIcon(code) {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code === 45 || code === 48) return "🌫️";
  if ((code >= 71 && code <= 77) || code >= 85 && code <= 86) return "❄️";
  if (code >= 95) return "⛈️";
  if (code >= 51) return "🌧️";
  return "☁️";
}

function formatForecastDate(date, options) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    ...options
  }).format(date);
}

function renderSelectedForecastHour() {
  const row = state.hourlyForecast[state.selectedForecastIdx];
  if (!row) return;

  const date = forecastDate(row.time);
  els.forecastTimeline.value = String(state.selectedForecastIdx);
  els.forecastTimelineValue.textContent = formatForecastDate(date, {
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  els.forecastTimeline.setAttribute("aria-valuetext", els.forecastTimelineValue.textContent);
  els.forecastSelectedIcon.textContent = forecastWeatherIcon(row.weatherCode);
  els.forecastSelectedCondition.textContent = forecastWeatherLabel(row.weatherCode);
  els.forecastSelectedDate.textContent = formatForecastDate(date, {
      month: "long",
      day: "numeric",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
  });
  els.forecastSelectedTemperature.textContent = `${Math.round(row.temperature)}°`;
  els.forecastSelectedRain.textContent = `${row.precipitation.toFixed(1)} mm`;
  els.forecastSelectedProbability.textContent = `${Math.round(row.probability)}%`;
  els.forecastSelectedSnow.textContent = `${row.snowfall.toFixed(1)} cm`;
  drawWeeklyChart();
}

function drawWeeklyChart() {
  const rows = state.hourlyForecast;
  const w = els.weeklyChartCanvas.clientWidth;
  const h = els.weeklyChartCanvas.clientHeight;
  weeklyCtx.clearRect(0, 0, w, h);
  if (!rows.length || !w || !h) return;

  const padL = 42;
  const padR = 38;
  const padT = 20;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxPrecip = Math.max(1, ...rows.map((row) => row.precipitation));
  const minTemp = Math.floor(Math.min(...rows.map((row) => row.temperature)) / 5) * 5 - 2;
  const maxTemp = Math.ceil(Math.max(...rows.map((row) => row.temperature)) / 5) * 5 + 2;
  const tempRange = Math.max(5, maxTemp - minTemp);
  const slotW = plotW / rows.length;

  weeklyCtx.lineWidth = 1;
  weeklyCtx.font = "11px system-ui, sans-serif";
  weeklyCtx.textBaseline = "middle";
  [0, 0.5, 1].forEach((ratio) => {
    const y = padT + plotH * (1 - ratio);
    weeklyCtx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    weeklyCtx.beginPath();
    weeklyCtx.moveTo(padL, y);
    weeklyCtx.lineTo(w - padR, y);
    weeklyCtx.stroke();
    weeklyCtx.fillStyle = "#94a3b8";
    weeklyCtx.textAlign = "right";
    weeklyCtx.fillText((maxPrecip * ratio).toFixed(maxPrecip < 5 ? 1 : 0), padL - 7, y);
    weeklyCtx.fillStyle = "#67e8f9";
    weeklyCtx.textAlign = "left";
    weeklyCtx.fillText(`${Math.round(minTemp + tempRange * ratio)}°`, w - padR + 7, y);
  });

  rows.forEach((row, idx) => {
    const x = padL + idx * slotW + slotW * 0.16;
    const barH = Math.max(row.precipitation > 0 ? 1.5 : 0, (row.precipitation / maxPrecip) * plotH);
    const y = padT + plotH - barH;
    if (barH > 0) {
      weeklyCtx.fillStyle = row.precipitation >= 5 ? "#38bdf8" : "#2563eb";
      weeklyCtx.globalAlpha = 0.42 + Math.min(0.55, row.probability / 180);
      weeklyCtx.fillRect(x, y, Math.max(1, slotW * 0.68), barH);
      weeklyCtx.globalAlpha = 1;
    }

    if (idx % 24 === 0) {
      const dateX = padL + idx * slotW;
      weeklyCtx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      weeklyCtx.beginPath();
      weeklyCtx.moveTo(dateX, padT);
      weeklyCtx.lineTo(dateX, padT + plotH);
      weeklyCtx.stroke();
      weeklyCtx.fillStyle = "#cbd5e1";
      weeklyCtx.textAlign = "left";
      weeklyCtx.textBaseline = "top";
      weeklyCtx.fillText(formatForecastDate(forecastDate(row.time), { month: "numeric", day: "numeric" }), dateX + 3, h - padB + 9);
    }
  });

  weeklyCtx.strokeStyle = "#67e8f9";
  weeklyCtx.lineWidth = 2;
  weeklyCtx.lineJoin = "round";
  weeklyCtx.beginPath();
  rows.forEach((row, idx) => {
    const x = padL + (idx + 0.5) * slotW;
    const y = padT + plotH * (1 - (row.temperature - minTemp) / tempRange);
    if (idx === 0) weeklyCtx.moveTo(x, y);
    else weeklyCtx.lineTo(x, y);
  });
  weeklyCtx.stroke();

  const selectedX = padL + (state.selectedForecastIdx + 0.5) * slotW;
  const selected = rows[state.selectedForecastIdx];
  const selectedY = padT + plotH * (1 - (selected.temperature - minTemp) / tempRange);
  weeklyCtx.strokeStyle = "#facc15";
  weeklyCtx.lineWidth = 1.5;
  weeklyCtx.beginPath();
  weeklyCtx.moveTo(selectedX, padT);
  weeklyCtx.lineTo(selectedX, padT + plotH);
  weeklyCtx.stroke();
  weeklyCtx.fillStyle = "#facc15";
  weeklyCtx.beginPath();
  weeklyCtx.arc(selectedX, selectedY, 3.5, 0, Math.PI * 2);
  weeklyCtx.fill();
}

function parseOpenMeteoCurrent(cur) {
  const temp = Number(cur?.temperature_2m ?? 15);
  const rainMm = Number(cur?.rain ?? 0);
  const snowCmHr = Number(cur?.snowfall ?? 0);
  const code = Number(cur?.weather_code ?? 0);

  let weather = "clear";
  let intensity = 0;

  if (snowCmHr > 0.05) {
    weather = "snow";
    intensity = Math.min(120, Math.max(12, snowCmHr * 18));
  } else if (rainMm > 0.05) {
    weather = "rain";
    intensity = Math.min(120, Math.max(10, rainMm * 12));
  } else if (code >= 71 && code <= 77) {
    weather = "snow";
    intensity = 14;
  } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 99)) {
    weather = "rain";
    intensity = 14;
  }

  return { weather, intensity, temperature: temp };
}

async function fetchNationalLiveWeather() {
  if (!koreaMap) return;
  els.liveNationalBtn.disabled = true;
  els.mapOverlayStatus.textContent = "전국 17개 거점과 현재 위치의 실시간 기상을 불러오는 중...";

  const nodes = [
    ...koreaMap.stations.map((s) => ({ id: s.id, name: s.name, lat: s.lat, lon: s.lon })),
    {
      id: "user",
      name: koreaMap.userLocation.name,
      lat: koreaMap.userLocation.lat,
      lon: koreaMap.userLocation.lon
    }
  ];

  const lats = nodes.map((n) => n.lat.toFixed(4)).join(",");
  const lons = nodes.map((n) => n.lon.toFixed(4)).join(",");
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,rain,snowfall,weather_code`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("API 오류");
    const raw = await res.json();
    const list = Array.isArray(raw) ? raw : [raw];

    const weatherUpdates = nodes.map((n, idx) => {
      const parsed = parseOpenMeteoCurrent(list[idx]?.current);
      return { id: n.id, ...parsed };
    });

    koreaMap.updateStationWeather(weatherUpdates);
    els.liveNationalBtn.classList.add("synced");

    const maxRain = Math.max(...weatherUpdates.map((w) => w.intensity));
    els.mapOverlayStatus.textContent =
      maxRain > 1
        ? `실시간 전국 실황 반영 완료 (최대 강수 ${Math.round(maxRain)} mm/h)`
        : "실시간 전국 실황 반영 완료 (현재 전국 안전)";

    const activeNode = getActiveStation();
    updateMapRiskHud(activeNode);
    fetchRegional7DayForecast(activeNode);
  } catch {
    els.mapOverlayStatus.textContent = "기상 정보를 불러오지 못했습니다. 네트워크 연결을 확인해 주세요.";
  } finally {
    els.liveNationalBtn.disabled = false;
  }
}

function applyNationalTestMode(mode) {
  if (!koreaMap) return;
  if (state.globalRainActive) closeGlobalRainMode();
  state.mapMode = mode;
  document.querySelectorAll(".mode-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.mapmode === mode);
  });

  if (mode === "live") {
    koreaMap.setTyphoonVisible(false);
    els.typhoonLegend.classList.add("hidden");
    fetchNationalLiveWeather();
    return;
  }

  els.liveNationalBtn.classList.remove("synced");
  const cfg = scenarioPresets[mode] || FALLBACK_SCENARIOS[mode];
  if (!cfg) return;
  const isTyphoonScenario = mode === "typhoon";
  koreaMap.setTyphoonVisible(isTyphoonScenario);
  els.typhoonLegend.classList.toggle("hidden", !isTyphoonScenario);

  const updates = koreaMap.stations.map((st) => {
    const [weather, intensity, temperature] = cfg.map[st.id] || ["clear", 0, 18];
    return { id: st.id, weather, intensity, temperature };
  });

  let nearest = koreaMap.stations[0];
  let bestD = Infinity;
  koreaMap.stations.forEach((st) => {
    const d = Math.hypot(st.lat - koreaMap.userLocation.lat, st.lon - koreaMap.userLocation.lon);
    if (d < bestD) {
      bestD = d;
      nearest = st;
    }
  });
  const [uw, ui, ut] = cfg.map[nearest.id] || ["clear", 0, 18];
  updates.push({ id: "user", weather: uw, intensity: ui, temperature: ut });

  koreaMap.updateStationWeather(updates);
  els.mapOverlayStatus.textContent = cfg.label;

  const activeNode = getActiveStation();
  updateMapRiskHud(activeNode);
}

function formatRainViewerTime(timestamp) {
  const formatted = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "UTC",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date(timestamp * 1000));
  return `최신 레이더 기준 시각: ${formatted} UTC`;
}

function closeGlobalRainMode() {
  if (!state.globalRainActive) return;
  state.globalRainActive = false;
  document.body.classList.remove("global-rain-open");
  els.globalRainBtn.setAttribute("aria-pressed", "false");
  els.globalRainBtn.textContent = "전 세계 강수 레이더";
  els.globalRainLegend.classList.add("hidden");
  els.mapOverlayStatus.classList.remove("hidden");
  const showTyphoon = state.mapMode === "typhoon";
  els.typhoonLegend.classList.toggle("hidden", !showTyphoon);
  if (koreaMap) {
    koreaMap.setGlobalRainVisible(false).catch((error) => {
      els.mapOverlayStatus.textContent = `한국 지도 모드로 돌아오지 못했습니다: ${error.message}`;
    });
  }
  scheduleLoop();
}

async function toggleGlobalRainMode() {
  if (state.globalRainActive) {
    closeGlobalRainMode();
    return;
  }
  if (!koreaMap) return;

  state.globalRainActive = true;
  document.body.classList.add("global-rain-open");
  els.globalRainBtn.disabled = true;
  els.globalRainBtn.setAttribute("aria-pressed", "true");
  els.globalRainBtn.textContent = "한국 지도 보기";
  els.globalRainLegend.classList.remove("hidden");
  els.globalRainUpdated.textContent = "최신 레이더 자료를 불러오는 중...";
  els.typhoonLegend.classList.add("hidden");
  scheduleLoop();

  try {
    const frameTime = await koreaMap.setGlobalRainVisible(true);
    if (state.globalRainActive && frameTime) {
      els.globalRainUpdated.textContent = formatRainViewerTime(frameTime);
    }
  } catch (error) {
    if (!state.globalRainActive) return;
    state.globalRainActive = false;
    document.body.classList.remove("global-rain-open");
    els.globalRainBtn.setAttribute("aria-pressed", "false");
    els.globalRainBtn.textContent = "전 세계 강수 레이더";
    els.globalRainLegend.classList.add("hidden");
    els.mapOverlayStatus.classList.remove("hidden");
    els.mapOverlayStatus.textContent = `전 세계 강수 레이더를 불러오지 못했습니다: ${error.message}`;
    const showTyphoon = state.mapMode === "typhoon";
    els.typhoonLegend.classList.toggle("hidden", !showTyphoon);
  } finally {
    els.globalRainBtn.disabled = false;
  }
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function formatDistanceLabel(km) {
  if (km < 1) return `${Math.max(10, Math.round(km * 1000))}m`;
  return `${km.toFixed(1)}km`;
}

function formatOsmCategory(key, val) {
  if (val === "cafe") return "카페";
  if (val === "restaurant" || val === "fast_food") return "음식점";
  if (val === "convenience" || val === "supermarket" || key === "shop") return "가게/매장";
  if (val === "pharmacy" || val === "hospital" || val === "clinic") return "병원/약국";
  if (val === "station" || val === "subway_entrance" || val === "bus_stop") return "역/정류장";
  if (val === "school" || val === "university") return "학교";
  if (val === "parking") return "주차장";
  if (val === "house" || val === "street" || val === "residential" || key === "highway") return "도로/주소";
  return "장소";
}

function detectNearbyCategoryFilter(q) {
  const cleaned = q.replace(/(근처|주변|가까운|내\s*주변)/g, "").trim();
  const rules = [
    { re: /^(카페|커피|커피숍)$/, filter: '["amenity"="cafe"]', label: "카페" },
    { re: /^(편의점)$/, filter: '["shop"="convenience"]', label: "편의점" },
    { re: /^(약국)$/, filter: '["amenity"="pharmacy"]', label: "약국" },
    { re: /^(병원|의원)$/, filter: '["amenity"~"hospital|clinic"]', label: "병원" },
    { re: /^(식당|음식점|맛집|밥집)$/, filter: '["amenity"~"restaurant|fast_food"]', label: "음식점" },
    { re: /^(마트|슈퍼|슈퍼마켓)$/, filter: '["shop"="supermarket"]', label: "마트" },
    { re: /^(지하철|지하철역|전철역|역)$/, filter: '["railway"="station"]', label: "역" },
    { re: /^(주차장)$/, filter: '["amenity"="parking"]', label: "주차장" }
  ];
  for (const r of rules) {
    if (r.re.test(cleaned)) return { ...r, cleaned };
  }
  return null;
}

async function searchAddress(query) {
  const rawQ = query.trim();
  if (!rawQ) return;

  const focus = koreaMap ? koreaMap.getFocusCoords() : { lat: 37.5665, lon: 126.978 };
  const cleanQ = rawQ.replace(/(근처|주변|가까운)/g, "").trim() || rawQ;

  els.searchResultsBox.innerHTML = `<div class="search-result-item">"${rawQ}" 주소 및 주변 장소를 찾는 중...</div>`;
  els.searchResultsBox.classList.remove("hidden");

  const results = [];
  const nearbyRule = detectNearbyCategoryFilter(rawQ);

  if (koreaMap) {
    koreaMap.stations.forEach((st) => {
      if (st.name.includes(cleanQ) || cleanQ.includes(st.name)) {
        results.push({
          name: st.name,
          category: "주요 도시",
          sub: `대한민국 주요 거점 (${st.lat.toFixed(3)}, ${st.lon.toFixed(3)})`,
          lat: st.lat,
          lon: st.lon,
          priority: 1
        });
      }
    });
  }

  const tasks = [];

  const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(cleanQ)}&lat=${focus.lat.toFixed(4)}&lon=${focus.lon.toFixed(4)}&location_bias_scale=0.65&bbox=124.5,32.5,132.2,39.2&limit=8`;
  tasks.push(
    fetch(photonUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        (data?.features || []).forEach((f) => {
          const [lon, lat] = f.geometry?.coordinates || [];
          const p = f.properties || {};
          if (typeof lat !== "number" || typeof lon !== "number") return;
          const title = p.name || [p.street, p.housenumber].filter(Boolean).join(" ") || p.district || p.city;
          if (!title) return;
          const addrParts = [p.state, p.city, p.county, p.district, p.street, p.housenumber].filter(Boolean);
          const uniqueAddr = [...new Set(addrParts)].join(" ");
          results.push({
            name: title,
            category: formatOsmCategory(p.osm_key, p.osm_value),
            sub: uniqueAddr || "대한민국",
            lat,
            lon,
            priority: 2
          });
        });
      })
      .catch(() => {})
  );

  const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=kr&accept-language=ko&limit=6&q=${encodeURIComponent(cleanQ)}`;
  tasks.push(
    fetch(nomUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((items) => {
        (items || []).forEach((it) => {
          const shortName = (it.name || it.display_name.split(",")[0]).trim();
          results.push({
            name: shortName,
            category: formatOsmCategory(it.category, it.type),
            sub: it.display_name,
            lat: Number(it.lat),
            lon: Number(it.lon),
            priority: 2
          });
        });
      })
      .catch(() => {})
  );

  if (nearbyRule) {
    const overpassQuery = `[out:json][timeout:6];(node${nearbyRule.filter}(around:2500,${focus.lat.toFixed(5)},${focus.lon.toFixed(5)});way${nearbyRule.filter}(around:2500,${focus.lat.toFixed(5)},${focus.lon.toFixed(5)}););out center 10;`;
    const ovUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`;
    const ovController = new AbortController();
    const ovTimer = setTimeout(() => ovController.abort(), 3500);
    tasks.push(
      fetch(ovUrl, { signal: ovController.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const elements = data && data.elements ? data.elements : [];
          elements.forEach((el) => {
            const lat = el.lat ?? el.center?.lat;
            const lon = el.lon ?? el.center?.lon;
            const tags = el.tags || {};
            const name = tags["name:ko"] || tags.name || tags.brand;
            if (!name || typeof lat !== "number" || typeof lon !== "number") return;
            const road = [tags["addr:city"], tags["addr:district"], tags["addr:street"], tags["addr:housenumber"]]
              .filter(Boolean)
              .join(" ");
            results.push({
              name,
              category: nearbyRule.label,
              sub: road || "현 위치 반경 2.5km 내 매장",
              lat,
              lon,
              priority: 0
            });
          });
        })
        .catch(() => {})
        .finally(() => clearTimeout(ovTimer))
    );
  }

  await Promise.allSettled(tasks);

  if (results.length === 0) {
    try {
      const omUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanQ)}&language=ko&count=5&format=json`;
      const res = await fetch(omUrl);
      if (res.ok) {
        const data = await res.json();
        (data.results || []).forEach((it) => {
          results.push({
            name: it.name,
            category: "지역",
            sub: `${it.country || ""} ${it.admin1 || ""}`.trim(),
            lat: Number(it.latitude),
            lon: Number(it.longitude),
            priority: 3
          });
        });
      }
    } catch {
      // 무시
    }
  }

  const filtered = [];
  results.forEach((r) => {
    if (r.lat < 32.5 || r.lat > 39.2 || r.lon < 124.0 || r.lon > 132.2) return;
    const distKm = haversineKm(focus.lat, focus.lon, r.lat, r.lon);
    const dup = filtered.some(
      (u) => u.name === r.name && Math.hypot(u.lat - r.lat, u.lon - r.lon) < 0.002
    );
    if (!dup) filtered.push({ ...r, distKm });
  });

  filtered.sort((a, b) => {
    const aExact = a.name === cleanQ ? 0 : 1;
    const bExact = b.name === cleanQ ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    if (nearbyRule && a.priority !== b.priority) return a.priority - b.priority;
    return a.distKm - b.distKm;
  });

  if (filtered.length === 0) {
    els.searchResultsBox.innerHTML = `<div class="search-result-item">검색 결과가 없습니다. 도로명 주소(예: 테헤란로 152), 가게명(예: 스타벅스), 또는 "근처 편의점"처럼 입력해 보세요.</div>`;
    return;
  }

  els.searchResultsBox.innerHTML = "";
  filtered.slice(0, 8).forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "search-result-item";
    btn.innerHTML = `
      <div class="search-result-top">
        <strong>${item.category} ${item.name}</strong>
        <span class="search-result-meta">${formatDistanceLabel(item.distKm)}</span>
      </div>
      <span class="search-result-sub">${item.sub}</span>
    `;
    btn.addEventListener("click", () => {
      selectUserLocation(item.lat, item.lon, item.name, true);
      els.searchResultsBox.classList.add("hidden");
      els.addressInput.value = item.name;
    });
    els.searchResultsBox.appendChild(btn);
  });
}

let pickWeatherAbort = null;
let reverseGeoAbort = null;

function findNearestStation(lat, lon) {
  if (!koreaMap || !koreaMap.stations.length) return null;
  let nearest = koreaMap.stations[0];
  let bestD = Infinity;
  for (let i = 0; i < koreaMap.stations.length; i++) {
    const st = koreaMap.stations[i];
    const d = (st.lat - lat) ** 2 + (st.lon - lon) ** 2;
    if (d < bestD) {
      bestD = d;
      nearest = st;
    }
  }
  return nearest;
}

function applyResolvedLocationName(name) {
  if (!koreaMap || !name) return;
  koreaMap.updateUserLocationName(name);
  els.userLocBadge.textContent = `내 위치: ${name}`;
  if (koreaMap.selectedStationId === "user") {
    els.hudRegionName.textContent = name;
  }
}

async function fetchSinglePointLiveWeather(lat, lon) {
  if (pickWeatherAbort) pickWeatherAbort.abort();
  pickWeatherAbort = new AbortController();
  const { signal } = pickWeatherAbort;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,rain,snowfall,weather_code`;
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return;
    const raw = await res.json();
    const parsed = parseOpenMeteoCurrent(raw?.current);
    if (signal.aborted || !koreaMap) return;

    koreaMap.updateStationWeather([{ id: "user", ...parsed }]);
    if (koreaMap.selectedStationId === "user") {
      updateMapRiskHud(koreaMap.userLocation, false);
      if (state.forecastOpen) fetchRegional7DayForecast(koreaMap.userLocation);
      if (koreaMap.activePopup) {
        koreaMap._openStationPopup(koreaMap.userLocation);
      }
    }
  } catch {
    // 취소 또는 일시적 네트워크 오류 시 가까운 거점 추정값 유지
  }
}

async function reverseGeocodeKorean(lat, lon) {
  if (reverseGeoAbort) reverseGeoAbort.abort();
  reverseGeoAbort = new AbortController();
  const { signal } = reverseGeoAbort;

  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&zoom=18&addressdetails=1&accept-language=ko`;
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return;
    const data = await res.json();
    if (signal.aborted) return;

    const a = data.address || {};
    const poi = data.name || a.amenity || a.shop || a.building || a.tourism || a.leisure;
    const road = [a.road, a.house_number].filter(Boolean).join(" ");
    const area = a.neighbourhood || a.quarter || a.suburb || a.town || a.village || a.city_district || a.city || a.county;

    const resolved = poi && area && !poi.includes(area)
      ? `${area} · ${poi}`
      : poi || (area && road ? `${area} ${road}` : road || area);

    if (resolved) {
      applyResolvedLocationName(resolved);
    }
  } catch {
    // 취소 또는 실패 시 기존 좌표 라벨 유지
  }
}

function selectUserLocation(lat, lon, label, flyInto3D = true, resolvePlaceName = false) {
  if (!koreaMap) return;
  if (pickWeatherAbort) {
    pickWeatherAbort.abort();
    pickWeatherAbort = null;
  }
  if (reverseGeoAbort) {
    reverseGeoAbort.abort();
    reverseGeoAbort = null;
  }

  // 먼저 가장 가까운 거점 기상으로 0ms 즉시 초기값 반영
  const nearest = findNearestStation(lat, lon);
  if (nearest) {
    koreaMap.userLocation.weather = nearest.weather;
    koreaMap.userLocation.intensity = nearest.intensity;
    koreaMap.userLocation.temperature = nearest.temperature;
  }

  koreaMap.setUserLocation(lat, lon, label, true, flyInto3D);
  els.userLocBadge.textContent = `내 위치: ${label}`;

  updateMapRiskHud(koreaMap.userLocation, false);
  koreaMap._openStationPopup(koreaMap.userLocation);

  if (state.forecastOpen) {
    fetchRegional7DayForecast(koreaMap.userLocation);
  }

  if (state.mapMode === "live") {
    fetchSinglePointLiveWeather(lat, lon);
  }

  if (resolvePlaceName) {
    reverseGeocodeKorean(lat, lon);
  }
}

function requestUserGPS() {
  if (!navigator.geolocation) {
    els.mapOverlayStatus.textContent = "이 브라우저는 GPS 위치 기능을 지원하지 않습니다. 상단 검색을 이용해 주세요.";
    return;
  }

  els.mapOverlayStatus.textContent = "현재 GPS 위치를 확인하는 중...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      if (lat >= 32.8 && lat <= 39.0 && lon >= 124.5 && lon <= 132.0) {
        selectUserLocation(lat, lon, "현재 위치(GPS)", true, true);
      } else {
        els.mapOverlayStatus.textContent = `감지된 위치(${lat.toFixed(2)}, ${lon.toFixed(2)})가 한반도 범위 밖입니다. 주소 검색을 이용해 주세요.`;
      }
    },
    () => {
      els.mapOverlayStatus.textContent = "위치 권한이 거부되었거나 차단되었습니다. 상단 검색창에 주소나 가게 이름을 입력해 주세요.";
    },
    { enableHighAccuracy: false, timeout: 7000 }
  );
}

function setForecastOpen(open) {
  if (open && state.globalRainActive) closeGlobalRainMode();
  state.forecastOpen = open;
  els.forecastDrawer.classList.toggle("hidden", !open);
  els.forecastToggleBtn.classList.toggle("open", open);
  document.body.classList.toggle("forecast-open", open);
  if (open) {
    resizeForecastChart();
    fetchRegional7DayForecast(getActiveStation());
  }
  scheduleLoop();
}

function bindEvents() {
  els.addressSearchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    searchAddress(els.addressInput.value);
  });

  document.addEventListener("click", (e) => {
    if (!els.searchResultsBox.contains(e.target) && !els.addressSearchForm.contains(e.target)) {
      els.searchResultsBox.classList.add("hidden");
    }
  });

  els.geoBtn.addEventListener("click", requestUserGPS);
  els.liveNationalBtn.addEventListener("click", () => applyNationalTestMode("live"));
  els.globalRainBtn.addEventListener("click", toggleGlobalRainMode);
  els.forecastToggleBtn.addEventListener("click", () => setForecastOpen(!state.forecastOpen));
  els.hudOpenForecastBtn.addEventListener("click", () => setForecastOpen(true));
  els.forecastCloseBtn.addEventListener("click", () => setForecastOpen(false));

  els.overviewBtn.addEventListener("click", () => {
    if (koreaMap) koreaMap.resetView();
  });
  els.zoom3dBtn.addEventListener("click", () => {
    if (koreaMap) koreaMap.zoomTo3DBuildings();
  });
  els.tiltToggleBtn.addEventListener("click", () => {
    if (koreaMap) koreaMap.toggleTilt();
  });

  els.pickLocationToggle.addEventListener("change", () => {
    if (koreaMap) koreaMap.setPickLocationMode(els.pickLocationToggle.checked);
  });

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyNationalTestMode(btn.dataset.mapmode));
  });

  els.forecastTimeline.addEventListener("input", () => {
    state.selectedForecastIdx = Number(els.forecastTimeline.value);
    renderSelectedForecastHour();
  });

  // 그래프의 시간대를 눌러 해당 시각 예보를 선택
  els.weeklyChartCanvas.addEventListener("click", (e) => {
    if (!state.hourlyForecast.length) return;
    const rect = els.weeklyChartCanvas.getBoundingClientRect();
    const padL = 42;
    const padR = 38;
    const plotW = rect.width - padL - padR;
    const x = e.clientX - rect.left - padL;
    if (plotW <= 0 || x < 0 || x > plotW) return;
    state.selectedForecastIdx = Math.min(
      state.hourlyForecast.length - 1,
      Math.round((x / plotW) * (state.hourlyForecast.length - 1))
    );
    renderSelectedForecastHour();
  });
}

let lastTime = performance.now();
let loopRafId = 0;

function shouldAnimate() {
  const hasWeatherFx = state.activeWeather !== "clear" && state.activeIntensity > 0 && !state.globalRainActive;
  return hasWeatherFx;
}

function scheduleLoop() {
  if (shouldAnimate()) {
    if (!loopRafId) {
      lastTime = performance.now();
      loopRafId = requestAnimationFrame(loop);
    }
  } else if (koreaMap) {
    // 비/눈이 멈췄을 때 빈 fxCanvas를 즉시 숨김 처리
    koreaMap.render(0, state.activeWeather, state.activeIntensity, 1);
  }
}

function loop(now) {
  loopRafId = 0;
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (koreaMap) {
    koreaMap.render(dt, state.activeWeather, state.activeIntensity, 1);
  }

  if (shouldAnimate()) {
    loopRafId = requestAnimationFrame(loop);
  }
}

(async function init() {
  loadScenarioPresets();

  koreaMap = new window.Korea3DMap(els.mapContainer, els.mapWeatherFx, {
    onMapReady: () => {
      koreaMap.setPickLocationMode(els.pickLocationToggle.checked);
      fetchNationalLiveWeather();
    },
    onMapStatus: (msg) => {
      els.mapOverlayStatus.textContent = msg;
    },
    onGlobalRainFrame: (timestamp) => {
      if (state.globalRainActive) {
        els.globalRainUpdated.textContent = formatRainViewerTime(timestamp);
      }
    },
    onGlobalRainError: (error) => {
      els.globalRainUpdated.textContent = `레이더 갱신 실패 · 이전 자료 유지 (${error.message})`;
    },
    onSelectStation: (station) => {
      updateMapRiskHud(station);
      if (state.forecastOpen) {
        fetchRegional7DayForecast(station);
      }
    },
    onPickLocation: (lat, lon, featureName) => {
      const initialLabel = featureName || `선택 지점 (${lat.toFixed(3)}, ${lon.toFixed(3)})`;
      selectUserLocation(lat, lon, initialLabel, false, !featureName);
    }
  });
  await koreaMap.init();

  bindEvents();
  scheduleLoop();
})();
