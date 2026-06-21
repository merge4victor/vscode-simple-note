# GiderTakip — Android Gider Takip Uygulaması

## Genel Bakış

Tamamen çevrimdışı çalışan, modüler mimaride geliştirilmiş, yapay zeka destekli fiş tarama özelliğine sahip Android gider takip uygulaması.

---

## Gereksinimler

### Zorunlu Özellikler (MVP)

| # | Özellik | Açıklama |
|---|---------|----------|
| F1 | **OCR ile Fiş Tarama** | ML Kit Text Recognition ile kamera görüntüsünden tutar, tarih, mağaza adı çıkarma |
| F2 | **Galeri Entegrasyonu** | Çekilen fişleri MediaStore API ile "GiderTakipUygulamasi" albümünde saklama |
| F3 | **Manuel Düzenleme Formu** | Tutar, tarih, mağaza, kategori alanlarını içeren Compose formu |
| F4 | **CSV Dışa Aktarma** | Harcamaları CSV'ye dönüştürüp FileProvider/Intent ile paylaşma |
| F5 | **Ana Ekran (Dashboard)** | Harcama listesi, aylık özet, hızlı ekleme FAB |

### Ek Özellikler (Enhancement)

| # | Özellik | Açıklama |
|---|---------|----------|
| E1 | **İstatistik & Grafikler** | Kategoriye ve aya göre pasta/çubuk grafik (Vico kütüphanesi) |
| E2 | **Bütçe Yönetimi** | Kategori bazlı aylık bütçe belirleme ve aşım uyarıları |
| E3 | **Gelişmiş Arama / Filtre** | Tarih aralığı, kategori, tutar ve mağaza adına göre filtreleme |
| E4 | **Karanlık Mod** | Material Design 3 dinamik renk + Aydınlık/Karanlık mod |
| E5 | **Tekrarlayan Giderler** | Kira, fatura gibi aylık sabit giderleri otomatik oluşturma |
| E6 | **Harcama Notları** | Her harcamaya ek not ekleme alanı |
| E7 | **JSON Yedekleme** | Veritabanını JSON'a aktarma ve geri yükleme |
| E8 | **Biyometrik Kilit** | İsteğe bağlı parmak izi / yüz tanıma ile uygulama kilidi |
| E9 | **Para Birimi Seçimi** | ₺ TRY, $ USD, € EUR görüntüleme desteği |
| E10 | **Widget** | Ana ekranda toplam harcama ve hızlı ekleme widget'ı |
| E11 | **Çok Dil Desteği** | Uygulama içi dil seçimi: Türkçe, İngilizce, Çince, Arapça, Rusça, Fransızca, Almanca |

---

## Çok Dil Desteği (E11)

### Desteklenen Diller

| Kod | Dil | Yön | Bayrak |
|-----|-----|-----|--------|
| `tr` | Türkçe | LTR | 🇹🇷 |
| `en` | İngilizce | LTR | 🇬🇧 |
| `zh-CN` | Çince (Basitleştirilmiş) | LTR | 🇨🇳 |
| `ar` | Arapça | **RTL** | 🇸🇦 |
| `ru` | Rusça | LTR | 🇷🇺 |
| `fr` | Fransızca | LTR | 🇫🇷 |
| `de` | Almanca | LTR | 🇩🇪 |

### Teknik Yaklaşım

```
Android 13+ (API 33)  : AppCompatDelegate.setApplicationLocales(LocaleListCompat)
Android 8–12 (API 26–32) : Resources.updateConfiguration() + Activity.recreate()
Tercih Kalıcılığı     : DataStore<Preferences> → "app_language" anahtarı
```

- `LocaleManager` yardımcı sınıfı `core:common` modülünde yer alır
- `SettingsViewModel` dil değişikliğini tetikler; `MainActivity` locale'i uygular
- Arapça seçildiğinde `LayoutDirection.Rtl` otomatik devreye girer (Compose + `android:supportsRtl="true"`)
- Dil değişimi anında **Activity yeniden oluşturulur** (recreate), veri kaybı olmaz

### Kaynak Dizin Yapısı (strings)

```
app/src/main/res/
├── values/strings.xml          ← İngilizce (varsayılan fallback)
├── values-tr/strings.xml       ← Türkçe
├── values-zh-rCN/strings.xml   ← Çince Basitleştirilmiş
├── values-ar/strings.xml       ← Arapça (RTL)
├── values-ru/strings.xml       ← Rusça
├── values-fr/strings.xml       ← Fransızca
└── values-de/strings.xml       ← Almanca
```

### Per-App Language API (Android 13+)

