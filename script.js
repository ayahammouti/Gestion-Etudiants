const STORAGE_KEYS = {
  students: "edugestion_etudiants",
  notes: "edugestion_notes",
  absences: "edugestion_absences",
  user: "edugestion_user"
};

function loadData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

let etudiants = loadData(STORAGE_KEYS.students);
let notes = loadData(STORAGE_KEYS.notes);
let absences = loadData(STORAGE_KEYS.absences);
let currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || "null");

const $ = id => document.getElementById(id);

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

function saveAll() {
  localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(etudiants));
  localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
  localStorage.setItem(STORAGE_KEYS.absences, JSON.stringify(absences));
}

function toast(message) {
  const box = $("toast");
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2600);
}

function emptyRow(cols, message) {
  return `<tr><td colspan="${cols}" class="empty-state">${message}</td></tr>`;
}

function studentById(id) {
  return etudiants.find(s => s.id === id);
}

function refreshStudentSelects() {
  const options = `<option value="">Choisir un étudiant</option>` +
    etudiants.map(s => `<option value="${s.id}">${escapeHTML(s.nom)}</option>`).join("");

  $("etudiantNote").innerHTML = options;
  $("nomAbsence").innerHTML = options;
}

function renderStudents() {
  const query = $("recherche").value.trim().toLowerCase();

  const filtered = etudiants.filter(s =>
    [s.nom, s.email, s.filiere, s.niveau].some(v =>
      String(v).toLowerCase().includes(query)
    )
  );

  $("listeEtudiants").innerHTML = filtered.length ? filtered.map(s => `
    <tr>
      <td><span class="student-name">${escapeHTML(s.nom)}</span></td>
      <td>${escapeHTML(s.email)}</td>
      <td><span class="pill">${escapeHTML(s.filiere)}</span></td>
      <td>${escapeHTML(s.niveau)}</td>
      <td class="action-cell">
        <button class="btn btn-light btn-small" data-action="edit-student" data-id="${s.id}">Modifier</button>
        <button class="btn btn-danger btn-small" data-action="delete-student" data-id="${s.id}">Supprimer</button>
      </td>
    </tr>`).join("") : emptyRow(5, query ? "Aucun résultat pour cette recherche." : "Aucun étudiant enregistré pour le moment.");
}

function renderNotes() {
  $("listeNotes").innerHTML = notes.length ? notes.map(n => {
    const student = studentById(n.studentId);

    return `<tr>
      <td>${escapeHTML(student ? student.nom : "Étudiant supprimé")}</td>
      <td>${escapeHTML(n.matiere)}</td>
      <td><span class="pill">${escapeHTML(n.note)}/20</span></td>
      <td>${escapeHTML(n.coefficient)}</td>
      <td>${escapeHTML(n.date)}</td>
      <td class="action-cell">
        <button class="btn btn-light btn-small" data-action="edit-note" data-id="${n.id}">Modifier</button>
        <button class="btn btn-danger btn-small" data-action="delete-note" data-id="${n.id}">Supprimer</button>
      </td>
    </tr>`;
  }).join("") : emptyRow(6, "Aucune note enregistrée.");
}

function renderAbsences() {
  $("listeAbsences").innerHTML = absences.length ? absences.map(a => {
    const student = studentById(a.studentId);

    return `<tr>
      <td>${escapeHTML(student ? student.nom : "Étudiant supprimé")}</td>
      <td>${escapeHTML(a.matiere)}</td>
      <td>${escapeHTML(a.date)}</td>
      <td>${escapeHTML(a.remarque || "—")}</td>
      <td class="action-cell">
        <button class="btn btn-light btn-small" data-action="edit-absence" data-id="${a.id}">Modifier</button>
        <button class="btn btn-danger btn-small" data-action="delete-absence" data-id="${a.id}">Supprimer</button>
      </td>
    </tr>`;
  }).join("") : emptyRow(5, "Aucune absence enregistrée.");
}

function renderStats() {
  $("statStudents").textContent = etudiants.length;
  $("statNotes").textContent = notes.length;
  $("statAbsences").textContent = absences.length;
  $("heroStudents").textContent = etudiants.length;
  $("heroNotes").textContent = notes.length;
  $("heroAbsences").textContent = absences.length;

  if (!notes.length) {
    $("statAverage").textContent = "—";
  } else {
    const totalCoef = notes.reduce((sum, n) =>
      sum + Number(n.coefficient), 0
    );

    const average = notes.reduce((sum, n) =>
      sum + Number(n.note) * Number(n.coefficient), 0
    ) / totalCoef;

    $("statAverage").textContent =
      Number.isFinite(average) ? average.toFixed(2) : "—";
  }
}

