// 대한민국 실제 3D 지도 (MapLibre GL JS + OpenFreeMap) + 초록/파랑/빨강 그라데이션 오버레이

const FALLBACK_KOREA_GEO = {
  bounds: { minLon: 125.7, maxLon: 129.8, minLat: 33.0, maxLat: 38.75 },
  mainland: [
    [126.18, 37.92], [126.52, 37.82], [126.85, 38.12], [127.28, 38.28], [127.78, 38.28],
    [128.32, 38.58], [128.48, 38.45], [128.65, 38.15], [128.88, 37.80], [129.15, 37.45],
    [129.38, 37.10], [129.42, 36.70], [129.38, 36.32], [129.55, 36.02], [129.46, 35.78],
    [129.44, 35.48], [129.26, 35.22], [129.05, 35.06], [128.72, 35.08], [128.48, 34.86],
    [128.12, 34.88], [127.82, 34.74], [127.45, 34.62], [127.15, 34.48], [126.78, 34.34],
    [126.42, 34.32], [126.25, 34.58], [126.35, 34.85], [126.28, 35.15], [126.42, 35.48],
    [126.52, 35.78], [126.58, 36.12], [126.50, 36.42], [126.28, 36.68], [126.14, 36.82],
    [126.45, 36.98], [126.68, 37.12], [126.55, 37.38], [126.38, 37.55], [126.22, 37.72]
  ],
  jeju: [
    [126.18, 33.32], [126.35, 33.48], [126.65, 33.54], [126.92, 33.48],
    [126.88, 33.30], [126.60, 33.22], [126.28, 33.24]
  ],
  cities: [
    { id: "seoul", name: "서울", lat: 37.5665, lon: 126.978 },
    { id: "incheon", name: "인천", lat: 37.4563, lon: 126.7052 },
    { id: "suwon", name: "수원", lat: 37.2636, lon: 127.0286 },
    { id: "chuncheon", name: "춘천", lat: 37.8813, lon: 127.7298 },
    { id: "gangneung", name: "강릉", lat: 37.7519, lon: 128.8761 },
    { id: "daejeon", name: "대전", lat: 36.3504, lon: 127.3845 },
    { id: "cheongju", name: "청주", lat: 36.6424, lon: 127.489 },
    { id: "jeonju", name: "전주", lat: 35.8242, lon: 127.148 },
    { id: "gwangju", name: "광주", lat: 35.1595, lon: 126.8526 },
    { id: "mokpo", name: "목포", lat: 34.8118, lon: 126.3922 },
    { id: "daegu", name: "대구", lat: 35.8714, lon: 128.6014 },
    { id: "andong", name: "안동", lat: 36.5684, lon: 128.7294 },
    { id: "pohang", name: "포항", lat: 36.019, lon: 129.3435 },
    { id: "ulsan", name: "울산", lat: 35.5384, lon: 129.3114 },
    { id: "busan", name: "부산", lat: 35.1796, lon: 129.0756 },
    { id: "jeju", name: "제주", lat: 33.4996, lon: 126.5312 }
  ]
};

class Korea3DMap {
  constructor(containerEl, fxCanvasEl, callbacks) {
    this.containerEl = containerEl;
    this.fxCanvas = fxCanvasEl;
    this.fxCtx = fxCanvasEl.getContext("2d");
    this.callbacks = callbacks || {};

    this.geo = FALLBACK_KOREA_GEO;
    this.map = null;
    this.mapReady = false;

    // 그라데이션 오버레이 범위 (대한민국 전역)
    this.gradBounds = {
      west: 125.5,
      east: 130.1,
      north: 38.85,
      south: 32.95
    };

    this.gradCanvas = document.createElement("canvas");
    this.gradCanvas.width = 230;
    this.gradCanvas.height = 330;
    this.gradCtx = this.gradCanvas.getContext("2d");

    this.stations = [];
    this.userLocation = {
      id: "user",
      name: "서울 (기본)",
      lat: 37.5665,
      lon: 126.978,
      weather: "clear",
      intensity: 0,
      temperature: 16
    };

    this.cityMarkers = new Map();
    this.userMarker = null;
    this.activePopup = null;
    this.selectedStationId = "user";
    this.pickLocationMode = false;

    this.fxParticles = [];
    this.fxPhase = 0;

    this._bindFxResize();
  }

