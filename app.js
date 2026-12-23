/**
 * OpenWay Code - Community Pathways to Computer Science
 * Unified 60-Minute Interactive Controller
 */

const MIDDLE_EARTH_SLIDES = [
  {
    step: 1,
    title: "1. Hobbiton (The Shire)",
    badge: "Location 1 of 7",
    caption: "The Fellowship starts at Hobbiton: coordinate (5, 8).",
    src: "assets/middle_earth_slides/middle_earth_slide_0.png"
  },
  {
    step: 2,
    title: "2. Lorien",
    badge: "Location 2 of 7",
    caption: "Stop 2 arrives: Lorien at coordinate (6.5, 10.5). Notice how far across the Misty Mountains this is!",
    src: "assets/middle_earth_slides/middle_earth_slide_1.png"
  },
  {
    step: 3,
    title: "3. Ettenmoors",
    badge: "Location 3 of 7",
    caption: "Stop 3 arrives: Ettenmoors at coordinate (9.5, 9.25), back north towards Angmar.",
    src: "assets/middle_earth_slides/middle_earth_slide_2.png"
  },
  {
    step: 4,
    title: "4. Erebor (The Lonely Mountain)",
    badge: "Location 4 of 7",
    caption: "Stop 4 arrives: Erebor at coordinate (9.5, 13.8), far across Mirkwood in the northeast.",
    src: "assets/middle_earth_slides/middle_earth_slide_3.png"
  },
  {
    step: 5,
    title: "5. Rohan",
    badge: "Location 5 of 7",
    caption: "Stop 5 arrives: Rohan at coordinate (5, 11), deep south in the Riddermark.",
    src: "assets/middle_earth_slides/middle_earth_slide_4.png"
  },
  {
    step: 6,
    title: "6. Gondor",
    badge: "Location 6 of 7",
    caption: "Stop 6 arrives: Gondor at coordinate (3, 10), at the white mountains in the far southwest.",
    src: "assets/middle_earth_slides/middle_earth_slide_5.png"
  },
  {
    step: 7,
    title: "7. Weathertop",
    badge: "All 7 Destinations",
    caption: "Stop 7 arrives: Weathertop at coordinate (8.5, 8). All 7 destinations plotted! Notice the chaotic, crisscrossing arrival order.",
    src: "assets/middle_earth_slides/middle_earth_slide_6.png"
  },
  {
    step: 8,
    title: "Unoptimized Order Summary",
    badge: "Arrival Sequence",
    caption: "Visiting stops in arrival order: Hobbiton ➔ Lorien ➔ Ettenmoors ➔ Erebor ➔ Rohan ➔ Gondor ➔ Weathertop requires 41.5 leagues of zigzag travel!",
    src: "assets/middle_earth_slides/middle_earth_slide_7.png"
  },
  {
    step: 9,
    title: "Cartesian Grid Overlay",
    badge: "Coordinate Grid",
    caption: "Grid lines superimposed over Middle Earth to enable Manhattan Distance calculations: |x1 - x2| + |y1 - y2|.",
    src: "assets/middle_earth_slides/middle_earth_slide_8.png"
  },
  {
    step: 10,
    title: "Destination Coordinates Key",
    badge: "Coordinates Reference",
    caption: "Official (x, y) coordinates for all 7 destinations used in your Python script.",
    src: "assets/middle_earth_slides/middle_earth_slide_9.png"
  }
];

class CodingApp {
  constructor() {
    this.lessons = LESSONS_DATA;
    this.currentLessonIndex = 0;
    this.completedLessons = new Set(JSON.parse(localStorage.getItem('openway_completed_v1') || '[]'));
    this.theme = localStorage.getItem('openway_theme') || 'light';

    // Invalidate stale cached starter files when a new curriculum build is deployed
    if (typeof OPENWAY_BUILD_VERSION !== 'undefined') {
      const savedVersion = localStorage.getItem('openway_build_version');
      if (savedVersion !== OPENWAY_BUILD_VERSION) {
        localStorage.removeItem('openway_files_v1');
        localStorage.removeItem('openway_injected_steps');
        localStorage.setItem('openway_build_version', OPENWAY_BUILD_VERSION);
      }
    }

    // Virtual filesystem store: { [lessonId]: { [fileName]: content } }
    this.filesStore = JSON.parse(localStorage.getItem('openway_files_v1') || '{}');
    this.injectedSteps = new Set(JSON.parse(localStorage.getItem('openway_injected_steps') || '[]'));
    this.currentActiveFile = 'main.py';
    this.activeView = 'code'; // 'code', 'preview', 'map', 'ai'

    this.initElements();
    this.applyTheme(this.theme);
    this.bindEvents();
    this.renderSidebar();

    // On mobile viewports, start with curriculum sidebar closed
    if (window.innerWidth <= 768) {
      if (this.sidebar) {
        this.sidebar.classList.add('collapsed');
      }
      document.body.classList.remove('sidebar-open');
    }

    let initialIndex = 0;
    const urlParams = new URLSearchParams(window.location.search);
    const paramLesson = parseInt(urlParams.get('lesson'), 10);
    const hashMatch = window.location.hash.match(/lesson-(\d+)/);
    
    if (!isNaN(paramLesson) && paramLesson >= 1 && paramLesson <= this.lessons.length) {
      initialIndex = paramLesson - 1;
    } else if (hashMatch) {
      const hashLesson = parseInt(hashMatch[1], 10);
      if (!isNaN(hashLesson) && hashLesson >= 1 && hashLesson <= this.lessons.length) {
        initialIndex = hashLesson - 1;
      }
    } else {
      const savedIndex = parseInt(localStorage.getItem('openway_last_index_v1') || '0', 10);
      initialIndex = isNaN(savedIndex) ? 0 : Math.min(Math.max(0, savedIndex), this.lessons.length - 1);
    }
    this.selectLesson(initialIndex);

    PlaygroundRunner.init();
  }

  initElements() {
    // Navigation & Header
    this.sidebar = document.querySelector('.sidebar');
    this.toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
    this.sidebarBackdrop = document.getElementById('sidebarBackdrop');
    this.sidebarList = document.getElementById('lessonsList');
    this.prevBtn = document.getElementById('prevLessonBtn');
    this.nextBtn = document.getElementById('nextLessonBtn');
    this.mobilePrevBtn = document.getElementById('mobilePrevBtn');
    this.mobileNextBtn = document.getElementById('mobileNextBtn');
    this.progressFill = document.getElementById('progressBarFill');
    this.progressText = document.getElementById('progressText');
    this.sidebarStats = document.getElementById('sidebarCompletedBadge');
    this.themeToggleBtn = document.getElementById('themeToggleBtn');
    this.lokiToggleBtn = document.getElementById('lokiToggleBtn');

    // Lesson Details & Drawer
    this.lessonPane = document.getElementById('lessonPane');
    this.collapseLessonBtn = document.getElementById('collapseLessonBtn');
    this.expandInstructionsBtn = document.getElementById('expandInstructionsBtn');
    this.lessonBadge = document.getElementById('lessonBadge');
    this.lessonTitle = document.getElementById('lessonTitle');
    this.lessonSubtitle = document.getElementById('lessonSubtitle');
    this.lessonContent = document.getElementById('lessonContent');
    this.missionContent = document.getElementById('missionContent');
    this.hintsContainer = document.getElementById('hintsContainer');

    // Studio & Toolbar
    this.fileTabsContainer = document.getElementById('fileTabsContainer');
    this.runBtn = document.getElementById('runCodeBtn');
    this.checkBtn = document.getElementById('checkAnswerBtn');
    this.resetBtn = document.getElementById('resetCodeBtn');

    // Editor Area Views
    this.editorWrapper = document.getElementById('editorWrapper');
    this.previewWrapper = document.getElementById('previewWrapper');
    this.mapViewerWrapper = document.getElementById('mapViewerWrapper');
    this.aiSandboxWrapper = document.getElementById('aiSandboxWrapper');
    this.previewIframe = document.getElementById('previewIframe');

    // Code input
    this.codeEditor = document.getElementById('codeEditor');
    this.lineNumbers = document.getElementById('lineNumbers');

    // Terminal & Feedback
    this.clearTermBtn = document.getElementById('clearTermBtn');
    this.terminalOutput = document.getElementById('terminalOutput');
    this.feedbackBanner = document.getElementById('feedbackBanner');
    this.feedbackText = document.getElementById('feedbackText');

    // Loki / Instructor Classroom Projector Stage
    this.lokiOverlay = document.getElementById('lokiOverlay');
    this.instructorStage = document.getElementById('instructorStage');
    this.lokiHeader = document.getElementById('lokiHeader');
    this.lokiBody = document.getElementById('lokiBody');
    this.instructorTab = 'steps'; // 'steps', 'solution', 'notes'
    this.instructorZoom = parseInt(localStorage.getItem('openway_projector_zoom') || '18', 10);
    this.instructorFilterStep = 'all';
    this.instructorDemoOutput = '';

    // AI Chat Elements
    this.aiChatBody = document.getElementById('aiChatBody');
    this.aiChatInput = document.getElementById('aiChatInput');
    this.aiChatSendBtn = document.getElementById('aiChatSendBtn');
    this.studioAiModeBtn = document.getElementById('studioAiModeBtn');
    this.studioAiMode = (typeof navigator !== 'undefined' && navigator.gpu) ? 'qwen' : 'offline';
    this.webLlmEngine = null;
    this.isWebLlmLoading = false;
    this.webLlmModelId = 'Qwen2.5-Coder-0.5B-Instruct-q4f32_1-MLC';
    this.updateStudioAiModeBtn();

    // Middle Earth Map Slideshow Elements
    this.mapSlideIndex = 0;
    this.mapStepBadge = document.getElementById('mapStepBadge');
    this.mapStepTitle = document.getElementById('mapStepTitle');
    this.mapPrevBtn = document.getElementById('mapPrevBtn');
    this.mapNextBtn = document.getElementById('mapNextBtn');
    this.mapStepPills = document.getElementById('mapStepPills');
    this.mapSlideImg = document.getElementById('mapSlideImg');
    this.mapStepCaption = document.getElementById('mapStepCaption');
  }

