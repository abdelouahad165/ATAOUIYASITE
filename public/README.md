# 🫒 Site E-commerce Huile d'Olive العطاوية

## 📁 Structure des fichiers

### Fichiers principaux (inclus dans le ZIP)
```
/
├── index.html              ← Page principale
├── style.css               ← Styles CSS
├── script.js               ← JavaScript principal
├── admin.html              ← Panel d'administration
├── admin.css               ← Styles admin
├── admin.js                ← JavaScript admin
├── manifest.json           ← PWA manifest
├── sw.js                   ← Service Worker (PWA)
├── firestore.rules         ← Règles Firestore
├── storage.rules           ← Règles Storage
├── firebase.json           ← Configuration Firebase
└── README.md               ← Ce fichier
```

### Images requises (À AJOUTER) ⚠️
```
/
├── logo.PNG                ← Logo du site (obligatoire)
├── 5L.jpg                  ← Photo produit 5 litres
├── 2L.jpg                  ← Photo produit 2 litres
├── 1L.jpg                  ← Photo produit 1 litre
├── IMG-20260210-WA0017.jpg ← Photo hero/bannière
├── IMG-20260214-WA0008.jpg ← Photo processus 1
├── IMG-20260214-WA0043.jpg ← Photo processus 2
└── VID-20260214-WA0044.mp4 ← Vidéo (optionnel)
```

**⚠️ IMPORTANT : Ajoute tes images dans le même dossier que les fichiers HTML/CSS/JS avant de déployer !**

---

## 🚀 Déploiement Firebase

### 1. Installation
```bash
# Installer Node.js (si pas déjà fait)
# Télécharger sur https://nodejs.org/

# Installer Firebase CLI
npm install -g firebase-tools
```

### 2. Configuration
```bash
# Se connecter à Firebase
firebase login

# Initialiser le projet (si première fois)
firebase init

# Sélectionner :
# - Firestore
# - Storage
# - Hosting
# - Projet : ataouiyabio
```

### 3. Déploiement
```bash
# Déployer tout
firebase deploy

# OU déployer uniquement le site
firebase deploy --only hosting

# OU déployer uniquement les règles
firebase deploy --only firestore,storage
```

---

## ✨ Fonctionnalités du site

### 🛒 E-commerce
- ✅ 3 produits (5L, 2L, 1L)
- ✅ Panier dynamique
- ✅ Calcul automatique du prix et de la livraison
- ✅ Livraison gratuite pour 5L+

### 🎠 Slider automatique
- ✅ Défilement automatique toutes les 4s
- ✅ Navigation par flèches
- ✅ Points de navigation (dots)
- ✅ Pause au survol
- ✅ Clic sur slide → Modal détails

### 🔐 Authentification
- ✅ Inscription / Connexion
- ✅ Gestion de profil
- ✅ Historique des commandes
- ✅ Suivi en temps réel

### 💬 Système d'avis
- ✅ Notation par étoiles (1-5)
- ✅ Commentaires texte
- ✅ 🎤 Enregistrement audio (60s max)
- ✅ Badge "عميل موثوق" pour clients vérifiés
- ✅ Affichage limité (2 avis) + "عرض المزيد"

### 📦 Panel Admin
- ✅ Tableau de bord avec statistiques
- ✅ Gestion des commandes
- ✅ Changement de statut
- ✅ Recherche et filtres
- ✅ Temps réel (Firebase)

### 📱 PWA (Progressive Web App)
- ✅ Installation sur mobile/desktop
- ✅ Fonctionne hors ligne
- ✅ Notifications push
- ✅ Icônes et splash screens

---

## 🔧 Configuration Firebase

### Firebase Console : https://console.firebase.google.com

#### 1. Authentication
```
Authentication → Sign-in method → Email/Password → Enable
```

#### 2. Firestore Database
```
Firestore Database → Create database
Mode : Production
Location : europe-west1
```

#### 3. Storage
```
Storage → Get started
Mode : Production
```

#### 4. Hosting
```
Hosting → Get started
Add custom domain : ataouiyabio.com
```

---

## 📊 Collections Firestore

### Collection : `orders`
```javascript
{
  uid: "user123",
  userName: "محمد",
  userPhone: "0657573768",
  userEmail: "email@example.com",
  city: "أكادير",
  notes: "...",
  items: [
    { size: "5L", price: 225, qty: 1 }
  ],
  productsTotal: 225,
  delivery: 0,
  grandTotal: 225,
  totalLiters: 5,
  status: "pending",
  createdAt: Timestamp
}
```

