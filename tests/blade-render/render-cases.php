<?php

/**
 * 批次渲染 Blade 元件（等價比對用，scripts/spec/parity.mjs 呼叫）。
 *
 * 用法：php tests/blade-render/render-cases.php <dist/laravel/components> <cases.json>
 * cases.json：[{ "id": "...", "tag": "cu.button", "props": { "variant": "outline" },
 *                "attrs": { "class": "…" }, "slots": { "default": "…", "nav": "…" } }]
 * 輸出（stdout）：{ "<id>": { "html": "…" } | { "error": "…" } }
 */

require __DIR__ . '/bootstrap.php';

use Illuminate\Filesystem\Filesystem;
use Illuminate\Support\Facades\Blade;

$componentsPath = realpath($argv[1] ?? '');
$cases = json_decode(file_get_contents($argv[2] ?? 'php://stdin'), true);
if ($componentsPath === false || !is_array($cases)) {
    fwrite(STDERR, "用法：php render-cases.php <components> <cases.json>\n");
    exit(2);
}
$cachePath = bootBlade($componentsPath);

function kebabName(string $name): string
{
    return strtolower(preg_replace('/[A-Z]/', '-$0', $name));
}

$results = [];
foreach ($cases as $case) {
    $tag = 'x-' . $case['tag'];
    $attrs = '';
    foreach ($case['props'] ?? [] as $name => $value) {
        $attrs .= ' :' . kebabName($name) . '="$__p[' . var_export($name, true) . ']"';
    }
    foreach ($case['attrs'] ?? [] as $name => $value) {
        $attrs .= ' ' . $name . '="' . htmlspecialchars($value, ENT_QUOTES) . '"';
    }
    $inner = '';
    foreach ($case['slots'] ?? [] as $name => $content) {
        $inner .= $name === 'default' ? $content : "<x-slot:{$name}>{$content}</x-slot:{$name}>";
    }
    $template = "<{$tag}{$attrs}>{$inner}</{$tag}>";
    try {
        $results[$case['id']] = ['html' => Blade::render($template, ['__p' => $case['props'] ?? []], deleteCachedView: true)];
    } catch (Throwable $e) {
        $results[$case['id']] = ['error' => get_class($e) . ': ' . preg_replace('/\s*\(View: .*\)$/s', '', $e->getMessage())];
    }
}

(new Filesystem)->deleteDirectory($cachePath);
echo json_encode($results, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
