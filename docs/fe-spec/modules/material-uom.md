# FE Spec Modul: UoM & Material (`uom`, `material`)

> **Referensi PRD BE:** [material-uom.md](../../../../flex-be/docs/prd/modules/material-uom.md)
> **Status:** Spec Siap (Belum Diimplementasikan)

---

## 1. Struktur Route & Halaman (Settings Level 2)

Semua halaman berada langsung di bawah `/settings/*` (hierarki dangkal, 1 klik dari Settings Hub) dengan breadcrumb `Pengaturan / <Nama Menu>`:

| Route                  | Fokus Halaman                                                                                                                                    | Modul BE   |
| :--------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------- | :--------- |
| `/settings/uom`        | Kamus satuan global (`name`, `description`, `status`)                                                                                            | `uom`      |
| `/settings/categories` | Hierarki kategori bahan (`parent_id`, `name`, `description`, `status`)                                                                           | `material` |
| `/settings/brands`     | Daftar merek/pabrikan (`name`, `description`, `status`)                                                                                          | `material` |
| `/settings/materials`  | Katalog Material 2 lapis: tab **Varian SKU** (`materials`) & **Produk Induk** (`products`), termasuk spesifikasi teknis dan konversi UoM per SKU | `material` |

---

## 2. Breakdown Layar & Interaksi

### 2.1. Satuan (UoM) (`/settings/uom`)

- **Tabel**: Nama Satuan, Deskripsi, Status (`ACTIVE`/`INACTIVE`), Aksi.
- **Filter**: Search + Filter Status.
- **Form Modal (Create/Edit)**: `name` (label `"Nama"`, wajib), `description` (opsional).
- **Aksi Baris**: Edit, Toggle Status (`PATCH /uoms/:id/status`), Hapus dengan dialog konfirmasi (`DELETE /uoms/:id`).

### 2.2. Kategori (`/settings/categories`)

- **Tabel**: Nama Kategori, Induk Kategori (`parent_id`), Deskripsi, Status, Aksi.
- **Filter**: Search + Filter Status + Filter Parent.
- **Form Modal (Create/Edit)**: `name` (label `"Nama"`, wajib), `parent_id` (Combobox dari `/categories/lookup` dengan info tooltip), `description` (opsional).
- **Aksi Baris**: Edit, Toggle Status, Hapus dengan konfirmasi.

### 2.3. Merek / Brand (`/settings/brands`)

- **Tabel**: Nama Merek, Deskripsi, Status, Aksi.
- **Filter**: Search + Filter Status.
- **Form Modal (Create/Edit)**: `name` (label `"Nama"`, wajib), `description` (opsional).
- **Aksi Baris**: Edit, Toggle Status, Hapus dengan konfirmasi.

### 2.4. Katalog Material (`/settings/materials`)

Mengakomodasi arsitektur 2 lapis (**Produk Induk** `products` + **Varian SKU** `materials`) dalam 1 halaman dengan breadcrumb `Pengaturan / Katalog Material` dan 2 tab:

> **Prinsip Operasional:** Item yang masuk ke stok gudang, keranjang Pembelian (PO), dan keranjang Penjualan (SO) adalah **Varian SKU (`materials`)**, bukan Produk Induk (`products`).

#### A. Tab 1: Item Material (`materials`) — _Default Tab_

- **Tabel** (TanStack Table, manual pagination):
  - Kolom: `SKU`, `Produk & Varian`, `Kategori / Brand`, `Satuan` (`base_uom`), `Harga Jual Dasar` (`Rp`, `tabular-nums`), `Stok Min`, `Status` (`ACTIVE`/`INACTIVE`), `Aksi`.
- **Filter & Pencarian**:
  - Search (`sku`, nama produk, atau `variant_name`).
  - Filter `category_id` (Combobox `/categories/lookup`).
  - Filter `brand_id` (Combobox `/brands/lookup`).
  - Filter `status` (`Semua`, `ACTIVE`, `INACTIVE`).
- **Aksi Utama & Baris**:
  - Tombol `Tambah Varian`: membuka form tambah item material untuk Grup Produk yang sudah ada (`product_id` dipilih dari `/products/lookup`).
  - Aksi baris: **Edit / Kelola Konversi**, **Toggle Status** (`PATCH /materials/:id/status`), **Hapus** dengan dialog konfirmasi (`DELETE /materials/:id`).
