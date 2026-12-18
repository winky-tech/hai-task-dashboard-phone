const FUNCTION_URL =
  "https://aeqfirqtgfbngvihpccv.supabase.co/functions/v1/available-task-monitor";
const TOKEN_KEY = "hai-dashboard-pairing-code";
const DEFAULT_CHECK_INTERVAL_MS = 60_000;
const PREVIEW_MODE =
  ["localhost", "127.0.0.1"].includes(location.hostname) &&
  new URLSearchParams(location.search).get("preview") === "1";

const elements = {
  pairingView: document.querySelector("#pairing-view"),
  pairingForm: document.querySelector("#pairing-form"),
  pairingCode: document.querySelector("#pairing-code"),
  pairingError: document.querySelector("#pairing-error"),
  dashboard: document.querySelector("#dashboard"),
  refreshButton: document.querySelector("#refresh-button"),
  disconnectButton: document.querySelector("#disconnect-button"),
  notificationButton: document.querySelector("#notification-button"),
  notificationTitle: document.querySelector("#notification-title"),
  notificationDetail: document.querySelector("#notification-detail"),
  projectAlertSettings: document.querySelector("#project-alert-settings"),
  alertSettingsError: document.querySelector("#alert-settings-error"),
  sessionAlert: document.querySelector("#session-alert"),
  monitorDot: document.querySelector("#monitor-dot"),
  monitorTitle: document.querySelector("#monitor-title"),
  checkedAt: document.querySelector("#checked-at"),
  nextCheck: document.querySelector("#next-check"),
  projectTabs: document.querySelector("#project-tabs"),
  availabilityTitle: document.querySelector("#availability-title"),
  availabilitySummary: document.querySelector("#availability-summary"),
  availabilityProjects: document.querySelector("#availability-projects"),
  availabilityNote: document.querySelector("#availability-note"),
  historyAlert: document.querySelector("#history-alert"),
  historyAlertSummary: document.querySelector("#history-alert-summary"),
  overviewContent: document.querySelector("#overview-content"),
  summaryGrid: document.querySelector("#summary-grid"),
  attentionCount: document.querySelector("#attention-count"),
  attentionList: document.querySelector("#attention-list"),
  projectOverviewList: document.querySelector("#project-overview-list"),
  recentList: document.querySelector("#recent-list"),
  projectContent: document.querySelector("#project-content"),
  projectViewTitle: document.querySelector("#project-view-title"),
  projectViewDescription: document.querySelector("#project-view-description"),
  projectHandshakeLink: document.querySelector("#project-handshake-link"),
  projectSummaryGrid: document.querySelector("#project-summary-grid"),
  stageBreakdownCount: document.querySelector("#stage-breakdown-count"),
  stageBreakdownList: document.querySelector("#stage-breakdown-list"),
  projectTaskHeading: document.querySelector("#project-task-heading"),
  projectTaskShowAll: document.querySelector("#project-task-show-all"),
  projectTaskCount: document.querySelector("#project-task-count"),
  projectTaskList: document.querySelector("#project-task-list"),
};

let dashboardStatus = null;
let deviceAlertSettings = null;
let notificationSettingsBusy = false;
let notificationRenderId = 0;
let activeView = "overview";
let activeStageFilter = null;
let checkInProgress = false;

