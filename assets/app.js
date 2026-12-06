/* ============================================================
   Psikologi Algoritma TikTok , shell: tema, drawer, renderer data
   Semua angka yang tampil dihitung dari data/*.json (tidak ada
   angka hardcode di HTML) supaya tidak pernah basi.
   ============================================================ */
(function () {
  "use strict";

  var esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------- tema ---------- */
  function simpanTema(t) {
    try { localStorage.setItem("pat-tema", t); } catch (e) {}
    document.documentElement.setAttribute("data-theme", t);
    var b = $("#btnTheme");
    if (b) {
      b.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      b.setAttribute("aria-label", t === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap");
      var ic = $("#icoTheme");
      if (ic) ic.innerHTML = t === "dark"
        ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.1"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>'
        : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M20.5 14.4A7.8 7.8 0 0 1 12 4.2a7.8 7.8 0 0 1-8.5 10.2h17z"/><path d="M9.5 17.6a2.6 2.6 0 0 0 5 0"/></svg>';
    }
  }
  simpanTema(document.documentElement.getAttribute("data-theme") || "light");
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("#btnTheme")) {
      simpanTema(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
    }
  });

  /* ---------- drawer (mobile) ---------- */
  var drawer = $("#drawer"), btnMenu = $("#btnMenu"), backdrop = $("#drawerBackdrop");
  var fokusTerakhir = null;
  function drawerBuka() {
    document.body.classList.add("drawer-open");
    document.body.style.overflow = "hidden";
    if (btnMenu) btnMenu.setAttribute("aria-expanded", "true");
    if (drawer) { drawer.setAttribute("aria-hidden", "false"); fokusTerakhir = document.activeElement; var f = drawer.querySelector("a, button"); if (f) f.focus(); }
  }
  function drawerTutup() {
    document.body.classList.remove("drawer-open");
    document.body.style.overflow = "";
    if (btnMenu) btnMenu.setAttribute("aria-expanded", "false");
    if (drawer) drawer.setAttribute("aria-hidden", "true");
    if (fokusTerakhir && fokusTerakhir.focus) fokusTerakhir.focus();
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (e.target.closest("#btnMenu")) { document.body.classList.contains("drawer-open") ? drawerTutup() : drawerBuka(); }
    else if (e.target.closest("#btnDrawerClose") || e.target.closest("#drawerBackdrop")) drawerTutup();
    else if (e.target.closest("#drawer a")) drawerTutup();
  });
  document.addEventListener("keydown", function (e) {
    if (!document.body.classList.contains("drawer-open")) return;
    if (e.key === "Escape") { drawerTutup(); return; }
    if (e.key !== "Tab" || !drawer) return;
    var f = drawer.querySelectorAll('a[href], button:not([disabled])');
    if (!f.length) return;
    var pertama = f[0], terakhir = f[f.length - 1];
    if (e.shiftKey && document.activeElement === pertama) { e.preventDefault(); terakhir.focus(); }
    else if (!e.shiftKey && document.activeElement === terakhir) { e.preventDefault(); pertama.focus(); }
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 960 && document.body.classList.contains("drawer-open")) drawerTutup();
  });

  /* ---------- data ---------- */
  function ambil(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }
  function gagal(el, apa) {
    if (el) el.innerHTML = '<p class="fail">Data ' + esc(apa) + ' belum bisa dimuat. Coba muat ulang halaman.</p>';
  }
  var daftar = function (arr) {
    if (!arr || !arr.length) return "";
    return arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
  };
  var chips = function (arr) {
    if (!arr || !arr.length) return "";
    return arr.map(function (c) {
      return '<span class="chip ' + esc(c.status || "") + '"><span class="dot"></span>' + esc(c.teks) + "</span>";
    }).join(" ");
  };

  /* ---------- render: statistik ---------- */
  function renderStat(el, m) {
    el.innerHTML = (m.stat || []).map(function (s) {
      return '<div class="stat"' + (s.dari ? ' data-dari="' + esc(s.dari) + '"' : "") + "><b>" + esc(s.nilai) + "</b><span>" + esc(s.label) + "</span>" +
        (s.catatan ? "<em>" + esc(s.catatan) + "</em>" : "") + "</div>";
    }).join("");
  }

  /* ---------- render: timeline ---------- */
  function renderTimeline(el, tahap, ringkas) {
    el.innerHTML = (tahap || []).map(function (t) {
      var o = '<li class="tstep ' + esc(t.status) + '">' +
        '<span class="node" aria-hidden="true">' + esc(String(t.n == null ? "-" : t.n)) + "</span>" +
        '<div class="tbody">' +
        '<div class="tmeta">' +
        '<span class="chip ' + esc(t.status) + '"><span class="dot"></span>' + esc(t.status) + "</span>" +
        (t.waktu ? '<span class="chip netral">' + esc(t.waktu) + "</span>" : "") +
        (t.temuan != null ? '<span class="chip netral">' + esc(t.temuan) + " temuan</span>" : "") +
        "</div>" +
        "<h3>" + esc(t.nama) + "</h3>" +
        '<p class="q">' + esc(t.pertanyaan) + "</p>";
      if (!ringkas && t.fokus && t.fokus.length) {
        if (t.status === "rencana") {
          o += '<details class="rincian"><summary>Rincian tahap</summary><ul>' + daftar(t.fokus) + "</ul>" +
            (t.deliverable ? '<p class="deliv"><strong>Keluaran:</strong> ' + esc(t.deliverable) + "</p>" : "") + "</details>";
        } else {
          o += "<ul>" + daftar(t.fokus) + "</ul>";
          if (t.hasil) o += '<p class="quiet">' + esc(t.hasil) + "</p>";
          if (t.deliverable) o += '<p class="deliv"><strong>Keluaran:</strong> ' + esc(t.deliverable) + "</p>";
        }
      }
      return o + "</div></li>";
    }).join("");
  }

  /* ---------- render: temuan ---------- */
  function renderTemuan(el, temuan, batas) {
    var arr = (temuan || []).slice(0, batas || 999);
    if (!arr.length) { el.innerHTML = '<p class="quiet">Belum ada temuan tercatat.</p>'; return; }
    el.innerHTML = arr.map(function (t) {
      var o = '<article class="finding' + (t.status === "belum terverifikasi" ? " pending" : "") + '">' +
        "<h3>" + esc(t.judul) + "</h3>" +
        "<p>" + esc(t.ringkas) + "</p>" +
        '<div class="fmeta">' +
        '<span class="chip ' + esc(t.keyakinan || "netral") + '"><span class="dot"></span>' + esc(t.status) + "</span>" +
        '<span class="chip netral">Tahap ' + esc(t.tahap) + "</span>" +
        '<span class="chip netral">' + esc(t.tanggal) + "</span>" +
        "</div>";
      if (t.sumber && t.sumber.length) o += '<ul class="srcs">' + daftar(t.sumber) + "</ul>";
      return o + "</article>";
    }).join("");
  }

  /* ---------- render: metode & koreksi ---------- */
  function renderMetode(el, m) {
    var o = "";
    if (m.prinsip && m.prinsip.length) {
      o += "<h2>Cara kerja riset ini</h2><ul>" + daftar(m.prinsip) + "</ul>";
    }
    if (m.tingkat_keyakinan && m.tingkat_keyakinan.length) {
      o += '<h2>Empat tingkat keyakinan</h2><ul class="kv">' + m.tingkat_keyakinan.map(function (k) {
        return "<li><b>" + esc(k.label) + "</b><span>" + esc(k.arti) + "</span></li>";
      }).join("") + "</ul>";
    }
    if (m.koreksi && m.koreksi.length) {
      o += '<h2>Catatan koreksi (terbuka)</h2><p class="quiet">Klaim yang pernah ditulis di riset ini lalu dibatalkan oleh data yang lebih baik. Dicatat supaya tidak diulang.</p>';
      o += m.koreksi.map(function (k) {
        return '<article class="finding pending"><h3>' + esc(k.klaim) + "</h3>" +
          "<p><strong>Kenapa salah:</strong> " + esc(k.kenapa) + "</p>" +
          '<p class="quiet"><strong>Yang benar:</strong> ' + esc(k.benar) + "</p>" +
          '<div class="fmeta"><span class="chip netral">' + esc(k.tanggal) + "</span><span class=\"chip netral\">dibatalkan</span></div></article>";
      }).join("");
    }
    if (m.cara_update) o += "<h2>Cara situs ini diperbarui</h2><p>" + esc(m.cara_update) + "</p>";
    el.innerHTML = o;
  }

  /* ---------- render: sumber ---------- */
  function renderSumber(el, s) {
    el.innerHTML = (s.kelompok || []).map(function (g) {
      return '<section class="card"><h3>' + esc(g.nama) + "</h3>" +
        (g.catatan ? '<p class="quiet">' + esc(g.catatan) + "</p>" : "") +
        '<ul class="srclist">' + (g.item || []).map(function (i) {
          var judul = i.url ? '<a href="' + esc(i.url) + '" rel="noopener">' + esc(i.judul) + "</a>" : esc(i.judul);
          return "<li><span class=\"st\">" + judul + "</span>" +
            (i.deskripsi ? '<span class="sd">' + esc(i.deskripsi) + "</span>" : "") +
            (i.kunci ? '<span class="sk">' + esc(i.kunci) + "</span>" : "") + "</li>";
        }).join("") + "</ul></section>";
    }).join("");
  }


  /* ---------- render: log bertanggal ----------
     Pengelompokan mengikuti data: per hari, per minggu, atau per bulan.
     Di dalam tiap kelompok tetap ada blok hari (rencana dan hasil harian). */
  var BULAN = { 1: "Januari", 2: "Februari", 3: "Maret", 4: "April", 5: "Mei", 6: "Juni", 7: "Juli", 8: "Agustus", 9: "September", 10: "Oktober", 11: "November", 12: "Desember" };
  var HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  var KELAS_JENIS = { "perubahan pikiran": "berjalan", "koreksi": "sebagian", "temuan baru": "kuat", "sumber baru": "netral", "keputusan": "rencana" };
  var LABEL_KELOMPOK = { hari: "per hari", minggu: "per minggu", bulan: "per bulan" };

  function dua(n) { return (n < 10 ? "0" : "") + n; }
  function isoDari(d) { return d.getFullYear() + "-" + dua(d.getMonth() + 1) + "-" + dua(d.getDate()); }
  function tanggalPanjang(iso) {
    var p = String(iso || "").split("-");
    if (p.length !== 3) return iso || "";
    return parseInt(p[2], 10) + " " + (BULAN[parseInt(p[1], 10)] || p[1]) + " " + p[0];
  }
  function namaHari(iso) {
    var p = String(iso || "").split("-");
    if (p.length !== 3) return "";
    return HARI[new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)).getDay()] || "";
  }
  function kunciPeriode(iso, mode) {
    var p = String(iso || "").split("-");
    if (p.length !== 3) return iso || "";
    if (mode === "bulan") return p[0] + "-" + p[1];
    if (mode === "minggu") {
      var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      return isoDari(d);
    }
    return iso;
  }
  function labelPeriode(kunci, mode) {
    if (mode === "bulan") return (BULAN[parseInt(kunci.slice(5, 7), 10)] || kunci.slice(5, 7)) + " " + kunci.slice(0, 4);
    if (mode === "minggu") {
      var a = new Date(kunci + "T00:00:00");
      var b = new Date(a); b.setDate(a.getDate() + 6);
      var bulanA = BULAN[a.getMonth() + 1], bulanB = BULAN[b.getMonth() + 1];
      var tahunA = a.getFullYear(), tahunB = b.getFullYear();
      if (bulanA === bulanB && tahunA === tahunB) return a.getDate() + " sampai " + b.getDate() + " " + bulanA + " " + tahunA;
      if (tahunA === tahunB) return a.getDate() + " " + bulanA + " sampai " + b.getDate() + " " + bulanB + " " + tahunA;
      return a.getDate() + " " + bulanA + " " + tahunA + " sampai " + b.getDate() + " " + bulanB + " " + tahunB;
    }
    return tanggalPanjang(kunci) + " " + namaHari(kunci);
  }
  function entriLog(e) {
    var kls = KELAS_JENIS[e.jenis] || "netral";
    return '<article class="logitem ' + esc(kls) + '">' +
      '<div class="logmeta">' +
      '<span class="chip ' + esc(kls) + '"><span class="dot"></span>' + esc(e.jenis) + "</span>" +
      '<time datetime="' + esc(e.tanggal) + '">' + esc(tanggalPanjang(e.tanggal)) + "</time>" +
      (e.tahap != null ? '<span class="chip netral">Tahap ' + esc(e.tahap) + "</span>" : "") +
      "</div><h4>" + esc(e.judul) + "</h4><p>" + esc(e.isi) + "</p>" +
      (e.sebelum || e.sesudah
        ? '<div class="ubah">' + (e.sebelum ? "<p><b>Sebelum:</b> " + esc(e.sebelum) + "</p>" : "") +
          (e.sesudah ? "<p><b>Sesudah:</b> " + esc(e.sesudah) + "</p>" : "") + "</div>"
        : "");
  }
  function blokHari(h, tampilTanggal) {
    var o = '<section class="loghari" id="log-' + esc(h.tanggal) + '">';
    if (tampilTanggal !== false) {
      o += '<div class="logharihead"><h4>' + esc(tanggalPanjang(h.tanggal)) +
        ' <span class="harinama">' + esc(namaHari(h.tanggal)) + "</span></h4>" +
        '<span class="chip netral">' + h.item.length + " catatan</span></div>";
    }
    if (h.meta && h.meta.rencana) o += '<p class="dayline"><b>Rencana hari itu</b> ' + esc(h.meta.rencana) + "</p>";
    if (h.meta && h.meta.hasil) o += '<p class="dayline"><b>Hasilnya</b> ' + esc(h.meta.hasil) + "</p>";
    return o + '<div class="loglist">' + h.item.map(entriLog).join("") + "</div></section>";
  }
  function susunPeriode(arr, mode, info) {
    var periode = [];
    arr.forEach(function (e) {
      var kunci = kunciPeriode(e.tanggal, mode);
      var p = periode.filter(function (x) { return x.kunci === kunci; })[0];
      if (!p) { p = { kunci: kunci, label: labelPeriode(kunci, mode), hari: [] }; periode.push(p); }
      var h = p.hari.filter(function (x) { return x.tanggal === e.tanggal; })[0];
      if (!h) { h = { tanggal: e.tanggal, meta: info[e.tanggal] || {}, item: [] }; p.hari.push(h); }
      h.item.push(e);
    });
    return periode;
  }
  function renderLog(el, d, batas, ringkas) {
    var semua = (d && d.catatan ? d.catatan : []);
    if (!semua.length) { el.innerHTML = '<p class="quiet">Belum ada catatan.</p>'; return; }
    var mode = d.kelompok === "minggu" || d.kelompok === "bulan" ? d.kelompok : "hari";
    var info = {};
    (d.hari || []).forEach(function (h) { info[h.tanggal] = h; });

    if (ringkas) {
      el.innerHTML = '<ul class="logringkas">' + semua.slice(0, batas || 3).map(function (e) {
        var kls = KELAS_JENIS[e.jenis] || "netral";
        return '<li><time datetime="' + esc(e.tanggal) + '">' + esc(tanggalPanjang(e.tanggal)) + "</time>" +
          '<span class="ljudul">' + esc(e.judul) + "</span>" +
          '<span class="ljenis ' + esc(kls) + '">' + esc(e.jenis) + "</span></li>";
      }).join("") + "</ul>";
      return;
    }

    var perHalaman = batas || d.per_halaman || 20;
    var halamanKe = 1;
    var m = String(location.search).match(/[?&]hal=(\d+)/);
    if (m) halamanKe = Math.max(1, parseInt(m[1], 10));
    var jumlahHalaman = Math.max(1, Math.ceil(semua.length / perHalaman));
    if (halamanKe > jumlahHalaman) halamanKe = jumlahHalaman;
    var mulai = (halamanKe - 1) * perHalaman;
    var potong = semua.slice(mulai, mulai + perHalaman);

    var o = "";
    if (d.aturan) o += '<p class="quiet">' + esc(d.aturan) + "</p>";
    o += susunPeriode(potong, mode, info).map(function (p) {
      var isi = p.hari.map(function (h) { return blokHari(h, mode === "hari" ? false : true); }).join("");
      if (mode === "hari") {
        return '<section class="logbulan"><h3>' + esc(labelPeriode(p.kunci.slice(0, 7), "bulan")) + "</h3>" + isi + "</section>";
      }
      return '<section class="logperiode"><h3>' + esc(p.label) + "</h3>" + isi + "</section>";
    }).join("");

    if (jumlahHalaman > 1) {
      var tautan = [];
      for (var n = 1; n <= jumlahHalaman; n++) {
        tautan.push(n === halamanKe
          ? '<span class="halamankini" aria-current="page">' + n + "</span>"
          : '<a href="log.html?hal=' + n + '">' + n + "</a>");
      }
      o += '<nav class="halaman" aria-label="Halaman catatan"><span class="halamaninfo">Catatan ' +
        (mulai + 1) + " sampai " + Math.min(mulai + perHalaman, semua.length) + " dari " + semua.length + "</span>" +
        '<span class="halamannav">' + tautan.join("") + "</span></nav>";
    }
    el.innerHTML = o;
    var kartu = document.querySelector('.stat[data-dari="log"]');
    if (kartu) {
      var b = kartu.querySelector("b"), kat = kartu.querySelector("em");
      if (b) b.textContent = semua.length;
      if (kat) kat.textContent = susunPeriode(semua, "hari", info).reduce(function (n, p) { return n + p.hari.length; }, 0) + " hari tercatat";
    }
  }
  function renderLogRail(el, d) {
    var semua = (d && d.catatan) || [];
    var mode = d.kelompok === "minggu" || d.kelompok === "bulan" ? d.kelompok : "hari";
    var info = {};
    (d.hari || []).forEach(function (h) { info[h.tanggal] = h; });
    var hitung = {};
    semua.forEach(function (e) { hitung[e.jenis] = (hitung[e.jenis] || 0) + 1; });
    var urut = Object.keys(hitung).sort(function (a, b) { return hitung[b] - hitung[a]; });
    var perHalaman = d.per_halaman || 20;
    var halamanKe = 1;
    var m = String(location.search).match(/[?&]hal=(\d+)/);
    if (m) halamanKe = Math.max(1, parseInt(m[1], 10));
    var mulai = (halamanKe - 1) * perHalaman;
    var periode = susunPeriode(semua.slice(mulai, mulai + perHalaman), mode, info);
    var o = '<div class="card"><h3>Isi catatan</h3><ul class="kv">' +
      "<li><b>" + semua.length + "</b><span>catatan total</span></li>" +
      urut.map(function (k) { return "<li><b>" + hitung[k] + "</b><span>" + esc(k) + "</span></li>"; }).join("") +
      "</ul></div>";
    o += '<div class="card"><h3>Lompat ke ' + esc(mode) + '</h3><ul class="kv">' +
      periode.map(function (p) {
        return '<li><a href="#log-' + esc(p.hari[0].tanggal) + '" data-jump="log-' + esc(p.hari[0].tanggal) + '">' + esc(p.label) + "</a></li>";
      }).join("") + "</ul></div>";
    o += '<div class="card"><h3>Satuan pengelompokan</h3><p class="quiet"><b>' + esc(LABEL_KELOMPOK[mode]) + "</b></p>" +
      '<p class="quiet">' + esc(d.cara_pengelompokan || "") + "</p></div>";
    el.innerHTML = o;
    el.addEventListener("click", function (ev) {
      var a = ev.target.closest ? ev.target.closest("a[data-jump]") : null;
      if (!a) return;
      ev.preventDefault();
      var t = document.getElementById(a.getAttribute("data-jump"));
      if (t) t.scrollIntoView({ block: "start" });
    });
  }

  /* ---------- render: daftar catatan (mode tinjau) ----------
     Daftar per tanggal. Rentang pengelompokan dan penyaring jenis bisa diganti
     langsung di halaman tanpa memuat ulang. */
  var MODE_LOG = "hari";
  var SARING_LOG = "semua";
  function badgeJenis(jenis) {
    var kls = KELAS_JENIS[jenis] || "netral";
    return '<span class="jbadge ' + esc(kls) + '">' + esc(jenis) + "</span>";
  }
  function barisLog(e) {
    var kls = KELAS_JENIS[e.jenis] || "netral";
    return '<details class="catat ' + esc(kls) + '">' +
      "<summary>" + badgeJenis(e.jenis) +
      '<span class="jtitle">' + esc(e.judul) + "</span>" +
      '<span class="jchev" aria-hidden="true"></span></summary>' +
      '<div class="jbody"><p>' + esc(e.isi) + "</p>" +
      (e.sebelum || e.sesudah
        ? '<div class="duaarah">' +
          '<div class="arah"><b>Sebelum</b><p>' + esc(e.sebelum || "") + "</p></div>" +
          '<div class="arah sesudah"><b>Sesudah</b><p>' + esc(e.sesudah || "") + "</p></div>" +
          "</div>"
        : "") +
      '<p class="jmeta">' + esc(tanggalPanjang(e.tanggal)) + (e.tahap != null ? ", Tahap " + esc(e.tahap) : "") + "</p></div></details>";
  }
  function catatanHari(meta) {
    if (!meta || (!meta.rencana && !meta.hasil)) return "";
    return '<div class="harinote">' +
      (meta.rencana ? '<p><span class="nlabel">Rencana</span><span class="ntext">' + esc(meta.rencana) + "</span></p>" : "") +
      (meta.hasil ? '<p><span class="nlabel">Hasil</span><span class="ntext">' + esc(meta.hasil) + "</span></p>" : "") + "</div>";
  }
  function kartuHari(h, pakaiHitung) {
    return '<section class="grup harian"><header class="gruphead"><h2>' +
      esc(namaHari(h.tanggal)) + ", " + esc(tanggalPanjang(h.tanggal)) + "</h2>" +
      (pakaiHitung ? '<span class="jcount">' + h.item.length + " catatan</span>" : "") +
      "</header>" + catatanHari(h.meta) +
      '<div class="rows">' + h.item.map(barisLog).join("") + "</div></section>";
  }
  function subHari(h, pakaiHitung) {
    return '<section class="haribaris"><div class="harihead"><h3>' +
      esc(namaHari(h.tanggal)) + ", " + esc(tanggalPanjang(h.tanggal)) + "</h3>" +
      (pakaiHitung ? '<span class="jcount">' + h.item.length + " catatan</span>" : "") +
      "</div>" + catatanHari(h.meta) +
      '<div class="rows">' + h.item.map(barisLog).join("") + "</div></section>";
  }
  function renderLogList(el, d) {
    var semua = (d && d.catatan) || [];
    if (!semua.length) { el.innerHTML = '<p class="quiet">Belum ada catatan.</p>'; return; }
    var info = {};
    (d.hari || []).forEach(function (h) { info[h.tanggal] = h; });
    var perHalaman = d.per_halaman || 20;
    var halamanKe = 1;
    var hm = String(location.search).match(/[?&]hal=(\d+)/);
    if (hm) halamanKe = Math.max(1, parseInt(hm[1], 10));
    MODE_LOG = d.kelompok === "minggu" || d.kelompok === "bulan" ? d.kelompok : "hari";

    var hitung = {};
    semua.forEach(function (e) { hitung[e.jenis] = (hitung[e.jenis] || 0) + 1; });
    var jmlHari = susunPeriode(semua, "hari", info).reduce(function (n, p) { return n + p.hari.length; }, 0);

    function gambar() {
      var tersaring = SARING_LOG === "semua" ? semua : semua.filter(function (e) { return e.jenis === SARING_LOG; });
      var jmlHalaman = Math.max(1, Math.ceil(tersaring.length / perHalaman));
      if (halamanKe > jmlHalaman) halamanKe = jmlHalaman;
      var mulai = (halamanKe - 1) * perHalaman;
      var periode = susunPeriode(tersaring.slice(mulai, mulai + perHalaman), MODE_LOG, info);
      var jenisAda = ["semua"].concat(Object.keys(hitung).sort(function (a, b) { return hitung[b] - hitung[a]; }));

      var statHtml = '<p class="logstat"><b>' + semua.length + "</b> catatan, <b>" + jmlHari +
        "</b> hari tercatat, <b>" + (hitung["perubahan pikiran"] || 0) + "</b> perubahan pikiran</p>";
      var alat = '<div class="logbar">' +
        '<div class="logbar-atas">' + statHtml +
        '<div class="alataksi"><button type="button" class="alatbtn" data-buka="1">Buka semua</button>' +
        '<button type="button" class="alatbtn" data-buka="0">Tutup semua</button></div>' +
        '<button type="button" class="alatbtn lipat" data-lipat="1" aria-expanded="false" aria-controls="logAlat">Ubah tampilan</button>' +
        "</div>" +
        '<div class="logalat" id="logAlat">' +
        '<p class="logstat dalam">' + semua.length + " catatan, " + jmlHari + " hari tercatat, " +
        (hitung["perubahan pikiran"] || 0) + " perubahan pikiran</p>" +
        '<div class="alatblok"><span class="alatlabel">Rentang</span><div class="segment">' +
        ["hari", "minggu", "bulan"].map(function (m) {
          return '<button type="button" data-mode="' + m + '"' + (MODE_LOG === m ? ' class="aktif" aria-pressed="true"' : ' aria-pressed="false"') + ">" + esc(LABEL_KELOMPOK[m]) + "</button>";
        }).join("") + "</div></div>" +
        '<div class="alatblok"><span class="alatlabel">Jenis</span><div class="segment">' +
        jenisAda.map(function (k) {
          return '<button type="button" data-saring="' + esc(k) + '"' + (SARING_LOG === k ? ' class="aktif" aria-pressed="true"' : ' aria-pressed="false"') + ">" + esc(k) + "</button>";
        }).join("") + "</div></div>" +
        "</div></div>";

      var isi = "";
      if (!periode.length) isi = '<p class="quiet">Tidak ada catatan untuk saringan ini.</p>';
      else if (MODE_LOG === "hari") {
        var bulanTerakhir = "";
        isi = periode.map(function (p) {
          var h = p.hari[0];
          var b = h.tanggal.slice(0, 7);
          var kepala = "";
          if (b !== bulanTerakhir) { kepala = '<div class="bulandiv"><span>' + esc(labelPeriode(b, "bulan")) + "</span></div>"; bulanTerakhir = b; }
          return kepala + kartuHari(h, true);
        }).join("");
      } else {
        isi = periode.map(function (p) {
          var jml = p.hari.reduce(function (n, h) { return n + h.item.length; }, 0);
          var banyakHari = p.hari.length > 1;
          return '<section class="grup"><header class="gruphead"><h2>' + esc(p.label) + "</h2>" +
            '<span class="jcount">' + jml + " catatan, " + p.hari.length + " hari</span></header>" +
            p.hari.map(function (h) { return subHari(h, banyakHari); }).join("") + "</section>";
        }).join("");
      }

      var kaki = "";
      if (jmlHalaman > 1) {
        var tombol = [];
        for (var n = 1; n <= jmlHalaman; n++) {
          tombol.push('<button type="button" data-hal="' + n + '"' + (n === halamanKe ? ' class="aktif" aria-current="true"' : "") + ">" + n + "</button>");
        }
        kaki = '<nav class="halaman"><span class="halamaninfo">Menampilkan ' + (mulai + 1) + " sampai " +
          Math.min(mulai + perHalaman, tersaring.length) + " dari " + tersaring.length + " catatan</span>" +
          '<span class="halamannav">' + tombol.join("") + "</span></nav>";
      }
      el.innerHTML = alat + isi + kaki;
    }

    el.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest("button") : null;
      if (!b) return;
      var mode = b.getAttribute("data-mode"), saring = b.getAttribute("data-saring"),
          hal = b.getAttribute("data-hal"), buka = b.getAttribute("data-buka"), lipat = b.getAttribute("data-lipat");
      if (lipat) {
        var kotak = el.querySelector("#logAlat");
        if (kotak) {
          var terbuka = kotak.classList.toggle("buka");
          b.setAttribute("aria-expanded", terbuka ? "true" : "false");
        }
        return;
      }
      if (mode) { MODE_LOG = mode; halamanKe = 1; gambar(); }
      else if (saring) { SARING_LOG = saring; halamanKe = 1; gambar(); }
      else if (hal) { halamanKe = parseInt(hal, 10); gambar(); var g = el.querySelector(".grup"); if (g) g.scrollIntoView({ block: "start" }); }
      else if (buka !== null) {
        var semuaCatat = el.querySelectorAll(".catat");
        for (var i = 0; i < semuaCatat.length; i++) semuaCatat[i].open = buka === "1";
      }
    });
    gambar();
  }

  /* ---------- jalankan per halaman ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var urlMeta = (document.body.getAttribute("data-base") || "") + "data/riset.json";

    var elStat = $("#statGrid"), elTl = $("#timeline"), elTlFull = $("#timelineFull");
    if (elStat || elTl || elTlFull || $("#metaStatus") || $("#metaUpdate")) {
      ambil(urlMeta).then(function (m) {
        if (m.meta) {
          if ($("#metaStatus")) $("#metaStatus").textContent = m.meta.status;
          if ($("#metaUpdate")) $("#metaUpdate").textContent = "Diperbarui " + m.meta.diperbarui;
          if ($("#metaTagline")) $("#metaTagline").textContent = m.meta.tagline;
        }
        if (elStat) renderStat(elStat, m);
        if (elTl) renderTimeline(elTl, m.tahapan, true);
        if (elTlFull) renderTimeline(elTlFull, m.tahapan, false);
      }).catch(function (e) { gagal(elStat || elTl || elTlFull, "riset"); });
    }

    var elTemuan = $("#temuan"), elTemuanRingkas = $("#temuanRingkas");
    if (elTemuan || elTemuanRingkas) {
      ambil((document.body.getAttribute("data-base") || "") + "data/temuan.json").then(function (d) {
        if (elTemuan) renderTemuan(elTemuan, d.temuan);
        if (elTemuanRingkas) renderTemuan(elTemuanRingkas, d.temuan, 3);
      }).catch(function () { gagal(elTemuan || elTemuanRingkas, "temuan"); });
    }

    var elMetode = $("#metode");
    if (elMetode) {
      ambil((document.body.getAttribute("data-base") || "") + "data/metode.json").then(function (m) {
        renderMetode(elMetode, m);
      }).catch(function () { gagal(elMetode, "metode"); });
    }

    var elSumber = $("#sumber");
    if (elSumber) {
      ambil((document.body.getAttribute("data-base") || "") + "data/sumber.json").then(function (s) {
        renderSumber(elSumber, s);
      }).catch(function () { gagal(elSumber, "sumber"); });
    }
    var elLog = $("#log"), elLogRingkas = $("#logRingkas"), elLogRail = $("#logRail");
    if (elLog || elLogRingkas || elLogRail) {
      ambil((document.body.getAttribute("data-base") || "") + "data/log.json").then(function (d) {
        if (elLog) {
          var hm = String(location.search).match(/[?&]hal=(\d+)/);
          renderLogList(elLog, d, hm ? Math.max(1, parseInt(hm[1], 10)) : 1);
        }
        if (elLogRail) renderLogRail(elLogRail, d);
        if (elLogRingkas) renderLog(elLogRingkas, d, 3, true);
      }).catch(function () { gagal(elLog || elLogRingkas, "catatan"); });
    }
  });
})();
