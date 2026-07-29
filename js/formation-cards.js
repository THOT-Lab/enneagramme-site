const homepageFormations = {
  "formation-1": {
    title: "Découvrir les 9 ennéatypes",
    place: "Paris",
    date: "15 juin 2026",
    time: "09h30 - 17h30"
  },
  "formation-2": {
    title: "Blessures profondes et mécanismes de défense",
    place: "Lyon",
    date: "28 juin 2026",
    time: "09h30 - 17h30"
  },
  "formation-3": {
    title: "Ennéagramme et relations humaines",
    place: "En ligne",
    date: "12 juillet 2026",
    time: "09h30 - 17h30"
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const dialog = document.getElementById("inscription-dialog");
  const form = document.getElementById("registration-form");
  const summary = document.getElementById("selected-formation");
  const message = document.getElementById("registration-message");
  let selectedFormation = null;

  document.querySelectorAll("[data-register]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedFormation = homepageFormations[button.dataset.register];
      if (!selectedFormation) return;

      summary.innerHTML = `
        <div class="summary-topic"><strong>${escapeFormationHtml(selectedFormation.title)}</strong></div>
        <div><strong>Date</strong>${escapeFormationHtml(selectedFormation.date)}</div>
        <div><strong>Horaire</strong>${escapeFormationHtml(selectedFormation.time)}</div>
        <div><strong>Lieu</strong>${escapeFormationHtml(selectedFormation.place)}</div>
      `;
      form.reset();
      message.textContent = "";
      dialog.showModal();
    });
  });

  dialog.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => dialog.close());
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const registration = {
      ...Object.fromEntries(new FormData(form).entries()),
      formation: selectedFormation,
      createdAt: new Date().toISOString()
    };
    const registrations = JSON.parse(localStorage.getItem("enneagramme-inscriptions") || "[]");
    registrations.push(registration);
    localStorage.setItem("enneagramme-inscriptions", JSON.stringify(registrations));
    message.textContent = "Merci, votre demande d'inscription a bien été enregistrée. Nous vous recontacterons prochainement.";
    form.reset();
  });
});

function escapeFormationHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