const previewTasks = [
  {
    taskId: "ivy-preview-104",
    projectKey: "ivy",
    projectName: "Ivy",
    title: "Ranking task",
    taskUrl: "https://ai.joinhandshake.com/fellow/projects",
    stage: "Needs Fixing",
    buildStatus: "Passing",
    paymentAmount: 0,
    paymentEligible: false,
    isMissing: false,
    lastSeenAt: new Date(Date.now() - 8 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 60_000).toISOString(),
  },
  {
    taskId: "ivy-preview-103",
    projectKey: "ivy",
    projectName: "Ivy",
    title: "Model evaluation",
    taskUrl: "https://ai.joinhandshake.com/fellow/projects",
    stage: "Review 2",
    buildStatus: "Passing",
    paymentAmount: 0,
    paymentEligible: false,
    isMissing: false,
    lastSeenAt: new Date(Date.now() - 22 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 22 * 60_000).toISOString(),
  },
  {
    taskId: "ivy-preview-102",
    projectKey: "ivy",
    projectName: "Ivy",
    title: "Code review task",
    taskUrl: "https://ai.joinhandshake.com/fellow/projects",
    stage: "Delivered - Accepted",
    buildStatus: "Passing",
    paymentAmount: 225,
    paymentEligible: true,
    isMissing: false,
    lastSeenAt: new Date(Date.now() - 45 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 45 * 60_000).toISOString(),
  },
  {
    taskId: "roadhouse-preview-32",
    projectKey: "roadhouse",
    projectName: "Roadhouse",
    title: "Repository task",
    taskUrl: "https://ai.joinhandshake.com/fellow/projects",
    stage: "Awaiting Review",
    buildStatus: null,
    paymentAmount: 0,
    paymentEligible: false,
    isMissing: false,
    lastSeenAt: new Date(Date.now() - 70 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 70 * 60_000).toISOString(),
  },
  {
    taskId: "roadhouse-preview-31",
    projectKey: "roadhouse",
    projectName: "Roadhouse",
    title: "Delivered task",
    taskUrl: "https://ai.joinhandshake.com/fellow/projects",
    stage: "Ready to Deliver",
    buildStatus: "Passing",
    paymentAmount: 225,
    paymentEligible: true,
    isMissing: false,
    lastSeenAt: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
  },
  {
    taskId: "jet-preview-18",
    projectKey: "jet",
    projectName: "Jet",
    title: "Hourly task",
    taskUrl: "https://ai.joinhandshake.com/fellow/projects",
    stage: "Delivered",
    buildStatus: "Passing",
    paymentAmount: 238.5,
    paymentEligible: true,
    isMissing: false,
    lastSeenAt: new Date(Date.now() - 3 * 60 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 60 * 60_000).toISOString(),
  },
  {
    taskId: "ivy-preview-099",
    projectKey: "ivy",
    projectName: "Ivy",
    title: "Saved task",
    taskUrl: "https://ai.joinhandshake.com/fellow/projects",
    stage: "Delivered",
    buildStatus: "Passing",
    paymentAmount: 225,
    paymentEligible: true,
    isMissing: true,
    lastSeenAt: new Date(Date.now() - 24 * 60 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 60 * 60_000).toISOString(),
  },
];

const previewStatus = {
  status: "ok",
  pollIntervalMs: DEFAULT_CHECK_INTERVAL_MS,
  sessionStatus: "valid",
  lastPollAt: new Date(Date.now() - 18_000).toISOString(),
  lastPollStatus: "ok",
  lastError: null,
  subscriptionCount: 1,
  vapidPublicKey: null,
  summary: {
    totalTasks: 7,
    visibleTasks: 6,
    missingTasks: 1,
    needsAttention: 1,
    inReview: 2,
    earnedEstimate: 913.5,
    paidOutEstimate: 913.5,
  },
  projects: [
    { project_key: "ivy", project_name: "Ivy", project_url: "https://ai.joinhandshake.com/fellow/projects", available_count: 0, check_status: "ok" },
    { project_key: "roadhouse", project_name: "Roadhouse", project_url: "https://ai.joinhandshake.com/fellow/projects", available_count: 2, check_status: "ok" },
    // Jet and Lever are paused.
    // { project_key: "jet", project_name: "Jet", project_url: "https://ai.joinhandshake.com/fellow/projects", available_count: 0, check_status: "ok" },
    // { project_key: "lever", project_name: "Lever", project_url: "https://ai.joinhandshake.com/fellow/projects", available_count: 0, check_status: "ok" },
    { project_key: "shotgun", project_name: "Shotgun", project_url: "https://ai.joinhandshake.com/fellow/projects", available_count: 0, check_status: "ok" },
    { project_key: "geardown", project_name: "Gear Down", project_url: "https://ai.joinhandshake.com/fellow/projects", available_count: 0, check_status: "ok" },
    { project_key: "vitruvius", project_name: "Vitruvius", project_url: "https://ai.joinhandshake.com/fellow/projects", available_count: 0, check_status: "ok" },
    { project_key: "conductor", project_name: "Conductor", project_url: "https://ai.joinhandshake.com/fellow/projects", available_count: 0, check_status: "ok" },
  ],
  projectSummaries: [
    { key: "ivy", name: "Ivy", projectUrl: "https://ai.joinhandshake.com/fellow/projects", total: 4, needsAttention: 1, inReview: 1, earnedEstimate: 450, paidOutEstimate: 450, availableCount: 0, availabilityStatus: "ok" },
    { key: "roadhouse", name: "Roadhouse", projectUrl: "https://ai.joinhandshake.com/fellow/projects", total: 2, needsAttention: 0, inReview: 1, earnedEstimate: 225, paidOutEstimate: 225, availableCount: 2, availabilityStatus: "ok" },
    // Jet and Lever are paused.
    // { key: "jet", name: "Jet", projectUrl: "https://ai.joinhandshake.com/fellow/projects", total: 1, needsAttention: 0, inReview: 0, earnedEstimate: 238.5, paidOutEstimate: 238.5, availableCount: 0, availabilityStatus: "ok" },
    // { key: "lever", name: "Lever", projectUrl: "https://ai.joinhandshake.com/fellow/projects", total: 0, needsAttention: 0, inReview: 0, earnedEstimate: 0, paidOutEstimate: 0, availableCount: 0, availabilityStatus: "ok" },
    { key: "shotgun", name: "Shotgun", projectUrl: "https://ai.joinhandshake.com/fellow/projects", total: 0, needsAttention: 0, inReview: 0, earnedEstimate: 0, paidOutEstimate: 0, availableCount: 0, availabilityStatus: "ok" },
    { key: "geardown", name: "Gear Down", projectUrl: "https://ai.joinhandshake.com/fellow/projects", total: 0, needsAttention: 0, inReview: 0, earnedEstimate: 0, paidOutEstimate: 0, availableCount: 0, availabilityStatus: "ok" },
    { key: "vitruvius", name: "Vitruvius", projectUrl: "https://ai.joinhandshake.com/fellow/projects", total: 0, needsAttention: 0, inReview: 0, earnedEstimate: 0, paidOutEstimate: 0, availableCount: 0, availabilityStatus: "ok" },
    { key: "conductor", name: "Conductor", projectUrl: "https://ai.joinhandshake.com/fellow/projects", total: 0, needsAttention: 0, inReview: 0, earnedEstimate: 0, paidOutEstimate: 0, availableCount: 0, availabilityStatus: "ok" },
  ],
  tasks: previewTasks,
};

