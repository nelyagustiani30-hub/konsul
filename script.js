// ============================================================
// KONFIGURASI — GANTI URL INI DENGAN URL APPS SCRIPT KAMU
// ============================================================
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzgk1erLPjCYz8e5vHdRAbSc2sm25T2CiQxzcs-8jDA_O2l2l-ZYDPE_ioG3EisBndOMg/exec';

// ============================================================
// DATA PSIKOLOG — edit sesuai kebutuhan
// ============================================================
const PSIKOLOG = [
  {
    id: 1,
    nama: "Dr. Rina Kusuma, M.Psi",
    spesialis: "Kecemasan & Depresi",
    fee: 250000,
    avatar: "RK",
    avatarBg: "#dbeafe",
    avatarColor: "#1e40af",
    tag: "Berpengalaman 10 thn",
    rating: "4.9",
    bio: "Spesialis gangguan kecemasan, depresi, dan burnout. Lulusan UI dengan pengalaman 10+ tahun."
  },
  {
    id: 2,
    nama: "M. Fauzi, M.Psi",
    spesialis: "Trauma & PTSD",
    fee: 200000,
    avatar: "MF",
    avatarBg: "#d1fae5",
    avatarColor: "#065f46",
    tag: "Spesialis trauma",
    rating: "4.8",
    bio: "Ahli penanganan trauma dan PTSD menggunakan metode EMDR dan CBT berbasis bukti."
  },
  {
    id: 3,
    nama: "Dr. Sari Dewi, M.Psi",
    spesialis: "Hubungan & Keluarga",
    fee: 220000,
    avatar: "SD",
    avatarBg: "#fce7f3",
    avatarColor: "#9d174d",
    tag: "Konseling keluarga",
    rating: "4.7",
    bio: "Spesialis konseling pasangan, pernikahan, dan dinamika keluarga. Pendekatan humanistik."
  },
  {
    id: 4,
    nama: "Budi Santoso, M.Psi",
    spesialis: "Anak & Remaja",
    fee: 200000,
    avatar: "BS",
    avatarBg: "#fef3c7",
    avatarColor: "#92400e",
    tag: "Psikolog anak",
    rating: "4.8",
    bio: "Fokus pada perkembangan anak, masalah remaja, dan learning disabilities."
  }
];

// JAM YANG TERSEDIA & YANG SUDAH PENUH
const JAM_SLOTS = ["08:00","09:00","10:00","11:00","13:00","14:00","15:00","16:00","17:00"];
const JAM_PENUH = ["09:00", "14:00"]; // contoh jam yang sudah penuh

// INFO PEMBAYARAN
const PAYMENT_INFO = {
  "Transfer Bank": "BCA 1234-5678-90 a.n. Klinik Psikologi Harmoni | Konfirmasi transfer via WA ke 085269865318",
  "QRIS":          "Scan QR code menggunakan GoPay, OVO, Dana, atau m-banking manapun.",
  "E-Wallet":      "GoPay / OVO / Dana: 085269865318 a.n. Klinik Harmoni. Kirim bukti ke WA kami."
};

// ============================================================
// STATE APLIKASI
// ============================================================
let state = {
  step: 1,
  psikolog: null,
  tanggal: null,
  jam: null,
  metode: "Online",
  bayar: "Transfer Bank"
};

// ============================================================
// RENDER PSIKOLOG
// ============================================================
function renderPsikolog() {
  document.getElementById('psikolog-list').innerHTML = PSIKOLOG.map(p => `
    <div class="psikolog-card${state.psikolog?.id === p.id ? ' selected' : ''}"
         onclick="pilihPsikolog(${p.id})">
      <div class="psikolog-avatar"
           style="background:${p.avatarBg};color:${p.avatarColor}">${p.avatar}</div>
      <div class="badge badge-teal">${p.tag}</div>
      <div class="psikolog-name">${p.nama}</div>
      <div class="psikolog-spec">${p.spesialis}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">
        <div class="psikolog-fee">Rp ${p.fee.toLocaleString('id')}</div>
        <span style="font-size:11px;color:#888"><span class="star">★</span> ${p.rating}</span>
      </div>
    </div>
  `).join('');
}

