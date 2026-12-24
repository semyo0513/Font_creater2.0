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
const TEMPLATE_PAGE1_CHARS = [
  "가", "나", "다", "라", "마", "바", "사", "아", "자", "차", "카", "타", "파", "하", "까", "따", "빠", "싸", "짜",
  "아", "애", "야", "얘", "어", "에", "여", "예", "오", "와", "왜", "외", "요", "우", "워", "웨", "위", "유", "으", "의", "이",
  "각", "간", "갇", "갈", "갉", "갊", "갋", "갌", "갍", "갎", "갏", "감", "갑", "값", "갓", "갔", "강", "갖", "갗", "같", "갚", "갛", "개", "객", "갠", "갤",
  ".", ",", "!", "?", "-", "~"
];

const TEMPLATE_PAGE2_CHARS = [
  "A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z",
  "a","b","c","d","e","f","g","h","i","j","k","l","m","n","o","p","q","r","s","t","u","v","w","x","y","z",
  "0","1","2","3","4","5","6","7","8","9",
  "@", "#", "$", "%", "^", "&", "*", "(", ")", "₩"
];

const TEMPLATE_CHARS = [...TEMPLATE_PAGE1_CHARS, ...TEMPLATE_PAGE2_CHARS]; // Total 144 characters from PDF grid
const ALL_CHARS = [...TEMPLATE_CHARS]; // Fixed 144 characters set

// Jamo Extraction Reference Maps
const JAMO_MAP = {
  // Consonants (14) - extract from '가' series
  'ㄱ': { ref: '가', part: 'left' },
  'ㄴ': { ref: '나', part: 'left' },
  'ㄷ': { ref: '다', part: 'left' },
  'ㄹ': { ref: '라', part: 'left' },
  'ㅁ': { ref: '마', part: 'left' },
  'ㅂ': { ref: '바', part: 'left' },
  'ㅅ': { ref: '사', part: 'left' },
  'ㅇ': { ref: '아', part: 'left' },
  'ㅈ': { ref: '자', part: 'left' },
  'ㅊ': { ref: '차', part: 'left' },
  'ㅋ': { ref: '카', part: 'left' },
  'ㅌ': { ref: '타', part: 'left' },
  'ㅍ': { ref: '파', part: 'left' },
  'ㅎ': { ref: '하', part: 'left' },
  
  // Double consonants (5) - extract from '까' series
  'ㄲ': { ref: '까', part: 'left' },
  'ㄸ': { ref: '따', part: 'left' },
  'ㅃ': { ref: '빠', part: 'left' },
  'ㅆ': { ref: '싸', part: 'left' },
  'ㅉ': { ref: '짜', part: 'left' },
  
  // Vowels - extract from '아' series (index 19~)
  'ㅏ': { ref: '아', part: 'right' },
  'ㅓ': { ref: '어', part: 'right' },
  'ㅗ': { ref: '오', part: 'bottom' },
  'ㅜ': { ref: '우', part: 'bottom' },
  'ㅡ': { ref: '으', part: 'bottom' },
  'ㅣ': { ref: '이', part: 'right' },
  
  // Additional vowels directly drawn on template
  'ㅐ': { ref: '애', part: 'right' },
  'ㅑ': { ref: '야', part: 'right' },
  'ㅒ': { ref: '얘', part: 'right' },
  'ㅔ': { ref: '에', part: 'right' },
  'ㅕ': { ref: '여', part: 'right' },
  'ㅖ': { ref: '예', part: 'right' },
  'ㅘ': { ref: '와', part: 'bottom' },
  'ㅙ': { ref: '왜', part: 'bottom' },
  'ㅚ': { ref: '외', part: 'bottom' },
  'ㅛ': { ref: '요', part: 'bottom' },
  'ㅝ': { ref: '워', part: 'bottom' },
  'ㅞ': { ref: '웨', part: 'bottom' },
  'ㅟ': { ref: '위', part: 'bottom' },
  'ㅠ': { ref: '유', part: 'bottom' },
  'ㅢ': { ref: '의', part: 'bottom' }
};

// Jongseong (final consonants) extraction mapping from cells 041-066
const JONG_MAP = {
  'ㄱ': '각', 'ㄴ': '간', 'ㄷ': '갇', 'ㄹ': '갈', 'ㄺ': '갉', 'ㄻ': '갊', 'ㄼ': '갋', 'ㄽ': '갌',
  'ㄾ': '갍', 'ㄿ': '갎', 'ㅀ': '갏', 'ㅁ': '감', 'ㅂ': '갑', 'ㅄ': '값', 'ㅅ': '갓', 'ㅆ': '갔',
  'ㅇ': '강', 'ㅈ': '갖', 'ㅊ': '갗', 'ㅌ': '같', 'ㅍ': '갚', 'ㅎ': '갛'
};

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

// Compiler states
let compiledFont = null;
let fontBlobUrl = null;
let cvLoaded = false;

// Layout Presets
const PRESETS = {
  gothic: {
    name: '단정한 고딕',
    choScaleX: 1.0, choScaleY: 1.0, choOffsetX: 0, choOffsetY: 0,
    jungScaleX: 1.0, jungScaleY: 1.0, jungOffsetX: 0, jungOffsetY: 0,
    jongScaleX: 1.0, jongScaleY: 1.0, jongOffsetX: 0, jongOffsetY: 0,
    letterSpacing: 0
  },
  cute: {
    name: '동글동글 귀여운',
    choScaleX: 1.15, choScaleY: 1.1, choOffsetX: -15, choOffsetY: 20,
    jungScaleX: 0.85, jungScaleY: 0.9, jungOffsetX: 10, jungOffsetY: 10,
    jongScaleX: 0.8, jongScaleY: 0.8, jongOffsetX: 0, jongOffsetY: -25,
    letterSpacing: 25
  },
  handwriting: {
    name: '내추럴 손글씨',
    choScaleX: 0.95, choScaleY: 0.95, choOffsetX: 10, choOffsetY: -10,
    jungScaleX: 0.95, jungScaleY: 1.0, jungOffsetX: -10, jungOffsetY: 15,
    jongScaleX: 0.9, jongScaleY: 0.9, jongOffsetX: -15, jongOffsetY: 5,
    letterSpacing: 15
  },
  custom: {
    name: '사용자 지정'
  }
};
let activePreset = 'handwriting';
let layoutSettings = { ...PRESETS.handwriting };

