// Demo login: the account is saved only in this browser
const owner = JSON.parse(localStorage.getItem("owner"));

// First visit: no account yet, so create one
if (!owner) {
  document.getElementById("heading").textContent = "Create your account";
  document.getElementById("submitButton").textContent = "Sign up";
}

// Turns the password into a code, so the password itself is not saved
async function hash(text) {
  const data = new TextEncoder().encode(text);
  const result = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(result)).join("-");
}

document.getElementById("loginForm").addEventListener("submit", async function (event) {
  event.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = await hash(document.getElementById("password").value);

  if (!owner) {
    localStorage.setItem("owner", JSON.stringify({ username: username, password: password }));
  } else if (owner.username !== username || owner.password !== password) {
    document.getElementById("message").textContent = "Wrong user name or password.";
    return;
  }

  sessionStorage.setItem("loggedIn", "yes");
  location.href = "index.html";
});
