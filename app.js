// ========================================
// YÊN Paper & Card – Core App State
// ========================================

const App = {
  currentPage: 'home',
  currentAdminPage: 'dashboard',
  isLoggedIn: false,
  currentUser: null,

  // ---- DEMO DATA ----
  templates: [
    { id: 1, name: 'Mộc Nhiên', style: 'Minimalist · Sage', category: 'wedding', theme: 'minimalist', price: 149000, color: '#8aab8a', bg: 'linear-gradient(135deg,#f0ece4,#e4ece4)', accent: '#5d7a5d' },
    { id: 2, name: 'Hoa Mộng', style: 'Floral · Pastel Pink', category: 'wedding', theme: 'floral', price: 249000, color: '#f2b8c6', bg: 'linear-gradient(135deg,#fce8ed,#f9e0e8)', accent: '#d4728a' },
    { id: 3, name: 'Sang Trọng Vàng', style: 'Luxury · Gold', category: 'wedding', theme: 'luxury', price: 249000, color: '#c9a96e', bg: 'linear-gradient(135deg,#2a2016,#3d3020)', accent: '#c9a96e' },
    { id: 4, name: 'Cổ Điển Hồng', style: 'Vintage · Cream', category: 'birthday', theme: 'vintage', price: 149000, color: '#d4a0a0', bg: 'linear-gradient(135deg,#f8f0e8,#f0e4d4)', accent: '#b87878' },
    { id: 5, name: 'Bầu Trời Nhẹ', style: 'Pastel · Blue', category: 'anniversary', theme: 'pastel', price: 149000, color: '#90b8d4', bg: 'linear-gradient(135deg,#e8f0f8,#d4e8f4)', accent: '#5880a0' },
    { id: 6, name: 'Rực Rỡ Mùa Xuân', style: 'Floral · Spring', category: 'opening', theme: 'floral', price: 149000, color: '#90c090', bg: 'linear-gradient(135deg,#e8f8e8,#d4f0d4)', accent: '#408040' },
    { id: 7, name: 'Tối Giản Trắng', style: 'Minimalist · White', category: 'event', theme: 'minimalist', price: 149000, color: '#aaaaaa', bg: 'linear-gradient(135deg,#ffffff,#f8f8f8)', accent: '#666666' },
    { id: 8, name: 'Đêm Huyền Bí', style: 'Luxury · Dark', category: 'event', theme: 'luxury', price: 249000, color: '#a090d0', bg: 'linear-gradient(135deg,#1a1428,#2a1e3c)', accent: '#c0a0e0' },
    { id: 9, name: 'Hương Quê', style: 'Vintage · Rustic', category: 'wedding', theme: 'vintage', price: 149000, color: '#c0a068', bg: 'linear-gradient(135deg,#f4ece0,#e8dcc8)', accent: '#806030' },
    { id: 10, name: 'Phù Sa Pastel', style: 'Pastel · Warm', category: 'birthday', theme: 'pastel', price: 149000, color: '#e0a090', bg: 'linear-gradient(135deg,#fce8e4,#f8dcd8)', accent: '#a06050' },
    { id: 11, name: 'Xanh Sage Premium', style: 'Luxury · Sage', category: 'anniversary', theme: 'luxury', price: 249000, color: '#6a9a6a', bg: 'linear-gradient(135deg,#1e281e,#2a3c2a)', accent: '#a0d0a0' },
    { id: 12, name: 'Lãng Mạn Tím', style: 'Floral · Lavender', category: 'wedding', theme: 'floral', price: 249000, color: '#b090d0', bg: 'linear-gradient(135deg,#f0e8fc,#e4d4f8)', accent: '#8060b0' },
  ],

  guests: [
    { id: 1, name: 'Nguyễn Thị Mai', group: 'Nhà gái', phone: '0901234567', count: 2, rsvp: 'yes', note: '', wishNote: 'Chúc mừng hạnh phúc!' },
    { id: 2, name: 'Trần Văn Hùng', group: 'Nhà trai', phone: '0912345678', count: 1, rsvp: 'yes', note: '', wishNote: 'Trăm năm hạnh phúc!' },
    { id: 3, name: 'Lê Thị Lan', group: 'Bạn bè', phone: '0923456789', count: 3, rsvp: 'pending', note: '', wishNote: '' },
    { id: 4, name: 'Phạm Minh Tuấn', group: 'Đồng nghiệp', phone: '0934567890', count: 2, rsvp: 'yes', note: 'Ăn chay', wishNote: 'Vui vẻ bên nhau!' },
    { id: 5, name: 'Hoàng Thị Hoa', group: 'Nhà gái', phone: '0945678901', count: 4, rsvp: 'no', note: '', wishNote: '' },
    { id: 6, name: 'Vũ Thanh Long', group: 'Nhà trai', phone: '0956789012', count: 2, rsvp: 'yes', note: '', wishNote: 'Hạnh phúc mãi mãi!' },
    { id: 7, name: 'Đinh Thị Phương', group: 'Bạn bè', phone: '0967890123', count: 1, rsvp: 'pending', note: '', wishNote: '' },
    { id: 8, name: 'Bùi Văn Nam', group: 'Đồng nghiệp', phone: '0978901234', count: 2, rsvp: 'yes', note: '', wishNote: 'Chúc hai bạn hạnh phúc!' },
    { id: 9, name: 'Ngô Thị Thu', group: 'Nhà gái', phone: '0989012345', count: 3, rsvp: 'yes', note: '', wishNote: 'Trăm năm hạnh phúc!' },
    { id: 10, name: 'Dương Văn Minh', group: 'Bạn bè', phone: '0990123456', count: 2, rsvp: 'pending', note: '', wishNote: '' },
  ],

  gifts: [
    { id: 1, name: 'Nguyễn Thị Mai', relation: 'Chị họ nhà gái', cash: 500000, gift: '', note: 'Phong bì đỏ', reciprocated: false, reciprocateDate: '2027-03-15', reciprocateOccasion: 'Sinh nhật' },
    { id: 2, name: 'Trần Văn Hùng', relation: 'Bạn thân chú rể', cash: 1000000, gift: '', note: '', reciprocated: true, reciprocateDate: '', reciprocateOccasion: '' },
    { id: 3, name: 'Lê Minh Châu', relation: 'Đồng nghiệp cô dâu', cash: 300000, gift: 'Bình hoa thủy tinh', note: '', reciprocated: false, reciprocateDate: '2027-06-20', reciprocateOccasion: 'Cưới em gái' },
    { id: 4, name: 'Phạm Thị Nga', relation: 'Dì ruột', cash: 2000000, gift: '', note: 'Phong bì vàng', reciprocated: false, reciprocateDate: '2027-01-15', reciprocateOccasion: 'Tết' },
    { id: 5, name: 'Hoàng Văn Đức', relation: 'Anh họ nhà trai', cash: 500000, gift: 'Bộ ấm chén', note: '', reciprocated: true, reciprocateDate: '', reciprocateOccasion: '' },
  ],

  event: {
    bride: 'Ngọc Linh',
    groom: 'Minh Khôi',
    date: '2027-02-14',
    time: '11:00',
    venue: 'Nhà hàng Ánh Hồng – 123 Nguyễn Trãi, Q.5, TP.HCM',
    invitation: 'Trân trọng kính mời Quý vị đến dự lễ thành hôn của chúng tôi.',
    mapLink: 'https://maps.google.com',
    tableCapacity: 10,
    spareTables: 2,
  },

  packages: [
    {
      id: 'basic-digital',
      icon: '✉️',
      name: 'Thiệp số Cơ bản',
      price: '149.000',
      priceNum: 149000,
      note: 'Freemium / Giá rẻ',
      featured: false,
      features: ['Mẫu thiệp có sẵn', 'Thay đổi thông tin sự kiện', 'Thiệp điện tử chia sẻ được', 'RSVP cơ bản', 'Thống kê tham dự cơ bản', 'Hỗ trợ qua Zalo']
    },
    {
      id: 'premium-digital',
      icon: '🌸',
      name: 'Thiệp số Nâng cao',
      price: '249.000',
      priceNum: 249000,
      note: 'Premium – Đề xuất',
      featured: true,
      features: ['Thiết kế độc quyền', 'Cá nhân hóa tên từng khách mời', 'Nhập danh sách từ Excel', 'RSVP nâng cao + lời chúc', 'Quản lý toàn bộ khách mời', 'Tích hợp bản đồ Google Maps', 'Nhắc lịch trước tiệc', 'Quản lý số bàn', 'Sổ tay tiền mừng', 'Quản lý đáp lễ', 'Xuất Excel', 'Hỗ trợ ưu tiên']
    },
    {
      id: 'print-basic',
      icon: '📄',
      name: 'Thiệp in Cơ bản',
      price: '500.000',
      priceNum: 500000,
      note: '100 thiệp in',
      featured: false,
      features: ['100 thiệp in A5', 'Chọn từ mẫu có sẵn', 'In màu chất lượng cao', 'Giao hàng trong 3–5 ngày', 'Hỗ trợ thiết kế cơ bản']
    },
    {
      id: 'print-premium',
      icon: '✨',
      name: 'Thiệp in Cao cấp',
      price: '850.000',
      priceNum: 850000,
      note: '100 thiệp in',
      featured: false,
      features: ['100 thiệp in cao cấp A5', 'Giấy mỹ thuật imported', 'Foil vàng/bạc tùy chọn', 'Thiết kế riêng theo yêu cầu', 'Phong bì đẹp kèm theo', 'Giao hàng trong 5–7 ngày']
    },
    {
      id: 'combo-basic',
      icon: '🎁',
      name: 'Combo Cơ bản',
      price: '599.000',
      priceNum: 599000,
      note: 'Thiệp số + In 100 tờ',
      featured: false,
      features: ['Thiệp số Cơ bản', '100 thiệp in Cơ bản', 'Tiết kiệm so với mua lẻ', 'RSVP cơ bản', 'Hỗ trợ qua Zalo']
    },
    {
      id: 'combo-premium',
      icon: '👑',
      name: 'Combo Cao cấp',
      price: '999.000',
      priceNum: 999000,
      note: 'Thiệp số + In 100 tờ cao cấp',
      featured: false,
      features: ['Thiệp số Nâng cao (Full)', '100 thiệp in Cao cấp', 'Foil vàng tùy chọn', 'RSVP + Quản lý toàn diện', 'Sổ tay tiền mừng & đáp lễ', 'Xuất Excel tất cả', 'Hỗ trợ ưu tiên 24/7']
    },
  ],

  // Designer state
  designer: {
    selectedTemplate: null,
    bride: 'Ngọc Linh',
    groom: 'Minh Khôi',
    date: '2027-02-14',
    time: '11:00',
    venue: 'Nhà hàng Ánh Hồng, TP.HCM',
    invitation: 'Trân trọng kính mời Quý vị\nđến dự lễ thành hôn của chúng tôi.',
    color: '#8aab8a',
    bg: 'linear-gradient(135deg,#f0ece4,#e4ece4)',
    font: 'Cormorant Garamond',
    photo: null,
  },

  // Financial
  finance: {
    totalInvestment: 50000000,
    monthlyFixed: 4305150,
    yearlyFixed: 51661800,
    breakEven: '22–25 đơn/tháng',
    allocation: [
      { label: 'Marketing & Ads', pct: 40, amount: 20000000, color: '#8aab8a' },
      { label: 'Công nghệ & Hosting', pct: 30, amount: 15000000, color: '#f2b8c6' },
      { label: 'Nhân sự & Vận hành', pct: 20, amount: 10000000, color: '#c9a96e' },
      { label: 'Dự phòng', pct: 10, amount: 5000000, color: '#90b8d4' },
    ],
    fixedCosts: [
      { item: 'Tên miền (.vn)', monthly: 25000 },
      { item: 'Hosting / VPS', monthly: 450000 },
      { item: 'Canva Pro', monthly: 229150 },
      { item: 'Marketing & Quảng cáo', monthly: 2000000 },
      { item: 'Internet & Điện thoại', monthly: 300000 },
      { item: 'Nhân sự bán thời gian', monthly: 1000000 },
      { item: 'Chi phí hành chính', monthly: 301000 },
    ],
    products: [
      { name: 'Thiệp số Cơ bản', price: 149000, cost: 25000, profit: 124000 },
      { name: 'Thiệp số Cao cấp', price: 249000, cost: 55000, profit: 194000 },
      { name: 'Thiệp in Cơ bản (100 thiệp)', price: 500000, cost: 390000, profit: 110000 },
      { name: 'Thiệp in Cao cấp (100 thiệp)', price: 850000, cost: 580000, profit: 270000 },
      { name: 'Combo Cơ bản', price: 599000, cost: 420000, profit: 179000 },
      { name: 'Combo Cao cấp', price: 999000, cost: 620000, profit: 379000 },
    ]
  },

  // User accounts (demo)
  users: [
    { username: 'admin', password: 'yen2024', role: 'admin', name: 'Admin YÊN' },
    { username: 'owner', password: 'tiecuoi2024', role: 'owner', name: 'Ngọc Linh & Minh Khôi' },
  ]
};

