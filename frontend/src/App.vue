<template>
  <div class="min-h-screen bg-slate-100">
    <section v-if="!session.user" class="grid min-h-screen grid-cols-1 lg:grid-cols-[1fr_440px]">
      <div class="relative flex items-center bg-slate-900 px-8 py-12 text-white lg:px-16">
        <div class="absolute inset-0 opacity-30">
          <img
            class="h-full w-full object-cover"
            src="https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1600&q=80"
            alt="程序开发工作台"
          />
        </div>
        <div class="relative max-w-3xl">
          <p class="mb-3 text-sm font-bold text-teal-200">DevTrade</p>
          <h1 class="text-4xl font-black leading-tight lg:text-6xl">程序开发需求交易与交付管理平台</h1>
          <p class="mt-5 max-w-2xl text-lg leading-8 text-slate-200">
            用户提交程序设计需求，管理员分配给指定 worker，worker 更新进度并提交交付，用户完成验收。
          </p>
          <div class="mt-8 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
            <div class="rounded-lg bg-white/10 p-4">
              <strong class="block text-2xl">角色隔离</strong>
              <span class="text-sm text-slate-300">管理员 / 工作者 / 用户</span>
            </div>
            <div class="rounded-lg bg-white/10 p-4">
              <strong class="block text-2xl">流程闭环</strong>
              <span class="text-sm text-slate-300">需求到验收</span>
            </div>
            <div class="rounded-lg bg-white/10 p-4">
              <strong class="block text-2xl">前后端分离</strong>
              <span class="text-sm text-slate-300">Vue + Flask API</span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-center px-6 py-10">
        <el-card class="w-full max-w-md">
          <template #header>
            <div>
              <h2 class="text-xl font-black">登录工作台</h2>
              <p class="mt-1 text-sm text-slate-500">示例密码均为 123456</p>
            </div>
          </template>
          <el-form label-position="top" @submit.prevent="login">
            <el-form-item label="账号">
              <el-select v-model="loginForm.email" class="w-full">
                <el-option label="管理员 admin@devtrade.local" value="admin@devtrade.local" />
                <el-option label="工作者 chen@devtrade.local" value="chen@devtrade.local" />
                <el-option label="用户 client@devtrade.local" value="client@devtrade.local" />
              </el-select>
            </el-form-item>
            <el-form-item label="密码">
              <el-input v-model="loginForm.password" show-password />
            </el-form-item>
            <el-button class="w-full" type="primary" native-type="submit" :loading="loading">登录</el-button>
          </el-form>
        </el-card>
      </div>
    </section>

    <section v-else class="grid min-h-screen grid-cols-1 lg:grid-cols-[260px_1fr]">
      <aside class="bg-slate-900 p-5 text-white">
        <div class="flex items-center gap-3">
          <div class="grid h-11 w-11 place-items-center rounded-lg bg-teal-600 text-lg font-black">D</div>
          <div>
            <strong class="block">DevTrade</strong>
            <span class="text-sm text-slate-300">{{ roleLabel(session.user.role) }}工作台</span>
          </div>
        </div>
        <nav class="mt-8 grid gap-2">
          <button
            v-for="item in navItems"
            :key="item.key"
            class="rounded-lg px-4 py-3 text-left text-sm font-bold"
            :class="activeTab === item.key ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10'"
            type="button"
            @click="activeTab = item.key"
          >
            {{ item.label }}
          </button>
        </nav>
        <div class="mt-8 rounded-lg border border-white/10 bg-white/5 p-4">
          <p class="text-sm text-slate-300">当前账号</p>
          <strong class="mt-1 block">{{ session.user.name }}</strong>
          <el-button class="mt-4 w-full" plain @click="logout">退出登录</el-button>
        </div>
      </aside>

      <main class="min-w-0 p-5 lg:p-8">
        <header class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p class="text-sm font-bold text-teal-700">{{ roleLabel(session.user.role) }}</p>
            <h1 class="text-3xl font-black text-slate-900">{{ pageTitle }}</h1>
          </div>
          <el-button v-if="canCreateDemand" type="primary" @click="demandDialog = true">新建需求</el-button>
        </header>

        <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          <el-card v-for="metric in metrics" :key="metric.label">
            <p class="text-sm text-slate-500">{{ metric.label }}</p>
            <strong class="mt-2 block text-3xl text-slate-900">{{ metric.value }}</strong>
          </el-card>
        </div>

        <section v-if="activeTab === 'demands'" class="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <el-card>
            <template #header>
              <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <strong>需求列表</strong>
                <div class="flex flex-col gap-2 sm:flex-row">
                  <el-input v-model="query" clearable placeholder="搜索标题、客户、worker" />
                  <el-select v-model="statusFilter" class="sm:w-36">
                    <el-option label="全部" value="全部" />
                    <el-option v-for="status in statusOptions" :key="status" :label="status" :value="status" />
                  </el-select>
                </div>
              </div>
            </template>
            <el-table :data="filteredDemands" stripe @row-click="selectDemand">
              <el-table-column prop="title" label="需求" min-width="220" />
              <el-table-column prop="clientName" label="用户" width="150" />
              <el-table-column label="状态" width="110">
                <template #default="{ row }">
                  <el-tag :type="statusType(row.status)">{{ row.status }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="workerName" label="Worker" width="120">
                <template #default="{ row }">{{ row.workerName || "未分配" }}</template>
              </el-table-column>
              <el-table-column label="进度" width="170">
                <template #default="{ row }">
                  <el-progress :percentage="row.progress" />
                </template>
              </el-table-column>
              <el-table-column label="预算" width="120">
                <template #default="{ row }">¥{{ row.budget.toLocaleString() }}</template>
              </el-table-column>
            </el-table>
          </el-card>

          <el-card>
            <template #header>
              <strong>详情与操作</strong>
            </template>
            <div v-if="selectedDemand" class="space-y-5">
              <div>
                <h2 class="text-xl font-black">{{ selectedDemand.title }}</h2>
                <p class="mt-2 text-sm leading-6 text-slate-600">{{ selectedDemand.description }}</p>
              </div>
              <div class="grid grid-cols-2 gap-3 text-sm">
                <div class="rounded-lg bg-slate-50 p-3">
                  <span class="text-slate-500">截止日期</span>
                  <strong class="block">{{ selectedDemand.deadline }}</strong>
                </div>
                <div class="rounded-lg bg-slate-50 p-3">
                  <span class="text-slate-500">优先级</span>
                  <strong class="block">{{ selectedDemand.priority }}</strong>
                </div>
              </div>
              <div class="flex flex-wrap gap-2">
                <el-tag v-for="tag in selectedDemand.tags" :key="tag">{{ tag }}</el-tag>
              </div>

              <div v-if="session.user.role === 'admin'" class="rounded-lg border border-slate-200 p-4">
                <strong>管理员派单</strong>
                <el-select v-model="assignWorkerId" class="mt-3 w-full" placeholder="选择 worker">
                  <el-option v-for="worker in workers" :key="worker.id" :label="`${worker.name} / ${worker.skills.join(', ')}`" :value="worker.id" />
                </el-select>
                <el-button class="mt-3 w-full" type="primary" @click="assignDemand">分配给该 worker</el-button>
              </div>

              <div v-if="canUpdateProgress" class="rounded-lg border border-slate-200 p-4">
                <strong>Worker 进度更新</strong>
                <el-slider v-model="progressForm.progress" class="mt-4" :step="5" />
                <el-input v-model="progressForm.content" class="mt-3" type="textarea" :rows="3" placeholder="本次完成内容" />
                <el-input v-model="progressForm.deliveryNote" class="mt-3" type="textarea" :rows="3" placeholder="交付说明" />
                <el-button class="mt-3 w-full" type="primary" @click="updateProgress">保存进度</el-button>
              </div>

              <el-button v-if="canAcceptDelivery" class="w-full" type="success" @click="acceptDelivery">确认验收</el-button>

              <div>
                <strong>进度记录</strong>
                <el-timeline class="mt-4">
                  <el-timeline-item v-for="item in updates" :key="item.id" :timestamp="formatTime(item.createdAt)">
                    <strong>{{ item.authorName }}</strong>
                    <p class="mt-1 text-sm text-slate-600">{{ item.content }}</p>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </div>
            <el-empty v-else description="选择一条需求查看详情" />
          </el-card>
        </section>

        <section v-if="activeTab === 'workers'" class="mt-6">
          <el-card>
            <template #header>
              <strong>Worker 管理</strong>
            </template>
            <el-table :data="workers" stripe>
              <el-table-column prop="name" label="姓名" />
              <el-table-column prop="email" label="账号" />
              <el-table-column label="技能">
                <template #default="{ row }">
                  <el-tag v-for="skill in row.skills" :key="skill" class="mr-1">{{ skill }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="activeCount" label="进行中任务" width="130" />
            </el-table>
          </el-card>
        </section>
      </main>
    </section>

    <el-dialog v-model="demandDialog" title="新建程序设计需求" width="720px">
      <el-form label-position="top">
        <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
          <el-form-item label="需求标题">
            <el-input v-model="demandForm.title" />
          </el-form-item>
          <el-form-item label="预算">
            <el-input-number v-model="demandForm.budget" class="w-full" :min="500" :step="500" />
          </el-form-item>
          <el-form-item label="截止日期">
            <el-date-picker v-model="demandForm.deadline" class="w-full" type="date" value-format="YYYY-MM-DD" />
          </el-form-item>
          <el-form-item label="优先级">
            <el-select v-model="demandForm.priority" class="w-full">
              <el-option label="高" value="高" />
              <el-option label="中" value="中" />
              <el-option label="低" value="低" />
            </el-select>
          </el-form-item>
        </div>
        <el-form-item label="技术标签">
          <el-input v-model="demandForm.tagsText" placeholder="Vue, Flask, 支付接口" />
        </el-form-item>
        <el-form-item label="需求描述">
          <el-input v-model="demandForm.description" type="textarea" :rows="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="demandDialog = false">取消</el-button>
        <el-button type="primary" @click="createDemand">提交需求</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import api from "./api";

const session = reactive({
  user: JSON.parse(localStorage.getItem("devtrade-user") || "null")
});

const loading = ref(false);
const activeTab = ref("demands");
const query = ref("");
const statusFilter = ref("全部");
const demands = ref([]);
const workers = ref([]);
const selectedDemand = ref(null);
const updates = ref([]);
const demandDialog = ref(false);
const assignWorkerId = ref("");

const loginForm = reactive({
  email: "admin@devtrade.local",
  password: "123456"
});

const demandForm = reactive({
  title: "",
  budget: 10000,
  deadline: "",
  priority: "中",
  tagsText: "",
  description: ""
});

const progressForm = reactive({
  progress: 0,
  content: "",
  deliveryNote: ""
});

const statusOptions = ["待分配", "开发中", "待验收", "已完成"];

const navItems = computed(() => {
  const items = [{ key: "demands", label: "需求与交付" }];
  if (session.user?.role === "admin") items.push({ key: "workers", label: "Worker 管理" });
  return items;
});

const pageTitle = computed(() => {
  if (activeTab.value === "workers") return "Worker 管理";
  if (session.user?.role === "worker") return "我的开发任务";
  if (session.user?.role === "client") return "我的程序需求";
  return "平台需求管理";
});

const canCreateDemand = computed(() => ["client", "admin"].includes(session.user?.role));

const filteredDemands = computed(() => {
  const keyword = query.value.trim().toLowerCase();
  return demands.value.filter((item) => {
    const text = [item.title, item.clientName, item.workerName, item.tags.join(" ")].join(" ").toLowerCase();
    const matchStatus = statusFilter.value === "全部" || item.status === statusFilter.value;
    return matchStatus && text.includes(keyword);
  });
});

const metrics = computed(() => {
  const total = demands.value.length;
  const active = demands.value.filter((item) => item.status === "开发中").length;
  const pending = demands.value.filter((item) => item.status === "待分配").length;
  const review = demands.value.filter((item) => item.status === "待验收").length;
  return [
    { label: "全部需求", value: total },
    { label: "待分配", value: pending },
    { label: "开发中", value: active },
    { label: "待验收", value: review }
  ];
});

const canUpdateProgress = computed(() => {
  if (!selectedDemand.value) return false;
  return (
    session.user.role === "admin" ||
    (session.user.role === "worker" && selectedDemand.value.workerId === session.user.id)
  );
});

const canAcceptDelivery = computed(() => {
  if (!selectedDemand.value || selectedDemand.value.status !== "待验收") return false;
  return (
    session.user.role === "admin" ||
    (session.user.role === "client" && selectedDemand.value.clientId === session.user.id)
  );
});

watch(selectedDemand, (demand) => {
  if (!demand) return;
  assignWorkerId.value = demand.workerId || "";
  progressForm.progress = demand.progress || 0;
  progressForm.deliveryNote = demand.deliveryNote || "";
  progressForm.content = "";
  loadUpdates(demand.id);
});

async function login() {
  loading.value = true;
  try {
    const { data } = await api.post("/auth/login", loginForm);
    session.user = data.user;
    localStorage.setItem("devtrade-token", data.token);
    localStorage.setItem("devtrade-user", JSON.stringify(data.user));
    await loadInitialData();
  } catch (error) {
    ElMessage.error(error.response?.data?.message || "登录失败");
  } finally {
    loading.value = false;
  }
}

function logout() {
  localStorage.removeItem("devtrade-token");
  localStorage.removeItem("devtrade-user");
  session.user = null;
  demands.value = [];
  workers.value = [];
  selectedDemand.value = null;
}

async function loadInitialData() {
  await loadDemands();
  if (session.user?.role === "admin") await loadWorkers();
}

async function loadDemands() {
  const { data } = await api.get("/demands");
  demands.value = data.demands;
  selectedDemand.value = demands.value[0] || null;
}

async function loadWorkers() {
  const { data } = await api.get("/users/workers");
  workers.value = data.workers;
}

async function loadUpdates(demandId) {
  const { data } = await api.get(`/demands/${demandId}/updates`);
  updates.value = data.updates;
}

function selectDemand(row) {
  selectedDemand.value = row;
}

async function createDemand() {
  try {
    const payload = {
      ...demandForm,
      tags: demandForm.tagsText.split(",").map((item) => item.trim()).filter(Boolean)
    };
    const { data } = await api.post("/demands", payload);
    demands.value.unshift(data.demand);
    selectedDemand.value = data.demand;
    demandDialog.value = false;
    Object.assign(demandForm, {
      title: "",
      budget: 10000,
      deadline: "",
      priority: "中",
      tagsText: "",
      description: ""
    });
    ElMessage.success("需求已提交");
  } catch (error) {
    ElMessage.error(error.response?.data?.message || "提交失败");
  }
}

async function assignDemand() {
  if (!selectedDemand.value || !assignWorkerId.value) return;
  const { data } = await api.patch(`/demands/${selectedDemand.value.id}/assign`, {
    workerId: assignWorkerId.value
  });
  replaceDemand(data.demand);
  await loadWorkers();
  ElMessage.success("已完成派单");
}

async function updateProgress() {
  const { data } = await api.patch(`/demands/${selectedDemand.value.id}/progress`, progressForm);
  replaceDemand(data.demand);
  await loadUpdates(data.demand.id);
  ElMessage.success("进度已更新");
}

async function acceptDelivery() {
  const { data } = await api.patch(`/demands/${selectedDemand.value.id}/accept`);
  replaceDemand(data.demand);
  ElMessage.success("已确认验收");
}

function replaceDemand(demand) {
  const index = demands.value.findIndex((item) => item.id === demand.id);
  if (index >= 0) demands.value[index] = demand;
  selectedDemand.value = demand;
}

function roleLabel(role) {
  return {
    admin: "管理员",
    worker: "工作者",
    client: "用户"
  }[role] || role;
}

function statusType(status) {
  return {
    "待分配": "warning",
    "开发中": "primary",
    "待验收": "danger",
    "已完成": "success"
  }[status] || "info";
}

function formatTime(value) {
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

onMounted(() => {
  if (session.user) loadInitialData();
});
</script>