function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

function setToken(value) {
  if (value) localStorage.setItem(TOKEN_KEY, value);
  else localStorage.removeItem(TOKEN_KEY);
}

async function api(action, payload = {}) {
  if (PREVIEW_MODE) {
    if (action === "poll") {
      await new Promise((resolve) => setTimeout(resolve, 700));
      previewStatus.lastPollAt = new Date().toISOString();
    }
    return previewStatus;
  }
  const response = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-dashboard-token": getToken(),
    },
    body: JSON.stringify({ action, instanceId: "primary", ...payload }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.error || "Cloud dashboard is unavailable.");
  }
  return body;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function safeUrl(value) {
  try {
    const url = new URL(String(value || ""));
    return ["https:", "http:"].includes(url.protocol) ? url.toString() : "#";
  } catch {
    return "#";
  }
}

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function relativeTime(value, prefix = "Checked") {
  const timestamp = new Date(value || "").getTime();
  if (!Number.isFinite(timestamp)) return "Not checked yet";
  const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
  if (seconds < 10) return `${prefix} just now`;
  if (seconds < 60) return `${prefix} ${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${prefix} ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${prefix} ${hours}h ago`;
}

function taskNeedsAttention(task = {}) {
  if (task.needsFixing === true) return true;
  const stage = String(task.stage || "").toLowerCase();
  const build = String(task.buildStatus || "").toLowerCase();
  return (
    ["needs fixing", "fix in progress", "rejected"].some((value) =>
      stage.includes(value)
    ) ||
    build === "failing" ||
    build.includes("failed")
  );
}

function isPayoutStageLabel(stage) {
  const value = String(stage || "").trim().toLowerCase();
  return value === "rtd" || value === "ready to deliver" ||
    /^delivered(?:\s*-\s*accepted)?$/.test(value);
}

function stageTone(task = {}) {
  if (task.isMissing || taskNeedsAttention(task)) return "attention";
  if (String(task.stage || "").toLowerCase().includes("review")) return "review";
  if (isPayoutStageLabel(task.stage)) {
    return "paid";
  }
  return "neutral";
}

function setRefreshState(state) {
  const label = elements.refreshButton.querySelector("span:last-child");
  elements.refreshButton.classList.toggle("is-checking", state === "checking");
  elements.refreshButton.disabled = state === "checking";
  if (label) label.textContent = state === "checking" ? "Checking" : "Refresh";
}

function updateCountdown() {
  if (!dashboardStatus || elements.dashboard.hidden) return;
  if (checkInProgress) {
    elements.nextCheck.textContent = "Checking HAI now";
    return;
  }
  if (["missing", "expired", "checking"].includes(dashboardStatus.sessionStatus)) {
    elements.nextCheck.textContent = "Automatic checks paused";
    return;
  }
  const lastPoll = new Date(dashboardStatus.lastPollAt || "").getTime();
  if (!Number.isFinite(lastPoll)) {
    elements.nextCheck.textContent = "First check is starting";
    return;
  }
  const intervalMs = Number(dashboardStatus.pollIntervalMs) || DEFAULT_CHECK_INTERVAL_MS;
  const retryAt = new Date(dashboardStatus.rateLimitRetryAt || "").getTime();
  const scheduledAt = new Date(dashboardStatus.nextPollAt || "").getTime();
  const nextAt = Number.isFinite(retryAt) && retryAt > Date.now()
    ? retryAt : Number.isFinite(scheduledAt) ? scheduledAt : lastPoll + intervalMs;
  const remaining = Math.max(0, nextAt - Date.now());
  const seconds = Math.ceil(remaining / 1000);
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = String(seconds % 60).padStart(2, "0");
  elements.nextCheck.textContent =
    seconds === 0 ? "Waiting for the next check" : `${retryAt > Date.now() ? "Rate limit: retry in" : "Next check in"} ${minutesPart}:${secondsPart}`;
  elements.checkedAt.textContent = relativeTime(dashboardStatus.lastPollAt);
}

