let items = load("currentBill");

// Shows the current bill on the page
function showBill() {
  const body = document.getElementById("billBody");
  body.innerHTML = "";
  let total = 0;

  items.forEach(function (item, index) {
    const amount = item.quantity * item.price;
    total += amount;
    const row = addRow(body, [item.name, item.quantity, item.price.toFixed(2), amount.toFixed(2)]);
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.onclick = function () {
      items.splice(index, 1);
      showBill();
    };
    row.insertCell().appendChild(button);
  });

  document.getElementById("total").textContent = total.toFixed(2);
  save("currentBill", items);
  return total;
}

// Suggest saved items, and fill the price when one is chosen
load("stock").forEach(function (s) {
  const option = document.createElement("option");
  option.value = s.name;
  document.getElementById("itemList").appendChild(option);
});

document.getElementById("name").addEventListener("input", function (event) {
  const found = load("stock").find(function (s) { return same(s.name, event.target.value); });
  if (found && found.price !== undefined) document.getElementById("price").value = found.price;
});

document.getElementById("itemForm").addEventListener("submit", function (event) {
  event.preventDefault();
  items.push({
    name: document.getElementById("name").value.trim(),
    quantity: Number(document.getElementById("quantity").value),
    price: Number(document.getElementById("price").value)
  });
  event.target.reset();
  showBill();
});

// Saves the bill, updates stock and, for credit, the ledger
function finishBill(isCredit) {
  const customer = document.getElementById("customer").value.trim();
  if (items.length === 0) return alert("Add an item first.");
  if (isCredit && !customer) return alert("Enter the customer name.");

  const total = showBill();
  const paid = Number(document.getElementById("paid").value); // empty means 0
  if (isCredit && (paid < 0 || paid >= total)) {
    return alert("Paid amount must be less than the total. If fully paid, save as cash bill.");
  }
  const date = new Date().toDateString();

  const bills = load("bills");
  bills.push({ date: date, total: total, items: items });
  save("bills", bills);

  const stock = load("stock");
  items.forEach(function (item) {
    const found = stock.find(function (s) { return same(s.name, item.name); });
    if (found) found.quantity = Math.max(0, found.quantity - item.quantity);
  });
  save("stock", stock);

  if (isCredit) {
    const credits = load("credits");
    credits.push({ customer: customer, amount: total, type: "credit", date: date });
    if (paid > 0) {
      credits.push({ customer: customer, amount: paid, type: "payment", date: date });
    }
    save("credits", credits);
  }

  items = [];
  document.getElementById("customer").value = "";
  document.getElementById("paid").value = "";
  showBill();
  alert(isCredit ? "Bill saved. Still to pay: ₹" + (total - paid).toFixed(2) : "Bill saved.");
}

document.getElementById("cashButton").onclick = function () { finishBill(false); };
document.getElementById("creditButton").onclick = function () { finishBill(true); };
document.getElementById("printButton").onclick = function () { window.print(); };

showBill();