```kotlin
// Dil değiştirme
fun setLocale(languageTag: String) {
    val localeList = LocaleListCompat.forLanguageTags(languageTag)
    AppCompatDelegate.setApplicationLocales(localeList)
    // Sistem tercihlere yazar, Activity.recreate() gerekmez
}

// Mevcut dili okuma
fun getCurrentLocale(): String =
    AppCompatDelegate.getApplicationLocales()[0]?.toLanguageTag() ?: "en"
```

### Ayarlar Ekranı — Dil Seçim UI

```
┌─────────────────────────────────┐
│  Dil / Language                 │
├─────────────────────────────────┤
│  ○ 🇹🇷 Türkçe                   │
│  ● 🇬🇧 English          (aktif) │
│  ○ 🇨🇳 中文 (简体)               │
│  ○ 🇸🇦 العربية                  │
│  ○ 🇷🇺 Русский                  │
│  ○ 🇫🇷 Français                 │
│  ○ 🇩🇪 Deutsch                  │
└─────────────────────────────────┘
```

### OCR — Çok Dilli Tutar Anahtar Kelimeleri

```
Türkçe  : toplam, tutar, genel toplam
İngilizce : total, amount, grand total
Çince   : 合计, 总计, 金额
Arapça  : مجموع, الإجمالي
Rusça   : итого, сумма
Fransızca : total, montant
Almanca : gesamtbetrag, betrag, gesamt
```

> OCR dil bağımsız çalışır; regex tüm dillerin anahtar kelimelerini **aynı anda** tarar.

---

## Teknoloji Yığını

```
Dil              : Kotlin 2.0.x
UI               : Jetpack Compose + Material Design 3
Mimari           : MVVM + Clean Architecture
DI               : Hilt 2.51
Veritabanı       : Room 2.6.x
Tercih Kalıcılığı: DataStore Preferences 1.1.x  (dil, tema, para birimi)
Navigation       : Navigation Compose
Görüntü Yükleme  : Coil 2.x
OCR              : Google ML Kit Text Recognition 16.x
Grafikler        : Vico (papacoelho/vico)
Coroutines       : Kotlin Coroutines + StateFlow/SharedFlow
Tarih/Saat       : java.time (minSdk 26)
Lokalizasyon     : Android Per-App Language API + AppCompatDelegate
Test             : JUnit 5, MockK, Turbine
```

### SDK Hedefleri

```
compileSdk  : 35
minSdk      : 26  (Android 8.0 — java.time ve Scoped Storage)
targetSdk   : 35
```

---

## Modüler Mimari

```
GiderTakip/
├── app/                              ← Uygulama girişi, Hilt, Navigation graph
│
├── buildSrc/                         ← Merkezi Gradle bağımlılık yönetimi
│   └── Dependencies.kt
│
├── core/
│   ├── database/                     ← Room entity, DAO, Database
│   ├── designsystem/                 ← Tema, renkler, tipografi, ortak bileşenler
│   ├── domain/                       ← UseCase'ler, Repository arayüzleri, Domain modeller
│   ├── data/                         ← Repository implementasyonları, DataSource
│   └── common/                       ← Extension fonksiyonlar, yardımcı sınıflar
│
└── feature/
    ├── dashboard/                    ← Ana ekran: harcama listesi, aylık özet
    ├── receipt-scanner/              ← Kamera, OCR, galeri kayıt
    ├── expense-detail/               ← Harcama ekleme/düzenleme formu
    ├── statistics/                   ← Grafikler, analiz ekranı
    └── settings/                     ← Ayarlar, dışa aktarma, bütçe yönetimi
```

---

## Veri Modeli

### Expense (Harcama)

```kotlin
@Entity(tableName = "expenses")
data class ExpenseEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val amount: Double,            // Tutar
    val date: Long,                // Epoch millis
    val merchant: String,          // Mağaza adı
    val category: String,          // Kategori (enum string)
    val imageUri: String? = null,  // Fiş fotoğrafı URI
    val note: String? = null,      // Ek not (E6)
    val isRecurring: Boolean = false, // Tekrarlayan mı? (E5)
    val createdAt: Long = System.currentTimeMillis()
)
```

### Category (Kategori)

```
MARKET, RESTORAN, ULASIM, SAGLIK, EGLENCE,
FATURALAR, GIYIM, ELEKTRONIK, EGITIM, DIGER
```

### Budget (Bütçe) — E2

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

## Geliştirme Adımları

### Adım 1 — Gradle & Proje Altyapısı
- `buildSrc/` ile merkezi versiyon yönetimi
- Tüm modüllerin `build.gradle.kts` dosyaları
- Room, ML Kit, Compose, Hilt, Coil, Vico bağımlılıkları
- `gradle.properties` ve `proguard-rules.pro`

### Adım 2 — `:core:database`
- `ExpenseEntity`, `BudgetEntity`
- `ExpenseDao` (CRUD + Flow queries)
- `GiderTakipDatabase` (Room singleton)
- `CategoryConverter` (TypeConverter)