  _bindFxResize() {
    const syncSize = () => {
      if (!this.fxCanvas) return;
      const w = this.fxCanvas.clientWidth || this.containerEl.clientWidth || 800;
      const h = this.fxCanvas.clientHeight || this.containerEl.clientHeight || 500;
      if (this.fxCanvas.width !== w || this.fxCanvas.height !== h) {
        this.fxCanvas.width = w;
        this.fxCanvas.height = h;
      }
    };

    syncSize();
    if (typeof ResizeObserver !== "undefined") {
      this._resizeObserver = new ResizeObserver(syncSize);
      this._resizeObserver.observe(this.containerEl);
    } else {
      window.addEventListener("resize", syncSize);
    }
  }

  static assessFloodRisk(weather, intensity, temperature) {
    if (weather === "clear" || intensity <= 1) {
      return {
        shortLabel: "안전",
        badgeLabel: "침수 안전",
        badgeClass: "badge-normal",
        pct: 0,
        advisory: "강수량이 거의 없어 도로와 저지대가 안전합니다."
      };
    }

    if (weather === "snow") {
      if (temperature <= 0) {
        const pct = Math.min(95, Math.round((intensity / 85) * 85));
        if (intensity >= 45) {
          return {
            shortLabel: "대설·결빙",
            badgeLabel: "대설·결빙 위험",
            badgeClass: "badge-danger",
            pct,
            advisory: "많은 눈이 쌓여 배수구가 막히거나 추후 해빙 시 융설 침수 위험이 높습니다."
          };
        }
        return {
          shortLabel: "적설 주의",
          badgeLabel: "적설·결빙 주의",
          badgeClass: "badge-watch",
          pct,
          advisory: "눈이 쌓이고 있습니다. 도로 결빙과 기온 상승 시 융설 물고임에 주의하세요."
        };
      }
    }

    // 비 또는 영상 진눈깨비 기준 침수 위험 산정
    if (intensity < 15) {
      const pct = Math.max(12, Math.round((intensity / 15) * 35));
      return {
        shortLabel: "침수 주의",
        badgeLabel: "침수 주의",
        badgeClass: "badge-watch",
        pct,
        advisory: "도로 물고임이 생길 수 있습니다. 저지대 빗물받이 막힘 여부를 확인하세요."
      };
    }

    if (intensity < 35) {
      const pct = Math.round(35 + ((intensity - 15) / 20) * 30);
      return {
        shortLabel: "침수 경계",
        badgeLabel: "침수 경계",
        badgeClass: "badge-warning",
        pct,
        advisory: "강수량이 증가해 지하차도·저지대 도로 침수 우려가 있습니다. 우회를 권장합니다."
      };
    }

    const pct = Math.min(100, Math.round(65 + ((intensity - 35) / 55) * 35));
    return {
      shortLabel: "침수 심각",
      badgeLabel: "침수 심각",
      badgeClass: "badge-danger",
      pct,
      advisory: "단시간 폭우로 반지하·지하주차장·하천변 범람 및 침수 위험이 매우 높습니다!"
    };
  }

