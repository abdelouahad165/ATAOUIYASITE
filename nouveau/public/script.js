// ═══════════════════════════════════════════
// Firebase Config
// ═══════════════════════════════════════════
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCo7Idf3CRTr1LzCCN9mopZrTzIHE-Wnuw",
  authDomain: "ataouiyabio.firebaseapp.com",
  projectId: "ataouiyabio",
  storageBucket: "ataouiyabio.firebasestorage.app",
  messagingSenderId: "257373824598",
  appId: "1:257373824598:web:83ee1825babf799189bdf7",
  measurementId: "G-KDMN8EQ1RP"
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

const WHATSAPP_NUMBER = "212657573768";

// ═══════════════════════════════════════════
// PWA – Install Banner
// ═══════════════════════════════════════════
let deferredInstallPrompt = null;

function initPWA() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const banner = document.getElementById("install-banner");
    if (banner && !localStorage.getItem("pwa_installed")) banner.classList.remove("hidden");
  });

  window.addEventListener("appinstalled", () => {
    localStorage.setItem("pwa_installed", "1");
    hideBanner();
  });

  document.getElementById("install-btn")?.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === "accepted") { localStorage.setItem("pwa_installed", "1"); hideBanner(); }
    deferredInstallPrompt = null;
  });
}

window.hideBanner = () => document.getElementById("install-banner")?.classList.add("hidden");

// ═══════════════════════════════════════════
// AUTH SYSTEM – Firebase Auth
// ═══════════════════════════════════════════
window.handleRegister = async function(e) {
  e.preventDefault();
  const name     = document.getElementById("reg-name").value.trim();
  const phone    = document.getElementById("reg-phone").value.trim();
  const email    = document.getElementById("reg-email").value.trim();
  const pwd      = document.getElementById("reg-password").value;
  const pwd2     = document.getElementById("reg-password2").value;
  const errEl    = document.getElementById("register-error");

  if (pwd !== pwd2) return showFormError(errEl, "كلمتا المرور غير متطابقتين");

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, pwd);
    await updateProfile(cred.user, { displayName: name });

    // Save extra info in Firestore
    await addDoc(collection(db, "users"), {
      uid: cred.user.uid,
      name, phone, email,
      createdAt: serverTimestamp()
    });

    closeModal("modal-register");
    hideRegisterTooltip(); // Hide tooltip permanently
    showNotification(`مرحباً ${name}! تم إنشاء حسابك ✓`);
  } catch (err) {
    const msgs = {
      "auth/email-already-in-use": "هذا البريد الإلكتروني مستخدم بالفعل",
      "auth/invalid-email": "البريد الإلكتروني غير صالح",
      "auth/weak-password": "كلمة المرور ضعيفة (6 أحرف على الأقل)"
    };
    showFormError(errEl, msgs[err.code] || "حدث خطأ، حاول مجدداً");
  }
};

window.handleLogin = async function(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const pwd   = document.getElementById("login-password").value;
  const errEl = document.getElementById("login-error");

  try {
    await signInWithEmailAndPassword(auth, email, pwd);
    closeModal("modal-login");
    hideRegisterTooltip(); // Hide tooltip permanently
  } catch (err) {
    const msgs = {
      "auth/user-not-found": "لا يوجد حساب بهذا البريد",
      "auth/wrong-password": "كلمة المرور غير صحيحة",
      "auth/invalid-credential": "البريد أو كلمة المرور غير صحيحة"
    };
    showFormError(errEl, msgs[err.code] || "حدث خطأ، حاول مجدداً");
  }
};

window.logout = async function() {
  await signOut(auth);
  closeUserMenu();
  showNotification("تم تسجيل الخروج");
};

// Auth state observer
onAuthStateChanged(auth, async (user) => {
  if (user) {
    // Get phone from Firestore users collection
    let phone = "";
    try {
      const q = query(collection(db, "users"), where("uid", "==", user.uid));
      const snap = await getDocs(q);
      if (!snap.empty) phone = snap.docs[0].data().phone || "";
    } catch {}
    
    updateAuthUI(user, phone);
    updateReviewFormVisibility(user); // Show review form
    showNotification(`مرحباً ${user.displayName || ""}! 👋`);
    
    // Pre-fill form immediately
    setTimeout(() => {
      const nameIn  = document.getElementById("name");
      const phoneIn = document.getElementById("phone");
      if (nameIn && !nameIn.value)   nameIn.value  = user.displayName || "";
      if (phoneIn && !phoneIn.value) phoneIn.value = phone;
    }, 500);
    
    // Hide tooltip permanently when user logs in
    hideRegisterTooltip();
  } else {
    updateAuthUI(null);
    updateReviewFormVisibility(null); // Hide review form, show login prompt
    // Show tooltip for first-time visitors
    showRegisterTooltip();
  }
});

// Tooltip management
function showRegisterTooltip() {
  const hasSeenTooltip = localStorage.getItem("hasSeenRegisterTooltip");
  const tooltip = document.getElementById("register-tooltip");
  
  if (!hasSeenTooltip && tooltip) {
    // Show after 2 seconds
    setTimeout(() => {
      tooltip.classList.remove("hidden");
      
      // Auto-hide after 10 seconds
      setTimeout(() => {
        tooltip.classList.add("hidden");
        localStorage.setItem("hasSeenRegisterTooltip", "1");
      }, 10000);
    }, 2000);
  }
}

