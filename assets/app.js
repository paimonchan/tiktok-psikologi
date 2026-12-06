/* ============================================================
   Psikologi Algoritma TikTok — shell: tema, drawer, renderer data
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
      return '<div class="stat"><b>' + esc(s.nilai) + "</b><span>" + esc(s.label) + "</span>" +
        (s.catatan ? "<em>" + esc(s.catatan) + "</em>" : "") + "</div>";
    }).join("");
  }

  /* ---------- render: timeline ---------- */
  function renderTimeline(el, tahap, ringkas) {
    el.innerHTML = (tahap || []).map(function (t) {
      var o = '<li class="tstep ' + esc(t.status) + '">' +
        '<span class="node" aria-hidden="true">' + esc(String(t.n == null ? "•" : t.n)) + "</span>" +
        '<div class="tbody">' +
        '<div class="tmeta">' +
        '<span class="chip ' + esc(t.status) + '"><span class="dot"></span>' + esc(t.status) + "</span>" +
        (t.waktu ? '<span class="chip netral">' + esc(t.waktu) + "</span>" : "") +
        (t.temuan != null ? '<span class="chip netral">' + esc(t.temuan) + " temuan</span>" : "") +
        "</div>" +
        "<h3>" + esc(t.nama) + "</h3>" +
        '<p class="q">' + esc(t.pertanyaan) + "</p>";
      if (!ringkas && t.fokus && t.fokus.length) o += "<ul>" + daftar(t.fokus) + "</ul>";
      if (!ringkas && t.hasil) o += '<p class="quiet">' + esc(t.hasil) + "</p>";
      if (!ringkas && t.deliverable) o += '<p class="deliv"><strong>Keluaran:</strong> ' + esc(t.deliverable) + "</p>";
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
  });
})();
