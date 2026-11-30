// ========================================
// YÊN Paper & Card – Page Renderers
// ========================================

// ---- TEMPLATE GALLERY ----
function renderTemplates(filterCat, filterTheme, search) {
  const grid = document.getElementById('templateGrid');
  if (!grid) return;

  let list = [...App.templates];
  if (filterCat && filterCat !== 'all') list = list.filter(t => t.category === filterCat);
  if (filterTheme && filterTheme !== 'all') list = list.filter(t => t.theme === filterTheme);
  if (search) list = list.filter(t => t.name.toLowerCase().includes(search.toLowerCase()) || t.style.toLowerCase().includes(search.toLowerCase()));

  const catNames = { wedding: 'Cưới', birthday: 'Sinh nhật', anniversary: 'Kỷ niệm', opening: 'Khai trương', event: 'Sự kiện' };
  const themeNames = { minimalist: 'Minimalist', floral: 'Floral', luxury: 'Luxury', vintage: 'Vintage', pastel: 'Pastel' };

  grid.innerHTML = list.map(t => {
    const isLux = t.theme === 'luxury';
    const textColor = isLux ? 'rgba(255,255,255,0.9)' : '#3a3028';
    const textLight = isLux ? 'rgba(255,255,255,0.6)' : '#9a8e86';
    return `
    <div class="template-card" data-id="${t.id}">
      <div class="template-preview" style="background:${t.bg}">
        <div class="card-mini" style="background:${t.bg}; border:1px solid ${t.color}44;">
          <div style="font-size:1.4rem;margin-bottom:6px;opacity:0.7">❀</div>
          <div style="font-size:0.55rem;letter-spacing:0.15em;color:${textLight};margin-bottom:4px">TRÂN TRỌNG KÍNH MỜI</div>
          <div style="font-family:'Cormorant Garamond',serif;font-size:0.95rem;font-weight:700;color:${textColor};line-height:1.1">${t.theme === 'luxury' ? '✦ Sang trọng ✦' : 'Ngọc Linh'}</div>
          <div style="font-family:'Cormorant Garamond',serif;font-size:0.7rem;color:${t.color};font-style:italic">&amp;</div>
          <div style="font-family:'Cormorant Garamond',serif;font-size:0.95rem;font-weight:700;color:${textColor};line-height:1.1">${t.theme === 'luxury' ? '& Tinh tế' : 'Minh Khôi'}</div>
          <div style="width:40px;height:1px;background:${t.color};margin:8px auto;opacity:0.5"></div>
          <div style="font-size:0.5rem;color:${textLight};letter-spacing:0.1em">14 · 02 · 2027</div>
          <div style="font-size:0.45rem;color:${textLight};margin-top:4px">${catNames[t.category] || t.category}</div>
        </div>
        ${t.featured ? '<span class="template-badge">HOT</span>' : ''}
        ${t.theme === 'luxury' ? '<span class="template-badge" style="background:#c9a96e">Premium</span>' : ''}
      </div>
      <div class="template-info">
        <div class="template-name">${t.name}</div>
        <div class="template-style">${t.style} · ${catNames[t.category] || t.category}</div>
        <div class="template-price">${fmt(t.price)}</div>
        <div class="template-actions">
          <button class="btn btn-secondary btn-sm" onclick="previewTemplate(${t.id})">👁 Xem</button>
          <button class="btn btn-primary btn-sm" onclick="useTemplate(${t.id})">✏️ Dùng mẫu</button>
        </div>
      </div>
    </div>`;
  }).join('');

  if (list.length === 0) {
    grid.innerHTML = '<div style="text-align:center;padding:60px;color:var(--text-light);grid-column:1/-1"><div style="font-size:3rem;margin-bottom:16px">🔍</div><p>Không tìm thấy mẫu thiệp phù hợp.</p></div>';
  }
}

