// ═══════════════════════════════════════════
// Firebase Config
// ═══════════════════════════════════════════
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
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

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

const WHATSAPP_NUMBER = "212657573768";
const ADMIN_PASSWORD  = "admin123"; // ⚠️ Change this!

const STATUSES = [
  { key: "pending",   label: "في انتظار التأكيد", icon: "⏳", class: "status-pending" },
  { key: "confirmed", label: "تم التأكيد",         icon: "✅", class: "status-confirmed" },
  { key: "preparing", label: "قيد التحضير",        icon: "📦", class: "status-preparing" },
  { key: "shipped",   label: "تم الشحن",           icon: "🚚", class: "status-shipped" },
  { key: "delivered", label: "تم التوصيل",         icon: "🎉", class: "status-delivered" },
  { key: "cancelled", label: "ملغي",               icon: "❌", class: "status-cancelled" }
];

function getStatusInfo(key) { return STATUSES.find(s => s.key === key) || STATUSES[0]; }

// ═══════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════
let allOrders    = [];
let currentFilter = "all";
let currentSearch = "";
let unsubscribe   = null; // Firestore real-time listener

// ═══════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════
window.adminLogin = function(e) {
  e.preventDefault();
  const pwd   = document.getElementById("admin-pwd").value;
  const errEl = document.getElementById("admin-login-error");

  if (pwd !== ADMIN_PASSWORD) {
    errEl.textContent = "كلمة المرور غير صحيحة";
    errEl.classList.remove("hidden");
    setTimeout(() => errEl.classList.add("hidden"), 3000);
    return;
  }

  sessionStorage.setItem("admin_auth", "1");
  showDashboard();
};

window.adminLogout = function() {
  sessionStorage.removeItem("admin_auth");
  if (unsubscribe) unsubscribe();
  document.getElementById("admin-dashboard").classList.add("hidden");
  document.getElementById("admin-login").style.display = "flex";
};

function showDashboard() {
  document.getElementById("admin-login").style.display = "none";
  document.getElementById("admin-dashboard").classList.remove("hidden");
  startRealtimeListener();
}

// ═══════════════════════════════════════════
// REAL-TIME LISTENER – Firestore
// ═══════════════════════════════════════════
function startRealtimeListener() {
  const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));

  unsubscribe = onSnapshot(q, (snapshot) => {
    allOrders = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    updateStats();
    renderOrders();

    // Flash badge on new orders
    const newPending = snapshot.docChanges().filter(c => c.type === "added" && c.doc.data().status === "pending");
    if (newPending.length > 0 && allOrders.length > newPending.length) {
      showAdminToast(`🔔 طلب جديد وصل! (${newPending.length})`);
    }
  }, (err) => {
    console.error("Firestore error:", err);
    showAdminToast("⚠️ خطأ في الاتصال بقاعدة البيانات");
  });
}

// ═══════════════════════════════════════════
// STATS
// ═══════════════════════════════════════════
function updateStats() {
  document.getElementById("stat-total").textContent   = allOrders.length;
  document.getElementById("stat-pending").textContent = allOrders.filter(o => o.status === "pending").length;
  document.getElementById("stat-shipped").textContent = allOrders.filter(o => ["shipped","preparing"].includes(o.status)).length;
  const revenue = allOrders.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.grandTotal || 0), 0);
  document.getElementById("stat-revenue").textContent = revenue.toLocaleString("ar-MA") + " DHS";
}

// ═══════════════════════════════════════════
// RENDER ORDERS
// ═══════════════════════════════════════════
function renderOrders() {
  const el = document.getElementById("orders-list");
  if (!el) return;

  let filtered = [...allOrders];

  if (currentFilter !== "all") {
    filtered = filtered.filter(o => o.status === currentFilter);
  }

  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    filtered = filtered.filter(o =>
      o.userName?.toLowerCase().includes(q) ||
      o.userPhone?.includes(q) ||
      o.city?.toLowerCase().includes(q) ||
      o.id?.includes(q)
    );
  }

  if (filtered.length === 0) {
    el.innerHTML = `<div class="adm-empty"><span>📭</span><p>لا توجد طلبات</p></div>`;
    return;
  }

  el.innerHTML = filtered.map(order => {
    const statusInfo = getStatusInfo(order.status);
    const date = order.createdAt?.toDate
      ? order.createdAt.toDate().toLocaleDateString("ar-MA", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
      : "—";
    const itemsSummary = (order.items || []).map(i => `${i.size}×${i.qty}`).join("، ");

    return `
      <div class="adm-order-card" onclick="openOrderDetail('${order.id}')">
        <div class="adm-order-left">
          <h3>#${order.id.slice(-6).toUpperCase()} – ${order.userName || "ضيف"}</h3>
          <div class="adm-order-meta">
            <span>📞 ${order.userPhone || "—"}</span>
            <span>📍 ${order.city || "—"}</span>
            <span class="highlight">💰 ${order.grandTotal || 0} درهم</span>
            <span>🫒 ${itemsSummary}</span>
            <span>🕐 ${date}</span>
          </div>
        </div>
        <div class="adm-order-right">
          <span class="status-badge ${statusInfo.class}">${statusInfo.icon} ${statusInfo.label}</span>
          <button class="adm-btn adm-btn-outline adm-btn-sm" onclick="event.stopPropagation();openOrderDetail('${order.id}')">تفاصيل ←</button>
        </div>
      </div>
    `;
  }).join("");
}

