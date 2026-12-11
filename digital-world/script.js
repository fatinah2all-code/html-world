/* =========================================================
   [1] إعدادات الفصول والأيام (6 فصول × 8 مشاريع = 48 مشروعاً)
   عدّلي أسماء الفصول أو الأيام المرتبطة بها أو المجالات من هنا
   ========================================================= */
const CLASSES_CONFIG = [
  { id: "class-1", dayLabel: "اليوم الأول", name: "الفصل الأول (1/1)", focus: "تصميم الويب والواجهات" },
  { id: "class-2", dayLabel: "اليوم الثاني", name: "الفصل الثاني (1/2)", focus: "البرمجة والتطبيقات التفاعلية" },
  { id: "class-3", dayLabel: "اليوم الثالث", name: "الفصل الثالث (1/3)", focus: "الروبوتات والمنطق الرقمي" },
  { id: "class-4", dayLabel: "اليوم الرابع", name: "الفصل الرابع (1/4)", focus: "البيانات والمحاكاة" },
  { id: "class-5", dayLabel: "اليوم الخامس", name: "الفصل الخامس (1/5)", focus: "التصميم الرقمي والوسائط" },
  { id: "class-6", dayLabel: "اليوم السادس", name: "الفصل السادس (1/6)", focus: "الحلول المدرسية والابتكار" }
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

/* =========================================================
   [2] بيانات المشاريع الـ 48 ومسارات صور GitHub الافتراضية
   عدّلي عناوين المشاريع، أسماء الطالبات، الروابط، ومسارات الصور هنا
   مثال مسار صورة في GitHub: "./projects/class-1/p1.png"
   ========================================================= */
const PROJECTS_DATA = CLASSES_CONFIG.flatMap((cls, cIdx) =>
  Array.from({ length: 8 }, (_, pIdx) => {
    const projectNumber = cIdx * 8 + pIdx + 1;
    const slotInClass = pIdx + 1;
    return {
      id: `proj-${projectNumber}`,
      number: projectNumber,
      slotInClass,
      classId: cls.id,
      className: cls.name,
      dayLabel: cls.dayLabel,
      title: `${SAMPLE_TITLES[pIdx % SAMPLE_TITLES.length]} (${slotInClass})`,
      student: `طالبة ${projectNumber} — ${cls.name}`,
      description: `مشروع تطبيقي ضمن ${cls.dayLabel} (${cls.name}) يركز على ${cls.focus}.`,
      tool: SAMPLE_TOOLS[(cIdx + pIdx) % SAMPLE_TOOLS.length],
      // مسار نسبي افتراضي لصورة المشروع داخل مستودع GitHub
      githubImage: `./projects/${cls.id}/p${slotInClass}.png`,
      // رابط فتح المشروع
      url: `./projects/${cls.id}/p${slotInClass}/index.html`
    };
  })
);

/* =========================================================
   [3] تخزين التعديلات وحفظ الصور لبقائها بعد إعادة التحميل
   يستخدم localStorage لحفظ مسارات الصور والصور المرفوعة (DataURL)
   ========================================================= */
const STORAGE_IMAGES_KEY = "digital_gallery_custom_images_v1";

let customImages = loadCustomImages();
let activeView = "classes"; // "classes" أو "detail"
let selectedClassId = null;
let searchQuery = "";
let editingProjectId = null;
let pendingImageValue = "";

function loadCustomImages() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_IMAGES_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveCustomImages() {
  try {
    localStorage.setItem(STORAGE_IMAGES_KEY, JSON.stringify(customImages));
  } catch {
    alert("تعذّر حفظ الصورة في المتصفح لأن حجمها كبير؛ يُفضّل استخدام مسار صورة من GitHub أو صورة أخف حجماً.");
  }
}

// صورة بديلة SVG تلقائية إذا لم يُعثر على ملف الصورة محلياً
function createFallbackSvg(title, classLabel) {
  const safeTitle = String(title).slice(0, 28).replace(/[<>&"]/g, "");
  const safeClass = String(classLabel).replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4c2a85"/>
        <stop offset="100%" stop-color="#2b8a88"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#bg)"/>
    <rect x="28" y="28" width="584" height="344" rx="18" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)"/>
    <text x="320" y="155" text-anchor="middle" fill="#ffffff" font-family="Tahoma, Arial, sans-serif" font-size="24" font-weight="bold">${safeClass}</text>
    <text x="320" y="205" text-anchor="middle" fill="#ffffff" font-family="Tahoma, Arial, sans-serif" font-size="22">${safeTitle}</text>
    <text x="320" y="255" text-anchor="middle" fill="#e6f5f4" font-family="Tahoma, Arial, sans-serif" font-size="16">صورة المشروع (قابلة للتعديل من زر تغيير الصورة)</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getEffectiveImage(project) {
  return customImages[project.id] || project.githubImage;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* =========================================================
   [4] عناصر الواجهة والتنقل بين صفحة الفصول وصفحة الفصل
   ========================================================= */
const classesViewEl = document.getElementById("classesView");
const classDetailViewEl = document.getElementById("classDetailView");
const classesGridEl = document.getElementById("classesGrid");
const quickClassNavEl = document.getElementById("quickClassNav");
const projectsGridEl = document.getElementById("projectsGrid");
const classSearchInputEl = document.getElementById("classSearchInput");

function openClassesView() {
  activeView = "classes";
  selectedClassId = null;
  searchQuery = "";
  classSearchInputEl.value = "";
  classesViewEl.classList.remove("hidden");
  classDetailViewEl.classList.add("hidden");
  if (window.location.hash) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  renderClassesView();
}

function openClassDetail(classId) {
  const cls = CLASSES_CONFIG.find(c => c.id === classId);
  if (!cls) return;
  activeView = "detail";
  selectedClassId = cls.id;
  searchQuery = "";
  classSearchInputEl.value = "";
  classesViewEl.classList.add("hidden");
  classDetailViewEl.classList.remove("hidden");
  history.replaceState(null, "", `#${cls.id}`);
  renderClassDetailView();
}

function renderClassesView() {
  classesGridEl.innerHTML = CLASSES_CONFIG.map(cls => {
    const count = PROJECTS_DATA.filter(p => p.classId === cls.id).length;
    return `
      <article class="class-card">
        <div>
          <div class="class-card-top">
            <span class="day-pill">${escapeHtml(cls.dayLabel)}</span>
            <span class="count-pill">${count} مشاريع</span>
          </div>
          <h3>${escapeHtml(cls.name)}</h3>
          <p class="muted-text">المسار: ${escapeHtml(cls.focus)}</p>
        </div>
        <button type="button" class="btn btn-primary" data-open-class="${cls.id}">
          استعراض مشاريع الفصل (${count})
        </button>
      </article>
    `;
  }).join("");
}

function renderQuickNav() {
  quickClassNavEl.innerHTML = CLASSES_CONFIG.map(cls => {
    const isActive = cls.id === selectedClassId ? "active" : "";
    return `<button type="button" class="quick-nav-btn ${isActive}" data-open-class="${cls.id}">${escapeHtml(cls.name)}</button>`;
  }).join("");
}

function renderClassDetailView() {
  const cls = CLASSES_CONFIG.find(c => c.id === selectedClassId);
  if (!cls) return;

  renderQuickNav();
  document.getElementById("activeClassDay").textContent = cls.dayLabel;
  document.getElementById("activeClassTitle").textContent = cls.name;
  document.getElementById("activeClassFocus").textContent = `المسار: ${cls.focus} — يعرض 8 مشاريع خاصة بهذا الفصل`;

  const q = searchQuery.trim().toLowerCase();
  const classProjects = PROJECTS_DATA.filter(p => {
    const sameClass = p.classId === cls.id;
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.student.toLowerCase().includes(q) ||
      p.tool.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    return sameClass && matchesSearch;
  });

  if (classProjects.length === 0) {
    projectsGridEl.innerHTML = `
      <div class="class-banner" style="grid-column: 1 / -1;">
        <p class="muted-text">لا توجد مشاريع مطابقة للبحث الحالي داخل هذا الفصل.</p>
      </div>
    `;
    return;
  }

  projectsGridEl.innerHTML = classProjects.map(proj => {
    const imgSrc = getEffectiveImage(proj);
    const fallbackSrc = createFallbackSvg(proj.title, proj.className);
    return `
      <article class="project-card">
        <div class="project-thumb-wrap">
          <img
            src="${escapeHtml(imgSrc)}"
            alt="${escapeHtml(proj.title)}"
            data-fallback="${escapeHtml(fallbackSrc)}"
            onerror="if(this.dataset.fallback && this.src!==this.dataset.fallback){this.src=this.dataset.fallback;}"
          />
        </div>
        <div class="project-body">
          <div class="project-meta">
            <span>مشروع #${proj.number}</span>
            <span>${escapeHtml(proj.tool)}</span>
          </div>
          <h3 class="project-title">${escapeHtml(proj.title)}</h3>
          <div class="student-name">${escapeHtml(proj.student)}</div>
          <p class="project-desc">${escapeHtml(proj.description)}</p>
          <div class="project-actions">
            <button type="button" class="btn btn-soft" data-edit-img="${proj.id}">تغيير الصورة</button>
            <a href="${escapeHtml(proj.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">فتح المشروع</a>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

/* =========================================================
   [5] نافذة تعديل الصورة وحفظها وتصدير JSON
   ========================================================= */
const imageModalEl = document.getElementById("imageModal");
const modalPreviewImgEl = document.getElementById("modalPreviewImg");
const uploadImageInputEl = document.getElementById("uploadImageInput");
const githubImageInputEl = document.getElementById("githubImageInput");

function openImageModal(projectId) {
  const proj = PROJECTS_DATA.find(p => p.id === projectId);
  if (!proj) return;

  editingProjectId = proj.id;
  const currentImg = getEffectiveImage(proj);
  pendingImageValue = currentImg;

  document.getElementById("modalProjectMeta").textContent = `${proj.className} • ${proj.dayLabel} • مشروع #${proj.number}`;
  document.getElementById("modalHeading").textContent = `تحديث صورة: ${proj.title}`;
  uploadImageInputEl.value = "";
  githubImageInputEl.value = customImages[proj.id] && !customImages[proj.id].startsWith("data:")
    ? customImages[proj.id]
    : proj.githubImage;

  const fallbackSrc = createFallbackSvg(proj.title, proj.className);
  modalPreviewImgEl.dataset.fallback = fallbackSrc;
  modalPreviewImgEl.onerror = () => {
    if (modalPreviewImgEl.src !== fallbackSrc) modalPreviewImgEl.src = fallbackSrc;
  };
  modalPreviewImgEl.src = currentImg;

  imageModalEl.classList.remove("hidden");
}

function closeImageModal() {
  imageModalEl.classList.add("hidden");
  editingProjectId = null;
  pendingImageValue = "";
}

uploadImageInputEl.addEventListener("change", e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    pendingImageValue = String(reader.result || "");
    modalPreviewImgEl.src = pendingImageValue;
  };
  reader.readAsDataURL(file);
});

githubImageInputEl.addEventListener("input", e => {
  const val = e.target.value.trim();
  if (val) {
    pendingImageValue = val;
    modalPreviewImgEl.src = val;
  }
});

document.getElementById("saveImageBtn").addEventListener("click", () => {
  if (!editingProjectId) return;
  const typedPath = githubImageInputEl.value.trim();
  const finalValue = pendingImageValue || typedPath;
  if (!finalValue) return;

  customImages[editingProjectId] = finalValue;
  saveCustomImages();
  closeImageModal();
  if (activeView === "detail") renderClassDetailView();
});

document.getElementById("restoreSingleImageBtn").addEventListener("click", () => {
  if (!editingProjectId) return;
  delete customImages[editingProjectId];
  saveCustomImages();
  const proj = PROJECTS_DATA.find(p => p.id === editingProjectId);
  if (proj) {
    githubImageInputEl.value = proj.githubImage;
    pendingImageValue = proj.githubImage;
    modalPreviewImgEl.src = proj.githubImage;
  }
  if (activeView === "detail") renderClassDetailView();
});

document.getElementById("resetAllImagesBtn").addEventListener("click", () => {
  customImages = {};
  saveCustomImages();
  if (activeView === "detail") renderClassDetailView();
  alert("تمت استعادة جميع الصور الافتراضية من GitHub.");
});

document.getElementById("exportJsonBtn").addEventListener("click", () => {
  const exported = PROJECTS_DATA.map(p => ({
    ...p,
    activeImage: getEffectiveImage(p)
  }));
  const blob = new Blob([JSON.stringify(exported, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "digital-classes-48-projects.json";
  a.click();
  URL.revokeObjectURL(url);
});

// أحداث النقر والبحث
document.addEventListener("click", e => {
  const openClassBtn = e.target.closest("[data-open-class]");
  if (openClassBtn) {
    openClassDetail(openClassBtn.dataset.openClass);
    return;
  }

  const editImgBtn = e.target.closest("[data-edit-img]");
  if (editImgBtn) {
    openImageModal(editImgBtn.dataset.editImg);
  }
});

document.getElementById("backToClassesBtn").addEventListener("click", openClassesView);
document.getElementById("closeModalBtn").addEventListener("click", closeImageModal);
imageModalEl.addEventListener("click", e => {
  if (e.target === imageModalEl) closeImageModal();
});

classSearchInputEl.addEventListener("input", e => {
  searchQuery = e.target.value;
  renderClassDetailView();
});

// تشغيل أولي مع دعم الهاش (#class-1 مثلاً)
(function init() {
  const hashId = window.location.hash.replace("#", "");
  if (CLASSES_CONFIG.some(c => c.id === hashId)) {
    openClassDetail(hashId);
  } else {
    renderClassesView();
  }
})();
