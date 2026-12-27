const chartInstances = new Map();
const palette = ["#24679a", "#24a17a", "#6395c4", "#e4a44e", "#657ab1", "#62a8a5", "#a383b8", "#bf785f", "#8394a7"];

function clearCharts() {
  chartInstances.forEach((chart) => chart.destroy());
  chartInstances.clear();
  document.querySelectorAll(".chart-fallback").forEach((node) => node.remove());
}
function drawChart(id, kind, labels, datasets) {
  const canvas = byId(id);
  const box = canvas.parentElement;
  const empty = box.querySelector(".empty");
  const hasData = datasets.some((set) => set.data.some((value) => value > 0));
  canvas.hidden = !hasData;
  empty.hidden = hasData;
  if (!hasData) return;
  if (typeof Chart === "undefined") {
    canvas.hidden = true;
    const fallback = el("div", undefined, "chart-fallback");
    labels.forEach((label, index) => {
      const line = el("div", undefined, "fallback-line");
      line.append(el("strong", label), el("span", datasets.map((set) => set.label + " " + formatMoney(set.data[index] || 0)).join(" · ")));
      fallback.append(line);
    });
    box.append(fallback);
    return;
  }
  const color = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim();
  const chart = new Chart(canvas, {
    type: kind,
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      plugins: { legend: { display: kind === "doughnut" || datasets.length > 1, position: "bottom", labels: { color } },
        tooltip: { callbacks: { label: (ctx) => (ctx.dataset.label || ctx.label) + ": " + formatMoney(ctx.parsed?.y ?? ctx.parsed) } } },
      ...(kind === "doughnut" ? { cutout: "65%" } : {
        scales: { x: { ticks: { color }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color } } }
      })
    }
  });
  chartInstances.set(id, chart);
}
function renderCharts(view, month) {
  clearCharts();
  if (view !== "dashboard" && view !== "analytics") return;
  const rows = monthlyRows(month);
  const cats = categoryTotals(rows);
  const categoryId = view === "dashboard" ? "dashCategoryChart" : "categoryChart";
  drawChart(categoryId, "doughnut", cats.map((c) => c.name), [{
    label: "Expenses", data: cats.map((c) => c.value), backgroundColor: palette, borderWidth: 0
  }]);
  if (view === "dashboard") {
    const months = Array.from({ length: 6 }, (_, i) => shiftMonth(month, i - 5));
    drawChart("dashTrendChart", "bar", months, [{
      label: "Expenses", data: months.map((m) => totals(monthlyRows(m)).expense), backgroundColor: "#24679a", borderRadius: 5
    }]);
  } else {
    const total = totals(rows);
    drawChart("monthlyChart", "bar", ["Income", "Expenses"], [{
      label: "Amount", data: [total.income, total.expense], backgroundColor: ["#24a17a", "#24679a"], borderRadius: 5
    }]);
    const [year, m] = month.split("-").map(Number);
    const days = new Date(year, m, 0).getDate();
    const labels = Array.from({ length: days }, (_, i) => String(i + 1));
    drawChart("dailyChart", "line", labels, [{
      label: "Daily expenses", data: labels.map((day) => sumAmounts(rows.filter((t) => t.type === "expense" && Number(t.date.slice(8)) === Number(day)))),
      borderColor: "#24679a", backgroundColor: "rgba(36,103,154,.12)", fill: true, tension: .2
    }]);
  }
}