// Hangeul syllable table constants
const CHOSEONG = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const JUNGSEONG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
const JONGSEONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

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
  setupTabControls();
  renderGrid();
  renderGraphemeGrid();
  setupEventListeners();
  
  // Apply preset default
  applyPreset('handwriting');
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
    const saved = localStorage.getItem('jamocraft2_drawings');
    if (saved) {
      const parsed = JSON.parse(saved);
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
    localStorage.setItem('jamocraft2_drawings', JSON.stringify(drawings));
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
      const p2d = new Path2D(d.data);
      drawCtx.stroke(p2d);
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
      thumb.innerHTML = `<svg viewBox="0 0 512 512"><path d="${d.data}"/></svg>`;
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

// OpenCV perspective warping & slicing logic
function processTemplateImage(imageElement, pageNum) {
  if (!cvLoaded) {
    alert("OpenCV.js 모듈이 로드되지 않았습니다. 잠시만 기다린 뒤 시도해 주세요.");
    return;
  }
  
  logStatus(`Page ${pageNum} 이미지 파일 읽기 완료. 마커 분석 중...`);
  
  let src;
  try {
    src = cv.imread(imageElement);
  } catch (err) {
    logStatus("에러: 이미지 데이터를 OpenCV 매트릭스로 생성하지 못했습니다.", true);
    return;
  }
  
  const imgW = src.cols;
  const imgH = src.rows;
  
  // 1. Grayscale & Binary Threshold
  let gray = new cv.Mat();
  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
  let thresh = new cv.Mat();
  cv.threshold(gray, thresh, 120, 255, cv.THRESH_BINARY_INV);
  
  // 2. Find Contours
  let contours = new cv.MatVector();
  let hierarchy = new cv.Mat();
  cv.findContours(thresh, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
  
  // 3. Filter Contours to detect A4 corners (nominal width ~3.2% of W, height ~2.3% of H)
  let candidates = [];
  for (let i = 0; i < contours.size(); ++i) {
    let cnt = contours.get(i);
    let rect = cv.boundingRect(cnt);
    let aspect = rect.width / rect.height;
    
    let wRatio = rect.width / imgW;
    let hRatio = rect.height / imgH;
    
    if (wRatio > 0.015 && wRatio < 0.08 &&
        hRatio > 0.015 && hRatio < 0.08 &&
        aspect > 0.7 && aspect < 1.35) {
      candidates.push(rect);
    }
  }
  
  logStatus(`후보 마커 검출 수: ${candidates.length}개. 모퉁이 매칭 시도...`);
  
  // 4. Identify four corners
  let tl = null, tr = null, bl = null, br = null;
  let minTL = Infinity, minTR = Infinity, minBL = Infinity, minBR = Infinity;
  
  candidates.forEach(rect => {
    let cx = rect.x + rect.width / 2;
    let cy = rect.y + rect.height / 2;
    
    let dTL = cx * cx + cy * cy;
    let dTR = (cx - imgW) * (cx - imgW) + cy * cy;
    let dBL = cx * cx + (cy - imgH) * (cy - imgH);
    let dBR = (cx - imgW) * (cx - imgW) + (cy - imgH) * (cy - imgH);
    
    if (dTL < minTL) { minTL = dTL; tl = rect; }
    if (dTR < minTR) { minTR = dTR; tr = rect; }
    if (dBL < minBL) { minBL = dBL; bl = rect; }
    if (dBR < minBR) { minBR = dBR; br = rect; }
  });
  
  if (!tl || !tr || !bl || !br) {
    logStatus("에러: 4개의 모퉁이 마커 검출 실패. 수평이 맞고 테두리가 잘리지 않은 고해상도 촬영본을 업로드해 주세요.", true);
    src.delete(); gray.delete(); thresh.delete(); contours.delete(); hierarchy.delete();
    alert("템플릿 코너 마커 검출에 실패했습니다! 촬영 상태를 확인해 주세요.");
    return;
  }
  
  logStatus("4개 모퉁이 마커 매칭 성공! 원근 왜곡 보정(Warp Perspective) 적용 중...");
  
  // Center points of detected markers
  let srcPts = cv.matFromArray(4, 1, cv.CV_32FC2, [
    tl.x + tl.width/2, tl.y + tl.height/2,
    tr.x + tr.width/2, tr.y + tr.height/2,
    br.x + br.width/2, br.y + br.height/2,
    bl.x + bl.width/2, bl.y + bl.height/2
  ]);
  
  // Canonical destination points: 2480 x 3508 coordinates
  let dstPts = cv.matFromArray(4, 1, cv.CV_32FC2, [
    100.5, 100.5,
    2380.5, 100.5,
    2380.5, 3408.5,
    100.5, 3408.5
  ]);
  
  let M = cv.getPerspectiveTransform(srcPts, dstPts);
  let warped = new cv.Mat();
  let dsize = new cv.Size(2480, 3508);
  cv.warpPerspective(src, warped, M, dsize, cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar());
  
  // Render warped image to hidden canvas to slice
  let warpedCanvas = document.createElement('canvas');
  warpedCanvas.width = 2480;
  warpedCanvas.height = 3508;
  cv.imshow(warpedCanvas, warped);
  
  // Draw warped image preview to `#warpPreviewCanvas`
  const previewCanvas = document.getElementById('warpPreviewCanvas');
  const pCtx = previewCanvas.getContext('2d');
  previewCanvas.style.display = 'block';
  document.getElementById('warpPlaceholder').style.display = 'none';
  pCtx.drawImage(warpedCanvas, 0, 0, 500, 707);
  
  document.getElementById('pagePreviewLabel').textContent = `Page ${pageNum} 보정 완료`;
  logStatus("원근 왜곡 보정 성공! 각 그리드 셀 자소 분할 및 실시간 추출 시작...");
  
  src.delete(); gray.delete(); thresh.delete(); contours.delete(); hierarchy.delete();
  srcPts.delete(); dstPts.delete(); M.delete(); warped.delete();
  
  // 5. Grid Slicing (9 rows x 8 cols = 72 cells)
  const xCoords = [141, 416, 691, 966, 1241, 1516, 1791, 2066];
  const yCoords = [281, 626, 971, 1316, 1661, 2006, 2351, 2695, 3041];
  const cropW = 234;
  const cropH = 254;
  const padX = 20;
  const padY = 70;
  
  const gridEl = document.getElementById('slicedCellsGrid');
  gridEl.innerHTML = ''; // Clear previous thumbs
  
  const pageChars = pageNum === 1 ? TEMPLATE_PAGE1_CHARS : TEMPLATE_PAGE2_CHARS;
  
  function sliceAndTraceCell(r, c) {
    const idx = r * 8 + c;
    if (idx >= 72) {
      logStatus(`Page ${pageNum} 자소 벡터 추출 및 동기화 완료!`);
      saveDrawings();
      setTimeout(() => {
        try {
          generatePreviewFont();
        } catch (e) {
          console.error('Preview font generation error:', e);
        }
      }, 20);
      return;
    }
    
    const char = pageChars[idx];
    const x = xCoords[c];
    const y = yCoords[r];
    
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = cropW;
    tempCanvas.height = cropH;
    const tempCtx = tempCanvas.getContext('2d');
    
    tempCtx.drawImage(warpedCanvas, x + padX, y + padY, cropW, cropH, 0, 0, cropW, cropH);
    
    const imgData = tempCtx.getImageData(0, 0, cropW, cropH);
    const data = imgData.data;
    let minGray = 255, maxGray = 0;
    for (let i = 0; i < data.length; i += 4) {
      const g = 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2];
      if (g < minGray) minGray = g;
      if (g > maxGray) maxGray = g;
    }
    const adaptiveThresh = (maxGray - minGray > 30) ? Math.min(185, Math.max(90, (minGray + maxGray) * 0.55)) : 140;
    for (let i = 0; i < data.length; i += 4) {
      const grayVal = 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2];
      const thresholdVal = grayVal < adaptiveThresh ? 0 : 255;
      data[i] = thresholdVal;
      data[i+1] = thresholdVal;
      data[i+2] = thresholdVal;
      data[i+3] = 255;
    }
    tempCtx.putImageData(imgData, 0, 0);
    
    const tracerOptions = {
      ltres: 2.5,
      qtres: 2.5,
      strokewidth: 1.0,
      pathomit: 32,
      pal: [{r:0,g:0,b:0,a:255},{r:255,g:255,b:255,a:255}],
      linefilter: true
    };
    
    const svgStr = ImageTracer.imagedataToSVG(imgData, tracerOptions);
    
    const domParser = new DOMParser();
    const doc = domParser.parseFromString(svgStr, "image/svg+xml");
    const paths = doc.querySelectorAll("path");
    let combinedD = "";
    paths.forEach(p => {
      combinedD += p.getAttribute("d") + " ";
    });
    
    if (combinedD.trim().length > 0) {
      const scaledD = scaleTracedPath(combinedD, cropW, cropH);
      drawings[char] = { type: 'svg', data: scaledD };
    } else {
      delete drawings[char];
    }
    
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = 46;
    thumbCanvas.height = 50;
    const tCtx = thumbCanvas.getContext('2d');
    tCtx.drawImage(tempCanvas, 0, 0, 46, 50);
    
    const thumbDiv = document.createElement('div');
    thumbDiv.className = 'sliced-cell-thumb';
    thumbDiv.title = `${char} (${idx+1})`;
    thumbDiv.appendChild(thumbCanvas);
    gridEl.appendChild(thumbDiv);
    
    const nextR = Math.floor((idx + 1) / 8);
    const nextC = (idx + 1) % 8;
    setTimeout(() => sliceAndTraceCell(nextR, nextC), 1);
  }
  
  setTimeout(() => sliceAndTraceCell(0, 0), 10);
}

