const path = require('path');
const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    notes TEXT NOT NULL,
    weight TEXT NOT NULL,
    price INTEGER NOT NULL,
    image_url TEXT NOT NULL DEFAULT '',
    origin TEXT NOT NULL DEFAULT 'Yüksek Rakım Hasat',
    brew_method TEXT NOT NULL DEFAULT 'Filtre / Espresso',
    body_level TEXT NOT NULL DEFAULT 'Dengeli Gövde',
    description TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_name TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    blend_type TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Yeni',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// Eski veritabani varsa eksik sutunlari guvenli sekilde ekle
const productCols = db.prepare('PRAGMA table_info(products)').all().map((c) => c.name);
const extraProductCols = [
  { name: 'origin', def: "TEXT NOT NULL DEFAULT 'Yüksek Rakım Hasat'" },
  { name: 'brew_method', def: "TEXT NOT NULL DEFAULT 'Filtre / Espresso'" },
  { name: 'body_level', def: "TEXT NOT NULL DEFAULT 'Dengeli Gövde'" },
  { name: 'description', def: "TEXT NOT NULL DEFAULT ''" }
];
for (const col of extraProductCols) {
  if (!productCols.includes(col.name)) {
    db.exec(`ALTER TABLE products ADD COLUMN ${col.name} ${col.def}`);
  }
}

const inquiryCols = db.prepare('PRAGMA table_info(inquiries)').all().map((c) => c.name);
if (!inquiryCols.includes('status')) {
  db.exec(`ALTER TABLE inquiries ADD COLUMN status TEXT NOT NULL DEFAULT 'Yeni'`);
}

const count = db.prepare('SELECT COUNT(*) AS total FROM products').get().total;
if (count === 0) {
  const insertProduct = db.prepare(`
    INSERT INTO products (name, category, notes, weight, price, image_url, origin, brew_method, body_level, description)
    VALUES (@name, @category, @notes, @weight, @price, @image_url, @origin, @brew_method, @body_level, @description)
  `);

  const seedProducts = [
    {
      name: 'Kara Kavrum Espresso',
      category: 'kahve',
      notes: 'Bitter çikolata, kavrulmuş fındık, yoğun gövde',
      weight: '250g',
      price: 340,
      image_url: '',
      origin: 'Brezilya & Kolombiya Seçkisi • 1450m',
      brew_method: 'Espresso / Moka Pot • 92°C',
      body_level: 'Dolgun Gövde • Düşük Asidite',
      description: 'Sütlü ve sade espresso çekimlerinde kalıcı krema ve bitter kakao bitişi sunan orta-koyu profilli imza harman.'
    },
    {
      name: 'Kök Toprağı Filtre',
      category: 'kahve',
      notes: 'Karamel, kırmızı meyve, dengeli asidite',
      weight: '250g',
      price: 360,
      image_url: '',
      origin: 'Etiyopya Yıkanmış Lot • 1850m',
      brew_method: 'V60 / Chemex • 93°C (2:45 dk)',
      body_level: 'İpeksi Gövde • Parlak Asidite',
      description: 'Şekerlenme dengesi yüksek, soğudukça kırmızı meyve ve karamel katmanları belirginleşen filtre kahve.'
    },
    {
      name: 'Dağ Kekiği & Ihlamur',
      category: 'cay',
      notes: 'Çiçeksi, ferahlatıcı, yumuşak içim',
      weight: '100g',
      price: 220,
      image_url: '',
      origin: 'Yüksek Yayla Hasadı • Türkiye',
      brew_method: '90°C Su • 5-6 dk Demleme',
      body_level: 'Hafif & Aromatik • Kafeinsiz',
      description: 'Gümüşlü ıhlamur çiçekleri ve yabani kekik yapraklarının doğal dengesiyle hazırlanan gün boyu içimli harman.'
    },
    {
      name: 'İsli Tarçın Harman',
      category: 'cay',
      notes: 'Baharatlı, sıcak bitiş, akşam harmanı',
      weight: '100g',
      price: 240,
      image_url: '',
      origin: 'Botanik Kök & Kabuk Seçkisi',
      brew_method: '95°C Su • 6-7 dk Demleme',
      body_level: 'Yoğun Aroma • Kafeinsiz',
      description: 'Kabuk tarçın, kurutulmuş portakal kabuğu ve hafif karanfil dokunuşuyla serin akşamlar için hazırlanan özel karışım.'
    }
  ];

  const insertMany = db.transaction((items) => {
    for (const item of items) insertProduct.run(item);
  });
  insertMany(seedProducts);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Okuma (GET) uçları açık
app.get('/api/products', (req, res) => {
  const { category } = req.query;
  if (category && category !== 'hepsi') {
    const rows = db.prepare('SELECT * FROM products WHERE category = ? ORDER BY id DESC').all(category);
    return res.json(rows);
  }
  const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all();
  res.json(rows);
});

app.get('/api/products/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Ürün bulunamadı.' });
  res.json(row);
});

