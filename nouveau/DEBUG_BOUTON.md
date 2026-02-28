# 🔧 DEBUG - Bouton "عرض المزيد"

## Corrections appliquées :

### ✅ 1. Ajout de console.log pour debug
Le JavaScript affiche maintenant dans la console :
- Nombre total d'avis
- Si le bouton doit s'afficher ou non

### ✅ 2. CSS spécifique ajouté
```css
.reviews-show-more.hidden {
  display: none !important;
}
```

### ✅ 3. Force l'affichage avec style.display
```javascript
if (allReviewsData.length > 2) {
  showMoreBtn.classList.remove("hidden");
  showMoreBtn.style.display = ""; // Force visible
}
```

---

## 🧪 Comment tester :

### 1. Déployer les changements
```bash
firebase deploy
```

### 2. Ouvrir le site et la console
- Chrome/Edge : `F12` → onglet "Console"
- Firefox : `F12` → onglet "Console"

### 3. Aller sur la section "آراء العملاء"

### 4. Regarder les logs dans la console
Tu devrais voir :
```
Nombre total d'avis: 3
Bouton show-more element: <div id="reviews-show-more">...</div>
✅ Affichage du bouton 'عرض المزيد'
```

---

## 🔍 Si le bouton ne s'affiche toujours pas :

### Vérification 1 : Nombre d'avis
Ouvre la console et tape :
```javascript
allReviewsData.length
```
→ Doit afficher `3` ou plus

### Vérification 2 : Élément existe
```javascript
document.getElementById("reviews-show-more")
```
→ Doit afficher `<div id="reviews-show-more" ...>`

### Vérification 3 : Classes CSS
```javascript
document.getElementById("reviews-show-more").classList
```
→ Ne doit PAS contenir "hidden" si 3+ avis

### Vérification 4 : Style inline
```javascript
document.getElementById("reviews-show-more").style.display
```
→ Doit être vide `""` ou undefined (pas "none")

### Vérification 5 : Forcer l'affichage manuellement
```javascript
let btn = document.getElementById("reviews-show-more");
btn.classList.remove("hidden");
btn.style.display = "block";
```
→ Le bouton devrait apparaître immédiatement

---

## 🎯 Solution alternative si problème persiste

Si même après deploy le bouton ne s'affiche pas, ajoute ce code dans la console :

```javascript
// Force l'affichage du bouton
setTimeout(() => {
  const btn = document.getElementById("reviews-show-more");
  if (btn && allReviewsData && allReviewsData.length > 2) {
    btn.classList.remove("hidden");
    btn.style.display = "block";
    console.log("✅ Bouton forcé visible");
  }
}, 2000);
```

---

## 📸 Envoie-moi une capture d'écran de :

1. **La section avis** (pour voir combien d'avis sont visibles)
2. **La console du navigateur** (pour voir les logs)
3. **L'inspecteur d'élément** sur le bouton (clic droit sur la zone où devrait être le bouton → Inspecter)

Cela m'aidera à identifier le problème exact !

---

## ✅ Fichiers modifiés :

- `script.js` → Debug logs + force display
- `style.css` → Règle CSS spécifique `.reviews-show-more.hidden`