function hideRegisterTooltip() {
  const tooltip = document.getElementById("register-tooltip");
  if (tooltip) {
    tooltip.classList.add("hidden");
    localStorage.setItem("hasSeenRegisterTooltip", "1");
  }
}

// Hide tooltip when user clicks on register button
document.getElementById("register-btn")?.addEventListener("click", hideRegisterTooltip);

function updateAuthUI(user, phone = "") {
  const guestEl    = document.getElementById("auth-guest");
  const userEl     = document.getElementById("auth-user");
  const initialsEl = document.getElementById("user-initials");
  const menuName   = document.getElementById("user-menu-name");

  // Cart buttons - CRITICAL: ensure only one is visible
  const whatsappBtnGuest = document.getElementById("whatsapp-btn-guest");
  const validateOrderBtn = document.getElementById("validate-order-btn");

  if (user) {
    // USER LOGGED IN
    guestEl?.classList.add("hidden");
    userEl?.classList.remove("hidden");
    const initial = (user.displayName || user.email || "م").charAt(0).toUpperCase();
    if (initialsEl) initialsEl.textContent = initial;
    if (menuName) menuName.textContent = user.displayName || user.email;

    const nameIn  = document.getElementById("name");
    const phoneIn = document.getElementById("phone");
    const cityIn  = document.getElementById("city");
    
    if (nameIn  && !nameIn.value)  nameIn.value  = user.displayName || "";
    if (phoneIn && !phoneIn.value) phoneIn.value = phone;
    
    // HIDE WhatsApp guest button, SHOW Validate button
    if (whatsappBtnGuest) {
      whatsappBtnGuest.classList.add("hidden");
      whatsappBtnGuest.style.display = "none"; // Force hide
    }
    if (validateOrderBtn) {
      validateOrderBtn.classList.remove("hidden");
      validateOrderBtn.style.display = ""; // Force show
    }
  } else {
    // GUEST USER
    guestEl?.classList.remove("hidden");
    userEl?.classList.add("hidden");
    
    // SHOW WhatsApp guest button, HIDE Validate button
    if (whatsappBtnGuest) {
      whatsappBtnGuest.classList.remove("hidden");
      whatsappBtnGuest.style.display = ""; // Force show
    }
    if (validateOrderBtn) {
      validateOrderBtn.classList.add("hidden");
      validateOrderBtn.style.display = "none"; // Force hide
    }
  }
}

window.toggleUserMenu = () => document.getElementById("user-menu")?.classList.toggle("hidden");
window.closeUserMenu  = () => document.getElementById("user-menu")?.classList.add("hidden");
document.addEventListener("click", (e) => { if (!e.target.closest(".auth-user")) closeUserMenu(); });

function showFormError(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 4000);
}

// ═══════════════════════════════════════════
// MODALS
// ═══════════════════════════════════════════
window.openModal = function(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  if (id === "modal-history") loadHistory();
};

window.closeModal = function(id) {
  document.getElementById(id)?.classList.remove("open");
  document.body.style.overflow = "";
};

window.closeModalOverlay = function(e, id) {
  if (e.target === document.getElementById(id)) closeModal(id);
};

window.switchModal = function(from, to) {
  closeModal(from);
  setTimeout(() => openModal(to), 150);
};

// ═══════════════════════════════════════════
// ORDER HISTORY – Firestore
// ═══════════════════════════════════════════
const STATUSES = [
  { key: "pending",   label: "في انتظار التأكيد", icon: "⏳", class: "status-pending" },
  { key: "confirmed", label: "تم التأكيد",         icon: "✅", class: "status-confirmed" },
  { key: "preparing", label: "قيد التحضير",        icon: "📦", class: "status-preparing" },
  { key: "shipped",   label: "تم الشحن",           icon: "🚚", class: "status-shipped" },
  { key: "delivered", label: "تم التوصيل",         icon: "🎉", class: "status-delivered" }
];

function getStatusInfo(key) { return STATUSES.find(s => s.key === key) || STATUSES[0]; }

