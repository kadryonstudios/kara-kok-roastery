# KARA & KÖK — Nitelikli Kahve & Botanik Harman Atölyesi

> **Toprağın özünden fincana uzanan zanaat.**  
> Küçük partiler halinde kavrulan nitelikli kahve çekirdekleri ve doğal bitki harmanları için geliştirilmiş tam yığın (full-stack) web vitrini, etkileşimli demleme rehberi, görsel sunum satın alma simülasyonu ve SQLite destekli yönetim merkezi.

[![License: MIT](https://img.shields.io/badge/License-MIT-8C4A27.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-Express-1F1916.svg)](#teknoloji-yığını)
[![Database](https://img.shields.io/badge/Database-SQLite-4A3F35.svg)](#teknoloji-yığını)

---

## Öne Çıkan Özellikler

* **Açık & Editoryal Vitrin Tasarımı:** Sıcak krem (`#FAF7F2`), kum taşı (`#F3EDE4`) ve espresso (`#1F1916`) paleti; **Fraunces** başlık ve **Plus Jakarta Sans** gövde tipografisiyle tam ekran açılış bölümü, kavurma felsefesi alanı ve galeri.
* **Dinamik Katalog & Ayrıntı Penceresi:** `better-sqlite3` üzerinden beslenen ürün listesi, kategori filtreleme (`Tümü`, `Nitelikli Kahve`, `Bitki & Çay`), köken/demleme/profil bilgileri ve ürün detay modalı.
* **İnteraktif Demleme & Öğütüm Rehberi:** V60, Espresso, French Press ve Bitki Çayı reçeteleri için gramaja göre otomatik su miktarı, sıcaklık, demleme süresi ve öğütüm önerisi.
* **Görsel Sunum Satın Alma Ekranı:** 2 ödeme seçeneğinden birini (`Kart ile Ödeme` / `Kapıda Ödeme`) rastgele belirleyen, yazmaya kapalı (`readonly` / `disabled`) kart ve teslimat adresi üreten, kart numarasında yalnızca ilk 4 ve son 4 haneyi gösteren (`XXXX XXXX XXXX` maskeli) ve tek tıkla kopyalanabilir **Demo Sipariş Fişi** sunan sunum ekranı.
* **Kurumsal / Özel Harman Formu & Yönetim Paneli (`/admin.html`):** Gelen B2B/özel harman taleplerini kaydetme; yönetim panelinde ürün ekleme, düzenleme, silme, arama/filtreleme ve talep durumu güncelleme işlemleri.

---

## Teknoloji Yığını

* **Sunucu:** Node.js, Express
* **Veritabanı:** SQLite (`better-sqlite3`)
* **Ön Yüz:** HTML5, Tailwind CSS, Vanilla JavaScript
* **Tipografi:** Fraunces & Plus Jakarta Sans

---

## Kurulum ve Çalıştırma

1. Depoyu klonla ve dizine gir:
   ```bash
   git clone [https://github.com/kadryonstudios/kara-kok-roastery.git](https://github.com/kadryonstudios/kara-kok-roastery.git)
   cd kara-kok-roastery
