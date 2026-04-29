const workers = [
  { id: "w1", name: "陈舟", role: "全栈工程师", skills: ["Vue", "Node.js", "支付"], capacity: 3, success: 96 },
  { id: "w2", name: "林沐", role: "后端工程师", skills: ["Java", "Spring", "ERP"], capacity: 2, success: 94 },
  { id: "w3", name: "许南", role: "前端工程师", skills: ["React", "可视化", "后台"], capacity: 3, success: 91 },
  { id: "w4", name: "周启", role: "移动端工程师", skills: ["Flutter", "小程序", "地图"], capacity: 2, success: 93 }
];

const demoRequests = [
  {
    id: "r1001",
    title: "跨境电商订单管理系统",
    client: "宁波海链科技",
    budget: 28000,
    deadline: "2026-05-18",
    priority: "高",
    status: "开发中",
    progress: 62,
    workerId: "w1",
    tags: ["Vue", "Node.js", "支付接口"],
    description: "客户需要商品、订单、物流轨迹、退款审核和 PayPal 对账模块。",
    delivery: "接口联调完成，正在补充异常订单处理。"
  },
  {
    id: "r1002",
    title: "家政预约小程序",
    client: "星洁到家",
    budget: 16500,
    deadline: "2026-05-08",
    priority: "中",
    status: "待验收",
    progress: 100,
    workerId: "w4",
    tags: ["小程序", "地图", "微信支付"],
    description: "用户端预约、阿姨接单、订单评价、后台排班和优惠券。",
    delivery: "测试版已交付，等待客户确认服务人员端流程。"
  },
  {
    id: "r1003",
    title: "工厂库存盘点后台",
    client: "华启制造",
    budget: 12000,
    deadline: "2026-05-25",
    priority: "低",
    status: "待报价",
    progress: 0,
    workerId: "",
    tags: ["后台", "扫码", "报表"],
    description: "需要导入库存、扫码盘点、差异报表和角色权限。",
    delivery: "尚未派单。"
  },
  {
    id: "r1004",
    title: "培训机构 CRM 二次开发",
    client: "明思教育",
    budget: 22000,
    deadline: "2026-05-30",
    priority: "高",
    status: "开发中",
    progress: 35,
    workerId: "w2",
    tags: ["Java", "CRM", "权限"],
    description: "已有 CRM 需要增加线索分配、课程顾问绩效、跟进提醒。",
    delivery: "数据库变更已完成，正在实现线索分配规则。"
  }
];

const statusClass = {
  "待报价": "quote",
  "开发中": "active",
  "待验收": "review",
  "已完成": "done"
};

const priorityClass = {
  "高": "high",
  "中": "mid",
  "低": "low"
};

let requests = loadRequests();
let selectedId = requests[0]?.id || "";
let activeFilter = "all";

const requestList = document.querySelector("#requestList");
const detailView = document.querySelector("#detailView");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const requestModal = document.querySelector("#requestModal");
const requestForm = document.querySelector("#requestForm");
const workerSelect = document.querySelector("#workerSelect");

function loadRequests() {
  const saved = localStorage.getItem("devtrade-requests");
  return saved ? JSON.parse(saved) : demoRequests;
}

function saveRequests() {
  localStorage.setItem("devtrade-requests", JSON.stringify(requests));
}

function formatMoney(value) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 0
  }).format(value);
}

function getWorker(workerId) {
  return workers.find((worker) => worker.id === workerId);
}

function getFilteredRequests() {
  const query = searchInput.value.trim().toLowerCase();
  const priorityWeight = { "高": 3, "中": 2, "低": 1 };

  return requests
    .filter((request) => activeFilter === "all" || request.status === activeFilter)
    .filter((request) => {
      const worker = getWorker(request.workerId);
      const content = [
        request.title,
        request.client,
        request.status,
        request.tags.join(" "),
        worker?.name || ""
      ]
        .join(" ")
        .toLowerCase();
      return content.includes(query);
    })
    .sort((a, b) => {
      if (sortSelect.value === "deadline") return new Date(a.deadline) - new Date(b.deadline);
      if (sortSelect.value === "budget") return b.budget - a.budget;
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    });
}

