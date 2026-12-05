# Configuration Cloudinary pour Nupsia

## Pourquoi Cloudinary ?

Les images uploadées sont maintenant stockées sur **Cloudinary** au lieu du système de fichiers local. Cela permet :
- ✅ Les images sont visibles par **tous les utilisateurs** sur tous les appareils
- ✅ Fonctionne en **production** (Vercel, Netlify, etc.)
- ✅ CDN rapide pour charger les images
- ✅ **Gratuit** jusqu'à 25 GB de stockage

## Étapes de configuration

### 1. Créer un compte Cloudinary (GRATUIT)

1. Allez sur https://cloudinary.com/users/register_free
2. Inscrivez-vous avec votre email
3. Validez votre compte

### 2. Récupérer vos identifiants

Une fois connecté au Dashboard Cloudinary :
1. Cliquez sur **"Dashboard"** dans le menu
2. Vous verrez ces 3 informations :
   - **Cloud Name** (ex: `dxyz123abc`)
   - **API Key** (ex: `123456789012345`)
   - **API Secret** (ex: `abcdefghijklmnopqrstuvwxyz123`)

### 3. Créer le fichier `.env`

Dans le dossier racine du projet, créez un fichier `.env` :

```env
VITE_CLOUDINARY_CLOUD_NAME=votre_cloud_name
CLOUDINARY_API_KEY=votre_api_key
CLOUDINARY_API_SECRET=votre_api_secret
```

**Remplacez** les valeurs par celles de votre Dashboard Cloudinary.

### 4. Configurer en production

#### Sur Vercel :
1. Allez dans **Settings → Environment Variables**
2. Ajoutez ces 3 variables :
   - `VITE_CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

#### Sur Netlify :
1. Allez dans **Site settings → Environment variables**
2. Ajoutez les 3 mêmes variables

#### Sur Lovable :
1. Allez dans **Settings → Secrets**
2. Ajoutez les 3 variables

### 5. Redémarrer le serveur

```bash
npm run dev
```

## Comment ça fonctionne

1. **Upload** : Quand vous uploadez une image dans l'admin, elle est envoyée à Cloudinary
2. **Stockage** : Cloudinary stocke l'image et retourne une URL publique
3. **Affichage** : L'URL est sauvegardée et utilisée pour afficher l'image partout

## URLs des images

Les images sont accessibles via :
```
https://res.cloudinary.com/VOTRE_CLOUD_NAME/image/upload/nupsia-media/heroCouple
https://res.cloudinary.com/VOTRE_CLOUD_NAME/image/upload/nupsia-media/creatorPortrait
https://res.cloudinary.com/VOTRE_CLOUD_NAME/image/upload/nupsia-media/budgetPreview
```

## Sécurité

- ⚠️ **Ne commitez JAMAIS** le fichier `.env` dans Git
- ✅ Le fichier `.env` est déjà dans `.gitignore`
- ✅ L'API Secret reste côté serveur uniquement
