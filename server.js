
import express from "express";
import cors from "cors";
import {
  urunleriOku,
  urunleriYaz,
  siparisleriOku,
  siparisleriYaz
} from "./depo.js";
import {
  KATEGORILER,
  urunDenetle,
  siparisDenetle
} from "./denetim.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    "https://heyagamys.github.io",
    "http://localhost:5173"
  ]
}));

app.use(express.json());

function hata(res, durum, mesaj, ayrintilar = []) {
  return res.status(durum).json({
    hata: mesaj,
    ayrintilar
  });
}

function idKontrol(deger) {
  const id = Number(deger);
  return Number.isInteger(id) && id > 0 ? id : null;
}

app.get("/", (req, res) => {
  res.json({
    ad: "Marea Beach Café API",
    yollar: [
      "GET /api/urunler",
      "GET /api/urunler/istatistik",
      "GET /api/urunler/:id",
      "POST /api/urunler",
      "PUT /api/urunler/:id",
      "DELETE /api/urunler/:id",
      "GET /api/siparisler",
      "GET /api/siparisler/:id",
      "POST /api/siparisler",
      "PUT /api/siparisler/:id",
      "DELETE /api/siparisler/:id"
    ]
  });
});

// Ürün istatistikleri
app.get("/api/urunler/istatistik", async (req, res, next) => {
  try {
    const urunler = await urunleriOku();

    const kategoriler = {};

    KATEGORILER.forEach(k => {
      kategoriler[k] = urunler.filter(u => u.kategori === k).length;
    });

    const toplam = urunler.reduce((s, u) => s + u.fiyat, 0);

    res.json({
      urunSayisi: urunler.length,
      ortalamaFiyat: urunler.length
        ? Math.round(toplam / urunler.length)
        : 0,
      stoktaOlmayan: urunler.filter(u => !u.stokta).length,
      kategoriler
    });
  } catch (e) {
    next(e);
  }
});

// Ürün listeleme ve filtreleme
app.get("/api/urunler", async (req, res, next) => {
  try {
    let urunler = await urunleriOku();

    const {
      kategori,
      ara,
      vejetaryen,
      stokta,
      enFazlaFiyat,
      sirala
    } = req.query;

    if (kategori !== undefined) {
      if (!KATEGORILER.includes(kategori)) {
        return hata(res, 400, "Geçersiz kategori.");
      }

      urunler = urunler.filter(u => u.kategori === kategori);
    }

    if (ara !== undefined) {
      if (typeof ara !== "string") {
        return hata(res, 400, "Geçersiz arama.");
      }

      const kelime = ara.toLocaleLowerCase("tr");

      urunler = urunler.filter(u =>
        u.ad.toLocaleLowerCase("tr").includes(kelime) ||
        u.aciklama.toLocaleLowerCase("tr").includes(kelime)
      );
    }

    if (vejetaryen !== undefined) {
      if (vejetaryen !== "true") {
        return hata(res, 400, "Geçersiz vejetaryen değeri.");
      }

      urunler = urunler.filter(u => u.vejetaryen);
    }

    if (stokta !== undefined) {
      if (stokta !== "true") {
        return hata(res, 400, "Geçersiz stok değeri.");
      }

      urunler = urunler.filter(u => u.stokta);
    }

    if (enFazlaFiyat !== undefined) {
      if (
        enFazlaFiyat.trim() === "" ||
        !Number.isFinite(Number(enFazlaFiyat)) ||
        Number(enFazlaFiyat) < 0
      ) {
        return hata(res, 400, "Geçersiz fiyat.");
      }

      urunler = urunler.filter(
        u => u.fiyat <= Number(enFazlaFiyat)
      );
    }

    if (sirala !== undefined) {
      if (!["fiyat-artan", "fiyat-azalan"].includes(sirala)) {
        return hata(res, 400, "Geçersiz sıralama.");
      }

      urunler = [...urunler].sort((a, b) =>
        sirala === "fiyat-artan"
          ? a.fiyat - b.fiyat
          : b.fiyat - a.fiyat
      );
    }

    res.json(urunler);
  } catch (e) {
    next(e);
  }
});

// Tek ürün görüntüleme
app.get("/api/urunler/:id", async (req, res, next) => {
  try {
    const id = idKontrol(req.params.id);

    if (!id) return hata(res, 400, "Geçersiz ürün numarası.");

    const urun = (await urunleriOku()).find(u => u.id === id);

    if (!urun) return hata(res, 404, "Ürün bulunamadı.");

    res.json(urun);
  } catch (e) {
    next(e);
  }
});

// Ürün ekleme
app.post("/api/urunler", async (req, res, next) => {
  try {
    const hatalar = urunDenetle(req.body);

    if (hatalar.length) {
      return hata(res, 400, "Ürün bilgileri geçersiz.", hatalar);
    }

    const urunler = await urunleriOku();

    const id = urunler.length
      ? Math.max(...urunler.map(u => u.id)) + 1
      : 1;

    const yeniUrun = {
      id,
      ...req.body,
      ad: req.body.ad.trim(),
      aciklama: req.body.aciklama.trim()
    };

    urunler.push(yeniUrun);

    await urunleriYaz(urunler);

    res.status(201).json(yeniUrun);
  } catch (e) {
    next(e);
  }
});