  static riskToColor(t, alpha = 1) {
    const clamped = Math.max(0, Math.min(1, t));
    let r, g, b;
    if (clamped <= 0.5) {
      const k = clamped / 0.5;
      // 초록 (34, 197, 94) -> 파랑 (59, 130, 246)
      r = Math.round(34 + (59 - 34) * k);
      g = Math.round(197 + (130 - 197) * k);
      b = Math.round(94 + (246 - 94) * k);
    } else {
      const k = (clamped - 0.5) / 0.5;
      // 파랑 (59, 130, 246) -> 빨강 (239, 68, 68)
      r = Math.round(59 + (239 - 59) * k);
      g = Math.round(130 + (68 - 130) * k);
      b = Math.round(246 + (68 - 246) * k);
    }
    return alpha < 1 ? `rgba(${r}, ${g}, ${b}, ${alpha})` : `rgb(${r}, ${g}, ${b})`;
  }

  static intensityToRisk(intensity, weather) {
    if (weather === "clear" || intensity <= 0.2) return 0;
    if (intensity <= 22) return (intensity / 22) * 0.5;
    return Math.min(1, 0.5 + ((intensity - 22) / 43) * 0.5);
  }

  async init() {
    try {
      const res = await fetch("./assets/korea-geo.json");
      if (res.ok) this.geo = await res.json();
    } catch {
      this.geo = FALLBACK_KOREA_GEO;
    }

    this.stations = this.geo.cities.map((c) => ({
      ...c,
      weather: "clear",
      intensity: 0,
      temperature: 16
    }));

    if (typeof window.maplibregl === "undefined") {
      if (this.callbacks.onMapStatus) {
        this.callbacks.onMapStatus("⚠️ 지도 라이브러리(MapLibre)를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.");
      }
      return;
    }

    this.map = new window.maplibregl.Map({
      container: this.containerEl,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [127.65, 35.95],
      zoom: 6.3,
      pitch: 42,
      bearing: 0,
      maxPitch: 75,
      antialias: true
    });

    // PC + 모바일용 회전/나침반/3D 기울기 컨트롤
    this.map.addControl(new window.maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

    this.map.on("load", () => {
      this.mapReady = true;
      this._setupGradientOverlay();
      this._styleMinimal3DBuildings();
      this._createMarkers();
      this._refreshGradientCanvas();

      if (this.callbacks.onMapReady) {
        this.callbacks.onMapReady();
      }
    });

    this.map.on("click", (e) => {
      if (!this.pickLocationMode) return;
      const { lng, lat } = e.lngLat;
      if (lng >= 124.5 && lng <= 132.2 && lat >= 32.5 && lat <= 39.2) {
        if (this.callbacks.onPickLocation) {
          this.callbacks.onPickLocation(lat, lng);
        }
      }
    });

    this.map.on("error", () => {
      if (!this.mapReady && this.callbacks.onMapStatus) {
        this.callbacks.onMapStatus("⚠️ 실제 지도 타일 로딩이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  _mercY(lat) {
    return Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  }

  _latFromMercY(my) {
    return ((2 * Math.atan(Math.exp(my)) - Math.PI / 2) * 180) / Math.PI;
  }

  _lonLatToCanvasXY(lon, lat) {
    const w = this.gradCanvas.width;
    const h = this.gradCanvas.height;
    const x = ((lon - this.gradBounds.west) / (this.gradBounds.east - this.gradBounds.west)) * w;
    const mN = this._mercY(this.gradBounds.north);
    const mS = this._mercY(this.gradBounds.south);
    const mP = this._mercY(lat);
    const y = ((mN - mP) / (mN - mS)) * h;
    return [x, y];
  }

  _sampleIDWRisk(lon, lat) {
    let weightSum = 0;
    let riskSum = 0;
    const cosLat = Math.cos((36 * Math.PI) / 180);
    const points = [...this.stations, this.userLocation];

    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const dLon = (lon - pt.lon) * cosLat;
      const dLat = lat - pt.lat;
      const distSq = dLon * dLon + dLat * dLat;
      const w = 1 / (distSq + 0.085);
      const r = Korea3DMap.intensityToRisk(pt.intensity, pt.weather);
      weightSum += w;
      riskSum += w * r;
    }
    return weightSum > 0 ? riskSum / weightSum : 0;
  }

  _refreshGradientCanvas() {
    const ctx = this.gradCtx;
    const w = this.gradCanvas.width;
    const h = this.gradCanvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.save();

    // 한반도 + 제주도 윤곽 클리핑 (바다는 깨끗하게 유지)
    ctx.beginPath();
    [this.geo.mainland, this.geo.jeju].forEach((poly) => {
      poly.forEach((pt, idx) => {
        const [px, py] = this._lonLatToCanvasXY(pt[0], pt[1]);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
    });
    ctx.clip();

    const step = 4;
    const mN = this._mercY(this.gradBounds.north);
    const mS = this._mercY(this.gradBounds.south);

    for (let py = 0; py < h; py += step) {
      const yNorm = (py + step * 0.5) / h;
      const lat = this._latFromMercY(mN * (1 - yNorm) + mS * yNorm);

      for (let px = 0; px < w; px += step) {
        const xNorm = (px + step * 0.5) / w;
        const lon = this.gradBounds.west + xNorm * (this.gradBounds.east - this.gradBounds.west);
        const risk = this._sampleIDWRisk(lon, lat);
        ctx.fillStyle = Korea3DMap.riskToColor(risk, 0.82);
        ctx.fillRect(px, py, step + 0.5, step + 0.5);
      }
    }
    ctx.restore();

    if (this.mapReady && this.map) {
      const src = this.map.getSource("flood-gradient");
      if (src) {
        src.updateImage({
          url: this.gradCanvas.toDataURL()
        });
      }
    }
  }

  _setupGradientOverlay() {
    const coords = [
      [this.gradBounds.west, this.gradBounds.north],
      [this.gradBounds.east, this.gradBounds.north],
      [this.gradBounds.east, this.gradBounds.south],
      [this.gradBounds.west, this.gradBounds.south]
    ];

    this.map.addSource("flood-gradient", {
      type: "image",
      url: this.gradCanvas.toDataURL(),
      coordinates: coords
    });

    // 지명 라벨과 3D 건물 아래, 지형 위에 그라데이션 배치
    const layers = this.map.getStyle().layers || [];
    const insertBefore = layers.find(
      (l) => l.type === "symbol" || l["source-layer"] === "building" || l.id.includes("road")
    );

    this.map.addLayer(
      {
        id: "flood-gradient-layer",
        type: "raster",
        source: "flood-gradient",
        paint: {
          "raster-opacity": 0.46,
          "raster-fade-duration": 0
        }
      },
      insertBefore ? insertBefore.id : undefined
    );
  }

  // OpenFreeMap 스타일의 3D 건물들을 "간단한 건물 윤곽" 느낌으로 정돈
  _styleMinimal3DBuildings() {
    const layers = this.map.getStyle().layers || [];
    let vectorSource = null;

    layers.forEach((layer) => {
      if (layer["source-layer"] === "building") {
        vectorSource = layer.source;
        if (layer.type === "fill-extrusion") {
          this.map.setPaintProperty(layer.id, "fill-extrusion-color", "#94a3b8");
          this.map.setPaintProperty(layer.id, "fill-extrusion-opacity", 0.55);
        }
      }
    });

    // 건물 발자국 윤곽선 레이어 추가 (간단하고 선명한 윤곽 강조)
    if (vectorSource && !this.map.getLayer("simple-building-outline")) {
      const symbolLayer = layers.find((l) => l.type === "symbol");
      this.map.addLayer(
        {
          id: "simple-building-outline",
          type: "line",
          source: vectorSource,
          "source-layer": "building",
          minzoom: 13.2,
          paint: {
            "line-color": "#0f172a",
            "line-width": 1.0,
            "line-opacity": 0.55
          }
        },
        symbolLayer ? symbolLayer.id : undefined
      );
    }
  }

  _openStationPopup(station) {
    if (!this.map || typeof window.maplibregl === "undefined") return;
    if (this.activePopup) {
      this.activePopup.remove();
    }
    const risk = Korea3DMap.assessFloodRisk(station.weather, station.intensity, station.temperature);
    const wText = station.weather === "snow" ? "❄️ 눈" : station.weather === "rain" ? "🌧️ 비" : "☀️ 맑음";
    const html = `
      <div style="min-width:190px">
        <div style="font-weight:700;font-size:13px;margin-bottom:4px">📍 ${station.name}</div>
        <div>기상: <b>${wText} ${station.intensity.toFixed(1)} mm/h</b> · ${Math.round(station.temperature)}°C</div>
        <div style="margin-top:3px">상태: <b>${risk.badgeLabel} (${risk.pct}%)</b></div>
        <div style="margin-top:4px;color:#cbd5e1;font-size:11px">${risk.advisory}</div>
      </div>
    `;
    this.activePopup = new window.maplibregl.Popup({ offset: 16, closeOnClick: true })
      .setLngLat([station.lon, station.lat])
      .setHTML(html)
      .addTo(this.map);
  }

  _createMarkers() {
    this.stations.forEach((st) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "map-city-pin";
      el.textContent = st.name;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        this.selectedStationId = st.id;
        this._updateMarkerStyles();
        this._openStationPopup(st);
        if (this.callbacks.onSelectStation) {
          this.callbacks.onSelectStation(st);
        }
      });

      const marker = new window.maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat([st.lon, st.lat])
        .addTo(this.map);

      this.cityMarkers.set(st.id, { marker, el });
    });

    const userEl = document.createElement("button");
    userEl.type = "button";
    userEl.className = "map-user-pin";
    userEl.textContent = `📍 ${this.userLocation.name}`;
    userEl.addEventListener("click", (e) => {
      e.stopPropagation();
      this.selectedStationId = "user";
      this._updateMarkerStyles();
      this._openStationPopup(this.userLocation);
      if (this.callbacks.onSelectStation) {
        this.callbacks.onSelectStation(this.userLocation);
      }
    });

    this.userMarker = new window.maplibregl.Marker({ element: userEl, anchor: "bottom" })
      .setLngLat([this.userLocation.lon, this.userLocation.lat])
      .addTo(this.map);

    this._updateMarkerStyles();
  }

  _updateMarkerStyles() {
    this.stations.forEach((st) => {
      const entry = this.cityMarkers.get(st.id);
      if (!entry) return;
      const risk = Korea3DMap.intensityToRisk(st.intensity, st.weather);
      const flood = Korea3DMap.assessFloodRisk(st.weather, st.intensity, st.temperature);
      const borderCol = Korea3DMap.riskToColor(risk, 1);
      entry.el.style.borderColor = borderCol;
      entry.el.classList.toggle("selected", this.selectedStationId === st.id);

      const icon = st.weather === "snow" ? "❄️" : st.weather === "rain" ? "💧" : "";
      entry.el.textContent =
        st.intensity > 1
          ? `${icon}${st.name} ${Math.round(st.intensity)}mm · ${flood.shortLabel}`
          : `${st.name} · ${flood.shortLabel}`;
    });

    if (this.userMarker) {
      const el = this.userMarker.getElement();
      const userFlood = Korea3DMap.assessFloodRisk(
        this.userLocation.weather,
        this.userLocation.intensity,
        this.userLocation.temperature
      );
      el.textContent =
        this.userLocation.intensity > 1
          ? `📍 ${this.userLocation.name} ${Math.round(this.userLocation.intensity)}mm · ${userFlood.shortLabel}`
          : `📍 ${this.userLocation.name} · ${userFlood.shortLabel}`;
      this.userMarker.setLngLat([this.userLocation.lon, this.userLocation.lat]);
    }
  }

  resetView() {
    if (!this.map) return;
    this.map.flyTo({
      center: [127.65, 35.95],
      zoom: 6.3,
      pitch: 42,
      bearing: 0,
      duration: 900
    });
  }

  zoomTo3DBuildings() {
    if (!this.map) return;
    const target =
      this.selectedStationId === "user"
        ? this.userLocation
        : this.stations.find((s) => s.id === this.selectedStationId) || this.userLocation;

    this.map.flyTo({
      center: [target.lon, target.lat],
      zoom: 15.4,
      pitch: 60,
      bearing: -18,
      duration: 1100
    });
  }

  toggleTilt() {
    if (!this.map) return;
    const currentPitch = this.map.getPitch();
    this.map.easeTo({
      pitch: currentPitch > 20 ? 0 : 58,
      duration: 500
    });
  }

  setPickLocationMode(enabled) {
    this.pickLocationMode = enabled;
    if (this.map) {
      this.map.getCanvas().style.cursor = enabled ? "crosshair" : "";
    }
  }

  getFocusCoords() {
    if (this.map && this.map.getZoom() >= 10) {
      const c = this.map.getCenter();
      return { lat: c.lat, lon: c.lng };
    }
    return { lat: this.userLocation.lat, lon: this.userLocation.lon };
  }

  setUserLocation(lat, lon, name, isCustom = true, flyInto3D = true) {
    this.userLocation.lat = lat;
    this.userLocation.lon = lon;
    this.userLocation.name = name;
    this.userLocation.isCustom = isCustom;
    this.selectedStationId = "user";
    this._updateMarkerStyles();
    this._refreshGradientCanvas();

    if (this.map && flyInto3D) {
      this.map.flyTo({
        center: [lon, lat],
        zoom: 16.0,
        pitch: 60,
        bearing: -15,
        duration: 1200
      });
    }
  }

  updateStationWeather(weatherList) {
    weatherList.forEach((item) => {
      if (item.id === "user") {
        this.userLocation.weather = item.weather;
        this.userLocation.intensity = item.intensity;
        this.userLocation.temperature = item.temperature;
      } else {
        const st = this.stations.find((s) => s.id === item.id);
        if (st) {
          st.weather = item.weather;
          st.intensity = item.intensity;
          st.temperature = item.temperature;
        }
      }
    });
    this._updateMarkerStyles();
    this._refreshGradientCanvas();
  }

  // 지도 위 날씨 입자(비/눈) 시각 효과 오버레이
  render(dt, activeWeather = "clear", activeIntensity = 0, speedMult = 1) {
    const w = this.fxCanvas.width;
    const h = this.fxCanvas.height;
    const ctx = this.fxCtx;
    const visualSpeed = Math.min(3.5, Math.max(0.5, speedMult));
    this.fxPhase += dt * 3 * visualSpeed;

    ctx.clearRect(0, 0, w, h);

    const targetCount =
      activeWeather === "clear" ? 0 : Math.min(130, Math.floor((activeIntensity / 120) * 120));

    while (this.fxParticles.length < targetCount) {
      this.fxParticles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        speed: activeWeather === "snow" ? 55 + Math.random() * 45 : 420 + Math.random() * 200,
        len: activeWeather === "snow" ? 2.2 + Math.random() * 2 : 12 + Math.random() * 10
      });
    }
    if (this.fxParticles.length > targetCount) {
      this.fxParticles.length = targetCount;
    }

    for (let i = 0; i < this.fxParticles.length; i++) {
      const p = this.fxParticles[i];
      p.y += p.speed * dt * visualSpeed;
      if (activeWeather === "snow") {
        p.x += Math.sin(this.fxPhase + i) * 24 * dt * visualSpeed;
      } else {
        p.x -= 40 * dt * visualSpeed;
      }

      if (p.y > h) {
        p.y = -10;
        p.x = Math.random() * w;
      }
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;

      if (activeWeather === "snow") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.len, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 2, p.y + p.len);
        ctx.stroke();
      }
    }
  }
}

window.Korea3DMap = Korea3DMap;
