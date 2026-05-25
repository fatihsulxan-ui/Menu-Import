# AL-RISALA Restoran Menüsü

Çok dilli dijital restoran menüsü — QR kod ile müşteri erişimi, garson paneli ve yönetici paneli.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — API sunucusunu çalıştır (port 8080)
- `pnpm --filter @workspace/restoran-menu run dev` — Frontend'i çalıştır (port 24236)
- `pnpm run typecheck` — Tüm paketleri tip kontrol et
- `pnpm run build` — Tüm paketleri derle

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Wouter (routing) + Framer Motion
- API: Express 5 (in-memory store — kalıcı DB yok, sunucu yeniden başlatınca veriler sıfırlanır)
- Stil: Tailwind CSS v4 + Playfair Display + DM Sans
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/restoran-menu/` — React frontend (müşteri menüsü, garson, admin sayfaları)
- `artifacts/restoran-menu/public/images/` — Yemek görselleri
- `artifacts/restoran-menu/src/pages/menu.tsx` — Müşteri menü sayfası (QR korumalı)
- `artifacts/restoran-menu/src/pages/waiter.tsx` — Garson paneli (PIN: 1234)
- `artifacts/restoran-menu/src/pages/admin.tsx` — Admin paneli (PIN: 9999)
- `artifacts/restoran-menu/src/lib/initial-data.ts` — Başlangıç menü verileri
- `artifacts/api-server/src/lib/store.ts` — In-memory veri deposu
- `artifacts/api-server/src/routes/index.ts` — Tüm API rotaları

## Architecture decisions

- **In-memory store**: Veritabanı yok; tüm veri sunucu belleğinde tutulur. Sunucu yeniden başlatılınca sıfırlanır.
- **QR kapısı**: Müşteri menüsüne `?qr=true` parametresi veya aktif sessionStorage ile girilebilir.
- **4 dil**: Türkçe (`tr`), İngilizce (`en`), Afaan Oromoo (`or`), Amharca (`am`)
- **PIN tabanlı auth**: Admin → 9999, Garson → 1234; gerçek JWT değil, base64 token.
- **Ürün görselleri**: `/images/*.png` olarak statik sunulur.

## Product

- **Müşteri**: `/masa/:tableId?qr=true` → QR ile giriş, dil seçimi, kategori filtreleme, garson çağırma
- **Garson**: `/garson` → Aktif siparişler + çağrılar (5sn'de bir yenilenir)
- **Admin**: `/admin` → Menü/kategori/masa CRUD, QR kod üretimi, dashboard

## User preferences

_Henüz belirtilmedi._

## Gotchas

- Sunucu yeniden başlatılınca tüm siparişler ve çağrılar sıfırlanır (in-memory).
- Admin rotaları `authMiddleware(["admin"])` gerektirir; Bearer token gönderilmeli.
- `?qr=true` parametresi sessionStorage'a yazılır; aynı masa için tekrar QR okutmaya gerek kalmaz.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
