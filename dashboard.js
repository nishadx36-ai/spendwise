function monthlyRows(month) {
  return Store.getTransactions().filter((t) => monthKey(t.date) === month);
}
function totals(rows) {
  const income = sumAmounts(rows.filter((t) => t.type === "income"));
  const expense = sumAmounts(rows.filter((t) => t.type === "expense"));
  return { income, expense, balance: Math.round((income - expense) * 100) / 100 };
}
function shiftMonth(month, offset) {
  const [year, number] = month.split("-").map(Number);
  const date = new Date(year, number - 1 + offset, 1);
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
}
function categoryTotals(rows) {
  return EXPENSE_CATEGORIES.map((name) => ({
    name, value: sumAmounts(rows.filter((t) => t.type === "expense" && t.category === name))
  })).filter((item) => item.value > 0).sort((a, b) => b.value - a.value);
}
function renderOverview(month) {
  const rows = monthlyRows(month);
  const summary = totals(rows);
  const all = Store.getTransactions();
  const budget = Store.getMonthBudgets(month).monthly;
  const usage = budget > 0 ? summary.expense / budget * 100 : 0;
  byId("cardBalance").textContent = formatMoney(summary.balance);
  byId("allTimeBalance").textContent = formatMoney(totals(all).balance);
  byId("cardIncome").textContent = formatMoney(summary.income);
  byId("cardExpense").textContent = formatMoney(summary.expense);
  byId("cardBudget").textContent = budget > 0 ? formatMoney(Math.round((budget - summary.expense) * 100) / 100) : "Not set";
  byId("cardUsage").textContent = budget > 0 ? usage.toFixed(1) + "%" : "–";
  byId("usageBar").value = Math.min(100, usage);
  const alert = byId("budgetAlert");
  alert.hidden = usage < 80;
  alert.textContent = usage > 100 ? "Monthly spending exceeds your budget by " + formatMoney(summary.expense - budget) + "." : "You have used " + usage.toFixed(1) + "% of your monthly budget.";
  byId("welcomeBanner").hidden = all.length > 0;
  byId("sampleBanner").hidden = !all.some((t) => t.sample);
  renderRows(byId("recentList"), rows.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5), false);
}
function renderBudgets(month, fillForm) {
  const budget = Store.getMonthBudgets(month);
  const rows = monthlyRows(month);
  if (fillForm) {
    byId("monthlyBudget").value = budget.monthly || "";
    EXPENSE_CATEGORIES.forEach((name, i) => {
      byId("budgetCat" + i).value = budget.categories[name] || "";
    });
    byId("budgetError").textContent = "";
  }
  const container = byId("budgetStatus");
  container.replaceChildren();
  const items = [{ name: "Monthly total", limit: budget.monthly, spent: totals(rows).expense },
    ...EXPENSE_CATEGORIES.filter((name) => budget.categories[name] > 0).map((name) => ({
      name, limit: budget.categories[name], spent: sumAmounts(rows.filter((t) => t.type === "expense" && t.category === name))
    }))];
  items.forEach(({ name, limit, spent }) => {
    const item = el("div", undefined, "budget-item");
    const head = el("div", undefined, "section-head");
    head.append(el("strong", name), el("span", limit > 0 ? formatMoney(spent) + " / " + formatMoney(limit) : "No limit"));
    item.append(head);
    if (limit > 0) {
      const percent = spent / limit * 100;
      const bar = el("progress");
      bar.max = 100; bar.value = Math.min(percent, 100);
      bar.setAttribute("aria-label", name + " budget utilization");
      const remaining = Math.round((limit - spent) * 100) / 100;
      if (percent > 100) item.classList.add("over");
      item.append(bar, el("small", percent > 100 ? "Over budget by " + formatMoney(-remaining) :
        formatMoney(remaining) + " remaining · " + percent.toFixed(1) + "% used" + (percent >= 80 ? " · Near limit" : "")));
    }
    container.append(item);
  });
}
function saveBudgetForm(event) {
  event.preventDefault();
  const read = (input) => {
    const value = Number(input.value);
    return Number.isFinite(value) && value >= 0 && value <= 1000000000 &&
      Math.abs(value * 100 - Math.round(value * 100)) < 0.0001 ? Math.round(value * 100) / 100 : NaN;
  };
  const monthly = read(byId("monthlyBudget"));
  const categories = {};
  EXPENSE_CATEGORIES.forEach((name, i) => { categories[name] = read(byId("budgetCat" + i)); });
  if (!Number.isFinite(monthly) || Object.values(categories).some((v) => !Number.isFinite(v))) {
    byId("budgetError").textContent = "Enter non-negative amounts with up to two decimal places."; return;
  }
  if (!Store.saveMonthBudgets(byId("monthPicker").value, { monthly, categories })) { toast("Could not save budgets."); return; }
  refresh(); toast("Budgets saved.");
}
function renderAnalytics(month) {
  const rows = monthlyRows(month);
  const cats = categoryTotals(rows);
  const expense = totals(rows).expense;
  const previous = totals(monthlyRows(shiftMonth(month, -1))).expense;
  const [year, m] = month.split("-").map(Number);
  const days = new Date(year, m, 0).getDate();
  byId("topCategory").textContent = cats.length ? cats[0].name : "–";
  byId("avgDaily").textContent = formatMoney(expense / days);
  byId("monthChange").textContent = previous ? ((expense - previous) / previous * 100).toFixed(1) + "% spending" : "No baseline";
}