function renderMetrics() {
  const total = requests.length;
  const active = requests.filter((request) => request.status === "开发中").length;
  const delivery = requests.filter((request) => request.status === "待验收").length;
  const revenue = requests.reduce((sum, request) => sum + Number(request.budget || 0), 0);

  document.querySelector("#metricTotal").textContent = total;
  document.querySelector("#metricActive").textContent = active;
  document.querySelector("#metricDelivery").textContent = delivery;
  document.querySelector("#metricRevenue").textContent = formatMoney(revenue);
  document.querySelector("#sidebarFocus").textContent = `${delivery} 个交付待确认`;
}

function renderRequests() {
  const visibleRequests = getFilteredRequests();
  if (!visibleRequests.length) {
    requestList.innerHTML = '<div class="empty-state">没有匹配的需求</div>';
    return;
  }

  requestList.innerHTML = visibleRequests
    .map((request) => {
      const worker = getWorker(request.workerId);
      return `
        <article class="request-card ${request.id === selectedId ? "selected" : ""}" data-id="${request.id}">
          <div>
            <div class="request-meta">
              <span class="status ${statusClass[request.status]}">${request.status}</span>
              <span class="priority ${priorityClass[request.priority]}">${request.priority}优先级</span>
              <span>${request.client}</span>
            </div>
            <h3>${request.title}</h3>
            <div class="request-meta">
              <span>${formatMoney(request.budget)}</span>
              <span>截止 ${request.deadline}</span>
              <span>Worker：${worker ? worker.name : "未指定"}</span>
            </div>
            <div class="chips">${request.tags.map((tag) => `<span class="chip">${tag}</span>`).join("")}</div>
          </div>
          <div class="card-actions">
            <button class="small-button" data-action="select" type="button">查看</button>
            <button class="small-button" data-action="advance" type="button">推进</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderDetail() {
  const request = requests.find((item) => item.id === selectedId);
  if (!request) {
    detailView.className = "detail-empty";
    detailView.innerHTML = "暂无选中需求";
    return;
  }

  const worker = getWorker(request.workerId);
  detailView.className = "detail-stack";
  detailView.innerHTML = `
    <div class="detail-block">
      <h3>${request.title}</h3>
      <div class="field-row"><span>客户</span><strong>${request.client}</strong></div>
      <div class="field-row"><span>预算</span><strong>${formatMoney(request.budget)}</strong></div>
      <div class="field-row"><span>截止</span><strong>${request.deadline}</strong></div>
      <div class="field-row"><span>Worker</span><strong>${worker ? `${worker.name} / ${worker.role}` : "未指定"}</strong></div>
      <div class="field-row"><span>描述</span><strong>${request.description}</strong></div>
    </div>
    <div class="detail-block">
      <h3>进度</h3>
      <div class="progress-track"><div class="progress-fill" style="width: ${request.progress}%"></div></div>
      <div class="field-row"><span>当前状态</span><strong>${request.status} · ${request.progress}%</strong></div>
      <div class="field-row"><span>交付说明</span><strong>${request.delivery}</strong></div>
    </div>
    <div class="detail-block detail-actions">
      <h3>派单与更新</h3>
      <select id="assignWorker">
        <option value="">未指定 worker</option>
        ${workers.map((item) => `<option value="${item.id}" ${item.id === request.workerId ? "selected" : ""}>${item.name} · ${item.role}</option>`).join("")}
      </select>
      <select id="statusUpdate">
        ${["待报价", "开发中", "待验收", "已完成"].map((status) => `<option ${status === request.status ? "selected" : ""}>${status}</option>`).join("")}
      </select>
      <input id="progressUpdate" type="range" min="0" max="100" step="5" value="${request.progress}" />
      <textarea id="deliveryUpdate" rows="4">${request.delivery}</textarea>
      <button class="primary-button" id="saveDetail" type="button">保存更新</button>
    </div>
  `;
}

function renderWorkers() {
  const workerGrid = document.querySelector("#workerGrid");
  workerGrid.innerHTML = workers
    .map((worker) => {
      const assigned = requests.filter((request) => request.workerId === worker.id && request.status !== "已完成").length;
      const load = Math.min(100, Math.round((assigned / worker.capacity) * 100));
      return `
        <article class="worker-card">
          <header>
            <div>
              <h3>${worker.name}</h3>
              <p>${worker.role}</p>
            </div>
            <span class="chip">${worker.success}% 完成率</span>
          </header>
          <div class="chips">${worker.skills.map((skill) => `<span class="chip">${skill}</span>`).join("")}</div>
          <div class="load"><span>负载</span><strong>${assigned}/${worker.capacity}</strong></div>
          <div class="progress-track"><div class="progress-fill" style="width: ${load}%"></div></div>
        </article>
      `;
    })
    .join("");
}

function renderWorkerOptions() {
  workerSelect.innerHTML = '<option value="">暂不指定</option>' + workers
    .map((worker) => `<option value="${worker.id}">${worker.name} · ${worker.role}</option>`)
    .join("");
}

function renderAll() {
  renderMetrics();
  renderRequests();
  renderDetail();
  renderWorkers();
}

function advanceRequest(request) {
  const nextStatus = {
    "待报价": ["开发中", 15],
    "开发中": request.progress >= 95 ? ["待验收", 100] : ["开发中", Math.min(95, request.progress + 15)],
    "待验收": ["已完成", 100],
    "已完成": ["已完成", 100]
  };
  const [status, progress] = nextStatus[request.status];
  request.status = status;
  request.progress = progress;
  if (status === "开发中" && !request.workerId) request.workerId = workers[0].id;
  if (status === "待验收") request.delivery = "开发版本已提交，等待客户验收。";
  if (status === "已完成") request.delivery = "客户已验收，项目完成归档。";
}

requestList.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  const card = event.target.closest(".request-card");
  if (!card) return;

  selectedId = card.dataset.id;
  if (button?.dataset.action === "advance") {
    const request = requests.find((item) => item.id === selectedId);
    advanceRequest(request);
    saveRequests();
  }
  renderAll();
});

detailView.addEventListener("click", (event) => {
  if (event.target.id !== "saveDetail") return;
  const request = requests.find((item) => item.id === selectedId);
  request.workerId = document.querySelector("#assignWorker").value;
  request.status = document.querySelector("#statusUpdate").value;
  request.progress = Number(document.querySelector("#progressUpdate").value);
  request.delivery = document.querySelector("#deliveryUpdate").value.trim();
  if (request.status === "待验收") request.progress = 100;
  saveRequests();
  renderAll();
});

document.querySelectorAll(".segment").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segment").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderRequests();
  });
});

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const targetMap = {
      dashboard: ".metrics",
      requests: ".workspace",
      workers: ".worker-board",
      delivery: ".workspace"
    };
    if (button.dataset.view === "delivery") {
      activeFilter = "待验收";
      document.querySelectorAll(".segment").forEach((item) => {
        item.classList.toggle("active", item.dataset.filter === "待验收");
      });
      renderRequests();
    }
    document.querySelector(targetMap[button.dataset.view]).scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

searchInput.addEventListener("input", renderRequests);
sortSelect.addEventListener("change", renderRequests);

document.querySelector("#openRequestModal").addEventListener("click", () => requestModal.showModal());
document.querySelector("#closeRequestModal").addEventListener("click", () => requestModal.close());
document.querySelector("#cancelRequest").addEventListener("click", () => requestModal.close());

requestForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(requestForm);
  const workerId = formData.get("worker");
  const request = {
    id: `r${Date.now()}`,
    title: formData.get("title").trim(),
    client: formData.get("client").trim(),
    budget: Number(formData.get("budget")),
    deadline: formData.get("deadline"),
    priority: formData.get("priority"),
    status: workerId ? "开发中" : "待报价",
    progress: workerId ? 10 : 0,
    workerId,
    tags: formData.get("tags").split(",").map((tag) => tag.trim()).filter(Boolean),
    description: formData.get("description").trim(),
    delivery: workerId ? "已派单，等待 worker 更新进度。" : "尚未派单。"
  };
  requests.unshift(request);
  selectedId = request.id;
  saveRequests();
  requestForm.reset();
  requestModal.close();
  renderAll();
});

document.querySelector("#resetDemo").addEventListener("click", () => {
  requests = structuredClone(demoRequests);
  selectedId = requests[0].id;
  saveRequests();
  renderAll();
});

renderWorkerOptions();
renderAll();
