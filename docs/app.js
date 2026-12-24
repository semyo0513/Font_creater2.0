// 모두의 폰트 생성기 2.0 JavaScript - Core Engine

// Global error catcher for visual debugging
window.onerror = function (message, source, lineno, colno, error) {
  const errText = `[오류 발생] ${message} (줄: ${lineno}, 열: ${colno})`;
  console.error(errText, error);
  const logEl = document.getElementById('processingLog');
  if (logEl) {
    logEl.innerHTML += `<div style="color: #f87171; font-weight: bold; border: 1px solid rgba(248,113,113,0.5); padding: 8px; margin-top: 8px; border-radius: 6px; background: rgba(248,113,113,0.05); font-family: sans-serif;">${errText}</div>`;
    logEl.scrollTop = logEl.scrollHeight;
  } else {
    alert(errText);
  }
  return false;
};

// 1. Default Stroke Database for 24 Basic Hangeul Letters (512x512 coordinate space)
const DEFAULT_STROKES = {
  // Consonants (14)
  'ㄱ': [[[128, 160], [384, 160], [384, 384]]],
  'ㄴ': [[[128, 160], [128, 384], [384, 384]]],
  'ㄷ': [[[384, 160], [128, 160], [128, 384], [384, 384]]],
  'ㄹ': [[[128, 160], [384, 160], [384, 272], [128, 272], [128, 384], [384, 384]]],
  'ㅁ': [[[128, 160], [384, 160], [384, 384], [128, 384], [128, 160]]],
  'ㅂ': [
    [[140, 160], [140, 384]],
    [[372, 160], [372, 384]],
    [[140, 272], [372, 272]],
    [[140, 384], [372, 384]]
  ],
  'ㅅ': [
    [[256, 160], [140, 384]],
    [[256, 160], [372, 384]]
  ],
  'ㅇ': [[
    [256, 160], [338, 192], [384, 272], [338, 352],
    [256, 384], [174, 352], [128, 272], [174, 192], [256, 160]
  ]],
  'ㅈ': [
    [[128, 160], [384, 160]],
    [[256, 160], [140, 384]],
    [[256, 160], [372, 384]]
  ],
  'ㅊ': [
    [[210, 110], [302, 110]],
    [[128, 180], [384, 180]],
    [[256, 180], [140, 384]],
    [[256, 180], [372, 384]]
  ],
  'ㅋ': [
    [[128, 160], [384, 160], [384, 384]],
    [[128, 272], [384, 272]]
  ],
  'ㅌ': [
    [[128, 160], [384, 160]],
    [[128, 272], [384, 272]],
    [[128, 160], [128, 384], [384, 384]]
  ],
  'ㅍ': [
    [[128, 160], [384, 160]],
    [[190, 160], [190, 384]],
    [[322, 160], [322, 384]],
    [[128, 384], [384, 384]]
  ],
  'ㅎ': [
    [[210, 110], [302, 110]],
    [[128, 180], [384, 180]],
    [
      [256, 230], [320, 260], [352, 310], [320, 360],
      [256, 384], [192, 360], [160, 310], [192, 260], [256, 230]
    ]
  ],
  
  // Vowels (10)
  'ㅏ': [
    [[256, 80], [256, 432]],
    [[256, 256], [380, 256]]
  ],
  'ㅑ': [
    [[256, 80], [256, 432]],
    [[256, 180], [380, 180]],
    [[256, 332], [380, 332]]
  ],
  'ㅓ': [
    [[132, 256], [256, 256]],
    [[256, 80], [256, 432]]
  ],
  'ㅕ': [
    [[132, 180], [256, 180]],
    [[132, 332], [256, 332]],
    [[256, 80], [256, 432]]
  ],
  'ㅗ': [
    [[256, 132], [256, 256]],
    [[80, 256], [432, 256]]
  ],
  'ㅛ': [
    [[180, 132], [180, 256]],
    [[332, 132], [332, 256]],
    [[80, 256], [432, 256]]
  ],
  'ㅜ': [
    [[80, 256], [432, 256]],
    [[256, 256], [256, 380]]
  ],
  'ㅠ': [
    [[80, 256], [432, 256]],
    [[180, 256], [180, 380]],
    [[332, 256], [332, 380]]
  ],
  'ㅡ': [
    [[80, 256], [432, 256]]
  ],
  'ㅣ': [
    [[256, 80], [256, 432]]
  ]
};

// 2. Character Set Definitions matching template PDF (144 characters total)
// 순서는 font_template.pdf의 칸 번호(001~144)와 반드시 일치해야 한다. ("아"는 008, 020 두 칸)
const TEMPLATE_PAGE1_CHARS = [
  "가", "나", "다", "라", "마", "바", "사", "아", "자", "차", "카", "타", "파", "하", "까", "따", "빠", "싸", "짜",
  "아", "애", "야", "얘", "어", "에", "여", "예", "오", "와", "왜", "외", "요", "우", "워", "웨", "위", "유", "으", "의", "이",
  "각", "갂", "갃", "간", "갅", "갆", "갇", "갈", "갉", "갊", "갋", "갌", "갍", "갎", "갏", "감", "갑", "값", "갓", "갔", "강", "갖", "갗", "갘", "같", "갚", "갛",
  ".", ",", "!", "?", "~"
];

const TEMPLATE_PAGE2_CHARS = [
  "A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z",
  "a","b","c","d","e","f","g","h","i","j","k","l","m","n","o","p","q","r","s","t","u","v","w","x","y","z",
  "0","1","2","3","4","5","6","7","8","9",
  "@", "#", "$", "%", "^", "&", "*", "(", ")", "₩"
];

const ALL_CHARS = [...new Set([...TEMPLATE_PAGE1_CHARS, ...TEMPLATE_PAGE2_CHARS])]; // 144칸, 중복 제외 143자
const EXTRA_CHARS = [..."-_=+|:;·…'\"‘’“”"]; // 손글씨 획으로 만들어 넣는 기호