function renderAll() {
  refreshStudentSelects();
  renderStudents();
  renderNotes();
  renderAbsences();
  renderStats();
  renderUser();
}

// GESTION DES ETUDIANTS

function resetStudentForm() {
  $("studentForm").reset();
  $("studentId").value = "";
  $("studentSubmit").textContent = "Ajouter l'étudiant";
  $("studentCancel").hidden = true;
}

$("studentForm").addEventListener("submit", event => {
  event.preventDefault();

  const id = $("studentId").value;

  const student = {
    id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    nom: $("nom").value.trim(),
    email: $("email").value.trim(),
    filiere: $("filiere").value.trim(),
    niveau: $("niveau").value.trim()
  };

  // Validation des champs obligatoires

  if (!student.nom || !student.email || !student.filiere || !student.niveau) {
    toast("Veuillez remplir tous les champs.");
    return;
  }

  if (etudiants.some(s =>
    s.email.toLowerCase() === student.email.toLowerCase() &&
    s.id !== id
  )) {
    toast("Cette adresse e-mail est déjà utilisée.");
    return;
  }

  if (id) {
    etudiants = etudiants.map(s => s.id === id ? student : s);
    toast("Les informations de l'étudiant ont été modifiées.");
  } else {
    etudiants.push(student);
    toast("Étudiant ajouté avec succès.");
  }

  saveAll();
  resetStudentForm();
  renderAll();
});

$("studentCancel").addEventListener("click", resetStudentForm);
$("recherche").addEventListener("input", renderStudents);

// GESTION DES NOTES

function resetNoteForm() {
  $("noteForm").reset();
  $("noteId").value = "";
  $("coefficient").value = "1";
  $("noteSubmit").textContent = "Ajouter la note";
  $("noteCancel").hidden = true;
}

$("noteForm").addEventListener("submit", event => {
  event.preventDefault();

  const id = $("noteId").value;
  const studentId = $("etudiantNote").value;
  const noteValue = Number($("note").value);
  const coefficient = Number($("coefficient").value);

  if (!studentById(studentId)) {
    return toast("Veuillez choisir un étudiant.");
  }

  // Validation de la note et du coefficient

  if (
    !$("note").value.trim() ||
    !Number.isFinite(noteValue) ||
    !Number.isFinite(coefficient) ||
    noteValue < 0 ||
    noteValue > 20 ||
    coefficient < 1
  ) {
    return toast("La note doit être entre 0 et 20 et le coefficient supérieur ou égal à 1.");
  }

  if (!$("matiere").value.trim() || !$("dateNote").value) {
    return toast("Veuillez renseigner la matière et la date.");
  }

  const item = {
    id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    studentId,
    matiere: $("matiere").value.trim(),
    note: noteValue,
    coefficient,
    date: $("dateNote").value
  };

  if (id) {
    notes = notes.map(n => n.id === id ? item : n);
    toast("Note modifiée avec succès.");
  } else {
    notes.push(item);
    toast("Note ajoutée avec succès.");
  }

  saveAll();
  resetNoteForm();
  renderAll();
});

$("noteCancel").addEventListener("click", resetNoteForm);

// GESTION DES ABSENCES

function resetAbsenceForm() {
  $("absenceForm").reset();
  $("absenceId").value = "";
  $("absenceSubmit").textContent = "Enregistrer l'absence";
  $("absenceCancel").hidden = true;
}

$("absenceForm").addEventListener("submit", event => {
  event.preventDefault();

  const id = $("absenceId").value;
  const studentId = $("nomAbsence").value;

  if (!studentById(studentId)) {
    return toast("Veuillez choisir un étudiant.");
  }

  const item = {
    id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    studentId,
    matiere: $("matiereAbsence").value.trim(),
    date: $("dateAbsence").value,
    remarque: $("remarque").value.trim()
  };

  // Validation des informations de l'absence

  if (!item.matiere || !item.date) {
    return toast("Veuillez renseigner la matière et la date.");
  }

  // Vérification des absences en double

  if (absences.some(a =>
    a.studentId === studentId &&
    a.matiere.toLowerCase() === item.matiere.toLowerCase() &&
    a.date === item.date &&
    a.id !== id
  )) {
    return toast("Cette absence est déjà enregistrée.");
  }

  if (id) {
    absences = absences.map(a => a.id === id ? item : a);
    toast("Absence modifiée avec succès.");
  } else {
    absences.push(item);
    toast("Absence enregistrée avec succès.");
  }

  saveAll();
  resetAbsenceForm();
  renderAll();
});

