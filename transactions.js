const byId = (id) => document.getElementById(id);
const el = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};

function fillOptions(select, values) {
  values.forEach((value) => select.add(new Option(value, value)));
}

function showTransaction(type, transaction) {
  const form = byId("txForm");
  form.reset();
  const fields = form.elements;
  fields.id.value = transaction?.id || "";
  fields.type.value = type;
  fields.title.value = transaction?.title || "";
  fields.amount.value = transaction?.amount || "";
  fields.date.value = transaction?.date || todayISO();
  fields.notes.value = transaction?.notes || "";
  fields.category.value = transaction?.category || EXPENSE_CATEGORIES[0];
  fields.payment.value = transaction?.payment || PAYMENT_METHODS[0];
  document.querySelectorAll(".expense-only").forEach((node) => { node.hidden = type !== "expense"; });
  byId("formTitle").textContent = (transaction ? "Edit " : "Add ") + type;
  byId("formError").textContent = "";
  byId("txDialog").showModal();
  fields.title.focus();
}

function saveTransactionForm(event) {
  event.preventDefault();
  const fields = event.currentTarget.elements;
  const title = fields.title.value.trim();
  const amount = Number(fields.amount.value);
  const date = fields.date.value;
  const type = fields.type.value;
  let error = "";
  if (!title || title.length > 60) error = "Enter a title of up to 60 characters.";
  else if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000 || Math.abs(amount * 100 - Math.round(amount * 100)) > 0.0001) error = "Enter a positive amount with at most two decimal places.";
  else if (!isLocalDate(date)) error = "Choose a valid date.";
  if (error) { byId("formError").textContent = error; return; }
  const previous = Store.getTransactions().find((t) => t.id === fields.id.value);
  const tx = {
    id: fields.id.value || ("tx-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10)),
    type, title, amount: Math.round(amount * 100) / 100, date,
    category: type === "expense" ? fields.category.value : "",
    payment: type === "expense" ? fields.payment.value : "",
    notes: fields.notes.value.trim().slice(0, 200),
    sample: Boolean(previous?.sample)
  };
  if (!Store.saveTransaction(tx)) { byId("formError").textContent = "Could not save. Check browser storage availability."; return; }
  byId("txDialog").close();
  byId("monthPicker").value = monthKey(date);
  refresh();
  toast(previous ? "Transaction updated." : "Transaction added.");
}

function filteredTransactions() {
  const search = byId("searchInput").value.trim().toLowerCase();
  const category = byId("filterCategory").value;
  const type = byId("filterType").value;
  const from = byId("fromDate").value;
  const to = byId("toDate").value;
  const sort = byId("sortSelect").value;
  return Store.getTransactions().filter((t) =>
    (!search || (t.title + " " + (t.notes || "")).toLowerCase().includes(search)) &&
    (!category || t.category === category) && (!type || t.type === type) &&
    (!from || t.date >= from) && (!to || t.date <= to)
  ).sort((a, b) => {
    if (sort === "amount-desc") return b.amount - a.amount;
    if (sort === "amount-asc") return a.amount - b.amount;
    return sort === "date-asc" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
  });
}

function renderRows(container, transactions, editable) {
  container.replaceChildren();
  if (!transactions.length) { container.append(el("p", "No transactions to show.", "muted")); return; }
  transactions.forEach((t) => {
    const row = el("div", undefined, "row");
    const info = el("div", undefined, "info");
    info.append(el("strong", t.title), el("small", [t.date, t.category || "Income", t.sample ? "Sample" : ""].filter(Boolean).join(" · ")));
    if (editable && t.notes) info.append(el("small", t.notes));
    const amount = el("span", (t.type === "income" ? "+" : "−") + formatMoney(t.amount), "amount " + t.type);
    row.append(info, amount);
    if (editable) {
      const edit = el("button", "Edit");
      edit.setAttribute("aria-label", "Edit " + t.title);
      edit.addEventListener("click", () => showTransaction(t.type, t));
      const remove = el("button", "Delete", "danger");
      remove.setAttribute("aria-label", "Delete " + t.title);
      remove.addEventListener("click", () => {
        if (!confirm("Delete this transaction?")) return;
        if (!Store.deleteTransaction(t.id)) { toast("Could not delete transaction."); return; }
        refresh(); toast("Transaction deleted.");
      });
      row.append(edit, remove);
    }
    container.append(row);
  });
}

function renderHistory() {
  const rows = filteredTransactions();
  renderRows(byId("txList"), rows, true);
  const income = sumAmounts(rows.filter((t) => t.type === "income"));
  const expense = sumAmounts(rows.filter((t) => t.type === "expense"));
  byId("txSummary").textContent = rows.length + " transactions · Income " + formatMoney(income) + " · Expenses " + formatMoney(expense);
}

function exportCSV() {
  const quote = (value) => '"' + String(value ?? "").replace(/"/g, '""') + '"';
  const rows = [["Date", "Type", "Title", "Amount", "Category", "Payment", "Notes"],
    ...filteredTransactions().map((t) => [t.date, t.type, t.title, t.amount, t.category, t.payment, t.notes])];
  const blob = new Blob(["\uFEFF" + rows.map((row) => row.map(quote).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = el("a");
  link.href = url; link.download = "spendwise-transactions.csv";
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
