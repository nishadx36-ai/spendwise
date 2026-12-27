let currentView = "dashboard";
let toastTimer;
const pageInfo = {
  dashboard: ["Overview", "Your financial picture at a glance."],
  transactions: ["Transactions", "Review and manage your financial activity."],
  budget: ["Budgets", "Set spending limits for the selected month."],
  analytics: ["Analytics", "Explore spending patterns and monthly comparisons."]
};
function toast(message) {
  const node = byId("toast");
  node.textContent = message; node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 3500);
}
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  byId("themeBtn").textContent = theme === "dark" ? "Light mode" : "Dark mode";
}
function refresh() {
  const month = byId("monthPicker").value || monthKey(todayISO());
  renderOverview(month);
  renderHistory();
  renderBudgets(month, true);
  renderAnalytics(month);
  renderCharts(currentView, month);
}
function navigate(view) {
  if (!Object.prototype.hasOwnProperty.call(pageInfo, view)) view = "dashboard";
  currentView = view;
  document.querySelectorAll(".view").forEach((section) => { section.hidden = section.id !== "view-" + view; });
  document.querySelectorAll("nav [data-view]").forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  byId("pageTitle").textContent = pageInfo[view][0];
  byId("pageSubtitle").textContent = pageInfo[view][1];
  refresh();
}
function initialize() {
  byId("monthPicker").value = monthKey(todayISO());
  fillOptions(byId("filterCategory"), EXPENSE_CATEGORIES);
  const form = byId("txForm");
  fillOptions(form.elements.category, EXPENSE_CATEGORIES);
  fillOptions(form.elements.payment, PAYMENT_METHODS);
  EXPENSE_CATEGORIES.forEach((name, i) => {
    const label = el("label", name + " (₹)");
    const input = el("input");
    input.id = "budgetCat" + i;
    input.type = "number"; input.min = "0"; input.step = "0.01";
    label.append(input); byId("categoryBudgetInputs").append(label);
  });
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => navigate(button.dataset.view));
  });
  document.querySelector(".brand").addEventListener("click", (event) => { event.preventDefault(); navigate("dashboard"); });
  byId("monthPicker").addEventListener("change", () => {
    if (!byId("monthPicker").value) byId("monthPicker").value = monthKey(todayISO());
    refresh();
  });
  byId("addExpenseBtn").addEventListener("click", () => showTransaction("expense"));
  byId("addIncomeBtn").addEventListener("click", () => showTransaction("income"));
  byId("cancelBtn").addEventListener("click", () => byId("txDialog").close());
  form.addEventListener("submit", saveTransactionForm);
  byId("budgetForm").addEventListener("submit", saveBudgetForm);
  ["searchInput", "filterCategory", "filterType", "fromDate", "toDate", "sortSelect"].forEach((id) => {
    byId(id).addEventListener(id === "searchInput" ? "input" : "change", renderHistory);
  });
  byId("clearFiltersBtn").addEventListener("click", () => {
    ["searchInput", "filterCategory", "filterType", "fromDate", "toDate"].forEach((id) => { byId(id).value = ""; });
    byId("sortSelect").value = "date-desc"; renderHistory();
  });
  byId("exportBtn").addEventListener("click", exportCSV);
  byId("themeBtn").addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    if (!Store.setTheme(theme)) { toast("Could not save theme."); return; }
    applyTheme(theme); refresh();
  });
  byId("loadSampleBtn").addEventListener("click", () => {
    if (!Store.loadSampleData()) { toast("Could not load sample data."); return; }
    refresh(); toast("Sample data loaded.");
  });
  byId("removeSampleBtn").addEventListener("click", () => {
    if (!confirm("Remove all sample transactions?")) return;
    if (!Store.removeSampleData()) { toast("Could not remove samples."); return; }
    refresh(); toast("Sample data removed.");
  });
  byId("clearDataBtn").addEventListener("click", () => {
    if (!confirm("Permanently clear all transactions and budgets from this browser?")) return;
    if (!Store.clearFinanceData()) { toast("Could not clear data."); return; }
    refresh(); toast("Finance data cleared.");
  });
  applyTheme(Store.getTheme());
  navigate("dashboard");
  window.addEventListener("load", () => renderCharts(currentView, byId("monthPicker").value));
}
initialize();
