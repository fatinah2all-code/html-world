
const DATA_FILE = "gallery-data.json";

// ========================================
// البيانات الافتراضية للفصول
// ========================================

const DEFAULT_CLASSES = [
  {
    id: "class-1",
    dayLabel: "اليوم الأول",
    name: " (4/1)اول ثانوي",
    focus: "الاحياء",
    coverImage: "./images/04_biology.png"
  },
  {
    id: "class-2",
    dayLabel: "اليوم الثاني",
    name: "اول ثانوي (1/5)",
    focus: "البرمجة والتطبيقات التفاعلية",
    coverImage: "./images/01_html_web_design.png"
  },
  {
    id: "class-3",
    dayLabel: "اليوم الأول",
    name: "اول ثانوي (61)",
    focus: "تقنية رقمية",
    coverImage: "./images/01_html_web_design.png"
  },
  {
    id: "class-4",
    dayLabel: "اليوم الرابع",
    name: "اول ثانوي (1/7)",
    focus: "الكيمياء",
    coverImage: "./images/02_chemistry.png"
  },
  {
    id: "class-5",
    dayLabel: "اليوم الخامس",
    name: "اول ثانوي (1/8)",
    focus: "الرياضة",
    coverImage: "./images/class-5.png"
  },
  {
    id: "class-6",
    dayLabel: "اليوم السادس",
    name: "اول ثانوي (1/9)",
    focus: "الكيمياء",
    coverImage: "./images/02_chemistry.png"
  }
];

const SAMPLE_TITLES = [
  "بوابة الدوائر المنطقية التفاعلية",
  "مفكرة المهام المدرسية الذكية",
  "دليل السلامة الرقمية للطالبات",
  "حاسبة المعدل والخطط الدراسية",
  "معرض الهوية البصرية المدرسية",
  "لعبة تعليمية للمفردات والتهجئة",
  "لوحة متابعة الأنشطة الصفية",
  "محاكاة التجارب العلمية البسيطة"
];

const SAMPLE_TOOLS = [
  "HTML / CSS / JS",
  "MIT App Inventor",
  "Tinkercad",
  "SPIKE Prime",
  "Canva & Web",
  "محاكاة تفاعلية"
];

// ========================================
// تجهيز ثمانية مشاريع لكل فصل
// ========================================

function ensureEightProjectsPerClass(data) {
  const classesList =
    Array.isArray(data.classes) && data.classes.length > 0
      ? data.classes
      : JSON.parse(JSON.stringify(DEFAULT_CLASSES));

  const existingProjects = Array.isArray(data.projects)
    ? data.projects
    : [];

  const finalProjects = [];
  let runningNumber = 1;

  classesList.forEach((cls, cIdx) => {
    const classProjects = existingProjects.filter(
      p => p.classId === cls.id
    );

    for (let slot = 1; slot <= 8; slot++) {
      const found = classProjects[slot - 1];

      if (found) {
        finalProjects.push({
          ...found,
          number: found.number || runningNumber,
          slotInClass: found.slotInClass || slot,
          classId: cls.id,
          className: cls.name,
          dayLabel: cls.dayLabel
        });
      } else {
        finalProjects.push({
          id: `proj-${runningNumber}`,
          number: runningNumber,
          slotInClass: slot,
          classId: cls.id,
          className: cls.name,
          dayLabel: cls.dayLabel,
          title: `${SAMPLE_TITLES[(slot - 1) % SAMPLE_TITLES.length]} (${slot})`,
          student: `طالبة ${runningNumber} — ${cls.name}`,
          description: `مشروع تطبيقي ضمن ${cls.dayLabel} (${cls.name}) يركز على ${cls.focus}.`,
          tool: SAMPLE_TOOLS[(cIdx + slot - 1) % SAMPLE_TOOLS.length],
          image: `./projects/${cls.id}/p${slot}.png`,
          url: `./projects/${cls.id}/p${slot}/index.html`
        });
      }

      runningNumber++;
    }
  });

  return {
    classes: classesList,
    projects: finalProjects
  };
}

// ========================================
// حالة المنصة
// ========================================

let state = ensureEightProjectsPerClass({
  classes: DEFAULT_CLASSES,
  projects: []
});

let view = "classes";
let currentClassId = null;
let searchText = "";

// ========================================
// عناصر الصفحة
// ========================================

