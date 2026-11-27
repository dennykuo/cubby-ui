# Cubby UI — Laravel Integration

> 在 Laravel 專案中使用 Cubby UI 元件庫的設定指南。

## 推薦方式 (AppServiceProvider + Vite)

只需 2 步，所有資源直接從 `node_modules` 載入，`npm update` 即自動更新。

### 1. 安裝套件

```bash
npm install cubby-ui
```

### 2. 註冊 Blade 元件

在現有的 `AppServiceProvider` 加一行：

```php
<?php
// app/Providers/AppServiceProvider.php

namespace App\Providers;

use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // 從 node_modules 載入 Cubby UI Blade 元件，以 <x-cu.*> 使用
        Blade::anonymousComponentPath(base_path('node_modules/cubby-ui/dist/laravel/components'));
    }
}
```

> 路徑要指到 `components` 資料夾本身（不是 `components/cu`），不需要前綴參數。套件不支援 `<x-cu::button>` 寫法，見下方「疑難排解」。

### 3. 引入 CSS / JS (透過 Vite)

在 `resources/js/app.js` 加入：

```js
import 'cubby-ui/css';  // 引入 Cubby UI 樣式
import 'cubby-ui';       // 引入互動元件 JS (自動初始化)
```

### 4. 使用元件

```blade
<x-cu.button variant="outline" size="sm">Click me</x-cu.button>

<x-cu.card>
  <x-cu.card.header>
    <x-cu.card.title>My Card</x-cu.card.title>
  </x-cu.card.header>
  <x-cu.card.content>Content here</x-cu.card.content>
</x-cu.card>
```

## 更新

所有資源（Blade 元件、CSS、JS）皆從 `node_modules` 載入，一個指令即可更新全部：

```bash
npm update cubby-ui
```

---

## 替代方案：獨立 ServiceProvider

如果偏好將 Cubby UI 註冊放在獨立的 ServiceProvider，而非修改 `AppServiceProvider`：

1. 複製 ServiceProvider：

```bash
cp node_modules/cubby-ui/dist/laravel/CubbyUiServiceProvider.php app/Providers/
```

2. 註冊到 `bootstrap/providers.php`：

```php
return [
    App\Providers\AppServiceProvider::class,
    App\Providers\CubbyUiServiceProvider::class,
];
```

### Monorepo / 自訂路徑

如果 `node_modules` 不在專案根目錄（例如 pnpm workspace、Yarn workspaces），建立 `config/cubby-ui.php` 覆寫路徑：

```php
<?php
// config/cubby-ui.php
return [
    'components_path' => base_path('../../node_modules/cubby-ui/dist/laravel/components'),
];
```

---

## 替代方案：CDN

最簡單的方式，適合快速原型開發。注意：此方式需要手動複製 Blade 元件檔案。

### 1. 引入 CSS / JS

在 layout 中加入 CDN 連結：

```html
<link rel="stylesheet" href="https://unpkg.com/cubby-ui/dist/core/cubby-ui.min.css">
<script src="https://unpkg.com/cubby-ui/dist/core/cubby-ui.min.js"></script>
```

### 2. 複製 Blade 元件

```bash
cp -r node_modules/cubby-ui/dist/laravel/components/cu resources/views/components/cu
```

複製到 `resources/views/components/cu/` 後不需要註冊，同樣以 `<x-cu.*>` 使用。

> 從 `node_modules` 載入時也可以只覆寫單一元件：在 `resources/views/components/cu/` 放同名檔案（例如 `calendar.blade.php`），Laravel 會優先使用專案內的版本，其他元件引用它時（Date Picker 的 `<x-cu.calendar>`）也一樣。

---

## 主題客製

Cubby UI 使用 CSS 變數定義主題色彩，覆寫即可自訂：

```css
/* resources/css/app.css */
:root {
    --color-primary: oklch(0.55 0.2 250);
    --color-primary-foreground: oklch(0.98 0 0);
    --color-secondary: oklch(0.97 0.001 286);
    --color-secondary-foreground: oklch(0.21 0.006 286);
    --radius-lg: 0.5rem;
}
```

### 暗色模式

在 `<html>` 加上 `dark` class 即可啟用暗色模式：

```html
<html class="dark">
```

---

## 動態內容

互動元件由 Livewire（含 `wire:navigate` 與 DOM morph）、HTMX 或 AJAX 動態加入或替換時，在入口呼叫一次 `observe()`，之後新增的元件自動初始化、移除的元件自動清理：

```js
// resources/js/app.js
import 'cubby-ui/css';
import CubbyUI from 'cubby-ui';
CubbyUI.observe();
```

不使用打包工具時，在 `<script>` 加上 `data-cu-observe` 即可。也可以在每次更新後手動呼叫 `CubbyUI.refresh()`。

## JavaScript API

```js
CubbyUI.init()      // 初始化所有互動元件 (頁面載入時自動執行，可重複呼叫)
CubbyUI.destroy()   // 停止所有追蹤與 document 級監聽 (SPA 路由切換前使用)
CubbyUI.refresh()   // 清理已移除元素 + 重新初始化
CubbyUI.observe()   // 監看 DOM 變動，自動初始化 / 清理元件 (Livewire、HTMX)
CubbyUI.get(el)     // 元件實例：浮層類提供 open() / close() / toggle() / isOpen()

// Toast 通知 API
CubbyUI.toast.show({ title: 'Saved!', variant: 'success' })
CubbyUI.toast.promise(fetch('/api/data'), {
    loading: 'Loading...',
    success: 'Done!',
    error: 'Failed'
})
```

## 疑難排解

### `view:cache` 出現 `Unable to locate a class or view for component [cu.calendar]`

註冊的路徑不是 `dist/laravel/components`。`php artisan view:cache`（含 `php artisan optimize`）會編譯註冊路徑下的每個元件，即使專案沒有用到 Date Picker，它內部的 `<x-cu.calendar>` 也必須解析得到。

常見原因是把路徑註冊到 `dist/laravel/components/cu` 並加上 `'cu'` 前綴，以 `<x-cu::button>` 使用。這種寫法套件不支援，請改回上方「註冊 Blade 元件」的寫法，並把專案內的 `x-cu::` 全部換成 `x-cu.`（`<x-cu::card.header>` → `<x-cu.card.header>`，結尾標籤同樣處理）。動態元件的名稱也一樣：`<x-dynamic-component component="cu::badge">` → `component="cu.badge"`，這種字串不含 `x-cu::`，搜尋時要另外找 `cu::`。

暫時無法一次改完全部頁面時，可以先在原本的註冊之外加上正式的那一行，兩種寫法在過渡期都能解析；改完後再移除原本的註冊。

## 更多資訊

- [元件 Blade 語法參考](./components/cu/README.md)
- [元件結構化 metadata](./components/cu/components.json)
- [完整文件](https://github.com/dennykuo/cubby-ui)
