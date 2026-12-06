// 대한민국 3D 실시간 강수·침수 위험 지도 + 시뮬레이션 에디터 + 7일 과거/예측 컨트롤러

const FALLBACK_SCENARIOS = {
  "heavy-rain": {
    label: "🌊 집중호우 테스트 — 수도권·남해안 빨강(침수 심각) / 중부 파랑(주의) / 강원·제주 초록(안전)",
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
    label: "🌀 태풍 북상 테스트 — 제주·남부 빨강(침수 매우 위험) / 충청 파랑(주의) / 수도권 초록(안전)",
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
    label: "❄️ 한파 대설 테스트 — 충남·전북·강원 영동 빨강(대설·결빙 위험) / 영남 초록(안전)",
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

const MAX_SIM_HOURS = 7 * 24;

const state = {
  mapMode: "live",
  globalRainActive: false,
  activeWeather: "clear",
  activeIntensity: 0,

  // 시뮬레이션 에디터 상태
  drawerOpen: false,
  simPlaying: false,
  simSpeed: 1,
  simClog: 20,
  simElapsedHours: 0,
  simCumRain: 0,
  simSnowCm: 0,
  simWaterCm: 0,

  // 7일 과거 + 7일 예측 데이터
  weeklyData: [],
  selectedBarIdx: -1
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
  simToggleBtn: document.getElementById("simToggleBtn"),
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
  hudOpenSimBtn: document.getElementById("hudOpenSimBtn"),
  typhoonLegend: document.getElementById("typhoonLegend"),

  // 시뮬레이션 에디터 DOM
  simDrawer: document.getElementById("simDrawer"),
  simCloseBtn: document.getElementById("simCloseBtn"),
  simTargetLabel: document.getElementById("simTargetLabel"),
  studioSelectedRegion: document.getElementById("studioSelectedRegion"),
  studioTyphoonItem: document.getElementById("studioTyphoonItem"),
  restoreLiveBtn: document.getElementById("restoreLiveBtn"),
  simIntensity: document.getElementById("simIntensity"),
  simIntensityVal: document.getElementById("simIntensityVal"),
  simTemp: document.getElementById("simTemp"),
  simTempVal: document.getElementById("simTempVal"),
  simClog: document.getElementById("simClog"),
  simClogVal: document.getElementById("simClogVal"),
  simElapsedLabel: document.getElementById("simElapsedLabel"),
  simPlayBtn: document.getElementById("simPlayBtn"),
  simResetTimeBtn: document.getElementById("simResetTimeBtn"),
  simTimeline: document.getElementById("simTimeline"),
  simTimelineValue: document.getElementById("simTimelineValue"),
  simCumRain: document.getElementById("simCumRain"),
  simSnowCm: document.getElementById("simSnowCm"),
  simWaterCm: document.getElementById("simWaterCm"),

  forecastRegionTag: document.getElementById("forecastRegionTag"),
  forecastSummary: document.getElementById("forecastSummary"),
  weeklyChartCanvas: document.getElementById("weeklyChartCanvas"),
  forecastDayDetail: document.getElementById("forecastDayDetail")
};

const weeklyCtx = els.weeklyChartCanvas.getContext("2d");
const forecastCache = new Map();
let scenarioPresets = FALLBACK_SCENARIOS;
let koreaMap = null;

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

function syncEditorFromStation(station, activeInputEl = null) {
  if (!station) return;
  const targetText = `적용 지역: 📍 ${station.name}`;
  if (els.simTargetLabel.textContent !== targetText) {
    els.simTargetLabel.textContent = targetText;
  }
  const treeText = `📍 선택 지역 · ${station.name}`;
  if (els.studioSelectedRegion.textContent !== treeText) {
    els.studioSelectedRegion.textContent = treeText;
  }

  const roundedInt = Math.round(station.intensity);
  const roundedTemp = Math.round(station.temperature);
  if (activeInputEl !== els.simIntensity) {
    els.simIntensity.value = roundedInt;
  }
  els.simIntensityVal.textContent = `${roundedInt} mm/h`;
  if (activeInputEl !== els.simTemp) {
    els.simTemp.value = roundedTemp;
  }
  els.simTempVal.textContent = `${roundedTemp} °C`;
  if (activeInputEl !== els.simClog) {
    els.simClog.value = state.simClog;
  }
  els.simClogVal.textContent = `${state.simClog}%`;

  document.querySelectorAll(".seg-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.simweather === station.weather);
  });
}

let lastNationalAlertText = "";

function updateMapRiskHud(station, includeNational = true) {
  if (!station) return;
  // 누적 수위까지 반영한 유효 침수 강도 산정
  const effectiveIntensity = Math.max(station.intensity, state.simWaterCm * 1.4);
  const risk = window.Korea3DMap.assessFloodRisk(
    station.weather,
    effectiveIntensity,
    station.temperature
  );

  state.activeWeather = station.weather;
  state.activeIntensity = station.intensity;

  const wLabel = station.weather === "snow" ? "❄️ 눈" : station.weather === "rain" ? "🌧️ 비" : "☀️ 맑음";
  const nextRegion = `📍 ${station.name}`;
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
  const nextAdv =
    state.simWaterCm > 5
      ? `${risk.advisory} (시뮬레이션 예상 수위 ${state.simWaterCm.toFixed(1)}cm)`
      : risk.advisory;
  if (els.hudAdvisory.textContent !== nextAdv) {
    els.hudAdvisory.textContent = nextAdv;
  }

  if (includeNational && koreaMap) {
    const dangerList = koreaMap.stations
      .filter((s) => s.intensity >= 15)
      .sort((a, b) => b.intensity - a.intensity)
      .slice(0, 3);

    const nextNationalText =
      dangerList.length > 0
        ? `⚠️ 주요 위험: ${dangerList
            .map((s) => {
              const r = window.Korea3DMap.assessFloodRisk(s.weather, s.intensity, s.temperature);
              return `${s.name} ${Math.round(s.intensity)}mm(${r.shortLabel})`;
            })
            .join(", ")}`
        : "✅ 전국 17개 주요 거점 침수 안전";

    if (lastNationalAlertText !== nextNationalText) {
      lastNationalAlertText = nextNationalText;
      els.hudNationalAlert.textContent = nextNationalText;
    }
  }

  scheduleLoop();
}

function applyEditorChangeToMap(weather, intensity, temperature, activeInputEl = null) {
  const st = getActiveStation();
  if (!st || !koreaMap) return;

  koreaMap.updateStationWeather([
    {
      id: koreaMap.selectedStationId || "user",
      weather,
      intensity,
      temperature
    }
  ]);

  const updated = getActiveStation();
  updateMapRiskHud(updated, true);
  syncEditorFromStation(updated, activeInputEl);
}

function advanceSimulation(simHoursDt, st) {
  const activeInt = st.weather === "clear" ? 0 : st.intensity;
  const isFreezing = st.temperature <= 0;

  let rainInflow = 0;
  if (st.weather === "rain") {
    rainInflow = activeInt;
    state.simCumRain += activeInt * simHoursDt;
  } else if (st.weather === "snow") {
    state.simCumRain += activeInt * 0.7 * simHoursDt;
    if (isFreezing) {
      // 눈 쌓임 (시간당 강설 강도에 비례해 적설량 증가)
      state.simSnowCm = Math.min(150, state.simSnowCm + activeInt * 0.22 * simHoursDt);
    } else {
      rainInflow = activeInt * 0.75;
    }
  }

  // 영상 기온 시 눈 녹음(융설수)
  let meltInflow = 0;
  if (state.simSnowCm > 0 && st.temperature > 0) {
    meltInflow = Math.min(90, st.temperature * 2.5 + rainInflow * 0.3);
    const snowDrop = meltInflow * 0.12 * simHoursDt;
    state.simSnowCm = Math.max(0, state.simSnowCm - snowDrop);
  }

  // 도시 배수량 (기본 35mm/h에서 막힘 비율만큼 감소)
  const drainCapacity = 38 * (1 - state.simClog / 100);
  const netRate = rainInflow + meltInflow - drainCapacity;
  state.simWaterCm = Math.max(0, Math.min(180, state.simWaterCm + netRate * 0.45 * simHoursDt));
}

function updateSimulationReadout() {
  const totalMins = Math.floor(state.simElapsedHours * 60);
  const days = Math.floor(totalMins / (24 * 60));
  const minsInDay = totalMins % (24 * 60);
  const hh = String(Math.floor(minsInDay / 60)).padStart(2, "0");
  const mm = String(minsInDay % 60).padStart(2, "0");
  const elapsed = `${days > 0 ? `${days}일 ` : ""}${hh}h ${mm}m`;
  els.simElapsedLabel.textContent = `경과 ${elapsed}`;
  els.simTimeline.value = String(Math.floor(state.simElapsedHours));
  els.simTimelineValue.textContent = `${days}일 후 · ${hh}:${mm}`;
  els.simCumRain.textContent = `${state.simCumRain.toFixed(1)} mm`;
  els.simSnowCm.textContent = `${state.simSnowCm.toFixed(1)} cm`;
  els.simWaterCm.textContent = `${state.simWaterCm.toFixed(1)} cm`;
}

function seekSimulation(hours) {
  const targetHours = Math.max(0, Math.min(MAX_SIM_HOURS, hours));
  const st = getActiveStation();
  state.simElapsedHours = 0;
  state.simCumRain = 0;
  state.simSnowCm = 0;
  state.simWaterCm = 0;

  if (st) {
    let remainingHours = targetHours;
    while (remainingHours > 0) {
      const stepHours = Math.min(0.25, remainingHours);
      advanceSimulation(stepHours, st);
      remainingHours -= stepHours;
    }
  }

  state.simElapsedHours = targetHours;
  updateSimulationReadout();
  if (state.drawerOpen) updateMapRiskHud(st);
}

let simDomAcc = 0;

// 시간 흐름 & 배속에 따른 실시간 강수·적설·침수 수위 시뮬레이션
function stepSimulation(dt) {
  const st = getActiveStation();
  if (!st || !state.simPlaying) return;

  const remainingHours = MAX_SIM_HOURS - state.simElapsedHours;
  const simHoursDt = Math.min(dt * 0.25 * state.simSpeed, remainingHours);
  if (simHoursDt <= 0) {
    state.simPlaying = false;
    els.simPlayBtn.textContent = "▶ 재생";
    updateSimulationReadout();
    if (state.drawerOpen) updateMapRiskHud(st, false);
    return;
  }

  state.simElapsedHours += simHoursDt;
  advanceSimulation(simHoursDt, st);

  simDomAcc += dt;
  const finished = state.simElapsedHours >= MAX_SIM_HOURS;
  if (finished) {
    state.simPlaying = false;
    els.simPlayBtn.textContent = "▶ 재생";
  }

  if (finished || simDomAcc >= 0.12) {
    simDomAcc = 0;
    updateSimulationReadout();
    if (state.drawerOpen) updateMapRiskHud(st, false);
  }
}

function resetSimTimeline() {
  seekSimulation(0);
}

// 선택한 지역의 지난 7일 + 향후 7일 강수/예측 데이터 조회
async function fetchRegional7DayForecast(station) {
  if (!station) return;
  const key = `${station.lat.toFixed(2)},${station.lon.toFixed(2)}`;
  els.forecastRegionTag.textContent = `${station.name} 조회 중...`;

  if (forecastCache.has(key)) {
    renderWeeklyForecast(station.name, forecastCache.get(key));
    return;
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${station.lat.toFixed(4)}&longitude=${station.lon.toFixed(4)}&past_days=7&forecast_days=8&daily=weather_code,precipitation_sum,rain_sum,snowfall_sum,temperature_2m_max,temperature_2m_min&timezone=Asia%2FSeoul`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("API 오류");
    const data = await res.json();
    const d = data.daily;
    if (!d || !d.time) throw new Error("데이터 없음");

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    const rows = d.time.map((dateStr, i) => ({
      date: dateStr,
      shortDate: dateStr.slice(5).replace("-", "/"),
      precip: Number(d.precipitation_sum[i] ?? 0),
      rain: Number(d.rain_sum[i] ?? 0),
      snow: Number(d.snowfall_sum[i] ?? 0),
      tMax: Number(d.temperature_2m_max[i] ?? 15),
      tMin: Number(d.temperature_2m_min[i] ?? 8),
      code: Number(d.weather_code[i] ?? 0),
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr
    }));

    forecastCache.set(key, rows);
    renderWeeklyForecast(station.name, rows);
  } catch {
    els.forecastRegionTag.textContent = "조회 실패";
    els.forecastSummary.textContent = "7일 강수·예측 데이터를 불러오지 못했습니다. 네트워크를 확인해 주세요.";
  }
}

function renderWeeklyForecast(regionName, rows) {
  state.weeklyData = rows;
  state.selectedBarIdx = rows.findIndex((r) => r.isToday);

  const pastRows = rows.filter((r) => !r.isToday && !r.isFuture);
  const futureRows = rows.filter((r) => r.isToday || r.isFuture);
  const pastSum = pastRows.reduce((acc, r) => acc + r.precip, 0);
  const futureSum = futureRows.reduce((acc, r) => acc + r.precip, 0);

  let peak = rows[0];
  rows.forEach((r) => {
    if (r.precip > peak.precip) peak = r;
  });

  els.forecastRegionTag.textContent = `${regionName} (${rows.length}일)`;
  els.forecastSummary.innerHTML =
    `지난 7일 합계 <b>${pastSum.toFixed(1)}mm</b> · 향후 7일 예측 <b>${futureSum.toFixed(1)}mm</b><br>` +
    `최대 강수일: <b>${peak.shortDate}</b> (${peak.precip.toFixed(1)}mm)`;

  drawWeeklyChart();
  if (state.selectedBarIdx >= 0) {
    showDayDetail(state.selectedBarIdx, false);
  }
}

function drawWeeklyChart() {
  const rows = state.weeklyData;
  const w = els.weeklyChartCanvas.width;
  const h = els.weeklyChartCanvas.height;
  weeklyCtx.clearRect(0, 0, w, h);

  if (!rows.length) return;

  const padL = 28;
  const padR = 10;
  const padT = 18;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxPrecip = Math.max(25, ...rows.map((r) => r.precip));

  // 가로 기준선
  weeklyCtx.strokeStyle = "#1e293b";
  weeklyCtx.lineWidth = 1;
  [0.5, 1].forEach((ratio) => {
    const y = padT + plotH * (1 - ratio);
    weeklyCtx.beginPath();
    weeklyCtx.moveTo(padL, y);
    weeklyCtx.lineTo(w - padR, y);
    weeklyCtx.stroke();

    weeklyCtx.fillStyle = "#64748b";
    weeklyCtx.font = "9px sans-serif";
    weeklyCtx.textAlign = "right";
    weeklyCtx.fillText(`${Math.round(maxPrecip * ratio)}`, padL - 4, y + 3);
  });

  const barStep = plotW / rows.length;
  const barW = Math.max(8, barStep * 0.64);

  rows.forEach((r, idx) => {
    const x = padL + idx * barStep + (barStep - barW) / 2;
    const barH = Math.max(3, (r.precip / maxPrecip) * plotH);
    const y = padT + plotH - barH;

    // 오늘 구분선
    if (r.isToday) {
      weeklyCtx.strokeStyle = "rgba(250, 204, 21, 0.55)";
      weeklyCtx.setLineDash([3, 3]);
      weeklyCtx.beginPath();
      weeklyCtx.moveTo(x - 2, padT - 4);
      weeklyCtx.lineTo(x - 2, padT + plotH);
      weeklyCtx.stroke();
      weeklyCtx.setLineDash([]);
    }

    // 일 강수량 -> 초록/파랑/빨강 위험색
    const riskT = r.precip <= 2 ? 0 : r.precip <= 20 ? (r.precip / 20) * 0.5 : Math.min(1, 0.5 + (r.precip - 20) / 50);
    weeklyCtx.fillStyle = window.Korea3DMap.riskToColor(riskT, r.isFuture || r.isToday ? 0.95 : 0.55);
    weeklyCtx.beginPath();
    if (typeof weeklyCtx.roundRect === "function") {
      weeklyCtx.roundRect(x, y, barW, barH, [3, 3, 0, 0]);
    } else {
      weeklyCtx.rect(x, y, barW, barH);
    }
    weeklyCtx.fill();

    if (idx === state.selectedBarIdx) {
      weeklyCtx.strokeStyle = "#facc15";
      weeklyCtx.lineWidth = 1.6;
      weeklyCtx.strokeRect(x - 1, y - 1, barW + 2, barH + 2);
    }

    // 날짜 라벨 (간격 조절)
    if (idx === 0 || r.isToday || idx === rows.length - 1 || idx % 3 === 0) {
      weeklyCtx.fillStyle = r.isToday ? "#facc15" : "#94a3b8";
      weeklyCtx.font = r.isToday ? "bold 9px sans-serif" : "9px sans-serif";
      weeklyCtx.textAlign = "center";
      weeklyCtx.fillText(r.isToday ? "오늘" : r.shortDate, x + barW / 2, h - 8);
    }
  });

  // 상단 과거/예측 라벨
  weeklyCtx.font = "9px sans-serif";
  weeklyCtx.fillStyle = "#94a3b8";
  weeklyCtx.textAlign = "left";
  weeklyCtx.fillText("◀ 지난 7일", padL, 11);
  weeklyCtx.fillStyle = "#7dd3fc";
  weeklyCtx.textAlign = "right";
  weeklyCtx.fillText("향후 7일 예측 ▶", w - padR, 11);
}

function showDayDetail(idx, applyToSim = false) {
  const r = state.weeklyData[idx];
  if (!r) return;
  state.selectedBarIdx = idx;
  drawWeeklyChart();

  const dayType = r.isToday ? "오늘" : r.isFuture ? "예측" : "실측";
  const avgTemp = Math.round((r.tMax + r.tMin) / 2);
  // 일 강수량을 시간당 체감 강도로 환산 (예: 일 60mm -> 집중 시 25~60mm/h 수준 반영)
  const simWeather = r.snow > 0.5 ? "snow" : r.precip > 0.5 ? "rain" : "clear";
  const estIntensity = Math.min(110, Math.round(r.precip * 1.15));
  const risk = window.Korea3DMap.assessFloodRisk(simWeather, estIntensity, avgTemp);

  els.forecastDayDetail.innerHTML =
    `<b>${r.date} (${dayType})</b> · 일 강수 <b>${r.precip.toFixed(1)}mm</b> (적설 ${r.snow.toFixed(1)}cm) · ` +
    `${Math.round(r.tMin)}~${Math.round(r.tMax)}°C · 예상: <b>${risk.badgeLabel}</b>` +
    (applyToSim ? " — <i>에디터에 적용됨!</i>" : " (클릭 시 에디터 반영)");

  if (applyToSim) {
    applyEditorChangeToMap(simWeather, estIntensity, avgTemp);
  }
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
  els.mapOverlayStatus.textContent = "📡 전국 17개 거점 + 내 위치 실시간 기상 불러오는 중...";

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
        ? `📡 실시간 전국 실황 반영 완료 (최대 강수 ${Math.round(maxRain)} mm/h)`
        : "📡 실시간 전국 실황 반영 완료 (현재 전국 안전 · 🧪 시뮬레이션으로 가상 호우 체험 가능)";

    const activeNode = getActiveStation();
    updateMapRiskHud(activeNode);
    syncEditorFromStation(activeNode);
    fetchRegional7DayForecast(activeNode);
  } catch {
    els.mapOverlayStatus.textContent = "⚠️ 기상 API 연결에 실패했습니다. 테스트 모드나 시뮬레이션을 이용해 보세요.";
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
    els.studioTyphoonItem.classList.add("hidden");
    fetchNationalLiveWeather();
    return;
  }

  els.liveNationalBtn.classList.remove("synced");
  const cfg = scenarioPresets[mode] || FALLBACK_SCENARIOS[mode];
  if (!cfg) return;
  const isTyphoonScenario = mode === "typhoon";
  koreaMap.setTyphoonVisible(isTyphoonScenario);
  els.typhoonLegend.classList.toggle("hidden", !isTyphoonScenario);
  els.studioTyphoonItem.classList.toggle("hidden", !isTyphoonScenario);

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
  syncEditorFromStation(activeNode);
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
  els.globalRainBtn.textContent = "🌍 전 세계 강수 레이더";
  els.globalRainLegend.classList.add("hidden");
  els.mapOverlayStatus.classList.remove("hidden");
  const showTyphoon = state.mapMode === "typhoon";
  els.typhoonLegend.classList.toggle("hidden", !showTyphoon);
  els.studioTyphoonItem.classList.toggle("hidden", !showTyphoon);
  if (koreaMap) {
    koreaMap.setGlobalRainVisible(false).catch((error) => {
      els.mapOverlayStatus.textContent = `⚠️ 한국 지도 모드로 돌아오지 못했습니다: ${error.message}`;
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
  els.globalRainBtn.textContent = "🇰🇷 한국 지도 보기";
  els.globalRainLegend.classList.remove("hidden");
  els.globalRainUpdated.textContent = "최신 레이더 자료를 불러오는 중...";
  els.typhoonLegend.classList.add("hidden");
  els.studioTyphoonItem.classList.add("hidden");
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
    els.globalRainBtn.textContent = "🌍 전 세계 강수 레이더";
    els.globalRainLegend.classList.add("hidden");
    els.mapOverlayStatus.classList.remove("hidden");
    els.mapOverlayStatus.textContent = `⚠️ 전 세계 강수 레이더를 불러오지 못했습니다: ${error.message}`;
    const showTyphoon = state.mapMode === "typhoon";
    els.typhoonLegend.classList.toggle("hidden", !showTyphoon);
    els.studioTyphoonItem.classList.toggle("hidden", !showTyphoon);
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
  if (val === "cafe") return "☕ 카페";
  if (val === "restaurant" || val === "fast_food") return "🍽️ 음식점";
  if (val === "convenience" || val === "supermarket" || key === "shop") return "🏪 가게/매장";
  if (val === "pharmacy" || val === "hospital" || val === "clinic") return "🏥 병원/약국";
  if (val === "station" || val === "subway_entrance" || val === "bus_stop") return "🚇 역/정류장";
  if (val === "school" || val === "university") return "🏫 학교";
  if (val === "parking") return "🅿️ 주차장";
  if (val === "house" || val === "street" || val === "residential" || key === "highway") return "🏠 도로/주소";
  return "📍 장소";
}

function detectNearbyCategoryFilter(q) {
  const cleaned = q.replace(/(근처|주변|가까운|내\s*주변)/g, "").trim();
  const rules = [
    { re: /^(카페|커피|커피숍)$/, filter: '["amenity"="cafe"]', label: "☕ 카페" },
    { re: /^(편의점)$/, filter: '["shop"="convenience"]', label: "🏪 편의점" },
    { re: /^(약국)$/, filter: '["amenity"="pharmacy"]', label: "🏥 약국" },
    { re: /^(병원|의원)$/, filter: '["amenity"~"hospital|clinic"]', label: "🏥 병원" },
    { re: /^(식당|음식점|맛집|밥집)$/, filter: '["amenity"~"restaurant|fast_food"]', label: "🍽️ 음식점" },
    { re: /^(마트|슈퍼|슈퍼마켓)$/, filter: '["shop"="supermarket"]', label: "🏪 마트" },
    { re: /^(지하철|지하철역|전철역|역)$/, filter: '["railway"="station"]', label: "🚇 역" },
    { re: /^(주차장)$/, filter: '["amenity"="parking"]', label: "🅿️ 주차장" }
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

  els.searchResultsBox.innerHTML = `<div class="search-result-item">🔍 "${rawQ}" 주소 및 주변 장소를 찾는 중...</div>`;
  els.searchResultsBox.classList.remove("hidden");

  const results = [];
  const nearbyRule = detectNearbyCategoryFilter(rawQ);

  if (koreaMap) {
    koreaMap.stations.forEach((st) => {
      if (st.name.includes(cleanQ) || cleanQ.includes(st.name)) {
        results.push({
          name: st.name,
          category: "🏙️ 주요 도시",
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
            category: "📍 지역",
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
  els.userLocBadge.textContent = `📍 내 위치: ${name}`;
  if (koreaMap.selectedStationId === "user") {
    els.hudRegionName.textContent = `📍 ${name}`;
    els.simTargetLabel.textContent = `적용 지역: 📍 ${name}`;
    els.studioSelectedRegion.textContent = `📍 선택 지역 · ${name}`;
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
      syncEditorFromStation(koreaMap.userLocation);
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
  els.userLocBadge.textContent = `📍 내 위치: ${label}`;
  resetSimTimeline();

  updateMapRiskHud(koreaMap.userLocation, false);
  syncEditorFromStation(koreaMap.userLocation);
  koreaMap._openStationPopup(koreaMap.userLocation);

  if (state.drawerOpen) {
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
    els.mapOverlayStatus.textContent = "⚠️ 이 브라우저는 GPS 위치 기능을 지원하지 않습니다. 상단 검색을 이용해 주세요.";
    return;
  }

  els.mapOverlayStatus.textContent = "📍 현재 GPS 위치를 확인하는 중...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      if (lat >= 32.8 && lat <= 39.0 && lon >= 124.5 && lon <= 132.0) {
        selectUserLocation(lat, lon, "현재 위치(GPS)", true, true);
      } else {
        els.mapOverlayStatus.textContent = `📍 감지된 위치(${lat.toFixed(2)}, ${lon.toFixed(2)})가 한반도 범위 밖입니다. 주소 검색을 이용해 주세요.`;
      }
    },
    () => {
      els.mapOverlayStatus.textContent = "⚠️ 위치 권한이 거부되었거나 차단되었습니다. 상단 검색창에 주소나 가게 이름을 입력해 주세요.";
    },
    { enableHighAccuracy: false, timeout: 7000 }
  );
}

function setDrawerOpen(open) {
  if (open && state.globalRainActive) closeGlobalRainMode();
  state.drawerOpen = open;
  els.simDrawer.classList.toggle("hidden", !open);
  els.simToggleBtn.classList.toggle("open", open);
  document.body.classList.toggle("sim-open", open);
  if (open) {
    const active = getActiveStation();
    syncEditorFromStation(active);
    fetchRegional7DayForecast(active);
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
  els.simToggleBtn.addEventListener("click", () => setDrawerOpen(!state.drawerOpen));
  els.hudOpenSimBtn.addEventListener("click", () => setDrawerOpen(true));
  els.simCloseBtn.addEventListener("click", () => setDrawerOpen(false));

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

  // 에디터 기상 조절 이벤트
  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const st = getActiveStation();
      if (!st) return;
      const nextWeather = btn.dataset.simweather;
      let nextTemp = Number(els.simTemp.value);
      let nextInt = Number(els.simIntensity.value);
      if (nextWeather === "snow" && nextTemp > 0) nextTemp = -3;
      if (nextWeather === "rain" && nextTemp < 0) nextTemp = 12;
      if (nextWeather !== "clear" && nextInt === 0) nextInt = 35;
      if (nextWeather === "clear") nextInt = 0;
      applyEditorChangeToMap(nextWeather, nextInt, nextTemp);
    });
  });

  els.simIntensity.addEventListener("input", () => {
    const st = getActiveStation();
    if (!st) return;
    const val = Number(els.simIntensity.value);
    const w = val === 0 ? "clear" : st.weather === "clear" ? "rain" : st.weather;
    applyEditorChangeToMap(w, val, Number(els.simTemp.value), els.simIntensity);
  });

  els.simTemp.addEventListener("input", () => {
    const st = getActiveStation();
    if (!st) return;
    applyEditorChangeToMap(st.weather, Number(els.simIntensity.value), Number(els.simTemp.value), els.simTemp);
  });

  els.simClog.addEventListener("input", () => {
    state.simClog = Number(els.simClog.value);
    els.simClogVal.textContent = `${state.simClog}%`;
  });

  els.restoreLiveBtn.addEventListener("click", () => {
    resetSimTimeline();
    applyNationalTestMode("live");
  });

  els.simPlayBtn.addEventListener("click", () => {
    if (!state.simPlaying && state.simElapsedHours >= MAX_SIM_HOURS) {
      resetSimTimeline();
    }
    state.simPlaying = !state.simPlaying;
    els.simPlayBtn.textContent = state.simPlaying ? "⏸ 정지" : "▶ 재생";
    scheduleLoop();
  });

  els.simResetTimeBtn.addEventListener("click", resetSimTimeline);
  els.simTimeline.addEventListener("input", () => {
    state.simPlaying = false;
    els.simPlayBtn.textContent = "▶ 재생";
    seekSimulation(Number(els.simTimeline.value));
    scheduleLoop();
  });

  document.querySelectorAll(".spd-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.simSpeed = Number(btn.dataset.speed);
      document.querySelectorAll(".spd-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // 7일 차트 막대 클릭 시 해당 날 예보를 에디터에 적용
  els.weeklyChartCanvas.addEventListener("click", (e) => {
    if (!state.weeklyData.length) return;
    const rect = els.weeklyChartCanvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * els.weeklyChartCanvas.width;
    const padL = 28;
    const padR = 10;
    const plotW = els.weeklyChartCanvas.width - padL - padR;
    const idx = Math.floor(((x - padL) / plotW) * state.weeklyData.length);
    if (idx >= 0 && idx < state.weeklyData.length) {
      showDayDetail(idx, true);
    }
  });
}

let lastTime = performance.now();
let loopRafId = 0;

function shouldAnimate() {
  const hasWeatherFx = state.activeWeather !== "clear" && state.activeIntensity > 0 && !state.globalRainActive;
  const hasSimPlayback = state.drawerOpen && state.simPlaying;
  return hasWeatherFx || hasSimPlayback;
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

  if (state.drawerOpen && state.simPlaying) {
    stepSimulation(dt);
  }
  if (koreaMap) {
    koreaMap.render(dt, state.activeWeather, state.activeIntensity, state.drawerOpen ? state.simSpeed : 1);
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
      resetSimTimeline();
      updateMapRiskHud(station);
      syncEditorFromStation(station);
      if (state.drawerOpen) {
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
  els.simPlayBtn.textContent = "▶ 재생";
  scheduleLoop();
})();
