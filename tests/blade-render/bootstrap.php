<?php

/**
 * Blade render harness 共用的最小 Laravel view 環境（render.php、render-cases.php）。
 * 註冊方式與文件及 stubs/laravel/CubbyUiServiceProvider.php 相同：只傳 components 路徑、不帶前綴，以 <x-cu.*> 使用。
 */

require_once __DIR__ . '/vendor/autoload.php';

use Illuminate\Config\Repository as Config;
use Illuminate\Container\Container;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\View\Factory as FactoryContract;
use Illuminate\Events\Dispatcher;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Facade;
use Illuminate\View\Compilers\BladeCompiler;
use Illuminate\View\Engines\CompilerEngine;
use Illuminate\View\Engines\EngineResolver;
use Illuminate\View\Engines\PhpEngine;
use Illuminate\View\Factory;
use Illuminate\View\FileViewFinder;

/**
 * @return string 編譯快取目錄
 */
function bootBlade(string $componentsPath): string
{
    // 與 Laravel HandleExceptions 相同：除 deprecation 與以 @ 抑制的錯誤外，一律轉為 ErrorException
    error_reporting(E_ALL);
    set_error_handler(function (int $level, string $message, string $file = '', int $line = 0) {
        if (in_array($level, [E_DEPRECATED, E_USER_DEPRECATED], true) || !(error_reporting() & $level)) {
            return true;
        }
        throw new ErrorException($message, 0, $level, $file, $line);
    });

    // ── 最小 Laravel view 環境 ─────────────────────────────

    $cachePath = sys_get_temp_dir() . '/cubby-ui-blade-render-' . getmypid();
    $files = new Filesystem;
    $files->ensureDirectoryExists($cachePath);

    $app = new Container;
    Container::setInstance($app);
    Facade::setFacadeApplication($app);

    $events = new Dispatcher($app);
    $compiler = new BladeCompiler($files, $cachePath);

    $resolver = new EngineResolver;
    $resolver->register('blade', fn () => new CompilerEngine($compiler, $files));
    $resolver->register('php', fn () => new PhpEngine($files));

    $factory = new Factory($resolver, new FileViewFinder($files, [$cachePath]), $events);
    $factory->setContainer($app);

    $app->instance('files', $files);
    $app->instance('events', $events);
    $app->instance('config', new Config(['view.compiled' => $cachePath]));
    $app->instance('blade.compiler', $compiler);
    $app->instance(BladeCompiler::class, $compiler);
    $app->instance('view', $factory);
    $app->instance(FactoryContract::class, $factory);
    // ComponentTagCompiler 猜測 class-based 元件時需要 Application::getNamespace()
    $app->instance(Application::class, new class {
        public function getNamespace(): string
        {
            return 'App\\';
        }
    });

    Blade::anonymousComponentPath($componentsPath);

    return $cachePath;
}
