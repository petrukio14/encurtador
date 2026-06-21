(function () {
  const state = {
    links: {},
    lastShortUrl: ""
  };

  const els = {
    adminCard: document.getElementById("adminCard"),
    redirectCard: document.getElementById("redirectCard"),
    redirectTitle: document.getElementById("redirectTitle"),
    redirectMessage: document.getElementById("redirectMessage"),
    manualLink: document.getElementById("manualLink"),
    form: document.getElementById("linkForm"),
    longUrl: document.getElementById("longUrl"),
    code: document.getElementById("code"),
    randomCode: document.getElementById("randomCode"),
    jsonOutput: document.getElementById("jsonOutput"),
    downloadJson: document.getElementById("downloadJson"),
    copyJson: document.getElementById("copyJson"),
    copyUrl: document.getElementById("copyUrl"),
    status: document.getElementById("status"),
    linksList: document.getElementById("linksList"),
    count: document.getElementById("count")
  };

  function normalizeCode(value) {
    return String(value || "")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32);
  }

  function makeCode() {
    const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";

    for (let i = 0; i < 6; i += 1) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }

    return code;
  }

  function getBaseUrl() {
    const path = window.location.pathname;
    const fileIndex = path.lastIndexOf("/");
    const basePath = path.includes(".html") ? path.slice(0, fileIndex + 1) : path.replace(/[^/]*$/, "");
    return `${window.location.origin}${basePath}`;
  }

  function getRequestedCode() {
    const params = new URLSearchParams(window.location.search);
    const queryCode = params.get("c");

    if (queryCode) {
      return normalizeCode(queryCode);
    }

    const segments = window.location.pathname.split("/").filter(Boolean);
    const last = segments[segments.length - 1] || "";

    if (!last || last === "index.html" || last === "404.html") {
      return "";
    }

    return normalizeCode(last);
  }

  function renderJson() {
    els.jsonOutput.value = `${JSON.stringify(state.links, null, 2)}\n`;
  }

  function renderList() {
    const entries = Object.entries(state.links).sort(([a], [b]) => a.localeCompare(b));
    els.count.textContent = String(entries.length);
    els.linksList.innerHTML = "";

    if (!entries.length) {
      els.linksList.innerHTML = '<p class="muted">Nenhum link cadastrado ainda.</p>';
      return;
    }

    for (const [code, url] of entries) {
      const item = document.createElement("div");
      item.className = "item";
      item.innerHTML = `
        <div class="code">/${code}</div>
        <div class="url"></div>
      `;
      item.querySelector(".url").textContent = url;
      els.linksList.appendChild(item);
    }
  }

  function setStatus(message, isError) {
    els.status.textContent = message;
    els.status.classList.toggle("error", Boolean(isError));
  }

  function redirectTo(url, code) {
    els.adminCard.classList.add("hidden");
    els.redirectCard.classList.remove("hidden");
    els.redirectTitle.textContent = `Abrindo /${code}`;
    els.redirectMessage.textContent = url;
    els.manualLink.href = url;
    els.manualLink.classList.remove("hidden");
    window.setTimeout(() => {
      window.location.replace(url);
    }, 650);
  }

  function showMissing(code) {
    els.redirectCard.classList.remove("hidden");
    els.redirectTitle.textContent = "Link nao encontrado";
    els.redirectMessage.textContent = `Nao existe uma entrada para /${code} em links.json.`;
    els.redirectMessage.classList.add("error");
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(`${label} copiado.`, false);
    } catch (error) {
      setStatus("Nao consegui copiar automaticamente. Selecione e copie manualmente.", true);
    }
  }

  function downloadJson() {
    const blob = new Blob([els.jsonOutput.value], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "links.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function loadLinks() {
    try {
      const response = await fetch(`./links.json?ts=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) {
        throw new Error("links.json nao encontrado");
      }

      const data = await response.json();
      state.links = data && typeof data === "object" && !Array.isArray(data) ? data : {};
      setStatus("Links carregados. Gere uma entrada e publique o links.json atualizado.", false);
    } catch (error) {
      state.links = {};
      setStatus("Nao encontrei links.json publicado. Voce pode comecar criando o primeiro link.", true);
    }

    renderJson();
    renderList();

    const requestedCode = getRequestedCode();
    if (requestedCode) {
      const target = state.links[requestedCode];
      if (target) {
        redirectTo(target, requestedCode);
      } else {
        showMissing(requestedCode);
      }
    }
  }

  els.randomCode.addEventListener("click", () => {
    let code = makeCode();
    while (state.links[code]) {
      code = makeCode();
    }
    els.code.value = code;
  });

  els.form.addEventListener("submit", (event) => {
    event.preventDefault();

    const url = els.longUrl.value.trim();
    const code = normalizeCode(els.code.value) || makeCode();

    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error("Protocolo invalido");
      }
    } catch (error) {
      setStatus("Digite uma URL valida com http:// ou https://.", true);
      return;
    }

    state.links[code] = url;
    els.code.value = code;
    state.lastShortUrl = `${getBaseUrl()}${code}`;
    renderJson();
    renderList();
    setStatus(`Entrada criada: ${state.lastShortUrl}`, false);
  });

  els.downloadJson.addEventListener("click", downloadJson);
  els.copyJson.addEventListener("click", () => copyText(els.jsonOutput.value, "JSON"));
  els.copyUrl.addEventListener("click", () => {
    if (!state.lastShortUrl) {
      setStatus("Gere um link primeiro.", true);
      return;
    }
    copyText(state.lastShortUrl, "Link curto");
  });

  loadLinks();
}());