const classesView = document.getElementById("classesView");
const classDetailView = document.getElementById("classDetailView");
const classesGrid = document.getElementById("classesGrid");
const quickClassNav = document.getElementById("quickClassNav");
const projectsGrid = document.getElementById("projectsGrid");
const classSearchInput = document.getElementById("classSearchInput");

// ========================================
// حماية النصوص
// ========================================

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ========================================
// الصورة البديلة عند عدم وجود الصورة
// ========================================

function fallbackSvg(title, badge) {
  const t = String(title).slice(0, 28).replace(/[<>&"]/g, "");
  const b = String(badge).slice(0, 22).replace(/[<>&"]/g, "");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="640" height="360"
         viewBox="0 0 640 360">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4c2a85"/>
          <stop offset="100%" stop-color="#2b8a88"/>
        </linearGradient>
      </defs>

      <rect width="640" height="360" fill="url(#g)"/>

      <text x="320" y="150"
            text-anchor="middle"
            fill="#e6f5f4"
            font-family="Tahoma, sans-serif"
            font-size="20"
            font-weight="bold">${b}</text>

      <text x="320" y="200"
            text-anchor="middle"
            fill="#fff"
            font-family="Tahoma, sans-serif"
            font-size="22">${t}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// ========================================
// دعم الصور PNG و JPG و JPEG
// ========================================

function getImageCandidates(imagePath) {
  const path = String(imagePath || "").trim();

  if (!path || path.startsWith("data:")) {
    return path ? [path] : [];
  }

  const cleanPath = path.replace(/[?#].*$/, "");
  const suffix = path.slice(cleanPath.length);

  const extensionMatch = cleanPath.match(/\.(png|jpe?g)$/i);

  const basePath = cleanPath.replace(/\.(png|jpe?g)$/i, "");

  const firstExtension = extensionMatch
    ? extensionMatch[1].toLowerCase()
    : "png";

  const extensions = [
    firstExtension,
    ...["png", "jpg", "jpeg"].filter(
      ext => ext !== firstExtension
    )
  ];

  return extensions.map(
    ext => `${basePath}.${ext}${suffix}`
  );
}

// الانتقال إلى امتداد الصورة التالي عند فشل التحميل
function nextImageFormat(img) {
  const candidates = JSON.parse(
    img.dataset.imageCandidates || "[]"
  );

  const nextIndex = Number(img.dataset.imageIndex || 0) + 1;

  if (nextIndex < candidates.length) {
    img.dataset.imageIndex = nextIndex;
    img.src = candidates[nextIndex];
    return;
  }

  // إذا لم توجد الصورة بأي صيغة
  // يتم عرض الصورة البديلة
  img.onerror = null;

  if (img.dataset.fb) {
    img.src = img.dataset.fb;
  }
}

// ========================================
// تحميل بيانات المعرض من JSON
// ========================================

async function loadFromGalleryJson() {
  try {
    const res = await fetch(
      `./${DATA_FILE}?t=${Date.now()}`,
      { cache: "no-store" }
    );

    if (res.ok) {
      const data = await res.json();

      state = ensureEightProjectsPerClass(data);
    }
  } catch (error) {
    console.error("تعذر تحميل بيانات المعرض:", error);
  }

  render();
}

// ========================================
// تحديد الشاشة المعروضة
// ========================================

function render() {
  if (view === "detail" && currentClassId) {
    renderDetail();
  } else {
    renderClasses();
  }
}

// ========================================
// عرض بطاقات الفصول
// ========================================

function renderClasses() {
  classesGrid.innerHTML = state.classes.map(cls => {
    const count = state.projects.filter(
      p => p.classId === cls.id
    ).length;

    const img = cls.coverImage || `./images/${cls.id}.png`;

    const candidates = getImageCandidates(img);

    const fb = fallbackSvg(cls.name, cls.dayLabel);

    return `
      <article class="class-card">

        <div>
          <div class="class-thumb-wrap">

            <img
              src="${esc(candidates[0] || img)}"
              alt="${esc(cls.name)}"
              data-fb="${esc(fb)}"
              data-image-candidates="${esc(JSON.stringify(candidates))}"
              data-image-index="0"
              onerror="nextImageFormat(this)"
            />

          </div>

          <div class="class-card-top">
            <span class="day-pill">
              ${esc(cls.dayLabel)}
            </span>

            <span class="count-pill">
              ${count} مشاريع
            </span>
          </div>

          <h3>${esc(cls.name)}</h3>

          <p class="muted-text">
            المسار: ${esc(cls.focus)}
          </p>
        </div>

        <button
          type="button"
          class="btn btn-primary"
          data-open-class="${esc(cls.id)}"
        >
          استعراض مشاريع الفصل (${count})
        </button>

      </article>
    `;
  }).join("");
}

// ========================================
// عرض تفاصيل الفصل ومشاريعه
// ========================================

function renderDetail() {
  const cls = state.classes.find(
    c => c.id === currentClassId
  );

  if (!cls) return;

  // أزرار التنقل بين الفصول
  quickClassNav.innerHTML = state.classes.map(c => `
    <button
      type="button"
      class="quick-nav-btn ${c.id === currentClassId ? "active" : ""}"
      data-open-class="${esc(c.id)}"
    >
      ${esc(c.name)}
    </button>
  `).join("");

  // معلومات الفصل
  document.getElementById("activeClassDay").textContent =
    cls.dayLabel;

  document.getElementById("activeClassTitle").textContent =
    cls.name;

  document.getElementById("activeClassFocus").textContent =
    `المسار: ${cls.focus}`;

  // البحث داخل المشاريع
  const q = searchText.trim().toLowerCase();

  const list = state.projects.filter(p => {
    const title = String(p.title || "").toLowerCase();
    const student = String(p.student || "").toLowerCase();
    const tool = String(p.tool || "").toLowerCase();

    return (
      p.classId === cls.id &&
      (
        !q ||
        title.includes(q) ||
        student.includes(q) ||
        tool.includes(q)
      )
    );
  });

  // في حالة عدم وجود نتائج
  if (!list.length) {
    projectsGrid.innerHTML = `
      <div class="class-banner" style="grid-column:1/-1;">
        <p class="muted-text">
          لا توجد مشاريع مطابقة للبحث.
        </p>
      </div>
    `;

    return;
  }

  // عرض بطاقات المشاريع
  projectsGrid.innerHTML = list.map(proj => {
    const img =
      proj.image ||
      `./projects/${proj.classId}/p${proj.slotInClass}.png`;

    const candidates = getImageCandidates(img);

    const fb = fallbackSvg(
      proj.title,
      proj.className
    );

    return `
      <article class="project-card">

        <div class="project-thumb-wrap">

          <img
            src="${esc(candidates[0] || img)}"
            alt="${esc(proj.title)}"
            data-fb="${esc(fb)}"
            data-image-candidates="${esc(JSON.stringify(candidates))}"
            data-image-index="0"
            onerror="nextImageFormat(this)"
          />

        </div>

        <div class="project-body">

          <div class="project-meta">
            <span>مشروع #${proj.number}</span>
            <span>${esc(proj.tool)}</span>
          </div>

          <h3 class="project-title">
            ${esc(proj.title)}
          </h3>

          <div class="student-name">
            ${esc(proj.student)}
          </div>

          <p class="project-desc">
            ${esc(proj.description)}
          </p>

          <div class="project-actions">
            <a
              href="${esc(proj.url || "#")}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary"
            >
              فتح المشروع
            </a>
          </div>

        </div>

      </article>
    `;
  }).join("");
}

// ========================================
// العودة إلى قائمة الفصول
// ========================================

document
  .getElementById("backToClassesBtn")
  .addEventListener("click", () => {

    view = "classes";
    currentClassId = null;
    searchText = "";

    classSearchInput.value = "";

    classesView.classList.remove("hidden");
    classDetailView.classList.add("hidden");

    render();
  });

// ========================================
// فتح فصل عند الضغط على بطاقته
// ========================================

document.addEventListener("click", e => {
  const openBtn = e.target.closest("[data-open-class]");

  if (openBtn) {
    view = "detail";

    currentClassId = openBtn.dataset.openClass;

    searchText = "";

    classSearchInput.value = "";

    classesView.classList.add("hidden");
    classDetailView.classList.remove("hidden");

    render();
  }
});

// ========================================
// البحث عن المشاريع
// ========================================

classSearchInput.addEventListener("input", e => {
  searchText = e.target.value;

  renderDetail();
});

// ========================================
// تشغيل المنصة
// ========================================

loadFromGalleryJson();
