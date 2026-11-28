
# Changelog

Toutes les modifications notables de ce projet sont documentées dans ce fichier.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/),  
et ce projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

---

## [Non publié]

### Prévu
- Programme de culte nommés et datés (plusieurs programmes sauvegardés)
- Historique des chants récemment ouverts
- Ouverture automatique de la projection sur l'écran secondaire
- Choix de la police de projection parmi les polices embarquées
- Mode « bas d'écran » pour la diffusion en direct

---

## [1.0.0] — 2026-11-28

### Ajouté
- **Projection** : écran dédié, navigation clavier (`←` `→` `B` `R` `T` `F`), aperçu en direct, vignettes 16:9, taille de texte uniforme par chant
- **Arrière-plan** : couleurs prédéfinies, image ou vidéo importée, réglages d'assombrissement et de flou
- **Texte** : police (serif / sans / gras), couleur, ombre portée, majuscules
- **Chants** : recherche (numéro, titre, paroles), filtrage par recueil, création / modification / suppression
- **Import / Export** : `.json`, `.txt`, `.docx` (Word), avec aperçu avant confirmation
- **Programme** : constitution, réorganisation (monter / descendre / retirer), projection complète ou d'un seul chant
- **Splash screen** : logo animé, verset biblique aléatoire parmi 10, durée minimum 1,4 s
- **Zone À propos** : version, développeur, emails, bouton « Copier le diagnostic »
- **Zone Donation** : modal avec champs facultatifs (montant, pays, message) → email pré-rempli
- **Dialogue intégré** : remplace les `alert()` et `confirm()` du navigateur
- **Notifications toast** : messages discrets au lieu de popups
- **Mode hors ligne** : service worker v7, cache complet
- **PWA** : manifest avec icônes, installation sur l'écran d'accueil
- **Notification de mise à jour** : bannière « Nouvelle version disponible »
- **Accessibilité** : navigation clavier, respect de `prefers-reduced-motion`, contrastes conformes
- **Page 404** : personnalisée, thème sombre/clair, boutons de retour

### Technique
- JavaScript vanilla, aucune dépendance, aucun framework
- IndexedDB pour les chants personnels et médias
- localStorage pour les préférences et le programme
- Service Worker avec cache-first, filtre de protocole, message handler
- Screen Wake Lock API (mobile) pour empêcher la mise en veille

### Sécurité
- Aucune donnée envoyée sur un serveur
- Aucun analytics, aucun cookie de suivi, aucune publicité
- Le diagnostic copié ne contient aucune information personnelle

---

## Format des versions

- **MAJEUR** : changement incompatible avec les versions précédentes
- **MINEUR** : ajout de fonctionnalité rétrocompatible
- **CORRECTIF** : correction de bug rétrocompatible

---

## Types de changements

- **Ajouté** : nouvelle fonctionnalité
- **Modifié** : changement de comportement existant
- **Déprécié** : fonctionnalité bientôt retirée
- **Retiré** : fonctionnalité supprimée
- **Corrigé** : correction de bug
- **Sécurité** : correctif de sécurité
