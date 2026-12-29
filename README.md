# AlgoBob, par InfoClub

Cours, séries corrigées et devoirs d'informatique pour les élèves tunisiens de **2TI**, **3SI** et **4SI**, en français et en anglais.

*Computer science lessons, exercise sets with answer keys and practice exams for Tunisian 2TI, 3SI and 4SI students, in French and English.*

## Contenu

| Classe | Matière | Cours | Séries | Devoirs |
|---|---|---|---|---|
| 2TI | Informatique | 5 | 5 | 6 |
| 3SI | Algorithmique et programmation | 5 | 5 | 6 |
| 3SI | STI | 3 | 3 | 6 |
| 4SI | Algorithmique et programmation | 5 | 5 | 6 + bac blanc |
| 4SI | STI | 3 | 3 | 6 + bac blanc |

Chaque matière a un devoir de contrôle et un devoir de synthèse par trimestre.
Chaque série et chaque devoir a sa correction. Au total : 74 documents, 254 PDF.
Chaque chapitre a aussi son quiz de 6 questions, et chaque classe un quiz général (21 quiz de chapitre, 126 questions).
Les sujets sont originaux ; ce ne sont pas des épreuves officielles.

## Lancer le site

```bash
npm install
```

```bash
npm run dev
```

## Mettre le site en ligne

Dans le dépôt GitHub : **Settings > Pages > Source : GitHub Actions**. Chaque push sur `main` publie ensuite le site.

## Modifier ou ajouter un document

1. Modifier un fichier de `content/` (la syntaxe est expliquée dans `content/README.md`).
2. Tester le code des documents avec `npm run test:content` (demande Python avec numpy, PHP avec SQLite, et Node).
3. Régénérer les PDF avec `npm run pdf` (demande Playwright et Chromium), puis valider les fichiers de `public/pdf`.

Tous les documents s'affichent aussi en version web adaptée au téléphone. Elle est refaite à partir de `content/` à chaque `npm run dev` ou `npm run build`.

## Organisation

- `content/` : texte bilingue des documents
- `scripts/` : vérification du code et fabrication des PDF
- `public/pdf/` : PDF générés
- `src/` : site (React, TypeScript, Vite)

## Comptes

Le site marche sans compte : la progression reste alors dans le navigateur. Avec un compte (e-mail ou Google), elle est enregistrée dans Firebase et suit l'élève sur tous ses appareils.

- `src/firebase.ts` : connexion et enregistrement (chargé seulement si besoin)
- `src/account.ts`, `src/merge.ts` : fusion de la progression entre appareils
- `src/emailLink.ts` : liens reçus par e-mail (nouveau mot de passe). Dans Firebase, Authentication > Templates, « action URL » = `https://algobob.com/`
- `firestore.rules` : règles de sécurité, à recopier dans la console Firebase (Firestore > Rules) si elles changent. Chaque élève n'accède qu'à ses propres données.

Les valeurs de `src/firebase.ts` sont publiques par nature ; ne jamais ajouter de clé privée ou de compte de service au dépôt.

## Adresses

- Chaque page a une adresse en français (`/3si/tri/`) et en anglais (`/en/3si/sorting/`). Tout est dans `src/routes.ts` : le domaine (`SITE`), les mots des adresses, les titres et les descriptions.
- `npm run build` écrit un fichier HTML par page avec son texte, puis `sitemap.xml`, `robots.txt` et `404.html` (`scripts/prerender.mjs`).
- Les anciennes adresses (`/#/doc/3si-algo-c3`) sont redirigées. Ne change pas une adresse déjà en ligne : Google et les élèves la connaissent.
- Images de partage : `public/share/{fr,en}/<cours>.png`, des captures de 1200 × 630.
