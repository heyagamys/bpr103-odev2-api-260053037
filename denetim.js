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
    hatalar.push("Fiyat 1 ile 2000 arasında bir tam sayı olmalı.");
  }

  if (
    typeof govde.aciklama !== "string" ||
    govde.aciklama.length > 200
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
