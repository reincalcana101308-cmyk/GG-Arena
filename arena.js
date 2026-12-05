(() => {
  const STORAGE_KEY = "ggArenaRewardsV1";
  const DEMO_ACCOUNTS_KEY = "ggArenaDemoAccountsV1";
  const DEMO_SESSION_KEY = "ggArenaDemoSessionV1";
  const ARTICLE_REWARD = 10;
  const EXCHANGE_OPTIONS = [
    { game: "VALORANT", currency: "VP (prototype)", amount: 250, points: 100 },
    { game: "Mobile Legends", currency: "Diamonds (prototype)", amount: 10, points: 100 },
    { game: "Call of Duty: Mobile", currency: "CP (prototype)", amount: 200, points: 100 },
    { game: "Counter-Strike 2", currency: "Wallet credit (prototype)", amount: 1, points: 100 }
  ];
  const PRODUCTS = [
    { id: "valorant-jersey", name: "VALORANT Team Jersey", team: "GG Arena Select", description: "Breathable performance-fit jersey in the Arena colors.", price: 39.99, points: 40, artwork: "V" },
    { id: "mlbb-tee", name: "MLBB Arena Tee", team: "Mobile Legends", description: "Everyday cotton tee for your next match day.", price: 24.99, points: 25, artwork: "M" },
    { id: "cs2-cap", name: "CS2 Snapback", team: "Counter-Strike 2", description: "Adjustable snapback with a clean competitive look.", price: 19.99, points: 20, artwork: "C" },
    { id: "codm-hoodie", name: "COD Mobile Hoodie", team: "Call of Duty: Mobile", description: "A soft midweight layer for late-night queues.", price: 49.99, points: 50, artwork: "G" },
    { id: "arena-bottle", name: "GG Arena Bottle", team: "GG Arena", description: "Reusable 700 ml bottle for your desk or gym bag.", price: 14.99, points: 15, artwork: "GG" },
    { id: "valo-tee", name: "VALORANT Match Tee", team: "VALORANT", description: "A limited-look graphic tee inspired by esports nights.", price: 27.99, points: 28, artwork: "V" }
  ];
  const NAV_LINKS = [
    ["Home", "index.html#about"],
    ["News", "Latest-shit.html#news"],
    ["Games", "Latest-shit.html#games"],
    ["Shop", "shop.html"],
    ["Exchange", "exchange.html"],
    ["About Us", "about.html"],
    ["Learn More", "learn.html"],
    ["Account", "account.html"]
  ];
  const blankState = () => ({ articleClaims: [], transactions: [] });
  let state = blankState();
  let cart = {};
  let toastTimer;

  function showMessage(message, isError) {
    let toast = document.querySelector(".arena-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "arena-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.toggle("is-error", Boolean(isError));
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4500);
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return blankState();
      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.articleClaims) || !Array.isArray(parsed.transactions)) {
        throw new Error("Saved reward data has an unexpected format.");
      }
      return parsed;
    } catch (error) {
      console.error("Could not load GG Arena rewards:", error);
      setTimeout(() => showMessage("Reward data could not be loaded. Check browser storage and reload.", true), 0);
      return blankState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      updateBalanceDisplays();
      return true;
    } catch (error) {
      console.error("Could not save GG Arena rewards:", error);
      showMessage("Your change could not be saved to this browser. Check storage availability.", true);
      return false;
    }
  }

  function requireDemoAccount() {
    try {
      const email = sessionStorage.getItem(DEMO_SESSION_KEY);
      const accounts = JSON.parse(sessionStorage.getItem(DEMO_ACCOUNTS_KEY) || "[]");
      if (!Array.isArray(accounts)) throw new Error("Saved demo accounts have an unexpected format.");
      if (email && accounts.some((entry) => Array.isArray(entry) && entry[0] === email)) return true;
      showMessage("Sign up or log in before earning GG Arena Points.", true);
      return false;
    } catch (error) {
      console.error("Could not check the demo account:", error);
      showMessage("Your demo sign-in could not be checked. Please return to Account and sign in again.", true);
      return false;
    }
  }

  function balance() {
    return state.transactions.reduce((total, transaction) => total + transaction.points, 0);
  }

  function addTransaction(type, description, points, extra) {
    const transaction = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      description,
      points,
      date: new Date().toISOString(),
      ...(extra || {})
    };
    state.transactions.unshift(transaction);
    return transaction;
  }

  function updateBalanceDisplays() {
    const formattedBalance = balance().toLocaleString();
    document.querySelectorAll("[data-gap-balance]").forEach((element) => {
      element.textContent = formattedBalance;
    });
    document.querySelectorAll(".header-balance").forEach((link) => {
      link.setAttribute("aria-label", `GG Arena Points balance: ${formattedBalance}`);
    });
  }

  function slugify(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function setupNavigation() {
    const header = document.querySelector(".site-header");
    if (header && !header.dataset.navigationReady) {
      const currentFile = location.pathname.split("/").pop() || "index.html";
      const mainLinks = NAV_LINKS.slice(0, 5);
      const moreLinks = NAV_LINKS.slice(5, 7);
      const accountLink = NAV_LINKS.find(([label]) => label === "Account");

      function createLink(label, href, className) {
        const link = document.createElement("a");
        link.className = className || "";
        link.textContent = label;
        link.href = href;
        if (href.split("#")[0] === currentFile) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        }
        return link;
      }

      // Build the shared semantic header used by every page.
      const brand = document.createElement("a");
      brand.className = "site-brand";
      brand.href = "index.html";
      brand.setAttribute("aria-label", "GG Arena home");
      brand.innerHTML = `
        <svg class="site-brand-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13.5 2.5 5 13h5.5L9.8 21.5 19 10h-5.3l-.2-7.5Z" fill="currentColor"/>
        </svg>
        <span><span class="site-brand-gg">GG</span> <span class="site-brand-arena">Arena</span></span>`;

      const menuToggle = document.createElement("button");
      menuToggle.className = "menu-toggle";
      menuToggle.type = "button";
      menuToggle.setAttribute("aria-controls", "site-navigation-panel");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      menuToggle.innerHTML = "<span></span><span></span><span></span>";

      const panel = document.createElement("div");
      panel.className = "header-panel";
      panel.id = "site-navigation-panel";

      const nav = document.createElement("nav");
      nav.className = "main-nav";
      nav.setAttribute("aria-label", "Main");
      const list = document.createElement("ul");
      list.className = "nav-links";
      mainLinks.forEach(([label, href]) => {
        const item = document.createElement("li");
        item.appendChild(createLink(label, href, ""));
        list.appendChild(item);
      });

      const moreItem = document.createElement("li");
      moreItem.className = "nav-more";
      const moreButton = document.createElement("button");
      moreButton.className = "nav-more-toggle";
      moreButton.type = "button";
      moreButton.setAttribute("aria-controls", "site-more-menu");
      moreButton.setAttribute("aria-expanded", "false");
      moreButton.innerHTML = 'More <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      const moreList = document.createElement("ul");
      moreList.className = "nav-dropdown";
      moreList.id = "site-more-menu";
      moreLinks.forEach(([label, href]) => {
        const item = document.createElement("li");
        item.appendChild(createLink(label, href, ""));
        moreList.appendChild(item);
      });
      if (moreLinks.some(([, href]) => href.split("#")[0] === currentFile)) {
        moreButton.classList.add("active");
      }
      moreItem.append(moreButton, moreList);
      list.appendChild(moreItem);
      nav.appendChild(list);

      const actions = document.createElement("div");
      actions.className = "header-actions";
      const balanceLink = document.createElement("a");
      balanceLink.className = "header-balance";
      balanceLink.href = "dashboard.html";
      balanceLink.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="m10 4.7 1.6 3.2 3.5.5-2.5 2.4.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.4 3.5-.5L10 4.7Z" fill="currentColor"/></svg><span>GAP</span><strong data-gap-balance>0</strong>';
      actions.append(balanceLink, createLink(accountLink[0], accountLink[1], "account-button"));
      panel.append(nav, actions);
      header.replaceChildren(brand, menuToggle, panel);
      header.dataset.navigationReady = "true";

      let clickOpen = false;
      function setMoreExpanded(expanded, dismiss) {
        moreItem.classList.toggle("is-open", expanded);
        moreItem.classList.toggle("is-dismissed", !expanded && Boolean(dismiss));
        moreButton.setAttribute("aria-expanded", String(expanded));
      }

      function setMobileOpen(open) {
        header.classList.toggle("is-menu-open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
        panel.inert = window.matchMedia("(max-width: 899px)").matches && !open;
      }

      moreItem.addEventListener("pointerenter", () => setMoreExpanded(true, false));
      moreItem.addEventListener("pointerleave", () => {
        if (!moreItem.contains(document.activeElement) && !clickOpen) setMoreExpanded(false, false);
      });
      moreItem.addEventListener("focusin", () => {
        if (!moreItem.classList.contains("is-dismissed")) setMoreExpanded(true, false);
      });
      moreItem.addEventListener("focusout", (event) => {
        if (!moreItem.contains(event.relatedTarget) && !clickOpen) setMoreExpanded(false, false);
      });
      moreButton.addEventListener("click", () => {
        clickOpen = !clickOpen;
        setMoreExpanded(clickOpen, !clickOpen);
      });
      menuToggle.addEventListener("click", () => {
        setMobileOpen(!header.classList.contains("is-menu-open"));
      });
      panel.addEventListener("click", (event) => {
        const link = event.target.closest("a");
        if (!link) return;
        setMobileOpen(false);
        if (moreItem.contains(link)) {
          clickOpen = false;
          setMoreExpanded(false, true);
        }
      });
      document.addEventListener("click", (event) => {
        if (!moreItem.contains(event.target)) {
          clickOpen = false;
          setMoreExpanded(false, true);
        }
        if (!panel.contains(event.target) && !menuToggle.contains(event.target)) setMobileOpen(false);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        const mobileWasOpen = header.classList.contains("is-menu-open");
        const moreWasOpen = moreButton.getAttribute("aria-expanded") === "true";
        if (!mobileWasOpen && !moreWasOpen) return;
        event.preventDefault();
        clickOpen = false;
        setMoreExpanded(false, true);
        setMobileOpen(false);
        if (mobileWasOpen) menuToggle.focus();
        else moreButton.focus();
      });
      window.addEventListener("resize", () => {
        setMobileOpen(false);
        clickOpen = false;
        setMoreExpanded(false, true);
      });
      setMobileOpen(false);
    }
    document.querySelectorAll("footer").forEach((footer) => {
      footer.classList.add("arena-footer");
      if (footer.dataset.arenaFooter) return;
      footer.dataset.arenaFooter = "true";
      footer.innerHTML = `
        <div class="footer-main">
          <div><div class="logo">GG Arena</div><p>Where competition comes together.</p><p class="footer-about">News, teams, merchandise and rewards for gaming communities.</p></div>
          <div><h2>Quick links</h2><ul class="footer-links">${NAV_LINKS.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join("")}<li><a href="dashboard.html">Points Dashboard</a></li></ul></div>
          <div><h2>Connect</h2><p><a href="mailto:hello@ggarena.example">hello@ggarena.example</a></p><p><a href="#" aria-label="Social media placeholder">Social channels coming soon</a></p></div>
        </div>
        <p class="footer-note">GAP rewards and exchange rates are prototype examples and may change. Orders and exchanges are demo-only; no payment is processed and no in-game currency is delivered. Availability and redemption limits would apply to any future live program.</p>
        <p class="footer-copy">© ${new Date().getFullYear()} GG Arena. All rights reserved.</p>`;
    });
    updateBalanceDisplays();
  }

  function setupArticles() {
    document.querySelectorAll("details.article-expand").forEach((details, index) => {
      const summaryHeading = details.querySelector("summary h2");
      const content = details.querySelector(".full-article");
      if (!summaryHeading || !content) return;
      const articleId = `${location.pathname.split("/").pop() || "home"}:${slugify(summaryHeading.textContent)}:${index}`;
      const claimed = state.articleClaims.includes(articleId);
      let reward = details.querySelector(".article-reward");
      if (!reward) {
        reward = document.createElement("div");
        reward.className = "article-reward";
        content.appendChild(reward);
      }
      if (claimed) {
        reward.innerHTML = '<span class="reward-complete">+10 GAP claimed</span>';
      } else {
        reward.innerHTML = '<span class="reward-prompt">Keep this story open for 4 seconds to unlock 10 GAP. Sign in to claim points.</span>';
      }
      let timer;
      details.addEventListener("toggle", () => {
        clearTimeout(timer);
        if (details.open && !state.articleClaims.includes(articleId)) {
          timer = setTimeout(() => {
            if (!details.open || state.articleClaims.includes(articleId)) return;
            reward.innerHTML = '<button class="action-button" type="button">Claim 10 GAP</button>';
            reward.querySelector("button").addEventListener("click", () => {
              if (state.articleClaims.includes(articleId)) return;
              if (!requireDemoAccount()) return;
              state.articleClaims.push(articleId);
              addTransaction("article", summaryHeading.textContent.trim(), ARTICLE_REWARD, { articleId });
              if (!saveState()) {
                state.articleClaims = state.articleClaims.filter((id) => id !== articleId);
                state.transactions.shift();
                return;
              }
              reward.innerHTML = '<span class="reward-complete">+10 GAP earned</span>';
              showMessage("You earned 10 GG Arena Points for reading!");
              renderDashboard();
            });
          }, 4000);
        }
      });
    });
  }

  function productArtwork(product) {
    const initials = product.artwork;
    return `<svg viewBox="0 0 320 210" role="img" aria-label="${product.name} artwork" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="jersey-${product.id}" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#bd65ff"/><stop offset="1" stop-color="#512473"/></linearGradient></defs><rect width="320" height="210" fill="#121019"/><circle cx="265" cy="38" r="95" fill="#bd65ff" opacity=".12"/><path d="M111 42 78 57 43 90l26 27 21-15v75h140v-75l21 15 26-27-35-33-33-15c-6 19-17 29-34 29s-28-10-34-29Z" fill="url(#jersey-${product.id})" stroke="#e1bdff" stroke-width="3"/><path d="M127 43c4 19 14 29 33 29s29-10 33-29" fill="none" stroke="#f7f4fa" stroke-opacity=".7" stroke-width="4"/><text x="160" y="130" fill="white" font-family="Arial,sans-serif" font-size="${initials.length > 1 ? 28 : 42}" font-weight="800" text-anchor="middle">${initials}</text><text x="160" y="194" fill="#cbb7db" font-family="Arial,sans-serif" font-size="12" letter-spacing="3" text-anchor="middle">GG ARENA · SAMPLE ART</text></svg>`;
  }

  function renderShop() {
    const grid = document.querySelector("#product-grid");
    if (!grid) return;
    grid.innerHTML = PRODUCTS.map((product) => `
      <article class="product-card">
        <div class="product-art">${productArtwork(product)}</div>
        <div class="product-info"><p class="eyebrow">${product.team}</p><h2>${product.name}</h2><p>${product.description}</p>
          <div class="product-meta"><strong>$${product.price.toFixed(2)} <small>sample price</small></strong><span>Earn ${product.points} GAP</span></div>
          <button class="action-button" type="button" data-add-product="${product.id}">Add to Cart</button>
        </div>
      </article>`).join("");
    grid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-add-product]");
      if (!button) return;
      const product = PRODUCTS.find((item) => item.id === button.dataset.addProduct);
      if (!product) return;
      cart[product.id] = (cart[product.id] || 0) + 1;
      renderCart();
      showMessage(`${product.name} added to your cart.`);
    });
    renderCart();
  }

  function renderCart() {
    const cartNode = document.querySelector("#cart-items");
    const totalNode = document.querySelector("#cart-total");
    const pointsNode = document.querySelector("#cart-points");
    const checkout = document.querySelector("#demo-checkout");
    if (!cartNode) return;
    const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
    cartNode.innerHTML = entries.length ? entries.map(([id, quantity]) => {
      const product = PRODUCTS.find((item) => item.id === id);
      return `<li><span>${product.name} × ${quantity}</span><button type="button" class="text-button" data-remove-product="${id}" aria-label="Remove one ${product.name}">Remove</button></li>`;
    }).join("") : "<li>Your cart is empty.</li>";
    const products = entries.map(([id, quantity]) => [PRODUCTS.find((item) => item.id === id), quantity]);
    const total = products.reduce((sum, [product, quantity]) => sum + product.price * quantity, 0);
    const points = products.reduce((sum, [product, quantity]) => sum + product.points * quantity, 0);
    if (totalNode) totalNode.textContent = `$${total.toFixed(2)}`;
    if (pointsNode) pointsNode.textContent = points.toLocaleString();
    if (checkout) checkout.disabled = !entries.length;
    cartNode.querySelectorAll("[data-remove-product]").forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.removeProduct;
        cart[id] -= 1;
        if (cart[id] <= 0) delete cart[id];
        renderCart();
      });
    });
  }

  function setupCheckout() {
    const checkout = document.querySelector("#demo-checkout");
    if (!checkout) return;
    checkout.addEventListener("click", () => {
      const products = Object.entries(cart).filter(([, quantity]) => quantity > 0)
        .map(([id, quantity]) => [PRODUCTS.find((item) => item.id === id), quantity]);
      if (!products.length) return;
      if (!requireDemoAccount()) return;
      const points = products.reduce((sum, [product, quantity]) => sum + product.points * quantity, 0);
      const ok = window.confirm(`Record this demo order? No payment will be taken. You will earn ${points} GAP.`);
      if (!ok) return;
      const previousTransactions = state.transactions.length;
      products.forEach(([product, quantity]) => {
        for (let count = 0; count < quantity; count += 1) {
          addTransaction("merchandise", product.name, product.points, { productId: product.id, samplePrice: product.price });
        }
      });
      if (!saveState()) {
        state.transactions.splice(0, state.transactions.length - previousTransactions);
        return;
      }
      cart = {};
      renderCart();
      renderDashboard();
      showMessage(`Demo order recorded. You earned ${points} GAP. No payment was processed.`);
    });
  }

  function renderExchanges() {
    const list = document.querySelector("#exchange-options");
    if (!list) return;
    list.innerHTML = EXCHANGE_OPTIONS.map((option, index) => `
      <article class="exchange-card">
        <p class="eyebrow">${option.game}</p><h2>${option.amount} ${option.currency}</h2>
        <p>Prototype rate: <strong>${option.points} GAP</strong></p>
        <label class="exchange-name-label" for="exchange-name-${index}">In-game name / username
          <input id="exchange-name-${index}" data-in-game-name type="text" maxlength="64" autocomplete="off" required>
        </label>
        <button class="action-button" type="button" data-exchange="${index}">Exchange ${option.points} GAP</button>
      </article>`).join("");
    list.addEventListener("click", (event) => {
      const button = event.target.closest("[data-exchange]");
      if (!button) return;
      const option = EXCHANGE_OPTIONS[Number(button.dataset.exchange)];
      if (!option) return;
      if (balance() < option.points) {
        showMessage(`You need ${option.points} GAP for this exchange. Your balance is ${balance()} GAP.`, true);
        return;
      }
      const nameInput = button.closest(".exchange-card").querySelector("[data-in-game-name]");
      const inGameName = nameInput.value.trim();
      if (!inGameName) {
        nameInput.setCustomValidity("Enter your in-game name or username.");
        nameInput.reportValidity();
        return;
      }
      nameInput.setCustomValidity("");
      if (!window.confirm(`Exchange ${option.points} GAP for ${option.amount} ${option.currency} for ${inGameName}? This prototype records the exchange only; it does not deliver game currency.`)) return;
      addTransaction("exchange", `${option.game}: ${option.amount} ${option.currency}`, -option.points, { game: option.game, currency: option.currency, amount: option.amount, inGameName });
      if (!saveState()) {
        state.transactions.shift();
        return;
      }
      showMessage(`Exchange recorded. ${option.points} GAP used.`);
      renderDashboard();
    });
  }

  function formatDate(value) {
    return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function transactionRows(transactions, includeInGameName) {
    const columnCount = includeInGameName ? 4 : 3;
    if (!transactions.length) return `<tr><td colspan="${columnCount}">No transactions yet.</td></tr>`;
    return transactions.map((item) => `<tr><td>${formatDate(item.date)}</td><td>${escapeHtml(item.description)}</td>${includeInGameName ? `<td>${escapeHtml(item.inGameName || "—")}</td>` : ""}<td class="${item.points < 0 ? "negative" : "positive"}">${item.points > 0 ? "+" : ""}${item.points} GAP</td></tr>`).join("");
  }

  function renderDashboard() {
    const exchangeRows = transactionRows(state.transactions.filter((item) => item.type === "exchange"), true);
    document.querySelectorAll("[data-exchange-rows]").forEach((history) => {
      history.innerHTML = exchangeRows;
    });
    const dashboard = document.querySelector("[data-dashboard]");
    if (!dashboard) return;
    const articlePoints = state.transactions.filter((item) => item.type === "article").reduce((sum, item) => sum + item.points, 0);
    const shopPoints = state.transactions.filter((item) => item.type === "merchandise").reduce((sum, item) => sum + item.points, 0);
    const exchanges = state.transactions.filter((item) => item.type === "exchange");
    dashboard.querySelector("[data-total-points]").textContent = balance().toLocaleString();
    dashboard.querySelector("[data-article-points]").textContent = articlePoints.toLocaleString();
    dashboard.querySelector("[data-shop-points]").textContent = shopPoints.toLocaleString();
    dashboard.querySelector("[data-exchange-count]").textContent = exchanges.length.toLocaleString();
    const history = dashboard.querySelector("[data-transaction-rows]");
    if (history) history.innerHTML = transactionRows(state.transactions);
  }

  function setupNewsRewards() {
    const section = document.querySelector("#news-rewards");
    if (!section) return;
    section.querySelectorAll(".news-reward-claim").forEach((button) => {
      const articleId = button.dataset.articleId;
      if (state.articleClaims.includes(articleId)) {
        button.textContent = "+10 GAP claimed";
        button.disabled = true;
      } else {
        button.addEventListener("click", () => {
          if (state.articleClaims.includes(articleId)) return;
          if (!requireDemoAccount()) return;
          state.articleClaims.push(articleId);
          addTransaction("article", button.dataset.articleTitle, ARTICLE_REWARD, { articleId });
          if (!saveState()) {
            state.articleClaims = state.articleClaims.filter((id) => id !== articleId);
            state.transactions.shift();
            return;
          }
          button.textContent = "+10 GAP claimed";
          button.disabled = true;
          showMessage("You earned 10 GG Arena Points for reading!");
          renderDashboard();
        });
      }
    });
  }

  function init() {
    state = loadState();
    setupNavigation();
    setupArticles();
    setupNewsRewards();
    renderShop();
    setupCheckout();
    renderExchanges();
    renderDashboard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
