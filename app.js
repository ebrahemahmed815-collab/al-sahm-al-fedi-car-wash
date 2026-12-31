/* ==========================================================================
   السهم الفضي لغسيل السيارات في المواقف — دبي
   AL SAHM AL FEDI PARKING CAR WASHING — Ultimate Maximum Free-Tier Edition
   Commercial License: 1386653 | WhatsApp: 971501541534
   Super Admin: ebrahemahmed815@gmail.com
   ========================================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import {
  getAnalytics,
  isSupported as isAnalyticsSupported
} from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-analytics.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  fetchSignInMethodsForEmail,
  updateProfile,
  updatePassword,
  signOut
} from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  enableIndexedDbPersistence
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
let auth = null;
try {
  const firebaseApp = initializeApp(firebaseConfig);
  db = getFirestore(firebaseApp);
  auth = getAuth(firebaseApp);
  enableIndexedDbPersistence(db).catch(() => {});
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) getAnalytics(firebaseApp);
    })
    .catch(() => {});
} catch (err) {
  console.warn('Firebase initialization warning:', err);
}

(() => {
  'use strict';

  const SUPER_ADMIN_EMAIL = 'ebrahemahmed815@gmail.com';
  const OFFICIAL_LICENSE = '1386653';
  const STORAGE_KEY = 'al_sahm_al_fedi_ultimate_v3';
  const DRAFTS_KEY = 'al_sahm_offline_drafts_v1';
  const LOCAL_ORDERS_KEY = 'al_sahm_local_orders_v1';
  const PROFILE_KEY = 'al_sahm_saved_profile_v1';
  const AVATARS_KEY = 'al_sahm_avatars_v1';
  const KNOWN_EMAILS_KEY = 'al_sahm_registered_emails_v1';
  const WELCOME_SEEN_KEY = 'al_sahm_welcome_dismissed_v1';
  const RATE_KEY = 'al_sahm_last_submit_ts';
  const ACTIVE_ORDER_KEY = 'al_sahm_active_order_v1';
  const ORDER_COUNTER_KEY = 'al_sahm_order_seq_v1';
  const PUBLIC_SITE_URL = 'https://alsahmalfedicarwash.com';

  const STAGES = ['جديد', 'في الطريق', 'وصلت للموقع', 'قيد التنفيذ', 'مكتمل'];
  const ALL_STATUSES = ['جديد', 'مؤكد', 'في الطريق', 'وصلت للموقع', 'قيد التنفيذ', 'مكتمل', 'ملغي'];

  const WORKER_STAGES = [
    { value: 'في الطريق', labelAr: 'في الطريق', labelEn: 'On the Way', cls: 'wrk-btn-onway' },
    { value: 'وصلت للموقع', labelAr: 'وصلت للموقع', labelEn: 'Arrived', cls: 'wrk-btn-arrived' },
    { value: 'قيد التنفيذ', labelAr: 'جاري الغسيل', labelEn: 'Washing', cls: 'wrk-btn-washing' },
    { value: 'مكتمل', labelAr: 'تم الانتهاء', labelEn: 'Done', cls: 'wrk-btn-done' }
  ];

  const TRACK_STAGE_LABELS_AR = {
    'جديد': 'تم استلام الطلب',
    'مؤكد': 'تم قبول وتأكيد الطلب',
    'في الطريق': 'في الطريق إليك',
    'وصلت للموقع': 'وصلت للموقع',
    'قيد التنفيذ': 'جاري الغسيل',
    'مكتمل': 'تم الانتهاء',
    'ملغي': 'ملغي'
  };

  const STAGE_LABELS_EN = {
    'جديد': 'Order Received',
    'مؤكد': 'Order Received',
    'في الطريق': 'On the Way',
    'وصلت للموقع': 'Arrived at Location',
    'قيد التنفيذ': 'Washing Now',
    'مكتمل': 'Completed',
    'ملغي': 'Cancelled'
  };

  const DEFAULT_STATE = {
    lang: 'ar',
    whatsappNumber: '971501541534',
    displayPhone: '+971 50 154 1534',
    commercialLicense: OFFICIAL_LICENSE,
    mbankIban: 'AE000000000000000000000',
    contentOverrides: { ar: {}, en: {} },
    weatherAlert: {
      active: false,
      ar: 'تنبيه غبار وحرارة في دبي اليوم — نوصي بباقة حماية السيراميك واللمعان.',
      en: 'Dubai Dust & Heat Alert today — We recommend Ceramic Gloss Protection.'
    },
    emailJs: { serviceId: '', templateId: '', publicKey: '' },
    soundAlert: true,
    loyaltyTarget: 5,
    dubaiZones: [
      'دبي مارينا',
      'داون تاون دبي',
      'الخليج التجاري',
      'أبراج بحيرات جميرا JLT',
      'نخلة جميرا',
      'جميرا',
      'البرشاء',
      'دبي هيلز',
      'مردف',
      'ديرة',
      'DIFC'
    ],
    subAdmins: [],
    corePackages: [
      {
        id: 'pkg-sedan',
        titleAr: 'غسيل عادي — صالون',
        titleEn: 'Standard Wash — Sedan',
        tagAr: 'اقتصادية',
        tagEn: 'Essential',
        price: 60,
        durationMin: 30,
        vehicleType: 'صالون',
        img: 'assets/sedan.jpg',
        featured: false,
        featuresAr: ['غسيل داخلي وخارجي متكامل', 'تلميع الإطارات والجنوط', 'تعطير المقصورة بعطر فاخر'],
        featuresEn: ['Full exterior & interior wash', 'Tire & rim dressing', 'Signature cabin fragrance']
      },
      {
        id: 'pkg-suv',
        titleAr: 'غسيل عادي — دفع رباعي',
        titleEn: 'Standard Wash — SUV / 4x4',
        tagAr: 'الأكثر طلباً',
        tagEn: 'Popular',
        price: 70,
        durationMin: 40,
        vehicleType: 'دفع رباعي',
        img: 'assets/suv.jpg',
        featured: true,
        featuresAr: ['غسيل شامل لسيارات 4x4 و SUV', 'تنظيف صفوف المقاعد والدواسات', 'تلميع الإطارات وتعطير المقصورة'],
        featuresEn: ['Complete SUV / 4x4 wash', 'Deep mats & multi-row cabin clean', 'Tire shine & cabin perfume']
      },
      {
        id: 'pkg-gloss',
        titleAr: 'غسيل + شمع ولمعان سريع',
        titleEn: 'Express Wax & Gloss Wash',
        tagAr: 'حماية يومية',
        tagEn: 'Daily Shield',
        price: 120,
        durationMin: 50,
        vehicleType: 'الكل',
        img: 'assets/hero.jpg',
        featured: false,
        featuresAr: ['غسيل عميق رغوة ناعمة', 'طبقة شمع Carnauba سريعة', 'عازل خفيف للغبار والرطوبة'],
        featuresEn: ['Gentle foam deep wash', 'Express Carnauba gloss wax', 'Light dust & humidity repellent']
      },
      {
        id: 'pkg-interior',
        titleAr: 'تنظيف داخلي عميق بالبخار',
        titleEn: 'Deep Steam Interior Detail',
        tagAr: 'تعقيم كامل',
        tagEn: 'Sanitized',
        price: 180,
        durationMin: 90,
        vehicleType: 'الكل',
        img: 'assets/interior.jpg',
        featured: false,
        featuresAr: ['تعقيم المقاعد والسقف بالبخار', 'إزالة البقع والروائح العالقة', 'ترطيب التابلوه والبلاستيك'],
        featuresEn: ['Steam sanitization for seats & roof', 'Stain & odor removal', 'Dashboard & trim conditioning']
      },
      {
        id: 'pkg-ceramic',
        titleAr: 'حماية سيراميك سبراي ضد الشمس',
        titleEn: 'UV Ceramic Spray Protection',
        tagAr: 'لشمس دبي',
        tagEn: 'Dubai Sun',
        price: 260,
        durationMin: 75,
        vehicleType: 'الكل',
        img: 'assets/sedan.jpg',
        featured: true,
        featuresAr: ['غسيل + إزالة شوائب الطلاء', 'طبقة سيراميك سبراي مقاومة UV', 'لمعة مرآوية وطرد للمياه والغبار'],
        featuresEn: ['Decontamination wash', 'UV-resistant ceramic spray coat', 'Mirror gloss & hydrophobic layer']
      },
      {
        id: 'pkg-vip',
        titleAr: 'باقة VIP الملكية الشاملة',
        titleEn: 'Royal VIP Full Showroom Detail',
        tagAr: 'فئة VIP',
        tagEn: 'Royal VIP',
        price: 350,
        durationMin: 150,
        vehicleType: 'الكل',
        img: 'assets/hero.jpg',
        featured: true,
        featuresAr: ['تفصيل داخلي وخارجي كامل', 'تلميع وحماية سيراميك + محرك', 'ترطيب جلد وتعقيم أوزون + إطارات'],
        featuresEn: ['Full showroom interior & exterior', 'Ceramic shield + safe engine bay', 'Leather care + ozone cabin sanitize']
      }
    ],
    addons: [
      { id: 'add-engine', titleAr: 'تنظيف حجرة المحرك الآمن', titleEn: 'Safe Engine Bay Clean', descAr: 'إزالة الغبار والشحوم بمواد عازلة', descEn: 'Water-safe degrease & dress', price: 40 },
      { id: 'add-ozone', titleAr: 'تعقيم المقصورة بالأوزون', titleEn: 'Ozone Cabin Sanitization', descAr: 'يزيل الروائح والبكتيريا تماماً', descEn: 'Removes odor & bacteria', price: 40 },
      { id: 'add-headlight', titleAr: 'تلميع وإزالة اصفرار المصابيح', titleEn: 'Headlight Restoration', descAr: 'استعادة شفافية المصابيح الأمامية', descEn: 'Restores clear lens brightness', price: 50 },
      { id: 'add-leather', titleAr: 'تغذية وحماية المقاعد الجلدية', titleEn: 'Leather Conditioning', descAr: 'حماية من التشققات وحرارة الشمس', descEn: 'UV protection against cracking', price: 50 }
    ],
    offers: [
      {
        id: 'offer-sub-4-sedan',
        title: 'اشتراك شهري — 4 غسلات (صالون)',
        category: 'اشتراك شهري',
        vehicleType: 'صالون',
        price: 200,
        priceText: '200 درهم',
        originalPriceText: '240 درهم',
        badge: 'وفر 40 درهم',
        credits: 4,
        description: 'محفظة 4 غسلات داخلية وخارجية صالحة 30 يوماً مع أولوية الحجز.',
        features: ['4 غسلات شاملة خلال الشهر', 'خصم تلقائي من رصيد المحفظة', 'تعطير وتلميع الإطارات كل زيارة'],
        active: true
      },
      {
        id: 'offer-sub-8-suv',
        title: 'اشتراك شهري — 8 غسلات (VIP / SUV)',
        category: 'اشتراك شهري',
        vehicleType: 'دفع رباعي',
        price: 440,
        priceText: '440 درهم',
        originalPriceText: '560 درهم',
        badge: 'وفر 120 درهم',
        credits: 8,
        description: 'باقة العناية المكثفة مرتين أسبوعياً مع رصيد 8 غسلات في محفظة حسابك.',
        features: ['8 غسلات شاملة صالحة 30 يوماً', 'أولوية وصول للمواقف والأبراج', 'إمكانية إهداء غسلة لسيارة العائلة'],
        active: true
      },
      {
        id: 'offer-seasonal-uv',
        title: 'عرض موسمي — غسيل + حماية شمع ضد الغبار',
        category: 'عرض موسمي',
        vehicleType: 'الكل',
        price: 95,
        priceText: '95 درهم',
        originalPriceText: '120 درهم',
        badge: 'عرض محدود',
        credits: 0,
        description: 'مثالي لأجواء الغبار والحرارة في دبي للحفاظ على لمعان طلاء سيارتك.',
        features: ['طبقة حماية شمع سريعة', 'تلميع الزجاج والجنوط', 'متاح للصالون والدفع الرباعي'],
        active: true
      },
      {
        id: 'offer-fleet-promo',
        title: 'باقة الأساطيل والشركات والعائلات',
        category: 'باقة ترويجية',
        vehicleType: 'الكل',
        price: 60,
        priceText: 'خصم حتى 15%',
        originalPriceText: '',
        badge: 'تلقائي',
        credits: 0,
        description: 'يُطبق الخصم تلقائياً داخل نموذج الحجز: 10% لسيارتين و15% لـ 3 سيارات فأكثر.',
        features: ['فواتير ضريبية مبسطة للشركات', 'جدولة أسبوعية ثابتة', 'متابعة فورية لكل مركبة'],
        active: true
      }
    ],
    coupons: [
      { id: 'cp-dubai10', code: 'DUBAI10', percent: 10, expiry: '2027-12-31', active: true },
      { id: 'cp-vip20', code: 'VIP20', percent: 20, expiry: '2027-12-31', active: true }
    ]
  };

  const I18N = {
    ar: {
      brand_short: 'السهم الفضي',
      company_name_ar: 'السهم الفضي لغسيل السيارات في المواقف',
      nav_home: 'الرئيسية',
      nav_packages: 'الباقات',
      nav_offers: 'الاشتراكات',
      nav_track: 'تتبع الطلب',
      nav_contact: 'تواصل معنا',
      nav_booking: 'الحجز الفوري الذكي',
      nav_account: 'حسابي / الإدارة',
      nav_my_account: 'حسابي ومحفظة الولاء',
      nav_worker: 'بوابة العامل الميداني',
      nav_admin: 'لوحة الإدارة العليا',
      cta_book_now: 'احجز الآن',
      cta_book_wash: 'احجز غسيلك الآن',
      cta_browse_offers: 'تصفح الاشتراكات والعروض',
      cta_track_order: 'تتبع طلبك',
      install_app: 'تثبيت التطبيق',
      weather_cta: 'احجز الآن',
      offline_banner: '',
      sync_now: 'تحديث',
      hero_title: 'خدمات غسيل وتلميع السيارات في المواقف بدبي أينما كنت',
      hero_subtitle: 'عناية احترافية فاخرة تصل إلى موقف سيارتك في الأبراج والمكاتب والمنازل بجميع مناطق دبي، مع تتبع حي من 5 مراحل وفاتورة ضريبية معتمدة.',
      trust_1_t: 'رخصة مهنية رسمية',
      dubai_lic: 'License No:',
      trust_2_t: 'تغطية كافة مواقف دبي',
      trust_2_d: 'نصلك إلى موقفك في الأبراج والمنازل والمكاتب بدبي',
      trust_3_t: 'فاتورة ضريبية معتمدة',
      trust_3_d: 'تتبع حي من 5 مراحل وفاتورة QR فورية',
      apply_recommended: 'اختر الباقة المقترحة',
      finder_kicker: 'مساعد الاختيار الذكي',
      finder_title: 'اختر الباقة الأنسب خلال 5 ثوانٍ',
      veh_sedan: 'صالون (Sedan)',
      veh_suv: 'دفع رباعي (SUV / 4x4)',
      cond_light: 'غبار خفيف / عناية دورية',
      cond_gloss: 'بهتان طلاء / لمعان سريع',
      cond_interior: 'بقع وروائح داخلية عميقة',
      cond_sun: 'حماية من شمس دبي (سيراميك)',
      cond_vip: 'تجديد شامل كالوكالة VIP',
      use_package: 'اعتماد الباقة',
      pricing_kicker: 'الباقات والأسعار',
      pricing_title: '6 باقات متكاملة تبدأ من 60 إلى 350 درهم',
      pricing_sub: 'أسعار شفافة تشمل وصول الفريق لموقف سيارتك داخل دبي مع مواد آمنة تماماً على الطلاء والنانو والسيراميك.',
      addons_title: 'إضافات العناية المتخصصة (40 و 50 درهم)',
      addons_sub: 'يمكنك إضافتها مباشرة من نموذج الحجز',
      offers_kicker: 'الاشتراكات الشهرية والعروض',
      offers_title: 'اشتراكات 4 أو 8 غسلات شهرياً بخصومات حصرية',
      offers_sub: 'محفظة رصيد غسلات في حسابك مع خصم تلقائي للأساطيل (10% لسيارتين، 15% لـ 3 فأكثر) وكوبونات موسمية.',
      open_wallet: 'محفظتي ورصيد الباقة',
      filter_all: 'الكل',
      filter_sub: 'اشتراكات شهرية',
      filter_seasonal: 'عروض موسمية',
      filter_promo: 'أساطيل وترويج',
      booking_kicker: 'الحجز الفوري الذكي',
      booking_title: 'احجز الآن مع GPS ومسح اللوحة الفوري',
      booking_sub: 'إدخال صوتي سريع، تحديد موقعك عبر GPS، كوبونات الخصم، تحويل Mbank، وحفظ الموعد في تقويم هاتفك.',
      quick_fill_label: 'بيانات سيارتك المحفوظة:',
      load_profile: 'تعبئة تلقائية',
      save_profile: 'حفظ بياناتي',
      f_name: 'الاسم الكامل',
      f_phone: 'رقم الهاتف',
      f_email: 'البريد الإلكتروني (لربط الحساب والفاتورة)',
      f_car_count: 'عدد السيارات (خصم الأساطيل التلقائي)',
      cars_1: 'سيارة واحدة (السعر الأساسي)',
      cars_2: 'سيارتان (خصم 10% تلقائي)',
      cars_3: '3 سيارات (خصم 15% تلقائي)',
      cars_4: '4 سيارات (خصم 15% تلقائي)',
      cars_5: '5 سيارات فأكثر (خصم 15% تلقائي)',
      f_veh_type: 'نوع السيارة',
      f_plate: 'رقم اللوحة',
      f_color: 'لون السيارة / الموديل',
      f_package: 'اختيار الباقة أو الاشتراك',
      f_addons: 'الإضافات الاختيارية (40 و 50 درهم)',
      f_schedule_mode: 'نوع الموعد',
      sched_now: 'فوري',
      sched_later: 'موعد مسبق',
      sched_weekly: 'جدول أسبوعي',
      f_location: 'المنطقة / الموقع في دبي',
      f_tower: 'اسم البرج / المبنى',
      f_slot: 'رقم الموقف',
      f_notes: 'ملاحظات إضافية (صوتياً أو نصياً)',
      f_coupon: 'كود الخصم الموسمي / كود الدعوة',
      f_coupon_ph: 'أدخل كود الخصم إن وجد',
      apply_coupon: 'تطبيق',
      f_payment: 'طريقة الدفع',
      pay_cash: 'كاش عند الاستلام',
      pay_mbank: 'تحويل بنكي (Mbank)',
      pay_wallet: 'خصم من رصيد الباقة',
      mbank_title: 'بنك المارية المحلي (Al Maryah Community Bank — Mbank)',
      copy_iban: 'نسخ الآيبان',
      send_receipt: 'إرسال الإيصال للواتساب',
      btn_confirm_booking: 'تأكيد الحجز وحفظ الفاتورة وإرسال واتساب',
      copy_msg: 'نسخ الرسالة',
      add_calendar: 'إضافة لتقويم الهاتف (.ics)',
      summary_title: 'ملخص السعر والرسالة الحية',
      pb_base: 'الباقة الأساسية',
      pb_addons: 'الإضافات',
      pb_cars: 'عدد السيارات',
      pb_fleet: 'خصم الأسطول',
      pb_coupon: 'خصم الكوبون',
      pb_vat: 'شامل ضريبة القيمة المضافة 5%',
      pb_total: 'الإجمالي النهائي',
      copy_details: 'نسخ تفاصيل الحجز',
      track_kicker: 'التتبع المباشر',
      track_title: 'تتبع حالة غسيل سيارتك لحظة بلحظة (5 مراحل)',
      track_sub: 'أدخل رقم الطلب أو المرجع لمشاهدة المرحلة الحالية، الفاتورة الضريبية، وتقييم الخدمة.',
      track_btn: 'تتبع الآن',
      track_hint: 'بعد إرسال الحجز ستحصل على رابط تتبع مباشر مثل: ?track=ORDER_ID',
      why_kicker: 'لماذا السهم الفضي؟',
      why_title: 'جودة صالات العرض أينما كان موقف سيارتك',
      vis_cap_1: 'تنظيف وتعطير داخلي فاخر',
      vis_cap_2: 'آمن 100% على الطلاء',
      feat_2_t: 'وصول سريع لجميع مناطق دبي',
      feat_2_d: 'فريق ميداني محترف يصل مباشرة إلى موقف سيارتك في الأبراج والمجمعات السكنية والمكاتب بأعلى معايير الدقة.',
      feat_3_t: 'مرونة الدفع والاشتراكات',
      feat_3_d: 'دفع كاش، تحويل بنكي مباشر لبنك المارية المحلي (Mbank)، أو الخصم من رصيد اشتراكك الشهري.',
      c_phone_l: 'هاتف وواتساب الحجوزات',
      c_call_now: 'اتصال مباشر',
      c_lic_l: 'الرخصة التجارية (دبي)',
      c_lic_s: 'شركة مرخصة رسمياً',
      c_bank_l: 'التحويل البنكي الرسمي',
      c_bank_s: 'بنك المارية المحلي',
      c_hours_l: 'أوقات العمل',
      c_hours_v: 'يومياً 7:00 ص – 11:00 م',
      c_hours_s: 'جميع مناطق دبي',
      wa_contact: 'تواصل عبر واتساب',
      wa_short: 'واتساب',
      bot_title: 'مساعد السهم الفضي الذكي',
      bot_q_prices: 'الأسعار والباقات',
      bot_q_calc: 'حساب خصم الأسطول',
      bot_q_subs: 'الاشتراكات الشهرية',
      bot_q_pay: 'طرق الدفع و Mbank',
      send: 'إرسال',
      back_home: 'الرئيسية',
      refresh: 'تحديث',
      logout: 'خروج',
      close: 'إغلاق',
      print_pdf: 'طباعة / حفظ PDF',
      wel_title: 'مرحباً بك في السهم الفضي',
      wel_sub: 'سجّل الدخول أو أنشئ حسابك للاستفادة من محفظة الاشتراكات وبطاقة الولاء، أو تابع كزائر فوراً.',
      tab_login: 'دخول',
      tab_signup: 'إنشاء حساب',
      email_label: 'البريد الإلكتروني',
      password_label: 'كلمة المرور',
      btn_signin: 'تسجيل الدخول',
      or_txt: 'أو',
      continue_guest: 'المتابعة كزائر',
      phone_coming_soon: 'الدخول برقم الهاتف (قريباً)',
      acc_kicker: 'بوابة العميل',
      acc_title: 'حسابي ومحفظة الاشتراكات والولاء',
      acc_login_t: 'سجّل الدخول لعرض محفظتك وطلباتك',
      acc_login_s: 'يمكنك تتبع طلباتك، رصيد باقتك الشهرية، بطاقة الولاء وكود الدعوة.',
      signin_signup: 'تسجيل الدخول / إنشاء حساب',
      wallet_balance: 'رصيد الباقة الشهرية',
      acc_total_orders: 'إجمالي طلباتي',
      loyalty_title: 'بطاقة الولاء الرقمية',
      referral_code: 'كود دعوة الأصدقاء',
      copy_share: 'نسخ / مشاركة',
      acc_orders_history: 'سجل طلباتي',
      acc_orders_sub: 'عرض التتبع الحي والفواتير الضريبية لكل طلب.',
      renew_wallet_wa: 'شحن / تجديد الاشتراك عبر واتساب',
      worker_kicker: 'بوابة الفريق الميداني',
      worker_title: 'مهام اليوم فقط',
      w_today_assigned: 'مهام اليوم المسندة',
      w_in_progress: 'قيد التنفيذ',
      w_completed_today: 'المكتملة اليوم',
      w_avg_rating: 'متوسط التقييم',
      super_admin_kicker: 'المشرف الأعلى',
      admin_dash_title: 'مركز القيادة والتحكم الشامل',
      enable_push: 'تفعيل الإشعارات',
      sound_on: 'الصوت: مفعل',
      sound_off: 'الصوت: صامت',
      kiosk_mode: 'شاشة العمليات الحية',
      tab_bookings: 'الطلبات',
      tab_offers: 'الأسعار والباقات',
      tab_subs: 'الكوبونات',
      tab_company: 'بيانات الشركة',
      tab_workers: 'إدارة العمال',
      tab_accounting: 'المحاسبة والأرباح',
      tab_bi: 'الذكاء والنسخ الاحتياطي',
      step_1_label: 'اختيار الباقة',
      step_2_label: 'الموقع ورقم اللوحة',
      step_3_label: 'التأكيد والدفع',
      step_next_2: 'التالي: الموقع ورقم اللوحة',
      step_next_3: 'التالي: التأكيد والدفع',
      step_prev: 'السابق',
      forgot_password: 'هل نسيت كلمة المرور؟',
      dd_account_info: 'معلومات الحساب',
      dd_profile: 'الملف الشخصي',
      dd_worker_tasks: 'مهامي اليومية',
      dd_change_avatar: 'رفع / تغيير الصورة الشخصية',
      dd_wallet_orders: 'محفظتي وطلباتي',
      logout_full: 'تسجيل الخروج',
      export_csv: 'تصدير Excel/CSV',
      footer_desc: 'خدمة غسيل وتلميع السيارات في المواقف بدبي بهوية فاخرة وعناية احترافية تصل أينما كنت.',
      footer_links: 'روابط سريعة',
      footer_contact: 'التواصل الرسمي',
      dubai_uae: 'دبي، الإمارات العربية المتحدة',
      cam_title: 'مسح رقم اللوحة بالكاميرا',
      cam_sub: 'وجّه الكاميرا نحو لوحة السيارة ثم اضغط «التقاط وقراءة».',
      cam_capture: 'التقاط وقراءة اللوحة',
      ios_title: 'تثبيت التطبيق على iPhone / iPad',
      ios_steps: '1. اضغط على زر المشاركة (Share) في شريط Safari.\n2. اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).\n3. سيظهر التطبيق على شاشتك الرئيسية بأيقونة السهم الفضي للوصول السريع.',
      b2b_open_btn: 'عرض سعر للشركات والأبراج (PDF)',
      b2b_title: 'طلب عرض سعر للشركات وإدارات الأبراج (Quotation)',
      b2b_sub: 'احصل على عرض سعر رسمي قابل للطباعة كـ PDF مع خصم تعاقدي للأساطيل والأبراج في دبي.',
      battery_saver_on: 'وضع توفير البطارية نشط تلقائياً',
      err_name: 'يرجى إدخال الاسم الكامل.',
      err_phone: 'يرجى إدخال رقم هاتف صحيح.',
      err_plate: 'يرجى إدخال رقم اللوحة.',
      err_location: 'يرجى تحديد الموقع في دبي.',
      auth_checking: 'جاري التحقق من الحساب والصلاحيات...',
      admin_gate_kicker: 'بوابة المشرف والعاملين',
      signin_title: 'تسجيل الدخول',
      admin_gate_sub: 'مخصص للمشرف الأعلى (ebrahemahmed815@gmail.com) أو المشرفين المساعدين أو العمال المسجلين.',
      st_total_orders: 'إجمالي الحجوزات',
      st_new_orders: 'جديدة',
      st_active_orders: 'جارية / في الطريق',
      st_done_orders: 'مكتملة',
      bookings_log_t: 'سجل الحجوزات المباشر',
      settings_main_t: 'إعدادات الشركة، الطقس، Mbank و EmailJS'
    },
    en: {
      brand_short: 'Al Sahm Al Fedi',
      company_name_ar: 'AL SAHM AL FEDI PARKING CAR WASHING',
      nav_home: 'Home',
      nav_packages: 'Packages',
      nav_offers: 'Subscriptions',
      nav_track: 'Track Order',
      nav_contact: 'Contact',
      nav_booking: 'Smart Booking',
      nav_account: 'Account / Admin',
      nav_my_account: 'My Account & Wallet',
      nav_worker: 'Field Worker Portal',
      nav_admin: 'Super Admin',
      cta_book_now: 'Book Now',
      cta_book_wash: 'Book Wash Now',
      cta_browse_offers: 'Offers & Plans',
      cta_track_order: 'Track Order',
      install_app: 'Install App',
      weather_cta: 'Book Now',
      offline_banner: '',
      sync_now: 'Refresh',
      hero_title: 'Luxury Parking Car Wash & Detailing Anywhere in Dubai',
      hero_subtitle: 'Showroom-level care delivered to your tower, office, or home parking slot across Dubai with 5-stage live tracking and a certified tax invoice.',
      trust_1_t: 'Official Dubai License',
      dubai_lic: 'License No:',
      trust_2_t: 'All Dubai Parkings',
      trust_2_d: 'Delivered to your tower, office & home parking across Dubai',
      trust_3_t: 'Certified Tax Invoice',
      trust_3_d: '5-stage live tracking & instant QR invoice',
      apply_recommended: 'Select Recommended',
      finder_kicker: 'Smart Selector',
      finder_title: 'Find your best package in 5 seconds',
      veh_sedan: 'Sedan',
      veh_suv: 'SUV / 4x4',
      cond_light: 'Light dust / Routine care',
      cond_gloss: 'Dull paint / Quick wax gloss',
      cond_interior: 'Deep stains & cabin odor',
      cond_sun: 'Dubai sun protection (Ceramic)',
      cond_vip: 'Full Royal VIP Showroom',
      use_package: 'Use Package',
      pricing_kicker: 'Packages & Pricing',
      pricing_title: '6 Complete Packages from 60 to 350 AED',
      pricing_sub: 'Transparent Dubai rates including on-site arrival and paint-safe, ceramic-friendly products.',
      addons_title: 'Specialist Add-ons (40 & 50 AED)',
      addons_sub: 'Select them directly inside the booking form',
      offers_kicker: 'Monthly Plans & Offers',
      offers_title: '4 or 8 Washes Monthly with Exclusive Savings',
      offers_sub: 'Built-in wash wallet credits, automatic fleet discount (10% for 2 cars, 15% for 3+), and seasonal coupons.',
      open_wallet: 'My Wallet Balance',
      filter_all: 'All',
      filter_sub: 'Monthly Plans',
      filter_seasonal: 'Seasonal',
      filter_promo: 'Fleets & Promo',
      booking_kicker: 'Smart Instant Booking',
      booking_title: 'Book with GPS & Instant Plate OCR',
      booking_sub: 'Quick voice input, GPS location, promo coupons, Mbank transfer, and .ics calendar download.',
      quick_fill_label: 'Saved Vehicle Profile:',
      load_profile: 'Auto-Fill',
      save_profile: 'Save Info',
      f_name: 'Full Name',
      f_phone: 'Phone Number',
      f_email: 'Email (for wallet & invoice)',
      f_car_count: 'Vehicles (Auto Fleet Discount)',
      cars_1: '1 Vehicle (Standard Rate)',
      cars_2: '2 Vehicles (10% Fleet Off)',
      cars_3: '3 Vehicles (15% Fleet Off)',
      cars_4: '4 Vehicles (15% Fleet Off)',
      cars_5: '5+ Vehicles (15% Fleet Off)',
      f_veh_type: 'Vehicle Type',
      f_plate: 'Plate Number',
      f_color: 'Color / Model',
      f_package: 'Select Package or Plan',
      f_addons: 'Optional Add-ons (40 & 50 AED)',
      f_schedule_mode: 'Scheduling',
      sched_now: 'Instant',
      sched_later: 'Scheduled',
      sched_weekly: 'Weekly',
      f_location: 'Dubai Area / Location',
      f_tower: 'Tower / Building',
      f_slot: 'Parking Slot',
      f_notes: 'Notes (Voice or Text)',
      f_coupon: 'Promo / Referral Code',
      f_coupon_ph: 'Enter promo code if available',
      apply_coupon: 'Apply',
      f_payment: 'Payment Method',
      pay_cash: 'Cash on Delivery',
      pay_mbank: 'Mbank Transfer',
      pay_wallet: 'Wallet Credit',
      mbank_title: 'Al Maryah Community Bank (Mbank UAE)',
      copy_iban: 'Copy IBAN',
      send_receipt: 'Send Receipt on WhatsApp',
      btn_confirm_booking: 'Confirm Booking, Save Invoice & WhatsApp',
      copy_msg: 'Copy Message',
      add_calendar: 'Add to Calendar (.ics)',
      summary_title: 'Live Price & WhatsApp Preview',
      pb_base: 'Base Package',
      pb_addons: 'Add-ons',
      pb_cars: 'Vehicles',
      pb_fleet: 'Fleet Discount',
      pb_coupon: 'Coupon Discount',
      pb_vat: 'Includes 5% VAT',
      pb_total: 'Final Total',
      copy_details: 'Copy Booking Details',
      track_kicker: 'Live Tracking',
      track_title: 'Track Your Wash Live (5 Stages)',
      track_sub: 'Enter your Order ID to view progress, tax invoice, and rate the service.',
      track_btn: 'Track Now',
      track_hint: 'After booking you receive a live link like: ?track=ORDER_ID',
      why_kicker: 'Why Al Sahm Al Fedi?',
      why_title: 'Showroom Quality Wherever You Park',
      vis_cap_1: 'Luxury interior care & scent',
      vis_cap_2: '100% paint safe',
      feat_2_t: 'Fast Coverage Across Dubai',
      feat_2_d: 'Trained field specialists come straight to your tower, residential, or office parking slot with showroom precision.',
      feat_3_t: 'Flexible Payments',
      feat_3_d: 'Cash, Al Maryah Community Bank (Mbank) transfer, or monthly wash credits.',
      c_phone_l: 'Phone & WhatsApp',
      c_call_now: 'Direct Call',
      c_lic_l: 'Dubai License',
      c_lic_s: 'Officially Licensed',
      c_bank_l: 'Bank Transfer',
      c_bank_s: 'Al Maryah Bank (Mbank)',
      c_hours_l: 'Working Hours',
      c_hours_v: 'Daily 7:00 AM – 11:00 PM',
      c_hours_s: 'All Dubai Areas',
      wa_contact: 'WhatsApp Us',
      wa_short: 'WhatsApp',
      bot_title: 'Smart Assistant',
      bot_q_prices: 'Prices & Packages',
      bot_q_calc: 'Fleet Discount',
      bot_q_subs: 'Monthly Plans',
      bot_q_pay: 'Payment & Mbank',
      send: 'Send',
      back_home: 'Home',
      refresh: 'Refresh',
      logout: 'Logout',
      close: 'Close',
      print_pdf: 'Print / Save PDF',
      wel_title: 'Welcome to Al Sahm Al Fedi',
      wel_sub: 'Sign in or register for your subscription wallet & loyalty card, or continue as a guest.',
      tab_login: 'Sign In',
      tab_signup: 'Sign Up',
      email_label: 'Email Address',
      password_label: 'Password',
      btn_signin: 'Sign In',
      or_txt: 'or',
      continue_guest: 'Continue as Guest',
      phone_coming_soon: 'Phone Sign-In (Coming Soon)',
      acc_kicker: 'Customer Portal',
      acc_title: 'My Account, Wallet & Loyalty',
      acc_login_t: 'Sign in to view your wallet & orders',
      acc_login_s: 'Track orders, monthly wash credits, loyalty stamps, and referral code.',
      signin_signup: 'Sign In / Sign Up',
      wallet_balance: 'Monthly Wash Credits',
      acc_total_orders: 'Total Orders',
      loyalty_title: 'Digital Loyalty Card',
      referral_code: 'Referral Code',
      copy_share: 'Copy / Share',
      acc_orders_history: 'Order History',
      acc_orders_sub: 'View live tracking and tax invoices for each order.',
      renew_wallet_wa: 'Top-up / Renew on WhatsApp',
      worker_kicker: 'Field Staff Portal',
      worker_title: "Today's Tasks Only",
      w_today_assigned: 'Assigned Today',
      w_in_progress: 'In Progress',
      w_completed_today: 'Completed Today',
      w_avg_rating: 'Avg Rating',
      super_admin_kicker: 'Super Admin',
      admin_dash_title: 'Operations & Command Center',
      enable_push: 'Enable Push',
      sound_on: 'Sound: On',
      sound_off: 'Sound: Muted',
      kiosk_mode: 'Live Operations',
      tab_bookings: 'Orders',
      tab_offers: 'Prices & Packages',
      tab_subs: 'Coupons',
      tab_company: 'Company Info',
      tab_workers: 'Workers',
      tab_accounting: 'Accounting',
      tab_bi: 'BI & Backup',
      step_1_label: 'Choose Package',
      step_2_label: 'Location & Plate',
      step_3_label: 'Confirm & Pay',
      step_next_2: 'Next: Location & Plate',
      step_next_3: 'Next: Confirm & Pay',
      step_prev: 'Previous',
      forgot_password: 'Forgot password?',
      dd_account_info: 'Account Info',
      dd_profile: 'Profile',
      dd_worker_tasks: "Today's Tasks",
      dd_change_avatar: 'Upload / Change Photo',
      dd_wallet_orders: 'My Wallet & Orders',
      logout_full: 'Sign Out',
      export_csv: 'Export Excel/CSV',
      footer_desc: 'Luxury parking car wash & detailing service delivered wherever you park in Dubai.',
      footer_links: 'Quick Links',
      footer_contact: 'Official Contact',
      dubai_uae: 'Dubai, United Arab Emirates',
      cam_title: 'Scan Plate with Camera',
      cam_sub: 'Point the camera at the license plate and tap Capture.',
      cam_capture: 'Capture & Read Plate',
      ios_title: 'Install on iPhone / iPad',
      ios_steps: '1. Tap Share in Safari.\n2. Choose Add to Home Screen.\n3. Launch instantly from your home screen with the Al Sahm Al Fedi icon.',
      b2b_open_btn: 'Corporate / Tower Quote (PDF)',
      b2b_title: 'Corporate & Tower Quotation Request',
      b2b_sub: 'Generate a printable PDF quotation with fleet contract discounts across Dubai.',
      battery_saver_on: 'Field Battery Saver Mode Active',
      err_name: 'Please enter your full name.',
      err_phone: 'Please enter a valid phone number.',
      err_plate: 'Please enter the plate number.',
      err_location: 'Please enter your Dubai location.',
      auth_checking: 'Verifying account & permissions...',
      admin_gate_kicker: 'Admin & Staff Portal',
      signin_title: 'Sign In',
      admin_gate_sub: 'Reserved for Super Admin (ebrahemahmed815@gmail.com), Sub-Admins, or assigned workers.',
      st_total_orders: 'Total Bookings',
      st_new_orders: 'New',
      st_active_orders: 'Active / En Route',
      st_done_orders: 'Completed',
      bookings_log_t: 'Live Bookings Log',
      settings_main_t: 'Company, Weather, Mbank & EmailJS Settings'
    }
  };

  // Runtime State
  let state = loadState();
  let currentLang = state.lang || 'ar';
  let currentView = 'main';
  let activeOfferFilter = 'الكل';
  let activeAdminTab = 'bookings';
  let editingOfferId = null;
  let editingSubAdminEmail = null;
  let pendingDeleteId = null;
  let pendingDeleteBookingId = null;
  let pendingDeleteExpenseId = null;
  let appliedCoupon = null;
  let lastSavedBooking = null;
  let lastB2bQuote = null;
  let deferredInstallPrompt = null;
  let cameraStream = null;
  let kioskClockTimer = null;
  let liveEditMode = false;
  let currentBookingStep = 1;
  let savedAvatarCache = {};
  let workerHeartbeatTimer = null;
  let workerDocIdCache = null;
  let driversRefreshTimer = null;
  let cachedProfile = { displayName: '', phone: '' };
  const GUEST_MODE_KEY = 'al_sahm_guest_mode_v1';
  const DIAG_PREFS_KEY = 'al_sahm_diag_prefs_v1';
  const DIAG_TEST_ID = 'TEST-SF-9999';
  const DIAG_NOTE_KEY = '971500009999';
  const DIAG_TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

  let diagnosticsReport = null;
  let diagnosticsRunning = false;
  let diagnosticsAutoCleanup = true;
  let diagnosticsTabHidden = false;
  let diagnosticsLoaded = false;
  try {
    const savedDiagPrefs = JSON.parse(localStorage.getItem(DIAG_PREFS_KEY) || '{}');
    if (typeof savedDiagPrefs.autoCleanup === 'boolean') diagnosticsAutoCleanup = savedDiagPrefs.autoCleanup;
    if (typeof savedDiagPrefs.tabHidden === 'boolean') diagnosticsTabHidden = savedDiagPrefs.tabHidden;
  } catch { /* ignore */ }

  // Auth & Firestore Data
  let currentUser = null;
  let authResolved = false;
  let userRole = 'guest'; // 'super_admin' | 'sub_admin' | 'worker' | 'customer' | 'guest'
  let activeSubAdminPerms = new Set();
  let bookings = [];
  let knownBookingIds = new Set();
  let initialBookingsLoaded = false;
  let workers = [];
  let expenses = [];
  let wallets = [];
  let customerNotesMap = {};
  let bookingsUnsub = null;
  let workersUnsub = null;
  let expensesUnsub = null;
  let walletsUnsub = null;
  let customerNotesUnsub = null;
  let activeOrderUnsub = null;
  let activeOrderWatchedId = '';

  const PERM_LABELS = {
    bookings: 'إدارة الطلبات',
    workers: 'إدارة العمال',
    subs: 'الاشتراكات والكوبونات',
    offers: 'تعديل الأسعار والعروض',
    accounting: 'الأرباح والمصروفات',
    settings: 'الإعدادات العامة',
    bi: 'الذكاء والنسخ الاحتياطي'
  };

  function isSubAdminActive(sa) {
    if (!sa || !sa.email) return false;
    if (sa.duration === 'temporary' && sa.expiresAt) {
      const exp = Date.parse(sa.expiresAt);
      if (!Number.isNaN(exp) && Date.now() > exp) return false;
    }
    return true;
  }

  function hasAdminPerm(perm) {
    if (userRole === 'super_admin') return true;
    if (userRole !== 'sub_admin') return false;
    return activeSubAdminPerms.has(perm);
  }

  function isAnyAdmin() {
    return userRole === 'super_admin' || userRole === 'sub_admin';
  }

  function normalizeUaeIban(val) {
    return String(val || '').replace(/\s+/g, '').toUpperCase();
  }

  function isValidUaeIban(val) {
    return /^AE\d{21}$/.test(normalizeUaeIban(val));
  }

  function formatUaePlate(val) {
    const raw = String(val || '').toUpperCase().replace(/[^A-Z0-9\s\-]/g, '').replace(/\s+/g, ' ').trimStart();
    return raw.slice(0, 22);
  }

  function isValidUaePlate(val) {
    const s = String(val || '').trim();
    return /[0-9]{1,6}/.test(s) && s.length >= 2;
  }

  const t = (key) => (state.contentOverrides?.[currentLang]?.[key]) || (I18N[currentLang] && I18N[currentLang][key]) || I18N.ar[key] || key;
  const isAr = () => currentLang === 'ar';

  function deepClone(o) { return JSON.parse(JSON.stringify(o)); }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizePhone(val) {
    return String(val || '').replace(/[^\d]/g, '') || DEFAULT_STATE.whatsappNumber;
  }

  function formatDisplayPhone(digits) {
    const c = sanitizePhone(digits);
    return c.startsWith('971') && c.length === 12
      ? `+971 ${c.slice(3, 5)} ${c.slice(5, 8)} ${c.slice(8)}`
      : `+${c}`;
  }

  function buildWaUrl(text, customPhone) {
    const target = sanitizePhone(customPhone || state.whatsappNumber);
    return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
  }

  function syncContactLinks() {
    const digits = sanitizePhone(state.whatsappNumber);
    const display = formatDisplayPhone(digits);
    document.querySelectorAll('[data-phone-display]').forEach((el) => {
      el.textContent = display;
    });
    document.querySelectorAll('[data-tel-link]').forEach((el) => {
      el.setAttribute('href', `tel:+${digits}`);
    });
    document.querySelectorAll('[data-wa-quick]').forEach((el) => {
      const msg = currentLang === 'en'
        ? 'Hello Al Sahm Al Fedi, I would like to book a car wash in Dubai.'
        : 'مرحباً شركة السهم الفضي، أرغب في حجز غسيل سيارة في دبي.';
      el.setAttribute('href', buildWaUrl(msg, digits));
    });
  }

  function normalizeCustomerWa(phone) {
    let d = String(phone || '').replace(/[^\d]/g, '');
    if (!d) return '';
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('05') && d.length === 10) return `971${d.slice(1)}`;
    if (d.startsWith('5') && d.length === 9) return `971${d}`;
    if (d.startsWith('0') && d.length >= 9 && !d.startsWith('971')) return `971${d.slice(1)}`;
    return d;
  }

  function phoneNoteKey(phone) {
    return normalizeCustomerWa(phone) || String(phone || '').replace(/[^\d]/g, '');
  }

  function generateReadableOrderId() {
    const seqBase = Math.max(1000, Number(localStorage.getItem(ORDER_COUNTER_KEY) || 1040));
    const randStep = Math.floor(1 + Math.random() * 7);
    const num = (seqBase + randStep) % 9000 + 1000;
    try { localStorage.setItem(ORDER_COUNTER_KEY, String(num)); } catch {}
    return `SF-${num}`;
  }

  function buildTrackPublicUrl(orderId) {
    return `${PUBLIC_SITE_URL}/?track=${encodeURIComponent(String(orderId || '').trim())}`;
  }

  function buildAcceptWaMessage(orderId) {
    return [
      'عزيزنا العميل / عزيزتنا العميلة،',
      `تم قبول وتأكيد الطلب رقم ${orderId} في السهم الفضي لغسيل السيارات في المواقف.`,
      'يمكنكم متابعة مراحل غسيل المركبة لحظة بلحظة عبر رابط التتبع المباشر التالي:',
      buildTrackPublicUrl(orderId)
    ].join('\n');
  }

  function buildCompleteWaMessage(orderId) {
    return [
      'عزيزنا العميل / عزيزتنا العميلة،',
      'السهم الفضي لغسيل السيارات في المواقف',
      `نشكركم على ثقتكم بنا؛ نود إبلاغكم بأنه تم الانتهاء من غسيل وتلميع المركبة للطلب رقم ${orderId} بنجاح.`,
      '',
      'يسعدنا تقييمكم لمستوى الخدمة بالنجوم، أو مشاركة أي اقتراح، أو رفع شكوى للإدارة مباشرة عبر الرابط التالي:',
      buildTrackPublicUrl(orderId),
      '',
      'نتطلع لخدمتكم مجدداً في دبي.'
    ].join('\n');
  }

  function openWhatsAppUrl(url, labelText) {
    if (!url) return;
    try {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 300);
    } catch {}
    // Also surface a clickable toast action so user can always tap even if browser blocks auto-tabs
    const c = document.getElementById('toastContainer');
    if (c) {
      const el = document.createElement('div');
      el.className = 'toast';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.gap = '10px';
      el.style.flexWrap = 'wrap';
      const span = document.createElement('span');
      span.textContent = labelText || (isAr() ? 'تم فتح محادثة واتساب العميل:' : 'WhatsApp ready:');
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'btn btn-wa btn-sm';
      link.textContent = isAr() ? 'فتح واتساب' : 'Open WhatsApp';
      el.appendChild(span);
      el.appendChild(link);
      c.appendChild(el);
      setTimeout(() => el.remove(), 8000);
    }
  }

  function getWorkerLiveStatus(w) {
    if (!w) return 'offline';
    const wEmail = (w.email || '').toLowerCase();
    const lastMs = parsePresenceMs(w.lastSeen);
    const isRecent = lastMs > 0 && (Date.now() - lastMs) < DRIVER_ONLINE_WINDOW_MS;
    const isOnlineFlag = w.isOnline !== false;
    if (isOnlineFlag && isRecent) {
      const busy = bookings.some(
        (b) => (b.assignedWorkerEmail || '').toLowerCase() === wEmail && ['في الطريق', 'وصلت للموقع', 'قيد التنفيذ'].includes(b.status)
      );
      return busy ? 'busy' : 'online';
    }
    return 'offline';
  }

  function safeUrl(url) {
    const s = String(url || '').trim();
    if (s.startsWith('https://') || s.startsWith('http://') || s.startsWith('data:image/')) return s;
    return '';
  }

  function showToast(msg) {
    const c = document.getElementById('toastContainer');
    if (!c) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_STATE);
      const p = JSON.parse(raw);
      const defaultDurMap = Object.fromEntries(DEFAULT_STATE.corePackages.map((d) => [d.id, d.durationMin || 45]));
      const loadedPkgs = Array.isArray(p.corePackages) && p.corePackages.length === 6
        ? p.corePackages.map((pkg) => ({ ...pkg, durationMin: Number(pkg.durationMin) || defaultDurMap[pkg.id] || 45 }))
        : deepClone(DEFAULT_STATE.corePackages);
      return {
        ...deepClone(DEFAULT_STATE),
        ...p,
        contentOverrides: {
          ar: { ...(p.contentOverrides?.ar || {}) },
          en: { ...(p.contentOverrides?.en || {}) }
        },
        weatherAlert: { ...DEFAULT_STATE.weatherAlert, ...(p.weatherAlert || {}) },
        emailJs: { ...DEFAULT_STATE.emailJs, ...(p.emailJs || {}) },
        corePackages: loadedPkgs,
        addons: Array.isArray(p.addons) && p.addons.length ? p.addons : deepClone(DEFAULT_STATE.addons),
        offers: Array.isArray(p.offers) ? p.offers : deepClone(DEFAULT_STATE.offers),
        coupons: Array.isArray(p.coupons) ? p.coupons : deepClone(DEFAULT_STATE.coupons),
        dubaiZones: Array.isArray(p.dubaiZones) && p.dubaiZones.length ? p.dubaiZones : deepClone(DEFAULT_STATE.dubaiZones),
        subAdmins: Array.isArray(p.subAdmins) ? p.subAdmins : [],
        loyaltyTarget: Math.max(2, Math.min(20, Number(p.loyaltyTarget) || 5))
      };
    } catch {
      return deepClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  // ---------- Synthesized Luxury Notification Chime (Offline-safe) ----------
  function playNewOrderChime() {
    if (!state.soundAlert) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      [587.33, 880, 1174.66].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.14);
        osc.stop(ctx.currentTime + i * 0.14 + 0.42);
      });
    } catch {}
  }

  function playSoftStatusChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      [523.25, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.06, ctx.currentTime + i * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.16);
        osc.stop(ctx.currentTime + i * 0.16 + 0.36);
      });
    } catch {}
  }

  // ---------- Persistent Active Customer Order Bar, 1-Click Rebook & Guaranteed Alerts ----------
  function getSavedActiveOrder() {
    try {
      const raw = localStorage.getItem(ACTIVE_ORDER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function saveActiveOrder(order, markUnread = false) {
    if (!order || (!order.id && !order.orderId)) return;
    const prev = getSavedActiveOrder();
    const oid = order.orderId || order.id;
    const record = {
      id: order.id || oid,
      orderId: oid,
      status: order.status || 'جديد',
      customerName: order.customerName || prev?.customerName || '',
      customerEmail: order.customerEmail || prev?.customerEmail || '',
      phone: order.phone || prev?.phone || '',
      vehicleType: order.vehicleType || prev?.vehicleType || 'صالون',
      vehicleColor: order.vehicleColor || prev?.vehicleColor || '',
      plateNumber: order.plateNumber || prev?.plateNumber || '',
      packageId: order.packageId || prev?.packageId || '',
      packageName: order.packageName || prev?.packageName || '',
      location: order.location || prev?.location || '',
      tower: order.tower || prev?.tower || '',
      slot: order.slot || prev?.slot || '',
      notes: order.notes || prev?.notes || '',
      totalAmount: order.totalAmount ?? prev?.totalAmount ?? 0,
      unreadUpdate: Boolean(markUnread || (prev && prev.id === (order.id || oid) && prev.unreadUpdate)),
      dismissed: prev && prev.id === (order.id || oid) ? Boolean(prev.dismissed && !markUnread) : false,
      updatedAt: new Date().toISOString()
    };
    try { localStorage.setItem(ACTIVE_ORDER_KEY, JSON.stringify(record)); } catch {}
    renderCustomerOrderBar();
  }

  function clearActiveOrderUnread() {
    const rec = getSavedActiveOrder();
    if (!rec) return;
    rec.unreadUpdate = false;
    try { localStorage.setItem(ACTIVE_ORDER_KEY, JSON.stringify(rec)); } catch {}
    document.getElementById('cobUnreadDot')?.classList.add('hidden');
  }

  function showLiveOrderAlert(orderId, statusLabel) {
    const banner = document.getElementById('liveOrderAlertBanner');
    const titleEl = document.getElementById('liveOrderAlertTitle');
    const bodyEl = document.getElementById('liveOrderAlertBody');
    if (titleEl) titleEl.textContent = isAr() ? `تحديث الطلب ${orderId}` : `Order ${orderId} Update`;
    if (bodyEl) bodyEl.textContent = isAr() ? `المرحلة الحالية: ${statusLabel}` : `Current status: ${statusLabel}`;
    banner?.classList.remove('hidden');
    playSoftStatusChime();
    try { navigator.vibrate?.([180, 90, 180]); } catch {}

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && navigator.serviceWorker?.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SHOW_NOTIFICATION',
        title: `السهم الفضي — ${orderId}`,
        body: `تم تحديث حالة طلبك إلى: ${statusLabel}`,
        url: `./?track=${encodeURIComponent(orderId)}`
      });
    }
  }

  function renderCustomerOrderBar() {
    const bar = document.getElementById('customerOrderBar');
    if (!bar) return;
    const rec = getSavedActiveOrder();
    if (!rec || rec.dismissed) {
      bar.classList.add('hidden');
      return;
    }
    const label = isAr()
      ? (TRACK_STAGE_LABELS_AR[rec.status] || rec.status || 'تم استلام الطلب')
      : (STAGE_LABELS_EN[rec.status] || rec.status || 'Order Received');
    const codeEl = document.getElementById('cobOrderCode');
    const stEl = document.getElementById('cobStageLabel');
    const dotEl = document.getElementById('cobUnreadDot');
    if (codeEl) codeEl.textContent = rec.orderId || rec.id;
    if (stEl) stEl.textContent = label;
    dotEl?.classList.toggle('hidden', !rec.unreadUpdate);
    bar.classList.remove('hidden');

    if (rec.unreadUpdate) {
      showLiveOrderAlert(rec.orderId || rec.id, label);
    }
  }

  function rebookLastOrder() {
    const rec = getSavedActiveOrder();
    if (!rec) return;
    const setV = (id, v) => { const el = document.getElementById(id); if (el && v) el.value = v; };
    setV('bookName', rec.customerName);
    setV('bookPhone', rec.phone);
    setV('bookEmail', rec.customerEmail);
    setV('bookPlate', rec.plateNumber);
    setV('bookColor', rec.vehicleColor);
    setV('bookLocation', rec.location);
    setV('bookTower', rec.tower);
    setV('bookSlot', rec.slot);
    setV('bookNotes', rec.notes);
    if (rec.vehicleType) setVehicleType(rec.vehicleType);
    if (rec.packageId) {
      const pkgSel = document.getElementById('bookPackage');
      if (pkgSel) pkgSel.value = rec.packageId;
    }
    switchView('main', 'booking');
    setBookingStep(2);
    updateBookingSummary();
    showToast(isAr() ? 'تمت تعبئة بيانات غسلتك السابقة بضغطة واحدة — راجع وأكّد!' : 'Previous order details pre-filled!');
  }

  function watchActiveCustomerOrder(orderId) {
    if (!db || !orderId || orderId.startsWith('OFFLINE') || orderId.startsWith('LOCAL')) return;
    if (activeOrderWatchedId === orderId && activeOrderUnsub) return;
    if (typeof activeOrderUnsub === 'function') activeOrderUnsub();
    activeOrderWatchedId = orderId;
    activeOrderUnsub = onSnapshot(doc(db, 'bookings', orderId), (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      const full = { ...d, id: snap.id, orderId: d.orderId || snap.id };
      const prev = getSavedActiveOrder();
      const changed = prev && prev.id === full.id && prev.status !== full.status;
      saveActiveOrder(full, changed);
      saveLocalOrder(full);
      if (changed) {
        const label = isAr()
          ? (TRACK_STAGE_LABELS_AR[full.status] || full.status)
          : (STAGE_LABELS_EN[full.status] || full.status);
        showLiveOrderAlert(full.orderId, label);
      }
      const curTrackVal = (document.getElementById('trackIdInput')?.value || '').trim().toUpperCase();
      if (curTrackVal && (curTrackVal === full.id.toUpperCase() || curTrackVal === (full.orderId || '').toUpperCase())) {
        lookupOrderForTracking(full.id, full);
      }
    }, () => {});
  }

  // ---------- Pure JS QR SVG Generator (Offline fallback + CDN qrcode-generator) ----------
  let qrLibPromise = null;
  function loadQrLib() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    if (qrLibPromise) return qrLibPromise;
    qrLibPromise = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';
      s.onload = () => resolve(window.qrcode || null);
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
    return qrLibPromise;
  }

  async function renderQrSvg(container, text, size = 180) {
    if (!container) return;
    const lib = await loadQrLib();
    if (lib) {
      const qr = lib(0, 'M');
      qr.addData(String(text || location.href));
      qr.make();
      container.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2 });
      const svg = container.querySelector('svg');
      if (svg) {
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
      }
      return;
    }
    // Offline fallback deterministic matrix SVG
    const cells = 21;
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
    let rects = '';
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7);
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        let on = false;
        if (isFinder(r, c)) {
          const lr = r < 7 ? r : r - (cells - 7);
          const lc = c < 7 ? c : c - (cells - 7);
          on = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        } else {
          on = (((hash ^ (r * 73 + c * 37)) >>> ((r + c) % 16)) & 1) === 1;
        }
        if (on) rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#070709"/>`;
      }
    }
    container.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cells} ${cells}" width="${size}" height="${size}"><rect width="${cells}" height="${cells}" fill="#fff"/>${rects}</svg>`;
  }

  // ---------- Image Compression (Canvas -> JPEG DataURL) ----------
  function compressImageFile(file, maxDim = 640, quality = 0.64) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ---------- Bilingual Engine (AR/EN + RTL/LTR) ----------
  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    state.lang = currentLang;
    saveState();
    document.documentElement.lang = currentLang;
    document.documentElement.dir = isAr() ? 'rtl' : 'ltr';
    const toggleBtn = document.getElementById('langToggleBtn');
    if (toggleBtn) toggleBtn.textContent = isAr() ? 'EN' : 'AR';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      const val = t(k);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = val;
      } else if (el.querySelector('svg')) {
        const span = el.querySelector('span');
        if (span) span.textContent = val;
      } else if (k === 'ios_steps') {
        el.innerHTML = escapeHtml(val).replace(/\n/g, '<br/>');
      } else {
        el.textContent = val;
      }
    });
    renderWeatherBanner();
    renderSunAdvisor();
    updatePackageFinder();
    renderCorePackages();
    renderAddons();
    renderOffersSection();
    populateBookingPackageOptions();
    renderActiveCouponChips();
    updateBookingSummary();
    updateHeaderAvatar();
    if (currentView === 'dashboard') renderAdminActiveTab();
    if (currentView === 'account') renderCustomerAccount();
    if (currentView === 'worker') renderWorkerDashboard();
    if (liveEditMode && userRole === 'super_admin') applyLiveEditAttributes(true);
  }

  // ---------- Weather & Dust Alert Banner ----------
  function renderWeatherBanner() {
    const bar = document.getElementById('weatherAlertBar');
    const txt = document.getElementById('weatherAlertText');
    if (!bar || !txt) return;
    if (!state.weatherAlert?.active) {
      bar.classList.add('hidden');
      return;
    }
    txt.textContent = isAr() ? state.weatherAlert.ar : state.weatherAlert.en;
    bar.classList.remove('hidden');
  }

  // ---------- Smart Dubai Sun Heat Advisor ----------
  let sunRecommendedPkgId = 'pkg-ceramic';
  function renderSunAdvisor() {
    const timeEl = document.getElementById('sunAdvisorTimeLabel');
    const titleEl = document.getElementById('sunAdvisorTitle');
    const descEl = document.getElementById('sunAdvisorDesc');
    if (!timeEl || !titleEl || !descEl) return;
    let hour = 13;
    let timeStr = '';
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dubai',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(new Date());
      hour = Number(parts.find((p) => p.type === 'hour')?.value || 13);
      const min = parts.find((p) => p.type === 'minute')?.value || '00';
      timeStr = `${String(hour).padStart(2, '0')}:${min}`;
    } catch {
      hour = new Date().getHours();
      timeStr = `${hour}:00`;
    }
    timeEl.textContent = isAr() ? `توقيت دبي الآن: ${timeStr}` : `Dubai Time: ${timeStr}`;

    if (hour >= 10 && hour <= 16) {
      sunRecommendedPkgId = 'pkg-ceramic';
      titleEl.textContent = isAr() ? 'ذروة أشعة الشمس والحرارة في دبي' : 'Peak Dubai UV & Heat Window';
      descEl.textContent = isAr()
        ? 'الأشعة فوق البنفسجية مرتفعة الآن. نوصي بباقة حماية السيراميك سبراي (260 درهم) لحماية الطلاء والمقصورة من البهتان.'
        : 'UV radiation is high right now. We recommend UV Ceramic Spray Protection (260 AED) to shield paint and cabin.';
    } else if (hour >= 17 && hour <= 22) {
      sunRecommendedPkgId = 'pkg-gloss';
      titleEl.textContent = isAr() ? 'أجواء مسائية مثالية للمعان' : 'Ideal Evening Gloss Window';
      descEl.textContent = isAr()
        ? 'درجة الحرارة معتدلة ومثالية لتثبيت طبقة الشمع السريعة (120 درهم) والحصول على لمعة مرآوية.'
        : 'Mild evening temperature is ideal for Express Wax & Gloss Wash (120 AED) with a mirror finish.';
    } else {
      sunRecommendedPkgId = 'pkg-vip';
      titleEl.textContent = isAr() ? 'وقت صباحي مثالي للتفصيل العميق' : 'Best Morning Slot for Full Detail';
      descEl.textContent = isAr()
        ? 'صباح بارد مناسب لباقة VIP الملكية الشاملة (350 درهم) أو التنظيف الداخلي بالبخار قبل زحام اليوم.'
        : 'Cool morning hours are perfect for Royal VIP Full Detail (350 AED) or Deep Steam Interior.';
    }
  }

  function updatePackageFinder() {
    const v = document.getElementById('finderVehicle')?.value || 'صالون';
    const c = document.getElementById('finderCondition')?.value || 'light';
    const resEl = document.getElementById('finderResultText');
    const applyBtn = document.getElementById('finderApplyBtn');
    if (!resEl || !applyBtn) return;

    let pkgId = v === 'دفع رباعي' ? 'pkg-suv' : 'pkg-sedan';
    if (c === 'gloss') pkgId = 'pkg-gloss';
    else if (c === 'interior') pkgId = 'pkg-interior';
    else if (c === 'sun') pkgId = 'pkg-ceramic';
    else if (c === 'vip') pkgId = 'pkg-vip';

    const pkg = state.corePackages.find((p) => p.id === pkgId) || state.corePackages[0];
    resEl.textContent = `${isAr() ? pkg.titleAr : pkg.titleEn} — ${pkg.price} ${isAr() ? 'درهم' : 'AED'}`;
    applyBtn.setAttribute('data-target-pkg', pkg.id);
    applyBtn.setAttribute('data-target-veh', v);
  }

  // ---------- PWA Registration, Auto-Update, Install Prompt & Offline Draft Sync ----------
  function initPwa() {
    if ('serviceWorker' in navigator) {
      let reloadedForSw = false;
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        // Trigger background check immediately and periodically so customers get updates automatically
        reg.update().catch(() => {});
        setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') reg.update().catch(() => {});
        });
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              nw.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });
      }).catch((err) => {
        console.warn('SW register warning:', err);
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloadedForSw) return;
        reloadedForSw = true;
        showToast(isAr() ? 'تم تحديث التطبيق تلقائياً إلى أحدث نسخة!' : 'App updated to latest version!');
        setTimeout(() => window.location.reload(), 900);
      });
      navigator.serviceWorker.addEventListener('message', (e) => {
        if (e.data?.type === 'SYNC_OFFLINE_BOOKINGS') syncOfflineDrafts();
      });
    }

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const installBtn = document.getElementById('pwaInstallBtn');
    const drawerInstallBtn = document.getElementById('drawerInstallBtn');

    if (!isStandalone) {
      installBtn?.classList.remove('hidden');
      drawerInstallBtn?.classList.remove('hidden');
    } else {
      installBtn?.classList.add('hidden');
      drawerInstallBtn?.classList.add('hidden');
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (!isStandalone) {
        installBtn?.classList.remove('hidden');
        drawerInstallBtn?.classList.remove('hidden');
      }
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      installBtn?.classList.add('hidden');
      drawerInstallBtn?.classList.add('hidden');
      showToast(isAr() ? 'تم تثبيت تطبيق السهم الفضي بنجاح!' : 'App installed successfully!');
    });

    const triggerInstall = async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        return;
      }
      if (isIos) {
        document.getElementById('iosInstallModal')?.classList.remove('hidden');
      } else {
        showToast(isAr() ? 'لتثبيت التطبيق: افتح قائمة المتصفح (⋮) واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».' : 'Open browser menu (⋮) and select Install App / Add to Home Screen.');
      }
    };

    installBtn?.addEventListener('click', triggerInstall);
    drawerInstallBtn?.addEventListener('click', triggerInstall);

    window.addEventListener('online', () => {
      syncOfflineDrafts();
    });
  }

  function getLocalOrders() {
    try { return JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]'); } catch { return []; }
  }

  function saveLocalOrder(order) {
    if (!order || (!order.id && !order.orderId)) return;
    const key = order.id || order.orderId;
    const normalized = { ...order, id: key, orderId: order.orderId || key };
    const list = getLocalOrders().filter((o) => o && o.id !== key && o.orderId !== key);
    list.unshift(normalized);
    const trimmed = list.slice(0, 50);
    try {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(trimmed));
    } catch {
      // If storage quota exceeded, save a minimal subset
      const lite = trimmed.slice(0, 20);
      try { localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(lite)); } catch {}
    }
    const existingIdx = bookings.findIndex((b) => b.id === key || b.orderId === key);
    if (existingIdx >= 0) bookings[existingIdx] = normalized;
    else bookings.unshift(normalized);
  }

  function getOfflineDrafts() {
    try { return JSON.parse(localStorage.getItem(DRAFTS_KEY) || '[]'); } catch { return []; }
  }

  function saveOfflineDraft(draft) {
    const drafts = getOfflineDrafts();
    drafts.push(draft);
    try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts)); } catch {}
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      navigator.serviceWorker.ready.then((reg) => reg.sync.register('sync-offline-bookings').catch(() => {}));
    }
    updateOfflineBanner();
  }

  function updateOfflineBanner() {
    // Removed network/offline banner and live badge by design.
  }

  function renderDubaiZones() {
    const zones = Array.isArray(state.dubaiZones) && state.dubaiZones.length
      ? state.dubaiZones
      : DEFAULT_STATE.dubaiZones;
    const dl = document.getElementById('dubaiAreasList');
    if (dl) {
      dl.innerHTML = zones.map((z) => `<option value="${escapeHtml(z)}"></option>`).join('');
    }
    const chips = document.getElementById('quickAreasChips');
    if (chips) {
      chips.innerHTML = zones
        .map((z) => `<button type="button" class="area-chip" data-area-fill="${escapeHtml(z)}">${escapeHtml(z)}</button>`)
        .join('');
      chips.querySelectorAll('[data-area-fill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const inp = document.getElementById('bookLocation');
          if (inp) inp.value = btn.getAttribute('data-area-fill');
          updateBookingSummary();
        });
      });
    }
    const adm = document.getElementById('adminZonesList');
    if (adm) {
      adm.innerHTML = zones
        .map((z, idx) => `<span class="zone-admin-chip">${escapeHtml(z)} <button type="button" data-rm-zone="${idx}" aria-label="Remove">×</button></span>`)
        .join('');
      adm.querySelectorAll('[data-rm-zone]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-rm-zone'));
          if (state.dubaiZones.length <= 1) return showToast('يجب إبقاء منطقة واحدة على الأقل.');
          state.dubaiZones.splice(idx, 1);
          saveState();
          syncSiteSettingsToCloud();
          renderDubaiZones();
        });
      });
    }
  }

  async function syncOfflineDrafts() {
    if (!db || !navigator.onLine) return;
    const drafts = getOfflineDrafts();
    if (!drafts.length) return;
    const remaining = [];
    let syncedCount = 0;
    for (const draft of drafts) {
      try {
        const newDocRef = doc(collection(db, 'bookings'));
        const syncedOrder = {
          ...draft,
          id: newDocRef.id,
          orderId: newDocRef.id,
          syncedFromOffline: true
        };
        await setDoc(newDocRef, {
          ...syncedOrder,
          createdAt: serverTimestamp()
        });
        saveLocalOrder(syncedOrder);
        syncedCount++;
        sendEmailJsNotification(syncedOrder);
      } catch {
        remaining.push(draft);
      }
    }
    try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(remaining)); } catch {}
    if (syncedCount > 0) {
      showToast(isAr() ? `تم إرسال ${syncedCount} حجز(ات) محفوظة بنجاح!` : `Sent ${syncedCount} saved booking(s)!`);
    }
  }

  // ---------- Render Core 6 Packages & Add-ons ----------
  function renderCorePackages() {
    const grid = document.getElementById('corePricingGrid');
    if (!grid) return;
    grid.innerHTML = state.corePackages
      .map((pkg) => {
        const title = isAr() ? pkg.titleAr : pkg.titleEn;
        const tag = isAr() ? pkg.tagAr : pkg.tagEn;
        const feats = isAr() ? pkg.featuresAr : pkg.featuresEn;
        const dur = Number(pkg.durationMin) || 45;
        return `
          <article class="package-card ${pkg.featured ? 'featured' : ''}">
            <div class="package-media">
              <img src="${escapeHtml(pkg.img || 'assets/sedan.jpg')}" alt="${escapeHtml(title)}" loading="lazy" />
              <span class="package-tag">${escapeHtml(tag)}</span>
            </div>
            <div class="package-body">
              <div class="package-top">
                <div>
                  <h3 class="package-name" data-live-pkg-id="${escapeHtml(pkg.id)}" data-live-pkg-field="${isAr() ? 'titleAr' : 'titleEn'}">${escapeHtml(title)}</h3>
                  <div class="package-en ltr">${escapeHtml(pkg.titleEn)}</div>
                  <div class="package-duration">
                    <svg width="14" height="14"><use href="#icClock"></use></svg>
                    <span data-live-pkg-id="${escapeHtml(pkg.id)}" data-live-pkg-field="durationMin">${escapeHtml(dur)}</span>
                    <span>${isAr() ? 'دقيقة تقريباً' : 'min approx'}</span>
                  </div>
                </div>
                <div class="package-price">
                  <span class="price-amount num" data-live-pkg-id="${escapeHtml(pkg.id)}" data-live-pkg-field="price">${escapeHtml(pkg.price)}</span>
                  <span class="price-unit">${isAr() ? 'درهم' : 'AED'}</span>
                </div>
              </div>
              <ul class="package-features">
                ${(feats || []).map((f) => `<li><span class="check-icon"><svg><use href="#icCheck"></use></svg></span><span>${escapeHtml(f)}</span></li>`).join('')}
              </ul>
              <button type="button" class="btn ${pkg.featured ? 'btn-gold' : 'btn-silver-outline'} btn-block" data-select-pkg="${escapeHtml(pkg.id)}">
                <span>${isAr() ? 'اختر هذه الباقة' : 'Select Package'}</span>
              </button>
            </div>
          </article>`;
      })
      .join('');

    const sedan = state.corePackages.find((p) => p.id === 'pkg-sedan');
    const suv = state.corePackages.find((p) => p.id === 'pkg-suv');
    const subS = document.getElementById('togglePriceSalon');
    const subU = document.getElementById('togglePriceSuv');
    if (subS && sedan) subS.textContent = `${sedan.price} ${isAr() ? 'درهم' : 'AED'}`;
    if (subU && suv) subU.textContent = `${suv.price} ${isAr() ? 'درهم' : 'AED'}`;

    grid.querySelectorAll('[data-select-pkg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-select-pkg');
        const pkg = state.corePackages.find((p) => p.id === id);
        if (!pkg) return;
        if (pkg.vehicleType === 'صالون' || pkg.vehicleType === 'دفع رباعي') setVehicleType(pkg.vehicleType);
        const sel = document.getElementById('bookPackage');
        if (sel) sel.value = pkg.id;
        updateBookingSummary();
        setBookingStep(2);
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
        showToast(`${isAr() ? 'تم اختيار' : 'Selected'}: ${isAr() ? pkg.titleAr : pkg.titleEn}`);
      });
    });
  }

  function renderAddons() {
    const showGrid = document.getElementById('addonsShowcaseGrid');
    const checksWrap = document.getElementById('bookingAddonsChecks');
    if (showGrid) {
      showGrid.innerHTML = state.addons
        .map(
          (a) => `
          <div class="addon-card">
            <div class="addon-card-name">${escapeHtml(isAr() ? a.titleAr : a.titleEn)}</div>
            <div class="addon-card-desc">${escapeHtml(isAr() ? a.descAr : a.descEn)}</div>
            <div class="addon-card-price num">+${escapeHtml(a.price)} ${isAr() ? 'درهم' : 'AED'}</div>
          </div>`
        )
        .join('');
    }
    if (checksWrap) {
      const checkedIds = new Set(Array.from(checksWrap.querySelectorAll('input:checked')).map((el) => el.value));
      checksWrap.innerHTML = state.addons
        .map(
          (a) => `
          <label class="addon-check-item">
            <span class="addon-check-left">
              <input type="checkbox" name="bookingAddon" value="${escapeHtml(a.id)}" ${checkedIds.has(a.id) ? 'checked' : ''} />
              <span>${escapeHtml(isAr() ? a.titleAr : a.titleEn)}</span>
            </span>
            <span class="addon-check-price num">+${escapeHtml(a.price)} AED</span>
          </label>`
        )
        .join('');
      checksWrap.querySelectorAll('input').forEach((inp) => inp.addEventListener('change', updateBookingSummary));
    }
  }

  function renderOffersSection() {
    const grid = document.getElementById('offersGrid');
    if (!grid) return;
    const active = state.offers.filter((o) => o.active);
    const list = activeOfferFilter === 'الكل' ? active : active.filter((o) => o.category === activeOfferFilter);
    if (!list.length) {
      grid.innerHTML = `<div class="offers-empty">${isAr() ? 'لا توجد عروض في هذا التصنيف حالياً.' : 'No active offers in this category.'}</div>`;
      return;
    }
    grid.innerHTML = list
      .map(
        (o) => `
        <article class="offer-card">
          <div class="offer-card-head">
            <div class="offer-meta-row">
              <span class="offer-cat">${escapeHtml(o.category)}</span>
              <span class="offer-vehicle">${escapeHtml(o.vehicleType)}</span>
            </div>
            ${o.badge ? `<span class="offer-cat">${escapeHtml(o.badge)}</span>` : ''}
          </div>
          <h3 class="offer-title">${escapeHtml(o.title)}</h3>
          <p class="offer-desc">${escapeHtml(o.description)}</p>
          <ul class="offer-bullets">${(o.features || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
          <div class="offer-footer">
            <div class="offer-price-box">
              <span class="offer-price-now">${escapeHtml(o.priceText)}</span>
              ${o.originalPriceText ? `<span class="offer-price-old">${escapeHtml(o.originalPriceText)}</span>` : ''}
            </div>
            <button type="button" class="btn btn-gold btn-sm" data-book-offer="${escapeHtml(o.id)}">${isAr() ? 'احجز العرض' : 'Book Offer'}</button>
          </div>
        </article>`
      )
      .join('');

    grid.querySelectorAll('[data-book-offer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-book-offer');
        const sel = document.getElementById('bookPackage');
        if (sel) sel.value = id;
        updateBookingSummary();
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function populateBookingPackageOptions() {
    const sel = document.getElementById('bookPackage');
    if (!sel) return;
    const prev = sel.value;
    let html = `<optgroup label="${isAr() ? 'الباقات الأساسية (60–350 درهم)' : 'Core Packages (60–350 AED)'}">`;
    state.corePackages.forEach((p) => {
      html += `<option value="${escapeHtml(p.id)}">${escapeHtml(isAr() ? p.titleAr : p.titleEn)} — ${p.price} AED</option>`;
    });
    html += `</optgroup>`;
    const activeOffers = state.offers.filter((o) => o.active);
    if (activeOffers.length) {
      html += `<optgroup label="${isAr() ? 'الاشتراكات الشهرية والعروض' : 'Monthly Plans & Offers'}">`;
      activeOffers.forEach((o) => {
        html += `<option value="${escapeHtml(o.id)}">${escapeHtml(o.title)} — ${escapeHtml(o.priceText)}</option>`;
      });
      html += `</optgroup>`;
    }
    sel.innerHTML = html;
    if (prev && sel.querySelector(`option[value="${CSS.escape(prev)}"]`)) sel.value = prev;
  }

  function setVehicleType(type) {
    const hidden = document.getElementById('bookVehicleType');
    if (hidden) hidden.value = type;
    document.querySelectorAll('[data-vehicle-btn]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-vehicle-btn') === type));
    const sel = document.getElementById('bookPackage');
    if (sel && (sel.value === 'pkg-sedan' || sel.value === 'pkg-suv')) {
      sel.value = type === 'دفع رباعي' ? 'pkg-suv' : 'pkg-sedan';
    }
    updateBookingSummary();
  }

  // ---------- Active Coupon Helpers & Quick-Click Chips ----------
  function getActiveCoupons() {
    const today = new Date().toISOString().slice(0, 10);
    return (Array.isArray(state.coupons) ? state.coupons : []).filter(
      (c) => c && c.active && c.code && (!c.expiry || c.expiry >= today)
    );
  }

  function applyCouponObj(coupon, feedbackEl) {
    if (!coupon) return;
    appliedCoupon = coupon;
    const input = document.getElementById('bookCoupon');
    if (input) input.value = coupon.code;
    const fb = feedbackEl || document.getElementById('couponFeedback');
    if (fb) {
      fb.className = 'coupon-feedback';
      fb.textContent = isAr()
        ? `تم تطبيق خصم ${coupon.percent}% (${coupon.code})!`
        : `Applied ${coupon.percent}% OFF (${coupon.code})!`;
    }
    renderActiveCouponChips();
    updateBookingSummary();
  }

  function renderActiveCouponChips() {
    const wrap = document.getElementById('activeCouponChips');
    if (!wrap) return;
    const activeList = getActiveCoupons();
    if (!activeList.length) {
      wrap.innerHTML = '';
      wrap.classList.add('hidden');
      return;
    }
    const label = isAr() ? 'كوبونات متاحة (اضغط للتطبيق الفوري):' : 'Available codes (tap to apply):';
    wrap.innerHTML = `
      <span class="coupon-quick-label">${label}</span>
      ${activeList
        .map((c) => {
          const isActive = appliedCoupon && appliedCoupon.code.toUpperCase() === c.code.toUpperCase();
          return `<button type="button" class="coupon-chip ${isActive ? 'active' : ''}" data-quick-coupon="${escapeHtml(c.code)}">
            <span class="ltr">${escapeHtml(c.code)}</span>
            <span class="coupon-chip-pct">-${escapeHtml(c.percent)}%</span>
          </button>`;
        })
        .join('')}`;
    wrap.classList.remove('hidden');
    wrap.querySelectorAll('[data-quick-coupon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetCode = btn.getAttribute('data-quick-coupon');
        const found = activeList.find((c) => c.code === targetCode);
        if (found) {
          applyCouponObj(found);
          showToast(isAr() ? `تم تطبيق كوبون ${found.code} (${found.percent}%)!` : `Applied ${found.code} (${found.percent}%)!`);
        }
      });
    });
  }

  // ---------- Live Pricing Engine (Add-ons + Fleet Discount + Coupon + 5% VAT) ----------
  function calculateOrderPricing() {
    const pkgId = document.getElementById('bookPackage')?.value || 'pkg-sedan';
    const core = state.corePackages.find((p) => p.id === pkgId);
    const offer = !core ? state.offers.find((o) => o.id === pkgId) : null;
    const basePrice = Number(core ? core.price : offer?.price || 60);
    const pkgName = core ? (isAr() ? core.titleAr : core.titleEn) : (offer?.title || 'Standard Wash');

    const selectedAddonIds = Array.from(document.querySelectorAll('input[name="bookingAddon"]:checked')).map((el) => el.value);
    const selectedAddons = state.addons.filter((a) => selectedAddonIds.includes(a.id));
    const addonsTotal = selectedAddons.reduce((sum, a) => sum + Number(a.price || 0), 0);

    const carCount = Math.max(1, Number(document.getElementById('bookCarCount')?.value || 1));
    const gross = (basePrice + addonsTotal) * carCount;

    const fleetPercent = carCount === 2 ? 10 : carCount >= 3 ? 15 : 0;
    const fleetDiscount = Math.round(((gross * fleetPercent) / 100) * 100) / 100;

    let couponPercent = 0;
    if (appliedCoupon && appliedCoupon.active) {
      const today = new Date().toISOString().slice(0, 10);
      if (!appliedCoupon.expiry || appliedCoupon.expiry >= today) {
        couponPercent = Number(appliedCoupon.percent || 0);
      }
    }
    const afterFleet = gross - fleetDiscount;
    const couponDiscount = Math.round(((afterFleet * couponPercent) / 100) * 100) / 100;
    const finalTotal = Math.max(0, Math.round((afterFleet - couponDiscount) * 100) / 100);
    const vatIncluded = Math.round(((finalTotal * 5) / 105) * 100) / 100;

    return {
      pkgId,
      pkgName,
      basePrice,
      selectedAddons,
      addonsTotal,
      carCount,
      gross,
      fleetPercent,
      fleetDiscount,
      couponCode: couponPercent ? appliedCoupon.code : '',
      couponPercent,
      couponDiscount,
      vatIncluded,
      finalTotal
    };
  }

  function composeBookingMessage(refId) {
    const p = calculateOrderPricing();
    const name = document.getElementById('bookName')?.value.trim() || '—';
    const phone = document.getElementById('bookPhone')?.value.trim() || '—';
    const veh = document.getElementById('bookVehicleType')?.value || 'صالون';
    const plate = document.getElementById('bookPlate')?.value.trim() || '—';
    const color = document.getElementById('bookColor')?.value.trim() || '';
    const loc = document.getElementById('bookLocation')?.value.trim() || '—';
    const tower = document.getElementById('bookTower')?.value.trim() || '';
    const slot = document.getElementById('bookSlot')?.value.trim() || '';
    const gps = document.getElementById('bookGpsCoords')?.value || '';
    const schedMode = document.getElementById('bookScheduleMode')?.value || 'فوري';
    const schedDate = document.getElementById('bookScheduleDate')?.value || '';
    const payMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'كاش';
    const mbankRef = document.getElementById('bookMbankRef')?.value.trim() || '';
    const notes = document.getElementById('bookNotes')?.value.trim() || '';

    const lines = [
      'السلام عليكم — حجز جديد عبر تطبيق السهم الفضي',
      '————————————',
      refId ? `رقم الطلب: ${refId}` : '',
      `الاسم: ${name}`,
      `الهاتف: ${phone}`,
      `السيارة: ${veh}${color ? ` (${color})` : ''} × ${p.carCount}`,
      `اللوحة: ${plate}`,
      `الباقة: ${p.pkgName} (${p.basePrice} AED)`,
      p.selectedAddons.length ? `الإضافات: ${p.selectedAddons.map((a) => `${a.titleAr} (+${a.price})`).join(', ')}` : '',
      p.fleetPercent ? `خصم الأسطول: ${p.fleetPercent}% (-${p.fleetDiscount} AED)` : '',
      p.couponCode ? `كوبون ${p.couponCode}: -${p.couponDiscount} AED` : '',
      `الإجمالي النهائي: ${p.finalTotal} AED (شامل VAT 5%)`,
      `الدفع: ${payMethod}${mbankRef ? ` | مرجع: ${mbankRef}` : ''}`,
      `الموعد: ${schedMode}${schedDate ? ` ${schedDate}` : ''}`,
      `الموقع: ${loc}${tower ? ` — ${tower}` : ''}${slot ? ` | موقف ${slot}` : ''}`,
      gps ? `GPS: https://maps.google.com/?q=${gps}` : '',
      notes ? `ملاحظات: ${notes}` : '',
      refId ? '————————————' : '',
      refId ? 'رابط التتبع المباشر:' : '',
      refId ? buildTrackPublicUrl(refId) : '',
      '————————————',
      `AL SAHM AL FEDI PARKING CAR WASHING | License No: ${OFFICIAL_LICENSE}`
    ].filter(Boolean);
    return lines.join('\n');
  }

  function updateBookingSummary() {
    const p = calculateOrderPricing();
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt('pbBase', `${p.basePrice} AED`);
    setTxt('pbAddons', `${p.addonsTotal} AED`);
    setTxt('pbCars', `×${p.carCount}`);
    setTxt('pbFleet', `-${p.fleetDiscount} AED (${p.fleetPercent}%)`);
    document.getElementById('pbFleetRow')?.classList.toggle('hidden', p.fleetPercent === 0);
    setTxt('pbCoupon', `-${p.couponDiscount} AED (${p.couponCode})`);
    document.getElementById('pbCouponRow')?.classList.toggle('hidden', p.couponPercent === 0);
    setTxt('pbVat', `${p.vatIncluded} AED`);
    setTxt('pbTotal', `${p.finalTotal} AED`);

    const bubble = document.getElementById('waPreviewBubble');
    if (bubble) bubble.textContent = composeBookingMessage('');

    const ibanEl = document.getElementById('displayMbankIban');
    if (ibanEl) ibanEl.textContent = state.mbankIban || 'AE000000000000000000000';
    const receiptBtn = document.getElementById('sendReceiptWaBtn');
    if (receiptBtn) {
      receiptBtn.href = buildWaUrl(`إيصال تحويل بنكي Mbank — السهم الفضي\nالمبلغ: ${p.finalTotal} AED\nالمرجع: ${document.getElementById('bookMbankRef')?.value || '—'}`);
    }
  }

  // ---------- Voice Input (Web Speech API) ----------
  function startVoiceInput(targetInputId, btnEl) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast(isAr() ? 'متصفحك لا يدعم الإدخال الصوتي.' : 'Voice input is not supported in this browser.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = isAr() ? 'ar-AE' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    btnEl.classList.add('recording');
    showToast(isAr() ? 'تحدث الآن...' : 'Listening...');
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || '';
      const inp = document.getElementById(targetInputId);
      if (inp && text) {
        inp.value = inp.value ? `${inp.value} ${text}` : text;
        updateBookingSummary();
        showToast(isAr() ? 'تم الإدخال الصوتي بنجاح' : 'Voice captured');
      }
    };
    rec.onerror = () => showToast(isAr() ? 'تعذر التعرف على الصوت' : 'Voice capture failed');
    rec.onend = () => btnEl.classList.remove('recording');
    try { rec.start(); } catch { btnEl.classList.remove('recording'); }
  }

  // ---------- GPS Detection ----------
  function detectDubaiGps() {
    const out = document.getElementById('gpsReadout');
    const hidden = document.getElementById('bookGpsCoords');
    if (!navigator.geolocation) {
      showToast(isAr() ? 'خدمة GPS غير مدعومة.' : 'GPS not supported.');
      return;
    }
    showToast(isAr() ? 'جاري تحديد موقعك بدقة...' : 'Detecting GPS location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
        if (hidden) hidden.value = coords;
        if (out) {
          out.textContent = `GPS: ${coords}`;
          out.classList.remove('hidden');
        }
        const locInp = document.getElementById('bookLocation');
        if (locInp && !locInp.value.trim()) locInp.value = `Dubai GPS (${coords})`;
        updateBookingSummary();
        showToast(isAr() ? 'تم حفظ إحداثيات GPS بنجاح!' : 'GPS coordinates saved!');
      },
      () => showToast(isAr() ? 'تعذر الحصول على الموقع — يرجى السماح بالوصول.' : 'Location permission denied.')
    );
  }

  // ---------- Browser Camera Plate Scanner (Lazy Tesseract.js OCR) ----------
  let tesseractPromise = null;
  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (tesseractPromise) return tesseractPromise;
    tesseractPromise = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload = () => resolve(window.Tesseract || null);
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
    return tesseractPromise;
  }

  async function openCameraScanner() {
    const modal = document.getElementById('cameraModal');
    const video = document.getElementById('cameraVideo');
    const status = document.getElementById('cameraStatus');
    modal?.classList.remove('hidden');
    if (status) { status.classList.add('hidden'); status.textContent = ''; }
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (video) video.srcObject = cameraStream;
    } catch {
      if (status) {
        status.textContent = isAr() ? 'تعذر تشغيل الكاميرا — تأكد من منح الإذن أو أدخل اللوحة يدوياً.' : 'Cannot access camera. Please allow permission or enter manually.';
        status.className = 'admin-alert admin-alert-error';
        status.classList.remove('hidden');
      }
    }
  }

  function closeCameraScanner() {
    document.getElementById('cameraModal')?.classList.add('hidden');
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
  }

  async function captureAndScanPlate() {
    const video = document.getElementById('cameraVideo');
    const canvas = document.getElementById('cameraCanvas');
    const status = document.getElementById('cameraStatus');
    const btn = document.getElementById('capturePlateBtn');
    if (!video || !canvas || !video.videoWidth) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    if (btn) btn.disabled = true;
    if (status) {
      status.className = 'admin-alert';
      status.textContent = isAr() ? 'جاري قراءة رقم اللوحة...' : 'Reading plate text...';
      status.classList.remove('hidden');
    }

    const Tess = await loadTesseract();
    if (!Tess) {
      if (status) status.textContent = isAr() ? 'قارئ OCR غير متاح حالياً — أدخل الرقم يدوياً.' : 'OCR unavailable right now — please enter manually.';
      if (btn) btn.disabled = false;
      return;
    }

    try {
      const result = await Tess.recognize(canvas, 'eng');
      const cleaned = String(result?.data?.text || '').replace(/[^A-Za-z0-9\s-]/g, '').replace(/\s+/g, ' ').trim();
      if (cleaned.length >= 2) {
        document.getElementById('bookPlate').value = cleaned;
        updateBookingSummary();
        showToast(isAr() ? `تمت قراءة اللوحة: ${cleaned}` : `Plate detected: ${cleaned}`);
        closeCameraScanner();
      } else {
        if (status) status.textContent = isAr() ? 'لم يتم التعرف على رقم واضح، حاول التقريب أكثر.' : 'No clear plate text found. Move closer and retry.';
      }
    } catch {
      if (status) status.textContent = isAr() ? 'تعذرت القراءة — يمكنك الإدخال يدوياً.' : 'OCR failed. Enter manually.';
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  // ---------- .ics Calendar Download ----------
  function downloadIcsFile(booking) {
    const startMs = booking?.scheduledAt ? Date.parse(booking.scheduledAt) : Date.now() + 3600000;
    const start = new Date(Number.isNaN(startMs) ? Date.now() + 3600000 : startMs);
    const end = new Date(start.getTime() + 45 * 60000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const title = `غسيل سيارة — السهم الفضي (${booking?.plateNumber || ''})`;
    const loc = `${booking?.location || 'Dubai'} ${booking?.tower || ''} ${booking?.slot || ''}`.trim();
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Al Sahm Al Fedi//Dubai Car Wash//AR',
      'BEGIN:VEVENT',
      `UID:${booking?.id || Date.now()}@alsahmalfedi.ae`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${title}`,
      `LOCATION:${loc}`,
      `DESCRIPTION:AL SAHM AL FEDI PARKING CAR WASHING | License No: ${OFFICIAL_LICENSE}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT30M',
      'ACTION:DISPLAY',
      'DESCRIPTION:تذكير بموعد غسيل السيارة — السهم الفضي',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `al-sahm-wash-${booking?.id || 'booking'}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast(isAr() ? 'تم تحميل موعد التقويم (.ics)!' : 'Calendar event (.ics) downloaded!');
  }

  // ---------- Free EmailJS Notification ----------
  async function sendEmailJsNotification(booking) {
    const { serviceId, templateId, publicKey } = state.emailJs || {};
    if (!serviceId || !templateId || !publicKey) return;
    try {
      await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            to_email: SUPER_ADMIN_EMAIL,
            order_id: booking.id || '',
            customer_name: booking.customerName,
            phone: booking.phone,
            location: booking.location,
            plate: booking.plateNumber,
            package_name: booking.packageSummary,
            total: `${booking.totalAmount} AED`
          }
        })
      });
    } catch {}
  }

  // ---------- Save & Load Customer Vehicle Profile ----------
  function saveCustomerProfile() {
    const profile = {
      name: document.getElementById('bookName')?.value.trim() || '',
      phone: document.getElementById('bookPhone')?.value.trim() || '',
      email: document.getElementById('bookEmail')?.value.trim() || '',
      vehicleType: document.getElementById('bookVehicleType')?.value || 'صالون',
      plate: document.getElementById('bookPlate')?.value.trim() || '',
      color: document.getElementById('bookColor')?.value.trim() || '',
      location: document.getElementById('bookLocation')?.value.trim() || '',
      tower: document.getElementById('bookTower')?.value.trim() || '',
      slot: document.getElementById('bookSlot')?.value.trim() || ''
    };
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch {}
    showToast(isAr() ? 'تم حفظ بيانات سيارتك للتعبئة التلقائية!' : 'Vehicle profile saved!');
  }

  function loadCustomerProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return showToast(isAr() ? 'لا توجد بيانات محفوظة بعد.' : 'No saved profile yet.');
      const p = JSON.parse(raw);
      const setV = (id, v) => { const el = document.getElementById(id); if (el && v) el.value = v; };
      setV('bookName', p.name);
      setV('bookPhone', p.phone);
      setV('bookEmail', p.email);
      setV('bookPlate', p.plate);
      setV('bookColor', p.color);
      setV('bookLocation', p.location);
      setV('bookTower', p.tower);
      setV('bookSlot', p.slot);
      if (p.vehicleType) setVehicleType(p.vehicleType);
      updateBookingSummary();
      showToast(isAr() ? 'تمت تعبئة بياناتك تلقائياً!' : 'Profile auto-filled!');
    } catch {}
  }

  // ---------- Booking Submission (Firestore + Offline Queue + Wallet + Anti-Spam) ----------
  async function handleBookingSubmit(e) {
    e.preventDefault();

    // Anti-spam honeypot
    if (document.getElementById('bookWebsiteTrap')?.value) return;

    // Anti-spam cooldown (15s)
    const lastTs = Number(sessionStorage.getItem(RATE_KEY) || 0);
    if (Date.now() - lastTs < 15000) {
      showToast(isAr() ? 'يرجى الانتظار قليلاً قبل إرسال طلب جديد.' : 'Please wait a moment before submitting again.');
      return;
    }

    const name = document.getElementById('bookName').value.trim();
    const phone = document.getElementById('bookPhone').value.trim();
    const email = (document.getElementById('bookEmail')?.value.trim() || currentUser?.email || '').toLowerCase();
    const loc = document.getElementById('bookLocation').value.trim();
    const plate = document.getElementById('bookPlate').value.trim();

    const setErr = (id, ok) => document.getElementById(id)?.classList.toggle('visible', !ok);
    const ok1 = name.length >= 2;
    const ok2 = phone.replace(/[^\d]/g, '').length >= 8;
    const ok3 = loc.length >= 2;
    const ok4 = plate.length >= 2;
    setErr('errName', ok1);
    setErr('errPhone', ok2);
    setErr('errLocation', ok3);
    setErr('errPlate', ok4);
    if (!ok1 || !ok2 || !ok3 || !ok4) {
      setBookingStep(2);
      showToast(isAr() ? 'يرجى إكمال بيانات الموقع ورقم اللوحة والاسم والهاتف.' : 'Please complete required details in Step 2.');
      return;
    }

    const pricing = calculateOrderPricing();
    const payMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'كاش';
    const schedMode = document.getElementById('bookScheduleMode')?.value || 'فوري';
    const schedDate = schedMode === 'مسبق' ? document.getElementById('bookScheduleDate')?.value : '';
    const weeklyInfo = schedMode === 'أسبوعي'
      ? `${document.getElementById('bookWeeklyDay')?.value} ${document.getElementById('bookWeeklyTime')?.value}`
      : '';
    const gpsCoords = document.getElementById('bookGpsCoords')?.value || '';

    const payload = {
      customerName: name,
      customerEmail: email,
      customerUid: currentUser?.uid || '',
      phone,
      vehicleType: document.getElementById('bookVehicleType')?.value || 'صالون',
      vehicleColor: document.getElementById('bookColor')?.value.trim() || '',
      carCount: pricing.carCount,
      plateNumber: plate,
      packageId: pricing.pkgId,
      packageName: pricing.pkgName,
      packageSummary: `${pricing.pkgName} (${pricing.finalTotal} AED)`,
      addons: pricing.selectedAddons.map((a) => ({ id: a.id, title: a.titleAr, price: a.price })),
      basePrice: pricing.basePrice,
      addonsTotal: pricing.addonsTotal,
      fleetDiscount: pricing.fleetDiscount,
      fleetPercent: pricing.fleetPercent,
      couponCode: pricing.couponCode,
      couponDiscount: pricing.couponDiscount,
      vatAmount: pricing.vatIncluded,
      totalAmount: pricing.finalTotal,
      paymentMethod: payMethod,
      mbankRef: document.getElementById('bookMbankRef')?.value.trim() || '',
      mbankVerified: false,
      scheduleMode: schedMode,
      scheduledAt: schedDate || new Date().toISOString(),
      weeklyRule: weeklyInfo,
      location: loc,
      tower: document.getElementById('bookTower')?.value.trim() || '',
      slot: document.getElementById('bookSlot')?.value.trim() || '',
      gpsCoords,
      googleMapsUrl: gpsCoords ? `https://maps.google.com/?q=${gpsCoords}` : `https://maps.google.com/?q=${encodeURIComponent(loc + ' Dubai')}`,
      notes: document.getElementById('bookNotes')?.value.trim() || '',
      assignedWorkerEmail: '',
      assignedWorkerName: '',
      rating: 0,
      reviewText: '',
      status: 'جديد',
      bookingTime: new Date().toISOString(),
      source: 'website-pwa-v3'
    };

    const submitBtn = document.getElementById('submitWaBtn');
    if (submitBtn) submitBtn.disabled = true;
    sessionStorage.setItem(RATE_KEY, String(Date.now()));

    const finalizeBookingUi = (finalOrder) => {
      lastSavedBooking = finalOrder;
      saveLocalOrder(finalOrder);
      saveActiveOrder(finalOrder, false);
      watchActiveCustomerOrder(finalOrder.id);
      saveCustomerProfile();

      const savedId = finalOrder.orderId || finalOrder.id;
      const trackUrl = buildTrackPublicUrl(savedId);
      const waMsg = composeBookingMessage(savedId);
      const waUrl = buildWaUrl(waMsg);

      const fb = document.getElementById('bookingFeedback');
      if (fb) {
        fb.innerHTML = `
          <strong>${isAr() ? 'تم استلام طلبك بنجاح!' : 'Order received successfully!'}</strong><br/>
          ${isAr() ? 'رقم الطلب:' : 'Order ID:'} <code class="inline-code">${escapeHtml(savedId)}</code>
          <button type="button" class="btn btn-ghost btn-sm" id="fbCopyOrderIdBtn" style="margin-inline-start:6px;padding:3px 10px;">${isAr() ? 'نسخ' : 'Copy'}</button><br/>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
            <a class="btn btn-wa btn-sm" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">${isAr() ? 'إرسال واتساب الآن' : 'Open WhatsApp'}</a>
            <button type="button" class="btn btn-gold btn-sm" id="fbInvoiceBtn">${isAr() ? 'الفاتورة الضريبية' : 'Tax Invoice'}</button>
            <button type="button" class="btn btn-silver-outline btn-sm" id="fbIcsBtn">${isAr() ? 'إضافة للتقويم' : 'Add .ics'}</button>
            <a class="btn btn-ghost btn-sm" href="${escapeHtml(trackUrl)}" target="_blank" rel="noopener noreferrer">${isAr() ? 'رابط التتبع الحي' : 'Live Tracking'}</a>
          </div>`;
        fb.classList.add('visible');
        document.getElementById('fbCopyOrderIdBtn')?.addEventListener('click', () => {
          navigator.clipboard?.writeText(savedId).catch(() => {});
          showToast(isAr() ? 'تم نسخ رقم الطلب!' : 'Order ID copied!');
        });
        document.getElementById('fbInvoiceBtn')?.addEventListener('click', () => openInvoiceModal(lastSavedBooking));
        document.getElementById('fbIcsBtn')?.addEventListener('click', () => downloadIcsFile(lastSavedBooking));
      }

      // Immediately open Live 5-Stage Tracking on Stage 1 ("تم استلام الطلب")
      const trackInput = document.getElementById('trackIdInput');
      if (trackInput) trackInput.value = savedId;
      lookupOrderForTracking(savedId, finalOrder);
      document.getElementById('track')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    let savedId = generateReadableOrderId();
    try {
      if (!navigator.onLine || !db) {
        const localOrder = { ...payload, id: savedId, orderId: savedId };
        saveOfflineDraft(localOrder);
        finalizeBookingUi(localOrder);
        showToast(isAr() ? `تم استلام طلبك رقم ${savedId} وحفظه بنجاح!` : `Order ${savedId} saved!`);
      } else {
        // Deduct from wallet if selected
        if (payMethod === 'رصيد الباقة' && currentUser?.email) {
          const wRef = doc(db, 'wallets', currentUser.email.toLowerCase());
          const wSnap = await getDoc(wRef);
          const credits = Number(wSnap.exists() ? wSnap.data().credits || 0 : 0);
          if (credits < pricing.carCount) {
            showToast(isAr() ? 'رصيد محفظتك غير كافٍ — اختر كاش أو Mbank.' : 'Insufficient wallet credits.');
            if (submitBtn) submitBtn.disabled = false;
            return;
          }
          await updateDoc(wRef, { credits: credits - pricing.carCount, updatedAt: serverTimestamp() });
        }

        // Ensure unique readable SF-XXXX ID in Firestore
        let newDocRef = doc(db, 'bookings', savedId);
        try {
          const existsSnap = await getDoc(newDocRef);
          if (existsSnap.exists()) {
            savedId = `SF-${Math.floor(1000 + Math.random() * 8999)}`;
            newDocRef = doc(db, 'bookings', savedId);
          }
        } catch {}
        const finalOrder = { ...payload, id: savedId, orderId: savedId };
        await setDoc(newDocRef, { ...finalOrder, createdAt: serverTimestamp() });
        finalizeBookingUi(finalOrder);
        sendEmailJsNotification(finalOrder);
        showToast(isAr() ? `تم استلام الطلب رقم ${savedId} وحفظه بنجاح!` : `Order ${savedId} received and saved!`);
      }
    } catch (err) {
      console.warn('Save booking local fallback:', err);
      savedId = savedId || `LOCAL-${Date.now().toString(36).toUpperCase()}`;
      const fallbackOrder = { ...payload, id: savedId, orderId: savedId, pendingSync: true };
      saveOfflineDraft(fallbackOrder);
      finalizeBookingUi(fallbackOrder);
      showToast(isAr() ? 'تم حفظ الطلب وفتح التتبع المباشر.' : 'Order saved and tracking opened.');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  // ---------- Printable Simplified Tax Invoice Modal ----------
  async function openInvoiceModal(b) {
    if (!b) return;
    const modal = document.getElementById('invoiceModal');
    const content = document.getElementById('invoiceContent');
    if (!modal || !content) return;

    const ref = String(b.id || 'TEMP').slice(0, 10).toUpperCase();
    const total = Number(b.totalAmount || b.basePrice || 60);
    const vat = Number(b.vatAmount ?? Math.round(((total * 5) / 105) * 100) / 100);
    const net = Math.round((total - vat) * 100) / 100;
    const trackUrl = `${location.origin}${location.pathname}?track=${b.id || ''}`;

    content.innerHTML = `
      <div class="invoice-sheet">
        <div class="invoice-head">
          <div class="invoice-brand">
            <img src="assets/logo.png" alt="Logo" />
            <div>
              <h2 style="margin:0;font-size:1.18rem;">السهم الفضي لغسيل السيارات في المواقف</h2>
              <div style="font-size:0.78rem;font-weight:700;color:#4b5563;direction:ltr;text-align:right;">AL SAHM AL FEDI PARKING CAR WASHING | License No: ${OFFICIAL_LICENSE}</div>
            </div>
          </div>
          <div style="text-align:left;">
            <strong style="font-size:1rem;">${isAr() ? 'فاتورة ضريبية مبسطة' : 'Simplified Tax Invoice'}</strong><br/>
            <span style="font-size:0.8rem;">#${escapeHtml(ref)}</span><br/>
            <span style="font-size:0.78rem;color:#6b7280;">${escapeHtml(new Date(b.bookingTime || Date.now()).toLocaleString(isAr() ? 'ar-AE' : 'en-AE', { timeZone: 'Asia/Dubai' }))}</span>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:0.84rem;margin-bottom:12px;">
          <div><strong>${isAr() ? 'العميل:' : 'Customer:'}</strong> ${escapeHtml(b.customerName || '—')}</div>
          <div><strong>${isAr() ? 'الهاتف:' : 'Phone:'}</strong> <span dir="ltr">${escapeHtml(b.phone || '—')}</span></div>
          <div><strong>${isAr() ? 'السيارة واللوحة:' : 'Vehicle / Plate:'}</strong> ${escapeHtml(b.vehicleType || '')} · ${escapeHtml(b.plateNumber || '—')}</div>
          <div><strong>${isAr() ? 'طريقة الدفع:' : 'Payment:'}</strong> ${escapeHtml(b.paymentMethod || 'كاش')} ${b.mbankRef ? `(${escapeHtml(b.mbankRef)})` : ''}</div>
          <div style="grid-column:1/-1;"><strong>${isAr() ? 'الموقع:' : 'Location:'}</strong> ${escapeHtml(b.location || '—')} ${escapeHtml(b.tower || '')} ${escapeHtml(b.slot || '')}</div>
        </div>

        <table class="invoice-table">
          <thead>
            <tr><th>${isAr() ? 'البند' : 'Description'}</th><th>${isAr() ? 'المبلغ (AED)' : 'Amount (AED)'}</th></tr>
          </thead>
          <tbody>
            <tr><td>${escapeHtml(b.packageName || 'Car Wash')} × ${escapeHtml(b.carCount || 1)}</td><td class="num">${escapeHtml((Number(b.basePrice || total)) * Number(b.carCount || 1))}</td></tr>
            ${(b.addons || []).map((a) => `<tr><td>+ ${escapeHtml(a.title)}</td><td class="num">${escapeHtml(a.price * Number(b.carCount || 1))}</td></tr>`).join('')}
            ${b.fleetDiscount ? `<tr><td>${isAr() ? 'خصم الأسطول' : 'Fleet Discount'} (${b.fleetPercent}%)</td><td class="num">-${b.fleetDiscount}</td></tr>` : ''}
            ${b.couponDiscount ? `<tr><td>${isAr() ? 'كوبون' : 'Coupon'} (${escapeHtml(b.couponCode)})</td><td class="num">-${b.couponDiscount}</td></tr>` : ''}
            <tr><td>${isAr() ? 'الصافي قبل الضريبة' : 'Subtotal (Excl. VAT)'}</td><td class="num">${net}</td></tr>
            <tr><td>${isAr() ? 'ضريبة القيمة المضافة 5%' : 'VAT 5%'}</td><td class="num">${vat}</td></tr>
            <tr style="font-weight:900;background:#fef3c7;"><td>${isAr() ? 'الإجمالي النهائي' : 'Grand Total'}</td><td class="num">${total} AED</td></tr>
          </tbody>
        </table>

        <div class="invoice-foot-grid">
          <div style="text-align:center;">
            <div class="invoice-qr" id="invoiceQrBox"></div>
            <div style="font-size:0.72rem;color:#6b7280;margin-top:4px;">${isAr() ? 'امسح للتتبع الحي' : 'Scan to track live'}</div>
          </div>
        </div>
      </div>`;
    modal.classList.remove('hidden');
    await renderQrSvg(document.getElementById('invoiceQrBox'), trackUrl, 96);
  }

  // ---------- 5-Stage Live Tracking (?track=ID) + Star Rating ----------
  async function lookupOrderForTracking(rawId, instantOrder = null) {
    const cleanId = String(rawId || '').trim();
    if (!cleanId) return;
    const upper = cleanId.toUpperCase();
    const wrap = document.getElementById('trackResultWrap');
    const empty = document.getElementById('trackEmptyMsg');
    if (!wrap) return;
    empty?.classList.add('hidden');
    wrap.classList.remove('hidden');

    const matchesOrder = (o) => {
      if (!o) return false;
      const oid = String(o.id || '').trim();
      const ordId = String(o.orderId || '').trim();
      const oidU = oid.toUpperCase();
      const ordU = ordId.toUpperCase();
      return (
        oid === cleanId ||
        ordId === cleanId ||
        (oidU && oidU === upper) ||
        (ordU && ordU === upper) ||
        (upper.length >= 4 && ((oidU && oidU.startsWith(upper)) || (ordU && ordU.startsWith(upper))))
      );
    };

    let found = instantOrder && matchesOrder(instantOrder) ? instantOrder : null;
    if (!found) found = bookings.find(matchesOrder) || null;
    if (!found) found = getLocalOrders().find(matchesOrder) || null;
    if (!found) found = getOfflineDrafts().find(matchesOrder) || null;
    if (!found && lastSavedBooking && matchesOrder(lastSavedBooking)) found = lastSavedBooking;

    if (!found && db && navigator.onLine) {
      wrap.innerHTML = `<div class="track-empty">${isAr() ? 'جاري البحث عن الطلب...' : 'Searching order...'}</div>`;
      try {
        const snap = await getDoc(doc(db, 'bookings', cleanId));
        if (snap.exists()) {
          const data = snap.data();
          found = { ...data, id: snap.id, orderId: data.orderId || snap.id };
        }
      } catch {}
      if (!found) {
        try {
          const qSnap = await getDocs(query(collection(db, 'bookings'), where('orderId', '==', cleanId)));
          if (!qSnap.empty) {
            const d = qSnap.docs[0];
            found = { ...d.data(), id: d.id, orderId: d.data().orderId || d.id };
          }
        } catch {}
      }
      if (!found) {
        try {
          const qSnap2 = await getDocs(query(collection(db, 'bookings'), where('id', '==', cleanId)));
          if (!qSnap2.empty) {
            const d = qSnap2.docs[0];
            found = { ...d.data(), id: d.id, orderId: d.data().orderId || d.id };
          }
        } catch {}
      }
      if (found) saveLocalOrder(found);
    }

    if (!found) {
      wrap.innerHTML = `<div class="track-empty">${isAr() ? 'لم يتم العثور على طلب بهذا الرقم.' : 'No order found with this ID.'}</div>`;
      return;
    }

    const displayOrderId = found.orderId || found.id || '';
    const stageIdx = Math.max(0, STAGES.indexOf(found.status || 'جديد'));
    const curStageLabel = isAr()
      ? (TRACK_STAGE_LABELS_AR[found.status || 'جديد'] || found.status || 'تم استلام الطلب')
      : (STAGE_LABELS_EN[found.status || 'جديد'] || found.status || 'Order Received');
    const curRating = Number(found.rating || 0);
    const waFollowUrl = buildWaUrl(
      isAr()
        ? `مرحباً السهم الفضي، أتابع طلبي رقم: ${displayOrderId}`
        : `Hello Al Sahm Al Fedi, following up on my order ID: ${displayOrderId}`
    );

    wrap.innerHTML = `
      <div class="dash-offer-item">
        <div class="dash-offer-top">
          <div>
            <div class="dash-offer-title">${escapeHtml(found.customerName || '—')} · ${escapeHtml(found.plateNumber || '')}</div>
            <div class="dash-offer-meta">#${escapeHtml(String(displayOrderId).slice(0, 10).toUpperCase())} · ${escapeHtml(found.location || '')}</div>
          </div>
          <span class="status-pill status-active">${escapeHtml(curStageLabel)}</span>
        </div>

        <div class="track-order-id-bar">
          <span style="font-size:0.8rem;color:var(--text-muted);font-weight:700;">${isAr() ? 'رقم الطلب:' : 'Order ID:'}</span>
          <code dir="ltr">${escapeHtml(displayOrderId)}</code>
          <button type="button" class="btn btn-silver-outline btn-sm" id="copyTrackOrderIdBtn">${isAr() ? 'نسخ الرقم' : 'Copy ID'}</button>
        </div>

        <div class="track-stages">
          ${STAGES.map((st, idx) => {
            const label = isAr() ? (TRACK_STAGE_LABELS_AR[st] || st) : (STAGE_LABELS_EN[st] || st);
            return `<div class="track-stage ${idx < stageIdx ? 'done' : idx === stageIdx ? 'current' : ''}">${idx + 1}. ${escapeHtml(label)}</div>`;
          }).join('')}
        </div>

        <div class="dash-offer-meta">
          <span>${isAr() ? 'الباقة:' : 'Package:'} ${escapeHtml(found.packageName || '')}</span>
          <span>${isAr() ? 'الإجمالي:' : 'Total:'} <strong class="num">${escapeHtml(found.totalAmount || 0)} AED</strong></span>
          ${found.assignedWorkerName ? `<span>${isAr() ? 'الفني:' : 'Worker:'} ${escapeHtml(found.assignedWorkerName)}</span>` : ''}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
          <button type="button" class="btn btn-gold btn-sm" id="trackOpenInvoiceBtn">${isAr() ? 'عرض وطباعة الفاتورة الضريبية' : 'View Tax Invoice'}</button>
          <a class="btn btn-wa btn-sm" href="${escapeHtml(waFollowUrl)}" target="_blank" rel="noopener noreferrer">${isAr() ? 'إرسال واتساب' : 'WhatsApp'}</a>
          ${found.googleMapsUrl ? `<a class="btn btn-ghost btn-sm" href="${escapeHtml(safeUrl(found.googleMapsUrl))}" target="_blank" rel="noopener noreferrer">${isAr() ? 'موقع الموقف على الخريطة' : 'Google Maps'}</a>` : ''}
        </div>

        ${found.status === 'مكتمل' ? `
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border-subtle);">
            <div style="font-size:0.9rem;font-weight:800;">${isAr() ? 'قيّم تجربتك أو شاركنا اقتراحاً / شكوى للإدارة:' : 'Rate your wash or send a suggestion / complaint:'}</div>
            <div class="feedback-type-grid" id="trackFeedbackTypeGrid">
              <button type="button" class="fb-type-btn ${(found.feedbackType || 'review') === 'review' ? 'active' : ''}" data-fb-type="review">${isAr() ? '⭐ تقييم وملاحظة' : '⭐ Review'}</button>
              <button type="button" class="fb-type-btn ${found.feedbackType === 'suggestion' ? 'active' : ''}" data-fb-type="suggestion">${isAr() ? '💡 اقتراح' : '💡 Suggestion'}</button>
              <button type="button" class="fb-type-btn is-complaint ${found.feedbackType === 'complaint' ? 'active' : ''}" data-fb-type="complaint">${isAr() ? '⚠ تقديم شكوى للإدارة' : '⚠ Complaint'}</button>
            </div>
            <div class="star-rating" id="trackStarWrap">
              ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn ${n <= curRating ? 'active' : ''}" data-star="${n}">★</button>`).join('')}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <textarea class="input" id="trackReviewInput" rows="2" placeholder="${isAr() ? 'اكتب تقييمك أو اقتراحك أو تفاصيل الشكوى هنا...' : 'Write your review, suggestion, or complaint...'}" style="flex:1;min-width:200px;">${escapeHtml(found.reviewText || '')}</textarea>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px;">
              <button type="button" class="btn btn-gold btn-sm" id="submitRatingBtn">${isAr() ? 'إرسال وحفظ' : 'Submit Feedback'}</button>
              ${found.feedbackType === 'complaint' || (curRating > 0 && curRating < 4) ? `<span class="complaint-alert-badge">${isAr() ? 'تم إبلاغ الإدارة العليا للمتابعة الفورية' : 'Management alerted for follow-up'}</span>` : ''}
            </div>
          </div>` : ''}
      </div>`;

    document.getElementById('copyTrackOrderIdBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(displayOrderId).catch(() => {});
      showToast(isAr() ? 'تم نسخ رقم الطلب!' : 'Order ID copied!');
    });
    document.getElementById('trackOpenInvoiceBtn')?.addEventListener('click', () => openInvoiceModal(found));

    let chosenStar = curRating || 5;
    let chosenType = found.feedbackType || 'review';
    wrap.querySelectorAll('[data-fb-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenType = btn.getAttribute('data-fb-type') || 'review';
        wrap.querySelectorAll('[data-fb-type]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    wrap.querySelectorAll('[data-star]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenStar = Number(btn.getAttribute('data-star'));
        wrap.querySelectorAll('[data-star]').forEach((b) => b.classList.toggle('active', Number(b.getAttribute('data-star')) <= chosenStar));
      });
    });
    document.getElementById('submitRatingBtn')?.addEventListener('click', async () => {
      const reviewText = document.getElementById('trackReviewInput')?.value.trim() || '';
      if (db && found.id && !found.id.startsWith('OFFLINE') && !found.id.startsWith('LOCAL')) {
        try {
          const payloadUpdate = {
            rating: chosenStar,
            reviewText,
            feedbackType: chosenType,
            feedbackAt: new Date().toISOString()
          };
          await updateDoc(doc(db, 'bookings', found.id), payloadUpdate);
          const merged = { ...found, ...payloadUpdate };
          saveLocalOrder(merged);
          lookupOrderForTracking(found.id, merged);
          showToast(
            chosenType === 'complaint' || chosenStar < 4
              ? (isAr() ? 'تم إرسال ملاحظتك وتنبيه الإدارة العليا للتواصل معك فوراً!' : 'Sent & management alerted!')
              : (isAr() ? 'شكراً لتقييمك ومشاركتك معنا!' : 'Thank you for your feedback!')
          );
        } catch {
          showToast(isAr() ? 'تعذر حفظ التقييم حالياً' : 'Could not save feedback');
        }
      }
    });
    if (found.id) watchActiveCustomerOrder(found.id);
  }

  // ---------- Customer Account View ----------
  async function renderCustomerAccount() {
    const prompt = document.getElementById('accountLoginPrompt');
    const content = document.getElementById('accountContent');
    const accLogout = document.getElementById('accountLogoutBtn');
    if (!currentUser) {
      prompt?.classList.remove('hidden');
      content?.classList.add('hidden');
      accLogout?.classList.add('hidden');
      return;
    }
    prompt?.classList.add('hidden');
    content?.classList.remove('hidden');
    accLogout?.classList.remove('hidden');

    const myEmail = (currentUser.email || '').toLowerCase();
    const myRefCode = `REF-${myEmail.split('@')[0].replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase() || 'VIP'}`;
    document.getElementById('accReferralCode').textContent = myRefCode;

    let walletCredits = 0;
    let walletPlan = isAr() ? 'لا يوجد اشتراك نشط' : 'No active plan';
    if (db && myEmail) {
      try {
        const wSnap = await getDoc(doc(db, 'wallets', myEmail));
        if (wSnap.exists()) {
          const w = wSnap.data();
          walletCredits = Number(w.credits || 0);
          walletPlan = `${w.plan || ''} ${w.expiry ? `· ${w.expiry}` : ''}`;
        }
      } catch {}
    }
    document.getElementById('accWalletBalance').textContent = String(walletCredits);
    document.getElementById('accWalletPlan').textContent = walletPlan;

    const myOrders = bookings.filter((b) => (b.customerEmail || '').toLowerCase() === myEmail || b.customerUid === currentUser.uid);
    document.getElementById('accTotalOrders').textContent = String(myOrders.length);
    const completedOrders = myOrders.filter((b) => b.status === 'مكتمل');
    const loyaltyTarget = Math.max(2, Math.min(20, Number(state.loyaltyTarget) || 5));
    const stamps = completedOrders.length % loyaltyTarget;
    document.getElementById('accLoyaltyCount').textContent = `${stamps} / ${loyaltyTarget}`;
    document.getElementById('accLoyaltyStamps').innerHTML = Array.from({ length: loyaltyTarget }, (_, i) => i + 1)
      .map((n) => `<span class="stamp ${n <= stamps ? 'filled' : ''}">${n <= stamps ? '✓' : n}</span>`)
      .join('');

    // Smart Vehicle Care Reminder
    const remCard = document.getElementById('accCareReminderCard');
    const remTitle = document.getElementById('accCareReminderTitle');
    const remDesc = document.getElementById('accCareReminderDesc');
    if (remCard && remTitle && remDesc) {
      if (completedOrders.length) {
        const lastMs = Math.max(...completedOrders.map((b) => Date.parse(b.bookingTime || '') || 0));
        const daysAgo = lastMs ? Math.max(0, Math.floor((Date.now() - lastMs) / 86400000)) : 0;
        remCard.classList.remove('hidden');
        if (daysAgo >= 21) {
          remTitle.textContent = isAr() ? 'حان موعد التلميع وحماية السيراميك!' : 'Time for Wax / Ceramic Protection!';
          remDesc.textContent = isAr()
            ? `مرّ ${daysAgo} يوماً منذ آخر غسلة مكتملة — نوصي بباقة حماية السيراميك سبراي ضد شمس دبي.`
            : `${daysAgo} days since your last wash — we recommend UV Ceramic Spray Protection.`;
        } else if (daysAgo >= 7) {
          remTitle.textContent = isAr() ? 'تذكير الغسيل الدوري الأسبوعي' : 'Weekly Care Reminder';
          remDesc.textContent = isAr()
            ? `مرّ ${daysAgo} يوماً منذ آخر غسلة — احجز غسيلك الدوري للحفاظ على لمعان الطلاء.`
            : `${daysAgo} days since your last wash — keep your paint spotless with a routine wash.`;
        } else {
          remTitle.textContent = isAr() ? 'سيارتك في أفضل حالة ✨' : 'Your vehicle looks great ✨';
          remDesc.textContent = isAr()
            ? `آخر غسلة مكتملة قبل ${daysAgo} يوم(أيام). يُنصح بالعناية الدورية كل 7–10 أيام.`
            : `Last completed wash was ${daysAgo} day(s) ago. Recommended every 7–10 days.`;
        }
      } else {
        remCard.classList.add('hidden');
      }
    }

    const list = document.getElementById('accOrdersList');
    if (!myOrders.length) {
      list.innerHTML = `<div class="offers-empty">${isAr() ? 'لا توجد طلبات مسجلة لحسابك بعد.' : 'No orders linked to your account yet.'}</div>`;
      return;
    }
    list.innerHTML = myOrders
      .map(
        (b) => `
        <div class="dash-offer-item">
          <div class="dash-offer-top">
            <div>
              <div class="dash-offer-title">${escapeHtml(b.packageName || '')} — ${escapeHtml(b.plateNumber || '')}</div>
              <div class="dash-offer-meta">#${escapeHtml(b.id.slice(0, 8).toUpperCase())} · ${escapeHtml(b.location || '')} · <strong class="num">${escapeHtml(b.totalAmount || 0)} AED</strong></div>
            </div>
            <span class="status-pill status-active">${escapeHtml(b.status || 'جديد')}</span>
          </div>
          <div class="dash-offer-actions">
            <button type="button" class="btn btn-gold btn-sm" data-acc-track="${escapeHtml(b.id)}">${isAr() ? 'تتبع حي' : 'Track'}</button>
            <button type="button" class="btn btn-silver-outline btn-sm" data-acc-inv="${escapeHtml(b.id)}">${isAr() ? 'الفاتورة' : 'Invoice'}</button>
          </div>
        </div>`
      )
      .join('');

    list.querySelectorAll('[data-acc-track]').forEach((btn) =>
      btn.addEventListener('click', () => {
        switchView('main', 'track');
        document.getElementById('trackIdInput').value = btn.getAttribute('data-acc-track');
        lookupOrderForTracking(btn.getAttribute('data-acc-track'));
      })
    );
    list.querySelectorAll('[data-acc-inv]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const b = bookings.find((x) => x.id === btn.getAttribute('data-acc-inv'));
        if (b) openInvoiceModal(b);
      })
    );
  }

  // ---------- Field Worker Dashboard (Strictly Today's Assigned Tasks, NO Revenue/Profit) ----------
  function renderWorkerDashboard() {
    const denied = document.getElementById('workerDeniedMsg');
    const body = document.getElementById('workerDashboardBody');
    const idText = document.getElementById('workerIdentityText');
    if (idText) idText.textContent = currentUser?.email || '—';

    if (!currentUser || (userRole !== 'worker' && userRole !== 'super_admin')) {
      body?.classList.add('hidden');
      if (denied) {
        denied.textContent = isAr() ? 'يرجى تسجيل الدخول بحساب عامل ميداني مسجل أو حساب المشرف الأعلى.' : 'Please sign in as an assigned field worker or Super Admin.';
        denied.classList.remove('hidden');
      }
      return;
    }
    denied?.classList.add('hidden');
    body?.classList.remove('hidden');
    if (userRole === 'worker' && currentView === 'worker') {
      startWorkerHeartbeat();
    }

    const myEmail = (currentUser.email || '').toLowerCase();
    const todayStr = new Date().toISOString().slice(0, 10);
    const mine = bookings.filter((b) => {
      const assignedMatch = userRole === 'super_admin' || (b.assignedWorkerEmail || '').toLowerCase() === myEmail;
      const dateStr = String(b.scheduledAt || b.bookingTime || '').slice(0, 10);
      return assignedMatch && (!dateStr || dateStr === todayStr || b.status !== 'مكتمل');
    });

    const activeCount = mine.filter((b) => b.status === 'في الطريق' || b.status === 'وصلت للموقع' || b.status === 'قيد التنفيذ').length;
    const doneToday = mine.filter((b) => b.status === 'مكتمل').length;
    const ratings = mine.map((b) => Number(b.rating || 0)).filter((r) => r > 0);
    const avgRating = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : '—';

    document.getElementById('workerStatToday').textContent = String(mine.length);
    document.getElementById('workerStatActive').textContent = String(activeCount);
    document.getElementById('workerStatDone').textContent = String(doneToday);
    document.getElementById('workerStatRating').textContent = avgRating;

    const list = document.getElementById('workerTasksList');
    if (!mine.length) {
      list.innerHTML = `<div class="offers-empty">${isAr() ? 'لا توجد مهام مسندة لك اليوم حالياً.' : 'No tasks assigned for today.'}</div>`;
      return;
    }

    list.innerHTML = mine
      .map(
        (b) => {
          const noteKey = phoneNoteKey(b.phone);
          const secretNote = (noteKey && customerNotesMap[noteKey]) || '';
          const oid = b.orderId || b.id;
          return `
        <article class="booking-admin-card">
          <div class="booking-admin-head">
            <div>
              <div class="booking-admin-name">${escapeHtml(oid)} · ${escapeHtml(b.plateNumber || '—')} · ${escapeHtml(b.vehicleType || '')} ${escapeHtml(b.vehicleColor || '')}</div>
              <div class="booking-admin-sub">${escapeHtml(b.location || '')} ${escapeHtml(b.tower || '')} ${escapeHtml(b.slot ? `| ${b.slot}` : '')}</div>
            </div>
            <span class="status-pill status-active">${escapeHtml(isAr() ? (TRACK_STAGE_LABELS_AR[b.status || 'جديد'] || b.status || 'جديد') : (STAGE_LABELS_EN[b.status || 'جديد'] || b.status || 'New'))}</span>
          </div>

          ${secretNote ? `<div class="worker-secret-note">🔒 ملاحظة داخلية: ${escapeHtml(secretNote)}</div>` : ''}

          <div class="worker-stage-btns-4">
            ${WORKER_STAGES.map((st) => `<button type="button" class="worker-color-btn ${st.cls} ${b.status === st.value ? 'active' : ''}" data-wrk-stage="${escapeHtml(st.value)}" data-wrk-id="${escapeHtml(b.id)}">${escapeHtml(isAr() ? st.labelAr : st.labelEn)}</button>`).join('')}
          </div>

          <div class="booking-admin-actions">
            <div class="booking-action-btns">
              <a class="btn btn-gold btn-sm" href="${escapeHtml(safeUrl(b.googleMapsUrl) || `https://maps.google.com/?q=${encodeURIComponent(b.location || 'Dubai')}`)}" target="_blank" rel="noopener noreferrer">${isAr() ? 'خرائط جوجل' : 'Google Maps'}</a>
              ${normalizeCustomerWa(b.phone) ? `<a class="btn btn-wa btn-sm" href="https://wa.me/${normalizeCustomerWa(b.phone)}" target="_blank" rel="noopener noreferrer">واتساب</a>` : ''}
            </div>
          </div>
        </article>`;
        }
      )
      .join('');

    list.querySelectorAll('[data-wrk-stage]').forEach((btn) =>
      btn.addEventListener('click', () => handleBookingStatusTransition(btn.getAttribute('data-wrk-id'), btn.getAttribute('data-wrk-stage')))
    );
  }

  async function handleBookingStatusTransition(id, nextStatus) {
    const b = bookings.find((x) => x.id === id);
    if (!b || !nextStatus) return;
    const oid = b.orderId || b.id;
    const updatePayload = { status: nextStatus };

    if (nextStatus === 'مكتمل') {
      const hasAssignedWorker = Boolean(b.assignedWorkerEmail);
      updatePayload.completedAt = new Date().toISOString();
      updatePayload.completedByEmail = hasAssignedWorker ? b.assignedWorkerEmail : SUPER_ADMIN_EMAIL;
      updatePayload.completedByName = hasAssignedWorker ? (b.assignedWorkerName || b.assignedWorkerEmail) : 'التنفيذ المباشر للمشرف';
    }

    const ok = await updateBookingField(id, updatePayload);
    if (!ok) return;

    const custWa = normalizeCustomerWa(b.phone);
    if (nextStatus === 'مؤكد' && custWa) {
      const url = `https://wa.me/${custWa}?text=${encodeURIComponent(buildAcceptWaMessage(oid))}`;
      openWhatsAppUrl(url, isAr() ? `تم تأكيد الطلب ${oid} — واتساب العميل:` : `Order ${oid} confirmed — WhatsApp:`);
    } else if (nextStatus === 'مكتمل' && custWa) {
      const url = `https://wa.me/${custWa}?text=${encodeURIComponent(buildCompleteWaMessage(oid))}`;
      openWhatsAppUrl(url, isAr() ? `تم إنهاء الطلب ${oid} — إرسال رابط التقييم للعميل:` : `Order ${oid} completed — Send rating link:`);
    }
  }

  async function updateBookingField(id, data) {
    if (!db || !id) return false;
    try {
      await updateDoc(doc(db, 'bookings', id), { ...data, updatedAt: serverTimestamp(), updatedBy: currentUser?.email || '' });
      showToast(isAr() ? 'تم التحديث بنجاح' : 'Updated');
      return true;
    } catch {
      showToast(isAr() ? 'تعذر التحديث — تحقق من الصلاحيات.' : 'Update failed.');
      return false;
    }
  }

  // ---------- Admin Dashboard (Super Admin & Granular Sub-Admins) ----------
  const ALL_ADMIN_TABS = ['bookings', 'offers', 'subs', 'company', 'workers', 'accounting', 'bi', 'diagnostics'];

  function isStrictSuperAdmin() {
    return userRole === 'super_admin' && (currentUser?.email || '').toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
  }

  function applyAdminTabPermissions() {
    const strictSuper = isStrictSuperAdmin();
    const allowedTabs = ALL_ADMIN_TABS.filter((k) => {
      if (k === 'diagnostics') return strictSuper && !diagnosticsTabHidden;
      if (k === 'company') return hasAdminPerm('settings');
      if (k === 'offers') return hasAdminPerm('offers');
      return hasAdminPerm(k);
    });
    document.querySelectorAll('[data-admin-tab-btn]').forEach((btn) => {
      const k = btn.getAttribute('data-admin-tab-btn');
      btn.classList.toggle('hidden', !allowedTabs.includes(k));
    });
    document.getElementById('subAdminsPanel')?.classList.toggle('hidden', userRole !== 'super_admin');
    document.getElementById('restoreDiagnosticsTabWrap')?.classList.toggle('hidden', !(strictSuper && diagnosticsTabHidden));
    document.getElementById('quickSettingsForm')?.classList.toggle('hidden', !hasAdminPerm('settings'));
    document.getElementById('corePricesPanel')?.classList.toggle('hidden', !hasAdminPerm('offers'));
    document.getElementById('dashOfferFormCard')?.classList.toggle('hidden', !hasAdminPerm('offers'));
    return allowedTabs;
  }

  function setAdminTab(tab) {
    const allowedTabs = applyAdminTabPermissions();
    const safeTab = allowedTabs.includes(tab) ? tab : (allowedTabs[0] || '');
    activeAdminTab = safeTab;
    document.querySelectorAll('[data-admin-tab-btn]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-admin-tab-btn') === safeTab));
    ALL_ADMIN_TABS.forEach((k) => {
      document.getElementById(`adminTab${k.charAt(0).toUpperCase() + k.slice(1)}`)?.classList.toggle('hidden', k !== safeTab);
    });
    renderAdminActiveTab();
  }

  function renderAdminActiveTab() {
    if (!activeAdminTab) return;
    if (activeAdminTab === 'bookings') renderAdminBookings();
    else if (activeAdminTab === 'offers' || activeAdminTab === 'company') renderAdminOffersAndSettings();
    else if (activeAdminTab === 'subs') renderAdminSubsAndCoupons();
    else if (activeAdminTab === 'workers') renderAdminWorkers();
    else if (activeAdminTab === 'accounting') renderAdminAccounting();
    else if (activeAdminTab === 'bi') renderAdminBi();
    else if (activeAdminTab === 'diagnostics') renderDiagnosticsTab();
  }

  // ---------- System Diagnostics Center (Strict Super Admin Only) ----------
  const DIAGNOSTIC_DEFINITIONS = [
    { id: 1, title: 'فحص الاتصال بقاعدة البيانات والتحقق من صلاحية Super Admin' },
    { id: 2, title: 'فحص قراءة الباقات والإعدادات العامة (الأسعار والآيبان)' },
    { id: 3, title: 'محاكاة إنشاء حجز تجريبي حقيقي (TEST-SF-9999)' },
    { id: 4, title: 'فحص قراءة وتتبع الحجز وتحديث المراحل الخمس بالتتابع' },
    { id: 5, title: 'فحص حقول رفع الصور (beforePhoto / afterPhoto)' },
    { id: 6, title: 'فحص نظام التقييم (5 نجوم) والملاحظات بعد اكتمال الطلب' },
    { id: 7, title: 'فحص الملاحظة الداخلية السرية والتحقق من دفع Mbank' },
    { id: 8, title: 'فحص صلاحيات المحافظ وعروض الأسعار والمصروفات' },
    { id: 9, title: 'فحص الكوبونات وتحديث عدّاد الاستخدام' },
    { id: 10, title: 'فحص إذن إشعارات المتصفح ورابط واتساب الرسمي (971501541534)' }
  ];

  function saveDiagPrefsLocal() {
    try {
      localStorage.setItem(DIAG_PREFS_KEY, JSON.stringify({
        autoCleanup: !!diagnosticsAutoCleanup,
        tabHidden: !!diagnosticsTabHidden
      }));
    } catch { /* ignore */ }
  }

  function formatDiagTimestamp(iso) {
    if (!iso) return 'لم يُنفذ أي فحص بعد';
    try {
      const dt = new Date(iso);
      if (Number.isNaN(dt.getTime())) return '—';
      return dt.toLocaleString('ar-AE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return iso;
    }
  }

  function sanitizeDiagResults(results) {
    return DIAGNOSTIC_DEFINITIONS.map((def, idx) => {
      const r = Array.isArray(results) ? (results.find((item) => item && item.id === def.id) || results[idx]) : null;
      if (!r) {
        return { id: def.id, title: def.title, status: 'pending', durationMs: null, detail: '', error: '' };
      }
      return {
        id: def.id,
        title: def.title,
        status: ['pass', 'fail', 'running', 'pending'].includes(r.status) ? r.status : 'pending',
        durationMs: typeof r.durationMs === 'number' ? Math.max(0, Math.round(r.durationMs)) : null,
        detail: String(r.detail || '').slice(0, 260),
        error: String(r.error || '').slice(0, 320)
      };
    });
  }

  async function saveDiagnosticsReport(payload) {
    if (!db || !isStrictSuperAdmin()) return;
    try {
      await setDoc(doc(db, 'settings', 'diagnostics_report'), {
        score: typeof payload.score === 'number' ? payload.score : 0,
        total: 10,
        runAt: payload.runAt || '',
        totalDurationMs: typeof payload.totalDurationMs === 'number' ? Math.round(payload.totalDurationMs) : 0,
        results: sanitizeDiagResults(payload.results),
        autoCleanup: !!diagnosticsAutoCleanup,
        tabHidden: !!diagnosticsTabHidden,
        leftoverTestData: !!payload.leftoverTestData
      }, { merge: true });
    } catch (err) {
      console.warn('saveDiagnosticsReport warning:', err?.message || err);
    }
  }

  async function loadDiagnosticsReport() {
    if (!db || !isStrictSuperAdmin()) return;
    try {
      const snap = await getDoc(doc(db, 'settings', 'diagnostics_report'));
      if (snap.exists()) {
        const d = snap.data() || {};
        if (typeof d.autoCleanup === 'boolean') diagnosticsAutoCleanup = d.autoCleanup;
        if (typeof d.tabHidden === 'boolean') diagnosticsTabHidden = d.tabHidden;
        saveDiagPrefsLocal();
        if (Array.isArray(d.results) && d.results.length) {
          diagnosticsReport = {
            score: Number(d.score) || 0,
            total: 10,
            runAt: d.runAt || '',
            totalDurationMs: Number(d.totalDurationMs) || 0,
            results: sanitizeDiagResults(d.results),
            leftoverTestData: !!d.leftoverTestData
          };
        } else {
          diagnosticsReport = null;
        }
      }
      diagnosticsLoaded = true;
      applyAdminTabPermissions();
      if (activeAdminTab === 'diagnostics') {
        if (diagnosticsTabHidden) setAdminTab('bookings');
        else renderDiagnosticsTab();
      }
    } catch (err) {
      console.warn('loadDiagnosticsReport warning:', err?.message || err);
    }
  }

  function renderDiagnosticsTab() {
    const scoreBadge = document.getElementById('diagScoreBadge');
    const scoreBox = document.getElementById('diagScoreBox');
    const statusPill = document.getElementById('diagOverallStatus');
    const lastRunEl = document.getElementById('diagLastRun');
    const totalTimeEl = document.getElementById('diagTotalTime');
    const listEl = document.getElementById('diagResultsList');
    const toggleEl = document.getElementById('diagAutoCleanupToggle');
    const runBtn = document.getElementById('runDiagnosticsBtn');
    const runBtnLabel = document.getElementById('runDiagnosticsBtnLabel');
    const cleanupNotice = document.getElementById('diagCleanupNotice');
    if (!listEl) return;

    if (toggleEl) toggleEl.checked = !!diagnosticsAutoCleanup;
    if (runBtn) runBtn.disabled = !!diagnosticsRunning;
    if (runBtnLabel) {
      runBtnLabel.textContent = diagnosticsRunning
        ? 'جاري تنفيذ الفحص الشامل (10 اختبارات)...'
        : 'بدء الفحص الشامل للمنظومة (Run 10-Point Diagnostic)';
    }

    const results = diagnosticsReport ? sanitizeDiagResults(diagnosticsReport.results) : sanitizeDiagResults([]);
    const passedCount = results.filter((r) => r.status === 'pass').length;
    const failedCount = results.filter((r) => r.status === 'fail').length;
    const hasRun = !!diagnosticsReport && !!diagnosticsReport.runAt;

    if (scoreBadge) scoreBadge.textContent = `${passedCount} / 10`;
    if (lastRunEl) lastRunEl.textContent = hasRun ? formatDiagTimestamp(diagnosticsReport.runAt) : 'لم يُنفذ أي فحص بعد';
    if (totalTimeEl) {
      totalTimeEl.textContent = diagnosticsReport?.totalDurationMs
        ? `الزمن الإجمالي: ${Math.round(diagnosticsReport.totalDurationMs)} ms`
        : '—';
    }

    if (scoreBox && statusPill) {
      scoreBox.classList.remove('is-pass', 'is-fail', 'is-warn');
      statusPill.classList.remove('is-pass', 'is-fail', 'is-running', 'is-idle');
      if (diagnosticsRunning) {
        scoreBox.classList.add('is-warn');
        statusPill.classList.add('is-running');
        statusPill.textContent = 'جاري الفحص...';
      } else if (!hasRun && passedCount === 0 && failedCount === 0) {
        statusPill.classList.add('is-idle');
        statusPill.textContent = 'بانتظار التشغيل';
      } else if (failedCount === 0 && passedCount === 10) {
        scoreBox.classList.add('is-pass');
        statusPill.classList.add('is-pass');
        statusPill.textContent = 'المنظومة سليمة 100%';
      } else {
        scoreBox.classList.add('is-fail');
        statusPill.classList.add('is-fail');
        statusPill.textContent = `تم رصد ${failedCount} أخطاء`;
      }
    }

    if (cleanupNotice) {
      if (diagnosticsReport?.leftoverTestData) {
        cleanupNotice.classList.remove('hidden', 'is-clean');
        cleanupNotice.textContent = 'ملاحظة: التنظيف التلقائي معطّل — السجل التجريبي TEST-SF-9999 محفوظ حالياً في قاعدة البيانات ويمكنك حذفه بزر "مسح بيانات الاختبار يدوياً".';
      } else if (hasRun && !diagnosticsRunning) {
        cleanupNotice.classList.remove('hidden');
        cleanupNotice.classList.add('is-clean');
        cleanupNotice.textContent = 'تم تنظيف كافة بيانات الاختبار بنجاح من قاعدة البيانات.';
      } else {
        cleanupNotice.classList.add('hidden');
      }
    }

    listEl.innerHTML = results.map((r) => {
      const cls = r.status === 'pass' ? 'is-pass' : r.status === 'fail' ? 'is-fail' : r.status === 'running' ? 'is-running' : 'is-pending';
      const badgeText = r.status === 'pass' ? 'ناجح' : r.status === 'fail' ? 'فاشل' : r.status === 'running' ? 'جاري الفحص...' : 'لم يُنفذ';
      const latencyHtml = typeof r.durationMs === 'number' ? `<span class="diag-latency num ltr">${r.durationMs} ms</span>` : '';
      const detailHtml = r.detail ? `<div class="diag-test-detail">${escapeHtml(r.detail)}</div>` : '';
      const errHtml = r.error ? `<div class="diag-error-detail">سبب الخطأ: ${escapeHtml(r.error)}</div>` : '';
      return `
        <div class="diag-test-item ${cls}">
          <div class="diag-test-top">
            <div class="diag-test-title-wrap">
              <span class="diag-test-index num">${r.id}</span>
              <span class="diag-test-title">${escapeHtml(r.title)}</span>
            </div>
            <div class="diag-test-meta">
              ${latencyHtml}
              <span class="diag-status-badge ${cls}">${badgeText}</span>
            </div>
          </div>
          ${detailHtml}
          ${errHtml}
        </div>
      `;
    }).join('');
  }

  async function deleteDiagnosticsTestData(silent = false) {
    if (!db || !isStrictSuperAdmin()) return { deleted: 0, errors: [] };
    const targets = [
      ['bookings', DIAG_TEST_ID],
      ['customer_notes', DIAG_NOTE_KEY],
      ['expenses', DIAG_TEST_ID],
      ['coupons', DIAG_TEST_ID]
    ];
    let deleted = 0;
    const errors = [];
    for (const [colName, docId] of targets) {
      try {
        const ref = doc(db, colName, docId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await deleteDoc(ref);
          deleted += 1;
        }
      } catch (err) {
        errors.push(`${colName}/${docId}: ${err?.message || err}`);
      }
    }
    if (diagnosticsReport) {
      diagnosticsReport.leftoverTestData = errors.length > 0;
      await saveDiagnosticsReport(diagnosticsReport);
    }
    renderDiagnosticsTab();
    if (!silent) {
      if (errors.length) {
        showToast(`تعذر حذف بعض بيانات الاختبار: ${errors[0]}`);
      } else {
        showToast(deleted > 0 ? `تم حذف ${deleted} مستند اختبار بنجاح.` : 'لا توجد بيانات اختبار متبقية للحذف.');
      }
    }
    return { deleted, errors };
  }

  async function resetDiagnosticsReport() {
    if (!isStrictSuperAdmin()) return;
    diagnosticsReport = null;
    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'diagnostics_report'), {
          score: 0,
          total: 10,
          runAt: '',
          totalDurationMs: 0,
          results: [],
          autoCleanup: !!diagnosticsAutoCleanup,
          tabHidden: !!diagnosticsTabHidden,
          leftoverTestData: false
        }, { merge: false });
      } catch (err) {
        console.warn('resetDiagnosticsReport warning:', err?.message || err);
      }
    }
    renderDiagnosticsTab();
    showToast('تم إلغاء وتصفير التقرير الحالي (0 / 10).');
  }

  async function copyDiagnosticsReport() {
    const results = diagnosticsReport ? sanitizeDiagResults(diagnosticsReport.results) : sanitizeDiagResults([]);
    const passed = results.filter((r) => r.status === 'pass').length;
    const lines = [
      '=== تقرير مركز الفحص الشامل — السهم الفضي ===',
      `النتيجة: ${passed} / 10`,
      `التاريخ: ${diagnosticsReport?.runAt ? formatDiagTimestamp(diagnosticsReport.runAt) : 'لم يُنفذ'}`,
      `الزمن الإجمالي: ${diagnosticsReport?.totalDurationMs ? Math.round(diagnosticsReport.totalDurationMs) + ' ms' : '—'}`,
      '-----------------------------------------',
      ...results.map((r) => {
        const st = r.status === 'pass' ? 'ناجح' : r.status === 'fail' ? 'فاشل' : 'لم يُنفذ';
        const ms = typeof r.durationMs === 'number' ? ` (${r.durationMs} ms)` : '';
        const extra = r.error ? ` | السبب: ${r.error}` : (r.detail ? ` | ${r.detail}` : '');
        return `${r.id}. [${st}]${ms} ${r.title}${extra}`;
      })
    ];
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast('تم نسخ التقرير الكامل بنجاح.');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('تم نسخ التقرير الكامل بنجاح.');
    }
  }

  async function runSystemDiagnostics() {
    if (diagnosticsRunning || !isStrictSuperAdmin()) return;
    if (!db || !currentUser) {
      showToast('يرجى التأكد من تسجيل دخول المدير العام أولاً.');
      return;
    }

    diagnosticsRunning = true;
    const runStart = performance.now();
    const runResults = DIAGNOSTIC_DEFINITIONS.map((def) => ({
      id: def.id,
      title: def.title,
      status: 'pending',
      durationMs: null,
      detail: '',
      error: ''
    }));
    diagnosticsReport = {
      score: 0,
      total: 10,
      runAt: new Date().toISOString(),
      totalDurationMs: 0,
      results: runResults,
      leftoverTestData: false
    };
    renderDiagnosticsTab();

    const execStep = async (index, fn) => {
      const item = runResults[index];
      item.status = 'running';
      item.error = '';
      item.detail = '';
      renderDiagnosticsTab();
      const t0 = performance.now();
      try {
        const msg = await fn();
        item.durationMs = Math.max(1, Math.round(performance.now() - t0));
        item.status = 'pass';
        item.detail = msg || 'تم التحقق بنجاح';
      } catch (err) {
        item.durationMs = Math.max(1, Math.round(performance.now() - t0));
        item.status = 'fail';
        item.error = err?.code ? `[${err.code}] ${err.message || err}` : String(err?.message || err);
      }
      diagnosticsReport.score = runResults.filter((r) => r.status === 'pass').length;
      diagnosticsReport.totalDurationMs = Math.round(performance.now() - runStart);
      renderDiagnosticsTab();
    };

    const bookingRef = doc(db, 'bookings', DIAG_TEST_ID);
    const noteRef = doc(db, 'customer_notes', DIAG_NOTE_KEY);
    const expenseRef = doc(db, 'expenses', DIAG_TEST_ID);
    const couponRef = doc(db, 'coupons', DIAG_TEST_ID);

    // Test 1: DB Connection & Super Admin verification
    await execStep(0, async () => {
      const email = (currentUser?.email || '').toLowerCase();
      if (email !== SUPER_ADMIN_EMAIL.toLowerCase()) {
        throw new Error(`البريد الحالي (${email}) لا يطابق المشرف الأعلى.`);
      }
      const pingSnap = await getDoc(doc(db, 'settings', 'site'));
      return `متصل بـ Firestore ومؤكد بصلاحية Super Admin (${pingSnap.exists() ? 'مستند الإعدادات موجود' : 'تم الاتصال'})`;
    });

    // Test 2: Public Packages & Settings (prices & IBAN)
    await execStep(1, async () => {
      const snap = await getDoc(doc(db, 'settings', 'site'));
      if (!snap.exists()) throw new Error('المستند settings/site غير موجود في Firestore.');
      const d = snap.data() || {};
      const pkgs = Array.isArray(d.corePackages) ? d.corePackages : [];
      if (!pkgs.length) throw new Error('قائمة الباقات corePackages فارغة.');
      const iban = String(d.mbankIban || '').trim();
      if (!iban) throw new Error('حقل الآيبان mbankIban غير مضبوط.');
      return `تمت قراءة ${pkgs.length} باقات فعالة والآيبان (${iban.slice(0, 6)}...${iban.slice(-4)}).`;
    });

    // Test 3: Create real test booking TEST-SF-9999
    await execStep(2, async () => {
      const existing = await getDoc(bookingRef);
      if (existing.exists()) await deleteDoc(bookingRef);
      await setDoc(bookingRef, {
        orderId: DIAG_TEST_ID,
        customerName: 'فحص المنظومة التجريبي',
        phone: '0500009999',
        plateNumber: 'TEST 9999',
        location: 'Dubai Diagnostics Test Site',
        tower: 'اختبار آلي',
        slot: 'T1',
        notes: 'سجل اختبار مؤقت من مركز الفحص الشامل',
        vehicleType: 'Sedan',
        vehicleColor: 'Black',
        packageName: 'غسيل تجريبي للفحص',
        totalAmount: 1,
        carCount: 1,
        status: 'جديد',
        isPaid: false,
        mbankVerified: false,
        assignedWorkerEmail: '',
        rating: 0,
        customerEmail: (currentUser.email || '').toLowerCase(),
        customerUid: currentUser.uid || '',
        isDiagnosticTest: true,
        createdAt: serverTimestamp()
      });
      const verifySnap = await getDoc(bookingRef);
      if (!verifySnap.exists()) throw new Error('تعذر تأكيد إنشاء bookings/TEST-SF-9999.');
      return 'تم إنشاء bookings/TEST-SF-9999 بكافة الحقول المعتمدة في قواعد الحماية.';
    });

    // Test 4: Read/track & sequential stage updates
    await execStep(3, async () => {
      const stages = ['مؤكد', 'في الطريق', 'قيد التنفيذ', 'مكتمل'];
      for (const st of stages) {
        await updateDoc(bookingRef, { status: st, updatedAt: serverTimestamp(), updatedBy: currentUser.email || '' });
      }
      const snap = await getDoc(bookingRef);
      if (!snap.exists() || snap.data()?.status !== 'مكتمل') {
        throw new Error(`الحالة النهائية غير متوقعة: ${snap.data()?.status || 'مفقود'}`);
      }
      return 'تم التحديث المتتابع بنجاح: مؤكد ← في الطريق ← قيد التنفيذ ← مكتمل.';
    });

    // Test 5: Photo upload fields check (beforePhoto / afterPhoto)
    await execStep(4, async () => {
      await updateDoc(bookingRef, { beforePhoto: DIAG_TINY_PNG, afterPhoto: DIAG_TINY_PNG });
      const snap = await getDoc(bookingRef);
      const d = snap.data() || {};
      if (d.beforePhoto !== DIAG_TINY_PNG || d.afterPhoto !== DIAG_TINY_PNG) {
        throw new Error('لم تتطابق بيانات beforePhoto / afterPhoto بعد الحفظ.');
      }
      return 'تم حفظ واسترجاع حقول الصور (1x1 PNG) بنجاح.';
    });

    // Test 6: 5-star rating & review feedback
    await execStep(5, async () => {
      await updateDoc(bookingRef, {
        rating: 5,
        feedbackType: 'review',
        reviewText: 'تقييم اختبار تلقائي — مركز الفحص الشامل',
        feedbackAt: serverTimestamp()
      });
      const snap = await getDoc(bookingRef);
      const d = snap.data() || {};
      if (Number(d.rating) !== 5 || d.feedbackType !== 'review') {
        throw new Error('فشل التحقق من حفظ التقييم 5 نجوم ونوع الملاحظة.');
      }
      return 'تم تسجيل واسترجاع التقييم (5 نجوم / review) بعد اكتمال الطلب.';
    });

    // Test 7: Secret customer note & Mbank payment confirmation
    await execStep(6, async () => {
      await setDoc(noteRef, {
        note: 'ملاحظة داخلية تجريبية من مركز الفحص',
        phoneKey: DIAG_NOTE_KEY,
        isDiagnosticTest: true,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser.email || ''
      }, { merge: true });
      const noteSnap = await getDoc(noteRef);
      if (!noteSnap.exists()) throw new Error('تعذر قراءة customer_notes/971500009999.');
      await updateDoc(bookingRef, {
        mbankVerified: true,
        isPaid: true,
        paidAt: serverTimestamp()
      });
      const bSnap = await getDoc(bookingRef);
      if (!bSnap.data()?.mbankVerified || !bSnap.data()?.isPaid) {
        throw new Error('فشل تأكيد دفع Mbank على الحجز التجريبي.');
      }
      return 'تم حفظ الملاحظة السرية وتأكيد دفع Mbank (isPaid & mbankVerified).';
    });

    // Test 8: Permissions on wallets, quotes, and expenses
    await execStep(7, async () => {
      const [walSnap, qtSnap, expSnap] = await Promise.all([
        getDocs(collection(db, 'wallets')),
        getDocs(collection(db, 'quotes')),
        getDocs(collection(db, 'expenses'))
      ]);
      await setDoc(expenseRef, {
        title: 'مصروف اختبار تلقائي',
        amount: 1,
        category: 'فحص المنظومة',
        date: new Date().toISOString().slice(0, 10),
        isDiagnosticTest: true,
        createdAt: serverTimestamp()
      });
      const verifyExp = await getDoc(expenseRef);
      if (!verifyExp.exists()) throw new Error('تعذر التحقق من كتابة expenses/TEST-SF-9999.');
      return `صلاحيات القراءة/الكتابة سليمة (محافظ: ${walSnap.size} | عروض: ${qtSnap.size} | مصروفات: ${expSnap.size}).`;
    });

    // Test 9: Coupons read + round-trip usedCount update
    await execStep(8, async () => {
      const cSnap = await getDocs(collection(db, 'coupons'));
      await setDoc(couponRef, {
        code: 'TESTSF9999',
        discountPct: 1,
        active: false,
        usedCount: 0,
        isDiagnosticTest: true,
        createdAt: serverTimestamp()
      });
      await updateDoc(couponRef, { usedCount: 1 });
      const verifyCpn = await getDoc(couponRef);
      if (Number(verifyCpn.data()?.usedCount) !== 1) {
        throw new Error('فشل تحديث عدّاد usedCount على كوبون الاختبار.');
      }
      return `تمت قراءة (${cSnap.size}) كوبون وتجربة تحديث usedCount بنجاح.`;
    });

    // Test 10: Notification permission & official WhatsApp link
    await execStep(9, async () => {
      const notifPerm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
      const cleanWa = sanitizePhone(state.whatsappNumber);
      const expectedWa = '971501541534';
      if (cleanWa !== expectedWa) {
        throw new Error(`رقم الواتساب الحالي (${cleanWa}) لا يطابق الرقم الرسمي (${expectedWa}).`);
      }
      const waLink = `https://wa.me/${cleanWa}`;
      const permLabel = notifPerm === 'granted' ? 'مفعّل' : notifPerm === 'default' ? 'جاهز (لم يُطلب بعد)' : notifPerm === 'denied' ? 'مرفوض في المتصفح' : 'غير مدعوم';
      return `إذن الإشعارات: ${permLabel} | رابط واتساب الرسمي سليم: ${waLink}`;
    });

    // Auto-cleanup if enabled
    let leftover = true;
    if (diagnosticsAutoCleanup) {
      const cleanup = await deleteDiagnosticsTestData(true);
      leftover = cleanup.errors.length > 0;
    }

    diagnosticsReport.runAt = new Date().toISOString();
    diagnosticsReport.totalDurationMs = Math.round(performance.now() - runStart);
    diagnosticsReport.score = runResults.filter((r) => r.status === 'pass').length;
    diagnosticsReport.leftoverTestData = leftover;
    diagnosticsRunning = false;

    await saveDiagnosticsReport(diagnosticsReport);
    renderDiagnosticsTab();
    showToast(`انتهى الفحص الشامل — النتيجة: ${diagnosticsReport.score} / 10`);
  }

  function buildWorkerDispatchWa(b, worker) {
    const mapUrl = safeUrl(b.googleMapsUrl) || `https://maps.google.com/?q=${encodeURIComponent(b.location || 'Dubai')}`;
    const msg = [
      `🚗 مهمة غسيل جديدة — السهم الفضي`,
      `رقم الطلب: #${(b.id || '').slice(0, 8).toUpperCase()}`,
      `العميل: ${b.customerName || '—'} (${b.phone || '—'})`,
      `السيارة: ${b.vehicleType || ''} ${b.vehicleColor || ''}`,
      `اللوحة: ${b.plateNumber || '—'}`,
      `الباقة: ${b.packageName || '—'}`,
      `المنطقة: ${b.location || '—'}`,
      b.tower ? `البرج: ${b.tower}` : '',
      b.slot ? `الموقف: ${b.slot}` : '',
      `الموقع على الخريطة: ${mapUrl}`,
      b.notes ? `ملاحظات: ${b.notes}` : ''
    ].filter(Boolean).join('\n');
    const phone = normalizeCustomerWa(worker?.phone || '');
    return phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : buildWaUrl(msg);
  }

  function renderAdminBookings() {
    const newC = bookings.filter((b) => (b.status || 'جديد') === 'جديد').length;
    const actC = bookings.filter((b) => b.status === 'في الطريق' || b.status === 'وصلت للموقع' || b.status === 'قيد التنفيذ').length;
    const doneC = bookings.filter((b) => b.status === 'مكتمل').length;
    document.getElementById('statBookingsTotal').textContent = String(bookings.length);
    document.getElementById('statBookingsNew').textContent = String(newC);
    document.getElementById('statBookingsActive').textContent = String(actC);
    document.getElementById('statBookingsDone').textContent = String(doneC);
    document.getElementById('adminNewBookingsBadge').textContent = String(newC);

    const q = (document.getElementById('bookingsSearch')?.value || '').trim().toLowerCase();
    const stFilter = document.getElementById('bookingsStatusFilter')?.value || 'الكل';
    const filtered = bookings.filter((b) => {
      const mS = stFilter === 'الكل' || (b.status || 'جديد') === stFilter;
      const hay = [b.id, b.customerName, b.phone, b.plateNumber, b.location, b.packageName, b.mbankRef].filter(Boolean).join(' ').toLowerCase();
      return mS && (!q || hay.includes(q));
    });

    const list = document.getElementById('adminBookingsList');
    if (!filtered.length) {
      list.innerHTML = `<div class="offers-empty">${isAr() ? 'لا توجد حجوزات مطابقة.' : 'No matching bookings.'}</div>`;
      return;
    }

    const ADMIN_STAGES_5 = [
      { value: 'مؤكد', label: '1. قبول وتأكيد', cls: 'st-confirm' },
      { value: 'في الطريق', label: '2. في الطريق', cls: 'st-onway' },
      { value: 'وصلت للموقع', label: '3. وصلت للموقع', cls: 'st-arrived' },
      { value: 'قيد التنفيذ', label: '4. جاري الغسيل', cls: 'st-washing' },
      { value: 'مكتمل', label: '5. تم الانتهاء', cls: 'st-done' }
    ];

    list.innerHTML = filtered
      .map((b) => {
        const oid = b.orderId || b.id;
        const isConfirm = pendingDeleteBookingId === b.id;
        const isLockedPaid = Boolean(b.isPaid || b.mbankVerified || b.paymentMethod === 'رصيد الباقة');
        const assignedWk = workers.find((w) => (w.email || '').toLowerCase() === (b.assignedWorkerEmail || '').toLowerCase());
        const custWa = normalizeCustomerWa(b.phone);
        const noteKey = phoneNoteKey(b.phone);
        const secretNote = (noteKey && customerNotesMap[noteKey]) || '';
        const hasRating = Number(b.rating || 0) > 0;
        const fbType = b.feedbackType || 'review';
        const isComplaint = fbType === 'complaint' || (hasRating && Number(b.rating) < 4);
        const fbTypeLabel = fbType === 'complaint' ? 'شكوى عميل' : fbType === 'suggestion' ? 'اقتراح' : 'تقييم وملاحظة';
        const trackBackupUrl = custWa
          ? `https://wa.me/${custWa}?text=${encodeURIComponent(b.status === 'مكتمل' ? buildCompleteWaMessage(oid) : buildAcceptWaMessage(oid))}`
          : '';
        return `
        <article class="booking-admin-card">
          <div class="booking-admin-head">
            <div>
              <div class="booking-admin-name">
                ${escapeHtml(b.customerName || '—')} · <span class="booking-plate-chip ltr">${escapeHtml(b.plateNumber || '—')}</span>
                ${isLockedPaid ? '<span class="lock-badge">🔒 مدفوعة (مؤكدة)</span>' : ''}
                ${isComplaint ? '<span class="complaint-alert-badge">⚠ شكوى عميل</span>' : ''}
              </div>
              <div class="booking-admin-sub">${escapeHtml(oid)} · ${escapeHtml(b.location || '')} · ${escapeHtml(b.paymentMethod || 'كاش')} ${b.mbankRef ? `(${escapeHtml(b.mbankRef)})` : ''} ${b.completedByName ? `· نُفّذ بواسطة: ${escapeHtml(b.completedByName)}` : ''}</div>
            </div>
            <span class="status-pill ${b.status === 'مكتمل' ? 'status-done' : b.status === 'في الطريق' ? 'status-onway' : 'status-new'}">${escapeHtml(TRACK_STAGE_LABELS_AR[b.status || 'جديد'] || b.status || 'جديد')}</span>
          </div>

          <div class="booking-admin-grid">
            <div class="booking-meta-cell"><span class="booking-meta-label">الباقة / الإجمالي</span><span class="booking-meta-val" style="color:var(--gold-bright);">${escapeHtml(b.packageName || '')} — <span class="num">${escapeHtml(b.totalAmount || 0)} AED</span></span></div>
            <div class="booking-meta-cell"><span class="booking-meta-label">إسناد لعامل ميداني (جميع المسجلين)</span>
              <select class="select" style="min-height:36px;padding:4px 10px;" data-assign-worker="${escapeHtml(b.id)}">
                <option value="">غير مسند (تنفيذ مباشر للمشرف)</option>
                ${workers.map((w) => {
                  const st = getWorkerLiveStatus(w);
                  const dot = st === 'online' ? '🟢 متصل' : st === 'busy' ? '🟠 مشغول' : '🔴 مغلق';
                  return `<option value="${escapeHtml(w.email)}" ${b.assignedWorkerEmail === w.email ? 'selected' : ''}>${escapeHtml(w.name)} — ${dot}</option>`;
                }).join('')}
              </select>
            </div>
          </div>

          <div class="admin-stage-btns-5" role="group" aria-label="تحديث مراحل الطلب">
            ${ADMIN_STAGES_5.map((st) => `<button type="button" class="adm-stage-btn ${st.cls} ${b.status === st.value ? 'active' : ''}" data-adm-stage-btn="${escapeHtml(st.value)}" data-adm-id="${escapeHtml(b.id)}">${escapeHtml(st.label)}</button>`).join('')}
          </div>

          ${(hasRating || b.reviewText || fbType === 'complaint' || fbType === 'suggestion') ? `
            <div class="admin-feedback-box ${isComplaint ? 'is-complaint' : ''}">
              <div class="admin-feedback-top">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  ${hasRating ? `<span class="admin-stars-inline">${'★'.repeat(Math.min(5, Number(b.rating)))}${'☆'.repeat(Math.max(0, 5 - Number(b.rating)))}</span>` : ''}
                  <span class="status-pill ${isComplaint ? 'status-paused' : 'status-active'}">${escapeHtml(fbTypeLabel)}</span>
                </div>
                ${isComplaint && custWa ? `<a class="btn btn-wa btn-sm" href="https://wa.me/${custWa}?text=${encodeURIComponent(`عزيزنا العميل / عزيزتنا العميلة،\nنتواصل معكم من إدارة السهم الفضي لغسيل السيارات في المواقف بخصوص ملاحظتكم على الطلب رقم ${oid}، ونعتذر عن أي إزعاج ونرغب بخدمتكم فوراً.`)}" target="_blank" rel="noopener noreferrer">تواصل واتساب فوري</a>` : ''}
              </div>
              ${b.reviewText ? `<div style="font-size:0.84rem;color:#e2e8f0;">${escapeHtml(b.reviewText)}</div>` : ''}
            </div>` : ''}

          ${userRole === 'super_admin' && noteKey ? `
            <div class="internal-note-box">
              <label class="internal-note-label">🔒 ملاحظات داخلية سرية عن الموقع/العميل (للإدارة والعمال فقط — مرتبطة برقم الهاتف ${escapeHtml(b.phone || '')})</label>
              <div class="internal-note-row">
                <input class="input" type="text" data-intnote-input="${escapeHtml(noteKey)}" value="${escapeHtml(secretNote)}" placeholder="مثال: موقف P2 بجانب المصعد — مفتاح لدى الحارس..." />
                <button type="button" class="btn btn-silver-outline btn-sm" data-intnote-save="${escapeHtml(noteKey)}">حفظ الملاحظة</button>
              </div>
            </div>` : ''}

          <div class="booking-admin-actions" style="margin-top:10px;">
            <select class="select booking-status-select" data-adm-status="${escapeHtml(b.id)}">
              ${ALL_STATUSES.map((st) => `<option value="${st}" ${(b.status || 'جديد') === st ? 'selected' : ''}>${escapeHtml(isAr() ? (TRACK_STAGE_LABELS_AR[st] || st) : (STAGE_LABELS_EN[st] || st))}</option>`).join('')}
            </select>
            <div class="booking-action-btns">
              ${!isLockedPaid && b.paymentMethod !== 'Mbank' ? `<button type="button" class="btn btn-ghost btn-sm" data-mark-paid="${escapeHtml(b.id)}">اعتماد الدفع وقفل المبلغ</button>` : ''}
              ${b.paymentMethod === 'Mbank' ? `<button type="button" class="btn ${b.mbankVerified ? 'btn-wa' : 'btn-gold'} btn-sm" data-verify-mbank="${escapeHtml(b.id)}" data-cur="${b.mbankVerified ? '1' : '0'}">${b.mbankVerified ? '✓ تم تأكيد استلام Mbank' : 'تأكيد استلام المبلغ'}</button>` : ''}
              <a class="btn btn-silver-outline btn-sm" href="${escapeHtml(buildWorkerDispatchWa(b, assignedWk))}" target="_blank" rel="noopener noreferrer">إرسال للعامل واتساب</a>
              ${trackBackupUrl ? `<a class="btn btn-wa btn-sm" href="${escapeHtml(trackBackupUrl)}" target="_blank" rel="noopener noreferrer">إعادة إرسال رابط التتبع</a>` : ''}
              <button type="button" class="btn btn-silver-outline btn-sm" data-adm-inv="${escapeHtml(b.id)}">الفاتورة</button>
              ${isConfirm
                ? `<button type="button" class="btn btn-danger-ghost btn-sm" data-adm-cdel="${escapeHtml(b.id)}">تأكيد نهائي للحذف</button><button type="button" class="btn btn-ghost btn-sm" data-adm-cancel>إلغاء</button>`
                : `<button type="button" class="btn btn-danger-ghost btn-sm" data-adm-del="${escapeHtml(b.id)}">حذف</button>`}
            </div>
          </div>
        </article>`;
      })
      .join('');

    list.querySelectorAll('[data-adm-stage-btn]').forEach((btn) =>
      btn.addEventListener('click', () => handleBookingStatusTransition(btn.getAttribute('data-adm-id'), btn.getAttribute('data-adm-stage-btn')))
    );
    list.querySelectorAll('[data-adm-status]').forEach((s) =>
      s.addEventListener('change', () => handleBookingStatusTransition(s.getAttribute('data-adm-status'), s.value))
    );
    list.querySelectorAll('[data-assign-worker]').forEach((s) =>
      s.addEventListener('change', () => {
        const em = s.value;
        const wk = workers.find((w) => w.email === em);
        updateBookingField(s.getAttribute('data-assign-worker'), { assignedWorkerEmail: em, assignedWorkerName: wk?.name || '' });
      })
    );
    list.querySelectorAll('[data-mark-paid]').forEach((btn) =>
      btn.addEventListener('click', () => updateBookingField(btn.getAttribute('data-mark-paid'), { isPaid: true, paidAt: new Date().toISOString() }))
    );
    list.querySelectorAll('[data-verify-mbank]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const nextVal = btn.getAttribute('data-cur') !== '1';
        updateBookingField(btn.getAttribute('data-verify-mbank'), { mbankVerified: nextVal, isPaid: nextVal, paidAt: nextVal ? new Date().toISOString() : '' });
      })
    );
    list.querySelectorAll('[data-intnote-save]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        const key = btn.getAttribute('data-intnote-save');
        const inp = list.querySelector(`[data-intnote-input="${CSS.escape(key)}"]`);
        const noteText = (inp?.value || '').trim();
        if (!db || !key) return;
        try {
          await setDoc(doc(db, 'customer_notes', key), { note: noteText, phoneKey: key, updatedAt: serverTimestamp(), updatedBy: currentUser?.email || '' }, { merge: true });
          customerNotesMap[key] = noteText;
          showToast('تم حفظ الملاحظة الداخلية السرية لهذا العميل!');
          renderAdminBookings();
        } catch {
          showToast('تعذر حفظ الملاحظة — تأكد من نشر قواعد Firestore الجديدة.');
        }
      })
    );
    list.querySelectorAll('[data-adm-inv]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const b = bookings.find((x) => x.id === btn.getAttribute('data-adm-inv'));
        if (b) openInvoiceModal(b);
      })
    );
    list.querySelectorAll('[data-adm-del]').forEach((btn) =>
      btn.addEventListener('click', () => { pendingDeleteBookingId = btn.getAttribute('data-adm-del'); renderAdminBookings(); })
    );
    list.querySelectorAll('[data-adm-cancel]').forEach((btn) =>
      btn.addEventListener('click', () => { pendingDeleteBookingId = null; renderAdminBookings(); })
    );
    list.querySelectorAll('[data-adm-cdel]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-adm-cdel');
        try { await deleteDoc(doc(db, 'bookings', id)); pendingDeleteBookingId = null; showToast('تم الحذف النهائي للطلب'); } catch {}
      })
    );
  }

  function renderAdminOffersAndSettings() {
    document.getElementById('setWhatsappNumber').value = sanitizePhone(state.whatsappNumber);
    document.getElementById('setMbankIban').value = state.mbankIban || '';
    document.getElementById('setLoyaltyTarget').value = String(state.loyaltyTarget || 5);
    document.getElementById('setWeatherActive').value = state.weatherAlert?.active ? 'on' : 'off';
    document.getElementById('setWeatherTextAr').value = state.weatherAlert?.ar || '';
    document.getElementById('setWeatherTextEn').value = state.weatherAlert?.en || '';
    document.getElementById('setEmailJsService').value = state.emailJs?.serviceId || '';
    document.getElementById('setEmailJsTemplate').value = state.emailJs?.templateId || '';
    document.getElementById('setEmailJsKey').value = state.emailJs?.publicKey || '';
    renderDubaiZones();
    renderSubAdminsList();

    const grid = document.getElementById('corePricesSettingsGrid');
    if (grid) {
      grid.innerHTML = state.corePackages
        .map((p) => `<div class="field"><label>${escapeHtml(p.titleAr)}</label><input class="input num" type="number" min="1" data-core-price-id="${escapeHtml(p.id)}" value="${p.price}" required /></div>`)
        .join('');
    }

    const list = document.getElementById('dashOfferList');
    if (list) {
      list.innerHTML = state.offers
        .map(
          (o) => `
          <div class="dash-offer-item ${o.active ? '' : 'paused'}">
            <div class="dash-offer-top">
              <div><div class="dash-offer-title">${escapeHtml(o.title)}</div><div class="dash-offer-meta">${escapeHtml(o.category)} · ${escapeHtml(o.priceText)}</div></div>
              <span class="status-pill ${o.active ? 'status-active' : 'status-paused'}">${o.active ? 'نشط' : 'موقوف'}</span>
            </div>
            <div class="dash-offer-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-off-tog="${escapeHtml(o.id)}">${o.active ? 'إيقاف' : 'تفعيل'}</button>
              <button type="button" class="btn btn-silver-outline btn-sm" data-off-edit="${escapeHtml(o.id)}">تعديل</button>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-off-del="${escapeHtml(o.id)}">حذف</button>
            </div>
          </div>`
        )
        .join('');
      list.querySelectorAll('[data-off-tog]').forEach((b) =>
        b.addEventListener('click', () => {
          const o = state.offers.find((x) => x.id === b.getAttribute('data-off-tog'));
          if (o) { o.active = !o.active; syncSiteSettingsToCloud(); saveState(); renderAdminOffersAndSettings(); renderOffersSection(); populateBookingPackageOptions(); }
        })
      );
      list.querySelectorAll('[data-off-edit]').forEach((b) =>
        b.addEventListener('click', () => startEditOffer(b.getAttribute('data-off-edit')))
      );
      list.querySelectorAll('[data-off-del]').forEach((b) =>
        b.addEventListener('click', () => {
          state.offers = state.offers.filter((x) => x.id !== b.getAttribute('data-off-del'));
          saveState();
          syncSiteSettingsToCloud();
          renderAdminOffersAndSettings();
          renderOffersSection();
          populateBookingPackageOptions();
        })
      );
    }
  }

  function renderSubAdminsList() {
    const list = document.getElementById('subAdminsList');
    if (!list) return;
    const subs = Array.isArray(state.subAdmins) ? state.subAdmins : [];
    if (!subs.length) {
      list.innerHTML = `<div class="offers-empty">لا يوجد مشرفون مساعدون حالياً — أنت المالك الأعلى الوحيد (${escapeHtml(SUPER_ADMIN_EMAIL)}).</div>`;
      return;
    }
    list.innerHTML = subs
      .map((sa) => {
        const active = isSubAdminActive(sa);
        const durText = sa.duration === 'temporary' && sa.expiresAt
          ? `مؤقت حتى: ${new Date(sa.expiresAt).toLocaleString('ar-AE')}`
          : 'إشراف دائم';
        const permTags = (sa.permissions || []).map((p) => `<span class="perm-tag">${escapeHtml(PERM_LABELS[p] || p)}</span>`).join('');
        return `
          <div class="dash-offer-item ${active ? '' : 'paused'}">
            <div class="dash-offer-top">
              <div>
                <div class="dash-offer-title">${escapeHtml(sa.name || 'مشرف مساعد')}</div>
                <div class="dash-offer-meta ltr">${escapeHtml(sa.email)}</div>
                <div class="dash-offer-meta">${escapeHtml(durText)}</div>
              </div>
              <span class="status-pill ${active ? 'status-active' : 'status-paused'}">${active ? 'نشط' : 'منتهي'}</span>
            </div>
            <div class="perm-checkbox-grid" style="margin-top:8px;">${permTags}</div>
            <div class="dash-offer-actions">
              <button type="button" class="btn btn-silver-outline btn-sm" data-sa-edit="${escapeHtml(sa.email)}">تعديل الصلاحيات</button>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-sa-del="${escapeHtml(sa.email)}">إزالة فورية</button>
            </div>
          </div>`;
      })
      .join('');

    list.querySelectorAll('[data-sa-edit]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const email = btn.getAttribute('data-sa-edit');
        const sa = state.subAdmins.find((x) => x.email === email);
        if (!sa) return;
        editingSubAdminEmail = sa.email;
        document.getElementById('subAdminName').value = sa.name || '';
        document.getElementById('subAdminEmail').value = sa.email;
        document.getElementById('subAdminDuration').value = sa.duration || 'permanent';
        document.getElementById('subAdminExpiryWrap')?.classList.toggle('hidden', sa.duration !== 'temporary');
        document.getElementById('subAdminExpiry').value = sa.expiresAt || '';
        document.querySelectorAll('#subAdminPermsGrid input[type="checkbox"]').forEach((cb) => {
          cb.checked = (sa.permissions || []).includes(cb.value);
        });
        document.getElementById('subAdminSubmitBtn').textContent = 'حفظ تعديل الصلاحيات';
        document.getElementById('subAdminCancelEditBtn').classList.remove('hidden');
      })
    );
    list.querySelectorAll('[data-sa-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const email = btn.getAttribute('data-sa-del');
        if (email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) return showToast('المالك الأعلى محمي ولا يمكن حذفه.');
        state.subAdmins = state.subAdmins.filter((x) => x.email !== email);
        saveState();
        syncSiteSettingsToCloud();
        renderSubAdminsList();
        showToast('تمت إزالة المشرف المساعد فوراً.');
      })
    );
  }

  function startEditOffer(id) {
    const o = state.offers.find((x) => x.id === id);
    if (!o) return;
    editingOfferId = id;
    document.getElementById('offerFormHeading').textContent = 'تعديل العرض';
    document.getElementById('offerSubmitBtn').textContent = 'حفظ التعديلات';
    document.getElementById('offerCancelEditBtn').classList.remove('hidden');
    document.getElementById('offTitle').value = o.title;
    document.getElementById('offCategory').value = o.category;
    document.getElementById('offVehicle').value = o.vehicleType;
    document.getElementById('offPrice').value = o.priceText;
    document.getElementById('offOldPrice').value = o.originalPriceText || '';
    document.getElementById('offBadge').value = o.badge || '';
    document.getElementById('offDesc').value = o.description;
    document.getElementById('offFeatures').value = (o.features || []).join('\n');
    document.getElementById('offActive').checked = Boolean(o.active);
  }

  async function syncSiteSettingsToCloud() {
    if (!db || (!hasAdminPerm('settings') && !hasAdminPerm('offers') && !hasAdminPerm('subs') && userRole !== 'super_admin')) return;
    try {
      await setDoc(doc(db, 'settings', 'site'), {
        whatsappNumber: state.whatsappNumber,
        mbankIban: state.mbankIban,
        loyaltyTarget: state.loyaltyTarget || 5,
        weatherAlert: state.weatherAlert,
        emailJs: state.emailJs,
        dubaiZones: state.dubaiZones,
        subAdmins: state.subAdmins,
        corePackages: state.corePackages,
        offers: state.offers,
        coupons: state.coupons,
        contentOverrides: state.contentOverrides || { ar: {}, en: {} },
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch {}
  }

  function renderAdminSubsAndCoupons() {
    const wList = document.getElementById('adminWalletsList');
    if (wList) {
      wList.innerHTML = wallets.length
        ? wallets.map((w) => `<div class="dash-offer-item"><div class="dash-offer-top"><div><div class="dash-offer-title ltr">${escapeHtml(w.id)}</div><div class="dash-offer-meta">${escapeHtml(w.plan || '')} · انتهاء: ${escapeHtml(w.expiry || '—')}</div></div><span class="status-pill status-active num">${escapeHtml(w.credits || 0)} غسلات</span></div></div>`).join('')
        : `<div class="offers-empty">لا توجد محافظ عملاء مشحونة بعد.</div>`;
    }

    const cList = document.getElementById('adminCouponsList');
    if (cList) {
      cList.innerHTML = state.coupons
        .map((c) => `
          <div class="dash-offer-item">
            <div class="dash-offer-top">
              <div><div class="dash-offer-title ltr">${escapeHtml(c.code)} — ${c.percent}%</div><div class="dash-offer-meta">ينتهي: ${escapeHtml(c.expiry)}</div></div>
              <span class="status-pill ${c.active ? 'status-active' : 'status-paused'}">${c.active ? 'نشط' : 'متوقف'}</span>
            </div>
            <div class="dash-offer-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-cp-tog="${escapeHtml(c.id)}">${c.active ? 'إيقاف' : 'تفعيل'}</button>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-cp-del="${escapeHtml(c.id)}">حذف</button>
            </div>
          </div>`)
        .join('');
      cList.querySelectorAll('[data-cp-tog]').forEach((b) =>
        b.addEventListener('click', () => {
          const c = state.coupons.find((x) => x.id === b.getAttribute('data-cp-tog'));
          if (c) { c.active = !c.active; saveState(); syncSiteSettingsToCloud(); renderAdminSubsAndCoupons(); renderActiveCouponChips(); }
        })
      );
      cList.querySelectorAll('[data-cp-del]').forEach((b) =>
        b.addEventListener('click', () => {
          state.coupons = state.coupons.filter((x) => x.id !== b.getAttribute('data-cp-del'));
          saveState();
          syncSiteSettingsToCloud();
          renderAdminSubsAndCoupons();
          renderActiveCouponChips();
        })
      );
    }
  }

  function renderAdminWorkers() {
    const list = document.getElementById('adminWorkersList');
    if (!list) return;
    if (!workers.length) {
      list.innerHTML = `<div class="offers-empty">لم تتم إضافة عمال بعد.</div>`;
      return;
    }
    const todayStr = new Date().toISOString().slice(0, 10);
    list.innerHTML = workers
      .map((w) => {
        const assigned = bookings.filter((b) => (b.assignedWorkerEmail || '').toLowerCase() === (w.email || '').toLowerCase());
        const done = assigned.filter((b) => b.status === 'مكتمل');
        const doneToday = done.filter((b) => String(b.scheduledAt || b.bookingTime || '').slice(0, 10) === todayStr).length;
        const ratings = done.map((b) => Number(b.rating || 0)).filter((r) => r > 0);
        const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : '—';
        const commLabel = w.commissionType === 'fixed' ? `${Number(w.commissionValue || 0)} AED / غسلة` : `${Number(w.commissionValue || 25)}% عمولة`;
        return `
          <div class="dash-offer-item">
            <div class="dash-offer-top">
              <div><div class="dash-offer-title">${escapeHtml(w.name)}</div><div class="dash-offer-meta ltr">${escapeHtml(w.email)} · ${escapeHtml(w.area || '')} · ${escapeHtml(commLabel)}</div></div>
              <span class="status-pill status-active">★ ${avg}</span>
            </div>
            <div class="dash-offer-meta"><span>إجمالي المهام: <strong class="num">${assigned.length}</strong></span><span>مكتملة اليوم: <strong class="num">${doneToday}</strong></span><span>إجمالي المكتمل: <strong class="num">${done.length}</strong></span></div>
            <div class="dash-offer-actions"><button type="button" class="btn btn-danger-ghost btn-sm" data-wrk-del="${escapeHtml(w.id)}">إزالة العامل</button></div>
          </div>`;
      })
      .join('');
    list.querySelectorAll('[data-wrk-del]').forEach((b) =>
      b.addEventListener('click', async () => {
        const wid = b.getAttribute('data-wrk-del');
        const wk = workers.find((x) => x.id === wid);
        try {
          await deleteDoc(doc(db, 'workers', wid));
          if (wk?.email) {
            deleteDoc(doc(db, 'staff_roles', wk.email.toLowerCase())).catch(() => {});
          }
          showToast('تم حذف العامل');
        } catch {}
      })
    );
    if (userRole === 'super_admin') renderLiveDriversMonitor();
  }

  function renderAdminAccounting() {
    const validBookings = bookings.filter((b) => b.status !== 'ملغي');
    const revenue = validBookings.reduce((s, b) => s + Number(b.totalAmount || 0), 0);
    const mbankConfirmed = validBookings.filter((b) => b.paymentMethod === 'Mbank' && b.mbankVerified).reduce((s, b) => s + Number(b.totalAmount || 0), 0);
    const expTotal = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const net = Math.round((revenue - expTotal) * 100) / 100;

    document.getElementById('accStatRevenue').textContent = `${Math.round(revenue)} AED`;
    document.getElementById('accStatMbank').textContent = `${Math.round(mbankConfirmed)} AED`;
    document.getElementById('accStatExpenses').textContent = `${Math.round(expTotal)} AED`;
    document.getElementById('accStatNetProfit').textContent = `${net} AED`;

    const expDateInp = document.getElementById('expDate');
    if (expDateInp && !expDateInp.value) expDateInp.value = new Date().toISOString().slice(0, 10);

    const list = document.getElementById('adminExpensesList');
    if (list) {
      list.innerHTML = expenses.length
        ? expenses
            .map((e) => {
              const isConfirm = pendingDeleteExpenseId === e.id;
              return `
              <div class="dash-offer-item">
                <div class="dash-offer-top">
                  <div><div class="dash-offer-title">${escapeHtml(e.title)}</div><div class="dash-offer-meta">${escapeHtml(e.category)} · ${escapeHtml(e.date || '')}</div></div>
                  <strong class="num" style="color:#fca5a5;">-${escapeHtml(e.amount)} AED</strong>
                </div>
                <div class="dash-offer-actions">
                  ${isConfirm
                    ? `<button type="button" class="btn btn-danger-ghost btn-sm" data-exp-cdel="${escapeHtml(e.id)}">تأكيد نهائي للحذف</button><button type="button" class="btn btn-ghost btn-sm" data-exp-cancel>إلغاء</button>`
                    : `<button type="button" class="btn btn-danger-ghost btn-sm" data-exp-del="${escapeHtml(e.id)}">حذف</button>`}
                </div>
              </div>`;
            })
            .join('')
        : `<div class="offers-empty">لا توجد مصروفات مسجلة بعد.</div>`;
      list.querySelectorAll('[data-exp-del]').forEach((b) =>
        b.addEventListener('click', () => { pendingDeleteExpenseId = b.getAttribute('data-exp-del'); renderAdminAccounting(); })
      );
      list.querySelectorAll('[data-exp-cancel]').forEach((b) =>
        b.addEventListener('click', () => { pendingDeleteExpenseId = null; renderAdminAccounting(); })
      );
      list.querySelectorAll('[data-exp-cdel]').forEach((b) =>
        b.addEventListener('click', async () => {
          try { await deleteDoc(doc(db, 'expenses', b.getAttribute('data-exp-cdel'))); pendingDeleteExpenseId = null; showToast('تم الحذف النهائي للمصروف'); } catch {}
        })
      );
    }

    // Worker Commission Calculator + Direct Super Admin Attribution
    const commList = document.getElementById('workerCommissionsList');
    if (commList) {
      const workerEmailsSet = new Set(workers.map((w) => (w.email || '').toLowerCase()));
      const directAdminDone = bookings.filter(
        (b) => b.status === 'مكتمل' && (!b.assignedWorkerEmail || !workerEmailsSet.has((b.assignedWorkerEmail || '').toLowerCase()))
      );
      const directAdminTotal = directAdminDone.reduce((s, b) => s + Number(b.totalAmount || 0), 0);

      const workerCards = workers
        .map((w) => {
          const done = bookings.filter(
            (b) => b.status === 'مكتمل' && (b.assignedWorkerEmail || '').toLowerCase() === (w.email || '').toLowerCase()
          );
          const totalBilled = done.reduce((s, b) => s + Number(b.totalAmount || 0), 0);
          const cType = w.commissionType === 'fixed' ? 'fixed' : 'percent';
          const cVal = Number(w.commissionValue != null ? w.commissionValue : 25);
          const earned = cType === 'fixed'
            ? done.length * cVal
            : Math.round(totalBilled * (cVal / 100) * 100) / 100;
          const rateTxt = cType === 'fixed' ? `${cVal} AED / غسلة` : `${cVal}% من إجمالي الغسلات`;
          return `
            <div class="dash-offer-item">
              <div class="dash-offer-top">
                <div>
                  <div class="dash-offer-title">${escapeHtml(w.name)}</div>
                  <div class="dash-offer-meta">${done.length} غسلة مكتملة · إجمالي التحصيل: <strong class="num">${Math.round(totalBilled)} AED</strong> · ${escapeHtml(rateTxt)}</div>
                </div>
                <strong class="num" style="color:var(--gold-bright);font-size:1.05rem;">${earned} AED</strong>
              </div>
            </div>`;
        })
        .join('');

      const directCard = `
        <div class="dash-offer-item">
          <div class="dash-offer-top">
            <div>
              <div class="dash-offer-title">التنفيذ المباشر للمشرف الأعلى</div>
              <div class="dash-offer-meta">${directAdminDone.length} غسلة مكتملة بدون عامل مُعيّن · إجمالي التحصيل: <strong class="num">${Math.round(directAdminTotal)} AED</strong></div>
            </div>
            <strong class="num" style="color:#86efac;font-size:1.05rem;">${Math.round(directAdminTotal)} AED</strong>
          </div>
        </div>`;

      commList.innerHTML = workerCards + directCard;
    }
  }

  function renderAdminBi() {
    // Top Dubai Areas demand bars
    const counts = {};
    bookings.forEach((b) => {
      const area = (b.location || 'أخرى').split('-')[0].trim();
      counts[area] = (counts[area] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const max = sorted[0]?.[1] || 1;
    document.getElementById('areasBiChart').innerHTML = sorted.length
      ? sorted
          .map(([area, cnt]) => `<div class="bi-bar-row"><div class="bi-bar-meta"><span>${escapeHtml(area)}</span><span class="num">${cnt}</span></div><div class="bi-bar-track"><div class="bi-bar-fill" style="width:${Math.round((cnt / max) * 100)}%"></div></div></div>`)
          .join('')
      : `<div class="offers-empty">لا توجد بيانات مناطق كافية بعد.</div>`;

    // 7-Day follow-up WhatsApp reminders
    const cutoff = Date.now() - 7 * 86400000;
    const dueMap = new Map();
    bookings
      .filter((b) => b.status === 'مكتمل')
      .forEach((b) => {
        const ms = Date.parse(b.bookingTime || '') || 0;
        if (ms && ms <= cutoff && b.phone) {
          dueMap.set(b.phone, b);
        }
      });
    const fList = document.getElementById('followupList');
    fList.innerHTML = dueMap.size
      ? Array.from(dueMap.values())
          .slice(0, 12)
          .map((b) => `<div class="dash-offer-item"><div class="dash-offer-top"><div><div class="dash-offer-title">${escapeHtml(b.customerName)}</div><div class="dash-offer-meta">${escapeHtml(b.phone)} · ${escapeHtml(b.location || '')}</div></div><a class="btn btn-wa btn-sm" href="https://wa.me/${normalizeCustomerWa(b.phone)}?text=${encodeURIComponent(`مرحباً ${b.customerName}، مر أكثر من 7 أيام على آخر غسيل لسيارتك (${b.plateNumber || ''}). احجز غسيلك القادم بخصم DUBAI10!`)}" target="_blank" rel="noopener noreferrer">تذكير واتساب</a></div></div>`)
          .join('')
      : `<div class="offers-empty">لا يوجد عملاء متأخرون أكثر من 7 أيام حالياً.</div>`;

    // QR Generator
    const qrInput = document.getElementById('qrTargetUrl');
    if (qrInput && !qrInput.value) qrInput.value = location.origin + location.pathname;
    renderQrSvg(document.getElementById('siteQrBox'), qrInput?.value || location.href, 170);
  }

  // ---------- Excel / CSV Exports (Arabic UTF-8 BOM) ----------
  function exportCsv(filename, headers, rows) {
    const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = '\uFEFF' + [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = filename;
    a.click();
    showToast(`تم تصدير ${filename}`);
  }

  // ---------- Live Kiosk Mode ----------
  function openKioskMode() {
    const overlay = document.getElementById('kioskOverlay');
    overlay?.classList.remove('hidden');
    try { overlay?.requestFullscreen?.().catch(() => {}); } catch {}
    renderKioskBoard();
    clearInterval(kioskClockTimer);
    const tick = () => {
      const el = document.getElementById('kioskClock');
      if (el) el.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
    };
    tick();
    kioskClockTimer = setInterval(tick, 1000);
  }

  function closeKioskMode() {
    document.getElementById('kioskOverlay')?.classList.add('hidden');
    clearInterval(kioskClockTimer);
    try { if (document.fullscreenElement) document.exitFullscreen?.(); } catch {}
  }

  function renderKioskBoard() {
    const board = document.getElementById('kioskBoard');
    if (!board) return;
    const cols = [
      { key: 'جديد', label: 'طلبات جديدة' },
      { key: 'في الطريق', label: 'في الطريق' },
      { key: 'قيد التنفيذ', label: 'قيد الغسيل' },
      { key: 'مكتمل', label: 'مكتملة مؤخراً' }
    ];
    board.innerHTML = cols
      .map((c) => {
        const items = bookings.filter((b) => (b.status || 'جديد') === c.key).slice(0, 8);
        return `
          <div class="kiosk-col">
            <div class="kiosk-col-title"><span>${c.label}</span><span class="num">${items.length}</span></div>
            ${items.map((b) => `<div class="kiosk-card"><strong>${escapeHtml(b.plateNumber || '—')}</strong><span style="font-size:0.8rem;color:var(--text-secondary);">${escapeHtml(b.location || '')}</span><span style="font-size:0.74rem;color:var(--gold-bright);">${escapeHtml(b.assignedWorkerName || b.packageName || '')}</span></div>`).join('')}
          </div>`;
      })
      .join('');
  }

  // ---------- Smart Rule-Based Floating Chatbot ----------
  function initChatbot() {
    const panel = document.getElementById('chatbotPanel');
    const msgs = document.getElementById('chatbotMessages');
    const addMsg = (text, who) => {
      const div = document.createElement('div');
      div.className = `bot-msg ${who}`;
      div.textContent = text;
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    };
    addMsg(
      isAr()
        ? 'مرحباً بك في السهم الفضي! اسألني عن الأسعار (60–350 درهم)، خصم الأساطيل، الاشتراكات الشهرية، أو الدفع عبر Mbank.'
        : 'Welcome to Al Sahm Al Fedi! Ask me about packages (60–350 AED), fleet discounts, monthly plans, or Mbank payments.',
      'bot'
    );

    const answer = (q) => {
      const lower = q.toLowerCase();
      if (lower === 'prices' || lower.includes('سعر') || lower.includes('باقات') || lower.includes('price')) {
        addMsg(state.corePackages.map((p) => `• ${isAr() ? p.titleAr : p.titleEn}: ${p.price} AED`).join('\n'), 'bot');
      } else if (lower === 'calc' || lower.includes('أسطول') || lower.includes('خصم') || lower.includes('fleet')) {
        addMsg(isAr() ? 'خصم الأساطيل يُطبق تلقائياً:\n• سيارتان = خصم 10%\n• 3 سيارات فأكثر = خصم 15%\nوكوبونات متاحة: DUBAI10 و VIP20' : 'Auto Fleet Discount:\n• 2 cars = 10% OFF\n• 3+ cars = 15% OFF\nCoupons: DUBAI10, VIP20', 'bot');
      } else if (lower === 'subs' || lower.includes('اشتراك') || lower.includes('شهر') || lower.includes('sub')) {
        addMsg(isAr() ? 'لدينا اشتراك 4 غسلات شهرياً (200 درهم صالون) و8 غسلات شهرياً (440 درهم VIP/SUV) برصيد محفوظ في حسابك!' : 'Monthly plans: 4 washes (200 AED Sedan) & 8 washes (440 AED VIP/SUV) credited to your account wallet.', 'bot');
      } else if (lower === 'pay' || lower.includes('دفع') || lower.includes('mbank') || lower.includes('بنك')) {
        addMsg(isAr() ? `الدفع متاح كاش، أو تحويل لبنك المارية المحلي (Mbank) على الآيبان: ${state.mbankIban}، أو خصم من رصيد الباقة.` : `Pay by Cash, Mbank transfer (IBAN: ${state.mbankIban}), or Monthly Wallet Credit.`, 'bot');
      } else {
        addMsg(isAr() ? `يسعدنا خدمتك فوراً! اضغط زر «احجز الآن» أو تواصل على واتساب: ${state.displayPhone}` : `We are ready to assist! Tap Book Now or WhatsApp us at ${state.displayPhone}.`, 'bot');
      }
    };

    document.getElementById('toggleChatbotBtn')?.addEventListener('click', () => panel?.classList.toggle('hidden'));
    document.getElementById('closeChatbotBtn')?.addEventListener('click', () => panel?.classList.add('hidden'));
    document.getElementById('chatbotQuickBtns')?.querySelectorAll('button').forEach((btn) =>
      btn.addEventListener('click', () => {
        addMsg(btn.textContent, 'user');
        answer(btn.getAttribute('data-bot-q'));
      })
    );
    document.getElementById('chatbotForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('chatbotInput');
      const v = inp?.value.trim();
      if (!v) return;
      addMsg(v, 'user');
      inp.value = '';
      answer(v);
    });
  }

  // ---------- Live Driver Presence Monitoring (Super Admin Only — 3 Strict Colors) ----------
  const ACTIVE_ORDER_STATUSES = ['في الطريق', 'وصلت للموقع', 'قيد التنفيذ'];
  const DRIVER_ONLINE_WINDOW_MS = 2 * 60 * 1000;

  async function resolveWorkerDocId(user) {
    if (!db || !user?.email) return null;
    if (workerDocIdCache) return workerDocIdCache;
    const email = user.email.toLowerCase();
    const cached = workers.find((w) => (w.email || '').toLowerCase() === email);
    if (cached?.id) {
      workerDocIdCache = cached.id;
      return cached.id;
    }
    try {
      const snap = await getDocs(collection(db, 'workers'));
      const hit = snap.docs.find((d) => (d.data().email || '').toLowerCase() === email);
      if (hit) {
        workerDocIdCache = hit.id;
        return hit.id;
      }
    } catch {}
    return null;
  }

  async function markWorkerPresence(isOnline) {
    if (!db || !currentUser || userRole !== 'worker') return;
    try {
      const docId = await resolveWorkerDocId(currentUser);
      if (!docId) return;
      await updateDoc(doc(db, 'workers', docId), {
        isOnline: Boolean(isOnline),
        lastSeen: serverTimestamp()
      });
    } catch {}
  }

  function startWorkerHeartbeat() {
    if (!currentUser || userRole !== 'worker') return;
    if (workerHeartbeatTimer) return;
    markWorkerPresence(true);
    workerHeartbeatTimer = setInterval(() => {
      if (currentView === 'worker' && currentUser && userRole === 'worker') {
        markWorkerPresence(true);
      }
    }, 60 * 1000);
  }

  function stopWorkerHeartbeat(sendOffline = true) {
    if (workerHeartbeatTimer) {
      clearInterval(workerHeartbeatTimer);
      workerHeartbeatTimer = null;
    }
    if (sendOffline && currentUser && userRole === 'worker') {
      markWorkerPresence(false);
    }
  }

  function stopDriversRefreshTimer() {
    if (driversRefreshTimer) {
      clearInterval(driversRefreshTimer);
      driversRefreshTimer = null;
    }
  }

  function startDriversRefreshTimer() {
    stopDriversRefreshTimer();
    if (userRole !== 'super_admin') return;
    driversRefreshTimer = setInterval(() => {
      if (currentView === 'dashboard' && userRole === 'super_admin') {
        renderLiveDriversMonitor();
      }
    }, 30 * 1000);
  }

  function parsePresenceMs(ts) {
    if (!ts) return 0;
    if (typeof ts.toMillis === 'function') return ts.toMillis();
    if (typeof ts.seconds === 'number') return ts.seconds * 1000;
    if (typeof ts === 'number') return ts;
    const parsed = Date.parse(String(ts));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function formatRelativeLastSeen(ms) {
    if (!ms) return isAr() ? 'لم يسجل دخول بعد' : 'Never active';
    const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (diffSec < 60) return isAr() ? 'الآن' : 'Just now';
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return isAr() ? `منذ ${mins} د` : `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return isAr() ? `منذ ${hrs} س` : `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return isAr() ? `منذ ${days} يوم` : `${days}d ago`;
  }

  function renderLiveDriversMonitor() {
    const card = document.getElementById('liveDriversCard');
    if (!card) return;
    if (userRole !== 'super_admin') {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');

    const onlineCountEl = document.getElementById('drvCountOnline');
    const busyCountEl = document.getElementById('drvCountBusy');
    const offlineCountEl = document.getElementById('drvCountOffline');
    const listEl = document.getElementById('liveDriversList');
    if (!listEl) return;

    if (!workers.length) {
      if (onlineCountEl) onlineCountEl.textContent = '0';
      if (busyCountEl) busyCountEl.textContent = '0';
      if (offlineCountEl) offlineCountEl.textContent = '0';
      listEl.innerHTML = `<div class="offers-empty">${isAr() ? 'لا يوجد سائقون مسجلون حالياً.' : 'No registered drivers yet.'}</div>`;
      return;
    }

    const now = Date.now();
    let onlineCount = 0;
    let busyCount = 0;
    let offlineCount = 0;

    const rows = workers.map((w) => {
      const wEmail = (w.email || '').toLowerCase();
      const lastMs = parsePresenceMs(w.lastSeen);
      const isRecent = lastMs > 0 && (now - lastMs) < DRIVER_ONLINE_WINDOW_MS;
      const isOnlineFlag = w.isOnline !== false;
      const activeOrder = bookings.find(
        (b) => (b.assignedWorkerEmail || '').toLowerCase() === wEmail && ACTIVE_ORDER_STATUSES.includes(b.status)
      );

      let statusKey = 'offline';
      let statusLabel = isAr() ? 'مغلق' : 'Offline';
      if (isOnlineFlag && isRecent) {
        if (activeOrder) {
          statusKey = 'busy';
          statusLabel = isAr() ? 'مشغول بطلب' : 'Busy';
          busyCount++;
        } else {
          statusKey = 'online';
          statusLabel = isAr() ? 'متصل / متاح' : 'Online';
          onlineCount++;
        }
      } else {
        offlineCount++;
      }

      const rawPhone = sanitizePhone(w.phone || '');
      const waPhone = normalizeCustomerWa(w.phone || '');
      const activeOrderHtml = statusKey === 'busy' && activeOrder
        ? `<div class="driver-active-order">${isAr() ? 'طلب نشط:' : 'Active:'} <strong>${escapeHtml(activeOrder.plateNumber || '—')}</strong> · ${escapeHtml(activeOrder.location || '')} · ${escapeHtml(isAr() ? (TRACK_STAGE_LABELS_AR[activeOrder.status] || activeOrder.status) : (STAGE_LABELS_EN[activeOrder.status] || activeOrder.status))}</div>`
        : '';

      return {
        orderRank: statusKey === 'online' ? 0 : statusKey === 'busy' ? 1 : 2,
        html: `
          <div class="driver-live-row is-${statusKey}">
            <div class="driver-live-info">
              <div class="driver-live-name-row">
                <span class="drv-pill ${statusKey}"><span class="driver-sum-dot dot-${statusKey}"></span>${escapeHtml(statusLabel)}</span>
                <strong class="driver-live-name">${escapeHtml(w.name || wEmail)}</strong>
              </div>
              <div class="driver-live-meta">
                <span class="ltr">${escapeHtml(w.email || '')}</span>
                ${w.area ? `<span>· ${escapeHtml(w.area)}</span>` : ''}
                <span>· ${isAr() ? 'آخر ظهور:' : 'Last seen:'} ${escapeHtml(formatRelativeLastSeen(lastMs))}</span>
              </div>
              ${activeOrderHtml}
            </div>
            <div class="driver-live-actions">
              ${rawPhone ? `<a class="btn btn-silver-outline btn-sm" href="tel:+${escapeHtml(rawPhone)}">${isAr() ? 'اتصال' : 'Call'}</a>` : ''}
              ${waPhone ? `<a class="btn btn-wa btn-sm" href="https://wa.me/${escapeHtml(waPhone)}" target="_blank" rel="noopener noreferrer">${isAr() ? 'واتساب' : 'WhatsApp'}</a>` : ''}
            </div>
          </div>`
      };
    });

    rows.sort((a, b) => a.orderRank - b.orderRank);
    if (onlineCountEl) onlineCountEl.textContent = String(onlineCount);
    if (busyCountEl) busyCountEl.textContent = String(busyCount);
    if (offlineCountEl) offlineCountEl.textContent = String(offlineCount);
    listEl.innerHTML = rows.map((r) => r.html).join('');
  }

  // ---------- Unified Red Logout & Guest Mode ----------
  async function performSignOut(stayGuest = false) {
    if (currentUser && userRole === 'worker') {
      await markWorkerPresence(false);
    }
    stopWorkerHeartbeat(false);
    stopDriversRefreshTimer();
    stopAuthedSubscriptions();
    workerDocIdCache = null;
    if (liveEditMode) setLiveEditMode(false);
    sessionStorage.setItem(WELCOME_SEEN_KEY, '1');
    if (stayGuest) sessionStorage.setItem(GUEST_MODE_KEY, '1');
    else sessionStorage.removeItem(GUEST_MODE_KEY);

    if (auth && auth.currentUser) {
      try { await signOut(auth); } catch {}
    }

    currentUser = null;
    userRole = 'guest';
    activeSubAdminPerms = new Set();
    bookings = [];
    workers = [];
    expenses = [];
    wallets = [];
    cachedProfile = { displayName: '', phone: '' };

    document.getElementById('liveEditBar')?.classList.add('hidden');
    document.getElementById('dashOpenLiveEditBtn')?.classList.add('hidden');
    document.getElementById('liveDriversCard')?.classList.add('hidden');
    document.getElementById('profileModal')?.classList.add('hidden');
    document.getElementById('headerAvatarMenu')?.classList.add('hidden');
    document.getElementById('headerAvatarBtn')?.setAttribute('aria-expanded', 'false');
    document.getElementById('welcomeModal')?.classList.add('hidden');

    updateHeaderAvatar();
    switchView('main', 'hero');
    showToast(stayGuest
      ? (isAr() ? 'أنت تتصفح الموقع الآن كزائر' : 'Continuing as guest')
      : (isAr() ? 'تم تسجيل الخروج بنجاح' : 'Signed out successfully'));
  }

  // ---------- View Switching ----------
  function switchView(viewName, scrollTargetId) {
    const prevView = currentView;
    currentView = viewName;
    if (prevView === 'worker' && viewName !== 'worker') {
      stopWorkerHeartbeat(true);
    }
    if (prevView === 'dashboard' && viewName !== 'dashboard') {
      stopDriversRefreshTimer();
    }

    document.body.classList.toggle('battery-saver-mode', viewName === 'worker');
    document.getElementById('mainView')?.classList.toggle('hidden', viewName !== 'main');
    document.getElementById('accountView')?.classList.toggle('hidden', viewName !== 'account');
    document.getElementById('workerView')?.classList.toggle('hidden', viewName !== 'worker');
    document.getElementById('dashboardView')?.classList.toggle('hidden', viewName !== 'dashboard');

    if (viewName === 'main') {
      if (scrollTargetId && scrollTargetId !== 'hero') {
        requestAnimationFrame(() => document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth' }));
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    } else if (viewName === 'account') {
      window.scrollTo({ top: 0 });
      renderCustomerAccount();
    } else if (viewName === 'worker') {
      window.scrollTo({ top: 0 });
      renderWorkerDashboard();
      if (currentUser && userRole === 'worker') startWorkerHeartbeat();
    } else if (viewName === 'dashboard') {
      window.scrollTo({ top: 0 });
      syncAdminGate();
    }
    document.getElementById('mobileDrawer')?.classList.remove('open');
    document.getElementById('drawerBackdrop')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  function syncAdminGate() {
    const loadEl = document.getElementById('adminAuthLoading');
    const loginEl = document.getElementById('adminLoginSection');
    const contentEl = document.getElementById('adminDashboardContent');
    const drvCard = document.getElementById('liveDriversCard');
    if (!authResolved && auth) {
      loadEl?.classList.remove('hidden');
      loginEl?.classList.add('hidden');
      contentEl?.classList.add('hidden');
      drvCard?.classList.add('hidden');
      return;
    }
    loadEl?.classList.add('hidden');
    if (!currentUser || !isAnyAdmin()) {
      loginEl?.classList.remove('hidden');
      contentEl?.classList.add('hidden');
      drvCard?.classList.add('hidden');
      stopDriversRefreshTimer();
      return;
    }
    loginEl?.classList.add('hidden');
    contentEl?.classList.remove('hidden');
    document.getElementById('adminUserEmail').textContent = userRole === 'super_admin'
      ? `${currentUser.email} (المالك الأعلى)`
      : `${currentUser.email} (مشرف مساعد)`;
    document.getElementById('dashOpenLiveEditBtn')?.classList.toggle('hidden', userRole !== 'super_admin');
    document.getElementById('liveEditBar')?.classList.toggle('hidden', userRole !== 'super_admin');
    if (userRole === 'super_admin') {
      drvCard?.classList.remove('hidden');
      renderLiveDriversMonitor();
      startDriversRefreshTimer();
      if (isStrictSuperAdmin() && !diagnosticsLoaded) loadDiagnosticsReport();
    } else {
      drvCard?.classList.add('hidden');
      stopDriversRefreshTimer();
    }
    setAdminTab(activeAdminTab);
  }

  // ---------- Firestore Real-Time Listeners ----------
  function subscribeAllData() {
    if (!db) return;

    // Public site settings listener
    onSnapshot(doc(db, 'settings', 'site'), (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      if (d.whatsappNumber) state.whatsappNumber = sanitizePhone(d.whatsappNumber);
      if (d.mbankIban) state.mbankIban = d.mbankIban;
      if (d.loyaltyTarget) state.loyaltyTarget = Math.max(2, Math.min(20, Number(d.loyaltyTarget) || 5));
      if (d.weatherAlert) state.weatherAlert = { ...state.weatherAlert, ...d.weatherAlert };
      if (d.emailJs) state.emailJs = { ...state.emailJs, ...d.emailJs };
      if (Array.isArray(d.dubaiZones) && d.dubaiZones.length) state.dubaiZones = d.dubaiZones;
      if (Array.isArray(d.subAdmins)) state.subAdmins = d.subAdmins;
      if (Array.isArray(d.corePackages) && d.corePackages.length === 6) {
        const defaultDurMap = Object.fromEntries(DEFAULT_STATE.corePackages.map((p) => [p.id, p.durationMin || 45]));
        state.corePackages = d.corePackages.map((pkg) => ({ ...pkg, durationMin: Number(pkg.durationMin) || defaultDurMap[pkg.id] || 45 }));
      }
      if (Array.isArray(d.offers)) state.offers = d.offers;
      if (Array.isArray(d.coupons)) state.coupons = d.coupons;
      if (d.contentOverrides && typeof d.contentOverrides === 'object') {
        state.contentOverrides = {
          ar: { ...(d.contentOverrides.ar || {}) },
          en: { ...(d.contentOverrides.en || {}) }
        };
      }
      saveState();
      if (!liveEditMode) {
        applyContentOverrides();
      }
      renderWeatherBanner();
      renderDubaiZones();
      renderCorePackages();
      renderOffersSection();
      populateBookingPackageOptions();
      renderActiveCouponChips();
      updateBookingSummary();
      syncContactLinks();
      if (currentView === 'dashboard') renderAdminActiveTab();
      if (currentUser && currentUser.email.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase()) {
        resolveUserRole(currentUser).then((nextRole) => {
          if (nextRole !== userRole) {
            userRole = nextRole;
            if (currentView === 'dashboard') syncAdminGate();
          }
        });
      }
    }, () => {});
  }

  function startAuthedSubscriptions() {
    stopAuthedSubscriptions();
    if (!db || !currentUser) return;

    bookingsUnsub = onSnapshot(collection(db, 'bookings'), (snap) => {
      const next = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      next.sort((a, b) => (Date.parse(b.bookingTime || '') || 0) - (Date.parse(a.bookingTime || '') || 0));

      if (initialBookingsLoaded && isAnyAdmin()) {
        const fresh = next.filter((b) => !knownBookingIds.has(b.id));
        if (fresh.length) {
          playNewOrderChime();
          showToast(`حجز جديد: ${fresh[0].customerName} (${fresh[0].location})`);
          if (Notification.permission === 'granted' && navigator.serviceWorker?.controller) {
            navigator.serviceWorker.controller.postMessage({
              type: 'SHOW_NOTIFICATION',
              title: 'السهم الفضي — حجز جديد!',
              body: `${fresh[0].customerName} · ${fresh[0].location} · ${fresh[0].totalAmount || 0} AED`,
              url: './#admin'
            });
          }
        }
      }
      knownBookingIds = new Set(next.map((b) => b.id));
      initialBookingsLoaded = true;
      bookings = next;

      const syncEl = document.getElementById('bookingsSyncStatus');
      if (syncEl) syncEl.textContent = isAr() ? `إجمالي الطلبات: ${bookings.length}` : `Total Orders: ${bookings.length}`;

      if (currentView === 'dashboard' && activeAdminTab === 'bookings') renderAdminBookings();
      if (currentView === 'dashboard' && activeAdminTab === 'accounting') renderAdminAccounting();
      if (currentView === 'dashboard' && activeAdminTab === 'bi') renderAdminBi();
      if (currentView === 'dashboard' && activeAdminTab === 'workers') renderAdminWorkers();
      if (currentView === 'dashboard' && userRole === 'super_admin') renderLiveDriversMonitor();
      if (currentView === 'worker') renderWorkerDashboard();
      if (currentView === 'account') renderCustomerAccount();
      if (!document.getElementById('kioskOverlay')?.classList.contains('hidden')) renderKioskBoard();
    }, () => {});

    if (isAnyAdmin()) {
      if (hasAdminPerm('workers') || hasAdminPerm('bookings') || hasAdminPerm('accounting')) {
        workersUnsub = onSnapshot(collection(db, 'workers'), (snap) => {
          workers = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          // Keep staff_roles synced for existing workers so secret notes stay accessible to workers only
          if (userRole === 'super_admin') {
            workers.forEach((w) => {
              const em = (w.email || '').toLowerCase();
              if (em) setDoc(doc(db, 'staff_roles', em), { email: em, role: 'worker' }, { merge: true }).catch(() => {});
            });
          }
          if (currentView === 'dashboard' && activeAdminTab === 'workers') renderAdminWorkers();
          if (currentView === 'dashboard' && activeAdminTab === 'bookings') renderAdminBookings();
          if (currentView === 'dashboard' && activeAdminTab === 'accounting') renderAdminAccounting();
          if (currentView === 'dashboard' && userRole === 'super_admin') renderLiveDriversMonitor();
        }, () => {});
      }

      if (hasAdminPerm('accounting')) {
        expensesUnsub = onSnapshot(collection(db, 'expenses'), (snap) => {
          expenses = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (currentView === 'dashboard' && activeAdminTab === 'accounting') renderAdminAccounting();
        }, () => {});
      }

      if (hasAdminPerm('subs')) {
        walletsUnsub = onSnapshot(collection(db, 'wallets'), (snap) => {
          wallets = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (currentView === 'dashboard' && activeAdminTab === 'subs') renderAdminSubsAndCoupons();
        }, () => {});
      }
    }

    if (isAnyAdmin() || userRole === 'worker') {
      customerNotesUnsub = onSnapshot(collection(db, 'customer_notes'), (snap) => {
        const nextMap = {};
        snap.docs.forEach((d) => {
          nextMap[d.id] = d.data()?.note || '';
        });
        customerNotesMap = nextMap;
        if (currentView === 'dashboard' && activeAdminTab === 'bookings') renderAdminBookings();
        if (currentView === 'worker') renderWorkerDashboard();
      }, () => {});
    }
  }

  function stopAuthedSubscriptions() {
    [bookingsUnsub, workersUnsub, expensesUnsub, walletsUnsub, customerNotesUnsub].forEach((fn) => { if (typeof fn === 'function') fn(); });
    bookingsUnsub = workersUnsub = expensesUnsub = walletsUnsub = customerNotesUnsub = null;
    customerNotesMap = {};
  }

  async function resolveUserRole(user) {
    activeSubAdminPerms = new Set();
    if (!user) return 'guest';
    const email = (user.email || '').toLowerCase();
    if (email === SUPER_ADMIN_EMAIL.toLowerCase()) {
      Object.keys(PERM_LABELS).forEach((p) => activeSubAdminPerms.add(p));
      return 'super_admin';
    }
    const sa = (state.subAdmins || []).find((x) => (x.email || '').toLowerCase() === email);
    if (sa && isSubAdminActive(sa)) {
      (sa.permissions || []).forEach((p) => activeSubAdminPerms.add(p));
      return 'sub_admin';
    }
    if (db) {
      try {
        const wSnap = await getDocs(collection(db, 'workers'));
        const isWorker = wSnap.docs.some((d) => (d.data().email || '').toLowerCase() === email);
        if (isWorker) return 'worker';
      } catch {}
    }
    return 'customer';
  }

  // ---------- v10 Helpers: Stepper, Avatar Menu, Live Edit CMS, Strict Auth ----------
  function setBookingStep(step) {
    const target = Math.max(1, Math.min(3, Number(step) || 1));
    currentBookingStep = target;
    document.querySelectorAll('[data-step-btn]').forEach((btn) => {
      const n = Number(btn.getAttribute('data-step-btn'));
      btn.classList.toggle('active', n === target);
      btn.classList.toggle('done', n < target);
    });
    document.querySelectorAll('[data-step-panel]').forEach((panel) => {
      const n = Number(panel.getAttribute('data-step-panel'));
      panel.classList.toggle('hidden', n !== target);
      panel.classList.toggle('active', n === target);
    });
    updateBookingSummary();
  }

  function applyContentOverrides() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      const val = t(k);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = val;
      } else if (el.querySelector('svg')) {
        const span = el.querySelector('span');
        if (span) span.textContent = val;
      } else if (k === 'ios_steps') {
        el.innerHTML = escapeHtml(val).replace(/\n/g, '<br/>');
      } else {
        el.textContent = val;
      }
    });
  }

  function getSavedAvatars() {
    try { return JSON.parse(localStorage.getItem(AVATARS_KEY) || '{}'); } catch { return {}; }
  }

  function getKnownEmails() {
    try { return new Set(JSON.parse(localStorage.getItem(KNOWN_EMAILS_KEY) || '[]')); } catch { return new Set(); }
  }

  function recordKnownEmail(email) {
    const em = String(email || '').trim().toLowerCase();
    if (!em) return;
    const set = getKnownEmails();
    set.add(em);
    try { localStorage.setItem(KNOWN_EMAILS_KEY, JSON.stringify([...set])); } catch {}
  }

  function getActiveAvatarSrc() {
    const key = currentUser?.uid || (currentUser?.email || '').toLowerCase() || 'guest';
    if (savedAvatarCache[key]) return savedAvatarCache[key];
    const map = getSavedAvatars();
    if (map[key]) return map[key];
    if (currentUser?.photoURL) return currentUser.photoURL;
    return '';
  }

  function getRoleBadgeText() {
    if (userRole === 'super_admin') return isAr() ? 'المشرف الأعلى' : 'Super Admin';
    if (userRole === 'sub_admin') return isAr() ? 'مشرف مساعد' : 'Sub-Admin';
    if (userRole === 'worker') return isAr() ? 'عامل ميداني' : 'Field Driver';
    return isAr() ? 'عميل' : 'Customer';
  }

  function updateHeaderAvatar() {
    const loginBtn = document.getElementById('headerLoginBtn');
    const avatarWrap = document.getElementById('headerAvatarWrap');
    const img = document.getElementById('headerAvatarImg');
    const initEl = document.getElementById('headerAvatarInitial');
    const iconEl = document.getElementById('headerAvatarIcon');
    const ddName = document.getElementById('ddUserName');
    const ddEmail = document.getElementById('ddUserEmail');
    const ddRoleBadge = document.getElementById('ddRoleBadge');
    const ddWorkerBtn = document.getElementById('ddWorkerTasksBtn');
    const ddAdminBtn = document.getElementById('ddAdminDashBtn');
    const ddAdminLabel = document.getElementById('ddAdminDashLabel');

    const isAuthed = Boolean(currentUser && !sessionStorage.getItem(GUEST_MODE_KEY));
    loginBtn?.classList.toggle('hidden', isAuthed);
    avatarWrap?.classList.toggle('hidden', !isAuthed);

    if (!isAuthed) {
      document.getElementById('headerAvatarMenu')?.classList.add('hidden');
      document.getElementById('headerAvatarBtn')?.setAttribute('aria-expanded', 'false');
      return;
    }

    const displayName = (cachedProfile.displayName || currentUser.displayName || (currentUser.email || '').split('@')[0] || (isAr() ? 'عضو السهم الفضي' : 'Member')).trim();
    const avatarSrc = getActiveAvatarSrc();

    if (img && initEl && iconEl) {
      if (avatarSrc) {
        img.src = avatarSrc;
        img.classList.remove('hidden');
        initEl.classList.add('hidden');
        iconEl.classList.add('hidden');
      } else {
        const ch = (displayName || currentUser.email || 'U').trim().charAt(0).toUpperCase();
        initEl.textContent = ch;
        initEl.classList.remove('hidden');
        img.classList.add('hidden');
        iconEl.classList.add('hidden');
      }
    }

    if (ddName) ddName.textContent = displayName;
    if (ddEmail) ddEmail.textContent = currentUser.email || '';
    if (ddRoleBadge) {
      ddRoleBadge.textContent = getRoleBadgeText();
      ddRoleBadge.setAttribute('data-role', userRole);
    }
    ddWorkerBtn?.classList.toggle('hidden', userRole !== 'worker' && userRole !== 'super_admin');
    const showAdmin = isAnyAdmin();
    ddAdminBtn?.classList.toggle('hidden', !showAdmin);
    if (ddAdminLabel) {
      ddAdminLabel.textContent = userRole === 'super_admin'
        ? (isAr() ? 'لوحة الإدارة العليا' : 'Super Admin Panel')
        : (isAr() ? 'لوحة المشرف المساعد' : 'Sub-Admin Panel');
    }
  }

  function syncProfileModalAvatar() {
    const img = document.getElementById('profileAvatarImg');
    const initEl = document.getElementById('profileAvatarInitial');
    const src = getActiveAvatarSrc();
    const displayName = cachedProfile.displayName || currentUser?.displayName || currentUser?.email || 'U';
    if (img && initEl) {
      if (src) {
        img.src = src;
        img.classList.remove('hidden');
        initEl.classList.add('hidden');
      } else {
        initEl.textContent = String(displayName).trim().charAt(0).toUpperCase() || 'U';
        initEl.classList.remove('hidden');
        img.classList.add('hidden');
      }
    }
  }

  function openProfileModal() {
    if (!currentUser) {
      document.getElementById('welcomeModal')?.classList.remove('hidden');
      return;
    }
    const nameInp = document.getElementById('profName');
    const phoneInp = document.getElementById('profPhone');
    const emailInp = document.getElementById('profEmail');
    const roleDesc = document.getElementById('profileRoleDesc');
    const errEl = document.getElementById('profileEditError');
    const passInp = document.getElementById('profNewPass');

    if (nameInp) nameInp.value = cachedProfile.displayName || currentUser.displayName || '';
    if (phoneInp) phoneInp.value = cachedProfile.phone || '';
    if (emailInp) emailInp.value = currentUser.email || '';
    if (roleDesc) roleDesc.textContent = `${getRoleBadgeText()} · ${isAr() ? 'تعديل بياناتك الشخصية وحفظها في حسابك.' : 'Update your profile details.'}`;
    if (passInp) passInp.value = '';
    errEl?.classList.add('hidden');
    syncProfileModalAvatar();
    document.getElementById('profileModal')?.classList.remove('hidden');
  }

  function applyLiveEditAttributes(enable) {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (el.closest('#liveEditBar') || el.closest('#adminDashboardView') || el.closest('.modal-backdrop')) return;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return;
      const target = el.querySelector('span') && el.querySelector('svg') ? el.querySelector('span') : el;
      if (enable) {
        target.setAttribute('contenteditable', 'true');
        target.setAttribute('data-live-editable', 'true');
      } else {
        target.removeAttribute('contenteditable');
        target.removeAttribute('data-live-editable');
      }
    });
    document.querySelectorAll('[data-live-pkg-id]').forEach((el) => {
      if (enable) {
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('data-live-editable', 'true');
      } else {
        el.removeAttribute('contenteditable');
        el.removeAttribute('data-live-editable');
      }
    });
  }

  function setLiveEditMode(enable) {
    if (userRole !== 'super_admin') return;
    liveEditMode = Boolean(enable);
    document.body.classList.toggle('live-edit-mode', liveEditMode);
    document.getElementById('toggleLiveEditBtn')?.classList.toggle('hidden', liveEditMode);
    document.getElementById('saveLiveEditBtn')?.classList.toggle('hidden', !liveEditMode);
    document.getElementById('cancelLiveEditBtn')?.classList.toggle('hidden', !liveEditMode);
    const lbl = document.getElementById('liveEditStatusLabel');
    if (lbl) {
      lbl.textContent = liveEditMode
        ? (isAr() ? 'وضع التعديل المباشر نشط — اضغط على أي نص أو سعر للتعديل ثم احفظ' : 'Live Edit ON — Click any text or price to edit, then Save')
        : (isAr() ? 'وضع المشرف الأعلى — تعديل الموقع مباشرة' : 'Super Admin — Live Edit Mode');
    }
    applyLiveEditAttributes(liveEditMode);
  }

  async function saveLiveEditChanges() {
    if (userRole !== 'super_admin') return;
    if (!state.contentOverrides) state.contentOverrides = { ar: {}, en: {} };
    if (!state.contentOverrides[currentLang]) state.contentOverrides[currentLang] = {};

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (el.closest('#liveEditBar') || el.closest('#adminDashboardView') || el.closest('.modal-backdrop')) return;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return;
      const target = el.querySelector('span') && el.querySelector('svg') ? el.querySelector('span') : el;
      const k = el.getAttribute('data-i18n');
      const val = (target.textContent || '').trim();
      if (k && val && val !== ((I18N[currentLang] && I18N[currentLang][k]) || '')) {
        state.contentOverrides[currentLang][k] = val;
      }
    });

    document.querySelectorAll('[data-live-pkg-id]').forEach((el) => {
      const id = el.getAttribute('data-live-pkg-id');
      const field = el.getAttribute('data-live-pkg-field');
      const pkg = state.corePackages.find((p) => p.id === id);
      if (!pkg || !field) return;
      const txt = (el.textContent || '').trim();
      if (field === 'price' || field === 'durationMin') {
        const num = Number(txt.replace(/[^\d.]/g, ''));
        if (num > 0) pkg[field] = num;
      } else if (txt) {
        pkg[field] = txt;
      }
    });

    saveState();
    await syncSiteSettingsToCloud();
    setLiveEditMode(false);
    renderCorePackages();
    populateBookingPackageOptions();
    updateBookingSummary();
    showToast(isAr() ? 'تم حفظ ونشر كافة التعديلات مباشرة لكل الزوار!' : 'All live edits published to visitors!');
  }

  function togglePasswordField(inputId, btnId) {
    const inp = document.getElementById(inputId);
    const btn = document.getElementById(btnId);
    if (!inp) return;
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    const use = btn?.querySelector('use');
    if (use) use.setAttribute('href', show ? '#icEyeOff' : '#icEye');
  }

  async function loadCloudAvatarForUser(user) {
    if (!db || !user?.uid) return;
    try {
      const snap = await getDoc(doc(db, 'profiles', user.uid));
      if (snap.exists()) {
        const d = snap.data() || {};
        if (d.displayName) cachedProfile.displayName = d.displayName;
        if (d.phone) cachedProfile.phone = d.phone;
        if (d.avatarDataUrl) {
          savedAvatarCache[user.uid] = d.avatarDataUrl;
          const map = getSavedAvatars();
          map[user.uid] = d.avatarDataUrl;
          try { localStorage.setItem(AVATARS_KEY, JSON.stringify(map)); } catch {}
        }
        updateHeaderAvatar();
        syncProfileModalAvatar();
      }
    } catch {}
  }

  function initAuth() {
    if (!auth) {
      authResolved = true;
      updateHeaderAvatar();
      return;
    }
    onAuthStateChanged(auth, async (user) => {
      authResolved = true;
      currentUser = user || null;
      cachedProfile = {
        displayName: user?.displayName || '',
        phone: ''
      };
      workerDocIdCache = null;

      if (currentUser?.email) {
        sessionStorage.removeItem(GUEST_MODE_KEY);
        recordKnownEmail(currentUser.email);
      }
      userRole = await resolveUserRole(currentUser);

      // Show Super Admin Live Edit Bar ONLY for ebrahemahmed815@gmail.com
      const isSuper = userRole === 'super_admin';
      document.getElementById('liveEditBar')?.classList.toggle('hidden', !isSuper);
      document.getElementById('dashOpenLiveEditBtn')?.classList.toggle('hidden', !isSuper);
      if (!isSuper && liveEditMode) setLiveEditMode(false);

      updateHeaderAvatar();
      if (currentUser) {
        document.getElementById('welcomeModal')?.classList.add('hidden');
        loadCloudAvatarForUser(currentUser);
        startAuthedSubscriptions();
        if (userRole === 'worker' && currentView === 'worker') startWorkerHeartbeat();
      } else {
        stopWorkerHeartbeat(false);
        stopDriversRefreshTimer();
        stopAuthedSubscriptions();
        bookings = [];
        workers = [];
        document.getElementById('liveDriversCard')?.classList.add('hidden');
        // Show welcome modal ONLY after auth resolves and user is a guest who hasn't dismissed it
        const params = new URLSearchParams(location.search);
        const isDirectRoute = params.has('track') || ['#admin', '#worker', '#account'].includes(location.hash);
        if (!isDirectRoute && !sessionStorage.getItem(WELCOME_SEEN_KEY)) {
          document.getElementById('welcomeModal')?.classList.remove('hidden');
        }
      }
      if (currentView === 'dashboard') syncAdminGate();
      if (currentView === 'worker') renderWorkerDashboard();
      if (currentView === 'account') renderCustomerAccount();
    });
  }

  // ---------- Event Binding ----------
  function bindEvents() {
    // Navigation
    document.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const target = el.getAttribute('data-go');
        if (target === 'portal') {
          if (isAnyAdmin()) switchView('dashboard');
          else if (userRole === 'worker') switchView('worker');
          else if (currentUser) switchView('account');
          else document.getElementById('welcomeModal')?.classList.remove('hidden');
          return;
        }
        if (['dashboard', 'worker', 'account'].includes(target)) switchView(target);
        else switchView('main', target);
      });
    });

    // Language toggle
    document.getElementById('langToggleBtn')?.addEventListener('click', () => applyLanguage(isAr() ? 'en' : 'ar'));
    document.getElementById('drawerLangBtn')?.addEventListener('click', () => applyLanguage(isAr() ? 'en' : 'ar'));

    // Mobile drawer
    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
      document.getElementById('mobileDrawer')?.classList.add('open');
      document.getElementById('drawerBackdrop')?.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
    const closeDrawer = () => {
      document.getElementById('mobileDrawer')?.classList.remove('open');
      document.getElementById('drawerBackdrop')?.classList.remove('open');
      document.body.style.overflow = '';
    };
    document.getElementById('drawerCloseBtn')?.addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop')?.addEventListener('click', closeDrawer);

    // Sun Advisor & Package Finder
    document.getElementById('sunAdvisorApplyBtn')?.addEventListener('click', () => {
      const sel = document.getElementById('bookPackage');
      if (sel) sel.value = sunRecommendedPkgId;
      updateBookingSummary();
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('finderVehicle')?.addEventListener('change', updatePackageFinder);
    document.getElementById('finderCondition')?.addEventListener('change', updatePackageFinder);
    document.getElementById('finderApplyBtn')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      setVehicleType(btn.getAttribute('data-target-veh') || 'صالون');
      const sel = document.getElementById('bookPackage');
      if (sel) sel.value = btn.getAttribute('data-target-pkg') || 'pkg-sedan';
      updateBookingSummary();
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
    });

    // Offer filters
    document.querySelectorAll('[data-offer-filter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        activeOfferFilter = chip.getAttribute('data-offer-filter');
        document.querySelectorAll('[data-offer-filter]').forEach((c) => c.classList.toggle('active', c === chip));
        renderOffersSection();
      });
    });

    // Booking controls
    document.querySelectorAll('[data-vehicle-btn]').forEach((b) => b.addEventListener('click', () => setVehicleType(b.getAttribute('data-vehicle-btn'))));
    document.querySelectorAll('[data-area-fill]').forEach((c) =>
      c.addEventListener('click', () => {
        document.getElementById('bookLocation').value = c.getAttribute('data-area-fill');
        updateBookingSummary();
      })
    );
    document.querySelectorAll('[data-schedule-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-schedule-mode');
        document.getElementById('bookScheduleMode').value = mode;
        document.querySelectorAll('[data-schedule-mode]').forEach((x) => x.classList.toggle('active', x === btn));
        document.getElementById('scheduleDateWrap')?.classList.toggle('hidden', mode !== 'مسبق');
        document.getElementById('scheduleWeeklyWrap')?.classList.toggle('hidden', mode !== 'أسبوعي');
        updateBookingSummary();
      });
    });
    document.querySelectorAll('input[name="paymentMethod"]').forEach((r) => {
      r.addEventListener('change', () => {
        const v = r.value;
        document.querySelectorAll('[data-pay-card]').forEach((c) => c.classList.toggle('active', c.getAttribute('data-pay-card') === v));
        document.getElementById('mbankBox')?.classList.toggle('hidden', v !== 'Mbank');
        updateBookingSummary();
      });
    });

    document.getElementById('copyIbanBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(state.mbankIban || '').catch(() => {});
      showToast(isAr() ? 'تم نسخ رقم الآيبان بنجاح!' : 'IBAN copied!');
    });

    // Voice, GPS, Camera OCR
    document.getElementById('voiceLocationBtn')?.addEventListener('click', (e) => startVoiceInput('bookLocation', e.currentTarget));
    document.getElementById('voiceNotesBtn')?.addEventListener('click', (e) => startVoiceInput('bookNotes', e.currentTarget));
    document.getElementById('detectGpsBtn')?.addEventListener('click', detectDubaiGps);
    document.getElementById('scanPlateBtn')?.addEventListener('click', openCameraScanner);
    document.getElementById('closeCameraBtn')?.addEventListener('click', closeCameraScanner);
    document.getElementById('capturePlateBtn')?.addEventListener('click', captureAndScanPlate);

    // Coupon quick chips & apply
    renderActiveCouponChips();
    document.getElementById('bookCoupon')?.addEventListener('input', (ev) => {
      if (!ev.target.value.trim() && appliedCoupon) {
        appliedCoupon = null;
        const fb = document.getElementById('couponFeedback');
        if (fb) { fb.textContent = ''; fb.className = 'coupon-feedback'; }
        renderActiveCouponChips();
        updateBookingSummary();
      }
    });
    document.getElementById('applyCouponBtn')?.addEventListener('click', () => {
      const input = document.getElementById('bookCoupon');
      const code = (input?.value || '').trim().toUpperCase();
      const fb = document.getElementById('couponFeedback');
      const activeList = getActiveCoupons();
      if (!code) {
        if (activeList.length > 0) {
          applyCouponObj(activeList[0], fb);
          showToast(isAr() ? `تم تطبيق كوبون ${activeList[0].code} تلقائياً!` : `Auto-applied ${activeList[0].code}!`);
        } else {
          appliedCoupon = null;
          if (fb) {
            fb.className = 'coupon-feedback info';
            fb.textContent = isAr() ? 'لا توجد أكواد خصم متاحة حالياً — يمكنك إكمال الحجز مباشرة' : 'No active promo codes right now — you can continue booking';
          }
          renderActiveCouponChips();
          updateBookingSummary();
        }
        return;
      }
      const found = activeList.find((c) => c.code.toUpperCase() === code);
      if (found) {
        applyCouponObj(found, fb);
      } else {
        appliedCoupon = null;
        if (fb) {
          fb.className = 'coupon-feedback error';
          fb.textContent = isAr() ? 'كود غير صالح أو منتهي الصلاحية.' : 'Invalid or expired coupon.';
        }
        renderActiveCouponChips();
        updateBookingSummary();
      }
    });

    // Profile save/load
    document.getElementById('saveCurrentProfileBtn')?.addEventListener('click', saveCustomerProfile);
    document.getElementById('loadSavedProfileBtn')?.addEventListener('click', loadCustomerProfile);

    // Live updates
    ['bookName', 'bookPhone', 'bookEmail', 'bookCarCount', 'bookPlate', 'bookColor', 'bookPackage', 'bookLocation', 'bookTower', 'bookSlot', 'bookNotes', 'bookMbankRef', 'bookScheduleDate'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', updateBookingSummary);
        el.addEventListener('change', updateBookingSummary);
      }
    });

    document.getElementById('bookingForm')?.addEventListener('submit', handleBookingSubmit);
    const copyMsg = () => {
      navigator.clipboard?.writeText(composeBookingMessage(lastSavedBooking?.id || '')).catch(() => {});
      showToast(isAr() ? 'تم نسخ الرسالة!' : 'Message copied!');
    };
    document.getElementById('copyMsgBtn')?.addEventListener('click', copyMsg);
    document.getElementById('copyPreviewBtn')?.addEventListener('click', copyMsg);
    document.getElementById('downloadIcsDraftBtn')?.addEventListener('click', () => {
      downloadIcsFile(lastSavedBooking || {
        plateNumber: document.getElementById('bookPlate')?.value,
        location: document.getElementById('bookLocation')?.value,
        scheduledAt: document.getElementById('bookScheduleDate')?.value
      });
    });

    // Tracking form
    document.getElementById('trackSearchForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      lookupOrderForTracking(document.getElementById('trackIdInput')?.value);
    });

    // 3-Step Booking Wizard Controls
    document.querySelectorAll('[data-step-btn]').forEach((btn) => {
      btn.addEventListener('click', () => setBookingStep(Number(btn.getAttribute('data-step-btn'))));
    });
    document.querySelectorAll('[data-step-go]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextStep = Number(btn.getAttribute('data-step-go'));
        setBookingStep(nextStep);
        document.getElementById('bookingStepper')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    // Guest Header Login Button & Gold-Bordered Circular Avatar Dropdown
    document.getElementById('headerLoginBtn')?.addEventListener('click', () => {
      document.getElementById('welcomeModal')?.classList.remove('hidden');
    });

    const avatarBtn = document.getElementById('headerAvatarBtn');
    const avatarMenu = document.getElementById('headerAvatarMenu');
    const closeAvatarMenu = () => {
      avatarMenu?.classList.add('hidden');
      avatarBtn?.setAttribute('aria-expanded', 'false');
    };
    avatarBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = avatarMenu?.classList.contains('hidden');
      avatarMenu?.classList.toggle('hidden', !willOpen);
      avatarBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
    document.addEventListener('click', (e) => {
      if (!document.getElementById('headerAvatarWrap')?.contains(e.target)) closeAvatarMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAvatarMenu();
        document.getElementById('profileModal')?.classList.add('hidden');
      }
    });
    document.getElementById('ddProfileBtn')?.addEventListener('click', () => {
      closeAvatarMenu();
      openProfileModal();
    });
    document.getElementById('ddWalletOrdersBtn')?.addEventListener('click', () => {
      closeAvatarMenu();
      if (currentUser) switchView('account');
      else document.getElementById('welcomeModal')?.classList.remove('hidden');
    });
    document.getElementById('ddWorkerTasksBtn')?.addEventListener('click', () => {
      closeAvatarMenu();
      if (userRole === 'worker' || userRole === 'super_admin') switchView('worker');
    });
    document.getElementById('ddAdminDashBtn')?.addEventListener('click', () => {
      closeAvatarMenu();
      if (isAnyAdmin()) switchView('dashboard');
    });
    document.getElementById('ddLogoutBtn')?.addEventListener('click', () => {
      closeAvatarMenu();
      performSignOut(false);
    });

    // Profile Edit Modal Controls
    document.getElementById('closeProfileModalBtn')?.addEventListener('click', () => {
      document.getElementById('profileModal')?.classList.add('hidden');
    });
    document.getElementById('profileAvatarUploadInput')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file || !currentUser) return;
      try {
        const dataUrl = await compressImageFile(file, 200, 0.72);
        const key = currentUser.uid || (currentUser.email || '').toLowerCase();
        savedAvatarCache[key] = dataUrl;
        const map = getSavedAvatars();
        map[key] = dataUrl;
        try { localStorage.setItem(AVATARS_KEY, JSON.stringify(map)); } catch {}
        if (db && currentUser.uid) {
          await setDoc(doc(db, 'profiles', currentUser.uid), {
            avatarDataUrl: dataUrl,
            email: currentUser.email || '',
            updatedAt: serverTimestamp()
          }, { merge: true }).catch(() => {});
        }
        updateHeaderAvatar();
        syncProfileModalAvatar();
        showToast(isAr() ? 'تم تحديث صورتك الشخصية بنجاح!' : 'Profile photo updated!');
      } catch {
        showToast(isAr() ? 'تعذر معالجة الصورة المختارة.' : 'Could not process image.');
      }
      e.target.value = '';
    });
    document.getElementById('profileEditForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;
      const nameVal = (document.getElementById('profName')?.value || '').trim();
      const phoneVal = (document.getElementById('profPhone')?.value || '').trim();
      const errEl = document.getElementById('profileEditError');
      errEl?.classList.add('hidden');
      if (!nameVal) {
        if (errEl) {
          errEl.textContent = isAr() ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your name.';
          errEl.classList.remove('hidden');
        }
        return;
      }
      try {
        await updateProfile(currentUser, { displayName: nameVal }).catch(() => {});
        if (db) {
          await setDoc(doc(db, 'profiles', currentUser.uid), {
            displayName: nameVal,
            phone: phoneVal,
            email: currentUser.email || '',
            updatedAt: serverTimestamp()
          }, { merge: true });
        }
        cachedProfile.displayName = nameVal;
        cachedProfile.phone = phoneVal;
        updateHeaderAvatar();
        syncProfileModalAvatar();
        showToast(isAr() ? 'تم حفظ بيانات ملفك الشخصي بنجاح!' : 'Profile updated!');
      } catch {
        if (errEl) {
          errEl.textContent = isAr() ? 'تعذر حفظ التعديلات حالياً.' : 'Could not save profile.';
          errEl.classList.remove('hidden');
        }
      }
    });
    document.getElementById('toggleProfPass')?.addEventListener('click', () => togglePasswordField('profNewPass', 'toggleProfPass'));
    document.getElementById('profilePasswordForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;
      const newPass = (document.getElementById('profNewPass')?.value || '');
      const errEl = document.getElementById('profileEditError');
      errEl?.classList.add('hidden');
      if (newPass.length < 6) {
        if (errEl) {
          errEl.textContent = isAr() ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' : 'Password must be at least 6 characters.';
          errEl.classList.remove('hidden');
        }
        return;
      }
      try {
        await updatePassword(currentUser, newPass);
        document.getElementById('profNewPass').value = '';
        showToast(isAr() ? 'تم تحديث كلمة المرور بنجاح!' : 'Password updated!');
      } catch (err) {
        if (errEl) {
          errEl.textContent = err?.code === 'auth/requires-recent-login'
            ? (isAr() ? 'لدواعي الأمان، استخدم زر إرسال رابط إعادة التعيين إلى بريدك.' : 'Please use the password reset email link below.')
            : (isAr() ? 'تعذر تحديث كلمة المرور حالياً.' : 'Could not update password.');
          errEl.classList.remove('hidden');
        }
      }
    });
    document.getElementById('profSendResetBtn')?.addEventListener('click', async () => {
      if (!currentUser?.email || !auth) return;
      try {
        await sendPasswordResetEmail(auth, currentUser.email);
        showToast(isAr() ? 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك!' : 'Reset link sent to your email!');
      } catch {
        showToast(isAr() ? 'تعذر إرسال رابط إعادة التعيين.' : 'Could not send reset email.');
      }
    });

    // Super Admin Live Edit CMS Bar
    document.getElementById('toggleLiveEditBtn')?.addEventListener('click', () => setLiveEditMode(true));
    document.getElementById('cancelLiveEditBtn')?.addEventListener('click', () => {
      setLiveEditMode(false);
      applyContentOverrides();
      renderCorePackages();
      showToast(isAr() ? 'تم إلغاء التعديل المباشر' : 'Live edit cancelled');
    });
    document.getElementById('saveLiveEditBtn')?.addEventListener('click', saveLiveEditChanges);
    document.getElementById('dashOpenLiveEditBtn')?.addEventListener('click', () => {
      switchView('main', 'hero');
      setTimeout(() => setLiveEditMode(true), 250);
    });

    // Welcome modal & Strict Smart Auth
    let welcomeMode = 'login';
    const setWelcomeMode = (mode) => {
      welcomeMode = mode;
      document.querySelectorAll('[data-auth-mode]').forEach((tabEl) => tabEl.classList.toggle('active', tabEl.getAttribute('data-auth-mode') === mode));
      document.getElementById('welNameField')?.classList.toggle('hidden', mode !== 'signup');
      document.getElementById('welcomeAuthRecovery')?.classList.add('hidden');
      document.getElementById('welcomeAuthError')?.classList.add('hidden');
      const submit = document.getElementById('welcomeAuthSubmitBtn');
      if (submit) submit.textContent = mode === 'signup' ? t('tab_signup') : t('btn_signin');
    };
    document.querySelectorAll('[data-auth-mode]').forEach((tab) => {
      tab.addEventListener('click', () => setWelcomeMode(tab.getAttribute('data-auth-mode')));
    });
    const dismissWelcome = () => {
      sessionStorage.setItem(WELCOME_SEEN_KEY, '1');
      document.getElementById('welcomeModal')?.classList.add('hidden');
    };
    const continueAsGuest = () => {
      sessionStorage.setItem(WELCOME_SEEN_KEY, '1');
      document.getElementById('welcomeModal')?.classList.add('hidden');
      if (currentUser) {
        performSignOut(true);
      } else {
        sessionStorage.setItem(GUEST_MODE_KEY, '1');
        updateHeaderAvatar();
        switchView('main', 'hero');
      }
    };
    document.getElementById('closeWelcomeBtn')?.addEventListener('click', dismissWelcome);
    document.getElementById('continueGuestBtn')?.addEventListener('click', continueAsGuest);
    document.getElementById('welGuestFallbackBtn')?.addEventListener('click', continueAsGuest);
    document.getElementById('welSwitchToSignupBtn')?.addEventListener('click', () => setWelcomeMode('signup'));
    document.getElementById('openAuthFromAccountBtn')?.addEventListener('click', () => document.getElementById('welcomeModal')?.classList.remove('hidden'));
    document.getElementById('toggleWelPassword')?.addEventListener('click', () => togglePasswordField('welPassword', 'toggleWelPassword'));

    document.getElementById('welForgotPassBtn')?.addEventListener('click', async () => {
      const email = (document.getElementById('welEmail')?.value || '').trim();
      const errEl = document.getElementById('welcomeAuthError');
      if (!email) {
        if (errEl) {
          errEl.textContent = isAr() ? 'يرجى كتابة بريدك الإلكتروني أولاً لإرسال رابط استعادة كلمة المرور.' : 'Please enter your email first.';
          errEl.classList.remove('hidden');
        }
        return;
      }
      try {
        await sendPasswordResetEmail(auth, email);
        errEl?.classList.add('hidden');
        showToast(isAr() ? 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك!' : 'Password reset link sent to your email!');
      } catch {
        if (errEl) {
          errEl.textContent = isAr() ? 'تعذر إرسال الرابط — تأكد من صحة البريد الإلكتروني.' : 'Could not send reset email.';
          errEl.classList.remove('hidden');
        }
      }
    });

    document.getElementById('welcomeAuthForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('welcomeAuthError');
      const recEl = document.getElementById('welcomeAuthRecovery');
      errEl?.classList.add('hidden');
      recEl?.classList.add('hidden');
      const email = document.getElementById('welEmail').value.trim().toLowerCase();
      const pass = document.getElementById('welPassword').value;
      const fullName = (document.getElementById('welName')?.value || '').trim();
      if (!email || !pass) {
        if (errEl) {
          errEl.textContent = isAr() ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' : 'Please enter email and password.';
          errEl.classList.remove('hidden');
        }
        return;
      }
      try {
        if (welcomeMode === 'signup') {
          const cred = await createUserWithEmailAndPassword(auth, email, pass);
          if (fullName) {
            await updateProfile(cred.user, { displayName: fullName }).catch(() => {});
          }
          recordKnownEmail(email);
          showToast(isAr() ? 'تم إنشاء حسابك بنجاح!' : 'Account created!');
        } else {
          await signInWithEmailAndPassword(auth, email, pass);
          recordKnownEmail(email);
          showToast(isAr() ? 'تم تسجيل الدخول!' : 'Signed in!');
        }
        dismissWelcome();
      } catch (err) {
        const code = err?.code || '';
        const isNotFound = code === 'auth/user-not-found';
        let treatAsUnregistered = isNotFound;
        if (!treatAsUnregistered && welcomeMode === 'login' && (code === 'auth/invalid-credential' || code === 'auth/wrong-password')) {
          const isKnown = email === SUPER_ADMIN_EMAIL.toLowerCase() || getKnownEmails().has(email);
          if (!isKnown && auth) {
            try {
              const methods = await fetchSignInMethodsForEmail(auth, email);
              if (!methods || methods.length === 0) treatAsUnregistered = true;
            } catch {
              // Email Enumeration Protection enabled on project: treat unknown credential as unregistered prompt
              treatAsUnregistered = code === 'auth/invalid-credential';
            }
          }
        }
        if (errEl) {
          if (welcomeMode === 'login' && treatAsUnregistered) {
            errEl.textContent = 'هذا البريد غير مسجل، يرجى إنشاء حساب جديد أو المتابعة كزائر';
            recEl?.classList.remove('hidden');
          } else if (code === 'auth/email-already-in-use') {
            errEl.textContent = isAr() ? 'هذا البريد مسجل بالفعل — يرجى تسجيل الدخول.' : 'Email already registered. Please sign in.';
          } else if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
            errEl.textContent = isAr() ? 'كلمة المرور غير صحيحة — يمكنك استخدام «هل نسيت كلمة المرور؟».' : 'Incorrect password. Use Forgot Password if needed.';
          } else if (code === 'auth/weak-password') {
            errEl.textContent = isAr() ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' : 'Password must be at least 6 characters.';
          } else {
            errEl.textContent = err.message || 'Auth error';
          }
          errEl.classList.remove('hidden');
        }
      }
    });

    // Account Referral Copy
    document.getElementById('copyReferralBtn')?.addEventListener('click', () => {
      const code = document.getElementById('accReferralCode')?.textContent || '';
      navigator.clipboard?.writeText(code).catch(() => {});
      showToast(isAr() ? `تم نسخ كود الدعوة: ${code}` : `Referral copied: ${code}`);
    });

    // Admin Login & Controls
    document.getElementById('adminLoginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('adminLoginError');
      errEl.classList.add('hidden');
      const email = document.getElementById('adminEmail').value.trim().toLowerCase();
      const pass = document.getElementById('adminPassword').value;
      try {
        await signInWithEmailAndPassword(auth, email, pass);
        recordKnownEmail(email);
        showToast(isAr() ? 'تم تسجيل الدخول' : 'Signed in');
      } catch (err) {
        if (err?.code === 'auth/user-not-found') {
          errEl.textContent = 'هذا البريد غير مسجل، يرجى إنشاء حساب جديد أو المتابعة كزائر';
        } else {
          errEl.textContent = isAr() ? 'البريد أو كلمة المرور غير صحيحة.' : 'Invalid credentials.';
        }
        errEl.classList.remove('hidden');
      }
    });
    document.getElementById('toggleAdminPassword')?.addEventListener('click', () => togglePasswordField('adminPassword', 'toggleAdminPassword'));
    document.getElementById('adminForgotPassBtn')?.addEventListener('click', async () => {
      const email = (document.getElementById('adminEmail')?.value || '').trim();
      const errEl = document.getElementById('adminLoginError');
      if (!email) {
        if (errEl) {
          errEl.textContent = isAr() ? 'يرجى كتابة بريدك الإلكتروني أولاً لاستعادة كلمة المرور.' : 'Enter your email first.';
          errEl.classList.remove('hidden');
        }
        return;
      }
      try {
        await sendPasswordResetEmail(auth, email);
        errEl?.classList.add('hidden');
        showToast(isAr() ? 'تم إرسال رابط استعادة كلمة المرور إلى بريدك!' : 'Password reset link sent!');
      } catch {
        if (errEl) {
          errEl.textContent = isAr() ? 'تعذر إرسال رابط الاستعادة — تحقق من البريد.' : 'Could not send reset email.';
          errEl.classList.remove('hidden');
        }
      }
    });
    document.getElementById('adminLoginBackBtn')?.addEventListener('click', () => switchView('main', 'hero'));
    document.getElementById('dashBackBtn')?.addEventListener('click', () => switchView('main', 'hero'));
    document.getElementById('accountLogoutBtn')?.addEventListener('click', () => performSignOut(false));
    document.getElementById('adminLogoutBtn')?.addEventListener('click', () => performSignOut(false));
    document.getElementById('workerLogoutBtn')?.addEventListener('click', () => performSignOut(false));
    document.getElementById('workerRefreshBtn')?.addEventListener('click', renderWorkerDashboard);
    document.getElementById('refreshDriversPresenceBtn')?.addEventListener('click', renderLiveDriversMonitor);

    document.getElementById('enablePushBtn')?.addEventListener('click', async () => {
      if (!('Notification' in window)) return showToast('الإشعارات غير مدعومة');
      const perm = await Notification.requestPermission();
      showToast(perm === 'granted' ? 'تم تفعيل إشعارات شاشة القفل!' : 'تم رفض إذن الإشعارات.');
    });

    document.getElementById('toggleSoundAlertBtn')?.addEventListener('click', (e) => {
      state.soundAlert = !state.soundAlert;
      saveState();
      e.currentTarget.textContent = state.soundAlert ? t('sound_on') : t('sound_off');
      if (state.soundAlert) playNewOrderChime();
    });

    document.getElementById('enterKioskBtn')?.addEventListener('click', openKioskMode);
    document.getElementById('exitKioskBtn')?.addEventListener('click', closeKioskMode);

    document.querySelectorAll('[data-admin-tab-btn]').forEach((btn) =>
      btn.addEventListener('click', () => setAdminTab(btn.getAttribute('data-admin-tab-btn')))
    );
    // System Diagnostics controls (strict Super Admin only)
    document.getElementById('runDiagnosticsBtn')?.addEventListener('click', runSystemDiagnostics);
    document.getElementById('diagAutoCleanupToggle')?.addEventListener('change', async (e) => {
      diagnosticsAutoCleanup = !!e.currentTarget.checked;
      saveDiagPrefsLocal();
      if (diagnosticsReport) await saveDiagnosticsReport(diagnosticsReport);
      else if (db && isStrictSuperAdmin()) {
        try {
          await setDoc(doc(db, 'settings', 'diagnostics_report'), { autoCleanup: diagnosticsAutoCleanup }, { merge: true });
        } catch { /* ignore */ }
      }
      showToast(diagnosticsAutoCleanup ? 'تم تفعيل التنظيف التلقائي بعد الفحص.' : 'تم إيقاف التنظيف التلقائي — ستبقى بيانات الاختبار للمراجعة.');
    });
    document.getElementById('diagDeleteTestBtn')?.addEventListener('click', () => deleteDiagnosticsTestData(false));
    document.getElementById('diagResetBtn')?.addEventListener('click', resetDiagnosticsReport);
    document.getElementById('diagCopyReportBtn')?.addEventListener('click', copyDiagnosticsReport);
    document.getElementById('diagHideTabBtn')?.addEventListener('click', async () => {
      if (!isStrictSuperAdmin()) return;
      diagnosticsTabHidden = true;
      saveDiagPrefsLocal();
      if (db) {
        try {
          await setDoc(doc(db, 'settings', 'diagnostics_report'), { tabHidden: true }, { merge: true });
        } catch { /* ignore */ }
      }
      setAdminTab('bookings');
      showToast('تم إخفاء قسم الفحص الشامل. يمكنك إظهاره مجدداً من تبويب بيانات الشركة.');
    });
    document.getElementById('restoreDiagnosticsTabBtn')?.addEventListener('click', async () => {
      if (!isStrictSuperAdmin()) return;
      diagnosticsTabHidden = false;
      saveDiagPrefsLocal();
      if (db) {
        try {
          await setDoc(doc(db, 'settings', 'diagnostics_report'), { tabHidden: false }, { merge: true });
        } catch { /* ignore */ }
      }
      setAdminTab('diagnostics');
      showToast('تم إظهار مركز الفحص الشامل مجدداً.');
    });
    document.getElementById('bookingsSearch')?.addEventListener('input', renderAdminBookings);
    document.getElementById('bookingsStatusFilter')?.addEventListener('change', renderAdminBookings);
    document.getElementById('refreshBookingsBtn')?.addEventListener('click', renderAdminBookings);

    // Save core package prices immediately (Admin Tab 2)
    document.getElementById('saveCorePricesBtn')?.addEventListener('click', async () => {
      document.querySelectorAll('[data-core-price-id]').forEach((inp) => {
        const pkg = state.corePackages.find((p) => p.id === inp.getAttribute('data-core-price-id'));
        if (pkg && Number(inp.value) > 0) pkg.price = Number(inp.value);
      });
      saveState();
      await syncSiteSettingsToCloud();
      renderCorePackages();
      populateBookingPackageOptions();
      updateBookingSummary();
      showToast(isAr() ? 'تم حفظ ونشر الأسعار فوراً لكل الزوار!' : 'Package prices saved & published!');
    });

    // Quick settings save (with strict UAE Mbank IBAN validator)
    document.getElementById('quickSettingsForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const rawIban = document.getElementById('setMbankIban').value.trim();
      const normalizedIban = normalizeUaeIban(rawIban);
      const ibanErr = document.getElementById('ibanValidationMsg');
      if (rawIban && !isValidUaeIban(normalizedIban)) {
        if (ibanErr) {
          ibanErr.textContent = 'صيغة آيبان غير صحيحة — يجب أن يبدأ بـ AE ويتبعه 21 رقماً (23 خانة إجمالاً).';
          ibanErr.classList.add('show');
        }
        return showToast('يرجى التحقق من طول وصيغة آيبان بنك المارية (AE + 21 رقماً).');
      }
      if (ibanErr) { ibanErr.textContent = ''; ibanErr.classList.remove('show'); }

      state.whatsappNumber = sanitizePhone(document.getElementById('setWhatsappNumber').value);
      state.displayPhone = formatDisplayPhone(state.whatsappNumber);
      state.mbankIban = normalizedIban || state.mbankIban;
      state.loyaltyTarget = Math.max(2, Math.min(20, Number(document.getElementById('setLoyaltyTarget').value) || 5));
      state.weatherAlert = {
        active: document.getElementById('setWeatherActive').value === 'on',
        ar: document.getElementById('setWeatherTextAr').value.trim(),
        en: document.getElementById('setWeatherTextEn').value.trim()
      };
      state.emailJs = {
        serviceId: document.getElementById('setEmailJsService').value.trim(),
        templateId: document.getElementById('setEmailJsTemplate').value.trim(),
        publicKey: document.getElementById('setEmailJsKey').value.trim()
      };
      document.querySelectorAll('[data-core-price-id]').forEach((inp) => {
        const pkg = state.corePackages.find((p) => p.id === inp.getAttribute('data-core-price-id'));
        if (pkg && Number(inp.value) > 0) pkg.price = Number(inp.value);
      });
      saveState();
      syncSiteSettingsToCloud();
      renderWeatherBanner();
      renderCorePackages();
      populateBookingPackageOptions();
      updateBookingSummary();
      syncContactLinks();
      showToast('تم حفظ ونشر الإعدادات بنجاح!');
    });

    // Audio & Push notification test button
    document.getElementById('testAudioPushBtn')?.addEventListener('click', async () => {
      const prevSound = state.soundAlert;
      state.soundAlert = true;
      playNewOrderChime();
      state.soundAlert = prevSound;
      if ('Notification' in window) {
        try {
          const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
          if (perm === 'granted' && navigator.serviceWorker?.controller) {
            navigator.serviceWorker.controller.postMessage({
              type: 'SHOW_NOTIFICATION',
              title: 'اختبار تنبيه السهم الفضي',
              body: 'الصوت وإشعارات الهاتف تعمل بنجاح!',
              url: './#admin'
            });
            return showToast('تم تشغيل الصوت وإرسال إشعار تجريبي!');
          }
          if (perm === 'denied') return showToast('تم تشغيل الصوت (إشعارات المتصفح محظورة حالياً).');
        } catch {}
      }
      showToast('تم اختبار رنين التنبيه الصوتي بنجاح!');
    });

    // Dubai Zones Manager
    document.getElementById('addZoneBtn')?.addEventListener('click', () => {
      const inp = document.getElementById('newZoneInput');
      const val = (inp?.value || '').trim();
      if (!val) return;
      if (!state.dubaiZones.includes(val)) {
        state.dubaiZones.push(val);
        saveState();
        syncSiteSettingsToCloud();
        renderDubaiZones();
        showToast(`تمت إضافة المنطقة: ${val}`);
      }
      if (inp) inp.value = '';
    });

    // Granular Sub-Admins Form (Super Admin Only)
    document.getElementById('subAdminDuration')?.addEventListener('change', (e) => {
      document.getElementById('subAdminExpiryWrap')?.classList.toggle('hidden', e.target.value !== 'temporary');
    });
    document.getElementById('subAdminCancelEditBtn')?.addEventListener('click', () => {
      editingSubAdminEmail = null;
      document.getElementById('subAdminForm')?.reset();
      document.getElementById('subAdminExpiryWrap')?.classList.add('hidden');
      document.getElementById('subAdminSubmitBtn').textContent = 'إضافة المشرف المساعد';
      document.getElementById('subAdminCancelEditBtn').classList.add('hidden');
    });
    document.getElementById('subAdminForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (userRole !== 'super_admin') return showToast('مخصص للمالك الأعلى فقط.');
      const name = document.getElementById('subAdminName').value.trim();
      const email = document.getElementById('subAdminEmail').value.trim().toLowerCase();
      if (email === SUPER_ADMIN_EMAIL.toLowerCase()) return showToast('هذا البريد هو المالك الأعلى المحمي بالفعل.');
      const duration = document.getElementById('subAdminDuration').value;
      const expiresAt = duration === 'temporary' ? document.getElementById('subAdminExpiry').value : '';
      if (duration === 'temporary' && !expiresAt) return showToast('يرجى تحديد تاريخ وساعة انتهاء الصلاحية.');
      const permissions = Array.from(document.querySelectorAll('#subAdminPermsGrid input[type="checkbox"]:checked')).map((cb) => cb.value);
      if (!permissions.length) return showToast('يرجى اختيار صلاحية واحدة على الأقل.');
      const entry = { name, email, duration, expiresAt, permissions, updatedAt: new Date().toISOString() };
      const idx = state.subAdmins.findIndex((x) => x.email === (editingSubAdminEmail || email));
      if (idx >= 0) state.subAdmins[idx] = entry;
      else state.subAdmins.push(entry);
      editingSubAdminEmail = null;
      e.target.reset();
      document.getElementById('subAdminExpiryWrap')?.classList.add('hidden');
      document.getElementById('subAdminSubmitBtn').textContent = 'إضافة المشرف المساعد';
      document.getElementById('subAdminCancelEditBtn').classList.add('hidden');
      saveState();
      syncSiteSettingsToCloud();
      renderSubAdminsList();
      showToast('تم حفظ صلاحيات المشرف المساعد بنجاح!');
    });

    // UAE Plate live formatter & hint
    document.getElementById('bookPlate')?.addEventListener('input', (e) => {
      const formatted = formatUaePlate(e.target.value);
      if (e.target.value !== formatted) e.target.value = formatted;
      const hint = document.getElementById('plateValidationHint');
      if (hint) {
        if (!formatted) {
          hint.textContent = '';
          hint.className = 'plate-hint';
        } else if (isValidUaePlate(formatted)) {
          hint.textContent = isAr() ? '✓ صيغة اللوحة جاهزة للحجز' : '✓ Plate format looks valid';
          hint.className = 'plate-hint valid';
        } else {
          hint.textContent = isAr() ? 'مثال: DXB - A 12345 (رمز الإمارة + الحرف + الأرقام)' : 'Example: DXB - A 12345';
          hint.className = 'plate-hint warn';
        }
      }
    });

    // Smart Care Reminder CTA
    document.getElementById('accCareBookBtn')?.addEventListener('click', () => switchView('main', 'booking'));

    // B2B Corporate & Tower Quotation Modal
    const calcB2bDiscount = (cars) => (cars >= 50 ? 30 : cars >= 25 ? 25 : cars >= 10 ? 20 : 15);
    const updateB2bDiscPreview = () => {
      const cars = Math.max(5, Number(document.getElementById('b2bCars')?.value || 10));
      const el = document.getElementById('b2bDiscountDisplay');
      if (el) el.value = `${calcB2bDiscount(cars)}%`;
    };
    document.getElementById('openB2bQuoteBtn')?.addEventListener('click', () => {
      updateB2bDiscPreview();
      document.getElementById('b2bQuoteModal')?.classList.remove('hidden');
    });
    document.getElementById('closeB2bModalBtn')?.addEventListener('click', () => document.getElementById('b2bQuoteModal')?.classList.add('hidden'));
    document.getElementById('b2bCars')?.addEventListener('input', updateB2bDiscPreview);
    document.getElementById('b2bQuoteForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const company = document.getElementById('b2bCompany').value.trim();
      const contact = document.getElementById('b2bContact').value.trim();
      const phone = document.getElementById('b2bPhone').value.trim();
      const email = document.getElementById('b2bEmail').value.trim();
      const cars = Math.max(5, Number(document.getElementById('b2bCars').value || 10));
      const freq = Number(document.getElementById('b2bFreq').value || 4);
      const unitPrice = Number(document.getElementById('b2bTier').value || 60);
      const discPct = calcB2bDiscount(cars);
      const gross = cars * freq * unitPrice;
      const discountAmt = Math.round(gross * (discPct / 100));
      const netBeforeVat = gross - discountAmt;
      const vat = Math.round(netBeforeVat * 0.05 * 100) / 100;
      const totalMonthly = Math.round((netBeforeVat + vat) * 100) / 100;
      const ref = `QT-${Date.now().toString().slice(-6)}`;
      lastB2bQuote = { ref, company, contact, phone, email, cars, freq, unitPrice, discPct, gross, discountAmt, vat, totalMonthly };
      // Render printable PDF quotation IMMEDIATELY (never block UI waiting for Firestore network)
      const prev = document.getElementById('b2bQuotePreview');
      if (prev) {
        prev.innerHTML = `
          <div class="invoice-sheet">
            <div class="invoice-head">
              <div class="invoice-brand">
                <img src="assets/logo.png" alt="Logo" />
                <div>
                  <h2 style="margin:0;font-size:1.12rem;">السهم الفضي لغسيل السيارات في المواقف</h2>
                  <div style="font-size:0.78rem;font-weight:700;color:#4b5563;direction:ltr;text-align:right;">AL SAHM AL FEDI PARKING CAR WASHING | License No: ${OFFICIAL_LICENSE}</div>
                </div>
              </div>
              <div style="text-align:left;">
                <strong>عرض سعر رسمي (Quotation)</strong><br/>
                <span>#${escapeHtml(ref)}</span><br/>
                <span style="font-size:0.78rem;color:#6b7280;">${new Date().toLocaleDateString('ar-AE')}</span>
              </div>
            </div>
            <p style="font-size:0.88rem;margin:0 0 10px;"><strong>الجهة الطالبة:</strong> ${escapeHtml(company)} — المسؤول: ${escapeHtml(contact)} (${escapeHtml(phone)})</p>
            <table class="invoice-table">
              <thead><tr><th>البند</th><th>الكمية</th><th>المبلغ (AED)</th></tr></thead>
              <tbody>
                <tr><td>عقد غسيل شهري (${cars} مركبة × ${freq} زيارات × ${unitPrice} AED)</td><td class="num">${cars * freq} غسلة</td><td class="num">${gross}</td></tr>
                <tr><td>خصم تعاقدي للأساطيل والأبراج (${discPct}%)</td><td>—</td><td class="num">-${discountAmt}</td></tr>
                <tr><td>ضريبة القيمة المضافة 5%</td><td>—</td><td class="num">${vat}</td></tr>
                <tr><td><strong>الإجمالي الشهري المتوقع</strong></td><td>—</td><td class="num"><strong>${totalMonthly} AED</strong></td></tr>
              </tbody>
            </table>
            <p style="font-size:0.78rem;color:#6b7280;margin-top:8px;">صلاحية العرض: 14 يوماً · يشمل متابعة فورية وفواتير ضريبية مبسطة شهرياً.</p>
          </div>`;
        prev.classList.remove('hidden');
      }
      document.getElementById('b2bPrintActions')?.classList.remove('hidden');
      document.getElementById('b2bQuoteForm')?.classList.add('hidden');
      showToast(`تم توليد عرض السعر ${ref} بنجاح!`);
      if (db) {
        addDoc(collection(db, 'quotes'), { ...lastB2bQuote, createdAt: serverTimestamp() }).catch(() => {});
      }
    });
    document.getElementById('printB2bQuoteBtn')?.addEventListener('click', () => window.print());
    document.getElementById('resetB2bQuoteBtn')?.addEventListener('click', () => {
      document.getElementById('b2bQuoteForm')?.classList.remove('hidden');
      document.getElementById('b2bQuotePreview')?.classList.add('hidden');
      document.getElementById('b2bPrintActions')?.classList.add('hidden');
    });
    document.getElementById('b2bSendWaBtn')?.addEventListener('click', () => {
      const company = document.getElementById('b2bCompany').value.trim() || 'شركة/برج في دبي';
      const cars = document.getElementById('b2bCars').value || '10';
      const freq = document.getElementById('b2bFreq').value || '4';
      const phone = document.getElementById('b2bPhone').value.trim();
      const msg = `طلب عرض سعر تعاقدي (B2B) — السهم الفضي\nالجهة: ${company}\nعدد السيارات: ${cars}\nالتكرار شهرياً: ${freq} مرات\nالهاتف: ${phone}`;
      window.open(buildWaUrl(msg), '_blank', 'noopener,noreferrer');
    });

    // Offer CRUD
    document.getElementById('dashOfferForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const payload = {
        id: editingOfferId || `offer-${Date.now()}`,
        title: document.getElementById('offTitle').value.trim(),
        category: document.getElementById('offCategory').value,
        vehicleType: document.getElementById('offVehicle').value,
        price: Number((document.getElementById('offPrice').value || '').replace(/[^\d.]/g, '')) || 95,
        priceText: document.getElementById('offPrice').value.trim(),
        originalPriceText: document.getElementById('offOldPrice').value.trim(),
        badge: document.getElementById('offBadge').value.trim(),
        description: document.getElementById('offDesc').value.trim(),
        features: document.getElementById('offFeatures').value.split('\n').map((s) => s.trim()).filter(Boolean),
        active: document.getElementById('offActive').checked
      };
      if (editingOfferId) {
        const idx = state.offers.findIndex((o) => o.id === editingOfferId);
        if (idx >= 0) state.offers[idx] = payload;
      } else {
        state.offers.unshift(payload);
      }
      editingOfferId = null;
      e.target.reset();
      document.getElementById('offerCancelEditBtn').classList.add('hidden');
      document.getElementById('offerFormHeading').textContent = 'إضافة عرض جديد';
      document.getElementById('offerSubmitBtn').textContent = 'إضافة العرض';
      saveState();
      syncSiteSettingsToCloud();
      renderAdminOffersAndSettings();
      renderOffersSection();
      populateBookingPackageOptions();
      showToast('تم حفظ العرض بنجاح');
    });
    document.getElementById('offerCancelEditBtn')?.addEventListener('click', () => {
      editingOfferId = null;
      document.getElementById('dashOfferForm')?.reset();
      document.getElementById('offerCancelEditBtn').classList.add('hidden');
    });

    // Wallet top-up
    document.getElementById('adminWalletForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!db) return;
      const email = document.getElementById('walEmail').value.trim().toLowerCase();
      const plan = document.getElementById('walPlan').value;
      const credits = Number(document.getElementById('walCredits').value || 4);
      const expiry = document.getElementById('walExpiry').value || '';
      try {
        const ref = doc(db, 'wallets', email);
        const cur = await getDoc(ref);
        const newCredits = (cur.exists() ? Number(cur.data().credits || 0) : 0) + credits;
        await setDoc(ref, { email, plan, credits: newCredits, expiry, updatedAt: serverTimestamp() }, { merge: true });
        e.target.reset();
        showToast(`تم شحن محفظة ${email} (+${credits} غسلات)`);
      } catch {
        showToast('تعذر شحن المحفظة.');
      }
    });

    // Coupon add
    document.getElementById('adminCouponForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('cpCode').value.trim().toUpperCase();
      const percent = Number(document.getElementById('cpPercent').value || 10);
      const expiry = document.getElementById('cpExpiry').value;
      state.coupons.unshift({ id: `cp-${Date.now()}`, code, percent, expiry, active: true });
      e.target.reset();
      saveState();
      syncSiteSettingsToCloud();
      renderAdminSubsAndCoupons();
      renderActiveCouponChips();
      showToast(`تمت إضافة الكوبون ${code}`);
    });

    // Worker add (with Commission Rate + staff_roles RBAC sync)
    document.getElementById('adminWorkerForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!db) return;
      const email = document.getElementById('wrkEmail').value.trim().toLowerCase();
      try {
        await addDoc(collection(db, 'workers'), {
          name: document.getElementById('wrkName').value.trim(),
          email,
          phone: document.getElementById('wrkPhone').value.trim(),
          area: document.getElementById('wrkArea').value.trim(),
          commissionType: document.getElementById('wrkCommType')?.value || 'percent',
          commissionValue: Number(document.getElementById('wrkCommValue')?.value || 25),
          createdAt: serverTimestamp()
        });
        if (email) {
          setDoc(doc(db, 'staff_roles', email), { email, role: 'worker' }, { merge: true }).catch(() => {});
        }
        e.target.reset();
        showToast('تمت إضافة العامل بنجاح');
      } catch {
        showToast('تعذر إضافة العامل.');
      }
    });

    // Expense add
    document.getElementById('adminExpenseForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!db) return;
      try {
        await addDoc(collection(db, 'expenses'), {
          title: document.getElementById('expTitle').value.trim(),
          amount: Number(document.getElementById('expAmount').value || 0),
          category: document.getElementById('expCategory').value,
          date: document.getElementById('expDate').value,
          createdAt: serverTimestamp()
        });
        e.target.reset();
        showToast('تم تسجيل المصروف بنجاح');
      } catch {
        showToast('تعذر تسجيل المصروف.');
      }
    });

    // CSV exports
    document.getElementById('exportBookingsCsvBtn')?.addEventListener('click', () => {
      exportCsv(
        'al-sahm-bookings.csv',
        ['ID', 'Name', 'Phone', 'Plate', 'Vehicle', 'Package', 'Total AED', 'Payment', 'Mbank Ref', 'Status', 'Location', 'Worker'],
        bookings.map((b) => [b.id, b.customerName, b.phone, b.plateNumber, b.vehicleType, b.packageName, b.totalAmount, b.paymentMethod, b.mbankRef, b.status, b.location, b.assignedWorkerName])
      );
    });
    document.getElementById('exportExpensesCsvBtn')?.addEventListener('click', () => {
      exportCsv(
        'al-sahm-expenses.csv',
        ['ID', 'Title', 'Amount AED', 'Category', 'Date'],
        expenses.map((e) => [e.id, e.title, e.amount, e.category, e.date])
      );
    });

    // QR Generator
    document.getElementById('generateSiteQrBtn')?.addEventListener('click', () => {
      renderQrSvg(document.getElementById('siteQrBox'), document.getElementById('qrTargetUrl')?.value || location.href, 170);
    });
    document.getElementById('downloadSiteQrBtn')?.addEventListener('click', () => {
      const svg = document.getElementById('siteQrBox')?.innerHTML || '';
      if (!svg) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      a.download = 'al-sahm-al-fedi-qr.svg';
      a.click();
    });

    // Full JSON Backup & Restore
    document.getElementById('exportJsonBtn')?.addEventListener('click', () => {
      const backup = { exportedAt: new Date().toISOString(), state, bookings, expenses, workers, wallets };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
      a.download = `al-sahm-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      showToast('تم تنزيل النسخة الاحتياطية الكاملة!');
    });
    document.getElementById('importJsonBtn')?.addEventListener('click', () => document.getElementById('importJsonInput')?.click());
    document.getElementById('importJsonInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed.state) {
            state = { ...deepClone(DEFAULT_STATE), ...parsed.state };
            saveState();
            syncSiteSettingsToCloud();
            applyLanguage(state.lang || 'ar');
            showToast('تمت استعادة الإعدادات والعروض بنجاح!');
          }
        } catch {
          showToast('ملف JSON غير صالح.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
    document.getElementById('resetDefaultsBtn')?.addEventListener('click', () => {
      state = deepClone(DEFAULT_STATE);
      saveState();
      syncSiteSettingsToCloud();
      applyLanguage('ar');
      showToast('تمت استعادة الإعدادات الافتراضية');
    });

    // Modals close
    document.getElementById('closeInvoiceBtn')?.addEventListener('click', () => document.getElementById('invoiceModal')?.classList.add('hidden'));
    document.getElementById('closeInvoiceBtn2')?.addEventListener('click', () => document.getElementById('invoiceModal')?.classList.add('hidden'));
    document.getElementById('printInvoiceBtn')?.addEventListener('click', () => window.print());
    document.getElementById('closeIosModalBtn')?.addEventListener('click', () => document.getElementById('iosInstallModal')?.classList.add('hidden'));

    // Header scroll polish
    window.addEventListener('scroll', () => {
      document.getElementById('siteHeader')?.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  // ---------- Init ----------
  function init() {
    applyLanguage(currentLang);
    renderDubaiZones();
    bindEvents();
    initPwa();
    initChatbot();
    initAuth();
    subscribeAllData();

    // Dynamic canonical & og:url for clean social share cards
    try {
      const pageUrl = window.location.origin + window.location.pathname;
      const setMeta = (selector, attr, val, createTag) => {
        let el = document.querySelector(selector);
        if (!el && createTag) {
          el = createTag();
          document.head.appendChild(el);
        }
        if (el) el.setAttribute(attr, val);
      };
      setMeta('link[rel="canonical"]', 'href', pageUrl, () => {
        const l = document.createElement('link');
        l.rel = 'canonical';
        return l;
      });
      setMeta('meta[property="og:url"]', 'content', pageUrl, () => {
        const m = document.createElement('meta');
        m.setAttribute('property', 'og:url');
        return m;
      });
    } catch {}

    // Sync contact links
    syncContactLinks();

    // Check URL ?track=ID
    const params = new URLSearchParams(location.search);
    const trackId = params.get('track');
    if (trackId) {
      document.getElementById('trackIdInput').value = trackId;
      switchView('main', 'track');
      lookupOrderForTracking(trackId);
    } else if (location.hash === '#admin') {
      switchView('dashboard');
    } else if (location.hash === '#worker') {
      switchView('worker');
    } else if (location.hash === '#account') {
      switchView('account');
    }

    // Bind Floating Customer Order Bar & Live Status Alert Popup
    document.getElementById('cobTrackBtn')?.addEventListener('click', () => {
      const rec = getSavedActiveOrder();
      if (!rec) return;
      clearActiveOrderUnread();
      document.getElementById('liveOrderAlertBanner')?.classList.add('hidden');
      switchView('main', 'track');
      const ti = document.getElementById('trackIdInput');
      if (ti) ti.value = rec.orderId || rec.id;
      lookupOrderForTracking(rec.id);
    });
    document.getElementById('cobRebookBtn')?.addEventListener('click', rebookLastOrder);
    document.getElementById('cobDismissBtn')?.addEventListener('click', () => {
      const rec = getSavedActiveOrder();
      if (rec) {
        rec.dismissed = true;
        rec.unreadUpdate = false;
        try { localStorage.setItem(ACTIVE_ORDER_KEY, JSON.stringify(rec)); } catch {}
      }
      document.getElementById('customerOrderBar')?.classList.add('hidden');
    });
    document.getElementById('liveOrderAlertTrackBtn')?.addEventListener('click', () => {
      const rec = getSavedActiveOrder();
      clearActiveOrderUnread();
      document.getElementById('liveOrderAlertBanner')?.classList.add('hidden');
      if (rec) {
        switchView('main', 'track');
        const ti = document.getElementById('trackIdInput');
        if (ti) ti.value = rec.orderId || rec.id;
        lookupOrderForTracking(rec.id);
      }
    });
    document.getElementById('liveOrderAlertCloseBtn')?.addEventListener('click', () => {
      clearActiveOrderUnread();
      document.getElementById('liveOrderAlertBanner')?.classList.add('hidden');
    });

    // Restore floating active customer order banner & live Firestore listener
    const savedActive = getSavedActiveOrder();
    if (savedActive && (savedActive.id || savedActive.orderId)) {
      renderCustomerOrderBar();
      watchActiveCustomerOrder(savedActive.id || savedActive.orderId);
    }

    // Ensure workers are marked offline if tab/app closes
    const handleLeavePage = () => {
      if (currentUser && userRole === 'worker') {
        markWorkerPresence(false);
      }
    };
    window.addEventListener('beforeunload', handleLeavePage);
    window.addEventListener('pagehide', handleLeavePage);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
