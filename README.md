README.md — Prêt à copier-coller

```markdown
# Chants d'Espérance

Application PWA de projection des chants du culte — gratuite, hors ligne, sans publicité.

---

## Présentation

**Chants d'Espérance** est une application web progressive conçue pour les églises, chorales et responsables de louange. Elle permet de rechercher, organiser et projeter les paroles des chants pendant le culte, depuis un ordinateur, une tablette ou un téléphone, sans connexion Internet.

Aucune dépendance, aucun framework, aucun tracker. Vos données restent sur votre appareil.

---

## Fonctionnalités

### Projection
- Écran de projection dédié (fenêtre secondaire ou plein écran)
- Navigation clavier : `←` `→` pour changer de diapositive, `B` écran noir, `R` refrain, `T` titre, `F` plein écran
- Aperçu en direct (régie) et vignettes 16:9 dans le panneau de droite
- Taille de texte uniforme par chant
- Arrière-plan personnalisable : couleurs prédéfinies, image ou vidéo importée
- Réglages d'assombrissement et de flou d'arrière-plan
- Police, couleur, ombre portée et majuscules configurables

### Gestion des chants
- Recherche par numéro, titre ou paroles
- Filtrage par recueil
- Création, modification et suppression de chants personnels
- Import depuis un fichier `.json`, `.txt` ou `.docx`
- Export en `.json` pour sauvegarde ou transfert
- Stockage local (IndexedDB) — aucune donnée envoyée sur un serveur

### Programme de culte
- Constitution d'un programme de chants dans l'ordre souhaité
- Réorganisation par flèches (monter / descendre / retirer)
- Projection du programme complet ou d'un seul chant

### Expérience utilisateur
- Écran de lancement avec verset biblique aléatoire
- Interface sobre, mode sombre par défaut
- Dialogues intégrés, notifications discrètes
- Accessible au clavier, respect de `prefers-reduced-motion`

---

## Installation

### Utilisation directe

1. Ouvrez l'application dans votre navigateur :  
   `https://[votre-utilisateur].github.io/[nom-du-repo]/`

2. Sur mobile ou tablette, ajoutez-la à l'écran d'accueil :
   - **iOS (Safari)** : Partager → « Sur l'écran d'accueil »
   - **Android (Chrome)** : Menu → « Installer l'application »

3. L'application fonctionne ensuite hors ligne.

### Installation locale (développement)

```bash
git clone https://github.com/[votre-utilisateur]/[nom-du-repo].git
cd [nom-du-repo]
npx serve .
# ou
python3 -m http.server 8000
```

Ouvrez http://localhost:8000.

Le service worker (mode hors ligne) ne fonctionne qu'en HTTPS ou sur localhost. Ouvrir index.html en file:// désactive la PWA.

---

Guide d'utilisation

Projeter un chant

1. Sélectionnez un chant dans la liste de gauche.
2. Cliquez sur « Projeter ».
3. Le chant s'affiche en plein écran.

Utiliser un second écran

1. Branchez le vidéoprojecteur en mode « étendu » (pas « dupliqué »).
2. Cliquez sur « Ouvrir le projecteur » dans la barre de titre.
3. Faites glisser la fenêtre sur le second écran.
4. Cliquez sur « Plein écran » (ou F).
5. La régie reste sur l'écran principal — vous contrôlez, le public voit.

Créer un chant

1. Cliquez sur le bouton + à côté du titre « Chants ».
2. Remplissez le titre, le numéro (facultatif) et les paroles.
3. Séparez les couplets par une ligne vide.
4. Pour un refrain, commencez son bloc par Refrain:.
5. Enregistrez.

Exemple de format :

```
Premier couplet
ligne 2
ligne 3

Refrain:
ligne du refrain

Deuxième couplet
ligne 2
```

Importer des chants

1. Ouvrez Apparence → Importer.
2. Sélectionnez un fichier .json, .txt ou .docx.
3. Les chants sont détectés et un aperçu s'affiche avant confirmation.

Format texte recommandé :

```
# 12 Titre du chant
Premier couplet
ligne 2

Refrain:
ligne du refrain

# 13 Autre chant
...
```

Ou séparez les chants par une ligne ---.

---

Technologies

Technologie Usage
HTML5 / CSS3 Interface, mise en page responsive
JavaScript (vanilla) Aucune dépendance, aucun framework
IndexedDB Stockage local des chants et médias
localStorage Préférences et programme
Service Worker Mode hors ligne (PWA)
Web App Manifest Installation sur l'écran d'accueil
Screen Wake Lock API Empêche la mise en veille pendant la projection

Aucune bibliothèque externe. Aucun build. Aucun tracker.

---

Structure du projet

```
/
├── index.html          # Point d'entrée
├── app.css             # Styles (thème sombre par défaut)
├── app.js              # Logique applicative
├── songs.js            # Base de chants intégrée
├── manifest.json       # Manifest PWA
├── sw.js               # Service worker (cache hors ligne)
├── icon-192.png        # Icône PWA
└── icon-512.png        # Icône PWA haute résolution
```

---

Vie privée

· Aucune donnée envoyée sur un serveur.
· Chants personnels, préférences et médias importés restent sur votre appareil (IndexedDB + localStorage).
· Aucun analytics, aucun cookie de suivi, aucune publicité.
· Le bouton « Copier le diagnostic » ne transmet rien : il copie des informations techniques dans votre presse-papiers.

---

Navigateurs supportés

Navigateur Version minimale
Chrome / Edge 90+
Firefox 90+
Safari (macOS/iOS) 15+
Samsung Internet 15+

Le mode hors ligne nécessite HTTPS (fourni automatiquement par GitHub Pages).

---

Contribuer

Les contributions sont les bienvenues.

1. Ouvrez une issue pour discuter du changement.
2. Forkez le repo, créez une branche (git checkout -b ma-fonctionnalite).
3. Committez vos changements (git commit -m 'Ajout de ma fonctionnalité').
4. Poussez (git push origin ma-fonctionnalite).
5. Ouvrez une pull request.

Signaler un bug

Utilisez le bouton « Copier le diagnostic » dans l'application (Apparence → À propos) et collez le résultat dans votre issue.

---

Soutenir le projet

Cette application est gratuite, sans publicité, et développée bénévolement.

Si elle vous est utile et que vous souhaitez aider à couvrir l'hébergement et le temps de développement :

Écrivez à belinetegaud@hardwcorp.com
Je vous indiquerai le moyen le plus simple selon votre pays (virement, mobile money, transfert international).

Aucune fonctionnalité n'est réservée aux donateurs. Si vous ne pouvez pas donner, partager l'application à votre communauté aide tout autant.

---

Licence

Ce projet est distribué sous licence MIT.
Voir le fichier LICENSE pour plus de détails.

Les paroles des chants intégrés proviennent de recueils du domaine public ou sont utilisées avec autorisation. Les chants personnels que vous créez restent votre propriété.

---

Auteur

Tegaud Beline
belinetegaud@hardwcorp.com
belinetegaud@gmail.com

---

« Chantez à l'Éternel un cantique nouveau, car il a fait des prodiges. »
— Psaume 98:1