app.get('/api/inquiries', (req, res) => {
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all();
  res.json(rows);
});

// ============================================================================
// DEMO KORUMASI: Yazma / Güncelleme / Silme uçları // ile yorum satırındadır.
// Kodu indirip kendi ortamınızda aktif etmek için ilgili // satırları açın.
// ============================================================================

// app.post('/api/products', (req, res) => {
//   const { name, category, notes, weight, price, image_url, origin, brew_method, body_level, description } = req.body;
//   if (!name || !category || !notes || !weight || Number.isNaN(Number(price)) || Number(price) <= 0) {
//     return res.status(400).json({ error: 'Eksik veya geçersiz ürün bilgisi.' });
//   }
//   const info = db.prepare(`
//     INSERT INTO products (name, category, notes, weight, price, image_url, origin, brew_method, body_level, description)
//     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//   `).run(
//     String(name).trim(), String(category).trim(), String(notes).trim(), String(weight).trim(),
//     Math.round(Number(price)), String(image_url || '').trim(),
//     String(origin || 'Yüksek Rakım Hasat').trim(), String(brew_method || 'Filtre / Demleme').trim(),
//     String(body_level || 'Dengeli Profil').trim(), String(description || '').trim()
//   );
//   const created = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
//   res.status(201).json(created);
// });

// app.put('/api/products/:id', (req, res) => {
//   const id = Number(req.params.id);
//   const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
//   if (!existing) return res.status(404).json({ error: 'Güncellenecek ürün bulunamadı.' });
//   const { name, category, notes, weight, price, image_url, origin, brew_method, body_level, description } = req.body;
//   if (!name || !category || !notes || !weight || Number.isNaN(Number(price)) || Number(price) <= 0) {
//     return res.status(400).json({ error: 'Eksik veya geçersiz ürün bilgisi.' });
//   }
//   db.prepare(`
//     UPDATE products
//     SET name = ?, category = ?, notes = ?, weight = ?, price = ?, image_url = ?,
//         origin = ?, brew_method = ?, body_level = ?, description = ?
//     WHERE id = ?
//   `).run(
//     String(name).trim(), String(category).trim(), String(notes).trim(), String(weight).trim(),
//     Math.round(Number(price)), String(image_url || '').trim(),
//     String(origin || existing.origin || 'Yüksek Rakım Hasat').trim(),
//     String(brew_method || existing.brew_method || 'Filtre / Demleme').trim(),
//     String(body_level || existing.body_level || 'Dengeli Profil').trim(),
//     String(description ?? existing.description ?? '').trim(), id
//   );
//   const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
//   res.json(updated);
// });

// app.delete('/api/products/:id', (req, res) => {
//   const id = Number(req.params.id);
//   const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
//   if (info.changes === 0) return res.status(404).json({ error: 'Silinecek ürün bulunamadı.' });
//   res.json({ deleted: true, id });
// });

// app.post('/api/inquiries', (req, res) => {
//   const { business_name, contact_email, blend_type, message } = req.body;
//   if (!business_name || !contact_email || !blend_type || !message) {
//     return res.status(400).json({ error: 'Lütfen tüm alanları doldurun.' });
//   }
//   const info = db.prepare(`
//     INSERT INTO inquiries (business_name, contact_email, blend_type, message, status)
//     VALUES (?, ?, ?, ?, 'Yeni')
//   `).run(String(business_name).trim(), String(contact_email).trim(), String(blend_type).trim(), String(message).trim());
//   res.status(201).json({ id: info.lastInsertRowid, ok: true });
// });

// app.patch('/api/inquiries/:id', (req, res) => {
//   const id = Number(req.params.id);
//   const { status } = req.body;
//   const allowed = ['Yeni', 'Numune Gönderildi', 'Görüşülüyor', 'Tamamlandı'];
//   if (!allowed.includes(status)) return res.status(400).json({ error: 'Geçersiz durum değeri.' });
//   const info = db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, id);
//   if (info.changes === 0) return res.status(404).json({ error: 'Talep bulunamadı.' });
//   const updated = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
//   res.json(updated);
// });

// app.delete('/api/inquiries/:id', (req, res) => {
//   const id = Number(req.params.id);
//   const info = db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
//   if (info.changes === 0) return res.status(404).json({ error: 'Silinecek talep bulunamadı.' });
//   res.json({ deleted: true, id });
// });

// Kapalı kalan yazma/güncelleme/silme isteklerini reddet
app.all('/api/*', (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  return res.status(403).json({
    error: 'Demo modu: Veri ekleme, güncelleme ve silme işlemleri kapalıdır.'
  });
});

app.listen(PORT, () => {
  console.log(`KARA & KÖK sunucusu çalışıyor: http://localhost:${PORT}`);
});