const DEFAULT_HOMEPAGE_FORMATIONS = [
  {
    id: "formation-1",
    title: "Découvrir les 9 ennéatypes",
    place: "Paris",
    description: "Une première journée d'initiation pour comprendre la carte de l'Ennéagramme, repérer les neuf grandes dynamiques intérieures et commencer à identifier son propre fonctionnement.",
    date: "15 juin 2026",
    time: "09h30 - 17h30"
  },
  {
    id: "formation-2",
    title: "Blessures profondes et mécanismes de défense",
    place: "Lyon",
    description: "Une journée d'approfondissement pour explorer la blessure fondamentale de chaque ennéatype et comprendre les réflexes de protection qui en découlent.",
    date: "28 juin 2026",
    time: "09h30 - 17h30"
  },
  {
    id: "formation-3",
    title: "Ennéagramme et relations humaines",
    place: "En ligne",
    description: "Comment les ennéatypes s'attirent, se heurtent et se complètent. Une journée pour éclairer ses relations personnelles et professionnelles avec justesse.",
    date: "12 juillet 2026",
    time: "09h30 - 17h30"
  }
];

const FORMATIONS_STORAGE_KEY = "enneagramme-formations";
const ADMIN_PASSWORD = "Yves2026";

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("formations-grid");
  const adminLogin = document.getElementById("admin-login");
  const adminToolbar = document.getElementById("formations-admin-toolbar");
  const registrationDialog = document.getElementById("inscription-dialog");
  const registrationForm = document.getElementById("registration-form");
  const registrationSummary = document.getElementById("selected-formation");
  const registrationMessage = document.getElementById("registration-message");
  const editorDialog = document.getElementById("formation-editor-dialog");
  const editorForm = document.getElementById("formation-editor-form");
  const editorTitle = document.getElementById("formation-editor-title");
  let formations = loadFormations();
  let isAdmin = false;
  let selectedFormation = null;

  function renderCards() {
    grid.innerHTML = formations.map((formation) => `
      <article class="formation-card">
        <div class="formation-card-body">
          <span class="formation-place">${escapeFormationHtml(formation.place)}</span>
          <h3 class="formation-title">${escapeFormationHtml(formation.title)}</h3>
          <p class="formation-desc">${escapeFormationHtml(formation.description)}</p>
          <dl class="formation-meta">
            <div><dt>Date</dt><dd>${escapeFormationHtml(formation.date)}</dd></div>
            <div><dt>Horaire</dt><dd>${escapeFormationHtml(formation.time)}</dd></div>
          </dl>
        </div>
        <button type="button" class="primary-button formation-register" data-register="${escapeFormationHtml(formation.id)}">S'inscrire</button>
        ${isAdmin ? `
          <div class="formation-admin-actions">
            <button type="button" class="ghost-button" data-edit="${escapeFormationHtml(formation.id)}">Modifier</button>
            <button type="button" class="danger-button" data-remove="${escapeFormationHtml(formation.id)}">Retirer</button>
          </div>
        ` : ""}
      </article>
    `).join("");

    grid.querySelectorAll("[data-register]").forEach((button) => {
      button.addEventListener("click", () => openRegistration(button.dataset.register));
    });
    grid.querySelectorAll("[data-edit]").forEach((button) => {
      button.addEventListener("click", () => openEditor(button.dataset.edit));
    });
    grid.querySelectorAll("[data-remove]").forEach((button) => {
      button.addEventListener("click", () => removeFormation(button.dataset.remove));
    });
  }

  function openRegistration(id) {
    selectedFormation = formations.find((formation) => formation.id === id);
    if (!selectedFormation) return;
    registrationSummary.innerHTML = `
      <div class="summary-topic"><strong>${escapeFormationHtml(selectedFormation.title)}</strong></div>
      <div><strong>Date</strong>${escapeFormationHtml(selectedFormation.date)}</div>
      <div><strong>Horaire</strong>${escapeFormationHtml(selectedFormation.time)}</div>
      <div><strong>Lieu</strong>${escapeFormationHtml(selectedFormation.place)}</div>
    `;
    registrationForm.reset();
    registrationMessage.textContent = "";
    registrationDialog.showModal();
  }

  function openEditor(id = "") {
    const formation = formations.find((item) => item.id === id);
    editorForm.reset();
    editorForm.elements.id.value = formation?.id || "";
    editorForm.elements.title.value = formation?.title || "";
    editorForm.elements.place.value = formation?.place || "";
    editorForm.elements.date.value = formation?.date || "";
    editorForm.elements.time.value = formation?.time || "";
    editorForm.elements.description.value = formation?.description || "";
    editorTitle.textContent = formation ? "Modifier la formation" : "Ajouter une formation";
    editorDialog.showModal();
  }

  function removeFormation(id) {
    const formation = formations.find((item) => item.id === id);
    if (!formation || !window.confirm(`Retirer la formation « ${formation.title} » ?`)) return;
    formations = formations.filter((item) => item.id !== id);
    saveFormations();
    renderCards();
  }

  function saveFormations() {
    localStorage.setItem(FORMATIONS_STORAGE_KEY, JSON.stringify(formations));
  }

  adminLogin.addEventListener("click", () => {
    const password = window.prompt("Mot de passe administrateur");
    if (password === null) return;
    if (password !== ADMIN_PASSWORD) {
      window.alert("Mot de passe incorrect.");
      return;
    }
    isAdmin = true;
    adminLogin.hidden = true;
    adminToolbar.hidden = false;
    renderCards();
    document.getElementById("formations").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("admin-exit").addEventListener("click", () => {
    isAdmin = false;
    adminLogin.hidden = false;
    adminToolbar.hidden = true;
    renderCards();
  });

  document.getElementById("admin-add-formation").addEventListener("click", () => openEditor());

  document.getElementById("admin-export-formations").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(formations, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "formations.json";
    link.click();
    URL.revokeObjectURL(url);
  });

  editorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(editorForm).entries());
    const formation = {
      id: values.id || `formation-${Date.now()}`,
      title: values.title.trim(),
      place: values.place.trim(),
      date: values.date.trim(),
      time: values.time.trim(),
      description: values.description.trim()
    };
    const index = formations.findIndex((item) => item.id === formation.id);
    if (index >= 0) formations[index] = formation;
    else formations.push(formation);
    saveFormations();
    editorDialog.close();
    renderCards();
  });

  registrationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const registration = {
      ...Object.fromEntries(new FormData(registrationForm).entries()),
      formation: selectedFormation,
      createdAt: new Date().toISOString()
    };
    const registrations = JSON.parse(localStorage.getItem("enneagramme-inscriptions") || "[]");
    registrations.push(registration);
    localStorage.setItem("enneagramme-inscriptions", JSON.stringify(registrations));
    registrationMessage.textContent = "Merci, votre demande d'inscription a bien été enregistrée. Nous vous recontacterons prochainement.";
    registrationForm.reset();
  });

  document.querySelectorAll("dialog.modal").forEach((dialog) => {
    dialog.querySelectorAll("[data-close]").forEach((button) => {
      button.addEventListener("click", () => dialog.close());
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  renderCards();
});

function loadFormations() {
  try {
    const saved = JSON.parse(localStorage.getItem(FORMATIONS_STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    console.warn("Les formations enregistrées n'ont pas pu être chargées.", error);
  }
  return DEFAULT_HOMEPAGE_FORMATIONS.map((formation) => ({ ...formation }));
}

function escapeFormationHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