async function loadHistory() {
  const el = document.getElementById("history-content");
  if (!el) return;

  const user = auth.currentUser;
  if (!user) {
    el.innerHTML = `<div class="history-empty"><span>🔒</span><p>يجب تسجيل الدخول</p>
      <button class="btn btn-primary" onclick="switchModal('modal-history','modal-login')" style="margin-top:16px">تسجيل الدخول</button></div>`;
    return;
  }

  el.innerHTML = `<div class="history-empty"><span>⏳</span><p>جاري التحميل...</p></div>`;

  try {
    const q = query(
      collection(db, "orders"),
      where("uid", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);

    if (snap.empty) {
      el.innerHTML = `<div class="history-empty"><span>📭</span><p>لا توجد طلبات حتى الآن</p></div>`;
      return;
    }

    el.innerHTML = snap.docs.map(d => {
      const order = { id: d.id, ...d.data() };
      const statusInfo = getStatusInfo(order.status);
      const date = order.createdAt?.toDate
        ? order.createdAt.toDate().toLocaleDateString("ar-MA", { year: "numeric", month: "short", day: "numeric" })
        : "—";
      const itemsSummary = (order.items || []).map(i => `زيت ${i.size} ×${i.qty}`).join("، ");

      return `
        <div class="order-card">
          <div class="order-card-header">
            <span class="order-id">#${order.id.slice(-6).toUpperCase()}</span>
            <span class="order-date">${date}</span>
          </div>
          <div class="order-card-body">
            <p class="order-items-summary">${itemsSummary}</p>
            <p class="order-total-line">${order.grandTotal} درهم – ${order.city}</p>
          </div>
          <div class="order-footer">
            <span class="status-badge ${statusInfo.class}">${statusInfo.icon} ${statusInfo.label}</span>
            <button class="btn btn-secondary" style="width:auto;padding:8px 18px;font-size:0.88rem"
              onclick="showTracking('${order.id}')">🚚 تتبع</button>
          </div>
        </div>
      `;
    }).join("");
  } catch (err) {
    el.innerHTML = `<div class="history-empty"><span>⚠️</span><p>خطأ في التحميل: ${err.message}</p></div>`;
  }
}

window.showTracking = async function(orderId) {
  const el = document.getElementById("tracking-content");
  if (!el) return;

  try {
    const orderDoc = doc(db, "orders", orderId);
    const snap = await getDocs(query(collection(db, "orders"), where("__name__", "==", orderId)));
    // Simpler: get by id
    const { getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
    const docSnap = await getDoc(doc(db, "orders", orderId));
    if (!docSnap.exists()) return;

    const order = { id: docSnap.id, ...docSnap.data() };
    const statusInfo = getStatusInfo(order.status);
    const statusIndex = STATUSES.findIndex(s => s.key === order.status);
    const date = order.createdAt?.toDate
      ? order.createdAt.toDate().toLocaleDateString("ar-MA", { year: "numeric", month: "long", day: "numeric" })
      : "—";

    const stepsHtml = STATUSES.map((s, i) => {
      const isDone   = i < statusIndex;
      const isActive = i === statusIndex;
      const cls = isDone ? "done" : isActive ? "active" : "pending";
      return `
        <div class="tracking-step ${cls}">
          <div class="tracking-step-icon">${isDone ? "✓" : s.icon}</div>
          <div class="tracking-step-content">
            <h4>${s.label}</h4>
            <p>${isActive ? "الحالة الحالية" : isDone ? "تم بنجاح ✓" : "في الانتظار..."}</p>
          </div>
        </div>
      `;
    }).join("");

    el.innerHTML = `
      <div class="tracking-info">
        <span class="status-badge ${statusInfo.class}" style="margin-bottom:12px;display:inline-flex">${statusInfo.icon} ${statusInfo.label}</span>
        <h3>طلب #${order.id.slice(-6).toUpperCase()}</h3>
        <div class="tracking-meta">
          <div class="tracking-meta-item"><label>تاريخ الطلب</label><span>${date}</span></div>
          <div class="tracking-meta-item"><label>المدينة</label><span>${order.city}</span></div>
          <div class="tracking-meta-item"><label>المجموع</label><span>${order.grandTotal} درهم</span></div>
          <div class="tracking-meta-item"><label>التوصيل</label><span>${order.delivery === 0 ? "مجاني 🎉" : order.delivery + " درهم"}</span></div>
        </div>
      </div>
      <div class="tracking-steps">${stepsHtml}</div>
    `;

    // Real-time status updates
    onSnapshot(doc(db, "orders", orderId), (snap) => {
      if (!snap.exists()) return;
      const updated = snap.data();
      const newInfo = getStatusInfo(updated.status);
      const newIdx  = STATUSES.findIndex(s => s.key === updated.status);
      el.querySelectorAll(".tracking-step").forEach((step, i) => {
        step.className = `tracking-step ${i < newIdx ? "done" : i === newIdx ? "active" : "pending"}`;
        step.querySelector(".tracking-step-icon").textContent = i < newIdx ? "✓" : STATUSES[i].icon;
      });
      el.querySelector(".status-badge").className = `status-badge ${newInfo.class}`;
      el.querySelector(".status-badge").innerHTML = `${newInfo.icon} ${newInfo.label}`;
    });

    closeModal("modal-history");
    openModal("modal-tracking");
  } catch (err) {
    console.error(err);
  }
};

// ═══════════════════════════════════════════
// PRODUCT SLIDER
// ═══════════════════════════════════════════

let currentCarouselIndex = 0;
let carouselInterval = null;
const CAROUSEL_AUTO_PLAY_DELAY = 4000; // 4 seconds

const productDetails = {
  "5L": {
    title: "عبوة 5 لتر - توفيرية",
    price: "225 درهم",
    description: "عبوة اقتصادية كبيرة مثالية للعائلات والمطاعم. توفر لك أفضل قيمة مع توصيل مجاني. تكفي لاستخدام طويل المدى.",
    delivery: "توصيل مجاني 🚚",
    isFreeDelivery: true
  },
  "2L": {
    title: "عبوة 2 لتر - للعائلة",
    price: "90 درهم",
    description: "الحجم الأمثل للاستخدام العائلي اليومي. جودة ممتازة وكمية مناسبة. يحافظ على نضارته لفترة طويلة.",
    delivery: "توصيل 25 درهم",
    isFreeDelivery: false
  },
  "1L": {
    title: "عبوة 1 لتر - مثالية",
    price: "45 درهم",
    description: "حجم مثالي للتجربة أو الاستخدام الشخصي. سهل التخزين والاستخدام. جودة عالية بسعر مناسب.",
    delivery: "توصيل 25 درهم",
    isFreeDelivery: false
  }
};

function initCarousel() {
  const track = document.getElementById("carousel-track");
  const dots = document.querySelectorAll(".carousel-dots .dot");
  
  if (!track) return;
  
  // Start auto-play
  startCarouselAutoPlay();
  
  // Pause on hover
  const wrapper = document.querySelector(".carousel-wrapper");
  if (wrapper) {
    wrapper.addEventListener("mouseenter", stopCarouselAutoPlay);
    wrapper.addEventListener("mouseleave", startCarouselAutoPlay);
  }
}

function moveCarousel(direction) {
  const slides = document.querySelectorAll(".carousel-slide");
  const dots = document.querySelectorAll(".carousel-dots .dot");
  const track = document.getElementById("carousel-track");
  
  if (!track || !slides.length) return;
  
  // Update index
  currentCarouselIndex = (currentCarouselIndex + direction + slides.length) % slides.length;
  
  // Calculate transform
  const slideWidth = slides[0].offsetWidth;
  const gap = 30; // from CSS gap
  const offset = -(currentCarouselIndex * (slideWidth + gap));
  
  track.style.transform = `translateX(${offset}px)`;
  
  // Update dots
  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index === currentCarouselIndex);
  });
  
  // Reset auto-play
  stopCarouselAutoPlay();
  startCarouselAutoPlay();
}

