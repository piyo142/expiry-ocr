// キャッシュのバージョン
const CACHE = 'expiry-ocr-v5';

// オフラインで保存するファイル
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",

  // 原材料マスタ検索
  "./master.csv",
  "./master-search.js",
  "./master-ui.js",

  // OCR本体
  "./vendor/tesseract.min.js",
  "./vendor/worker.min.js",

  // OCRエンジン
  "./vendor/tesseract-core.wasm.js",
  "./vendor/tesseract-core-simd.wasm.js",
  "./vendor/tesseract-core-lstm.wasm.js",
  "./vendor/tesseract-core-simd-lstm.wasm.js",

  // 日本語・英語OCRデータ
  "./vendor/lang/jpn.traineddata.gz",
  "./vendor/lang/eng.traineddata.gz"
];

// インストール時にファイルを保存
self.addEventListener('install', event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);

      for (const file of ASSETS) {
        const response = await fetch(file, {
          cache: 'reload'
        });

        if (!response.ok) {
          throw new Error('保存失敗: ' + file);
        }

        await cache.put(file, response);
      }

      await self.skipWaiting();
    })()
  );
});

// 新しいバージョンを有効化
self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(key =>
            key.startsWith('expiry-ocr-') &&
            key !== CACHE
          )
          .map(key => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

// オフライン時は保存済みファイルを使用
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request);
    })
  );
});