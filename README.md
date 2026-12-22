BPR 103 Ödev 2 – Kafe Sipariş Sistemi API

Öğrenci Bilgileri

- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: Halil İbrahim Bozacı
- Öğrenci No: 260053037
- Program: Bilgisayar Programcılığı
- GitHub Kullanıcı Adı: heyagamys
- GitHub Repo Linki: https://github.com/heyagamys/bpr103-odev2-api-260053037

Proje Hakkında

Marea Beach Café sipariş sistemi için geliştirilen REST API uygulamasıdır. Ürün ve sipariş işlemlerini gerçekleştirir. Ön yüz uygulaması bu API üzerinden veri alışverişi yapar.

Yayın Bilgileri

- API Adresi: https://bpr103-odev2-api-260053037.onrender.com
- Web Adresi: https://heyagamys.github.io/bpr103-odev2-web-260053037/

Kullanılan Teknolojiler

- Node.js
- Express.js
- JavaScript (ES Modules)
- REST API
- CORS
- Render

Kurulum

Projeyi indirdikten sonra terminalde şu komutları çalıştırın:

npm install
npm run dev

Sunucuyu normal şekilde başlatmak için:

npm start

API Uç Noktaları

Metot| Adres| Açıklama
GET| "/"| API ana sayfası
GET| "/api/urunler"| Ürünleri listeler
GET| "/api/urunler/:id"| Tek ürün getirir
POST| "/api/urunler"| Ürün ekler
PUT| "/api/urunler/:id"| Ürün günceller
DELETE| "/api/urunler/:id"| Ürün siler
GET| "/api/urunler/istatistik"| Ürün istatistiklerini getirir
GET| "/api/siparisler"| Siparişleri listeler
GET| "/api/siparisler/:id"| Tek sipariş getirir
POST| "/api/siparisler"| Sipariş oluşturur
PUT| "/api/siparisler/:id"| Sipariş durumunu günceller
DELETE| "/api/siparisler/:id"| Siparişi iptal eder

Örnek İstekler

Ürünleri listeleme:

fetch("https://bpr103-odev2-api-260053037.onrender.com/api/urunler")
  .then(cevap => cevap.json())
  .then(veri => console.log(veri));

Siparişleri listeleme:

fetch("https://bpr103-odev2-api-260053037.onrender.com/api/siparisler")
  .then(cevap => cevap.json())
  .then(veri => console.log(veri));

Hata Yanıtları

API, hatalı isteklerde uygun HTTP durum kodlarıyla hata yanıtları döndürür.

- 400: Geçersiz veya eksik veri.
- 404: İstenen kayıt veya adres bulunamadı.
- 500: Sunucu hatası.

Ön Yüz Bağlantısı

API, GitHub Pages üzerinde yayınlanan Marea Beach Café web uygulaması tarafından kullanılmaktadır.

Yapay Zekâ Kullanımı

Proje geliştirme sürecinde yapay zekâdan kodlama, hata ayıklama ve teknik konuları anlama konusunda destek alınmıştır. Kodlar proje üzerinde test edilmiştir.
