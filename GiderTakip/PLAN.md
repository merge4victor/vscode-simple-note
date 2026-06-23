# Expense Tracker — Android App

## Overview

A fully offline, modular Android expense tracking app with AI-powered receipt scanning, multi-language UI, and local Room database storage.

---

## Requirements

### Core Features (MVP)

| # | Feature | Description |
|---|---------|-------------|
| F1 | **OCR Receipt Scanning** | ML Kit Text Recognition — extract amount, date, merchant from camera image |
| F2 | **Gallery Integration** | Save receipt photos via MediaStore API into a dedicated "ExpenseTracker" album |
| F3 | **Manual Edit Form** | Compose form with amount, date, merchant, category fields |
| F4 | **CSV Export & Share** | Convert expenses to CSV and share via FileProvider / Intent (WhatsApp, email…) |
| F5 | **Dashboard** | Expense list, monthly summary card, quick-add FAB |

### Enhancement Features

| # | Feature | Description |
|---|---------|-------------|
| E1 | **Statistics & Charts** | Pie and bar charts by category and month (Vico library) |
| E2 | **Budget Management** | Set monthly limits per category, show overspend alerts |
| E3 | **Advanced Search / Filter** | Filter by date range, category, amount, merchant name |
| E4 | **Dark Mode** | Material Design 3 dynamic color + light/dark theme toggle |
| E5 | **Recurring Expenses** | Auto-generate fixed monthly expenses (rent, subscriptions…) |
| E6 | **Expense Notes** | Optional free-text note field per expense |
| E7 | **JSON Backup** | Export full database to JSON and restore from it |
| E8 | **Biometric Lock** | Optional fingerprint / face unlock for the app |
| E9 | **Currency Selection** | Display amounts in ₺ TRY, $ USD, or € EUR |
| E10 | **Home Widget** | Monthly total and quick-add widget on the Android home screen |
| E11 | **Multi-Language UI** | In-app language picker: English, Turkish, Chinese, Arabic, Russian, French, German |

---

## Multi-Language Support (E11)

### Supported Languages

| Code | Language | Direction | Flag |
|------|----------|-----------|------|
| `en` | English | LTR | 🇬🇧 |
| `tr` | Turkish | LTR | 🇹🇷 |
| `zh-CN` | Chinese (Simplified) | LTR | 🇨🇳 |
| `ar` | Arabic | **RTL** | 🇸🇦 |
| `ru` | Russian | LTR | 🇷🇺 |
| `fr` | French | LTR | 🇫🇷 |
| `de` | German | LTR | 🇩🇪 |

> **Default language**: English. On first launch, system locale is checked — if supported, it is applied; otherwise English is used.

### Technical Approach

```
Android 13+ (API 33)   : AppCompatDelegate.setApplicationLocales(LocaleListCompat)
Android 8–12 (API 26–32): Resources.updateConfiguration() + Activity.recreate()
Persistence             : DataStore<Preferences> → key: "app_language"
```

- `LocaleManager` utility lives in `core:common`
- `SettingsViewModel` triggers language change; `MainActivity` applies it on start
- Arabic triggers `LayoutDirection.Rtl` automatically (Compose + `android:supportsRtl="true"`)

### String Resource Directories

```
app/src/main/res/
├── values/strings.xml          ← English (default fallback)
├── values-tr/strings.xml       ← Turkish
├── values-zh-rCN/strings.xml   ← Chinese Simplified
├── values-ar/strings.xml       ← Arabic (RTL)
├── values-ru/strings.xml       ← Russian
├── values-fr/strings.xml       ← French
└── values-de/strings.xml       ← German
```

### Per-App Language API (Android 13+)

```kotlin
fun setLocale(languageTag: String) {
    AppCompatDelegate.setApplicationLocales(
        LocaleListCompat.forLanguageTags(languageTag)
    )
}

fun getCurrentLocale(): String =
    AppCompatDelegate.getApplicationLocales()[0]?.toLanguageTag() ?: "en"
```

### Language Picker UI (Settings Screen)

