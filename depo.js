import { readFile, writeFile } from "node:fs/promises";

const urunDosyasi = new URL("./urunler.json", import.meta.url);
const siparisDosyasi = new URL("./siparisler.json", import.meta.url);

export async function urunleriOku() {
  return JSON.parse(await readFile(urunDosyasi, "utf8"));
}

export async function urunleriYaz(urunler) {
  await writeFile(urunDosyasi, JSON.stringify(urunler, null, 2));
}

export async function siparisleriOku() {
  return JSON.parse(await readFile(siparisDosyasi, "utf8"));
}

export async function siparisleriYaz(siparisler) {
  await writeFile(siparisDosyasi, JSON.stringify(siparisler, null, 2));
}