function goToCarouselSlide(index) {
  const slides = document.querySelectorAll(".carousel-slide");
  const dots = document.querySelectorAll(".carousel-dots .dot");
  const track = document.getElementById("carousel-track");
  
  if (!track || !slides.length) return;
  
  currentCarouselIndex = index;
  
  // Calculate transform
  const slideWidth = slides[0].offsetWidth;
  const gap = 30;
  const offset = -(currentCarouselIndex * (slideWidth + gap));
  
  track.style.transform = `translateX(${offset}px)`;
  
  // Update dots
  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === currentCarouselIndex);
  });
  
  // Reset auto-play
  stopCarouselAutoPlay();
  startCarouselAutoPlay();
}

function startCarouselAutoPlay() {
  carouselInterval = setInterval(() => {
    moveCarousel(1);
  }, CAROUSEL_AUTO_PLAY_DELAY);
}

function stopCarouselAutoPlay() {
  if (carouselInterval) {
    clearInterval(carouselInterval);
    carouselInterval = null;
  }
}

function openCarouselModal(product, price, liters, image) {
  openProductModal(product, price, liters, image);
}

// Initialize carousel on page load
document.addEventListener("DOMContentLoaded", () => {
  initCarousel();
});



// ═══════════════════════════════════════════
// PRODUCT MODAL
// ═══════════════════════════════════════════

function openProductModal(product, price, liters, image) {
  const modal = document.getElementById("product-modal");
  if (!modal) return;
  
  const details = productDetails[product];
  if (!details) return;
  
  // Update modal content
  document.getElementById("modal-product-title").textContent = details.title;
  document.getElementById("modal-product-price").textContent = details.price;
  document.getElementById("modal-product-description").textContent = details.description;
  document.getElementById("modal-delivery-text").textContent = details.delivery;
  document.getElementById("modal-product-image").src = image || `${product}.jpg`;
  document.getElementById("modal-product-image").alt = details.title;
  
  // Update delivery feature color
  const deliveryFeature = document.getElementById("modal-delivery-feature");
  if (details.isFreeDelivery) {
    deliveryFeature.style.color = "var(--green)";
  } else {
    deliveryFeature.style.color = "var(--text)";
  }
  
  // Setup add to cart button
  const addBtn = document.getElementById("modal-add-to-cart");
  addBtn.onclick = () => {
    // Add to cart logic
    const existing = cart.find(i => i.size === product);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ size: product, price: Number(price), qty: 1 });
    }
    renderCart();
    showNotification(`✓ تمت إضافة ${product} إلى الطلب`);
    closeProductModal();
    
    // Scroll to cart
    setTimeout(() => {
      document.getElementById("cart-summary")?.scrollIntoView({ 
        behavior: "smooth", 
        block: "nearest" 
      });
    }, 300);
  };
  
  // Show modal
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeProductModal(event) {
  if (event && event.target.closest(".product-modal-content") && 
      !event.target.classList.contains("product-modal") &&
      !event.target.classList.contains("modal-close-btn") &&
      !event.target.closest(".btn-secondary")) {
    return; // Don't close if clicking inside modal content
  }
  
  const modal = document.getElementById("product-modal");
  if (modal) {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }
}

