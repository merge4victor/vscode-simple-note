# Expense Tracker — Project File Structure

```
ExpenseTracker/
│
├── buildSrc/
│   └── src/main/kotlin/
│       ├── Dependencies.kt          ← All library versions
│       └── Plugins.kt               ← Plugin IDs
│
├── app/
│   ├── src/main/
│   │   ├── AndroidManifest.xml
│   │   ├── java/com/expensetracker/
│   │   │   ├── ExpenseTrackerApp.kt       ← Hilt @HiltAndroidApp
│   │   │   ├── MainActivity.kt            ← NavHost entry point
│   │   │   ├── navigation/
│   │   │   │   └── AppNavGraph.kt         ← All routes
│   │   │   └── di/
│   │   │       └── AppModule.kt
│   │   └── res/
│   │       ├── xml/
│   │       │   ├── file_provider_paths.xml  ← FileProvider paths
│   │       │   └── locale_config.xml        ← Supported locales list (API 33+)
│   │       ├── values/
│   │       │   └── strings.xml              ← English (default fallback)
│   │       ├── values-tr/
│   │       │   └── strings.xml              ← Turkish
│   │       ├── values-zh-rCN/
│   │       │   └── strings.xml              ← Chinese Simplified
│   │       ├── values-ar/
│   │       │   └── strings.xml              ← Arabic (RTL)
│   │       ├── values-ru/
│   │       │   └── strings.xml              ← Russian
│   │       ├── values-fr/
│   │       │   └── strings.xml              ← French
│   │       └── values-de/
│   │           └── strings.xml              ← German
│   └── build.gradle.kts
│
├── core/
│   │
│   ├── database/
│   │   ├── src/main/java/com/expensetracker/core/database/
│   │   │   ├── entity/
│   │   │   │   ├── ExpenseEntity.kt       ← Room @Entity
│   │   │   │   └── BudgetEntity.kt        ← Room @Entity
│   │   │   ├── dao/
│   │   │   │   ├── ExpenseDao.kt          ← CRUD + Flow queries
│   │   │   │   └── BudgetDao.kt
│   │   │   ├── converter/
│   │   │   │   └── CategoryConverter.kt   ← @TypeConverter
│   │   │   └── ExpenseTrackerDatabase.kt  ← @Database singleton
│   │   └── build.gradle.kts
│   │
│   ├── designsystem/
│   │   ├── src/main/java/com/expensetracker/core/designsystem/
│   │   │   ├── theme/
│   │   │   │   ├── Color.kt               ← Color palette
│   │   │   │   ├── Theme.kt               ← MaterialTheme wrapper
│   │   │   │   └── Type.kt                ← Typography
│   │   │   └── component/
│   │   │       ├── ExpenseCard.kt         ← Expense list card
│   │   │       ├── CategoryChip.kt        ← Category label chip
│   │   │       ├── AmountText.kt          ← Currency-formatted text
│   │   │       └── LoadingIndicator.kt
│   │   └── build.gradle.kts
│   │
│   ├── domain/
│   │   ├── src/main/java/com/expensetracker/core/domain/
│   │   │   ├── model/
│   │   │   │   ├── Expense.kt             ← Domain model
│   │   │   │   ├── Budget.kt
│   │   │   │   └── Category.kt            ← Enum (GROCERY, RESTAURANT…)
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
│   │   ├── src/main/java/com/expensetracker/core/data/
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
│       ├── src/main/java/com/expensetracker/core/common/
│       │   ├── extension/
│       │   │   ├── DateExtensions.kt      ← Long.toFormattedDate(locale)
│       │   │   └── DoubleExtensions.kt    ← Double.toCurrencyString(locale)
│       │   └── util/
│       │       ├── CsvExporter.kt         ← CSV generation engine
│       │       ├── LocaleManager.kt       ← Per-App Language API wrapper
│       │       └── Result.kt              ← sealed class Result<T>
│       └── build.gradle.kts
│
└── feature/
    │
    ├── dashboard/
    │   ├── src/main/java/com/expensetracker/feature/dashboard/
    │   │   ├── ui/
    │   │   │   ├── DashboardScreen.kt     ← Home screen Composable
    │   │   │   ├── ExpenseListItem.kt     ← List row item
    │   │   │   └── MonthlySummaryCard.kt  ← Monthly summary card
    │   │   └── viewmodel/
    │   │       └── DashboardViewModel.kt
    │   └── build.gradle.kts
    │
    ├── receipt-scanner/
    │   ├── src/main/java/com/expensetracker/feature/scanner/
    │   │   ├── ui/
    │   │   │   ├── ScannerScreen.kt       ← Camera preview + controls
    │   │   │   └── ScanResultScreen.kt    ← OCR result + editable fields
    │   │   ├── viewmodel/
    │   │   │   └── ScannerViewModel.kt
    │   │   ├── camera/
    │   │   │   └── CameraManager.kt       ← CameraX wrapper
    │   │   └── ocr/
    │   │       ├── OcrProcessor.kt        ← ML Kit integration
    │   │       └── TextExtractor.kt       ← Regex data extraction
    │   └── build.gradle.kts
    │
    ├── expense-detail/
    │   ├── src/main/java/com/expensetracker/feature/expense/
    │   │   ├── ui/
    │   │   │   ├── ExpenseDetailScreen.kt ← Add / Edit form
    │   │   │   ├── CategorySelector.kt    ← Chip group
    │   │   │   └── DatePickerDialog.kt    ← Material3 DatePicker
    │   │   └── viewmodel/
    │   │       └── ExpenseDetailViewModel.kt
    │   └── build.gradle.kts
    │
    ├── statistics/
    │   ├── src/main/java/com/expensetracker/feature/statistics/
    │   │   ├── ui/
    │   │   │   ├── StatisticsScreen.kt    ← Charts screen
    │   │   │   ├── CategoryPieChart.kt    ← Pie chart by category
    │   │   │   └── MonthlyBarChart.kt     ← Monthly bar chart
    │   │   └── viewmodel/
    │   │       └── StatisticsViewModel.kt
    │   └── build.gradle.kts
    │
    └── settings/
        ├── src/main/java/com/expensetracker/feature/settings/
        │   ├── ui/
        │   │   ├── SettingsScreen.kt      ← Settings list (language, theme, budget)
        │   │   ├── LanguageScreen.kt      ← 7-language picker (RadioButton list)
        │   │   └── BudgetScreen.kt        ← Per-category budget management
        │   └── viewmodel/
        │       └── SettingsViewModel.kt   ← DataStore language/theme preferences
        └── build.gradle.kts
```

