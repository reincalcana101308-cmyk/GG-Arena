(() => {
  const ACCOUNTS_KEY = "ggArenaDemoAccountsV1";
  const SESSION_KEY = "ggArenaDemoSessionV1";
  const ITERATIONS = 210000;
  const encoder = new TextEncoder();
  const forms = [...document.querySelectorAll(".account-form")];

  function loadAccounts() {
    const saved = sessionStorage.getItem(ACCOUNTS_KEY);
    if (!saved) return new Map();
    const entries = JSON.parse(saved);
    if (!Array.isArray(entries)) throw new Error("Saved demo accounts have an unexpected format.");
    return new Map(entries.map(([email, account]) => {
      if (typeof email !== "string" || !account || !Array.isArray(account.salt) || !Array.isArray(account.passwordHash)) {
        throw new Error("A saved demo account has an unexpected format.");
      }
      return [email, {
        salt: new Uint8Array(account.salt),
        passwordHash: new Uint8Array(account.passwordHash)
      }];
    }));
  }

  function saveAccounts(accounts) {
    const entries = Array.from(accounts, ([email, account]) => [email, {
      salt: Array.from(account.salt),
      passwordHash: Array.from(account.passwordHash)
    }]);
    sessionStorage.setItem(ACCOUNTS_KEY, JSON.stringify(entries));
  }

  function randomSalt() {
    return crypto.getRandomValues(new Uint8Array(16));
  }

  async function hashPassword(password, salt) {
    const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const result = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
      key,
      256
    );
    return new Uint8Array(result);
  }

  function matchesHash(left, right) {
    if (left.length !== right.length) return false;
    let difference = 0;
    for (let index = 0; index < left.length; index += 1) {
      difference |= left[index] ^ right[index];
    }
    return difference === 0;
  }

  function setBusy(isBusy) {
    document.querySelectorAll(".account-form button").forEach((button) => {
      button.disabled = isBusy;
    });
  }

  function showStatus(id, message, isError) {
    const status = document.getElementById(id);
    status.textContent = message;
    status.classList.toggle("is-error", Boolean(isError));
  }

  function updateSessionPanel() {
    const panel = document.getElementById("account-session");
    const currentSession = sessionStorage.getItem(SESSION_KEY);
    if (!currentSession || !loadAccounts().has(currentSession)) {
      panel.hidden = true;
      return;
    }
    document.getElementById("account-session-message").textContent = `Signed in to this tab as ${currentSession}.`;
    panel.hidden = false;
  }

  document.getElementById("signup-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const emailInput = form.elements.email;
    const passwordInput = form.elements.password;
    const email = emailInput.value.trim().toLowerCase();
    let password = passwordInput.value;
    passwordInput.value = "";

    setBusy(true);
    try {
      const demoAccounts = loadAccounts();
      if (demoAccounts.has(email)) {
        showStatus("signup-status", "A demo account with that email already exists in this tab.", true);
        return;
      }
      const salt = randomSalt();
      const passwordHash = await hashPassword(password, salt);
      password = "";
      demoAccounts.set(email, { salt, passwordHash });
      saveAccounts(demoAccounts);
      sessionStorage.setItem(SESSION_KEY, email);
      updateSessionPanel();
      showStatus("signup-status", "Demo account created and signed in for this tab. Nothing was sent to a server.", false);
    } catch (error) {
      console.error("Demo sign-up could not complete:", error);
      showStatus("signup-status", "Demo sign-up failed. Check browser storage and cryptography support, then try again.", true);
    } finally {
      password = "";
      setBusy(false);
    }
  });

  document.getElementById("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.elements.email.value.trim().toLowerCase();
    const passwordInput = form.elements.password;
    let password = passwordInput.value;
    passwordInput.value = "";

    setBusy(true);
    try {
      const demoAccounts = loadAccounts();
      const account = demoAccounts.get(email);
      const salt = account ? account.salt : randomSalt();
      const passwordHash = await hashPassword(password, salt);
      password = "";
      if (!account || !matchesHash(passwordHash, account.passwordHash)) {
        showStatus("login-status", "Email or password is incorrect for this browser tab.", true);
        return;
      }
      sessionStorage.setItem(SESSION_KEY, email);
      updateSessionPanel();
      showStatus("login-status", `Logged in to the demo as ${email}. Your sign-in lasts only for this browser tab.`, false);
    } catch (error) {
      console.error("Demo login could not complete:", error);
      showStatus("login-status", "Demo login failed. Check browser storage and cryptography support, then try again.", true);
    } finally {
      password = "";
      setBusy(false);
    }
  });

  document.getElementById("logout-button").addEventListener("click", () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      updateSessionPanel();
      showStatus("login-status", "You are signed out. Sign in again to earn GAP.", false);
    } catch (error) {
      console.error("Demo sign-out could not complete:", error);
      showStatus("login-status", "Demo sign-out failed. Close this tab to end the demo session.", true);
    }
  });

  forms.forEach((form) => {
    form.addEventListener("input", () => {
      const status = form.querySelector(".account-status");
      status.textContent = "";
      status.classList.remove("is-error");
    });
  });

  try {
    updateSessionPanel();
  } catch (error) {
    console.error("Could not load the demo account session:", error);
    showStatus("login-status", "The demo account could not be loaded from this tab. Check browser storage.", true);
  }
})();
