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

Mengakomodasi arsitektur 2 lapis (`products` + `materials`) dalam 1 halaman dengan 2 tab:

1. **Tab 1: Varian SKU (`materials`) — Default**
   - **Tabel**: SKU, Nama Produk & Varian, Kategori, Brand, Tipe (`ROLL`/`SHEET`/`INK`/`CONSUMABLE`), Satuan Dasar (`base_uom`), Harga Jual Dasar (`base_sell_price`), Stok Min (`min_stock`), Status, Aksi.
   - **Filter**: Search (`sku`/nama), `material_type`, `category_id`, `brand_id`, `status`.
   - **Detail / Edit Varian (Drawer atau Modal)**:
     - Data utama: `product_id`, `sku`, `variant_name`, `base_uom_id` (dikunci/disabled jika sudah ada stok/transaksi), `base_sell_price`, `min_stock`.
     - **Spesifikasi Teknis Dinamis** berdasarkan `material_type` produk induk:
       - `ROLL`: `width_cm`, `length_m`, `gsm`, `finish`, `color`
       - `SHEET`: `width_cm`, `height_cm`, `thickness_mm`, `gsm`, `finish`, `color`
       - `INK`: `volume_ml`, `color`, `ink_type`, `printhead_type`
       - `CONSUMABLE`: `weight_gr`, `width_cm`, `length_m`, `color`
     - **Section Konversi UoM (`PUT /materials/:id/conversions`)**:
       - Tabel mini daftar satuan konversi selain `base_uom`: UoM (`uoms/lookup`), `conversion_factor` (`1 <uom> = X <base_uom>`), `sell_price` (opsional), toggle `is_default_purchase` & `is_default_sales`.
2. **Tab 2: Produk Induk (`products`)**
   - **Tabel**: Kode, Nama Produk, Kategori, Brand, Tipe Material, Jumlah Varian, Status, Aksi.
   - **Form Buat Produk + Varian Sekaligus (`POST /products`)**:
     - Memilih `category_id`, `brand_id`, `material_type`, `name`, `code`, `description`.
     - Dapat langsung menambahkan 1 atau lebih baris varian (`sku`, `variant_name`, `base_uom_id`, `base_sell_price`, `min_stock`) dalam satu submit.
   - **Detail Produk (`GET /products/:id`)**:
     - Menampilkan daftar varian milik produk tersebut + tombol cepat **Tambah Varian** (`POST /materials`).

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
