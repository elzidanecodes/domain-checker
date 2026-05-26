# Domain Checker — Laravel Inertia + React

Aplikasi pencarian domain mirip Jagoan Hosting, dibangun dengan **Laravel 11 + Inertia.js + React + Tailwind CSS**.

---

## Arsitektur

```
Browser → [React/Inertia Frontend]
              ↓
         [Laravel Backend]
              ↓
    ┌─────────┴──────────┐
    │                    │
GET /api/domain/config   POST /api/domain/check
(baca JSON file)         (proxy ke WHOIS API)
```

---

## Cara Setup

### Prerequisite
- PHP 8.2+
- Composer
- Node.js 18+
- npm

### Option A: Pakai Setup Script (Recommended)

```bash
# Taruh semua file dari folder ini di satu directory
chmod +x setup.sh
bash setup.sh

cd domain-checker
cp .env.example .env
php artisan key:generate

# Terminal 1
npm run dev

# Terminal 2
php artisan serve

# Buka http://localhost:8000
```

### Option B: Manual Setup

```bash
# 1. Create Laravel project
composer create-project laravel/laravel domain-checker
cd domain-checker

# 2. Install dependencies
composer require inertiajs/inertia-laravel
npm install @inertiajs/react react react-dom
npm install -D @vitejs/plugin-react tailwindcss @tailwindcss/vite

# 3. Copy files sesuai struktur di bawah

# 4. Setup middleware
php artisan inertia:middleware

# 5. Jalankan
cp .env.example .env
php artisan key:generate
npm run dev          # terminal 1
php artisan serve    # terminal 2
```

---

## File Structure

```
domain-checker/
├── app/Http/Controllers/
│   ├── DomainConfigController.php   ← Serve config JSON
│   └── DomainWhoisController.php    ← Proxy WHOIS API
├── bootstrap/
│   └── app.php                      ← Register Inertia middleware
├── routes/
│   ├── api.php                      ← API endpoints
│   └── web.php                      ← Inertia page route
├── storage/app/
│   └── domain_config.json           ← Domain extensions data
├── resources/
│   ├── js/
│   │   ├── app.jsx                  ← Inertia entry point
│   │   ├── bootstrap.js
│   │   ├── Layouts/
│   │   │   └── AppLayout.jsx        ← Navbar + layout
│   │   ├── Pages/
│   │   │   └── DomainSearch.jsx     ← Main page (search logic)
│   │   └── Components/
│   │       ├── SearchBar.jsx        ← Input + button
│   │       ├── DomainResultCard.jsx ← Single result row
│   │       └── DomainResultList.jsx ← List with pagination
│   ├── css/
│   │   └── app.css                  ← Tailwind import
│   └── views/
│       └── app.blade.php            ← Inertia root template
└── vite.config.js                   ← Vite + React + Tailwind
```

---

## API Endpoints

| Method | Endpoint             | Deskripsi                     |
|--------|----------------------|-------------------------------|
| GET    | /api/domain/config   | Return domain config JSON     |
| POST   | /api/domain/check    | Proxy WHOIS check domain      |

### POST /api/domain/check
```json
{
  "domain": "example.com"
}
```

---

## Flow Pencarian Domain

1. User input domain (misal: `jagoanhosting.com`)
2. Frontend parse → keyword: `jagoanhosting`, extension: `com`
3. Fetch config → ambil semua extensions
4. Generate list: keyword + setiap extension
5. Spotlight extensions diprioritaskan (`.id`, `.com`, `.co.id`, `.my.id`, `.biz.id`, `.sch.id`, `.net`)
6. Cek availability secara async via WHOIS proxy API
7. Tampilkan status real-time per domain:
   - ✅ Available → harga + tombol keranjang
   - ❌ Not Available → "Domain tidak tersedia"
   - ⏳ Loading → spinner
   - ⚠️ Error → tombol "Cek Ulang"
8. Pagination: tampilkan 15 domain pertama, sisanya bisa di-expand
