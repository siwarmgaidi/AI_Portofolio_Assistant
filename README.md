# Portfolio Agent IA — style Ghibli 🌿

Un portfolio sous forme de chat : le recruteur pose des questions, une IA (via **Groq**)
répond uniquement à partir de `knowledge.md`. Décor animé inspiré des films Ghibli :
ciel, nuages qui dérivent, collines, fleurs qui ondulent, lucioles, et un petit esprit
de la forêt (mascotte originale) qui flotte et cligne des yeux. Mode clair (matin) et
mode sombre (crépuscule) automatiques.

## Structure
```
portfolio-agent/
├─ knowledge.md      → TES infos (le seul fichier de contenu à modifier)
├─ server.js         → backend Node.js qui appelle Groq (la clé reste secrète)
├─ package.json
├─ render.yaml       → config de déploiement Render
├─ .env.example      → modèle de configuration
├─ .gitignore
└─ public/           → le site (index.html, style.css, script.js)
```

## 1. Obtenir une clé Groq
1. Va sur https://console.groq.com/keys et crée une clé (gratuit).
2. Copie `.env.example` en `.env` et colle la clé dans `GROQ_API_KEY`.

## 2. Lancer en local
1. Installe Node.js 18+ (nodejs.org)
2. `npm install`
3. `npm start`
4. Ouvre http://localhost:3000

## 3. Personnaliser
- **Infos** : `knowledge.md`. Remplace les lignes `[Ajouter ...]` (email, LinkedIn, GitHub, CV).
  Tant qu'elles sont entre crochets, l'IA dit que l'info n'est pas disponible.
- **Nom / phrase d'accroche** : `public/index.html` (balises `<h1>` et `<p>` du `<header>`).
- **Boutons de suggestion** : `SUGGESTIONS` dans `public/script.js`.
- **Couleurs** : variables `:root` dans `public/style.css` (clair et sombre).
- **Modèle** : variable `MODEL` dans `.env` (défaut `openai/gpt-oss-20b`).
  Les noms de modèles Groq évoluent : vérifie la liste sur https://console.groq.com/docs/models
  (pour des réponses plus rapides : un modèle « instant » plus petit).

## 4. Mettre en ligne (Render, gratuit)
1. Crée un dépôt GitHub (sans `.env` : le `.gitignore` s'en occupe).
2. Pousse le projet :
   ```
   git init
   git add .
   git commit -m "portfolio"
   git branch -M main
   git remote add origin https://github.com/TON-PSEUDO/portfolio-agent.git
   git push -u origin main
   ```
3. Sur render.com : New + > Web Service > connecte ton dépôt.
4. Runtime Node, Build `npm install`, Start `npm start`, plan Free.
5. Dans Environment, ajoute `GROQ_API_KEY` = ta clé.
6. Deploy. Tu obtiens une URL `https://portfolio-agent-xxxx.onrender.com`.

Sur le plan gratuit, le site s'endort après ~15 min d'inactivité : le premier chargement
peut prendre 30-60 s. Ouvre le lien avant de l'envoyer à un recruteur.

## Sécurité et limites
- Le serveur limite : 20 messages/minute/IP, 12 messages d'historique, 1000 caractères/message,
  et 500 requêtes/jour au total (`DAILY_LIMIT` dans `.env`).
- Si la clé fuit (ex : poussée sur GitHub), supprime-la dans la console Groq et crée-en une nouvelle.
- Ne partage jamais ton fichier `.env`.
