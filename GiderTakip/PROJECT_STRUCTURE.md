# GiderTakip — Proje Dosya Yapısı

```
GiderTakip/
│
├── buildSrc/
│   └── src/main/kotlin/
│       ├── Dependencies.kt          ← Tüm kütüphane versiyonları
│       └── Plugins.kt               ← Plugin ID'leri
│
├── app/
│   ├── src/main/
│   │   ├── AndroidManifest.xml
│   │   ├── java/com/gidertakip/
│   │   │   ├── GiderTakipApplication.kt   ← Hilt @HiltAndroidApp
│   │   │   ├── MainActivity.kt            ← NavHost başlangıcı
│   │   │   ├── navigation/
│   │   │   │   └── AppNavGraph.kt         ← Tüm rotalar
│   │   │   └── di/
│   │   │       └── AppModule.kt
│   │   └── res/
│   │       ├── xml/
│   │       │   ├── file_provider_paths.xml  ← FileProvider yolları
│   │       │   └── locale_config.xml        ← Desteklenen diller listesi (API 33+)
│   │       └── values/
│   │           └── strings.xml              ← İngilizce (varsayılan fallback)
│   │       └── values-tr/
│   │           └── strings.xml              ← Türkçe
│   │       └── values-zh-rCN/
│   │           └── strings.xml              ← Çince (Basitleştirilmiş)
│   │       └── values-ar/
│   │           └── strings.xml              ← Arapça (RTL)
│   │       └── values-ru/
│   │           └── strings.xml              ← Rusça
│   │       └── values-fr/
│   │           └── strings.xml              ← Fransızca
│   │       └── values-de/
│   │           └── strings.xml              ← Almanca
│   └── build.gradle.kts
│
├── core/
│   │
│   ├── database/
│   │   ├── src/main/java/com/gidertakip/core/database/
│   │   │   ├── entity/
│   │   │   │   ├── ExpenseEntity.kt       ← Room @Entity
│   │   │   │   └── BudgetEntity.kt        ← Room @Entity
│   │   │   ├── dao/
│   │   │   │   ├── ExpenseDao.kt          ← CRUD + Flow sorguları
│   │   │   │   └── BudgetDao.kt
│   │   │   ├── converter/
│   │   │   │   └── CategoryConverter.kt   ← @TypeConverter
│   │   │   └── GiderTakipDatabase.kt      ← @Database singleton
│   │   └── build.gradle.kts
│   │
│   ├── designsystem/
│   │   ├── src/main/java/com/gidertakip/core/designsystem/
│   │   │   ├── theme/
│   │   │   │   ├── Color.kt               ← Renk paleti
│   │   │   │   ├── Theme.kt               ← MaterialTheme wrapper
│   │   │   │   └── Type.kt                ← Tipografi
│   │   │   └── component/
│   │   │       ├── GiderCard.kt           ← Harcama listesi kartı
│   │   │       ├── CategoryChip.kt        ← Kategori etiketi
│   │   │       ├── AmountText.kt          ← Para birimi formatlı metin
│   │   │       └── LoadingIndicator.kt
│   │   └── build.gradle.kts
│   │
│   ├── domain/
│   │   ├── src/main/java/com/gidertakip/core/domain/
│   │   │   ├── model/
│   │   │   │   ├── Expense.kt             ← Domain modeli
│   │   │   │   ├── Budget.kt
│   │   │   │   └── Category.kt            ← Enum
│   │   │   ├── repository/
│   │   │   │   ├── ExpenseRepository.kt   ← Interface
│   │   │   │   └── BudgetRepository.kt    ← Interface
│   │   │   └── usecase/
│   │   │       ├── GetExpensesUseCase.kt
│   │   │       ├── AddExpenseUseCase.kt
│   │   │       ├── UpdateExpenseUseCase.kt
│   │   │       ├── DeleteExpenseUseCase.kt
│   │   │       ├── GetMonthlyTotalUseCase.kt
│   │   │       ├── GetExpensesByCategoryUseCase.kt
│   │   │       └── ExportToCsvUseCase.kt
│   │   └── build.gradle.kts
│   │
│   ├── data/
│   │   ├── src/main/java/com/gidertakip/core/data/
│   │   │   ├── repository/
│   │   │   │   ├── ExpenseRepositoryImpl.kt
│   │   │   │   └── BudgetRepositoryImpl.kt
│   │   │   ├── datasource/
│   │   │   │   └── LocalExpenseDataSource.kt
│   │   │   ├── mapper/
│   │   │   │   └── ExpenseMapper.kt       ← Entity ↔ Domain
│   │   │   └── di/
│   │   │       └── DataModule.kt          ← Hilt @Module
│   │   └── build.gradle.kts
│   │
│   └── common/
│       ├── src/main/java/com/gidertakip/core/common/
│       │   ├── extension/
│       │   │   ├── DateExtensions.kt      ← Long.toFormattedDate(locale)
│       │   │   └── DoubleExtensions.kt    ← Double.toCurrencyString(locale)
│       │   └── util/
│       │       ├── CsvExporter.kt         ← CSV oluşturma motoru
│       │       ├── LocaleManager.kt       ← Per-App Language API sarmalayıcı
│       │       └── Result.kt              ← sealed class Result<T>
│       └── build.gradle.kts
│
└── feature/
    │
    ├── dashboard/
    │   ├── src/main/java/com/gidertakip/feature/dashboard/
    │   │   ├── ui/
    │   │   │   ├── DashboardScreen.kt     ← Ana ekran Composable
    │   │   │   ├── ExpenseListItem.kt     ← Liste öğesi
    │   │   │   └── MonthlySummaryCard.kt  ← Aylık özet kartı
    │   │   └── viewmodel/
    │   │       └── DashboardViewModel.kt
    │   └── build.gradle.kts
    │
    ├── receipt-scanner/
    │   ├── src/main/java/com/gidertakip/feature/scanner/
    │   │   ├── ui/
    │   │   │   ├── ScannerScreen.kt       ← Kamera önizleme + kontroller
    │   │   │   └── ScanResultScreen.kt    ← OCR sonucu + düzenleme
    │   │   ├── viewmodel/
    │   │   │   └── ScannerViewModel.kt
    │   │   ├── camera/
    │   │   │   └── CameraManager.kt       ← CameraX wrapper
    │   │   └── ocr/
    │   │       ├── OcrProcessor.kt        ← ML Kit entegrasyonu
    │   │       └── TextExtractor.kt       ← Regex ile veri çıkarma
    │   └── build.gradle.kts
    │
    ├── expense-detail/
    │   ├── src/main/java/com/gidertakip/feature/expense/
    │   │   ├── ui/
    │   │   │   ├── ExpenseDetailScreen.kt ← Ekle/Düzenle formu
    │   │   │   ├── CategorySelector.kt    ← Chip grubu
    │   │   │   └── DatePickerDialog.kt    ← Material3 DatePicker
    │   │   └── viewmodel/
    │   │       └── ExpenseDetailViewModel.kt
    │   └── build.gradle.kts
    │
    ├── statistics/
    │   ├── src/main/java/com/gidertakip/feature/statistics/
    │   │   ├── ui/
    │   │   │   ├── StatisticsScreen.kt    ← Grafik ekranı
    │   │   │   ├── CategoryPieChart.kt    ← Pasta grafik
    │   │   │   └── MonthlyBarChart.kt     ← Aylık çubuk grafik
    │   │   └── viewmodel/
    │   │       └── StatisticsViewModel.kt
    │   └── build.gradle.kts
    │
    └── settings/
        ├── src/main/java/com/gidertakip/feature/settings/
        │   ├── ui/
        │   │   ├── SettingsScreen.kt      ← Ayarlar listesi (dil, tema, bütçe)
        │   │   ├── LanguageScreen.kt      ← 7 dil seçim ekranı (RadioButton listesi)
        │   │   └── BudgetScreen.kt        ← Kategori bütçe yönetimi
        │   └── viewmodel/
        │       └── SettingsViewModel.kt   ← DataStore dil/tema tercihleri
        └── build.gradle.kts
```

