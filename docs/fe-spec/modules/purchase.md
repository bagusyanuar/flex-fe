# FE Spec Modul: Pembelian (`purchase`)

> **Referensi PRD BE:** [purchase.md](../../../../flex-be/docs/prd/modules/purchase.md)
> **Status:** Draft Spec (Keputusan Layout Terkunci)

---

## 1. Keputusan Layout & Struktur Route

Untuk mengakomodasi nota pembelian bahan digital printing yang umumnya memiliki banyak baris item (5–20 item per transaksi) serta kebutuhan tautan langsung (_deep-link_) dari Dashboard maupun Kartu Stok, modul Pembelian menggunakan **pola kombinasi New Page + Modal**:

| Route / Komponen        | Pola UI      | Tujuan                                                                                       |
| :---------------------- | :----------- | :------------------------------------------------------------------------------------------- |
| `/purchasing`           | Direct Page  | Daftar transaksi Direct Purchase, ringkasan KPI hutang/pembelian, pencarian, dan filter      |
| `/purchasing/new`       | **New Page** | Form pembuatan pembelian baru (Header, keranjang item dinamis, diskon, Simpan Draft/Confirm) |
| `/purchasing/[id]/edit` | **New Page** | Form edit pembelian (khusus status `DRAFT`)                                                  |
| `/purchasing/[id]`      | **New Page** | Detail transaksi pembelian, rincian item & konversi stok, serta riwayat pembayaran hutang    |
| Modal Catat Pembayaran  | **Modal**    | Form ringkas pencatatan pembayaran hutang (`CASH`, `TRANSFER`, `GIRO`, `OTHER`)              |
| Modal Konfirmasi / Void | **Modal**    | Dialog konfirmasi posting (`CONFIRMED`) dan pembatalan (`CANCELLED`) dengan alasan           |

### Alasan Keputusan Layout

- **Ruang kerja baris item lega:** Setiap baris item memuat `Material/Varian SKU`, `Satuan Beli (+ info konversi ke base_uom)`, `Qty`, `Harga Satuan`, `Diskon Item`, dan `Subtotal` sehingga lebih nyaman di halaman penuh tanpa _horizontal scroll_ sempit.
- **Minim risiko salah tutup:** Pengisian nota multi-baris aman dari ketidaksengajaan klik _backdrop_ atau tombol `Esc` seperti pada modal.
- **Shareable & terhubung lintas modul:** Nomor transaksi (`PUR-YYYYMM-XXXX`) pada Kartu Stok (`/inventory/ledger`) dan daftar hutang jatuh tempo di Dashboard dapat langsung diarahkan ke `/purchasing/[id]`.

---

## 2. Alur Status & Dampak Operasional (Fase 1: Direct Purchase)

- **`DRAFT`**: Keranjang sementara. Bebas diubah (`/purchasing/[id]/edit`) atau dihapus. Belum memengaruhi stok maupun hutang.
- **`CONFIRMED`**: Memposting mutasi `PURCHASE_IN` ke `inventory` (stok bertambah sesuai konversi `uom_id` ke `base_uom`) dan mencatat hutang (`payment_status`: `UNPAID`). Mendukung _auto-confirm_ langsung dari halaman buat pembelian.
- **`CANCELLED` (Void)**: Membalik stok (`PURCHASE_VOID`). Hanya diizinkan jika `paid_amount == 0` dan stok saat ini mencukupi.
- **Status Pembayaran (`payment_status`)**: `UNPAID` → `PARTIAL` → `PAID` melalui pencatatan cicilan/pelunasan di `purchase_payments`.

---

## 3. Breakdown Layar (Ringkasan Awal)

### 3.1. Daftar Pembelian (`/purchasing`)

