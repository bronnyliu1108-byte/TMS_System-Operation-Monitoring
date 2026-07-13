const icons = {
  order: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="3" width="14" height="18" rx="2"/><rect x="8" y="7" width="8" height="1.8" fill="#fff"/><rect x="8" y="11" width="7" height="1.8" fill="#fff"/></svg>',
  drivers: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 19c.5-3.2 2.4-5 5-5s4.5 1.8 5 5H3z"/><path d="M11 19c.5-3.2 2.4-5 5-5s4.5 1.8 5 5H11z"/></svg>',
  devices: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v6H4z"/><path d="M9 11h6v9H9z"/><path d="M6 16h3v4H6z"/></svg>',
  company: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h12v18H4z"/><path d="M16 9h4v12h-4z"/><rect x="7" y="6" width="2" height="2" fill="#fff"/><rect x="11" y="6" width="2" height="2" fill="#fff"/><rect x="7" y="11" width="2" height="2" fill="#fff"/><rect x="11" y="11" width="2" height="2" fill="#fff"/><rect x="7" y="16" width="2" height="2" fill="#fff"/></svg>',
  monitor: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v10H4z"/><path d="M10 17h4v2h4v2H6v-2h4z"/><path d="M7 12l3-3 2 2 4-5 1.5 1.2-5.3 6.4-2.1-2.1-1.8 1.8z" fill="#fff"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="14" height="16" rx="2"/><rect x="8" y="8" width="8" height="1.8" fill="#fff"/><rect x="8" y="12" width="6" height="1.8" fill="#fff"/></svg>',
  chevron: '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>',
};

const routes = {
  "/system-monitoring/driver": { title: "司机端运行监测", trail: ["Home", "系统运行监测", "司机端运行监测"], render: renderDriver },
  "/system-monitoring/route": { title: "路线运行监测", trail: ["Home", "系统运行监测", "路线运行监测"], render: renderRoute },
  "/system-monitoring/dispatch": { title: "排单运行监测", trail: ["Home", "系统运行监测", "排单运行监测"], render: renderDispatch },
  "/system-monitoring/exception": { title: "异常中心", trail: ["Home", "系统运行监测", "异常中心"], render: renderException },
  "/system-monitoring/health": { title: "系统健康监测", trail: ["Home", "系统运行监测", "系统健康监测"], render: renderHealth },
};

const submenu = [
  ["司机端运行监测", "/system-monitoring/driver"],
  ["路线运行监测", "/system-monitoring/route"],
  ["排单运行监测", "/system-monitoring/dispatch"],
  ["异常中心", "/system-monitoring/exception"],
  ["系统健康监测", "/system-monitoring/health"],
];

const scopeModules = ["driver", "route", "dispatch", "exception"];
const companyScopes = { driver: "All", route: "All", dispatch: "All", exception: "All" };
const routeCreationCycle = { start: "2026-07-01", end: "2026-07-07" };
const dispatchCreationCycle = { start: "2026-07-01", end: "2026-07-07" };
const exceptionDateRange = { start: "2026-07-01", end: "2026-07-07" };
const healthStatsCycle = { start: "2026-07-01", end: "2026-07-07" };

const defaultFilters = {
  driver: { name: "", status: "All", loginStart: "", loginEnd: "", systemType: "All", appVersion: "All" },
  route: { source: "All", pushStatus: "All", executionStatus: "All" },
  dispatch: { status: "All", method: "All", completedDate: "" },
  exception: { source: "All" },
  health: { type: "All", status: "All" },
};

const listState = Object.fromEntries(
  Object.entries(defaultFilters).map(([module, filters]) => [module, { filters: { ...filters }, page: 1, pageSize: 20 }]),
);

const EXCEPTION_TYPE_DICTIONARY = {
  "Driver APP": ["登录失败", "定位上传失败", "路线加载失败", "数据提交失败", "APP崩溃异常"],
  "Driver Web": ["页面加载失败", "接口请求失败", "数据加载失败", "权限校验失败"],
  "Dispatcher Backoffice": ["请求超时", "页面加载失败", "接口调用失败", "数据查询失败"],
  "Backend Service": ["服务异常", "接口异常", "数据库异常", "任务执行失败"],
  "Integration": ["数据同步失败", "接口调用失败", "数据格式错误", "同步延迟"],
};

let monitorOpen = window.location.pathname.startsWith("/system-monitoring/");

const mock = {
  driverRows: createDriverRows(),
  routeRows: createRouteRows(),
  dispatchRows: createDispatchRows(),
  exceptionRows: createExceptionRows(),
  healthRows: createHealthRows(),
};

function navigate(path) {
  history.pushState({}, "", path);
  monitorOpen = path.startsWith("/system-monitoring/");
  render();
}

function normalizePath() {
  const path = window.location.pathname;
  return routes[path] ? path : "/system-monitoring/driver";
}