// Compatibility Jamo characters block mapping
const COMPAT_JAMO_MAP = {
  0x3131: 'ㄱ', 0x3132: 'ㄲ', 0x3133: 'ㄳ', 0x3134: 'ㄴ', 0x3135: 'ㄵ', 0x3136: 'ㄶ', 0x3137: 'ㄷ', 0x3138: 'ㄸ',
  0x3139: 'ㄹ', 0x313A: 'ㄺ', 0x313B: 'ㄻ', 0x313C: 'ㄼ', 0x313D: 'ㄽ', 0x313E: 'ㄾ', 0x313F: 'ㄿ', 0x3140: 'ㅀ',
  0x3141: 'ㅁ', 0x3142: 'ㅂ', 0x3143: 'ㅃ', 0x3144: 'ㅄ', 0x3145: 'ㅅ', 0x3146: 'ㅆ', 0x3147: 'ㅇ', 0x3148: 'ㅈ',
  0x3149: 'ㅉ', 0x314A: 'ㅊ', 0x314B: 'ㅋ', 0x314C: 'ㅌ', 0x314D: 'ㅍ', 0x314E: 'ㅎ',
  0x314F: 'ㅏ', 0x3150: 'ㅐ', 0x3151: 'ㅑ', 0x3152: 'ㅒ', 0x3153: 'ㅓ', 0x3154: 'ㅔ', 0x3155: 'ㅕ', 0x3156: 'ㅖ',
  0x3157: 'ㅗ', 0x3158: 'ㅘ', 0x3159: 'ㅙ', 0x315A: 'ㅚ', 0x315B: 'ㅛ', 0x315C: 'ㅜ', 0x315D: 'ㅝ', 0x315E: 'ㅞ',
  0x315F: 'ㅟ', 0x3160: 'ㅠ', 0x3161: 'ㅡ', 0x3162: 'ㅢ', 0x3163: 'ㅣ'
};

const BASIC_CONSONANTS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const BASIC_VOWELS = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'];

// Global State
let drawings = {}; // Key: character, Value: { type: 'strokes'|'svg', data: [...]|'...' }
let activeChar = '가';
let activeCategory = 'custom';
let isDrawing = false;
let currentStroke = [];
let brushSize = 16;
let onionSkinEnabled = true;
let gridEnabled = true;

// Undo/Redo stacks for modal drawing pad
let undoStack = [];
let redoStack = [];

const STORAGE_KEY = 'jamocraft3_drawings';

// Compiler states
const segmentCache = new Map(); // 자소 분리 결과 (글자별)
let previewFace = null;
let previewTimer = null;
let cvLoaded = false;

// Layout Presets
const PRESETS = {
  gothic: {
    name: '단정한 고딕',
    choScaleX: 1.05, choScaleY: 1.05, choOffsetX: 0, choOffsetY: 0,
    jungScaleX: 1.0, jungScaleY: 0.95, jungOffsetX: 0, jungOffsetY: 0,
    jongScaleX: 1.05, jongScaleY: 1.0, jongOffsetX: 0, jongOffsetY: 0,
    letterSpacing: 20
  },
  cute: {
    name: '동글동글 귀여운',
    choScaleX: 1.15, choScaleY: 1.1, choOffsetX: 0, choOffsetY: 0,
    jungScaleX: 0.95, jungScaleY: 0.85, jungOffsetX: 10, jungOffsetY: 0,
    jongScaleX: 1.05, jongScaleY: 0.95, jongOffsetX: 0, jongOffsetY: -10,
    letterSpacing: 25
  },
  handwriting: { // 쓴 사람의 실제 비율과 간격을 그대로 사용
    name: '내추럴 손글씨',
    choScaleX: 1.0, choScaleY: 1.0, choOffsetX: 0, choOffsetY: 0,
    jungScaleX: 1.0, jungScaleY: 1.0, jungOffsetX: 0, jungOffsetY: 0,
    jongScaleX: 1.0, jongScaleY: 1.0, jongOffsetX: 0, jongOffsetY: 0,
    letterSpacing: 0
  },
  custom: {
    name: '사용자 지정'
  }
};
let activePreset = 'handwriting';
let layoutSettings = { ...PRESETS.handwriting };

// DOM elements
let drawCanvas, guideCanvas, gridCanvas;
let drawCtx, guideCtx, gridCtx;
let brushSlider, brushVal;
let previewTextarea, previewOutput;
let chIndicator;
let progressBar, progressFill, statusText;
let drawingModal;

// Initialize Application
window.addEventListener('DOMContentLoaded', () => {
  initDOM();
  loadSavedDrawings();
  loadOpenCV();
  setupCanvas();
  setupSliders();
  setupPresetButtons();
  setupFontName();
  setupTabControls();
  renderGrid();
  renderGraphemeGrid();
  setupEventListeners();
  
  previewOutput.textContent = previewTextarea.value;
  // Apply preset default (저장된 글자의 자소 분리를 마친 뒤 미리보기 생성)
  warmJamoCache(() => applyPreset('handwriting'));
});

function initDOM() {
  drawCanvas = document.getElementById('drawCanvas');
  guideCanvas = document.getElementById('guideCanvas');
  gridCanvas = document.getElementById('gridCanvas');
  
  drawCtx = drawCanvas.getContext('2d');
  guideCtx = guideCanvas.getContext('2d');
  gridCtx = gridCanvas.getContext('2d');
  
  brushSlider = document.getElementById('brushSize');
  brushVal = document.getElementById('brushVal');
  previewTextarea = document.getElementById('previewTextarea');
  previewOutput = document.getElementById('previewOutput');
  chIndicator = document.getElementById('charIndicator');
  
  progressBar = document.getElementById('progressBar');
  progressFill = document.getElementById('progressFill');
  statusText = document.getElementById('statusText');
  drawingModal = document.getElementById('drawingModal');
}

// OpenCV dynamic loader
function loadOpenCV() {
  const statusIndicator = document.getElementById('ocvLoadStatus');
  const script = document.createElement('script');
  script.src = "https://docs.opencv.org/4.5.4/opencv.js";
  script.async = true;
  script.onload = () => {
    window.cv.onRuntimeInitialized = () => {
      cvLoaded = true;
      statusIndicator.textContent = "OpenCV.js 모듈 로드 완료 (스캔 가능)";
      statusIndicator.className = "status-indicator ready";
      logStatus("OpenCV.js 로딩 완료. 스캔할 템플릿 사진을 업로드해 주세요.");
    };
  };
  script.onerror = () => {
    statusIndicator.textContent = "OpenCV.js 로드 실패";
    statusIndicator.className = "status-indicator loading";
    logStatus("OpenCV.js 로드 실패! 인터넷 연결 상태를 확인하고 새로고침해 주세요.", true);
  };
  document.head.appendChild(script);
}

// Local Storage state management
function loadSavedDrawings() {
  try {
    // 이전 버전의 스캔 데이터는 칸 번호가 밀려 저장되었으므로 웹에서 그린 글자만 이어받는다.
    const current = localStorage.getItem(STORAGE_KEY);
    const saved = current || localStorage.getItem('jamocraft2_drawings');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!current) Object.keys(parsed).forEach(key => { if (parsed[key] && parsed[key].type === 'svg') delete parsed[key]; });
      // Migrate older formats
      Object.keys(parsed).forEach(key => {
        if (Array.isArray(parsed[key])) {
          drawings[key] = { type: 'strokes', data: parsed[key] };
        } else {
          drawings[key] = parsed[key];
        }
      });
    }
  } catch (e) {
    console.error('Error loading saved drawings', e);
  }
}

