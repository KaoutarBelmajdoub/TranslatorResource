// public/login.js

const form = document.getElementById("loginForm");
const loginInput = document.getElementById("login");
const passwordInput = document.getElementById("password");
const feedback = document.getElementById("feedback");
const loginBtn = document.getElementById("loginBtn");

// Si l'utilisateur est déjà connecté, on le redirige vers la page principale
(async function redirectIfAlreadyLoggedIn() {
  try {
    const res = await fetch("/api/v1/auth/me", {
      method: "GET",
      credentials: "include", // important pour session cookie
    });
    const data = await res.json();
    if (data?.user) {
      window.location.href = "/index.html";
    }
  } catch {
    // ignore
  }
})();

function setLoading(isLoading) {
  loginBtn.disabled = isLoading;
  loginBtn.textContent = isLoading ? "Connexion..." : "Se connecter";
}

function showMessage(message, type = "error") {
  feedback.textContent = message;
  feedback.classList.toggle("error", type === "error");
  feedback.classList.toggle("success", type === "success");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const login = loginInput.value.trim();
  const password = passwordInput.value;

  if (!login || !password) {
    showMessage("Veuillez saisir votre username/email et votre mot de passe.");
    return;
  }

  setLoading(true);
  showMessage("");

  try {
    const res = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // indispensable si CORS/extension, safe en local
      body: JSON.stringify({ login, password }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      showMessage(data?.message || "Identifiants invalides.");
      setLoading(false);
      return;
    }

    showMessage("Connexion réussie.", "success");

    // Redirection vers la page principale
    window.location.href = "/index.html";
  } catch (err) {
    showMessage("Erreur réseau : impossible de contacter le serveur.");
    setLoading(false);
  }
});
