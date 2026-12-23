# E-mail « nouveau mot de passe »

Petite fonction Vercel : elle crée le lien Firebase et envoie l'e-mail InfoClub avec Resend.

- **Root Directory** dans Vercel : `reset-api`
- Variables d'environnement :
  - `RESEND_API_KEY` : clé Resend (droit « Sending access »)
  - `FIREBASE_SERVICE_ACCOUNT` : contenu complet du fichier JSON (Firebase > Project settings > Service accounts)
  - `RESEND_FROM` : à ajouter avec un domaine, par exemple `InfoClub <noreply@exemple.com>`
  - `SITE_URL` : à ajouter si l'adresse du site change

Ces deux clés sont secrètes : jamais dans le dépôt, un message ou une capture d'écran.

Sans domaine vérifié, Resend n'écrit qu'à l'adresse de son propre compte. Pour les autres adresses, la fonction demande à Firebase d'envoyer son e-mail simple.