window.openProductModal = openProductModal;
window.closeProductModal = closeProductModal;

// ═══════════════════════════════════════════
// CART
// ═══════════════════════════════════════════
let cart = JSON.parse(localStorage.getItem("cart") || "[]");

function updateCartBadge() {
  const badge = document.getElementById("cart-badge");
  if (!badge) return;
  const total = cart.reduce((s, i) => s + i.qty, 0);
  badge.textContent = total;
  badge.classList.toggle("hidden", total === 0);
}

function showNotification(text) {
  const el = document.getElementById("notification");
  if (!el) return;
  el.textContent = text;
  el.classList.remove("hidden");
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.classList.add("hidden"), 500);
  }, 2800);
}

function updateTotals() {
  let productsTotal = 0, totalLiters = 0;
  cart.forEach(i => { productsTotal += i.price * i.qty; totalLiters += parseInt(i.size) * i.qty; });
  const delivery   = cart.length > 0 ? (totalLiters >= 5 ? 0 : 25) : 0;
  const grandTotal = productsTotal + delivery;

  const el1 = document.getElementById("cart-total");
  const el2 = document.getElementById("delivery-cost");
  const el3 = document.getElementById("grand-total");
  if (el1) el1.textContent = productsTotal.toLocaleString("ar-MA");
  if (el2) el2.textContent = delivery === 0 && cart.length > 0 ? "مجاني 🎉" : delivery + " درهم";
  if (el3) el3.textContent = grandTotal.toLocaleString("ar-MA");

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartBadge();
  return { productsTotal, delivery, grandTotal, totalLiters };
}

function renderCart() {
  const el = document.getElementById("cart-items");
  if (!el) return;
  el.innerHTML = "";

  if (cart.length === 0) {
    el.innerHTML = `<li style="justify-content:center;color:rgba(255,255,255,0.5);font-size:0.95rem;padding:16px;">السلة فارغة</li>`;
  } else {
    cart.forEach((item, index) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <div class="cart-item-info">زيت ${item.size} — ${item.price} درهم</div>
        <div class="cart-item-qty-controls">
          <button class="qty-btn decrease" data-index="${index}">−</button>
          <span class="qty-display">${item.qty}</span>
          <button class="qty-btn increase" data-index="${index}">+</button>
        </div>
      `;
      el.appendChild(li);
    });
    el.querySelectorAll(".increase").forEach(btn =>
      btn.addEventListener("click", () => { cart[+btn.dataset.index].qty++; renderCart(); })
    );
    el.querySelectorAll(".decrease").forEach(btn =>
      btn.addEventListener("click", () => {
        const i = +btn.dataset.index;
        if (cart[i].qty > 1) cart[i].qty--; else cart.splice(i, 1);
        renderCart();
      })
    );
  }
  updateTotals();
}

// ═══════════════════════════════════════════
// SAVE ORDER TO FIRESTORE
// ═══════════════════════════════════════════
async function saveOrder(formData) {
  const user = auth.currentUser;
  const { productsTotal, delivery, grandTotal, totalLiters } = updateTotals();

  const order = {
    uid:        user?.uid || "guest",
    userName:   formData.name,
    userPhone:  formData.phone,
    userEmail:  user?.email || "",
    city:       formData.city,
    notes:      formData.notes,
    items:      JSON.parse(JSON.stringify(cart)),
    productsTotal,
    delivery,
    grandTotal,
    totalLiters,
    status:     "pending",
    createdAt:  serverTimestamp()
  };

  const docRef = await addDoc(collection(db, "orders"), order);
  return docRef.id;
}

function buildWhatsAppMessage(formData, orderId = "") {
  const { productsTotal, delivery, grandTotal, totalLiters } = updateTotals();
  let msg = "السلام عليكم\nأريد طلب زيت زيتون العطاوية:\n\n";
  cart.forEach(item => { msg += `• زيت ${item.size} × ${item.qty}\n`; });
  msg += `\nالمجموع: ${productsTotal.toLocaleString("ar-MA")} درهم`;
  msg += `\nالتوصيل: ${totalLiters >= 5 ? "مجاني 🎉" : "25 درهم"}`;
  msg += `\nالمجموع الكلي: ${grandTotal.toLocaleString("ar-MA")} درهم\n`;
  if (formData.name)  msg += `\nالاسم: ${formData.name}`;
  if (formData.phone) msg += `\nالهاتف: ${formData.phone}`;
  if (formData.city)  msg += `\nالمدينة: ${formData.city}`;
  if (formData.notes) msg += `\nملاحظات: ${formData.notes}`;
  if (orderId)        msg += `\n\nرقم الطلب: #${orderId.slice(-6).toUpperCase()}`;
  msg += "\n\nشكراً مقدماً 🙏";
  return msg;
}

// ═══════════════════════════════════════════
// AUDIO RECORDING FOR REVIEWS
// ═══════════════════════════════════════════

let mediaRecorder = null;
let audioChunks = [];
let audioBlob = null;
let recordingTimer = null;
let recordingSeconds = 0;
const MAX_RECORDING_TIME = 60; // 60 seconds max

function initAudioRecording() {
  const startBtn = document.getElementById("start-recording");
  const removeBtn = document.getElementById("remove-audio");
  
  if (startBtn) {
    startBtn.addEventListener("click", toggleRecording);
  }
  
  if (removeBtn) {
    removeBtn.addEventListener("click", removeAudio);
  }
}

async function toggleRecording() {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    stopRecording();
  } else {
    await startRecording();
  }
}

async function startRecording() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];
    recordingSeconds = 0;
    
    mediaRecorder.ondataavailable = (e) => {
      audioChunks.push(e.data);
    };
    
    mediaRecorder.onstop = () => {
      audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const audioUrl = URL.createObjectURL(audioBlob);
      
      const audioPlayer = document.getElementById("audio-player");
      audioPlayer.src = audioUrl;
      
      document.getElementById("audio-preview").classList.remove("hidden");
      
      // Stop all tracks
      stream.getTracks().forEach(track => track.stop());
    };
    
    mediaRecorder.start();
    updateRecordingUI(true);
    
    // Timer
    recordingTimer = setInterval(() => {
      recordingSeconds++;
      updateTimerDisplay();
      
      if (recordingSeconds >= MAX_RECORDING_TIME) {
        stopRecording();
      }
    }, 1000);
    
  } catch (err) {
    console.error("Error accessing microphone:", err);
    alert("لا يمكن الوصول إلى الميكروفون. تأكد من السماح بالوصول.");
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    clearInterval(recordingTimer);
    updateRecordingUI(false);
  }
}