function renderMonitor(data) {
  const session = data.sessionStatus;
  elements.monitorDot.className = "monitor-dot";
  elements.sessionAlert.hidden = session !== "expired";

  if (checkInProgress) {
    elements.monitorDot.classList.add("checking");
    elements.monitorTitle.textContent = "Checking HAI now";
  } else if (session === "valid" && Date.now() - new Date(data.lastPollAt || 0).getTime() > 3 * (data.pollIntervalMs || DEFAULT_CHECK_INTERVAL_MS)) {
    elements.monitorDot.classList.add("error");
    elements.monitorTitle.textContent = "Cloud checks are delayed";
  } else if (session === "valid" && data.lastPollStatus === "ok") {
    elements.monitorDot.classList.add("ok");
    elements.monitorTitle.textContent = "Cloud monitor is running";
  } else if (session === "valid") {
    elements.monitorDot.classList.add(data.lastPollStatus === "error" ? "error" : "checking");
    elements.monitorTitle.textContent =
      data.lastPollStatus === "error" ? "Cloud check will retry" : "Cloud check partially completed";
  } else if (session === "expired") {
    elements.monitorDot.classList.add("error");
    elements.monitorTitle.textContent = "Cloud checks are paused";
  } else if (session === "missing") {
    elements.monitorTitle.textContent = "Waiting for your HAI login";
  } else {
    elements.monitorDot.classList.add("error");
    elements.monitorTitle.textContent = "Cloud check will retry";
  }
  elements.checkedAt.textContent = relativeTime(data.lastPollAt);
  updateCountdown();
}

function renderTabs(projects = []) {
  const tabs = [{ key: "overview", name: "Overview" }, ...projects];
  elements.projectTabs.innerHTML = tabs
    .map(
      (project) => `<button class="project-tab${activeView === project.key ? " active" : ""}" type="button" role="tab" aria-selected="${activeView === project.key}" data-view="${escapeHtml(project.key)}">${escapeHtml(project.name)}</button>`
    )
    .join("");
}

function renderAvailability(projects = [], pollIntervalMs = DEFAULT_CHECK_INTERVAL_MS) {
  const visible = projects.filter((project) => project.check_status !== "hidden");
  const total = visible.reduce(
    (sum, project) => sum + (Number(project.available_count) || 0),
    0
  );
  const failures = visible.filter((project) => project.check_status === "error").length;
  const intervalMinutes = Math.max(1, Math.round(pollIntervalMs / 60_000));
  const intervalLabel =
    pollIntervalMs < 60_000 ? `every ${Math.round(pollIntervalMs / 1000)} seconds`
      : intervalMinutes === 1 ? "every minute" : `every ${intervalMinutes} minutes`;
  elements.availabilityTitle.textContent =
    total > 0 ? `${total} task${total === 1 ? " is" : "s are"} available` : "Watching available tasks";
  elements.availabilitySummary.textContent =
    failures > 0
      ? `${failures} project check${failures === 1 ? "" : "s"} will retry automatically.`
      : `Your active projects are checked ${intervalLabel}.`;
  elements.availabilityNote.textContent = `${total} available`;
  elements.availabilityProjects.innerHTML = visible
    .map((project) => {
      const count = Number(project.available_count) || 0;
      const tone = project.check_status === "error" ? "error" : count > 0 ? "available" : "";
      const label = project.check_status === "error" ? "Check failed" : count;
      return `<a class="availability-chip ${tone}" href="${safeUrl(project.project_url)}" target="_blank" rel="noreferrer"><span>${escapeHtml(project.project_name)}</span><strong>${escapeHtml(label)}</strong></a>`;
    })
    .join("");
}

function summaryCard(label, value, tone, detail) {
  return `<article class="summary-item ${tone}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(detail)}</small></article>`;
}

function renderOverviewSummary(summary = {}) {
  elements.summaryGrid.innerHTML = [
    summaryCard("Needs attention", String(summary.needsAttention || 0), "attention", "Fix these first"),
    summaryCard("In review", String(summary.inReview || 0), "review", "Still moving through review"),
    summaryCard("Earned estimate", money(summary.earnedEstimate), "earned", `${summary.totalTasks || 0} tracked tasks`),
    summaryCard("Paid out estimate", money(summary.paidOutEstimate), "paid", "RTD and Delivered"),
  ].join("");
}

