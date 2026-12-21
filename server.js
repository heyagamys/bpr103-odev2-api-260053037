import express from "express";
import cors from "cors";
import { urunleriOku } from "./depo.js";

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
    yollar: [
      "GET /api/urunler"
    ]
  });
});

app.get("/api/urunler", async (req, res, next) => {
  try {
    const urunler = await urunleriOku();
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
