# Frontend Specification (FE Spec) Global: Flex Inventory

> **Status Dokumen:** Fase 1 Baseline (Living Document)
> **Referensi Bisnis Utama:** [PRD Global (flex-be)](../../../flex-be/docs/prd/PRD.md)
> **Referensi Arsitektur & Visual:** [AGENTS.md](../../AGENTS.md), [layout-structure.md](../../.agents/rules/layout-structure.md)

Dokumen ini adalah jembatan antara **PRD Backend (`flex-be`)** dan implementasi **Frontend (`flex-fe`)**. Aturan bisnis, definisi domain, dan kontrak data mengikuti PRD serta OpenAPI BE. Dokumen ini mengunci keputusan spesifik sisi UI: peta route, struktur modul, konvensi lintas fitur, dan status integrasi.

---

## 1. Batasan Scope Fase 1 (Dari PRD BE)

Agar implementasi UI tidak melebar ke Fase 2, berikut batasan operasional Fase 1:

- **Pembelian (`purchase`)**: menggunakan alur **Direct Purchase** (konfirmasi `COMPLETED` langsung menambah stok + melacak hutang `UNPAID / PARTIAL / PAID`). Alur bertahap PO -> GRN masuk Fase 2.
- **Penjualan (`sales`)**: menggunakan alur **Direct Sales** B2B (konfirmasi `COMPLETED` langsung memotong stok + melacak piutang `UNPAID / PARTIAL / PAID`). Alur SO -> Surat Jalan/DO dan kasir walk-in tidak ada di Fase 1.
- **Satuan (UoM)**: mendukung `base UoM` dan konversi standar (misal `1 Dus = 10 Roll`). Pemotongan roll (_slitting_) dan penjualan eceran meteran masuk Fase 2.
- **Single-Tenant / 1 Gudang**: belum ada pemilih cabang atau transfer antar gudang.

---

## 2. Peta Route & Navigasi

Mengikuti pola **Lean Operational Sidebar** dan **Settings Hub** pada [layout-structure.md](../../.agents/rules/layout-structure.md):

### 2.1. Public / Auth Routes

| Route    | Tujuan                                  | Keterangan                                                                       |
| :------- | :-------------------------------------- | :------------------------------------------------------------------------------- |
| `/login` | Halaman masuk (`username` + `password`) | Menggunakan cookie `HttpOnly` dari BE; redirect ke `/dashboard` jika sudah login |

### 2.2. Operational Sidebar Routes (`(app)`)

| Grup          | Menu Sidebar             | Route Utama         | Pola & Isi Utama                                                                     | Modul BE Terkait                                          |
| :------------ | :----------------------- | :------------------ | :----------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| _(Top)_       | **Dashboard**            | `/dashboard`        | Ringkasan stok menipis, ringkasan pembelian & penjualan, hutang/piutang jatuh tempo  | `inventory`, `purchase`, `sales`                          |
| **TRANSAKSI** | **Pembelian**            | `/purchasing`       | Direct page: daftar Direct Purchase, buat/detail pembelian, pembayaran hutang (AP)   | `purchase`                                                |
| **TRANSAKSI** | **Penjualan**            | `/sales`            | Direct page: daftar Direct Sales B2B, buat/detail penjualan, pembayaran piutang (AR) | `sales`                                                   |
| **STOK**      | **Stok Bahan**           | `/inventory`        | Direct page: stok aktual (`qty_on_hand`) & peringatan stok menipis (_low stock_)     | `inventory`                                               |
| **STOK**      | **Kartu Stok**           | `/inventory/ledger` | Direct page: riwayat mutasi stok masuk/keluar (_immutable stock ledger_)             | `inventory`                                               |
| **STOK**      | **Opname & Penyesuaian** | `/inventory/opname` | Direct page: pencatatan & persetujuan _Stock Opname_ dan _Stock Adjustment_          | `inventory`                                               |
| **LAPORAN**   | **Laporan**              | `/reports`          | Hub page menuju laporan stok, pembelian/hutang, dan penjualan/piutang                | `inventory`, `purchase`, `sales`                          |
| **SISTEM**    | **Pengaturan**           | `/settings`         | Hub page berisi kartu navigasi ke seluruh master data & sistem (difilter oleh RBAC)  | `material`, `uom`, `supplier`, `customer`, `user`, `rbac` |

### 2.3. Settings Hub Sub-Routes (`/settings/*`)

Seluruh sub-halaman di bawah `/settings/*` wajib memiliki breadcrumb/back-link (`Pengaturan / <Nama Menu>`) dan didaftarkan ke `extraCommands` di `CommandPalette` (`Cmd+K`).

