# WI-13 — Notification de réponse Ollama

## Fonctionnalité

Après l’envoi d’une analyse, l’application affiche une notification du navigateur lorsque la réponse réelle d’Ollama a été reçue et enregistrée. La notification indique le titre de l’incident et n’inclut pas sa description ni d’autres détails.

## Fonctionnement technique

- La page demande l’autorisation à la première soumission du formulaire d’analyse, dans le contexte du clic de l’utilisateur.
- La notification utilise l’API native `Notification` du navigateur.
- Seules les réponses dont la source est `ollama` déclenchent une notification; une réponse de démonstration ou une erreur n’en déclenche pas.
- Si le navigateur ne prend pas en charge les notifications ou si l’autorisation est refusée, l’analyse reste disponible dans la page et l’historique.
- L’application doit être servie dans un contexte sécurisé; `localhost` est accepté par les navigateurs modernes.

## Démonstration et test

1. Démarrer l’application et Ollama, puis ouvrir la fiche d’un incident.
2. Autoriser les notifications dans le navigateur lorsqu’il le demande.
3. Soumettre une analyse et attendre la réponse d’Ollama; vérifier l’alerte « Réponse Ollama reçue ».
4. Lancer `npm test` pour vérifier la demande de permission, le contenu de la notification et l’absence de notification pour le mode de secours.
