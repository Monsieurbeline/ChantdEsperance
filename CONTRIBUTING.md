
# Contribuer à Chants d'Espérance

Merci de votre intérêt pour ce projet !

## Signaler un bug

1. Vérifiez que le bug n'est pas déjà signalé dans les [issues](../../issues).
2. Ouvrez une nouvelle issue avec :
   - Une description claire du problème
   - Les étapes pour le reproduire
   - Le résultat attendu vs observé
   - Le **diagnostic** copié depuis l'application (Apparence → À propos → « Copier le diagnostic »)

## Proposer une amélioration

Ouvrez une issue avec le label `enhancement` en expliquant :
- Le besoin (quel problème ça résout)
- La solution proposée
- Les alternatives envisagées

## Soumettre du code

1. Forkez le repo.
2. Créez une branche : `git checkout -b ma-fonctionnalite`
3. Respectez le style existant (vanilla JS, pas de framework).
4. Testez sur **Chrome**, **Firefox** et **Safari** si possible.
5. Ouvrez une pull request en décrivant le changement.

## Style de code

- JavaScript vanilla, pas de dépendance ajoutée sans discussion préalable.
- 2 espaces d'indentation.
- Commentaires en français.
- Pas de `alert()` ni `confirm()` — utilisez `Dlg` ou `toast()`.
- Testez le mode mobile (`prefers-reduced-motion` inclus).

Merci ! 🙏
