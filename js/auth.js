const USERS_KEY = "sc_users";
const SESSION_KEY = "sc_session";

// bcryptjs espone l'oggetto come window.dcodeIO.bcrypt (o window.bcrypt)
const bcrypt = window.bcrypt || (window.dcodeIO && window.dcodeIO.bcrypt);

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || "{}"); }
  catch (e) { return {}; }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function hashPassword(password) {
  // bcrypt con salt automatico (10 round). Nessun segreto nel codice.
  return bcrypt.hashSync(password, 10);
}

function verifyPassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

function registerUser(username, password) {
  username = (username || "").trim();
  if (!username || !password) return { ok: false, msg: "Inserisci nome utente e password." };
  if (password.length < 6) return { ok: false, msg: "La password deve avere almeno 6 caratteri." };
  const users = getUsers();
  if (users[username]) return { ok: false, msg: "Nome utente già esistente." };
  users[username] = { hash: hashPassword(password), results: [] };
  saveUsers(users);
  return { ok: true, msg: "Registrazione completata." };
}

function loginUser(username, password) {
  username = (username || "").trim();
  const users = getUsers();
  const u = users[username];
  if (!u || !verifyPassword(password, u.hash)) {
    return { ok: false, msg: "Credenziali non valide." };
  }
  localStorage.setItem(SESSION_KEY, username);
  return { ok: true, msg: "Accesso effettuato." };
}

function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

function getCurrentUser() {
  const name = localStorage.getItem(SESSION_KEY);
  if (!name) return null;
  const users = getUsers();
  if (!users[name]) { localStorage.removeItem(SESSION_KEY); return null; }
  return { name, data: users[name] };
}

function saveResultForUser(result) {
  const user = getCurrentUser();
  if (!user) return false;
  const users = getUsers();
  users[user.name].results = users[user.name].results || [];
  users[user.name].results.unshift(result);
  if (users[user.name].results.length > 20) users[user.name].results.length = 20;
  saveUsers(users);
  return true;
}

function renderAccount() {
  const c = document.getElementById("account-container");
  const user = getCurrentUser();
  if (!user) {
    c.innerHTML = `
      <div class="account-box">
        <h2>Account (demo locale)</h2>
        <p style="color:var(--muted);font-size:14px;">I dati restano in questo browser. Le password sono salvate solo come hash bcrypt.</p>
        <div class="form-row">
          <label for="auth-user">Nome utente</label>
          <input id="auth-user" type="text" autocomplete="username">
        </div>
        <div class="form-row">
          <label for="auth-pass">Password</label>
          <input id="auth-pass" type="password" autocomplete="current-password">
        </div>
        <div class="form-actions">
          <button class="btn primary" id="btn-login">Accedi</button>
          <button class="btn secondary" id="btn-register">Registrati</button>
        </div>
        <div id="auth-msg" class="msg"></div>
      </div>
    `;
    const msg = document.getElementById("auth-msg");
    document.getElementById("btn-login").addEventListener("click", () => {
      const r = loginUser(document.getElementById("auth-user").value, document.getElementById("auth-pass").value);
      msg.textContent = r.msg;
      msg.className = "msg " + (r.ok ? "ok" : "error");
      if (r.ok) renderAccount();
    });
    document.getElementById("btn-register").addEventListener("click", () => {
      const r = registerUser(document.getElementById("auth-user").value, document.getElementById("auth-pass").value);
      msg.textContent = r.msg;
      msg.className = "msg " + (r.ok ? "ok" : "error");
      if (r.ok) {
        // auto login
        loginUser(document.getElementById("auth-user").value, document.getElementById("auth-pass").value);
        renderAccount();
      }
    });
    return;
  }

  const results = user.data.results || [];
  const historyHtml = results.length
    ? results.map(r => `<div class="history-item">${new Date(r.date).toLocaleString("it-IT")} — ${r.objects.join(", ")} — rischio ${r.level} (${r.score}/${r.max})</div>`).join("")
    : "<p style='color:var(--muted)'>Nessun risultato salvato.</p>";

  c.innerHTML = `
    <div class="account-box">
      <h2>Ciao, ${escapeHtml(user.name)}</h2>
      <p style="color:var(--muted);font-size:14px;">Account locale (demo). Password salvata solo come hash.</p>
      <div class="form-actions">
        <button class="btn secondary" id="btn-logout">Esci</button>
      </div>
      <div class="history">
        <h3>Storico risultati</h3>
        ${historyHtml}
      </div>
    </div>
  `;
  document.getElementById("btn-logout").addEventListener("click", () => {
    logoutUser();
    renderAccount();
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[c]));
}
