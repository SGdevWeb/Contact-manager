document.addEventListener("DOMContentLoaded", () => {
  const contentArea = document.getElementById("content-area");

  // Intercepter tous les liens du menu qui ont l'attribut data-link
  document.querySelectorAll("[data-link]").forEach((link) => {
    link.addEventListener("click", async (e) => {
      e.preventDefault();
      const url = e.target.getAttribute("href");

      try {
        const res = await fetch(url, { credentials: "include" });
        if (!res.ok) throw new Error("Erreur chargement page");

        const html = await res.text();
        contentArea.innerHTML = html;

        if (url.includes("/partials/clients")) {
          loadClients();
        }
      } catch (err) {
        contentArea.innerHTML = `<div class="alert alert-danger">Impossible de charger ${url}</div>`;
        console.error(err);
      }
    });
  });

  const logoutLink = document.querySelector("[href='/api/admin/logout']");
  if (logoutLink) {
    logoutLink.addEventListener("click", async (e) => {
      e.preventDefault();
      try {
        const res = await fetch("/api/admin/logout", {
          credentials: "include",
        });
        if (res.ok) {
          window.location.href = "/login";
        } else {
          alert("Erreur lors de la déconnexion");
        }
      } catch (err) {
        console.error(err);
        alert("Erreur lors de la déconnexion");
      }
    });
  }

  async function loadClients() {
    try {
      const res = await fetch("/api/clients", { credentials: "include" });
      const data = await res.json();
      const tbody = document.querySelector("#clientsTable tbody");

      tbody.innerHTML = data.clients
        .map(
          (client) => `
        <tr>
          <td>${client.name}</td>
          <td>${client.email}</td>
          <td>${client.clientId}</td>
          <td>${client.apiKey}</td>
          <td>${client.quotaMax}</td>
          <td>${client.messagesSent}</td>
          <td>${new Date(client.createdAt).toLocaleString()}</td>
        </tr>
      `
        )
        .join("");
    } catch (err) {
      console.error("Erreur chargement clients:", err);
      tbody.innerHTML = `<tr><td colspan="7">Erreur lors du chargement des clients</td></tr>`;
    }
  }
});
