# JamoCraft 2.0 - 웹 기반 초간편 한글 폰트 제작기

JamoCraft 2.0은 인쇄용 종이 템플릿 업로드(스캔) 또는 웹 브라우저 내 직접 그리기(웹 드로잉)를 통해 최소한의 자소(156자)를 디자인하는 것만으로, 11,172자의 완성형 한글 폰트를 브라우저 내에서 즉각 TrueType (.ttf) 파일로 빌드해 주는 서버리스 웹 어플리케이션입니다.

<p align="center">
  <img src="399_image.png" width="600" alt="JamoCraft Banner">
</p>

---

## 주요 기능 (Key Features)

1. **📸 템플릿 스캔 업로드 (Scan Upload Mode)**
   * **OpenCV.js 기반 원근 보정**: 인쇄한 A4 템플릿에 볼펜으로 손글씨를 쓴 뒤 스마트폰 카메라로 촬영해 업로드하면, 코너 마커(4개의 검은색 사각형)를 감지하여 찌그러지거나 기울어진 이미지를 반듯한 $2480 \times 3508$ 해상도로 정밀 원근 보정(Warp Perspective)합니다.
   * **자동 셀 분할 & 이진화(Binarization)**: 각 글씨 영역을 정확하게 분할하고 종이의 명암이나 그림자를 필터링(Threshold 140)하여 깨끗한 획 정보를 추출합니다.
   * **클라이언트 사이드 벡터라이징**: `ImageTracer.js` 라이브러리를 사용해 획의 외곽선을 실시간 벡터 패스(SVG Path)로 자동 변환하여 저장합니다.

2. **✍️ 웹에서 바로 그리기 (Web Direct Drawing Mode)**
   * **156자 반응형 그리드**: 로마자 대/소문자(52자), 숫자(10자), 기호(10자), 대표 한글(84자) 목록을 한눈에 확인할 수 있는 그리드 뷰를 제공합니다.
   * **드로잉 패드 모달**: 그리드 타일을 클릭하면 전용 512x512 드로잉 모달 팝업이 활성화되어, 마우스나 스타일러스 펜으로 글씨를 손쉽게 그리거나 스캔본 자소를 미세 조정할 수 있습니다.
   * **편의 기능**: 가이드라인(Onion Skin), 보조 격자선 표시, 획 두께 조절, 실행 취소(Undo) / 다시 실행(Redo), 가이드라인 복사 및 자동 상태 저장(`localStorage`)을 지원합니다.

3. **⚙️ 실시간 조합 및 폰트 컴파일**
   * **초/중/종성 배치 미세조정**: 초성, 중성, 종성 슬라이더 조정을 통해 폰트 프리셋(단정한 고딕, 귀여운 스타일, 자연스러운 손글씨 등)을 적용하거나 개별 크기 및 위치 좌표를 직관적으로 변경할 수 있습니다.
   * **11,172자 자동 조합**: 입력받은 자모를 조합 공식에 맞춰 실시간으로 자소를 결합, 변형하여 11,172자의 완성형 음절을 즉시 렌더링합니다.
   * **서버리스 TTF 컴파일**: GPU 서버나 백엔드 서버의 연산 없이 오직 사용자의 웹 브라우저(`opentype.js`) 안에서 11,172자 완성형 폰트를 약 1초 만에 빌드하고 `.ttf` 파일로 다운로드할 수 있습니다.

---

## 시작하기 (Getting Started)

본 프로젝트는 100% 클라이언트 사이드 코드로 구현되어 별도의 서버 설치나 DB 구성 없이 즉시 실행 및 배포가 가능합니다.

### 1. 로컬에서 실행하기
프로젝트 루트 폴더 혹은 `docs/` 폴더 내에서 간단한 정적 파일 서버를 열어 실행합니다.
```sh
# Python 3을 사용하는 경우
python3 -m http.server 8080

# Node.js (http-server)를 사용하는 경우
npx http-server -p 8080
```
이후 웹 브라우저를 열고 `http://localhost:8080/docs/index.html`에 접속하면 즉시 실행됩니다.

### 2. GitHub Pages에 배포하기
이 저장소는 GitHub Pages 배포 설정이 완료되어 있습니다.
1. 이 저장소의 **Settings** -> **Pages** 메뉴로 이동합니다.
2. Build and deployment의 Branch 설정을 `main` 브랜치 및 **`/docs`** 폴더로 선택합니다.
3. **Save**를 누르면 잠시 후 `https://<깃허브-아이디>.github.io/Font_creater2.0/` 주소로 전 세계에 배포됩니다.

---

## 원본 저작자 명시 및 프로젝트 계승 정보 (Acknowledgements)

이 프로젝트는 다음 원본 프로젝트의 아이디어와 일부 한글 조합 자소 구성 설계를 참조 및 계승하여 제작되었습니다.

1. **[Neural-fonts](https://github.com/periannath/neural-fonts) (Seoul National University)**
   * **원작자**: 서울대학교 컴퓨터공학부 `periannath` 등
   * **설명**: 디자이너가 399자만 디자인하면 GAN(Conditional GAN - zi2zi 기반) 딥러닝 모델 학습을 통해 11,172자의 완성형 한글 폰트를 자동 생성하는 프로젝트입니다.
2. **[Neural-fonts-webapp](https://github.com/yjjng11/Neural-fonts-webapp)**
   * **원작자**: `yjjng11`
   * **설명**: 위 `neural-fonts` 프로젝트를 웹 브라우저상에서 업로드하고 학습 상태를 모니터링할 수 있도록 구현한 Express 기반 Node.js 웹 앱입니다.

### JamoCraft 2.0의 개선점:
기존 프로젝트는 **GPU 인프라**가 구비된 서버 백엔드 상에서 최소 30분 이상의 GAN 인공신경망 훈련 연산을 수행해야 했기 때문에, 일반 사용자가 가볍게 폰트를 만들거나 무료 정적 서버(GitHub Pages 등)에 호스팅하는 것이 불가능했습니다. 

**JamoCraft 2.0**은 이러한 하드웨어 제약을 극복하고 사용자 접근성을 높이기 위해 딥러닝 모델 의존성을 제거하고, **순수 웹 기술(OpenCV.js, ImageTracer.js, OpenType.js)**을 결합하여 **서버가 필요 없는 100% 클라이언트 사이드 실시간 조합식 벡터 폰트 생성기**로 재구현되었습니다.

---

## 오픈소스 라이브러리 라이선스 명시
* **[opentype.js](https://github.com/opentypejs/opentype.js)** (MIT License) - TTF 폰트 생성 및 바이너리 패킹
* **[imagetracerjs](https://github.com/jankovicsandras/imagetracerjs)** (MIT License) - 래스터 셀 이미지의 벡터 패스(SVG Path) 추출
* **[OpenCV.js](https://github.com/opencv/opencv)** (Apache 2.0 License) - 템플릿 마커 감지 및 이미지 원근 왜곡 보정

## 라이선스 (License)
본 프로젝트는 [MIT License](LICENSE)에 따라 오픈소스로 제공됩니다.