// Robust SVG Path Tokenizer & Normalizer Engine
function getSVGPathNormalizedSubpaths(dString) {
  if (!dString || typeof dString !== 'string') return [];
  
  const tokenRegex = /([a-df-z])|([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)/gi;
  const tokens = [];
  let m;
  while ((m = tokenRegex.exec(dString)) !== null) {
    if (m[1]) {
      tokens.push(m[1]);
    } else if (m[2]) {
      const val = parseFloat(m[2]);
      if (!isNaN(val)) tokens.push(val);
    }
  }
  
  let i = 0;
  let curX = 0, curY = 0;
  let startX = 0, startY = 0;
  let currentCmd = '';
  
  const subpaths = [];
  let currentSubpath = [];
  
  while (i < tokens.length) {
    let token = tokens[i];
    if (typeof token === 'string') {
      currentCmd = token;
      i++;
    } else {
      if (!currentCmd) { i++; continue; }
      if (currentCmd === 'M') currentCmd = 'L';
      else if (currentCmd === 'm') currentCmd = 'l';
    }
    
    const isRel = currentCmd === currentCmd.toLowerCase();
    const cmd = currentCmd.toUpperCase();
    
    if (cmd === 'M') {
      if (i + 1 >= tokens.length || typeof tokens[i] !== 'number' || typeof tokens[i+1] !== 'number') break;
      let x = tokens[i++];
      let y = tokens[i++];
      if (isRel) { x += curX; y += curY; }
      curX = x; curY = y;
      startX = x; startY = y;
      
      if (currentSubpath.length > 0) {
        subpaths.push(currentSubpath);
        currentSubpath = [];
      }
      currentSubpath.push({ type: 'M', x, y });
    } else if (cmd === 'L') {
      if (i + 1 >= tokens.length || typeof tokens[i] !== 'number' || typeof tokens[i+1] !== 'number') break;
      let x = tokens[i++];
      let y = tokens[i++];
      if (isRel) { x += curX; y += curY; }
      curX = x; curY = y;
      currentSubpath.push({ type: 'L', x, y });
    } else if (cmd === 'H') {
      if (i >= tokens.length || typeof tokens[i] !== 'number') break;
      let x = tokens[i++];
      if (isRel) x += curX;
      curX = x;
      currentSubpath.push({ type: 'L', x: curX, y: curY });
    } else if (cmd === 'V') {
      if (i >= tokens.length || typeof tokens[i] !== 'number') break;
      let y = tokens[i++];
      if (isRel) y += curY;
      curY = y;
      currentSubpath.push({ type: 'L', x: curX, y: curY });
    } else if (cmd === 'Q') {
      if (i + 3 >= tokens.length || typeof tokens[i] !== 'number') break;
      let x1 = tokens[i++], y1 = tokens[i++], x = tokens[i++], y = tokens[i++];
      if (isRel) { x1 += curX; y1 += curY; x += curX; y += curY; }
      curX = x; curY = y;
      currentSubpath.push({ type: 'Q', x1, y1, x, y });
    } else if (cmd === 'C') {
      if (i + 5 >= tokens.length || typeof tokens[i] !== 'number') break;
      let x1 = tokens[i++], y1 = tokens[i++], x2 = tokens[i++], y2 = tokens[i++], x = tokens[i++], y = tokens[i++];
      if (isRel) { x1 += curX; y1 += curY; x2 += curX; y2 += curY; x += curX; y += curY; }
      curX = x; curY = y;
      currentSubpath.push({ type: 'C', x1, y1, x2, y2, x, y });
    } else if (cmd === 'Z') {
      curX = startX; curY = startY;
      currentSubpath.push({ type: 'Z' });
    } else {
      i++;
    }
  }
  
  if (currentSubpath.length > 0) {
    subpaths.push(currentSubpath);
  }
  
  return subpaths;
}

function scaleTracedPath(dString, imgW, imgH) {
  if (!dString) return "";
  const subpaths = getSVGPathNormalizedSubpaths(dString);
  const tx = (x) => ((x / imgW) * 400 + 56);
  const ty = (y) => ((y / imgH) * 400 + 56);
  
  let result = "";
  subpaths.forEach(sub => {
    sub.forEach(cmd => {
      if (cmd.type === 'M') result += `M ${tx(cmd.x).toFixed(1)} ${ty(cmd.y).toFixed(1)} `;
      else if (cmd.type === 'L') result += `L ${tx(cmd.x).toFixed(1)} ${ty(cmd.y).toFixed(1)} `;
      else if (cmd.type === 'Q') result += `Q ${tx(cmd.x1).toFixed(1)} ${ty(cmd.y1).toFixed(1)} ${tx(cmd.x).toFixed(1)} ${ty(cmd.y).toFixed(1)} `;
      else if (cmd.type === 'C') result += `C ${tx(cmd.x1).toFixed(1)} ${ty(cmd.y1).toFixed(1)} ${tx(cmd.x2).toFixed(1)} ${ty(cmd.y2).toFixed(1)} ${tx(cmd.x).toFixed(1)} ${ty(cmd.y).toFixed(1)} `;
      else if (cmd.type === 'Z') result += "Z ";
    });
  });
  return result.trim();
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
  updateWorkspaceInfo();
}

function closeDrawingModal() {
  drawingModal.classList.remove('active');
  renderGraphemeGrid();
}

// Dynamic Jamo Extraction Algorithm
function extractPart(drawing, partType) {
  if (!drawing) return null;
  
  if (drawing.type === 'strokes') {
    const filteredStrokes = drawing.data.filter(stroke => {
      if (!stroke || stroke.length === 0) return false;
      let sumX = 0;
      let sumY = 0;
      stroke.forEach(p => { sumX += p[0]; sumY += p[1]; });
      const cx = sumX / stroke.length;
      const cy = sumY / stroke.length;
      
      if (partType === 'left') return cx < 250;
      if (partType === 'right') return cx >= 242;
      if (partType === 'top') return cy < 250;
      if (partType === 'bottom') return cy >= 242;
      return true;
    });
    return { type: 'strokes', data: filteredStrokes };
  } else if (drawing.type === 'svg' && drawing.data) {
    const subpaths = getSVGPathNormalizedSubpaths(drawing.data);
    const filteredSubpaths = subpaths.filter(sub => {
      let sumX = 0, sumY = 0, count = 0;
      sub.forEach(cmd => {
        if (cmd.x !== undefined && cmd.y !== undefined) {
          sumX += cmd.x; sumY += cmd.y; count++;
        }
      });
      if (count === 0) return false;
      const cx = sumX / count;
      const cy = sumY / count;
      
      if (partType === 'left') return cx < 250;
      if (partType === 'right') return cx >= 242;
      if (partType === 'top') return cy < 250;
      if (partType === 'bottom') return cy >= 242;
      return true;
    });
    
    let result = "";
    filteredSubpaths.forEach(sub => {
      sub.forEach(cmd => {
        if (cmd.type === 'M') result += `M ${cmd.x.toFixed(1)} ${cmd.y.toFixed(1)} `;
        else if (cmd.type === 'L') result += `L ${cmd.x.toFixed(1)} ${cmd.y.toFixed(1)} `;
        else if (cmd.type === 'Q') result += `Q ${cmd.x1.toFixed(1)} ${cmd.y1.toFixed(1)} ${cmd.x.toFixed(1)} ${cmd.y.toFixed(1)} `;
        else if (cmd.type === 'C') result += `C ${cmd.x1.toFixed(1)} ${cmd.y1.toFixed(1)} ${cmd.x2.toFixed(1)} ${cmd.y2.toFixed(1)} ${cmd.x.toFixed(1)} ${cmd.y.toFixed(1)} `;
        else if (cmd.type === 'Z') result += "Z ";
      });
    });
    
    return { type: 'svg', data: result.trim() };
  }
  
  return null;
}

function getComponentBounds(component) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  if (!component) return null;

  if (component.type === 'strokes' && Array.isArray(component.data)) {
    component.data.forEach(stroke => {
      if (!Array.isArray(stroke)) return;
      stroke.forEach(p => {
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      });
    });
  } else if (component.type === 'svg' && component.data) {
    const subpaths = getSVGPathNormalizedSubpaths(component.data);
    subpaths.forEach(sub => {
      sub.forEach(cmd => {
        const pts = [];
        if (cmd.x !== undefined && cmd.y !== undefined) pts.push([cmd.x, cmd.y]);
        if (cmd.x1 !== undefined && cmd.y1 !== undefined) pts.push([cmd.x1, cmd.y1]);
        if (cmd.x2 !== undefined && cmd.y2 !== undefined) pts.push([cmd.x2, cmd.y2]);
        pts.forEach(([x, y]) => {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        });
      });
    });
  }

  if (minX === Infinity) return null;
  return {
    minX, minY, maxX, maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2
  };
}