function saveDrawings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drawings));
    updateStatsBadges();
  } catch (e) {
    console.error('Error saving drawings to localStorage', e);
  }
}

function updateStatsBadges() {
  let scannedCount = 0;
  let drawnCount = 0;
  
  ALL_CHARS.forEach(char => {
    const d = drawings[char];
    if (d) {
      if (d.type === 'svg' && d.data && d.data.trim().length > 0) scannedCount++;
      else if (d.type === 'strokes' && d.data && d.data.length > 0) drawnCount++;
    }
  });
  
  const defaultCount = ALL_CHARS.length - scannedCount - drawnCount;
  
  document.getElementById('statScannedCount').textContent = scannedCount;
  document.getElementById('statDrawnCount').textContent = drawnCount;
  document.getElementById('statDefaultCount').textContent = defaultCount;
}

// Drawing Canvas Controllers
function setupCanvas() {
  drawCtx.lineCap = 'round';
  drawCtx.lineJoin = 'round';
  drawCtx.strokeStyle = '#ffffff';
  drawCtx.lineWidth = brushSize;
  redrawMainCanvas();
}

function redrawMainCanvas() {
  drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
  const d = drawings[activeChar];
  if (!d) return;
  
  drawCtx.strokeStyle = '#ffffff';
  drawCtx.lineWidth = brushSize;
  
  if (d.type === 'strokes') {
    d.data.forEach(stroke => {
      if (stroke.length === 0) return;
      drawCtx.beginPath();
      drawCtx.moveTo(stroke[0][0], stroke[0][1]);
      for (let i = 1; i < stroke.length; i++) {
        drawCtx.lineTo(stroke[i][0], stroke[i][1]);
      }
      drawCtx.stroke();
    });
  } else if (d.type === 'svg' && d.data) {
    try {
      drawCtx.fillStyle = '#ffffff';
      drawCtx.fill(new Path2D(d.data)); // 스캔 글자는 획의 윤곽이므로 채워서 그린다.
    } catch(err) {
      console.error("Canvas Path2D draw error:", err);
    }
  }
}

function renderGrid() {
  gridCtx.clearRect(0, 0, gridCanvas.width, gridCanvas.height);
  if (!gridEnabled) return;
  
  gridCtx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  gridCtx.lineWidth = 1;
  
  // Center crosshairs
  gridCtx.beginPath();
  gridCtx.moveTo(256, 0); gridCtx.lineTo(256, 512);
  gridCtx.moveTo(0, 256); gridCtx.lineTo(512, 256);
  gridCtx.stroke();
  
  // Outer margins bounding box
  gridCtx.strokeStyle = 'rgba(99, 102, 241, 0.2)';
  gridCtx.strokeRect(80, 80, 352, 352);
  
  // Diagonals
  gridCtx.setLineDash([4, 4]);
  gridCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  gridCtx.beginPath();
  gridCtx.moveTo(0, 0); gridCtx.lineTo(512, 512);
  gridCtx.moveTo(512, 0); gridCtx.lineTo(0, 512);
  gridCtx.stroke();
  gridCtx.setLineDash([]);
}

function renderOnionSkin() {
  guideCtx.clearRect(0, 0, guideCanvas.width, guideCanvas.height);
  if (!onionSkinEnabled) return;
  
  const templateStrokes = DEFAULT_STROKES[activeChar];
  if (templateStrokes) {
    guideCtx.strokeStyle = 'rgba(168, 85, 247, 0.35)'; // faint purple
    guideCtx.lineWidth = brushSize;
    templateStrokes.forEach(stroke => {
      if (stroke.length === 0) return;
      guideCtx.beginPath();
      guideCtx.moveTo(stroke[0][0], stroke[0][1]);
      for (let i = 1; i < stroke.length; i++) {
        guideCtx.lineTo(stroke[i][0], stroke[i][1]);
      }
      guideCtx.stroke();
    });
  } else {
    // Draw faint system character on guide canvas as guidelines
    guideCtx.fillStyle = 'rgba(168, 85, 247, 0.15)';
    guideCtx.font = '320px Inter, Outfit, sans-serif';
    guideCtx.textAlign = 'center';
    guideCtx.textBaseline = 'middle';
    guideCtx.fillText(activeChar, 256, 230);
  }
}

// 6. Grid Layout Render (Tab 2)
function renderGraphemeGrid() {
  const hangeulGrid = document.getElementById('gridHangeul');
  const upperGrid = document.getElementById('gridUpper');
  const lowerGrid = document.getElementById('gridLower');
  const numbersGrid = document.getElementById('gridNumbers');
  const symbolsGrid = document.getElementById('gridSymbols');
  
  // Clear
  hangeulGrid.innerHTML = '';
  upperGrid.innerHTML = '';
  lowerGrid.innerHTML = '';
  numbersGrid.innerHTML = '';
  symbolsGrid.innerHTML = '';
  
  ALL_CHARS.forEach(char => {
    const card = document.createElement('div');
    card.className = 'character-card';
    card.dataset.char = char;
    
    // Status classes
    const d = drawings[char];
    if (d) {
      if (d.type === 'svg' && d.data && d.data.trim().length > 0) {
        card.classList.add('scanned');
      } else if (d.type === 'strokes' && d.data && d.data.length > 0) {
        card.classList.add('drawn');
      } else {
        card.classList.add('default-strokes');
      }
    } else {
      card.classList.add('default-strokes');
    }
    
    const charDisp = document.createElement('span');
    charDisp.className = 'character-display';
    charDisp.textContent = char;
    
    // Thumbnail display
    const thumb = document.createElement('div');
    thumb.className = 'character-thumbnail';
    if (d && d.type === 'svg' && d.data) {
      thumb.innerHTML = `<svg viewBox="0 0 512 512"><path d="${d.data}" style="fill:#fff;stroke:none"/></svg>`;
    } else if (d && d.type === 'strokes' && d.data && d.data.length > 0) {
      let pathD = strokeToSVGPathString(d.data);
      thumb.innerHTML = `<svg viewBox="0 0 512 512"><path d="${pathD}"/></svg>`;
    } else if (DEFAULT_STROKES[char]) {
      let pathD = strokeToSVGPathString(DEFAULT_STROKES[char]);
      thumb.innerHTML = `<svg viewBox="0 0 512 512"><path d="${pathD}" style="stroke:rgba(255,255,255,0.06);"/></svg>`;
    }
    
    const badge = document.createElement('span');
    badge.className = 'character-badge';
    if (card.classList.contains('scanned')) badge.textContent = '스캔';
    else if (card.classList.contains('drawn')) badge.textContent = '웹';
    else badge.textContent = '가이드';
    
    card.appendChild(charDisp);
    card.appendChild(thumb);
    card.appendChild(badge);
    
    card.addEventListener('click', () => {
      openDrawingModal(char);
    });
    
    // Append to corresponding container based on template sections
    if (TEMPLATE_PAGE1_CHARS.includes(char)) {
      // Hangeul characters are in Page 1, check if Hangeul or Symbol
      if (/[\uac00-\ud7a3]/.test(char)) {
        hangeulGrid.appendChild(card);
      } else {
        symbolsGrid.appendChild(card); // FIXED: symbolsGrid.appendChild(card) instead of symbolsGrid.appendChild(char)
      }
    } else {
      // Page 2
      if (/[A-Z]/.test(char)) {
        upperGrid.appendChild(card);
      } else if (/[a-z]/.test(char)) {
        lowerGrid.appendChild(card);
      } else if (/[0-9]/.test(char)) {
        numbersGrid.appendChild(card);
      } else {
        symbolsGrid.appendChild(card); // FIXED: symbolsGrid.appendChild(card)
      }
    }
  });
  
  updateStatsBadges();
}