function previewTemplate(id) {
  const t = App.templates.find(x => x.id === id);
  if (!t) return;
  const isLux = t.theme === 'luxury';
  const textColor = isLux ? 'rgba(255,255,255,0.9)' : '#3a3028';
  const textLight = isLux ? 'rgba(255,255,255,0.65)' : '#9a8e86';
  const catNames = { wedding: 'Lễ Cưới', birthday: 'Sinh Nhật', anniversary: 'Kỷ Niệm', opening: 'Khai Trương', event: 'Sự Kiện' };

  document.getElementById('previewModalTitle').textContent = t.name + ' – ' + t.style;
  document.getElementById('previewCardContainer').innerHTML = `
    <div style="width:320px;min-height:450px;border-radius:20px;background:${t.bg};
      display:flex;flex-direction:column;align-items:center;justify-content:center;
      padding:48px 32px;text-align:center;position:relative;overflow:hidden;
      border:1px solid ${t.color}44;box-shadow:0 20px 60px rgba(0,0,0,0.2)">
      <div style="position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,${t.color},${t.color}88,${t.color})"></div>
      <div style="font-size:2.2rem;margin-bottom:12px;opacity:0.7">❀</div>
      <div style="font-size:0.65rem;letter-spacing:0.2em;color:${textLight};margin-bottom:8px;text-transform:uppercase">${catNames[t.category] || 'Sự Kiện'}</div>
      <div style="font-family:'Cormorant Garamond',serif;font-size:1.8rem;font-weight:600;color:${textColor};line-height:1.1;margin-bottom:4px">Ngọc Linh</div>
      <div style="font-family:'Cormorant Garamond',serif;font-size:1.1rem;color:${t.color};font-style:italic;margin-bottom:4px">&amp;</div>
      <div style="font-family:'Cormorant Garamond',serif;font-size:1.8rem;font-weight:600;color:${textColor};line-height:1.1">Minh Khôi</div>
      <div style="width:60px;height:1px;background:${t.color};margin:16px auto;opacity:0.6"></div>
      <div style="font-size:0.75rem;color:${textLight};letter-spacing:0.15em">14 · 02 · 2027</div>
      <div style="font-size:0.72rem;color:${textLight};margin-top:6px">11:00 · Nhà hàng Ánh Hồng</div>
      <div style="margin-top:16px;font-size:0.7rem;color:${textLight};line-height:1.5;font-style:italic">Trân trọng kính mời Quý vị<br>đến dự lễ thành hôn của chúng tôi</div>
      <div style="position:absolute;bottom:0;left:0;right:0;height:4px;background:linear-gradient(90deg,${t.color},${t.color}88,${t.color})"></div>
    </div>`;
  document.getElementById('previewUseBtn').onclick = () => { closeModal('previewModal'); useTemplate(id); };
  openModal('previewModal');
}

function useTemplate(id) {
  const t = App.templates.find(x => x.id === id);
  if (!t) return;
  App.designer.selectedTemplate = id;
  App.designer.color = t.color;
  App.designer.bg = t.bg;
  navigate('designer');
  showToast('Đã chọn mẫu "' + t.name + '"! Hãy tuỳ chỉnh thiệp của bạn.', 'success');
}

// ---- CARD DESIGNER ----
function renderDesigner() {
  updateCardCanvas();
}

function updateCardCanvas() {
  const d = App.designer;
  const canvas = document.getElementById('cardCanvas');
  if (!canvas) return;

  const bg = d.bg || 'linear-gradient(135deg,#f0ece4,#e4ece4)';
  const accent = d.color || '#8aab8a';
  const isDark = bg.includes('#1') || bg.includes('#2a') || bg.includes('#1a');
  const textColor = isDark ? 'rgba(255,255,255,0.92)' : 'var(--text-dark)';
  const textLight = isDark ? 'rgba(255,255,255,0.65)' : 'var(--text-light)';

  canvas.style.background = bg;
  canvas.innerHTML = `
    <div style="position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,${accent},${accent}88,${accent})"></div>
    <div style="font-size:2.5rem;margin-bottom:12px;opacity:0.65">❀</div>
    <div style="font-size:0.65rem;letter-spacing:0.2em;color:${textLight};margin-bottom:12px;text-transform:uppercase">TRÂN TRỌNG KÍNH MỜI</div>
    <div style="font-family:'${d.font}',Georgia,serif;font-size:2rem;font-weight:600;color:${textColor};line-height:1.1;margin-bottom:4px">${d.bride || 'Cô dâu'}</div>
    <div style="font-family:'${d.font}',Georgia,serif;font-size:1.2rem;color:${accent};font-style:italic;margin-bottom:4px">&amp;</div>
    <div style="font-family:'${d.font}',Georgia,serif;font-size:2rem;font-weight:600;color:${textColor};line-height:1.1">${d.groom || 'Chú rể'}</div>
    <div style="width:60px;height:1px;background:${accent};margin:20px auto;opacity:0.6"></div>
    ${d.date ? `<div style="font-size:0.8rem;color:${textLight};letter-spacing:0.15em;margin-bottom:6px">${fmtDate(d.date)} · ${d.time || ''}</div>` : ''}
    ${d.venue ? `<div style="font-size:0.78rem;color:${textLight};max-width:240px;line-height:1.5;margin-bottom:12px">${d.venue}</div>` : ''}
    ${d.invitation ? `<div style="font-size:0.75rem;color:${textLight};font-style:italic;white-space:pre-line;line-height:1.6;margin-top:8px">${d.invitation}</div>` : ''}
    <div style="position:absolute;bottom:0;left:0;right:0;height:4px;background:linear-gradient(90deg,${accent},${accent}88,${accent})"></div>
  `;
}