function taskRow(task, options = {}) {
  const title = task.title || task.taskId || "Task";
  const taskId = task.taskId || "Unknown task";
  const project = options.showProject ? `${task.projectName || "Project"} · ` : "";
  const missing = task.isMissing ? " · Missing from current HAI list" : "";
  const amount = Number(task.paymentAmount) > 0 ? money(task.paymentAmount) : "";
  const tag = task.isMissing ? "Saved" : task.fixStatusLabel || task.stage || "Unknown";
  return `<li class="task-row ${task.isMissing ? "missing" : ""}">
    <a href="${safeUrl(task.taskUrl)}" target="_blank" rel="noreferrer">
      <span class="task-main"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(project + taskId + missing)}</small></span>
      <span class="task-side"><span class="stage-pill ${stageTone(task)}">${escapeHtml(tag)}</span>${amount ? `<strong>${escapeHtml(amount)}</strong>` : ""}<small>${escapeHtml(relativeTime(task.updatedAt || task.lastSeenAt, "Updated"))}</small></span>
    </a>
  </li>`;
}

function emptyRow(message) {
  return `<li class="empty-row">${escapeHtml(message)}</li>`;
}

function reachedPayoutStage(task) {
  return task.paymentEligible === true || isPayoutStageLabel(task.stage);
}

function renderAttention(tasks = []) {
  const attention = tasks.filter((task) => !task.isMissing && taskNeedsAttention(task));
  elements.attentionCount.textContent = String(attention.length);
  elements.attentionList.innerHTML = attention.length
    ? attention.map((task) => taskRow(task, { showProject: true })).join("")
    : emptyRow("Nothing needs your attention right now.");
}

function renderProjectOverview(projects = [], tasks = []) {
  elements.projectOverviewList.innerHTML = projects
    .map(
      (project) => `<button class="project-overview-row" type="button" data-view="${escapeHtml(project.key)}">
        <span><strong>${escapeHtml(project.name)}</strong><small>${project.total} tracked · ${project.inReview} in review · ${tasks.filter((task) => task.projectKey === project.key && reachedPayoutStage(task)).length} reached RTD / Delivered</small></span>
        <span class="project-overview-pay"><strong>${escapeHtml(money(project.paidOutEstimate))}</strong><small>paid out est.</small></span>
        <span class="row-arrow" aria-hidden="true">&#8250;</span>
      </button>`
    )
    .join("");
}

function renderRecent(tasks = []) {
  const recent = [...tasks]
    .filter((task) => !task.isMissing)
    .sort(
      (left, right) =>
        new Date(right.updatedAt || right.lastSeenAt || 0).getTime() -
        new Date(left.updatedAt || left.lastSeenAt || 0).getTime()
    )
    .slice(0, 6);
  elements.recentList.innerHTML = recent.length
    ? recent.map((task) => taskRow(task, { showProject: true })).join("")
    : emptyRow("No task activity has been saved yet.");
}

function renderHistory(summary = {}) {
  const count = Number(summary.missingTasks) || 0;
  elements.historyAlert.hidden = count === 0;
  elements.historyAlertSummary.textContent =
    count === 0
      ? ""
      : `${count} saved task${count === 1 ? " is" : "s are"} missing from the current HAI task list. The dashboard kept ${count === 1 ? "it" : "them"} in your history and pay totals.`;
}

