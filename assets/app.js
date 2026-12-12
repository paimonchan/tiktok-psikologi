/* ============================================================
   Riset Algoritma TikTok , satu halaman catatan harian.
   Alur baca: pilih hari, baca ringkasan, lihat beda dari hari
   sebelumnya kalau ada, lalu detail dan sumber hari itu.
   ============================================================ */
(function () {
  "use strict";

  var BASE = document.body.getAttribute("data-base") || "";
  var BULAN = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  var YAKIN = { kuat: "keyakinan kuat", sebagian: "baru sebagian", lemah: "belum terverifikasi" };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  /* teks biasa: di-escape dulu, baru tanda bintang ganda diubah jadi penebalan,
     supaya angka kunci bisa ditonjolkan tanpa HTML liar di dalam data. */
  function teks(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }
  function dua(n) { return (n < 10 ? "0" : "") + n; }
  function dariISO(iso) { var b = String(iso).split("-"); return new Date(+b[0], +b[1] - 1, +b[2]); }
  function tanggalPanjang(iso) { var d = dariISO(iso); return d.getDate() + " " + BULAN[d.getMonth() + 1] + " " + d.getFullYear(); }
  function namaHari(iso) { return HARI[dariISO(iso).getDay()]; }
  function hariIniISO() { var n = new Date(); return n.getFullYear() + "-" + dua(n.getMonth() + 1) + "-" + dua(n.getDate()); }

  /* ---------- tema terang dan gelap ---------- */
  (function tema() {
    var btn = document.getElementById("btnTheme");
    var ico = document.getElementById("icoTheme");
    if (!btn || !ico) return;
    var terang = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.1"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>';
    var gelap = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M20.5 14.4A7.8 7.8 0 0 1 12 4.2a7.8 7.8 0 0 1-8.5 10.2h17z"/><path d="M9.5 17.6a2.6 2.6 0 0 0 5 0"/></svg>';
    function gambar() {
      var malam = document.documentElement.getAttribute("data-theme") === "dark";
      ico.innerHTML = malam ? gelap : terang;
      btn.setAttribute("aria-pressed", malam ? "true" : "false");
      btn.setAttribute("aria-label", malam ? "Ganti ke tema terang" : "Ganti ke tema gelap");
    }
    btn.addEventListener("click", function () {
      var malam = document.documentElement.getAttribute("data-theme") === "dark";
      var baru = malam ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", baru);
      try { localStorage.setItem("pat-tema", baru); } catch (e) {}
      gambar();
    });
    gambar();
  })();

  /* ---------- muat data ---------- */
  fetch(BASE + "data/harian.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) { jalan((d && d.hari) || []); })
    .catch(function () {
      var el = document.getElementById("hari");
      if (el) el.innerHTML = '<p class="fail">Data catatan belum bisa dimuat. Coba muat ulang halaman.</p>';
    });

  function jalan(daftar) {
    var isi = document.getElementById("hari");
    var pilih = document.getElementById("pilihhari");
    var info = document.getElementById("infoHari");
    if (!isi || !pilih) return;

    if (!daftar.length) {
      isi.innerHTML = '<p class="quiet">Belum ada catatan.</p>';
      if (info) info.textContent = "";
      return;
    }

    daftar.sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0; });

    var aktif = (function () {
      var m = String(location.search).match(/[?&]hari=(\d{4}-\d{2}-\d{2})/);
      if (m && daftar.some(function (h) { return h.tanggal === m[1]; })) return m[1];
      var ini = hariIniISO();
      if (daftar.some(function (h) { return h.tanggal === ini; })) return ini;
      return daftar[0].tanggal;
    })();

    /* daftar hari: strip bergulir di HP, kolom tegak di desktop */
    pilih.innerHTML = daftar.map(function (h) {
      return '<button type="button" role="tab" data-hari="' + esc(h.tanggal) + '" aria-selected="false">' +
        "<b>" + esc(namaHari(h.tanggal)) + "</b><span>" + esc(tanggalPanjang(h.tanggal)) + "</span>" +
        (h.judul ? "<em>" + esc(h.judul) + "</em>" : "") + "</button>";
    }).join("");

    if (info) {
      info.textContent = "Terakhir dicatat " + tanggalPanjang(daftar[0].tanggal) + ", " + daftar.length + " hari tersimpan.";
    }
    var petunjuk = document.getElementById("petunjukInfo");
    if (petunjuk) {
      var jmlDetail = 0, jmlSumber = 0, jmlBeda = 0;
      daftar.forEach(function (h) {
        jmlDetail += (h.detail || []).length;
        jmlSumber += (h.sumber || []).length;
        jmlBeda += (h.beda || []).length;
      });
      petunjuk.textContent = daftar.length + " hari tersimpan, " + jmlDetail + " detail, " + jmlSumber +
        " sumber, " + jmlBeda + " perubahan tercatat.";
    }

    /* beda dari hari sebelumnya: blok paling atas kalau ada beda,
       cukup satu baris kalau tidak ada, dan tidak apa-apa kalau hari itu
       memang hari paling awal yang tersimpan. */
    function blokBeda(h, sebelum) {
      var beda = h.beda || [];
      if (!beda.length) {
        if (!sebelum) return "";
        return '<p class="sejalan">Tidak ada yang berbeda dari hari sebelumnya, ' +
          esc(tanggalPanjang(sebelum.tanggal)) + ".</p>";
      }
      var judulBeda = h.beda_judul ||
        (sebelum ? "Berbeda dari hari sebelumnya, " + tanggalPanjang(sebelum.tanggal) : "Berbeda dari catatan sebelumnya");
      return '<section class="blok beda"><h3 class="bedahead">' +
        esc(judulBeda) +
        "</h3>" +
        beda.map(function (b) {
          return '<div class="bedaitem">' +
            '<p class="bedapernyataan">' + teks(b.pernyataan) + "</p>" +
            '<div class="duaarah">' +
            '<div class="arah"><b>Sebelumnya</b><p>' + teks(b.sebelumnya || "") + "</p></div>" +
            '<div class="arah sesudah"><b>Sekarang</b><p>' + teks(b.sekarang || "") + "</p></div>" +
            "</div></div>";
        }).join("") + "</section>";
    }

    function tampilkan(tanggal) {
      aktif = tanggal;
      var i = daftar.findIndex(function (h) { return h.tanggal === tanggal; });
      if (i < 0) i = 0;
      var h = daftar[i];
      var sebelum = daftar[i + 1] || null;
      var berikut = daftar[i - 1] || null;
      var o = "";

      var fakta = [];
      if ((h.beda || []).length) fakta.push((h.beda || []).length + (h.beda_judul ? " perubahan tercatat" : " perubahan dari hari sebelumnya"));
      if ((h.detail || []).length) fakta.push((h.detail || []).length + " detail");
      if ((h.sumber || []).length) fakta.push((h.sumber || []).length + " sumber");

      o += '<article class="hari">';
      o += '<header class="harihead">' +
        '<p class="haritanggal">' + esc(namaHari(h.tanggal) + ", " + tanggalPanjang(h.tanggal)) + "</p>" +
        '<h2 class="harijudul">' + esc(h.judul || "Catatan hari ini") + "</h2>" +
        (fakta.length ? '<p class="harifakta">' + fakta.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</p>" : "") +
        "</header>";

      o += blokBeda(h, sebelum);

      if (h.ringkasan && h.ringkasan.length) {
        o += '<section class="blok ringkasblok"><h3>Ringkasan</h3><ul class="ringkas">' +
          h.ringkasan.map(function (x) { return "<li>" + teks(x) + "</li>"; }).join("") + "</ul></section>";
      }

      if (h.detail && h.detail.length) {
        o += '<section class="blok"><h3>Detail</h3><div class="detail">' +
          h.detail.map(function (it) {
            return '<article class="detailitem">' +
              '<div class="dhead"><h4>' + esc(it.judul) + "</h4>" +
              (it.keyakinan ? '<span class="keyakinan ' + esc(it.keyakinan) + '">' + esc(YAKIN[it.keyakinan] || it.keyakinan) + "</span>" : "") +
              "</div><p>" + teks(it.isi) + "</p></article>";
          }).join("") + "</div></section>";
      }

      if (h.sumber && h.sumber.length) {
        o += '<section class="blok"><h3>Sumber hari ini (' + h.sumber.length + ')</h3><ul class="sumberlist">' +
          h.sumber.map(function (s) {
            return "<li>" + (s.url
              ? '<a href="' + esc(s.url) + '" rel="noopener">' + esc(s.judul) + "</a>"
              : "<b>" + esc(s.judul) + "</b>") +
              (s.deskripsi ? '<span class="sdesc">' + teks(s.deskripsi) + "</span>" : "") + "</li>";
          }).join("") + "</ul></section>";
      }

      o += '<nav class="harinav">' +
        (sebelum ? '<button type="button" data-hari="' + esc(sebelum.tanggal) + '">Hari sebelumnya: <b>' + esc(tanggalPanjang(sebelum.tanggal)) + "</b></button>" : "<span></span>") +
        (berikut ? '<button type="button" data-hari="' + esc(berikut.tanggal) + '">Hari berikutnya: <b>' + esc(tanggalPanjang(berikut.tanggal)) + "</b></button>" : "<span></span>") +
        "</nav></article>";

      isi.innerHTML = o;

      var tombol = pilih.querySelectorAll("button");
      for (var n = 0; n < tombol.length; n++) {
        var cocok = tombol[n].getAttribute("data-hari") === tanggal;
        tombol[n].setAttribute("aria-selected", cocok ? "true" : "false");
        if (cocok) {
          tombol[n].classList.add("aktif");
          try { tombol[n].scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {}
        } else {
          tombol[n].classList.remove("aktif");
        }
      }
      if (window.history && history.replaceState) {
        history.replaceState(null, "", location.pathname + "?hari=" + tanggal);
      }
    }

    pilih.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest("button[data-hari]") : null;
      if (b) tampilkan(b.getAttribute("data-hari"));
    });
    isi.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest("button[data-hari]") : null;
      if (b) {
        tampilkan(b.getAttribute("data-hari"));
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    tampilkan(aktif);
  }
})();
