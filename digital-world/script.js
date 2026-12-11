
/* =====================================
   DIGITAL WORLD
   إدارة المشاريع وحفظها
===================================== */

const TOTAL_PROJECTS = 50;
const STORAGE_KEY = "digitalWorldProjects";

// إنشاء 50 مشروعاً افتراضياً
const defaultProjects = Array.from(
  { length: TOTAL_PROJECTS },
  (_, index) => {
    const number = index + 1;

    return {
      id: number,
      name: `المشروع رقم ${number}`,
      students: "أسماء الطالبات",
      description: "وصف المشروع",
      link: "",
      image: "",
      day: Math.min(9, Math.ceil(number / 6)),
      published: false
    };
  }
);

// تحميل المشاريع المحفوظة
function loadProjects() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (!Array.isArray(saved)) {
      return defaultProjects;
    }

    return defaultProjects.map(original => {
      return saved.find(item => item.id === original.id)
        || original;
    });

  } catch (error) {
    return defaultProjects;
  }
}

let projects = loadProjects();
let selectedDay = 1;

// عناصر الصفحة
const projectsGrid = document.querySelector(".projects-grid");
const projectsSection = document.querySelector("#projects");
const form = document.querySelector("#projectForm");

// إنشاء شريط الأيام
const dayNavigation = document.createElement("div");
dayNavigation.className = "day-navigation";

const dayTitle = document.createElement("p");
dayTitle.id = "dayTitle";

// وضع شريط الأيام في الصفحة
projectsSection.insertBefore(dayNavigation, projectsGrid);
projectsSection.insertBefore(dayTitle, projectsGrid);

// حفظ المشاريع
function saveProjects() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(projects)
  );
}

// إنشاء أزرار الأيام
function createDayButtons() {
  dayNavigation.innerHTML = "";

  for (let day = 1; day <= 9; day++) {
    const button = document.createElement("button");

    button.textContent = `اليوم ${day}`;

    if (day === selectedDay) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      selectedDay = day;
      displayProjects();
    });

    dayNavigation.appendChild(button);
  }
}

// التحقق من الرابط
function safeUrl(value) {
  if (!value) return "";

  try {
    const url = new URL(value);

    if (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) {
      return url.href;
    }

  } catch (error) {
    return "";
  }

  return "";
}

// إنشاء بطاقة المشروع
function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";

  const imageBox = document.createElement("div");
  imageBox.className = "project-image";

  const imageUrl = safeUrl(project.image);

  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = project.name;
    imageBox.appendChild(image);
  } else {
    imageBox.textContent = "💻";
  }

  const info = document.createElement("div");
  info.className = "project-info";

  const number = document.createElement("small");
  number.textContent = `مشروع رقم ${project.id}`;

  const title = document.createElement("h3");
  title.textContent = project.name;

  const description = document.createElement("p");
  description.textContent = project.description;

  const students = document.createElement("p");
  students.textContent = `إعداد: ${project.students}`;

  info.append(number, title, description, students);

  const actions = document.createElement("div");
  actions.className = "project-actions";

  const link = safeUrl(project.link);

  if (link) {
    const button = document.createElement("a");
    button.className = "view-btn";
    button.href = link;
    button.target = "_blank";
    button.rel = "noopener noreferrer";
    button.textContent = "مشاهدة المشروع";
    actions.appendChild(button);
  }

  info.appendChild(actions);
  card.append(imageBox, info);

  return card;
}

// عرض مشاريع اليوم المختار
function displayProjects() {
  projectsGrid.innerHTML = "";

  const dayProjects = projects.filter(project =>
    project.day === selectedDay &&
    project.published === true
  );

  const maximum = selectedDay === 9 ? 2 : 6;

  dayTitle.textContent =
    `مشاريع اليوم ${selectedDay} (${dayProjects.length} من ${maximum})`;

  if (dayProjects.length === 0) {
    const message = document.createElement("p");
    message.textContent = "لا توجد مشاريع منشورة لهذا اليوم حتى الآن.";
    projectsGrid.appendChild(message);
  } else {
    dayProjects.forEach(project => {
      projectsGrid.appendChild(
        createProjectCard(project)
      );
    });
  }

  createDayButtons();
}

// حفظ المشروع من النموذج
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const id = Number(
    document.querySelector("#projectId").value
  );

  const name = document.querySelector("#projectName").value.trim();
  const students = document.querySelector("#projectStudents").value.trim();
  const description = document.querySelector("#projectDescription").value.trim();
  const linkInput = document.querySelector("#projectLink").value.trim();
  const imageInput = document.querySelector("#projectImage").value.trim();
  const day = Number(document.querySelector("#projectDay").value);
  const published = document.querySelector("#projectPublished").checked;

  const message = document.querySelector("#adminMessage");

  if (!Number.isInteger(id) || id < 1 || id > 50) {
    message.textContent = "اختاري رقم مشروع من 1 إلى 50.";
    return;
  }

  if (!name || !students || !description) {
    message.textContent = "يرجى تعبئة الاسم والطالبات والوصف.";
    return;
  }

  if (linkInput && !safeUrl(linkInput)) {
    message.textContent = "رابط المشروع غير صحيح.";
    return;
  }

  if (imageInput && !safeUrl(imageInput)) {
    message.textContent = "رابط الصورة غير صحيح.";
    return;
  }

  const maximum = day === 9 ? 2 : 6;

  const projectsInDay = projects.filter(project =>
    project.day === day &&
    project.published === true &&
    project.id !== id
  );

  if (published && projectsInDay.length >= maximum) {
    message.textContent =
      `هذا اليوم مكتمل. الحد الأقصى ${maximum} مشاريع.`;
    return;
  }

  const project = {
    id,
    name,
    students,
    description,
    link: safeUrl(linkInput),
    image: safeUrl(imageInput),
    day,
    published
  };

  projects = projects.map(oldProject =>
    oldProject.id === id ? project : oldProject
  );

  saveProjects();

  selectedDay = day;
  displayProjects();

  message.textContent = published
    ? "تم حفظ المشروع ونشره على هذا المتصفح."
    : "تم حفظ المشروع كمسودة على هذا المتصفح.";

  form.reset();
});

// تفريغ النموذج
document.querySelector("#resetForm")
  .addEventListener("click", function() {
    form.reset();
    document.querySelector("#adminMessage").textContent = "";
  });

// تشغيل الموقع
displayProjects();