function pilihPsikolog(id) {
  state.psikolog = PSIKOLOG.find(p => p.id === id);
  renderPsikolog();
  const d = document.getElementById('psikolog-detail');
  d.style.display = 'block';
  d.innerHTML = `<strong>${state.psikolog.nama}</strong> — ${state.psikolog.bio}<br>
    <span style="color:#185FA5;font-weight:600;margin-top:4px;display:inline-block">
      Biaya: Rp ${state.psikolog.fee.toLocaleString('id')}/60 menit
    </span>`;
}

// ============================================================
// METODE KONSULTASI
// ============================================================
function pilihMetode(m) {
  state.metode = m;
  document.getElementById('m-online').classList.toggle('selected', m === 'Online');
  document.getElementById('m-offline').classList.toggle('selected', m === 'Tatap Muka');
}

// ============================================================
// RENDER TANGGAL
// ============================================================
function renderTanggal() {
  const hari = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
  const today = new Date();
  let html = '';
  for (let i = 1; i <= 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    if (d.getDay() === 0) continue; // Skip Minggu
    const str = d.toISOString().split('T')[0];
    html += `
      <div class="tanggal-pill${state.tanggal === str ? ' selected' : ''}"
           onclick="pilihTanggal('${str}')">
        ${d.getDate()}/${d.getMonth()+1}
        <small>${hari[d.getDay()]}</small>
      </div>`;
  }
  document.getElementById('tanggal-list').innerHTML = html;
}

function pilihTanggal(t) {
  state.tanggal = t;
  state.jam = null;
  renderTanggal();
  renderJam();
}

// ============================================================
// RENDER JAM
// ============================================================
function renderJam() {
  document.getElementById('jam-list').innerHTML = JAM_SLOTS.map(j => {
    const penuh = JAM_PENUH.includes(j);
    return `
      <div class="jam-btn${state.jam === j ? ' selected' : ''}${penuh ? ' penuh' : ''}"
           onclick="${penuh ? '' : `pilihJam('${j}')`}">
        ${j}
        ${penuh ? '<span class="penuh-label">Penuh</span>' : ''}
      </div>`;
  }).join('');
}

function pilihJam(j) {
  state.jam = j;
  renderJam();
}

// ============================================================
// RENDER SUMMARY
// ============================================================
function renderSummary() {
  const p   = state.psikolog;
  const dur = parseInt(document.getElementById('durasi').value || 60);
  const biaya = p ? Math.round(p.fee * (dur / 60)) : 0;
  const admin = 5000;
  const total = biaya + admin;

  document.getElementById('summary-box').innerHTML = `
    <tr><td>Nama klien</td><td>${document.getElementById('nama').value}</td></tr>
    <tr><td>Email</td><td>${document.getElementById('email').value}</td></tr>
    <tr><td>HP / WA</td><td>${document.getElementById('hp').value}</td></tr>
    <tr><td>Psikolog</td><td>${p ? p.nama : '-'}</td></tr>
    <tr><td>Spesialis</td><td>${p ? p.spesialis : '-'}</td></tr>
    <tr><td>Jenis konsultasi</td><td>${state.metode}</td></tr>
    <tr><td>Tanggal</td><td>${state.tanggal || '-'}</td></tr>
    <tr><td>Jam</td><td>${state.jam || '-'}</td></tr>
    <tr><td>Durasi</td><td>${dur} menit</td></tr>
    <tr><td>Biaya sesi</td><td>Rp ${biaya.toLocaleString('id')}</td></tr>
    <tr><td>Biaya admin</td><td>Rp ${admin.toLocaleString('id')}</td></tr>
    <tr class="total"><td>Total pembayaran</td><td>Rp ${total.toLocaleString('id')}</td></tr>
  `;
}