function appShell() {
  return `
    <div class="app">
      <header class="top-header">
        <div class="brand">In Time 大後臺</div>
        <div class="user-area"><span class="avatar">a</span><span>admin</span></div>
      </header>
      <aside class="sidebar">
        <nav class="menu">
          ${menuItem("运单管理", icons.order)}
          ${menuItem("司机管理", icons.drivers)}
          ${menuItem("设备管理", icons.devices, true)}
          ${menuItem("公司管理", icons.company, true)}
          <div class="monitor-menu"></div>
          <div class="menu-divider"></div>
          ${menuItem("系统设置", icons.settings, true)}
        </nav>
        <div class="version">
          <div>v1.0.10</div>
          <div class="collapse-mark">‹</div>
        </div>
      </aside>
      <main class="main">
        <div class="breadcrumb-bar" id="topCrumb">Home</div>
        <section class="content-shell">
          <div class="content-panel" id="page"></div>
        </section>
      </main>
    </div>
  `;
}

function menuItem(label, icon, arrow = false) {
  return `<button class="menu-item" type="button">${icon}<span class="menu-text">${label}</span>${arrow ? icons.chevron : ""}</button>`;
}

function monitoringMenu(path) {
  const active = path.startsWith("/system-monitoring/");
  return `
    <button class="menu-item ${active ? "active" : ""} ${monitorOpen ? "expanded" : ""}" data-toggle-monitor type="button">
      ${icons.monitor}<span class="menu-text">系统运行监测</span>${icons.chevron}
    </button>
    <div class="submenu ${monitorOpen ? "open" : ""}">
      ${submenu.map(([label, href]) => `<a class="submenu-item ${path === href ? "active" : ""}" href="${href}" data-link>${label}</a>`).join("")}
    </div>
  `;
}

function render() {
  const path = normalizePath();
  if (window.location.pathname !== path) history.replaceState({}, "", path);
  const route = routes[path];
  document.querySelector(".monitor-menu").innerHTML = monitoringMenu(path);
  document.getElementById("topCrumb").textContent = route.trail.join(" > ");
  document.getElementById("page").innerHTML = `<h1 class="page-title">${route.title}</h1>${route.render()}`;
  bindLinks();
}

function bindLinks() {
  document.querySelectorAll("[data-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navigate(link.getAttribute("href"));
    });
  });

  document.querySelectorAll("[data-toggle-monitor]").forEach((button) => {
    button.addEventListener("click", () => {
      monitorOpen = !monitorOpen;
      render();
    });
  });

  bindListControls();
}

function renderDriver() {
  const scopedRows = getScopedRows("driver");
  const filteredRows = getFilteredRows("driver");
  const latestVersion = "v3.8.2";
  return pageTemplate("driver", {
    scopeOptions: uniqueValues(mock.driverRows, 1),
    kpis: driverKpis(scopedRows, latestVersion),
    totalLabel: "名司机",
    headers: ["司机账号", "当前状态", "所属公司", "最后登录时间", "手机型号", "系统类型", "APP版本"],
    rows: filteredRows.map((row) => [row[0], driverStatus(row[5]), row[1], row[2], row[3], phoneSystemLabel(row[3]), row[4]]),
    totalRows: scopedRows.length,
    rawCount: filteredRows.length,
    filters: [
      { key: "name", label: "司机账号", type: "text", placeholder: "请输入司机账号" },
      { key: "status", label: "当前状态", type: "select", options: ["在线", "离线"] },
      { key: "login", label: "最后登录时间", type: "dateRange", startKey: "loginStart", endKey: "loginEnd" },
      { key: "systemType", label: "系统类型", type: "select", options: ["iOS", "Android"] },
      { key: "appVersion", label: "APP版本", type: "select", options: uniqueValues(scopedRows, 4) },
    ],
  });
}

function renderRoute() {
  const scopedRows = getScopedRows("route");
  const kpiRows = getRouteCycleRows(scopedRows);
  const filteredRows = getFilteredRows("route");
  return pageTemplate("route", {
    scopeOptions: uniqueValues(mock.routeRows, 1),
    kpis: routeKpis(kpiRows),
    totalLabel: "条路线",
    headers: ["路线ID", "所属公司", "创建来源", "创建时间", "推送状态(运营)", "推送时间", "执行状态(司机)", "开始执行时间", "执行完成时间"],
    rows: filteredRows,
    totalRows: scopedRows.length,
    rawCount: filteredRows.length,
    filters: [
      { key: "source", label: "创建来源", type: "select", options: ["人工创建", "自动生成"] },
      { key: "pushStatus", label: "推送状态(运营)", type: "select", options: ["未推送", "已推送", "已取消"] },
      { key: "executionStatus", label: "执行状态(司机)", type: "select", options: ["待执行", "执行中", "已完成"] },
    ],
  });
}

function renderDispatch() {
  const scopedRows = getScopedRows("dispatch");
  const cycleRows = getDispatchCycleRows(scopedRows);
  const filteredRows = getFilteredRows("dispatch");
  return pageTemplate("dispatch", {
    scopeOptions: uniqueValues(mock.dispatchRows, 1),
    kpis: dispatchKpis(cycleRows),
    totalLabel: "个排单任务",
    headers: ["路线项目ID", "所属公司", "订单数量", "路线数量", "创建时间", "排单状态", "排单方式", "开始排单时间", "完成排单时间", "排单耗时"],
    rows: filteredRows,
    totalRows: cycleRows.length,
    rawCount: filteredRows.length,
    filters: [
      { key: "status", label: "排单状态", type: "select", options: ["处理中", "已完成"] },
      { key: "method", label: "排单方式", type: "select", options: ["人工排单", "自动排单"] },
      { key: "completedDate", label: "完成时间", type: "date" },
    ],
  });
}

