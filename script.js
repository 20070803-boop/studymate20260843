// ===== 1. Study Guide 데이터 및 필터링 =====
const studyGuides = [
  {
    category: "memorize",
    tag: "암기형 과목",
    title: "백지 복습 & 간격 반복",
    desc: "교재를 덮고 핵심 키워드를 백지에 직접 써 보세요. 틀린 부분만 표시해 1일, 3일, 7일 간격으로 다시 확인하면 장기 기억으로 전환됩니다."
  },
  {
    category: "understand",
    tag: "이해형 과목",
    title: "파인만 학습법 (설명하며 공부)",
    desc: "어려운 개념을 중학생도 이해할 수 있는 쉬운 말로 소리 내어 설명해 보세요. 막히는 부분이 바로 내가 모르는 부분입니다."
  },
  {
    category: "practice",
    tag: "문제풀이·실습형",
    title: "오답 원인 분류 노트",
    desc: "문제를 많이 푸는 것보다 틀린 이유(개념 부족, 계산 실수, 조건 누락)를 기록하고 같은 유형 2문제를 다시 푸는 것이 훨씬 효과적입니다."
  },
  {
    category: "dday",
    tag: "시험 D-7 전략",
    title: "선택과 집중 (기출·요약 중심)",
    desc: "새로운 내용을 파기보다 기출문제와 핵심 요약본을 2~3회독하세요. 출제 비중이 높은 단원부터 플래너에 배치하는 것이 핵심입니다."
  }
];

const guideCardsEl = document.getElementById("guide-cards");
const filterChips = document.querySelectorAll(".filter-chip");

function renderGuides(category = "all") {
  const filtered =
    category === "all"
      ? studyGuides
      : studyGuides.filter((item) => item.category === category);

  guideCardsEl.innerHTML = filtered
    .map(
      (item) => `
      <article class="card">
        <span class="card-tag">${item.tag}</span>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </article>
    `
    )
    .join("");
}

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    filterChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    renderGuides(chip.dataset.category);
  });
});

// ===== 2. My Planner (localStorage 연동 + 달성률 계산) =====
const STORAGE_KEY = "studymate_tasks_v1";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentFilter = "all";

const plannerForm = document.getElementById("planner-form");
const subjectInput = document.getElementById("subject-input");
const taskInput = document.getElementById("task-input");
const timeInput = document.getElementById("time-input");
const taskListEl = document.getElementById("task-list");
const emptyMessageEl = document.getElementById("empty-message");
const progressTextEl = document.getElementById("progress-text");
const progressFillEl = document.getElementById("progress-fill");
const todoFilterBtns = document.querySelectorAll(".todo-filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed-btn");

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  // 0으로 나누는 오류(NaN%) 방지
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressTextEl.textContent = `${percent}% (${completed} / ${total} 완료)`;
  progressFillEl.style.width = `${percent}%`;
}

function renderTasks() {
  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  taskListEl.innerHTML = "";

  if (filteredTasks.length === 0) {
    emptyMessageEl.style.display = "block";
  } else {
    emptyMessageEl.style.display = "none";
    filteredTasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = `task-item ${task.completed ? "completed" : ""}`;

      li.innerHTML = `
        <div class="task-left">
          <input type="checkbox" ${task.completed ? "checked" : ""} aria-label="완료 체크" />
          <span class="task-subject">${escapeHtml(task.subject)}</span>
          <span class="task-text">${escapeHtml(task.title)}</span>
        </div>
        <div class="task-right">
          <span class="task-time">목표 ${task.minutes}분</span>
          <button class="delete-btn" type="button">삭제</button>
        </div>
      `;

      // 완료 체크 이벤트
      li.querySelector('input[type="checkbox"]').addEventListener("change", () => {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
      });

      // 삭제 이벤트
      li.querySelector(".delete-btn").addEventListener("click", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        saveTasks();
        renderTasks();
      });

      taskListEl.appendChild(li);
    });
  }

  updateProgress();
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// 계획 추가
plannerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const subject = subjectInput.value.trim();
  const title = taskInput.value.trim();
  const minutes = Number(timeInput.value) || 30;

  if (!subject || !title) return;

  tasks.unshift({
    id: Date.now(),
    subject,
    title,
    minutes,
    completed: false
  });

  saveTasks();
  renderTasks();

  subjectInput.value = "";
  taskInput.value = "";
  timeInput.value = "30";
  subjectInput.focus();
});

// 필터 버튼 클릭
todoFilterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    todoFilterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// 완료 항목 정리
clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  renderTasks();
});

// 초기 렌더링
renderGuides();
renderTasks();