// ============================================================
// METODE BAYAR
// ============================================================
function pilihBayar(b) {
  state.bayar = b;
  ['transfer','qris','ewallet'].forEach(k =>
    document.getElementById('pay-' + k).classList.remove('selected')
  );
  const map = { 'Transfer Bank': 'transfer', 'QRIS': 'qris', 'E-Wallet': 'ewallet' };
  document.getElementById('pay-' + map[b]).classList.add('selected');
  document.getElementById('pay-detail').textContent = PAYMENT_INFO[b];
}

// ============================================================
// NAVIGASI HALAMAN
// ============================================================
function goPage(n) {
  if (n === 2 && !validate1()) return;
  if (n === 3 && !state.psikolog) {
    alert('Silakan pilih psikolog terlebih dahulu.'); return;
  }
  if (n === 4 && (!state.tanggal || !state.jam)) {
    alert('Silakan pilih tanggal dan jam konsultasi.'); return;
  }

  state.step = n;
  for (let i = 1; i <= 5; i++) {
    document.getElementById('page' + i).style.display = 'none';
  }
  document.getElementById('page' + n).style.display = 'block';

  // Update step indicator
  for (let i = 1; i <= 4; i++) {
    const sc = document.getElementById('sc' + i);
    const sl = document.getElementById('sl' + i);
    sc.className = 'step-circle' + (i < n ? ' done' : i === n ? ' active' : '');
    sl.className = 'step-label' + (i === n ? ' active' : '');
  }

  // Init render per halaman
  if (n === 2) renderPsikolog();
  if (n === 3) { renderTanggal(); renderJam(); }
  if (n === 4) { renderSummary(); pilihBayar(state.bayar); }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================================
// VALIDASI HALAMAN 1
// ============================================================
function validate1() {
  const nama    = document.getElementById('nama').value.trim();
  const hp      = document.getElementById('hp').value.trim();
  const email   = document.getElementById('email').value.trim();
  const keluhan = document.getElementById('keluhan').value.trim();
  if (!nama || !hp || !email || !keluhan) {
    alert('Harap isi semua kolom yang bertanda * sebelum melanjutkan.');
    return false;
  }
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(email)) {
    alert('Format email tidak valid.'); return false;
  }
  return true;
}

// ============================================================
// SUBMIT — KIRIM KE GOOGLE SHEETS
// ============================================================
async function submitForm() {
  const url = APPS_SCRIPT_URL;
  const btn = document.getElementById('btn-submit');
  const dur = parseInt(document.getElementById('durasi').value || 60);
  const p   = state.psikolog;
  const biaya = p ? Math.round(p.fee * (dur / 60)) : 0;
  const noBooking = 'PSI-' + Date.now().toString().slice(-7);

  const waktu = new Date().toLocaleString('id-ID');
  const promo = document.getElementById('promo').value.trim();
  const total = biaya + 5000;

  const payload = {
    no_booking: noBooking,

    // Sheet 1: Data Diri
    data_diri: {
      no_booking:    noBooking,
      nama:          document.getElementById('nama').value.trim(),
      tgl_lahir:     document.getElementById('tgl_lahir').value,
      jenis_kelamin: document.getElementById('jk').value,
      hp:            document.getElementById('hp').value.trim(),
      email:         document.getElementById('email').value.trim(),
      keluhan:       document.getElementById('keluhan').value.trim(),
      riwayat:       document.getElementById('riwayat').value,
      created_at:    waktu
    },

    // Sheet 2: Psikolog
    psikolog: {
      no_booking:  noBooking,
      nama:        p ? p.nama : '',
      spesialis:   p ? p.spesialis : '',
      fee_per_jam: p ? p.fee : 0,
      rating:      p ? p.rating : '',
      metode:      state.metode,
      created_at:  waktu
    },

    // Sheet 3: Jadwal
    jadwal: {
      no_booking: noBooking,
      psikolog:   p ? p.nama : '',
      klien:      document.getElementById('nama').value.trim(),
      tanggal:    state.tanggal,
      jam:        state.jam,
      durasi:     dur,
      metode:     state.metode,
      status:     'Terkonfirmasi',
      created_at: waktu
    },

    // Sheet 4: Pembayaran
    pembayaran: {
      no_booking:   noBooking,
      klien:        document.getElementById('nama').value.trim(),
      psikolog:     p ? p.nama : '',
      biaya_sesi:   biaya,
      biaya_admin:  5000,
      kode_promo:   promo,
      total_bayar:  total,
      metode_bayar: state.bayar,
      status_bayar: 'Menunggu Pembayaran',
      created_at:   waktu
    }
  };

  btn.textContent = '⏳ Mengirim data...';
  btn.disabled = true;

  let statusMsg = '';

  try {
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    statusMsg = '✅ Data berhasil dikirim ke 4 sheet!';
  } catch (err) {
    statusMsg = '❌ Gagal mengirim: ' + err.message;
  }

  // Tampilkan halaman sukses
  document.getElementById('booking-info').innerHTML = `
    <strong>${noBooking}</strong>
    <div style="margin-top:6px;font-size:13px;color:#555">${statusMsg}</div>
    <div style="margin-top:8px;font-size:13px">
      Psikolog: <b>${p ? p.nama : '-'}</b><br>
      Jadwal: <b>${state.tanggal} pukul ${state.jam}</b><br>
      Metode: <b>${state.metode}</b>
    </div>
  `;

  goPage(5);
}