function updateRecordingUI(isRecording) {
  const startBtn = document.getElementById("start-recording");
  const recordIcon = document.getElementById("record-icon");
  const recordText = document.getElementById("record-text");
  const timer = document.getElementById("recording-timer");
  
  if (isRecording) {
    startBtn.classList.add("recording");
    recordIcon.textContent = "⏸️";
    recordText.textContent = "إيقاف التسجيل";
    timer.classList.remove("hidden");
  } else {
    startBtn.classList.remove("recording");
    recordIcon.textContent = "🎤";
    recordText.textContent = "ابدأ التسجيل";
    timer.classList.add("hidden");
  }
}

function updateTimerDisplay() {
  const timer = document.getElementById("recording-timer");
  const minutes = Math.floor(recordingSeconds / 60);
  const seconds = recordingSeconds % 60;
  timer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function removeAudio() {
  audioBlob = null;
  document.getElementById("audio-preview").classList.add("hidden");
  document.getElementById("audio-player").src = "";
  recordingSeconds = 0;
}

// Upload audio to Firebase Storage
async function uploadAudioToStorage(audioBlob, reviewId) {
  if (!audioBlob) return null;
  
  try {
    const { getStorage, ref, uploadBytes, getDownloadURL } = await import(
      "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js"
    );
    
    const storage = getStorage(app);
    const audioRef = ref(storage, `reviews-audio/${reviewId}.webm`);
    
    await uploadBytes(audioRef, audioBlob);
    const audioUrl = await getDownloadURL(audioRef);
    
    return audioUrl;
  } catch (err) {
    console.error("Error uploading audio:", err);
    return null;
  }
}

// ═══════════════════════════════════════════
// REVIEWS SYSTEM
// ═══════════════════════════════════════════

// Star rating input
function initStarRating() {
  const stars = document.querySelectorAll(".stars-input .star");
  const ratingInput = document.getElementById("rating-value");
  
  stars.forEach(star => {
    star.addEventListener("click", () => {
      const value = parseInt(star.dataset.value);
      ratingInput.value = value;
      
      stars.forEach((s, i) => {
        if (i < value) s.classList.add("active");
        else s.classList.remove("active");
      });
    });
    
    star.addEventListener("mouseenter", () => {
      const value = parseInt(star.dataset.value);
      stars.forEach((s, i) => {
        if (i < value) s.classList.add("active");
        else s.classList.remove("active");
      });
    });
  });
  
  document.querySelector(".stars-input")?.addEventListener("mouseleave", () => {
    const currentValue = parseInt(ratingInput.value);
    stars.forEach((s, i) => {
      if (i < currentValue) s.classList.add("active");
      else s.classList.remove("active");
    });
  });
  
  // Set default 5 stars
  stars.forEach(s => s.classList.add("active"));
}

// Load reviews from Firestore
let allReviewsData = []; // Store all reviews globally
let showingAllReviews = false;

async function loadReviews() {
  const el = document.getElementById("reviews-list");
  const showMoreBtn = document.getElementById("reviews-show-more");
  if (!el) return;

  try {
    const q = query(collection(db, "reviews"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);

    if (snap.empty) {
      el.innerHTML = `<div class="reviews-empty">📝 كن أول من يترك تعليقاً على منتجنا</div>`;
      showMoreBtn?.classList.add("hidden");
      return;
    }

    allReviewsData = snap.docs.map(d => d.data());
    renderReviews();

    // DEBUG: Log number of reviews
    console.log("Nombre total d'avis:", allReviewsData.length);
    console.log("Bouton show-more element:", showMoreBtn);

    // Show "Show More" button only if more than 2 reviews
    if (allReviewsData.length > 2) {
      console.log("✅ Affichage du bouton 'عرض المزيد'");
      if (showMoreBtn) {
        showMoreBtn.classList.remove("hidden");
        showMoreBtn.style.display = ""; // Force display
      }
    } else {
      console.log("❌ Masquage du bouton (", allReviewsData.length, "avis seulement)");
      if (showMoreBtn) {
        showMoreBtn.classList.add("hidden");
        showMoreBtn.style.display = "none";
      }
    }

    // Real-time updates
    onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach(change => {
        if (change.type === "added" && !snap.docs.find(d => d.id === change.doc.id)) {
          loadReviews(); // Reload if new review added
        }
      });
    });
  } catch (err) {
    console.error("Error loading reviews:", err);
    el.innerHTML = `<div class="reviews-empty">⚠️ خطأ في تحميل التعليقات</div>`;
  }
}