- **Form Tambah / Edit Item Material (Modal Bertab)**:
  1. **Info Utama**:
     - `product_id` (wajib, Combobox `/products/lookup`; _disabled_ saat mode Edit).
     - `sku` (wajib, unik; tersedia helper auto-suggest opsional dari nama produk + nama varian yang tetap bisa diedit).
     - `variant_name` (wajib, misal `"3.2m × 70m Glossy"` atau `"Cyan 1000 ml"`).
     - `base_uom_id` (wajib, Combobox `/uoms/lookup`; **dikunci/disabled** jika item sudah memiliki stok atau riwayat transaksi).
     - `base_sell_price` (wajib, angka `>= 0` dalam `IDR`).
     - `min_stock` (wajib, angka `>= 0` dalam `base_uom`).
  2. **Konversi Satuan (`PUT /materials/:id/conversions`)**:
     - **Aturan SKU Multi-Satuan**: 1 Varian hanya memiliki **1 SKU** (mengikuti `sku` varian dasarnya). Satuan pendukung/konversi tidak memiliki SKU terpisah; di keranjang PO/SO transaksi memilih pasangan `(SKU/material_id, uom_id)`, lalu sistem mengalikan `qty × conversion_factor` untuk memotong/menambah stok gudang dalam `base_uom`.
     - Daftar card untuk satuan alternatif selain `base_uom` (disarankan memilih satuan terkecil sebagai `base_uom` agar `conversion_factor` tetap bulat):
       - `uom_id` (Combobox `/uoms/lookup`; tidak boleh sama dengan `base_uom_id` dan tidak boleh duplikat dalam 1 SKU).
       - `conversion_factor` (wajib `> 0`, artinya `1 <uom> = X <base_uom>`).
       - `sell_price` (opsional; jika kosong, harga di keranjang otomatis mengikuti `conversion_factor × base_sell_price`).
       - `is_default_purchase` & `is_default_sales` (tetap ada di kontrak DTO sebagai `false` default; switch UI ditunda sampai ada kebutuhan/request klien).

> **Catatan Fase 2:** `material_type` (`ROLL`/`SHEET`/`INK`/`CONSUMABLE`) dan form spesifikasi teknis dinamis ditunda ke Fase 2 saat fitur slitting/meteran dan batch tinta mulai diaktifkan.

#### B. Tab 2: Grup Produk (`products`)

- **Tabel** (TanStack Table, manual pagination):
  - Kolom: `Produk` (Nama Produk + deskripsi ringkas `Kategori · Brand`), `Item`, `Status`, `Aksi`.
- **Filter & Pencarian**:
  - Search (`name`), plus Popover Filter (`status`, `category_id`, `brand_id`).
- **Form Buat Grup Produk + Item Awal (`POST /products`)**:
  - Data Grup Produk: `name`, `category_id` (`/categories/lookup`), `brand_id` (`/brands/lookup`), `description` (opsional).
  - Baris Item Awal (minimal 1 baris, bisa tambah/hapus baris dinamis): `sku`, `variant_name`, `base_uom_id`, `base_sell_price`, `min_stock`.
- **Detail Produk (`GET /products/:id`)**:
  - Menampilkan ringkasan Produk Induk dan daftar Varian SKU miliknya.
  - Menyediakan tombol cepat **Tambah Varian** (`POST /materials`) dengan `product_id` yang sudah terisi otomatis.
- **Aksi Baris**: Detail, Edit Produk (`PUT /products/:id`), Toggle Status (`PATCH /products/:id/status`), Hapus dengan dialog konfirmasi (`DELETE /products/:id`).

#### C. States & Validasi UI

- Setiap tabel dan detail view wajib menangani `loading` (`Skeleton`), `empty` (`EmptyState`), dan `error` state dengan tombol coba lagi.
- Tombol submit menggunakan `isLoading` dan disabled selama request berjalan.
- Validasi form menggunakan `sveltekit-superforms` + Zod v4 (`SPA` mode), dan seluruh response API divalidasi via `parseApiResponse`.

---

## 3. Kontrol RBAC & Visibilitas Data

- Tombol `Tambah`, `Edit`, `Ubah Status`, dan `Hapus` mengikuti permission masing-masing (`uom.*` dan `material.*`).
- Master material tidak menyimpan maupun menampilkan harga beli supplier (aman dilihat oleh role `SALES` dan `WAREHOUSE`).

---

## 4. Mapping Endpoint BE & Status Integrasi

| Sub-Modul    | Endpoint Utama                                                                                                          |  Status `MOCK_FLAGS`  |
| :----------- | :---------------------------------------------------------------------------------------------------------------------- | :-------------------: |
| `uom`        | `GET/POST /uoms`, `GET /uoms/lookup`, `PUT/PATCH/DELETE /uoms/:id`                                                      | `true` (Selesai Mock) |
| `categories` | `GET/POST /categories`, `GET /categories/lookup`, `PUT/PATCH/DELETE /categories/:id`                                    | `true` (Selesai Mock) |
| `brands`     | `GET/POST /brands`, `GET /brands/lookup`, `PUT/PATCH/DELETE /brands/:id`                                                | `true` (Selesai Mock) |
| `products`   | `GET/POST /products`, `GET /products/lookup`, `GET/PUT/PATCH/DELETE /products/:id`                                      | `true` (Belum dibuat) |
| `materials`  | `GET/POST /materials`, `GET /materials/lookup`, `GET/PUT/PATCH/DELETE /materials/:id`, `PUT /materials/:id/conversions` | `true` (Belum dibuat) |
