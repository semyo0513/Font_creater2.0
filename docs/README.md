# JamoCraft 2.0 - Client-Side Korean Font Creator

이 폴더는 **JamoCraft 2.0** 웹 애플리케이션의 핵심 소스 코드를 담고 있습니다. 본 서비스는 정적 웹 페이지 호스팅(GitHub Pages 등)에 최적화된 **100% 클라이언트 사이드 싱글 페이지 애플리케이션(SPA)**입니다.

---

## 주요 기능 (Key Upgrades in 2.0)
* **📸 템플릿 촬영본 업로드 (Scan Mode)**: A4 손글씨 제작 템플릿(144자) 사진을 촬영하여 업로드하면, OpenCV.js가 코너 마커를 자동으로 감지하여 원근 보정 및 글자 분할을 처리합니다. 분할된 캐릭터는 `ImageTracer.js`를 통해 브라우저 내에서 즉각 벡터 아웃라인(SVG Path)으로 변환됩니다.
* **✍️ 156자 웹 드로잉 패드 (Drawing Mode)**: 한글(84자), 로마자 대/소문자(52자), 숫자(10자), 기호(10자)의 완성 그리드를 제공합니다. 각 타일을 클릭하면 오버레이 모달 창이 나타나 마우스나 펜 마우스로 손쉽게 드로잉을 작성하고 보정할 수 있습니다.
* **⚙️ 실시간 결합 슬라이더**: 슬라이더를 통해 자소(초/중/종성) 결합 간격 및 스페이싱 값을 변경하면서 타이핑 테스트 샌드박스를 통해 완성될 폰트를 실시간으로 미리 볼 수 있습니다.
* **💾 브라우저 로컬 패키징**: `opentype.js`를 사용해 백엔드/GPU 서버 없이 즉시 TrueType (.ttf) 글꼴 파일을 생성하여 다운로드합니다.

---

## 파일 구성
* **[index.html](index.html)**: 템플릿 스캔 인터페이스, 156자 드로잉 그리드 뷰, 드로잉 모달 팝업 구조, 조절 슬라이더 및 타이핑 샌드박스가 배치된 메인 HTML 문서.
* **[style.css](style.css)**: 반응형 Cosmic Dark 테마의 CSS 파일. 모달 오버레이 및 특수 그리드 스타일링 포함.
* **[app.js](app.js)**: OpenCV.js 마커 검출, 원근 변환(Warp Perspective), 셀 이미지 이진화 처리, ImageTracer 제어, 자소 조합 공식 연산, `opentype.js` TTF 컴파일러를 총괄하는 메인 엔진.
* **[imagetracer.js](imagetracer.js)**: 래스터 셀 이미지를 SVG 벡터 패스 아웃라인 데이터로 변환해 주는 ImageTracer JS 라이브러리.
* **[font_template.pdf](font_template.pdf)**: 사용자가 오프라인 상에서 작성하여 촬영할 수 있도록 직접 고해상도로 렌더링된 2페이지 분량의 A4 폰트 제작용 템플릿 PDF 파일.

---

## 로컬 실행 및 원격 배포 방법

### 1. 로컬 웹 서버 실행
이 애플리케이션은 OpenCV.js CDN 로딩 및 이미지 업로드 처리를 위해 로컬 웹 서버 환경에서 구동하는 것을 권장합니다.
```sh
# python 3
python3 -m http.server 8080
```
서버 실행 후 크롬 등의 웹 브라우저를 열고 `http://localhost:8080/docs/index.html`에 접속하면 작동합니다.

### 2. GitHub Pages 원격 호스팅
1. 이 저장소 코드를 GitHub 원격 레포지토리에 푸시합니다.
2. 레포지토리 **Settings** -> **Pages** 탭으로 이동합니다.
3. Branch 설정을 `main` 브랜치, 폴더 경로를 **`/docs`**로 지정하고 **Save**를 누릅니다.
4. 빌드가 완료되면 제공되는 URL로 전세계에서 무료로 접속할 수 있습니다.

---

## 오픈소스 크레딧 및 참조
* **아이디어 계승**: 본 애플리케이션은 서울대학교 `periannath` 등의 **[Neural-fonts](https://github.com/periannath/neural-fonts)**와 `yjjng11`의 **[Neural-fonts-webapp](https://github.com/yjjng11/Neural-fonts-webapp)** 프로젝트를 계승하여 제작되었습니다.
* **오픈소스 기술**: `opentype.js`, `imagetracerjs`, `OpenCV.js` 오픈소스 라이브러리를 사용합니다.
* **License**: MIT License.