function renderReviews() {
  const el = document.getElementById("reviews-list");
  if (!el) return;

  const reviewsToShow = showingAllReviews ? allReviewsData : allReviewsData.slice(0, 2);

  el.innerHTML = allReviewsData.map((review, index) => {
    const date = review.createdAt?.toDate
      ? review.createdAt.toDate().toLocaleDateString("ar-MA", { year: "numeric", month: "short", day: "numeric" })
      : "مؤخراً";
    
    const stars = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
    const initial = (review.userName || "م").charAt(0).toUpperCase();
    
    // Hide reviews after index 1 (first 2 are visible)
    const hiddenClass = !showingAllReviews && index >= 2 ? "hidden-review" : "";
    
    // Audio player if exists
    const audioHtml = review.audioUrl 
      ? `<div class="review-audio">
           <audio controls preload="metadata">
             <source src="${review.audioUrl}" type="audio/webm">
             المتصفح لا يدعم تشغيل الصوت
           </audio>
         </div>`
      : "";
    
    return `
      <div class="review-card ${hiddenClass}">
        <div class="review-header">
          <div class="review-avatar">${initial}</div>
          <div class="review-user-info">
            <div class="review-user-name">${review.userName || "عميل"}</div>
            <div class="review-date">${date}</div>
          </div>
        </div>
        <div class="review-stars">${stars}</div>
        <p class="review-text">${review.text}</p>
        ${audioHtml}
        ${review.verified ? '<span class="review-verified">✓ عميل موثوق</span>' : ''}
      </div>
    `;
  }).join("");
}

