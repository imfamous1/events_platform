export function initFilters() {
  const category = document.getElementById("categoryFilter");
  const format = document.getElementById("formatFilter");
  const grid = document.getElementById("eventsGrid");
  const empty = document.getElementById("emptyState");
  if (!category || !format || !grid || !empty) return;

  const cards = [...grid.querySelectorAll(".event-card")];

  const apply = () => {
    const categoryValue = category.value;
    const formatValue = format.value;
    let visible = 0;

    cards.forEach((card) => {
      const passCategory = categoryValue === "all" || card.dataset.category === categoryValue;
      const passFormat = formatValue === "all" || card.dataset.format === formatValue;
      const show = passCategory && passFormat;
      card.classList.toggle("hidden", !show);
      if (show) visible += 1;
    });

    empty.classList.toggle("hidden", visible !== 0);
  };

  category.addEventListener("change", apply);
  format.addEventListener("change", apply);
}
