# 👁️ AFFICHAGE LIMITÉ DES AVIS (Show More/Less)

## Comportement :

### ✅ État initial :
- **2 premiers avis affichés**
- Le reste des avis est caché
- Bouton "⬇ عرض المزيد" visible (si plus de 2 avis)

### ✅ Clic sur "عرض المزيد" :
- Tous les avis s'affichent
- Bouton change en "⬆ عرض أقل"

### ✅ Clic sur "عرض أقل" :
- Retour aux 2 premiers avis
- Scroll automatique vers la section avis
- Bouton change en "⬇ عرض المزيد"

---

## 🎯 Logique :

```javascript
Nombre d'avis    | Affichage initial | Bouton visible ?
─────────────────┼───────────────────┼─────────────────
0                | Message vide      | ❌ Non
1                | 1 avis            | ❌ Non
2                | 2 avis            | ❌ Non
3+               | 2 premiers avis   | ✅ Oui
```

---

## 📊 Exemple visuel :

### Avec 5 avis au total :

**État initial :**
```
┌─────────────────────┐
│  👤 Avis 1          │ ← Visible
└─────────────────────┘

┌─────────────────────┐
│  👤 Avis 2          │ ← Visible
└─────────────────────┘

[Avis 3, 4, 5 cachés]

─────────────────────────
   [⬇ عرض المزيد]
─────────────────────────
```

**Après clic sur "عرض المزيد" :**
```
┌─────────────────────┐
│  👤 Avis 1          │
└─────────────────────┘

┌─────────────────────┐
│  👤 Avis 2          │
└─────────────────────┘

┌─────────────────────┐
│  👤 Avis 3          │ ← Maintenant visible
└─────────────────────┘

┌─────────────────────┐
│  👤 Avis 4          │ ← Maintenant visible
└─────────────────────┘

┌─────────────────────┐
│  👤 Avis 5          │ ← Maintenant visible
└─────────────────────┘

─────────────────────────
   [⬆ عرض أقل]
─────────────────────────
```

---

## 🔧 Variables globales :

```javascript
let allReviewsData = [];      // Tous les avis chargés depuis Firestore
let showingAllReviews = false; // État : true = tout visible, false = 2 seulement
```

---

## ⚙️ Fonctions :

### `loadReviews()`
- Charge tous les avis depuis Firestore
- Stocke dans `allReviewsData[]`
- Appelle `renderReviews()`
- Affiche/cache le bouton selon le nombre d'avis

### `renderReviews()`
- Affiche les avis selon `showingAllReviews`
- Si `false` → affiche 2 premiers (classe `hidden-review` sur le reste)
- Si `true` → affiche tous

### `toggleReviews()`
- Bascule `showingAllReviews`
- Change le texte du bouton
- Scroll vers le haut si on collapse

---

## 🎨 CSS :

```css
.review-card.hidden-review {
  display: none;
}

.reviews-show-more {
  text-align: center;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 2px dashed var(--border);
}
```

---

## 📱 Responsive :

Le système fonctionne de la même manière sur tous les écrans :
- Mobile : 2 avis max initialement
- Tablet : 2 avis max initialement
- Desktop : 2 avis max initialement

---

## ✅ Avantages :

1. **Chargement rapide** : moins de DOM au début
2. **UX propre** : pas de scroll infini
3. **Engagement** : encourage le clic
4. **Performance** : tous les avis restent en mémoire (pas de rechargement)

---

## 🧪 Tests :

### Test 1 : Aucun avis
- ✅ Message "📝 كن أول من يترك تعليقاً"
- ✅ Pas de bouton "عرض المزيد"

### Test 2 : 1 ou 2 avis
- ✅ Tous les avis visibles
- ✅ Pas de bouton "عرض المزيد"

### Test 3 : 3+ avis
- ✅ 2 premiers avis visibles
- ✅ Bouton "⬇ عرض المزيد" visible
- ✅ Clic → tous les avis apparaissent
- ✅ Bouton devient "⬆ عرض أقل"
- ✅ Re-clic → retour à 2 avis + scroll

---

**Deploy :**
```bash
firebase deploy
```
