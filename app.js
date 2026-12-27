/* ==========================================================================
   السهم الفضي لغسيل السيارات في المواقف — دبي
   AL SAHM AL FEDI PARKING CAR WASHING
   Interactive State, Firebase Firestore Bookings, Smart WhatsApp & Offers Dashboard
   ========================================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyD61TEuf5ONLch9Tz-3NxjSoWwlHhsGSM0',
  authDomain: 'al-sahm-al-fedi-car-wash-fe8dc.firebaseapp.com',
  projectId: 'al-sahm-al-fedi-car-wash-fe8dc',
  storageBucket: 'al-sahm-al-fedi-car-wash-fe8dc.firebasestorage.app',
  messagingSenderId: '709935613583',
  appId: '1:709935613583:web:ac7745b7d14de112fa92fa',
  measurementId: 'G-C1FTSYD2FS'
};

let db = null;
try {
  const firebaseApp = initializeApp(firebaseConfig);
  db = getFirestore(firebaseApp);
} catch (err) {
  console.warn('Firebase initialization warning:', err);
}

(() => {
  'use strict';

  const STORAGE_KEY = 'al_sahm_al_fedi_state_v2';
  const OFFICIAL_LICENSE = '1386653';

  const DEFAULT_STATE = {
    whatsappNumber: '971501541534',
    displayPhone: '+971 50 154 1534',
    commercialLicense: OFFICIAL_LICENSE,
    workingHours: 'يومياً من 7:00 صباحاً حتى 11:00 مساءً',
    corePackages: {
      salon: {
        id: 'core-salon',
        title: 'باقة الغسيل العادي - صالون (Sedan)',
        enTitle: 'Standard Wash — Sedan',
        tag: 'الأكثر اختياراً للسيارات الصغيرة',
        price: 60,
        currency: 'درهم إماراتي',
        vehicleType: 'صالون',
        features: [
          'غسيل داخلي وخارجي شامل بمواد آمنة ومتوازنة الحموضة على الطلاء',
          'تنظيف كامل للمقصورة والمقاعد والكونسول',
          'تعطير المقصورة بعطر فاخر يدوم طويلاً',
          'تلميع الإطارات والجنوط بملمع احترافي غير دهني'
        ]
      },
      suv: {
        id: 'core-suv',
        title: 'باقة الغسيل العادي - دفع رباعي / الفورويل (SUV / 4x4)',
        enTitle: 'Standard Wash — SUV / 4x4',
        tag: 'مخصصة لسيارات الدفع الرباعي',
        price: 70,
        currency: 'درهم إماراتي',
        vehicleType: 'دفع رباعي',
        features: [
          'غسيل داخلي وخارجي شامل مخصص للأبعاد الكبيرة والأسطح المرتفعة',
          'تنظيف كامل للمقصورة الواسعة وصفوف المقاعد',
          'تعطير المقصورة بعطر فاخر يدوم طويلاً',
          'تلميع الإطارات والجنوط بملمع احترافي مقاوم للغبار'
        ]
      }
    },
    offers: [
      {
        id: 'offer-sub-salon',
        title: 'اشتراك شهري - سيارات صالون (4 غسلات)',
        category: 'اشتراك شهري',
        vehicleType: 'صالون',
        priceText: '200 درهم',
        originalPriceText: '240 درهم',
        badge: 'وفر 40 درهم',
        description: 'باقة شهرية عملية لسيارتك في موقف المنزل أو العمل تشمل 4 غسلات شاملة طوال الشهر.',
        features: [
          '4 غسلات داخلية وخارجية شاملة خلال 30 يوماً',
          'أولوية في جدولة المواعيد داخل جميع مواقف دبي',
          'تعطير المقصورة وتلميع الإطارات في كل زيارة',
          'إمكانية تعديل موعد الغسيل عبر واتساب بمرونة'
        ],
        active: true
      },
      {
        id: 'offer-sub-suv',
        title: 'اشتراك شهري - دفع رباعي 4x4 / SUV (4 غسلات)',
        category: 'اشتراك شهري',
        vehicleType: 'دفع رباعي',
        priceText: '240 درهم',
        originalPriceText: '280 درهم',
        badge: 'وفر 40 درهم',
        description: 'عناية شهرية متكاملة لسيارات الدفع الرباعي والعائلية أينما كانت مركونة في دبي.',
        features: [
          '4 غسلات شاملة داخلية وخارجية لسيارتك طوال الشهر',
          'تلميع احترافي للإطارات وتنظيف عميق للدواسات',
          'تعطير فاخر للمقصورة في كل زيارة',
          'وصول مباشر لمواقف الأبراج السكنية والمكاتب'
        ],
        active: true
      },
      {
        id: 'offer-seasonal-gloss',
        title: 'العرض الموسمي: غسيل شامل + طبقة لمعان سريعة',
        category: 'عرض موسمي',
        vehicleType: 'الكل',
        priceText: '95 درهم',
        originalPriceText: '130 درهم',
        badge: 'خصم موسمي',
        description: 'احمِ طلاء سيارتك من حرارة وغبار دبي مع غسيل متكامل وطبقة شمع سريعة تعزز اللمعان.',
        features: [
          'متوفر لسيارات الصالون (95 درهم) والدفع الرباعي (110 درهم)',
          'طبقة حماية ولمعان سريعة آمنة على النانو والسيراميك',
          'تنظيف دقيق للزجاج والمرايا والجنوط',
          'تعطير المقصورة بعطر السهم الفضي المميز'
        ],
        active: true
      },
      {
        id: 'offer-promo-group',
        title: 'عرض المواقف المشتركة والأساطيل (سيارتان فأكثر)',
        category: 'باقة ترويجية',
        vehicleType: 'الكل',
        priceText: 'خصم 15%',
        originalPriceText: '',
        badge: 'عرض ترويجي',
        description: 'مثالي للعائلات والجيران والشركات عند طلب غسيل سيارتين أو أكثر في نفس الموقف والوقت.',
        features: [
          'يطبق الخصم فوراً على باقات الصالون والدفع الرباعي',
          'إدارة واحدة وسريعة لسيارات العائلة أو الموظفين',
          'فريق متنقل مجهز بالكامل للوصول لأي موقف في دبي',
          'قابل للتخصيص للطلبات الشهرية والأسبوعية للشركات'
        ],
        active: true
      }
    ]
  };

  let state = loadState();
  let currentView = 'main';
  let activeOfferFilter = 'الكل';
  let editingOfferId = null;
  let pendingDeleteId = null;
  let pendingResetConfirm = false;

  // ---------- Helpers ----------
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        whatsappNumber: sanitizePhone(parsed.whatsappNumber || DEFAULT_STATE.whatsappNumber),
        displayPhone: parsed.displayPhone || DEFAULT_STATE.displayPhone,
        workingHours: parsed.workingHours || DEFAULT_STATE.workingHours,
        corePackages: {
          salon: Object.assign({}, DEFAULT_STATE.corePackages.salon, parsed.corePackages?.salon || {}),
          suv: Object.assign({}, DEFAULT_STATE.corePackages.suv, parsed.corePackages?.suv || {})
        },
        offers: Array.isArray(parsed.offers) ? parsed.offers : deepClone(DEFAULT_STATE.offers)
      };
    } catch (err) {
      return deepClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors in restricted preview modes
    }
  }

  function sanitizePhone(val) {
    return String(val || '').replace(/[^\d]/g, '') || DEFAULT_STATE.whatsappNumber;
  }

  function formatDisplayPhone(digits) {
    const clean = sanitizePhone(digits);
    if (clean.startsWith('971') && clean.length === 12) {
      return `+971 ${clean.slice(3, 5)} ${clean.slice(5, 8)} ${clean.slice(8)}`;
    }
    return `+${clean}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function getCheckSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  }

  function getArrowSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>';
  }

  function buildWaUrl(text) {
    return `https://wa.me/${sanitizePhone(state.whatsappNumber)}?text=${encodeURIComponent(text)}`;
  }

  // ---------- View Switching ----------
  function switchView(viewName, scrollTargetId) {
    currentView = viewName;
    const mainView = document.getElementById('mainView');
    const dashView = document.getElementById('dashboardView');

    if (viewName === 'dashboard') {
      mainView.classList.add('hidden');
      dashView.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderDashboard();
    } else {
      dashView.classList.add('hidden');
      mainView.classList.remove('hidden');
      if (scrollTargetId) {
        requestAnimationFrame(() => {
          const target = document.getElementById(scrollTargetId);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    document.querySelectorAll('[data-nav-dash]').forEach((btn) => {
      btn.classList.toggle('active', viewName === 'dashboard');
    });

    closeMobileDrawer();
  }

  // ---------- Mobile Drawer ----------
  function openMobileDrawer() {
    document.getElementById('mobileDrawer')?.classList.add('open');
    document.getElementById('drawerBackdrop')?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    document.getElementById('mobileDrawer')?.classList.remove('open');
    document.getElementById('drawerBackdrop')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ---------- Render Dynamic WhatsApp Links & Contact ----------
  function syncContactLinks() {
    const quickText = 'مرحباً شركة السهم الفضي، أرغب في الاستفسار عن خدمات غسيل السيارات في المواقف بدبي.';
    const waHref = buildWaUrl(quickText);
    const display = state.displayPhone || formatDisplayPhone(state.whatsappNumber);

    document.querySelectorAll('[data-wa-quick]').forEach((el) => {
      el.setAttribute('href', waHref);
    });
    document.querySelectorAll('[data-tel-link]').forEach((el) => {
      el.setAttribute('href', `tel:+${sanitizePhone(state.whatsappNumber)}`);
    });
    document.querySelectorAll('[data-phone-display]').forEach((el) => {
      el.textContent = display;
    });

    const activeCount = state.offers.filter((o) => o.active).length;
    document.querySelectorAll('[data-active-offers-count]').forEach((el) => {
      el.textContent = String(activeCount);
    });
  }

  // ---------- Render Core Pricing Cards ----------
  function renderCorePackages() {
    const grid = document.getElementById('corePricingGrid');
    if (!grid) return;

    const salon = state.corePackages.salon;
    const suv = state.corePackages.suv;

    const imgSalon = window.__ASSETS__?.sedan || 'assets/sedan.jpg';
    const imgSuv = window.__ASSETS__?.suv || 'assets/suv.jpg';

    grid.innerHTML = [
      { data: salon, img: imgSalon, key: 'salon', featured: false },
      { data: suv, img: imgSuv, key: 'suv', featured: true }
    ]
      .map(
        ({ data, img, key, featured }) => `
        <article class="package-card ${featured ? 'featured' : ''}">
          <div class="package-media">
            <img src="${img}" alt="${escapeHtml(data.title)}" loading="lazy" />
            <span class="package-tag">${escapeHtml(data.tag)}</span>
          </div>
          <div class="package-body">
            <div class="package-top">
              <div>
                <h3 class="package-name">${escapeHtml(data.title)}</h3>
                <div class="package-en ltr">${escapeHtml(data.enTitle)}</div>
              </div>
              <div class="package-price">
                <span class="price-amount num">${escapeHtml(data.price)}</span>
                <span class="price-unit">${escapeHtml(data.currency)}</span>
              </div>
            </div>
            <ul class="package-features">
              ${(data.features || [])
                .map(
                  (feat) => `
                  <li>
                    <span class="check-icon">${getCheckSvg()}</span>
                    <span>${escapeHtml(feat)}</span>
                  </li>
                `
                )
                .join('')}
            </ul>
            <button type="button" class="btn ${featured ? 'btn-gold' : 'btn-silver-outline'} btn-block" data-select-core="${key}">
              <span>اختر الباقة واحجز الآن</span>
              ${getArrowSvg()}
            </button>
          </div>
        </article>
      `
      )
      .join('');

    // Update vehicle toggle sub-prices in booking form
    const salonSub = document.getElementById('togglePriceSalon');
    const suvSub = document.getElementById('togglePriceSuv');
    if (salonSub) salonSub.textContent = `ابتداءً من ${salon.price} درهم`;
    if (suvSub) suvSub.textContent = `ابتداءً من ${suv.price} درهم`;

    grid.querySelectorAll('[data-select-core]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-select-core');
        const pkg = state.corePackages[key];
        setVehicleType(pkg.vehicleType);
        const selectEl = document.getElementById('bookPackage');
        if (selectEl) selectEl.value = pkg.id;
        updateWhatsAppPreview();
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(`تم اختيار: ${pkg.title}`);
      });
    });
  }

  // ---------- Render Monthly Subscriptions & Promo Offers ----------
  function renderOffersSection() {
    const grid = document.getElementById('offersGrid');
    if (!grid) return;

    const activeOffers = state.offers.filter((o) => o.active);
    const filtered =
      activeOfferFilter === 'الكل'
        ? activeOffers
        : activeOffers.filter((o) => o.category === activeOfferFilter);

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="offers-empty">
          <p style="margin-bottom: 14px;">لا توجد عروض نشطة ضمن هذا التصنيف حالياً.</p>
          <button type="button" class="btn btn-silver-outline btn-sm" id="emptyOpenDashBtn">إضافة عرض جديد من لوحة العروض</button>
        </div>
      `;
      document.getElementById('emptyOpenDashBtn')?.addEventListener('click', () => switchView('dashboard'));
      return;
    }

    grid.innerHTML = filtered
      .map(
        (offer) => `
        <article class="offer-card">
          <div class="offer-card-head">
            <div class="offer-meta-row">
              <span class="offer-cat">${escapeHtml(offer.category)}</span>
              <span class="offer-vehicle">${escapeHtml(offer.vehicleType === 'الكل' ? 'صالون ودفع رباعي' : offer.vehicleType)}</span>
            </div>
            ${offer.badge ? `<span class="offer-cat" style="background: rgba(255,255,255,0.06); border-color: rgba(200,207,217,0.22); color: #eef1f6;">${escapeHtml(offer.badge)}</span>` : ''}
          </div>
          <h3 class="offer-title">${escapeHtml(offer.title)}</h3>
          <p class="offer-desc">${escapeHtml(offer.description)}</p>
          <ul class="offer-bullets">
            ${(offer.features || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
          <div class="offer-footer">
            <div class="offer-price-box">
              <span class="offer-price-now">${escapeHtml(offer.priceText)}</span>
              ${offer.originalPriceText ? `<span class="offer-price-old">${escapeHtml(offer.originalPriceText)}</span>` : ''}
            </div>
            <button type="button" class="btn btn-gold btn-sm" data-book-offer="${escapeHtml(offer.id)}">
              <span>احجز هذا العرض</span>
              ${getArrowSvg()}
            </button>
          </div>
        </article>
      `
      )
      .join('');

    grid.querySelectorAll('[data-book-offer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-book-offer');
        const offer = state.offers.find((o) => o.id === id);
        if (!offer) return;
        if (offer.vehicleType === 'صالون' || offer.vehicleType === 'دفع رباعي') {
          setVehicleType(offer.vehicleType);
        }
        const selectEl = document.getElementById('bookPackage');
        if (selectEl) selectEl.value = offer.id;
        updateWhatsAppPreview();
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(`تم اختيار العرض: ${offer.title}`);
      });
    });
  }

  // ---------- Booking Form Logic ----------
  function populateBookingPackageOptions() {
    const select = document.getElementById('bookPackage');
    if (!select) return;
    const prevValue = select.value;

    const salon = state.corePackages.salon;
    const suv = state.corePackages.suv;
    const activeOffers = state.offers.filter((o) => o.active);

    let html = `
      <optgroup label="الباقات الأساسية">
        <option value="${escapeHtml(salon.id)}">${escapeHtml(salon.title)} — ${escapeHtml(salon.price)} درهم</option>
        <option value="${escapeHtml(suv.id)}">${escapeHtml(suv.title)} — ${escapeHtml(suv.price)} درهم</option>
      </optgroup>
    `;

    if (activeOffers.length > 0) {
      html += `<optgroup label="الاشتراكات الشهرية والعروض النشطة">`;
      activeOffers.forEach((offer) => {
        html += `<option value="${escapeHtml(offer.id)}">${escapeHtml(offer.title)} (${escapeHtml(offer.priceText)})</option>`;
      });
      html += `</optgroup>`;
    }

    select.innerHTML = html;

    if (prevValue && select.querySelector(`option[value="${CSS.escape(prevValue)}"]`)) {
      select.value = prevValue;
    } else {
      const vType = document.getElementById('bookVehicleType')?.value || 'صالون';
      select.value = vType === 'دفع رباعي' ? suv.id : salon.id;
    }
  }

  function setVehicleType(type) {
    const hiddenInput = document.getElementById('bookVehicleType');
    if (hiddenInput) hiddenInput.value = type;

    document.querySelectorAll('[data-vehicle-btn]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-vehicle-btn') === type);
    });

    // Smartly switch between core packages when a core package is currently selected
    const selectEl = document.getElementById('bookPackage');
    if (selectEl) {
      if (selectEl.value === state.corePackages.salon.id || selectEl.value === state.corePackages.suv.id) {
        selectEl.value = type === 'دفع رباعي' ? state.corePackages.suv.id : state.corePackages.salon.id;
      }
    }

    updateWhatsAppPreview();
  }

  function getSelectedPackageDetails() {
    const selectEl = document.getElementById('bookPackage');
    const id = selectEl?.value || '';
    if (id === state.corePackages.salon.id) {
      const p = state.corePackages.salon;
      return {
        id: p.id,
        name: p.title,
        price: `${p.price} درهم`,
        priceNumeric: Number(p.price),
        label: `${p.title} (${p.price} درهم)`
      };
    }
    if (id === state.corePackages.suv.id) {
      const p = state.corePackages.suv;
      return {
        id: p.id,
        name: p.title,
        price: `${p.price} درهم`,
        priceNumeric: Number(p.price),
        label: `${p.title} (${p.price} درهم)`
      };
    }
    const offer = state.offers.find((o) => o.id === id);
    if (offer) {
      return {
        id: offer.id,
        name: offer.title,
        price: offer.priceText,
        priceNumeric: null,
        label: `${offer.title} (${offer.priceText})`
      };
    }
    const fallbackLabel = selectEl?.selectedOptions?.[0]?.textContent || 'باقة الغسيل العادي';
    return {
      id,
      name: fallbackLabel,
      price: '',
      priceNumeric: null,
      label: fallbackLabel
    };
  }

  function getSelectedPackageLabel() {
    return getSelectedPackageDetails().label;
  }

  async function saveBookingToFirestore(bookingData) {
    if (!db) return { saved: false, id: null, reason: 'unavailable' };
    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('firestore-timeout')), 4000)
      );
      const writePromise = addDoc(collection(db, 'bookings'), bookingData);
      const docRef = await Promise.race([writePromise, timeoutPromise]);
      return { saved: true, id: docRef.id, reason: null };
    } catch (err) {
      console.warn('Firestore booking save warning:', err);
      return { saved: false, id: null, reason: err?.code || err?.message || 'error' };
    }
  }

  function composeBookingMessage() {
    const name = document.getElementById('bookName')?.value.trim() || '—';
    const phone = document.getElementById('bookPhone')?.value.trim() || '—';
    const vehicleType = document.getElementById('bookVehicleType')?.value || 'صالون';
    const pkg = getSelectedPackageLabel();
    const location = document.getElementById('bookLocation')?.value.trim() || '—';
    const plate = document.getElementById('bookPlate')?.value.trim() || '—';
    const notes = document.getElementById('bookNotes')?.value.trim() || '';

    const lines = [
      'السلام عليكم، أرغب في تأكيد حجز غسيل سيارة عبر موقع السهم الفضي ✨',
      '———————————————',
      `👤 الاسم: ${name}`,
      `📞 رقم الهاتف: ${phone}`,
      `🚘 نوع السيارة: ${vehicleType}`,
      `🧼 الباقة المختارة: ${pkg}`,
      `📍 الموقع في دبي: ${location}`,
      `🔢 رقم اللوحة: ${plate}`
    ];

    if (notes) {
      lines.push(`📝 تفاصيل إضافية / رقم الموقف: ${notes}`);
    }

    lines.push('———————————————');
    lines.push('شركة السهم الفضي لغسيل السيارات في المواقف — دبي');

    return lines.join('\n');
  }

  function updateWhatsAppPreview() {
    const bubble = document.getElementById('waPreviewBubble');
    if (!bubble) return;
    const rawText = composeBookingMessage();
    const phone = document.getElementById('bookPhone')?.value.trim() || '—';
    const plate = document.getElementById('bookPlate')?.value.trim() || '—';
    let html = escapeHtml(rawText);
    if (phone !== '—') {
      const escPhone = escapeHtml(phone);
      html = html.replace(escPhone, `<bdi dir="ltr">${escPhone}</bdi>`);
    }
    if (plate !== '—') {
      const escPlate = escapeHtml(plate);
      html = html.replace(escPlate, `<bdi dir="ltr">${escPlate}</bdi>`);
    }
    bubble.innerHTML = html;
  }

  function validateField(inputId, errorId, condition) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    if (!input || !error) return true;
    input.classList.toggle('invalid', !condition);
    error.classList.toggle('visible', !condition);
    return condition;
  }

  async function handleBookingSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('bookName').value.trim();
    const phone = document.getElementById('bookPhone').value.trim();
    const vehicleType = document.getElementById('bookVehicleType')?.value || 'صالون';
    const location = document.getElementById('bookLocation').value.trim();
    const plate = document.getElementById('bookPlate').value.trim();
    const notes = document.getElementById('bookNotes')?.value.trim() || '';

    const ok1 = validateField('bookName', 'errName', name.length >= 2);
    const ok2 = validateField('bookPhone', 'errPhone', phone.replace(/[^\d]/g, '').length >= 8);
    const ok3 = validateField('bookLocation', 'errLocation', location.length >= 2);
    const ok4 = validateField('bookPlate', 'errPlate', plate.length >= 2);

    if (!ok1 || !ok2 || !ok3 || !ok4) {
      showToast('يرجى إكمال الحقول المطلوبة لإتمام الحجز');
      return;
    }

    const pkg = getSelectedPackageDetails();
    const submitBtn = document.getElementById('submitWaBtn');
    const submitLabel = submitBtn?.querySelector('span');
    const originalLabel = submitLabel?.textContent || 'تأكيد الحجز عبر واتساب';

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'جاري حفظ الحجز وتحويلك لواتساب...';

    const bookingPayload = {
      customerName: name,
      phone,
      vehicleType,
      packageId: pkg.id,
      packageName: pkg.name,
      packagePrice: pkg.price,
      packagePriceNumeric: pkg.priceNumeric,
      packageSummary: pkg.label,
      location,
      plateNumber: plate,
      notes,
      bookingTime: new Date().toISOString(),
      createdAt: serverTimestamp(),
      status: 'جديد',
      source: 'website'
    };

    try {
      const saveResult = await saveBookingToFirestore(bookingPayload);
      const baseMessage = composeBookingMessage();
      const fullMessage = saveResult.saved && saveResult.id
        ? `${baseMessage}\n🆔 رقم مرجع الطلب: ${saveResult.id.slice(0, 8).toUpperCase()}`
        : baseMessage;
      const waUrl = buildWaUrl(fullMessage);

      const feedback = document.getElementById('bookingFeedback');
      if (feedback) {
        const dbStatusLine = saveResult.saved && saveResult.id
          ? `تم حفظ طلبك في نظام الحجوزات بنجاح (رقم المرجع: <bdi dir="ltr" class="num">${escapeHtml(saveResult.id.slice(0, 8).toUpperCase())}</bdi>).<br/>`
          : '';
        feedback.innerHTML = `
          <strong>تم تجهيز طلب الحجز بنجاح!</strong><br/>
          ${dbStatusLine}
          سيتم فتح محادثة واتساب الآن. إذا لم تفتح تلقائياً،
          <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">اضغط هنا لإرسال الحجز مباشرة عبر واتساب</a>.
        `;
        feedback.classList.add('visible');
      }

      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast(
        saveResult.saved
          ? 'تم حفظ الحجز بنجاح وجاري تحويلك إلى واتساب...'
          : 'تم تجهيز الحجز وجاري تحويلك إلى واتساب...'
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = originalLabel;
    }
  }

  async function copyBookingMessage() {
    const text = composeBookingMessage();
    try {
      await navigator.clipboard.writeText(text);
      showToast('تم نسخ رسالة الحجز بنجاح');
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('تم نسخ رسالة الحجز بنجاح');
    }
  }

  // ---------- Internal Offers Dashboard ----------
  function renderDashboard() {
    const activeCount = state.offers.filter((o) => o.active).length;
    const subCount = state.offers.filter((o) => o.category === 'اشتراك شهري').length;
    const pausedCount = state.offers.length - activeCount;

    const elActive = document.getElementById('statActiveOffers');
    const elSub = document.getElementById('statMonthlySubs');
    const elPaused = document.getElementById('statPausedOffers');
    const elPhone = document.getElementById('statWhatsapp');

    if (elActive) elActive.textContent = String(activeCount);
    if (elSub) elSub.textContent = String(subCount);
    if (elPaused) elPaused.textContent = String(pausedCount);
    if (elPhone) elPhone.textContent = state.displayPhone || formatDisplayPhone(state.whatsappNumber);

    // Fill quick settings
    const setWa = document.getElementById('setWhatsappNumber');
    const setSalon = document.getElementById('setSalonPrice');
    const setSuv = document.getElementById('setSuvPrice');
    if (setWa) setWa.value = sanitizePhone(state.whatsappNumber);
    if (setSalon) setSalon.value = String(state.corePackages.salon.price);
    if (setSuv) setSuv.value = String(state.corePackages.suv.price);

    renderDashboardOfferList();
  }

  function renderDashboardOfferList() {
    const list = document.getElementById('dashOfferList');
    if (!list) return;

    const query = (document.getElementById('dashSearch')?.value || '').trim().toLowerCase();
    const catFilter = document.getElementById('dashCatFilter')?.value || 'الكل';

    const items = state.offers.filter((o) => {
      const matchCat = catFilter === 'الكل' || o.category === catFilter;
      const matchQ =
        !query ||
        o.title.toLowerCase().includes(query) ||
        o.description.toLowerCase().includes(query) ||
        o.category.toLowerCase().includes(query);
      return matchCat && matchQ;
    });

    if (items.length === 0) {
      list.innerHTML = `<div class="offers-empty">لا توجد عروض مطابقة لنتيجة البحث الحالية.</div>`;
      return;
    }

    list.innerHTML = items
      .map((o) => {
        const isConfirming = pendingDeleteId === o.id;
        return `
        <div class="dash-offer-item ${o.active ? '' : 'paused'}">
          <div class="dash-offer-top">
            <div>
              <div class="dash-offer-title">${escapeHtml(o.title)}</div>
              <div class="dash-offer-meta" style="margin-top: 6px;">
                <span>${escapeHtml(o.category)}</span>
                <span>•</span>
                <span>${escapeHtml(o.vehicleType === 'الكل' ? 'صالون ودفع رباعي' : o.vehicleType)}</span>
                <span>•</span>
                <strong style="color: var(--gold-bright);">${escapeHtml(o.priceText)}</strong>
                ${o.originalPriceText ? `<span style="text-decoration: line-through; color: var(--text-muted);">${escapeHtml(o.originalPriceText)}</span>` : ''}
              </div>
            </div>
            <span class="status-pill ${o.active ? 'status-active' : 'status-paused'}">${o.active ? 'نشط على الموقع' : 'متوقف مؤقتاً'}</span>
          </div>
          <p style="font-size: 0.86rem; color: var(--text-secondary); line-height: 1.6;">${escapeHtml(o.description)}</p>
          <div class="dash-offer-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-dash-toggle="${escapeHtml(o.id)}">${o.active ? 'إيقاف العرض' : 'تفعيل العرض'}</button>
            <button type="button" class="btn btn-silver-outline btn-sm" data-dash-edit="${escapeHtml(o.id)}">تعديل</button>
            ${
              isConfirming
                ? `
                  <button type="button" class="btn btn-danger-ghost btn-sm" data-dash-confirm-del="${escapeHtml(o.id)}">تأكيد الحذف</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-dash-cancel-del>إلغاء</button>
                `
                : `<button type="button" class="btn btn-danger-ghost btn-sm" data-dash-del="${escapeHtml(o.id)}">حذف</button>`
            }
          </div>
        </div>
      `;
      })
      .join('');

    list.querySelectorAll('[data-dash-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dash-toggle');
        const offer = state.offers.find((o) => o.id === id);
        if (!offer) return;
        offer.active = !offer.active;
        syncAllViews();
        showToast(offer.active ? 'تم تفعيل العرض على الموقع' : 'تم إيقاف العرض مؤقتاً');
      });
    });

    list.querySelectorAll('[data-dash-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dash-edit');
        startEditOffer(id);
      });
    });

    list.querySelectorAll('[data-dash-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pendingDeleteId = btn.getAttribute('data-dash-del');
        renderDashboardOfferList();
      });
    });

    list.querySelectorAll('[data-dash-cancel-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pendingDeleteId = null;
        renderDashboardOfferList();
      });
    });

    list.querySelectorAll('[data-dash-confirm-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dash-confirm-del');
        state.offers = state.offers.filter((o) => o.id !== id);
        pendingDeleteId = null;
        if (editingOfferId === id) resetOfferForm();
        syncAllViews();
        showToast('تم حذف العرض بنجاح');
      });
    });
  }

  function startEditOffer(id) {
    const offer = state.offers.find((o) => o.id === id);
    if (!offer) return;
    editingOfferId = id;

    document.getElementById('offerFormHeading').textContent = 'تعديل العرض المحدد';
    document.getElementById('offerSubmitBtn').textContent = 'حفظ التعديلات';
    document.getElementById('offerCancelEditBtn').classList.remove('hidden');

    document.getElementById('offTitle').value = offer.title;
    document.getElementById('offCategory').value = offer.category;
    document.getElementById('offVehicle').value = offer.vehicleType;
    document.getElementById('offPrice').value = offer.priceText;
    document.getElementById('offOldPrice').value = offer.originalPriceText || '';
    document.getElementById('offBadge').value = offer.badge || '';
    document.getElementById('offDesc').value = offer.description;
    document.getElementById('offFeatures').value = (offer.features || []).join('\n');
    document.getElementById('offActive').checked = Boolean(offer.active);

    document.getElementById('dashOfferFormCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetOfferForm() {
    editingOfferId = null;
    document.getElementById('offerFormHeading').textContent = 'إضافة عرض أو اشتراك شهري جديد';
    document.getElementById('offerSubmitBtn').textContent = 'إضافة العرض للموقع';
    document.getElementById('offerCancelEditBtn').classList.add('hidden');
    document.getElementById('dashOfferForm')?.reset();
    document.getElementById('offActive').checked = true;
  }

  function handleOfferFormSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('offTitle').value.trim();
    const priceText = document.getElementById('offPrice').value.trim();
    const description = document.getElementById('offDesc').value.trim();

    if (!title || !priceText || !description) {
      showToast('يرجى إدخال عنوان العرض والسعر والوصف');
      return;
    }

    const features = document
      .getElementById('offFeatures')
      .value.split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      id: editingOfferId || `offer-${Date.now()}`,
      title,
      category: document.getElementById('offCategory').value,
      vehicleType: document.getElementById('offVehicle').value,
      priceText,
      originalPriceText: document.getElementById('offOldPrice').value.trim(),
      badge: document.getElementById('offBadge').value.trim(),
      description,
      features: features.length ? features : ['متوفر في جميع مواقف دبي', 'مواد آمنة 100% على طلاء السيارات'],
      active: document.getElementById('offActive').checked
    };

    if (editingOfferId) {
      const idx = state.offers.findIndex((o) => o.id === editingOfferId);
      if (idx !== -1) state.offers[idx] = payload;
      showToast('تم تحديث العرض بنجاح ونشره على الموقع');
    } else {
      state.offers.unshift(payload);
      showToast('تمت إضافة العرض الجديد بنجاح ونشره على الموقع');
    }

    resetOfferForm();
    syncAllViews();
  }

  function handleQuickSettingsSave(e) {
    e.preventDefault();
    const waDigits = sanitizePhone(document.getElementById('setWhatsappNumber').value);
    const salonPrice = Number(document.getElementById('setSalonPrice').value);
    const suvPrice = Number(document.getElementById('setSuvPrice').value);

    if (waDigits.length < 9) {
      showToast('يرجى إدخال رقم واتساب صحيح مع رمز الدولة (مثال: 971501541534)');
      return;
    }
    if (!Number.isFinite(salonPrice) || salonPrice <= 0 || !Number.isFinite(suvPrice) || suvPrice <= 0) {
      showToast('يرجى إدخال أسعار صالحة بالدرهم الإماراتي');
      return;
    }

    state.whatsappNumber = waDigits;
    state.displayPhone = formatDisplayPhone(waDigits);
    state.corePackages.salon.price = salonPrice;
    state.corePackages.suv.price = suvPrice;

    syncAllViews();
    showToast('تم حفظ الأسعار ورقم واتساب الشركة وتحديث الموقع فوراً');
  }

  function exportConfigJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'al-sahm-al-fedi-offers.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('تم تصدير ملف العروض والإعدادات (JSON)');
  }

  function importConfigJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.offers) || !parsed.corePackages) {
          throw new Error('Invalid format');
        }
        state = {
          whatsappNumber: sanitizePhone(parsed.whatsappNumber || state.whatsappNumber),
          displayPhone: parsed.displayPhone || formatDisplayPhone(parsed.whatsappNumber || state.whatsappNumber),
          workingHours: parsed.workingHours || state.workingHours,
          corePackages: {
            salon: Object.assign({}, DEFAULT_STATE.corePackages.salon, parsed.corePackages.salon),
            suv: Object.assign({}, DEFAULT_STATE.corePackages.suv, parsed.corePackages.suv)
          },
          offers: parsed.offers
        };
        syncAllViews();
        showToast('تم استيراد العروض والإعدادات بنجاح');
      } catch (err) {
        showToast('تعذر قراءة الملف — تأكد من اختيار ملف JSON صالح');
      }
    };
    reader.readAsText(file);
  }

  function syncAllViews() {
    saveState();
    syncContactLinks();
    renderCorePackages();
    renderOffersSection();
    populateBookingPackageOptions();
    updateWhatsAppPreview();
    if (currentView === 'dashboard') {
      renderDashboard();
    }
  }

  // ---------- Event Binding ----------
  function bindEvents() {
    // Scroll header polish
    const header = document.getElementById('siteHeader');
    window.addEventListener(
      'scroll',
      () => {
        if (header) header.classList.toggle('scrolled', window.scrollY > 24);
      },
      { passive: true }
    );

    // Navigation buttons
    document.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const target = el.getAttribute('data-go');
        if (target === 'dashboard') {
          switchView('dashboard');
        } else {
          switchView('main', target);
        }
      });
    });

    // Mobile drawer
    document.getElementById('mobileMenuBtn')?.addEventListener('click', openMobileDrawer);
    document.getElementById('drawerCloseBtn')?.addEventListener('click', closeMobileDrawer);
    document.getElementById('drawerBackdrop')?.addEventListener('click', closeMobileDrawer);

    // Offers category filters
    document.querySelectorAll('[data-offer-filter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        activeOfferFilter = chip.getAttribute('data-offer-filter');
        document.querySelectorAll('[data-offer-filter]').forEach((c) => {
          c.classList.toggle('active', c === chip);
        });
        renderOffersSection();
      });
    });

    // Vehicle toggle buttons
    document.querySelectorAll('[data-vehicle-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setVehicleType(btn.getAttribute('data-vehicle-btn'));
      });
    });

    // Quick Dubai areas chips
    document.querySelectorAll('[data-area-fill]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const input = document.getElementById('bookLocation');
        if (input) {
          input.value = chip.getAttribute('data-area-fill');
          input.classList.remove('invalid');
          document.getElementById('errLocation')?.classList.remove('visible');
          updateWhatsAppPreview();
          input.focus();
        }
      });
    });

    // Live booking preview updates
    ['bookName', 'bookPhone', 'bookPackage', 'bookLocation', 'bookPlate', 'bookNotes'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        el.classList.remove('invalid');
        updateWhatsAppPreview();
      });
      el.addEventListener('change', updateWhatsAppPreview);
    });

    // Booking submit & copy
    document.getElementById('bookingForm')?.addEventListener('submit', handleBookingSubmit);
    document.getElementById('copyMsgBtn')?.addEventListener('click', copyBookingMessage);
    document.getElementById('copyPreviewBtn')?.addEventListener('click', copyBookingMessage);

    // Dashboard controls
    document.getElementById('dashBackBtn')?.addEventListener('click', () => switchView('main', 'hero'));
    document.getElementById('quickSettingsForm')?.addEventListener('submit', handleQuickSettingsSave);
    document.getElementById('dashOfferForm')?.addEventListener('submit', handleOfferFormSubmit);
    document.getElementById('offerCancelEditBtn')?.addEventListener('click', resetOfferForm);
    document.getElementById('dashSearch')?.addEventListener('input', renderDashboardOfferList);
    document.getElementById('dashCatFilter')?.addEventListener('change', renderDashboardOfferList);
    document.getElementById('exportJsonBtn')?.addEventListener('click', exportConfigJson);
    document.getElementById('importJsonBtn')?.addEventListener('click', () => {
      document.getElementById('importJsonInput')?.click();
    });
    document.getElementById('importJsonInput')?.addEventListener('change', (e) => {
      importConfigJson(e.target.files?.[0]);
      e.target.value = '';
    });

    document.getElementById('resetDefaultsBtn')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      if (!pendingResetConfirm) {
        pendingResetConfirm = true;
        btn.textContent = 'اضغط مرة أخرى لتأكيد الاستعادة';
        setTimeout(() => {
          pendingResetConfirm = false;
          btn.textContent = 'استعادة الإعدادات الافتراضية';
        }, 4000);
        return;
      }
      pendingResetConfirm = false;
      btn.textContent = 'استعادة الإعدادات الافتراضية';
      state = deepClone(DEFAULT_STATE);
      resetOfferForm();
      syncAllViews();
      showToast('تمت استعادة الباقات والعروض الافتراضية');
    });
  }

  // ---------- Init ----------
  function init() {
    syncAllViews();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