function centerComponent(component, partType, role = '') {
  const bounds = getComponentBounds(component);
  if (!bounds) return component;

  // Normalize component into a centered 420x420 box inside 512x512 canvas
  const targetSize = 420;
  let scaleX = targetSize / bounds.width;
  let scaleY = targetSize / bounds.height;

  // Preserve aspect ratio with gentle clamping so thin strokes (like 'ㅣ' or 'ㅡ') don't explode
  const uniformScale = Math.min(scaleX, scaleY, 2.2);
  let finalSX = uniformScale;
  let finalSY = uniformScale;

  // Role-specific shape adaptation: horizontal-vowel chosung ('고', '구') is wider & flatter than vertical-vowel ('가')
  if (role === 'cho-horiz') {
    finalSX *= 1.12;
    finalSY *= 0.84;
  }

  const newCx = bounds.cx * finalSX;
  const newCy = bounds.cy * finalSY;
  const dx = 256 - newCx;
  const dy = 256 - newCy;

  if (component.type === 'strokes') {
    const shifted = transformStrokes(component.data, finalSX, finalSY, dx, dy);
    return { type: 'strokes', data: shifted };
  } else {
    const offX = (dx + (256 * finalSX)) - 256;
    const offY = (dy + (256 * finalSY)) - 256;
    const shifted = transformSVGPath(component.data, finalSX, finalSY, offX, offY);
    return { type: 'svg', data: shifted };
  }
}

function getDynamicJamo(jamo, role) {
  if (role === 'jong') {
    const refChar = JONG_MAP[jamo];
    if (refChar) {
      const refDrawing = drawings[refChar];
      if (refDrawing) {
        const extracted = extractPart(refDrawing, 'bottom');
        if (extracted && (extracted.type === 'svg' ? extracted.data.trim() : extracted.data.length) > 0) {
          return centerComponent(extracted, 'bottom');
        }
      }
    }
    const mapping = JAMO_MAP[jamo];
    if (mapping) {
      const refCharDefault = mapping.ref || mapping.vert;
      const refDrawing = drawings[refCharDefault];
      if (refDrawing) {
        const part = mapping.part || 'left';
        const extracted = extractPart(refDrawing, part);
        if (extracted && (extracted.type === 'svg' ? extracted.data.trim() : extracted.data.length) > 0) {
          return centerComponent(extracted, part, role);
        }
      }
    }
  } else {
    const mapping = JAMO_MAP[jamo];
    if (mapping) {
      const refChar = mapping.ref || (role === 'cho-vert' ? mapping.vert : mapping.horiz);
      const refDrawing = drawings[refChar];
      if (refDrawing) {
        const part = mapping.part || (role === 'cho-vert' ? 'left' : 'top');
        const extracted = extractPart(refDrawing, part);
        if (extracted && (extracted.type === 'svg' ? extracted.data.trim() : extracted.data.length) > 0) {
          return centerComponent(extracted, part, role);
        }
      }
    }
  }
  
  // Default strokes fallback
  const fallback = { type: 'strokes', data: DEFAULT_STROKES[jamo] || [] };
  return centerComponent(fallback, '', role);
}