- **KPI Summary Cards**: Total Pembelian periode berjalan, Total Hutang Belum Lunas (`UNPAID` + `PARTIAL`), Tagihan Jatuh Tempo terdekat.
- **Filter & Search**: Pencarian nomor pembelian / nomor faktur supplier / nama supplier, filter `status`, filter `payment_status`, dan rentang tanggal.
- **Tabel**: No. Pembelian, Tanggal & Jatuh Tempo, Supplier (+ No. Faktur Supplier), Total, Sisa Hutang, Status Dokumen, Status Bayar, Aksi.

### 3.2. Buat / Edit Pembelian (`/purchasing/new`, `/purchasing/[id]/edit`)

- **Layout Split Pane (`lg:grid-cols-12`, rasio 7:5)**:
  - **Pane Kiri (`7 col`) — Form Item & Tabel Keranjang**: 1 panel form tambah/edit item (Material/Varian SKU, Satuan Beli + info rasio konversi ke `base_uom`, `Qty`, `Harga Satuan` default kosong, `Diskon Item`, catatan) dengan tombol **Tambah ke Keranjang**, lalu daftar item tampil ringkas di tabel keranjang (aksi Edit & Hapus).
  - **Pane Kanan (`5 col`, sticky) — Informasi Transaksi & Ringkasan**:
    - Informasi Supplier (pilih dari master atau input _free-text_), No. Faktur/Nota Supplier, Tanggal Beli, Jatuh Tempo (`due_date`), Catatan.
    - Ringkasan Nota (Subtotal Item, Diskon Global Nota, Grand Total), input opsional **Dibayar Sekarang** (default `0`, validasi `0 <= nominal <= Grand Total`) + shortcut `Lunasi` + Metode Bayar & No. Referensi (jika `> 0`) + preview status real-time (`UNPAID`/`PARTIAL`/`PAID`), serta tombol `Simpan & Konfirmasi` dan `Simpan Draft`.

### 3.3. Detail Pembelian (`/purchasing/[id]`)

- **Layout 2 Kolom**:
  - Kiri: Info header supplier & nota, tabel rincian item beserta informasi stok masuk.
  - Kanan: Status dokumen & status bayar, ringkasan tagihan (`Total`, `Terbayar`, `Sisa Hutang`), tombol aksi (`Catat Pembayaran`, `Edit Draft`, `Konfirmasi`, `Batalkan/Void`), dan riwayat pembayaran (`purchase_payments`).

---

## 4. Dukungan Skema Pembayaran (Full Hutang, Partial/DP, & Lunas)

Sesuai kontrak BE, modul Pembelian mendukung penuh 3 skema pembayaran melalui `payment_status` dan riwayat cicilan `purchase_payments`:

- **Full Hutang (`UNPAID`)**: Pembelian dikonfirmasi tanpa pembayaran awal (`paid_amount = 0`, `remaining_amount = total_amount`), melacak `due_date`.
- **Pembayaran Partial / DP / Cicilan (`PARTIAL`)**: Pembayaran dicatat bertahap (`0 < amount <= remaining_amount`) dengan metode `CASH`, `TRANSFER`, `GIRO`, atau `OTHER`.
- **Lunas (`PAID`)**: Total pembayaran sama dengan `total_amount` (`remaining_amount = 0`).

### Alur Teknis Pembayaran Awal di `/purchasing/new`

- **Nominal `0`**: FE memanggil `POST /api/v1/purchases` (`auto_confirm: true`) → status otomatis `CONFIRMED` + `UNPAID`.
- **Nominal `> 0`**: FE memanggil `POST /api/v1/purchases` (`auto_confirm: true`), lalu dilanjutkan `POST /api/v1/purchases/:id/payments` dengan `amount = nominal` → BE otomatis menghitung `PARTIAL` atau `PAID`.
- **Fallback jika pembayaran awal gagal**: Jika pembuatan nota sukses namun request pembayaran gagal, nota tetap aman tersimpan sebagai `UNPAID`, sistem menampilkan pesan error, dan mengarahkan user ke `/purchasing/[id]` untuk mengulang pembayaran tanpa perlu input ulang keranjang barang.
