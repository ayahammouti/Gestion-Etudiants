# EduGestion — Gestion des étudiants

Application web front-end de démonstration pour gérer les étudiants, les notes et les absences.

## Technologies utilisées
- HTML5 : structure des pages.
- CSS3 : mise en forme responsive.
- JavaScript : formulaires, recherche, ajout, modification et suppression.
- `localStorage` : sauvegarde locale des données dans le navigateur.
- Netlify : hébergement statique possible.

## Fonctionnalités
- Ajouter, rechercher, modifier et supprimer un étudiant.
- Vérifier l'unicité de l'adresse e-mail.
- Ajouter, modifier et supprimer une note (note sur 20 et coefficient).
- Calculer la moyenne générale pondérée.
- Ajouter, modifier et supprimer une absence.
- Mettre à jour les statistiques du tableau de bord.
- Connexion de démonstration avec deux profils.

## Lancer le projet
1. Télécharger ou extraire le dossier.
2. Ouvrir `index.html` dans un navigateur, ou utiliser l'extension Live Server de VS Code.
3. Ajouter d'abord un étudiant pour pouvoir saisir ses notes et ses absences.

## Comptes de démonstration
- Administrateur : `admin@edugestion.ma` / `admin123`
- Enseignant : `prof@edugestion.ma` / `prof123`

**Important :** l'authentification est uniquement une simulation front-end. Les mots de passe sont présents dans le JavaScript et ne doivent pas être utilisés pour protéger de vraies données. Une authentification réelle nécessite un backend et une base de données.

## Sauvegarde des données
Les données sont enregistrées dans le `localStorage` du navigateur utilisé. Elles ne sont pas automatiquement partagées entre plusieurs ordinateurs ou utilisateurs. Pour une utilisation multi-utilisateur, il faut connecter l'application à un serveur et à une base de données.

## Déploiement Netlify
1. Ouvrir Netlify et choisir **Add new site** puis **Deploy manually** (ou importer le dépôt GitHub).
2. Déposer le contenu du dossier du projet, avec `index.html`, `style.css` et `script.js` à la racine.
3. Aucun build command n'est nécessaire.
4. Le dossier de publication est `.`.
5. Après le déploiement, copier l'URL publique dans `LIENS_PROJET.txt`.

## Équipe
- Aya Hammouti
- Maryame Louazzani
- Khadija Kodad

Année universitaire : 2026–2027
