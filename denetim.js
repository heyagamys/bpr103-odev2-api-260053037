
export const KATEGORILER = [
  "kahve",
  "soguk-icecek",
  "tatli",
  "atistirmalik"
];

export function urunDenetle(govde = {}) {
  const hatalar = [];
  govde = govde ?? {};

  if (
    typeof govde.ad !== "string" ||
    govde.ad.trim().length < 2 ||
    govde.ad.trim().length > 40
  ) {
    hatalar.push("Ürün adı 2 ile 40 karakter arasında olmalı.");
  }

  if (!KATEGORILER.includes(govde.kategori)) {
    hatalar.push("Geçerli bir kategori seçilmeli.");
  }

  if (
    !Number.isInteger(govde.fiyat) ||
    govde.fiyat < 1 ||
    govde.fiyat > 2000
  ) {
    hatalar.push("Fiyat 1 ile 2000 arasında olmalı.");
  }

  if (
    typeof govde.aciklama !== "string" ||
    govde.aciklama.trim().length > 200
  ) {
    hatalar.push("Açıklama en fazla 200 karakter olmalı.");
  }

  if (typeof govde.vejetaryen !== "boolean") {
    hatalar.push("Vejetaryen bilgisi doğru veya yanlış olmalı.");
  }

  if (typeof govde.stokta !== "boolean") {
    hatalar.push("Stok bilgisi doğru veya yanlış olmalı.");
  }

  return hatalar;
}

export function siparisDenetle(govde = {}, urunler = []) {
  const hatalar = [];

  if (!govde || typeof govde !== "object" || Array.isArray(govde)) {
    return ["Sipariş bilgileri geçersiz."];
  }

  if (
    !Number.isInteger(govde.masaNo) ||
    govde.masaNo < 1 ||
    govde.masaNo > 30
  ) {
    hatalar.push("Masa numarası 1 ile 30 arasında olmalı.");
  }

  if (!Array.isArray(govde.kalemler) || govde.kalemler.length === 0) {
    return [...hatalar, "Siparişte en az bir ürün bulunmalı."];
  }

  const gorulen = new Set();

  govde.kalemler.forEach((kalem, i) => {
    const sira = i + 1;

    if (!kalem || typeof kalem !== "object" || Array.isArray(kalem)) {
      hatalar.push(`${sira}. kalem: Geçersiz ürün bilgisi.`);
      return;
    }

    if (!Number.isInteger(kalem.urunId)) {
      hatalar.push(`${sira}. kalem: Ürün numarası geçersiz.`);
      return;
    }

    const urun = urunler.find(u => u.id === kalem.urunId);

    if (!urun) {
      hatalar.push(`${sira}. kalem: Ürün bulunamadı.`);
    } else if (!urun.stokta) {
      hatalar.push(`${sira}. kalem: Bu ürün şu an stokta yok.`);
    }

    if (
      !Number.isInteger(kalem.adet) ||
      kalem.adet < 1 ||
      kalem.adet > 10
    ) {
      hatalar.push(`${sira}. kalem: Adet 1 ile 10 arasında olmalı.`);
    }

    if (gorulen.has(kalem.urunId)) {
      hatalar.push(`${sira}. kalem: Aynı ürün iki kez eklenemez.`);
    }

    gorulen.add(kalem.urunId);
  });

  return hatalar;
}