```
┌─────────────────────────────────┐
│  Language                       │
├─────────────────────────────────┤
│  ● 🇬🇧 English         (active) │
│  ○ 🇹🇷 Türkçe                   │
│  ○ 🇨🇳 中文 (简体)               │
│  ○ 🇸🇦 العربية                  │
│  ○ 🇷🇺 Русский                  │
│  ○ 🇫🇷 Français                 │
│  ○ 🇩🇪 Deutsch                  │
└─────────────────────────────────┘
```

### OCR — Multi-Language Amount Keywords

```
English  : total, amount, grand total
Turkish  : toplam, tutar, genel toplam
Chinese  : 合计, 总计, 金额
Arabic   : مجموع, الإجمالي
Russian  : итого, сумма
French   : total, montant
German   : gesamtbetrag, betrag, gesamt
```

> OCR runs language-agnostic — the regex matches keywords from all languages simultaneously.

---

## Technology Stack

```
Language         : Kotlin 2.0.x
UI               : Jetpack Compose + Material Design 3
Architecture     : MVVM + Clean Architecture
DI               : Hilt 2.51
Database         : Room 2.6.x
Preferences      : DataStore Preferences 1.1.x  (language, theme, currency)
Navigation       : Navigation Compose
Image Loading    : Coil 2.x
OCR              : Google ML Kit Text Recognition 16.x
Charts           : Vico (papacoelho/vico)
Async            : Kotlin Coroutines + StateFlow / SharedFlow
Date / Time      : java.time  (minSdk 26)
Localization     : Android Per-App Language API + AppCompatDelegate
Testing          : JUnit 5, MockK, Turbine
```

### SDK Targets

```
compileSdk : 35
minSdk     : 26  (Android 8.0 — java.time + Scoped Storage)
targetSdk  : 35
```

---

## Modular Architecture

```
ExpenseTracker/
├── app/                    ← App entry point, Hilt setup, Navigation graph
│
├── buildSrc/               ← Centralized Gradle dependency management
│   └── Dependencies.kt
│
├── core/
│   ├── database/           ← Room entities, DAOs, Database class
│   ├── designsystem/       ← Theme, colors, typography, shared Composables
│   ├── domain/             ← Use cases, Repository interfaces, Domain models
│   ├── data/               ← Repository implementations, DataSources
│   └── common/             ← Extension functions, utilities, LocaleManager
│
└── feature/
    ├── dashboard/          ← Home screen: expense list, monthly summary
    ├── receipt-scanner/    ← Camera, OCR, gallery save
    ├── expense-detail/     ← Add / edit expense form
    ├── statistics/         ← Charts, analytics screen
    └── settings/           ← Settings, export, budget, language picker
```

---

## Data Model

### Expense

```kotlin
@Entity(tableName = "expenses")
data class ExpenseEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val amount: Double,
    val date: Long,                   // epoch millis
    val merchant: String,
    val category: String,             // Category enum name
    val imageUri: String? = null,     // Receipt photo URI
    val note: String? = null,         // E6
    val isRecurring: Boolean = false, // E5
    val createdAt: Long = System.currentTimeMillis()
)
```

### Category

```
GROCERY, RESTAURANT, TRANSPORT, HEALTH, ENTERTAINMENT,
BILLS, CLOTHING, ELECTRONICS, EDUCATION, OTHER
```

### Budget (E2)

```kotlin
@Entity(tableName = "budgets")
data class BudgetEntity(
    @PrimaryKey val category: String,
    val monthlyLimit: Double,
    val month: Int,   // 1–12
    val year: Int
)
```

---

## Development Steps

### Step 1 — Gradle & Project Setup
- `buildSrc/` with centralized version management
- `gradle/libs.versions.toml` version catalog
- `build.gradle.kts` for all modules
- Dependencies: Room, ML Kit, Compose, Hilt, Coil, Vico, DataStore
- `gradle.properties` and `proguard-rules.pro`

### Step 2 — `:core:database`
- `ExpenseEntity`, `BudgetEntity`
- `ExpenseDao` (CRUD + Flow queries)
- `GiderTakipDatabase` Room singleton
- `CategoryConverter` TypeConverter