$("absenceCancel").addEventListener("click", resetAbsenceForm);

// MODIFICATION ET SUPPRESSION

document.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const { action, id } = button.dataset;

  if (action === "edit-student") {
    const s = etudiants.find(x => x.id === id);

    if (!s) return;

    $("studentId").value = s.id;
    $("nom").value = s.nom;
    $("email").value = s.email;
    $("filiere").value = s.filiere;
    $("niveau").value = s.niveau;

    $("studentSubmit").textContent = "Enregistrer les modifications";
    $("studentCancel").hidden = false;
    $("etudiants").scrollIntoView({ behavior: "smooth" });
  }

  if (action === "delete-student" &&
      confirm("Supprimer cet étudiant et ses notes/absences associées ?")) {

    etudiants = etudiants.filter(s => s.id !== id);
    notes = notes.filter(n => n.studentId !== id);
    absences = absences.filter(a => a.studentId !== id);

    resetStudentForm();
    resetNoteForm();
    resetAbsenceForm();
    saveAll();
    renderAll();
    toast("Étudiant et données associées supprimés.");
  }

  if (action === "edit-note") {
    const n = notes.find(x => x.id === id);

    if (!n) return;

    $("noteId").value = n.id;
    $("etudiantNote").value = n.studentId;
    $("matiere").value = n.matiere;
    $("note").value = n.note;
    $("coefficient").value = n.coefficient;
    $("dateNote").value = n.date;

    $("noteSubmit").textContent = "Enregistrer la modification";
    $("noteCancel").hidden = false;
    $("notes").scrollIntoView({ behavior: "smooth" });
  }

  if (action === "delete-note" && confirm("Supprimer cette note ?")) {
    notes = notes.filter(n => n.id !== id);

    resetNoteForm();
    saveAll();
    renderAll();
    toast("Note supprimée.");
  }

  if (action === "edit-absence") {
    const a = absences.find(x => x.id === id);

    if (!a) return;

    $("absenceId").value = a.id;
    $("nomAbsence").value = a.studentId;
    $("matiereAbsence").value = a.matiere;
    $("dateAbsence").value = a.date;
    $("remarque").value = a.remarque || "";

    $("absenceSubmit").textContent = "Enregistrer la modification";
    $("absenceCancel").hidden = false;
    $("absences").scrollIntoView({ behavior: "smooth" });
  }

  if (action === "delete-absence" && confirm("Supprimer cette absence ?")) {

    absences = absences.filter(a => a.id !== id);

    resetAbsenceForm();
    saveAll();
    renderAll();
    toast("Absence supprimée.");
  }
});

// AUTHENTIFICATION DE DEMONSTRATION

const demoAccounts = {
  "admin@edugestion.ma": {
    password: "admin123",
    role: "Administrateur"
  },
  "prof@edugestion.ma": {
    password: "prof123",
    role: "Enseignant"
  }
};

function renderUser() {
  $("userStatus").textContent = currentUser
    ? `${currentUser.email} · ${currentUser.role}`
    : "Mode démonstration";

  $("logoutButton").hidden = !currentUser;
}

$("loginForm").addEventListener("submit", event => {
  event.preventDefault();

  const email = $("loginEmail").value.trim().toLowerCase();
  const password = $("loginPassword").value;
  const account = demoAccounts[email];

  if (!account || account.password !== password) {
    $("loginMessage").textContent =
      "Identifiants incorrects. Utilisez l'un des comptes de démonstration.";

    $("loginMessage").style.color = "#b42318";
    return;
  }

  currentUser = {
    email,
    role: account.role
  };

  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));

  $("loginMessage").textContent = `Connexion réussie : ${account.role}.`;
  $("loginMessage").style.color = "#16875d";

  renderUser();
  toast("Connexion réussie.");
});

$("logoutButton").addEventListener("click", () => {
  currentUser = null;

  localStorage.removeItem(STORAGE_KEYS.user);

  $("loginForm").reset();

  $("loginMessage").textContent =
    "Vous êtes déconnecté. Les données du projet restent enregistrées sur cet appareil.";

  $("loginMessage").style.color = "";

  renderUser();
  toast("Déconnexion effectuée.");
});

// NAVIGATION

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item =>
      item.classList.remove("active")
    );

    link.classList.add("active");
  });
});

renderAll();
