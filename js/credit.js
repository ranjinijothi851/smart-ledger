function showBalances() {
  const body = document.getElementById("balanceBody");
  body.innerHTML = "";
  getBalances().forEach(function (b) {
    addRow(body, [b.name, b.amount.toFixed(2)]);
  });
}

document.getElementById("creditForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const credits = load("credits");
  credits.push({
    customer: document.getElementById("customer").value.trim(),
    amount: Number(document.getElementById("amount").value),
    type: document.getElementById("type").value,
    date: new Date().toDateString()
  });
  save("credits", credits);
  event.target.reset();
  showBalances();
});

showBalances();