function renderProjectView(project, tasks = []) {
  if (!project) return;
  const projectTasks = tasks.filter((task) => task.projectKey === project.key);
  const missingCount = projectTasks.filter((task) => task.isMissing).length;
  const payoutStageCount = projectTasks.filter(reachedPayoutStage).length;
  const otherStages = new Map();
  for (const task of projectTasks) {
    if (isPayoutStageLabel(task.stage)) continue;
    const label = String(task.stage || "").trim() || "Unknown";
    const key = label.toLowerCase();
    const group = otherStages.get(key) || { key, label, total: 0, current: 0, saved: 0 };
    group.total += 1;
    if (task.isMissing) group.saved += 1;
    else group.current += 1;
    otherStages.set(key, group);
  }
  const groups = [...otherStages.values()].sort((a, b) =>
    b.current - a.current || b.total - a.total || a.label.localeCompare(b.label));
  if (activeStageFilter && !otherStages.has(activeStageFilter)) activeStageFilter = null;
  elements.projectViewTitle.textContent = project.name;
  const rate = Number(project.paymentPerTask) > 0
    ? `${money(project.paymentPerTask)} per RTD / Delivered task${Number(project.hourlyRate) > 0 ? ` plus ${money(project.hourlyRate)}/hr` : ""}. `
    : Number(project.hourlyRate) > 0 ? `${money(project.hourlyRate)}/hr from tracked task time. ` : "";
  elements.projectViewDescription.textContent = `${rate}${project.total} tracked task${project.total === 1 ? "" : "s"}${missingCount ? `, including ${missingCount} saved task${missingCount === 1 ? "" : "s"} missing from HAI` : ""}.`;
  elements.projectHandshakeLink.href = safeUrl(project.projectUrl);
  elements.projectSummaryGrid.innerHTML = [
    summaryCard("Total tasks", String(project.total || 0), "neutral", `${missingCount} missing from HAI`),
    summaryCard("Needs attention", String(project.needsAttention || 0), "attention", "Fix these first"),
    summaryCard("In review", String(project.inReview || 0), "review", "Still in review"),
    summaryCard("RTD / Delivered", String(payoutStageCount), "neutral", "Reached either stage"),
    summaryCard("Paid out estimate", money(project.paidOutEstimate), "paid", "Based on saved task history"),
    summaryCard("Available tasks", String(project.availableCount || 0), "neutral", "Ready to claim"),
  ].join("");
  const otherCount = groups.reduce((sum, group) => sum + group.total, 0);
  elements.stageBreakdownCount.textContent = `${otherCount} task${otherCount === 1 ? "" : "s"}`;
  elements.stageBreakdownList.innerHTML = groups.length
    ? groups.map((group) => `<button class="stage-breakdown-row" type="button" data-stage-key="${escapeHtml(group.key)}" aria-pressed="${activeStageFilter === group.key}">
        <span><strong>${escapeHtml(group.label)}</strong><small>${[
          group.current ? `${group.current} current` : "",
          group.saved ? `${group.saved} saved, missing from HAI` : ""
        ].filter(Boolean).join(" · ")}</small></span>
        <strong>${group.total}</strong>
      </button>`).join("")
    : '<p class="stage-breakdown-empty">No tasks in other stages.</p>';
  const displayedTasks = activeStageFilter
    ? projectTasks.filter((task) => String(task.stage || "").trim().toLowerCase() === activeStageFilter)
    : projectTasks;
  elements.projectTaskHeading.textContent = activeStageFilter
    ? `${otherStages.get(activeStageFilter).label} tasks` : "Tasks";
  elements.projectTaskShowAll.hidden = !activeStageFilter;
  elements.projectTaskCount.textContent = String(displayedTasks.length);
  elements.projectTaskList.innerHTML = displayedTasks.length
    ? displayedTasks.map((task) => taskRow(task)).join("")
    : emptyRow("No tasks have been saved for this project yet.");
}

function renderView({ scroll = false } = {}) {
  const projects = dashboardStatus?.projectSummaries || [];
  if (activeView !== "overview" && !projects.some((project) => project.key === activeView)) {
    activeView = "overview";
  }
  renderTabs(projects);
  elements.overviewContent.hidden = activeView !== "overview";
  elements.projectContent.hidden = activeView === "overview";
  if (activeView !== "overview") {
    renderProjectView(
      projects.find((project) => project.key === activeView),
      dashboardStatus?.tasks || []
    );
  }
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
}

async function currentSubscription() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
  const registration = await navigator.serviceWorker.ready;
  return registration.pushManager.getSubscription();
}

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
}

function renderRegisteredNotifications(data) {
  const enabled = deviceAlertSettings.alertsEnabled;
  elements.notificationTitle.textContent = enabled ? "Phone alerts are on" : "Phone alerts are off";
  elements.notificationDetail.textContent = enabled
    ? "New tasks, task updates, and login alerts."
    : "Task tracking is still running.";
  elements.notificationButton.textContent = enabled ? "Disable alerts" : "Enable alerts";
  elements.notificationButton.disabled = notificationSettingsBusy || PREVIEW_MODE;
  const projects = (data.projects || []).filter((project) =>
    project.check_status !== "hidden" && ["ivy", "roadhouse", /* "jet", "lever", */ "shotgun", "geardown", "vitruvius", "conductor"].includes(project.project_key));
  const muted = new Set(deviceAlertSettings.mutedProjectKeys);
  elements.projectAlertSettings.hidden = projects.length === 0;
  elements.projectAlertSettings.innerHTML = projects.map((project) => {
    const key = escapeHtml(project.project_key);
    const name = escapeHtml(project.project_name);
    const disabled = !enabled || notificationSettingsBusy || PREVIEW_MODE;
    const categories = [
      ["mutedNewTaskProjectKeys", "New tasks"],
      ["mutedStageChangeProjectKeys", "Stage changes"],
    ].map(([field, label]) =>
      `<label class="project-alert-option"><span>${label}</span><input type="checkbox" role="switch" data-project-alert="${key}" data-alert-field="${field}" aria-label="${name} ${label.toLowerCase()}" ${(deviceAlertSettings[field] || []).includes(project.project_key) ? "" : "checked"} ${disabled || muted.has(project.project_key) ? "disabled" : ""}></label>`
    ).join("");
    return `<section class="project-alert-group" aria-label="${name} notification settings"><label class="project-alert-option"><strong>${name}</strong><input type="checkbox" role="switch" data-project-alert="${key}" aria-label="${name} alerts" ${muted.has(project.project_key) ? "" : "checked"} ${disabled ? "disabled" : ""}></label>${categories}</section>`;
  }).join("");
}