// 7. Tab Control Manager
function setupTabControls() {
  const btnTabUpload = document.getElementById('btnTabUpload');
  const btnTabDraw = document.getElementById('btnTabDraw');
  const tabUpload = document.getElementById('tabUploadWorkspace');
  const tabDraw = document.getElementById('tabDrawWorkspace');
  const appContainer = document.getElementById('appContainer');
  
  btnTabUpload.addEventListener('click', () => {
    btnTabUpload.classList.add('active');
    btnTabDraw.classList.remove('active');
    tabUpload.classList.add('active');
    tabDraw.classList.remove('active');
    appContainer.className = 'app-container mode-upload';
  });
  
  btnTabDraw.addEventListener('click', () => {
    btnTabDraw.classList.add('active');
    btnTabUpload.classList.remove('active');
    tabDraw.classList.add('active');
    tabUpload.classList.remove('active');
    appContainer.className = 'app-container mode-draw';
    renderGraphemeGrid();
  });
}

// Status logger console helper
function logStatus(message, isError = false) {
  const logEl = document.getElementById('processingLog');
  const timestamp = new Date().toTimeString().split(' ')[0];
  const color = isError ? '#f87171' : '#38bdf8';
  logEl.innerHTML += `<div style="color: ${color}">[${timestamp}] ${message}</div>`;
  logEl.scrollTop = logEl.scrollHeight;
}

// 채워진 정사각형 마커 후보를 찾는다. (조명에 따라 임계값을 바꿔 가며 시도)
function findCornerMarkers(gray) {
  const W = gray.cols, H = gray.rows;
  for (const level of [120, 90, 150, 60]) {
    const bin = new cv.Mat(), contours = new cv.MatVector(), hierarchy = new cv.Mat();
    const candidates = [];
    try {
      cv.threshold(gray, bin, level, 255, cv.THRESH_BINARY_INV);
      cv.findContours(bin, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
      for (let i = 0; i < contours.size(); i++) {
        const cnt = contours.get(i);
        const b = cv.boundingRect(cnt);
        const aspect = b.width / b.height;
        const solid = cv.contourArea(cnt) / (b.width * b.height); // 손글씨는 속이 비어 있어 제외된다.
        if (b.width / W > 0.012 && b.width / W < 0.08 && b.height / H > 0.01 && b.height / H < 0.08 &&
            aspect > 0.65 && aspect < 1.5 && solid > 0.75) {
          candidates.push({ x: b.x + b.width / 2, y: b.y + b.height / 2, size: b.width * b.height });
        }
        cnt.delete();
      }
    } finally {
      bin.delete(); contours.delete(); hierarchy.delete();
    }
    const nearest = (cx, cy) => candidates
      .filter(p => (cx === 0) === (p.x < W / 2) && (cy === 0) === (p.y < H / 2))
      .sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0];
    const corners = [nearest(0, 0), nearest(W, 0), nearest(W, H), nearest(0, H)]; // TL, TR, BR, BL
    if (corners.some(c => !c)) continue;
    const sizes = corners.map(c => c.size);
    const [tl, tr, br, bl] = corners;
    const ratio = (Math.hypot(bl.x - tl.x, bl.y - tl.y) + Math.hypot(br.x - tr.x, br.y - tr.y)) /
                  (Math.hypot(tr.x - tl.x, tr.y - tl.y) + Math.hypot(br.x - bl.x, br.y - bl.y));
    // 네 마커의 크기와 배치 비율(3308/2280 = 1.45)이 템플릿과 맞는지 확인
    if (Math.max(...sizes) / Math.min(...sizes) < 3.5 && ratio > 1.1 && ratio < 1.9) return corners;
  }
  return null;
}

