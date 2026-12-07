# 대한민국 3D 실시간 강수·침수 위험 지도 & 7일 예보

실제 대한민국 3D 지도(MapLibre GL JS + OpenFreeMap) 위에 **실제 도로와 간단한 3D 건물 윤곽**을 표시하고, 전국 강수·적설 위험도를 **초록(안전) → 파랑(보통) → 빨강(침수 위험)** 그라데이션과 **지도 위 실시간 강수량·침수 위험 등급**으로 보여주는 웹 프로그램입니다.

## 주요 기능
- **실제 대한민국 3D 지도 & 건물 윤곽**: 전국 보기에서는 한반도 전체 강수 분포를, 확대 시에는 실제 도로와 3D 건물 윤곽을 입체적으로 확인 가능
- **지도 위 실시간 강수량 & 침수 위험 표시**: 각 도시 핀(`서울 · 안전`, `부산 88mm · 침수 심각`), 클릭 팝업, 지도 위 플로팅 카드에서 실시간 강수량(`mm/h`)·기온·침수 위험 등급(`안전/주의/경계/심각`) 즉시 확인
- **🌍 세계 강수 현황**: 별도 모드에서 MapLibre 지구본에 RainViewer의 최신 레이더 타일만 표시합니다. 레이더 관측이 없는 곳은 무강수로 단정할 수 없으며, 데이터 시각과 RainViewer 출처를 화면에 표시합니다.
- **📅 향후 7일 시간별 예보**: 선택 지역의 시간별 강수량·강수 확률·기온·적설 예보를 그래프로 확인하고, 그래프를 누르거나 시간 슬라이더를 조정해 특정 시각의 상세 예보를 조회합니다. 그래프는 화면 픽셀 밀도에 맞춰 선명하게 렌더링합니다.
- **주소 · 가게 · 근처 장소 검색 & 모바일 터치 지원**: 도로명/지번 주소, 상호, 주변 업종 검색 및 모바일 한 손가락 이동·두 손가락 확대/회전/3D 기울기 지원

## 파일 구성
- `index.html`: 메인 실행 파일 (MapLibre GL JS 포함)
- `style.css`: PC·모바일 반응형 지도 및 7일 예보 패널 스타일시트
- `korea3d.js`: MapLibre 3D 지도, 실제 건물 윤곽, 한반도 그라데이션, 지도 핀/팝업 모듈
- `app.js`: 주소·근처 가게 검색, 전국 실시간 기상, Open-Meteo 시간별 7일 예보 컨트롤러
- `assets/korea-geo.json`: 한반도·제주도와 백령도·대연평도·강화도·안면도·진도·완도·흑산도·추자도·거문도·가덕도·마라도·울릉도·독도 및 주변 암초 윤곽, 16개 거점 좌표 리소스
- `assets/favicon.svg`: 앱 아이콘 리소스

## 지도 데이터 출처
- 지도 타일: [OpenFreeMap](https://openfreemap.org/), © [OpenMapTiles](https://openmaptiles.org/), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL)
- 섬 윤곽은 OpenStreetMap 관계·도형 데이터를 단순화해 사용합니다.
- 장소·주소 검색: [Photon](https://photon.komoot.io/), [Nominatim](https://nominatim.org/), [Overpass API](https://overpass-api.de/)
- 날씨·예보 및 지오코딩: [Open-Meteo](https://open-meteo.com/)
- 세계 강수 현황: [RainViewer](https://www.rainviewer.com/)
- 지도 렌더링: [MapLibre GL JS](https://maplibre.org/)
