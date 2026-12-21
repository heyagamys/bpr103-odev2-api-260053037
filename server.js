import express from "express";
import cors from "cors";
import { urunleriOku } from "./depo.js";
import { KATEGORILER } from "./denetim.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    "https://heyagamys.github.io",
    "http://localhost:5173"
  ]
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    ad: "Marea Beach Café API",
    yollar: ["GET /api/urunler"]
  });
});

app.get("/api/urunler", async (req, res, next) => {
  try {
    let urunler = await urunleriOku();

    const {
      kategori, ara, vejetaryen,
      stokta, enFazlaFiyat, sirala
    } = req.query;

    if (kategori !== undefined) {
      if (!KATEGORILER.includes(kategori)) {
        return res.status(400).json({
          hata: "Geçersiz kategori."
        });
      }
      urunler = urunler.filter(u => u.kategori === kategori);
    }

    if (ara !== undefined) {
      if (typeof ara !== "string") {
        return res.status(400).json({
          hata: "Geçersiz arama."
        });
      }

      const kelime = ara.toLocaleLowerCase("tr");

      urunler = urunler.filter(u =>
        u.ad.toLocaleLowerCase("tr").includes(kelime) ||
        u.aciklama.toLocaleLowerCase("tr").includes(kelime)
      );
    }

    if (vejetaryen !== undefined) {
      if (vejetaryen !== "true") {
        return res.status(400).json({
          hata: "Geçersiz vejetaryen değeri."
        });
      }
      urunler = urunler.filter(u => u.vejetaryen);
    }

    if (stokta !== undefined) {
      if (stokta !== "true") {
        return res.status(400).json({
          hata: "Geçersiz stok değeri."
        });
      }
      urunler = urunler.filter(u => u.stokta);
    }

    if (enFazlaFiyat !== undefined) {
      if (
        typeof enFazlaFiyat !== "string" ||
        enFazlaFiyat.trim() === "" ||
        Number.isNaN(Number(enFazlaFiyat))
      ) {
        return res.status(400).json({
          hata: "Geçersiz fiyat."
        });
      }

      urunler = urunler.filter(
        u => u.fiyat <= Number(enFazlaFiyat)
      );
    }

    if (sirala !== undefined) {
      if (sirala === "fiyat-artan") {
        urunler = [...urunler].sort(
          (a, b) => a.fiyat - b.fiyat
        );
      } else if (sirala === "fiyat-azalan") {
        urunler = [...urunler].sort(
          (a, b) => b.fiyat - a.fiyat
        );
      } else {
        return res.status(400).json({
          hata: "Geçersiz sıralama."
        });
      }
    }

    res.json(urunler);
  } catch (hata) {
    next(hata);
  }
});

app.use((req, res) => {
  res.status(404).json({
    hata: "Adres bulunamadı."
  });
});

app.use((hata, req, res, next) => {
  if (hata.type === "entity.parse.failed") {
    return res.status(400).json({
      hata: "Geçersiz JSON."
    });
  }

  console.error(hata);

  res.status(500).json({
    hata: "Sunucu hatası."
  });
});

app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor.`);
});