// OpenCV perspective warping & slicing logic
function processTemplateImage(imageElement, pageNum) {
  if (!cvLoaded) {
    alert("OpenCV.js 모듈이 로드되지 않았습니다. 잠시만 기다린 뒤 시도해 주세요.");
    return;
  }
  
  logStatus(`Page ${pageNum} 이미지 파일 읽기 완료. 마커 분석 중...`);
  
  const PAGE_W = 2480, PAGE_H = 3508;
  const mats = [];
  const track = (m) => { mats.push(m); return m; };
  let pixels;
  try {
    const src = track(cv.imread(imageElement));
    const gray = track(new cv.Mat());
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
    
    const corners = findCornerMarkers(gray);
    if (!corners) {
      logStatus("에러: 4개의 모퉁이 마커 검출 실패. 네 모퉁이의 검은 사각형이 모두 보이도록 세로로 촬영해 주세요.", true);
      alert("템플릿 코너 마커 검출에 실패했습니다! 촬영 상태를 확인해 주세요.");
      return;
    }
    logStatus("4개 모퉁이 마커 매칭 성공! 원근 왜곡 보정(Warp Perspective) 적용 중...");
    
    const srcPts = track(cv.matFromArray(4, 1, cv.CV_32FC2, corners.flatMap(c => [c.x, c.y])));
    const dstPts = track(cv.matFromArray(4, 1, cv.CV_32FC2, [
      100.5, 100.5, 2380.5, 100.5, 2380.5, 3408.5, 100.5, 3408.5
    ]));
    const M = track(cv.getPerspectiveTransform(srcPts, dstPts));
    const warped = track(new cv.Mat());
    cv.warpPerspective(gray, warped, M, new cv.Size(PAGE_W, PAGE_H), cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar(255, 255, 255, 255));
    pixels = new Uint8Array(warped.data);
    
    const warpedCanvas = document.createElement('canvas');
    cv.imshow(warpedCanvas, warped);
    const previewCanvas = document.getElementById('warpPreviewCanvas');
    previewCanvas.style.display = 'block';
    document.getElementById('warpPlaceholder').style.display = 'none';
    const pCtx = previewCanvas.getContext('2d');
    pCtx.imageSmoothingQuality = 'high';
    pCtx.drawImage(warpedCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
  } catch (err) {
    console.error(err);
    logStatus("에러: 이미지 분석에 실패했습니다. 다른 사진으로 다시 시도해 주세요.", true);
    return;
  } finally {
    mats.forEach(m => m.delete());
  }
  
  document.getElementById('pagePreviewLabel').textContent = `Page ${pageNum} 보정 완료`;
  logStatus("원근 왜곡 보정 성공! 각 그리드 셀 자소 분할 및 실시간 추출 시작...");
  
  const pageChars = pageNum === 1 ? TEMPLATE_PAGE1_CHARS : TEMPLATE_PAGE2_CHARS;
  const gridEl = document.getElementById('slicedCellsGrid');
  gridEl.innerHTML = '';
  
  const page = FontEngine.preparePage(pixels, PAGE_W, PAGE_H, pageChars);
  if (!page.ink) {
    logStatus("에러: 손글씨를 찾지 못했습니다. 진한 검은색 펜으로 작성한 템플릿인지 확인해 주세요.", true);
    return;
  }
  
  const empty = [];
  const found = new Set();
  
  function sliceAndTraceCell(idx) {
    if (idx >= pageChars.length) {
      const missing = [...new Set(empty)].filter(c => !found.has(c));
      logStatus(`Page ${pageNum} 자소 벡터 추출 완료! (${found.size}자 인식)`);
      if (missing.length) logStatus(`비어 있어 기본 모양을 쓰는 글자: ${missing.join(' ')}`, true);
      saveDrawings();
      renderGraphemeGrid();
      setTimeout(generatePreviewFont, 20);
      return;
    }
    
    const char = pageChars[idx];
    try {
      const data = FontEngine.extractCell(page, idx);
      if (data) {
        drawings[char] = { type: 'svg', data };
        found.add(char);
        warmSyllable(char);
      } else {
        empty.push(char);
        if (!found.has(char) && drawings[char] && drawings[char].type === 'svg') delete drawings[char];
      }
      gridEl.appendChild(createCellThumb(char, idx, data));
      gridEl.scrollLeft = gridEl.scrollWidth;
    } catch (err) { // 한 칸의 문제로 전체 추출이 멈추지 않게 한다.
      console.error(err);
      logStatus(`'${char}' 추출 중 오류: ${err.message}`, true);
    }
    setTimeout(() => sliceAndTraceCell(idx + 1), 0);
  }
  
  setTimeout(() => sliceAndTraceCell(0), 10);
}

// 실제로 폰트에 쓰일 벡터 윤곽을 그대로 보여 주는 썸네일
function createCellThumb(char, idx, path) {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 120;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(120 / 512, 0, 0, 120 / 512, -10, 0);
  ctx.fillStyle = '#111111';
  if (path) ctx.fill(new Path2D(path));
  
  const thumbDiv = document.createElement('div');
  thumbDiv.className = 'sliced-cell-thumb';
  thumbDiv.title = `${char} (${idx + 1})${path ? '' : ' - 비어 있음'}`;
  thumbDiv.appendChild(canvas);
  return thumbDiv;
}

function warmSyllable(char) {
  const d = drawings[char];
  if (d && d.data && d.data.length && FontEngine.decompose(char)) FontEngine.splitDrawing(segmentCache, char, d, brushSize);
}

// 저장된 글자의 자소 분리를 조금씩 나눠 처리해 화면이 멈추지 않게 한다.
function warmJamoCache(done) {
  const queue = Object.keys(drawings);
  const step = () => {
    const until = performance.now() + 40;
    while (queue.length && performance.now() < until) warmSyllable(queue.pop());
    if (queue.length) setTimeout(step, 0); else done();
  };
  step();
}

// Drawing Modal Overlay Controller
function openDrawingModal(char) {
  activeChar = char;
  activeCategory = BASIC_CONSONANTS.includes(char) ? 'consonant' : (BASIC_VOWELS.includes(char) ? 'vowel' : 'custom');
  
  undoStack = [];
  redoStack = [];
  
  document.getElementById('modalCharTitle').textContent = `'${char}' 드로잉 패드`;
  
  let descText = "마우스나 터치펜으로 획을 그려 글씨를 만드세요.";
  if (drawings[char] && drawings[char].type === 'svg') {
    descText = "⚠️ 템플릿 스캔으로 생성된 자소입니다. 지우거나 획을 추가하여 교정할 수 있습니다.";
  }
  document.getElementById('modalCharDesc').textContent = descText;
  
  drawingModal.classList.add('active');
  
  setupCanvas();
  renderGrid();
  renderOnionSkin();
  if (chIndicator) chIndicator.textContent = char;
}

function closeDrawingModal() {
  drawingModal.classList.remove('active');
  renderGraphemeGrid();
}

function strokeToSVGPathString(strokes) {
  if (!Array.isArray(strokes)) return "";
  let pathD = "";
  strokes.forEach(stroke => {
    if (Array.isArray(stroke) && stroke.length > 0) {
      pathD += `M ${stroke[0][0]} ${stroke[0][1]} `;
      for (let i = 1; i < stroke.length; i++) {
        if (Array.isArray(stroke[i])) {
          pathD += `L ${stroke[i][0]} ${stroke[i][1]} `;
        }
      }
    }
  });
  return pathD;
}

// 작성하지 않은 로마자/숫자/기호의 기본 모양
const defaultGlyphCache = {};
function getDefaultGlyphPath(char) {
  if (defaultGlyphCache[char] !== undefined) return defaultGlyphCache[char];
  const size = FontEngine.N;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000000';
  ctx.font = '300px Inter, Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(char, size / 2, FontEngine.DEFAULT_BASELINE);
  const data = ctx.getImageData(0, 0, size, size).data;
  const field = new Float32Array(size * size);
  for (let i = 0; i < field.length; i++) field[i] = data[i * 4 + 3] / 255;
  return (defaultGlyphCache[char] = FontEngine.contoursToPath(FontEngine.traceField(field)));
}

// 현재 글자와 레이아웃 설정으로 조합 엔진을 만든다.
function createFontBuilder() {
  return FontEngine.createBuilder({
    getDrawing: (char, withDefault) => {
      const d = drawings[char];
      if (d && d.data && d.data.length) return d;
      if (withDefault && ALL_CHARS.includes(char)) return { type: 'svg', data: getDefaultGlyphPath(char), isDefault: true };
      return null;
    },
    defaultStrokes: DEFAULT_STROKES,
    brushSize,
    layout: layoutSettings,
    cache: segmentCache
  });
}

// 생성한 폰트를 미리보기에 적용한다. (이전 폰트를 제거해 항상 최신 결과가 보이게 함)
function showPreviewFont(buffer) {
  const face = new FontFace('JamoCraftFont', buffer);
  previewFace = face;
  return face.load().then(() => {
    if (previewFace !== face) return;
    [...document.fonts].forEach(f => { if (f.family.replace(/["']/g, '') === 'JamoCraftFont') document.fonts.delete(f); });
    document.fonts.add(face);
    previewOutput.style.fontFamily = "'JamoCraftFont', sans-serif";
  }).catch(err => console.error('미리보기 폰트 적용 실패:', err));
}

// 미리보기: 입력한 글자만 담은 작은 폰트를 만든다.
function generatePreviewFont() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    try {
      const builder = createFontBuilder();
      const glyphs = [];
      new Set(previewTextarea.value + ' ').forEach(char => {
        const g = char.length === 1 && char >= ' ' ? builder.glyph(char) : null;
        if (g) glyphs.push({ code: char.charCodeAt(0), ...g });
      });
      showPreviewFont(FontEngine.buildTTF(glyphs, { family: 'JamoCraftPreview' }));
    } catch (err) {
      console.error('Error generating preview font:', err);
    }
  }, 60);
}

// Full TTF Font Compiler
function compileFontProcess() {
  const btnGen = document.getElementById('btnGenerate');
  const btnDown = document.getElementById('btnDownload');
  
  btnGen.disabled = true;
  btnDown.disabled = true;
  progressBar.style.display = 'block';
  progressFill.style.width = '0%';
  progressFill.style.backgroundColor = '';
  statusText.textContent = '폰트 컴파일 작업 빌드 시작...';
  
  const fail = (err) => {
    console.error(err);
    statusText.textContent = '컴파일 중 에러 발생: ' + err.message;
    btnGen.disabled = false;
    btnDown.disabled = !window.compiledFontBlob;
  };
  
  const totalSyllables = 11172;
  const glyphs = [];
  let builder, currentIdx = 0;
  
  function compileChunk() {
    try {
      if (!builder) {
        builder = createFontBuilder();
        const others = new Set([' ', ...Object.values(COMPAT_JAMO_MAP), ...EXTRA_CHARS, ...ALL_CHARS.filter(c => !FontEngine.decompose(c))]);
        others.forEach(char => {
          const g = builder.glyph(char);
          if (g) glyphs.push({ code: char.charCodeAt(0), ...g });
        });
      }
      const until = performance.now() + 40;
      while (currentIdx < totalSyllables && performance.now() < until) {
        const code = 0xAC00 + currentIdx++;
        glyphs.push({ code, ...builder.glyph(String.fromCharCode(code)) });
      }
      const pct = Math.round((currentIdx / totalSyllables) * 100);
      progressFill.style.width = pct + '%';
      statusText.textContent = `글자 구조 조합 중... (${currentIdx} / ${totalSyllables}자, ${pct}%)`;
      
      if (currentIdx < totalSyllables) setTimeout(compileChunk, 0);
      else finalizeFontCompilation(glyphs, fail);
    } catch (err) {
      fail(err);
    }
  }
  
  setTimeout(compileChunk, 10);
}

const FONT_NAMES = {
  gothic: ['ModuFont Gothic', '모두의폰트 단정체'],
  cute: ['ModuFont Cute', '모두의폰트 귀염체'],
  handwriting: ['ModuFont Handwriting', '모두의폰트 손글씨'],
  custom: ['ModuFont Custom', '모두의폰트 사용자지정']
};

const FONT_NAME_KEY = 'jamocraft3_fontName';
let compiledGlyphs = null;
let compiledName = '';
let compiledPreset = '';

// 사용자가 정한 이름. 비워 두면 프리셋 기본 이름을 쓴다.
function getFontNames(preset) {
  const custom = document.getElementById('fontNameInput').value
    .normalize('NFC').replace(/[\u0000-\u001f\u007f\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim().replace(/^\.+|\.+$/g, '').trim();
  return custom ? [custom, custom] : (FONT_NAMES[preset] || FONT_NAMES.custom);
}

// 현재 이름으로 TTF를 만든다. 이름만 바뀌었다면 글자를 다시 조합하지 않는다.
function packFont() {
  const [family, familyKo] = getFontNames(compiledPreset);
  const buffer = FontEngine.buildTTF(compiledGlyphs, { family, familyKo });
  window.compiledFontBlob = new Blob([buffer], { type: 'font/ttf' });
  compiledName = familyKo;
  return buffer;
}

function setupFontName() {
  const input = document.getElementById('fontNameInput');
  try { input.value = localStorage.getItem(FONT_NAME_KEY) || ''; } catch (e) { /* 저장소 사용 불가 */ }
  input.addEventListener('input', () => {
    try { localStorage.setItem(FONT_NAME_KEY, input.value); } catch (e) { /* 저장소 사용 불가 */ }
  });
}

function finalizeFontCompilation(glyphs, fail) {
  statusText.textContent = 'TrueType 파일 패키지 패킹 중...';
  
  setTimeout(() => {
    try {
      compiledGlyphs = glyphs;
      compiledPreset = activePreset;
      showPreviewFont(packFont());
      
      statusText.textContent = '폰트 생성이 완료되었습니다!';
      progressFill.style.backgroundColor = '#10b981';
      document.getElementById('btnGenerate').disabled = false;
      document.getElementById('btnDownload').disabled = false;
      
      setTimeout(() => {
        progressBar.style.display = 'none';
        progressFill.style.width = '0%';
        progressFill.style.backgroundColor = '';
        statusText.textContent = '';
      }, 3000);
    } catch (err) {
      fail(err);
    }
  }, 50);
}

// PDF Template Generator (Print document)
function exportDrawingsToPDF() {
  const container = document.getElementById('printTemplateContainer');
  container.innerHTML = ''; // clear previous
  
  // Page 1: Page 1 characters
  const page1 = document.createElement('div');
  page1.className = 'print-page';
  page1.innerHTML = `
    <div class="print-marker tl"></div>
    <div class="print-marker tr"></div>
    <div class="print-marker bl"></div>
    <div class="print-marker br"></div>
    <div class="print-header">모두의 폰트 생성기 - 손글씨 제작 템플릿 (1/2 페이지)</div>
    <div class="print-footer">저작권 © 창순기획. All rights reserved.</div>
  `;
  
  const grid1 = document.createElement('div');
  grid1.className = 'print-grid';
  
  TEMPLATE_PAGE1_CHARS.forEach((char, idx) => {
    const cell = document.createElement('div');
    cell.className = 'print-cell';
    
    const label = document.createElement('div');
    label.className = 'print-cell-label';
    label.textContent = `${String(idx+1).padStart(3, '0')}: ${char}`;
    cell.appendChild(label);
    
    const d = drawings[char];
    if (d) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 512 512");
      svg.setAttribute("class", "print-cell-svg");
      
      let pathD = "";
      if (Array.isArray(d) && d.length > 0) {
        pathD = strokeToSVGPathString(d);
      } else if (d.type === 'svg' && d.data) {
        pathD = d.data;
      } else if (d.type === 'strokes' && d.data && d.data.length > 0) {
        pathD = strokeToSVGPathString(d.data);
      }
      
      if (pathD) {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathD);
        path.setAttribute("fill", d.type === 'svg' ? "#000000" : "none");
        path.setAttribute("stroke", d.type === 'svg' ? "none" : "#000000");
        path.setAttribute("stroke-width", "16");
        path.setAttribute("stroke-linecap", "round");
        path.setAttribute("stroke-linejoin", "round");
        svg.appendChild(path);
        cell.appendChild(svg);
      }
    }
    
    grid1.appendChild(cell);
  });
  page1.appendChild(grid1);
  container.appendChild(page1);
  
  // Page 2: Page 2 characters
  const page2 = document.createElement('div');
  page2.className = 'print-page';
  page2.innerHTML = `
    <div class="print-marker tl"></div>
    <div class="print-marker tr"></div>
    <div class="print-marker bl"></div>
    <div class="print-marker br"></div>
    <div class="print-header">모두의 폰트 생성기 - 손글씨 제작 템플릿 (2/2 페이지)</div>
    <div class="print-footer">저작권 © 창순기획. All rights reserved.</div>
  `;
  
  const grid2 = document.createElement('div');
  grid2.className = 'print-grid';
  
  TEMPLATE_PAGE2_CHARS.forEach((char, idx) => {
    const cell = document.createElement('div');
    cell.className = 'print-cell';
    
    const label = document.createElement('div');
    label.className = 'print-cell-label';
    label.textContent = `${String(idx+73).padStart(3, '0')}: ${char}`;
    cell.appendChild(label);
    
    const d = drawings[char];
    if (d) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 512 512");
      svg.setAttribute("class", "print-cell-svg");
      
      let pathD = "";
      if (Array.isArray(d) && d.length > 0) {
        pathD = strokeToSVGPathString(d);
      } else if (d.type === 'svg' && d.data) {
        pathD = d.data;
      } else if (d.type === 'strokes' && d.data && d.data.length > 0) {
        pathD = strokeToSVGPathString(d.data);
      }
      
      if (pathD) {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathD);
        path.setAttribute("fill", d.type === 'svg' ? "#000000" : "none");
        path.setAttribute("stroke", d.type === 'svg' ? "none" : "#000000");
        path.setAttribute("stroke-width", "16");
        path.setAttribute("stroke-linecap", "round");
        path.setAttribute("stroke-linejoin", "round");
        svg.appendChild(path);
        cell.appendChild(svg);
      }
    }
    
    grid2.appendChild(cell);
  });
  page2.appendChild(grid2);
  container.appendChild(page2);
  
  window.print();
}

// Setup UI Event Listeners
function setupEventListeners() {
  const getCoordinates = (e) => {
    const rect = drawCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const x = ((clientX - rect.left) / rect.width) * drawCanvas.width;
    const y = ((clientY - rect.top) / rect.height) * drawCanvas.height;
    return [Math.round(x), Math.round(y)];
  };
  
  const startDrawing = (e) => {
    e.preventDefault();
    isDrawing = true;
    currentStroke = [getCoordinates(e)];
    
    drawCtx.beginPath();
    drawCtx.moveTo(currentStroke[0][0], currentStroke[0][1]);
    
    const d = drawings[activeChar];
    if (d && d.type === 'strokes') {
      undoStack.push(JSON.parse(JSON.stringify(d.data)));
    } else if (d && d.type === 'svg') {
      undoStack.push(d.data);
    } else {
      undoStack.push([]);
    }
    redoStack = [];
  };
  
  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const pt = getCoordinates(e);
    currentStroke.push(pt);
    
    drawCtx.lineTo(pt[0], pt[1]);
    drawCtx.strokeStyle = '#ffffff';
    drawCtx.lineWidth = brushSize;
    drawCtx.stroke();
  };
  
  const stopDrawing = () => {
    if (!isDrawing) return;
    isDrawing = false;
    
    if (currentStroke.length > 0) {
      const d = drawings[activeChar];
      if (d && d.type === 'svg') {
        // 스캔 윤곽에 새 획을 합쳐 다시 윤곽선으로 만든다.
        const field = FontEngine.rasterStrokes([currentStroke], brushSize, FontEngine.rasterPath(d.data));
        drawings[activeChar].data = FontEngine.contoursToPath(FontEngine.traceField(field));
      } else {
        if (!drawings[activeChar] || drawings[activeChar].type !== 'strokes') {
          drawings[activeChar] = { type: 'strokes', data: [] };
        }
        drawings[activeChar].data.push(currentStroke);
      }
      
      saveDrawings();
      generatePreviewFont();
      redrawMainCanvas();
    }
    currentStroke = [];
  };
  
  drawCanvas.addEventListener('mousedown', startDrawing);
  drawCanvas.addEventListener('mousemove', draw);
  window.addEventListener('mouseup', stopDrawing);
  
  drawCanvas.addEventListener('touchstart', startDrawing);
  drawCanvas.addEventListener('touchmove', draw, { passive: false });
  window.addEventListener('touchend', stopDrawing);
  
  document.getElementById('btnClear').addEventListener('click', () => {
    if (confirm('현재 그림을 모두 지우시겠습니까?')) {
      const d = drawings[activeChar];
      if (d && d.type === 'svg') {
        undoStack.push(d.data);
        drawings[activeChar] = { type: 'svg', data: "" };
      } else {
        undoStack.push(d ? JSON.parse(JSON.stringify(d.data)) : []);
        drawings[activeChar] = { type: 'strokes', data: [] };
      }
      redoStack = [];
      saveDrawings();
      redrawMainCanvas();
      generatePreviewFont();
    }
  });
  
  document.getElementById('btnUndo').addEventListener('click', () => {
    if (undoStack.length === 0) return;
    const current = drawings[activeChar];
    
    if (current) {
      redoStack.push(current.type === 'strokes' ? JSON.parse(JSON.stringify(current.data)) : current.data);
    } else {
      redoStack.push([]);
    }
    
    const prev = undoStack.pop();
    if (typeof prev === 'string') {
      drawings[activeChar] = { type: 'svg', data: prev };
    } else {
      drawings[activeChar] = { type: 'strokes', data: prev };
    }
    
    saveDrawings();
    redrawMainCanvas();
    generatePreviewFont();
  });
  
  document.getElementById('btnRedo').addEventListener('click', () => {
    if (redoStack.length === 0) return;
    const current = drawings[activeChar];
    
    if (current) {
      undoStack.push(current.type === 'strokes' ? JSON.parse(JSON.stringify(current.data)) : current.data);
    } else {
      undoStack.push([]);
    }
    
    const next = redoStack.pop();
    if (typeof next === 'string') {
      drawings[activeChar] = { type: 'svg', data: next };
    } else {
      drawings[activeChar] = { type: 'strokes', data: next };
    }
    
    saveDrawings();
    redrawMainCanvas();
    generatePreviewFont();
  });
  
  document.getElementById('btnCopyTemplate').addEventListener('click', () => {
    if (confirm('가이드라인을 작업 캔버스로 복사하시겠습니까? (기존 그림은 지워집니다)')) {
      const d = drawings[activeChar];
      if (d) {
        undoStack.push(d.type === 'strokes' ? JSON.parse(JSON.stringify(d.data)) : d.data);
      } else {
        undoStack.push([]);
      }
      
      const guideData = DEFAULT_STROKES[activeChar];
      if (guideData) {
        drawings[activeChar] = { type: 'strokes', data: JSON.parse(JSON.stringify(guideData)) };
      } else {
        const sysSVG = getDefaultGlyphPath(activeChar);
        drawings[activeChar] = { type: 'svg', data: sysSVG };
      }
      
      redoStack = [];
      saveDrawings();
      redrawMainCanvas();
      generatePreviewFont();
    }
  });
  
  const onionSkinChk = document.getElementById('onionSkinChk');
  onionSkinChk.addEventListener('change', () => {
    onionSkinEnabled = onionSkinChk.checked;
    renderOnionSkin();
  });
  
  const gridChk = document.getElementById('gridChk');
  gridChk.addEventListener('change', () => {
    gridEnabled = gridChk.checked;
    renderGrid();
  });
  
  brushSlider.addEventListener('input', () => {
    brushSize = parseInt(brushSlider.value);
    brushVal.textContent = brushSize + 'px';
    drawCtx.lineWidth = brushSize;
    redrawMainCanvas();
    renderOnionSkin();
  });
  
  document.getElementById('btnModalClose').addEventListener('click', closeDrawingModal);
  document.getElementById('btnModalCancel').addEventListener('click', closeDrawingModal);
  document.getElementById('btnModalSave').addEventListener('click', closeDrawingModal);
  
  [1, 2].forEach(pageNum => {
    document.getElementById('uploadPage' + pageNum).addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        processTemplateImage(img, pageNum);
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        logStatus("에러: 이 이미지 형식은 브라우저가 열 수 없습니다. JPG 또는 PNG로 저장해 올려 주세요.", true);
      };
      img.src = url;
    });
  });
  
  document.getElementById('btnGenerate').addEventListener('click', compileFontProcess);
  
  document.getElementById('btnDownload').addEventListener('click', () => {
    if (!window.compiledFontBlob) return;
    const btnDown = document.getElementById('btnDownload');
    const origText = btnDown.innerHTML;
    btnDown.disabled = true;
    btnDown.innerHTML = '⏳ TTF 파일 준비 중...';
    progressBar.style.display = 'block';
    progressFill.style.width = '50%';
    statusText.textContent = 'TTF 파일 다운로드 준비 중...';

    setTimeout(() => {
      try {
        if (getFontNames(compiledPreset)[1] !== compiledName) packFont(); // 생성 후 이름을 바꾼 경우
        const blob = window.compiledFontBlob;
        progressFill.style.width = '100%';
        statusText.textContent = '다운로드가 시작되었습니다!';
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${compiledName}.ttf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } finally {
        btnDown.disabled = false;
        btnDown.innerHTML = origText;
        setTimeout(() => {
          progressBar.style.display = 'none';
          progressFill.style.width = '0%';
          statusText.textContent = '';
        }, 2000);
      }
    }, 30);
  });
  
  document.getElementById('btnDownloadPdf').addEventListener('click', exportDrawingsToPDF);
  
  previewTextarea.addEventListener('input', () => {
    previewOutput.textContent = previewTextarea.value;
    generatePreviewFont();
  });
  
  window.addEventListener('keydown', (e) => {
    if (!drawingModal.classList.contains('active')) return;
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      e.preventDefault();
      document.getElementById('btnUndo').click();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
      e.preventDefault();
      document.getElementById('btnRedo').click();
    }
  });
}

