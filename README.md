# Focus — App de productivité

PWA installable avec synchronisation Google Drive.

## Installation rapide

1. Hébergez les fichiers sur un serveur HTTPS (GitHub Pages, Netlify, Vercel, etc.)
2. Configurez votre Client ID Google OAuth (voir ci-dessous)
3. Ouvrez l'URL sur votre téléphone → installez via « Ajouter à l'écran d'accueil »

## Configurer Google Drive Sync

### 1. Créer un projet Google Cloud

1. Allez sur [console.cloud.google.com](https://console.cloud.google.com)
2. Créez un nouveau projet (ex : *Focus App*)
3. Activez l'**API Google Drive** :
   - APIs & Services → Bibliothèque → cherchez « Google Drive API » → Activer

### 2. Créer un Client ID OAuth 2.0

1. APIs & Services → Identifiants → **Créer des identifiants** → ID client OAuth
2. Type d'application : **Application Web**
3. Nom : `Focus PWA`
4. **Origines JavaScript autorisées** : ajoutez l'URL de votre hébergement
   - ex : `https://mon-username.github.io`
   - Pour les tests locaux : `http://localhost:8080`
5. Cliquez **Créer** → copiez l'**ID client** (format `xxxxx.apps.googleusercontent.com`)

### 3. Configurer l'écran de consentement OAuth

1. APIs & Services → Écran de consentement OAuth
2. Type : **Externe** (ou Interne si Google Workspace)
3. Remplissez les champs obligatoires (nom, email)
4. Ajoutez le scope : `https://www.googleapis.com/auth/drive.appdata`
5. Ajoutez votre email en utilisateur test (si mode test)

### 4. Entrer le Client ID dans l'app

1. Ouvrez l'app → Settings (⚙️) → section **Google Drive**
2. Collez votre Client ID dans le champ prévu
3. Cliquez **Connecter Drive** → autorisez l'accès

### Données stockées

Les données sont stockées dans le dossier `appDataFolder` de Drive (invisible dans votre Drive normal, accessible uniquement par cette app). Un seul fichier `focus_app_data.json` contient toutes vos données.

## Déployer sur GitHub Pages

```bash
git add .
git commit -m "Initial deploy"
git push origin main
```

Activez GitHub Pages dans les paramètres du dépôt → branche `main`, dossier racine.

> **Important** : L'app doit être servie en HTTPS pour que le Service Worker et l'API Google fonctionnent. `file://` ne fonctionne pas.

## Structure des fichiers

```
index.html      App complète (HTML + CSS + JS)
manifest.json   Manifeste PWA
sw.js           Service Worker (cache offline)
icon.svg        Icône de l'app
icon-192.png    Icône PNG 192×192 (générez depuis icon.svg)
icon-512.png    Icône PNG 512×512 (générez depuis icon.svg)
```

### Générer les icônes PNG

Ouvrez une console navigateur sur la page et exécutez :

```javascript
// Génère icon-192.png et icon-512.png depuis icon.svg
['192','512'].forEach(size => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = c.height = +size;
    c.getContext('2d').drawImage(img, 0, 0, +size, +size);
    const a = document.createElement('a');
    a.download = `icon-${size}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  };
  img.src = 'icon.svg';
});
```

Placez les fichiers téléchargés à la racine du projet.