function setDesignerColor(color, bg) {
  App.designer.color = color;
  App.designer.bg = bg;
  document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
  event.target.classList.add('active');
  updateCardCanvas();
}

function setDesignerFont(font) {
  App.designer.font = font;
  document.querySelectorAll('.font-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  updateCardCanvas();
}

function syncDesignerField(field, value) {
  App.designer[field] = value;
  updateCardCanvas();
}

function saveDesign() {
  showToast('Thiết kế đã được lưu thành công!', 'success');
}

function submitOrder() {
  openModal('orderModal');
}

// ---- GUEST MANAGEMENT ----
function renderGuestTable() {
  const tbody = document.getElementById('guestTableBody');
  if (!tbody) return;
  const rsvpLabel = { yes: '<span class="badge badge-green">✓ Tham dự</span>', no: '<span class="badge badge-red">✕ Không dự</span>', pending: '<span class="badge badge-yellow">⏳ Chưa phản hồi</span>' };
  tbody.innerHTML = App.guests.map((g, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${g.name}</strong></td>
      <td><span class="badge badge-blue">${g.group}</span></td>
      <td>${g.phone}</td>
      <td style="text-align:center"><strong>${g.count}</strong></td>
      <td>${rsvpLabel[g.rsvp] || ''}</td>
      <td>${g.note}</td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="editGuest(${g.id})" style="padding:4px 10px">✏️</button>
        <button class="btn btn-sm" onclick="deleteGuest(${g.id})" style="padding:4px 10px;background:#fde8e8;color:#c0392b;border-radius:8px;font-size:0.78rem;margin-left:4px">🗑</button>
      </td>
    </tr>`).join('');

  // Update stats
  const yes = App.guests.filter(g => g.rsvp === 'yes');
  const no = App.guests.filter(g => g.rsvp === 'no');
  const pending = App.guests.filter(g => g.rsvp === 'pending');
  const totalAttend = yes.reduce((s, g) => s + g.count, 0);
  const responded = yes.length + no.length;

  setInner('guestTotal', App.guests.length);
  setInner('guestYes', yes.length);
  setInner('guestNo', no.length);
  setInner('guestPending', pending.length);
  setInner('guestTotalAttend', totalAttend);
  setInner('guestRate', App.guests.length ? Math.round(responded / App.guests.length * 100) + '%' : '0%');
}

function editGuest(id) {
  const g = App.guests.find(x => x.id === id);
  if (!g) return;
  document.getElementById('editGuestId').value = g.id;
  document.getElementById('editGuestName').value = g.name;
  document.getElementById('editGuestGroup').value = g.group;
  document.getElementById('editGuestPhone').value = g.phone;
  document.getElementById('editGuestCount').value = g.count;
  document.getElementById('editGuestRsvp').value = g.rsvp;
  document.getElementById('editGuestNote').value = g.note;
  openModal('editGuestModal');
}

function saveGuest() {
  const id = parseInt(document.getElementById('editGuestId').value);
  const idx = App.guests.findIndex(x => x.id === id);
  if (idx === -1) return;
  App.guests[idx] = {
    ...App.guests[idx],
    name: document.getElementById('editGuestName').value,
    group: document.getElementById('editGuestGroup').value,
    phone: document.getElementById('editGuestPhone').value,
    count: parseInt(document.getElementById('editGuestCount').value) || 1,
    rsvp: document.getElementById('editGuestRsvp').value,
    note: document.getElementById('editGuestNote').value,
  };
  closeModal('editGuestModal');
  renderGuestTable();
  renderTableManagement();
  showToast('Đã cập nhật thông tin khách mời!');
}

function deleteGuest(id) {
  if (!confirm('Bạn có chắc muốn xoá khách mời này?')) return;
  App.guests = App.guests.filter(g => g.id !== id);
  renderGuestTable();
  renderTableManagement();
  showToast('Đã xoá khách mời.', 'success');
}

function addGuest() {
  const name = document.getElementById('newGuestName').value.trim();
  if (!name) { showToast('Vui lòng nhập tên khách mời.', 'error'); return; }
  const newId = Math.max(0, ...App.guests.map(g => g.id)) + 1;
  App.guests.push({
    id: newId,
    name: name,
    group: document.getElementById('newGuestGroup').value || 'Chưa phân nhóm',
    phone: document.getElementById('newGuestPhone').value || '',
    count: parseInt(document.getElementById('newGuestCount').value) || 1,
    rsvp: 'pending',
    note: '',
    wishNote: '',
  });
  closeModal('addGuestModal');
  ['newGuestName', 'newGuestPhone'].forEach(id => setVal(id, ''));
  renderGuestTable();
  renderTableManagement();
  showToast('Đã thêm khách mời!', 'success');
}

// ---- TABLE MANAGEMENT ----
function renderTableManagement() {
  const e = App.event;
  const yes = App.guests.filter(g => g.rsvp === 'yes');
  const totalAttend = yes.reduce((s, g) => s + g.count, 0);
  const capacity = e.tableCapacity || 10;
  const spare = e.spareTables || 2;
  const tablesNeeded = Math.ceil(totalAttend / capacity);
  const totalTables = tablesNeeded + spare;
  const pending = App.guests.filter(g => g.rsvp === 'pending').reduce((s, g) => s + g.count, 0);

  setInner('tblConfirmed', totalAttend);
  setInner('tblPending', pending);
  setInner('tblNeeded', tablesNeeded);
  setInner('tblSpare', spare);
  setInner('tblTotal', totalTables);
  setInner('tblCapacity', capacity);

  const pct = Math.min(100, Math.round(totalAttend / (totalTables * capacity) * 100));
  const fill = document.getElementById('tblFill');
  if (fill) { fill.style.width = pct + '%'; fill.className = 'progress-fill ' + (pct > 90 ? 'red' : pct > 70 ? 'gold' : 'green'); }

  if (pct > 90) showToast('⚠️ Số bàn có thể không đủ! Hãy thêm bàn dự phòng.', 'error');
}

// ---- GIFTS & RECIPROCATIONS ----
function renderGifts() {
  const tbody = document.getElementById('giftTableBody');
  if (!tbody) return;
  tbody.innerHTML = App.gifts.map((g, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${g.name}</strong></td>
      <td>${g.relation}</td>
      <td class="num">${g.cash ? fmt(g.cash) : '–'}</td>
      <td>${g.gift || '–'}</td>
      <td>${g.note}</td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="editGift(${g.id})" style="padding:4px 10px">✏️</button>
        <button class="btn btn-sm" onclick="deleteGift(${g.id})" style="padding:4px 10px;background:#fde8e8;color:#c0392b;border-radius:8px;font-size:0.78rem;margin-left:4px">🗑</button>
      </td>
    </tr>`).join('');

  const total = App.gifts.reduce((s, g) => s + (g.cash || 0), 0);
  setInner('giftTotal', fmt(total));
  setInner('giftCount', App.gifts.length);

  // Reciprocations
  const rTbody = document.getElementById('recipTableBody');
  if (!rTbody) return;
  rTbody.innerHTML = App.gifts.filter(g => g.reciprocateDate).map((g, i) => `
    <tr>
      <td><strong>${g.name}</strong></td>
      <td>${g.reciprocateOccasion || '–'}</td>
      <td>${g.reciprocateDate ? fmtDate(g.reciprocateDate) : '–'}</td>
      <td>${g.cash ? fmt(g.cash) : (g.gift || '–')}</td>
      <td><span class="badge ${g.reciprocated ? 'badge-green' : 'badge-yellow'}">${g.reciprocated ? '✓ Đã đáp lễ' : '⏳ Chưa đáp lễ'}</span></td>
      <td>
        ${!g.reciprocated ? `<button class="btn btn-sm btn-primary" onclick="markReciprocated(${g.id})" style="padding:4px 12px">Đã đáp lễ</button>` : ''}
      </td>
    </tr>`).join('');
}

function markReciprocated(id) {
  const g = App.gifts.find(x => x.id === id);
  if (g) { g.reciprocated = true; renderGifts(); showToast('Đã đánh dấu đáp lễ!'); }
}

function editGift(id) {
  const g = App.gifts.find(x => x.id === id);
  if (!g) return;
  document.getElementById('editGiftId').value = g.id;
  document.getElementById('editGiftName').value = g.name;
  document.getElementById('editGiftRelation').value = g.relation;
  document.getElementById('editGiftCash').value = g.cash || '';
  document.getElementById('editGiftItem').value = g.gift || '';
  document.getElementById('editGiftNote').value = g.note || '';
  openModal('editGiftModal');
}

function saveGift() {
  const id = parseInt(document.getElementById('editGiftId').value);
  const idx = App.gifts.findIndex(x => x.id === id);
  if (idx === -1) return;
  App.gifts[idx] = {
    ...App.gifts[idx],
    name: document.getElementById('editGiftName').value,
    relation: document.getElementById('editGiftRelation').value,
    cash: parseInt(document.getElementById('editGiftCash').value) || 0,
    gift: document.getElementById('editGiftItem').value,
    note: document.getElementById('editGiftNote').value,
  };
  closeModal('editGiftModal');
  renderGifts();
  showToast('Đã cập nhật thông tin tiền mừng!');
}

function deleteGift(id) {
  if (!confirm('Xoá thông tin tiền mừng này?')) return;
  App.gifts = App.gifts.filter(g => g.id !== id);
  renderGifts();
  showToast('Đã xoá.', 'success');
}

function addGift() {
  const name = document.getElementById('newGiftName').value.trim();
  if (!name) { showToast('Vui lòng nhập tên.', 'error'); return; }
  const newId = Math.max(0, ...App.gifts.map(g => g.id)) + 1;
  App.gifts.push({
    id: newId,
    name: name,
    relation: document.getElementById('newGiftRelation').value || '',
    cash: parseInt(document.getElementById('newGiftCash').value) || 0,
    gift: document.getElementById('newGiftItem').value || '',
    note: document.getElementById('newGiftNote').value || '',
    reciprocated: false,
    reciprocateDate: document.getElementById('newGiftRecipDate').value || '',
    reciprocateOccasion: document.getElementById('newGiftRecipOccasion').value || '',
  });
  closeModal('addGiftModal');
  renderGifts();
  showToast('Đã thêm tiền mừng!', 'success');
}

// ---- EXPORT CSV (pseudo-Excel) ----
function exportCSV(data, columns, filename) {
  const header = columns.map(c => c.label).join(',');
  const rows = data.map(row => columns.map(c => {
    const val = c.key.split('.').reduce((o, k) => o?.[k], row) ?? '';
    return '"' + String(val).replace(/"/g, '""') + '"';
  }).join(','));
  const csv = '\uFEFF' + header + '\n' + rows.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
  showToast('Đã xuất file ' + filename + '!', 'success');
}

function exportGuests() {
  exportCSV(App.guests,
    [
      { label: 'STT', key: 'id' },
      { label: 'Tên khách', key: 'name' },
      { label: 'Nhóm', key: 'group' },
      { label: 'SĐT', key: 'phone' },
      { label: 'Số người', key: 'count' },
      { label: 'RSVP', key: 'rsvp' },
      { label: 'Ghi chú', key: 'note' },
    ],
    'danh-sach-khach-moi.csv');
}

function exportGifts() {
  exportCSV(App.gifts,
    [
      { label: 'Tên', key: 'name' },
      { label: 'Quan hệ', key: 'relation' },
      { label: 'Tiền mừng (VNĐ)', key: 'cash' },
      { label: 'Quà tặng', key: 'gift' },
      { label: 'Ghi chú', key: 'note' },
      { label: 'Đã đáp lễ', key: 'reciprocated' },
      { label: 'Ngày đáp lễ', key: 'reciprocateDate' },
      { label: 'Dịp đáp lễ', key: 'reciprocateOccasion' },
    ],
    'so-tay-tien-mung.csv');
}

// ---- LOGIN ----
function handleLogin() {
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value;
  const user = App.users.find(x => x.username === u && x.password === p);
  if (user) {
    App.isLoggedIn = true;
    App.currentUser = user;
    document.getElementById('page-login').classList.remove('active');
    document.getElementById('page-admin').classList.add('active');
    App.currentPage = 'admin';
    navigateAdmin('dashboard');
    renderAdminDashboard();
    showToast('Chào mừng, ' + user.name + '!', 'success');
  } else {
    showToast('Tên đăng nhập hoặc mật khẩu không đúng.', 'error');
  }
}

function handleLogout() {
  App.isLoggedIn = false;
  App.currentUser = null;
  document.getElementById('page-admin').classList.remove('active');
  navigate('home');
  showToast('Đã đăng xuất thành công.', 'success');
}

// ---- ADMIN DASHBOARD ----
function renderAdminDashboard() {
  const yes = App.guests.filter(g => g.rsvp === 'yes');
  const no = App.guests.filter(g => g.rsvp === 'no');
  const totalAttend = yes.reduce((s, g) => s + g.count, 0);
  const totalGift = App.gifts.reduce((s, g) => s + (g.cash || 0), 0);

  setInner('dashTotal', App.guests.length);
  setInner('dashYes', yes.length);
  setInner('dashNo', no.length);
  setInner('dashAttend', totalAttend);
  setInner('dashGift', fmt(totalGift));

  renderGuestTable();
  renderTableManagement();
  renderGifts();
  renderFinanceDashboard();
}

// ---- RSVP HANDLER ----
function handleRsvp(answer) {
  const extraDiv = document.getElementById('rsvpExtra');
  if (answer === 'yes') {
    extraDiv.style.display = 'block';
    document.getElementById('rsvpYesBtn').style.boxShadow = '0 0 0 3px rgba(138,171,138,0.4)';
    document.getElementById('rsvpNoBtn').style.boxShadow = 'none';
    document.getElementById('rsvpChoice').value = 'yes';
  } else {
    extraDiv.style.display = 'none';
    document.getElementById('rsvpNoBtn').style.boxShadow = '0 0 0 3px rgba(224,128,128,0.4)';
    document.getElementById('rsvpYesBtn').style.boxShadow = 'none';
    document.getElementById('rsvpChoice').value = 'no';
  }
}

function submitRsvp() {
  const choice = document.getElementById('rsvpChoice').value;
  if (!choice) { showToast('Vui lòng chọn tham dự hay không.', 'error'); return; }
  const count = document.getElementById('rsvpCount').value || 1;
  const wish = document.getElementById('rsvpWish').value;

  document.getElementById('rsvpForm').style.display = 'none';
  document.getElementById('rsvpSuccess').style.display = 'block';
  document.getElementById('rsvpSuccessMsg').textContent =
    choice === 'yes'
      ? `🎉 Cảm ơn bạn đã xác nhận tham dự! Chúng tôi rất vui được đón bạn.`
      : `💌 Cảm ơn bạn đã phản hồi. Rất tiếc khi bạn không thể tham dự. Lời chúc của bạn đã được ghi nhận.`;

  // Update demo guest
  const demo = App.guests.find(g => g.rsvp === 'pending');
  if (demo) { demo.rsvp = choice; demo.count = parseInt(count); demo.wishNote = wish; }

  showToast('RSVP đã được ghi nhận thành công!', 'success');
}

// ---- FINANCE DASHBOARD ----
function renderFinanceDashboard() {
  const f = App.finance;
  setInner('finInvestment', fmt(f.totalInvestment));
  setInner('finMonthly', fmt(f.monthlyFixed));
  setInner('finYearly', fmt(f.yearlyFixed));
  setInner('finBreakEven', f.breakEven);

  // Fixed costs table
  const ftbody = document.getElementById('fixedCostBody');
  if (ftbody) {
    ftbody.innerHTML = f.fixedCosts.map(c => `
      <tr>
        <td>${c.item}</td>
        <td class="num">${fmt(c.monthly)}</td>
        <td class="num">${fmt(c.monthly * 12)}</td>
      </tr>`).join('');
  }

  // Products table
  const ptbody = document.getElementById('productPriceBody');
  if (ptbody) {
    ptbody.innerHTML = f.products.map(p => `
      <tr>
        <td>${p.name}</td>
        <td class="num">${fmt(p.price)}</td>
        <td class="num">${fmt(p.cost)}</td>
        <td class="num profit">${fmt(p.profit)}</td>
        <td class="num">${Math.round(p.profit / p.price * 100)}%</td>
      </tr>`).join('');
  }

  renderFinanceCharts();
}

function renderFinanceCharts() {
  if (typeof Chart === 'undefined') return;
  Chart.defaults.font.family = "'Be Vietnam Pro', sans-serif";

  // Doughnut – allocation
  const ctx1 = document.getElementById('chartAllocation');
  if (ctx1) {
    if (ctx1._chart) ctx1._chart.destroy();
    ctx1._chart = new Chart(ctx1, {
      type: 'doughnut',
      data: {
        labels: App.finance.allocation.map(a => a.label),
        datasets: [{ data: App.finance.allocation.map(a => a.amount), backgroundColor: App.finance.allocation.map(a => a.color), borderWidth: 2, borderColor: '#fff' }]
      },
      options: { plugins: { legend: { position: 'bottom' } }, cutout: '65%' }
    });
  }

  // Bar – price vs cost
  const ctx2 = document.getElementById('chartProducts');
  if (ctx2) {
    if (ctx2._chart) ctx2._chart.destroy();
    const products = App.finance.products;
    ctx2._chart = new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: products.map(p => p.name.replace(' (100 thiệp)', '')),
        datasets: [
          { label: 'Giá bán', data: products.map(p => p.price), backgroundColor: 'rgba(138,171,138,0.8)' },
          { label: 'Giá vốn', data: products.map(p => p.cost), backgroundColor: 'rgba(242,184,198,0.8)' },
          { label: 'Lãi gộp', data: products.map(p => p.profit), backgroundColor: 'rgba(201,169,110,0.8)' },
        ]
      },
      options: { scales: { y: { beginAtZero: true, ticks: { callback: v => fmtNum(v) } } }, plugins: { legend: { position: 'top' } } }
    });
  }

  // Break-even chart
  const ctx3 = document.getElementById('chartBreakEven');
  if (ctx3) {
    if (ctx3._chart) ctx3._chart.destroy();
    const months = [5, 10, 15, 20, 22, 25, 30, 35, 40];
    const avgProfit = 194000; // avg premium
    ctx3._chart = new Chart(ctx3, {
      type: 'line',
      data: {
        labels: months.map(m => m + ' đơn'),
        datasets: [
          { label: 'Doanh thu (ước)', data: months.map(m => m * avgProfit), borderColor: '#8aab8a', backgroundColor: 'rgba(138,171,138,0.1)', fill: true, tension: 0.4 },
          { label: 'Chi phí cố định', data: months.map(() => App.finance.monthlyFixed), borderColor: '#f2b8c6', borderDash: [6, 3], tension: 0 },
        ]
      },
      options: { scales: { y: { beginAtZero: true, ticks: { callback: v => fmtNum(v) } } } }
    });
  }
}

// ---- HELPERS ----
function setInner(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function setVal(id, val) { const el = document.getElementById(id); if (el) el.value = val; }

// ---- REMINDER DEMO ----
function sendReminder(channel) {
  const yes = App.guests.filter(g => g.rsvp === 'yes').length;
  showToast(`⚠️ Tính năng "${channel}" chưa tích hợp API thật. Đây là giao diện demo. (Sẽ gửi đến ${yes} khách đã xác nhận)`, 'error');
}

// ---- FAQ TOGGLE ----
function toggleFaq(el) {
  const answer = el.nextElementSibling;
  const isOpen = el.classList.contains('open');
  document.querySelectorAll('.faq-question').forEach(q => { q.classList.remove('open'); q.nextElementSibling.classList.remove('open'); });
  if (!isOpen) { el.classList.add('open'); answer.classList.add('open'); }
}

// ---- NOTIFICATION REMINDER DEMO ----
function sendReminders(days) {
  showToast(`⚠️ Nhắc lịch trước ${days} ngày – Tính năng demo. Chưa tích hợp Zalo ZNS / SMS thật.`, 'error');
}