---

## Modül Bağımlılık Grafiği

```
app
 ├── feature:dashboard      → core:domain, core:designsystem
 ├── feature:receipt-scanner → core:domain, core:designsystem, core:common
 ├── feature:expense-detail  → core:domain, core:designsystem
 ├── feature:statistics      → core:domain, core:designsystem
 └── feature:settings        → core:domain, core:designsystem, core:common

core:data
 ├── core:domain
 └── core:database

core:domain  (saf Kotlin — Android bağımlılığı yok)
core:database → core:domain
core:designsystem → (yalnızca Compose + Material3)
core:common → (Kotlin stdlib + Context + DataStore)
             └── LocaleManager  ← feature:settings tarafından kullanılır
```

---

## Adım 1'de Oluşturulacak Dosyalar

```
settings.gradle.kts          ← Modül include listesi
gradle/libs.versions.toml    ← Version catalog (Room, ML Kit, Compose, DataStore…)
build.gradle.kts (root)      ← Ortak plugin bloğu
app/build.gradle.kts
core/database/build.gradle.kts
core/designsystem/build.gradle.kts
core/domain/build.gradle.kts
core/data/build.gradle.kts
core/common/build.gradle.kts
feature/dashboard/build.gradle.kts
feature/receipt-scanner/build.gradle.kts
feature/expense-detail/build.gradle.kts
feature/statistics/build.gradle.kts
feature/settings/build.gradle.kts
```

## Adım 6'da Oluşturulacak Dosyalar (Çok Dil)

```
app/src/main/res/xml/locale_config.xml
app/src/main/res/values/strings.xml          (İngilizce — fallback)
app/src/main/res/values-tr/strings.xml       (Türkçe)
app/src/main/res/values-zh-rCN/strings.xml   (Çince Basitleştirilmiş)
app/src/main/res/values-ar/strings.xml       (Arapça)
app/src/main/res/values-ru/strings.xml       (Rusça)
app/src/main/res/values-fr/strings.xml       (Fransızca)
app/src/main/res/values-de/strings.xml       (Almanca)
core/common/.../util/LocaleManager.kt
feature/settings/.../ui/LanguageScreen.kt
```
