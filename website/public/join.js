"use strict";
// Address and code stand behind the # of the link, which browsers keep to
// themselves: no server ever sees them. The game writes them, see invitation.gd.
function readInvitation() {
  const parts = location.hash.slice(1).split("/");
  let address = "", code = "";
  try { [address, code] = parts.map(decodeURIComponent); } catch { /* shown as incomplete */ }
  const good = parts.length === 2 && address !== "" && address.length <= 120 && code.length <= 60;
  document.getElementById("invitation").hidden = !good;
  document.getElementById("incomplete").hidden = good;
  // Parties have one short code. Older apps invite to a server, with an address and a code.
  const party = good && address.startsWith("party:");
  for (const part of document.querySelectorAll("[data-server]")) part.hidden = party;
  for (const part of document.querySelectorAll("[data-party]")) part.hidden = !party;
  document.getElementById("address").textContent = good ? address : "";
  document.getElementById("code").textContent = party ? address.slice("party:".length) : good ? code : "";
}

for (const button of document.querySelectorAll("[data-copy]"))
  button.addEventListener("click", async () => {
    const place = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(place.textContent);
      button.classList.add("done");
      setTimeout(() => button.classList.remove("done"), 1500);
    } catch { getSelection().selectAllChildren(place); }
  });

window.addEventListener("hashchange", readInvitation);
readInvitation();