// 18. Layout Adjustment Event Listeners & Presets
function setupSliders() {
  const sliders = [
    'choScaleX', 'choScaleY', 'choOffsetX', 'choOffsetY',
    'jungScaleX', 'jungScaleY', 'jungOffsetX', 'jungOffsetY',
    'jongScaleX', 'jongScaleY', 'jongOffsetX', 'jongOffsetY',
    'letterSpacing'
  ];
  
  sliders.forEach(id => {
    const slider = document.getElementById(id);
    const valDisp = document.getElementById(id + 'Val');
    
    if (slider && valDisp) {
      slider.value = layoutSettings[id];
      valDisp.textContent = formatSliderVal(id, layoutSettings[id]);
      
      slider.addEventListener('input', () => {
        layoutSettings[id] = parseFloat(slider.value);
        valDisp.textContent = formatSliderVal(id, layoutSettings[id]);
        setPresetActive('custom');
        generatePreviewFont();
      });
    }
  });
}

function formatSliderVal(id, val) {
  if (id.includes('Scale')) return Math.round(val * 100) + '%';
  return val > 0 ? '+' + val : val;
}

function setupPresetButtons() {
  const presets = ['gothic', 'cute', 'handwriting'];
  presets.forEach(p => {
    const btn = document.getElementById('btnPreset_' + p);
    if (btn) {
      btn.addEventListener('click', () => {
        applyPreset(p);
      });
    }
  });
}

function applyPreset(presetName) {
  activePreset = presetName;
  layoutSettings = { ...PRESETS[presetName] };
  setPresetActive(presetName);
  
  Object.keys(layoutSettings).forEach(id => {
    if (id === 'name') return;
    const slider = document.getElementById(id);
    const valDisp = document.getElementById(id + 'Val');
    if (slider && valDisp) {
      slider.value = layoutSettings[id];
      valDisp.textContent = formatSliderVal(id, layoutSettings[id]);
    }
  });
  
  generatePreviewFont();
}

function setPresetActive(presetName) {
  activePreset = presetName;
  document.getElementById('fontNameInput').placeholder = (FONT_NAMES[presetName] || FONT_NAMES.custom)[1];
  document.querySelectorAll('.btn-preset').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById('btnPreset_' + presetName);
  if (activeBtn) activeBtn.classList.add('active');
}