---

## Module Dependency Graph

```
app
 ├── feature:dashboard       → core:domain, core:designsystem
 ├── feature:receipt-scanner → core:domain, core:designsystem, core:common
 ├── feature:expense-detail  → core:domain, core:designsystem
 ├── feature:statistics      → core:domain, core:designsystem
 └── feature:settings        → core:domain, core:designsystem, core:common

core:data
 ├── core:domain
 └── core:database

core:domain       (pure Kotlin — no Android dependency)
core:database     → core:domain
core:designsystem → (Compose + Material3 only)
core:common       → (Kotlin stdlib + Context + DataStore)
                    └── LocaleManager  ← consumed by feature:settings
```

---

## Files Created in Step 1

```
settings.gradle.kts
gradle/libs.versions.toml        ← Room, ML Kit, Compose, Hilt, DataStore…
build.gradle.kts (root)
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

## Files Created in Step 6 (Multi-Language)

```
app/src/main/res/xml/locale_config.xml
app/src/main/res/values/strings.xml           (English — default)
app/src/main/res/values-tr/strings.xml        (Turkish)
app/src/main/res/values-zh-rCN/strings.xml    (Chinese Simplified)
app/src/main/res/values-ar/strings.xml        (Arabic)
app/src/main/res/values-ru/strings.xml        (Russian)
app/src/main/res/values-fr/strings.xml        (French)
app/src/main/res/values-de/strings.xml        (German)
core/common/.../util/LocaleManager.kt
feature/settings/.../ui/LanguageScreen.kt
```