// Stroke coordinates transformations
function transformStrokes(strokes, scaleX, scaleY, offsetX, offsetY) {
  return strokes.map(stroke => 
    stroke.map(p => [
      p[0] * scaleX + offsetX,
      p[1] * scaleY + offsetY
    ])
  );
}

// Transform SVG Path in 512x512 space (scaled relative to center)
function transformSVGPath(dString, scaleX, scaleY, offsetX, offsetY) {
  if (!dString) return "";
  const subpaths = getSVGPathNormalizedSubpaths(dString);
  const tx = (x) => ((x - 256) * scaleX + 256 + offsetX);
  const ty = (y) => ((y - 256) * scaleY + 256 + offsetY);
  
  let result = "";
  subpaths.forEach(sub => {
    sub.forEach(cmd => {
      if (cmd.type === 'M') result += `M ${tx(cmd.x).toFixed(1)} ${ty(cmd.y).toFixed(1)} `;
      else if (cmd.type === 'L') result += `L ${tx(cmd.x).toFixed(1)} ${ty(cmd.y).toFixed(1)} `;
      else if (cmd.type === 'Q') result += `Q ${tx(cmd.x1).toFixed(1)} ${ty(cmd.y1).toFixed(1)} ${tx(cmd.x).toFixed(1)} ${ty(cmd.y).toFixed(1)} `;
      else if (cmd.type === 'C') result += `C ${tx(cmd.x1).toFixed(1)} ${ty(cmd.y1).toFixed(1)} ${tx(cmd.x2).toFixed(1)} ${ty(cmd.y2).toFixed(1)} ${tx(cmd.x).toFixed(1)} ${ty(cmd.y).toFixed(1)} `;
      else if (cmd.type === 'Z') result += "Z ";
    });
  });
  return result.trim();
}

// Fetch drawing state model or basic fallbacks
function getGraphemeDrawing(char) {
  if (drawings[char]) {
    let d = drawings[char];
    if (Array.isArray(d)) {
      d = { type: 'strokes', data: d };
    }
    if (d.type === 'strokes' && !d.data) d.data = [];
    if (d.type === 'svg' && !d.data) d.data = "";
    return d;
  }
  if (DEFAULT_STROKES[char]) {
    return { type: 'strokes', data: DEFAULT_STROKES[char] };
  }
  if (ALL_CHARS.includes(char) && char.length === 1) {
    const systemSVG = getDefaultGlyphPath(char);
    if (systemSVG) {
      return { type: 'svg', data: systemSVG };
    }
  }
  return { type: 'strokes', data: [] };
}

// Synthesize compound drawings
function getCompositeDrawing(char) {
  if (BASIC_CONSONANTS.includes(char) || BASIC_VOWELS.includes(char) || !TEMPLATE_CHARS.includes(char)) {
    return getGraphemeDrawing(char);
  }
  
  if (char === 'ㄲ') return composeDoubleConsonant('ㄱ');
  if (char === 'ㄸ') return composeDoubleConsonant('ㄷ');
  if (char === 'ㅃ') return composeDoubleConsonant('ㅂ');
  if (char === 'ㅆ') return composeDoubleConsonant('ㅅ');
  if (char === 'ㅉ') return composeDoubleConsonant('ㅈ');
  
  if (char === 'ㅐ') return composeCompoundVowel('ㅏ', 'ㅣ', 0.5, 0.4, 280);
  if (char === 'ㅒ') return composeCompoundVowel('ㅑ', 'ㅣ', 0.5, 0.4, 280);
  if (char === 'ㅔ') return composeCompoundVowel('ㅓ', 'ㅣ', 0.45, 0.4, 280);
  if (char === 'ㅖ') return composeCompoundVowel('ㅕ', 'ㅣ', 0.45, 0.4, 280);
  if (char === 'ㅚ') return composeCompoundVowel('ㅗ', 'ㅣ', 0.5, 0.4, 260);
  if (char === 'ㅟ') return composeCompoundVowel('ㅜ', 'ㅣ', 0.5, 0.4, 260);
  if (char === 'ㅢ') return composeCompoundVowel('ㅡ', 'ㅣ', 0.55, 0.4, 280);
  
  if (char === 'ㅘ') return composeOverlapVowels('ㅗ', 'ㅏ');
  if (char === 'ㅙ') return composeOverlapVowels('ㅗ', 'ㅐ');
  if (char === 'ㅝ') return composeOverlapVowels('ㅜ', 'ㅓ');
  if (char === 'ㅞ') return composeOverlapVowels('ㅜ', 'ㅔ');
  
  if (char === 'ㄳ') return composeDoubleJongseongs('ㄱ', 'ㅅ');
  if (char === 'ㅈ') return composeDoubleJongseongs('ㄴ', 'ㅈ'); // fallback composite final consonants
  if (char === 'ㄶ') return composeDoubleJongseongs('ㄴ', 'ㅎ');
  if (char === 'ㄺ') return composeDoubleJongseongs('ㄹ', 'ㄱ');
  if (char === 'ㄻ') return composeDoubleJongseongs('ㄹ', 'ㅁ');
  if (char === 'ㄼ') return composeDoubleJongseongs('ㄹ', 'ㅂ');
  if (char === 'ㄽ') return composeDoubleJongseongs('ㄹ', 'ㅅ');
  if (char === 'ㄾ') return composeDoubleJongseongs('ㄹ', 'ㅌ');
  if (char === 'ㄿ') return composeDoubleJongseongs('ㄹ', 'ㅍ');
  if (char === 'ㅀ') return composeDoubleJongseongs('ㄹ', 'ㅎ');
  if (char === 'ㅄ') return composeDoubleJongseongs('ㅂ', 'ㅅ');
  
  return getGraphemeDrawing(char);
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

function getDefaultGlyphPath(char) {
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = 256;
  tempCanvas.height = 256;
  const tempCtx = tempCanvas.getContext('2d');
  tempCtx.fillStyle = '#ffffff';
  tempCtx.fillRect(0, 0, 256, 256);
  tempCtx.fillStyle = '#000000';
  tempCtx.font = '160px Inter, Outfit, sans-serif';
  tempCtx.textAlign = 'center';
  tempCtx.textBaseline = 'middle';
  tempCtx.fillText(char, 128, 128);
  
  const imgData = tempCtx.getImageData(0, 0, 256, 256);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const grayVal = 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2];
    const thresholdVal = grayVal < 140 ? 0 : 255;
    data[i] = thresholdVal;
    data[i+1] = thresholdVal;
    data[i+2] = thresholdVal;
    data[i+3] = 255;
  }
  
  const svgStr = ImageTracer.imagedataToSVG(imgData, {
    ltres: 2.5,
    qtres: 2.5,
    strokewidth: 1.0,
    pathomit: 32,
    pal: [{r:0,g:0,b:0,a:255},{r:255,g:255,b:255,a:255}],
    linefilter: true
  });
  
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgStr, "image/svg+xml");
  const pathEl = doc.querySelector("path");
  if (pathEl) {
    const d = pathEl.getAttribute("d");
    return scaleTracedPath(d, 256, 256);
  }
  return "";
}