window.setFilter = function(btn, status) {
  document.querySelectorAll(".adm-filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  currentFilter = status;
  renderOrders();
};

window.filterOrders = function() {
  currentSearch = document.getElementById("search-input")?.value.trim() || "";
  renderOrders();
};

// ═══════════════════════════════════════════
// ORDER DETAIL
// ═══════════════════════════════════════════
window.openOrderDetail = async function(orderId) {
  const order = allOrders.find(o => o.id === orderId);
  if (!order) return;

  const el = document.getElementById("order-detail");
  const date = order.createdAt?.toDate
    ? order.createdAt.toDate().toLocaleDateString("ar-MA", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })
    : "—";
  const statusInfo   = getStatusInfo(order.status);
  const statusOptions = STATUSES.map(s =>
    `<option value="${s.key}" ${s.key === order.status ? "selected" : ""}>${s.icon} ${s.label}</option>`
  ).join("");

  const itemsHtml = (order.items || []).map(item =>
    `<div class="order-item-line"><span>زيت ${item.size} × ${item.qty}</span><span>${item.price * item.qty} درهم</span></div>`
  ).join("");

  el.innerHTML = `
    <div class="order-detail-section">
      <h4>🙋 معلومات العميل</h4>
      <div class="order-detail-row"><label>الاسم</label><span>${order.userName || "ضيف"}</span></div>
      <div class="order-detail-row"><label>الهاتف</label><span>${order.userPhone || "—"}</span></div>
      <div class="order-detail-row"><label>البريد</label><span>${order.userEmail || "—"}</span></div>
      <div class="order-detail-row"><label>المدينة</label><span>${order.city || "—"}</span></div>
      ${order.notes ? `<div class="order-detail-row"><label>ملاحظات</label><span>${order.notes}</span></div>` : ""}
      <div class="order-detail-row"><label>تاريخ الطلب</label><span>${date}</span></div>
    </div>

    <div class="order-detail-section">
      <h4>🫒 المنتجات</h4>
      ${itemsHtml}
      <div class="total-section">
        <div class="row"><span>المجموع</span><span>${order.productsTotal || 0} درهم</span></div>
        <div class="row"><span>التوصيل</span><span>${order.delivery === 0 ? "مجاني 🎉" : (order.delivery || 0) + " درهم"}</span></div>
        <div class="row grand"><span>الإجمالي</span><span>${order.grandTotal || 0} درهم</span></div>
      </div>
    </div>

    <div class="order-detail-section">
      <h4>📋 تحديث الحالة</h4>
      <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:12px">
        الحالة الحالية: <span class="status-badge ${statusInfo.class}">${statusInfo.icon} ${statusInfo.label}</span>
      </p>
      <div class="status-select-wrap">
        <select id="status-select-${order.id}" class="status-select">${statusOptions}</select>
        <button class="adm-btn adm-btn-primary" onclick="updateOrderStatus('${order.id}')">💾 حفظ</button>
      </div>
    </div>

    <button class="whatsapp-action" onclick="contactViaWhatsApp('${order.userPhone}','${order.id}')">
      📲 تواصل مع العميل عبر واتساب
    </button>
  `;

  document.getElementById("order-modal").classList.remove("hidden");
};

window.closeOrderModal = function(e) {
  if (e.target === document.getElementById("order-modal")) {
    document.getElementById("order-modal").classList.add("hidden");
  }
};

// ═══════════════════════════════════════════
// UPDATE STATUS – Firestore
// ═══════════════════════════════════════════
window.updateOrderStatus = async function(orderId) {
  const select    = document.getElementById(`status-select-${orderId}`);
  if (!select) return;

  const newStatus = select.value;
  const order     = allOrders.find(o => o.id === orderId);
  if (!order) return;
  if (newStatus === order.status) return alert("الحالة لم تتغير");

  const btn = select.nextElementSibling;
  btn.textContent = "⏳";
  btn.disabled    = true;

  try {
    const orderRef = doc(db, "orders", orderId);
    await updateDoc(orderRef, {
      status: newStatus,
      updatedAt: serverTimestamp(),
      [`statusHistory.${newStatus}`]: serverTimestamp()
    });

    document.getElementById("order-modal").classList.add("hidden");
    showAdminToast(`✓ تم تحديث الطلب #${orderId.slice(-6).toUpperCase()} → ${getStatusInfo(newStatus).label}`);
  } catch (err) {
    alert("خطأ في التحديث: " + err.message);
  } finally {
    btn.textContent = "💾 حفظ";
    btn.disabled    = false;
  }
};

// ═══════════════════════════════════════════
// WHATSAPP CONTACT
// ═══════════════════════════════════════════
window.contactViaWhatsApp = function(phone, orderId) {
  if (!phone) return alert("لا يوجد رقم هاتف للعميل");
  const clean = phone.replace(/\D/g, "");
  const full  = clean.startsWith("212") ? clean : "212" + clean.replace(/^0/, "");
  const msg   = `السلام عليكم، بخصوص طلبكم #${orderId.slice(-6).toUpperCase()} من زيت زيتون العطاوية...`;
  window.open(`https://wa.me/${full}?text=${encodeURIComponent(msg)}`, "_blank");
};

// ═══════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════
function showAdminToast(msg) {
  let toast = document.getElementById("admin-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "admin-toast";
    toast.style.cssText = `
      position:fixed;bottom:28px;left:50%;transform:translateX(-50%) translateY(20px);
      background:#0b6623;color:white;padding:13px 28px;border-radius:999px;
      font-weight:700;font-size:0.95rem;z-index:9999;
      opacity:0;transition:all 0.4s;pointer-events:none;
      font-family:'Cairo',sans-serif;box-shadow:0 8px 28px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = "1";
  toast.style.transform = "translateX(-50%) translateY(0)";
  clearTimeout(toast._t);
  toast._t = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(20px)";
  }, 3500);
}

// ═══════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  if (sessionStorage.getItem("admin_auth") === "1") {
    showDashboard();
  }
});