async function renderNotifications(data) {
  if (notificationSettingsBusy) return;
  const renderId = ++notificationRenderId;
  if (PREVIEW_MODE) {
    deviceAlertSettings = { alertsEnabled: true, mutedProjectKeys: [] };
    renderRegisteredNotifications(data);
    return;
  }
  const subscription = await currentSubscription().catch(() => null);
  if (renderId !== notificationRenderId || notificationSettingsBusy) return;
  if (subscription && "Notification" in window && Notification.permission === "granted") {
    try {
      const settings = await api("notification_preferences", { endpoint: subscription.endpoint });
      if (renderId !== notificationRenderId || notificationSettingsBusy) return;
      deviceAlertSettings = { ...settings, endpoint: subscription.endpoint };
      renderRegisteredNotifications(data);
    } catch (error) {
      if (renderId !== notificationRenderId || notificationSettingsBusy) return;
      deviceAlertSettings = null;
      elements.projectAlertSettings.hidden = true;
      elements.notificationTitle.textContent = "Could not load alert settings";
      elements.notificationDetail.textContent = error.message;
      elements.notificationButton.textContent = "Enable alerts";
      elements.notificationButton.disabled = false;
    }
    return;
  }

  deviceAlertSettings = null;
  elements.projectAlertSettings.hidden = true;
  elements.notificationButton.disabled = false;
  elements.notificationButton.textContent = "Enable alerts";
  elements.notificationTitle.textContent = "Turn on notifications";
  elements.notificationDetail.textContent = "New tasks, task updates, and login alerts.";
  if (isIos() && !isStandalone()) {
    elements.notificationTitle.textContent = "Add this dashboard to your Home Screen";
    elements.notificationDetail.textContent = "Open Safari's Share menu, choose Add to Home Screen, then enable alerts from the app.";
    elements.notificationButton.textContent = "Open after adding";
    elements.notificationButton.disabled = true;
  } else if (!("Notification" in window) || !("PushManager" in window)) {
    elements.notificationTitle.textContent = "Notifications are not supported here";
    elements.notificationDetail.textContent = "Use the Home Screen app on a current iPhone or a supported desktop browser.";
    elements.notificationButton.disabled = true;
  } else if (Notification.permission === "denied") {
    elements.notificationTitle.textContent = "Notifications are blocked";
    elements.notificationDetail.textContent = "Allow notifications for Task Dashboard in your device settings.";
    elements.notificationButton.disabled = true;
  } else if (!data.vapidPublicKey) {
    elements.notificationTitle.textContent = "Alerts are still being set up";
    elements.notificationDetail.textContent = "Refresh in a moment.";
    elements.notificationButton.disabled = true;
  }
}

async function saveNotificationSettings(changes) {
  if (notificationSettingsBusy || !deviceAlertSettings?.endpoint) return;
  notificationSettingsBusy = true;
  ++notificationRenderId;
  elements.alertSettingsError.hidden = true;
  renderRegisteredNotifications(dashboardStatus || {});
  try {
    const saved = await api("notification_preferences", { endpoint: deviceAlertSettings.endpoint, ...changes });
    deviceAlertSettings = { ...saved, endpoint: deviceAlertSettings.endpoint };
  } catch (error) {
    elements.alertSettingsError.textContent = error.message;
    elements.alertSettingsError.hidden = false;
  } finally {
    notificationSettingsBusy = false;
    renderRegisteredNotifications(dashboardStatus || {});
  }
}

function urlBase64ToUint8Array(value) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
}

async function enableNotifications() {
  elements.notificationButton.disabled = true;
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    await renderNotifications(dashboardStatus || {});
    return;
  }
  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(dashboardStatus.vapidPublicKey),
    });
  }
  await api("subscribe", { subscription: subscription.toJSON() });
  dashboardStatus = await api("status");
  await renderNotifications(dashboardStatus);
}

async function renderDashboard(data) {
  dashboardStatus = data;
  elements.pairingView.hidden = true;
  elements.dashboard.hidden = false;
  renderMonitor(data);
  renderAvailability(data.projects || [], data.pollIntervalMs);
  renderOverviewSummary(data.summary || {});
  renderAttention(data.tasks || []);
  renderProjectOverview(data.projectSummaries || [], data.tasks || []);
  renderRecent(data.tasks || []);
  renderHistory(data.summary || {});
  renderView();
  await renderNotifications(data);
}