| Route                  | Isi / Fitur                                                        | Modul BE Terkait |
| :--------------------- | :----------------------------------------------------------------- | :--------------- |
| `/settings/materials`  | Katalog Produk Induk, Varian SKU, Spesifikasi Teknis, Konversi UoM | `material`       |
| `/settings/categories` | Hierarki Kategori Bahan Digital Printing                           | `material`       |
| `/settings/brands`     | Daftar Merek / Brand Bahan                                         | `material`       |
| `/settings/uom`        | Kamus Satuan Global (`ROLL`, `DUS`, `LEMBAR`, dll.)                | `uom`            |
| `/settings/suppliers`  | Data Master Supplier                                               | `supplier`       |
| `/settings/customers`  | Data Master Customer B2B                                           | `customer`       |
| `/settings/users`      | Manajemen Pengguna & Reset Password                                | `user`           |
| `/settings/roles`      | Manajemen Role & Permission Checklist (`RBAC`)                     | `rbac`           |

> **Catatan Tuning UI (Pending):** Layout `/settings` hub page saat ini masih perlu di-tuning lebih lanjut di iterasi berikutnya (terutama komposisi dan karakter visual kartu agar tidak terasa generik).

---

## 3. Konvensi Lintas Modul (FE Patterns)

1. **Arsitektur Fitur (`src/features/<modul>/`)**
   - Setiap modul mengikuti Clean Architecture + DDD (`domain`, `application`, `infrastructure`, `presentation`).
   - Pemilihan mock vs API real dikendalikan terpusat melalui `MOCK_FLAGS` di `src/lib/shared/infrastructure/di/mock-config.ts`.
   - Setiap response API wajib divalidasi dengan `parseApiResponse(schema, response.data)` sebelum masuk ke mapper.
2. **Kontrol Akses UI (RBAC)**
   - Navigasi sidebar, kartu di `/settings`, dan tombol aksi (Buat, Setujui/Approve, Void, Hapus, Pembayaran) harus menyesuaikan permission user yang sedang login.
   - Role `SALES` dan `WAREHOUSE` tidak boleh melihat harga beli supplier di UI.
3. **Pola Tabel, Form, & Feedback**
   - Tabel daftar menggunakan TanStack Table (manual server-side pagination, search, dan filter).
   - Form menggunakan `sveltekit-superforms` + Zod v4 (`SPA` mode) dengan komponen dari `dystopia-linear-lib`.
   - Aksi kritis/irreversible (misal `COMPLETE` transaksi yang memengaruhi stok, `APPROVE` opname/adjustment, `VOID`) wajib menggunakan dialog konfirmasi.
   - Setiap view data-bound wajib menangani state: `loading` (Skeleton), `empty` (EmptyState), dan `error`.

---

## 4. Indeks Spec Per-Modul (`docs/fe-spec/modules/`)

Spec detail per modul dibuat tepat sebelum modul tersebut mulai dikerjakan.

| Urutan | Modul FE           | PRD BE Terkait                                                       | Dokumen FE Spec                            |    Status    |
| :----: | :----------------- | :------------------------------------------------------------------- | :----------------------------------------- | :----------: |
|   1    | `auth` & `user`    | [auth-user.md](../../../flex-be/docs/prd/modules/auth-user.md)       | [auth-user.md](modules/auth-user.md)       |  Spec Siap   |
|   2    | `rbac`             | [rbac.md](../../../flex-be/docs/prd/modules/rbac.md)                 | `modules/rbac.md`                          | Belum dibuat |
|   3    | `material` & `uom` | [material-uom.md](../../../flex-be/docs/prd/modules/material-uom.md) | [material-uom.md](modules/material-uom.md) |  Spec Siap   |
|   4    | `supplier`         | [supplier.md](../../../flex-be/docs/prd/modules/supplier.md)         | `modules/supplier.md`                      | Belum dibuat |
|   5    | `customer`         | [customer.md](../../../flex-be/docs/prd/modules/customer.md)         | `modules/customer.md`                      | Belum dibuat |
|   6    | `inventory`        | [inventory.md](../../../flex-be/docs/prd/modules/inventory.md)       | `modules/inventory.md`                     | Belum dibuat |
|   7    | `purchase`         | [purchase.md](../../../flex-be/docs/prd/modules/purchase.md)         | `modules/purchase.md`                      | Belum dibuat |
|   8    | `sales`            | [sales.md](../../../flex-be/docs/prd/modules/sales.md)               | `modules/sales.md`                         | Belum dibuat |
|   9    | `dashboard`        | Agregasi `inventory`, `purchase`, `sales`                            | `modules/dashboard.md`                     | Belum dibuat |