// Syllable Layout & Assembly Engine (Cho + Jung + Jong)
function assembleSyllableDrawing(cho, jung, jong) {
  const vIndex = JUNGSEONG.indexOf(jung);
  const hasJong = !!jong;
  
  const isVertical = [0, 1, 2, 3, 4, 5, 6, 7, 20].includes(vIndex);
  const isHorizontal = [8, 12, 13, 17, 18].includes(vIndex);
  
  const choDraw = getDynamicJamo(cho, isVertical ? 'cho-vert' : 'cho-horiz');
  const jungDraw = getDynamicJamo(jung, 'jung');
  const jongDraw = jong ? getDynamicJamo(jong, 'jong') : null;
  
  let layoutType = 1;
  if (hasJong) {
    layoutType = isVertical ? 4 : (isHorizontal ? 5 : 6);
  } else {
    layoutType = isVertical ? 1 : (isHorizontal ? 2 : 3);
  }
  
  const cSX = layoutSettings.choScaleX;
  const cSY = layoutSettings.choScaleY;
  const cOX = layoutSettings.choOffsetX;
  const cOY = layoutSettings.choOffsetY;
  
  const vSX = layoutSettings.jungScaleX;
  const vSY = layoutSettings.jungScaleY;
  const vOX = layoutSettings.jungOffsetX;
  const vOY = layoutSettings.jungOffsetY;
  
  const tSX = layoutSettings.jongScaleX;
  const tSY = layoutSettings.jongScaleY;
  const tOX = layoutSettings.jongOffsetX;
  const tOY = layoutSettings.jongOffsetY;
  
  let composedPaths = [];
  
  const addComponent = (drawObj, scaleX, scaleY, offsetX, offsetY) => {
    if (drawObj.type === 'strokes') {
      const trans = transformStrokes(drawObj.data, scaleX, scaleY, offsetX, offsetY);
      composedPaths.push({ type: 'strokes', data: trans });
    } else {
      const offX = (offsetX + (256 * scaleX)) - 256;
      const offY = (offsetY + (256 * scaleY)) - 256;
      const trans = transformSVGPath(drawObj.data, scaleX, scaleY, offX, offY);
      composedPaths.push({ type: 'svg', data: trans });
    }
  };
  
  switch(layoutType) {
    case 1:
      addComponent(choDraw, cSX * 0.58, cSY * 0.88, cOX + 15, cOY + 25);
      addComponent(jungDraw, vSX * 0.55, vSY * 0.96, vOX + 225, vOY + 10);
      break;
      
    case 2:
      addComponent(choDraw, cSX * 0.78, cSY * 0.56, cOX + 56, cOY + 15);
      addComponent(jungDraw, vSX * 0.88, vSY * 0.52, vOX + 30, vOY + 235);
      break;
      
    case 3:
      addComponent(choDraw, cSX * 0.52, cSY * 0.52, cOX + 25, cOY + 20);
      addComponent(jungDraw, vSX * 0.92, vSY * 0.92, vOX + 20, vOY + 20);
      break;
      
    case 4:
      addComponent(choDraw, cSX * 0.54, cSY * 0.58, cOX + 15, cOY + 10);
      addComponent(jungDraw, vSX * 0.52, vSY * 0.62, vOX + 230, vOY + 5);
      addComponent(jongDraw, tSX * 0.74, tSY * 0.46, tOX + 66, tOY + 275);
      break;
      
    case 5:
      addComponent(choDraw, cSX * 0.72, cSY * 0.44, cOX + 72, cOY + 10);
      addComponent(jungDraw, vSX * 0.84, vSY * 0.42, vOX + 40, vOY + 175);
      addComponent(jongDraw, tSX * 0.72, tSY * 0.44, tOX + 72, tOY + 285);
      break;
      
    case 6:
      addComponent(choDraw, cSX * 0.48, cSY * 0.48, cOX + 25, cOY + 10);
      addComponent(jungDraw, vSX * 0.86, vSY * 0.62, vOX + 35, vOY + 10);
      addComponent(jongDraw, tSX * 0.70, tSY * 0.44, tOX + 76, tOY + 285);
      break;
  }
  
  return composedPaths;
}

// Path Compilation & Vector Scaling Utilities
function parseAndScaleSVGPath(dString) {
  const path = new opentype.Path();
  if (!dString) return path;
  
  const subpaths = getSVGPathNormalizedSubpaths(dString);
  const tx = (x) => Math.round((x / 512) * 800 + 100);
  const ty = (y) => Math.round((1.0 - y / 512) * 800 - 100);
  
  subpaths.forEach(sub => {
    sub.forEach(cmd => {
      if (cmd.type === 'M' && Number.isFinite(cmd.x) && Number.isFinite(cmd.y)) path.moveTo(tx(cmd.x), ty(cmd.y));
      else if (cmd.type === 'L' && Number.isFinite(cmd.x) && Number.isFinite(cmd.y)) path.lineTo(tx(cmd.x), ty(cmd.y));
      else if (cmd.type === 'Q' && Number.isFinite(cmd.x1) && Number.isFinite(cmd.y1) && Number.isFinite(cmd.x) && Number.isFinite(cmd.y)) path.quadraticCurveTo(tx(cmd.x1), ty(cmd.y1), tx(cmd.x), ty(cmd.y));
      else if (cmd.type === 'C' && Number.isFinite(cmd.x1) && Number.isFinite(cmd.y1) && Number.isFinite(cmd.x2) && Number.isFinite(cmd.y2) && Number.isFinite(cmd.x) && Number.isFinite(cmd.y)) path.bezierCurveTo(tx(cmd.x1), ty(cmd.y1), tx(cmd.x2), ty(cmd.y2), tx(cmd.x), ty(cmd.y));
      else if (cmd.type === 'Z') path.close();
    });
  });
  
  return path;
}

function simplifyPoints(points, tolerance = 5) {
  if (points.length <= 2) return points;
  const result = [points[0]];
  let prev = points[0];
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const dx = p[0] - prev[0];
    const dy = p[1] - prev[1];
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist >= tolerance) {
      result.push(p);
      prev = p;
    }
  }
  result.push(points[points.length - 1]);
  return result;
}