  bindEvents() {
    if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.cycleLesson(-1));
    if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.cycleLesson(1));
    if (this.mobilePrevBtn) this.mobilePrevBtn.addEventListener('click', () => this.cycleLesson(-1));
    if (this.mobileNextBtn) this.mobileNextBtn.addEventListener('click', () => this.cycleLesson(1));

    // Drawer toggles
    if (this.toggleSidebarBtn) {
      this.toggleSidebarBtn.addEventListener('click', () => this.toggleSidebar());
    }
    if (this.sidebarBackdrop) {
      this.sidebarBackdrop.addEventListener('click', () => this.toggleSidebar(false));
    }
    if (this.collapseLessonBtn) {
      this.collapseLessonBtn.addEventListener('click', () => this.toggleLessonPane(false));
    }
    if (this.expandInstructionsBtn) {
      this.expandInstructionsBtn.addEventListener('click', () => this.toggleLessonPane(true));
    }

    if (this.runBtn) this.runBtn.addEventListener('click', () => this.runCurrentCode());
    if (this.checkBtn) this.checkBtn.addEventListener('click', () => this.checkCurrentSolution());
    if (this.resetBtn) this.resetBtn.addEventListener('click', () => this.resetCurrentLesson());
    if (this.clearTermBtn) this.clearTermBtn.addEventListener('click', () => this.clearTerminal());

    if (this.themeToggleBtn) {
      this.themeToggleBtn.addEventListener('click', () => {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        this.applyTheme(this.theme);
      });
    }

    // Map Slideshow controls
    if (this.mapPrevBtn) {
      this.mapPrevBtn.addEventListener('click', () => this.cycleMapSlide(-1));
    }
    if (this.mapNextBtn) {
      this.mapNextBtn.addEventListener('click', () => this.cycleMapSlide(1));
    }

    // Keyboard navigation when map tab is open
    window.addEventListener('keydown', (e) => {
      if (this.activeView === 'map') {
        if (e.key === 'ArrowLeft' || e.key === 'Left') {
          e.preventDefault();
          this.cycleMapSlide(-1);
        } else if (e.key === 'ArrowRight' || e.key === 'Right' || e.key === ' ') {
          e.preventDefault();
          this.cycleMapSlide(1);
        }
      }
    });

    // Loki Menu events
    if (this.lokiToggleBtn) {
      this.lokiToggleBtn.addEventListener('click', () => this.toggleLokiModal());
    }
    if (this.lokiOverlay) {
      this.lokiOverlay.addEventListener('click', (e) => {
        if (e.target === this.lokiOverlay) this.toggleLokiModal(false);
      });
    }

    // Keyboard shortcut for Loki: Alt+L or Ctrl+L (Instructor View only)
    window.addEventListener('keydown', (e) => {
      if ((e.altKey || e.ctrlKey) && (e.key === 'l' || e.key === 'L')) {
        if (document.documentElement.getAttribute('data-role') === 'instructor') {
          e.preventDefault();
          this.toggleLokiModal();
        }
      }
      if (e.key === 'Escape') {
        this.toggleLokiModal(false);
        this.toggleSidebar(false);
      }
    });

    // Close mobile drawer if window resizes to desktop size
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && document.body.classList.contains('sidebar-open')) {
        document.body.classList.remove('sidebar-open');
      }
    });

    // Cross-window synchronization (e.g. from instructor projector popout)
    window.addEventListener('storage', (e) => {
      if (e.key === 'openway_files_v1' || e.key === 'openway_injected_steps' || e.key === 'openway_step_event') {
        this.filesStore = JSON.parse(localStorage.getItem('openway_files_v1') || '{}');
        this.injectedSteps = new Set(JSON.parse(localStorage.getItem('openway_injected_steps') || '[]'));
        const lesson = this.lessons[this.currentLessonIndex];
        if (lesson && this.filesStore[lesson.id]) {
          this.loadActiveFileContent();
          if (this.isWebLesson()) {
            this.refreshWebPreview();
          }
          if (this.lokiOverlay && this.lokiOverlay.classList.contains('open')) {
            this.renderLokiContent();
          }
        }
      }
    });

    // Code Editor handling
    this.codeEditor.addEventListener('input', () => {
      this.updateLineNumbers();
      this.saveActiveFileContent();
      if (this.isWebLesson()) {
        this.refreshWebPreview();
      }
    });

    this.codeEditor.addEventListener('scroll', () => {
      this.lineNumbers.scrollTop = this.codeEditor.scrollTop;
    });

    this.codeEditor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = this.codeEditor.selectionStart;
        const end = this.codeEditor.selectionEnd;
        this.codeEditor.value = this.codeEditor.value.substring(0, start) + '    ' + this.codeEditor.value.substring(end);
        this.codeEditor.selectionStart = this.codeEditor.selectionEnd = start + 4;
        this.updateLineNumbers();
        this.saveActiveFileContent();
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        this.runCurrentCode();
      }
    });

    // Navigation cycling with [ and ]
    window.addEventListener('keydown', (e) => {
      if (e.target === this.codeEditor || e.target === this.aiChatInput) return;
      if (e.key === '[' || (e.ctrlKey && e.key === 'ArrowLeft')) this.cycleLesson(-1);
      if (e.key === ']' || (e.ctrlKey && e.key === 'ArrowRight')) this.cycleLesson(1);
    });

    // AI Chat Input & Mode Toggle
    if (this.studioAiModeBtn) {
      this.studioAiModeBtn.addEventListener('click', () => this.toggleStudioAiMode());
    }
    if (this.aiChatSendBtn && this.aiChatInput) {
      this.aiChatSendBtn.addEventListener('click', () => this.handleAiChatSubmit());
      this.aiChatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.handleAiChatSubmit();
      });
    }
  }

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('openway_theme', theme);
    this.themeToggleBtn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
  }

  toggleSidebar(forceState) {
    const isMobile = window.innerWidth <= 768;
    const isCurrentlyOpen = isMobile
      ? document.body.classList.contains('sidebar-open')
      : !this.sidebar.classList.contains('collapsed');

    const shouldOpen = forceState !== undefined ? forceState : !isCurrentlyOpen;

    if (isMobile) {
      document.body.classList.toggle('sidebar-open', shouldOpen);
      this.sidebar.classList.toggle('open', shouldOpen);
      this.sidebar.classList.toggle('collapsed', !shouldOpen);
      if (this.toggleSidebarBtn) {
        this.toggleSidebarBtn.classList.toggle('active', shouldOpen);
      }
    } else {
      document.body.classList.remove('sidebar-open');
      this.sidebar.classList.remove('open');
      this.sidebar.classList.toggle('collapsed', !shouldOpen);
      if (this.toggleSidebarBtn) {
        this.toggleSidebarBtn.classList.toggle('active', shouldOpen);
      }
    }
  }

  toggleLessonPane(shouldShow) {
    const isShowing = shouldShow !== undefined ? shouldShow : this.lessonPane.classList.contains('collapsed');
    this.lessonPane.classList.toggle('collapsed', !isShowing);
    if (this.expandInstructionsBtn) {
      this.expandInstructionsBtn.style.display = isShowing ? 'none' : 'flex';
    }
  }

  renderSidebar() {
    this.sidebarList.innerHTML = '';
    this.lessons.forEach((lesson, index) => {
      const li = document.createElement('li');
      li.className = `lesson-item ${index === this.currentLessonIndex ? 'active' : ''} ${this.completedLessons.has(lesson.id) ? 'completed' : ''}`;

      const padNum = String(lesson.id).padStart(2, '0');
      const isDone = this.completedLessons.has(lesson.id);

      li.innerHTML = `
        <div class="lesson-number">${isDone ? '✓' : padNum}</div>
        <div class="lesson-info">
          <div class="lesson-title-text">${lesson.title}</div>
          <div class="lesson-meta">
            <span>${lesson.category}</span>
            <span>•</span>
            <span>${lesson.duration}</span>
          </div>
        </div>
        <div class="status-badge">${lesson.icon}</div>
      `;

      li.addEventListener('click', () => this.selectLesson(index));
      this.sidebarList.appendChild(li);
    });

    this.updateProgress();
  }

  selectLesson(index) {
    if (index < 0 || index >= this.lessons.length) return;

    this.currentLessonIndex = index;
    localStorage.setItem('openway_last_index_v1', index);
    const lesson = this.lessons[index];

    // Highlight active in sidebar
    const items = this.sidebarList.querySelectorAll('.lesson-item');
    items.forEach((item, i) => item.classList.toggle('active', i === index));
    if (items[index]) items[index].scrollIntoView({ block: 'nearest', behavior: 'smooth' });

    // Populate Guide
    this.lessonBadge.textContent = `Lesson ${lesson.id} of 12 • ${lesson.category} • ⏱️ ${lesson.duration}`;
    this.lessonTitle.textContent = lesson.title;
    this.lessonSubtitle.textContent = lesson.subtitle;
    this.lessonContent.innerHTML = lesson.contentHtml;
    this.missionContent.innerHTML = lesson.challenge;

    // Render Hints
    this.renderHints(lesson.hints);

    // Initialize or retrieve virtual files
    const isOldLesson1 = lesson.id === 1 && (
      this.filesStore[1]?.['main.py']?.includes("Robot Toast") ||
      !this.filesStore[1]?.['main.py']?.includes("TODO: Complete the comparator")
    );
    const isOldLesson7 = lesson.id === 7 && (
      this.filesStore[7]?.['main.py'] !== undefined ||
      !this.filesStore[7]?.['game.js']?.includes('function attemptJump()') ||
      !this.filesStore[7]?.['index.html']?.includes('Feature #1043')
    );
    const isOldLesson8 = lesson.id === 8 && (
      this.filesStore[8]?.['main.py']?.includes("clean = text.replace")
    );
    if (!this.filesStore[lesson.id] || Object.keys(this.filesStore[lesson.id]).length === 0 || isOldLesson1 || isOldLesson7 || isOldLesson8) {
      this.filesStore[lesson.id] = { ...lesson.files };
      localStorage.setItem('openway_files_v1', JSON.stringify(this.filesStore));
    } else {
      // Ensure all expected files from lesson.files exist
      for (const [fname, content] of Object.entries(lesson.files || {})) {
        if (this.filesStore[lesson.id][fname] === undefined) {
          this.filesStore[lesson.id][fname] = content;
        }
      }
    }
    const currentFiles = this.filesStore[lesson.id];

    // Determine default file
    const fileNames = Object.keys(currentFiles);
    this.currentActiveFile = fileNames[0] || (this.isWebLesson() ? 'index.html' : 'main.py');

    // Reset view
    this.setViewMode('code');
    this.renderTabs(fileNames);
    this.loadActiveFileContent();

    // If web lesson, auto-render preview
    if (this.isWebLesson()) {
      this.refreshWebPreview();
    }

    this.hideFeedback();
    this.prevBtn.disabled = index === 0;
    this.nextBtn.disabled = index === this.lessons.length - 1;
    if (this.mobilePrevBtn) this.mobilePrevBtn.disabled = index === 0;
    if (this.mobileNextBtn) this.mobileNextBtn.disabled = index === this.lessons.length - 1;

    // On mobile, close sidebar smoothly after selecting a lesson
    if (window.innerWidth <= 768) {
      this.toggleSidebar(false);
    }

    // Update Loki drawer if open
    this.renderLokiContent();
  }

  cycleLesson(delta) {
    const nextIdx = this.currentLessonIndex + delta;
    if (nextIdx >= 0 && nextIdx < this.lessons.length) {
      this.selectLesson(nextIdx);
    }
  }

  isWebLesson() {
    const lesson = this.lessons[this.currentLessonIndex];
    return lesson.type === 'web-playground' || lesson.type === 'devtools-lab';
  }

  renderTabs(fileNames) {
    this.fileTabsContainer.innerHTML = '';
    const lesson = this.lessons[this.currentLessonIndex];

    fileNames.forEach(fn => {
      const pill = document.createElement('div');
      pill.className = `tab-pill ${fn === this.currentActiveFile && this.activeView === 'code' ? 'active' : ''}`;
      
      let icon = '📄';
      if (fn.endsWith('.py')) icon = '🐍';
      else if (fn.endsWith('.js')) icon = '⚡';
      else if (fn.endsWith('.html')) icon = '🌐';
      else if (fn.endsWith('.css')) icon = '🎨';
      else if (fn.endsWith('.csv')) icon = '📊';

      pill.innerHTML = `<span>${icon}</span> <span>${fn}</span>`;
      pill.addEventListener('click', () => {
        this.saveActiveFileContent();
        this.currentActiveFile = fn;
        this.setViewMode('code');
        this.renderTabs(Object.keys(this.filesStore[lesson.id]));
        this.loadActiveFileContent();
      });
      this.fileTabsContainer.appendChild(pill);
    });

    // Special View Tabs
    if (this.isWebLesson()) {
      const previewTab = document.createElement('div');
      previewTab.className = `tab-pill ${this.activeView === 'preview' ? 'active' : ''}`;
      previewTab.innerHTML = `<span>⚡</span> <span>Live Web Preview</span>`;
      previewTab.addEventListener('click', () => {
        this.saveActiveFileContent();
        this.setViewMode('preview');
        this.refreshWebPreview();
        this.renderTabs(Object.keys(this.filesStore[lesson.id]));
      });
      this.fileTabsContainer.appendChild(previewTab);
    }

    if (lesson.id === 6) {
      const mapTab = document.createElement('div');
      mapTab.className = `tab-pill ${this.activeView === 'map' ? 'active' : ''}`;
      mapTab.innerHTML = `<span>🗺️</span> <span>Middle Earth Map</span>`;
      mapTab.addEventListener('click', () => {
        this.saveActiveFileContent();
        this.setViewMode('map');
        this.renderTabs(Object.keys(this.filesStore[lesson.id]));
      });
      this.fileTabsContainer.appendChild(mapTab);
    }

    if (lesson.id === 8) {
      const aiTab = document.createElement('div');
      aiTab.className = `tab-pill ${this.activeView === 'ai' ? 'active' : ''}`;
      aiTab.innerHTML = `<span>🤖</span> <span>AI Guest Assistant</span>`;
      aiTab.addEventListener('click', () => {
        this.saveActiveFileContent();
        this.setViewMode('ai');
        this.renderTabs(Object.keys(this.filesStore[lesson.id]));
      });
      this.fileTabsContainer.appendChild(aiTab);
    }
  }

  setViewMode(mode) {
    this.activeView = mode;
    this.editorWrapper.style.display = mode === 'code' ? 'flex' : 'none';
    this.previewWrapper.style.display = mode === 'preview' ? 'flex' : 'none';
    this.mapViewerWrapper.style.display = mode === 'map' ? 'flex' : 'none';
    this.aiSandboxWrapper.style.display = mode === 'ai' ? 'flex' : 'none';

    if (mode === 'map') {
      this.initMapSlideshow();
    }
  }

  initMapSlideshow() {
    this.renderMapSlide();
  }

  cycleMapSlide(delta) {
    const newIdx = this.mapSlideIndex + delta;
    if (newIdx >= 0 && newIdx < MIDDLE_EARTH_SLIDES.length) {
      this.setMapSlide(newIdx);
    }
  }

  setMapSlide(idx) {
    this.mapSlideIndex = Math.max(0, Math.min(idx, MIDDLE_EARTH_SLIDES.length - 1));
    this.renderMapSlide();
  }

  renderMapStepperPills() {
    if (!this.mapStepPills) return;
    this.mapStepPills.innerHTML = '';
    const total = MIDDLE_EARTH_SLIDES.length;
    const curr = this.mapSlideIndex + 1; // 1-based step (1 to 10)

    // Compact stepper: current, next, some dots, and the last one
    const items = [];
    if (curr > 2) {
      items.push(1);
      if (curr > 3) items.push('...');
    } else if (curr === 2) {
      items.push(1);
    }

    items.push(curr);

    if (curr < total - 1) {
      items.push(curr + 1);
      if (curr + 1 < total - 1) {
        items.push('...');
      }
      items.push(total);
    } else if (curr === total - 1) {
      items.push(total);
    }

    items.forEach(item => {
      if (item === '...') {
        const dot = document.createElement('span');
        dot.className = 'map-pill-ellipsis';
        dot.textContent = '…';
        this.mapStepPills.appendChild(dot);
      } else {
        const stepNum = item;
        const slideIdx = stepNum - 1;
        const slide = MIDDLE_EARTH_SLIDES[slideIdx];
        const btn = document.createElement('button');
        btn.className = `map-pill-dot ${slideIdx === this.mapSlideIndex ? 'active' : ''}`;
        btn.textContent = stepNum;
        btn.title = slide ? `${slide.step}. ${slide.title}` : `Slide ${stepNum}`;
        btn.addEventListener('click', () => this.setMapSlide(slideIdx));
        this.mapStepPills.appendChild(btn);
      }
    });
  }

  renderMapSlide() {
    if (!this.mapSlideImg || !MIDDLE_EARTH_SLIDES[this.mapSlideIndex]) return;
    const slide = MIDDLE_EARTH_SLIDES[this.mapSlideIndex];
    this.mapSlideImg.src = slide.src;
    this.mapSlideImg.alt = slide.title;
    if (this.mapStepBadge) this.mapStepBadge.textContent = slide.badge || `Stop ${slide.step} of 10`;
    if (this.mapStepTitle) {
      this.mapStepTitle.textContent = slide.title;
      this.mapStepTitle.title = slide.title;
    }
    if (this.mapStepCaption) this.mapStepCaption.textContent = slide.caption;

    if (this.mapPrevBtn) this.mapPrevBtn.disabled = this.mapSlideIndex === 0;
    if (this.mapNextBtn) this.mapNextBtn.disabled = this.mapSlideIndex === MIDDLE_EARTH_SLIDES.length - 1;

    this.renderMapStepperPills();
  }

  loadActiveFileContent() {
    const lesson = this.lessons[this.currentLessonIndex];
    const files = this.filesStore[lesson.id] || {};
    this.codeEditor.value = files[this.currentActiveFile] || '';
    this.updateLineNumbers();
  }

  saveActiveFileContent() {
    const lesson = this.lessons[this.currentLessonIndex];
    if (!this.filesStore[lesson.id]) this.filesStore[lesson.id] = {};
    if (this.currentActiveFile && this.activeView === 'code') {
      this.filesStore[lesson.id][this.currentActiveFile] = this.codeEditor.value;
      localStorage.setItem('openway_files_v1', JSON.stringify(this.filesStore));
    }
  }

  refreshWebPreview() {
    if (this.activeView !== 'preview') return;
    const lesson = this.lessons[this.currentLessonIndex];
    const files = this.filesStore[lesson.id] || {};
    const html = files['index.html'] || '';
    const css = files['style.css'] || '';
    const js = files['game.js'] || files['script.js'] || '';
    const bundled = PlaygroundRunner.bundleWebPreview(html, css, js);
    // Reset srcdoc and apply on next animation frame so hidden->visible iframes composite cleanly on Chromebooks
    this.previewIframe.srcdoc = '';
    requestAnimationFrame(() => {
      if (this.activeView === 'preview') {
        this.previewIframe.srcdoc = bundled;
      }
    });
  }

  updateLineNumbers() {
    if (!this.codeEditor || !this.lineNumbers) return;
    const lines = this.codeEditor.value.split('\n').length;
    let numbers = '';
    for (let i = 1; i <= Math.max(lines, 1); i++) {
      numbers += i + '\n';
    }
    this.lineNumbers.textContent = numbers;
    this.lineNumbers.style.minWidth = lines >= 100 ? '58px' : '46px';
  }

  renderHints(hints) {
    this.hintsContainer.innerHTML = '';
    if (!hints || hints.length === 0) {
      this.hintsContainer.innerHTML = '<p style="font-size:12px; color:var(--text-muted);">Explore the instructions above to complete the mission!</p>';
      return;
    }
    hints.forEach((h, i) => {
      const d = document.createElement('details');
      d.className = 'hint-details';
      d.innerHTML = `<summary>💡 Hint ${i + 1}</summary><div class="hint-body">${h}</div>`;
      this.hintsContainer.appendChild(d);
    });
  }

  clearTerminal() {
    this.terminalOutput.textContent = '';
    this.hideFeedback();
  }

  appendTerminalOutput(text, cssClass = 'term-stdout') {
    const span = document.createElement('span');
    span.className = cssClass;
    span.textContent = text;
    this.terminalOutput.appendChild(span);
    this.terminalOutput.scrollTop = this.terminalOutput.scrollHeight;
  }

  async runCurrentCode() {
    this.saveActiveFileContent();
    const lesson = this.lessons[this.currentLessonIndex];
    const files = this.filesStore[lesson.id] || {};

    if (this.isWebLesson()) {
      this.setViewMode('preview');
      this.refreshWebPreview();
      this.renderTabs(Object.keys(files));
      this.clearTerminal();
      this.appendTerminalOutput(`⚡ Live Web Preview updated! Check the preview tab.\n`, 'term-info');
      return { success: true, output: "Web Preview refreshed" };
    }

    const mainCode = files['main.py'] || this.codeEditor.value;
    this.clearTerminal();
    this.appendTerminalOutput(`🐍 Running Python code...\n`, 'term-info');

    const result = await PlaygroundRunner.runPython(mainCode, files, {
      onOutput: (text, type) => this.appendTerminalOutput(text, type || 'term-stdout'),
      onError: (err) => this.appendTerminalOutput(err + '\n', 'term-stderr'),
      onFileWritten: (fn, content) => {
        this.filesStore[lesson.id][fn] = content;
        localStorage.setItem('openway_files_v1', JSON.stringify(this.filesStore));
        this.renderTabs(Object.keys(this.filesStore[lesson.id]));
        this.appendTerminalOutput(`📄 File created: '${fn}'! Check the tab above to view it.\n`, 'term-info');
      }
    });

    return result;
  }

  async checkCurrentSolution() {
    const lesson = this.lessons[this.currentLessonIndex];
    this.saveActiveFileContent();
    const files = this.filesStore[lesson.id] || {};

    this.appendTerminalOutput(`\n🔍 Verifying Mission Requirements...\n`, 'term-info');
    const result = await this.runCurrentCode();

    if (result && result.error) {
      const hint = (lesson.hints && lesson.hints[0]) || "Check your code syntax and the error message above.";
      this.showFeedback(false, `Not done yet! Code encountered an error: ${result.error}`, hint);
      this.appendTerminalOutput(`\n❌ MISSION NOT YET COMPLETE: Code encountered an error.\n💡 Hint: ${hint}\n`, 'term-stderr');
      return;
    }

    if (lesson.validate) {
      const targetCode = this.isWebLesson() 
        ? (files['game.js'] || files['script.js'] || files['index.html'] || '') 
        : (files['main.py'] || this.codeEditor.value);
      const v = lesson.validate(targetCode, result.output || '', files);
      if (v.pass) {
        this.completedLessons.add(lesson.id);
        localStorage.setItem('openway_completed_v1', JSON.stringify([...this.completedLessons]));
        this.renderSidebar();
        this.showFeedback(true, v.message);
        this.appendTerminalOutput(`\n✅ MISSION PASSED: ${v.message}\n`, 'term-stdout');
      } else {
        const hint = v.hint || (lesson.hints && lesson.hints[0]) || "Review the mission instructions in the Guide panel.";
        const displayMsg = v.message.toLowerCase().startsWith('not done yet') 
          ? v.message 
          : `Not done yet! ${v.message}`;
        this.showFeedback(false, displayMsg, hint);
        this.appendTerminalOutput(`\n❌ MISSION NOT YET COMPLETE: ${v.message}\n💡 Hint: ${hint}\n`, 'term-stderr');
      }
    }
  }

  resetCurrentLesson() {
    const lesson = this.lessons[this.currentLessonIndex];
    if (confirm(`Reset Lesson ${lesson.id} files back to the starting code?`)) {
      this.filesStore[lesson.id] = { ...lesson.files };
      localStorage.setItem('openway_files_v1', JSON.stringify(this.filesStore));

      // Clear injected step solutions for this lesson
      for (const key of Array.from(this.injectedSteps)) {
        if (key.startsWith(`${lesson.id}_`)) {
          this.injectedSteps.delete(key);
        }
      }
      localStorage.setItem('openway_injected_steps', JSON.stringify([...this.injectedSteps]));

      // Mark the lesson as not done
      this.completedLessons.delete(lesson.id);
      localStorage.setItem('openway_completed_v1', JSON.stringify([...this.completedLessons]));
      this.renderSidebar();
      this.updateProgress();
      this.hideFeedback();

      // Broadcast reset event for instructor window
      localStorage.setItem('openway_step_event', JSON.stringify({
        lessonId: lesson.id,
        action: 'reset',
        timestamp: Date.now()
      }));

      const fileNames = Object.keys(this.filesStore[lesson.id]);
      this.currentActiveFile = fileNames[0] || (this.isWebLesson() ? 'index.html' : 'main.py');
      this.renderTabs(fileNames);
      this.loadActiveFileContent();
      this.clearTerminal();
      this.appendTerminalOutput(`Reset files for Lesson ${lesson.id} and marked as not done.\n`, 'term-info');
      if (this.isWebLesson()) this.refreshWebPreview();
      if (this.lokiOverlay && this.lokiOverlay.classList.contains('open')) {
        this.renderLokiContent();
      }
    }
  }

  showFeedback(isSuccess, message, hint) {
    this.feedbackBanner.style.display = 'flex';
    this.feedbackBanner.className = `feedback-banner ${isSuccess ? 'success' : 'error'}`;
    if (isSuccess) {
      this.feedbackText.innerHTML = `<span>🎉</span> <span><strong>Success!</strong> ${message}</span>`;
    } else {
      const hintHtml = hint ? `<div class="feedback-hint" style="margin-top: 4px; font-size: 11px; font-weight: normal; opacity: 0.95;">💡 <strong>Hint:</strong> ${hint}</div>` : '';
      this.feedbackText.innerHTML = `<div style="display: flex; gap: 8px; align-items: flex-start;"><span>⚠️</span> <div><span style="font-weight: 600;">${message}</span>${hintHtml}</div></div>`;
    }
  }

  hideFeedback() {
    this.feedbackBanner.style.display = 'none';
  }

  updateProgress() {
    const count = this.completedLessons.size;
    const total = this.lessons.length;
    const percent = Math.round((count / total) * 100);
    this.progressFill.style.width = `${percent}%`;
    this.progressText.textContent = `${count} / ${total} (${percent}%)`;
    this.sidebarStats.textContent = `${count} / ${total} Done`;
  }

  // --------------------------------------------------------------------------
  // --------------------------------------------------------------------------
  // Instructor Classroom Projector Board (Loki Presentation Mode)
  // --------------------------------------------------------------------------
  toggleLokiModal(forceState) {
    if (!this.lokiOverlay) return;
    const isOpen = forceState !== undefined ? forceState : !this.lokiOverlay.classList.contains('open');
    this.lokiOverlay.classList.toggle('open', isOpen);
    if (isOpen) {
      this.renderLokiContent();
    }
  }

  setInstructorZoom(targetSize) {
    const validSizes = [16, 18, 22, 26];
    let nextSize = validSizes.includes(targetSize) ? targetSize : 18;
    this.instructorZoom = nextSize;
    localStorage.setItem('openway_projector_zoom', nextSize);
    if (this.instructorStage) {
      this.instructorStage.className = `instructor-stage projector-scale-${nextSize}`;
    }
    this.renderLokiContent();
  }

  async runInstructorProjectorDemo() {
    const lesson = this.lessons[this.currentLessonIndex];
    if (!lesson.teacherSolution) return;

    this.instructorDemoOutput = "⏳ Running live demonstration in Python...\n";
    this.renderLokiContent();

    const files = { ...lesson.files };
    const result = await PlaygroundRunner.runPython(lesson.teacherSolution, files, {
      onFileWritten: (fn, content) => {
        files[fn] = content;
      }
    });

    if (result.success) {
      this.instructorDemoOutput = result.output || "(Demonstration completed cleanly with no printed output)";
    } else {
      this.instructorDemoOutput = "❌ Demonstration Error:\n" + (result.error || "Unknown execution error");
    }
    this.renderLokiContent();
  }

  isStepInjected(lessonId, stepNum) {
    return this.injectedSteps.has(`${lessonId}_step_${stepNum}`);
  }

  toggleStepSolution(lessonId, stepNum) {
    const lesson = this.lessons.find(l => l.id === lessonId);
    if (!lesson) return false;
    const guide = lesson.instructorGuide || (typeof INSTRUCTOR_GUIDES !== 'undefined' && INSTRUCTOR_GUIDES[lessonId]);
    if (!guide || !guide.steps) return false;
    const step = guide.steps.find(s => s.num === stepNum);
    if (!step || !step.inject) return false;

    const targetFile = step.targetFile || (this.isWebLesson() ? 'index.html' : 'main.py');
    if (!this.filesStore[lessonId]) {
      this.filesStore[lessonId] = { ...lesson.files };
    }
    let content = this.filesStore[lessonId][targetFile] || '';
    const stepKey = `${lessonId}_step_${stepNum}`;
    const isInjected = this.injectedSteps.has(stepKey);

    if (isInjected) {
      if (typeof step.inject.revert === 'string') {
        if (content.includes(step.inject.replace)) {
          content = content.replace(step.inject.replace, step.inject.revert);
        } else if (step.inject.find instanceof RegExp && step.inject.find.test(content)) {
          content = content.replace(step.inject.find, step.inject.revert);
        }
      }
      this.injectedSteps.delete(stepKey);
    } else {
      if (step.inject.find instanceof RegExp) {
        if (step.inject.find.test(content)) {
          content = content.replace(step.inject.find, step.inject.replace);
        }
      } else if (typeof step.inject.find === 'string') {
        if (content.includes(step.inject.find)) {
          content = content.replace(step.inject.find, step.inject.replace);
        }
      }
      this.injectedSteps.add(stepKey);
    }

    this.filesStore[lessonId][targetFile] = content;
    localStorage.setItem('openway_files_v1', JSON.stringify(this.filesStore));
    localStorage.setItem('openway_injected_steps', JSON.stringify([...this.injectedSteps]));

    // Broadcast across windows (e.g. instructor.html <-> studio.html)
    localStorage.setItem('openway_step_event', JSON.stringify({
      lessonId,
      stepNum,
      targetFile,
      action: isInjected ? 'revert' : 'inject',
      timestamp: Date.now()
    }));

    if (this.lessons[this.currentLessonIndex].id === lessonId) {
      if (this.currentActiveFile === targetFile) {
        this.loadActiveFileContent();
      }
      if (this.isWebLesson()) {
        this.refreshWebPreview();
      }
      this.renderLokiContent();
      if (isInjected) {
        this.appendTerminalOutput(`\n↩ Step ${stepNum} solution reverted from ${targetFile}.\n`, 'term-info');
      } else {
        this.appendTerminalOutput(`\n🪄 Injected Step ${stepNum} solution into ${targetFile}!\n`, 'term-info');
      }
    }

    return !isInjected;
  }

  renderLokiContent() {
    if (!this.lokiHeader || !this.lokiBody) return;
    const lesson = this.lessons[this.currentLessonIndex];
    const guide = lesson.instructorGuide || (typeof INSTRUCTOR_GUIDES !== 'undefined' && INSTRUCTOR_GUIDES[lesson.id]) || {
      goal: lesson.summary,
      pacing: {
        hook: "10 mins — Problem framing and real-world connection",
        liveCoding: "25 mins — Step-by-step code demonstration on the board",
        studentWork: "20 mins — Students copy, test, and tweak",
        debrief: "5 mins — Classroom debrief & verification"
      },
      steps: lesson.teacherSolution ? [
        {
          num: 1,
          title: "Complete Solution Walkthrough",
          prompt: "Display and walk through the reference solution while students follow along.",
          code: lesson.teacherSolution,
          checkpoint: "✋ Check: Did everyone copy this code and run it?"
        }
      ] : [],
      discussionQuestions: [
        "What does this algorithm achieve step-by-step?",
        "What happens if inputs or data types are invalid?"
      ],
      gotchas: [
        "Watch out for colons, casing, and indentation errors!"
      ]
    };

    // Apply zoom class
    if (this.instructorStage) {
      this.instructorStage.className = `instructor-stage projector-scale-${this.instructorZoom}`;
    }

    // 1. Render Top Header Bar
    this.lokiHeader.innerHTML = `
      <div class="instructor-title-group">
        <span class="projector-badge">📽️ Projector Stage</span>
        <span class="instructor-lesson-title">Lesson ${lesson.id}: ${lesson.title}</span>
      </div>

      <div class="instructor-nav-tabs">
        <button class="instructor-tab-btn ${this.instructorTab === 'steps' ? 'active' : ''}" id="tabBtnSteps">
          <span>📋</span> Step-by-Step Board
        </button>
        <button class="instructor-tab-btn ${this.instructorTab === 'solution' ? 'active' : ''}" id="tabBtnSolution">
          <span>💻</span> Full Solution
        </button>
        <button class="instructor-tab-btn ${this.instructorTab === 'notes' ? 'active' : ''}" id="tabBtnNotes">
          <span>💬</span> Prompts &amp; Pacing
        </button>
      </div>

      <div class="instructor-controls">
        <div class="zoom-group">
          <span>Font:</span>
          <button class="btn-zoom" id="btnZoomDown" title="Smaller font">A-</button>
          <span style="font-weight:700; color:#fff; min-width: 32px; text-align: center;">${this.instructorZoom}px</span>
          <button class="btn-zoom" id="btnZoomUp" title="Larger font for back row">A+</button>
        </div>
        ${lesson.teacherSolution ? `
          <button id="btnRunProjectorDemo" class="btn-instructor-action btn-run-demo" title="Run demonstration code on projector">
            <span>▶</span> Run Demo
          </button>
          <button id="btnInjectSolution" class="btn-instructor-action" title="Inject solution into student playground">
            <span>📥</span> Inject to Studio
          </button>
        ` : ''}
        <a href="instructor.html?lesson=${lesson.id}" target="_blank" class="btn-instructor-action" title="Open dedicated projector window for second monitor">
          <span>↗</span> Pop Out
        </a>
        <button id="closeLokiBtn" class="btn-icon" title="Close Projector Stage (Esc)">✕</button>
      </div>
    `;

    // 2. Render Stage Body
    let bodyHtml = `
      <!-- Goal Banner -->
      <div class="instructor-goal-card">
        <span class="goal-badge">Classroom Mission</span>
        <div class="goal-text">${guide.goal}</div>
      </div>
    `;

    // Tab 1: Step-by-Step Board
    if (this.instructorTab === 'steps') {
      const steps = guide.steps || [];
      if (steps.length === 0 && lesson.teacherSolution) {
        bodyHtml += `
          <div class="step-card">
            <div class="step-header">
              <span class="step-num-badge">Reference</span>
              <span class="step-title-text">Complete Lesson Code</span>
            </div>
            <div class="step-prompt-box">
              🗣️ <strong>Instructor Prompt:</strong> Guide students to copy this complete implementation into their editor.
            </div>
            <div class="step-code-box">
              <button class="btn-copy-step" data-step-code="${encodeURIComponent(lesson.teacherSolution)}">📋 Copy Code</button>
              <pre class="step-code-pre"><code>${this.escapeHtml(lesson.teacherSolution)}</code></pre>
            </div>
          </div>
        `;
      } else {
        bodyHtml += `<div class="step-container">`;
        steps.forEach((s) => {
          const isInjected = this.isStepInjected(lesson.id, s.num);
          bodyHtml += `
            <div class="step-card">
              <div class="step-header">
                <span class="step-num-badge">Step ${s.num}</span>
                <span class="step-title-text">${s.title}</span>
              </div>
              <div class="step-prompt-box">
                🗣️ <strong>Instructor Prompt:</strong> ${s.prompt}
              </div>
              <div class="step-code-box">
                <div class="step-actions-bar">
                  ${s.inject ? `
                    <button class="btn-step-action ${isInjected ? 'btn-step-revert' : 'btn-step-inject'}"
                            data-step-inject="${s.num}"
                            title="${isInjected ? `Remove Step ${s.num} solution from student workspace` : `Inject Step ${s.num} solution into student workspace`}">
                      <span>${isInjected ? '↩' : '📥'}</span>
                      <span>${isInjected ? `Remove Step ${s.num}` : `Inject Step ${s.num}`}</span>
                    </button>
                  ` : ''}
                  <button class="btn-step-action btn-copy-step" data-step-code="${encodeURIComponent(s.code)}" title="Copy code snippet">
                    <span>📋</span> Copy Snippet
                  </button>
                </div>
                <pre class="step-code-pre"><code>${this.escapeHtml(s.code)}</code></pre>
              </div>
              <div class="step-checkpoint">
                ${s.checkpoint}
              </div>
            </div>
          `;
        });
        bodyHtml += `</div>`;
      }
    }

    // Tab 2: Full Solution
    if (this.instructorTab === 'solution') {
      if (lesson.teacherSolution) {
        bodyHtml += `
          <div class="full-solution-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
              <span style="font-size:13px; font-weight:700; color:#93c5fd;">COMPLETE PYTHON SOLUTION</span>
              <button class="btn-copy-step" data-step-code="${encodeURIComponent(lesson.teacherSolution)}" style="position:static;">📋 Copy Entire Script</button>
            </div>
            <pre class="full-solution-pre"><code>${this.escapeHtml(lesson.teacherSolution)}</code></pre>
          </div>
        `;
      } else {
        bodyHtml += `
          <div class="notes-card">
            <h4>No Reference Solution</h4>
            <p style="font-size:14px; color:var(--text-secondary);">This module is an interactive lab or placeholder. Encourage student experimentation!</p>
          </div>
        `;
      }
    }

    // Tab 3: Notes & Pacing
    if (this.instructorTab === 'notes') {
      const pacing = guide.pacing || {};
      const questions = guide.discussionQuestions || [];
      const gotchas = guide.gotchas || [];

      bodyHtml += `
        <div class="notes-grid">
          <div class="notes-card">
            <h4>⏱️ 60-Minute Classroom Pacing</h4>
            <ul class="notes-list">
              <li><strong>Hook:</strong> ${pacing.hook || "10 mins"}</li>
              <li><strong>Live Coding:</strong> ${pacing.liveCoding || "25 mins"}</li>
              <li><strong>Student Practice:</strong> ${pacing.studentWork || "20 mins"}</li>
              <li><strong>Debrief:</strong> ${pacing.debrief || "5 mins"}</li>
            </ul>
          </div>

          <div class="notes-card">
            <h4>💬 Questions to Ask the Room</h4>
            <ul class="notes-list">
              ${questions.map(q => `<li>${q}</li>`).join('')}
            </ul>
          </div>

          <div class="notes-card">
            <h4>⚠️ Common Student Gotchas</h4>
            <ul class="notes-list">
              ${gotchas.map(g => `<li>${g}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
    }

    // Live Projector Terminal output (if demo was run)
    if (this.instructorDemoOutput) {
      bodyHtml += `
        <div class="projector-terminal-card">
          <div class="projector-term-header">
            <span>🖥️ Projector Demonstration Terminal Output</span>
            <button class="btn-term-action" id="btnClearDemoOutput" style="color:#94a3b8;">Clear</button>
          </div>
          <div class="projector-term-body">${this.escapeHtml(this.instructorDemoOutput)}</div>
        </div>
      `;
    }

    this.lokiBody.innerHTML = bodyHtml;

    // 3. Attach Events
    const closeBtn = document.getElementById('closeLokiBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => this.toggleLokiModal(false));

    const tabBtnSteps = document.getElementById('tabBtnSteps');
    if (tabBtnSteps) tabBtnSteps.addEventListener('click', () => {
      this.instructorTab = 'steps';
      this.renderLokiContent();
    });

    const tabBtnSolution = document.getElementById('tabBtnSolution');
    if (tabBtnSolution) tabBtnSolution.addEventListener('click', () => {
      this.instructorTab = 'solution';
      this.renderLokiContent();
    });

    const tabBtnNotes = document.getElementById('tabBtnNotes');
    if (tabBtnNotes) tabBtnNotes.addEventListener('click', () => {
      this.instructorTab = 'notes';
      this.renderLokiContent();
    });

    // Zoom buttons
    const btnZoomDown = document.getElementById('btnZoomDown');
    if (btnZoomDown) btnZoomDown.addEventListener('click', () => {
      const sizes = [16, 18, 22, 26];
      const curIdx = sizes.indexOf(this.instructorZoom);
      if (curIdx > 0) this.setInstructorZoom(sizes[curIdx - 1]);
    });

    const btnZoomUp = document.getElementById('btnZoomUp');
    if (btnZoomUp) btnZoomUp.addEventListener('click', () => {
      const sizes = [16, 18, 22, 26];
      const curIdx = sizes.indexOf(this.instructorZoom);
      if (curIdx < sizes.length - 1) this.setInstructorZoom(sizes[curIdx + 1]);
    });

    // Run Demo button
    const btnRunDemo = document.getElementById('btnRunProjectorDemo');
    if (btnRunDemo) btnRunDemo.addEventListener('click', () => this.runInstructorProjectorDemo());

    const btnClearDemo = document.getElementById('btnClearDemoOutput');
    if (btnClearDemo) btnClearDemo.addEventListener('click', () => {
      this.instructorDemoOutput = '';
      this.renderLokiContent();
    });

    // Inject Solution button
    const btnInject = document.getElementById('btnInjectSolution');
    if (btnInject && lesson.teacherSolution) {
      btnInject.addEventListener('click', () => {
        const targetFile = (lesson.files && lesson.files['game.js']) ? 'game.js' : (this.isWebLesson() ? 'index.html' : 'main.py');
        this.filesStore[lesson.id][targetFile] = lesson.teacherSolution;
        localStorage.setItem('openway_files_v1', JSON.stringify(this.filesStore));
        this.currentActiveFile = targetFile;
        this.setViewMode('code');
        this.renderTabs(Object.keys(this.filesStore[lesson.id]));
        this.loadActiveFileContent();
        this.toggleLokiModal(false);
        this.appendTerminalOutput(`\n🪄 Loki Magic: Reference code injected into ${targetFile}!\n`, 'term-info');
        this.runCurrentCode();
      });
    }

    // Step inject/revert buttons
    const injectBtns = this.lokiBody.querySelectorAll('[data-step-inject]');
    injectBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const stepNum = parseInt(btn.getAttribute('data-step-inject'), 10);
        if (!isNaN(stepNum)) {
          this.toggleStepSolution(lesson.id, stepNum);
        }
      });
    });

    // Step copy buttons
    const copyBtns = this.lokiBody.querySelectorAll('.btn-copy-step');
    copyBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const rawCode = decodeURIComponent(btn.getAttribute('data-step-code') || '');
        navigator.clipboard.writeText(rawCode).then(() => {
          const originalText = btn.textContent;
          btn.textContent = '✓ Copied!';
          setTimeout(() => btn.textContent = originalText, 1500);
        }).catch(() => {
          // Fallback if clipboard API is restricted
          btn.textContent = '✓ Selected!';
        });
      });
    });
  }

  // --------------------------------------------------------------------------
  // AI Guest Assistant Simulator (Lesson 8) - Real-Time Streaming Educational Tutor & WebLLM
  // --------------------------------------------------------------------------
  toggleStudioAiMode() {
    if (this.studioAiMode === 'qwen') {
      this.studioAiMode = 'offline';
    } else {
      const isSafari = typeof navigator !== 'undefined' && /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
      if (typeof navigator === 'undefined' || !navigator.gpu) {
        if (isSafari) {
          alert("🧭 WebGPU is currently disabled in Safari!\n\nTo enable:\n1. Open Safari Settings (⌘,) > Advanced and check 'Show features for web developers'.\n2. In Mac menu bar: Develop > Feature Flags > enable 'WebGPU'.\n3. Reload this page!\n\n(Or use Chrome / Edge where WebGPU is enabled out-of-the-box).");
        } else {
          alert("⚠️ WebGPU is not supported or enabled on this browser/device. Studio will continue using the offline educational tutor!");
        }
        this.studioAiMode = 'offline';
      } else {
        this.studioAiMode = 'qwen';
      }
    }
    this.updateStudioAiModeBtn();
  }

  updateStudioAiModeBtn() {
    if (!this.studioAiModeBtn) return;
    const isSafari = typeof navigator !== 'undefined' && /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const hasWebGpu = typeof navigator !== 'undefined' && !!navigator.gpu;

    if (this.studioAiMode === 'qwen') {
      if (isSafari && !hasWebGpu) {
        this.studioAiModeBtn.textContent = 'Safari: Enable WebGPU ⚙️';
        this.studioAiModeBtn.style.borderColor = 'rgba(245, 158, 11, 0.4)';
        this.studioAiModeBtn.style.color = '#fbbf24';
      } else {
        this.studioAiModeBtn.textContent = '🤖 Qwen 0.5B (Local)';
        this.studioAiModeBtn.style.borderColor = 'rgba(56, 189, 248, 0.4)';
        this.studioAiModeBtn.style.color = '#38bdf8';
      }
    } else {
      this.studioAiModeBtn.textContent = 'Offline Tutor';
      this.studioAiModeBtn.style.borderColor = 'rgba(168, 85, 247, 0.35)';
      this.studioAiModeBtn.style.color = '#c084fc';
    }
  }

  async getOptimalModelId() {
    try {
      if (typeof navigator !== 'undefined' && navigator.gpu) {
        const adapter = await navigator.gpu.requestAdapter();
        if (adapter && adapter.features && adapter.features.has('shader-f16')) {
          return 'Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC';
        }
      }
    } catch (e) {
      console.warn("Could not query GPU adapter features in Studio:", e);
    }
    // Safari and devices without shader-f16 support require q4f32_1
    return 'Qwen2.5-Coder-0.5B-Instruct-q4f32_1-MLC';
  }

  async initWebLlmEngine(onProgress) {
    if (this.webLlmEngine) return this.webLlmEngine;
    if (this.isWebLlmLoading) {
      while (this.isWebLlmLoading) {
        await new Promise(r => setTimeout(r, 200));
      }
      return this.webLlmEngine;
    }

    if (typeof navigator === 'undefined' || !navigator.gpu) {
      throw new Error("WebGPU is not supported or enabled on this browser/device.");
    }

    this.isWebLlmLoading = true;
    try {
      const modelId = await this.getOptimalModelId();
      this.webLlmModelId = modelId;

      const webllm = await import('https://esm.run/@mlc-ai/web-llm');
      let engine;
      try {
        engine = await webllm.CreateMLCEngine(
          modelId,
          {
            initProgressCallback: (report) => {
              if (onProgress) onProgress(report);
            }
          }
        );
      } catch (firstErr) {
        if (modelId.includes('q4f16_1')) {
          console.warn("[Studio WebLLM] q4f16 failed, falling back to q4f32_1:", firstErr);
          const fallbackModel = 'Qwen2.5-Coder-0.5B-Instruct-q4f32_1-MLC';
          this.webLlmModelId = fallbackModel;
          engine = await webllm.CreateMLCEngine(
            fallbackModel,
            {
              initProgressCallback: (report) => {
                if (onProgress) onProgress(report);
              }
            }
          );
        } else {
          throw firstErr;
        }
      }

      this.webLlmEngine = engine;
      return engine;
    } finally {
      this.isWebLlmLoading = false;
    }
  }

  async handleAiChatSubmit() {
    const text = this.aiChatInput.value.trim();
    if (!text || this.isAiStreaming) return;

    this.addAiChatMessage(text, 'user');
    this.aiChatInput.value = '';
    this.aiChatInput.disabled = true;
    if (this.aiChatSendBtn) this.aiChatSendBtn.disabled = true;

    const currentCode = this.filesStore[8]?.['main.py'] || '';

    // If Qwen mode is active
    if (this.studioAiMode === 'qwen') {
      const isSafari = typeof navigator !== 'undefined' && /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
      const hasWebGpu = typeof navigator !== 'undefined' && !!navigator.gpu;
      if (!hasWebGpu) {
        if (isSafari) {
          const bubble = document.createElement('div');
          bubble.className = 'ai-bubble assistant';
          bubble.innerHTML = `🧭 <strong>Safari: WebGPU is disabled by default.</strong><br>
To run local AI in Safari:<br>
1. Open <strong>Safari Settings (⌘,) &gt; Advanced</strong> &rarr; check <em>"Show features for web developers"</em>.<br>
2. In the Mac menu bar: <strong>Develop &gt; Feature Flags</strong> &rarr; turn on <strong>WebGPU</strong>.<br>
3. Reload this page! <em>(Or open in Google Chrome/Edge).</em><br><br>
<em>Falling back to the Built-in Educational Tutor below:</em>`;
          this.aiChatBody.appendChild(bubble);
          this.aiChatBody.scrollTop = this.aiChatBody.scrollHeight;
        }
        this.studioAiMode = 'offline';
        this.updateStudioAiModeBtn();
      } else {
        let progressBubble = null;
        if (!this.webLlmEngine) {
          progressBubble = document.createElement('div');
          progressBubble.className = 'ai-bubble assistant';
          progressBubble.innerHTML = `
            <div style="font-size: 12.5px; font-weight: 600; margin-bottom: 4px; color: #38bdf8;">
              📦 Loading in-browser Qwen2.5-Coder-0.5B (~300MB)...
            </div>
            <div class="model-progress-container" style="margin: 4px 0 0 0; background: #070a0f;">
              <div class="model-progress-header">
                <span id="studioProgressLabel">Initializing WebGPU...</span>
                <span id="studioProgressPct">0%</span>
              </div>
              <div class="model-progress-track">
                <div id="studioProgressFill" class="model-progress-fill" style="width: 0%"></div>
              </div>
            </div>`;
          this.aiChatBody.appendChild(progressBubble);
          this.aiChatBody.scrollTop = this.aiChatBody.scrollHeight;
        }

        try {
          if (!this.webLlmEngine) {
            const pctEl = progressBubble.querySelector('#studioProgressPct');
            const fillEl = progressBubble.querySelector('#studioProgressFill');
            const labelEl = progressBubble.querySelector('#studioProgressLabel');

            await this.initWebLlmEngine((report) => {
              const pct = Math.round((report.progress || 0) * 100);
              if (pctEl) pctEl.textContent = `${pct}%`;
              if (fillEl) fillEl.style.width = `${pct}%`;
              if (labelEl && report.text) labelEl.textContent = report.text;
              this.aiChatBody.scrollTop = this.aiChatBody.scrollHeight;
            });

            if (progressBubble) progressBubble.remove();
          }

          // Live stream Qwen completion
          this.isAiStreaming = true;
          const bubble = document.createElement('div');
          bubble.className = 'ai-bubble assistant';
          bubble.innerHTML = '<span class="streaming-cursor">▋</span>';
          this.aiChatBody.appendChild(bubble);
          this.aiChatBody.scrollTop = this.aiChatBody.scrollHeight;

          const systemPrompt = `You are an encouraging AI coding co-pilot in Lesson 8 of a middle/high school computer science class.
The lesson objective is practicing "Critical Code Review of AI-generated solutions".
When asked for a palindrome function, explain the logic simply and provide clean Python code in markdown blocks.
Always encourage students to test edge cases like whitespace and capitalization.`;

          const userPrompt = `Current editor code:\n\`\`\`python\n${currentCode}\n\`\`\`\n\nStudent prompt: ${text}`;

          const chunks = await this.webLlmEngine.chat.completions.create({
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ],
            temperature: 0.6,
            max_tokens: 600,
            stream: true
          });

          let accumulated = '';
          for await (const chunk of chunks) {
            const delta = chunk.choices[0]?.delta?.content || '';
            accumulated += delta;
            bubble.innerHTML = accumulated.replace(/\n/g, '<br>') + '<span class="streaming-cursor">▋</span>';
            this.aiChatBody.scrollTop = this.aiChatBody.scrollHeight;
          }

          bubble.innerHTML = accumulated.replace(/\n/g, '<br>');
          this.isAiStreaming = false;

          this.aiChatInput.disabled = false;
          if (this.aiChatSendBtn) this.aiChatSendBtn.disabled = false;
          this.aiChatInput.focus();
          return;

        } catch (err) {
          console.error("Studio WebLLM error:", err);
          if (progressBubble) progressBubble.remove();
          this.studioAiMode = 'offline';
          this.updateStudioAiModeBtn();
        }
      }
    }

    // Default/fallback: Built-in Offline Educational Tutor
    const thinkingBubble = document.createElement('div');
    thinkingBubble.className = 'ai-bubble assistant';
    thinkingBubble.innerHTML = `
      <span class="ai-thinking-pill">
        <span>AI Co-Pilot is thinking</span>
        <span class="ai-thinking-dots">
          <span class="ai-thinking-dot"></span>
          <span class="ai-thinking-dot"></span>
          <span class="ai-thinking-dot"></span>
        </span>
      </span>`;
    this.aiChatBody.appendChild(thinkingBubble);
    this.aiChatBody.scrollTop = this.aiChatBody.scrollHeight;

    // Brief simulated thinking pause (350ms)
    await new Promise(r => setTimeout(r, 350));
    thinkingBubble.remove();

    // Generate smart context-aware pedagogical response
    const responseText = this.generateAiResponse(text, currentCode);

    // Stream response in real-time token-by-token
    await this.streamAiChatMessage(responseText, 'assistant');

    this.aiChatInput.disabled = false;
    if (this.aiChatSendBtn) this.aiChatSendBtn.disabled = false;
    this.aiChatInput.focus();
  }

  addAiChatMessage(content, sender) {
    const bubble = document.createElement('div');
    bubble.className = `ai-bubble ${sender}`;
    bubble.innerHTML = content.replace(/\n/g, '<br>');
    this.aiChatBody.appendChild(bubble);
    this.aiChatBody.scrollTop = this.aiChatBody.scrollHeight;
  }

  async streamAiChatMessage(fullText, sender) {
    this.isAiStreaming = true;
    const bubble = document.createElement('div');
    bubble.className = `ai-bubble ${sender}`;
    this.aiChatBody.appendChild(bubble);

    // Tokenize into words, whitespace, and complete HTML tags
    const tokens = fullText.match(/<[^>]+>|[^\s<]+|\s+/g) || [fullText];
    let accumulated = '';

    for (let i = 0; i < tokens.length; i++) {
      accumulated += tokens[i];
      bubble.innerHTML = accumulated + '<span class="streaming-cursor">▋</span>';
      this.aiChatBody.scrollTop = this.aiChatBody.scrollHeight;

      // Jitter delay between tokens for natural streaming cadence (12ms - 28ms)
      if (!tokens[i].startsWith('<')) {
        const delay = Math.min(28, Math.max(12, Math.floor(Math.random() * 16) + 12));
        await new Promise(r => setTimeout(r, delay));
      }
    }

    // Finalize without cursor
    bubble.innerHTML = accumulated;
    this.aiChatBody.scrollTop = this.aiChatBody.scrollHeight;
    this.isAiStreaming = false;
  }

  generateAiResponse(prompt, currentCode = '') {
    const p = prompt.toLowerCase();
    const cleanCode = (currentCode || '').replace(/\s+/g, ' ');

    // 1. Code Review & Verification Intent
    if (p.includes('review') || p.includes('check my code') || p.includes('look at my code') || p.includes('does this pass') || p.includes('is this right') || p.includes('is it correct')) {
      if (cleanCode.includes('clean = text.replace') || (cleanCode.includes('.replace(" ", "")') && cleanCode.includes('.lower()'))) {
        return `🎉 <strong>Code Review: Excellent work!</strong><br><br>
Your implementation properly normalizes the input:
1. Strips space characters with <code>.replace(" ", "")</code>.
2. Converts characters to lowercase with <code>.lower()</code>.
3. Tests against the reverse slice <code>clean == clean[::-1]</code>.<br><br>
Click <strong>Run ❯</strong> and <strong>✓ Check Answer</strong>—all 5 automated test cases will pass!`;
      }

      if (cleanCode.includes('.lower()') && !cleanCode.includes('.replace(')) {
        return `🔍 <strong>Code Review: You're halfway there!</strong><br><br>
You handled casing with <code>.lower()</code>, which fixes <code>"Racecar"</code>.
However, phrases with spaces like <code>"A man a plan a canal Panama"</code> will still fail!<br><br>
💡 <strong>Hint:</strong> Clean both spaces and lowercase before checking:<br>
<code style="background:#070a0f; padding:6px 10px; display:block; border-radius:4px; font-family:var(--font-mono); margin:8px 0;">
clean = text.replace(" ", "").lower()<br>
return clean == clean[::-1]
</code>`;
      }

      if (cleanCode.includes('return text == text[::-1]')) {
        return `⚠️ <strong>Code Review: Naive AI Flaw Detected!</strong><br><br>
Your function currently uses <code>return text == text[::-1]</code>.<br>
Notice that this naive check fails on:
- <code>"Racecar"</code> (capital 'R' does not match lowercase 'r')
- <code>"A man a plan a canal Panama"</code> (spaces mismatch during reverse!)<br><br>
💡 <strong>Co-Pilot Tip:</strong> You must preprocess the text before reversing it: convert to lowercase and remove spaces!`;
      }

      return `🔍 <strong>Code Review:</strong> Make sure your <code>is_palindrome(text)</code> function returns a boolean (<code>True</code> or <code>False</code>). Test it against words with spaces and mixed capitalization!`;
    }

    // 2. Slicing syntax question
    if (p.includes('::-1') || p.includes('slice') || p.includes('bracket') || p.includes('colon')) {
      return `💡 <strong>Python Slice Notation: <code>text[::-1]</code></strong><br><br>
In Python, strings can be indexed with <code>[start:stop:step]</code>:
- <code>start</code>: beginning index (defaults to 0)
- <code>stop</code>: ending index
- <code>step</code>: step direction and size<br><br>
When you specify <code>[::-1]</code>, you tell Python to step backwards by 1, which cleanly reverses the entire string in a single operation!`;
    }

    // 3. What is a palindrome / examples
    if (p.includes('palindrome') || p.includes('what is a palindrome') || p.includes('example')) {
      return `📖 <strong>What is a Palindrome?</strong><br><br>
A palindrome is a word, phrase, or sequence that reads the exact same forwards and backwards when spacing and punctuation are ignored.<br><br>
<strong>Classic Examples:</strong>
- Single words: <em>racecar</em>, <em>kayak</em>, <em>radar</em>, <em>level</em>
- Sentences: <em>"A man a plan a canal Panama"</em>
- Numbers: <em>12321</em>, <em>9009</em>`;
    }

    // 4. Test cases & Verification
    if (p.includes('test') || p.includes('suite') || p.includes('edge case')) {
      return `🧪 <strong>Automated Verification & Edge Cases:</strong><br><br>
When testing string functions, always consider:
1. <strong>Casing:</strong> <code>"Racecar"</code> $\to$ should return <code>True</code>
2. <strong>Spaces:</strong> <code>"taco cat"</code> $\to$ should return <code>True</code>
3. <strong>Single letters:</strong> <code>"a"</code> $\to$ should return <code>True</code>
4. <strong>Empty strings:</strong> <code>""</code> $\to$ should return <code>True</code>
5. <strong>Non-palindromes:</strong> <code>"hello"</code> $\to$ should return <code>False</code>`;
    }

    // 5. General debugging or hints
    if (p.includes('hint') || p.includes('stuck') || p.includes('help') || p.includes('fix') || p.includes('how to')) {
      return `💡 <strong>2-Step Fix Strategy for Lesson 8:</strong><br><br>
1. <strong>Clean the input text:</strong>
<code style="background:#070a0f; padding:6px 10px; display:block; border-radius:4px; font-family:var(--font-mono); margin:6px 0;">
clean = text.replace(" ", "").lower()
</code>
2. <strong>Compare the clean string to its reverse:</strong>
<code style="background:#070a0f; padding:6px 10px; display:block; border-radius:4px; font-family:var(--font-mono); margin:6px 0;">
return clean == clean[::-1]
</code>
Try typing this into your editor, then click <strong>Run ❯</strong>!`;
    }

    // Default friendly assistant
    return `Great observation! In Lesson 8, our goal is to practice <strong>Critical Code Review</strong> of AI-generated solutions. Even when AI produces convincing code, real programmers verify edge cases like whitespace, capitalization, and empty inputs. Try asking: <em>"Can you review my code?"</em> or <em>"Explain [::-1]"</em>!`;
  }

  escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new CodingApp();
});