### Step 3 — `:feature:receipt-scanner`
- Photo capture with CameraX
- Save to "ExpenseTracker" album via MediaStore (Scoped Storage)
- ML Kit `TextRecognizer` integration
- Regex extraction of `amount`, `date`, `merchant`
- `ScannerViewModel` + `ScannerScreen`

### Step 4 — Dashboard & Expense Detail
- Use cases in `:core:domain`
- `:feature:dashboard` — expense list, monthly total, FAB
- `:feature:expense-detail` — Compose form, category chips, date picker
- Room → StateFlow → Compose pipeline

### Step 5 — CSV Export & Share
- `CsvExporter` in `:core:common`
- `FileProvider` configuration
- `Intent.ACTION_SEND` share sheet
- Optional: date-range filtered export

### Step 6 — Multi-Language Support (E11)
- DataStore dependency in `libs.versions.toml`
- `LocaleManager.kt` in `core:common`
- 7 `strings.xml` resource files (en, tr, zh-rCN, ar, ru, fr, de)
- `locale_config.xml` + `android:supportsRtl="true"` in `AndroidManifest.xml`
- `LanguageScreen.kt` in `feature:settings`
- `SettingsViewModel` DataStore integration

---

## Screen List

| Screen | Route | Module |
|--------|-------|--------|
| Dashboard | `home` | `feature:dashboard` |
| Add / Edit Expense | `expense/{id}` | `feature:expense-detail` |
| Scan Receipt | `scanner` | `feature:receipt-scanner` |
| Statistics | `statistics` | `feature:statistics` |
| Settings & Export | `settings` | `feature:settings` |
| Language Picker | `settings/language` | `feature:settings` |

---

## Permissions (AndroidManifest)

```xml
<!-- Camera -->
<uses-permission android:name="android.permission.CAMERA" />

<!-- Gallery read — Android 12 and below -->
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"
    android:maxSdkVersion="32" />

<!-- Media read — Android 13+ -->
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />

<!-- Gallery write — Android 9 and below -->
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"
    android:maxSdkVersion="28" />
```

---

## OCR Regex Rules

```
Amount  : (?i)(total|amount|grand total|toplam|tutar|合计|مجموع|итого|montant|gesamtbetrag)[\s:*]*([0-9]+[.,][0-9]{2})
          fallback: largest currency value in the text
Date    : dd[./\-]MM[./\-]yyyy  |  dd MMM yyyy  |  yyyy-MM-dd
Merchant: First 1–3 lines (all-caps block or large-font text)
```

---

## UI / UX Decisions

- **Color palette**: Material You dynamic color (Android 12+), fixed indigo/teal seed (older devices)
- **Bottom Navigation**: Dashboard · Scan · Statistics · Settings
- **FAB**: "Add Expense" on Dashboard (choose: manual or scan)
- **Empty state**: Onboarding card on first launch
- **OCR failure**: Automatically fall back to manual entry form
- **Date format**: `dd MMMM yyyy` — dynamic via `DateTimeFormatter.ofLocalizedDate(locale)`
- **Amount format**: `NumberFormat.getCurrencyInstance(locale)` — locale-aware separators
- **RTL**: Arabic selection triggers `LayoutDirection.Rtl` via `CompositionLocalProvider`
- **Gallery album**: `"ExpenseTracker"` (English, consistent across all locales)

---

## Testing Strategy

```
Unit        : Use cases, Repository, CsvExporter, OCR regex
UI          : Dashboard list render, form validation (Compose Test)
Integration : Room in-memory DB query tests
```

---

## Definition of Done

- [ ] Step 1: Project compiles, all modules resolve
- [ ] Step 2: Room DB unit tests pass
- [ ] Step 3: Camera opens on a real device, receipt scanned, amount extracted correctly
- [ ] Step 4: Expense added, appears in list, persisted in Room
- [ ] Step 5: CSV file generated, shareable via WhatsApp / email
- [ ] Step 6: All 7 languages switchable, Arabic flips layout to RTL, preference survives app restart
