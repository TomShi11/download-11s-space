// Theme toggle with persistence
const themeBtn = document.getElementById("theme-toggle");

function isDarkTheme() {
  const explicit = document.documentElement.getAttribute("data-theme");
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    const next = isDarkTheme() ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("dl-theme", next);
    } catch (_) {}
  });
}

// Pointer specular highlight for optical glass controls
if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll("[data-lg-specular]").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--lg-mx", `${event.clientX - rect.left}px`);
      el.style.setProperty("--lg-my", `${event.clientY - rect.top}px`);
    });
  });
}

// Download toast & local counter
const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

document.querySelectorAll(".btn-download").forEach((btn) => {
  btn.addEventListener("click", () => {
    const app = btn.dataset.app || "软件";
    let count = 0;
    try {
      count = Number(localStorage.getItem("dl:" + app)) || 0;
    } catch (_) {}
    count += 1;
    try {
      localStorage.setItem("dl:" + app, String(count));
    } catch (_) {}
    showToast(`正在下载 ${app}，请稍候`);
  });
});

// Resolve package file sizes via HEAD
document.querySelectorAll("[data-size]").forEach(async (el) => {
  const file = el.dataset.size;
  if (!file) return;
  try {
    const res = await fetch("downloads/" + file, { method: "HEAD" });
    if (res.ok) {
      const bytes = Number(res.headers.get("Content-Length")) || 0;
      if (bytes > 0) {
        el.textContent = (bytes / 1024 / 1024).toFixed(1) + " MB";
      }
    }
  } catch (_) {
    // Ignore when opened offline
  }
});
