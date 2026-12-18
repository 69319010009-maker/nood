(() => {
  "use strict";

  /* =========================================================
     ค่าคงที่และข้อมูลเริ่มต้น
     ========================================================= */

  const STORAGE_KEY = "bannakarn-library-v2";
  const ACCOUNTS_KEY = "bannakarn-accounts-v1";
  const SESSION_KEY = "bannakarn-session-v1";
  const LOAN_DAYS = 7;
  const FINE_PER_DAY = 5;
  const MEMBER_TYPES = ["นักเรียน", "นักศึกษา", "บุคคลทั่วไป"];
  const ROLE_LABELS = { admin: "ผู้ดูแลระบบ", staff: "บรรณารักษ์" };

  const ROUTES = {
    dashboard: "แดชบอร์ด",
    borrow: "ยืมหนังสือ",
    return: "คืนหนังสือ",
    books: "จัดการหนังสือ",
    dewey: "ระบบทศนิยมดิวอี้",
    members: "จัดการสมาชิก",
    history: "ประวัติการยืม–คืน",
    admin: "ผู้ดูแลระบบ",
    manual: "คู่มือการใช้งาน"
  };

  const DDC_CLASSES = [
    { number: "000", name: "ความรู้ทั่วไป", description: "คอมพิวเตอร์ สารสนเทศ ห้องสมุด และงานเขียนทั่วไป" },
    { number: "100", name: "ปรัชญาและจิตวิทยา", description: "แนวคิด จิตใจ ความคิด และการพัฒนาตนเอง" },
    { number: "200", name: "ศาสนา", description: "ศาสนา ความเชื่อ และหลักธรรมคำสอน" },
    { number: "300", name: "สังคมศาสตร์", description: "สังคม เศรษฐกิจ การเมือง และกฎหมาย" },
    { number: "400", name: "ภาษา", description: "ภาษาศาสตร์ ไวยากรณ์ และการเรียนรู้ภาษา" },
    { number: "500", name: "วิทยาศาสตร์", description: "คณิตศาสตร์ ฟิสิกส์ เคมี ชีววิทยา และธรรมชาติ" },
    { number: "600", name: "เทคโนโลยี", description: "การแพทย์ วิศวกรรม เกษตรกรรม และการประยุกต์ใช้" },
    { number: "700", name: "ศิลปะและนันทนาการ", description: "ศิลปะ ดนตรี กีฬา และงานอดิเรก" },
    { number: "800", name: "วรรณกรรม", description: "บทประพันธ์ กวีนิพนธ์ และวรรณกรรมทุกภาษา" },
    { number: "900", name: "ประวัติศาสตร์และภูมิศาสตร์", description: "ประวัติศาสตร์ ประเทศ และการเดินทาง" }
  ];

  const DEWEY_PATTERN = /^\d{3}(\.\d{1,8})?$/;

  const SEED_DEWEY_BY_ID = {
    b1: "843.912",
    b2: "895.913",
    b3: "823.914",
    b4: "294.3444",
    b5: "158.1",
    b6: "959.3",
    b7: "500",
    b8: "332.024",
    b9: "428.24",
    b10: "823.912"
  };

  const DEFAULT_DEWEY_BY_CATEGORY = {
    "วรรณกรรม": "800",
    "แฟนตาซี": "800",
    "เยาวชน": "800",
    "ปรัชญา": "100",
    "พัฒนาตนเอง": "158.1",
    "ประวัติศาสตร์": "900",
    "วิทยาศาสตร์": "500",
    "การเงิน": "332.024",
    "การศึกษา": "370",
    "ศาสนา": "200",
    "ภาษา": "400",
    "สังคมศาสตร์": "300",
    "ศิลปะ": "700",
    "คอมพิวเตอร์": "004",
    "เทคโนโลยี": "600",
    "สุขภาพ": "613",
    "การเกษตร": "630",
    "กฎหมาย": "340",
    "ธุรกิจ": "650",
    "การท่องเที่ยว": "910"
  };

  const ICONS = {
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    bookPlus: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M12 7v6M9 10h6"/>',
    return: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    library: '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    alertCircle: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    alertTriangle: '<path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    arrowUpRight: '<path d="M7 17 17 7M7 7h10v10"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>'
  };

  function icon(name, size = 20) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }

  /* =========================================================
     เครื่องมือช่วยเหลือทั่วไป
     ========================================================= */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  function normalizeCode(value) {
    return String(value ?? "").trim().toLowerCase().replace(/[\s-]/g, "");
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  }

  function hashString(value) {
    let hash = 0;
    const text = String(value ?? "");
    for (let i = 0; i < text.length; i += 1) {
      hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    }
    return hash;
  }

  function formatNumber(value) {
    return Number(value || 0).toLocaleString("th-TH");
  }

  function formatBaht(value) {
    return `${formatNumber(value)} บาท`;
  }

  function initialOf(name) {
    return Array.from(String(name ?? "").trim())[0] || "?";
  }

  const BOOK_EMOJI_BY_CATEGORY = {
    "วรรณกรรม": "📖",
    "แฟนตาซี": "🧙",
    "เยาวชน": "🧸",
    "นิทาน": "🧸",
    "ปรัชญา": "🧠",
    "ปรัชญาและจิตวิทยา": "🧠",
    "พัฒนาตนเอง": "🌱",
    "ประวัติศาสตร์": "🏛️",
    "ประวัติศาสตร์และภูมิศาสตร์": "🏛️",
    "วิทยาศาสตร์": "🔬",
    "การเงิน": "💰",
    "การศึกษา": "🎓",
    "ศาสนา": "🙏",
    "ภาษา": "🗣️",
    "สังคมศาสตร์": "🌏",
    "ศิลปะ": "🎨",
    "ศิลปะและนันทนาการ": "🎨",
    "คอมพิวเตอร์": "💻",
    "เทคโนโลยี": "⚙️",
    "ความรู้ทั่วไป": "💡",
    "สุขภาพ": "🩺",
    "การเกษตร": "🌾",
    "กฎหมาย": "⚖️",
    "ธุรกิจ": "💼",
    "การท่องเที่ยว": "🧳"
  };

  const BOOK_EMOJI_BY_DEWEY = {
    0: "💡",
    1: "🧠",
    2: "🙏",
    3: "🌏",
    4: "🗣️",
    5: "🔬",
    6: "⚙️",
    7: "🎨",
    8: "📖",
    9: "🏛️"
  };

  const BOOK_EMOJI_KEYWORDS = [
    ["เจ้าชาย", "🤴"],
    ["แฮร์รี่", "🧙"],
    ["พอตเตอร์", "🧙"],
    ["พ่อมด", "🧙"],
    ["เวทมนตร์", "🧙"],
    ["magic", "🧙"],
    ["ปราสาท", "🏰"],
    ["ปีเตอร์ แพน", "🧚"],
    ["peter pan", "🧚"],
    ["ประวัติศาสตร์", "🏛️"],
    ["วิทยาศาสตร์", "🔬"],
    ["ภาษาอังกฤษ", "🗣️"],
    ["ภาษา", "🗣️"],
    ["พ่อรวย", "💰"],
    ["การเงิน", "💰"],
    ["ลงทุน", "📈"],
    ["หุ้น", "📈"],
    ["ชีวิต", "🌱"],
    ["พัฒนาตนเอง", "🌱"],
    ["คู่มือมนุษย์", "🧘"],
    ["ปรัชญา", "🧘"],
    ["ธรรม", "🧘"],
    ["พุทธ", "🧘"],
    ["ศาสนา", "🙏"],
    ["คอมพิวเตอร์", "💻"],
    ["โปรแกรม", "💻"],
    ["coding", "💻"],
    ["อาหาร", "🍳"],
    ["ทำอาหาร", "🍳"],
    ["ท่องเที่ยว", "🧳"],
    ["เดินทาง", "🧳"],
    ["ดนตรี", "🎵"],
    ["กีฬา", "⚽"],
    ["ฟุตบอล", "⚽"],
    ["สุขภาพ", "🩺"],
    ["การแพทย์", "🩺"],
    ["กฎหมาย", "⚖️"],
    ["ธุรกิจ", "💼"],
    ["เกษตร", "🌾"],
    ["นิทาน", "🧸"],
    ["เด็ก", "🧸"]
  ];

  function bookEmoji(book) {
    const title = String((book && book.title) || "").trim().toLowerCase();
    if (title) {
      for (const [keyword, emoji] of BOOK_EMOJI_KEYWORDS) {
        if (title.includes(keyword.toLowerCase())) return emoji;
      }
    }
    const category = String((book && book.category) || "").trim();
    if (BOOK_EMOJI_BY_CATEGORY[category]) return BOOK_EMOJI_BY_CATEGORY[category];
    const partialCategory = Object.keys(BOOK_EMOJI_BY_CATEGORY).find((key) => category.includes(key));
    if (partialCategory) return BOOK_EMOJI_BY_CATEGORY[partialCategory];
    const info = deweyInfo(book && book.dewey) || deweyInfo(inferDewey(book));
    if (info && BOOK_EMOJI_BY_DEWEY[info.mainIndex]) return BOOK_EMOJI_BY_DEWEY[info.mainIndex];
    return "📚";
  }

  /* =========================================================
     วันที่ (ใช้เวลาท้องถิ่น และแสดงปี พ.ศ.)
     ========================================================= */

  const THAI_MONTHS_SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const THAI_MONTHS_LONG = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
  const THAI_DAYS_LONG = ["วันอาทิตย์", "วันจันทร์", "วันอังคาร", "วันพุธ", "วันพฤหัสบดี", "วันศุกร์", "วันเสาร์"];

  function toISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function parseISO(iso) {
    const [year, month, day] = String(iso).split("-").map(Number);
    return new Date(year, (month || 1) - 1, day || 1);
  }

  function todayISO() {
    return toISO(new Date());
  }

  function addDaysISO(iso, days) {
    const date = parseISO(iso);
    date.setDate(date.getDate() + days);
    return toISO(date);
  }

  function diffDays(fromISO, toISODate) {
    return Math.round((parseISO(toISODate).getTime() - parseISO(fromISO).getTime()) / 86400000);
  }

  function formatThaiDate(iso, style = "short") {
    if (!iso) return "—";
    const date = parseISO(iso);
    const months = style === "long" ? THAI_MONTHS_LONG : THAI_MONTHS_SHORT;
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear() + 543}`;
  }

  function formatThaiFullDate(iso) {
    const date = parseISO(iso);
    return `${THAI_DAYS_LONG[date.getDay()]}ที่ ${date.getDate()} ${THAI_MONTHS_LONG[date.getMonth()]} ${date.getFullYear() + 543}`;
  }

  function formatThaiDateTime(isoString) {
    if (!isoString) return "ยังไม่เคยเข้าใช้";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "—";
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${date.getDate()} ${THAI_MONTHS_SHORT[date.getMonth()]} ${date.getFullYear() + 543} ${hours}:${minutes} น.`;
  }

  function greetingText() {
    const hour = new Date().getHours();
    if (hour < 12) return "สวัสดีตอนเช้า";
    if (hour < 17) return "สวัสดีตอนบ่าย";
    return "สวัสดีตอนเย็น";
  }

  /* =========================================================
     ระบบเลขหมู่ดิวอี้ (Dewey Decimal Classification)
     ========================================================= */

  function deweyInfo(value) {
    const code = String(value ?? "").trim();
    if (!DEWEY_PATTERN.test(code)) return null;
    const mainIndex = Math.floor(Number(code) / 100);
    const main = DDC_CLASSES[mainIndex];
    return main ? { code, mainIndex, main } : null;
  }

  function inferDewey(book) {
    if (book && SEED_DEWEY_BY_ID[book.id]) return SEED_DEWEY_BY_ID[book.id];
    const category = String((book && book.category) || "").trim();
    return DEFAULT_DEWEY_BY_CATEGORY[category] || "000";
  }

  function normalizeDewey(book) {
    const info = deweyInfo(book && book.dewey);
    return info ? info.code : inferDewey(book);
  }

  /* =========================================================
     ข้อมูลจำลองเริ่มต้น (สอดคล้องกับสต็อกและรายการยืม)
     ========================================================= */

  function buildSeedData() {
    const iso = (offset) => addDaysISO(todayISO(), offset);
    const now = Date.now();

    return {
      version: 2,
      books: [
        { id: "b1", code: "978-616-181-2345", title: "เจ้าชายน้อย", author: "อองตวน เดอ แซ็งแต็กซูเปรี", category: "วรรณกรรม", dewey: "843.912", year: 2562, total: 5, available: 5 },
        { id: "b2", code: "978-974-312-345-6", title: "สี่แผ่นดิน", author: "ม.ร.ว. คึกฤทธิ์ ปราโมช", category: "วรรณกรรม", dewey: "895.913", year: 2561, total: 4, available: 3 },
        { id: "b3", code: "978-616-381-234-1", title: "แฮร์รี่ พอตเตอร์ กับศิลาอาถรรพ์", author: "เจ. เค. โรว์ลิง", category: "แฟนตาซี", dewey: "823.914", year: 2563, total: 6, available: 6 },
        { id: "b4", code: "978-974-123-456-7", title: "คู่มือมนุษย์", author: "พุทธทาสภิกขุ", category: "ปรัชญา", dewey: "294.3444", year: 2560, total: 3, available: 2 },
        { id: "b5", code: "978-616-456-789-0", title: "ชีวิตที่ออกแบบได้", author: "บิล เบอร์เนตต์ และ เดฟ อีแวนส์", category: "พัฒนาตนเอง", dewey: "158.1", year: 2564, total: 4, available: 4 },
        { id: "b6", code: "978-616-555-010-2", title: "ประวัติศาสตร์ไทยฉบับกระชับ", author: "ชาญวิทย์ เกษตรศิริ", category: "ประวัติศาสตร์", dewey: "959.3", year: 2559, total: 1, available: 0 },
        { id: "b7", code: "978-616-777-020-3", title: "วิทยาศาสตร์ในชีวิตประจำวัน", author: "นำชัย ชีววิวรรธน์", category: "วิทยาศาสตร์", dewey: "500", year: 2565, total: 3, available: 3 },
        { id: "b8", code: "978-616-888-030-4", title: "พ่อรวยสอนลูก", author: "โรเบิร์ต ที. คิโยซากิ", category: "การเงิน", dewey: "332.024", year: 2561, total: 4, available: 4 },
        { id: "b9", code: "978-616-999-040-5", title: "ภาษาอังกฤษง่ายนิดเดียว", author: "ครูหวาน", category: "การศึกษา", dewey: "428.24", year: 2566, total: 5, available: 5 },
        { id: "b10", code: "978-616-222-050-6", title: "ปีเตอร์ แพน", author: "เจ. เอ็ม. แบร์รี", category: "แฟนตาซี", dewey: "823.912", year: 2558, total: 3, available: 3 }
      ],
      members: [
        { id: "m1", code: "M-001", name: "อารยา วัฒนกุล", phone: "081-234-5601", email: "araya.w@example.com", type: "นักเรียน" },
        { id: "m2", code: "M-002", name: "ณัฐวุฒิ ศรีสุวรรณ", phone: "089-345-6702", email: "nattawut.s@example.com", type: "นักศึกษา" },
        { id: "m3", code: "M-003", name: "ปัณณธร ใจดี", phone: "062-456-7803", email: "pannathorn.j@example.com", type: "บุคคลทั่วไป" },
        { id: "m4", code: "M-004", name: "พิมพ์ชนก บุญมี", phone: "085-567-8904", email: "pimchanok.b@example.com", type: "นักเรียน" },
        { id: "m5", code: "M-005", name: "ธนกร เลิศวิไล", phone: "091-678-9005", email: "thanakorn.l@example.com", type: "นักศึกษา" }
      ],
      loans: [
        {
          id: "l1", bookId: "b4", memberId: "m2",
          bookCode: "978-974-123-456-7", bookTitle: "คู่มือมนุษย์",
          memberCode: "M-002", memberName: "ณัฐวุฒิ ศรีสุวรรณ",
          borrowDate: iso(-12), dueDate: iso(-5), returnDate: null, fine: 0,
          createdAt: now - 12 * 86400000
        },
        {
          id: "l2", bookId: "b2", memberId: "m1",
          bookCode: "978-974-312-345-6", bookTitle: "สี่แผ่นดิน",
          memberCode: "M-001", memberName: "อารยา วัฒนกุล",
          borrowDate: iso(-6), dueDate: iso(1), returnDate: null, fine: 0,
          createdAt: now - 6 * 86400000
        },
        {
          id: "l3", bookId: "b6", memberId: "m3",
          bookCode: "978-616-555-010-2", bookTitle: "ประวัติศาสตร์ไทยฉบับกระชับ",
          memberCode: "M-003", memberName: "ปัณณธร ใจดี",
          borrowDate: iso(-1), dueDate: iso(6), returnDate: null, fine: 0,
          createdAt: now - 86400000
        },
        {
          id: "l4", bookId: "b7", memberId: "m5",
          bookCode: "978-616-777-020-3", bookTitle: "วิทยาศาสตร์ในชีวิตประจำวัน",
          memberCode: "M-005", memberName: "ธนกร เลิศวิไล",
          borrowDate: iso(-20), dueDate: iso(-13), returnDate: iso(-15), fine: 0,
          createdAt: now - 20 * 86400000
        }
      ],
      settings: { loanDays: LOAN_DAYS, finePerDay: FINE_PER_DAY }
    };
  }

  function normalizeSettings(rawSettings) {
    const source = rawSettings && typeof rawSettings === "object" ? rawSettings : {};
    const loanDays = Number(source.loanDays);
    const finePerDay = Number(source.finePerDay);
    return {
      loanDays: Number.isInteger(loanDays) && loanDays >= 1 && loanDays <= 30 ? loanDays : LOAN_DAYS,
      finePerDay: Number.isInteger(finePerDay) && finePerDay >= 0 && finePerDay <= 100 ? finePerDay : FINE_PER_DAY
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildSeedData();
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.books) || !Array.isArray(data.members) || !Array.isArray(data.loans)) {
        return buildSeedData();
      }
      data.books.forEach((book) => { book.dewey = normalizeDewey(book); });
      return {
        version: 2,
        books: data.books,
        members: data.members,
        loans: data.loans,
        settings: normalizeSettings(data.settings)
      };
    } catch (error) {
      return buildSeedData();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      showToast("บันทึกข้อมูลไม่สำเร็จ", "error", "อุปกรณ์อาจไม่ให้พื้นที่จัดเก็บข้อมูล กรุณาตรวจสอบการตั้งค่าเบราว์เซอร์");
    }
  }

  function getLoanDays() {
    const value = Number(state.settings && state.settings.loanDays);
    return Number.isInteger(value) && value >= 1 && value <= 30 ? value : LOAN_DAYS;
  }

  function getFinePerDay() {
    const value = Number(state.settings && state.settings.finePerDay);
    return Number.isInteger(value) && value >= 0 && value <= 100 ? value : FINE_PER_DAY;
  }

  /* =========================================================
     บัญชีผู้ใช้งานและเซสชัน (ต้นแบบสำหรับสาธิตในอุปกรณ์)
     ========================================================= */

  function buildSeedAccounts() {
    const now = Date.now();
    return [
      { id: "u1", username: "admin", displayName: "คุณบรรณารักษ์", role: "admin", password: "admin1234", active: true, createdAt: now - 30 * 86400000, lastLogin: null },
      { id: "u2", username: "user", displayName: "ผู้ใช้งาน", role: "staff", password: "user1234", active: true, createdAt: now - 12 * 86400000, lastLogin: null },
      { id: "u3", username: "trainee", displayName: "นักศึกษาฝึกงาน", role: "staff", password: "trainee1234", active: false, createdAt: now - 5 * 86400000, lastLogin: null }
    ];
  }

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (!raw) return buildSeedAccounts();
      const data = JSON.parse(raw);
      if (!Array.isArray(data) || !data.length) return buildSeedAccounts();
      const valid = data.filter((item) => item && typeof item.username === "string" && typeof item.password === "string");
      if (!valid.length) return buildSeedAccounts();
      // อัปเดตบัญชีเดิมในเครื่องให้เป็นชุดบัญชีล่าสุด (ผู้ดูแลระบบ และ ผู้ใช้งาน)
      let changed = false;
      valid.forEach((item) => {
        if (item.id === "u1" && item.username === "user" && item.password === "user1234") {
          item.username = "admin";
          item.password = "admin1234";
          changed = true;
        }
        if (item.id === "u2" && item.username === "staff" && item.password === "staff1234") {
          item.username = "user";
          item.displayName = "ผู้ใช้งาน";
          item.password = "user1234";
          changed = true;
        }
      });
      if (changed) {
        try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(valid)); } catch (error) { /* ไม่สามารถบันทึกได้ */ }
      }
      return valid;
    } catch (error) {
      return buildSeedAccounts();
    }
  }

  let accounts = loadAccounts();
  let currentUser = null;

  function saveAccounts() {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (error) {
      showToast("บันทึกข้อมูลผู้ใช้งานไม่สำเร็จ", "error", "อุปกรณ์อาจไม่ให้พื้นที่จัดเก็บข้อมูล กรุณาตรวจสอบการตั้งค่าเบราว์เซอร์");
    }
  }

  const ui = {
    bookSearch: "",
    bookCategory: "all",
    bookDewey: "all",
    bookStatus: "all",
    deweyClass: "all",
    memberSearch: "",
    memberType: "all",
    historySearch: "",
    historyStatus: "all",
    borrowMember: "",
    borrowBook: ""
  };

  let currentRoute = "dashboard";
  let pageAnimTimer = null;
  let currentModal = null;
  let lastFocusedElement = null;

  /* =========================================================
     การคำนวณสถานะ ยอดรวม และค่าปรับ
     ========================================================= */

  function getLoanStatus(loan, today = todayISO()) {
    if (loan.returnDate) return "returned";
    if (loan.dueDate < today) return "overdue";
    return "borrowed";
  }

  function getDaysLate(loan, today = todayISO()) {
    const endDate = loan.returnDate || today;
    const late = diffDays(loan.dueDate, endDate);
    return late > 0 ? late : 0;
  }

  function getLoanFine(loan, today = todayISO()) {
    if (loan.returnDate) {
      return typeof loan.fine === "number" && Number.isFinite(loan.fine)
        ? loan.fine
        : getDaysLate(loan, today) * getFinePerDay();
    }
    return getLoanStatus(loan, today) === "overdue" ? getDaysLate(loan, today) * getFinePerDay() : 0;
  }

  function getStats() {
    const today = todayISO();
    const activeLoans = state.loans.filter((loan) => !loan.returnDate);
    const overdueLoans = activeLoans.filter((loan) => getLoanStatus(loan, today) === "overdue");
    const dueSoonLoans = activeLoans.filter((loan) => {
      const daysLeft = diffDays(today, loan.dueDate);
      return daysLeft >= 0 && daysLeft <= 2;
    });

    const totalCopies = state.books.reduce((sum, book) => sum + Number(book.total || 0), 0);
    const availableCopies = state.books.reduce((sum, book) => sum + Number(book.available || 0), 0);
    const overdueFine = overdueLoans.reduce((sum, loan) => sum + getLoanFine(loan, today), 0);

    const memberCounts = {};
    MEMBER_TYPES.forEach((type) => { memberCounts[type] = 0; });
    state.members.forEach((member) => {
      if (memberCounts[member.type] !== undefined) memberCounts[member.type] += 1;
    });

    return {
      today,
      titleCount: state.books.length,
      totalCopies,
      availableCopies,
      borrowedCopies: activeLoans.length,
      memberCount: state.members.length,
      memberCounts,
      overdueCount: overdueLoans.length,
      overdueFine,
      dueSoonCount: dueSoonLoans.length,
      outOfStockCount: state.books.filter((book) => Number(book.available) <= 0).length
    };
  }

  function syncLoanSnapshots() {
    const bookMap = new Map(state.books.map((book) => [book.id, book]));
    const memberMap = new Map(state.members.map((member) => [member.id, member]));
    state.loans.forEach((loan) => {
      const book = bookMap.get(loan.bookId);
      if (book) {
        loan.bookCode = book.code;
        loan.bookTitle = book.title;
      }
      const member = memberMap.get(loan.memberId);
      if (member) {
        loan.memberCode = member.code;
        loan.memberName = member.name;
      }
    });
  }

  function activeLoanCountForBook(bookId) {
    return state.loans.filter((loan) => loan.bookId === bookId && !loan.returnDate).length;
  }

  function activeLoanCountForMember(memberId) {
    return state.loans.filter((loan) => loan.memberId === memberId && !loan.returnDate).length;
  }

  function totalLoanCountForMember(memberId) {
    return state.loans.filter((loan) => loan.memberId === memberId).length;
  }

  /* =========================================================
     ตัวสร้างส่วนประกอบ HTML ที่ใช้ซ้ำ
     ========================================================= */

  function bookThumb(book, extraClass = "") {
    const tone = hashString(book.category || book.title) % 6;
    return `<div class="book-thumb bt-${tone} ${extraClass}" aria-hidden="true"><span>${bookEmoji(book)}</span></div>`;
  }

  function avatarHtml(name) {
    const tone = hashString(name) % 6;
    return `<div class="avatar av-${tone}" aria-hidden="true">${esc(initialOf(name))}</div>`;
  }

  function loanStatusBadge(status) {
    if (status === "overdue") return `<span class="badge badge-red"><span class="badge-dot"></span>เกินกำหนด</span>`;
    if (status === "returned") return `<span class="badge badge-green"><span class="badge-dot"></span>คืนแล้ว</span>`;
    return `<span class="badge badge-blue"><span class="badge-dot"></span>กำลังยืม</span>`;
  }

  function stockBadge(available) {
    return Number(available) > 0
      ? `<span class="badge badge-green"><span class="badge-dot"></span>พร้อมให้ยืม</span>`
      : `<span class="badge badge-red"><span class="badge-dot"></span>ถูกยืมหมด</span>`;
  }

  function memberTypeBadge(type) {
    if (type === "นักเรียน") return `<span class="tag tag-sky">นักเรียน</span>`;
    if (type === "นักศึกษา") return `<span class="tag tag-indigo">นักศึกษา</span>`;
    return `<span class="tag tag-slate">บุคคลทั่วไป</span>`;
  }

  function emptyState({ iconName = "inbox", title, text, actionHtml = "", tone = "" }) {
    return `
      <div class="empty-state">
        <div class="empty-icon ${tone}">${icon(iconName, 30)}</div>
        <h3>${title}</h3>
        <p>${text}</p>
        ${actionHtml}
      </div>`;
  }

  /* =========================================================
     การแจ้งเตือน (Toast)
     ========================================================= */

  const TOAST_META = {
    success: { icon: "checkCircle", title: "สำเร็จ" },
    error: { icon: "alertCircle", title: "แจ้งเตือน" },
    warning: { icon: "alertTriangle", title: "โปรดตรวจสอบ" },
    info: { icon: "info", title: "ข้อมูล" }
  };

  function dismissToast(element) {
    if (!element || element.classList.contains("leaving")) return;
    element.classList.add("leaving");
    window.setTimeout(() => element.remove(), 220);
  }

  function showToast(message, type = "success", detail = "") {
    const root = $("#toastRoot");
    if (!root) return;

    while (root.children.length >= 3) {
      root.firstElementChild.remove();
    }

    const meta = TOAST_META[type] || TOAST_META.info;
    const life = type === "error" ? 5200 : 4200;
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.setAttribute("role", type === "error" ? "alert" : "status");
    toast.style.setProperty("--toast-life", `${life}ms`);
    toast.innerHTML = `
      <div class="toast-icon">${icon(meta.icon, 18)}</div>
      <div class="toast-body">
        <div class="toast-title">${esc(message)}</div>
        ${detail ? `<div class="toast-detail">${esc(detail)}</div>` : ""}
      </div>
      <button class="toast-close" type="button" data-toast-close aria-label="ปิดการแจ้งเตือน">${icon("x", 15)}</button>
      <span class="toast-progress" aria-hidden="true"></span>
    `;
    root.appendChild(toast);

    window.setTimeout(() => dismissToast(toast), life);
  }

  /* =========================================================
     หน้าต่าง Modal และการตรวจสอบฟอร์ม
     ========================================================= */

  function openModal(html, options = {}) {
    const root = $("#modalRoot");
    if (!root) return;
    if (!currentModal) lastFocusedElement = document.activeElement;

    currentModal = { type: options.type || "generic", id: options.id || null };
    root.innerHTML = `<div class="modal-backdrop"><div class="modal ${options.size === "wide" ? "modal-wide" : options.size === "sm" ? "modal-sm" : ""}" role="dialog" aria-modal="true" aria-labelledby="modalTitle">${html}</div></div>`;
    document.body.classList.add("modal-open");

    window.setTimeout(() => {
      const modal = $(".modal", root);
      if (!modal) return;
      const focusTarget = $("[data-autofocus]", modal) || $("input:not([type=hidden]), select, button.btn-primary, button", modal);
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }, 40);
  }

  function closeModal() {
    const root = $("#modalRoot");
    if (!root) return;
    root.innerHTML = "";
    document.body.classList.remove("modal-open");
    currentModal = null;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function" && document.contains(lastFocusedElement)) {
      lastFocusedElement.focus({ preventScroll: true });
    }
    lastFocusedElement = null;
  }

  function setFieldError(id, message) {
    const input = document.getElementById(id);
    if (!input) return;
    const field = input.closest(".field");
    if (!field) return;
    field.classList.remove("invalid");
    void field.offsetWidth;
    field.classList.add("invalid");
    const error = field.querySelector(".field-error");
    if (error) error.textContent = message;
    input.setAttribute("aria-invalid", "true");
  }

  function clearFieldError(id) {
    const input = document.getElementById(id);
    if (!input) return;
    const field = input.closest(".field");
    if (!field) return;
    field.classList.remove("invalid");
    const error = field.querySelector(".field-error");
    if (error) error.textContent = "";
    input.removeAttribute("aria-invalid");
  }

  function clearFormErrors(form) {
    if (!form) return;
    $$(".field.invalid", form).forEach((field) => field.classList.remove("invalid"));
    $$(".field-error", form).forEach((error) => { error.textContent = ""; });
    $$("[aria-invalid]", form).forEach((input) => input.removeAttribute("aria-invalid"));
  }

  function focusFirstInvalid(form) {
    if (!form) return;
    const target = $(".field.invalid input, .field.invalid select", form);
    if (target) target.focus();
  }

  /* =========================================================
     หน้าแดชบอร์ด
     ========================================================= */

  function sortLoansRecent(loans) {
    return [...loans].sort((a, b) => {
      const timeA = Number(a.createdAt || 0) || parseISO(a.borrowDate).getTime();
      const timeB = Number(b.createdAt || 0) || parseISO(b.borrowDate).getTime();
      return timeB - timeA;
    });
  }

  function getAttentionLoans() {
    const today = todayISO();
    return state.loans
      .filter((loan) => !loan.returnDate)
      .filter((loan) => getLoanStatus(loan, today) === "overdue" || diffDays(today, loan.dueDate) <= 2)
      .sort((a, b) => {
        const aOver = getLoanStatus(a, today) === "overdue" ? 0 : 1;
        const bOver = getLoanStatus(b, today) === "overdue" ? 0 : 1;
        if (aOver !== bOver) return aOver - bOver;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }

  function getCategoryTotals() {
    const map = new Map();
    state.books.forEach((book) => {
      map.set(book.category, (map.get(book.category) || 0) + Number(book.total || 0));
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }

  function renderRecentRows(loans) {
    const today = todayISO();
    return loans.map((loan) => {
      const status = getLoanStatus(loan, today);
      const late = status === "overdue" ? getDaysLate(loan, today) : 0;
      const book = state.books.find((item) => item.id === loan.bookId) || { title: loan.bookTitle, category: "", author: loan.bookCode };
      return `
        <tr>
          <td class="cell-main" data-label="ผู้ยืม">
            <div class="cell-val">
              <div class="person-cell">
                ${avatarHtml(loan.memberName)}
                <div>
                  <div class="cell-title">${esc(loan.memberName)}</div>
                  <div class="cell-sub">${esc(loan.memberCode || "")}</div>
                </div>
              </div>
            </div>
          </td>
          <td data-label="หนังสือ">
            <div class="cell-val">
              <div class="cell-stack">
                <span class="cell-title">${esc(loan.bookTitle)}</span>
                <span class="cell-sub">${esc(loan.bookCode || "")}</span>
              </div>
            </div>
          </td>
          <td data-label="กำหนดคืน">
            <div class="cell-val">
              <div class="cell-stack">
                <span class="${status === "overdue" ? "text-danger text-strong" : ""}">${formatThaiDate(loan.dueDate)}</span>
                ${status === "overdue" ? `<span class="cell-sub text-danger">เลยกำหนด ${late} วัน</span>` : status === "returned" ? `<span class="cell-sub">คืนเมื่อ ${formatThaiDate(loan.returnDate)}</span>` : ""}
              </div>
            </div>
          </td>
          <td data-label="สถานะ">
            <div class="cell-val">${loanStatusBadge(status)}</div>
          </td>
        </tr>`;
    }).join("");
  }

  function renderAttentionItems() {
    const today = todayISO();
    const items = getAttentionLoans().slice(0, 3);
    if (!items.length) {
      return `
        <div class="attention-empty">
          <div class="empty-icon">${icon("checkCircle", 24)}</div>
          <strong>ทุกอย่างเรียบร้อยดี</strong>
          <p>ไม่มีหนังสือที่เกินกำหนดหรือใกล้ครบกำหนดในขณะนี้</p>
        </div>`;
    }

    return items.map((loan) => {
      const overdue = getLoanStatus(loan, today) === "overdue";
      const late = overdue ? getDaysLate(loan, today) : 0;
      const left = diffDays(today, loan.dueDate);
      const meta = overdue
        ? `<p class="att-meta text-danger">เกินกำหนด ${late} วัน • ค่าปรับประมาณ ${formatBaht(getLoanFine(loan, today))}</p>`
        : `<p class="att-meta" style="color:#9a5b0b">${left === 0 ? "ครบกำหนดคืนวันนี้" : `เหลือเวลาอีก ${left} วัน`}</p>`;
      return `
        <div class="attention-item ${overdue ? "is-danger" : "is-soon"}">
          <div class="attention-mark">${icon(overdue ? "alertCircle" : "clock", 16)}</div>
          <div class="attention-body">
            <strong>${esc(loan.bookTitle)}</strong>
            <p>${esc(loan.memberName)} • กำหนดคืน ${formatThaiDate(loan.dueDate)}</p>
            ${meta}
          </div>
        </div>`;
    }).join("");
  }

  function renderCategoryBars() {
    const totals = getCategoryTotals();
    if (!totals.length) return `<p class="card-sub" style="padding:0 24px 22px">ยังไม่มีข้อมูลหนังสือในคลัง</p>`;

    const top = totals.slice(0, 5);
    const rest = totals.slice(5).reduce((sum, item) => sum + item[1], 0);
    const rows = [...top];
    if (rest > 0) rows.push(["อื่น ๆ", rest]);
    const max = Math.max(...rows.map((item) => item[1]), 1);

    return `<div class="category-list">${rows.map(([label, count]) => `
      <div class="category-item">
        <div class="category-head"><span>${esc(label)}</span><strong>${formatNumber(count)} เล่ม</strong></div>
        <div class="category-track"><span class="category-fill" style="width:${Math.max(6, Math.round((count / max) * 100))}%"></span></div>
      </div>`).join("")}</div>`;
  }

  function renderDashboard() {
    const stats = getStats();
    const recent = sortLoansRecent(state.loans).slice(0, 6);
    const memberFoot = `${stats.memberCounts["นักเรียน"]} นักเรียน • ${stats.memberCounts["นักศึกษา"]} นักศึกษา • ${stats.memberCounts["บุคคลทั่วไป"]} บุคคลทั่วไป`;

    const recentContent = recent.length
      ? `
        <div class="table-wrap responsive">
          <table class="data-table" aria-label="รายการยืม–คืนล่าสุด">
            <thead>
              <tr><th scope="col">ผู้ยืม</th><th scope="col">หนังสือ</th><th scope="col">กำหนดคืน</th><th scope="col">สถานะ</th></tr>
            </thead>
            <tbody>${renderRecentRows(recent)}</tbody>
          </table>
        </div>`
      : emptyState({ iconName: "inbox", title: "ยังไม่มีรายการยืม–คืน", text: "เมื่อมีการยืมหนังสือ รายการล่าสุดจะแสดงอยู่ที่นี่", actionHtml: `<button class="btn btn-primary btn-sm" type="button" data-action="navigate" data-route="borrow">${icon("bookPlus", 16)} เริ่มทำรายการยืม</button>` });

    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">ภาพรวมประจำวัน</p>
          <h1 class="page-title display">${greetingText()}, <span class="nowrap">คุณบรรณารักษ์</span></h1>
          <p class="page-sub">${formatThaiFullDate(stats.today)} • ภาพรวมห้องสมุดของคุณอัปเดตอัตโนมัติ</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" type="button" data-action="navigate" data-route="borrow">${icon("bookPlus", 18)} ยืมหนังสือ</button>
          <button class="btn btn-secondary" type="button" data-action="navigate" data-route="return">${icon("return", 18)} คืนหนังสือ</button>
        </div>
      </section>

      <section class="stats-grid" aria-label="สถิติภาพรวม">
        <article class="stat-card stat-primary">
          <div class="stat-top">
            <div class="stat-icon">${icon("library", 22)}</div>
            <span class="stat-chip">${formatNumber(stats.titleCount)} ชื่อเรื่อง</span>
          </div>
          <div>
            <p class="stat-label">หนังสือทั้งหมด</p>
            <p class="stat-value">${formatNumber(stats.totalCopies)}<span class="stat-unit">เล่ม</span></p>
          </div>
          <p class="stat-foot">${icon("checkCircle", 15)} พร้อมให้ยืม ${formatNumber(stats.availableCopies)} เล่ม</p>
        </article>

        <article class="stat-card stat-sky">
          <div class="stat-top">
            <div class="stat-icon">${icon("bookOpen", 22)}</div>
            <span class="stat-chip">${stats.dueSoonCount > 0 ? "ใกล้ครบกำหนด" : "ตรงเวลา"}</span>
          </div>
          <div>
            <p class="stat-label">หนังสือที่กำลังถูกยืม</p>
            <p class="stat-value">${formatNumber(stats.borrowedCopies)}<span class="stat-unit">เล่ม</span></p>
          </div>
          <p class="stat-foot">${icon(stats.dueSoonCount > 0 ? "clock" : "info", 15)} ${stats.dueSoonCount > 0 ? `ใกล้ครบกำหนดคืน ${formatNumber(stats.dueSoonCount)} รายการ (ภายใน 2 วัน)` : `คิดเป็น ${formatNumber(stats.totalCopies ? Math.round((stats.borrowedCopies / stats.totalCopies) * 100) : 0)}% ของหนังสือในคลัง`}</p>
        </article>

        <article class="stat-card stat-indigo">
          <div class="stat-top">
            <div class="stat-icon">${icon("users", 22)}</div>
            <span class="stat-chip">${formatNumber(stats.memberCount)} คน</span>
          </div>
          <div>
            <p class="stat-label">สมาชิกทั้งหมด</p>
            <p class="stat-value">${formatNumber(stats.memberCount)}<span class="stat-unit">คน</span></p>
          </div>
          <p class="stat-foot">${icon("users", 15)} ${memberFoot}</p>
        </article>

        <article class="stat-card ${stats.overdueCount > 0 ? "stat-danger" : "stat-success"}">
          <div class="stat-top">
            <div class="stat-icon">${icon(stats.overdueCount > 0 ? "alertTriangle" : "checkCircle", 22)}</div>
            <span class="stat-chip">${stats.overdueCount > 0 ? "ต้องติดตาม" : "ตรงเวลา"}</span>
          </div>
          <div>
            <p class="stat-label">รายการเกินกำหนดคืน</p>
            <p class="stat-value">${formatNumber(stats.overdueCount)}<span class="stat-unit">รายการ</span></p>
          </div>
          <p class="stat-foot">${icon(stats.overdueCount > 0 ? "alertCircle" : "checkCircle", 15)} ${stats.overdueCount > 0 ? `ค่าปรับประมาณ ${formatBaht(stats.overdueFine)}` : "ไม่มีรายการค้างส่ง"}</p>
        </article>
      </section>

      <section class="dash-grid">
        <div class="card recent-card">
          <div class="card-head">
            <div>
              <h2 class="card-title">รายการยืม–คืนล่าสุด</h2>
              <p class="card-sub">แสดง ${formatNumber(recent.length)} รายการล่าสุดจากทั้งหมด ${formatNumber(state.loans.length)} รายการ</p>
            </div>
            <button class="link-btn" type="button" data-action="navigate" data-route="history">ดูประวัติทั้งหมด ${icon("arrowRight", 15)}</button>
          </div>
          ${recentContent}
        </div>

        <div class="dash-side">
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">ต้องติดตาม</h2>
                <p class="card-sub">รายการเกินกำหนดและใกล้ครบกำหนดคืน</p>
              </div>
              <button class="link-btn" type="button" data-action="navigate" data-route="return">ไปที่หน้าคืน ${icon("arrowUpRight", 15)}</button>
            </div>
            <div class="attention-list">${renderAttentionItems()}</div>
          </div>

          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">หนังสือตามหมวดหมู่</h2>
                <p class="card-sub">สัดส่วนจำนวนเล่มทั้งหมดในคลัง</p>
              </div>
            </div>
            ${renderCategoryBars()}
          </div>
        </div>
      </section>`;
  }

  /* =========================================================
     หน้ายืมหนังสือ
     ========================================================= */

  function getBorrowSelection() {
    const member = state.members.find((item) => item.id === ui.borrowMember) || null;
    const book = state.books.find((item) => item.id === ui.borrowBook) || null;
    if (!member) ui.borrowMember = "";
    if (!book || Number(book.available) <= 0) ui.borrowBook = "";
    return { member, book };
  }

  function borrowSummaryHtml() {
    const { member, book } = getBorrowSelection();
    const today = todayISO();
    const loanDays = getLoanDays();
    const finePerDay = getFinePerDay();
    const dueDate = addDaysISO(today, loanDays);
    const fineWarning = `หากเกินกำหนดมีค่าปรับวันละ ${finePerDay} บาท`;

    const bookBlock = book
      ? `
        <div class="summary-book">
          ${bookThumb(book, "lg")}
          <div class="summary-book-info">
            <h3>${esc(book.title)}</h3>
            <p>${esc(book.author)} • ${esc(book.category)}</p>
            <span class="summary-stock">คงเหลือ ${formatNumber(book.available)} จาก ${formatNumber(book.total)} เล่ม</span>
          </div>
        </div>`
      : `
        <div class="summary-book placeholder">
          <div class="book-thumb ghost lg">${icon("bookOpen", 26)}</div>
          <div class="summary-book-info">
            <h3>ยังไม่ได้เลือกหนังสือ</h3>
            <p>เลือกหนังสือจากแบบฟอร์ม เพื่อดูรายละเอียดที่จะทำรายการยืม</p>
          </div>
        </div>`;

    const memberBlock = member
      ? `<div class="person-cell">${avatarHtml(member.name)}<div><div class="cell-title">${esc(member.name)}</div><div class="cell-sub">${esc(member.code)} • ${esc(member.type)}</div></div></div>`
      : `<span class="cell-sub">ยังไม่ได้เลือกสมาชิก</span>`;

    return `
      <div class="summary-head">
        <h2>สรุปการทำรายการ</h2>
        <span class="badge ${book && member ? "badge-blue" : "badge-gray"}">${book && member ? "พร้อมยืนยัน" : "รอเลือกข้อมูล"}</span>
      </div>
      <div class="summary-body">
        ${bookBlock}
        <div class="summary-list">
          <div class="summary-row"><span class="k">ผู้ยืม</span><div class="v">${memberBlock}</div></div>
          <div class="summary-row"><span class="k">วันที่ยืม</span><div class="v">${formatThaiDate(today)}<small>วันนี้</small></div></div>
          <div class="summary-row"><span class="k">กำหนดคืน</span><div class="v strong">${formatThaiDate(dueDate)}<small>ระยะเวลา ${loanDays} วัน</small></div></div>
          <div class="summary-row"><span class="k">ค่าปรับเกินกำหนด</span><div class="v">${finePerDay} บาท / วัน</div></div>
        </div>
        <div class="summary-note">
          ${icon("info", 16)}
          <span>กรุณาส่งคืนหนังสือภายใน ${loanDays} วัน นับจากวันที่ยืม ${fineWarning} ระบบจะตัดจำนวนคงเหลือทันทีเมื่อยืนยันการยืม</span>
        </div>
      </div>`;
  }

  function renderBorrowPage() {
    const today = todayISO();
    const loanDays = getLoanDays();
    const finePerDay = getFinePerDay();
    const dueDate = addDaysISO(today, loanDays);
    const availableBooks = state.books.filter((book) => Number(book.available) > 0);
    const { member: selectedMember, book: selectedBook } = getBorrowSelection();
    const canBorrow = state.members.length > 0 && availableBooks.length > 0;

    const memberOptions = state.members.length
      ? `<option value="">— เลือกสมาชิก —</option>` + state.members.map((member) =>
          `<option value="${esc(member.id)}" ${selectedMember && selectedMember.id === member.id ? "selected" : ""}>${esc(member.name)} • ${esc(member.code)} (${esc(member.type)})</option>`
        ).join("")
      : `<option value="">— ยังไม่มีข้อมูลสมาชิก —</option>`;

    let bookOptions = `<option value="">— เลือกหนังสือที่พร้อมให้ยืม —</option>`;
    if (availableBooks.length) {
      const groups = new Map();
      availableBooks.forEach((book) => {
        if (!groups.has(book.category)) groups.set(book.category, []);
        groups.get(book.category).push(book);
      });
      bookOptions += [...groups.entries()].map(([category, books]) => `
        <optgroup label="${esc(category)}">
          ${books.map((book) => `<option value="${esc(book.id)}" ${selectedBook && selectedBook.id === book.id ? "selected" : ""}>${esc(book.title)} — ${esc(book.author)} (เหลือ ${formatNumber(book.available)} เล่ม)</option>`).join("")}
        </optgroup>`).join("");
    } else {
      bookOptions = `<option value="">— ไม่มีหนังสือที่พร้อมให้ยืม —</option>`;
    }

    const memberWarning = state.members.length === 0
      ? `<div class="inline-note warning">${icon("alertCircle", 15)}<span>ยังไม่มีข้อมูลสมาชิกในระบบ กรุณาเพิ่มสมาชิกก่อนทำรายการยืม <button class="link-btn" type="button" data-action="navigate" data-route="members">ไปที่หน้าสมาชิก</button></span></div>`
      : "";
    const bookWarning = availableBooks.length === 0
      ? `<div class="inline-note warning">${icon("alertCircle", 15)}<span>${state.books.length === 0 ? "ยังไม่มีหนังสือในคลัง" : `หนังสือทุกเล่มถูกยืมอยู่หรือไม่พร้อมให้ยืม (${formatNumber(state.books.filter((book) => Number(book.available) <= 0).length)} ชื่อเรื่องถูกยืมหมด)`} <button class="link-btn" type="button" data-action="navigate" data-route="books">ไปที่จัดการหนังสือ</button></span></div>`
      : "";

    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">ทำรายการยืม–คืน</p>
          <h1 class="page-title">ยืมหนังสือ</h1>
          <p class="page-sub">เลือกสมาชิกและหนังสือที่ต้องการยืม ระบบกำหนดวันยืมเป็นวันนี้และคำนวณวันครบกำหนดคืนอัตโนมัติ</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" type="button" data-action="navigate" data-route="return">${icon("return", 18)} ไปที่หน้าคืนหนังสือ</button>
        </div>
      </section>

      <div class="borrow-grid">
        <section class="card borrow-form-card">
          <div class="card-head">
            <div>
              <h2 class="card-title">แบบฟอร์มยืมหนังสือ</h2>
              <p class="card-sub">กรอกข้อมูลให้ครบทั้ง 3 ขั้นตอน แล้วกดยืนยันการยืม</p>
            </div>
          </div>
          <form id="borrowForm" class="borrow-form" novalidate>
            <div class="form-step">
              <div class="step-head">
                <span class="step-num">1</span>
                <div>
                  <h3>เลือกสมาชิก</h3>
                  <p>ผู้ที่จะยืมหนังสือในครั้งนี้</p>
                </div>
              </div>
              <div class="field">
                <label for="borrowMember">สมาชิก <span class="req">*</span></label>
                <select id="borrowMember" name="memberId" ${state.members.length === 0 ? "disabled" : ""}>
                  ${memberOptions}
                </select>
                <p class="field-error" aria-live="polite"></p>
              </div>
              ${memberWarning}
            </div>

            <div class="form-step">
              <div class="step-head">
                <span class="step-num">2</span>
                <div>
                  <h3>เลือกหนังสือ</h3>
                  <p>แสดงเฉพาะหนังสือที่มีจำนวนคงเหลือพร้อมให้ยืม</p>
                </div>
              </div>
              <div class="field">
                <label for="borrowBook">หนังสือ <span class="req">*</span></label>
                <select id="borrowBook" name="bookId" ${availableBooks.length === 0 ? "disabled" : ""}>
                  ${bookOptions}
                </select>
                <p class="field-error" aria-live="polite"></p>
              </div>
              ${bookWarning}
            </div>

            <div class="form-step">
              <div class="step-head">
                <span class="step-num">3</span>
                <div>
                  <h3>รายละเอียดการยืม</h3>
                  <p>ระบบกำหนดวันยืมและวันครบกำหนดคืนให้อัตโนมัติ</p>
                </div>
              </div>
              <div class="date-grid" aria-label="รายละเอียดวันที่ยืม">
                <div class="date-box">
                  <span>วันที่ยืม</span>
                  <strong>${formatThaiDate(today)}</strong>
                  <small>วันนี้</small>
                </div>
                <div class="date-box highlight">
                  <span>กำหนดคืน</span>
                  <strong>${formatThaiDate(dueDate)}</strong>
                  <small>ยืมได้ ${loanDays} วัน</small>
                </div>
                <div class="date-box">
                  <span>ค่าปรับหากเกินกำหนด</span>
                  <strong>${finePerDay} บาท / วัน</strong>
                  <small>คำนวณอัตโนมัติเมื่อคืน</small>
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button class="btn btn-primary btn-lg" type="submit" ${canBorrow ? "" : "disabled"}>${icon("checkCircle", 19)} ยืนยันการยืมหนังสือ</button>
              <button class="btn btn-ghost btn-lg" type="button" data-action="reset-borrow">ล้างแบบฟอร์ม</button>
            </div>
          </form>
        </section>

        <aside class="card borrow-summary" id="borrowSummary" aria-live="polite">
          ${borrowSummaryHtml()}
        </aside>
      </div>`;
  }

  /* =========================================================
     หน้าคืนหนังสือ
     ========================================================= */

  function getActiveLoansSorted() {
    const today = todayISO();
    return state.loans
      .filter((loan) => !loan.returnDate)
      .sort((a, b) => {
        const aOver = getLoanStatus(a, today) === "overdue" ? 0 : 1;
        const bOver = getLoanStatus(b, today) === "overdue" ? 0 : 1;
        if (aOver !== bOver) return aOver - bOver;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }

  function renderReturnRows(loans) {
    const today = todayISO();
    const finePerDay = getFinePerDay();
    return loans.map((loan) => {
      const overdue = getLoanStatus(loan, today) === "overdue";
      const late = overdue ? getDaysLate(loan, today) : 0;
      const fine = getLoanFine(loan, today);
      const member = state.members.find((item) => item.id === loan.memberId) || { name: loan.memberName, code: loan.memberCode };
      const book = state.books.find((item) => item.id === loan.bookId) || { title: loan.bookTitle, code: loan.bookCode, category: "", author: "" };
      return `
        <tr class="return-row ${overdue ? "is-overdue" : ""}">
          <td class="cell-main" data-label="ผู้ยืม">
            <div class="cell-val">
              <div class="person-cell">
                ${avatarHtml(member.name)}
                <div>
                  <div class="cell-title">${esc(member.name)}</div>
                  <div class="cell-sub">${esc(member.code || loan.memberCode || "")}</div>
                </div>
              </div>
            </div>
          </td>
          <td data-label="หนังสือ">
            <div class="cell-val">
              <div class="book-cell">
                ${bookThumb(book)}
                <div>
                  <div class="cell-title">${esc(book.title)}</div>
                  <div class="cell-sub">${esc(loan.bookCode || "")}</div>
                </div>
              </div>
            </div>
          </td>
          <td data-label="กำหนดคืน">
            <div class="cell-val">${formatThaiDate(loan.dueDate)}</div>
          </td>
          <td data-label="สถานะ">
            <div class="cell-val">
              ${overdue
                ? `<span class="badge badge-red"><span class="badge-dot"></span>เกินกำหนด ${late} วัน</span>`
                : `<span class="badge badge-blue"><span class="badge-dot"></span>กำลังยืม</span>`}
            </div>
          </td>
          <td data-label="ค่าปรับ (ประมาณการ)">
            <div class="cell-val">
              ${overdue
                ? `<span class="fine-amount">${formatBaht(fine)}<small>${late} วัน × ${finePerDay} บาท</small></span>`
                : `<span class="fine-none">—</span>`}
            </div>
          </td>
          <td class="cell-actions" data-label="จัดการ">
            <div class="cell-val">
              <div class="row-actions">
                <button class="btn btn-primary btn-sm" type="button" data-action="confirm-return" data-id="${esc(loan.id)}">${icon("return", 16)} คืนหนังสือ</button>
              </div>
            </div>
          </td>
        </tr>`;
    }).join("");
  }

  function renderReturnPage() {
    const today = todayISO();
    const activeLoans = getActiveLoansSorted();
    const stats = getStats();
    const overdueActive = activeLoans.filter((loan) => getLoanStatus(loan, today) === "overdue");
    const overdueFine = overdueActive.reduce((sum, loan) => sum + getLoanFine(loan, today), 0);

    const content = activeLoans.length
      ? `
        <div class="table-wrap responsive return-table">
          <table class="data-table" aria-label="รายการที่กำลังยืม">
            <thead>
              <tr>
                <th scope="col">ผู้ยืม</th>
                <th scope="col">หนังสือ</th>
                <th scope="col">กำหนดคืน</th>
                <th scope="col">สถานะ</th>
                <th scope="col">ค่าปรับ (ประมาณการ)</th>
                <th scope="col">จัดการ</th>
              </tr>
            </thead>
            <tbody>${renderReturnRows(activeLoans)}</tbody>
          </table>
        </div>`
      : emptyState({
          iconName: "return",
          title: "ไม่มีรายการที่กำลังยืม",
          text: "เมื่อมีการยืมหนังสือ รายการที่ต้องส่งคืนจะแสดงอยู่ที่นี่ พร้อมปุ่มคืนหนังสือที่กดยืนยันได้ทันที",
          actionHtml: `<button class="btn btn-primary btn-sm" type="button" data-action="navigate" data-route="borrow">${icon("bookPlus", 16)} ไปที่หน้ายืมหนังสือ</button>`
        });

    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">ทำรายการยืม–คืน</p>
          <h1 class="page-title">คืนหนังสือ</h1>
          <p class="page-sub">ตรวจสอบรายการที่กำลังยืมและกดยืนยันการคืนได้ทันที ระบบจะคำนวณค่าปรับอัตโนมัติหากคืนเกินกำหนด</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" type="button" data-action="navigate" data-route="borrow">${icon("bookPlus", 18)} ยืมหนังสือเล่มใหม่</button>
        </div>
      </section>

      <section class="card summary-strip" aria-label="สรุปรายการคืน">
        <div class="summary-cell">
          <div class="summary-cell-icon">${icon("bookOpen", 20)}</div>
          <div class="summary-cell-text">
            <span>กำลังยืมทั้งหมด</span>
            <strong>${formatNumber(activeLoans.length)} <small>รายการ</small></strong>
          </div>
        </div>
        <div class="summary-cell ${overdueActive.length ? "is-danger" : ""}">
          <div class="summary-cell-icon ${overdueActive.length ? "danger" : "clear"}">${icon(overdueActive.length ? "alertTriangle" : "checkCircle", 20)}</div>
          <div class="summary-cell-text">
            <span>เกินกำหนดคืน</span>
            <strong>${formatNumber(overdueActive.length)} <small>รายการ</small></strong>
          </div>
        </div>
        <div class="summary-cell">
          <div class="summary-cell-icon ${overdueFine > 0 ? "warning" : "clear"}">${icon(overdueFine > 0 ? "clock" : "checkCircle", 20)}</div>
          <div class="summary-cell-text">
            <span>ค่าปรับที่ต้องชำระ (ประมาณการ)</span>
            <strong>${formatNumber(overdueFine)} <small>บาท</small></strong>
          </div>
        </div>
      </section>

      <section class="card table-card">
        <div class="card-head">
          <div>
            <h2 class="card-title">รายการที่กำลังยืม</h2>
            <p class="card-sub">${overdueActive.length ? `มีรายการเกินกำหนด ${overdueActive.length} รายการ แสดงเป็นสีแดงเพื่อให้ติดตามก่อน • ` : ""}เรียงตามกำหนดคืนที่ใกล้ถึงก่อน • ทั้งหมด ${activeLoans.length} รายการ</p>
          </div>
          ${overdueActive.length ? `<span class="badge badge-red"><span class="badge-dot"></span>ต้องติดตาม ${overdueActive.length} รายการ</span>` : `<span class="badge badge-green"><span class="badge-dot"></span>คืนตรงเวลา</span>`}
        </div>
        ${content}
      </section>`;
  }

  /* =========================================================
     หน้าจัดการหนังสือ
     ========================================================= */

  function sanitizeBookFilters() {
    const categories = new Set(state.books.map((book) => book.category));
    if (ui.bookCategory !== "all" && !categories.has(ui.bookCategory)) ui.bookCategory = "all";
    if (ui.bookDewey !== "all" && !/^[0-9]$/.test(ui.bookDewey)) ui.bookDewey = "all";
  }

  function getFilteredBooks() {
    const query = ui.bookSearch.trim().toLowerCase();
    return state.books.filter((book) => {
      const info = deweyInfo(book.dewey);
      const matchQuery = !query || [book.title, book.author, book.code, book.category, book.dewey, info ? info.main.name : "", String(book.year)]
        .some((value) => String(value ?? "").toLowerCase().includes(query));
      const matchCategory = ui.bookCategory === "all" || book.category === ui.bookCategory;
      const matchDewey = ui.bookDewey === "all" || (info && info.mainIndex === Number(ui.bookDewey));
      const matchStatus = ui.bookStatus === "all"
        || (ui.bookStatus === "available" && Number(book.available) > 0)
        || (ui.bookStatus === "out" && Number(book.available) <= 0);
      return matchQuery && matchCategory && matchDewey && matchStatus;
    });
  }

  function hasActiveBookFilters() {
    return Boolean(ui.bookSearch.trim()) || ui.bookCategory !== "all" || ui.bookDewey !== "all" || ui.bookStatus !== "all";
  }

  function renderBookRows(books) {
    return books.map((book) => {
      const total = Math.max(1, Number(book.total) || 0);
      const available = Math.max(0, Number(book.available) || 0);
      const percent = Math.min(100, Math.round((available / total) * 100));
      const barTone = available <= 0 ? "danger" : percent <= 30 ? "warn" : "";
      return `
        <tr>
          <td class="cell-main" data-label="หนังสือ">
            <div class="cell-val">
              <div class="book-cell">
                ${bookThumb(book)}
                <div>
                  <div class="cell-title">${esc(book.title)}</div>
                  <div class="cell-sub">${esc(book.author)}</div>
                </div>
              </div>
            </div>
          </td>
          <td data-label="รหัสหนังสือ"><div class="cell-val"><span class="code-text">${esc(book.code)}</span></div></td>
          <td data-label="หมวดหมู่และเลขหมู่ดิวอี้">
            <div class="cell-val">
              <div class="cell-stack">
                <span class="ddc-code">${esc(book.dewey)}</span>
                <span class="tag tag-cat">${esc(book.category)}</span>
              </div>
            </div>
          </td>
          <td data-label="ปีที่พิมพ์"><div class="cell-val">${esc(book.year)}</div></td>
          <td data-label="จำนวนคงเหลือ">
            <div class="cell-val">
              <div class="stock-cell" title="คงเหลือ ${available} จากทั้งหมด ${total} เล่ม">
                <div class="stock-text"><strong>${formatNumber(available)}</strong><span>/ ${formatNumber(total)} เล่ม</span></div>
                <div class="stock-bar ${barTone}" role="presentation"><span style="width:${percent}%"></span></div>
              </div>
            </div>
          </td>
          <td data-label="สถานะ"><div class="cell-val">${stockBadge(available)}</div></td>
          <td class="cell-actions" data-label="จัดการ">
            <div class="cell-val">
              <div class="row-actions">
                <button class="act-btn" type="button" data-action="edit-book" data-id="${esc(book.id)}" aria-label="แก้ไขหนังสือ ${esc(book.title)}">${icon("edit", 15)} แก้ไข</button>
                <button class="act-btn danger" type="button" data-action="delete-book" data-id="${esc(book.id)}" aria-label="ลบหนังสือ ${esc(book.title)}">${icon("trash", 15)} ลบ</button>
              </div>
            </div>
          </td>
        </tr>`;
    }).join("");
  }

  function renderBooksList() {
    sanitizeBookFilters();
    const books = getFilteredBooks();
    const filtered = hasActiveBookFilters();
    const meta = `
      <div class="list-meta">
        <span>แสดง <strong>${formatNumber(books.length)}</strong> จากทั้งหมด ${formatNumber(state.books.length)} ชื่อเรื่อง</span>
        ${filtered ? `<button class="link-btn" type="button" data-action="clear-book-filters">${icon("x", 14)} ล้างตัวกรอง</button>` : ""}
      </div>`;

    if (!books.length) {
      const empty = state.books.length === 0
        ? emptyState({ iconName: "library", title: "ยังไม่มีหนังสือในคลัง", text: "เริ่มต้นสร้างคลังหนังสือของคุณโดยการเพิ่มหนังสือเล่มแรก", actionHtml: `<button class="btn btn-primary btn-sm" type="button" data-action="add-book">${icon("plus", 16)} เพิ่มหนังสือเล่มแรก</button>` })
        : emptyState({ iconName: "search", title: "ไม่พบหนังสือที่ค้นหา", text: "ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูรายการทั้งหมด", actionHtml: `<button class="btn btn-secondary btn-sm" type="button" data-action="clear-book-filters">ล้างตัวกรองทั้งหมด</button>` });
      return meta + empty;
    }

    return `${meta}
      <div class="table-wrap responsive">
        <table class="data-table" aria-label="รายการหนังสือในคลัง">
          <thead>
            <tr>
              <th scope="col">หนังสือ</th>
              <th scope="col">รหัสหนังสือ</th>
              <th scope="col">หมวดหมู่ / ดิวอี้</th>
              <th scope="col">ปีที่พิมพ์</th>
              <th scope="col">จำนวนคงเหลือ</th>
              <th scope="col">สถานะ</th>
              <th scope="col">จัดการ</th>
            </tr>
          </thead>
          <tbody>${renderBookRows(books)}</tbody>
        </table>
      </div>`;
  }

  function renderBooksPage() {
    sanitizeBookFilters();
    const categories = [...new Set(state.books.map((book) => book.category))].sort((a, b) => a.localeCompare(b, "th"));
    const categoryOptions = [`<option value="all">ทุกหมวดหมู่</option>`, ...categories.map((category) => `<option value="${esc(category)}" ${ui.bookCategory === category ? "selected" : ""}>${esc(category)}</option>`)].join("");
    const deweyOptions = [`<option value="all">ทุกหมวดดิวอี้</option>`, ...DDC_CLASSES.map((item, index) => `<option value="${index}" ${ui.bookDewey === String(index) ? "selected" : ""}>${item.number} ${esc(item.name)}</option>`)].join("");
    const stats = getStats();

    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">คลังหนังสือ</p>
          <h1 class="page-title">จัดการหนังสือ</h1>
          <p class="page-sub">เพิ่ม แก้ไข หรือลบหนังสือในคลัง • มีทั้งหมด ${formatNumber(stats.titleCount)} ชื่อเรื่อง ${formatNumber(stats.totalCopies)} เล่ม</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" type="button" data-action="navigate" data-route="dewey">${icon("layers", 18)} ระบบทศนิยมดิวอี้</button>
          <button class="btn btn-primary" type="button" data-action="add-book">${icon("plus", 18)} เพิ่มหนังสือ</button>
        </div>
      </section>

      <div class="card filter-bar">
        <div class="search-box">
          <span class="search-icon">${icon("search", 18)}</span>
          <input type="search" id="bookSearch" placeholder="ค้นหาชื่อหนังสือ ผู้แต่ง หมวดหมู่ ดิวอี้ หรือรหัสหนังสือ..." value="${esc(ui.bookSearch)}" autocomplete="off" aria-label="ค้นหาหนังสือ">
        </div>
        <select id="bookCategoryFilter" aria-label="กรองตามหมวดหมู่">${categoryOptions}</select>
        <select id="bookDeweyFilter" aria-label="กรองตามหมวดดิวอี้">${deweyOptions}</select>
        <select id="bookStatusFilter" aria-label="กรองตามสถานะ">
          <option value="all" ${ui.bookStatus === "all" ? "selected" : ""}>ทุกสถานะ</option>
          <option value="available" ${ui.bookStatus === "available" ? "selected" : ""}>พร้อมให้ยืม</option>
          <option value="out" ${ui.bookStatus === "out" ? "selected" : ""}>ถูกยืมหมด</option>
        </select>
      </div>

      <section class="card table-card" id="booksCard">
        <div id="booksList">${renderBooksList()}</div>
      </section>`;
  }

  /* =========================================================
     หน้าระบบทศนิยมดิวอี้
     ========================================================= */

  function sanitizeDeweyClass() {
    if (ui.deweyClass !== "all" && !/^[0-9]$/.test(ui.deweyClass)) ui.deweyClass = "all";
  }

  function deweySortValue(book) {
    const info = deweyInfo(book.dewey);
    return info ? Number(info.code) : 9999;
  }

  function sortBooksByDewey(books) {
    return [...books].sort((a, b) => deweySortValue(a) - deweySortValue(b) || a.title.localeCompare(b.title, "th"));
  }

  function getBooksInDeweyClass(index) {
    return state.books.filter((book) => {
      const info = deweyInfo(book.dewey);
      return info && info.mainIndex === index;
    });
  }

  function renderDeweyRows(books) {
    return books.map((book) => {
      const info = deweyInfo(book.dewey);
      const available = Math.max(0, Number(book.available) || 0);
      const total = Math.max(1, Number(book.total) || 0);
      const percent = Math.min(100, Math.round((available / total) * 100));
      const barTone = available <= 0 ? "danger" : percent <= 30 ? "warn" : "";
      return `
        <tr>
          <td class="cell-main" data-label="เลขหมู่ดิวอี้และหนังสือ">
            <div class="cell-val ddc-main-cell">
              <span class="ddc-code">${esc(info ? info.code : (book.dewey || "—"))}</span>
              <div class="book-cell">
                ${bookThumb(book)}
                <div>
                  <div class="cell-title">${esc(book.title)}</div>
                  <div class="cell-sub">${esc(book.author)}</div>
                </div>
              </div>
            </div>
          </td>
          <td data-label="หมวดหลักและหมวดหมู่">
            <div class="cell-val">
              <div class="cell-stack ddc-class-cell">
                <span class="ddc-class-label">${info ? `${esc(info.main.number)} ${esc(info.main.name)}` : "ยังไม่ระบุหมวด"}</span>
                <span class="tag tag-cat">${esc(book.category)}</span>
              </div>
            </div>
          </td>
          <td data-label="จำนวนคงเหลือ">
            <div class="cell-val">
              <div class="stock-cell" title="คงเหลือ ${available} จากทั้งหมด ${total} เล่ม">
                <div class="stock-text"><strong>${formatNumber(available)}</strong><span>/ ${formatNumber(total)} เล่ม</span></div>
                <div class="stock-bar ${barTone}" role="presentation"><span style="width:${percent}%"></span></div>
              </div>
            </div>
          </td>
          <td data-label="สถานะ"><div class="cell-val">${stockBadge(available)}</div></td>
          <td class="cell-actions" data-label="จัดการ">
            <div class="cell-val">
              <div class="row-actions">
                <button class="act-btn" type="button" data-action="edit-book" data-id="${esc(book.id)}" aria-label="แก้ไขหนังสือ ${esc(book.title)}">${icon("edit", 15)} แก้ไข</button>
              </div>
            </div>
          </td>
        </tr>`;
    }).join("");
  }

  function renderDeweyPage() {
    sanitizeDeweyClass();
    const stats = getStats();
    const activeIndex = ui.deweyClass === "all" ? null : Number(ui.deweyClass);
    const activeClass = activeIndex === null ? null : DDC_CLASSES[activeIndex];
    const classifiedCount = state.books.filter((book) => deweyInfo(book.dewey)).length;
    const coveredCount = DDC_CLASSES.filter((_, index) => getBooksInDeweyClass(index).length > 0).length;
    const books = activeIndex === null
      ? sortBooksByDewey(state.books)
      : sortBooksByDewey(getBooksInDeweyClass(activeIndex));

    const cards = DDC_CLASSES.map((item, index) => {
      const classBooks = getBooksInDeweyClass(index);
      const copies = classBooks.reduce((sum, book) => sum + Number(book.total || 0), 0);
      const isActive = activeIndex === index;
      const footAction = isActive
        ? `${icon("check", 13)} กำลังแสดง`
        : classBooks.length ? "ดูรายการ" : "ยังไม่มีหนังสือ";
      return `
        <button class="ddc-card ddc-tone-${index % 5} ${isActive ? "is-active" : ""}" type="button" data-action="dewey-class" data-class="${index}" aria-pressed="${isActive ? "true" : "false"}" aria-label="หมวด ${esc(item.number)} ${esc(item.name)} จำนวน ${classBooks.length} ชื่อเรื่อง">
          <span class="ddc-card-top">
            <span class="ddc-num">${item.number}</span>
            <span class="ddc-count ${classBooks.length ? "has" : ""}">${formatNumber(classBooks.length)} ชื่อเรื่อง</span>
          </span>
          <span class="ddc-card-name">${esc(item.name)}</span>
          <span class="ddc-card-desc">${esc(item.description)}</span>
          <span class="ddc-card-foot">
            <span>${formatNumber(copies)} เล่มในชั้น</span>
            <span class="ddc-foot-action">${footAction}</span>
          </span>
        </button>`;
    }).join("");

    let tableContent;
    if (!books.length) {
      tableContent = emptyState({
        iconName: "layers",
        title: activeClass ? `ยังไม่มีหนังสือในหมวด ${activeClass.number} ${activeClass.name}` : "ยังไม่มีหนังสือในคลัง",
        text: activeClass ? `${activeClass.description} — เพิ่มหนังสือเล่มแรกในหมวดนี้เพื่อเริ่มจัดชั้นหนังสือ` : "เพิ่มหนังสือพร้อมเลขหมู่ดิวอี้เพื่อเริ่มต้นจัดหมวดหมู่ในห้องสมุด",
        actionHtml: `<div class="empty-actions"><button class="btn btn-primary btn-sm" type="button" data-action="add-book">${icon("plus", 16)} เพิ่มหนังสือ</button>${activeClass ? `<button class="btn btn-secondary btn-sm" type="button" data-action="dewey-class" data-class="all">ดูทุกหมวด</button>` : ""}</div>`
      });
    } else {
      tableContent = `
        <div class="table-wrap responsive">
          <table class="data-table" aria-label="รายการหนังสือตามเลขหมู่ดิวอี้">
            <thead>
              <tr>
                <th scope="col">เลขหมู่ดิวอี้ / หนังสือ</th>
                <th scope="col">หมวดหลัก / หมวดหมู่</th>
                <th scope="col">จำนวนคงเหลือ</th>
                <th scope="col">สถานะ</th>
                <th scope="col">จัดการ</th>
              </tr>
            </thead>
            <tbody>${renderDeweyRows(books)}</tbody>
          </table>
        </div>`;
    }

    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">จัดหมวดหมู่หนังสือ</p>
          <h1 class="page-title">ระบบทศนิยมดิวอี้</h1>
          <p class="page-sub">จัดหนังสือตามเลขหมู่ 000–900 ตามระบบทศนิยมดิวอี้ พร้อมดูจำนวนเล่มและรายการหนังสือในแต่ละชั้น</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" type="button" data-action="navigate" data-route="books">${icon("library", 18)} จัดการหนังสือ</button>
          <button class="btn btn-primary" type="button" data-action="add-book">${icon("plus", 18)} เพิ่มหนังสือ</button>
        </div>
      </section>

      <section class="card summary-strip" aria-label="สรุปการจัดหมวดหมู่ดิวอี้">
        <div class="summary-cell">
          <div class="summary-cell-icon">${icon("layers", 20)}</div>
          <div class="summary-cell-text"><span>หนังสือที่จัดหมู่ตามดิวอี้</span><strong>${formatNumber(classifiedCount)} <small>ชื่อเรื่อง</small></strong></div>
        </div>
        <div class="summary-cell">
          <div class="summary-cell-icon ${coveredCount === DDC_CLASSES.length ? "clear" : ""}">${icon("library", 20)}</div>
          <div class="summary-cell-text"><span>ครอบคลุมหมวดหลัก</span><strong>${formatNumber(coveredCount)} <small>/ ${DDC_CLASSES.length} หมวด</small></strong></div>
        </div>
        <div class="summary-cell">
          <div class="summary-cell-icon clear">${icon("checkCircle", 20)}</div>
          <div class="summary-cell-text"><span>หนังสือพร้อมให้ยืม</span><strong>${formatNumber(stats.availableCopies)} <small>เล่ม</small></strong></div>
        </div>
      </section>

      <section aria-labelledby="ddcGridTitle">
        <div class="section-head">
          <div>
            <h2 class="section-title" id="ddcGridTitle">หมวดหมู่หลักทั้ง 10 หมวด</h2>
            <p class="section-sub">เลขหลักร้อยบอกหมวดหลัก เลือกการ์ดเพื่อดูหนังสือในชั้นนั้น</p>
          </div>
          ${activeIndex !== null ? `<button class="link-btn" type="button" data-action="dewey-class" data-class="all">${icon("x", 14)} แสดงทุกหมวด</button>` : ""}
        </div>
        <div class="ddc-grid">${cards}</div>
      </section>

      <section class="card table-card" id="deweyBooksCard">
        <div class="card-head">
          <div>
            <h2 class="card-title">${activeClass ? `${activeClass.number} ${esc(activeClass.name)}` : "รายการหนังสือตามเลขหมู่ดิวอี้"}</h2>
            <p class="card-sub">${activeClass ? `${esc(activeClass.description)} • พบ ${formatNumber(books.length)} ชื่อเรื่อง` : `เรียงจากเลขหมู่ 000 ถึง 999 • ทั้งหมด ${formatNumber(books.length)} ชื่อเรื่อง`}</p>
          </div>
          ${activeClass ? `<button class="btn btn-secondary btn-sm" type="button" data-action="dewey-class" data-class="all">${icon("layers", 16)} แสดงทุกหมวด</button>` : `<span class="badge badge-blue"><span class="badge-dot"></span>ครบ ${formatNumber(coveredCount)} หมวด</span>`}
        </div>
        ${tableContent}
      </section>`;
  }

  /* =========================================================
     หน้าจัดการสมาชิก
     ========================================================= */

  function getFilteredMembers() {
    const query = ui.memberSearch.trim().toLowerCase();
    return state.members.filter((member) => {
      const matchQuery = !query || [member.name, member.code, member.phone, member.email, member.type]
        .some((value) => String(value ?? "").toLowerCase().includes(query));
      const matchType = ui.memberType === "all" || member.type === ui.memberType;
      return matchQuery && matchType;
    });
  }

  function hasActiveMemberFilters() {
    return Boolean(ui.memberSearch.trim()) || ui.memberType !== "all";
  }

  function renderMemberRows(members) {
    return members.map((member) => {
      const activeCount = activeLoanCountForMember(member.id);
      const totalCount = totalLoanCountForMember(member.id);
      return `
        <tr>
          <td class="cell-main" data-label="สมาชิก">
            <div class="cell-val">
              <div class="person-cell">
                ${avatarHtml(member.name)}
                <div>
                  <div class="cell-title">${esc(member.name)}</div>
                  <div class="cell-sub">ยืมหนังสือแล้ว ${formatNumber(totalCount)} ครั้ง</div>
                </div>
              </div>
            </div>
          </td>
          <td data-label="รหัสสมาชิก"><div class="cell-val"><span class="code-text">${esc(member.code)}</span></div></td>
          <td data-label="ข้อมูลติดต่อ">
            <div class="cell-val">
              <div class="contact-stack">
                <span class="contact-line">${icon("phone", 13)} ${esc(member.phone || "—")}</span>
                <span class="contact-line">${icon("mail", 13)} ${esc(member.email || "—")}</span>
              </div>
            </div>
          </td>
          <td data-label="ประเภทสมาชิก"><div class="cell-val">${memberTypeBadge(member.type)}</div></td>
          <td data-label="กำลังยืม"><div class="cell-val"><span class="count-pill ${activeCount > 0 ? "has" : ""}">${activeCount > 0 ? `${formatNumber(activeCount)} เล่ม` : "—"}</span></div></td>
          <td class="cell-actions" data-label="จัดการ">
            <div class="cell-val">
              <div class="row-actions">
                <button class="act-btn" type="button" data-action="edit-member" data-id="${esc(member.id)}" aria-label="แก้ไขสมาชิก ${esc(member.name)}">${icon("edit", 15)} แก้ไข</button>
                <button class="act-btn danger" type="button" data-action="delete-member" data-id="${esc(member.id)}" aria-label="ลบสมาชิก ${esc(member.name)}">${icon("trash", 15)} ลบ</button>
              </div>
            </div>
          </td>
        </tr>`;
    }).join("");
  }

  function renderMembersList() {
    const members = getFilteredMembers();
    const filtered = hasActiveMemberFilters();
    const meta = `
      <div class="list-meta">
        <span>แสดง <strong>${formatNumber(members.length)}</strong> จากทั้งหมด ${formatNumber(state.members.length)} คน</span>
        ${filtered ? `<button class="link-btn" type="button" data-action="clear-member-filters">${icon("x", 14)} ล้างตัวกรอง</button>` : ""}
      </div>`;

    if (!members.length) {
      const empty = state.members.length === 0
        ? emptyState({ iconName: "users", title: "ยังไม่มีข้อมูลสมาชิก", text: "เพิ่มสมาชิกเพื่อเริ่มต้นให้บริการยืม–คืนหนังสือ", actionHtml: `<button class="btn btn-primary btn-sm" type="button" data-action="add-member">${icon("plus", 16)} เพิ่มสมาชิกคนแรก</button>` })
        : emptyState({ iconName: "search", title: "ไม่พบสมาชิกที่ค้นหา", text: "ลองเปลี่ยนคำค้นหา เปลี่ยนประเภทสมาชิก หรือล้างตัวกรองเพื่อดูรายการทั้งหมด", actionHtml: `<button class="btn btn-secondary btn-sm" type="button" data-action="clear-member-filters">ล้างตัวกรองทั้งหมด</button>` });
      return meta + empty;
    }

    return `${meta}
      <div class="table-wrap responsive">
        <table class="data-table" aria-label="รายการสมาชิกห้องสมุด">
          <thead>
            <tr>
              <th scope="col">สมาชิก</th>
              <th scope="col">รหัสสมาชิก</th>
              <th scope="col">ข้อมูลติดต่อ</th>
              <th scope="col">ประเภทสมาชิก</th>
              <th scope="col">กำลังยืม</th>
              <th scope="col">จัดการ</th>
            </tr>
          </thead>
          <tbody>${renderMemberRows(members)}</tbody>
        </table>
      </div>`;
  }

  function renderMembersPage() {
    const typeOptions = [`<option value="all">ทุกประเภทสมาชิก</option>`, ...MEMBER_TYPES.map((type) => `<option value="${esc(type)}" ${ui.memberType === type ? "selected" : ""}>${esc(type)}</option>`)].join("");
    const stats = getStats();

    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">ทำเนียบสมาชิก</p>
          <h1 class="page-title">จัดการสมาชิก</h1>
          <p class="page-sub">เพิ่ม แก้ไข หรือลบข้อมูลสมาชิก • มีสมาชิกทั้งหมด ${formatNumber(stats.memberCount)} คน</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" type="button" data-action="add-member">${icon("plus", 18)} เพิ่มสมาชิก</button>
        </div>
      </section>

      <div class="card filter-bar">
        <div class="search-box">
          <span class="search-icon">${icon("search", 18)}</span>
          <input type="search" id="memberSearch" placeholder="ค้นหาชื่อ รหัส เบอร์โทร หรืออีเมล..." value="${esc(ui.memberSearch)}" autocomplete="off" aria-label="ค้นหาสมาชิก">
        </div>
        <select id="memberTypeFilter" aria-label="กรองตามประเภทสมาชิก">${typeOptions}</select>
      </div>

      <section class="card table-card" id="membersCard">
        <div id="membersList">${renderMembersList()}</div>
      </section>`;
  }

  /* =========================================================
     หน้าประวัติการยืม–คืน
     ========================================================= */

  function getHistoryCounts() {
    const today = todayISO();
    const counts = { all: state.loans.length, borrowed: 0, overdue: 0, returned: 0 };
    state.loans.forEach((loan) => {
      counts[getLoanStatus(loan, today)] += 1;
    });
    return counts;
  }

  function getFilteredHistory() {
    const today = todayISO();
    const query = ui.historySearch.trim().toLowerCase();
    return sortLoansRecent(state.loans).filter((loan) => {
      const status = getLoanStatus(loan, today);
      const matchStatus = ui.historyStatus === "all" || status === ui.historyStatus;
      const matchQuery = !query || [loan.memberName, loan.bookTitle, loan.memberCode, loan.bookCode]
        .some((value) => String(value ?? "").toLowerCase().includes(query));
      return matchStatus && matchQuery;
    });
  }

  function hasActiveHistoryFilters() {
    return Boolean(ui.historySearch.trim()) || ui.historyStatus !== "all";
  }

  function renderHistoryChips() {
    const counts = getHistoryCounts();
    const chips = [
      ["all", "ทั้งหมด"],
      ["borrowed", "กำลังยืม"],
      ["overdue", "เกินกำหนด"],
      ["returned", "คืนแล้ว"]
    ];
    return chips.map(([value, label]) => `
      <button class="seg-chip ${ui.historyStatus === value ? "active" : ""}" type="button" role="tab" aria-selected="${ui.historyStatus === value ? "true" : "false"}" data-action="history-status" data-status="${value}">${label}<span>${formatNumber(counts[value])}</span></button>`).join("");
  }

  function renderHistoryRows(loans) {
    const today = todayISO();
    return loans.map((loan) => {
      const status = getLoanStatus(loan, today);
      const overdue = status === "overdue";
      const fine = getLoanFine(loan, today);
      const late = overdue ? getDaysLate(loan, today) : 0;
      const book = state.books.find((item) => item.id === loan.bookId) || { title: loan.bookTitle, code: loan.bookCode, category: "", author: "" };
      const fineHtml = fine > 0
        ? `<span class="fine-amount">${formatBaht(fine)}${overdue ? `<small>ประมาณการ (${late} วัน)</small>` : `<small>คืนเกินกำหนด</small>`}</span>`
        : `<span class="fine-none">—</span>`;
      return `
        <tr class="${overdue ? "is-overdue" : ""}">
          <td class="cell-main" data-label="ผู้ยืม">
            <div class="cell-val">
              <div class="person-cell">
                ${avatarHtml(loan.memberName)}
                <div>
                  <div class="cell-title">${esc(loan.memberName)}</div>
                  <div class="cell-sub">${esc(loan.memberCode || "")}</div>
                </div>
              </div>
            </div>
          </td>
          <td data-label="หนังสือ">
            <div class="cell-val">
              <div class="book-cell">
                ${bookThumb(book)}
                <div>
                  <div class="cell-title">${esc(loan.bookTitle)}</div>
                  <div class="cell-sub">${esc(loan.bookCode || "")}</div>
                </div>
              </div>
            </div>
          </td>
          <td data-label="วันที่ยืม"><div class="cell-val">${formatThaiDate(loan.borrowDate)}</div></td>
          <td data-label="กำหนดคืน"><div class="cell-val"><span class="${overdue ? "text-danger text-strong" : ""}">${formatThaiDate(loan.dueDate)}</span></div></td>
          <td data-label="วันที่คืน"><div class="cell-val"><span class="${loan.returnDate ? "text-success" : "fine-none"}">${loan.returnDate ? formatThaiDate(loan.returnDate) : "—"}</span></div></td>
          <td data-label="สถานะ">
            <div class="cell-val">
              ${overdue
                ? `<span class="badge badge-red"><span class="badge-dot"></span>เกินกำหนด ${late} วัน</span>`
                : loanStatusBadge(status)}
            </div>
          </td>
          <td data-label="ค่าปรับ"><div class="cell-val">${fineHtml}</div></td>
        </tr>`;
    }).join("");
  }

  function renderHistoryListHtml() {
    const loans = getFilteredHistory();
    const filtered = hasActiveHistoryFilters();
    const meta = `
      <div class="list-meta">
        <span>แสดง <strong>${formatNumber(loans.length)}</strong> จากทั้งหมด ${formatNumber(state.loans.length)} รายการ</span>
        ${filtered ? `<button class="link-btn" type="button" data-action="clear-history-filters">${icon("x", 14)} ล้างการค้นหาและตัวกรอง</button>` : ""}
      </div>`;

    if (!loans.length) {
      const empty = state.loans.length === 0
        ? emptyState({ iconName: "history", title: "ยังไม่มีประวัติการยืม–คืน", text: "เมื่อมีการทำรายการยืมหรือคืน ประวัติทั้งหมดจะแสดงอยู่ที่นี่", actionHtml: `<button class="btn btn-primary btn-sm" type="button" data-action="navigate" data-route="borrow">${icon("bookPlus", 16)} เริ่มทำรายการยืม</button>` })
        : emptyState({ iconName: "search", title: "ไม่พบประวัติที่ตรงเงื่อนไข", text: "ลองค้นหาด้วยชื่อผู้ยืมหรือชื่อหนังสือที่แตกต่างกัน หรือเปลี่ยนสถานะที่ต้องการดูก่อน", actionHtml: `<button class="btn btn-secondary btn-sm" type="button" data-action="clear-history-filters">ล้างการค้นหาและตัวกรอง</button>` });
      return meta + empty;
    }

    return `${meta}
      <div class="table-wrap responsive">
        <table class="data-table" aria-label="ประวัติการยืม–คืนทั้งหมด">
          <thead>
            <tr>
              <th scope="col">ผู้ยืม</th>
              <th scope="col">หนังสือ</th>
              <th scope="col">วันที่ยืม</th>
              <th scope="col">กำหนดคืน</th>
              <th scope="col">วันที่คืน</th>
              <th scope="col">สถานะ</th>
              <th scope="col">ค่าปรับ</th>
            </tr>
          </thead>
          <tbody>${renderHistoryRows(loans)}</tbody>
        </table>
      </div>`;
  }

  function renderHistoryPage() {
    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">บันทึกรายการ</p>
          <h1 class="page-title">ประวัติการยืม–คืน</h1>
          <p class="page-sub">ดูประวัติการยืม–คืนทั้งหมด พร้อมสถานะและค่าปรับ • ค้นหาได้จากชื่อผู้ยืมหรือชื่อหนังสือ</p>
        </div>
      </section>

      <div class="card history-tools">
        <div class="search-box">
          <span class="search-icon">${icon("search", 18)}</span>
          <input type="search" id="historySearch" placeholder="ค้นหาชื่อผู้ยืม หรือชื่อหนังสือ..." value="${esc(ui.historySearch)}" autocomplete="off" aria-label="ค้นหาประวัติการยืม–คืน">
        </div>
        <div class="segmented" id="historyChips" role="tablist" aria-label="กรองตามสถานะ">${renderHistoryChips()}</div>
      </div>

      <section class="card table-card" id="historyCard">
        <div id="historyList">${renderHistoryListHtml()}</div>
      </section>`;
  }

  /* =========================================================
     หน้าคู่มือการใช้งาน
     ========================================================= */

  function renderManualPage(mode = "app") {
    const isPublic = mode === "public";
    const loanDays = getLoanDays();
    const finePerDay = getFinePerDay();
    const toc = [
      ["manual-start", "เริ่มต้นใช้งาน", "info"],
      ["manual-screen", "รู้จักหน้าจอ", "dashboard"],
      ["manual-borrow", "การยืมหนังสือ", "bookPlus"],
      ["manual-return", "การคืนหนังสือ", "return"],
      ["manual-books", "จัดการหนังสือ", "library"],
      ["manual-dewey", "ระบบทศนิยมดิวอี้", "layers"],
      ["manual-members", "จัดการสมาชิก", "users"],
      ["manual-history", "ประวัติการยืม–คืน", "history"],
      ["manual-admin", "ผู้ใช้งานและกฎระบบ", "shield"],
      ["manual-faq", "คำถามที่พบบ่อย", "help"]
    ];
    const tocHtml = toc.map(([id, label, iconName]) => `
      <button class="manual-toc-link" type="button" data-action="manual-jump" data-target="${id}">${icon(iconName, 16)}<span>${esc(label)}</span></button>`).join("");
    const deweyList = DDC_CLASSES.map((item) => `<li><span class="manual-key">${item.number}</span> ${esc(item.name)} — ${esc(item.description)}</li>`).join("");

    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">ช่วยเหลือ</p>
          <h1 class="page-title">คู่มือการใช้งาน</h1>
          <p class="page-sub">คำแนะนำการใช้งานระบบยืม–คืนหนังสือ BookDiwa ตั้งแต่การเข้าสู่ระบบ การยืม–คืน ไปจนถึงการตั้งค่าสำหรับผู้ดูแลระบบ</p>
        </div>
        ${isPublic
          ? ""
          : `<div class="page-actions">
              <button class="btn btn-secondary" type="button" data-action="navigate" data-route="dashboard">${icon("dashboard", 18)} กลับไปแดชบอร์ด</button>
            </div>`}
      </section>

      <div class="manual-layout">
        <aside class="card manual-toc" aria-label="หัวข้อในคู่มือ">
          <p class="manual-toc-title">หัวข้อในคู่มือ</p>
          <div class="manual-toc-list">${tocHtml}</div>
        </aside>

        <div class="manual-sections">
          <section class="card manual-section" id="manual-start">
            <div class="manual-head"><span class="manual-num">1</span><div><h2>เริ่มต้นใช้งาน</h2><p>เข้าสู่ระบบและทำความรู้จักข้อมูลพื้นฐาน</p></div></div>
            <ul class="manual-list">
              <li><strong>เข้าสู่ระบบ</strong> กรอกชื่อผู้ใช้และรหัสผ่าน แล้วกด <span class="manual-key">เข้าสู่ระบบ</span> • ติ๊ก “จดจำการเข้าสู่ระบบในอุปกรณ์นี้” เพื่อไม่ต้องกรอกใหม่ครั้งถัดไป</li>
              <li><strong>บัญชีผู้ใช้</strong> ใช้ชื่อผู้ใช้และรหัสผ่านที่ได้รับจากผู้ดูแลระบบ • หากลืมรหัสผ่าน ให้ติดต่อผู้ดูแลระบบเพื่อตั้งรหัสผ่านใหม่</li>
              <li><strong>ออกจากระบบ</strong> กดปุ่มออกจากระบบที่มุมขวาบน ระบบจะล้างเซสชันและกลับไปหน้า login</li>
              <li><strong>การบันทึกข้อมูล</strong> หนังสือ สมาชิก รายการยืม–คืน และการตั้งค่า จะบันทึกอัตโนมัติในเบราว์เซอร์เครื่องนี้ (LocalStorage)</li>
            </ul>
          </section>

          <section class="card manual-section" id="manual-screen">
            <div class="manual-head"><span class="manual-num">2</span><div><h2>รู้จักหน้าจอ</h2><p>ส่วนต่าง ๆ ของระบบและวิธีเปิดเมนูบนมือถือ</p></div></div>
            <ul class="manual-list">
              <li><strong>แถบด้านข้าง</strong> เมนูหลัก แบ่งเป็น ภาพรวม • รายการยืม–คืน • ข้อมูลห้องสมุด • ผู้ดูแลระบบ (เฉพาะผู้ดูแล)</li>
              <li><strong>แถบด้านบน</strong> แสดงวันที่ปัจจุบัน • กระดิ่งแจ้งเตือนรายการเกินกำหนด • ชื่อและสิทธิ์ผู้ใช้ • ปุ่มออกจากระบบ</li>
              <li><strong>แดชบอร์ด</strong> สรุปจำนวนหนังสือ สมาชิก รายการยืม–คืน และรายการที่ต้องติดตาม</li>
              <li><strong>บนมือถือและแท็บเล็ต</strong> กดปุ่มเมนู (สามขีด) ที่มุมซ้ายบนเพื่อเปิดหรือปิดแถบด้านข้าง</li>
            </ul>
          </section>

          <section class="card manual-section" id="manual-borrow">
            <div class="manual-head"><span class="manual-num">3</span><div><h2>การยืมหนังสือ</h2><p>ทำรายการยืมได้ใน 3 ขั้นตอน</p></div></div>
            <ol class="manual-steps">
              <li><strong>เลือกสมาชิก</strong> จากรายการดรอปดาวน์ ซึ่งแสดงชื่อ รหัส และประเภทสมาชิก</li>
              <li><strong>เลือกหนังสือ</strong> เฉพาะเล่มที่ยังมีจำนวนคงเหลือ (จัดกลุ่มตามหมวดหมู่) การ์ดสรุปด้านขวาจะแสดงปก ชื่อเรื่อง และจำนวนคงเหลือ</li>
              <li><strong>ตรวจสอบแล้วกด “ยืนยันการยืม”</strong> ระบบกำหนดวันยืมเป็นวันนี้ วันครบกำหนดคืนอัตโนมัติใน ${formatNumber(loanDays)} วัน และตัดจำนวนคงเหลือทันที</li>
            </ol>
            <div class="manual-note">${icon("info", 16)}<span>หากเกินกำหนดคืน มีค่าปรับวันละ ${formatNumber(finePerDay)} บาท • ปุ่ม “เริ่มใหม่” ใช้ล้างข้อมูลในฟอร์ม</span></div>
          </section>

          <section class="card manual-section" id="manual-return">
            <div class="manual-head"><span class="manual-num">4</span><div><h2>การคืนหนังสือ</h2><p>ตรวจรายการค้างคืนและยืนยันการคืน</p></div></div>
            <ul class="manual-list">
              <li>เปิดเมนู <strong>คืนหนังสือ</strong> จะเห็นสรุป 3 ตัว คือ กำลังยืมทั้งหมด • เกินกำหนดคืน • ค่าปรับที่ต้องชำระ (ประมาณการ)</li>
              <li>ตารางเรียงตามวันครบกำหนดที่ใกล้ถึงก่อน รายการที่เกินกำหนดแสดงเป็นสีแดง</li>
              <li>กด <span class="manual-key">คืนหนังสือ</span> ท้ายแถว ตรวจสอบค่าปรับในหน้าต่างยืนยัน แล้วกดยืนยัน ระบบจะคืนจำนวนสต็อก บันทึกวันที่คืน และเปลี่ยนสถานะเป็น “คืนแล้ว”</li>
              <li><strong>ค่าปรับ</strong> คิดตามจำนวนวันที่เกินกำหนด × อัตราต่อวัน (ปัจจุบัน ${formatNumber(finePerDay)} บาท/วัน)</li>
            </ul>
          </section>

          <section class="card manual-section" id="manual-books">
            <div class="manual-head"><span class="manual-num">5</span><div><h2>จัดการหนังสือ</h2><p>เพิ่ม แก้ไข ลบ และค้นหาหนังสือในคลัง</p></div></div>
            <ul class="manual-list">
              <li><strong>เพิ่มหนังสือ</strong> กดปุ่ม <span class="manual-key">เพิ่มหนังสือ</span> แล้วกรอกชื่อเรื่อง ผู้แต่ง หมวดหมู่ เลขหมู่ดิวอี้ และจำนวนเล่ม ระบบแสดงตัวอย่างหมวดของเลขดิวอี้ทันที (หากเว้นว่าง ระบบจะช่วยเติมให้เหมาะกับชื่อเรื่องหรือหมวดหมู่)</li>
              <li><strong>แก้ไข</strong> กดปุ่ม “แก้ไข” ท้ายแถว จำนวนคงเหลือจะลดเมื่อมีการยืม และเพิ่มกลับเมื่อคืนหนังสือ</li>
              <li><strong>ค้นหาและตัวกรอง</strong> ค้นหาจากชื่อหนังสือ ผู้แต่ง หมวดหมู่ ดิวอี้ หรือรหัสหนังสือ และกรองตามหมวดหมู่ หมวดดิวอี้ หรือสถานะ (พร้อมให้ยืม / ถูกยืมหมด)</li>
              <li><strong>ลบ</strong> กดปุ่ม “ลบ” แล้วยืนยัน ระบบจะไม่ให้ลบหนังสือที่กำลังถูกยืมอยู่ ต้องรอให้คืนก่อน</li>
              <li><strong>ปกหนังสือ</strong> แสดงเป็นอิโมจิโดยอัตโนมัติตามเนื้อเรื่องของหนังสือ</li>
            </ul>
          </section>

          <section class="card manual-section" id="manual-dewey">
            <div class="manual-head"><span class="manual-num">6</span><div><h2>ระบบทศนิยมดิวอี้</h2><p>วิธีจัดหมวดหมู่หนังสือด้วยเลขหมู่ 000–999</p></div></div>
            <ul class="manual-list">
              <li><strong>เลขหมู่ 3 หลัก</strong> หลักร้อยบอกหมวดหลัก 10 หมวด และตัวเลขหลังจุดทศนิยมบอกหมวดย่อย เช่น 895.913 อยู่ในหมวด 800 วรรณกรรม</li>
              <li>หน้า <strong>ระบบทศนิยมดิวอี้</strong> แสดงการ์ด 10 หมวด พร้อมจำนวนชื่อเรื่อง กดที่การ์ดเพื่อดูรายการหนังสือในหมวดนั้น</li>
              <li>ตารางรายการเรียงตามเลขหมู่ดิวอี้ และกดปุ่ม “แก้ไข” เพื่อเปิดฟอร์มหนังสือได้ทันที</li>
            </ul>
            <ul class="manual-list manual-dewey-list">${deweyList}</ul>
          </section>

          <section class="card manual-section" id="manual-members">
            <div class="manual-head"><span class="manual-num">7</span><div><h2>จัดการสมาชิก</h2><p>เพิ่ม แก้ไข ลบ และค้นหาข้อมูลสมาชิก</p></div></div>
            <ul class="manual-list">
              <li><strong>เพิ่มสมาชิก</strong> กดปุ่ม <span class="manual-key">เพิ่มสมาชิก</span> กรอกชื่อ รหัสสมาชิก ประเภท เบอร์โทร และอีเมล</li>
              <li><strong>ประเภทสมาชิก</strong> มี 3 แบบ คือ นักเรียน นักศึกษา และบุคคลทั่วไป</li>
              <li><strong>แก้ไข / ลบ</strong> ทำได้จากปุ่มท้ายแถว ระบบจะไม่ให้ลบสมาชิกที่ยังมีหนังสือค้างยืมอยู่</li>
              <li><strong>ค้นหา</strong> ค้นจากชื่อ รหัส เบอร์โทร หรืออีเมล และกรองตามประเภทสมาชิก</li>
            </ul>
          </section>

          <section class="card manual-section" id="manual-history">
            <div class="manual-head"><span class="manual-num">8</span><div><h2>ประวัติการยืม–คืน</h2><p>ดูรายการย้อนหลังทั้งหมดพร้อมสถานะและค่าปรับ</p></div></div>
            <ul class="manual-list">
              <li>ตารางแสดงผู้ยืม • หนังสือ • วันที่ยืม • กำหนดคืน • วันที่คืน • สถานะ • ค่าปรับ</li>
              <li><strong>ค้นหา</strong> จากชื่อผู้ยืมหรือชื่อหนังสือ และกดปุ่มสถานะเพื่อกรองเฉพาะ ทั้งหมด / กำลังยืม / เกินกำหนด / คืนแล้ว</li>
              <li>ประวัติเดิมจะยังคงอยู่ในระบบ แม้หนังสือหรือสมาชิกจะถูกลบออกไปแล้ว</li>
            </ul>
          </section>

          <section class="card manual-section" id="manual-admin">
            <div class="manual-head"><span class="manual-num">9</span><div><h2>ผู้ใช้งานและกฎระบบ</h2><p>สำหรับผู้ดูแลระบบเท่านั้น</p></div></div>
            <ul class="manual-list">
              <li><strong>เพิ่มผู้ใช้งาน</strong> กำหนดชื่อที่แสดง ชื่อผู้ใช้ รหัสผ่าน สิทธิ์ (ผู้ดูแลระบบ หรือบรรณารักษ์) และสถานะการใช้งาน</li>
              <li><strong>แก้ไข / ระงับ / ลบ</strong> ทำได้จากปุ่มท้ายแถว ระบบไม่อนุญาตให้ลบบัญชีของตัวเอง และต้องมีผู้ดูแลระบบที่ใช้งานได้อย่างน้อย 1 บัญชีเสมอ</li>
              <li><strong>ระยะเวลาการยืม</strong> ตั้งได้ 1–30 วัน (ปัจจุบัน ${formatNumber(loanDays)} วัน) มีผลกับการยืมครั้งถัดไป</li>
              <li><strong>ค่าปรับเกินกำหนด</strong> ตั้งได้ 0–100 บาทต่อวัน (ปัจจุบัน ${formatNumber(finePerDay)} บาท) ใช้คำนวณค่าปรับของรายการที่ยังไม่คืน</li>
              <li>ปุ่ม <span class="manual-key">ค่าเริ่มต้น (${LOAN_DAYS} วัน / ${FINE_PER_DAY} บาท)</span> ใช้คืนค่าตั้งต้นของกฎระบบ</li>
              <li>ผู้ใช้สิทธิ์บรรณารักษ์จะไม่เห็นเมนูนี้ และหากเปิดหน้านี้จะขึ้นข้อความจำกัดสิทธิ์</li>
            </ul>
          </section>

          <section class="card manual-section" id="manual-faq">
            <div class="manual-head"><span class="manual-num">10</span><div><h2>คำถามที่พบบ่อย</h2><p>ข้อสงสัยที่พบบ่อยระหว่างการใช้งาน</p></div></div>
            <div class="manual-faq">
              <details>
                <summary>ลืมรหัสผ่าน ต้องทำอย่างไร?</summary>
                <p>ให้ผู้ดูแลระบบเข้าเมนู “จัดการผู้ใช้งาน” แล้วกด “แก้ไข” ที่บัญชีนั้น เพื่อกำหนดรหัสผ่านใหม่</p>
              </details>
              <details>
                <summary>เปลี่ยนเครื่องหรือเปลี่ยนเบราว์เซอร์แล้วไม่เห็นข้อมูล?</summary>
                <p>ข้อมูลทั้งหมดเก็บแยกไว้ในเบราว์เซอร์แต่ละเครื่อง (LocalStorage) จึงไม่ซิงก์ข้ามอุปกรณ์ผ่านอินเทอร์เน็ต</p>
              </details>
              <details>
                <summary>ทำไมลบหนังสือหรือสมาชิกไม่ได้?</summary>
                <p>เพราะยังมีรายการที่กำลังยืมอยู่ ต้องคืนหนังสือให้ครบก่อน ระบบจึงจะยอมให้ลบ</p>
              </details>
              <details>
                <summary>ใช้งานบนมือถือได้ไหม?</summary>
                <p>ได้ ทุกหน้าปรับเลย์เอาต์ตามขนาดหน้าจออัตโนมัติ และเปิดเมนูได้จากปุ่มสามขีดมุมซ้ายบน</p>
              </details>
              <details>
                <summary>ดูรายการเกินกำหนดได้ที่ไหน?</summary>
                <p>ดูได้จากกระดิ่งแจ้งเตือนมุมขวาบน หรือตัวเลขแจ้งเตือนที่เมนู “คืนหนังสือ” ซึ่งแสดงจำนวนรายการเกินกำหนด</p>
              </details>
              <details>
                <summary>ระบบนี้นำไปใช้งานจริงบนอินเทอร์เน็ตได้ไหม?</summary>
                <p>ระบบนี้เป็นต้นแบบสำหรับสาธิต ข้อมูลบัญชีและรหัสผ่านเก็บเป็นข้อความธรรมดาใน LocalStorage ของเบราว์เซอร์ จึงควรเพิ่มระบบล็อกอินและฐานข้อมูลจริงก่อนใช้งานกับข้อมูลสำคัญ</p>
              </details>
            </div>
          </section>
        </div>
      </div>`;
  }

  /* =========================================================
     การแสดงหน้าตามเส้นทาง + อัปเดตเฉพาะรายการ
     ========================================================= */

  function renderPage() {
    const app = $("#app");
    if (!app) return;
    let html = "";
    if (currentRoute === "borrow") html = renderBorrowPage();
    else if (currentRoute === "return") html = renderReturnPage();
    else if (currentRoute === "books") html = renderBooksPage();
    else if (currentRoute === "dewey") html = renderDeweyPage();
    else if (currentRoute === "members") html = renderMembersPage();
    else if (currentRoute === "history") html = renderHistoryPage();
    else if (currentRoute === "manual") html = renderManualPage();
    else if (currentRoute === "admin") html = currentUser && currentUser.role === "admin" ? renderAdminPage() : renderAccessDenied();
    else html = renderDashboard();
    app.innerHTML = html;

    app.classList.remove("page-anim");
    void app.offsetWidth;
    app.classList.add("page-anim");
    if (pageAnimTimer) window.clearTimeout(pageAnimTimer);
    pageAnimTimer = window.setTimeout(() => {
      app.classList.remove("page-anim");
      pageAnimTimer = null;
    }, 1200);
  }

  function refreshPage() {
    renderPage();
    updateChrome();
  }

  function updateBooksList() {
    const container = $("#booksList");
    if (container) container.innerHTML = renderBooksList();
  }

  function updateMembersList() {
    const container = $("#membersList");
    if (container) container.innerHTML = renderMembersList();
  }

  function updateHistoryView() {
    const chips = $("#historyChips");
    const list = $("#historyList");
    if (chips) chips.innerHTML = renderHistoryChips();
    if (list) list.innerHTML = renderHistoryListHtml();
  }

  function updateBorrowSummary() {
    const summary = $("#borrowSummary");
    if (summary) summary.innerHTML = borrowSummaryHtml();
  }

  /* =========================================================
     หน้าต่างเพิ่ม / แก้ไขหนังสือ
     ========================================================= */

  function deweyPreviewHtml(value) {
    const raw = String(value ?? "").trim();
    if (!raw) return "กรอกตัวเลข 3 หลัก เช่น 500 หรือ 895.913 เพื่อระบุชั้นหนังสือในระบบทศนิยมดิวอี้";
    const info = deweyInfo(raw);
    if (!info) return "รูปแบบยังไม่ถูกต้อง ใช้ตัวเลข 3 หลัก 000–999 และตามด้วยจุดทศนิยมได้ เช่น 895.913";
    return `จัดอยู่ในหมวด <strong>${esc(info.main.number)} ${esc(info.main.name)}</strong> • ${esc(info.main.description)}`;
  }

  function openBookModal(bookId = null) {
    const editing = Boolean(bookId);
    const book = editing ? state.books.find((item) => item.id === bookId) : null;
    if (editing && !book) {
      showToast("ไม่พบข้อมูลหนังสือที่ต้องการแก้ไข", "error");
      refreshPage();
      return;
    }

    const categories = [...new Set(state.books.map((item) => item.category))].sort((a, b) => a.localeCompare(b, "th"));
    const activeCount = editing ? activeLoanCountForBook(book.id) : 0;
    const maxYear = new Date().getFullYear() + 543 + 1;
    const availableNow = editing ? Math.max(0, Number(book.total) - activeCount) : 0;

    const html = `
      <div class="modal-header">
        <div class="modal-heading">
          <div class="modal-icon">${icon(editing ? "edit" : "bookPlus", 21)}</div>
          <div>
            <h2 id="modalTitle">${editing ? "แก้ไขข้อมูลหนังสือ" : "เพิ่มหนังสือใหม่"}</h2>
            <p>${editing ? "อัปเดตรายละเอียดหนังสือในคลัง ข้อมูลจะบันทึกทันทีเมื่อกดบันทึก" : "กรอกรายละเอียดหนังสือที่ต้องการเพิ่มเข้าคลัง"}</p>
          </div>
        </div>
        <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="ปิดหน้าต่าง">${icon("x", 19)}</button>
      </div>
      <form id="bookForm" novalidate>
        <input type="hidden" id="bookInternalId" value="${esc(book ? book.id : "")}">
        <div class="modal-body">
          <div class="form-grid">
            <div class="field span-2">
              <label for="bookTitle">ชื่อหนังสือ <span class="req">*</span></label>
              <input type="text" id="bookTitle" name="title" maxlength="150" placeholder="เช่น เจ้าชายน้อย" value="${esc(book ? book.title : "")}" autocomplete="off" data-autofocus>
              <p class="field-error"></p>
            </div>
            <div class="field span-2">
              <label for="bookAuthor">ผู้แต่ง <span class="req">*</span></label>
              <input type="text" id="bookAuthor" name="author" maxlength="120" placeholder="เช่น อองตวน เดอ แซ็งแต็กซูเปรี" value="${esc(book ? book.author : "")}" autocomplete="off">
              <p class="field-error"></p>
            </div>
            <div class="field">
              <label for="bookCode">รหัสหนังสือ (ISBN/ID) <span class="req">*</span></label>
              <input type="text" id="bookCode" name="code" maxlength="40" placeholder="เช่น 978-616-000-0000 หรือ BK-001" value="${esc(book ? book.code : "")}" autocomplete="off">
              <p class="field-error"></p>
            </div>
            <div class="field">
              <label for="bookCategory">หมวดหมู่ <span class="req">*</span></label>
              <input type="text" id="bookCategory" name="category" maxlength="40" list="categoryOptions" placeholder="เลือกหรือพิมพ์หมวดหมู่" value="${esc(book ? book.category : "")}" autocomplete="off">
              <datalist id="categoryOptions">${categories.map((category) => `<option value="${esc(category)}"></option>`).join("")}</datalist>
              <p class="field-error"></p>
            </div>
            <div class="field">
              <label for="bookYear">ปีที่พิมพ์ (พ.ศ.) <span class="req">*</span></label>
              <input type="number" id="bookYear" name="year" min="2400" max="${maxYear}" step="1" inputmode="numeric" placeholder="เช่น 2566" value="${book ? esc(book.year) : ""}">
              <p class="field-error"></p>
            </div>
            <div class="field">
              <label for="bookTotal">จำนวนทั้งหมด (เล่ม) <span class="req">*</span></label>
              <input type="number" id="bookTotal" name="total" min="1" max="9999" step="1" inputmode="numeric" placeholder="เช่น 5" value="${book ? esc(book.total) : ""}">
              <p class="field-error"></p>
            </div>
            <div class="field span-2">
              <label for="bookDewey">เลขหมู่ดิวอี้ (000–999) <span class="req">*</span></label>
              <input type="text" id="bookDewey" name="dewey" maxlength="12" inputmode="decimal" placeholder="เช่น 500 หรือ 895.913" value="${book ? esc(book.dewey) : ""}" autocomplete="off">
              <p class="field-hint" id="bookDeweyPreview">${deweyPreviewHtml(book ? book.dewey : "")}</p>
              <p class="field-error"></p>
            </div>
          </div>
          <div class="form-hint" id="bookStockHint">
            ${icon("info", 16)}
            <span>${editing
              ? (activeCount > 0
                  ? `หนังสือเล่มนี้กำลังถูกยืมอยู่ <strong>${activeCount} เล่ม</strong> จำนวนคงเหลือจะเท่ากับจำนวนทั้งหมดลบด้วยจำนวนที่กำลังยืม (ปัจจุบันคงเหลือ <strong>${availableNow} เล่ม</strong>) และต้องตั้งจำนวนทั้งหมดไม่น้อยกว่า ${activeCount} เล่ม`
                  : `จำนวนคงเหลือจะเท่ากับจำนวนทั้งหมดอัตโนมัติ (ปัจจุบันคงเหลือ <strong>${availableNow} เล่ม</strong>) ไม่ต้องกรอกจำนวนคงเหลือเอง`)
              : "เมื่อเพิ่มหนังสือใหม่ จำนวนคงเหลือจะเท่ากับจำนวนทั้งหมดที่กรอกไว้โดยอัตโนมัติ"}</span>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" data-action="close-modal">ยกเลิก</button>
          <button class="btn btn-primary" type="submit">${icon(editing ? "check" : "plus", 18)} ${editing ? "บันทึกการแก้ไข" : "เพิ่มหนังสือ"}</button>
        </div>
      </form>`;

    openModal(html, { type: editing ? "edit-book" : "add-book", id: bookId || null, size: "wide" });
  }

  /* =========================================================
     หน้าต่างเพิ่ม / แก้ไขสมาชิก
     ========================================================= */

  function openMemberModal(memberId = null) {
    const editing = Boolean(memberId);
    const member = editing ? state.members.find((item) => item.id === memberId) : null;
    if (editing && !member) {
      showToast("ไม่พบข้อมูลสมาชิกที่ต้องการแก้ไข", "error");
      refreshPage();
      return;
    }

    const html = `
      <div class="modal-header">
        <div class="modal-heading">
          <div class="modal-icon">${icon(editing ? "edit" : "user", 21)}</div>
          <div>
            <h2 id="modalTitle">${editing ? "แก้ไขข้อมูลสมาชิก" : "เพิ่มสมาชิกใหม่"}</h2>
            <p>${editing ? "อัปเดตข้อมูลสมาชิก ข้อมูลจะบันทึกทันทีเมื่อกดบันทึก" : "กรอกข้อมูลสมาชิกใหม่เพื่อใช้งานระบบยืม–คืน"}</p>
          </div>
        </div>
        <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="ปิดหน้าต่าง">${icon("x", 19)}</button>
      </div>
      <form id="memberForm" novalidate>
        <input type="hidden" id="memberInternalId" value="${esc(member ? member.id : "")}">
        <div class="modal-body">
          <div class="form-grid">
            <div class="field">
              <label for="memberCode">รหัสสมาชิก <span class="req">*</span></label>
              <input type="text" id="memberCode" name="code" maxlength="30" placeholder="เช่น M-006" value="${esc(member ? member.code : "")}" autocomplete="off" data-autofocus>
              <p class="field-error"></p>
            </div>
            <div class="field">
              <label for="memberType">ประเภทสมาชิก <span class="req">*</span></label>
              <select id="memberType" name="type">
                ${MEMBER_TYPES.map((type) => `<option value="${esc(type)}" ${member && member.type === type ? "selected" : (!member && type === "นักเรียน" ? "selected" : "")}>${esc(type)}</option>`).join("")}
              </select>
              <p class="field-error"></p>
            </div>
            <div class="field span-2">
              <label for="memberName">ชื่อ–นามสกุล <span class="req">*</span></label>
              <input type="text" id="memberName" name="name" maxlength="100" placeholder="เช่น สมชาย ใจดี" value="${esc(member ? member.name : "")}" autocomplete="off">
              <p class="field-error"></p>
            </div>
            <div class="field">
              <label for="memberPhone">เบอร์โทรศัพท์ <span class="req">*</span></label>
              <input type="tel" id="memberPhone" name="phone" maxlength="20" placeholder="เช่น 081-234-5678" value="${esc(member ? member.phone : "")}" autocomplete="off" inputmode="tel">
              <p class="field-error"></p>
            </div>
            <div class="field">
              <label for="memberEmail">อีเมล <span class="field-hint" style="display:inline;font-weight:400">(ไม่บังคับ)</span></label>
              <input type="email" id="memberEmail" name="email" maxlength="120" placeholder="เช่น somchai@example.com" value="${esc(member ? member.email : "")}" autocomplete="off" inputmode="email">
              <p class="field-error"></p>
            </div>
          </div>
          <div class="form-hint">
            ${icon("info", 16)}
            <span>รหัสสมาชิกต้องไม่ซ้ำกับสมาชิกคนอื่น • เบอร์โทรศัพท์ใช้ตัวเลข 9–10 หลัก (ใส่ขีดหรือช่องว่างได้) • อีเมลเว้นว่างไว้ได้</span>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" data-action="close-modal">ยกเลิก</button>
          <button class="btn btn-primary" type="submit">${icon(editing ? "check" : "plus", 18)} ${editing ? "บันทึกการแก้ไข" : "เพิ่มสมาชิก"}</button>
        </div>
      </form>`;

    openModal(html, { type: editing ? "edit-member" : "add-member", id: memberId || null, size: "wide" });
  }

  /* =========================================================
     หน้าต่างยืนยันการลบ
     ========================================================= */

  function openDeleteBookModal(book) {
    const historyCount = state.loans.filter((loan) => loan.bookId === book.id).length;
    const html = `
      <div class="modal-header">
        <div class="modal-heading">
          <div class="modal-icon danger">${icon("trash", 21)}</div>
          <div>
            <h2 id="modalTitle">ลบหนังสือเล่มนี้ใช่ไหม?</h2>
            <p>การลบไม่สามารถย้อนกลับได้ กรุณาตรวจสอบก่อนยืนยัน</p>
          </div>
        </div>
        <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="ปิดหน้าต่าง">${icon("x", 19)}</button>
      </div>
      <div class="modal-body">
        <p class="modal-text">คุณกำลังจะลบหนังสือ <strong>“${esc(book.title)}”</strong> ออกจากคลัง${historyCount > 0 ? " โดยประวัติการยืม–คืนที่เกี่ยวข้องจะยังคงอยู่ในระบบ" : ""}</p>
        <div class="delete-target">
          ${bookThumb(book)}
          <div>
            <strong>${esc(book.title)}</strong>
            <span>${esc(book.author)} • ${esc(book.code)}</span>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal" data-autofocus>ยกเลิก</button>
        <button class="btn btn-danger" type="button" data-action="confirm-delete-book">${icon("trash", 17)} ลบหนังสือ</button>
      </div>`;
    openModal(html, { type: "delete-book", id: book.id, size: "sm" });
  }

  function openDeleteMemberModal(member) {
    const historyCount = state.loans.filter((loan) => loan.memberId === member.id).length;
    const html = `
      <div class="modal-header">
        <div class="modal-heading">
          <div class="modal-icon danger">${icon("trash", 21)}</div>
          <div>
            <h2 id="modalTitle">ลบสมาชิกคนนี้ใช่ไหม?</h2>
            <p>การลบไม่สามารถย้อนกลับได้ กรุณาตรวจสอบก่อนยืนยัน</p>
          </div>
        </div>
        <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="ปิดหน้าต่าง">${icon("x", 19)}</button>
      </div>
      <div class="modal-body">
        <p class="modal-text">คุณกำลังจะลบสมาชิก <strong>${esc(member.name)}</strong> ออกจากระบบ${historyCount > 0 ? " โดยประวัติการยืม–คืนเดิมจะยังคงอยู่ในระบบ" : ""}</p>
        <div class="delete-target">
          ${avatarHtml(member.name)}
          <div>
            <strong>${esc(member.name)}</strong>
            <span>${esc(member.code)} • ${esc(member.type)} • ${esc(member.phone || "ไม่มีเบอร์โทร")}</span>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal" data-autofocus>ยกเลิก</button>
        <button class="btn btn-danger" type="button" data-action="confirm-delete-member">${icon("trash", 17)} ลบสมาชิก</button>
      </div>`;
    openModal(html, { type: "delete-member", id: member.id, size: "sm" });
  }

  /* =========================================================
     หน้าต่างยืนยันการคืนหนังสือ
     ========================================================= */

  function openReturnModal(loanId) {
    const loan = state.loans.find((item) => item.id === loanId);
    if (!loan || loan.returnDate) {
      showToast("ไม่พบรายการที่กำลังยืม หรือรายการนี้ถูกคืนแล้ว", "error");
      refreshPage();
      return;
    }

    const today = todayISO();
    const finePerDay = getFinePerDay();
    const overdue = getLoanStatus(loan, today) === "overdue";
    const late = overdue ? getDaysLate(loan, today) : 0;
    const fine = overdue ? late * finePerDay : 0;
    const book = state.books.find((item) => item.id === loan.bookId) || { title: loan.bookTitle, code: loan.bookCode, category: "", author: "" };
    const member = state.members.find((item) => item.id === loan.memberId) || { name: loan.memberName, code: loan.memberCode };

    const fineNotice = overdue
      ? `<div class="notice danger">
          ${icon("alertTriangle", 18)}
          <div>
            <strong>เกินกำหนดคืน ${late} วัน • ค่าปรับ ${formatBaht(fine)}</strong>
            <span>คิดค่าปรับวันละ ${finePerDay} บาท นับจากวันถัดจากกำหนดคืน ระบบจะเพิ่มจำนวนคงเหลือของหนังสือกลับคืนอัตโนมัติเมื่อยืนยัน</span>
            <div class="return-fine-line"><span>ค่าปรับที่ต้องชำระ</span><strong>${formatBaht(fine)}</strong></div>
          </div>
        </div>`
      : `<div class="notice success">
          ${icon("checkCircle", 18)}
          <div>
            <strong>คืนหนังสือภายในกำหนด • ไม่มีค่าปรับ</strong>
            <span>กำหนดคืน ${formatThaiDate(loan.dueDate)} • ระบบจะเพิ่มจำนวนคงเหลือของหนังสือกลับคืนอัตโนมัติเมื่อยืนยัน</span>
          </div>
        </div>`;

    const html = `
      <div class="modal-header">
        <div class="modal-heading">
          <div class="modal-icon ${overdue ? "danger" : "success"}">${icon("return", 21)}</div>
          <div>
            <h2 id="modalTitle">ยืนยันการคืนหนังสือ</h2>
            <p>ตรวจสอบรายละเอียดและค่าปรับก่อนยืนยันการคืน</p>
          </div>
        </div>
        <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="ปิดหน้าต่าง">${icon("x", 19)}</button>
      </div>
      <div class="modal-body">
        <div class="return-book">
          ${bookThumb(book)}
          <div>
            <strong>${esc(book.title)}</strong>
            <span>${esc(loan.bookCode || "")} • ผู้ยืม: ${esc(member.name)} (${esc(member.code || loan.memberCode || "")})</span>
          </div>
        </div>
        <div class="return-dates">
          <div class="return-date"><span>วันที่ยืม</span><strong>${formatThaiDate(loan.borrowDate)}</strong></div>
          <div class="return-date ${overdue ? "danger" : ""}"><span>กำหนดคืน</span><strong>${formatThaiDate(loan.dueDate)}</strong></div>
          <div class="return-date today"><span>วันที่คืน (วันนี้)</span><strong>${formatThaiDate(today)}</strong></div>
        </div>
        ${fineNotice}
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal" data-autofocus>ยกเลิก</button>
        <button class="btn btn-primary" type="button" data-action="do-return">${icon("checkCircle", 18)} ยืนยันการคืน${fine > 0 ? ` • รับค่าปรับ ${formatNumber(fine)} บาท` : ""}</button>
      </div>`;
    openModal(html, { type: "return", id: loan.id });
  }

  /* =========================================================
     การบันทึกข้อมูล: ยืมหนังสือ
     ========================================================= */

  function handleBorrowSubmit() {
    const form = $("#borrowForm");
    if (!form) return;
    clearFormErrors(form);

    const memberId = $("#borrowMember") ? $("#borrowMember").value : "";
    const bookId = $("#borrowBook") ? $("#borrowBook").value : "";
    let hasError = false;

    if (!memberId) {
      setFieldError("borrowMember", "กรุณาเลือกสมาชิก");
      hasError = true;
    }
    if (!bookId) {
      setFieldError("borrowBook", "กรุณาเลือกหนังสือ");
      hasError = true;
    }
    if (hasError) {
      focusFirstInvalid(form);
      showToast("กรุณากรอกข้อมูลให้ครบถ้วน", "error", "เลือกสมาชิกและหนังสือที่ต้องการยืมก่อนยืนยันรายการ");
      return;
    }

    const member = state.members.find((item) => item.id === memberId);
    const book = state.books.find((item) => item.id === bookId);

    if (!member) {
      setFieldError("borrowMember", "ไม่พบข้อมูลสมาชิกนี้ กรุณาเลือกใหม่");
      focusFirstInvalid(form);
      showToast("ไม่พบข้อมูลสมาชิกที่เลือก", "error", "กรุณาเลือกสมาชิกใหม่จากรายการ");
      return;
    }
    if (!book) {
      setFieldError("borrowBook", "ไม่พบข้อมูลหนังสือนี้ กรุณาเลือกใหม่");
      focusFirstInvalid(form);
      showToast("ไม่พบข้อมูลหนังสือที่เลือก", "error", "กรุณาเลือกหนังสือใหม่จากรายการ");
      return;
    }
    if (Number(book.available) <= 0) {
      showToast("หนังสือเล่มนี้ถูกยืมหมดแล้ว", "error", `“${book.title}” ไม่มีจำนวนคงเหลือ กรุณาเลือกหนังสือเล่มอื่น`);
      refreshPage();
      return;
    }

    const today = todayISO();
    const loanDays = getLoanDays();
    const dueDate = addDaysISO(today, loanDays);
    const loan = {
      id: uid("l"),
      bookId: book.id,
      memberId: member.id,
      bookCode: book.code,
      bookTitle: book.title,
      memberCode: member.code,
      memberName: member.name,
      borrowDate: today,
      dueDate,
      returnDate: null,
      fine: 0,
      createdAt: Date.now()
    };

    book.available = Math.max(0, Number(book.available) - 1);
    state.loans.push(loan);
    syncLoanSnapshots();
    saveState();

    ui.borrowMember = "";
    ui.borrowBook = "";
    refreshPage();
    showToast(`ยืมหนังสือ “${book.title}” สำเร็จ`, "success", `ผู้ยืม: ${member.name} • กำหนดคืน ${formatThaiDate(dueDate)} (${loanDays} วัน)`);
  }

  /* =========================================================
     การบันทึกข้อมูล: หนังสือ
     ========================================================= */

  function handleBookSubmit() {
    const form = $("#bookForm");
    if (!form) return;
    clearFormErrors(form);

    const internalId = $("#bookInternalId").value;
    const editing = Boolean(internalId);
    const existing = editing ? state.books.find((item) => item.id === internalId) : null;
    if (editing && !existing) {
      closeModal();
      showToast("ไม่พบข้อมูลหนังสือที่ต้องการแก้ไข", "error");
      refreshPage();
      return;
    }

    const title = $("#bookTitle").value.trim();
    const author = $("#bookAuthor").value.trim();
    const code = $("#bookCode").value.trim();
    const category = $("#bookCategory").value.trim();
    const dewey = $("#bookDewey").value.trim();
    const yearRaw = $("#bookYear").value.trim();
    const totalRaw = $("#bookTotal").value.trim();
    const maxYear = new Date().getFullYear() + 543 + 1;
    const activeCount = editing ? activeLoanCountForBook(existing.id) : 0;
    let hasError = false;
    let missing = false;

    if (!title) { setFieldError("bookTitle", "กรุณากรอกชื่อหนังสือ"); hasError = true; missing = true; }
    else if (title.length < 2) { setFieldError("bookTitle", "ชื่อหนังสือต้องมีอย่างน้อย 2 ตัวอักษร"); hasError = true; }

    if (!author) { setFieldError("bookAuthor", "กรุณากรอกชื่อผู้แต่ง"); hasError = true; missing = true; }

    if (!code) { setFieldError("bookCode", "กรุณากรอกรหัสหนังสือ (ISBN/ID)"); hasError = true; missing = true; }
    else if (state.books.some((item) => item.id !== internalId && normalizeCode(item.code) === normalizeCode(code))) {
      setFieldError("bookCode", "รหัสหนังสือนี้มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่น");
      hasError = true;
    }

    if (!category) { setFieldError("bookCategory", "กรุณาเลือกหรือกรอกหมวดหมู่"); hasError = true; missing = true; }

    if (!dewey) { setFieldError("bookDewey", "กรุณากรอกเลขหมู่ดิวอี้"); hasError = true; missing = true; }
    else if (!deweyInfo(dewey)) { setFieldError("bookDewey", "เลขหมู่ดิวอี้ต้องเป็นตัวเลข 3 หลัก 000–999 เช่น 500 หรือ 895.913"); hasError = true; }

    const year = Number(yearRaw);
    if (!yearRaw) { setFieldError("bookYear", "กรุณากรอกปีที่พิมพ์"); hasError = true; missing = true; }
    else if (!Number.isInteger(year) || year < 2400 || year > maxYear) {
      setFieldError("bookYear", `ปีที่พิมพ์ต้องเป็นจำนวนเต็มระหว่าง 2400 ถึง ${maxYear}`);
      hasError = true;
    }

    const total = Number(totalRaw);
    if (!totalRaw) { setFieldError("bookTotal", "กรุณากรอกจำนวนทั้งหมด"); hasError = true; missing = true; }
    else if (!Number.isInteger(total) || total < 1 || total > 9999) {
      setFieldError("bookTotal", "จำนวนทั้งหมดต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 9,999 เล่ม");
      hasError = true;
    } else if (editing && total < activeCount) {
      setFieldError("bookTotal", `ต้องไม่น้อยกว่าจำนวนที่กำลังถูกยืมอยู่ (${activeCount} เล่ม)`);
      hasError = true;
    }

    if (hasError) {
      focusFirstInvalid(form);
      if (missing) showToast("กรุณากรอกข้อมูลให้ครบถ้วน", "error", "กรุณากรอกช่องที่มีเครื่องหมาย * ให้ครบทุกช่อง");
      else showToast("กรุณาตรวจสอบข้อมูลที่กรอก", "error", "มีบางช่องที่ยังไม่ถูกต้อง กรุณาแก้ไขตามข้อความแจ้งเตือน");
      return;
    }

    if (editing) {
      existing.title = title;
      existing.author = author;
      existing.code = code;
      existing.category = category;
      existing.dewey = dewey;
      existing.year = year;
      existing.total = total;
      existing.available = Math.max(0, total - activeCount);
      syncLoanSnapshots();
      saveState();
      closeModal();
      refreshPage();
      showToast("บันทึกการแก้ไขหนังสือสำเร็จ", "success", `“${title}” • เลขหมู่ ${dewey} • คงเหลือ ${existing.available} จาก ${total} เล่ม`);
    } else {
      const newBook = {
        id: uid("b"),
        code,
        title,
        author,
        category,
        dewey,
        year,
        total,
        available: total
      };
      state.books.unshift(newBook);
      saveState();
      closeModal();
      refreshPage();
      showToast("เพิ่มหนังสือสำเร็จ", "success", `“${title}” • เลขหมู่ ${dewey} • เพิ่มเข้าคลังแล้ว ${total} เล่ม`);
    }
  }

  /* =========================================================
     การบันทึกข้อมูล: สมาชิก
     ========================================================= */

  function handleMemberSubmit() {
    const form = $("#memberForm");
    if (!form) return;
    clearFormErrors(form);

    const internalId = $("#memberInternalId").value;
    const editing = Boolean(internalId);
    const existing = editing ? state.members.find((item) => item.id === internalId) : null;
    if (editing && !existing) {
      closeModal();
      showToast("ไม่พบข้อมูลสมาชิกที่ต้องการแก้ไข", "error");
      refreshPage();
      return;
    }

    const code = $("#memberCode").value.trim();
    const name = $("#memberName").value.trim();
    const phone = $("#memberPhone").value.trim();
    const email = $("#memberEmail").value.trim();
    const type = $("#memberType").value;
    let hasError = false;
    let missing = false;

    if (!code) { setFieldError("memberCode", "กรุณากรอกรหัสสมาชิก"); hasError = true; missing = true; }
    else if (state.members.some((item) => item.id !== internalId && normalizeCode(item.code) === normalizeCode(code))) {
      setFieldError("memberCode", "รหัสสมาชิกนี้มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่น");
      hasError = true;
    }

    if (!name) { setFieldError("memberName", "กรุณากรอกชื่อ–นามสกุล"); hasError = true; missing = true; }
    else if (name.length < 2) { setFieldError("memberName", "ชื่อ–นามสกุลต้องมีอย่างน้อย 2 ตัวอักษร"); hasError = true; }

    if (!phone) { setFieldError("memberPhone", "กรุณากรอกเบอร์โทรศัพท์"); hasError = true; missing = true; }
    else {
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 9 || digits.length > 10) {
        setFieldError("memberPhone", "เบอร์โทรศัพท์ต้องมีตัวเลข 9–10 หลัก");
        hasError = true;
      }
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("memberEmail", "รูปแบบอีเมลไม่ถูกต้อง เช่น somchai@example.com");
      hasError = true;
    }

    if (!MEMBER_TYPES.includes(type)) {
      setFieldError("memberType", "กรุณาเลือกประเภทสมาชิก");
      hasError = true;
      missing = true;
    }

    if (hasError) {
      focusFirstInvalid(form);
      if (missing) showToast("กรุณากรอกข้อมูลให้ครบถ้วน", "error", "กรุณากรอกช่องที่มีเครื่องหมาย * ให้ครบทุกช่อง");
      else showToast("กรุณาตรวจสอบข้อมูลที่กรอก", "error", "มีบางช่องที่ยังไม่ถูกต้อง กรุณาแก้ไขตามข้อความแจ้งเตือน");
      return;
    }

    if (editing) {
      existing.code = code;
      existing.name = name;
      existing.phone = phone;
      existing.email = email;
      existing.type = type;
      syncLoanSnapshots();
      saveState();
      closeModal();
      refreshPage();
      showToast("บันทึกการแก้ไขสมาชิกสำเร็จ", "success", `${name} • ${code} (${type})`);
    } else {
      const newMember = { id: uid("m"), code, name, phone, email, type };
      state.members.unshift(newMember);
      saveState();
      closeModal();
      refreshPage();
      showToast("เพิ่มสมาชิกสำเร็จ", "success", `${name} • ${code} (${type})`);
    }
  }

  /* =========================================================
     การลบหนังสือและสมาชิก
     ========================================================= */

  function requestDeleteBook(bookId) {
    const book = state.books.find((item) => item.id === bookId);
    if (!book) {
      showToast("ไม่พบข้อมูลหนังสือที่ต้องการลบ", "error");
      refreshPage();
      return;
    }
    const activeCount = activeLoanCountForBook(book.id);
    if (activeCount > 0) {
      showToast("ไม่สามารถลบหนังสือได้", "error", `“${book.title}” กำลังถูกยืมอยู่ ${activeCount} เล่ม กรุณารอให้คืนหนังสือก่อน`);
      return;
    }
    openDeleteBookModal(book);
  }

  function requestDeleteMember(memberId) {
    const member = state.members.find((item) => item.id === memberId);
    if (!member) {
      showToast("ไม่พบข้อมูลสมาชิกที่ต้องการลบ", "error");
      refreshPage();
      return;
    }
    const activeCount = activeLoanCountForMember(member.id);
    if (activeCount > 0) {
      showToast("ไม่สามารถลบสมาชิกได้", "error", `${member.name} มีหนังสือกำลังยืมอยู่ ${activeCount} เล่ม กรุณารอให้คืนหนังสือก่อน`);
      return;
    }
    openDeleteMemberModal(member);
  }

  function confirmDeleteBook() {
    if (!currentModal || currentModal.type !== "delete-book") return;
    const bookId = currentModal.id;
    const book = state.books.find((item) => item.id === bookId);
    if (!book) {
      closeModal();
      showToast("ไม่พบข้อมูลหนังสือที่ต้องการลบ", "error");
      refreshPage();
      return;
    }
    const activeCount = activeLoanCountForBook(book.id);
    if (activeCount > 0) {
      closeModal();
      showToast("ไม่สามารถลบหนังสือได้", "error", `“${book.title}” กำลังถูกยืมอยู่ ${activeCount} เล่ม กรุณารอให้คืนหนังสือก่อน`);
      return;
    }

    const title = book.title;
    state.books = state.books.filter((item) => item.id !== bookId);
    saveState();
    closeModal();
    refreshPage();
    showToast("ลบหนังสือสำเร็จ", "success", `นำ “${title}” ออกจากคลังแล้ว`);
  }

  function confirmDeleteMember() {
    if (!currentModal || currentModal.type !== "delete-member") return;
    const memberId = currentModal.id;
    const member = state.members.find((item) => item.id === memberId);
    if (!member) {
      closeModal();
      showToast("ไม่พบข้อมูลสมาชิกที่ต้องการลบ", "error");
      refreshPage();
      return;
    }
    const activeCount = activeLoanCountForMember(member.id);
    if (activeCount > 0) {
      closeModal();
      showToast("ไม่สามารถลบสมาชิกได้", "error", `${member.name} มีหนังสือกำลังยืมอยู่ ${activeCount} เล่ม กรุณารอให้คืนหนังสือก่อน`);
      return;
    }

    const name = member.name;
    state.members = state.members.filter((item) => item.id !== memberId);
    saveState();
    closeModal();
    refreshPage();
    showToast("ลบสมาชิกสำเร็จ", "success", `นำ ${name} ออกจากระบบแล้ว`);
  }

  /* =========================================================
     การคืนหนังสือและค่าปรับ
     ========================================================= */

  function confirmReturn() {
    if (!currentModal || currentModal.type !== "return") return;
    const loanId = currentModal.id;
    const loan = state.loans.find((item) => item.id === loanId);
    if (!loan || loan.returnDate) {
      closeModal();
      showToast("ไม่พบรายการที่กำลังยืม หรือรายการนี้ถูกคืนแล้ว", "error");
      refreshPage();
      return;
    }

    const today = todayISO();
    const late = getDaysLate(loan);
    const fine = late * getFinePerDay();
    loan.returnDate = today;
    loan.fine = fine;

    const book = state.books.find((item) => item.id === loan.bookId);
    if (book) {
      book.available = Math.min(Number(book.total), Number(book.available) + 1);
    }

    saveState();
    closeModal();
    refreshPage();

    const title = loan.bookTitle;
    if (fine > 0) {
      showToast(`คืนหนังสือ “${title}” สำเร็จ`, "success", `เกินกำหนด ${late} วัน • ค่าปรับที่ต้องชำระ ${formatBaht(fine)} (บันทึกค่าปรับในประวัติแล้ว)`);
    } else {
      showToast(`คืนหนังสือ “${title}” สำเร็จ`, "success", "คืนภายในกำหนด ไม่มีค่าปรับ • จำนวนคงเหลือถูกเพิ่มกลับคืนแล้ว");
    }
  }

  function resetBorrowForm() {
    ui.borrowMember = "";
    ui.borrowBook = "";
    refreshPage();
    showToast("ล้างข้อมูลในแบบฟอร์มแล้ว", "info", "คุณสามารถเริ่มเลือกสมาชิกและหนังสือใหม่ได้ทันที");
    window.setTimeout(() => {
      const select = $("#borrowMember");
      if (select && !select.disabled) select.focus();
    }, 60);
  }

  /* =========================================================
     ระบบเข้าสู่ระบบและเซสชัน
     ========================================================= */

  function readSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data && typeof data.userId === "string" ? data : null;
    } catch (error) {
      return null;
    }
  }

  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (error) { /* ไม่สามารถเข้าถึงที่จัดเก็บได้ */ }
    try { sessionStorage.removeItem(SESSION_KEY); } catch (error) { /* ไม่สามารถเข้าถึงที่จัดเก็บได้ */ }
  }

  function writeSession(account, remember) {
    const payload = JSON.stringify({ userId: account.id, loginAt: new Date().toISOString() });
    clearSession();
    try {
      if (remember) localStorage.setItem(SESSION_KEY, payload);
      else sessionStorage.setItem(SESSION_KEY, payload);
    } catch (error) {
      showToast("บันทึกเซสชันไม่สำเร็จ", "error", "ระบบจะยังใช้งานได้ในหน้านี้ แต่คุณอาจต้องเข้าสู่ระบบใหม่อีกครั้ง");
    }
  }

  function resolveCurrentUser() {
    const session = readSession();
    if (!session) return null;
    const account = accounts.find((item) => item.id === session.userId);
    return account && account.active ? account : null;
  }

  function showLoginAlert(message) {
    const box = $("#loginAlert");
    const text = $("#loginAlertText");
    if (!box || !text) return;
    if (!message) {
      box.hidden = true;
      text.textContent = "";
      return;
    }
    text.textContent = message;
    box.hidden = false;
    box.classList.remove("alert-shake");
    void box.offsetWidth;
    box.classList.add("alert-shake");
  }

  function resetLoginPasswordToggle() {
    const input = $("#loginPassword");
    const button = $("#togglePassword");
    if (input) input.type = "password";
    if (button) {
      button.innerHTML = icon("eye", 18);
      button.setAttribute("aria-label", "แสดงรหัสผ่าน");
      button.setAttribute("aria-pressed", "false");
    }
  }

  function showLoginView() {
    const shell = $("#appShell");
    const view = $("#loginView");
    const manual = $("#manualView");
    if (shell) shell.hidden = true;
    if (manual) manual.hidden = true;
    if (view) view.hidden = false;
    document.body.classList.add("auth-mode");
    closeModal();
    closeSidebar();

    const form = $("#loginForm");
    if (form) form.reset();
    clearFormErrors(form);
    showLoginAlert("");
    resetLoginPasswordToggle();
    const remember = $("#loginRemember");
    if (remember) remember.checked = true;

    if (window.location.hash !== "#/login") window.history.replaceState(null, "", "#/login");
    document.title = "เข้าสู่ระบบ • BookDiwa ระบบยืม–คืนหนังสือ";
    window.setTimeout(() => {
      const input = $("#loginUsername");
      if (input) input.focus({ preventScroll: true });
    }, 60);
  }

  function enterApp() {
    const shell = $("#appShell");
    const view = $("#loginView");
    const manual = $("#manualView");
    if (view) view.hidden = true;
    if (manual) manual.hidden = true;
    if (shell) shell.hidden = false;
    document.body.classList.remove("auth-mode");
    handleRouteChange();
  }

  function showManualView() {
    const shell = $("#appShell");
    const login = $("#loginView");
    const view = $("#manualView");
    const content = $("#manualContent");
    if (shell) shell.hidden = true;
    if (login) login.hidden = true;
    if (view) view.hidden = false;
    if (content) content.innerHTML = renderManualPage("public");
    document.body.classList.add("auth-mode");
    closeModal();
    closeSidebar();
    if (window.location.hash !== "#/manual") window.history.replaceState(null, "", "#/manual");
    document.title = "คู่มือการใช้งาน • BookDiwa ระบบยืม–คืนหนังสือ";
    window.scrollTo(0, 0);
  }

  function openPublicManual() {
    if (window.location.hash === "#/manual") {
      showManualView();
      return;
    }
    window.location.hash = "#/manual";
  }

  function closePublicManual() {
    if (window.location.hash === "#/login") {
      showLoginView();
      return;
    }
    window.location.hash = "#/login";
  }

  function handleLoginSubmit() {
    const form = $("#loginForm");
    if (!form) return;
    clearFormErrors(form);
    showLoginAlert("");

    const usernameInput = $("#loginUsername");
    const passwordInput = $("#loginPassword");
    const username = usernameInput ? usernameInput.value.trim() : "";
    const password = passwordInput ? passwordInput.value : "";
    const remember = Boolean($("#loginRemember") && $("#loginRemember").checked);
    let hasError = false;

    if (!username) { setFieldError("loginUsername", "กรุณากรอกชื่อผู้ใช้"); hasError = true; }
    if (!password) { setFieldError("loginPassword", "กรุณากรอกรหัสผ่าน"); hasError = true; }
    if (hasError) {
      focusFirstInvalid(form);
      showLoginAlert("กรุณากรอกชื่อผู้ใช้และรหัสผ่านให้ครบถ้วน");
      return;
    }

    const account = accounts.find((item) => item.username.toLowerCase() === username.toLowerCase());
    if (!account || account.password !== password) {
      setFieldError("loginPassword", "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
      showLoginAlert("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง");
      if (passwordInput) { passwordInput.focus(); passwordInput.select(); }
      return;
    }
    if (!account.active) {
      setFieldError("loginUsername", "บัญชีนี้ถูกระงับการใช้งาน");
      showLoginAlert("บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ");
      return;
    }

    account.lastLogin = new Date().toISOString();
    saveAccounts();
    currentUser = account;
    writeSession(account, remember);

    const requestedRoute = getRouteFromHash();
    let targetHash = window.location.hash;
    if (!targetHash || targetHash === "#/login" || (requestedRoute === "admin" && account.role !== "admin")) {
      targetHash = "#/dashboard";
    }
    window.history.replaceState(null, "", targetHash);
    enterApp();
    showToast(`ยินดีต้อนรับ ${account.displayName}`, "success", account.role === "admin" ? "เข้าสู่ระบบในฐานะผู้ดูแลระบบ" : "เข้าสู่ระบบในฐานะบรรณารักษ์");
  }

  function handleLogout() {
    clearSession();
    currentUser = null;
    closeModal();
    closeSidebar();
    showLoginView();
    showToast("ออกจากระบบเรียบร้อยแล้ว", "info", "แล้วพบกันใหม่ครั้งหน้านะ");
  }

  function togglePasswordVisibility(button) {
    if (!button) return;
    const inputId = button.dataset.target || "loginPassword";
    const input = document.getElementById(inputId);
    if (!input) return;
    const isShowing = input.type === "text";
    input.type = isShowing ? "password" : "text";
    button.innerHTML = icon(isShowing ? "eye" : "eyeOff", 18);
    button.setAttribute("aria-label", isShowing ? "แสดงรหัสผ่าน" : "ซ่อนรหัสผ่าน");
    button.setAttribute("aria-pressed", isShowing ? "false" : "true");
  }

  function updateRuleCard() {
    const days = $("#ruleLoanDays");
    const fine = $("#ruleFinePerDay");
    if (days) days.textContent = formatNumber(getLoanDays());
    if (fine) fine.textContent = formatNumber(getFinePerDay());
  }

  /* =========================================================
     หน้าผู้ดูแลระบบ (Admin)
     ========================================================= */

  function renderAccessDenied() {
    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">จำกัดสิทธิ์การเข้าถึง</p>
          <h1 class="page-title">คุณไม่มีสิทธิ์เข้าถึงหน้านี้</h1>
          <p class="page-sub">หน้านี้สำหรับผู้ดูแลระบบเท่านั้น บัญชีของคุณเข้าสู่ระบบด้วยสิทธิ์บรรณารักษ์</p>
        </div>
      </section>
      <section class="card">
        ${emptyState({
          iconName: "lock",
          title: "ต้องใช้สิทธิ์ผู้ดูแลระบบ",
          text: "หากต้องการจัดการบัญชีผู้ใช้งานหรือกฎการยืม–คืน กรุณาออกจากระบบแล้วเข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบ",
          actionHtml: `<button class="btn btn-primary btn-sm" type="button" data-action="navigate" data-route="dashboard">${icon("dashboard", 16)} กลับไปแดชบอร์ด</button>`
        })}
      </section>`;
  }

  function getActiveAdminCount() {
    return accounts.filter((item) => item.role === "admin" && item.active).length;
  }

  function renderAccountRows() {
    const selfId = currentUser ? currentUser.id : "";
    return accounts.map((account) => {
      const isSelf = account.id === selfId;
      const initial = (account.displayName || account.username || "?").trim().charAt(0) || "?";
      const tone = account.role === "admin" ? "admin" : "staff";
      const disableSelf = isSelf ? "disabled title=\"ไม่สามารถดำเนินการกับบัญชีที่กำลังใช้งานอยู่\"" : "";
      return `
        <tr>
          <td class="cell-main" data-label="ผู้ใช้งาน">
            <div class="cell-val">
              <div class="person-cell">
                <span class="account-avatar ${tone}" aria-hidden="true">${esc(initial)}</span>
                <div>
                  <div class="cell-title">${esc(account.displayName)} ${isSelf ? `<span class="badge badge-blue self-badge">คุณ</span>` : ""}</div>
                  <div class="cell-sub">@${esc(account.username)}</div>
                </div>
              </div>
            </div>
          </td>
          <td data-label="สิทธิ์การใช้งาน">
            <div class="cell-val">
              <span class="role-tag role-${tone}">${icon(account.role === "admin" ? "shield" : "users", 14)} ${ROLE_LABELS[account.role] || esc(account.role)}</span>
            </div>
          </td>
          <td data-label="สถานะ">
            <div class="cell-val">
              ${account.active
                ? `<span class="badge badge-green"><span class="badge-dot"></span>ใช้งานได้</span>`
                : `<span class="badge badge-red"><span class="badge-dot"></span>ระงับการใช้งาน</span>`}
            </div>
          </td>
          <td data-label="เข้าใช้ล่าสุด">
            <div class="cell-val"><span class="cell-sub">${account.lastLogin ? esc(formatThaiDateTime(account.lastLogin)) : "ยังไม่เคยเข้าใช้"}</span></div>
          </td>
          <td class="cell-actions" data-label="จัดการ">
            <div class="cell-val">
              <div class="row-actions">
                <button class="act-btn" type="button" data-action="edit-account" data-id="${esc(account.id)}" aria-label="แก้ไขบัญชี ${esc(account.displayName)}">${icon("edit", 15)} แก้ไข</button>
                <button class="act-btn" type="button" data-action="toggle-account-status" data-id="${esc(account.id)}" ${disableSelf}>${account.active ? `${icon("lock", 15)} ระงับ` : `${icon("checkCircle", 15)} เปิดใช้งาน`}</button>
                <button class="act-btn danger" type="button" data-action="delete-account" data-id="${esc(account.id)}" ${disableSelf}>${icon("trash", 15)} ลบ</button>
              </div>
            </div>
          </td>
        </tr>`;
    }).join("");
  }

  function renderAdminPage() {
    if (!currentUser || currentUser.role !== "admin") return renderAccessDenied();
    const settings = { loanDays: getLoanDays(), finePerDay: getFinePerDay() };
    const stats = getStats();
    const activeCount = accounts.filter((item) => item.active).length;
    const suspendedCount = accounts.length - activeCount;
    const adminCount = accounts.filter((item) => item.role === "admin").length;
    const onlyOneActiveAdmin = getActiveAdminCount() <= 1;

    return `
      <section class="page-head">
        <div>
          <p class="eyebrow">ผู้ดูแลระบบ</p>
          <h1 class="page-title">จัดการผู้ใช้งานและกฎระบบ</h1>
          <p class="page-sub">เพิ่ม แก้ไข หรือระงับบัญชีผู้ใช้งาน และกำหนดระยะเวลาการยืมกับค่าปรับเกินกำหนดของห้องสมุด</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" type="button" data-action="add-account">${icon("plus", 18)} เพิ่มผู้ใช้งาน</button>
        </div>
      </section>

      <section class="card summary-strip" aria-label="สรุปข้อมูลผู้ใช้งาน">
        <div class="summary-cell">
          <div class="summary-cell-icon">${icon("users", 20)}</div>
          <div class="summary-cell-text"><span>บัญชีทั้งหมด</span><strong>${formatNumber(accounts.length)} <small>บัญชี</small></strong></div>
        </div>
        <div class="summary-cell">
          <div class="summary-cell-icon clear">${icon("checkCircle", 20)}</div>
          <div class="summary-cell-text"><span>ใช้งานได้</span><strong>${formatNumber(activeCount)} <small>บัญชี</small></strong></div>
        </div>
        <div class="summary-cell">
          <div class="summary-cell-icon ${suspendedCount ? "danger" : ""}">${icon("lock", 20)}</div>
          <div class="summary-cell-text"><span>ถูกระงับ • ผู้ดูแลระบบ</span><strong>${formatNumber(suspendedCount)} <small>/ ${formatNumber(adminCount)} บัญชี</small></strong></div>
        </div>
      </section>

      <section class="card table-card" aria-labelledby="accountsTitle">
        <div class="card-head">
          <div>
            <h2 class="card-title" id="accountsTitle">บัญชีผู้ใช้งาน</h2>
            <p class="card-sub">ผู้ดูแลระบบจัดการได้ทุกส่วน • บรรณารักษ์ใช้งานหน้าทำรายการยืม–คืนและข้อมูลห้องสมุด</p>
          </div>
          <span class="badge badge-blue"><span class="badge-dot"></span>${formatNumber(accounts.length)} บัญชี</span>
        </div>
        ${onlyOneActiveAdmin ? `<div class="notice warning">${icon("alertTriangle", 16)}<div><span>ขณะนี้มีผู้ดูแลระบบที่ใช้งานได้เพียงบัญชีเดียว ระบบจึงไม่อนุญาตให้ระงับ ลดสิทธิ์ หรือลบบัญชีนี้</span></div></div>` : ""}
        <div class="table-wrap responsive">
          <table class="data-table" aria-label="รายการบัญชีผู้ใช้งาน">
            <thead>
              <tr>
                <th scope="col">ผู้ใช้งาน</th>
                <th scope="col">สิทธิ์การใช้งาน</th>
                <th scope="col">สถานะ</th>
                <th scope="col">เข้าใช้ล่าสุด</th>
                <th scope="col">จัดการ</th>
              </tr>
            </thead>
            <tbody>${renderAccountRows()}</tbody>
          </table>
        </div>
      </section>

      <div class="admin-grid">
        <section class="card admin-settings-card" aria-labelledby="settingsTitle">
          <div class="card-head">
            <div>
              <h2 class="card-title" id="settingsTitle">กฎการยืม–คืนหนังสือ</h2>
              <p class="card-sub">การเปลี่ยนแปลงมีผลกับการยืมครั้งถัดไป และการคำนวณค่าปรับที่ยังไม่คืน</p>
            </div>
            <span class="card-head-icon">${icon("settings", 20)}</span>
          </div>
          <form id="settingsForm" class="admin-settings-form" novalidate>
            <div class="form-grid">
              <div class="field">
                <label for="settingLoanDays">ระยะเวลาการยืม (วัน) <span class="req">*</span></label>
                <input type="number" id="settingLoanDays" name="loanDays" min="1" max="30" step="1" inputmode="numeric" value="${settings.loanDays}" required>
                <p class="field-hint">กำหนดวันครบกำหนดคืนสำหรับการยืมใหม่ (1–30 วัน) รายการที่ยืมไปแล้วยังใช้กำหนดเดิม</p>
                <p class="field-error"></p>
              </div>
              <div class="field">
                <label for="settingFinePerDay">ค่าปรับเกินกำหนด (บาท / วัน) <span class="req">*</span></label>
                <input type="number" id="settingFinePerDay" name="finePerDay" min="0" max="100" step="1" inputmode="numeric" value="${settings.finePerDay}" required>
                <p class="field-hint">ใช้คำนวณค่าปรับของรายการที่เกินกำหนดทุกครั้งที่แสดงผล (0–100 บาท)</p>
                <p class="field-error"></p>
              </div>
            </div>
            <div class="admin-form-actions">
              <button class="btn btn-primary" type="submit">${icon("check", 17)} บันทึกการตั้งค่า</button>
              <button class="btn btn-secondary" type="button" data-action="reset-settings">${icon("history", 17)} ค่าเริ่มต้น (${LOAN_DAYS} วัน / ${FINE_PER_DAY} บาท)</button>
            </div>
          </form>
        </section>

        <section class="card admin-info-card" aria-labelledby="systemInfoTitle">
          <div class="card-head">
            <div>
              <h2 class="card-title" id="systemInfoTitle">ข้อมูลระบบ</h2>
              <p class="card-sub">ภาพรวมการทำงานของระบบห้องสมุด</p>
            </div>
            <span class="card-head-icon">${icon("shield", 20)}</span>
          </div>
          <dl class="sys-list">
            <div><dt>ชื่อระบบ</dt><dd>BookDiwa • ระบบยืม–คืนหนังสือห้องสมุด</dd></div>
            <div><dt>ผู้ใช้งานปัจจุบัน</dt><dd>${esc(currentUser.displayName)} • ${ROLE_LABELS[currentUser.role]}</dd></div>
            <div><dt>กฎปัจจุบัน</dt><dd>ยืม ${formatNumber(settings.loanDays)} วัน • ค่าปรับ ${formatNumber(settings.finePerDay)} บาท/วัน</dd></div>
            <div><dt>รายการยืมทั้งหมด</dt><dd>${formatNumber(state.loans.length)} รายการ • เกินกำหนด ${formatNumber(stats.overdueCount)} รายการ</dd></div>
            <div><dt>การจัดเก็บข้อมูล</dt><dd>LocalStorage ของเบราว์เซอร์นี้</dd></div>
          </dl>
          <p class="admin-foot-note">${icon("info", 15)} ระบบนี้เป็นต้นแบบสำหรับสาธิตในเบราว์เซอร์ บัญชีและรหัสผ่านเก็บใน LocalStorage โดยตรง ยังไม่เหมาะกับการใช้งานจริงบนอินเทอร์เน็ต</p>
        </section>
      </div>`;
  }

  function openAccountModal(accountId = null) {
    const account = accountId ? accounts.find((item) => item.id === accountId) : null;
    if (accountId && !account) {
      showToast("ไม่พบบัญชีผู้ใช้งาน", "error");
      refreshPage();
      return;
    }
    const isSelf = Boolean(account && currentUser && account.id === currentUser.id);
    const isLastAdmin = Boolean(account && account.role === "admin" && account.active && getActiveAdminCount() <= 1);
    const html = `
      <div class="modal-header">
        <div class="modal-heading">
          <div class="modal-icon">${icon(account ? "shield" : "user", 20)}</div>
          <div>
            <h2 id="modalTitle">${account ? "แก้ไขบัญชีผู้ใช้งาน" : "เพิ่มบัญชีผู้ใช้งาน"}</h2>
            <p>${account ? `บัญชี @${esc(account.username)}` : "สร้างชื่อผู้ใช้และรหัสผ่านสำหรับเจ้าหน้าที่ห้องสมุด"}</p>
          </div>
        </div>
        <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="ปิดหน้าต่าง">${icon("x", 19)}</button>
      </div>
      <form id="accountForm" novalidate>
        <input type="hidden" id="accountId" value="${account ? esc(account.id) : ""}">
        <div class="modal-body">
        <div class="form-grid">
          <div class="field span-2">
            <label for="accountDisplayName">ชื่อที่แสดง <span class="req">*</span></label>
            <input type="text" id="accountDisplayName" name="displayName" maxlength="60" placeholder="เช่น สมชาย ใจดี" value="${account ? esc(account.displayName) : ""}" autocomplete="off">
            <p class="field-error"></p>
          </div>
          <div class="field">
            <label for="accountUsername">ชื่อผู้ใช้ <span class="req">*</span></label>
            <input type="text" id="accountUsername" name="username" maxlength="24" placeholder="a-z 0-9 . _ -" value="${account ? esc(account.username) : ""}" autocomplete="off" ${account ? "readonly" : ""}>
            <p class="field-hint">${account ? "ไม่สามารถเปลี่ยนชื่อผู้ใช้หลังสร้างบัญชี" : "ตัวอักษรอังกฤษ ตัวเลข จุด ขีดล่าง หรือขีดกลาง 3–24 ตัว"}</p>
            <p class="field-error"></p>
          </div>
          <div class="field">
            <label for="accountRole">สิทธิ์การใช้งาน <span class="req">*</span></label>
            <select id="accountRole" name="role">
              <option value="staff" ${!account || account.role === "staff" ? "selected" : ""}>${ROLE_LABELS.staff}</option>
              <option value="admin" ${account && account.role === "admin" ? "selected" : ""}>${ROLE_LABELS.admin}</option>
            </select>
            <p class="field-hint">ผู้ดูแลระบบจัดการบัญชีและกฎระบบได้ • บรรณารักษ์ใช้งานงานประจำวัน</p>
            <p class="field-error"></p>
          </div>
          <div class="field">
            <label for="accountPassword">รหัสผ่าน${account ? "" : ' <span class="req">*</span>'}</label>
            <input type="password" id="accountPassword" name="password" maxlength="64" placeholder="${account ? "เว้นว่างไว้หากไม่ต้องการเปลี่ยน" : "อย่างน้อย 6 ตัวอักษร"}" autocomplete="new-password">
            <p class="field-hint">${account ? "กรอกรหัสผ่านใหม่เฉพาะเมื่อต้องการเปลี่ยน" : "อย่างน้อย 6 ตัวอักษร"}</p>
            <p class="field-error"></p>
          </div>
          <div class="field">
            <label for="accountActive">สถานะบัญชี</label>
            <label class="check-inline" for="accountActive">
              <input type="checkbox" id="accountActive" ${!account || account.active ? "checked" : ""} ${isSelf ? "disabled" : ""}>
              <span>เปิดใช้งานบัญชีนี้</span>
            </label>
            <p class="field-hint">${isSelf ? "ไม่สามารถระงับบัญชีที่กำลังใช้งานอยู่ได้" : "บัญชีที่ถูกระงับจะไม่สามารถเข้าสู่ระบบได้"}</p>
            <p class="field-error"></p>
          </div>
        </div>
        ${isLastAdmin ? `<div class="notice warning">${icon("alertTriangle", 16)}<div><span>บัญชีนี้เป็นผู้ดูแลระบบที่ใช้งานได้เพียงบัญชีเดียว ระบบจึงไม่อนุญาตให้ลดสิทธิ์หรือระงับบัญชีนี้</span></div></div>` : ""}
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" data-action="close-modal">ยกเลิก</button>
          <button class="btn btn-primary" type="submit">${icon(account ? "check" : "plus", 17)} ${account ? "บันทึกการแก้ไข" : "สร้างบัญชี"}</button>
        </div>
      </form>`;
    openModal(html, { type: "account", id: account ? account.id : null, size: "wide" });
  }

  function requestDeleteAccount(accountId) {
    const account = accounts.find((item) => item.id === accountId);
    if (!account) {
      showToast("ไม่พบบัญชีผู้ใช้งาน", "error");
      refreshPage();
      return;
    }
    if (currentUser && account.id === currentUser.id) {
      showToast("ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้", "error", "คุณไม่สามารถลบบัญชีของตัวเองได้");
      return;
    }
    if (account.role === "admin" && account.active && getActiveAdminCount() <= 1) {
      showToast("ไม่สามารถลบผู้ดูแลระบบคนสุดท้ายได้", "error", "ต้องมีผู้ดูแลระบบที่ใช้งานได้อย่างน้อย 1 บัญชี");
      return;
    }
    const html = `
      <div class="modal-header">
        <div class="modal-heading">
          <div class="modal-icon danger">${icon("trash", 20)}</div>
          <div>
            <h2 id="modalTitle">ยืนยันการลบบัญชี</h2>
            <p>การลบบัญชีไม่สามารถย้อนกลับได้</p>
          </div>
        </div>
        <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="ปิดหน้าต่าง">${icon("x", 19)}</button>
      </div>
      <div class="modal-body">
        <p class="modal-text">คุณต้องการลบบัญชี <strong>${esc(account.displayName)}</strong> (@${esc(account.username)}) ใช่หรือไม่</p>
        <div class="delete-target">
          <span class="account-avatar ${account.role === "admin" ? "admin" : "staff"}" aria-hidden="true">${esc((account.displayName || account.username || "?").trim().charAt(0) || "?")}</span>
          <div>
            <strong>${esc(account.displayName)}</strong>
            <span>@${esc(account.username)} • ${ROLE_LABELS[account.role] || esc(account.role)}</span>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal" data-autofocus>ยกเลิก</button>
        <button class="btn btn-danger" type="button" data-action="confirm-delete-account">${icon("trash", 17)} ลบผู้ใช้งาน</button>
      </div>`;
    openModal(html, { type: "delete-account", id: account.id, size: "sm" });
  }

  function toggleAccountStatus(accountId) {
    const account = accounts.find((item) => item.id === accountId);
    if (!account) {
      showToast("ไม่พบบัญชีผู้ใช้งาน", "error");
      refreshPage();
      return;
    }
    if (currentUser && account.id === currentUser.id) {
      showToast("ไม่สามารถระงับบัญชีที่กำลังใช้งานอยู่ได้", "error", "คุณไม่สามารถระงับบัญชีของตัวเองได้");
      return;
    }
    if (account.active && account.role === "admin" && getActiveAdminCount() <= 1) {
      showToast("ไม่สามารถระงับผู้ดูแลระบบคนสุดท้ายได้", "error", "ต้องมีผู้ดูแลระบบที่ใช้งานได้อย่างน้อย 1 บัญชี");
      return;
    }
    account.active = !account.active;
    saveAccounts();
    refreshPage();
    showToast(account.active ? "เปิดใช้งานบัญชีแล้ว" : "ระงับการใช้งานบัญชีแล้ว", account.active ? "success" : "warning", `@${account.username} • ${account.displayName}`);
  }

  function confirmDeleteAccount() {
    if (!currentModal || currentModal.type !== "delete-account") return;
    const accountId = currentModal.id;
    const index = accounts.findIndex((item) => item.id === accountId);
    if (index < 0) {
      closeModal();
      showToast("ไม่พบบัญชีผู้ใช้งาน", "error");
      refreshPage();
      return;
    }
    const account = accounts[index];
    if (currentUser && account.id === currentUser.id) {
      closeModal();
      showToast("ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้", "error");
      return;
    }
    if (account.role === "admin" && account.active && getActiveAdminCount() <= 1) {
      closeModal();
      showToast("ไม่สามารถลบผู้ดูแลระบบคนสุดท้ายได้", "error");
      return;
    }
    accounts.splice(index, 1);
    saveAccounts();
    closeModal();
    refreshPage();
    showToast("ลบบัญชีผู้ใช้งานสำเร็จ", "success", `@${account.username} ถูกนำออกจากระบบแล้ว`);
  }

  function handleAccountSubmit() {
    const form = $("#accountForm");
    if (!form) return;
    clearFormErrors(form);

    const accountId = $("#accountId").value;
    const existing = accountId ? accounts.find((item) => item.id === accountId) : null;
    if (accountId && !existing) {
      closeModal();
      showToast("ไม่พบบัญชีผู้ใช้งาน", "error");
      refreshPage();
      return;
    }

    const displayName = $("#accountDisplayName").value.trim();
    const usernameRaw = $("#accountUsername").value.trim();
    let role = $("#accountRole").value;
    if (role !== "admin" && role !== "staff") role = "staff";
    const password = $("#accountPassword").value;
    const active = $("#accountActive").checked;
    const isSelf = Boolean(existing && currentUser && existing.id === currentUser.id);
    const activeAdminCount = getActiveAdminCount();
    let hasError = false;
    let shouldFocus = false;

    if (!displayName) {
      setFieldError("accountDisplayName", "กรุณากรอกชื่อที่แสดง");
      hasError = true;
      shouldFocus = true;
    } else if (displayName.length > 60) {
      setFieldError("accountDisplayName", "ชื่อที่แสดงต้องไม่เกิน 60 ตัวอักษร");
      hasError = true;
    }

    if (!existing) {
      if (!usernameRaw) {
        setFieldError("accountUsername", "กรุณากรอกชื่อผู้ใช้");
        hasError = true;
        shouldFocus = true;
      } else if (!/^[a-zA-Z0-9._-]{3,24}$/.test(usernameRaw)) {
        setFieldError("accountUsername", "ชื่อผู้ใช้ใช้ a-z 0-9 . _ - ความยาว 3–24 ตัวอักษร");
        hasError = true;
      } else if (accounts.some((item) => item.username.toLowerCase() === usernameRaw.toLowerCase())) {
        setFieldError("accountUsername", "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว");
        hasError = true;
      }
    }

    if (!existing || password) {
      if (!password) {
        setFieldError("accountPassword", "กรุณากำหนดรหัสผ่าน");
        hasError = true;
        shouldFocus = true;
      } else if (password.length < 6) {
        setFieldError("accountPassword", "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
        hasError = true;
      }
    }

    if (existing) {
      if (isSelf && !active) {
        setFieldError("accountRole", "ไม่สามารถระงับบัญชีที่กำลังใช้งานอยู่ได้");
        hasError = true;
      } else if (isSelf && role !== "admin") {
        setFieldError("accountRole", "ไม่สามารถลดสิทธิ์บัญชีที่กำลังใช้งานอยู่ได้");
        hasError = true;
      } else if (existing.role === "admin" && existing.active && (!active || role !== "admin") && activeAdminCount <= 1) {
        setFieldError("accountRole", "ต้องมีผู้ดูแลระบบที่ใช้งานได้อย่างน้อย 1 บัญชี");
        hasError = true;
      }
    }

    if (hasError) {
      if (shouldFocus) focusFirstInvalid(form);
      return;
    }

    if (existing) {
      existing.displayName = displayName;
      existing.role = role;
      existing.active = active;
      if (password) existing.password = password;
      if (currentUser && existing.id === currentUser.id) currentUser = existing;
      saveAccounts();
      closeModal();
      refreshPage();
      showToast("บันทึกการแก้ไขบัญชีสำเร็จ", "success", `${existing.displayName} • ${ROLE_LABELS[existing.role]}${existing.active ? "" : " • ระงับการใช้งาน"}`);
    } else {
      const newAccount = {
        id: uid("u"),
        username: usernameRaw,
        displayName,
        role,
        password,
        active,
        createdAt: Date.now(),
        lastLogin: null
      };
      accounts.push(newAccount);
      saveAccounts();
      closeModal();
      refreshPage();
      showToast("เพิ่มบัญชีผู้ใช้งานสำเร็จ", "success", `@${newAccount.username} • ${ROLE_LABELS[newAccount.role]}`);
    }
  }

  function handleSettingsSubmit() {
    const form = $("#settingsForm");
    if (!form) return;
    clearFormErrors(form);
    const daysRaw = $("#settingLoanDays").value.trim();
    const fineRaw = $("#settingFinePerDay").value.trim();
    const days = Number(daysRaw);
    const fine = Number(fineRaw);
    let hasError = false;

    if (!daysRaw || !Number.isInteger(days) || days < 1 || days > 30) {
      setFieldError("settingLoanDays", "กรุณากรอกจำนวนวันเป็นจำนวนเต็ม 1–30 วัน");
      hasError = true;
    }
    if (fineRaw === "" || !Number.isInteger(fine) || fine < 0 || fine > 100) {
      setFieldError("settingFinePerDay", "กรุณากรอกค่าปรับเป็นจำนวนเต็ม 0–100 บาท");
      hasError = true;
    }
    if (hasError) {
      focusFirstInvalid(form);
      return;
    }

    const oldDays = getLoanDays();
    const oldFine = getFinePerDay();
    state.settings = { loanDays: days, finePerDay: fine };
    saveState();
    refreshPage();
    if (oldDays !== days || oldFine !== fine) {
      showToast("บันทึกกฎการยืม–คืนสำเร็จ", "success", `ยืมได้ ${days} วัน • ค่าปรับ ${fine} บาท/วัน มีผลกับการยืมครั้งถัดไปและการคำนวณค่าปรับ`);
    } else {
      showToast("กฎการยืม–คืนไม่ได้เปลี่ยนแปลง", "info", `ยังคงใช้ ${days} วัน และค่าปรับ ${fine} บาท/วัน`);
    }
  }

  function resetSettingsDefaults() {
    const form = $("#settingsForm");
    if (!form) return;
    clearFormErrors(form);
    const daysInput = $("#settingLoanDays");
    const fineInput = $("#settingFinePerDay");
    if (daysInput) daysInput.value = LOAN_DAYS;
    if (fineInput) fineInput.value = FINE_PER_DAY;
    showToast("คืนค่าเริ่มต้นในแบบฟอร์มแล้ว", "info", `กด “บันทึกการตั้งค่า” เพื่อใช้กฎ ${LOAN_DAYS} วัน / ${FINE_PER_DAY} บาทต่อวัน`);
  }

  /* =========================================================
     การนำทาง แถบด้านข้าง และส่วนหัว
     ========================================================= */

  function getRouteFromHash() {
    const key = window.location.hash.replace(/^#\/?/, "").split("?")[0];
    return ROUTES[key] ? key : "dashboard";
  }

  function openSidebar() {
    const sidebar = $("#sidebar");
    const overlay = $("#sidebarOverlay");
    if (sidebar) sidebar.classList.add("open");
    if (overlay) overlay.classList.add("open");
  }

  function closeSidebar() {
    const sidebar = $("#sidebar");
    const overlay = $("#sidebarOverlay");
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("open");
  }

  function navigate(route) {
    if (!currentUser) {
      showLoginView();
      return;
    }
    closeSidebar();
    if (!ROUTES[route]) route = "dashboard";
    if (getRouteFromHash() === route) {
      closeModal();
      refreshPage();
      window.scrollTo(0, 0);
      return;
    }
    window.location.hash = `#/${route}`;
  }

  function updateChrome() {
    const stats = getStats();
    const titleElement = $("#topbarTitle");
    if (titleElement) titleElement.textContent = ROUTES[currentRoute] || ROUTES.dashboard;

    document.title = `${ROUTES[currentRoute] || ROUTES.dashboard} • BookDiwa ระบบยืม–คืนหนังสือ`;

    const dateElement = $("#topbarDate");
    if (dateElement) dateElement.textContent = formatThaiDate(stats.today);

    $$(".nav-item").forEach((link) => {
      const active = link.dataset.route === currentRoute;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    const badge = $("#navOverdueBadge");
    if (badge) {
      if (stats.overdueCount > 0) {
        badge.hidden = false;
        badge.textContent = formatNumber(stats.overdueCount);
      } else {
        badge.hidden = true;
      }
    }

    const dot = $("#notifDot");
    if (dot) dot.hidden = stats.overdueCount === 0;

    updateRuleCard();

    const isAdmin = Boolean(currentUser && currentUser.role === "admin");
    if (currentUser) {
      const profileName = $("#profileName");
      if (profileName) profileName.textContent = currentUser.displayName;
      const profileRole = $("#profileRole");
      if (profileRole) profileRole.textContent = ROLE_LABELS[currentUser.role] || currentUser.role;
      const profileAvatar = $("#profileAvatar");
      if (profileAvatar) profileAvatar.textContent = (currentUser.displayName || currentUser.username || "?").trim().charAt(0) || "?";
      const shell = $("#appShell");
      if (shell) shell.dataset.role = currentUser.role;
    }
    const navAdmin = $("#navAdmin");
    if (navAdmin) navAdmin.hidden = !isAdmin;
    const adminNavLabel = $("#adminNavLabel");
    if (adminNavLabel) adminNavLabel.hidden = !isAdmin;
  }

  function handleRouteChange() {
    if (!currentUser) {
      const publicKey = window.location.hash.replace(/^#\/?/, "").split("?")[0];
      if (publicKey === "manual") showManualView();
      else showLoginView();
      return;
    }
    const rawKey = window.location.hash.replace(/^#\/?/, "").split("?")[0];
    if (!rawKey || !ROUTES[rawKey]) {
      window.history.replaceState(null, "", "#/dashboard");
    }
    currentRoute = getRouteFromHash();
    closeModal();
    closeSidebar();
    updateChrome();
    renderPage();
    window.scrollTo(0, 0);
  }

  function hydrateStaticIcons() {
    $$("[data-icon]").forEach((element) => {
      const size = Number(element.dataset.size) || 20;
      element.innerHTML = icon(element.dataset.icon, size);
    });
  }

  /* =========================================================
     เหตุการณ์คลิก
     ========================================================= */

  function handleDocumentClick(event) {
    const target = event.target;

    if (target.classList && target.classList.contains("modal-backdrop")) {
      closeModal();
      return;
    }

    const toastClose = target.closest("[data-toast-close]");
    if (toastClose) {
      dismissToast(toastClose.closest(".toast"));
      return;
    }

    const actionElement = target.closest("[data-action]");
    if (!actionElement) return;

    const action = actionElement.dataset.action;
    const id = actionElement.dataset.id;

    switch (action) {
      case "open-sidebar":
        openSidebar();
        break;
      case "close-sidebar":
        closeSidebar();
        break;
      case "navigate":
        navigate(actionElement.dataset.route || "dashboard");
        break;
      case "close-modal":
        closeModal();
        break;
      case "add-book":
        openBookModal();
        break;
      case "edit-book":
        openBookModal(id);
        break;
      case "delete-book":
        requestDeleteBook(id);
        break;
      case "confirm-delete-book":
        confirmDeleteBook();
        break;
      case "clear-book-filters":
        ui.bookSearch = "";
        ui.bookCategory = "all";
        ui.bookDewey = "all";
        ui.bookStatus = "all";
        refreshPage();
        break;
      case "dewey-class":
        ui.deweyClass = actionElement.dataset.class || "all";
        refreshPage();
        {
          const card = $("#deweyBooksCard");
          if (card && typeof card.scrollIntoView === "function") card.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        break;
      case "toggle-password":
        togglePasswordVisibility(actionElement);
        break;
      case "open-manual":
        openPublicManual();
        break;
      case "close-manual":
        closePublicManual();
        break;
      case "logout":
        handleLogout();
        break;
      case "add-account":
        openAccountModal();
        break;
      case "edit-account":
        openAccountModal(id);
        break;
      case "delete-account":
        requestDeleteAccount(id);
        break;
      case "confirm-delete-account":
        confirmDeleteAccount();
        break;
      case "toggle-account-status":
        toggleAccountStatus(id);
        break;
      case "reset-settings":
        resetSettingsDefaults();
        break;
      case "add-member":
        openMemberModal();
        break;
      case "edit-member":
        openMemberModal(id);
        break;
      case "delete-member":
        requestDeleteMember(id);
        break;
      case "confirm-delete-member":
        confirmDeleteMember();
        break;
      case "clear-member-filters":
        ui.memberSearch = "";
        ui.memberType = "all";
        refreshPage();
        break;
      case "clear-history-filters":
        ui.historySearch = "";
        ui.historyStatus = "all";
        refreshPage();
        break;
      case "history-status":
        ui.historyStatus = actionElement.dataset.status || "all";
        updateHistoryView();
        break;
      case "reset-borrow":
        resetBorrowForm();
        break;
      case "confirm-return":
        openReturnModal(id);
        break;
      case "do-return":
        confirmReturn();
        break;
      case "manual-jump": {
        const targetId = actionElement.dataset.target;
        const section = targetId ? document.getElementById(targetId) : null;
        if (section) {
          const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
          section.classList.remove("manual-focus");
          void section.offsetWidth;
          section.classList.add("manual-focus");
          window.setTimeout(() => section.classList.remove("manual-focus"), 1400);
        }
        $$(".manual-toc-link").forEach((btn) => btn.classList.toggle("active", btn.dataset.target === targetId));
        break;
      }
      default:
        break;
    }
  }

  /* =========================================================
     เหตุการณ์	input / change / submit / keydown
     ========================================================= */

  function handleDocumentInput(event) {
    const target = event.target;
    if (!target) return;

    const invalidField = target.closest ? target.closest(".field.invalid") : null;
    if (invalidField && target.id) clearFieldError(target.id);

    if (target.id === "bookSearch") {
      ui.bookSearch = target.value;
      updateBooksList();
    } else if (target.id === "bookDewey") {
      const preview = $("#bookDeweyPreview");
      if (preview) preview.innerHTML = deweyPreviewHtml(target.value);
    } else if (target.id === "memberSearch") {
      ui.memberSearch = target.value;
      updateMembersList();
    } else if (target.id === "historySearch") {
      ui.historySearch = target.value;
      updateHistoryView();
    }
  }

  function handleDocumentChange(event) {
    const target = event.target;
    if (!target) return;

    const invalidField = target.closest ? target.closest(".field.invalid") : null;
    if (invalidField && target.id) clearFieldError(target.id);

    if (target.id === "bookCategoryFilter") {
      ui.bookCategory = target.value;
      refreshPage();
    } else if (target.id === "bookDeweyFilter") {
      ui.bookDewey = target.value;
      refreshPage();
    } else if (target.id === "bookStatusFilter") {
      ui.bookStatus = target.value;
      refreshPage();
    } else if (target.id === "memberTypeFilter") {
      ui.memberType = target.value;
      refreshPage();
    } else if (target.id === "borrowMember") {
      ui.borrowMember = target.value;
      clearFieldError("borrowMember");
      updateBorrowSummary();
    } else if (target.id === "borrowBook") {
      ui.borrowBook = target.value;
      clearFieldError("borrowBook");
      updateBorrowSummary();
    }
  }

  function handleDocumentSubmit(event) {
    const form = event.target;
    if (!form || !form.id) return;
    if (form.id === "loginForm") {
      event.preventDefault();
      handleLoginSubmit();
    } else if (form.id === "borrowForm") {
      event.preventDefault();
      handleBorrowSubmit();
    } else if (form.id === "bookForm") {
      event.preventDefault();
      handleBookSubmit();
    } else if (form.id === "memberForm") {
      event.preventDefault();
      handleMemberSubmit();
    } else if (form.id === "accountForm") {
      event.preventDefault();
      handleAccountSubmit();
    } else if (form.id === "settingsForm") {
      event.preventDefault();
      handleSettingsSubmit();
    }
  }

  function handleDocumentKeydown(event) {
    if (event.key !== "Escape") return;
    if (currentModal) {
      closeModal();
    } else {
      closeSidebar();
    }
  }

  function bindEvents() {
    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("input", handleDocumentInput);
    document.addEventListener("change", handleDocumentChange);
    document.addEventListener("submit", handleDocumentSubmit);
    document.addEventListener("keydown", handleDocumentKeydown);
    window.addEventListener("hashchange", handleRouteChange);
  }

  function init() {
    hydrateStaticIcons();
    bindEvents();
    saveState();
    currentUser = resolveCurrentUser();
    if (!currentUser) {
      clearSession();
      const publicKey = window.location.hash.replace(/^#\/?/, "").split("?")[0];
      if (publicKey === "manual") showManualView();
      else showLoginView();
      return;
    }
    enterApp();
  }

  init();
})();
