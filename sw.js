"use strict";

// The service worker: a helper script that runs separately from the page.
// It keeps a copy of the app's files, so the app opens without the internet.
// Your cards are not in here. app.js saves those separately.

// The version is on the end. Raise it (v2, v3...) whenever the app changes, so
// phones save a complete fresh set of files and delete the old one.
const CACHE_PREFIX = "practice-cards-files";
const CACHE_NAME = CACHE_PREFIX + "-v2";

// Everything the app needs to run. Add any new file to this list.
const FILES = [
  "./",
  "index.html",
  "style.css",
  "starter-cards.js",
  "app.js",
  "manifest.webmanifest",
  "images/background.jpg",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

// How long to wait for a slow connection before using the saved copy.
const LONGEST_WAIT = 2000; // Milliseconds, so 2 seconds.

// Runs when the service worker is first installed: save a copy of every file.
self.addEventListener("install", (event) => {
  event.waitUntil(saveAllFiles());
  self.skipWaiting(); // Use this version straight away.
});

async function saveAllFiles() {
  const cache = await caches.open(CACHE_NAME);
  // "reload" means: get a fresh copy, not one the browser kept earlier.
  await cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })));
}

// Runs when this version takes over: delete the files saved by older versions.
// It only touches this app's own caches, and never your saved cards.
self.addEventListener("activate", (event) => {
  event.waitUntil(deleteOldFiles());
});

async function deleteOldFiles() {
  const names = await caches.keys();
  const old = names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
  await Promise.all(old.map((name) => caches.delete(name)));
}

// Runs each time the page asks for a file.
self.addEventListener("fetch", (event) => {
  const isOurs = event.request.url.startsWith(self.registration.scope);
  if (event.request.method !== "GET" || !isOurs) return;

  const download = downloadAndSave(event.request.url);
  event.respondWith(newestAvailable(event.request.url, download));
  // Let a slow download finish, so the saved copy is ready for next time.
  event.waitUntil(download.catch(() => {}));
});

async function downloadAndSave(url) {
  // "no-cache" means: check with the server that the file is up to date.
  const response = await fetch(url, { cache: "no-cache" });
  if (response.ok) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(url, response.clone());
  }
  return response;
}

// Uses the downloaded file, or the saved copy if offline, too slow or broken.
async function newestAvailable(url, download) {
  const cache = await caches.open(CACHE_NAME);
  const saved = await cache.match(url, { ignoreSearch: true });
  if (!saved) return download;

  const tooSlow = new Promise((resolve) => setTimeout(resolve, LONGEST_WAIT, saved));
  try {
    const response = await Promise.race([download, tooSlow]);
    return response.ok ? response : saved;
  } catch (error) {
    return saved; // No internet.
  }
}
