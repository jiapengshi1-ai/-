const defaultPrayers = [
  {
    id: crypto.randomUUID(),
    title: "为朋友信主祷告",
    body: "求主打开朋友的心，让他认识耶稣。",
    prayerDate: "2026-06-28",
    answeredDate: "",
    status: "等待回应",
    visibility: "公开",
    intercessors: 5,
    comments: 5
  },
  {
    id: crypto.randomUUID(),
    title: "求主带领工作方向",
    body: "主为我开了新的门，进入合适的团队！",
    prayerDate: "2026-06-20",
    answeredDate: "2026-07-05",
    status: "已应允",
    visibility: "公开",
    intercessors: 6,
    comments: 6
  },
  {
    id: crypto.randomUUID(),
    title: "为家人健康祷告",
    body: "求主医治父亲的身体，赐下平安与力量。",
    prayerDate: "2026-06-15",
    answeredDate: "",
    status: "代祷中",
    visibility: "群组",
    intercessors: 8,
    comments: 8
  },
  {
    id: crypto.randomUUID(),
    title: "孩子考试有智慧",
    body: "考试顺利，成绩超出预期，感谢主！",
    prayerDate: "2026-06-10",
    answeredDate: "2026-06-18",
    status: "已应允",
    visibility: "公开",
    intercessors: 4,
    comments: 4
  }
];

const defaultRequests = [
  { name: "李弟兄", title: "求主看顾怀孕的妻子", time: "2小时前", status: "代祷中", comments: 6 },
  { name: "王姊妹", title: "为孩子的升学面试祷告", time: "5小时前", status: "等待回应", comments: 4 },
  { name: "陈弟兄", title: "求主医治母亲的膝盖疼痛", time: "昨天", status: "代祷中", comments: 3 }
];

const testimonies = [
  {
    title: "主的恩典够我用",
    author: "刘姊妹",
    date: "2026/07/06",
    body: "感谢主！之前祈求的工作机会，主按着祂的时间成就了，过程虽然有等候，但更让我经历祂的信实与保守。哈利路亚！",
    likes: 42,
    comments: 12,
    type: "cross"
  },
  {
    title: "孩子平安顺利出生",
    author: "林姊妹",
    date: "2026/07/01",
    body: "从怀孕到生产都充满主的同在，母子平安，感谢大家的代祷！",
    likes: 36,
    comments: 9,
    type: "baby"
  }
];

const storageKey = "lifeTreePrayerPlatform.prayers.v1";
const timeline = document.querySelector("#timeline");
const cardTemplate = document.querySelector("#prayerCardTemplate");
const filters = document.querySelectorAll(".filter");
const modal = document.querySelector("#modalBackdrop");
const prayerForm = document.querySelector("#prayerForm");
const totalIntercessions = document.querySelector("#totalIntercessions");
let activeFilter = "all";
let prayers = loadPrayers();

function loadPrayers() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return defaultPrayers;
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : defaultPrayers;
  } catch {
    return defaultPrayers;
  }
}

function savePrayers() {
  localStorage.setItem(storageKey, JSON.stringify(prayers));
}

function formatDate(dateText, slash = true) {
  if (!dateText) return "";
  const [year, month, day] = dateText.split("-");
  return slash ? `${year}/${month}/${day}` : `${Number(month)}/${Number(day)}`;
}

function sortPrayers(list) {
  return [...list].sort((a, b) => new Date(b.prayerDate) - new Date(a.prayerDate));
}

function getCardClass(status) {
  return status === "已应允" ? "fruit" : "leaf";
}

function getSymbol(status) {
  if (status === "已应允") return "✝";
  if (status === "代祷中") return "🙏";
  return "👥";
}

function createAvatars(count = 3) {
  const wrapper = document.createElement("span");
  wrapper.className = "small-avatars";
  const colors = ["#7e9b51", "#bf8f54", "#455b42", "#d6b67c", "#8f694e"];
  for (let i = 0; i < Math.min(3, count); i++) {
    const avatar = document.createElement("i");
    avatar.style.background = `linear-gradient(135deg, ${colors[i]}, ${colors[(i+2) % colors.length]})`;
    wrapper.appendChild(avatar);
  }
  return wrapper;
}

