function showStock() {
  const body = document.getElementById("stockBody");
  body.innerHTML = "";
  load("stock").forEach(function (item) {
    const low = item.quantity <= LOW_STOCK;
    const row = addRow(body, [item.name, item.quantity, low ? "Low stock" : "OK"]);
    if (low) row.className = "low";
  });
}

document.getElementById("stockForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const quantity = Number(document.getElementById("quantity").value);
  const stock = load("stock");
  const found = stock.find(function (s) { return same(s.name, name); });

  if (found) found.quantity = quantity;
  else stock.push({ name: name, quantity: quantity });

  save("stock", stock);
  event.target.reset();
  showStock();
});

showStock();