function renderException() {
  const scopedRows = getScopedRows("exception");
  const cycleRows = getExceptionCycleRows(scopedRows);
  const filteredRows = sortExceptionRows(getFilteredRows("exception"));
  return pageTemplate("exception", {
    scopeOptions: uniqueValues(mock.exceptionRows, 3),
    kpis: exceptionKpis(cycleRows),
    totalLabel: "条异常",
    headers: ["异常模块", "关联对象", "异常类型", "所属公司", "发生时间", "异常详情"],
    rows: filteredRows.map((row) => [exceptionModuleLabel(row[0]), ...row.slice(1, 6)]),
    totalRows: cycleRows.length,
    rawCount: filteredRows.length,
    filters: [
      { key: "source", label: "异常模块", type: "select", options: exceptionModuleOptions() },
    ],
  });
}

function renderHealth() {
  const filteredRows = getFilteredRows("health");
  return pageTemplate("health", {
    kpis: healthKpis(mock.healthRows),
    totalLabel: "个监控对象",
    headers: ["监控对象", "类型", "当前状态", "最后检测时间", "响应耗时", "状态说明"],
    rows: filteredRows.map((row) => [healthObjectLabel(row[0]), healthTypeText(row[1]), healthStatus(row[2]), row[4], row[3], row[5]]),
    totalRows: mock.healthRows.length,
    rawCount: filteredRows.length,
    filters: [
      { key: "status", label: "当前状态", type: "select", options: [
        { value: "正常", label: "正常" },
        { value: "异常", label: "异常" },
      ] },
      { key: "type", label: "类型", type: "select", options: [
        { value: "API", label: "接口" },
        { value: "Service", label: "服务" },
        { value: "Database", label: "数据库" },
        { value: "Integration", label: "集成" },
      ] },
    ],
  });
}

function pageTemplate(module, config) {
  return `
    ${scopeModules.includes(module) || module === "health" ? dataScopeSelector(module, config.scopeOptions) : ""}
    <div class="driver-kpi-grid">${driverKpiCards(config.kpis)}</div>
    ${monitoringList(module, { ...config, hideTitle: true })}
  `;
}

function dataScopeSelector(module, companies) {
  return `
    <div class="data-scope">
      ${scopeModules.includes(module) ? `<label>
        <span>数据范围：</span>
        <select data-scope="${module}">
          ${optionList(["All", ...companies], companyScopes[module], "全部公司")}
        </select>
      </label>` : ""}
      ${module === "route" ? `
        <label>
          <span>创建周期：</span>
          <div class="scope-date-range">
            <input data-route-cycle="start" type="date" value="${routeCreationCycle.start}" />
            <em>至</em>
            <input data-route-cycle="end" type="date" value="${routeCreationCycle.end}" />
          </div>
        </label>
      ` : ""}
      ${module === "dispatch" ? `
        <label>
          <span>创建时间：</span>
          <div class="scope-date-range">
            <input data-dispatch-cycle="start" type="date" value="${dispatchCreationCycle.start}" />
            <em>至</em>
            <input data-dispatch-cycle="end" type="date" value="${dispatchCreationCycle.end}" />
          </div>
        </label>
      ` : ""}
      ${module === "exception" ? `
        <label>
          <span>统计周期：</span>
          <div class="scope-date-range">
            <input data-exception-range="start" type="date" value="${exceptionDateRange.start}" />
            <em>至</em>
            <input data-exception-range="end" type="date" value="${exceptionDateRange.end}" />
          </div>
        </label>
      ` : ""}
      ${module === "health" ? `
        <label>
          <span>统计周期：</span>
          <div class="scope-date-range">
            <input data-health-cycle="start" type="date" value="${healthStatsCycle.start}" />
            <em>至</em>
            <input data-health-cycle="end" type="date" value="${healthStatsCycle.end}" />
          </div>
        </label>
      ` : ""}
    </div>
  `;
}

function driverKpiCards(items) {
  return items.map(([title, value, note, extra]) => `
    <div class="driver-kpi-card">
      <div class="driver-kpi-title">${title}</div>
      ${value ? `<div class="driver-kpi-value">${value}</div>` : ""}
      ${note ? `<div class="${value ? "driver-kpi-note" : "driver-kpi-equal"}">${note}</div>` : ""}
      ${extra ? `<div class="${value ? "driver-kpi-note" : "driver-kpi-equal"}">${value ? `<span class="status-dot"></span>` : ""}${extra}</div>` : ""}
    </div>
  `).join("");
}

