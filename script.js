
let etudiants = JSON.parse(localStorage.getItem("etudiants")) || [];

let section = document.getElementById("etudiants");

section.innerHTML = `
    <h2>Gestion des étudiants</h2>

    <input type="text" id="nom" placeholder="Nom et prénom">
    <input type="email" id="email" placeholder="Adresse e-mail">
    <input type="text" id="filiere" placeholder="Filière">
    <input type="text" id="niveau" placeholder="Niveau d'étude">

    <button onclick="ajouterEtudiant()">Ajouter</button>

    <h3>Liste des étudiants</h3>

    <input type="text" id="recherche"
           placeholder="Rechercher un étudiant"
           oninput="afficherEtudiants()">

    <div id="listeEtudiants"></div>
`;

function enregistrer() {
    localStorage.setItem("etudiants", JSON.stringify(etudiants));
}

function ajouterEtudiant() {
    let nom = document.getElementById("nom").value;
    let email = document.getElementById("email").value;
    let filiere = document.getElementById("filiere").value;
    let niveau = document.getElementById("niveau").value;

    if (nom.trim() === "" || email.trim() === "" ||
        filiere.trim() === "" || niveau.trim() === "") {
        alert("Veuillez remplir tous les champs !");
        return;
    }

    let etudiant = {
        nom: nom,
        email: email,
        filiere: filiere,
        niveau: niveau
    };

    etudiants.push(etudiant);
    enregistrer();
    afficherEtudiants();

    document.getElementById("nom").value = "";
    document.getElementById("email").value = "";
    document.getElementById("filiere").value = "";
    document.getElementById("niveau").value = "";
}

function afficherEtudiants() {
    let liste = document.getElementById("listeEtudiants");
    let recherche = document.getElementById("recherche").value.toLowerCase();

    liste.innerHTML = "";

    etudiants.forEach(function(etudiant, index) {
        if (etudiant.nom.toLowerCase().includes(recherche)) {
            let bloc = document.createElement("div");
            let texte = document.createElement("p");

            texte.textContent = etudiant.nom + " | " +
                etudiant.email + " | " +
                etudiant.filiere + " | " +
                etudiant.niveau;

            bloc.appendChild(texte);

            let modifier = document.createElement("button");
            modifier.textContent = "Modifier";
            modifier.onclick = () => modifierEtudiant(index);

            let supprimer = document.createElement("button");
            supprimer.textContent = "Supprimer";
            supprimer.onclick = () => supprimerEtudiant(index);

            bloc.appendChild(modifier);
            bloc.appendChild(supprimer);
            bloc.appendChild(document.createElement("hr"));

            liste.appendChild(bloc);
        }
    });
}

function supprimerEtudiant(index) {
    if (confirm("Voulez-vous supprimer cet étudiant ?")) {
        etudiants.splice(index, 1);
        enregistrer();
        afficherEtudiants();
    }
}

function modifierEtudiant(index) {
    let etudiant = etudiants[index];

    let nom = prompt("Nom et prénom :", etudiant.nom);
    let email = prompt("Email :", etudiant.email);
    let filiere = prompt("Filière :", etudiant.filiere);
    let niveau = prompt("Niveau :", etudiant.niveau);

    if (nom && email && filiere && niveau) {
        etudiants[index] = { nom, email, filiere, niveau };
        enregistrer();
        afficherEtudiants();
    }
}

afficherEtudiants();


let notes = JSON.parse(localStorage.getItem("notes")) || [];

document.getElementById("notes").innerHTML = `
    <h2>Gestion des notes</h2>

    <input type="text" id="etudiantNote"
           placeholder="Nom de l'étudiant">

    <input type="text" id="matiere"
           placeholder="Matière">

    <input type="number" id="note"
           placeholder="Note sur 20" min="0" max="20">

    <input type="number" id="coefficient"
           placeholder="Coefficient" min="1">

    <label>Date de l'évaluation :</label>
    <input type="date" id="dateNote">

    <button onclick="ajouterNote()">Ajouter la note</button>

    <h3>Liste des notes</h3>
    <div id="listeNotes"></div>
`;

function ajouterNote() {
    let etudiant = document.getElementById("etudiantNote").value.trim();
    let matiere = document.getElementById("matiere").value.trim();
    let note = document.getElementById("note").value;
    let coefficient = document.getElementById("coefficient").value;
    let date = document.getElementById("dateNote").value;

    if (!etudiant || !matiere || note === "" ||
        !coefficient || !date) {
        alert("Veuillez remplir tous les champs !");
        return;
    }

    if (Number(note) < 0 || Number(note) > 20 ||
        Number(coefficient) <= 0) {
        alert("Note ou coefficient invalide !");
        return;
    }

    if (!etudiants.some(e => e.nom.toLowerCase() === etudiant.toLowerCase())) {
        alert("Cet étudiant n'existe pas !");
        return;
    }

    notes.push({
        etudiant,
        matiere,
        note,
        coefficient,
        date
    });

    localStorage.setItem("notes", JSON.stringify(notes));
    afficherNotes();
}