async function loadStatus({ keepPairingError = false } = {}) {
  if (!PREVIEW_MODE && !getToken()) {
    elements.pairingView.hidden = false;
    elements.dashboard.hidden = true;
    return;
  }

  try {
    await renderDashboard(await api("status"));
  } catch (error) {
    if (!PREVIEW_MODE && /pairing code|invalid/i.test(error.message)) setToken("");
    elements.pairingView.hidden = false;
    elements.dashboard.hidden = true;
    elements.pairingError.textContent = error.message;
    elements.pairingError.hidden = false;
    if (!keepPairingError) elements.pairingCode.value = "";
  }
}

async function checkNow() {
  if (checkInProgress) return;
  checkInProgress = true;
  setRefreshState("checking");
  if (dashboardStatus) renderMonitor(dashboardStatus);
  try {
    const result = await api("poll");
    await renderDashboard(await api("status"));
    if (result.status === "error") {
      elements.availabilitySummary.textContent = result.error || "The check will retry automatically.";
    }
  } catch (error) {
    elements.monitorDot.className = "monitor-dot error";
    elements.monitorTitle.textContent = "Could not refresh right now";
    elements.nextCheck.textContent = error.message;
  } finally {
    checkInProgress = false;
    setRefreshState("idle");
    if (dashboardStatus) renderMonitor(dashboardStatus);
  }
}

elements.pairingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  elements.pairingError.hidden = true;
  setToken(elements.pairingCode.value.trim());
  await loadStatus({ keepPairingError: true });
});

elements.projectTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");
  if (!button) return;
  if (activeView !== button.dataset.view) activeStageFilter = null;
  activeView = button.dataset.view;
  renderView({ scroll: true });
});

elements.projectOverviewList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");
  if (!button) return;
  activeStageFilter = null;
  activeView = button.dataset.view;
  renderView({ scroll: true });
});

elements.stageBreakdownList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-stage-key]");
  if (!button) return;
  activeStageFilter = button.dataset.stageKey;
  renderView();
  elements.projectTaskHeading.scrollIntoView({ behavior: "smooth", block: "start" });
});

elements.projectTaskShowAll.addEventListener("click", () => {
  activeStageFilter = null;
  renderView();
});

elements.notificationButton.addEventListener("click", () => {
  if (deviceAlertSettings?.endpoint) {
    saveNotificationSettings({ alertsEnabled: !deviceAlertSettings.alertsEnabled });
    return;
  }
  elements.alertSettingsError.hidden = true;
  enableNotifications().catch((error) => {
    elements.notificationTitle.textContent = "Could not enable alerts";
    elements.notificationDetail.textContent = error.message;
    elements.notificationButton.disabled = false;
  });
});

elements.projectAlertSettings.addEventListener("change", (event) => {
  const input = event.target.closest("[data-project-alert]");
  if (!input || notificationSettingsBusy || !deviceAlertSettings) return;
  const field = input.dataset.alertField || "mutedProjectKeys";
  const muted = new Set(deviceAlertSettings[field] || []);
  if (input.checked) muted.delete(input.dataset.projectAlert);
  else muted.add(input.dataset.projectAlert);
  saveNotificationSettings({ [field]: [...muted] });
});

elements.disconnectButton.addEventListener("click", async () => {
  const subscription = await currentSubscription().catch(() => null);
  if (subscription && !PREVIEW_MODE) {
    await api("unsubscribe", { endpoint: subscription.endpoint }).catch(() => {});
    await subscription.unsubscribe().catch(() => {});
  }
  setToken("");
  location.reload();
});

elements.refreshButton.addEventListener("click", checkNow);

if ("serviceWorker" in navigator && !PREVIEW_MODE) {
  navigator.serviceWorker.register("./service-worker.js?v=20260901-3", { scope: "./" });
}

let checkingAppUpdate = false;
async function checkAppUpdate() {
  if (PREVIEW_MODE || document.hidden || checkingAppUpdate) return;
  checkingAppUpdate = true;
  try {
    const response = await fetch("./index.html", { cache: "no-store" });
    if (!response.ok) return;
    const latest = new DOMParser().parseFromString(await response.text(), "text/html");
    const currentScript = document.querySelector('script[src*="app.js"]')?.getAttribute("src");
    const latestScript = latest.querySelector('script[src*="app.js"]')?.getAttribute("src");
    if (currentScript && latestScript && currentScript !== latestScript) {
      const url = new URL(location.href);
      url.searchParams.set("ui", new URL(latestScript, location.href).searchParams.get("v") || Date.now());
      location.replace(url.href);
    }
  } catch {
    // Keep the current dashboard usable while offline.
  } finally {
    checkingAppUpdate = false;
  }
}
document.addEventListener("visibilitychange", checkAppUpdate);
checkAppUpdate();
loadStatus();
setInterval(updateCountdown, 1_000);
setInterval(() => {
  if ((PREVIEW_MODE || getToken()) && !document.hidden && !checkInProgress) {
    loadStatus();
  }
}, 15_000);