### Collection : `users`
```javascript
{
  uid: "user123",
  name: "محمد",
  phone: "0657573768",
  email: "email@example.com",
  createdAt: Timestamp
}
```

### Collection : `reviews`
```javascript
{
  uid: "user123",
  userName: "محمد",
  userEmail: "email@example.com",
  rating: 5,
  text: "منتج ممتاز!",
  audioUrl: "https://storage.../audio.webm",
  verified: true,
  createdAt: Timestamp
}
```

---

## 🏙️ Villes disponibles (25)

أكادير • الدار البيضاء • الرباط • فاس • مراكش • طنجة • مكناس • وجدة • القنيطرة • تطوان • الصويرة • آسفي • بني ملال • خريبكة • الجديدة • تازة • سطات • الناظور • الحسيمة • برشيد • خنيفرة • العرائش • ورزازات • إنزكان • أزرو

---

## 🔐 Sécurité

### Règles Firestore (firestore.rules)
- ✅ Orders : lecture par propriétaire, création publique
- ✅ Users : lecture/écriture par propriétaire uniquement
- ✅ Reviews : lecture publique, création auth seulement

### Règles Storage (storage.rules)
- ✅ Audio reviews : upload auth (max 5MB), lecture publique
- ✅ Format accepté : audio/* uniquement

---

## 📱 URLs du site

### Production
```
Site principal : https://ataouiyabio.web.app
Domaine custom : https://ataouiyabio.com
Panel admin : https://ataouiyabio.web.app/admin.html
```

### Développement local
```bash
# Lancer serveur local
firebase serve

# Ouvrir : http://localhost:5000
```

---

## 🧪 Tests recommandés

### Test 1 : Navigation
- [ ] Header responsive
- [ ] Menu burger sur mobile
- [ ] Liens internes fonctionnent
- [ ] Smooth scroll

### Test 2 : Slider
- [ ] Défilement automatique (4s)
- [ ] Flèches fonctionnent
- [ ] Dots fonctionnent
- [ ] Clic ouvre modal avec bonne image

### Test 3 : Authentification
- [ ] Inscription fonctionne
- [ ] Connexion fonctionne
- [ ] Déconnexion fonctionne
- [ ] Profil sauvegardé

### Test 4 : Panier
- [ ] Ajout produit
- [ ] Modification quantité
- [ ] Suppression produit
- [ ] Calcul prix correct
- [ ] Livraison gratuite pour 5L+

### Test 5 : Formulaire
- [ ] Sélecteur de ville (25 villes)
- [ ] Validation des champs
- [ ] Envoi WhatsApp (invités)
- [ ] Sauvegarde Firestore (connectés)

### Test 6 : Avis
- [ ] Notation étoiles
- [ ] Texte minimum 10 caractères
- [ ] Enregistrement audio
- [ ] Affichage limité à 2 + "عرض المزيد"
- [ ] Badge "عميل موثوق"

### Test 7 : Admin
- [ ] Connexion admin
- [ ] Statistiques affichées
- [ ] Liste des commandes
- [ ] Changement de statut
- [ ] Recherche fonctionne

### Test 8 : PWA
- [ ] Installation possible
- [ ] Fonctionne hors ligne
- [ ] Icône sur écran d'accueil

---

## 🐛 Dépannage

### Problème : Images ne s'affichent pas
**Solution :** Vérifie que les fichiers images sont dans le même dossier que index.html

### Problème : Firebase deploy échoue
**Solution :**
```bash
firebase login --reauth
firebase use ataouiyabio
firebase deploy
```

### Problème : Firestore permission denied
**Solution :** Vérifie que les règles sont déployées :
```bash
firebase deploy --only firestore
```

### Problème : Storage upload échoue
**Solution :** Vérifie que Storage est activé et règles déployées :
```bash
firebase deploy --only storage
```

---

## 📞 Support

- **WhatsApp :** 212657573768
- **Email :** [À configurer]
- **Firebase Project :** ataouiyabio

---

## 📝 License

© 2025 زيت زيتون العطاوية - Tous droits réservés

---

**Développé avec ❤️ par Claude (Anthropic)**