function renderTree() {
  timeline.innerHTML = "";
  const visible = sortPrayers(activeFilter === "all" ? prayers : prayers.filter(item => item.status === activeFilter));

  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "这里暂时没有符合筛选条件的祷告。";
    timeline.appendChild(empty);
    return;
  }

  const positionsDesktop = [
    { y: 10, x: "right", offset: 235 },
    { y: 30, x: "left", offset: 245 },
    { y: 55, x: "right", offset: 210 },
    { y: 78, x: "left", offset: 220 },
    { y: 92, x: "right", offset: 180 }
  ];

  visible.slice(0, 6).forEach((prayer, index) => {
    const pos = positionsDesktop[index] || { y: 92, x: index % 2 ? "left" : "right", offset: 200 };

    const node = document.createElement("div");
    node.className = "timeline-node";
    node.style.top = `${pos.y}%`;
    node.textContent = formatDate(prayer.prayerDate, false);
    timeline.appendChild(node);

    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.classList.add(getCardClass(prayer.status));
    card.dataset.id = prayer.id;
    card.style.top = `calc(${pos.y}% - 74px)`;
    card.style[pos.x === "left" ? "right" : "left"] = `calc(50% + ${pos.offset}px)`;

    card.querySelector(".symbol").textContent = getSymbol(prayer.status);
    const statusPill = card.querySelector(".status-pill");
    statusPill.textContent = prayer.status;
    if (prayer.status === "已应允") statusPill.classList.add("answered");
    if (prayer.status === "等待回应") statusPill.classList.add("waiting");
    card.querySelector("h3").textContent = prayer.title;
    card.querySelector(".prayer-date").textContent = `祷告日期：${formatDate(prayer.prayerDate)}`;
    const answeredDate = card.querySelector(".answered-date");
    answeredDate.textContent = prayer.answeredDate ? `应允日期：${formatDate(prayer.answeredDate)}` : `可见范围：${prayer.visibility}`;
    card.querySelector(".body-text").textContent = prayer.body;
    card.querySelector(".small-avatars").replaceWith(createAvatars(prayer.intercessors));
    card.querySelector(".comments").textContent = `💬 ${prayer.comments}`;

    const prayBtn = card.querySelector(".pray-btn");
    prayBtn.addEventListener("click", () => {
      prayer.intercessors += 1;
      prayer.comments += 1;
      savePrayers();
      renderAll();
    });

    const answerBtn = card.querySelector(".answer-btn");
    if (prayer.status === "已应允") {
      answerBtn.textContent = "已结果子";
      answerBtn.disabled = true;
      answerBtn.style.opacity = ".7";
    } else {
      answerBtn.addEventListener("click", () => {
        prayer.status = "已应允";
        prayer.answeredDate = new Date().toISOString().slice(0, 10);
        prayer.body = prayer.body.includes("感谢主") ? prayer.body : `${prayer.body} 感谢主，祂按自己的时间回应。`;
        savePrayers();
        renderAll();
      });
    }

    timeline.appendChild(card);
  });

  positionCardsForMobile();
}

function positionCardsForMobile() {
  const isMobile = window.matchMedia("(max-width: 600px)").matches;
  if (!isMobile) return;
  const cards = timeline.querySelectorAll(".prayer-card");
  const nodes = timeline.querySelectorAll(".timeline-node");
  cards.forEach((card, index) => {
    const top = 72 + index * 148;
    card.style.left = "62px";
    card.style.right = "auto";
    card.style.top = `${top}px`;
    if (nodes[index]) nodes[index].style.top = `${top + 44}px`;
  });
}

