// Saves and loads data in the browser. All pages use these.
const LOW_STOCK = 5;

function load(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// "Rice" and "rice" are treated as the same name
function same(a, b) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

// Adds one row to a table
function addRow(body, values) {
  const row = body.insertRow();
  values.forEach(function (value) { row.insertCell().textContent = value; });
  return row;
}

// Total money each customer still has to pay
function getBalances() {
  const balances = [];
  load("credits").forEach(function (entry) {
    let person = balances.find(function (b) { return same(b.name, entry.customer); });
    if (!person) {
      person = { name: entry.customer, amount: 0 };
      balances.push(person);
    }
    person.amount += entry.type === "credit" ? entry.amount : -entry.amount;
  });
  return balances;
}

// Send visitors to the login page if they have not logged in
if (sessionStorage.getItem("loggedIn") !== "yes") {
  location.replace("login.html");
}

function logout() {
  sessionStorage.removeItem("loggedIn");
  location.href = "login.html";
}