// Ürün güncelleme
app.put("/api/urunler/:id", async (req, res, next) => {
  try {
    const id = idKontrol(req.params.id);

    if (!id) return hata(res, 400, "Geçersiz ürün numarası.");

    const urunler = await urunleriOku();
    const index = urunler.findIndex(u => u.id === id);

    if (index === -1) return hata(res, 404, "Ürün bulunamadı.");

    const hatalar = urunDenetle(req.body);

    if (hatalar.length) {
      return hata(res, 400, "Ürün bilgileri geçersiz.", hatalar);
    }

    urunler[index] = {
      id,
      ...req.body,
      ad: req.body.ad.trim(),
      aciklama: req.body.aciklama.trim()
    };

    await urunleriYaz(urunler);

    res.json(urunler[index]);
  } catch (e) {
    next(e);
  }
});

// Ürün silme
app.delete("/api/urunler/:id", async (req, res, next) => {
  try {
    const id = idKontrol(req.params.id);

    if (!id) return hata(res, 400, "Geçersiz ürün numarası.");

    const urunler = await urunleriOku();
    const index = urunler.findIndex(u => u.id === id);

    if (index === -1) return hata(res, 404, "Ürün bulunamadı.");

    urunler.splice(index, 1);

    await urunleriYaz(urunler);

    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

// Siparişleri listeleme
app.get("/api/siparisler", async (req, res, next) => {
  try {
    let siparisler = await siparisleriOku();

    if (req.query.durum !== undefined) {
      if (!["hazirlaniyor", "hazir", "teslim-edildi"].includes(req.query.durum)) {
        return hata(res, 400, "Geçersiz sipariş durumu.");
      }

      siparisler = siparisler.filter(
        s => s.durum === req.query.durum
      );
    }

    res.json([...siparisler].sort((a, b) => b.id - a.id));
  } catch (e) {
    next(e);
  }
});

// Tek sipariş görüntüleme
app.get("/api/siparisler/:id", async (req, res, next) => {
  try {
    const id = idKontrol(req.params.id);

    if (!id) return hata(res, 400, "Geçersiz sipariş numarası.");

    const siparis = (await siparisleriOku()).find(s => s.id === id);

    if (!siparis) return hata(res, 404, "Sipariş bulunamadı.");

    res.json(siparis);
  } catch (e) {
    next(e);
  }
});

// Sipariş oluşturma
app.post("/api/siparisler", async (req, res, next) => {
  try {
    const urunler = await urunleriOku();
    const hatalar = siparisDenetle(req.body, urunler);

    if (hatalar.length) {
      return hata(res, 400, "Sipariş bilgileri geçersiz.", hatalar);
    }

    const kalemler = req.body.kalemler.map(k => {
      const urun = urunler.find(u => u.id === k.urunId);

      return {
        urunId: urun.id,
        ad: urun.ad,
        birimFiyat: urun.fiyat,
        adet: k.adet,
        araToplam: urun.fiyat * k.adet
      };
    });

    const siparisler = await siparisleriOku();

    const id = siparisler.length
      ? Math.max(...siparisler.map(s => s.id)) + 1
      : 1;

    const yeniSiparis = {
      id,
      masaNo: req.body.masaNo,
      kalemler,
      toplam: kalemler.reduce((s, k) => s + k.araToplam, 0),
      durum: "hazirlaniyor",
      olusturmaTarihi: new Date().toISOString()
    };

    siparisler.push(yeniSiparis);

    await siparisleriYaz(siparisler);

    res.status(201).json(yeniSiparis);
  } catch (e) {
    next(e);
  }
});

// Sipariş durumunu güncelleme
app.put("/api/siparisler/:id", async (req, res, next) => {
  try {
    const id = idKontrol(req.params.id);

    if (!id) return hata(res, 400, "Geçersiz sipariş numarası.");

    const siparisler = await siparisleriOku();
    const siparis = siparisler.find(s => s.id === id);

    if (!siparis) return hata(res, 404, "Sipariş bulunamadı.");

    const sonrakiDurum = {
      hazirlaniyor: "hazir",
      hazir: "teslim-edildi"
    };

    if (
      !req.body ||
      req.body.durum !== sonrakiDurum[siparis.durum]
    ) {
      return hata(res, 400, "Sipariş durumu geçersiz.");
    }

    siparis.durum = req.body.durum;

    await siparisleriYaz(siparisler);

    res.json(siparis);
  } catch (e) {
    next(e);
  }
});

// Sipariş iptali
app.delete("/api/siparisler/:id", async (req, res, next) => {
  try {
    const id = idKontrol(req.params.id);

    if (!id) return hata(res, 400, "Geçersiz sipariş numarası.");

    const siparisler = await siparisleriOku();
    const index = siparisler.findIndex(s => s.id === id);

    if (index === -1) return hata(res, 404, "Sipariş bulunamadı.");

    if (siparisler[index].durum !== "hazirlaniyor") {
      return hata(res, 400, "Bu sipariş artık iptal edilemez.");
    }

    siparisler.splice(index, 1);

    await siparisleriYaz(siparisler);

    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

// Bulunamayan adresler
app.use((req, res) => {
  hata(res, 404, "Adres bulunamadı.");
});

// Genel hata yönetimi
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return hata(res, 400, "Geçersiz JSON.");
  }

  console.error(err);

  hata(res, 500, "Sunucu hatası.");
});

app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor.`);
});