// Toggle show all/less reviews
window.toggleReviews = function() {
  showingAllReviews = !showingAllReviews;
  renderReviews();
  
  const toggleText = document.getElementById("toggle-text");
  if (toggleText) {
    toggleText.innerHTML = showingAllReviews ? "⬆ عرض أقل" : "⬇ عرض المزيد";
  }
  
  // Scroll to reviews section when collapsing
  if (!showingAllReviews) {
    document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

// Submit review
async function submitReview(e) {
  e.preventDefault();
  
  const user = auth.currentUser;
  if (!user) {
    alert("يجب تسجيل الدخول لترك تعليق");
    return;
  }

  const rating = parseInt(document.getElementById("rating-value").value);
  const text = document.getElementById("review-text").value.trim();
  const errEl = document.getElementById("review-error");

  if (!text || text.length < 10) {
    showFormError(errEl, "التعليق قصير جداً (10 أحرف على الأقل)");
    return;
  }

  const submitBtn = e.target.querySelector("button[type='submit']");
  submitBtn.textContent = "⏳ جاري النشر...";
  submitBtn.disabled = true;

  try {
    // Check if user has orders (verified customer)
    const ordersSnap = await getDocs(
      query(collection(db, "orders"), where("uid", "==", user.uid))
    );
    const hasOrders = !ordersSnap.empty;

    // Create review document first to get ID
    const reviewData = {
      uid: user.uid,
      userName: user.displayName || "عميل",
      userEmail: user.email,
      rating,
      text,
      verified: hasOrders,
      audioUrl: null, // Will be updated if audio exists
      createdAt: serverTimestamp()
    };

    const reviewRef = await addDoc(collection(db, "reviews"), reviewData);
    
    // Upload audio if exists
    if (audioBlob) {
      submitBtn.textContent = "⏳ جاري رفع الصوت...";
      const audioUrl = await uploadAudioToStorage(audioBlob, reviewRef.id);
      
      if (audioUrl) {
        // Update review with audio URL
        await updateDoc(reviewRef, { audioUrl });
      }
    }

    // Reset form
    document.getElementById("review-form").reset();
    document.querySelectorAll(".stars-input .star").forEach(s => s.classList.add("active"));
    document.getElementById("rating-value").value = "5";
    removeAudio(); // Clear audio
    
    showNotification("✓ تم نشر تعليقك بنجاح!");
    loadReviews();
  } catch (err) {
    showFormError(errEl, "حدث خطأ، حاول مجدداً");
    console.error(err);
  } finally {
    submitBtn.textContent = "✍️ نشر التعليق";
    submitBtn.disabled = false;
  }
}

// Toggle review form visibility based on auth
function updateReviewFormVisibility(user) {
  const formWrap = document.getElementById("review-form-wrap");
  const loginPrompt = document.getElementById("review-login-prompt");
  
  if (user) {
    formWrap?.classList.remove("hidden");
    loginPrompt?.classList.add("hidden");
  } else {
    formWrap?.classList.add("hidden");
    loginPrompt?.classList.remove("hidden");
  }
}

// ═══════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  initPWA();
  initSlider(); // Initialize product slider

  // Burger
  const burgerBtn = document.getElementById("burger-btn");
  const navLinks  = document.getElementById("nav-links");
  if (burgerBtn && navLinks) {
    burgerBtn.addEventListener("click", () => {
      burgerBtn.classList.toggle("open");
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      burgerBtn.classList.remove("open");
      navLinks.classList.remove("open");
    }));
  }

  // Scroll to top
  const scrollBtn = document.getElementById("scroll-top");
  if (scrollBtn) {
    window.addEventListener("scroll", () => scrollBtn.classList.toggle("visible", window.scrollY > 400));
    scrollBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // Add to cart buttons
  document.querySelectorAll(".order-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".product-card");
      if (!card) return;
      const size  = card.dataset.size;
      const price = Number(card.dataset.price);
      const existing = cart.find(i => i.size === size);
      if (existing) existing.qty++;
      else cart.push({ size, price, qty: 1 });
      renderCart();
      showNotification(`✓ تمت إضافة ${size} إلى الطلب`);
      btn.style.transform = "scale(0.92)";
      setTimeout(() => btn.style.transform = "scale(1)", 160);
      setTimeout(() => document.getElementById("cart-summary")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 350);
    });
  });

  // Clear cart
  document.getElementById("clear-cart-btn")?.addEventListener("click", () => {
    if (confirm("هل أنت متأكد من تفريغ السلة؟")) {
      cart = []; renderCart(); showNotification("تم تفريغ السلة");
    }
  });

  // WhatsApp btn for GUEST users (not logged in)
  document.getElementById("whatsapp-btn-guest")?.addEventListener("click", () => {
    if (cart.length === 0) return alert("الرجاء إضافة منتج إلى الطلب");
    const msg = buildWhatsAppMessage({});
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
  });

  // Validate order btn for LOGGED users
  document.getElementById("validate-order-btn")?.addEventListener("click", () => {
    if (cart.length === 0) return alert("الرجاء إضافة منتج إلى الطلب");
    
    // Scroll to order form
    const orderFormSection = document.getElementById("contact");
    if (orderFormSection) {
      orderFormSection.scrollIntoView({ behavior: "smooth", block: "start" });
      
      // Highlight form after scroll
      setTimeout(() => {
        const form = document.getElementById("order-form");
        if (form) {
          form.style.animation = "highlightForm 1s ease";
          setTimeout(() => form.style.animation = "", 1000);
        }
      }, 800);
    }
  });

  // Order form + save to Firebase
  document.getElementById("order-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (cart.length === 0) return alert("الرجاء إضافة منتج إلى الطلب");

    const submitBtn = e.target.querySelector("button[type='submit']");
    submitBtn.textContent = "⏳ جاري الإرسال...";
    submitBtn.disabled = true;

    const formData = {
      name:  document.getElementById("name")?.value.trim()  || "",
      phone: document.getElementById("phone")?.value.trim() || "",
      city:  document.getElementById("city")?.value.trim()  || "",
      notes: document.getElementById("notes")?.value.trim() || ""
    };

    try {
      const orderId = await saveOrder(formData);
      const msg = buildWhatsAppMessage(formData, orderId);
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
      cart = []; renderCart();
      showNotification(`✓ تم حفظ طلبك #${orderId.slice(-6).toUpperCase()}`);
      e.target.reset();
    } catch (err) {
      alert("خطأ في الحفظ: " + err.message);
    } finally {
      submitBtn.textContent = "📲 إرسال عبر واتساب وحفظ الطلب";
      submitBtn.disabled = false;
    }
  });

  // Intersection Observer
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.style.opacity = "1";
        en.target.style.transform = "translateY(0)";
        observer.unobserve(en.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".product-card, .process-step, .stat-item, .about-list li, .contact-card").forEach(el => {
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    el.style.transition = "opacity 0.5s ease, transform 0.5s ease";
    observer.observe(el);
  });

  renderCart();
  updateCartBadge();
  
  // Initialize reviews system
  initStarRating();
  loadReviews();
  initAudioRecording(); // Initialize audio recording
  
  // Review form submission
  document.getElementById("review-form")?.addEventListener("submit", submitReview);
  
  // Force initial cart buttons state (before auth loads)
  setTimeout(() => {
    const user = auth.currentUser;
    const whatsappBtnGuest = document.getElementById("whatsapp-btn-guest");
    const validateOrderBtn = document.getElementById("validate-order-btn");
    
    if (user) {
      whatsappBtnGuest?.classList.add("hidden");
      validateOrderBtn?.classList.remove("hidden");
    } else {
      whatsappBtnGuest?.classList.remove("hidden");
      validateOrderBtn?.classList.add("hidden");
    }
  }, 100);
});
