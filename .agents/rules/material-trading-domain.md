---
trigger: model_decision
description: Business domain vocabulary, material categories, UoM conversion models, purchasing, inventory, and sales semantics for digital printing material trading (flex-fe + flex-be).
---

# Digital Printing Material Inventory & Trading Domain (`flex-fe`)

This document defines the canonical domain vocabulary and business rules for `flex-fe` (paired with `flex-be` in Golang). Always use these exact terms in entities, UI labels, table columns, and forms.

## 1. Material Categories & Attributes

Digital printing materials are grouped by physical form and measurement behavior:

- **Roll Media (Bahan Roll)**:
  - Examples: Flexi Frontlit/Backlit (280gsm, 340gsm, 440gsm), Vinyl Sticker (Glossy/Matte/One Way Vision), Albatros, Luster, Kanvas, Banner Cloth.
  - Key attributes: `width` (lebar roll in cm or m, e.g. `1.1m`, `1.6m`, `2.2m`, `3.2m`), `roll_length` (panjang per roll, e.g. `50m`, `70m`), `grammage` (gsm), `finish` (glossy/matte), `brand`.
- **Sheet Media (Bahan Lembaran)**:
  - Examples: Art Paper, Art Carton, Sticker Chromo/Vinyl A3+, PVC ID Card, Polyflex, Acrylic/PVC Board.
  - Key attributes: `size` (e.g. `A3+`, `32x48cm`, `122x244cm`), `thickness` (gsm/mm), `pack_qty` (isi per rim/pak/dus).
- **Consumables & Ink (Tinta & Habis Pakai)**:
  - Examples: Tinta Eco-Solvent, Solvent, UV, Sublim, DTF (CMYK/White), Cleaner/Flushing, Laminasi Dingin/Panas, Mata Ayam (Eyelet), Lem, Double Tape.
  - Key attributes: `volume` (ml/liter), `color` (C/M/Y/K/Lc/Lm/W), `bottle_type` / `cartridge`, `batch_number`, `expiry_date`.

## 2. Units of Measure (UoM) & Conversions

Materials are often purchased in bulk units and sold in smaller or dimensional units:

- **Base UoM vs Purchase UoM vs Sales UoM**:
  - Purchase: `Roll`, `Box`/`Dus`, `Rim`/`Pak`, `Jerigen`/`Botol`, `Pcs`.
  - Sales: `Roll`, `Meter Lari (m)`, `m² (Luas = lebar × panjang)`, `Lembar (Lbr)`, `Liter (L)`, `Botol`, `Pcs`.
- **Remnant / Sisa Roll**:
  - When a roll is cut and sold per meter lari or m², track remaining length on open rolls (`remnant`) separately from sealed full rolls (`sealed_roll`) where applicable.

## 3. Core Flows & Document Statuses

### Purchasing (Pembelian ke Supplier)

- **Purchase Order (PO)**: `draft` → `ordered` → `partial_received` → `received` → `cancelled`.
- **Goods Receipt Note (GRN / Penerimaan Barang)**: Records physical incoming stock against a PO, updates warehouse stock, and captures supplier invoice/SJ reference.
- **Purchase Return (Retur Pembelian)**: Returning defective/wrong material to supplier, deducting stock.

### Inventory (Gudang & Stok)

- **Stock Ledger / Kartu Stok**: Immutable audit log of every stock movement (`in`, `out`, `adjustment`, `transfer`, `return`) with `reference_type` and `reference_id`.
- **Stock Opname / Adjustment**: Physical count reconciliation (`draft` → `approved`), recording variance (`selisih`) and reason.
- **Minimum Stock / Reorder Point**: Low-stock alert threshold per SKU/warehouse.

### Sales (Penjualan ke Customer)

- **Quotation / Penawaran** (optional): `draft` → `sent` → `accepted` → `expired`.
- **Sales Order (SO) / Penjualan**: `draft` → `confirmed` → `partial_delivered` → `completed` → `cancelled`.
- **Delivery Order (DO / Surat Jalan)**: Physical outgoing dispatch that deducts stock.
- **Invoice & Payment**:
  - Payment terms: `Tunai` (Cash/Transfer), `Tempo` (Credit/Piutang with `due_date`, e.g. NET 7 / NET 14 / NET 30).
  - Payment status: `unpaid` → `partial` → `paid` → `overdue`.
- **Sales Return (Retur Penjualan)**: Customer return that restores sellable stock (or marks damaged).

## 4. Formatting & Localization Conventions

- **Currency**: Indonesian Rupiah (`IDR` / `Rp`), formatted with `Intl.NumberFormat('id-ID')` (no decimals unless unit price requires sub-rupiah precision).
- **Numbers & Dimensions**: Explicit units always shown (`3.2 m × 50 m`, `160 m²`, `280 gsm`, `1.000 ml`).
- **Dates**: Display in Indonesian locale (`id-ID`), store/transmit in ISO 8601.
