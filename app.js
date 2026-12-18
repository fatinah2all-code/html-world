
const DATA_FILE = "gallery-data.json";

// ========================================
// البيانات الافتراضية للفصول
// ========================================

const DEFAULT_CLASSES = [
  { id: "class-1", dayLabel: "اليوم الأول", name: "أول ثانوي (1/4)", focus: "الأحياء", coverImage: "./images/04_biology.png" },
  { id: "class-2", dayLabel: "اليوم الثاني", name: "أول ثانوي (1/5)", focus: "البرمجة والتطبيقات التفاعلية", coverImage: "./images/01_html_web_design.png" },
  { id: "class-3", dayLabel: "اليوم الثالث", name: "أول ثانوي (1/6)", focus: "تقنية رقمية", coverImage: "./images/01_html_web_design.png" },
  { id: "class-4", dayLabel: "اليوم الرابع", name: "أول ثانوي (1/7)", focus: "الكيمياء", coverImage: "./images/class-4.png" },
  { id: "class-5", dayLabel: "اليوم الخامس", name: "أول ثانوي (1/8)", focus: "الرياضة", coverImage: "./images/class-5.png" },
  { id: "class-6", dayLabel: "اليوم السادس", name: "أول ثانوي (1/9)", focus: "الكيمياء", coverImage: "./images/class-6.png" }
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
// عناصر الصفحة
// ========================================

let state = {
  classes: DEFAULT_CLASSES,
  projects: []
};

let view = "classes";
let currentClassId = null;
let searchText = "";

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
// صورة بديلة عند عدم وجود الصورة
// ========================================

function fallbackSvg(title, badge) {
  const t = String(title).slice(0, 28).replace(/[<>&"]/g, "");
  const b = String(badge).slice(0, 22).replace(/[<>&"]/g, "");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4c2a85"/>
        <stop offset="100%" stop-color="#2b8a88"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#g)"/>
    <text x="320" y="150" text-anchor="middle" fill="#e6f5f4" font-family="Tahoma" font-size="20" font-weight="bold">${b}</text>
    <text x="320" y="200" text-anchor="middle" fill="#fff" font-family="Tahoma" font-size="22">${t}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// ========================================
// البحث التلقائي عن امتداد الصورة
// ========================================

// الامتدادات التي سيبحث عنها الموقع
const IMAGE_EXTENSIONS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".avif",
  ".bmp",
  ".svg"
];

// هذه الدالة تنتقل إلى الامتداد التالي عند فشل تحميل الصورة
function tryNextImage(img) {
  const base = img.dataset.base;
  const currentIndex = Number(img.dataset.try || 0);
  const fallback = img.dataset.fb;

  if (currentIndex < IMAGE_EXTENSIONS.length) {
    img.dataset.try = currentIndex + 1;
    img.src = base + IMAGE_EXTENSIONS[currentIndex];
  } else {
    img.onerror = null;
    img.src = fallback;
  }
}

// تجهيز الصورة للعرض
// يقبل المسار سواء كتب بامتداد أو دون امتداد
function makeImageTag(src, alt, fallback) {
  const cleanPath = String(src || "").replace(
    /\.(png|jpg|jpeg|webp|gif|avif|bmp|svg)$/i,
    ""
  );

  const base = cleanPath || "./images/placeholder";
  const firstImage = base + ".png";

  return `
    <img
      src="${esc(firstImage)}"
      alt="${esc(alt)}"
      data-base="${esc(base)}"
      data-fb="${esc(fallback)}"
      data-try="1"
      onerror="tryNextImage(this)"
    />
  `;
}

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
          image: `./images/${cls.id}/g${slot}`,
          url: ""
        });
      }

      runningNumber++;
    }
  });

  return {
    ...data,
    classes: classesList,
    projects: finalProjects
  };
}

// ========================================
// تحميل بيانات المعرض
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
    } else {
      console.error("تعذر تحميل ملف بيانات المعرض.");
    }
  } catch (error) {
    console.error("حدث خطأ أثناء تحميل البيانات:", error);
  }

  render();
}

// ========================================
// عرض الصفحة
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

    const img = cls.coverImage || `./images/${cls.id}`;
    const fb = fallbackSvg(cls.name, cls.dayLabel);

    return `
      <article class="class-card">
        <div>
          <div class="class-thumb-wrap">
            ${makeImageTag(img, cls.name, fb)}
          </div>

          <div class="class-card-top">
            <span class="day-pill">${esc(cls.dayLabel)}</span>
            <span class="count-pill">${count} مشاريع</span>
          </div>

          <h3>${esc(cls.name)}</h3>
          <p class="muted-text">المسار: ${esc(cls.focus)}</p>
        </div>

        <button
          type="button"
          class="btn btn-primary"
          data-open-class="${esc(cls.id)}"
        >
          استعراض مشاريع ${esc(cls.name)} (${count})
        </button>
      </article>
    `;
  }).join("");
}

// ========================================
// عرض مشاريع الفصل
// ========================================

function renderDetail() {
  const cls = state.classes.find(
    c => c.id === currentClassId
  );

  if (!cls) return;

  quickClassNav.innerHTML = state.classes.map(c => `
    <button
      type="button"
      class="quick-nav-btn ${c.id === currentClassId ? "active" : ""}"
      data-open-class="${esc(c.id)}"
    >
      ${esc(c.name)}
    </button>
  `).join("");

  document.getElementById("activeClassDay").textContent =
    cls.dayLabel;

  document.getElementById("activeClassTitle").textContent =
    cls.name;

  document.getElementById("activeClassFocus").textContent =
    `المسار: ${cls.focus}`;

  const q = searchText.trim().toLowerCase();

  const list = state.projects.filter(p =>
    p.classId === cls.id &&
    (
      !q ||
      String(p.title || "").toLowerCase().includes(q) ||
      String(p.student || "").toLowerCase().includes(q) ||
      String(p.tool || "").toLowerCase().includes(q)
    )
  );

  if (!list.length) {
    projectsGrid.innerHTML = `
      <div class="class-banner" style="grid-column:1/-1;">
        <p class="muted-text">لا توجد مشاريع مطابقة للبحث.</p>
      </div>
    `;
    return;
  }

  projectsGrid.innerHTML = list.map(proj => {
    const img = proj.image ||
      `./images/${proj.classId}/g${proj.slotInClass}`;

    const fb = fallbackSvg(proj.title, proj.className);

    // إذا لم يتوفر رابط للمشروع لا يظهر زر فتح المشروع
    const projectButton = proj.url
      ? `<a
          href="${esc(proj.url)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-primary"
        >فتح المشروع</a>`
      : `<span class="muted-text">رابط المشروع سيضاف لاحقًا</span>`;

    return `
      <article class="project-card">

        <div class="project-thumb-wrap">
          ${makeImageTag(img, proj.title, fb)}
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
            ${projectButton}
          </div>

        </div>
      </article>
    `;
  }).join("");
}

// ========================================
// زر العودة إلى الفصول
// ========================================

document.getElementById("backToClassesBtn").addEventListener("click", () => {
  view = "classes";
  currentClassId = null;
  searchText = "";
  classSearchInput.value = "";

  classesView.classList.remove("hidden");
  classDetailView.classList.add("hidden");

  render();
});

// ========================================
// التنقل بين الفصول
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
// البحث داخل مشاريع الفصل
// ========================================

classSearchInput.addEventListener("input", e => {
  searchText = e.target.value;
  renderDetail();
});

// ========================================
// بدء تشغيل المعرض
// ========================================

loadFromGalleryJson();