### Adım 3 — `:feature:receipt-scanner`
- `CameraX` ile fotoğraf çekme
- `MediaStore` ile "GiderTakipUygulamasi" albümüne kayıt
- ML Kit `TextRecognizer` entegrasyonu
- Regex ile `amount`, `date`, `merchant` çıkarma
- `ScannerViewModel` + `ScannerScreen`

### Adım 4 — Dashboard & Expense Detail
- `:core:domain` UseCase'leri
- `:feature:dashboard` — harcama listesi, aylık toplam, FAB
- `:feature:expense-detail` — Compose formu, kategori seçici, tarih picker
- Room → StateFlow → Compose bağlantısı

### Adım 5 — CSV Export & Share
- `:feature:settings` içinde `CsvExporter`
- `FileProvider` yapılandırması
- `Intent.ACTION_SEND` ile paylaşım
- İsteğe bağlı: tarih aralığı filtreli export

### Adım 6 — Çok Dil Desteği (E11)
- `gradle/libs.versions.toml`'a DataStore bağımlılığı ekleme
- `core:common/LocaleManager.kt` — Per-App Language API sarmalayıcı
- `app/src/main/res/values-{tr,zh-rCN,ar,ru,fr,de}/strings.xml` — 7 dil kaynağı
- `AndroidManifest.xml` `<locale-config>` ve `supportsRtl="true"` güncelleme
- `feature:settings/LanguageScreen.kt` — RadioButton'lı dil seçim ekranı
- `SettingsViewModel` DataStore entegrasyonu

---

## Ekran Listesi

| Ekran | Rota | Modül |
|-------|------|-------|
| Ana Ekran (Dashboard) | `home` | `feature:dashboard` |
| Harcama Ekle/Düzenle | `expense/{id}` | `feature:expense-detail` |
| Fiş Tara | `scanner` | `feature:receipt-scanner` |
| İstatistikler | `statistics` | `feature:statistics` |
| Ayarlar & Dışa Aktar | `settings` | `feature:settings` |

---

## İzinler (AndroidManifest)

```xml
<!-- Kamera -->
<uses-permission android:name="android.permission.CAMERA" />

<!-- Galeri okuma (Android 12 ve altı) -->
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"
    android:maxSdkVersion="32" />

<!-- Medya okuma (Android 13+) -->
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />

<!-- Galeri yazma (Android 9 ve altı) -->
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"
    android:maxSdkVersion="28" />
```

---

## OCR Regex Kuralları

```
Tutar   : (?i)(toplam|total|tutar|amount|genel toplam)[\s:*]*([0-9]+[.,][0-9]{2})
         veya en büyük para değeri (fallback)
Tarih   : dd[./\-]MM[./\-]yyyy  |  dd MMM yyyy  |  yyyy-MM-dd
Mağaza  : İlk 1-3 satır (büyük harfli veya tümü büyük blok)
```

---

## UI/UX Kararları

- **Renk paleti**: Material You dinamik renk (Android 12+), sabit mor/lacivert tema (eski sürümler)
- **Bottom Navigation**: Dashboard · Tara · İstatistik · Ayarlar
- **FAB**: Dashboard'da "Harcama Ekle" (manuel veya tarama seç)
- **Boş Durum**: İlk kullanımda onboarding kartı
- **Hata Durumu**: OCR başarısız → otomatik manuel forma geç
- **Tarih Formatı**: `dd MMMM yyyy` — seçili locale'e göre dinamik (`DateTimeFormatter.ofLocalizedDate`)
- **Para Formatı**: `NumberFormat.getCurrencyInstance(locale)` — locale'e uygun ondalık ve para birimi
- **RTL Desteği**: Arapça seçildiğinde `CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl)` ile tam RTL
- **İlk Açılış**: Sistem dilini oku → destekleniyorsa uygula, değilse İngilizce

---

## Test Stratejisi

```
Unit Test   : UseCase, Repository, CsvExporter, Regex fonksiyonları
UI Test     : Dashboard liste render, form validasyon (Compose Test)
Integration : Room in-memory DB sorgu testleri
```

---

## Tamamlanma Kriterleri (Definition of Done)

- [ ] Adım 1: Proje derleniyor, tüm modüller bağlanıyor
- [ ] Adım 2: Room DB unit testleri geçiyor
- [ ] Adım 3: Gerçek cihazda kamera açılıyor, fiş taranıyor, tutar doğru çıkarılıyor
- [ ] Adım 4: Harcama eklenip liste'de görünüyor, Room'dan geliyor
- [ ] Adım 5: CSV dosyası oluşuyor, WhatsApp ile paylaşılabiliyor
- [ ] Adım 6: 7 dil arasında geçiş yapılabiliyor, Arapça'da UI sağdan sola dönüyor, tercih uygulama yeniden başlatıldığında korunuyor