function afficherNotes() {
    let liste = document.getElementById("listeNotes");
    liste.innerHTML = "";

    notes.forEach(function(n, index) {
        let bloc = document.createElement("div");

        let p = document.createElement("p");
        p.textContent = n.etudiant + " | " +
            n.matiere + " | " + n.note + "/20" +
            " | Coefficient : " + n.coefficient +
            " | " + n.date;

        bloc.appendChild(p);

        let bouton = document.createElement("button");
        bouton.textContent = "Supprimer";
        bouton.onclick = function() {
            supprimerNote(index);
        };

        bloc.appendChild(bouton);
        bloc.appendChild(document.createElement("hr"));
        liste.appendChild(bloc);
    });
}

function supprimerNote(index) {
    if (confirm("Supprimer cette note ?")) {
        notes.splice(index, 1);
        localStorage.setItem("notes", JSON.stringify(notes));
        afficherNotes();
    }
}

afficherNotes();




let absences = JSON.parse(localStorage.getItem("absences")) || [];

let indexAbsenceEnCours = -1;

document.getElementById("absences").innerHTML = `
    <h2>Gestion des absences</h2>

    <input type="text" id="nomAbsence"
           placeholder="Nom de l'étudiant">

    <input type="text" id="matiereAbsence"
           placeholder="Matière concernée">

    <label>Date de l'absence :</label>
    <input type="date" id="dateAbsence">

    <input type="text" id="remarque"
           placeholder="Remarque éventuelle">

    <button id="btnAbsence" onclick="ajouterAbsence()">
        Enregistrer l'absence
    </button>

    <button id="btnAnnuler" onclick="annulerModification()"
            style="display:none;">
        Annuler
    </button>

    <h3>Historique des absences</h3>

    <div id="listeAbsences"></div>
`;

function enregistrerAbsences() {
    localStorage.setItem("absences", JSON.stringify(absences));
}

function ajouterAbsence() {

    let nom = document.getElementById("nomAbsence").value.trim();
    let matiere = document.getElementById("matiereAbsence").value.trim();
    let date = document.getElementById("dateAbsence").value;
    let remarque = document.getElementById("remarque").value.trim();

    if (!nom || !matiere || !date) {
        alert("Veuillez remplir les champs obligatoires !");
        return;
    }

    let existe = etudiants.some(function(e) {
        return e.nom.toLowerCase() === nom.toLowerCase();
    });

    if (!existe) {
        alert("Cet étudiant n'existe pas !");
        return;
    }

    let absence = { nom, matiere, date, remarque };

    if (indexAbsenceEnCours === -1) {
        absences.push(absence);
        alert("Absence enregistrée avec succès !");
    } else {
        absences[indexAbsenceEnCours] = absence;
        alert("Absence modifiée avec succès !");
    }

    enregistrerAbsences();
    afficherAbsences();
    viderFormulaire();
}

function afficherAbsences() {

    let liste = document.getElementById("listeAbsences");
    liste.innerHTML = "";

    absences.forEach(function(a, index) {

        let bloc = document.createElement("div");
        let p = document.createElement("p");

        p.textContent = a.nom + " | " + a.matiere +
            " | " + a.date + " | " + a.remarque;

        bloc.appendChild(p);

        let modifier = document.createElement("button");
        modifier.textContent = "Modifier";

        modifier.onclick = function() {
            modifierAbsence(index);
        };

        bloc.appendChild(modifier);

        let supprimer = document.createElement("button");
        supprimer.textContent = "Supprimer";

        supprimer.onclick = function() {
            supprimerAbsence(index);
        };

        bloc.appendChild(supprimer);
        bloc.appendChild(document.createElement("hr"));

        liste.appendChild(bloc);
    });
}

function modifierAbsence(index) {

    let a = absences[index];

    document.getElementById("nomAbsence").value = a.nom;
    document.getElementById("matiereAbsence").value = a.matiere;
    document.getElementById("dateAbsence").value = a.date;
    document.getElementById("remarque").value = a.remarque;

    indexAbsenceEnCours = index;

    document.getElementById("btnAbsence").textContent =
        "Enregistrer la modification";

    document.getElementById("btnAnnuler").style.display =
        "inline-block";

    document.getElementById("absences").scrollIntoView({
        behavior: "smooth"
    });
}

function supprimerAbsence(index) {

    if (confirm("Voulez-vous supprimer cette absence ?")) {

        absences.splice(index, 1);

        enregistrerAbsences();
        afficherAbsences();

        if (indexAbsenceEnCours === index) {
            viderFormulaire();
        }

        alert("Absence supprimée avec succès !");
    }
}

function viderFormulaire() {

    document.getElementById("nomAbsence").value = "";
    document.getElementById("matiereAbsence").value = "";
    document.getElementById("dateAbsence").value = "";
    document.getElementById("remarque").value = "";

    indexAbsenceEnCours = -1;

    document.getElementById("btnAbsence").textContent =
        "Enregistrer l'absence";

    document.getElementById("btnAnnuler").style.display =
        "none";
}

function annulerModification() {
    viderFormulaire();
}

afficherAbsences();

