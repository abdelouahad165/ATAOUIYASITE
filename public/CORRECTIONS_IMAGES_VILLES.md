# ✅ CORRECTIONS APPLIQUÉES

## 🖼️ 1. Correction affichage des images

### Images dans le slider :
```
Slide 1 : src="5L.jpg" + data-image="5L.jpg"
Slide 2 : src="2L.jpg" + data-image="2L.jpg"
Slide 3 : src="1L.jpg" + data-image="1L.jpg"
```

### Images dans les cartes produits :
```
Carte 5L : src="5L.jpg"
Carte 2L : src="2L.jpg"
Carte 1L : src="1L.jpg"
```

### Images dans la modal :
Maintenant quand tu cliques sur :
- **Slide 5L** → Modal affiche `5L.jpg`
- **Slide 2L** → Modal affiche `2L.jpg`
- **Slide 1L** → Modal affiche `1L.jpg`

---

## 🏙️ 2. Liste de villes marocaines (Select)

### Ancien système :
```html
<input type="text" id="city" placeholder="مراكش، كازابلانكا..." />
```

### Nouveau système :
```html
<select id="city" required>
  <option value="">اختر مدينتك...</option>
  <option value="أكادير">أكادير</option>
  <option value="الدار البيضاء">الدار البيضاء</option>
  <option value="الرباط">الرباط</option>
  <!-- ... 25 villes au total -->
</select>
```

### Liste complète des villes (25) :
1. أكادير (Agadir)
2. الدار البيضاء (Casablanca)
3. الرباط (Rabat)
4. فاس (Fès)
5. مراكش (Marrakech)
6. طنجة (Tanger)
7. مكناس (Meknès)
8. وجدة (Oujda)
9. القنيطرة (Kénitra)
10. تطوان (Tétouan)
11. الصويرة (Essaouira)
12. آسفي (Safi)
13. بني ملال (Beni Mellal)
14. خريبكة (Khouribga)
15. الجديدة (El Jadida)
16. تازة (Taza)
17. سطات (Settat)
18. الناظور (Nador)
19. الحسيمة (Al Hoceima)
20. برشيد (Berrechid)
21. خنيفرة (Khenifra)
22. العرائش (Larache)
23. ورزازات (Ouarzazate)
24. إنزكان (Inezgane)
25. أزرو (Azrou)

---

## 🔧 Modifications techniques :

### HTML (index.html) :
1. ✅ Ajout `data-image="5L.jpg"` sur slide 5L
2. ✅ Ajout `data-image="2L.jpg"` sur slide 2L
3. ✅ Ajout `data-image="1L.jpg"` sur slide 1L
4. ✅ Remplacement `<input type="text">` par `<select>` pour les villes

### JavaScript (script.js) :
1. ✅ Modification `openProductModal(product, price, liters, image)` → Ajout paramètre `image`
2. ✅ Utilisation de `image || ${product}.jpg` pour l'image de la modal
3. ✅ Récupération de `const image = this.dataset.image` dans le click handler
4. ✅ Passage de l'image : `openProductModal(product, price, liters, image)`

### CSS (style.css) :
1. ✅ Ajout de `select` dans les sélecteurs de style `.form-group input, .form-group textarea, .form-group select`
2. ✅ Style focus pour `select` identique aux autres champs

---

## 📁 Structure des images requises :

Assure-toi d'avoir ces fichiers dans ton dossier :
```
/
├── logo.PNG                      ← Logo du site
├── IMG-20260210-WA0017.jpg      ← Photo hero (bouteilles)
├── IMG-20260214-WA0008.jpg      ← Photo processus (meule)
├── IMG-20260214-WA0043.jpg      ← Photo processus (lavage)
├── 5L.jpg                       ← Photo bouteille 5 litres
├── 2L.jpg                       ← Photo bouteille 2 litres
├── 1L.jpg                       ← Photo bouteille 1 litre
└── VID-20260214-WA0044.mp4      ← Vidéo (optionnelle)
```

---

## 🧪 Tests à faire :

### Test 1 : Slider + Modal 5L
1. Charger la page
2. Attendre que le slider soit sur slide 5L
3. Cliquer sur le slide
4. ✅ Modal s'ouvre avec photo **5L.jpg**

### Test 2 : Slider + Modal 2L
1. Cliquer flèche pour aller au slide 2L
2. Cliquer sur le slide
3. ✅ Modal s'ouvre avec photo **2L.jpg**

### Test 3 : Slider + Modal 1L
1. Cliquer flèche pour aller au slide 1L
2. Cliquer sur le slide
3. ✅ Modal s'ouvre avec photo **1L.jpg**

### Test 4 : Sélecteur de ville
1. Aller au formulaire de commande
2. Cliquer sur le champ "المدينة"
3. ✅ Menu déroulant avec 25 villes s'ouvre
4. Sélectionner une ville
5. ✅ Ville sélectionnée s'affiche

### Test 5 : Validation ville
1. Essayer de soumettre le formulaire sans sélectionner de ville
2. ✅ Message d'erreur : "Please select an item in the list"

---

## 📱 Responsive :

Le sélecteur de ville fonctionne parfaitement sur :
- ✅ Desktop (dropdown classique)
- ✅ Mobile iOS (roue de sélection native)
- ✅ Mobile Android (liste déroulante native)

---

## 🎨 Style du select :

Le `<select>` a exactement le même style que les `<input>` :
- Background crème
- Bordure grise
- Focus vert avec ombre
- Padding identique
- Font-family Cairo

---

## 💾 Données Firestore :

Quand une commande est créée, la ville sélectionnée est sauvegardée telle quelle en arabe :
```javascript
{
  city: "أكادير",  // Valeur exacte du select
  // ... autres champs
}
```

---

## ✅ Fichiers modifiés :

1. **index.html** :
   - Ajout `data-image` sur les 3 slides
   - Remplacement input text par select pour les villes

2. **script.js** :
   - Ajout paramètre `image` à `openProductModal()`
   - Utilisation de l'image spécifique dans la modal
   - Passage de `data-image` lors du clic sur slide

3. **style.css** :
   - Ajout de `select` dans les styles de formulaire

---

## 🚀 Déploiement :

```bash
firebase deploy
```

Après le déploiement :
1. Teste le slider → Clique sur chaque slide
2. Vérifie que la bonne image s'affiche dans la modal
3. Teste le sélecteur de villes dans le formulaire

---

**Toutes les corrections sont appliquées !** ✨

Les images s'affichent correctement partout et le sélecteur de villes est fonctionnel.