function strokeToPath(points, fontRadius) {
  if (points.length === 0) return null;
  
  const simplified = simplifyPoints(points, 5);
  const fontPoints = simplified.map(p => {
    const fx = (p[0] / 512) * 800 + 100;
    const fy = (1.0 - p[1] / 512) * 800 - 100;
    return [fx, fy];
  });
  
  if (fontPoints.length === 1) {
    const p = fontPoints[0];
    const path = new opentype.Path();
    path.moveTo(p[0] - fontRadius, p[1] - fontRadius);
    path.lineTo(p[0] + fontRadius, p[1] - fontRadius);
    path.lineTo(p[0] + fontRadius, p[1] + fontRadius);
    path.lineTo(p[0] - fontRadius, p[1] + fontRadius);
    path.close();
    return path;
  }
  
  const leftSide = [];
  const rightSide = [];
  
  for (let i = 0; i < fontPoints.length; i++) {
    const p = fontPoints[i];
    let dx, dy;
    
    if (i === 0) {
      dx = fontPoints[1][0] - p[0];
      dy = fontPoints[1][1] - p[1];
    } else if (i === fontPoints.length - 1) {
      dx = p[0] - fontPoints[i-1][0];
      dy = p[1] - fontPoints[i-1][1];
    } else {
      const dx1 = p[0] - fontPoints[i-1][0];
      const dy1 = p[1] - fontPoints[i-1][1];
      const dx2 = fontPoints[i+1][0] - p[0];
      const dy2 = fontPoints[i+1][1] - p[1];
      
      const len1 = Math.sqrt(dx1*dx1 + dy1*dy1) || 1;
      const len2 = Math.sqrt(dx2*dx2 + dy2*dy2) || 1;
      
      dx = (dx1/len1 + dx2/len2) / 2;
      dy = (dy1/len1 + dy2/len2) / 2;
    }
    
    const len = Math.sqrt(dx*dx + dy*dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    
    leftSide.push([p[0] + nx * fontRadius, p[1] + ny * fontRadius]);
    rightSide.push([p[0] - nx * fontRadius, p[1] - ny * fontRadius]);
  }
  
  const path = new opentype.Path();
  path.moveTo(leftSide[0][0], leftSide[0][1]);
  
  for (let i = 1; i < leftSide.length; i++) {
    path.lineTo(leftSide[i][0], leftSide[i][1]);
  }
  
  const lastR = rightSide[rightSide.length - 1];
  path.lineTo(lastR[0], lastR[1]);
  
  for (let i = rightSide.length - 2; i >= 0; i--) {
    path.lineTo(rightSide[i][0], rightSide[i][1]);
  }
  
  path.close();
  return path;
}

// Convert composed components lists to OpenType path outline
function buildOutlinePath(composedPaths, fontRadius) {
  const combinedPath = new opentype.Path();
  
  composedPaths.forEach(comp => {
    if (comp.type === 'strokes') {
      comp.data.forEach(stroke => {
        const p = strokeToPath(stroke, fontRadius);
        if (p) combinedPath.commands.push(...p.commands);
      });
    } else if (comp.type === 'svg') {
      const p = parseAndScaleSVGPath(comp.data);
      if (p) combinedPath.commands.push(...p.commands);
    }
  });
  
  return combinedPath;
}

// Fast Preview Font Generator
function generatePreviewFont() {
  const previewText = previewTextarea.value + "다람쥐헌쳇바퀴에타고파동해물과백두산이마르고닳도록강남스타일ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ@#$%&";
  const uniqueChars = new Set();
  
  for (let i = 0; i < previewText.length; i++) {
    const code = previewText.charCodeAt(i);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      uniqueChars.add(previewText[i]);
    } else if (code in COMPAT_JAMO_MAP) {
      uniqueChars.add(previewText[i]);
    } else if (ALL_CHARS.includes(previewText[i])) {
      uniqueChars.add(previewText[i]);
    }
  }
  
  const glyphsList = [];
  
  const notdefPath = new opentype.Path();
  notdefPath.moveTo(100, -100);
  notdefPath.lineTo(100, 700);
  notdefPath.lineTo(900, 700);
  notdefPath.lineTo(900, -100);
  notdefPath.close();
  
  glyphsList.push(new opentype.Glyph({
    name: '.notdef', advanceWidth: 1000, path: notdefPath
  }));
  
  const fontRadius = (brushSize / 2) * (800 / 512);
  const widthSpacing = Math.max(200, 1000 + (layoutSettings.letterSpacing || 0));
  
  uniqueChars.forEach(char => {
    const code = char.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) return;
    
    let pathObj;
    if (COMPAT_JAMO_MAP[code]) {
      const jChar = COMPAT_JAMO_MAP[code];
      const comp = [getCompositeDrawing(jChar)];
      pathObj = buildOutlinePath(comp, fontRadius);
    } else if (ALL_CHARS.includes(char)) {
      const comp = [getCompositeDrawing(char)];
      pathObj = buildOutlinePath(comp, fontRadius);
    }
    
    if (pathObj) {
      glyphsList.push(new opentype.Glyph({
        name: 'char' + code,
        unicode: code,
        advanceWidth: widthSpacing,
        path: pathObj
      }));
    }
  });
  
  uniqueChars.forEach(char => {
    const code = char.charCodeAt(0);
    if (code < 0xAC00 || code > 0xD7A3) return;
    
    const SIndex = code - 0xAC00;
    const TCount = 28;
    const VCount = 21;
    const LIndex = Math.floor(SIndex / (VCount * TCount));
    const VIndex = Math.floor((SIndex % (VCount * TCount)) / TCount);
    const TIndex = SIndex % TCount;
    
    const cho = CHOSEONG[LIndex];
    const jung = JUNGSEONG[VIndex];
    const jong = JONGSEONG[TIndex];
    
    const comp = assembleSyllableDrawing(cho, jung, jong);
    const pathObj = buildOutlinePath(comp, fontRadius);
    
    glyphsList.push(new opentype.Glyph({
      name: 'uni' + code.toString(16).toUpperCase(),
      unicode: code,
      advanceWidth: widthSpacing,
      path: pathObj
    }));
  });
  
  try {
    const previewFont = new opentype.Font({
      familyName: 'JamoCraftPreview',
      styleName: 'Medium',
      unitsPerEm: 1000,
      ascender: 800,
      descender: -200,
      glyphs: glyphsList
    });
    
    const buffer = previewFont.toArrayBuffer();
    const blob = new Blob([buffer], { type: 'font/opentype' });
    
    if (fontBlobUrl) URL.revokeObjectURL(fontBlobUrl);
    fontBlobUrl = URL.createObjectURL(blob);
    
    let style = document.getElementById('preview-font-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'preview-font-style';
      document.head.appendChild(style);
    }
    
    style.innerHTML = `
      @font-face {
        font-family: 'JamoCraftFont';
        src: url('${fontBlobUrl}') format('opentype');
      }
    `;
    
    previewOutput.style.fontFamily = "'JamoCraftFont', sans-serif";
  } catch (err) {
    console.error('Error generating preview font:', err);
  }
}

