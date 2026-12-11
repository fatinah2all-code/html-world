
/* =================================
   DIGITAL WORLD
   إدارة المشاريع والأيام
================================= */

// عدد المشاريع
const TOTAL_PROJECTS = 50;

// عدد أيام المعرض
const TOTAL_DAYS = 9;

// إنشاء المشاريع الخمسين
const projects = Array.from(
  { length: TOTAL_PROJECTS },
  (_, index) => {

    const projectNumber = index + 1;

    return {
      id: projectNumber,
      name: `المشروع رقم ${projectNumber}`,
      description: "هنا نكتب نبذة عن فكرة المشروع وإبداع الطالبات.",
      day: Math.ceil(projectNumber / 6),
      students: "أسماء الطالبات",
      link: ""
    };

  }
);

// تحديد اليوم المختار
let selectedDay = 1;

// الوصول إلى قسم المشاريع
const projectsSection = document.querySelector("#projects");
const projectsGrid = document.querySelector(".projects-grid");

// إنشاء مكان أزرار الأيام
const dayNavigation = document.createElement("div");
dayNavigation.className = "day-navigation";
dayNavigation.id = "dayNavigation";

// إنشاء عنوان اليوم
const dayTitle = document.createElement("p");
dayTitle.id = "dayTitle";
dayTitle.style.color = "#49316f";
dayTitle.style.fontWeight = "bold";

// إضافة أزرار الأيام قبل بطاقات المشاريع
projectsSection.insertBefore(dayNavigation, projectsGrid);
projectsSection.insertBefore(dayTitle, projectsGrid);

// إنشاء أزرار الأيام التسعة
function createDayButtons() {

  dayNavigation.innerHTML = "";

  for (let day = 1; day <= TOTAL_DAYS; day++) {

    const button = document.createElement("button");

    button.textContent = `اليوم ${day}`;

    if (day === selectedDay) {
      button.classList.add("active");
    }

    button.addEventListener("click", function () {
      selectedDay = day;
      displayProjects();
    });

    dayNavigation.appendChild(button);

  }

}

// عرض المشاريع حسب اليوم
function displayProjects() {

  projectsGrid.innerHTML = "";

  const dayProjects = projects.filter(
    project => project.day === selectedDay
  );

  dayTitle.textContent =
    `مشاريع اليوم ${selectedDay} | ${dayProjects.length} مشاريع`;

  dayProjects.forEach(project => {

    const card = document.createElement("article");
    card.className = "project-card";

    const image = document.createElement("div");
    image.className = "project-image";
    image.textContent = "💻";

    const info = document.createElement("div");
    info.className = "project-info";

    const title = document.createElement("h3");
    title.textContent = project.name;

    const description = document.createElement("p");
    description.textContent = project.description;

    const student = document.createElement("p");
    student.textContent = `إعداد: ${project.students}`;

    const actions = document.createElement("div");
    actions.className = "project-actions";

    const button = document.createElement("button");
    button.className = "view-btn";
    button.textContent = "قريباً";

    actions.appendChild(button);

    info.appendChild(title);
    info.appendChild(description);
    info.appendChild(student);
    info.appendChild(actions);

    card.appendChild(image);
    card.appendChild(info);

    projectsGrid.appendChild(card);

  });

  createDayButtons();

}

// تشغيل المعرض
displayProjects();
