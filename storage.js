// storage.js: the only file that reads or writes Local Storage.
const STORAGE_KEY = "spendwise-data";
const EXPENSE_CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Rent", "Health", "Education", "Entertainment", "Other"];
const PAYMENT_METHODS = ["UPI", "Cash", "Debit card", "Credit card", "Net banking"];

/* ---------- Shared helpers ---------- */
// Add money in paise (whole numbers) to avoid errors such as 0.1 + 0.2.
function sumAmounts(list) {
  return list.reduce((total, t) => total + Math.round(t.amount * 100), 0) / 100;
}
function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}
// Local date as YYYY-MM-DD. toISOString() uses UTC and can give yesterday in India.
function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
// "2026-03-15" -> "2026-03"
function monthKey(date) {
  return date.slice(0, 7);
}
function isLocalDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00");
  return !Number.isNaN(date.getTime()) && date.getFullYear() === Number(value.slice(0, 4)) &&
    date.getMonth() + 1 === Number(value.slice(5, 7)) && date.getDate() === Number(value.slice(8));
}
// Make user text safe to place inside innerHTML.
function escapeHTML(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (ch) => map[ch]);
}

/* ---------- Data store ---------- */
const Store = {
  getData() {
    const empty = { transactions: [], budgets: { monthly: 0, categories: {} }, theme: "light" };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      const data = { ...empty, ...saved };
      // Skip damaged records instead of crashing the app.
      data.transactions = (Array.isArray(data.transactions) ? data.transactions : []).filter(
        (t) => t && typeof t.id === "string" && typeof t.title === "string" &&
          (t.type === "income" || t.type === "expense") && isLocalDate(t.date) &&
          Number.isFinite(t.amount) && t.amount > 0 && t.amount <= 1000000000
      );
      if (!data.budgets || typeof data.budgets !== "object") data.budgets = empty.budgets;
      if (!data.monthlyBudgets || typeof data.monthlyBudgets !== "object") data.monthlyBudgets = {};
      data.theme = data.theme === "dark" ? "dark" : "light";
      return data;
    } catch (error) {
      console.error("Could not read saved data:", error);
      return empty;
    }
  },
  // Returns false if the browser refuses to save (storage full or blocked).
  setData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("Could not save data:", error);
      return false;
    }
  },
  update(change) {
    const data = this.getData();
    change(data);
    return this.setData(data);
  },
  getTransactions() { return this.getData().transactions; },
  getBudgets() { return this.getData().budgets; },
  getTheme() { return this.getData().theme; },
  // Adds a new record, or replaces the one with the same id (editing).
  saveTransaction(tx) {
    return this.update((data) => {
      const index = data.transactions.findIndex((t) => t.id === tx.id);
      if (index === -1) data.transactions.push(tx);
      else data.transactions[index] = tx;
    });
  },
  deleteTransaction(id) {
    return this.update((data) => {
      data.transactions = data.transactions.filter((t) => t.id !== id);
    });
  },
  saveBudgets(budgets) { return this.update((data) => { data.budgets = budgets; }); },
  getMonthBudgets(month) {
    const data = this.getData();
    const budget = data.monthlyBudgets?.[month] || data.budgets;
    return { monthly: Number(budget?.monthly) || 0, categories: budget?.categories || {} };
  },
  saveMonthBudgets(month, budgets) {
    return this.update((data) => {
      if (!data.monthlyBudgets) data.monthlyBudgets = {};
      data.monthlyBudgets[month] = budgets;
    });
  },
  clearFinanceData() {
    return this.update((data) => {
      data.transactions = [];
      data.budgets = { monthly: 0, categories: {} };
      data.monthlyBudgets = {};
    });
  },
  setTheme(theme) { return this.update((data) => { data.theme = theme; }); },

  // Demo records for this month and last month, never dated in the future.
  loadSampleData() {
    const today = new Date();
    const makeDate = (monthsAgo, day) => {
      const d = new Date(today.getFullYear(), today.getMonth() - monthsAgo, 1);
      const safeDay = monthsAgo === 0 ? Math.min(day, today.getDate()) : day;
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(safeDay).padStart(2, "0")}`;
    };
    const rows = [
      ["income", "Salary", 40000, "", 1], ["expense", "House rent", 12000, "Rent", 3],
      ["expense", "Groceries", 2450.5, "Food", 6], ["expense", "Bus pass", 900, "Transport", 8],
      ["expense", "Electricity bill", 1320, "Bills", 12], ["expense", "Movie night", 650, "Entertainment", 18]
    ];
    return this.update((data) => {
      data.transactions = data.transactions.filter((t) => !t.sample);
      [1, 0].forEach((monthsAgo) => {
        rows.forEach(([type, title, amount, category, day], i) => {
          data.transactions.push({
            id: `sample-${monthsAgo}-${i}`, type, title, amount, category,
            date: makeDate(monthsAgo, day), payment: type === "expense" ? "UPI" : "",
            notes: "", sample: true
          });
        });
      });
    });
  },
  removeSampleData() {
    return this.update((data) => {
      data.transactions = data.transactions.filter((t) => !t.sample);
    });
  }
};