// ========================================
// UTILITIES
// ========================================
const fmt = (n) => Number(n).toLocaleString('vi-VN') + ' ₫';
const fmtNum = (n) => Number(n).toLocaleString('vi-VN');
const fmtDate = (d) => { if (!d) return ''; const p = d.split('-'); return `${p[2]}/${p[1]}/${p[0]}`; };

function showToast(msg, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span> ${msg}`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100px)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function navigate(page, skipScroll) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-links li a').forEach(a => a.classList.remove('active'));

  const target = document.getElementById('page-' + page);
  if (target) { target.classList.add('active'); App.currentPage = page; }

  const link = document.querySelector(`.nav-links li a[data-page="${page}"]`);
  if (link) link.classList.add('active');

  if (!skipScroll) window.scrollTo({ top: 0, behavior: 'smooth' });

  // Close mobile menu
  document.getElementById('navLinks').classList.remove('mobile-open');

  // Render specific page
  if (page === 'templates') renderTemplates();
  if (page === 'designer') renderDesigner();
}

function navigateAdmin(page) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('.admin-menu li a').forEach(a => a.classList.remove('active'));

  const target = document.getElementById('admin-' + page);
  if (target) { target.classList.remove('hidden'); App.currentAdminPage = page; }

  const link = document.querySelector(`.admin-menu li a[data-admin="${page}"]`);
  if (link) link.classList.add('active');
}