function renderRequests() {
  const requestList = document.querySelector("#requestList");
  requestList.innerHTML = "";
  defaultRequests.forEach((request, index) => {
    const row = document.createElement("div");
    row.className = "request-item";
    row.innerHTML = `
      <div class="avatar" style="background: linear-gradient(135deg, ${index % 2 ? "#b88564,#e7c9a0" : "#506d3a,#d8b579"});"></div>
      <div><h4>${request.title}</h4><p>${request.name} · ${request.time} · 💬 ${request.comments}</p></div>
      <span class="tag ${request.status === "代祷中" ? "ongoing" : "waiting"}">${request.status}</span>
    `;
    requestList.appendChild(row);
  });
}

function renderTestimonies() {
  const list = document.querySelector("#testimonyList");
  list.innerHTML = "";
  testimonies.forEach(item => {
    const article = document.createElement("article");
    article.className = "testimony-item";
    article.innerHTML = `
      <div class="testimony-thumb ${item.type}"></div>
      <div>
        <h4>${item.title} <span class="tag ongoing">已应允</span></h4>
        <span class="testimony-meta">${item.author} · ${item.date}</span>
        <p>${item.body}</p>
        <div class="reactions"><span>❤ ${item.likes}</span><span>💬 ${item.comments}</span><span>↗ 分享</span></div>
      </div>
    `;
    list.appendChild(article);
  });
}

function renderAvatarRow() {
  const row = document.querySelector("#avatarRow");
  row.innerHTML = "";
  const colors = ["#37543b", "#a56f4d", "#d7b37a", "#617c42", "#91613f", "#c99466", "#415b4c"];
  colors.forEach((color, index) => {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.style.background = `linear-gradient(135deg, ${color}, ${colors[(index + 3) % colors.length]})`;
    row.appendChild(avatar);
  });
  const more = document.createElement("div");
  more.className = "avatar-more";
  more.textContent = "+27";
  row.appendChild(more);
}

function updateStats() {
  const total = prayers.reduce((sum, item) => sum + item.intercessors, 0) + 35;
  totalIntercessions.textContent = total;
}

function renderAll() {
  renderTree();
  renderRequests();
  renderTestimonies();
  renderAvatarRow();
  updateStats();
}

filters.forEach(button => {
  button.addEventListener("click", () => {
    filters.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderTree();
  });
});

function openModal(publicOnly = false) {
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  prayerForm.prayerDate.value = new Date().toISOString().slice(0, 10);
  if (publicOnly) prayerForm.visibility.value = "公开";
  prayerForm.title.focus();
}

function closeModal() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  prayerForm.reset();
}

document.querySelector("#openPrayerModal").addEventListener("click", () => openModal(false));
document.querySelector("#openPublicRequest").addEventListener("click", () => openModal(true));
document.querySelector("#closePrayerModal").addEventListener("click", closeModal);
document.querySelector("#cancelPrayer").addEventListener("click", closeModal);
modal.addEventListener("click", event => {
  if (event.target === modal) closeModal();
});

document.querySelector("#prayForAll").addEventListener("click", () => {
  prayers = prayers.map(item => item.status === "已应允" ? item : { ...item, intercessors: item.intercessors + 1 });
  savePrayers();
  renderAll();
});

prayerForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(prayerForm));
  const newPrayer = {
    id: crypto.randomUUID(),
    title: data.title.trim(),
    body: data.body.trim(),
    prayerDate: data.prayerDate,
    answeredDate: data.status === "已应允" ? data.answeredDate || new Date().toISOString().slice(0, 10) : "",
    status: data.status,
    visibility: data.visibility,
    intercessors: data.visibility === "私人" ? 0 : 1,
    comments: 0
  };
  prayers.push(newPrayer);
  savePrayers();
  closeModal();
  activeFilter = "all";
  filters.forEach(btn => btn.classList.toggle("active", btn.dataset.filter === "all"));
  renderAll();
});

document.querySelectorAll(".nav-item").forEach(item => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(btn => btn.classList.remove("active"));
    item.classList.add("active");
    const target = document.getElementById(item.dataset.section);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

window.addEventListener("resize", renderTree);
renderAll();
