"use strict";

const filters = document.querySelector(".filters");
const filterButtons = [...filters.querySelectorAll("button")];
const projects = [...document.querySelectorAll(".project")];
const filterStatus = document.querySelector("#filter-status");

function filterProjects(filter) {
  let visibleCount = 0;
  for (const project of projects) {
    project.hidden = filter !== "all" && !project.dataset.category.split(" ").includes(filter);
    if (!project.hidden) visibleCount += 1;
  }
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
  filterStatus.textContent = "Показано проектов: " + visibleCount + " из " + projects.length + ".";
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (button) filterProjects(button.dataset.filter);
});
filters.hidden = false;

function revealLinkedProject() {
  const project = projects.find((item) => "#" + item.id === window.location.hash);
  if (!project) return;

  if (project.hidden) {
    filterProjects("all");
    project.scrollIntoView();
  }
  project.querySelector("details").open = true;
}

window.addEventListener("hashchange", revealLinkedProject);
for (const link of document.querySelectorAll("a[href='#calls']")) {
  link.addEventListener("click", () => {
    if (window.location.hash === "#calls") revealLinkedProject();
  });
}
revealLinkedProject();

const demoForm = document.querySelector("#demo-form");
const scenarioSelect = document.querySelector("#scenario");
const demoButton = demoForm.querySelector("button");
const steps = [...document.querySelectorAll(".pipeline li")];
const demoStatus = document.querySelector("#demo-status");
const demoOutput = document.querySelector("#demo-output");
const stageNames = ["Расшифровка", "Сводка звонка", "Карточка CRM"];

const scenarios = {
  delivery: {
    title: "Уточнение доставки",
    transcript: "Клиент: Можно перенести доставку на пятницу после шести? Оператор: Да, подтверждение пришлю в чат.",
    summary: "Клиент попросил перенести доставку на пятницу после 18:00.",
    next: "Подтвердить новое время в чате."
  },
  meeting: {
    title: "Запись на демонстрацию",
    transcript: "Клиент: Хочу посмотреть, как выгружается отчёт. Оператор: Покажем в среду в 11:00 и пришлём приглашение.",
    summary: "Клиенту нужен показ выгрузки отчёта. Встреча согласована на среду в 11:00.",
    next: "Отправить приглашение и добавить выгрузку отчёта в повестку."
  }
};

function element(tag, text, style) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (style) node.className = style;
  return node;
}

function renderStage(stage, scenario) {
  const title = element("h3", scenario.title);
  const label = element("p", stageNames[stage], "output-label");
  const content = element("p", stage === 0 ? scenario.transcript : scenario.summary);
  demoOutput.replaceChildren(label, title, content);
  if (stage === 2) {
    const next = element("p", "", "demo-next");
    next.append(element("strong", "Следующий шаг"), " " + scenario.next);
    demoOutput.append(next);
  }
  for (const [index, item] of steps.entries()) {
    item.dataset.state = index < stage || stage === 2 ? "done" : index === stage ? "active" : "";
  }
}

demoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const scenario = scenarios[scenarioSelect.value];
  demoButton.disabled = true;
  scenarioSelect.disabled = true;
  demoOutput.setAttribute("aria-busy", "true");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  try {
    if (!reduceMotion) {
      for (const stage of [0, 1]) {
        renderStage(stage, scenario);
        await new Promise((resolve) => setTimeout(resolve, 650));
      }
    }
    renderStage(2, scenario);
    demoStatus.textContent = "Карточка CRM готова. " + scenario.summary + " Следующий шаг. " + scenario.next;
  } finally {
    demoOutput.removeAttribute("aria-busy");
    scenarioSelect.disabled = false;
    demoButton.disabled = false;
    demoButton.focus({ preventScroll: true });
  }
});
demoForm.hidden = false;
