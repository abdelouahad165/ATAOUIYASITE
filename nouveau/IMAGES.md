# 📸 GUIDE DES IMAGES NÉCESSAIRES

## ⚠️ IMPORTANT : Ajoute ces images avant de déployer !

### Images OBLIGATOIRES

#### 1. **logo.PNG**
- **Type :** Logo du site
- **Utilisé dans :**
  - Header (navigation)
  - Footer
  - Modals de connexion/inscription
  - Panel admin
- **Format :** PNG avec fond transparent
- **Taille recommandée :** 200x200 px minimum
- **Exemple nom :** `logo.PNG` (respecte la casse)

#### 2. **5L.jpg**
- **Type :** Photo produit bouteille 5 litres
- **Utilisé dans :**
  - Slider (slide 1)
  - Carte produit
  - Modal détails produit
- **Format :** JPG
- **Taille recommandée :** 800x600 px minimum
- **Exemple nom :** `5L.jpg`

#### 3. **2L.jpg**
- **Type :** Photo produit bouteille 2 litres
- **Utilisé dans :**
  - Slider (slide 2)
  - Carte produit
  - Modal détails produit
- **Format :** JPG
- **Taille recommandée :** 800x600 px minimum
- **Exemple nom :** `2L.jpg`

#### 4. **1L.jpg**
- **Type :** Photo produit bouteille 1 litre
- **Utilisé dans :**
  - Slider (slide 3)
  - Carte produit
  - Modal détails produit
- **Format :** JPG
- **Taille recommandée :** 800x600 px minimum
- **Exemple nom :** `1L.jpg`

---

### Images RECOMMANDÉES (pour section About / Process)

#### 5. **IMG-20260210-WA0017.jpg**
- **Type :** Photo bannière / hero
- **Utilisé dans :** Section hero (en-tête de page)
- **Format :** JPG
- **Taille recommandée :** 1200x800 px minimum
- **Alternative :** Renomme ta meilleure photo de produits en `IMG-20260210-WA0017.jpg`

#### 6. **IMG-20260214-WA0008.jpg**
- **Type :** Photo processus de fabrication (meule traditionnelle)
- **Utilisé dans :** Section "كيف نصنع الزيت"
- **Format :** JPG
- **Taille recommandée :** 800x600 px
- **Alternative :** Photo de la meule ou de l'olivier

#### 7. **IMG-20260214-WA0043.jpg**
- **Type :** Photo processus (lavage des olives)
- **Utilisé dans :** Section "كيف نصنع الزيت"
- **Format :** JPG
- **Taille recommandée :** 800x600 px
- **Alternative :** Photo de l'équipement ou de l'olive

---

### Média OPTIONNEL

#### 8. **VID-20260214-WA0044.mp4**
- **Type :** Vidéo du processus de fabrication
- **Utilisé dans :** Section "كيف نصنع الزيت"
- **Format :** MP4
- **Taille recommandée :** < 20 MB
- **Durée :** 10-60 secondes
- **Si absent :** La section vidéo sera simplement masquée

---

## 📐 Recommandations techniques

### Format des images
- **Format préféré :** JPG pour photos, PNG pour logo
- **Compression :** Optimise tes images avant upload (max 500 KB par image)
- **Résolution :** Min 800x600, Max 2000x1500

### Nommage des fichiers
⚠️ **RESPECTE EXACTEMENT CES NOMS** :
```
✅ logo.PNG          (avec .PNG en majuscules)
✅ 5L.jpg
✅ 2L.jpg
✅ 1L.jpg
✅ IMG-20260210-WA0017.jpg
✅ IMG-20260214-WA0008.jpg
✅ IMG-20260214-WA0043.jpg
✅ VID-20260214-WA0044.mp4

❌ Logo.png          (mauvaise casse)
❌ 5 litres.jpg      (espaces)
❌ 2L.JPG            (extension en majuscules)
```

### Où placer les images ?
Place toutes les images dans le **même dossier** que `index.html` :
```
/
├── index.html
├── style.css
├── script.js
├── logo.PNG          ← ICI
├── 5L.jpg            ← ICI
├── 2L.jpg            ← ICI
├── 1L.jpg            ← ICI
├── IMG-20260210-WA0017.jpg  ← ICI
└── ...
```

---

## 🖼️ Exemples de photos

### Pour logo.PNG
- Logo avec nom "العطاوية" ou "زيت زيتون"
- Fond transparent
- Couleurs : vert, or, blanc

### Pour 5L.jpg, 2L.jpg, 1L.jpg
- Photo de la bouteille sur fond blanc/neutre
- Éclairage naturel
- Vue de face ou 3/4
- Étiquette bien visible

### Pour IMG-20260210-WA0017.jpg (Hero)
- Plusieurs bouteilles ensemble
- Belle composition
- Haute qualité
- Peut inclure des olives, des feuilles

### Pour IMG-20260214-WA0008.jpg et WA0043.jpg
- Photos du processus traditionnel
- Meule en pierre
- Pressage manuel
- Olives fraîches

---

## 🔧 Outils pour optimiser tes images

### En ligne (gratuit)
- **TinyPNG** : https://tinypng.com/
- **Squoosh** : https://squoosh.app/
- **Compressor.io** : https://compressor.io/

### Recommandations de compression
```
Avant :     Après :
2 MB    →   200 KB   (qualité 85%)
```

---

## ✅ Checklist avant déploiement

- [ ] logo.PNG existe et est nommé exactement ainsi
- [ ] 5L.jpg existe
- [ ] 2L.jpg existe
- [ ] 1L.jpg existe
- [ ] IMG-20260210-WA0017.jpg existe (hero)
- [ ] IMG-20260214-WA0008.jpg existe (processus 1)
- [ ] IMG-20260214-WA0043.jpg existe (processus 2)
- [ ] VID-20260214-WA0044.mp4 existe (optionnel)
- [ ] Toutes les images sont dans le même dossier que index.html
- [ ] Les images sont optimisées (< 500 KB chacune)
- [ ] Les noms respectent la casse exacte

---

## 🚀 Après avoir ajouté les images

```bash
# Vérifier que les images sont bien là
ls -lh *.jpg *.PNG *.mp4

# Déployer
firebase deploy
```

---

## ❓ Que faire si tu n'as pas certaines images ?

### Option 1 : Images temporaires
Utilise une image placeholder pour tester :
- Télécharge une image de stock d'huile d'olive
- Renomme-la selon le nom attendu

### Option 2 : Modifier le code
Si tu veux utiliser tes propres noms d'images :
1. Ouvre `index.html`
2. Recherche le nom de l'image (ex: `5L.jpg`)
3. Remplace par ton nom (ex: `ma-bouteille-5L.jpg`)
4. Fais pareil dans `script.js` si nécessaire

---

**Une fois les images ajoutées, ton site sera complet et prêt à déployer !** ✨
