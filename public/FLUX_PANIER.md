# 🛒 NOUVEAU FLUX PANIER / FORMULAIRE

## Logique mise en place :

### 👤 CLIENT CONNECTÉ (Logged in)

1. **Dans le panier** :
   - ❌ Bouton "📲 إرسال عبر واتساب" → **CACHÉ**
   - ✅ Bouton "✓ تأكيد الطلب" → **VISIBLE**

2. **Clic sur "✓ تأكيد الطلب"** :
   - Scroll automatique vers le formulaire
   - Animation de highlight (flash doré)
   - Formulaire **déjà pré-rempli** avec :
     - Nom (displayName de Firebase Auth)
     - Téléphone (depuis Firestore collection "users")

3. **Soumission du formulaire** :
   - ✅ Sauvegarde dans Firestore (`collection: orders`)
   - ✅ Envoi WhatsApp avec numéro de commande
   - ✅ Panier vidé
   - ✅ Notification de confirmation

---

### 👥 CLIENT NON CONNECTÉ (Guest)

1. **Dans le panier** :
   - ✅ Bouton "📲 إرسال عبر واتساب" → **VISIBLE**
   - ❌ Bouton "✓ تأكيد الطلب" → **CACHÉ**

2. **Clic sur "📲 إرسال عبر واتساب"** :
   - Envoi **direct** vers WhatsApp
   - Pas de sauvegarde Firestore
   - Pas de passage par le formulaire

---

## Fichiers modifiés :

### `index.html`
- Deux boutons dans `.cart-actions` :
  - `#whatsapp-btn-guest` (pour invités)
  - `#validate-order-btn` (pour connectés)

### `script.js`
- `updateAuthUI()` → gère l'affichage des boutons selon auth
- Event listener `#validate-order-btn` → scroll + highlight formulaire
- Event listener `#whatsapp-btn-guest` → envoi direct WhatsApp
- Pré-remplissage automatique du formulaire avec données user

### `style.css`
- Animation `@keyframes highlightForm` → flash doré sur le formulaire

---

## Avantages :

✅ Expérience fluide pour clients connectés
✅ Historique automatique des commandes
✅ Suivi de livraison en temps réel
✅ Pas de friction pour les invités (WhatsApp direct)
✅ Formulaire déjà rempli = moins de saisie

---

## Test :

1. **En tant qu'invité** :
   - Ajouter produit → panier → "📲 إرسال عبر واتساب" → WhatsApp

2. **Connecté** :
   - Connexion → Ajouter produit → "✓ تأكيد الطلب" → Scroll vers formulaire pré-rempli → Submit → Firestore + WhatsApp

---

**Déploiement** : `firebase deploy`
