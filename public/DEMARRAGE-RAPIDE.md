# 🚀 DÉMARRAGE RAPIDE

## 📦 Tu as téléchargé : site-ataouiyabio.zip (48 KB, 15 fichiers)

---

## ⚡ EN 5 MINUTES

### 1️⃣ Décompresse le ZIP
```bash
unzip site-ataouiyabio.zip -d mon-site
cd mon-site
```

### 2️⃣ Ajoute tes images
**⚠️ OBLIGATOIRE avant déploiement !**

Place ces fichiers dans le dossier :
```
✅ logo.PNG          (ton logo)
✅ 5L.jpg            (photo bouteille 5L)
✅ 2L.jpg            (photo bouteille 2L)
✅ 1L.jpg            (photo bouteille 1L)
```

Optionnel mais recommandé :
```
✅ IMG-20260210-WA0017.jpg  (photo hero)
✅ IMG-20260214-WA0008.jpg  (processus 1)
✅ IMG-20260214-WA0043.jpg  (processus 2)
```

👉 **Voir IMAGES.md pour plus de détails**

### 3️⃣ Configure Firebase
```bash
# Installer Firebase CLI (première fois seulement)
npm install -g firebase-tools

# Se connecter
firebase login

# Le projet est déjà configuré dans .firebaserc
# Tu es prêt à déployer !
```

### 4️⃣ Déploie
```bash
firebase deploy
```

✅ **C'EST TOUT !** Ton site sera en ligne sur :
- https://ataouiyabio.web.app
- https://ataouiyabio.com (si domaine configuré)

---

## 📋 CHECKLIST

Avant de déployer, vérifie :
- [ ] ZIP décompressé
- [ ] Images ajoutées (au minimum logo.PNG, 5L.jpg, 2L.jpg, 1L.jpg)
- [ ] Firebase CLI installé
- [ ] Connecté à Firebase (`firebase login`)
- [ ] Dans le bon dossier (celui avec index.html)

---

## 🆘 PROBLÈMES FRÉQUENTS

### "firebase: command not found"
```bash
npm install -g firebase-tools
```

### "Permission denied" sur Mac/Linux
```bash
sudo npm install -g firebase-tools
```

### "Images ne s'affichent pas"
Vérifie que les fichiers images sont bien nommés (respecte la casse) :
- `logo.PNG` (pas `Logo.png` ou `logo.png`)
- `5L.jpg` (pas `5l.jpg` ou `5L.JPG`)

### "Firebase deploy échoue"
```bash
# Reconnecte-toi
firebase login --reauth

# Vérifie le projet
firebase projects:list

# Redéploie
firebase use ataouiyabio
firebase deploy
```

---

## 📚 DOCUMENTATION

Le ZIP contient 3 guides détaillés :

1. **README.md** → Documentation complète du site
2. **IMAGES.md** → Guide des images nécessaires
3. **AMELIORATIONS.md** → Liste des fonctionnalités

---

## ✨ FONCTIONNALITÉS INCLUSES

### 🛒 E-commerce complet
- 3 produits (5L, 2L, 1L)
- Panier dynamique
- Livraison gratuite 5L+
- WhatsApp integration

### 🎠 Slider automatique
- Auto-play 4 secondes
- Navigation flèches + dots
- Modal détails au clic
- Images par produit

### 🔐 Authentification
- Inscription / Connexion
- Profil utilisateur
- Historique commandes

### 💬 Système d'avis
- Étoiles (1-5)
- Texte + Audio 🎤
- Badge "عميل موثوق"
- Affichage limité (2 + "عرض المزيد")

### 🏙️ Sélecteur de villes
- 25 villes marocaines
- Menu déroulant
- Pas d'erreurs de saisie

### 📦 Panel Admin
- Gestion commandes
- Statistiques temps réel
- Recherche & filtres
- Protection mot de passe

### 📱 PWA
- Installable
- Hors ligne
- Notifications

---

## 🎯 PROCHAINE ÉTAPE

```bash
# 1. Décompresse
unzip site-ataouiyabio.zip

# 2. Ajoute tes images
# (copie logo.PNG, 5L.jpg, 2L.jpg, 1L.jpg dans le dossier)

# 3. Déploie
firebase login
firebase deploy
```

---

## 💡 CONSEIL PRO

Teste d'abord en local avant de déployer :

```bash
firebase serve
```

Puis ouvre : http://localhost:5000

Tu pourras vérifier que tout fonctionne correctement !

---

## 📞 BESOIN D'AIDE ?

- 📄 Lis **README.md** pour la documentation complète
- 🖼️ Lis **IMAGES.md** pour le guide des images
- ✨ Lis **AMELIORATIONS.md** pour les fonctionnalités

WhatsApp : 212657573768

---

**Bon déploiement ! 🚀**

Ton site e-commerce professionnel sera en ligne dans quelques minutes.
