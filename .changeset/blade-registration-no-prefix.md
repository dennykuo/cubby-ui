---
"cubby-ui": minor
---

**Laravel Blade** 註冊說明改為只傳路徑 `Blade::anonymousComponentPath(base_path('node_modules/cubby-ui/dist/laravel/components'))`，拿掉沒有作用、卻讓人以為能寫 `<x-cu::button>` 的 `'cu'` 前綴（README、Laravel 指南、文檔站、`CubbyUiServiceProvider.php` 與 Blade AI 文件同步更新，`dist/laravel/components/cu/components.json` 的 `setup` 新增 `register` / `registerNote`）。元件寫法維持 `<x-cu.*>`，照原本說明註冊的專案不受影響；重新複製 `CubbyUiServiceProvider.php` 後，只在帶前綴時才能用的 `<x-cu::cu.*>`（文件從未使用）不再解析。套件不支援 `<x-cu::*>`：把路徑註冊到 `components/cu` 時，`php artisan view:cache`（含 `optimize`）會在 Date Picker 拋出 `Unable to locate a class or view for component [cu.calendar]`，遷移方式見 Laravel 指南與文檔站 Laravel 頁的「疑難排解」
