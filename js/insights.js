const bills = load("bills");
const today = new Date().toDateString();

let todaySales = 0;
const sold = {};
bills.forEach(function (bill) {
  if (bill.date === today) todaySales += bill.total;
  bill.items.forEach(function (item) {
    const key = item.name.toLowerCase();
    sold[key] = (sold[key] || 0) + item.quantity;
  });
});

let pending = 0;
getBalances().forEach(function (b) {
  if (b.amount > 0) pending += b.amount;
});

function addToList(id, text) {
  const li = document.createElement("li");
  li.textContent = text;
  document.getElementById(id).appendChild(li);
}

document.getElementById("todaySales").textContent = todaySales.toFixed(2);
document.getElementById("pending").textContent = pending.toFixed(2);

// Top 5 items by quantity sold
Object.entries(sold)
  .sort(function (a, b) { return b[1] - a[1]; })
  .slice(0, 5)
  .forEach(function (entry) { addToList("bestList", entry[0] + " - " + entry[1] + " sold"); });

load("stock").forEach(function (item) {
  if (item.quantity <= LOW_STOCK) addToList("lowList", item.name + " - " + item.quantity + " left");
});