function monitoringList(module, config) {
  const state = listState[module];
  const totalPages = Math.max(1, Math.ceil(config.rawCount / state.pageSize));
  state.page = Math.min(state.page, totalPages);
  const pageRows = config.rows.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);

  return `
    <div class="card table-card">
      ${config.hideTitle ? "" : `<div class="card-header">${config.title}</div>`}
      <div class="driver-filter">
        ${config.filters.map((filter) => filterControl(module, filter)).join("")}
        <div class="filter-actions">
          <button class="query-button" data-list-query="${module}" type="button">查询</button>
          <button class="reset-button" data-list-reset="${module}" type="button">重置</button>
        </div>
      </div>
      <div class="card-body">
        <table>
          <thead><tr>${config.headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead>
          <tbody>${pageRows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${config.headers.length}" class="empty-cell">暂无数据</td></tr>`}</tbody>
        </table>
      </div>
      <div class="table-footer">
        <div class="table-summary">
          <span>共${config.totalRows}${config.totalLabel}</span>
          <span>当前筛选结果${config.rawCount}条</span>
        </div>
        <div class="pagination">
          <label>
            <span>每页</span>
            <select data-list-page-size="${module}">
              ${[10, 20, 50, 100].map((size) => `<option value="${size}" ${state.pageSize === size ? "selected" : ""}>${size}条</option>`).join("")}
            </select>
          </label>
          <button data-list-page="${module}" data-page-action="prev" type="button" ${state.page <= 1 ? "disabled" : ""}>上一页</button>
          <span class="page-number">${state.page} / ${totalPages}</span>
          <button data-list-page="${module}" data-page-action="next" type="button" ${state.page >= totalPages ? "disabled" : ""}>下一页</button>
        </div>
      </div>
    </div>
  `;
}

function filterControl(module, filter) {
  const filters = listState[module].filters;
  if (filter.type === "date") {
    return `
      <label class="filter-field">
        <span>${filter.label}</span>
        <input data-list-filter="${module}" data-filter-key="${filter.key}" type="date" value="${filters[filter.key]}" />
      </label>
    `;
  }

  if (filter.type === "dateRange") {
    return `
      <label class="filter-field wide">
        <span>${filter.label}</span>
        <div class="date-range">
          <input data-list-filter="${module}" data-filter-key="${filter.startKey}" type="date" value="${filters[filter.startKey]}" />
          <em>至</em>
          <input data-list-filter="${module}" data-filter-key="${filter.endKey}" type="date" value="${filters[filter.endKey]}" />
        </div>
      </label>
    `;
  }
  if (filter.type === "select") {
    return `
      <label class="filter-field">
        <span>${filter.label}</span>
        <select data-list-filter="${module}" data-filter-key="${filter.key}">
          ${optionList(["All", ...filter.options], filters[filter.key], "全部")}
        </select>
      </label>
    `;
  }
  return `
    <label class="filter-field">
      <span>${filter.label}</span>
      <input data-list-filter="${module}" data-filter-key="${filter.key}" type="text" value="${escapeAttribute(filters[filter.key])}" placeholder="${filter.placeholder || ""}" />
    </label>
  `;
}

function bindListControls() {
  document.querySelectorAll("[data-scope]").forEach((select) => {
    select.addEventListener("change", () => {
      companyScopes[select.dataset.scope] = select.value;
      listState[select.dataset.scope].page = 1;
      render();
    });
  });

  document.querySelectorAll("[data-route-cycle]").forEach((input) => {
    input.addEventListener("change", () => {
      routeCreationCycle[input.dataset.routeCycle] = input.value;
      listState.route.page = 1;
      render();
    });
  });

  document.querySelectorAll("[data-dispatch-cycle]").forEach((input) => {
    input.addEventListener("change", () => {
      dispatchCreationCycle[input.dataset.dispatchCycle] = input.value;
      listState.dispatch.page = 1;
      render();
    });
  });

  document.querySelectorAll("[data-exception-range]").forEach((input) => {
    input.addEventListener("change", () => {
      exceptionDateRange[input.dataset.exceptionRange] = input.value;
      listState.exception.page = 1;
      render();
    });
  });

  document.querySelectorAll("[data-health-cycle]").forEach((input) => {
    input.addEventListener("change", () => {
      healthStatsCycle[input.dataset.healthCycle] = input.value;
      render();
    });
  });

  document.querySelectorAll("[data-list-filter]").forEach((field) => {
    field.addEventListener("input", () => {
      listState[field.dataset.listFilter].filters[field.dataset.filterKey] = field.value;
    });
    field.addEventListener("change", () => {
      listState[field.dataset.listFilter].filters[field.dataset.filterKey] = field.value;
    });
  });

  document.querySelectorAll("[data-list-query]").forEach((button) => {
    button.addEventListener("click", () => {
      listState[button.dataset.listQuery].page = 1;
      render();
    });
  });

  document.querySelectorAll("[data-list-reset]").forEach((button) => {
    button.addEventListener("click", () => {
      const module = button.dataset.listReset;
      listState[module].filters = { ...defaultFilters[module] };
      listState[module].page = 1;
      render();
    });
  });

  document.querySelectorAll("[data-list-page-size]").forEach((select) => {
    select.addEventListener("change", () => {
      const module = select.dataset.listPageSize;
      listState[module].pageSize = Number(select.value);
      listState[module].page = 1;
      render();
    });
  });

  document.querySelectorAll("[data-list-page]").forEach((button) => {
    button.addEventListener("click", () => {
      const module = button.dataset.listPage;
      listState[module].page += button.dataset.pageAction === "next" ? 1 : -1;
      render();
    });
  });
}

function getScopedRows(module) {
  const rows = getModuleRows(module);
  if (!scopeModules.includes(module)) return rows;
  const companyIndex = module === "exception" ? 3 : 1;
  return rows.filter((row) => allOrEqual(row[companyIndex], companyScopes[module]));
}

function getRouteCycleRows(rows) {
  return rows.filter((row) => dateInRange(row[3], routeCreationCycle.start, routeCreationCycle.end));
}

function getDispatchCycleRows(rows) {
  return rows.filter((row) => dateInRange(row[4], dispatchCreationCycle.start, dispatchCreationCycle.end));
}

function getExceptionCycleRows(rows) {
  return rows.filter((row) => dateInRange(row[4].slice(0, 10), exceptionDateRange.start, exceptionDateRange.end));
}

function getFilteredRows(module) {
  const filters = listState[module].filters;
  return getScopedRows(module).filter((row) => {
    if (module === "driver") {
      return textMatch(row[0], filters.name)
        && allOrEqual(row[5], filters.status)
        && dateInRange(row[2].slice(0, 10), filters.loginStart, filters.loginEnd)
        && allOrEqual(phoneSystemLabel(row[3]), filters.systemType)
        && allOrEqual(row[4], filters.appVersion);
    }
    if (module === "route") {
      return dateInRange(row[3], routeCreationCycle.start, routeCreationCycle.end)
        && allOrEqual(row[2], filters.source)
        && allOrEqual(row[4], filters.pushStatus)
        && allOrEqual(row[6], filters.executionStatus);
    }
    if (module === "dispatch") {
      return dateInRange(row[4], dispatchCreationCycle.start, dispatchCreationCycle.end)
        && allOrEqual(row[5], filters.status)
        && allOrEqual(row[6], filters.method)
        && (!filters.completedDate || row[8].slice(0, 10) === filters.completedDate);
    }
    if (module === "exception") {
      return dateInRange(row[4].slice(0, 10), exceptionDateRange.start, exceptionDateRange.end)
        && allOrEqual(row[0], filters.source);
    }
    if (module === "health") {
      return allOrEqual(row[1], filters.type)
        && allOrEqual(row[2], filters.status);
    }
    return true;
  });
}

function driverKpis(rows, latestVersion) {
  const registered = rows.length;
  const active = rows.filter((row) => row[6] === "1").length;
  const online = rows.filter((row) => row[5] === "在线").length;
  const latestCount = rows.filter((row) => row[4] === latestVersion).length;
  const coverage = registered ? Math.round((latestCount / registered) * 100) : 0;
  return [
    ["注册司机数", String(registered), "累计注册"],
    ["今日活跃司机数", String(active), `活跃率 ${percent(active, registered)}`],
    ["当前在线司机数", String(online), `在线率 ${percent(online, registered)}`, "实时在线"],
    ["APP版本覆盖率", `${coverage}%`, `最新版本 ${latestVersion.toUpperCase()}`, `待升级${registered - latestCount}人`],
  ];
}

function routeKpis(rows) {
  const created = rows.length;
  const pushed = rows.filter((row) => row[4] === "已推送").length;
  const running = rows.filter((row) => row[6] === "执行中").length;
  const completed = rows.filter((row) => row[6] === "已完成").length;
  return [
    ["创建路线数量", String(created), "周期内创建"],
    ["推送路线数量", String(pushed), "创建路线中已推送"],
    ["执行中路线数量", String(running), "当前执行中"],
    ["完成路线数量", String(completed), "已完成执行"],
  ];
}

function dispatchKpis(rows) {
  const routeProjectCount = uniqueValues(rows, 0).length;
  const orderCount = rows.reduce((sum, row) => sum + Number(row[2]), 0);
  const routeCount = rows.reduce((sum, row) => sum + Number(row[3]), 0);
  const manualRows = rows.filter((row) => row[6] === "人工排单");
  const autoRows = rows.filter((row) => row[6] === "自动排单");
  const manualOrderCount = sumDispatchOrders(manualRows);
  const autoOrderCount = sumDispatchOrders(autoRows);
  const manualRouteCount = sumDispatchRoutes(manualRows);
  const autoRouteCount = sumDispatchRoutes(autoRows);
  return [
    ["总订单量", String(orderCount), `总项目数：${routeProjectCount}   总路线数：${routeCount}`],
    ["人工排单占比", percent(manualOrderCount, orderCount), `订单量：${manualOrderCount}   项目数：${uniqueValues(manualRows, 0).length}   路线数：${manualRouteCount}`],
    ["自动排单占比", percent(autoOrderCount, orderCount), `订单量：${autoOrderCount}   项目数：${uniqueValues(autoRows, 0).length}   路线数：${autoRouteCount}`],
    ["人工排单平均耗时", averageDispatchTime(manualRows), ""],
  ];
}

function exceptionKpis(rows) {
  const appCount = rows.filter((row) => row[0] === "Driver APP").length;
  const webCount = rows.filter((row) => row[0] === "Driver Web").length;
  const backofficeCount = rows.filter((row) => row[0] === "Dispatcher Backoffice").length;
  const serviceCount = rows.filter((row) => row[0] === "Backend Service" && ["服务异常", "任务执行失败"].includes(row[2])).length;
  const backendApiCount = rows.filter((row) => row[0] === "Backend Service" && row[2] === "接口异常").length;
  const databaseCount = rows.filter((row) => row[0] === "Backend Service" && row[2] === "数据库异常").length;
  const integrationApiCount = rows.filter((row) => row[0] === "Integration" && row[2] === "接口调用失败").length;
  const syncCount = rows.filter((row) => row[0] === "Integration" && row[2] !== "接口调用失败").length;
  return [
    ["异常总量", String(rows.length), "当前周期"],
    ["客户端异常", String(appCount + webCount + backofficeCount), `司机端APP异常：${appCount}　司机端WEB异常：${webCount}　小后台异常：${backofficeCount}`],
    ["后台服务异常", String(serviceCount + backendApiCount + databaseCount), `服务异常：${serviceCount}　接口异常：${backendApiCount}　数据库异常：${databaseCount}`],
    ["系统集成异常", String(integrationApiCount + syncCount), `数据同步异常：${syncCount}　接口调用异常：${integrationApiCount}`],
  ];
}

function healthKpis(rows) {
  const statsDays = daysInRange(healthStatsCycle.start, healthStatsCycle.end);
  const apiRows = rows.filter((row) => row[1] === "API");
  const requestCount = apiRows.reduce((sum, row) => sum + (row[6] || 0), 0) * statsDays;
  const failedRequests = apiRows.reduce((sum, row) => sum + (row[7] || 0), 0) * statsDays;
  const apiAvailability = requestCount > 0 ? `${(((requestCount - failedRequests) / requestCount) * 100).toFixed(2)}%` : "0%";
  const serviceRows = rows.filter((row) => row[1] === "Service");
  const abnormalServices = serviceRows.filter((row) => row[2] === "异常").length;
  const databaseRows = rows.filter((row) => row[1] === "Database");
  const primaryDbStats = healthRoleStats(databaseRows, "Database Primary");
  const replicaDbStats = healthRoleStats(databaseRows, "Database Replica");
  const integrations = rows.filter((row) => row[1] === "Integration");
  const abnormalIntegrations = integrations.filter((row) => row[2] === "异常").length;
  return [
    ["API接口可用率", apiAvailability, `请求量：${requestCount.toLocaleString()}　失败请求数：${failedRequests}`],
    ["服务健康状态", healthStatus(statusSummary(rows, "Service")), `监控服务：${serviceRows.length}　异常服务：${abnormalServices}`],
    ["数据库健康状态", healthStatus(statusSummary(rows, "Database")), `主数据库：正常 ${primaryDbStats.healthy}个；异常 ${primaryDbStats.error}个　备用数据库：正常 ${replicaDbStats.healthy}个；异常 ${replicaDbStats.error}个`],
    ["系统集成健康状态", healthStatus(statusSummary(rows, "Integration")), `接口数量：${integrations.length}　异常接口：${abnormalIntegrations}`],
  ];
}

function statusSummary(rows, keyword) {
  return rows.some((row) => row[1] === keyword && row[2] === "异常") ? "异常" : "正常";
}

function healthRoleStats(rows, role) {
  const roleRows = rows.filter((row) => row[0] === role);
  return {
    healthy: roleRows.filter((row) => row[2] === "正常").length,
    error: roleRows.filter((row) => row[2] === "异常").length,
  };
}

function getModuleRows(module) {
  return mock[`${module}Rows`];
}

function textMatch(value, query) {
  return !query || String(value).toLowerCase().includes(query.trim().toLowerCase());
}

function allOrEqual(value, selected) {
  return selected === "All" || value === selected;
}

function phoneSystemLabel(phoneModel) {
  return phoneModel.toLowerCase().startsWith("iphone") ? "iOS" : "Android";
}

function dateInRange(value, start, end) {
  return (!start || value >= start) && (!end || value <= end);
}

function daysInRange(start, end) {
  if (!start || !end) return 1;
  const [startYear, startMonth, startDay] = start.split("-").map(Number);
  const [endYear, endMonth, endDay] = end.split("-").map(Number);
  const startTime = new Date(startYear, startMonth - 1, startDay).getTime();
  const endTime = new Date(endYear, endMonth - 1, endDay).getTime();
  return Math.max(1, Math.round((endTime - startTime) / 86400000) + 1);
}

function percent(value, total) {
  if (!total) return "0%";
  return `${((value / total) * 100).toFixed(1)}%`;
}

function averageDispatchTime(rows) {
  const timedRows = rows.filter((row) => row[5] === "已完成" && row[7] !== "-" && row[8] !== "-");
  if (!timedRows.length) return "00:00:00";
  const seconds = timedRows.reduce((sum, row) => sum + dispatchDurationSeconds(row), 0) / timedRows.length;
  return secondsToTime(Math.round(seconds));
}

function dispatchDurationSeconds(row) {
  return Math.max(0, dateTimeToSeconds(row[8]) - dateTimeToSeconds(row[7]));
}

function sumDispatchOrders(rows) {
  return rows.reduce((sum, row) => sum + Number(row[2]), 0);
}

function sumDispatchRoutes(rows) {
  return rows.reduce((sum, row) => sum + Number(row[3]), 0);
}

function timeToSeconds(value) {
  const [hours, minutes, seconds] = value.split(":").map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}

function dateTimeToSeconds(value) {
  const [datePart, timePart] = value.split(" ");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);
  return new Date(year, month - 1, day, hours, minutes).getTime() / 1000;
}

function secondsToTime(totalSeconds) {
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

function addSecondsToDateTime(value, seconds) {
  const [datePart, timePart] = value.split(" ");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);
  const date = new Date(year, month - 1, day, hours, minutes, seconds);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function optionList(options, selected, allLabel) {
  return options.map((option) => {
    const value = typeof option === "object" ? option.value : option;
    const label = option === "All" ? allLabel : (typeof option === "object" ? option.label : option);
    return `<option value="${value}" ${selected === value ? "selected" : ""}>${label}</option>`;
  }).join("");
}

function exceptionModuleOptions() {
  return [
    { value: "Driver APP", label: "司机端APP" },
    { value: "Driver Web", label: "司机端WEB" },
    { value: "Dispatcher Backoffice", label: "小后台" },
    { value: "Backend Service", label: "后台服务" },
    { value: "Integration", label: "集成" },
  ];
}

function exceptionModuleLabel(value) {
  const option = exceptionModuleOptions().find((item) => item.value === value);
  return option ? option.label : value;
}

function exceptionTypeEntries() {
  return Object.entries(EXCEPTION_TYPE_DICTIONARY).flatMap(([source, types]) => types.map((type) => [source, type]));
}

function uniqueValues(rows, index) {
  return Array.from(new Set(rows.map((row) => row[index]).filter(Boolean))).sort();
}

function createDriverRows() {
  const firstNames = ["Michael", "David", "Eric", "Jason", "Kevin", "Daniel", "Chris", "Tony", "Steven", "Andrew", "Victor", "Leo", "Alan", "Henry", "Martin", "Oscar"];
  const lastNames = ["Chen", "Wang", "Liu", "Zhang", "Lin", "Huang", "Xu", "Li", "Yang", "Zhao", "Wu", "Sun", "Ma", "Guo", "He", "Tang"];
  const companies = ["In Time Logistics", "Dajun Transport", "West Coast Freight", "Pacific Carrier", "Golden State Trucking", "Evergreen Logistics"];
  const companyQuotas = [86, 50, 45, 40, 35, 30];
  const activeQuotas = [52, 25, 22, 20, 16, 13];
  const onlineQuotas = [13, 7, 6, 5, 4, 2];
  const upgradeQuotas = [4, 5, 4, 4, 3, 3];
  const phones = ["iPhone 15", "iPhone 14", "Samsung S24", "Samsung S23", "Pixel 8", "OnePlus 12"];
  const oldVersions = ["v3.8.1", "v3.8.0", "v3.7.9"];
  const rows = [];

  companies.forEach((company, companyIndex) => {
    Array.from({ length: companyQuotas[companyIndex] }, (_, localIndex) => {
      const index = rows.length;
      const day = String(6 - (index % 6)).padStart(2, "0");
      const hour = String(7 + (index % 12)).padStart(2, "0");
      const minute = String((index * 7) % 60).padStart(2, "0");
      const shouldUpgrade = localIndex >= companyQuotas[companyIndex] - upgradeQuotas[companyIndex];
      rows.push([
        `${firstNames[index % firstNames.length]} ${lastNames[(index * 3) % lastNames.length]}`,
        company,
        `2026-07-${day} ${hour}:${minute}`,
        phones[index % phones.length],
        shouldUpgrade ? oldVersions[index % oldVersions.length] : "v3.8.2",
        localIndex < onlineQuotas[companyIndex] ? "在线" : "离线",
        localIndex < activeQuotas[companyIndex] ? "1" : "0",
      ]);
    });
  });

  return rows;
}

function createRouteRows() {
  const companies = ["In Time Logistics", "Dajun Transport", "West Coast Freight", "Pacific Carrier", "Golden State Trucking"];
  const sources = ["人工创建", "自动生成"];
  return Array.from({ length: 92 }, (_, index) => {
    const created = "2026-07-01";
    const pushStatus = index < 46 ? "已推送" : (index % 2 === 0 ? "未推送" : "已取消");
    const executionStatus = index < 23 ? "执行中" : (index < 53 ? "已完成" : "待执行");
    const pushedAt = pushStatus === "已推送" ? `${created} ${String(8 + (index % 8)).padStart(2, "0")}:30` : "-";
    const startedAt = ["执行中", "已完成"].includes(executionStatus) ? `${created} ${String(10 + (index % 6)).padStart(2, "0")}:15` : "-";
    const completedAt = executionStatus === "已完成" ? `${created} ${String(14 + (index % 6)).padStart(2, "0")}:45` : "-";
    return [
      `RT-20260701-${String(index + 1).padStart(3, "0")}`,
      companies[index % companies.length],
      sources[index % sources.length],
      created,
      pushStatus,
      pushedAt,
      executionStatus,
      startedAt,
      completedAt,
    ];
  });
}

function createDispatchRows() {
  const companies = ["In Time Logistics", "Dajun Transport", "West Coast Freight", "Pacific Carrier"];
  const statuses = ["处理中", "已完成", "处理中", "已完成"];
  const methods = ["自动排单", "人工排单", "自动排单", "自动排单", "人工排单"];
  return Array.from({ length: 84 }, (_, index) => {
    const day = String(6 - (index % 6)).padStart(2, "0");
    const startHour = 8 + (index % 9);
    const startMinute = (index * 7) % 60;
    const method = methods[index % methods.length];
    const durationSeconds = method === "自动排单" ? 180 + (index % 8) * 35 : 600 + (index % 10) * 80;
    const status = statuses[index % statuses.length];
    const createdAt = `2026-07-${day}`;
    const startAt = `2026-07-${day} ${String(startHour).padStart(2, "0")}:${String(startMinute).padStart(2, "0")}`;
    const isCompleted = status === "已完成";
    const completedAt = isCompleted ? addSecondsToDateTime(startAt, durationSeconds) : "-";
    return [
      `RP-202607${day}-${String(index + 1).padStart(3, "0")}`,
      companies[index % companies.length],
      8 + (index % 32),
      1 + (index % 4),
      createdAt,
      status,
      method,
      startAt,
      completedAt,
      isCompleted ? secondsToTime(durationSeconds) : "-",
    ];
  });
}

function createExceptionRows() {
  const companies = ["In Time Logistics", "Dajun Transport", "West Coast Freight", "Pacific Carrier"];
  const categories = exceptionTypeEntries();
  return Array.from({ length: 48 }, (_, index) => {
    const day = String(6 - (index % 6)).padStart(2, "0");
    const hour = String(8 + (index % 12)).padStart(2, "0");
    const minute = String((index * 11) % 60).padStart(2, "0");
    const [source, type] = categories[index % categories.length];
    const relatedObject = exceptionRelatedObject(source, index);
    const traceId = String(index + 7000);
    const rawLog = `Raw exception log: ${source} request ${String(index + 1000)} failed with trace ${traceId}`;
    return [
      source,
      relatedObject,
      type,
      companies[index % companies.length],
      `2026-07-${day} ${hour}:${minute}`,
      rawLog,
    ];
  });
}

function sortExceptionRows(rows) {
  return [...rows].sort((a, b) => b[4].localeCompare(a[4]));
}

function exceptionRelatedObject(source, index) {
  if (["Driver APP", "Driver Web"].includes(source)) {
    return `driver${String((index % 99) + 1).padStart(3, "0")}`;
  }
  if (source === "Dispatcher Backoffice") {
    return `dispatcher${String((index % 99) + 1).padStart(3, "0")}`;
  }
  if (source === "Backend Service") {
    return ["订单服务", "路线服务", "认证服务", "任务服务"][index % 4];
  }
  if (source === "Integration") {
    return ["SAP接口", "EDI接口", "HIFOOD接口", "第三方API"][index % 4];
  }
  return "系统服务";
}

function createHealthRows() {
  return [
    ["API Gateway", "API", "正常", "182ms", "2026-07-06 10:30", "运行正常", 18420, 12],
    ["Order API", "API", "正常", "156ms", "2026-07-06 10:29", "运行正常", 12880, 8],
    ["Dispatch API", "API", "异常", "620ms", "2026-07-06 10:27", "接口超时", 9360, 214],
    ["Order Service", "Service", "正常", "96ms", "2026-07-06 10:24", "运行正常"],
    ["Dispatch Service", "Service", "异常", "420ms", "2026-07-06 10:22", "任务队列积压"],
    ["Route Service", "Service", "正常", "138ms", "2026-07-06 10:20", "运行正常"],
    ["Notification Service", "Service", "正常", "118ms", "2026-07-06 10:18", "运行正常"],
    ["Auth Service", "Service", "正常", "88ms", "2026-07-06 10:17", "运行正常"],
    ["Database Primary", "Database", "正常", "24ms", "2026-07-06 10:16", "运行正常"],
    ["Database Replica", "Database", "正常", "68ms", "2026-07-06 10:14", "运行正常"],
    ["Integration EDI", "Integration", "异常", "950ms", "2026-07-06 10:12", "连接失败"],
    ["Integration Map", "Integration", "正常", "210ms", "2026-07-06 10:10", "运行正常"],
    ["Integration Payment", "Integration", "正常", "260ms", "2026-07-06 10:08", "运行正常"],
  ];
}

function escapeAttribute(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function tag(status) {
  const className = status.toLowerCase();
  return `<span class="tag ${className}">${status}</span>`;
}

function healthStatus(status) {
  const className = status === "异常" ? "error" : "healthy";
  return `<span class="tag ${className}">${healthStatusText(status)}</span>`;
}

function healthStatusText(status) {
  return status;
}

function healthObjectLabel(object) {
  const map = {
    "API Gateway": "API网关",
    "Order API": "订单接口",
    "Dispatch API": "排单接口",
    "Route API": "路线接口",
    "Order Service": "订单服务",
    "Dispatch Service": "排单服务",
    "Route Service": "路线服务",
    "Notification Service": "通知服务",
    "Auth Service": "认证服务",
    "Database Primary": "主数据库",
    "Database Replica": "备用数据库",
    "Integration EDI": "EDI集成",
    "Integration Map": "地图集成",
    "Integration Payment": "支付集成",
  };
  return map[object] || object;
}

function healthTypeText(type) {
  const map = {
    API: "接口",
    Service: "服务",
    Database: "数据库",
    Integration: "集成",
  };
  return map[type] || type;
}

function driverStatus(status) {
  return `<span class="runtime-status ${status === "在线" ? "online" : "offline"}"><span></span>${status}</span>`;
}

document.getElementById("app").innerHTML = appShell();
render();
window.addEventListener("popstate", () => {
  monitorOpen = window.location.pathname.startsWith("/system-monitoring/");
  render();
});
