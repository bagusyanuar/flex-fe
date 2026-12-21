# FE Spec Modul: Auth & User (`auth`, `user`)

> **Referensi PRD BE:** [auth-user.md](../../../../flex-be/docs/prd/modules/auth-user.md)
> **Status:** Spec Siap (Belum Diimplementasikan)

---

## 1. Keputusan Teknis & Sesi (`auth`)

1. **Penyimpanan Token**:
   - `access_token` disimpan **in-memory** di auth store (tidak disimpan di `localStorage` atau `sessionStorage`).
   - `refresh_token` dikelola penuh oleh browser melalui `HttpOnly` cookie dari BE.
   - HTTP client wajib mengirim `withCredentials: true` pada request auth (`/auth/login`, `/auth/refresh`, `/auth/logout`).
2. **Silent Refresh & Auth Guard**:
   - Saat aplikasi pertama kali dimuat atau masuk ke route `(app)/*`, jika `access_token` belum ada di memory, guard mencoba `POST /api/v1/auth/refresh` lalu `GET /api/v1/auth/me`.
   - Jika gagal, user diarahkan ke `/login?redirect=<asal>` (dan jika sudah login lalu membuka `/login`, redirect ke `/dashboard`).
3. **Interceptor `401` (Single-Flight Refresh)**:
   - Jika request terproteksi mengembalikan `401`, interceptor melakukan satu kali `POST /api/v1/auth/refresh` (antrean request paralel menunggu hasil refresh yang sama), lalu mengulang request awal.
   - Jika refresh gagal, state auth dibersihkan dan user diarahkan ke `/login`.

---

## 2. Layar & Komponen (`auth`)

### 2.1. Halaman Login (`/login`)

- **Layout**: di luar `(app)` shell (tanpa sidebar & navbar), centered `Card` mengikuti gaya Soft Minimal SaaS (`dystopia-linear-lib`).
- **Field Form** (`superforms` + Zod v4):
  - `username` (wajib, teks)
  - `password` (wajib, `Passwordfield` dengan toggle visibility)
- **Aksi & States**:
  - Tombol submit tunggal (`Button` dengan `isLoading` saat proses login).
  - Error banner/inline untuk kredensial salah atau akun `INACTIVE` (`401`/`403`), serta pesan khusus saat terkena rate limit (`429 Too Many Requests`).
  - Tanpa tautan Register/Sign Up; tampilkan catatan singkat _"Lupa password? Hubungi Admin untuk reset password."_
- **Catatan Tuning UI (Pending)**:
  - Layout halaman `/login` saat ini masih terlalu polos (single centered card) dan perlu di-tuning lebih lanjut di iterasi berikutnya (misal split layout / visual branding / komposisi halaman yang lebih kuat).

### 2.2. Profile Menu di Sidebar Bottom (`Change Password` & `Logout`)

- **Trigger**: popover profil user di bagian bawah Sidebar (menampilkan inisial, nama, dan email/username user yang sedang login).
- **Menu**:
  - **Ubah Password**: membuka modal/dialog dengan field `current_password`, `new_password`, dan `confirm_password`. Memanggil `PATCH /api/v1/auth/change-password`. Setelah sukses, tampilkan toast sukses dan arahkan ke `/login` jika sesi dicabut.
  - **Keluar (`Logout`)**: memanggil `POST /api/v1/auth/logout`, membersihkan auth store & query cache, lalu redirect ke `/login`.

---

## 3. Layar Manajemen Pengguna (`/settings/users`)

- **Akses**: sub-halaman di bawah Settings Hub (`/settings/users`), dengan breadcrumb `Pengaturan / Pengguna` dan terdaftar di `CommandPalette`.
- **Tabel Daftar User** (TanStack Table, manual pagination):
  - Kolom: Nama, Username, Email (opsional), Status (`ACTIVE` / `INACTIVE`), Login Terakhir, Aksi.
  - Kontrol: Search (`username`/`name`) + Filter Status (`Semua`, `ACTIVE`, `INACTIVE`) + Tombol `Tambah Pengguna`.
- **Form Tambah / Edit User** (Modal/Drawer):
  - Create: `name`, `username`, `email` (opsional), `password`.
  - Edit: `name`, `username`, `email`.
- **Aksi Baris**:
  - Toggle Status (`ACTIVE` / `INACTIVE`) via `PATCH /api/v1/users/:id/status` (disembunyikan/disabled untuk akun diri sendiri).
  - Reset Password via modal `new_password` -> `PATCH /api/v1/users/:id/reset-password`.
  - Soft Delete via dialog konfirmasi -> `DELETE /api/v1/users/:id` (disabled untuk akun diri sendiri).

---

## 4. Mapping Endpoint BE & Status Integrasi

| Fitur                  | Method & Endpoint BE                     |  Status `MOCK_FLAGS`  |
| :--------------------- | :--------------------------------------- | :-------------------: |
| Login                  | `POST /api/v1/auth/login`                | `true` (Belum dibuat) |
| Silent / Token Refresh | `POST /api/v1/auth/refresh`              | `true` (Belum dibuat) |
| Logout                 | `POST /api/v1/auth/logout`               | `true` (Belum dibuat) |
| Profil Saat Ini        | `GET /api/v1/auth/me`                    | `true` (Belum dibuat) |
| Ubah Password Sendiri  | `PATCH /api/v1/auth/change-password`     | `true` (Belum dibuat) |
| List & Search User     | `GET /api/v1/users`                      | `true` (Belum dibuat) |
| Lookup User (Dropdown) | `GET /api/v1/users/lookup`               | `true` (Belum dibuat) |
| Detail User            | `GET /api/v1/users/:id`                  | `true` (Belum dibuat) |
| Buat User              | `POST /api/v1/users`                     | `true` (Belum dibuat) |
| Update Profil User     | `PUT /api/v1/users/:id`                  | `true` (Belum dibuat) |
| Ubah Status User       | `PATCH /api/v1/users/:id/status`         | `true` (Belum dibuat) |
| Reset Password User    | `PATCH /api/v1/users/:id/reset-password` | `true` (Belum dibuat) |
| Hapus User             | `DELETE /api/v1/users/:id`               | `true` (Belum dibuat) |
