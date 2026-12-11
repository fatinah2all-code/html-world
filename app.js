const STORAGE_KEY = "digital_world_teacher_state_v1";
const DATA_FILE = "gallery-data.json";

const DEFAULT_CLASSES = [
  { id: "class-1", dayLabel: "اليوم الأول", name: "الفصل الأول (1/1)", focus: "تصميم الويب والواجهات", coverImage: "./images/class-1.png" },
  { id: "class-2", dayLabel: "اليوم الثاني", name: "الفصل الثاني (1/2)", focus: "البرمجة والتطبيقات التفاعلية", coverImage: "./images/class-2.png" },
  { id: "class-3", dayLabel: "اليوم الثالث", name: "الفصل الثالث (1/3)", focus: "الروبوتات والمنطق الرقمي", coverImage: "./images/class-3.png" },
  { id: "class-4", dayLabel: "اليوم الرابع", name: "الفصل الرابع (1/4)", focus: "البيانات والمحاكاة", coverImage: "./images/class-4.png" },
  { id: "class-5", dayLabel: "اليوم الخامس", name: "الفصل الخامس (1/5)", focus: "التصميم الرقمي والوسائط", coverImage: "./images/class-5.png" },
  { id: "class-6", dayLabel: "اليوم السادس", name: "الفصل السادس (1/6)", focus: "الحلول المدرسية والابتكار", coverImage: "./images/class-6.png" }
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

const SAMPLE_TOOLS = ["HTML / CSS / JS", "MIT App Inventor", "Tinkercad", "SPIKE Prime", "Canva & Web", "محاكاة تفاعلية"];

function buildDefaultProjects(classesList) {
  return classesList.flatMap((cls, cIdx) =>
    Array.from({ length: 8 }, (_, pIdx) => {
      const num = cIdx * 8 + pIdx + 1;
      const slot = pIdx + 1;
      return {
        id: `proj-${num}`,
        number: num,
        slotInClass: slot,
        classId: cls.id,
        className: cls.name,
        dayLabel: cls.dayLabel,
        title: `${SAMPLE_TITLES[pIdx % SAMPLE_TITLES.length]} (${slot})`,
        student: `طالبة ${num} — ${cls.name}`,
        description: `مشروع تطبيقي ضمن ${cls.dayLabel} (${cls.name}) يركز على ${cls.focus}.`,
        tool: SAMPLE_TOOLS[(cIdx + pIdx) % SAMPLE_TOOLS.length],
        image: `./projects/${cls.id}/p${slot}.png`,
        url: `./projects/${cls.id}/p${slot}/index.html`
      };
    })
  );
}

let state = {
  classes: JSON.parse(JSON.stringify(DEFAULT_CLASSES)),
  projects: buildDefaultProjects(DEFAULT_CLASSES)
};

let isTeacher = false;
let view = "classes";
let currentClassId = null;
let searchText = "";
let editing = null;
let currentImgValue = "";

const modeBadge = document.getElementById("modeBadge");
const teacherModeBtn = document.getElementById("teacherModeBtn");
const visitorModeBtn = document.getElementById("visitorModeBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");
const resetLocalBtn = document.getElementById("resetLocalBtn");
const teacherExportTip = document.getElementById("teacherExportTip");
const classesSubtitle = document.getElementById("classesSubtitle");

const classesView = document.getElementById("classesView");
const classDetailView = document.getElementById("classDetailView");
const classesGrid = document.getElementById("classesGrid");
const quickClassNav = document.getElementById("quickClassNav");
const projectsGrid = document.getElementById("projectsGrid");
const classSearchInput = document.getElementById("classSearchInput");

const editModal = document.getElementById("editModal");
const editPreviewImg = document.getElementById("editPreviewImg");
const editNameInput = document.getElementById("editNameInput");
const editSubInput = document.getElementById("editSubInput");
const projectExtraFields = document.getElementById("projectExtraFields");
const editToolInput = document.getElementById("editToolInput");
const editUrlInput = document.getElementById("editUrlInput");
const editDescInput = document.getElementById("editDescInput");
const editImageFileInput = document.getElementById("editImageFileInput");
const editImagePathInput = document.getElementById("editImagePathInput");

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fallbackSvg(title, badge) {
  const t = String(title).slice(0, 28).replace(/[<>&"]/g, "");
  const b = String(badge).slice(0, 22).replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4c2a85"/><stop offset="100%" stop-color="#2b8a88"/></linearGradient></defs>
    <rect width="640" height="360" fill="url(#g)"/>
    <text x="320" y="150" text-anchor="middle" fill="#e6f5f4" font-family="Tahoma, sans-serif" font-size="20" font-weight="bold">${b}</text>
    <text x="320" y="200" text-anchor="middle" fill="#fff" font-family="Tahoma, sans-serif" font-size="22">${t}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function saveLocalState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

// قراءة البيانات من gallery-data.json أولاً لكي يرى الزائر أحدث نسخة منشورة
async function loadFromGalleryJson() {
  try {
    const res = await fetch(`./${DATA_FILE}?t=${Date.now()}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.classes) && data.classes.length > 0 && Array.isArray(data.projects)) {
        state = data;
        render();
        return;
      }
    }
  } catch {}

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.classes) && Array.isArray(parsed.projects)) {
        state = parsed;
      }
    } catch {}
  }
  render();
}

function applyMode() {
  if (isTeacher) {
    modeBadge.textContent = "وضع المعلم (تعديل سريع)";
    modeBadge.className = "mode-pill mode-teacher";
    teacherModeBtn.classList.add("hidden");
    visitorModeBtn.classList.remove("hidden");
    exportJsonBtn.classList.remove("hidden");
    resetLocalBtn.classList.remove("hidden");
    teacherExportTip.classList.remove("hidden");
    classesSubtitle.textContent = "اختاري فصلاً لاستعراض مشاريعه، أو اضغطي «تعديل» لتغيير الصورة والبيانات فوراً.";
  } else {
    modeBadge.textContent = "وضع الزائر (مشاهدة فقط)";
    modeBadge.className = "mode-pill mode-visitor";
    teacherModeBtn.classList.remove("hidden");
    visitorModeBtn.classList.add("hidden");
    exportJsonBtn.classList.add("hidden");
    resetLocalBtn.classList.add("hidden");
    teacherExportTip.classList.add("hidden");
    classesSubtitle.textContent = "اختاري فصلاً لاستعراض مشاريعه الثمانية.";
  }
  render();
}

function render() {
  if (view === "detail" && currentClassId) {
    renderDetail();
  } else {
    renderClasses();
  }
}

function renderClasses() {
  classesGrid.innerHTML = state.classes.map(cls => {
    const count = state.projects.filter(p => p.classId === cls.id).length;
    const img = cls.coverImage || `./images/${cls.id}.png`;
    const fb = fallbackSvg(cls.name, cls.dayLabel);
    const editBtn = isTeacher
      ? `<button type="button" class="class-img-edit-btn" data-edit-kind="class" data-edit-id="${cls.id}">تعديل الفصل والصورة</button>`
      : "";

    return `
      <article class="class-card">
        <div>
          <div class="class-thumb-wrap">
            <img src="${esc(img)}" alt="${esc(cls.name)}" data-fb="${esc(fb)}" onerror="if(this.dataset.fb&&this.src!==this.dataset.fb){this.src=this.dataset.fb;}" />
            ${editBtn}
          </div>
          <div class="class-card-top">
            <span class="day-pill">${esc(cls.dayLabel)}</span>
            <span class="count-pill">${count} مشاريع</span>
          </div>
          <h3>${esc(cls.name)}</h3>
          <p class="muted-text">المسار: ${esc(cls.focus)}</p>
        </div>
        <button type="button" class="btn btn-primary" data-open-class="${cls.id}">
          استعراض مشاريع الفصل (${count})
        </button>
      </article>
    `;
  }).join("");
}

function renderDetail() {
  const cls = state.classes.find(c => c.id === currentClassId);
  if (!cls) return;

  quickClassNav.innerHTML = state.classes.map(c =>
    `<button type="button" class="quick-nav-btn ${c.id === currentClassId ? "active" : ""}" data-open-class="${c.id}">${esc(c.name)}</button>`
  ).join("");

  document.getElementById("activeClassDay").textContent = cls.dayLabel;
  document.getElementById("activeClassTitle").textContent = cls.name;
  document.getElementById("activeClassFocus").textContent = `المسار: ${cls.focus}`;

  const q = searchText.trim().toLowerCase();
  const list = state.projects.filter(p =>
    p.classId === cls.id &&
    (!q || p.title.toLowerCase().includes(q) || p.student.toLowerCase().includes(q) || p.tool.toLowerCase().includes(q))
  );

  if (!list.length) {
    projectsGrid.innerHTML = `<div class="class-banner" style="grid-column:1/-1;"><p class="muted-text">لا توجد مشاريع مطابقة.</p></div>`;
    return;
  }

  projectsGrid.innerHTML = list.map(proj => {
    const img = proj.image || `./projects/${proj.classId}/p${proj.slotInClass}.png`;
    const fb = fallbackSvg(proj.title, proj.className);
    const editBtn = isTeacher
      ? `<button type="button" class="btn btn-soft" data-edit-kind="project" data-edit-id="${proj.id}">تعديل</button>`
      : "";
    const gridStyle = isTeacher ? "" : `style="grid-template-columns:1fr;"`;

    return `
      <article class="project-card">
        <div class="project-thumb-wrap">
          <img src="${esc(img)}" alt="${esc(proj.title)}" data-fb="${esc(fb)}" onerror="if(this.dataset.fb&&this.src!==this.dataset.fb){this.src=this.dataset.fb;}" />
        </div>
        <div class="project-body">
          <div class="project-meta">
            <span>مشروع #${proj.number}</span>
            <span>${esc(proj.tool)}</span>
          </div>
          <h3 class="project-title">${esc(proj.title)}</h3>
          <div class="student-name">${esc(proj.student)}</div>
          <p class="project-desc">${esc(proj.description)}</p>
          <div class="project-actions" ${gridStyle}>
            ${editBtn}
            <a href="${esc(proj.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">فتح المشروع</a>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function openEdit(kind, id) {
  if (!isTeacher) return;
  editImageFileInput.value = "";

  if (kind === "class") {
    const cls = state.classes.find(c => c.id === id);
    if (!cls) return;
    editing = { kind, id };
    document.getElementById("editModalMeta").textContent = cls.dayLabel;
    document.getElementById("editModalTitle").textContent = "تعديل الفصل والصورة";
    document.getElementById("editNameLabel").textContent = "اسم الفصل";
    document.getElementById("editSubLabel").textContent = "المسار / التخصص";
    editNameInput.value = cls.name;
    editSubInput.value = cls.focus;
    projectExtraFields.classList.add("hidden");
    currentImgValue = cls.coverImage || `./images/${cls.id}.png`;
  } else {
    const proj = state.projects.find(p => p.id === id);
    if (!proj) return;
    editing = { kind, id };
    document.getElementById("editModalMeta").textContent = `${proj.className} • مشروع #${proj.number}`;
    document.getElementById("editModalTitle").textContent = "تعديل المشروع والصورة";
    document.getElementById("editNameLabel").textContent = "عنوان المشروع";
    document.getElementById("editSubLabel").textContent = "اسم الطالبة";
    editNameInput.value = proj.title;
    editSubInput.value = proj.student;
    editToolInput.value = proj.tool;
    editUrlInput.value = proj.url;
    editDescInput.value = proj.description;
    projectExtraFields.classList.remove("hidden");
    currentImgValue = proj.image || `./projects/${proj.classId}/p${proj.slotInClass}.png`;
  }

  editImagePathInput.value = currentImgValue;
  editPreviewImg.src = currentImgValue;
  editModal.classList.remove("hidden");
}

function closeEdit() {
  editModal.classList.add("hidden");
  editing = null;
  currentImgValue = "";
}

editImageFileInput.addEventListener("change", e => {
  const f = e.target.files?.[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    currentImgValue = String(r.result || "");
    editImagePathInput.value = currentImgValue.startsWith("data:") ? "(صورة مرفوعة من الجهاز)" : currentImgValue;
    editPreviewImg.src = currentImgValue;
  };
  r.readAsDataURL(f);
});

editImagePathInput.addEventListener("input", e => {
  const val = e.target.value.trim();
  if (val && !val.startsWith("(صورة مرفوعة")) {
    currentImgValue = val;
    editPreviewImg.src = val;
  }
});

document.getElementById("saveEditBtn").addEventListener("click", () => {
  if (!isTeacher || !editing) return;

  if (editing.kind === "class") {
    const cls = state.classes.find(c => c.id === editing.id);
    if (cls) {
      cls.name = editNameInput.value.trim() || cls.name;
      cls.focus = editSubInput.value.trim() || cls.focus;
      if (currentImgValue) cls.coverImage = currentImgValue;
    }
  } else {
    const proj = state.projects.find(p => p.id === editing.id);
    if (proj) {
      proj.title = editNameInput.value.trim() || proj.title;
      proj.student = editSubInput.value.trim() || proj.student;
      proj.tool = editToolInput.value.trim() || proj.tool;
      proj.url = editUrlInput.value.trim() || proj.url;
      proj.description = editDescInput.value.trim() || proj.description;
      if (currentImgValue) proj.image = currentImgValue;
    }
  }

  saveLocalState();
  closeEdit();
  render();
});

exportJsonBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = DATA_FILE;
  a.click();
  URL.revokeObjectURL(url);
});

resetLocalBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  state = {
    classes: JSON.parse(JSON.stringify(DEFAULT_CLASSES)),
    projects: buildDefaultProjects(DEFAULT_CLASSES)
  };
  render();
});

teacherModeBtn.addEventListener("click", () => { isTeacher = true; applyMode(); });
visitorModeBtn.addEventListener("click", () => { isTeacher = false; closeEdit(); applyMode(); });

document.getElementById("backToClassesBtn").addEventListener("click", () => {
  view = "classes";
  currentClassId = null;
  searchText = "";
  classSearchInput.value = "";
  classesView.classList.remove("hidden");
  classDetailView.classList.add("hidden");
  render();
});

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
    return;
  }
  const editBtn = e.target.closest("[data-edit-kind]");
  if (editBtn) {
    openEdit(editBtn.dataset.editKind, editBtn.dataset.editId);
  }
});

classSearchInput.addEventListener("input", e => {
  searchText = e.target.value;
  renderDetail();
});

document.getElementById("closeEditModalBtn").addEventListener("click", closeEdit);
document.getElementById("cancelEditModalBtn").addEventListener("click", closeEdit);
editModal.addEventListener("click", e => {
  if (e.target === editModal) closeEdit();
});

applyMode();
loadFromGalleryJson();
