# Choix du service IA

## Décision

Le projet utilise **Ollama en local** pour l’intégration IA du TP.

Ollama est compatible avec les exigences du TP :

- aucune clé API ni carte bancaire n’est requise pour l’exécution locale ;
- le modèle tourne sur la machine de développement ;
- les données envoyées restent locales lorsque Ollama est utilisé sans son service cloud ;
- l’API HTTP locale peut être appelée depuis le serveur Node.js ;
- l’API `/api/chat` permet de demander une sortie `json` ou conforme à un schéma JSON ;
- les licences et tarifs peuvent être vérifiés avant toute démonstration.

## Modèle retenu

Le modèle par défaut prévu pour le développement est `llama3.2:3b`. Cette valeur reste modifiable avec `OLLAMA_MODEL`.

L’intégration doit être configurée avec :

```dotenv
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2:3b
```

Ces valeurs sont enregistrées dans `.env.example` sans secret.


## Intégration prévue

Le serveur Node.js appellera `POST /api/chat` sur `OLLAMA_BASE_URL`. La demande utilisera `stream: false` et un format structuré afin de recevoir :

- une catégorie suggérée ;
- une priorité suggérée ;
- trois causes possibles ;
- trois vérifications recommandées ;
- une justification courte.

Une réponse de démonstration enregistrée restera disponible uniquement en cas d’indisponibilité d’Ollama; elle ne remplacera pas les appels réels.

## Vérifications officielles

Consultées le 10 décembre 2026 :

- Ollama : [Documentation de téléchargement et d’exécution locale](https://ollama.com/download)
- Ollama : [API `/api/chat`](https://docs.ollama.com/api/chat)
- Ollama : [Sorties structurées JSON](https://docs.ollama.com/capabilities/structured-outputs)
- Gemini : [Tarification Gemini Developer API](https://ai.google.dev/gemini-api/docs/pricing)
- Groq : [Limites de débit](https://console.groq.com/docs/rate-limits)
- GitHub : [Utilisation et facturation de GitHub Models](https://docs.github.com/en/billing/concepts/product-billing/github-models)
