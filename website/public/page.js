"use strict";
// Language: the last choice, then the browser's.
const root = document.documentElement;
let release = null;
// tools/release.py puts a mark of the films here, so that no browser shows an old one it has kept.
const films = "?1aeeee0d";

function speak(language) {
  root.lang = language;
  for (const button of document.querySelectorAll("[data-language]"))
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  // Each language has its own film, on the first page only. Nothing is loaded before somebody presses play.
  const film = document.getElementById("trailer");
  const address = `trailer-${language}.mp4${films}`;
  if (film && film.getAttribute("src") !== address) film.src = address;
  show();
}

function stored() {
  try { return localStorage.getItem("preferred-language"); } catch { return null; }
}

for (const button of document.querySelectorAll("[data-language]"))
  button.addEventListener("click", () => {
    try { localStorage.setItem("preferred-language", button.dataset.language); } catch { /* only for this visit */ }
    speak(button.dataset.language);
  });

function ownSystem() {
  const agent = navigator.userAgent;
  if (/Android/.test(agent)) return "android";
  if (/iPhone|iPad/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Windows/.test(agent)) return "windows";
  if (/Macintosh/.test(agent)) return "macos";
  return /Linux/.test(agent) ? "linux" : "";
}

// For Windows people get an installer; the app itself is only for updates.
function offer(system) {
  return release.installers?.[system] ?? release.apps[system];
}

// Without the list every link still leads to the page with all releases.
function show() {
  const german = root.lang === "de";
  const button = document.getElementById("mine");
  for (const item of document.querySelectorAll("[data-app]"))
    item.classList.toggle("own", item.dataset.app === ownSystem());
  // Apple hands out this one, so it is not in the list. The button leads to the explanation.
  if (button && ownSystem() === "ios")
    button.textContent = german ? "Für iPhone und iPad" : "For iPhone and iPad";
  if (!release) return;
  const size = (bytes) => `${Math.round(bytes / 1e6)} MB`;
  const version = document.getElementById("version");
  if (version) version.textContent = `Version ${release.version}`;
  for (const item of document.querySelectorAll("[data-app]")) {
    const app = offer(item.dataset.app);
    if (!app || !app.url.startsWith("https://")) continue;
    item.querySelector("a").href = app.url;
    item.querySelector("small").textContent = size(app.bytes);
  }
  const rest = release.packs.pc.reduce((sum, pack) => sum + pack.bytes, 0);
  for (const place of document.querySelectorAll(".rest"))
    place.textContent = ` (${size(rest)})`;
  const own = offer(ownSystem());
  if (button && own && own.url.startsWith("https://")) {
    const names = { windows: "Windows", android: "Android", macos: "macOS", linux: "Linux" };
    button.href = own.url;
    button.textContent = german ? `Für ${names[ownSystem()]} laden` : `Download for ${names[ownSystem()]}`;
  }
}

speak(["en", "de"].includes(stored()) ? stored() : (navigator.language || "en").startsWith("de") ? "de" : "en");
fetch("releases.json").then((answer) => answer.ok ? answer.json() : Promise.reject(new Error(answer.statusText)))
  .then((list) => { release = JSON.parse(list.content); show(); })
  .catch(() => { /* the links in the page remain */ });