// ============================================================
// RESET FORM
// ============================================================
function resetForm() {
  state = { step: 1, psikolog: null, tanggal: null, jam: null, metode: 'Online', bayar: 'Transfer Bank' };
  document.querySelectorAll('input, textarea, select').forEach(el => {
    el.value = '';
  });
  goPage(1);
}

// ============================================================
// SALIN KODE APPS SCRIPT (tidak digunakan di website)
// ============================================================
function salinScript() {
  const kode = `// ============================================
// KODE GOOGLE APPS SCRIPT — KONSULTASI PSIKOLOG
// Paste di script.google.com, lalu deploy sebagai Web App
// ============================================

function doPost(e) {
  try {
    var ss    = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Konsultasi") || ss.insertSheet("Konsultasi");
    var data  = JSON.parse(e.postData.contents);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "No Booking", "Nama", "Tgl Lahir", "Jenis Kelamin",
        "HP/WA", "Email", "Keluhan", "Riwayat Konsultasi",
        "Psikolog", "Spesialis", "Jenis Konsultasi",
        "Tanggal", "Jam", "Durasi (menit)",
        "Metode Bayar", "Kode Promo",
        "Total Bayar", "Status", "Waktu Daftar"
      ]);
      sheet.getRange(1, 1, 1, 19)
           .setFontWeight("bold")
           .setBackground("#185FA5")
           .setFontColor("#ffffff");
    }

    sheet.appendRow([
      data.no_booking, data.nama, data.tgl_lahir, data.jenis_kelamin,
      data.hp, data.email, data.keluhan, data.riwayat,
      data.psikolog, data.spesialis, data.metode,
      data.tanggal, data.jam, data.durasi,
      data.metode_bayar, data.kode_promo,
      data.total_bayar, data.status, data.created_at
    ]);

    // Kirim notifikasi email (opsional — ganti email admin)
    // MailApp.sendEmail("admin@klinikmu.com",
    //   "Pendaftaran Baru: " + data.no_booking,
    //   "Klien: " + data.nama + "\\nJadwal: " + data.tanggal + " " + data.jam);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "ok", booking: data.no_booking }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput("Apps Script Konsultasi Psikolog aktif.");
}`;

  navigator.clipboard.writeText(kode).then(() => {
    const el = document.getElementById('copy-ok');
    el.style.display = 'inline';
    setTimeout(() => el.style.display = 'none', 2500);
  }).catch(() => alert('Salin manual kode di atas.'));
}

// Init
pilihBayar('Transfer Bank');