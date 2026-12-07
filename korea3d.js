// 대한민국 실제 3D 지도 (MapLibre GL JS + OpenFreeMap) + 초록/파랑/빨강 그라데이션 오버레이

const FALLBACK_KOREA_GEO = {
  bounds: { minLon: 124.3, maxLon: 132.3, minLat: 32.8, maxLat: 38.65 },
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
  islands: [
    { name: "울릉도", polygons: [[
      [130.79, 37.52], [130.81, 37.48], [130.84, 37.46], [130.87, 37.46],
      [130.90, 37.48], [130.92, 37.50], [130.92, 37.52], [130.90, 37.54],
      [130.87, 37.55], [130.84, 37.54], [130.81, 37.53], [130.79, 37.52]
    ]] },
    { name: "독도", polygons: [
      [[131.862, 37.240], [131.864, 37.240], [131.866, 37.241], [131.867, 37.243], [131.865, 37.244], [131.863, 37.243], [131.862, 37.240]],
      [[131.867, 37.238], [131.870, 37.238], [131.872, 37.240], [131.871, 37.242], [131.868, 37.241], [131.867, 37.238]]
    ] },
    { name: "백령도", polygons: [[
      [124.61, 37.97], [124.63, 37.94], [124.65, 37.92], [124.68, 37.92],
      [124.70, 37.92], [124.71, 37.94], [124.74, 37.95], [124.74, 37.96],
      [124.73, 37.97], [124.73, 37.98], [124.70, 37.98], [124.68, 37.98],
      [124.65, 37.97], [124.63, 37.98], [124.61, 37.97]
    ]] },
    { name: "진도", polygons: [[
      [126.09, 34.42], [126.12, 34.38], [126.15, 34.36], [126.19, 34.35],
      [126.23, 34.37], [126.27, 34.38], [126.30, 34.40], [126.33, 34.40],
      [126.37, 34.45], [126.38, 34.48], [126.38, 34.50], [126.36, 34.53],
      [126.34, 34.55], [126.31, 34.56], [126.28, 34.58], [126.25, 34.59],
      [126.22, 34.56], [126.20, 34.52], [126.18, 34.50], [126.14, 34.47],
      [126.12, 34.46], [126.10, 34.44], [126.09, 34.42]
    ]] },
    { name: "완도", polygons: [[
      [126.64, 34.38], [126.64, 34.35], [126.65, 34.33], [126.67, 34.32],
      [126.69, 34.31], [126.70, 34.30], [126.72, 34.30], [126.74, 34.29],
      [126.77, 34.29], [126.77, 34.31], [126.76, 34.32], [126.77, 34.34],
      [126.75, 34.35], [126.74, 34.37], [126.72, 34.38], [126.70, 34.40],
      [126.68, 34.40], [126.66, 34.39], [126.64, 34.38]
    ]] },
    { name: "마라도", polygons: [[
      [126.264, 33.117], [126.266, 33.114], [126.269, 33.113], [126.270, 33.117],
      [126.270, 33.122], [126.269, 33.124], [126.267, 33.122], [126.266, 33.120],
      [126.265, 33.118], [126.264, 33.117]
    ]] },
    { name: "강화도", polygons: [[
      [126.35, 37.79], [126.35, 37.71], [126.39, 37.69], [126.37, 37.63], [126.40, 37.59],
      [126.47, 37.59], [126.52, 37.61], [126.54, 37.62], [126.52, 37.66], [126.53, 37.70],
      [126.52, 37.75], [126.46, 37.81], [126.43, 37.83], [126.39, 37.82], [126.35, 37.79]
    ]] },
    { name: "흑산도", polygons: [[
      [125.38, 34.64], [125.39, 34.63], [125.41, 34.62], [125.43, 34.63], [125.45, 34.65],
      [125.46, 34.69], [125.44, 34.69], [125.43, 34.70], [125.41, 34.69], [125.39, 34.68],
      [125.38, 34.64]
    ]] },
    { name: "안면도", polygons: [[
      [126.31, 36.58], [126.32, 36.52], [126.33, 36.47], [126.34, 36.43], [126.37, 36.41],
      [126.41, 36.41], [126.43, 36.43], [126.42, 36.45], [126.41, 36.49], [126.40, 36.51],
      [126.39, 36.53], [126.38, 36.55], [126.38, 36.59], [126.36, 36.61], [126.32, 36.60],
      [126.31, 36.58]
    ]] },
    { name: "대연평도", polygons: [[
      [125.68, 37.67], [125.69, 37.65], [125.71, 37.65], [125.72, 37.66], [125.71, 37.68],
      [125.69, 37.68], [125.68, 37.67]
    ]] },
    { name: "가덕도", polygons: [[
      [128.80, 35.05], [128.81, 35.02], [128.81, 35.00], [128.82, 34.99], [128.84, 35.00],
      [128.85, 35.02], [128.86, 35.04], [128.85, 35.06], [128.84, 35.07], [128.82, 35.07],
      [128.80, 35.05]
    ]] },
    { name: "추자도", polygons: [
      [[126.23, 33.98], [126.26, 33.97], [126.31, 33.92], [126.35, 33.89], [126.40, 33.95], [126.41, 34.00], [126.38, 34.02], [126.33, 34.03], [126.29, 34.02], [126.23, 33.98]],
      [[126.28, 33.67], [126.30, 33.65], [126.32, 33.67], [126.31, 33.69], [126.29, 33.69], [126.28, 33.67]],
      [[126.29, 33.87], [126.31, 33.85], [126.33, 33.87], [126.32, 33.89], [126.30, 33.89], [126.29, 33.87]],
      [[126.34, 33.73], [126.36, 33.71], [126.38, 33.73], [126.37, 33.75], [126.35, 33.75], [126.34, 33.73]],
      [[126.38, 33.92], [126.40, 33.91], [126.42, 33.92], [126.41, 33.94], [126.39, 33.94], [126.38, 33.92]],
      [[126.62, 33.92], [126.64, 33.90], [126.66, 33.92], [126.65, 33.94], [126.63, 33.94], [126.62, 33.92]]
    ] },
    { name: "거문도 고도", polygons: [[
      [127.308, 34.028], [127.31, 34.026], [127.314, 34.025], [127.319, 34.024], [127.324, 34.025],
      [127.324, 34.027], [127.321, 34.028], [127.317, 34.030], [127.311, 34.030], [127.308, 34.028]
    ]] }
  ],
  cities: [
    { id: "seoul", name: "서울", lat: 37.5665, lon: 126.978 },
    { id: "incheon", name: "인천", lat: 37.4563, lon: 126.7052 },
    { id: "suwon", name: "수원", lat: 37.2636, lon: 127.0286 },
    { id: "chuncheon", name: "춘천", lat: 37.8813, lon: 127.7298 },
    { id: "gangneung", name: "강릉", lat: 37.7519, lon: 128.8761 },
    { id: "sokcho", name: "속초", lat: 38.207, lon: 128.5918 },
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
      west: 124.3,
      east: 132.3,
      north: 38.65,
      south: 32.8
    };

    this.gradWidth = 840;
    this.gradHeight = 672;
    this.gradCanvas = document.createElement("canvas");
    this.gradCanvas.width = this.gradWidth;
    this.gradCanvas.height = this.gradHeight;
    this.gradCtx = this.gradCanvas.getContext("2d");

    this.sampleWidth = 180;
    this.sampleHeight = 140;
    this.sampleCanvas = document.createElement("canvas");
    this.sampleCanvas.width = this.sampleWidth;
    this.sampleCanvas.height = this.sampleHeight;
    this.sampleCtx = this.sampleCanvas.getContext("2d");
    this.sampleImageData = this.sampleCtx.createImageData(this.sampleWidth, this.sampleHeight);
    this.samplePixels32 = new Uint32Array(this.sampleImageData.data.buffer);

    this.maskCanvas = document.createElement("canvas");
    this.maskCanvas.width = this.gradWidth;
    this.maskCanvas.height = this.gradHeight;
    this.maskCtx = this.maskCanvas.getContext("2d");

    this._initGradientTables();
    this._rebuildLandMask();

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
    this.dokdoMarker = null;
    this.activePopup = null;
    this.selectedStationId = "user";
    this.pickLocationMode = true;
    this.typhoonVisible = false;
    this.typhoonMarker = null;
    this.globalRainVisible = false;
    this.globalRainRefreshTimer = null;
    this.globalRainCamera = null;
    this.globalRainPreviousTyphoonVisible = false;
    this.rainViewerFrameTime = null;
    this._gradRafId = 0;

    this.fxParticles = [];
    this.fxPhase = 0;
    this.fxHasContent = false;
    this.fxHidden = true;
    if (this.fxCanvas) {
      this.fxCanvas.style.display = "none";
    }

    this._bindFxResize();
  }

  _initGradientTables() {
    const sw = this.sampleWidth;
    const sh = this.sampleHeight;
    this._sampleLons = new Float32Array(sw);
    this._sampleLats = new Float32Array(sh);

    const lonSpan = this.gradBounds.east - this.gradBounds.west;
    for (let px = 0; px < sw; px++) {
      this._sampleLons[px] = this.gradBounds.west + ((px + 0.5) / sw) * lonSpan;
    }

    const mN = this._mercY(this.gradBounds.north);
    const mS = this._mercY(this.gradBounds.south);
    for (let py = 0; py < sh; py++) {
      const yNorm = (py + 0.5) / sh;
      this._sampleLats[py] = this._latFromMercY(mN * (1 - yNorm) + mS * yNorm);
    }

    const endianBuf = new ArrayBuffer(4);
    new Uint32Array(endianBuf)[0] = 0x0a0b0c0d;
    const isLittleEndian = new Uint8Array(endianBuf)[0] === 0x0d;

    this._riskPalette32 = new Uint32Array(256);
    const alphaByte = Math.round(0.82 * 255);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let r, g, b;
      if (t <= 0.5) {
        const k = t / 0.5;
        r = Math.round(34 + (59 - 34) * k);
        g = Math.round(197 + (130 - 197) * k);
        b = Math.round(94 + (246 - 94) * k);
      } else {
        const k = (t - 0.5) / 0.5;
        r = Math.round(59 + (239 - 59) * k);
        g = Math.round(130 + (68 - 130) * k);
        b = Math.round(246 + (68 - 246) * k);
      }
      this._riskPalette32[i] = isLittleEndian
        ? ((alphaByte << 24) | (b << 16) | (g << 8) | r) >>> 0
        : ((r << 24) | (g << 16) | (b << 8) | alphaByte) >>> 0;
    }
  }

  _rebuildLandMask() {
    const ctx = this.maskCtx;
    const w = this.gradWidth;
    const h = this.gradHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    const polygons = [
      this.geo.mainland,
      this.geo.jeju,
      ...(this.geo.islands || []).flatMap((island) => island.polygons)
    ];
    for (let p = 0; p < polygons.length; p++) {
      const poly = polygons[p];
      for (let idx = 0; idx < poly.length; idx++) {
        const pt = poly[idx];
        const [px, py] = this._lonLatToCanvasXY(pt[0], pt[1]);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    ctx.fill();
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
    const geoPromise = fetch("./assets/korea-geo.json?v=20261206")
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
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
      bounds: [
        [this.gradBounds.west, this.gradBounds.south],
        [this.gradBounds.east, this.gradBounds.north]
      ],
      fitBoundsOptions: {
        padding: { top: 42, right: 48, bottom: 42, left: 48 },
        pitch: 36,
        bearing: 0
      },
      pitch: 36,
      bearing: 0,
      maxPitch: 75,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
      fadeDuration: 0,
      canvasContextAttributes: { antialias: false }
    });

    // PC + 모바일용 회전/나침반/3D 기울기 컨트롤
    this.map.addControl(new window.maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

    this.map.on("load", () => {
      geoPromise.then((geo) => {
        if (geo) {
          this.geo = geo;
          this.stations = geo.cities.map((c) => ({
            ...c,
            weather: "clear",
            intensity: 0,
            temperature: 16
          }));
          this._rebuildLandMask();
        }

        this.mapReady = true;
        this._renderGradientCanvasNow();
        this._setupGradientOverlay();
        this._setupTyphoonOverlay();
        this._styleMinimal3DBuildings();
        this._createMarkers();
        this.setTyphoonVisible(this.typhoonVisible);

        if (this.callbacks.onMapReady) {
          this.callbacks.onMapReady();
        }
      });
    });

    this.map.on("click", (e) => {
      if (this.globalRainVisible || !this.pickLocationMode) return;
      const { lng, lat } = e.lngLat;
      if (lng >= 124.3 && lng <= 132.3 && lat >= 32.5 && lat <= 39.2) {
        const pickedName = this._extractClickedPlaceName(e.point);
        if (this.callbacks.onPickLocation) {
          this.callbacks.onPickLocation(lat, lng, pickedName);
        }
      }
    });

    this.map.on("error", () => {
      if (!this.mapReady && this.callbacks.onMapStatus) {
        this.callbacks.onMapStatus("⚠️ 실제 지도 타일 로딩이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  _extractClickedPlaceName(point) {
    if (!this.map || !point) return "";
    try {
      const features = this.map.queryRenderedFeatures(point);
      for (let i = 0; i < features.length; i++) {
        const f = features[i];
        const layerId = f.layer?.id || "";
        if (layerId === "flood-gradient-layer" || layerId.startsWith("typhoon-")) continue;
        const p = f.properties || {};
        const name = p["name:ko"] || p.name || p["name:latin"] || p["name:en"];
        if (typeof name === "string") {
          const trimmed = name.trim();
          if (trimmed.length >= 2) return trimmed;
        }
      }
    } catch {
      // 스타일 미준비 등 예외 무시
    }
    return "";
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

  _buildIDWPoints() {
    const pts = [];
    const activeId = this.selectedStationId || "user";
    const activeStation =
      activeId === "user"
        ? this.userLocation
        : this.stations.find((s) => s.id === activeId);

    for (let i = 0; i < this.stations.length; i++) {
      const st = this.stations[i];
      // 기본 '서울 (기본)' 또는 클릭한 위치가 거점 도시와 겹치면 선택된 지점이 색상을 상쇄 당하지 않도록 중복 제외
      if (activeId === "user") {
        const dLat = st.lat - this.userLocation.lat;
        const dLon = st.lon - this.userLocation.lon;
        if (dLat * dLat + dLon * dLon < 0.002) continue;
      }
      pts.push({
        lat: st.lat,
        lon: st.lon,
        risk: Korea3DMap.intensityToRisk(st.intensity, st.weather)
      });
    }

    const skipUser =
      activeId !== "user" &&
      activeStation &&
      (activeStation.lat - this.userLocation.lat) ** 2 + (activeStation.lon - this.userLocation.lon) ** 2 < 0.002;

    if (!skipUser) {
      pts.push({
        lat: this.userLocation.lat,
        lon: this.userLocation.lon,
        risk: Korea3DMap.intensityToRisk(this.userLocation.intensity, this.userLocation.weather)
      });
    }

    return pts;
  }

  _renderGradientCanvasNow() {
    const sw = this.sampleWidth;
    const sh = this.sampleHeight;
    const pixels = this.samplePixels32;
    const lons = this._sampleLons;
    const lats = this._sampleLats;
    const palette = this._riskPalette32;
    const cosLat = 0.8090169943749475; // Math.cos(36 deg)
    const points = this._buildIDWPoints();
    const pLen = points.length;

    const ptLat = new Float64Array(pLen);
    const ptLon = new Float64Array(pLen);
    const ptRisk = new Float64Array(pLen);
    for (let i = 0; i < pLen; i++) {
      ptLat[i] = points[i].lat;
      ptLon[i] = points[i].lon;
      ptRisk[i] = points[i].risk;
    }

    let idx = 0;
    for (let py = 0; py < sh; py++) {
      const lat = lats[py];
      for (let px = 0; px < sw; px++) {
        const lon = lons[px];
        let weightSum = 0;
        let riskSum = 0;

        for (let i = 0; i < pLen; i++) {
          const dLon = (lon - ptLon[i]) * cosLat;
          const dLat = lat - ptLat[i];
          const distSq = dLon * dLon + dLat * dLat;
          const w = 1 / (distSq + 0.0035);
          weightSum += w;
          riskSum += w * ptRisk[i];
        }

        const risk = weightSum > 0 ? riskSum / weightSum : 0;
        const cIdx = risk <= 0 ? 0 : risk >= 1 ? 255 : (risk * 255 + 0.5) | 0;
        pixels[idx++] = palette[cIdx];
      }
    }

    this.sampleCtx.putImageData(this.sampleImageData, 0, 0);

    const ctx = this.gradCtx;
    const w = this.gradWidth;
    const h = this.gradHeight;
    ctx.globalCompositeOperation = "copy";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.sampleCanvas, 0, 0, w, h);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(this.maskCanvas, 0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";

    if (this.mapReady && this.map) {
      const src = this.map.getSource("flood-gradient");
      if (src) {
        try {
          src.updateImage({ image: ctx.getImageData(0, 0, w, h) });
        } catch {
          src.updateImage({ url: this.gradCanvas.toDataURL() });
        }
      }
    }
  }

  _refreshGradientCanvas() {
    if (!this.mapReady) {
      this._renderGradientCanvasNow();
      return;
    }
    if (this._gradRafId) return;
    this._gradRafId = requestAnimationFrame(() => {
      this._gradRafId = 0;
      this._renderGradientCanvasNow();
    });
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

  _setupTyphoonOverlay() {
    const track = [
      [125.2, 29.5],
      [125.7, 31.0],
      [126.0, 32.4],
      [126.25, 33.25],
      [126.9, 34.4],
      [127.8, 35.5],
      [128.7, 36.3]
    ];
    const beforeId = (this.map.getStyle().layers || []).find((layer) => layer.type === "symbol")?.id;

    this.map.addSource("typhoon-cone", {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [[
            [124.6, 28.8],
            [125.7, 28.5],
            [127.8, 34.8],
            [129.2, 36.1],
            [128.7, 37.0],
            [127.1, 35.8],
            [125.8, 33.0],
            [124.6, 28.8]
          ]]
        }
      }
    });
    this.map.addSource("typhoon-track", {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates: track }
      }
    });

    this.map.addLayer({
      id: "typhoon-cone-fill",
      type: "fill",
      source: "typhoon-cone",
      layout: { visibility: "none" },
      paint: {
        "fill-color": "#ec4899",
        "fill-opacity": 0.13,
        "fill-outline-color": "#f472b6"
      }
    }, beforeId);
    this.map.addLayer({
      id: "typhoon-track-outline",
      type: "line",
      source: "typhoon-track",
      layout: { visibility: "none", "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#831843",
        "line-width": 7,
        "line-opacity": 0.82
      }
    }, beforeId);
    this.map.addLayer({
      id: "typhoon-track-line",
      type: "line",
      source: "typhoon-track",
      layout: { visibility: "none", "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#f472b6",
        "line-width": 3.5,
        "line-opacity": 0.98
      }
    }, beforeId);
  }

  setTyphoonVisible(visible) {
    this.typhoonVisible = visible;
    if (!this.map || !this.mapReady) return;

    ["typhoon-cone-fill", "typhoon-track-outline", "typhoon-track-line"].forEach((id) => {
      if (this.map.getLayer(id)) {
        this.map.setLayoutProperty(id, "visibility", visible ? "visible" : "none");
      }
    });

    if (!visible) {
      if (this.typhoonMarker) {
        this.typhoonMarker.remove();
        this.typhoonMarker = null;
      }
      return;
    }

    if (!this.typhoonMarker && typeof window.maplibregl !== "undefined") {
      const markerEl = document.createElement("div");
      markerEl.className = "typhoon-marker";
      markerEl.setAttribute("role", "img");
      markerEl.setAttribute("aria-label", "태풍 중심, 시뮬레이션 테스트");
      markerEl.innerHTML = '<span class="typhoon-marker-eye"></span><span class="typhoon-marker-label">태풍 중심 · 테스트</span>';
      this.typhoonMarker = new window.maplibregl.Marker({ element: markerEl, anchor: "center" })
        .setLngLat([126.25, 33.25])
        .addTo(this.map);
    }
  }

  async setGlobalRainVisible(visible) {
    if (!this.map || !this.mapReady) {
      throw new Error("지도가 아직 준비되지 않았습니다.");
    }

    if (!visible) {
      if (!this.globalRainVisible) return null;
      this.globalRainVisible = false;
      if (this.globalRainRefreshTimer) {
        clearInterval(this.globalRainRefreshTimer);
        this.globalRainRefreshTimer = null;
      }
      if (this.map.getLayer("global-rain-radar-layer")) {
        this.map.setLayoutProperty("global-rain-radar-layer", "visibility", "none");
      }
      if (this.map.getLayer("flood-gradient-layer")) {
        this.map.setLayoutProperty("flood-gradient-layer", "visibility", "visible");
      }
      this._setKoreaMarkersVisible(true);
      this.setTyphoonVisible(this.globalRainPreviousTyphoonVisible);

      const camera = this.globalRainCamera;
      this.globalRainCamera = null;
      this.map.setProjection({ type: "mercator" });
      if (camera) {
        this.map.flyTo({
          center: camera.center,
          zoom: camera.zoom,
          bearing: camera.bearing,
          pitch: camera.pitch,
          duration: 900
        });
      }
      return null;
    }

    if (this.globalRainVisible) return this.rainViewerFrameTime;

    this.globalRainVisible = true;
    const center = this.map.getCenter();
    this.globalRainCamera = {
      center: [center.lng, center.lat],
      zoom: this.map.getZoom(),
      bearing: this.map.getBearing(),
      pitch: this.map.getPitch()
    };
    this.globalRainPreviousTyphoonVisible = this.typhoonVisible;
    this.map.setProjection({ type: "globe" });
    this.setTyphoonVisible(false);
    if (this.map.getLayer("flood-gradient-layer")) {
      this.map.setLayoutProperty("flood-gradient-layer", "visibility", "none");
    }
    this._setKoreaMarkersVisible(false);
    if (this.activePopup) {
      this.activePopup.remove();
      this.activePopup = null;
    }
    this.map.flyTo({ center: [0, 20], zoom: 1.35, bearing: 0, pitch: 0, duration: 1100 });

    try {
      const frameTime = await this._refreshGlobalRainFrame();
      if (!this.globalRainVisible) return null;
      if (!this.globalRainRefreshTimer) {
        this.globalRainRefreshTimer = setInterval(() => {
          this._refreshGlobalRainFrame().catch((error) => {
            if (this.globalRainVisible && this.callbacks.onGlobalRainError) {
              this.callbacks.onGlobalRainError(error);
            }
          });
        }, 5 * 60 * 1000);
      }
      return frameTime;
    } catch (error) {
      await this.setGlobalRainVisible(false);
      throw error;
    }
  }

  async _refreshGlobalRainFrame() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch("https://api.rainviewer.com/public/weather-maps.json", {
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`레이더 자료 요청 실패 (HTTP ${response.status})`);
      }

      const data = await response.json();
      const frames = data.radar && data.radar.past;
      const frame = frames && frames[frames.length - 1];
      if (!frame || !Number.isFinite(frame.time) || !/^\/v2\/radar\/[a-zA-Z0-9_-]+$/.test(frame.path || "")) {
        throw new Error("사용 가능한 최신 레이더 자료가 없습니다.");
      }

      const host = new URL(data.host);
      if (host.protocol !== "https:" || !host.hostname.endsWith("rainviewer.com")) {
        throw new Error("레이더 자료 주소가 올바르지 않습니다.");
      }
      const tileUrl = `${host.origin}${frame.path}/512/{z}/{x}/{y}/2/1_1.png`;
      const source = this.map.getSource("global-rain-radar");
      if (source && typeof source.setTiles === "function") {
        source.setTiles([tileUrl]);
      } else {
        if (this.map.getLayer("global-rain-radar-layer")) {
          this.map.removeLayer("global-rain-radar-layer");
        }
        if (source) this.map.removeSource("global-rain-radar");
        this.map.addSource("global-rain-radar", {
          type: "raster",
          tiles: [tileUrl],
          tileSize: 256,
          maxzoom: 7,
          attribution: '<a href="https://www.rainviewer.com/">RainViewer</a>'
        });
      }

      if (!this.map.getLayer("global-rain-radar-layer")) {
        const beforeId = (this.map.getStyle().layers || []).find((layer) => layer.type === "symbol")?.id;
        this.map.addLayer({
          id: "global-rain-radar-layer",
          type: "raster",
          source: "global-rain-radar",
          layout: { visibility: this.globalRainVisible ? "visible" : "none" },
          paint: {
            "raster-opacity": 0.78,
            "raster-resampling": "linear",
            "raster-fade-duration": 0
          }
        }, beforeId);
      } else {
        this.map.setLayoutProperty("global-rain-radar-layer", "visibility", this.globalRainVisible ? "visible" : "none");
      }

      this.rainViewerFrameTime = frame.time;
      if (this.callbacks.onGlobalRainFrame) {
        this.callbacks.onGlobalRainFrame(frame.time);
      }
      return frame.time;
    } finally {
      clearTimeout(timer);
    }
  }

  _setKoreaMarkersVisible(visible) {
    this.cityMarkers.forEach(({ el }) => {
      el.style.display = visible ? "" : "none";
    });
    if (this.userMarker) {
      this.userMarker.getElement().style.display = visible ? "" : "none";
    }
    if (this.dokdoMarker) {
      this.dokdoMarker.getElement().style.display = visible ? "" : "none";
    }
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
          if ((layer.minzoom || 0) < 14.2) {
            this.map.setLayerZoomRange(layer.id, 14.2, layer.maxzoom || 24);
          }
        }
      }
    });

    // 건물 발자국 윤곽선 레이어 추가 (고배율 3D 줌에서만 그려 넓은 화면 랙 방지)
    if (vectorSource && !this.map.getLayer("simple-building-outline")) {
      const symbolLayer = layers.find((l) => l.type === "symbol");
      this.map.addLayer(
        {
          id: "simple-building-outline",
          type: "line",
          source: vectorSource,
          "source-layer": "building",
          minzoom: 14.5,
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

    const root = document.createElement("div");
    root.style.minWidth = "190px";

    const titleEl = document.createElement("div");
    titleEl.style.cssText = "font-weight:700;font-size:13px;margin-bottom:4px";
    titleEl.textContent = `📍 ${station.name}`;

    const weatherEl = document.createElement("div");
    weatherEl.append("기상: ");
    const wb = document.createElement("b");
    wb.textContent = `${wText} ${station.intensity.toFixed(1)} mm/h`;
    weatherEl.append(wb, ` · ${Math.round(station.temperature)}°C`);

    const stateEl = document.createElement("div");
    stateEl.style.marginTop = "3px";
    stateEl.append("상태: ");
    const sb = document.createElement("b");
    sb.textContent = `${risk.badgeLabel} (${risk.pct}%)`;
    stateEl.append(sb);

    const advEl = document.createElement("div");
    advEl.style.cssText = "margin-top:4px;color:#cbd5e1;font-size:11px";
    advEl.textContent = risk.advisory;

    root.append(titleEl, weatherEl, stateEl, advEl);

    this.activePopup = new window.maplibregl.Popup({ offset: 16, closeOnClick: true })
      .setLngLat([station.lon, station.lat])
      .setDOMContent(root)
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
        this._refreshGradientCanvas();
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
      this._refreshGradientCanvas();
      this._openStationPopup(this.userLocation);
      if (this.callbacks.onSelectStation) {
        this.callbacks.onSelectStation(this.userLocation);
      }
    });

    this.userMarker = new window.maplibregl.Marker({ element: userEl, anchor: "bottom" })
      .setLngLat([this.userLocation.lon, this.userLocation.lat])
      .addTo(this.map);

    const dokdoEl = document.createElement("button");
    dokdoEl.type = "button";
    dokdoEl.className = "dokdo-map-marker";
    dokdoEl.textContent = "독도";
    dokdoEl.setAttribute("aria-label", "독도 이스터에그 열기");
    dokdoEl.addEventListener("click", (e) => {
      e.stopPropagation();
      if (this.activePopup) {
        this.activePopup.remove();
      }

      const content = document.createElement("div");
      content.className = "dokdo-easter-egg";
      const title = document.createElement("div");
      title.className = "dokdo-easter-egg-title";
      title.textContent = "이스터에그 발견!";
      const message = document.createElement("div");
      message.className = "dokdo-easter-egg-message";
      message.textContent = "독도는 한국땅 🇰🇷";
      content.append(title, message);

      this.activePopup = new window.maplibregl.Popup({ offset: 18, closeOnClick: true })
        .setLngLat([131.869, 37.24])
        .setDOMContent(content)
        .addTo(this.map);
    });
    this.dokdoMarker = new window.maplibregl.Marker({ element: dokdoEl, anchor: "center" })
      .setLngLat([131.869, 37.24])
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
      if (entry.el.style.borderColor !== borderCol) {
        entry.el.style.borderColor = borderCol;
      }
      entry.el.classList.toggle("selected", this.selectedStationId === st.id);

      const icon = st.weather === "snow" ? "❄️" : st.weather === "rain" ? "💧" : "";
      const nextText =
        st.intensity > 1
          ? `${icon}${st.name} ${Math.round(st.intensity)}mm · ${flood.shortLabel}`
          : `${st.name} · ${flood.shortLabel}`;
      if (entry.el.textContent !== nextText) {
        entry.el.textContent = nextText;
      }
    });

    if (this.userMarker) {
      const el = this.userMarker.getElement();
      const userFlood = Korea3DMap.assessFloodRisk(
        this.userLocation.weather,
        this.userLocation.intensity,
        this.userLocation.temperature
      );
      const nextUserText =
        this.userLocation.intensity > 1
          ? `📍 ${this.userLocation.name} ${Math.round(this.userLocation.intensity)}mm · ${userFlood.shortLabel}`
          : `📍 ${this.userLocation.name} · ${userFlood.shortLabel}`;
      if (el.textContent !== nextUserText) {
        el.textContent = nextUserText;
      }
      el.classList.toggle("selected", this.selectedStationId === "user");
      this.userMarker.setLngLat([this.userLocation.lon, this.userLocation.lat]);
    }
  }

  resetView() {
    if (!this.map) return;
    this.map.fitBounds([
      [this.gradBounds.west, this.gradBounds.south],
      [this.gradBounds.east, this.gradBounds.north]
    ], {
      padding: { top: 42, right: 48, bottom: 42, left: 48 },
      pitch: 36,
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
    this.pickLocationMode = Boolean(enabled);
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
        duration: 1100
      });
    }
  }

  updateUserLocationName(name) {
    if (!name || this.userLocation.name === name) return;
    this.userLocation.name = name;
    this._updateMarkerStyles();
    if (this.activePopup && this.selectedStationId === "user") {
      this._openStationPopup(this.userLocation);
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

  // 지도 위 날씨 입자(비/눈) 시각 효과 오버레이 (단일 경로 배칭으로 드로우 콜 최소화)
  render(dt, activeWeather = "clear", activeIntensity = 0, speedMult = 1) {
    const targetCount =
      activeWeather === "clear" || activeIntensity <= 0
        ? 0
        : Math.min(80, Math.max(8, Math.floor((activeIntensity / 120) * 80)));

    if (this.globalRainVisible || targetCount === 0) {
      if (this.fxHasContent) {
        this.fxCtx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);
        this.fxHasContent = false;
      }
      if (!this.fxHidden && this.fxCanvas) {
        this.fxCanvas.style.display = "none";
        this.fxHidden = true;
      }
      this.fxParticles.length = 0;
      return;
    }

    if (this.fxHidden && this.fxCanvas) {
      this.fxCanvas.style.display = "block";
      this.fxHidden = false;
    }
    this.fxHasContent = true;

    const w = this.fxCanvas.width;
    const h = this.fxCanvas.height;
    const ctx = this.fxCtx;
    const visualSpeed = Math.min(3.5, Math.max(0.5, speedMult));
    this.fxPhase += dt * 3 * visualSpeed;

    ctx.clearRect(0, 0, w, h);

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

    const isSnow = activeWeather === "snow";
    ctx.beginPath();

    for (let i = 0; i < this.fxParticles.length; i++) {
      const p = this.fxParticles[i];
      p.y += p.speed * dt * visualSpeed;
      if (isSnow) {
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

      if (isSnow) {
        ctx.moveTo(p.x + p.len, p.y);
        ctx.arc(p.x, p.y, p.len, 0, Math.PI * 2);
      } else {
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 2, p.y + p.len);
      }
    }

    if (isSnow) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.fill();
    } else {
      ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
}

window.Korea3DMap = Korea3DMap;