// Full TTF Font Compiler
function compileFontProcess() {
  const btnGen = document.getElementById('btnGenerate');
  const btnDown = document.getElementById('btnDownload');
  
  btnGen.disabled = true;
  btnDown.disabled = true;
  progressBar.style.display = 'block';
  progressFill.style.width = '0%';
  statusText.textContent = '폰트 컴파일 작업 빌드 시작...';
  
  const totalSyllables = 11172;
  const glyphsList = [];
  
  const notdefPath = new opentype.Path();
  notdefPath.moveTo(100, -100);
  notdefPath.lineTo(100, 700);
  notdefPath.lineTo(900, 700);
  notdefPath.lineTo(900, -100);
  notdefPath.close();
  
  glyphsList.push(new opentype.Glyph({
    name: '.notdef', advanceWidth: 1000, path: notdefPath
  }));
  
  const fontRadius = (brushSize / 2) * (800 / 512);
  const widthSpacing = Math.max(200, 1000 + (layoutSettings.letterSpacing || 0));
  
  const baseCodes = new Set();
  baseCodes.add(32); // Ensure space (U+0020) is always present
  Object.keys(COMPAT_JAMO_MAP).forEach(code => {
    const c = parseInt(code);
    if (c < 0xAC00 || c > 0xD7A3) baseCodes.add(c);
  });
  ALL_CHARS.forEach(char => {
    const c = char.charCodeAt(0);
    if (c < 0xAC00 || c > 0xD7A3) baseCodes.add(c);
  });
  
  baseCodes.forEach(code => {
    const char = String.fromCharCode(code);
    let comp;
    if (COMPAT_JAMO_MAP[code]) {
      comp = [getCompositeDrawing(COMPAT_JAMO_MAP[code])];
    } else {
      comp = [getCompositeDrawing(char)];
    }
    
    const pathObj = buildOutlinePath(comp, fontRadius);
    if (pathObj) {
      glyphsList.push(new opentype.Glyph({
        name: 'char' + code,
        unicode: code,
        advanceWidth: widthSpacing,
        path: pathObj
      }));
    }
  });
  
  let currentIdx = 0;
  
  function compileChunk() {
    const chunkSize = 1200;
    const end = Math.min(currentIdx + chunkSize, totalSyllables);
    
    for (; currentIdx < end; currentIdx++) {
      const code = 0xAC00 + currentIdx;
      
      const SIndex = currentIdx;
      const TCount = 28;
      const VCount = 21;
      const LIndex = Math.floor(SIndex / (VCount * TCount));
      const VIndex = Math.floor((SIndex % (VCount * TCount)) / TCount);
      const TIndex = SIndex % TCount;
      
      const cho = CHOSEONG[LIndex];
      const jung = JUNGSEONG[VIndex];
      const jong = JONGSEONG[TIndex];
      
      const comp = assembleSyllableDrawing(cho, jung, jong);
      const pathObj = buildOutlinePath(comp, fontRadius);
      
      glyphsList.push(new opentype.Glyph({
        name: 'uni' + code.toString(16).toUpperCase(),
        unicode: code,
        advanceWidth: widthSpacing,
        path: pathObj
      }));
    }
    
    const pct = Math.round((currentIdx / totalSyllables) * 100);
    progressFill.style.width = pct + '%';
    statusText.textContent = `글자 구조 조합 중... (${currentIdx} / ${totalSyllables}자, ${pct}%)`;
    
    if (currentIdx < totalSyllables) {
      setTimeout(compileChunk, 1);
    } else {
      finalizeFontCompilation(glyphsList);
    }
  }
  
  setTimeout(compileChunk, 10);
}

function finalizeFontCompilation(glyphsList) {
  statusText.textContent = 'TrueType 파일 패키지 패킹 중...';
  
  setTimeout(() => {
    try {
      // Deduplicate by unicode and sort ascending (keeping .notdef at index 0) for valid cmap Format 4
      const notdef = glyphsList[0];
      const seen = new Set();
      const sortedGlyphs = glyphsList
        .slice(1)
        .filter(g => {
          if (typeof g.unicode !== 'number' || g.unicode <= 0 || seen.has(g.unicode)) return false;
          seen.add(g.unicode);
          return true;
        })
        .sort((a, b) => a.unicode - b.unicode);

      compiledFont = new opentype.Font({
        familyName: `ModuFont_${activePreset}`,
        styleName: 'Regular',
        unitsPerEm: 1000,
        ascender: 800,
        descender: -200,
        glyphs: [notdef, ...sortedGlyphs]
      });
      
      statusText.textContent = '폰트 생성이 완료되었습니다!';
      progressFill.style.backgroundColor = '#10b981';
      
      const buffer = compiledFont.toArrayBuffer();
      const blob = new Blob([buffer], { type: 'font/ttf' });
      window.compiledFontBlob = blob;
      if (fontBlobUrl) URL.revokeObjectURL(fontBlobUrl);
      fontBlobUrl = URL.createObjectURL(blob);
      
      let style = document.getElementById('preview-font-style');
      if (!style) {
        style = document.createElement('style');
        style.id = 'preview-font-style';
        document.head.appendChild(style);
      }
      
      style.innerHTML = `
        @font-face {
          font-family: 'JamoCraftFont';
          src: url('${fontBlobUrl}') format('opentype');
        }
      `;
      previewOutput.style.fontFamily = "'JamoCraftFont', sans-serif";
      
      if (window.FontFace && document.fonts) {
        try {
          const fontFace = new FontFace('JamoCraftFont', buffer);
          fontFace.load().then(loadedFont => {
            document.fonts.add(loadedFont);
            previewOutput.style.fontFamily = "'JamoCraftFont', sans-serif";
          }).catch(e => console.warn('FontFace load error:', e));
        } catch (e) {
          console.warn('FontFace construct error:', e);
        }
      }
      
      document.getElementById('btnGenerate').disabled = false;
      document.getElementById('btnDownload').disabled = false;
      
      setTimeout(() => {
        progressBar.style.display = 'none';
        progressFill.style.width = '0%';
        progressFill.style.backgroundColor = '';
        statusText.textContent = '';
      }, 3000);
      
    } catch (err) {
      console.error(err);
      statusText.textContent = '컴파일 중 에러 발생: ' + err.message;
      document.getElementById('btnGenerate').disabled = false;
    }
  }, 100);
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
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", "#000000");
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
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", "#000000");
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
        const newPath = strokeToSVGPathString(currentStroke);
        drawings[activeChar].data = (d.data + " " + newPath).trim();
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
  
  document.getElementById('uploadPage1').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => processTemplateImage(img, 1);
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
  
  document.getElementById('uploadPage2').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => processTemplateImage(img, 2);
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
  
  document.getElementById('btnGenerate').addEventListener('click', compileFontProcess);
  
  document.getElementById('btnDownload').addEventListener('click', () => {
    if (!compiledFont && !window.compiledFontBlob) return;
    const btnDown = document.getElementById('btnDownload');
    const origText = btnDown.innerHTML;
    btnDown.disabled = true;
    btnDown.innerHTML = '⏳ TTF 파일 준비 중...';
    progressBar.style.display = 'block';
    progressFill.style.width = '50%';
    statusText.textContent = 'TTF 파일 다운로드 준비 중...';

    setTimeout(() => {
      try {
        let blob = window.compiledFontBlob;
        if (!blob && compiledFont) {
          const buffer = compiledFont.toArrayBuffer();
          blob = new Blob([buffer], { type: 'font/ttf' });
          window.compiledFontBlob = blob;
        }
        progressFill.style.width = '100%';
        statusText.textContent = '다운로드가 시작되었습니다!';
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `모두의폰트생성기_${activePreset}_${new Date().toISOString().slice(0, 10)}.ttf`;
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
  document.querySelectorAll('.btn-preset').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById('btnPreset_' + presetName);
  if (activeBtn) activeBtn.classList.add('active');
}
