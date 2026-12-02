(() => {
  "use strict";

  /* ==========================================================
     Konstanta & helper umum
     ========================================================== */

  const DB_NAME = "novelku-db";
  const DB_VERSION = 3;

  const DEFAULT_SETTINGS = {
    theme: "dark",
    fontSize: 19,
    lineHeight: 1.85,
    fontFamily: "serif",
    width: 760,
    ttsVoice: "",
    ttsRate: 1,
    focusMode: false
  };

  const SUPPORTED_EXT = ["txt", "md", "markdown", "text", "html", "htm", "pdf"];
  const HIGHLIGHT_COLORS = ["yellow", "green", "blue", "pink"];
  const HIGHLIGHT_LABELS = { yellow: "kuning", green: "hijau", blue: "biru", pink: "pink" };
  const CLOUD_STORAGE_KEY = "novelku-cloud-config";
  const DEVICE_STORAGE_KEY = "novelku-device-id";
  const COMMENT_NAME_KEY = "novelku-comment-name";
  const NOVEL_GENRES = [
    "Fantasi",
    "Romansa",
    "Petualangan",
    "Misteri",
    "Horor",
    "Sci-Fi",
    "Drama",
    "Komedi",
    "Slice of Life",
    "Action",
    "Sejarah",
    "Lainnya"
  ];
  const NOVEL_STATUSES = [
    { value: "ongoing", label: "Sedang berjalan" },
    { value: "completed", label: "Selesai" },
    { value: "hiatus", label: "Hiatus" }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const ENTITIES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ENTITIES[char]);
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function debounce(fn, wait) {
    let timer = null;
    let lastArgs = [];

    function debounced(...args) {
      lastArgs = args;
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        fn(...lastArgs);
      }, wait);
    }

    debounced.flush = async () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
        await fn(...lastArgs);
      }
    };

    return debounced;
  }

  function formatDate(timestamp) {
    if (!timestamp) return "—";
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(new Date(timestamp));
  }

  function formatDateTime(timestamp) {
    if (!timestamp) return "—";
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(timestamp));
  }

  function dateKey(timestamp = Date.now()) {
    const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }

  function shiftDateKey(key, days) {
    const [year, month, day] = String(key).split("-").map(Number);
    const date = new Date(year, (month || 1) - 1, day || 1);
    date.setDate(date.getDate() + days);
    return dateKey(date);
  }

  function formatDuration(seconds) {
    const total = Math.floor(Number(seconds) || 0);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    if (hours) return `${hours} jam ${minutes} menit`;
    if (minutes) return `${minutes} menit`;
    return `${total} detik`;
  }

  function formatNumber(value) {
    return Number(value || 0).toLocaleString("id-ID");
  }

  function formatSize(bytes) {
    const size = Number(bytes || 0);
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  function wordCount(text) {
    return (String(text || "").trim().match(/\S+/g) || []).length;
  }

  const ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    upload: '<path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.56V21h-4v-.08a1.7 1.7 0 0 0-1-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06L4.2 16.93l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3v-4h.08A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3.04V3h4v.08A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.13.6.66 1 1.28 1H21v4h-.08c-.62 0-1.15.4-1.28 1Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    left: '<path d="M15 18l-6-6 6-6"/>',
    right: '<path d="M9 18l6-6-6-6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    download: '<path d="M12 4v12m0 0 4.5-4.5M12 16l-4.5-4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7"/><path d="M10 11v5M14 11v5"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    check: '<path d="m5 12 4 4 10-10"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4V4Z"/>',
    highlighter: '<path d="m4 20 4.5-1 10-10-3.5-3.5-10 10Z"/><path d="m14 6.5 3.5 3.5M4 20h16"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
    play: '<path d="M8 5v14l11-7Z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="1"/>',
    focus: '<path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/><circle cx="12" cy="12" r="2.5"/>',
    flame: '<path d="M12 3c1.2 3-2 4-2 7a2 2 0 0 0 4 0c3 3 3 6 1 8a5 5 0 0 1-8-4c0-4 5-5 5-11Z"/>',
    up: '<path d="m6 14 6-6 6 6"/>',
    down: '<path d="m6 10 6 6 6-6"/>',
    more: '<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    chart: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    message: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .7-7.94A6 6 0 0 0 6.2 9.5 4.25 4.25 0 0 0 7 18Z"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
  };

  function icon(name, className = "icon") {
    return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.book}</svg>`;
  }

  /* ==========================================================
     IndexedDB
     ========================================================== */

  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("novels")) db.createObjectStore("novels", { keyPath: "id" });
        if (!db.objectStoreNames.contains("volumes")) db.createObjectStore("volumes", { keyPath: "id" });
        if (!db.objectStoreNames.contains("chapters")) db.createObjectStore("chapters", { keyPath: "id" });
        if (!db.objectStoreNames.contains("bookmarks")) db.createObjectStore("bookmarks", { keyPath: "id" });
        if (!db.objectStoreNames.contains("highlights")) db.createObjectStore("highlights", { keyPath: "id" });
        if (!db.objectStoreNames.contains("readingDays")) db.createObjectStore("readingDays", { keyPath: "date" });
        if (!db.objectStoreNames.contains("settings")) db.createObjectStore("settings", { keyPath: "key" });
        if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta", { keyPath: "key" });
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Database sedang dipakai tab lain. Tutup tab lain lalu muat ulang."));
    });

    return dbPromise;
  }

  function requestAsPromise(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function getAll(storeName) {
    const db = await openDB();
    return requestAsPromise(db.transaction(storeName, "readonly").objectStore(storeName).getAll());
  }

  async function getOne(storeName, key) {
    const db = await openDB();
    return requestAsPromise(db.transaction(storeName, "readonly").objectStore(storeName).get(key));
  }

  async function putOne(storeName, value) {
    const db = await openDB();
    return requestAsPromise(db.transaction(storeName, "readwrite").objectStore(storeName).put(value));
  }

  async function deleteOne(storeName, key) {
    const db = await openDB();
    return requestAsPromise(db.transaction(storeName, "readwrite").objectStore(storeName).delete(key));
  }

  async function putMany(storeName, values) {
    if (!values.length) return;
    const db = await openDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      values.forEach((value) => store.put(value));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  async function clearStore(storeName) {
    const db = await openDB();
    return requestAsPromise(db.transaction(storeName, "readwrite").objectStore(storeName).clear());
  }

  async function deleteMany(storeName, keys) {
    if (!keys.length) return;
    const db = await openDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      keys.forEach((key) => store.delete(key));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  /* ==========================================================
     State
     ========================================================== */

  function parseHash() {
    const raw = (location.hash || "").replace(/^#\/?/, "");
    const [pathPart = "", queryPart = ""] = raw.split("?");
    const parts = pathPart.split("/").filter(Boolean).map((part) => {
      try { return decodeURIComponent(part); } catch { return part; }
    });

    return {
      name: parts[0] || "home",
      params: parts.slice(1),
      query: new URLSearchParams(queryPart)
    };
  }

  const state = {
    novels: [],
    volumes: [],
    chapters: [],
    bookmarks: [],
    highlights: [],
    readingDays: [],
    settings: { ...DEFAULT_SETTINGS },
    route: parseHash(),
    ui: {
      search: "",
      sort: "updated",
      uploadMode: "folder",
      browseSearch: "",
      browseGenre: "all",
      browseStatus: "all",
      browseSort: "updated",
      rankingSort: "updated",
      dashboardTab: "overview"
    },
    upload: {
      boundKey: null,
      mode: "folder",
      novelId: null,
      targetVolumeId: null,
      novel: { title: "", author: "", description: "", cover: "", genres: "", status: "ongoing" },
      volumes: [],
      folderFiles: [],
      folderParsed: []
    },
    reader: {
      chapterId: null,
      progress: 0,
      restoreProgress: 0,
      restoreBlock: null,
      restoring: false,
      focusBlock: null,
      blocks: []
    },
    search: { chapterId: null, open: false, query: "", hits: [], index: 0 },
    tts: { chapterId: null, utterance: null, playing: false, paused: false },
    pendingImport: null,
    installPrompt: null,
    installDismissed: false,
    installed: false,
    booted: false,
    viewedNovelIds: new Set(),
    socialViewPromises: new Map(),
    deviceId: ""
  };

  async function loadAll() {
    const [novels, volumes, chapters, bookmarks, highlights, readingDays, settingsRecord] = await Promise.all([
      getAll("novels"),
      getAll("volumes"),
      getAll("chapters"),
      getAll("bookmarks"),
      getAll("highlights"),
      getAll("readingDays"),
      getOne("settings", "app")
    ]);

    state.novels = novels;
    state.volumes = volumes;
    state.chapters = chapters;
    state.bookmarks = bookmarks;
    state.highlights = highlights;
    state.readingDays = readingDays;
    state.settings = { ...DEFAULT_SETTINGS, ...(settingsRecord?.value || {}) };
    applySettings();
  }

  function publicLibraryPayload() {
    const publishedNovels = state.novels.filter((novel) => !novel.isSample);
    const novelIds = new Set(publishedNovels.map((novel) => novel.id));
    const publishedVolumes = state.volumes.filter((volume) => novelIds.has(volume.novelId));
    const publishedChapters = state.chapters.filter((chapter) => novelIds.has(chapter.novelId));

    return {
      app: "NovelKu",
      version: 1,
      publishedAt: new Date().toISOString(),
      novels: publishedNovels.map((novel) => ({
        ...novel,
        genres: novelGenres(novel),
        status: novelStatus(novel),
        views: novelViews(novel),
        rating: novelRating(novel),
        isSample: false
      })),
      volumes: publishedVolumes,
      chapters: publishedChapters.map((chapter) => ({
        id: chapter.id,
        novelId: chapter.novelId,
        volumeId: chapter.volumeId,
        number: chapter.number,
        title: chapter.title,
        content: chapter.content,
        fileName: chapter.fileName || "",
        size: chapter.size || 0,
        createdAt: chapter.createdAt,
        updatedAt: chapter.updatedAt
      }))
    };
  }

  function cloudHeaders(config) {
    return {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      "Content-Type": "application/json"
    };
  }

  async function cloudRequest(url, options = {}, timeout = 12000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } catch (error) {
      if (error?.name === "AbortError") throw new Error("Koneksi ke Supabase terlalu lama. Coba lagi.");
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  async function cloudFetchState() {
    const config = cloudConfig();
    if (!cloudReady(config)) throw new Error("Isi URL project dan anon key Supabase dulu.");

    const response = await cloudRequest(
      `${normalizeCloudUrl(config.url)}/rest/v1/site_state?id=eq.main&select=data,updated_at`,
      { headers: cloudHeaders(config) }
    );

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Gagal mengambil data cloud (${response.status}). ${detail.slice(0, 180)}`);
    }

    const rows = await response.json();
    return rows[0] || null;
  }

  async function applyCloudLibrary(data) {
    if (!data || !Array.isArray(data.novels) || !Array.isArray(data.volumes) || !Array.isArray(data.chapters)) {
      throw new Error("Format data cloud tidak dikenali.");
    }

    const localChapters = new Map(state.chapters.map((chapter) => [chapter.id, chapter]));
    const localNovels = new Map(state.novels.map((novel) => [novel.id, novel]));
    const novels = data.novels.map((novel) => ({
      ...novel,
      genres: novelGenres(novel),
      status: novelStatus(novel),
      views: Math.max(novelViews(novel), novelViews(localNovels.get(novel.id))),
      rating: novelRating(novel),
      isSample: false
    }));
    const chapters = data.chapters.map((chapter) => {
      const local = localChapters.get(chapter.id);
      const next = {
        ...chapter,
        progress: local?.progress || 0,
        lastReadAt: local?.lastReadAt || null
      };
      if (local?.lastBlock !== undefined && local.lastBlock !== null) next.lastBlock = local.lastBlock;
      return next;
    });

    await Promise.all([
      clearStore("novels"),
      clearStore("volumes"),
      clearStore("chapters")
    ]);
    await putMany("novels", novels);
    await putMany("volumes", data.volumes);
    await putMany("chapters", chapters);
    await loadAll();

    const chapterIds = new Set(state.chapters.map((chapter) => chapter.id));
    const novelIds = new Set(state.novels.map((novel) => novel.id));
    const orphanBookmarks = state.bookmarks
      .filter((bookmark) => !chapterIds.has(bookmark.chapterId) || !novelIds.has(bookmark.novelId))
      .map((bookmark) => bookmark.id);
    const orphanHighlights = state.highlights
      .filter((highlight) => !chapterIds.has(highlight.chapterId) || !novelIds.has(highlight.novelId))
      .map((highlight) => highlight.id);

    if (orphanBookmarks.length || orphanHighlights.length) {
      await deleteMany("bookmarks", orphanBookmarks);
      await deleteMany("highlights", orphanHighlights);
      await loadAll();
    }
  }

  async function cloudPush({ silent = false } = {}) {
    const config = cloudConfig();
    if (!cloudReady(config)) throw new Error("Isi URL project dan anon key Supabase dulu.");
    if (!String(config.adminKey || "").trim()) throw new Error("Kode admin belum diisi.");

    const payload = publicLibraryPayload();
    const response = await cloudRequest(`${normalizeCloudUrl(config.url)}/rest/v1/rpc/save_site_state`, {
      method: "POST",
      headers: cloudHeaders(config),
      body: JSON.stringify({ admin_key: config.adminKey, payload })
    });

    if (!response.ok) {
      let message = `Gagal mengirim data cloud (${response.status}).`;
      try {
        const body = await response.json();
        if (body?.message) message = body.message;
      } catch {
        // Abaikan body yang bukan JSON.
      }
      throw new Error(message);
    }

    saveCloudConfig({ lastPushAt: Date.now() });
    if (!silent) {
      toast(`Berhasil publikasikan ${payload.novels.length} novel ke cloud.`, "success");
    }
    return payload;
  }

  let cloudPushTimer = null;

  function scheduleCloudPush() {
    const config = cloudConfig();
    if (!cloudReady(config) || !String(config.adminKey || "").trim() || !config.autoPush) return;
    clearTimeout(cloudPushTimer);
    cloudPushTimer = setTimeout(() => {
      cloudPush({ silent: true }).catch((error) => console.warn("Auto publish cloud gagal:", error));
    }, 1400);
  }

  async function maybeAutoPullCloud() {
    const config = cloudConfig();
    if (!cloudReady(config) || !config.autoPull) return false;

    try {
      const remote = await cloudFetchState();
      if (!remote?.data) return false;

      const remoteTime = new Date(remote.updated_at).getTime() || 0;
      const localTime = state.novels.reduce((max, novel) => Math.max(max, novelUpdatedAt(novel)), 0);
      const onlySample = !state.novels.length || state.novels.every((novel) => novel.isSample);
      const lastSync = Math.max(Number(config.lastPullAt) || 0, Number(config.lastPushAt) || 0);
      const cloudManaged = Boolean(lastSync);

      // Jangan menimpa library lokal yang belum pernah terhubung ke cloud.
      if (!onlySample && !cloudManaged) return false;
      if (!onlySample && remoteTime <= Math.max(lastSync, localTime) + 1500) return false;

      await applyCloudLibrary(remote.data);
      saveCloudConfig({ lastPullAt: Date.now() });
      return true;
    } catch (error) {
      console.warn("Auto ambil cloud gagal:", error);
      return false;
    }
  }

  function cloudStatusLabel() {
    const config = cloudConfig();
    if (!cloudReady(config)) return "Belum terhubung";
    if (!String(config.adminKey || "").trim()) return "Siap baca, kode admin belum diisi";
    return "Terhubung sebagai admin";
  }

  function deviceId() {
    if (state.deviceId) return state.deviceId;

    try {
      state.deviceId = localStorage.getItem(DEVICE_STORAGE_KEY) || "";
    } catch {
      state.deviceId = "";
    }

    if (!state.deviceId) {
      state.deviceId = uid("dev");
      try {
        localStorage.setItem(DEVICE_STORAGE_KEY, state.deviceId);
      } catch {
        // ID tetap dipakai selama sesi ini meskipun localStorage diblokir.
      }
    }

    return state.deviceId;
  }

  async function socialRpc(name, body) {
    const config = cloudConfig();
    if (!cloudReady(config)) throw new Error("Supabase belum dihubungkan. Isi config.js atau pengaturan cloud dulu.");

    const response = await cloudRequest(
      `${normalizeCloudUrl(config.url)}/rest/v1/rpc/${encodeURIComponent(name)}`,
      {
        method: "POST",
        headers: cloudHeaders(config),
        body: JSON.stringify(body || {})
      }
    );

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Gagal memproses ${name} (${response.status}). ${detail.slice(0, 180)}`);
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  function ensureGlobalView(novelId) {
    if (!novelId || !cloudReady()) return Promise.resolve(null);
    if (state.socialViewPromises.has(novelId)) return state.socialViewPromises.get(novelId);

    const promise = socialRpc("increment_novel_view", { p_novel_id: novelId })
      .catch((error) => {
        console.warn("Gagal mencatat pembaca global:", error);
        return null;
      });
    state.socialViewPromises.set(novelId, promise);
    return promise;
  }

  async function socialFetch(novelId) {
    return socialRpc("get_novel_social", {
      p_novel_id: novelId,
      p_device_id: deviceId()
    });
  }

  async function socialRate(novelId, rating) {
    return socialRpc("rate_novel", {
      p_novel_id: novelId,
      p_device_id: deviceId(),
      p_rating: clamp(Number(rating) || 0, 1, 5)
    });
  }

  async function socialSubmitComment(novelId, authorName, body) {
    return socialRpc("submit_comment", {
      p_novel_id: novelId,
      p_author_name: authorName,
      p_body: body
    });
  }

  async function socialAdminListComments() {
    const config = cloudConfig();
    if (!String(config.adminKey || "").trim()) throw new Error("Isi kode admin di pengaturan cloud dulu.");
    return socialRpc("admin_list_comments", { admin_key: config.adminKey });
  }

  async function socialAdminModerateComment(commentId, status) {
    const config = cloudConfig();
    if (!String(config.adminKey || "").trim()) throw new Error("Isi kode admin di pengaturan cloud dulu.");
    return socialRpc("admin_moderate_comment", {
      admin_key: config.adminKey,
      comment_id: commentId,
      new_status: status
    });
  }

  async function socialAdminDeleteComment(commentId) {
    const config = cloudConfig();
    if (!String(config.adminKey || "").trim()) throw new Error("Isi kode admin di pengaturan cloud dulu.");
    return socialRpc("admin_delete_comment", {
      admin_key: config.adminKey,
      comment_id: commentId
    });
  }

  async function socialAdminSummary() {
    const config = cloudConfig();
    if (!String(config.adminKey || "").trim()) throw new Error("Isi kode admin di pengaturan cloud dulu.");
    return socialRpc("admin_social_summary", { admin_key: config.adminKey });
  }

  async function socialAdminDeleteNovel(novelId) {
    const config = cloudConfig();
    if (!cloudReady(config) || !String(config.adminKey || "").trim()) return;
    try {
      await socialRpc("admin_delete_novel_social", {
        admin_key: config.adminKey,
        p_novel_id: novelId
      });
    } catch (error) {
      console.warn("Gagal membersihkan data sosial novel:", error);
    }
  }

  async function saveSettings(patch) {
    state.settings = { ...state.settings, ...patch };
    await putOne("settings", { key: "app", value: state.settings });
    applySettings();
  }

  function saveCloudSettings(form) {
    saveCloudConfig({
      url: normalizeCloudUrl(form.elements.url.value),
      anonKey: form.elements.anonKey.value.trim(),
      adminKey: form.elements.adminKey.value.trim(),
      autoPull: form.elements.autoPull.checked,
      autoPush: form.elements.autoPush.checked
    });
    render();
    toast("Pengaturan cloud disimpan.", "success");
  }

  function applySettings() {
    const settings = state.settings;
    document.documentElement.dataset.theme = settings.theme;

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--reader-font-size", `${settings.fontSize}px`);
    rootStyle.setProperty("--reader-line-height", String(settings.lineHeight));
    rootStyle.setProperty("--reader-width", `${settings.width}px`);
    rootStyle.setProperty(
      "--reader-font-family",
      settings.fontFamily === "sans"
        ? '"Segoe UI", system-ui, sans-serif'
        : settings.fontFamily === "mono"
          ? 'Consolas, "Courier New", monospace'
          : 'Georgia, "Times New Roman", serif'
    );

    document.documentElement.classList.toggle("reader-active", state.route.name === "read");
    document.body.classList.toggle("reader-active", state.route.name === "read");
    document.body.classList.toggle("focus-mode", state.route.name === "read" && !!settings.focusMode);

    const themeMeta = $('meta[name="theme-color"]');
    if (themeMeta) {
      const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      themeMeta.setAttribute("content", bg || "#0d0f1c");
    }
  }

  /* ==========================================================
     Data turunan
     ========================================================== */

  function novelById(id) {
    return state.novels.find((novel) => novel.id === id) || null;
  }

  function novelGenres(novel) {
    const raw = Array.isArray(novel?.genres)
      ? novel.genres
      : String(novel?.genres || "").split(",");
    return [...new Set(raw.map((genre) => String(genre).trim()).filter(Boolean))];
  }

  function parseGenres(value) {
    return [...new Set(String(value || "").split(",").map((genre) => genre.trim()).filter(Boolean))];
  }

  function novelStatus(novel) {
    const status = String(novel?.status || "ongoing");
    return NOVEL_STATUSES.some((item) => item.value === status) ? status : "ongoing";
  }

  function novelStatusLabel(novel) {
    return NOVEL_STATUSES.find((item) => item.value === novelStatus(novel))?.label || "Sedang berjalan";
  }

  function novelViews(novel) {
    return Math.max(0, Number(novel?.views) || 0);
  }

  function novelRating(novel) {
    return clamp(Number(novel?.rating) || 0, 0, 5);
  }

  function novelUpdatedAt(novel) {
    const chapters = chaptersOfNovel(novel.id);
    const chapterTime = chapters.reduce((max, chapter) => Math.max(max, Number(chapter.updatedAt) || 0), 0);
    return Math.max(Number(novel.updatedAt) || 0, chapterTime);
  }

  function latestChapterOfNovel(novelId) {
    return chaptersOfNovel(novelId)
      .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0))[0] || null;
  }

  function authorNameOf(novel) {
    return String(novel?.author || "Penulis tidak diketahui").trim() || "Penulis tidak diketahui";
  }

  function normalizeAuthor(value) {
    return String(value || "").trim().toLocaleLowerCase("id");
  }

  function authorHref(author) {
    return `#/author/${encodeURIComponent(String(author || "Penulis tidak diketahui").trim() || "Penulis tidak diketahui")}`;
  }

  function novelSearchText(novel) {
    return [
      novel.title,
      novel.author,
      novel.description,
      ...novelGenres(novel),
      novelStatusLabel(novel)
    ].join(" ").toLocaleLowerCase("id");
  }

  function allGenres() {
    const used = state.novels.flatMap((novel) => novelGenres(novel));
    return [...new Set([...NOVEL_GENRES, ...used])].sort((a, b) => a.localeCompare(b, "id"));
  }

  function cloudDefaults() {
    const publicConfig = window.NOVELKU_CONFIG || {};
    return {
      url: String(publicConfig.supabaseUrl || "").trim(),
      anonKey: String(publicConfig.supabaseAnonKey || "").trim(),
      adminKey: "",
      autoPull: true,
      autoPush: true,
      lastPullAt: 0,
      lastPushAt: 0
    };
  }

  function cloudConfig() {
    const base = cloudDefaults();
    try {
      const stored = JSON.parse(localStorage.getItem(CLOUD_STORAGE_KEY) || "{}");
      const local = stored && typeof stored === "object" ? stored : {};
      return {
        ...base,
        ...local,
        url: String(local.url || base.url || "").trim(),
        anonKey: String(local.anonKey || base.anonKey || "").trim()
      };
    } catch {
      return base;
    }
  }

  function saveCloudConfig(patch) {
    const next = { ...cloudConfig(), ...(patch || {}) };
    try {
      localStorage.setItem(CLOUD_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Penyimpanan browser bisa diblokir; aplikasi tetap memakai data lokal.
    }
    return next;
  }

  function cloudReady(config = cloudConfig()) {
    return Boolean(String(config.url || "").trim() && String(config.anonKey || "").trim());
  }

  function normalizeCloudUrl(url) {
    return String(url || "")
      .trim()
      .replace(/\/+$/, "")
      // Supabase Project URL tidak memakai /rest/v1. Kalau pengguna
      // menempel REST URL atau endpoint lengkap, ambil base URL-nya saja.
      .replace(/\/rest\/v1(?:\/.*)?$/i, "")
      .replace(/\/rest$/i, "");
  }

  async function recordNovelView(novelId) {
    if (!novelId || state.viewedNovelIds.has(novelId)) return;
    const novel = novelById(novelId);
    if (!novel) return;
    state.viewedNovelIds.add(novelId);
    novel.views = novelViews(novel) + 1;
    ensureGlobalView(novelId);
    try {
      await putOne("novels", novel);
    } catch {
      // Statistik baca tidak boleh menghalangi halaman utama.
    }
  }

  function chapterById(id) {
    return state.chapters.find((chapter) => chapter.id === id) || null;
  }

  function volumesOf(novelId) {
    return state.volumes
      .filter((volume) => volume.novelId === novelId)
      .sort((a, b) => a.number - b.number || a.title.localeCompare(b.title));
  }

  function chaptersOfVolume(volumeId) {
    return state.chapters
      .filter((chapter) => chapter.volumeId === volumeId)
      .sort((a, b) => a.number - b.number || a.title.localeCompare(b.title));
  }

  function chaptersOfNovel(novelId) {
    return state.chapters
      .filter((chapter) => chapter.novelId === novelId)
      .sort((a, b) => {
        const va = volumesOf(novelId).find((v) => v.id === a.volumeId)?.number ?? 0;
        const vb = volumesOf(novelId).find((v) => v.id === b.volumeId)?.number ?? 0;
        return va - vb || a.number - b.number || a.title.localeCompare(b.title);
      });
  }

  function lastReadChapter(novelId) {
    const chapters = chaptersOfNovel(novelId);
    return chapters
      .filter((chapter) => chapter.lastReadAt)
      .sort((a, b) => b.lastReadAt - a.lastReadAt)[0] || null;
  }

  function bookmarksOfNovel(novelId) {
    return state.bookmarks
      .filter((bookmark) => bookmark.novelId === novelId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  function bookmarkHref(novelId, bookmark) {
    const base = `#/read/${encodeURIComponent(novelId)}/${encodeURIComponent(bookmark.chapterId)}`;
    const block = Number(bookmark.blockIndex);
    if (Number.isInteger(block) && block >= 0) return `${base}?block=${block}`;
    return `${base}?at=${Math.round(clamp(Number(bookmark.percent) || 0, 0, 100))}`;
  }

  function bookmarksOfChapter(chapterId) {
    return state.bookmarks
      .filter((bookmark) => bookmark.chapterId === chapterId)
      .sort((a, b) => a.percent - b.percent);
  }

  function readingHistory(limit = 20) {
    return state.chapters
      .filter((chapter) => chapter.lastReadAt)
      .sort((a, b) => b.lastReadAt - a.lastReadAt)
      .slice(0, limit);
  }

  function highlightsOfChapter(chapterId) {
    return state.highlights
      .filter((highlight) => highlight.chapterId === chapterId)
      .sort((a, b) => a.blockIndex - b.blockIndex);
  }

  function highlightsOfNovel(novelId) {
    return state.highlights
      .filter((highlight) => highlight.novelId === novelId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  function readingStats() {
    const byDate = new Map(state.readingDays.map((day) => [day.date, day]));
    const totalSeconds = state.readingDays.reduce((sum, day) => sum + Number(day.seconds || 0), 0);
    const chaptersDone = state.readingDays.reduce((sum, day) => sum + Number(day.chapters || 0), 0);

    let cursor = dateKey();
    if (!byDate.get(cursor)) cursor = shiftDateKey(cursor, -1);

    let streak = 0;
    while (byDate.get(cursor) && Number(byDate.get(cursor).seconds || 0) > 0) {
      streak += 1;
      cursor = shiftDateKey(cursor, -1);
    }

    return { totalSeconds, chaptersDone, streak };
  }

  function novelProgress(novelId) {
    const chapters = chaptersOfNovel(novelId);
    if (!chapters.length) return 0;

    const last = lastReadChapter(novelId);
    if (!last) return 0;

    const index = chapters.findIndex((chapter) => chapter.id === last.id);
    if (index < 0) return 0;

    return clamp(Math.round(((index + (last.progress || 0) / 100) / chapters.length) * 100), 0, 100);
  }

  function sortedNovels() {
    const list = [...state.novels];

    switch (state.ui.sort) {
      case "title":
        return list.sort((a, b) => a.title.localeCompare(b.title, "id"));
      case "chapters":
        return list.sort((a, b) => chaptersOfNovel(b.id).length - chaptersOfNovel(a.id).length);
      case "progress":
        return list.sort((a, b) => novelProgress(b.id) - novelProgress(a.id));
      default:
        return list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    }
  }

  async function go(path) {
    if (state.route.name === "read") await flushProgress();
    location.hash = `#/${String(path).replace(/^#?\/?/, "")}`;
  }

  /* ==========================================================
     Data contoh (sekali saat database kosong)
     ========================================================== */

  const SAMPLE_TEXT_1 = `Hujan pertama turun saat kota sedang tidur.

Rani duduk di teras kecil rumah kayu itu, memeluk buku catatan yang halamannya sudah menguning. Di halaman terakhir, ada satu kalimat yang selalu ia baca ulang: "Kalau cerita ini berakhir, jangan biarkan kata 'selesai' berdiri sendiri."

Ia tidak tahu siapa yang menulisnya. Paman Bima pernah bilang, buku itu ditemukan di rak perpustakaan yang sudah tutup sejak tahun sembilan puluh.

Di kejauhan, lonceng gereja berdentang dua belas kali. Rani menoleh. Seorang anak kecil berdiri di bawah pohon mangga, memegang payung yang terlalu besar untuknya.

"Mbak," katanya, " ada surat untukmu.

Tapi tidak ada yang tahu nama saya, pikir Rani. Ia tetap mengambil amplop itu. Di dalamnya hanya ada sepotong kertas bertuliskan: Baca bab dua.`;

  const SAMPLE_TEXT_2 = `Surat itu berbau kertas lama dan sedikit kopi.

Rani membuka pintu perpustakaan yang ternyata tidak benar-benar tutup. Pintunya hanya lupa diberi kunci. Debu beterbangan ketika ia melangkah masuk.

Di meja depan, ada buku catatan lain. Sampulnya sama persis dengan punya dia.

"Kamu datang juga," tulis halaman pertama.

Rani tersenyum kecil. Kalau ini mimpi, ia tidak ingin bangun. Di luar, hujan masih turun, tapi kini terasa lebih hangat.`;

  const SAMPLE_TEXT_3 = `Lima tahun kemudian, Rani menjadi penulis.

Ia tidak pernah bertemu anak kecil dengan payung itu lagi. Namun setiap kali merangkai kalimat, ia selalu menyisakan satu halaman kosong di akhir naskah.

Untuk kemungkinan bahwa cerita tidak pernah benar-benar selesai.

Dan kadang, pada malam hujan, ada surat baru yang muncul di teras. Selalu ditulis dengan tangan yang sama. Selalu dimulai dengan kata: "Lanjutkan."`;

  async function insertSample() {
    const now = Date.now();
    const novelId = uid("novel");
    const novel = {
      id: novelId,
      title: "Hujan di Langit Kertas",
      author: "NovelKu",
      description: "Novel contoh untuk menunjukkan cara kerja aplikasi. Hapus saja kalau kamu mau mulai dari kosong.",
      cover: "",
      createdAt: now,
      updatedAt: now,
      isSample: true
    };

    const volumeDefs = [
      { number: 1, title: "Volume 1 — Awal", chapters: [
        { number: 1, title: "Hujan Pertama", content: SAMPLE_TEXT_1 },
        { number: 2, title: "Surat Tanpa Nama", content: SAMPLE_TEXT_2 }
      ]},
      { number: 2, title: "Volume 2 — Lanjutan", chapters: [
        { number: 3, title: "Lanjutkan", content: SAMPLE_TEXT_3 }
      ]}
    ];

    const volumes = [];
    const chapters = [];

    volumeDefs.forEach((definition) => {
      const volumeId = uid("vol");
      volumes.push({
        id: volumeId,
        novelId,
        number: definition.number,
        title: definition.title,
        createdAt: now
      });

      definition.chapters.forEach((chapter) => {
        chapters.push({
          id: uid("chap"),
          novelId,
          volumeId,
          number: chapter.number,
          title: chapter.title,
          content: chapter.content,
          fileName: "contoh.txt",
          size: chapter.content.length,
          progress: 0,
          lastReadAt: null,
          createdAt: now,
          updatedAt: now
        });
      });
    });

    await putOne("novels", novel);
    await putMany("volumes", volumes);
    await putMany("chapters", chapters);
  }

  async function seedIfEmpty(force = false) {
    const flag = await getOne("meta", "seeded");
    if (flag && !force) return;

    const novels = await getAll("novels");
    if (!novels.length || force) {
      if (force) {
        await Promise.all(["novels", "volumes", "chapters", "bookmarks", "highlights", "readingDays"].map(clearStore));
      }
      await insertSample();
    }

    await putOne("meta", { key: "seeded", value: true });
  }

  /* ==========================================================
     Render halaman: shell, perpustakaan, detail novel
     ========================================================== */

  function header(active = "home") {
    const navItems = [
      { key: "home", href: "#/home", label: "Beranda", iconName: "home" },
      { key: "browse", href: "#/browse", label: "Jelajah", iconName: "compass" },
      { key: "rankings", href: "#/rankings", label: "Ranking", iconName: "chart" },
      { key: "library", href: "#/library", label: "Perpustakaan", short: "Koleksi", iconName: "book" },
      { key: "dashboard", href: "#/dashboard", label: "Dashboard", iconName: "grid" },
      { key: "settings", href: "#/settings", label: "Pengaturan", iconName: "settings" }
    ];
    const bottomItems = navItems.slice(0, 5);

    return `
      <header class="topbar">
        <div class="topbar-inner">
          <a href="#/home" class="brand">
            <span class="brand-mark">📖</span>
            <span>NovelKu</span>
          </a>
          <nav class="nav" aria-label="Navigasi utama">
            ${navItems.map((item) => `
              <a href="${item.href}" class="${active === item.key ? "active" : ""}" aria-label="${item.label}" title="${item.label}">${icon(item.iconName)}<span class="nav-text">${item.label}</span></a>
            `).join("")}
          </nav>
          <a class="topbar-settings" href="#/settings" aria-label="Pengaturan" title="Pengaturan">${icon("settings")}</a>
        </div>
      </header>
      <nav class="bottom-nav" aria-label="Navigasi bawah">
        ${bottomItems.map((item) => `
          <a href="${item.href}" class="${active === item.key ? "active" : ""}" aria-label="${item.label}" title="${item.label}">
            ${icon(item.iconName)}
            <span>${item.short || item.label}</span>
          </a>
        `).join("")}
      </nav>`;
  }

  function coverHtml(novel, className = "") {
    if (novel.cover) {
      return `<div class="cover ${className}"><img src="${esc(novel.cover)}" alt="Cover ${esc(novel.title)}" /></div>`;
    }

    const initial = (novel.title || "?").trim().charAt(0).toUpperCase() || "?";
    return `
      <div class="cover ${className}">
        <div class="cover-placeholder">
          <div>
            <span>${esc(initial)}</span>
            <small>novelku</small>
          </div>
        </div>
      </div>`;
  }

  function novelTagsHtml(novel, limit = 2) {
    const genres = novelGenres(novel).slice(0, limit);
    return `
      <div class="novel-tags">
        ${genres.map((genre) => `<span class="tag">${esc(genre)}</span>`).join("")}
        <span class="tag tag-status status-${novelStatus(novel)}">${esc(novelStatusLabel(novel))}</span>
      </div>`;
  }

  function novelCard(novel) {
    const chapters = chaptersOfNovel(novel.id);
    const progress = novelProgress(novel.id);
    const last = lastReadChapter(novel.id);
    const continueId = last?.id || chapters[0]?.id;

    return `
      <a class="novel-card" href="#/novel/${encodeURIComponent(novel.id)}" data-search="${esc(novelSearchText(novel))}" data-genre="${esc(novelGenres(novel).join("|"))}" data-status="${esc(novelStatus(novel))}">
        ${coverHtml(novel)}
        <div class="novel-card-body">
          <h3>${esc(novel.title)}</h3>
          <p class="author">${esc(novel.author || "Penulis tidak diketahui")}</p>
          ${novelTagsHtml(novel)}
          <div class="progress-line"><i style="width:${progress}%"></i></div>
          <div class="progress-meta">
            <span>${chapters.length} chapter</span>
            <span>${continueId ? `${progress}%` : "Belum dibaca"}</span>
          </div>
        </div>
      </a>`;
  }

  function renderLibrary() {
    const novels = sortedNovels();
    const totalWords = state.chapters.reduce((sum, chapter) => sum + wordCount(chapter.content), 0);
    const totalVolumes = state.volumes.length;
    const completed = state.chapters.filter((chapter) => (chapter.progress || 0) >= 100).length;
    const continued = novels.find((novel) => novelProgress(novel.id) > 0);
    const reading = readingStats();

    return `
      ${header("library")}
      <main class="app-shell">
        <section class="hero" style="margin-top:26px">
          <div class="eyebrow">📚 Perpustakaan pribadi</div>
          <h1>Semua ceritamu, rapi dalam satu tempat.</h1>
          <p>Upload chapter satu per satu, kelompokkan per volume, lalu lanjutkan membaca kapan saja. Data tersimpan di perangkat ini.</p>
          <div class="stats">
            <div class="stat"><strong>${formatNumber(novels.length)}</strong><span>Novel</span></div>
            <div class="stat"><strong>${formatNumber(totalVolumes)}</strong><span>Volume</span></div>
            <div class="stat"><strong>${formatNumber(state.chapters.length)}</strong><span>Chapter</span></div>
            <div class="stat"><strong>${formatNumber(completed)}</strong><span>Selesai</span></div>
          </div>
          <div class="reading-summary">
            <span>${icon("flame", "icon")} <strong>${reading.streak}</strong> hari berturut-turut</span>
            <span>${icon("clock", "icon")} <strong>${formatDuration(reading.totalSeconds)}</strong> total baca</span>
            <span>${icon("check", "icon")} <strong>${formatNumber(reading.chaptersDone)}</strong> chapter selesai</span>
          </div>
        </section>

        <div class="toolbar">
          <div class="search-box">
            ${icon("search")}
            <input id="search-input" type="search" data-input="search" placeholder="Cari judul, penulis, atau sinopsis..." value="${esc(state.ui.search)}" />
          </div>
          <select data-change="sort" aria-label="Urutkan">
            <option value="updated" ${state.ui.sort === "updated" ? "selected" : ""}>Terbaru diubah</option>
            <option value="title" ${state.ui.sort === "title" ? "selected" : ""}>Judul A–Z</option>
            <option value="progress" ${state.ui.sort === "progress" ? "selected" : ""}>Progres baca</option>
            <option value="chapters" ${state.ui.sort === "chapters" ? "selected" : ""}>Chapter terbanyak</option>
          </select>
          <a class="btn btn-primary" href="#/upload">${icon("plus")} Upload novel</a>
        </div>

        ${
          state.installPrompt && !state.installed && !state.installDismissed
            ? `<div class="install-strip">
                 ${icon("download")}
                 <span>Pasang NovelKu di HP/laptop supaya bisa dibuka seperti aplikasi.</span>
                 <button class="btn btn-sm btn-primary" data-action="install-app">Pasang sekarang</button>
                 <button class="btn btn-sm btn-ghost" data-action="dismiss-install" aria-label="Abaikan">${icon("close")}</button>
               </div>`
            : ""
        }

        <p id="result-count" style="color:var(--muted);font-size:12.5px;margin:0 0 14px">${novels.length} novel · ${formatNumber(totalWords)} kata</p>

        ${
          novels.length
            ? `<div class="novel-grid">${novels.map(novelCard).join("")}</div>
               <div id="no-result" class="empty" hidden style="margin-top:18px">
                 <div class="empty-icon">🔎</div>
                 <h2>Tidak ada yang cocok</h2>
                 <p>Coba kata kunci lain, atau kosongkan kolom pencarian.</p>
               </div>`
            : `<div class="empty">
                 <div class="empty-icon">📖</div>
                 <h2>Perpustakaan masih kosong</h2>
                 <p>Mulai dengan mengupload novel pertamamu. Siapkan file chapter per chapter, lalu pilih folder atau tambahkan manual.</p>
                 <div class="empty-actions">
                   <a class="btn btn-primary" href="#/upload">${icon("upload")} Upload novel</a>
                   <button class="btn" data-action="seed-demo">Muat contoh lagi</button>
                 </div>
               </div>`
        }

        ${
          (() => {
            const chapter = continued ? lastReadChapter(continued.id) : null;
            if (!chapter) return "";

            return `
              <a class="resume-card" href="#/read/${encodeURIComponent(continued.id)}/${encodeURIComponent(chapter.id)}">
                <span class="resume-icon">${icon("bookmark")}</span>
                <span class="resume-body">
                  <strong>Lanjutkan dari terakhir kamu baca</strong>
                  <span>${esc(continued.title)} · ${esc(chapter.title)} · ${Math.round(chapter.progress || 0)}%</span>
                </span>
                <span class="resume-action">Buka ${icon("right")}</span>
              </a>`;
          })()
        }
      </main>`;
  }

  function sectionHead(title, subtitle, href = "", label = "Lihat semua") {
    return `
      <div class="section-head">
        <div>
          <h2>${esc(title)}</h2>
          ${subtitle ? `<p>${esc(subtitle)}</p>` : ""}
        </div>
        ${href ? `<a class="section-link" href="${href}">${esc(label)} ${icon("right")}</a>` : ""}
      </div>`;
  }

  function compactNovelRow(novel, index = null, score = "") {
    const chapters = chaptersOfNovel(novel.id);
    const progress = novelProgress(novel.id);

    return `
      <a class="compact-novel" href="#/novel/${encodeURIComponent(novel.id)}">
        ${index === null ? "" : `<span class="compact-rank">${index + 1}</span>`}
        ${coverHtml(novel, "cover-thumb")}
        <span class="compact-body">
          <strong>${esc(novel.title)}</strong>
          <small>${esc(novel.author || "Penulis tidak diketahui")} · ${chapters.length} chapter</small>
          ${novelTagsHtml(novel, 1)}
        </span>
        <span class="compact-score">${score || (progress ? `${progress}%` : formatNumber(novelViews(novel)))}</span>
      </a>`;
  }

  function continueReadingRows() {
    return state.novels
      .map((novel) => ({ novel, chapter: lastReadChapter(novel.id) }))
      .filter((item) => item.chapter)
      .sort((a, b) => (b.chapter.lastReadAt || 0) - (a.chapter.lastReadAt || 0))
      .slice(0, 3)
      .map(({ novel, chapter }) => `
        <a class="continue-card" href="#/read/${encodeURIComponent(novel.id)}/${encodeURIComponent(chapter.id)}">
          ${coverHtml(novel, "cover-thumb")}
          <span class="continue-body">
            <small>Lanjutkan membaca</small>
            <strong>${esc(novel.title)}</strong>
            <span>${esc(chapter.title)} · ${Math.round(chapter.progress || 0)}%</span>
          </span>
          <span class="continue-arrow">${icon("right")}</span>
        </a>
      `).join("");
  }

  function renderHome() {
    const novels = [...state.novels].sort((a, b) => novelUpdatedAt(b) - novelUpdatedAt(a));
    const featured = novels[0] || null;
    const latest = novels.slice(0, 6);
    const popular = [...novels]
      .sort((a, b) => novelViews(b) - novelViews(a) || chaptersOfNovel(b.id).length - chaptersOfNovel(a.id).length)
      .slice(0, 5);
    const continued = continueReadingRows();
    const reading = readingStats();
    const totalWords = state.chapters.reduce((sum, chapter) => sum + wordCount(chapter.content), 0);

    if (!novels.length) {
      return `
        ${header("home")}
        <main class="app-shell">
          <section class="home-hero home-hero-empty">
            <div class="home-hero-copy">
              <div class="eyebrow">Platform cerita</div>
              <h1>Mulai perpustakaan ceritamu.</h1>
              <p>Upload novel pertama, atur volume dan chapter, lalu bagikan lewat cloud agar bisa dibaca dari perangkat lain.</p>
              <div class="home-hero-actions">
                <a class="btn btn-primary" href="#/upload">${icon("upload")} Upload novel</a>
                <a class="btn" href="#/dashboard">${icon("grid")} Buka dashboard</a>
              </div>
            </div>
          </section>
        </main>`;
    }

    return `
      ${header("home")}
      <main class="app-shell">
        <section class="home-hero">
          <div class="home-hero-copy">
            <div class="eyebrow">📚 Platform cerita</div>
            <h1>Temukan cerita yang bikin kamu lupa waktu.</h1>
            <p>Jelajahi novel, ikuti update chapter terbaru, dan lanjutkan bacaan dari mana saja. Pembaca tidak perlu membuat akun.</p>
            <div class="home-hero-actions">
              <a class="btn btn-primary" href="#/browse">${icon("compass")} Jelajah novel</a>
              <a class="btn" href="#/rankings">${icon("chart")} Lihat ranking</a>
            </div>
            <div class="home-hero-stats">
              <span><strong>${formatNumber(state.novels.length)}</strong> novel</span>
              <span><strong>${formatNumber(state.chapters.length)}</strong> chapter</span>
              <span><strong>${formatNumber(totalWords)}</strong> kata</span>
            </div>
          </div>
          ${
            featured
              ? `<div class="home-feature">
                   <span class="home-feature-label">Sorotan</span>
                   ${coverHtml(featured, "cover-feature")}
                   <div class="home-feature-body">
                     <h2>${esc(featured.title)}</h2>
                     <p>${esc(featured.author || "Penulis tidak diketahui")}</p>
                     ${novelTagsHtml(featured)}
                     <a class="btn btn-sm btn-primary" href="#/novel/${encodeURIComponent(featured.id)}">Baca sekarang ${icon("right")}</a>
                   </div>
                 </div>`
              : ""
          }
        </section>

        ${continued ? `<section class="home-section">${sectionHead("Lanjutkan membaca", "Kembali ke chapter terakhir yang kamu buka.", "#/library", "Perpustakaan")}<div class="continue-grid">${continued}</div></section>` : ""}

        <section class="home-section">
          ${sectionHead("Update terbaru", "Novel yang baru diperbarui atau chapter barunya baru ditambahkan.", "#/browse", "Jelajah semua")}
          <div class="novel-grid">${latest.map((novel) => novelCard(novel)).join("")}</div>
        </section>

        <section class="home-section home-two-col">
          <div>
            ${sectionHead("Populer", "Paling banyak dibaca di perangkat ini.", "#/rankings", "Ranking")}
            <div class="compact-list">${popular.map((novel, index) => compactNovelRow(novel, index, `${formatNumber(novelViews(novel))} baca`)).join("")}</div>
          </div>
          <div class="home-side-card">
            <div class="eyebrow">Jelajahi genre</div>
            <h2>Pilih suasana bacaanmu</h2>
            <p>Dari fantasi sampai slice of life, temukan cerita sesuai mood hari ini.</p>
            <div class="genre-chips">
              ${allGenres().slice(0, 10).map((genre) => `<button class="chip" data-action="browse-genre" data-genre="${esc(genre)}">${esc(genre)}</button>`).join("")}
            </div>
            <div class="reading-mini-stats">
              <span>${icon("flame")} ${reading.streak} hari beruntun</span>
              <span>${icon("clock")} ${formatDuration(reading.totalSeconds)}</span>
            </div>
          </div>
        </section>
      </main>`;
  }

  function browseNovels() {
    const query = state.ui.browseSearch.trim().toLocaleLowerCase("id");
    let list = state.novels.filter((novel) => {
      const genreMatch = state.ui.browseGenre === "all" || novelGenres(novel).includes(state.ui.browseGenre);
      const statusMatch = state.ui.browseStatus === "all" || novelStatus(novel) === state.ui.browseStatus;
      const searchMatch = !query || novelSearchText(novel).includes(query);
      return genreMatch && statusMatch && searchMatch;
    });

    switch (state.ui.browseSort) {
      case "title":
        list = list.sort((a, b) => a.title.localeCompare(b.title, "id"));
        break;
      case "chapters":
        list = list.sort((a, b) => chaptersOfNovel(b.id).length - chaptersOfNovel(a.id).length);
        break;
      case "popular":
        list = list.sort((a, b) => novelViews(b) - novelViews(a) || chaptersOfNovel(b.id).length - chaptersOfNovel(a.id).length);
        break;
      default:
        list = list.sort((a, b) => novelUpdatedAt(b) - novelUpdatedAt(a));
        break;
    }

    return list;
  }

  function renderBrowse() {
    const novels = browseNovels();
    const genres = allGenres();

    return `
      ${header("browse")}
      <main class="app-shell">
        <div class="page-head">
          <div>
            <div class="eyebrow">Katalog cerita</div>
            <h1 class="page-title">Jelajah novel</h1>
            <p class="page-subtitle">Cari berdasarkan judul, penulis, genre, atau status update.</p>
          </div>
          <a class="btn btn-primary" href="#/upload">${icon("upload")} Upload novel</a>
        </div>

        <div class="browse-toolbar card">
          <div class="search-box">
            ${icon("search")}
            <input id="browse-search" type="search" data-input="browse-search" placeholder="Cari judul, penulis, atau genre..." value="${esc(state.ui.browseSearch)}" />
          </div>
          <select data-change="browse-genre" aria-label="Filter genre">
            <option value="all" ${state.ui.browseGenre === "all" ? "selected" : ""}>Semua genre</option>
            ${genres.map((genre) => `<option value="${esc(genre)}" ${state.ui.browseGenre === genre ? "selected" : ""}>${esc(genre)}</option>`).join("")}
          </select>
          <select data-change="browse-status" aria-label="Filter status">
            <option value="all" ${state.ui.browseStatus === "all" ? "selected" : ""}>Semua status</option>
            ${NOVEL_STATUSES.map((status) => `<option value="${status.value}" ${state.ui.browseStatus === status.value ? "selected" : ""}>${status.label}</option>`).join("")}
          </select>
          <select data-change="browse-sort" aria-label="Urutkan">
            <option value="updated" ${state.ui.browseSort === "updated" ? "selected" : ""}>Update terbaru</option>
            <option value="popular" ${state.ui.browseSort === "popular" ? "selected" : ""}>Paling dibaca</option>
            <option value="chapters" ${state.ui.browseSort === "chapters" ? "selected" : ""}>Chapter terbanyak</option>
            <option value="title" ${state.ui.browseSort === "title" ? "selected" : ""}>Judul A–Z</option>
          </select>
        </div>

        <div class="genre-chips browse-genres">
          <button class="chip ${state.ui.browseGenre === "all" ? "active" : ""}" data-action="browse-genre" data-genre="all">Semua</button>
          ${genres.map((genre) => `<button class="chip ${state.ui.browseGenre === genre ? "active" : ""}" data-action="browse-genre" data-genre="${esc(genre)}">${esc(genre)}</button>`).join("")}
        </div>

        <p id="browse-count" class="result-count">${novels.length} novel ditemukan</p>

        ${
          novels.length
            ? `<div class="novel-grid" id="browse-grid">${novels.map((novel) => novelCard(novel)).join("")}</div>
               <div id="browse-empty" class="empty" hidden style="margin-top:18px">
                 <div class="empty-icon">🔎</div>
                 <h2>Tidak ada novel yang cocok</h2>
                 <p>Coba ubah kata kunci atau filter genre.</p>
               </div>`
            : `<div class="empty">
                 <div class="empty-icon">🧭</div>
                 <h2>Belum ada novel di katalog</h2>
                 <p>Upload novel pertama, lalu publikasikan ke cloud agar pembaca lain bisa menemukannya.</p>
                 <div class="empty-actions"><a class="btn btn-primary" href="#/upload">${icon("upload")} Upload novel</a></div>
               </div>`
        }
      </main>`;
  }

  function rankingNovels() {
    const list = [...state.novels];
    switch (state.ui.rankingSort) {
      case "chapters":
        return list.sort((a, b) => chaptersOfNovel(b.id).length - chaptersOfNovel(a.id).length);
      case "popular":
        return list.sort((a, b) => novelViews(b) - novelViews(a) || chaptersOfNovel(b.id).length - chaptersOfNovel(a.id).length);
      case "title":
        return list.sort((a, b) => a.title.localeCompare(b.title, "id"));
      default:
        return list.sort((a, b) => novelUpdatedAt(b) - novelUpdatedAt(a));
    }
  }

  function renderRankings() {
    const novels = rankingNovels();
    const tabs = [
      { key: "updated", label: "Update terbaru" },
      { key: "popular", label: "Paling dibaca" },
      { key: "chapters", label: "Chapter terbanyak" },
      { key: "title", label: "A–Z" }
    ];

    return `
      ${header("rankings")}
      <main class="app-shell">
        <div class="page-head">
          <div>
            <div class="eyebrow">Papan peringkat</div>
            <h1 class="page-title">Ranking novel</h1>
            <p class="page-subtitle">Temukan cerita yang paling sering dibaca dan paling rajin diperbarui.</p>
          </div>
        </div>

        <div class="dashboard-tabs ranking-tabs">
          ${tabs.map((tab) => `<button class="${state.ui.rankingSort === tab.key ? "active" : ""}" data-action="ranking-sort" data-sort="${tab.key}">${tab.label}</button>`).join("")}
        </div>

        ${
          novels.length
            ? `<div class="rank-list">
                 ${novels.map((novel, index) => `
                   <a class="rank-item" href="#/novel/${encodeURIComponent(novel.id)}">
                     <span class="rank-number ${index < 3 ? `top-${index + 1}` : ""}">${index + 1}</span>
                     ${coverHtml(novel, "cover-thumb")}
                     <span class="rank-body">
                       <strong>${esc(novel.title)}</strong>
                       <small>${esc(novel.author || "Penulis tidak diketahui")} · ${chaptersOfNovel(novel.id).length} chapter</small>
                       ${novelTagsHtml(novel, 2)}
                     </span>
                     <span class="rank-metric">
                       <strong>${state.ui.rankingSort === "chapters" ? chaptersOfNovel(novel.id).length : formatNumber(novelViews(novel))}</strong>
                       <small>${state.ui.rankingSort === "chapters" ? "chapter" : "dibaca"}</small>
                     </span>
                   </a>
                 `).join("")}
               </div>`
            : `<div class="empty"><div class="empty-icon">🏆</div><h2>Ranking belum tersedia</h2><p>Upload novel dan mulai membaca untuk mengisi papan peringkat.</p></div>`
        }
      </main>`;
  }

  function renderNotFound(message = "Halaman tidak ditemukan.") {
    return `
      ${header()}
      <main class="app-shell">
        <div class="empty" style="margin-top:40px">
          <div class="empty-icon">🧭</div>
          <h2>${esc(message)}</h2>
          <p>Mungkin tautannya salah, atau data sudah dihapus dari perangkat ini.</p>
          <div class="empty-actions"><a class="btn btn-primary" href="#/home">Kembali ke beranda</a></div>
        </div>
      </main>`;
  }

  function commentName() {
    try {
      return localStorage.getItem(COMMENT_NAME_KEY) || "";
    } catch {
      return "";
    }
  }

  function socialStarsHtml(novelId, userRating, average) {
    const activeValue = Number(userRating) > 0 ? Number(userRating) : Math.round(Number(average) || 0);
    return `
      <div class="rating-stars" id="social-rating-stars">
        ${[1, 2, 3, 4, 5].map((value) => `
          <button type="button" class="rating-star ${value <= activeValue ? "active" : ""}" data-action="rate-novel" data-novel="${esc(novelId)}" data-rating="${value}" aria-label="Beri ${value} bintang" title="${value} bintang">
            ${icon("star")}
          </button>
        `).join("")}
      </div>`;
  }

  function socialCommentsHtml(comments) {
    if (!comments.length) {
      return `<div class="notice">Belum ada komentar yang tampil. Jadi yang pertama berbagi pendapat!</div>`;
    }

    return `
      <div class="comment-list">
        ${comments.map((comment) => {
          const name = String(comment.author_name || "Pembaca").trim() || "Pembaca";
          const initial = name.charAt(0).toUpperCase() || "P";
          return `
            <article class="comment-item">
              <span class="comment-avatar">${esc(initial)}</span>
              <div class="comment-body">
                <div class="comment-head">
                  <strong>${esc(name)}</strong>
                  <span>${formatDateTime(comment.created_at)}</span>
                </div>
                <p>${esc(comment.body).replace(/\n/g, "<br>")}</p>
              </div>
            </article>`;
        }).join("")}
      </div>`;
  }

  function socialContentHtml(novelId, data) {
    const stats = data?.stats || {};
    const comments = Array.isArray(data?.comments) ? data.comments : [];
    const userRating = clamp(Number(data?.user_rating) || 0, 0, 5);
    const average = Math.max(0, Number(stats.rating_avg) || 0);
    const ratingCount = Math.max(0, Number(stats.rating_count) || 0);
    const views = Math.max(0, Number(stats.views) || 0);
    const commentsCount = Math.max(0, Number(stats.comments_count) || comments.length);
    const ratingNote = userRating > 0
      ? `Rating kamu: ${userRating}/5. Klik bintang untuk mengubah.`
      : ratingCount > 0
        ? `Rata-rata ${average.toFixed(1)} dari ${formatNumber(ratingCount)} rating.`
        : "Belum ada rating. Jadilah yang pertama memberi nilai.";

    return `
      <div class="social-head">
        <div>
          <div class="eyebrow">Komunitas pembaca</div>
          <h2>Rating & komentar</h2>
          <p>Bagikan pendapatmu. Komentar baru tampil setelah disetujui admin.</p>
        </div>
        <div class="social-stats">
          <span class="social-stat">${icon("eye")}<strong id="social-views">${formatNumber(views)}</strong><span>dilihat</span></span>
          <span class="social-stat">${icon("star")}<strong id="social-rating-avg">${ratingCount ? average.toFixed(1) : "—"}</strong><span>(<span id="social-rating-count">${formatNumber(ratingCount)}</span>)</span></span>
          <span class="social-stat">${icon("message")}<strong id="social-comments-count">${formatNumber(commentsCount)}</strong><span>komentar</span></span>
        </div>
      </div>

      <div class="social-grid">
        <section class="rating-card">
          <h3>Beri rating</h3>
          ${socialStarsHtml(novelId, userRating, average)}
          <p id="social-rating-note">${esc(ratingNote)}</p>
        </section>

        <form class="comment-form" data-form="social-comment" data-novel="${esc(novelId)}">
          <h3>Tulis komentar</h3>
          <div class="comment-fields">
            <input name="author" maxlength="40" placeholder="Nama kamu (opsional)" value="${esc(commentName())}" />
            <textarea name="body" maxlength="2000" minlength="3" required placeholder="Tulis pendapatmu tentang novel ini..."></textarea>
          </div>
          <div class="hp-field" aria-hidden="true">
            <label>Website <input name="website" tabindex="-1" autocomplete="off" /></label>
          </div>
          <div class="comment-form-foot">
            <small>Maksimal 2000 karakter. Komentar masuk antrean moderasi.</small>
            <button class="btn btn-primary" type="submit">${icon("message")} Kirim komentar</button>
          </div>
        </form>
      </div>

      <div class="social-comment-list" id="social-comment-list">
        ${socialCommentsHtml(comments)}
      </div>`;
  }

  async function setupNovelSocial(novelId) {
    const root = $("#novel-social");
    if (!root) return;

    if (!cloudReady()) {
      root.innerHTML = `
        <div class="social-head">
          <div>
            <div class="eyebrow">Komunitas pembaca</div>
            <h2>Rating & komentar</h2>
            <p>Fitur publik ini aktif setelah Supabase dihubungkan.</p>
          </div>
        </div>
        <div class="notice">Pembaca tetap tidak perlu login. Admin hanya perlu mengisi cloud sekali untuk mengaktifkan rating dan komentar.</div>
        <button class="btn btn-sm" style="margin-top:12px" data-action="open-cloud-settings">${icon("cloud")} Hubungkan cloud</button>`;
      return;
    }

    root.innerHTML = `<div class="social-loading">Memuat rating & komentar...</div>`;

    try {
      await ensureGlobalView(novelId);
      const data = await socialFetch(novelId);
      if (state.route.name !== "novel" || state.route.params[0] !== novelId) return;
      root.innerHTML = socialContentHtml(novelId, data);
    } catch (error) {
      if (state.route.name !== "novel" || state.route.params[0] !== novelId) return;
      root.innerHTML = `
        <div class="social-head">
          <div>
            <div class="eyebrow">Komunitas pembaca</div>
            <h2>Rating & komentar</h2>
          </div>
        </div>
        <div class="notice">Gagal memuat rating & komentar: ${esc(error?.message || "Coba lagi nanti.")}</div>`;
    }
  }

  function updateSocialRating(result) {
    const average = Math.max(0, Number(result?.rating_avg) || 0);
    const count = Math.max(0, Number(result?.rating_count) || 0);
    const userRating = clamp(Number(result?.user_rating) || 0, 0, 5);

    const avgNode = $("#social-rating-avg");
    if (avgNode) avgNode.textContent = count ? average.toFixed(1) : "—";
    const countNode = $("#social-rating-count");
    if (countNode) countNode.textContent = formatNumber(count);

    $$("#social-rating-stars .rating-star").forEach((button) => {
      button.classList.toggle("active", Number(button.dataset.rating) <= userRating);
    });

    const note = $("#social-rating-note");
    if (note) note.textContent = `Rating kamu: ${userRating}/5. Klik bintang untuk mengubah.`;
  }

  async function submitSocialComment(form) {
    const novelId = form.dataset.novel;
    const author = String(form.elements.author?.value || "").trim();
    const body = String(form.elements.body?.value || "").trim();
    const honeypot = String(form.elements.website?.value || "").trim();

    if (honeypot) {
      form.reset();
      toast("Komentar terkirim dan menunggu persetujuan admin.", "success");
      return;
    }

    if (body.length < 3) throw new Error("Komentar minimal 3 karakter.");
    if (body.length > 2000) throw new Error("Komentar maksimal 2000 karakter.");

    const submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;

    try {
      await socialSubmitComment(novelId, author, body);
      try {
        if (author) localStorage.setItem(COMMENT_NAME_KEY, author);
        else localStorage.removeItem(COMMENT_NAME_KEY);
      } catch {
        // Nama hanya preferensi; tidak masalah kalau gagal disimpan.
      }
      form.elements.body.value = "";
      toast("Komentar terkirim dan menunggu persetujuan admin.", "success");
    } finally {
      if (submit) submit.disabled = false;
    }
  }

  function renderAuthor(authorName) {
    const target = normalizeAuthor(authorName);
    const novels = state.novels
      .filter((novel) => normalizeAuthor(authorNameOf(novel)) === target)
      .sort((a, b) => novelUpdatedAt(b) - novelUpdatedAt(a));

    if (!novels.length) return renderNotFound("Penulis tidak ditemukan.");

    const name = authorNameOf(novels[0]);
    const chapters = novels.flatMap((novel) => chaptersOfNovel(novel.id));
    const words = chapters.reduce((sum, chapter) => sum + wordCount(chapter.content), 0);
    const genres = [...new Set(novels.flatMap((novel) => novelGenres(novel)))];
    const initial = name.charAt(0).toUpperCase() || "P";

    return `
      ${header("browse")}
      <main class="app-shell">
        <a class="back-link" href="#/browse">${icon("back")} Kembali ke jelajah</a>

        <section class="author-hero">
          <div class="author-avatar">${esc(initial)}</div>
          <div class="author-copy">
            <div class="eyebrow">Profil penulis</div>
            <h1>${esc(name)}</h1>
            <p>${novels.length} novel · ${formatNumber(chapters.length)} chapter · ${formatNumber(words)} kata</p>
            <div class="novel-tags">
              ${genres.slice(0, 8).map((genre) => `<span class="tag">${esc(genre)}</span>`).join("")}
            </div>
          </div>
        </section>

        <div class="section-title">
          <h2>Karya ${esc(name)}</h2>
          <span style="color:var(--muted);font-size:12px">${novels.length} novel</span>
        </div>
        <div class="novel-grid">${novels.map(novelCard).join("")}</div>
      </main>`;
  }

  function renderDetail(novelId) {
    const novel = novelById(novelId);
    if (!novel) return renderNotFound("Novel tidak ditemukan.");

    const volumes = volumesOf(novelId);
    const chapters = chaptersOfNovel(novelId);
    const bookmarks = bookmarksOfNovel(novelId);
    const highlights = highlightsOfNovel(novelId);
    const words = chapters.reduce((sum, chapter) => sum + wordCount(chapter.content), 0);
    const progress = novelProgress(novelId);
    const last = lastReadChapter(novelId);
    const continueId = last?.id || chapters[0]?.id;

    return `
      ${header("browse")}
      <main class="app-shell">
        <a class="back-link" href="#/browse">${icon("back")} Kembali ke jelajah</a>

        <div class="detail-layout">
          <aside>
            <div class="detail-cover">${coverHtml(novel)}</div>
            <div class="chips" style="margin-top:14px">
              <span class="chip">${volumes.length} volume</span>
              <span class="chip">${chapters.length} chapter</span>
              <span class="chip">${formatNumber(words)} kata</span>
              <span class="chip">${formatNumber(novelViews(novel))} dibaca</span>
            </div>
          </aside>

          <section class="detail-info">
            <div class="eyebrow">Detail novel</div>
            <h1>${esc(novel.title)}</h1>
            <div class="detail-author">oleh <a class="author-link" href="${authorHref(authorNameOf(novel))}">${esc(authorNameOf(novel))}</a> · diperbarui ${formatDate(novelUpdatedAt(novel))}</div>
            ${novelTagsHtml(novel, 4)}
            <p class="detail-desc">${esc(novel.description || "Belum ada sinopsis.")}</p>

            <div class="progress-line" style="max-width:420px"><i style="width:${progress}%"></i></div>
            <div class="progress-meta" style="max-width:420px"><span>Progres membaca</span><span>${progress}%</span></div>

            <div class="detail-actions">
              ${
                continueId
                  ? `<a class="btn btn-primary" href="#/read/${encodeURIComponent(novelId)}/${encodeURIComponent(continueId)}">${icon("book")} ${last ? "Lanjutkan membaca" : "Mulai membaca"}</a>`
                  : ""
              }
              <button class="btn" data-action="choose-add-chapter" data-id="${esc(novelId)}">${icon("plus")} Tambah chapter</button>
              <button class="btn" data-action="add-volume-to-novel" data-id="${esc(novelId)}">${icon("plus")} Volume baru</button>
              <button class="btn btn-ghost" data-action="edit-novel" data-id="${esc(novelId)}">${icon("edit")} Edit</button>
              <button class="btn btn-danger btn-sm" data-action="delete-novel" data-id="${esc(novelId)}">${icon("trash")} Hapus</button>
            </div>

            <div class="section-title">
              <h2>Daftar isi</h2>
              <span style="color:var(--muted);font-size:12px">${volumes.length} volume</span>
            </div>

            ${
              volumes.length
                ? volumes.map((volume) => {
                    const volumeChapters = chaptersOfVolume(volume.id);
                    return `
                      <div class="volume-card">
                        <div class="volume-head">
                          <span class="volume-number">${volume.number}</span>
                          <div>
                            <strong>${esc(volume.title)}</strong>
                            <small>${volumeChapters.length} chapter</small>
                          </div>
                          <span class="spacer"></span>
                          <button class="btn btn-sm btn-ghost" data-action="add-chapter-to-volume" data-novel="${esc(novelId)}" data-volume="${esc(volume.id)}">+ Chapter</button>
                        </div>
                        <div class="chapter-list">
                          ${
                            volumeChapters.length
                              ? volumeChapters.map((chapter) => {
                                  const read = chapter.progress || 0;
                                  const dotClass = read >= 100 ? "read-dot" : read > 0 ? "read-dot partial" : "";
                                  return `
                                    <div class="chapter-row">
                                      <a class="chapter-row-main" href="#/read/${encodeURIComponent(novelId)}/${encodeURIComponent(chapter.id)}">
                                        <span class="chapter-index">${String(chapter.number).padStart(2, "0")}</span>
                                        <span>
                                          <strong>${esc(chapter.title)}</strong>
                                          <small>${formatNumber(wordCount(chapter.content))} kata · ${esc(chapter.fileName || "manual")}</small>
                                        </span>
                                      </a>
                                      ${bookmarksOfChapter(chapter.id).length ? `<span class="chapter-bookmark" title="Ada penanda">${icon("bookmark")}</span>` : ""}
                                      ${dotClass ? `<span class="${dotClass}" title="${Math.round(read)}% dibaca"></span>` : ""}
                                      <button class="btn btn-sm btn-ghost" data-action="delete-chapter" data-id="${esc(chapter.id)}" title="Hapus chapter">${icon("trash")}</button>
                                    </div>`;
                                }).join("")
                              : `<div style="padding:18px;color:var(--muted);font-size:12.5px">Belum ada chapter di volume ini.</div>`
                          }
                        </div>
                      </div>`;
                  }).join("")
                : `<div class="empty"><div class="empty-icon">📂</div><h2>Belum ada volume</h2><p>Tambahkan volume baru lalu isi chapter di dalamnya.</p></div>`
            }

            <section class="novel-social" id="novel-social" data-novel-id="${esc(novelId)}">
              <div class="social-loading">Memuat rating & komentar...</div>
            </section>

            <div class="section-title">
              <h2>Penanda</h2>
              <span style="color:var(--muted);font-size:12px">${bookmarks.length} tersimpan</span>
            </div>

            ${
              bookmarks.length
                ? `<div class="bookmark-list">
                    ${bookmarks.map((bookmark) => {
                      const chapter = chapterById(bookmark.chapterId);
                      return `
                        <div class="bookmark-item">
                          <a class="bookmark-item-main" href="${bookmarkHref(novelId, bookmark)}">
                            <span class="bookmark-item-icon">${icon("bookmark")}</span>
                            <span class="bookmark-item-body">
                              <strong>${esc(chapter?.title || "Chapter")} · ${Math.round(bookmark.percent || 0)}%</strong>
                              <span>${esc(bookmark.note || "Tanpa catatan")} · ${formatDate(bookmark.createdAt)}</span>
                            </span>
                            <span class="bookmark-item-go">${icon("right")}</span>
                          </a>
                          <button class="btn btn-icon btn-sm btn-ghost" data-action="delete-bookmark" data-id="${esc(bookmark.id)}" title="Hapus penanda">${icon("trash")}</button>
                        </div>`;
                    }).join("")}
                  </div>`
                : `<div class="notice">Belum ada penanda. Saat membaca, tekan tombol <strong>Penanda</strong> atau tombol <strong>B</strong> untuk menyimpan posisi.</div>`
            }

            <div class="section-title">
              <h2>Sorotan</h2>
              <span style="color:var(--muted);font-size:12px">${highlights.length} tersimpan</span>
            </div>

            ${
              highlights.length
                ? `<div class="bookmark-list">
                    ${highlights.map((highlight) => {
                      const chapter = chapterById(highlight.chapterId);
                      const color = HIGHLIGHT_COLORS.includes(highlight.color) ? highlight.color : "yellow";
                      return `
                        <div class="bookmark-item">
                          <a class="bookmark-item-main" href="#/read/${encodeURIComponent(novelId)}/${encodeURIComponent(highlight.chapterId)}?block=${Number(highlight.blockIndex) || 0}">
                            <span class="highlight-dot hl-${color}"></span>
                            <span class="bookmark-item-body">
                              <strong>${esc(chapter?.title || "Chapter")} · paragraf ${(Number(highlight.blockIndex) || 0) + 1}</strong>
                              <span>${esc(String(highlight.text || "").slice(0, 90))}${String(highlight.text || "").length > 90 ? "…" : ""}${highlight.note ? ` · ${esc(highlight.note)}` : ""}</span>
                            </span>
                            <span class="bookmark-item-go">${icon("right")}</span>
                          </a>
                          <button class="btn btn-icon btn-sm btn-ghost" data-action="delete-highlight" data-id="${esc(highlight.id)}" title="Hapus sorotan">${icon("trash")}</button>
                        </div>`;
                    }).join("")}
                  </div>`
                : `<div class="notice">Belum ada sorotan. Pilih teks di chapter lalu klik <strong>Sorot paragraf</strong>.</div>`
            }
          </section>
        </div>
      </main>`;
  }

  /* ==========================================================
     Render pembaca
     ========================================================== */

  function chapterBlocks(text) {
    return String(text || "")
      .replace(/\r\n/g, "\n")
      .split(/\n\s*\n|\n/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((content, index) => {
        if (/^-{3,}$/.test(content)) return { index, type: "hr", content };

        const heading = content.match(/^(#{1,3})\s+(.+)$/);
        if (heading) {
          return { index, type: `h${Math.min(heading[1].length + 1, 3)}`, content: heading[2] };
        }

        const quote = content.match(/^>\s?(.*)$/);
        if (quote) return { index, type: "quote", content: quote[1] };

        return { index, type: "p", content };
      });
  }

  function applyHighlightMarks(html, highlights) {
    const ranges = [];

    highlights.forEach((highlight) => {
      const needle = esc(String(highlight.text || "").trim());
      if (!needle) return;

      // Cocokkan teks sorotan dengan toleransi spasi/baris baru, supaya
      // seleksi yang melewati <br> atau spasi ganda tetap bisa ditandai.
      const parts = needle.split(/\s+/).filter(Boolean).map(escapeRegExp);
      if (!parts.length) return;
      const pattern = new RegExp(parts.join("(?:\\s|&nbsp;|<br\\s*\\/?>)+"), "gi");
      let match;

      while ((match = pattern.exec(html)) !== null && ranges.length < 60) {
        if (!match[0]) {
          pattern.lastIndex += 1;
          continue;
        }
        ranges.push({
          start: match.index,
          end: match.index + match[0].length,
          id: highlight.id,
          color: HIGHLIGHT_COLORS.includes(highlight.color) ? highlight.color : "yellow"
        });
        if (pattern.lastIndex === match.index) pattern.lastIndex += 1;
      }
    });

    ranges.sort((a, b) => a.start - b.start);
    const usable = [];
    ranges.forEach((range) => {
      if (!usable.length || range.start >= usable[usable.length - 1].end) usable.push(range);
    });

    usable.reverse().forEach((range) => {
      html = `${html.slice(0, range.start)}<mark class="hl hl-${range.color}" data-highlight="${esc(range.id)}">${html.slice(range.start, range.end)}</mark>${html.slice(range.end)}`;
    });

    return html;
  }

  function formatContent(chapter) {
    const blocks = chapterBlocks(chapter.content);
    state.reader.blocks = blocks;

    if (!blocks.length) return '<p data-block="0"><em>Chapter ini belum ada isinya.</em></p>';

    const chapterHighlights = highlightsOfChapter(chapter.id);

    return blocks.map((block) => {
      const attr = `data-block="${block.index}"`;
      if (block.type === "hr") return `<hr ${attr}>`;

      const inner = applyHighlightMarks(esc(block.content).replace(/\n/g, "<br>"), chapterHighlights.filter((highlight) => highlight.blockIndex === block.index));

      if (block.type.startsWith("h")) {
        const level = Number(block.type.slice(1));
        return `<h${level} ${attr}>${inner}</h${level}>`;
      }
      if (block.type === "quote") return `<blockquote ${attr}>${inner}</blockquote>`;
      return `<p ${attr}>${inner}</p>`;
    }).join("");
  }

  function readerDrawer(novel, volumes, activeChapterId) {
    const novelBookmarks = bookmarksOfNovel(novel.id);
    const novelHighlights = highlightsOfNovel(novel.id);
    const history = readingHistory(20);
    const voices = window.speechSynthesis ? (window.speechSynthesis.getVoices() || []) : [];
    const selectedVoice = state.settings.ttsVoice || "";

    return `
      <button class="drawer-backdrop" id="drawer-backdrop" data-action="close-drawers" aria-label="Tutup panel"></button>

      <aside class="drawer" id="toc-drawer" aria-label="Daftar isi">
        <div class="drawer-head">
          <h3>Daftar isi</h3>
          <button class="btn btn-icon btn-ghost" data-action="close-drawers" aria-label="Tutup">${icon("close")}</button>
        </div>
        <p style="color:var(--muted);font-size:12.5px;margin:-8px 0 18px">${esc(novel.title)}</p>
        ${
          volumes.length
            ? volumes.map((volume) => `
                <div class="drawer-volume">
                  <strong>${esc(volume.title)}</strong>
                  ${chaptersOfVolume(volume.id).map((chapter) => `
                    <a class="toc-item ${chapter.id === activeChapterId ? "active" : ""}" href="#/read/${encodeURIComponent(novel.id)}/${encodeURIComponent(chapter.id)}">
                      <span class="toc-num">${String(chapter.number).padStart(2, "0")}</span>
                      <span>${esc(chapter.title)}</span>
                    </a>`).join("")}
                </div>`).join("")
            : '<p style="color:var(--muted);font-size:12.5px">Belum ada chapter.</p>'
        }
      </aside>

      <aside class="drawer" id="bookmark-drawer" aria-label="Penanda">
        <div class="drawer-head">
          <h3>Penanda saya</h3>
          <button class="btn btn-icon btn-ghost" data-action="close-drawers" aria-label="Tutup">${icon("close")}</button>
        </div>
        <p style="color:var(--muted);font-size:12.5px;margin:-8px 0 18px">${esc(novel.title)} · ${novelBookmarks.length} penanda</p>
        ${
          novelBookmarks.length
            ? novelBookmarks.map((bookmark) => {
                const chapter = chapterById(bookmark.chapterId);
                return `
                  <a class="toc-item bookmark-toc" href="${bookmarkHref(novel.id, bookmark)}">
                    <span class="toc-num">${Math.round(bookmark.percent || 0)}%</span>
                    <span>
                      <strong>${esc(chapter?.title || "Chapter")}</strong>
                      <small>${esc(bookmark.note || "Tanpa catatan")} · ${formatDate(bookmark.createdAt)}</small>
                    </span>
                  </a>`;
              }).join("")
            : '<div class="notice">Belum ada penanda. Tekan tombol <strong>Penanda</strong> atau <strong>B</strong> saat membaca.</div>'
        }
      </aside>

      <aside class="drawer" id="history-drawer" aria-label="Riwayat baca">
        <div class="drawer-head">
          <h3>Riwayat baca</h3>
          <button class="btn btn-icon btn-ghost" data-action="close-drawers" aria-label="Tutup">${icon("close")}</button>
        </div>
        ${
          history.length
            ? history.map((chapter) => {
                const novelItem = novelById(chapter.novelId);
                return `
                  <a class="toc-item" href="#/read/${encodeURIComponent(chapter.novelId)}/${encodeURIComponent(chapter.id)}">
                    <span class="toc-num">${Math.round(chapter.progress || 0)}%</span>
                    <span>
                      <strong>${esc(chapter.title)}</strong>
                      <small>${esc(novelItem?.title || "Novel")} · ${formatDate(chapter.lastReadAt)}</small>
                    </span>
                  </a>`;
              }).join("")
            : '<div class="notice">Belum ada riwayat baca.</div>'
        }
      </aside>

      <aside class="drawer" id="highlight-drawer" aria-label="Sorotan">
        <div class="drawer-head">
          <h3>Sorotan saya</h3>
          <button class="btn btn-icon btn-ghost" data-action="close-drawers" aria-label="Tutup">${icon("close")}</button>
        </div>
        <p style="color:var(--muted);font-size:12.5px;margin:-8px 0 18px">${esc(novel.title)} · ${novelHighlights.length} sorotan</p>
        ${
          novelHighlights.length
            ? novelHighlights.map((highlight) => {
                const chapter = chapterById(highlight.chapterId);
                const color = HIGHLIGHT_COLORS.includes(highlight.color) ? highlight.color : "yellow";
                return `
                  <div class="toc-item highlight-item">
                    <span class="highlight-dot hl-${color}"></span>
                    <a class="highlight-item-main" href="#/read/${encodeURIComponent(novel.id)}/${encodeURIComponent(highlight.chapterId)}?block=${Number(highlight.blockIndex) || 0}">
                      <strong>${esc(chapter?.title || "Chapter")} · paragraf ${(Number(highlight.blockIndex) || 0) + 1}</strong>
                      <small>${esc(String(highlight.text || "").slice(0, 90))}${String(highlight.text || "").length > 90 ? "…" : ""}</small>
                      ${highlight.note ? `<small class="highlight-note">${esc(highlight.note)}</small>` : ""}
                    </a>
                    <button class="btn btn-icon btn-sm btn-ghost" data-action="delete-highlight" data-id="${esc(highlight.id)}" title="Hapus sorotan">${icon("trash")}</button>
                  </div>`;
              }).join("")
            : '<div class="notice">Belum ada sorotan. Pilih teks di chapter lalu klik <strong>Sorot paragraf</strong>, atau langsung klik tombolnya di bawah.</div>'
        }
      </aside>

      <aside class="drawer" id="tts-drawer" aria-label="Bacakan chapter">
        <div class="drawer-head">
          <h3>Bacakan chapter</h3>
          <button class="btn btn-icon btn-ghost" data-action="close-drawers" aria-label="Tutup">${icon("close")}</button>
        </div>
        <div class="tts-controls">
          <button class="btn btn-primary" data-action="tts-toggle" id="tts-toggle-btn">${icon(state.tts.playing && !state.tts.paused ? "pause" : "play")} ${state.tts.playing && !state.tts.paused ? "Jeda" : "Putar"}</button>
          <button class="btn btn-ghost" data-action="tts-stop">${icon("stop")} Berhenti</button>
        </div>
        <div class="option-row">
          <div><strong>Suara</strong><small>Pilih suara yang tersedia</small></div>
          <select data-change="tts-voice" style="max-width:180px;padding:8px;border-radius:10px;background:var(--panel-2);border:1px solid var(--border)">
            <option value="">Default browser</option>
            ${voices.map((voice) => `<option value="${esc(voice.voiceURI)}" ${selectedVoice === voice.voiceURI ? "selected" : ""}>${esc(voice.name)} (${esc(voice.lang)})</option>`).join("")}
          </select>
        </div>
        <div class="option-row">
          <div><strong>Kecepatan</strong><small>${Number(state.settings.ttsRate || 1).toFixed(2)}×</small></div>
          <div class="range-row">
            <input type="range" min="0.6" max="1.8" step="0.1" value="${Number(state.settings.ttsRate || 1)}" data-change="tts-rate" />
            <output id="tts-rate-out">${Number(state.settings.ttsRate || 1).toFixed(1)}×</output>
          </div>
        </div>
        <p class="field-hint" style="margin-top:14px">Bacakan dimulai dari paragraf terdekat posisi baca kamu. Tekan tombol putar lagi untuk menjeda atau melanjutkan.</p>
      </aside>

      <aside class="drawer" id="settings-drawer" aria-label="Pengaturan baca">
        <div class="drawer-head">
          <h3>Pengaturan baca</h3>
          <button class="btn btn-icon btn-ghost" data-action="close-drawers" aria-label="Tutup">${icon("close")}</button>
        </div>
        ${readerSettingsControls()}
      </aside>`;
  }

  function readerSettingsControls() {
    const settings = state.settings;
    const themes = [
      { value: "dark", label: "Gelap" },
      { value: "light", label: "Terang" },
      { value: "sepia", label: "Sepia" }
    ];
    const fonts = [
      { value: "serif", label: "Serif (klasik)" },
      { value: "sans", label: "Sans (modern)" },
      { value: "mono", label: "Mono" }
    ];

    return `
      <div class="option-row">
        <div><strong>Tema</strong><small>Ubah suasana baca</small></div>
        <div class="segmented">
          ${themes.map((theme) => `<button class="${settings.theme === theme.value ? "active" : ""}" data-action="theme" data-theme="${theme.value}">${theme.label}</button>`).join("")}
        </div>
      </div>
      <div class="option-row">
        <div><strong>Jenis font</strong><small>Model huruf</small></div>
        <select data-change="settings-font-family" style="max-width:150px;padding:8px;border-radius:10px;background:var(--panel-2);border:1px solid var(--border)">
          ${fonts.map((font) => `<option value="${font.value}" ${settings.fontFamily === font.value ? "selected" : ""}>${font.label}</option>`).join("")}
        </select>
      </div>
      <div class="option-row">
        <div><strong>Ukuran huruf</strong><small>${settings.fontSize} px</small></div>
        <div class="range-row">
          <input type="range" min="14" max="30" step="1" value="${settings.fontSize}" data-change="settings-font-size" />
          <output id="font-size-out">${settings.fontSize}</output>
        </div>
      </div>
      <div class="option-row">
        <div><strong>Jarak baris</strong><small>${settings.lineHeight.toFixed(2)}</small></div>
        <div class="range-row">
          <input type="range" min="1.3" max="2.4" step="0.05" value="${settings.lineHeight}" data-change="settings-line-height" />
          <output id="line-height-out">${settings.lineHeight.toFixed(2)}</output>
        </div>
      </div>
      <div class="option-row">
        <div><strong>Lebar halaman</strong><small>${settings.width} px</small></div>
        <div class="range-row">
          <input type="range" min="520" max="1080" step="20" value="${settings.width}" data-change="settings-width" />
          <output id="width-out">${settings.width}</output>
        </div>
      </div>
      <div class="option-row">
        <div><strong>Mode fokus</strong><small>Sembunyikan tombol saat membaca</small></div>
        <label class="switch">
          <input type="checkbox" data-change="settings-focus" ${settings.focusMode ? "checked" : ""} />
          <span class="switch-track"></span>
        </label>
      </div>
      <div class="notice" style="margin-top:18px">Tips: <strong>←</strong>/<strong>→</strong> chapter, <strong>B</strong> penanda, <strong>F</strong> fokus, <strong>M</strong> daftar isi, <strong>Ctrl+F</strong> cari.</div>`;
  }

  function renderReader(novelId, chapterId) {
    const novel = novelById(novelId);
    const chapter = chapterById(chapterId);
    if (!novel || !chapter || chapter.novelId !== novelId) return renderNotFound("Chapter tidak ditemukan.");

    const volumes = volumesOf(novelId);
    const chapters = chaptersOfNovel(novelId);
    const index = chapters.findIndex((item) => item.id === chapter.id);
    const previous = chapters[index - 1];
    const next = chapters[index + 1];
    const volume = volumes.find((item) => item.id === chapter.volumeId);

    const atParam = state.route.query.get("at");
    const hasAtParam = state.route.query.has("at") && atParam !== null && atParam !== "";
    const parsedAt = Number(atParam);

    const blockParam = state.route.query.get("block");
    const hasBlockParam = state.route.query.has("block") && blockParam !== null && blockParam !== "";
    const parsedBlock = Number(blockParam);
    const hasLastBlock = chapter.lastBlock !== undefined && chapter.lastBlock !== null && chapter.lastBlock !== "";
    const parsedLastBlock = Number(chapter.lastBlock);

    state.reader.chapterId = chapter.id;
    state.reader.progress = chapter.progress || 0;
    state.reader.restoreProgress = hasAtParam && Number.isFinite(parsedAt)
      ? clamp(parsedAt, 0, 100)
      : (chapter.progress || 0);
    state.reader.focusBlock = hasBlockParam && Number.isInteger(parsedBlock) && parsedBlock >= 0
      ? parsedBlock
      : null;
    const preferLastBlock = !(parsedLastBlock === 0 && (chapter.progress || 0) <= 1);
    state.reader.restoreBlock = !hasAtParam && !hasBlockParam && hasLastBlock && preferLastBlock && (chapter.progress || 0) < 99 && Number.isInteger(parsedLastBlock) && parsedLastBlock >= 0
      ? parsedLastBlock
      : null;
    state.reader.restoring = false;

    if (state.tts.chapterId && state.tts.chapterId !== chapter.id) stopTts();

    if (state.search.chapterId !== chapter.id) {
      state.search = { chapterId: chapter.id, open: false, query: "", hits: [], index: 0 };
    }

    return `
      <div class="reader-progress-rail"><i id="reader-progress-fill"></i></div>

      <div class="reader-scroll-tools" aria-label="Navigasi posisi baca">
        <button type="button" class="reader-scroll-jump" data-action="reader-scroll-top" aria-label="Langsung ke atas" title="Ke atas">${icon("up")}</button>
        <div class="reader-scroll-track" id="reader-scroll-track" role="scrollbar" aria-label="Posisi baca" aria-controls="reader-content" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0" title="Tarik atau klik untuk pindah posisi">
          <span class="reader-scroll-thumb" id="reader-scroll-thumb"></span>
        </div>
        <button type="button" class="reader-scroll-jump" data-action="reader-scroll-bottom" aria-label="Langsung ke bawah" title="Ke bawah">${icon("down")}</button>
      </div>

      <header class="reader-topbar">
        <a class="btn btn-icon btn-ghost" href="#/novel/${encodeURIComponent(novelId)}" aria-label="Kembali">${icon("back")}</a>
        <div class="brand"><span class="brand-mark">📖</span><span>NovelKu</span></div>
        <span class="reader-book-title">${esc(novel.title)}</span>
        <span class="spacer"></span>
        <button class="btn btn-icon btn-ghost" data-action="toggle-search" aria-label="Cari dalam chapter" title="Cari dalam chapter (Ctrl+F)">${icon("search")}</button>
        <button class="btn btn-icon btn-ghost" data-action="add-highlight" aria-label="Sorot paragraf di posisi ini" title="Sorot paragraf ini (H)">${icon("highlighter")}</button>
        <button class="btn btn-icon btn-ghost" data-action="add-bookmark" aria-label="Tambah penanda" title="Tambah penanda (B)">${icon("bookmark")}</button>
        <button class="btn btn-icon btn-ghost" data-action="toggle-toc" aria-label="Daftar isi" title="Daftar isi (M)">${icon("list")}</button>
        <button class="btn btn-icon btn-ghost" data-action="toggle-reader-menu" aria-label="Menu pembaca" aria-haspopup="menu" aria-expanded="false" title="Menu pembaca">${icon("more")}</button>
        <div class="reader-menu" id="reader-menu" role="menu" aria-label="Menu pembaca">
          <button type="button" class="reader-menu-item" role="menuitem" data-action="add-highlight">${icon("highlighter")} <span>Sorot paragraf ini</span></button>
          <button type="button" class="reader-menu-item" role="menuitem" data-action="add-bookmark">${icon("bookmark")} <span>Simpan penanda</span></button>
          <button type="button" class="reader-menu-item" role="menuitem" data-action="toggle-highlights">${icon("highlighter")} <span>Sorotan saya</span></button>
          <button type="button" class="reader-menu-item" role="menuitem" data-action="open-tts">${icon("speaker")} <span>Bacakan chapter</span></button>
          <button type="button" class="reader-menu-item" role="menuitem" data-action="toggle-bookmarks">${icon("book")} <span>Penanda saya</span></button>
          <button type="button" class="reader-menu-item" role="menuitem" data-action="toggle-history">${icon("clock")} <span>Riwayat baca</span></button>
          <button type="button" class="reader-menu-item" role="menuitem" data-action="reader-scroll-top">${icon("up")} <span>Ke atas chapter</span></button>
          <button type="button" class="reader-menu-item" role="menuitem" data-action="reader-scroll-bottom">${icon("down")} <span>Ke bawah chapter</span></button>
          <button type="button" class="reader-menu-item" role="menuitem" data-action="toggle-focus">${icon("focus")} <span>Mode fokus</span></button>
          <button type="button" class="reader-menu-item" role="menuitem" data-action="toggle-reader-settings">${icon("sliders")} <span>Pengaturan baca</span></button>
        </div>
      </header>

      <div class="reader-search-bar ${state.search.open ? "open" : ""}" id="reader-search-bar">
        ${icon("search", "icon")}
        <input id="reader-search-input" type="search" data-input="reader-search" placeholder="Cari kata dalam chapter..." value="${esc(state.search.query)}" />
        <span class="reader-search-count" id="reader-search-count">${state.search.query ? `${state.search.hits.length} hasil` : ""}</span>
        <button class="btn btn-icon btn-sm btn-ghost" data-action="search-prev" aria-label="Hasil sebelumnya" title="Sebelumnya">${icon("up")}</button>
        <button class="btn btn-icon btn-sm btn-ghost" data-action="search-next" aria-label="Hasil berikutnya" title="Berikutnya">${icon("down")}</button>
        <button class="btn btn-icon btn-sm btn-ghost" data-action="close-search" aria-label="Tutup pencarian">${icon("close")}</button>
      </div>

      <main class="reader-page">
        <article class="reader-article" id="reader-content">
          <div class="reader-kicker">${esc(volume?.title || "Volume")} · Chapter ${chapter.number}</div>
          <h1>${esc(chapter.title)}</h1>
          ${formatContent(chapter)}
        </article>

        <div class="reader-footer">
          <div class="chapter-nav">
            ${
              previous
                ? `<a class="btn" href="#/read/${encodeURIComponent(novelId)}/${encodeURIComponent(previous.id)}">${icon("left")} Sebelumnya</a>`
                : `<button class="btn" disabled>${icon("left")} Sebelumnya</button>`
            }
            ${
              next
                ? `<a class="btn btn-primary" href="#/read/${encodeURIComponent(novelId)}/${encodeURIComponent(next.id)}">Berikutnya ${icon("right")}</a>`
                : `<button class="btn btn-primary" disabled>Berikutnya ${icon("right")}</button>`
            }
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button class="btn btn-sm" data-action="add-highlight">${icon("highlighter")} Sorot paragraf</button>
            <button class="btn btn-sm" data-action="open-tts">${icon("speaker")} Dengarkan</button>
            <button class="btn btn-sm" data-action="add-bookmark" aria-label="Tambah penanda">${icon("bookmark")} Penanda</button>
            <button class="btn btn-sm" data-action="mark-read" data-id="${esc(chapter.id)}">${icon("check")} Tandai selesai</button>
            <button class="btn btn-sm btn-ghost" data-action="toggle-focus">${icon("focus")} Mode fokus</button>
            <button class="btn btn-sm btn-ghost" data-action="reset-progress" data-id="${esc(chapter.id)}">Reset progres</button>
          </div>
          <div class="reader-hint">${Math.round(chapter.progress || 0)}% chapter ini · ${formatNumber(wordCount(chapter.content))} kata · B penanda · H sorot · F fokus · Ctrl+F cari</div>
        </div>
      </main>

      ${readerDrawer(novel, volumes, chapter.id)}
      <button class="focus-exit" data-action="toggle-focus" title="Keluar mode fokus (F)">${icon("close")} <span>Keluar fokus</span></button>`;
  }

  /* ==========================================================
     Upload: draft, parsing file, dan render form
     ========================================================== */

  function makeDraftChapter(number, title = "") {
    return {
      id: uid("draft"),
      number,
      title: title || `Chapter ${number}`,
      file: null
    };
  }

  function makeDraftVolume(number, title = "", chapterCount = 3, chapterStart = 1) {
    const safeCount = clamp(Number(chapterCount) || 0, 0, 200);
    const start = Math.max(1, Number(chapterStart) || 1);
    return {
      id: uid("draftvol"),
      number,
      title: title || `Volume ${number}`,
      chapterStart: start,
      chapters: Array.from({ length: safeCount }, (_, index) => makeDraftChapter(start + index))
    };
  }

  function initUploadDraft(key, novelParam, volumeParam) {
    const mode = state.route.query.get("mode") === "manual" || novelParam ? "manual" : "folder";
    const novel = novelParam ? novelById(novelParam) : null;
    const volume = volumeParam ? state.volumes.find((item) => item.id === volumeParam) : null;
    const nextChapterNumber = volume
      ? state.chapters
          .filter((chapter) => chapter.volumeId === volume.id)
          .reduce((max, chapter) => Math.max(max, chapter.number || 0), 0) + 1
      : 1;
    const nextVolumeNumber = novel
      ? volumesOf(novel.id).reduce((max, item) => Math.max(max, item.number || 0), 0) + 1
      : 1;
    const draftVolumeNumber = volume?.number || nextVolumeNumber;

    state.upload = {
      boundKey: key,
      mode,
      novelId: novelParam || null,
      targetVolumeId: volume?.id || null,
      novel: novel
        ? {
            title: novel.title,
            author: novel.author,
            description: novel.description,
            cover: novel.cover,
            genres: novelGenres(novel).join(", "),
            status: novelStatus(novel)
          }
        : { title: "", author: "", description: "", cover: "", genres: "", status: "ongoing" },
      volumes: [makeDraftVolume(draftVolumeNumber, volume?.title || "", 3, nextChapterNumber)],
      folderFiles: [],
      folderParsed: []
    };
  }

  function ensureUploadDraft() {
    const novelParam = state.route.query.get("novel") || "";
    const volumeParam = state.route.query.get("volume") || "";
    const key = `${novelParam}|${volumeParam}|${state.route.query.get("mode") || ""}`;

    if (state.upload.boundKey !== key) initUploadDraft(key, novelParam, volumeParam);
  }

  function isSupportedFile(file) {
    const extension = (file.name.split(".").pop() || "").toLowerCase();
    return SUPPORTED_EXT.includes(extension);
  }

  function parseVolumeTitle(folderText, number) {
    const match = folderText.match(/(?:volume|vol|v)[.\s_-]*\d+[.\s_-]*(?:[-–—]\s*)?(.+)/i);
    if (match && match[1]) {
      const cleaned = match[1].replace(/^[-–—.\s_]+|[-–—.\s_]+$/g, "").trim();
      if (cleaned) return cleaned;
    }
    return `Volume ${number}`;
  }

  function parseChapterFile(file) {
    const relativePath = file.webkitRelativePath || file.name;
    const parts = relativePath.split("/");
    const folderText = parts.slice(0, -1).join(" ");

    const volumeMatch =
      folderText.match(/(?:volume|vol|v)[.\s_-]*(\d+)/i) ||
      folderText.match(/\b(\d{1,3})\b/);
    const volumeNumber = volumeMatch ? parseInt(volumeMatch[1], 10) : 1;
    const volumeTitle = parseVolumeTitle(folderText, volumeNumber);

    const baseName = file.name.replace(/\.[^.]+$/, "");
    const chapterMatch =
      baseName.match(/(?:chapter|ch|bab)[.\s_-]*(\d+)/i) ||
      baseName.match(/\b(\d{1,3})\b/);
    const chapterNumber = chapterMatch ? parseInt(chapterMatch[1], 10) : 0;

    const keywordPattern = /(?:chapter|ch|bab)[.\s_-]*\d+/i;
    let title = baseName
      .replace(keywordPattern, "")
      .replace(/^\d+[.\s_\-]+/, "")
      .replace(/^[.\s_\-]+|[.\s_\-]+$/g, "")
      .trim();

    if (!title) title = `Chapter ${chapterNumber || 1}`;

    return { volumeNumber, volumeTitle, chapterNumber, title, file };
  }

  function parseFolderFiles(fileList) {
    const supported = Array.from(fileList || []).filter(isSupportedFile);
    const parsed = supported.map(parseChapterFile);
    const skipped = Array.from(fileList || []).length - supported.length;

    const groups = new Map();
    parsed.forEach((item) => {
      if (!groups.has(item.volumeNumber)) groups.set(item.volumeNumber, []);
      groups.get(item.volumeNumber).push(item);
    });

    groups.forEach((items) => {
      items.sort((a, b) => (a.chapterNumber || 999) - (b.chapterNumber || 999) || a.file.name.localeCompare(b.file.name));

      const used = new Set(items.map((item) => item.chapterNumber).filter(Boolean));
      items.forEach((item, index) => {
        if (!item.chapterNumber || used.has(item.chapterNumber)) {
          let number = index + 1;
          while (used.has(number)) number += 1;
          item.chapterNumber = number;
          used.add(number);
        }
      });
    });

    state.upload.folderFiles = supported;
    state.upload.folderParsed = parsed.sort(
      (a, b) => a.volumeNumber - b.volumeNumber || a.chapterNumber - b.chapterNumber
    );

    if (skipped > 0) {
      toast(`${skipped} file dilewati (format tidak didukung).`, "error");
    }
  }

  function groupedFolderUpload() {
    const groups = new Map();

    state.upload.folderParsed.forEach((item) => {
      if (!groups.has(item.volumeNumber)) {
        groups.set(item.volumeNumber, { number: item.volumeNumber, title: item.volumeTitle, chapters: [] });
      }
      groups.get(item.volumeNumber).chapters.push(item);
    });

    return Array.from(groups.values()).sort((a, b) => a.number - b.number);
  }

  function folderPreviewHtml() {
    const groups = groupedFolderUpload();
    if (!groups.length) {
      return `<div class="notice">Belum ada file terdeteksi. Pilih folder berisi file chapter terlebih dahulu.</div>`;
    }

    return `
      <div class="notice success">${state.upload.folderParsed.length} chapter terdeteksi dari ${groups.length} volume.</div>
      ${groups.map((group) => `
        <div class="file-preview-group">
          <strong>${esc(group.title)} (${group.chapters.length} chapter)</strong>
          ${group.chapters.map((chapter) => `
            <div class="file-preview-row">
              <span>${String(chapter.chapterNumber).padStart(2, "0")}</span>
              <span>${esc(chapter.title)}</span>
              <span style="margin-left:auto">${formatSize(chapter.file.size)}</span>
            </div>`).join("")}
        </div>`).join("")}`;
  }

  function novelFieldsHtml() {
    const novel = state.upload.novel;
    return `
      <div class="grid-2">
        <div class="field">
          <label for="novel-title">Judul novel *</label>
          <input id="novel-title" data-input="novel-title" value="${esc(novel.title)}" placeholder="Contoh: Hujan di Langit Kertas" required />
        </div>
        <div class="field">
          <label for="novel-author">Penulis</label>
          <input id="novel-author" data-input="novel-author" value="${esc(novel.author)}" placeholder="Nama kamu" />
        </div>
      </div>
      <div class="grid-2">
        <div class="field">
          <label for="novel-genres">Genre</label>
          <input id="novel-genres" data-input="novel-genres" value="${esc(novel.genres || "")}" list="genre-options" placeholder="Fantasi, Romansa" />
          <datalist id="genre-options">
            ${NOVEL_GENRES.map((genre) => `<option value="${esc(genre)}"></option>`).join("")}
          </datalist>
          <div class="field-hint">Pisahkan beberapa genre dengan koma.</div>
        </div>
        <div class="field">
          <label for="novel-status">Status</label>
          <select id="novel-status" data-change="novel-status">
            ${NOVEL_STATUSES.map((status) => `<option value="${status.value}" ${novelStatus(novel) === status.value ? "selected" : ""}>${status.label}</option>`).join("")}
          </select>
        </div>
      </div>
      <div class="field">
        <label for="novel-description">Sinopsis</label>
        <textarea id="novel-description" data-input="novel-description" placeholder="Ceritakan sedikit tentang novel ini...">${esc(novel.description)}</textarea>
      </div>
      <div class="field">
        <label for="novel-cover">Cover (opsional, JPG/PNG)</label>
        <input id="novel-cover" type="file" accept="image/*" data-change="novel-cover" />
        <div class="field-hint">Gambar akan diperkecil otomatis agar hemat penyimpanan.</div>
      </div>
      <div class="cover-preview" id="cover-preview">
        ${novel.cover ? `<img src="${esc(novel.cover)}" alt="Preview cover" />` : '<div style="font-size:28px">🖼️</div>'}
        <div>${novel.cover ? "Cover siap dipakai.<br/>Pilih gambar lain untuk mengganti." : "Belum ada cover.<br/>Novel tetap tampil dengan sampul otomatis."}</div>
      </div>`;
  }

  function novelTargetNotice() {
    const novel = novelById(state.upload.novelId);
    if (!novel) return "";
    return `
      <div class="notice success" style="margin-bottom:18px">
        Menambahkan chapter ke <strong>${esc(novel.title)}</strong>. Data novel yang sudah ada tidak akan ditimpa.
      </div>`;
  }

  function targetVolumeSelectHtml() {
    const draft = state.upload;
    const volumes = draft.novelId
      ? volumesOf(draft.novelId).sort((a, b) => (a.number || 0) - (b.number || 0))
      : [];

    if (!volumes.length) return "";

    return `
      <section class="card">
        <h2>Simpan ke volume</h2>
        <p class="card-desc">Pilih volume lama agar chapter baru ditambahkan ke sana, bukan membuat volume baru.</p>
        <div class="field">
          <label for="target-volume">Volume tujuan</label>
          <select id="target-volume" data-change="target-volume">
            <option value="" ${draft.targetVolumeId ? "" : "selected"}>Buat volume baru</option>
            ${volumes.map((volume) => `
              <option value="${esc(volume.id)}" ${draft.targetVolumeId === volume.id ? "selected" : ""}>
                Volume ${volume.number} — ${esc(volume.title)} (${chaptersOfVolume(volume.id).length} chapter)
              </option>
            `).join("")}
          </select>
          <p class="field-hint">Volume baru hanya dibuat kalau kamu memilih "Buat volume baru".</p>
        </div>
      </section>`;
  }

  function renderVolumeEditor(volume, volumeIndex) {
    return `
      <div class="volume-editor">
        <div class="volume-editor-head">
          <div class="field">
            <label>Volume ${volume.number}</label>
            <input data-input="vol-title" data-vi="${volumeIndex}" value="${esc(volume.title)}" placeholder="Volume ${volume.number}" />
          </div>
          <div class="field compact">
            <label>Jumlah chapter</label>
            <input type="number" min="0" max="200" data-input="vol-chapter-count" data-vi="${volumeIndex}" value="${volume.chapters.length}" />
          </div>
          <button type="button" class="btn btn-sm" data-action="generate-chapters" data-vi="${volumeIndex}">Atur</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="remove-volume" data-vi="${volumeIndex}">Hapus</button>
        </div>

        ${volume.chapters.map((chapter, chapterIndex) => {
          const labelId = `file-${chapter.id}`;
          return `
            <div class="chapter-editor-row">
              <span class="num">${String(chapter.number).padStart(2, "0")}</span>
              <div class="field">
                <label>Judul chapter</label>
                <input data-input="chap-title" data-vi="${volumeIndex}" data-ci="${chapterIndex}" value="${esc(chapter.title)}" />
              </div>
              <div class="field">
                <label>File chapter</label>
                <label class="file-label ${chapter.file ? "has-file" : ""}" for="${labelId}" id="label-${chapter.id}">
                  ${icon("upload")} <span>${chapter.file ? esc(chapter.file.name) : "Pilih file .txt / .md / .pdf"}</span>
                </label>
                <input id="${labelId}" class="chapter-file-input" type="file" accept=".txt,.md,.markdown,.text,.html,.htm,.pdf" data-change="chapter-file" data-vi="${volumeIndex}" data-ci="${chapterIndex}" />
              </div>
              <div class="mini-actions">
                <button type="button" class="btn btn-icon btn-sm btn-ghost" data-action="remove-chapter" data-vi="${volumeIndex}" data-ci="${chapterIndex}" title="Hapus baris">${icon("close")}</button>
              </div>
            </div>`;
        }).join("")}

        <button type="button" class="btn btn-sm" data-action="add-chapter" data-vi="${volumeIndex}" style="margin-top:12px">${icon("plus")} Tambah chapter</button>
      </div>`;
  }

  function renderUpload() {
    ensureUploadDraft();
    const draft = state.upload;
    const targetNovel = novelById(draft.novelId);
    const totalFiles = draft.mode === "folder"
      ? draft.folderParsed.length
      : draft.volumes.reduce((sum, volume) => sum + volume.chapters.filter((chapter) => chapter.file).length, 0);

    return `
      ${header("upload")}
      <main class="app-shell">
        <div class="page-head">
          <div>
            <div class="eyebrow">${targetNovel ? "Tambah ke novel" : "Novel baru"}</div>
            <h1 class="page-title">Upload novel</h1>
            <p class="page-subtitle">Satu file untuk satu chapter. Jumlah volume dan jumlah chapter per volume bisa kamu atur sendiri.</p>
          </div>
          <a class="btn btn-ghost" href="#/library">${icon("back")} Kembali</a>
        </div>

        <div class="mode-tabs" role="tablist">
          <button class="${draft.mode === "folder" ? "active" : ""}" data-action="switch-upload-mode" data-mode="folder">${icon("folder")} Upload dari folder</button>
          <button class="${draft.mode === "manual" ? "active" : ""}" data-action="switch-upload-mode" data-mode="manual">${icon("edit")} Manual per chapter</button>
        </div>

        <div class="upload-layout">
          <div>
            ${
              draft.mode === "folder"
                ? `<form data-form="upload-folder">
                    <section class="card">
                      <h2>1. Informasi novel</h2>
                      <p class="card-desc">Judul novel, penulis, dan cover.</p>
                      ${novelTargetNotice()}
                      ${draft.novelId ? "" : novelFieldsHtml()}
                    </section>

                    ${targetVolumeSelectHtml()}

                    <section class="card">
                      <h2>2. Pilih folder chapter</h2>
                      <p class="card-desc">Pilih satu folder yang berisi subfolder volume dan file chapter di dalamnya.</p>
                      <label class="dropzone">
                        <input type="file" webkitdirectory directory multiple data-change="folder-files" />
                        <span class="dropzone-icon">📂</span>
                        <strong>Klik untuk memilih folder</strong>
                        <small>Nomor volume & chapter akan dibaca dari nama folder/file</small>
                      </label>
                      <div class="notice" style="margin-top:14px">
                        Contoh: <code>Volume 1/Chapter 01 - Awal.txt</code>, <code>Volume 2/Chapter 02 - Hujan.txt</code>
                      </div>
                      <div id="folder-preview" class="file-preview">${folderPreviewHtml()}</div>
                    </section>

                    <section class="card">
                      <button type="submit" class="btn btn-primary" ${totalFiles ? "" : "disabled"}>
                        ${icon("upload")} Proses &amp; Simpan <span class="submit-count">(${totalFiles} chapter)</span>
                      </button>
                    </section>
                  </form>`
                : `<form data-form="upload-manual">
                    <section class="card">
                      <h2>${draft.novelId ? "Menambah chapter" : "1. Informasi novel"}</h2>
                      <p class="card-desc">${draft.novelId ? "Volume baru akan ditambahkan ke novel ini." : "Isi detail dasar novelmu."}</p>
                      ${novelTargetNotice()}
                      ${draft.novelId ? "" : novelFieldsHtml()}
                    </section>

                    ${targetVolumeSelectHtml()}

                    <section class="card">
                      <h2>${draft.novelId ? (draft.targetVolumeId ? "Chapter baru" : "Volume & chapter baru") : "2. Volume & chapter"}</h2>
                      <p class="card-desc">${draft.targetVolumeId ? "Chapter akan ditambahkan ke volume yang dipilih. Kamu tetap bisa menambah atau mengurangi baris chapter." : "Tentukan jumlah volume, lalu jumlah chapter per volume. Kamu juga bisa menambah/menghapus baris manual."}</p>
                      <div class="grid-2">
                        <div class="field">
                          <label for="volume-count">Jumlah volume</label>
                          <input id="volume-count" type="number" min="1" max="100" value="${clamp(draft.volumes.length || 1, 1, 100)}" />
                        </div>
                        <div class="field">
                          <label for="chapter-count">Chapter per volume (default)</label>
                          <input id="chapter-count" type="number" min="0" max="200" value="${draft.volumes[0]?.chapters.length || 3}" />
                        </div>
                      </div>
                      <button type="button" class="btn" data-action="make-volumes">${icon("plus")} Buat kerangka volume</button>

                      <div style="margin-top:20px">
                        ${draft.volumes.map(renderVolumeEditor).join("") || '<div class="notice">Belum ada volume. Klik "Buat kerangka volume".</div>'}
                      </div>

                      <button type="button" class="btn btn-sm" data-action="add-volume" style="margin-top:8px">${icon("plus")} Tambah volume manual</button>
                    </section>

                    <section class="card">
                      <button type="submit" class="btn btn-primary" ${totalFiles ? "" : "disabled"}>
                        ${icon("upload")} Simpan semua <span class="submit-count">(${totalFiles} chapter)</span>
                      </button>
                      <p class="field-hint" style="margin-top:8px">Baris tanpa file akan diabaikan.</p>
                    </section>
                  </form>`
            }
          </div>

          <aside class="card side-card">
            <h2>Panduan cepat</h2>
            <ul class="side-list">
              <li>Format didukung: <code>.txt .md .html .pdf</code></li>
              <li>Satu file = satu chapter.</li>
              <li>Teks setelah nomor jadi judul chapter.</li>
              <li>PDF dibaca per halaman jadi teks.</li>
              <li>Progres baca tersimpan otomatis.</li>
            </ul>
            <div class="notice" style="margin-top:16px">
              File EPUB belum didukung. PDF teks didukung; PDF hasil scan gambar mungkin tidak menghasilkan teks. Untuk hasil terbaik, pakai <code>.txt</code>.
            </div>
          </aside>
        </div>
      </main>`;
  }

  let pdfJsPromise = null;

  function ensurePdfJs() {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.js", document.baseURI).href;
      return Promise.resolve(window.pdfjsLib);
    }

    if (pdfJsPromise) return pdfJsPromise;

    pdfJsPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL("./vendor/pdf.min.js", document.baseURI).href;
      script.onload = () => {
        if (!window.pdfjsLib) {
          reject(new Error("Pembaca PDF gagal dimuat."));
          return;
        }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.js", document.baseURI).href;
        resolve(window.pdfjsLib);
      };
      script.onerror = () => reject(new Error("File pembaca PDF tidak ditemukan. Pastikan folder vendor ikut di-upload."));
      document.head.appendChild(script);
    });

    return pdfJsPromise;
  }

  async function readPdfAsText(file) {
    const pdfjs = await ensurePdfJs();
    const data = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
    const pages = [];

    try {
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const lines = [];
        let currentLine = "";

        (content.items || []).forEach((item) => {
          currentLine += item.str || "";
          if (item.hasEOL) {
            lines.push(currentLine);
            currentLine = "";
          }
        });

        if (currentLine) lines.push(currentLine);

        const pageText = lines
          .join("\n")
          .replace(/[ \t]{2,}/g, " ")
          .replace(/\n{3,}/g, "\n\n")
          .trim();

        if (pageText) pages.push(pageText);
      }
    } finally {
      await pdf.destroy();
    }

    const text = pages.join("\n\n").trim();
    if (!text) {
      throw new Error("PDF ini tidak mengandung teks yang bisa dibaca (kemungkinan hasil scan gambar).");
    }

    return text;
  }

  async function readFileAsText(file) {
    const extension = (file.name.split(".").pop() || "").toLowerCase();

    if (extension === "pdf") return readPdfAsText(file);

    const raw = await file.text();

    if (["html", "htm"].includes(extension)) {
      const documentFragment = new DOMParser().parseFromString(raw, "text/html");
      documentFragment.querySelectorAll("script, style, noscript").forEach((node) => node.remove());
      return (documentFragment.body.innerText || "").replace(/\n{3,}/g, "\n\n").trim();
    }

    return raw.replace(/\r\n/g, "\n").trim();
  }

  function readImageAsDataURL(file, maxSize = 700) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const image = new Image();

        image.onload = () => {
          const ratio = Math.min(1, maxSize / Math.max(image.width, image.height) || 1);
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * ratio));
          canvas.height = Math.max(1, Math.round(image.height * ratio));

          const context = canvas.getContext("2d");
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);

          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };

        image.onerror = () => resolve(reader.result);
        image.src = reader.result;
      };

      reader.onerror = () => reject(reader.error || new Error("Gagal membaca gambar."));
      reader.readAsDataURL(file);
    });
  }

  function manualUploadGroups() {
    return state.upload.volumes
      .map((volume, volumeIndex) => ({
        number: volume.number || volumeIndex + 1,
        title: volume.title || `Volume ${volume.number || volumeIndex + 1}`,
        chapters: volume.chapters
          .filter((chapter) => chapter.file)
          .map((chapter, chapterIndex) => ({
            number: chapter.number || chapterIndex + 1,
            title: chapter.title || `Chapter ${chapter.number || chapterIndex + 1}`,
            file: chapter.file
          }))
      }))
      .filter((group) => group.chapters.length);
  }

  async function saveUpload(mode) {
    const draft = state.upload;

    try {
      let novel;

      if (draft.novelId) {
        novel = novelById(draft.novelId);
        if (!novel) throw new Error("Novel tujuan tidak ditemukan.");
      } else {
        const title = draft.novel.title.trim();
        if (!title) throw new Error("Judul novel wajib diisi.");

        novel = {
          id: uid("novel"),
          title,
          author: draft.novel.author.trim(),
          description: draft.novel.description.trim(),
          cover: draft.novel.cover || "",
          genres: parseGenres(draft.novel.genres),
          status: draft.novel.status || "ongoing",
          views: 0,
          rating: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          isSample: false
        };
      }

      const groups = mode === "folder" ? groupedFolderUpload() : manualUploadGroups();
      if (!groups.length) throw new Error("Minimal satu chapter dengan file harus dipilih.");

      let existingVolumes = [];
      let existingChapters = [];

      if (draft.novelId) {
        existingVolumes = volumesOf(draft.novelId);
        existingChapters = chaptersOfNovel(draft.novelId);
      }

      const targetVolume = existingVolumes.find((volume) => volume.id === draft.targetVolumeId) || null;
      const now = Date.now();
      const volumeEntities = [];
      const chapterEntities = [];
      let nextVolumeNumber = existingVolumes.reduce((max, volume) => Math.max(max, volume.number), 0);

      for (let groupIndex = 0; groupIndex < groups.length; groupIndex += 1) {
        const group = groups[groupIndex];
        let volumeId;
        let firstChapterNumber = 1;

        if (targetVolume && groupIndex === 0) {
          volumeId = targetVolume.id;
          firstChapterNumber = existingChapters
            .filter((chapter) => chapter.volumeId === volumeId)
            .reduce((max, chapter) => Math.max(max, chapter.number), 0) + 1;
        } else {
          nextVolumeNumber += 1;
          volumeId = uid("vol");
          volumeEntities.push({
            id: volumeId,
            novelId: novel.id,
            number: nextVolumeNumber,
            title: group.title || `Volume ${nextVolumeNumber}`,
            createdAt: now
          });
        }

        for (let chapterIndex = 0; chapterIndex < group.chapters.length; chapterIndex += 1) {
          const chapterData = group.chapters[chapterIndex];
          const content = await readFileAsText(chapterData.file);

          chapterEntities.push({
            id: uid("chap"),
            novelId: novel.id,
            volumeId,
            number: firstChapterNumber + chapterIndex,
            title: chapterData.title || `Chapter ${firstChapterNumber + chapterIndex}`,
            content,
            fileName: chapterData.file.name,
            size: chapterData.file.size,
            progress: 0,
            lastReadAt: null,
            createdAt: now,
            updatedAt: now
          });
        }
      }

      novel.updatedAt = Date.now();

      await putOne("novels", novel);
      await putMany("volumes", volumeEntities);
      await putMany("chapters", chapterEntities);

      await loadAll();
      state.upload.boundKey = null;
      scheduleCloudPush();
      await go(`novel/${novel.id}`);
      toast(`${chapterEntities.length} chapter berhasil disimpan.`, "success");
    } catch (error) {
      toast(error?.message || "Gagal menyimpan. Coba lagi.", "error");
    }
  }

  /* ==========================================================
     Pengaturan, cadangan, impor
     ========================================================== */

  function renderSettingsPage() {
    return `
      ${header("settings")}
      <main class="app-shell">
        <div class="page-head">
          <div>
            <div class="eyebrow">Preferensi & data</div>
            <h1 class="page-title">Pengaturan</h1>
            <p class="page-subtitle">Atur tampilan baca dan jaga agar ceritamu tetap aman.</p>
          </div>
        </div>

        <div class="settings-grid">
          <section class="card">
            <h2>Tampilan</h2>
            <p class="card-desc">Berlaku untuk seluruh aplikasi dan halaman baca.</p>
            ${readerSettingsControls()}
          </section>

          <section class="card">
            <h2>Cadangan data</h2>
            <p class="card-desc">Semua novel disimpan di browser perangkat ini. Unduh cadangan secara berkala.</p>
            <div class="notice">
              <strong>${state.novels.length}</strong> novel · <strong>${state.volumes.length}</strong> volume ·
              <strong>${state.chapters.length}</strong> chapter, <strong>${state.bookmarks.length}</strong> penanda, dan <strong>${state.highlights.length}</strong> sorotan tersimpan di perangkat ini.
            </div>
            <div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:16px">
              <button class="btn btn-primary" data-action="export">${icon("download")} Unduh cadangan</button>
              <button class="btn" data-action="import">${icon("upload")} Impor cadangan</button>
              <input id="import-input" type="file" accept=".json,application/json" hidden data-change="import-file" />
            </div>
            <div class="field-hint" style="margin-top:12px">File cadangan berisi teks chapter, judul, cover, dan progres baca.</div>
          </section>

          <section class="card">
            <h2>${icon("cloud")} Sinkronisasi cloud</h2>
            <p class="card-desc">Publikasikan novel ke Supabase agar bisa dibaca dari HP atau laptop lain. Pembaca tetap tanpa login.</p>
            <div class="notice">Status: <strong>${esc(cloudStatusLabel())}</strong></div>
            <button class="btn" style="margin-top:14px" data-action="open-cloud-settings">${icon("settings")} Buka pengaturan cloud</button>
          </section>

          <section class="card">
            <h2>Web App</h2>
            <p class="card-desc">Pasang NovelKu seperti aplikasi agar lebih mudah dibuka dan tetap bisa dipakai offline.</p>
            ${
              state.installed
                ? '<div class="notice success">NovelKu sudah terpasang di perangkat ini.</div>'
                : state.installPrompt
                  ? '<button class="btn btn-primary" data-action="install-app">' + icon("download") + ' Pasang aplikasi</button>'
                  : '<div class="notice">Buka lewat HTTPS lalu gunakan menu browser “Install app” / “Add to Home screen”. Di localhost, tombol pasang akan muncul otomatis.</div>'
            }
          </section>

          <section class="card">
            <h2>Data contoh</h2>
            <p class="card-desc">Novel contoh bisa dipakai untuk mencoba fitur, lalu dihapus kapan saja.</p>
            <button class="btn" data-action="seed-demo">${icon("book")} Muat ulang novel contoh</button>
            <div class="field-hint" style="margin-top:10px">Tindakan ini menimpa seluruh novel yang sedang tersimpan.</div>
          </section>

          <section class="card">
            <h2>Zona berbahaya</h2>
            <p class="card-desc">Hapus seluruh novel, volume, chapter, dan progres dari perangkat ini.</p>
            <button class="btn btn-danger" data-action="clear-all">${icon("trash")} Hapus semua data</button>
          </section>
        </div>
      </main>`;
  }

  function cloudSettingsCard() {
    const config = cloudConfig();
    const connected = cloudReady(config);
    const adminReady = connected && Boolean(String(config.adminKey || "").trim());
    const publicConfig = window.NOVELKU_CONFIG || {};
    const publicReady = Boolean(
      String(publicConfig.supabaseUrl || "").trim() && String(publicConfig.supabaseAnonKey || "").trim()
    );

    return `
      <section class="card cloud-card">
        <div class="section-head compact-head">
          <div>
            <h2>${icon("cloud")} Sinkronisasi cloud</h2>
            <p>Publikasikan novel ke Supabase agar bisa dibaca dari laptop, HP, dan perangkat lain tanpa login pembaca.</p>
          </div>
          <span class="cloud-status-pill ${adminReady ? "online" : connected ? "readonly" : ""}">
            ${adminReady ? "Admin siap" : connected ? "Siap baca" : "Belum terhubung"}
          </span>
        </div>

        <form data-form="cloud-settings" class="cloud-form">
          <div class="form-grid">
            <div class="field">
              <label>Supabase project URL</label>
              <input name="url" value="${esc(config.url)}" placeholder="https://xxxx.supabase.co" autocomplete="off" />
              <div class="field-hint">Hanya base URL, tanpa <code>/rest/v1</code>.</div>
            </div>
            <div class="field">
              <label>Anon public key</label>
              <input name="anonKey" value="${esc(config.anonKey)}" placeholder="eyJhbGciOi..." autocomplete="off" />
            </div>
            <div class="field">
              <label>Kode admin</label>
              <input name="adminKey" type="password" value="${esc(config.adminKey)}" placeholder="Kode rahasia untuk upload & hapus" autocomplete="new-password" />
            </div>
          </div>

          <div class="cloud-options">
            <label><input type="checkbox" name="autoPull" ${config.autoPull ? "checked" : ""} /> Ambil data cloud otomatis saat aplikasi dibuka</label>
            <label><input type="checkbox" name="autoPush" ${config.autoPush ? "checked" : ""} /> Kirim perubahan otomatis setelah upload/hapus</label>
          </div>

          <div class="cloud-actions">
            <button type="submit" class="btn btn-primary">${icon("check")} Simpan pengaturan</button>
            <button type="button" class="btn" data-action="cloud-test">${icon("cloud")} Tes koneksi</button>
            <button type="button" class="btn" data-action="cloud-pull">${icon("download")} Ambil dari cloud</button>
            <button type="button" class="btn" data-action="cloud-push">${icon("upload")} Kirim ke cloud</button>
          </div>
        </form>

        ${!publicReady ? `<div class="notice" style="margin-top:14px">Untuk pembaca di perangkat lain, isi juga <code>config.js</code> di hosting dengan URL dan anon key Supabase. Tanpa itu, cloud hanya aktif di perangkat ini.</div>` : ""}

        <div class="cloud-meta">
          <span>Status: <strong>${esc(cloudStatusLabel())}</strong></span>
          <span>Terakhir kirim: <strong>${config.lastPushAt ? formatDate(config.lastPushAt) : "belum pernah"}</strong></span>
          <span>Terakhir ambil: <strong>${config.lastPullAt ? formatDate(config.lastPullAt) : "belum pernah"}</strong></span>
        </div>

        <details class="cloud-help">
          <summary>${icon("lock")} Cara setup Supabase (sekali saja)</summary>
          <ol>
            <li>Buat project gratis di Supabase.</li>
            <li>Buka SQL Editor, jalankan file <a href="./supabase/schema.sql" target="_blank" rel="noopener">supabase/schema.sql</a>.</li>
            <li>Ganti kode admin di file SQL dengan kode rahasia pilihanmu, lalu isi kode yang sama di kolom Kode admin.</li>
            <li>Salin Project URL dan anon public key dari Settings → API ke kolom di atas.</li>
            <li>Klik <strong>Simpan pengaturan</strong>, lalu <strong>Tes koneksi</strong>.</li>
            <li>Agar pembaca di HP/laptop lain otomatis mengambil data cloud, isi juga <code>config.js</code> di hosting dengan URL dan anon key yang sama. Anon key aman dipublikasikan; kode admin tidak perlu dimasukkan ke sana.</li>
          </ol>
        </details>
      </section>`;
  }

  function dashboardStatCard(iconName, value, label, hint = "") {
    return `
      <div class="dash-stat">
        <span class="dash-stat-icon">${icon(iconName)}</span>
        <div><strong>${formatNumber(value)}</strong><span>${esc(label)}</span>${hint ? `<small>${esc(hint)}</small>` : ""}</div>
      </div>`;
  }

  function dashboardNovelRow(novel) {
    const chapters = chaptersOfNovel(novel.id);
    return `
      <div class="dash-novel-row">
        ${coverHtml(novel, "cover-thumb")}
        <div class="dash-novel-main">
          <a href="#/novel/${encodeURIComponent(novel.id)}"><strong>${esc(novel.title)}</strong></a>
          <small>${esc(novel.author || "Penulis tidak diketahui")} · ${chapters.length} chapter · ${formatNumber(novelViews(novel))} baca</small>
          ${novelTagsHtml(novel, 2)}
        </div>
        <span class="dash-novel-updated">${novelUpdatedAt(novel) ? formatDate(novelUpdatedAt(novel)) : "—"}</span>
        <div class="dash-row-actions">
          <a class="btn btn-sm btn-ghost" href="#/novel/${encodeURIComponent(novel.id)}" title="Buka novel">${icon("eye")}</a>
          <button class="btn btn-sm btn-ghost" data-action="edit-novel" data-id="${esc(novel.id)}" title="Edit novel">${icon("edit")}</button>
          <button class="btn btn-sm btn-ghost" data-action="choose-add-chapter" data-id="${esc(novel.id)}" title="Tambah chapter">${icon("plus")}</button>
          <button class="btn btn-sm btn-ghost danger-text" data-action="delete-novel" data-id="${esc(novel.id)}" title="Hapus novel">${icon("trash")}</button>
        </div>
      </div>`;
  }

  function dashboardChapterRow(chapter) {
    const novel = novelById(chapter.novelId);
    const volume = state.volumes.find((item) => item.id === chapter.volumeId);
    if (!novel) return "";
    return `
      <div class="dash-chapter-row">
        <span class="chapter-number">${String(chapter.number || 1).padStart(2, "0")}</span>
        <div class="dash-chapter-main">
          <a href="#/read/${encodeURIComponent(novel.id)}/${encodeURIComponent(chapter.id)}"><strong>${esc(chapter.title)}</strong></a>
          <small>${esc(novel.title)} · ${esc(volume?.title || "Volume")} · ${formatNumber(wordCount(chapter.content))} kata</small>
        </div>
        <span class="dash-novel-updated">${chapter.updatedAt ? formatDate(chapter.updatedAt) : "—"}</span>
        <div class="dash-row-actions">
          <a class="btn btn-sm btn-ghost" href="#/read/${encodeURIComponent(novel.id)}/${encodeURIComponent(chapter.id)}" title="Baca">${icon("book")}</a>
          <button class="btn btn-sm btn-ghost danger-text" data-action="delete-chapter" data-id="${esc(chapter.id)}" title="Hapus chapter">${icon("trash")}</button>
        </div>
      </div>`;
  }

  function socialSummaryHtml(data) {
    return `
      <div class="social-summary-grid">
        <div class="social-summary-item"><span>Total dilihat</span><strong>${formatNumber(data?.views)}</strong></div>
        <div class="social-summary-item"><span>Total rating</span><strong>${formatNumber(data?.ratings)}</strong></div>
        <div class="social-summary-item"><span>Komentar menunggu</span><strong>${formatNumber(data?.comments_pending)}</strong></div>
        <div class="social-summary-item"><span>Komentar tampil</span><strong>${formatNumber(data?.comments_approved)}</strong></div>
      </div>`;
  }

  async function setupDashboardSocialSummary() {
    const root = $("#social-summary");
    if (!root) return;

    if (!cloudReady()) {
      root.innerHTML = `<div class="notice">Cloud belum terhubung. Statistik publik akan muncul setelah Supabase diisi.</div>`;
      return;
    }

    if (!String(cloudConfig().adminKey || "").trim()) {
      root.innerHTML = `<div class="notice">Isi kode admin di Pengaturan cloud untuk melihat statistik publik.</div>`;
      return;
    }

    root.innerHTML = `<div class="notice">Memuat statistik publik...</div>`;
    try {
      const data = await socialAdminSummary();
      if (state.route.name !== "dashboard" || state.ui.dashboardTab !== "overview") return;
      root.innerHTML = socialSummaryHtml(data);
    } catch (error) {
      if (state.route.name !== "dashboard" || state.ui.dashboardTab !== "overview") return;
      root.innerHTML = `<div class="notice">Gagal memuat statistik: ${esc(error?.message || "Coba lagi.")}</div>`;
    }
  }

  function dashboardCommentRow(comment) {
    const novel = novelById(comment.novel_id);
    const approved = comment.status === "approved";
    const name = String(comment.author_name || "Pembaca").trim() || "Pembaca";
    return `
      <div class="dash-comment-row">
        <div class="dash-comment-main">
          <div class="dash-comment-head">
            <strong>${esc(name)}</strong>
            <span class="comment-status ${approved ? "approved" : "pending"}">${approved ? "Tampil" : "Menunggu"}</span>
            <small>${formatDateTime(comment.created_at)}</small>
          </div>
          <p>${esc(comment.body).replace(/\n/g, "<br>")}</p>
          <small>${novel ? `<a href="#/novel/${encodeURIComponent(novel.id)}">${esc(novel.title)}</a>` : `Novel ${esc(comment.novel_id)}`}</small>
        </div>
        <div class="dash-row-actions">
          ${approved
            ? `<button class="btn btn-sm btn-ghost" data-action="moderate-comment" data-id="${esc(comment.id)}" data-status="pending" title="Sembunyikan komentar">${icon("eye")} Sembunyikan</button>`
            : `<button class="btn btn-sm btn-primary" data-action="moderate-comment" data-id="${esc(comment.id)}" data-status="approved" title="Setujui komentar">${icon("check")} Setujui</button>`}
          <button class="btn btn-sm btn-ghost danger-text" data-action="delete-comment" data-id="${esc(comment.id)}" title="Hapus komentar">${icon("trash")} Hapus</button>
        </div>
      </div>`;
  }

  function renderDashboardComments() {
    return `
      <section class="dash-panel" id="dash-comments-panel">
        <div class="section-head compact-head">
          <div>
            <h2>${icon("message")} Moderasi komentar</h2>
            <p>Setujui komentar sebelum tampil di halaman novel. Komentar baru selalu masuk sebagai menunggu.</p>
          </div>
          <div class="cloud-actions compact-actions">
            <button class="btn btn-sm" data-action="refresh-comments">${icon("refresh")} Muat ulang</button>
          </div>
        </div>
        <div id="dash-comments"><div class="notice">Memuat komentar...</div></div>
      </section>`;
  }

  async function setupDashboardComments() {
    const root = $("#dash-comments");
    if (!root) return;

    if (!cloudReady()) {
      root.innerHTML = `<div class="notice">Cloud belum terhubung. Hubungkan Supabase dulu untuk menerima komentar.</div>`;
      return;
    }

    if (!String(cloudConfig().adminKey || "").trim()) {
      root.innerHTML = `<div class="notice">Isi kode admin di Pengaturan cloud untuk memoderasi komentar.</div>`;
      return;
    }

    root.innerHTML = `<div class="notice">Memuat komentar...</div>`;
    try {
      const comments = await socialAdminListComments();
      if (state.route.name !== "dashboard" || state.ui.dashboardTab !== "comments") return;
      const list = Array.isArray(comments) ? comments : [];
      const pending = list.filter((comment) => comment.status !== "approved");
      const approved = list.filter((comment) => comment.status === "approved");

      root.innerHTML = list.length
        ? `
          <div class="comment-moderation-summary">
            <span>${pending.length} menunggu</span>
            <span>${approved.length} tampil</span>
          </div>
          <div class="dash-comment-list">
            ${pending.map(dashboardCommentRow).join("")}
            ${approved.map(dashboardCommentRow).join("")}
          </div>`
        : `<div class="empty" style="padding:26px 14px"><div class="empty-icon">💬</div><h2>Belum ada komentar</h2><p>Komentar dari pembaca akan muncul di sini untuk disetujui.</p></div>`;
    } catch (error) {
      if (state.route.name !== "dashboard" || state.ui.dashboardTab !== "comments") return;
      root.innerHTML = `<div class="notice">Gagal memuat komentar: ${esc(error?.message || "Coba lagi.")}</div>`;
    }
  }

  function renderDashboardOverview() {
    const totalWords = state.chapters.reduce((sum, chapter) => sum + wordCount(chapter.content), 0);
    const reading = readingStats();
    const recentNovels = [...state.novels].sort((a, b) => novelUpdatedAt(b) - novelUpdatedAt(a)).slice(0, 5);
    const recentChapters = [...state.chapters]
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .slice(0, 6);

    return `
      <div class="dash-stats">
        ${dashboardStatCard("book", state.novels.length, "Novel", "di perpustakaan")}
        ${dashboardStatCard("list", state.volumes.length, "Volume", `${state.chapters.length} chapter`)}
        ${dashboardStatCard("edit", totalWords, "Kata", "total naskah")}
        ${dashboardStatCard("flame", reading.streak, "Hari beruntun", "streak baca")}
      </div>

      <div class="dash-grid">
        <section class="dash-panel">
          ${sectionHead("Novel terbaru", "Update paling akhir di perpustakaan.", "", "")}
          <div class="dash-novel-list">${recentNovels.map(dashboardNovelRow).join("") || `<div class="notice">Belum ada novel. Mulai dari upload novel pertama.</div>`}</div>
          <div class="dash-panel-actions">
            <a class="btn btn-primary" href="#/upload">${icon("plus")} Upload novel</a>
            <button class="btn" data-action="dashboard-tab" data-tab="novels">${icon("grid")} Kelola semua novel</button>
          </div>
        </section>

        <section class="dash-panel">
          ${sectionHead("Aktivitas chapter", "Chapter yang terakhir diperbarui.", "", "")}
          <div class="dash-chapter-list">
            ${recentChapters.map(dashboardChapterRow).join("") || `<div class="notice">Belum ada chapter. Tambahkan chapter ke novel yang sudah ada.</div>`}
          </div>
          <div class="dash-panel-actions">
            <button class="btn" data-action="dashboard-tab" data-tab="chapters">${icon("list")} Lihat semua chapter</button>
          </div>
        </section>
      </div>

      <section class="dash-panel cloud-overview">
        <div class="section-head compact-head">
          <div>
            <h2>${icon("cloud")} Publikasi cloud</h2>
            <p>${esc(cloudStatusLabel())}. Publikasikan perubahan agar pembaca di perangkat lain melihat update terbaru.</p>
          </div>
          <div class="cloud-actions compact-actions">
            <button class="btn btn-sm" data-action="cloud-pull">${icon("download")} Ambil cloud</button>
            <button class="btn btn-sm btn-primary" data-action="cloud-push">${icon("upload")} Publikasikan</button>
          </div>
        </div>
        <div class="cloud-meta">
          <span>Terakhir kirim: <strong>${cloudConfig().lastPushAt ? formatDate(cloudConfig().lastPushAt) : "belum pernah"}</strong></span>
          <span>Terakhir ambil: <strong>${cloudConfig().lastPullAt ? formatDate(cloudConfig().lastPullAt) : "belum pernah"}</strong></span>
        </div>
      </section>

      <section class="dash-panel social-overview">
        <div class="section-head compact-head">
          <div>
            <h2>${icon("message")} Statistik publik</h2>
            <p>Ringkasan pembaca, rating, dan komentar dari seluruh perangkat.</p>
          </div>
          <div class="cloud-actions compact-actions">
            <button class="btn btn-sm" data-action="refresh-social-summary">${icon("refresh")} Muat ulang</button>
          </div>
        </div>
        <div id="social-summary"><div class="notice">Memuat statistik publik...</div></div>
      </section>`;
  }

  function renderDashboardNovels() {
    const novels = [...state.novels].sort((a, b) => novelUpdatedAt(b) - novelUpdatedAt(a));
    return `
      <section class="dash-panel">
        ${sectionHead("Semua novel", `${novels.length} novel dikelola dari dashboard.`, "#/upload", "Upload baru")}
        <div class="dash-novel-list">${novels.map(dashboardNovelRow).join("") || `<div class="empty"><div class="empty-icon">📖</div><h2>Belum ada novel</h2><p>Upload novel pertama untuk mulai mengelola chapter.</p></div>`}</div>
      </section>`;
  }

  function renderDashboardChapters() {
    const chapters = [...state.chapters].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return `
      <section class="dash-panel">
        ${sectionHead("Semua chapter", `${chapters.length} chapter dari seluruh novel.`, "", "")}
        <div class="dash-chapter-list">${chapters.map(dashboardChapterRow).join("") || `<div class="empty"><div class="empty-icon">📄</div><h2>Belum ada chapter</h2><p>Buka novel lalu klik Tambah chapter.</p></div>`}</div>
      </section>`;
  }

  function renderDashboardSettings() {
    return `
      <div class="settings-grid">
        ${cloudSettingsCard()}
        <section class="card">
          <h2>Cadangan lokal</h2>
          <p class="card-desc">Simpan seluruh novel, chapter, penanda, sorotan, dan progres ke file JSON.</p>
          <div class="cloud-actions">
            <button class="btn btn-primary" data-action="export">${icon("download")} Unduh cadangan</button>
            <button class="btn" data-action="import">${icon("upload")} Impor cadangan</button>
            <input id="import-input" type="file" accept=".json,application/json" hidden data-change="import-file" />
          </div>
        </section>
        <section class="card">
          <h2>Tampilan & preferensi</h2>
          <p class="card-desc">Atur tema, font, lebar halaman, dan mode fokus pembaca.</p>
          <a class="btn" href="#/settings">${icon("settings")} Buka pengaturan</a>
        </section>
        <section class="card">
          <h2>Zona berbahaya</h2>
          <p class="card-desc">Hapus semua data lokal di perangkat ini. Data cloud tidak ikut terhapus.</p>
          <button class="btn btn-danger" data-action="clear-all">${icon("trash")} Hapus data lokal</button>
        </section>
      </div>`;
  }

  function renderDashboard() {
    const tabs = [
      { key: "overview", label: "Ringkasan" },
      { key: "novels", label: "Novel" },
      { key: "chapters", label: "Chapter" },
      { key: "comments", label: "Komentar" },
      { key: "settings", label: "Pengaturan" }
    ];
    const tab = state.ui.dashboardTab;

    return `
      ${header("dashboard")}
      <main class="app-shell">
        <div class="page-head">
          <div>
            <div class="eyebrow">Panel pengelola</div>
            <h1 class="page-title">Dashboard</h1>
            <p class="page-subtitle">Kelola novel, chapter, publikasi cloud, dan data perpustakaan dari satu tempat.</p>
          </div>
          <a class="btn btn-primary" href="#/upload">${icon("plus")} Upload novel</a>
        </div>

        <div class="dashboard-tabs">
          ${tabs.map((item) => `<button class="${tab === item.key ? "active" : ""}" data-action="dashboard-tab" data-tab="${item.key}">${item.label}</button>`).join("")}
        </div>

        ${tab === "novels"
          ? renderDashboardNovels()
          : tab === "chapters"
            ? renderDashboardChapters()
            : tab === "comments"
              ? renderDashboardComments()
              : tab === "settings"
                ? renderDashboardSettings()
                : renderDashboardOverview()}
      </main>`;
  }

  function exportBackup() {
    const payload = {
      app: "NovelKu",
      version: 3,
      exportedAt: new Date().toISOString(),
      novels: state.novels,
      volumes: state.volumes,
      chapters: state.chapters,
      bookmarks: state.bookmarks,
      highlights: state.highlights,
      readingDays: state.readingDays,
      settings: state.settings
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `novelku-cadangan-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Cadangan berhasil diunduh.", "success");
  }

  function openImportModal(payload) {
    state.pendingImport = payload;
    const countNovels = Array.isArray(payload.novels) ? payload.novels.length : 0;
    const countChapters = Array.isArray(payload.chapters) ? payload.chapters.length : 0;
    const countBookmarks = Array.isArray(payload.bookmarks) ? payload.bookmarks.length : 0;
    const countHighlights = Array.isArray(payload.highlights) ? payload.highlights.length : 0;

    openModal(`
      <h3>Impor cadangan</h3>
      <p>File ini berisi <strong>${countNovels} novel</strong>, <strong>${countChapters} chapter</strong>, <strong>${countBookmarks} penanda</strong>, dan <strong>${countHighlights} sorotan</strong>. Pilih cara impornya.</p>
      <div class="notice">
        <strong>Gabungkan</strong> menambah data baru tanpa menghapus yang sudah ada.
        <strong>Timpa semua</strong> mengganti seluruh data saat ini.
      </div>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-action="close-modal">Batal</button>
        <button class="btn" data-action="confirm-import" data-mode="merge">Gabungkan</button>
        <button class="btn btn-danger" data-action="confirm-import" data-mode="replace">Timpa semua</button>
      </div>`);
  }

  async function applyImport(mode) {
    const payload = state.pendingImport;
    if (!payload || !Array.isArray(payload.novels) || !Array.isArray(payload.volumes) || !Array.isArray(payload.chapters)) {
      toast("Format cadangan tidak valid.", "error");
      return;
    }

    try {
      if (mode === "replace") {
        await Promise.all(["novels", "volumes", "chapters", "bookmarks", "highlights", "readingDays"].map(clearStore));
      }

      const idMaps = { novels: {}, volumes: {}, chapters: {}, bookmarks: {}, highlights: {} };
      const hasId = (store, id) =>
        (mode === "replace" ? [] : state[store]).some((item) => item.id === id) ||
        Object.values(idMaps[store]).includes(id);

      const mapId = (store, oldId, prefix) => {
        if (idMaps[store][oldId]) return idMaps[store][oldId];
        const newId = hasId(store, oldId) ? uid(prefix) : oldId;
        idMaps[store][oldId] = newId;
        return newId;
      };

      const novels = payload.novels.map((novel) => {
        const copy = { ...novel, id: mapId("novels", novel.id, "novel") };
        delete copy.isSample;
        return copy;
      });

      const volumes = payload.volumes.map((volume) => ({
        ...volume,
        id: mapId("volumes", volume.id, "vol"),
        novelId: idMaps.novels[volume.novelId] || volume.novelId
      }));

      const chapters = payload.chapters.map((chapter) => ({
        ...chapter,
        id: mapId("chapters", chapter.id, "chap"),
        novelId: idMaps.novels[chapter.novelId] || chapter.novelId,
        volumeId: idMaps.volumes[chapter.volumeId] || chapter.volumeId
      }));

      const bookmarks = (Array.isArray(payload.bookmarks) ? payload.bookmarks : []).map((bookmark) => ({
        ...bookmark,
        id: mapId("bookmarks", bookmark.id, "bm"),
        novelId: idMaps.novels[bookmark.novelId] || bookmark.novelId,
        volumeId: idMaps.volumes[bookmark.volumeId] || bookmark.volumeId,
        chapterId: idMaps.chapters[bookmark.chapterId] || bookmark.chapterId
      }));

      const highlights = (Array.isArray(payload.highlights) ? payload.highlights : []).map((highlight) => ({
        ...highlight,
        id: mapId("highlights", highlight.id, "hl"),
        novelId: idMaps.novels[highlight.novelId] || highlight.novelId,
        volumeId: idMaps.volumes[highlight.volumeId] || highlight.volumeId,
        chapterId: idMaps.chapters[highlight.chapterId] || highlight.chapterId
      }));

      const dayMap = new Map((mode === "replace" ? [] : state.readingDays).map((day) => [day.date, { ...day }]));
      (Array.isArray(payload.readingDays) ? payload.readingDays : []).forEach((day) => {
        if (!day?.date) return;
        const previous = dayMap.get(day.date);
        dayMap.set(day.date, previous
          ? { ...previous, seconds: (previous.seconds || 0) + (day.seconds || 0), chapters: (previous.chapters || 0) + (day.chapters || 0) }
          : { ...day });
      });
      const readingDays = [...dayMap.values()];

      await putMany("novels", novels);
      await putMany("volumes", volumes);
      await putMany("chapters", chapters);
      await putMany("bookmarks", bookmarks);
      await putMany("highlights", highlights);
      await putMany("readingDays", readingDays);

      if (payload.settings && typeof payload.settings === "object") {
        await saveSettings({ ...DEFAULT_SETTINGS, ...payload.settings });
      }

      await putOne("meta", { key: "seeded", value: true });
      state.pendingImport = null;
      closeModal();
      await loadAll();
      go("library");
      toast(`${novels.length} novel berhasil diimpor.`, "success");
    } catch (error) {
      toast(error?.message || "Gagal mengimpor cadangan.", "error");
    }
  }

  async function clearAllData() {
    await Promise.all(["novels", "volumes", "chapters", "bookmarks", "highlights", "readingDays"].map(clearStore));
    await putOne("meta", { key: "seeded", value: true });
    await saveSettings({ ...DEFAULT_SETTINGS });
    state.upload.boundKey = null;
    closeModal();
    await loadAll();
    go("library");
    toast("Semua data berhasil dihapus.", "success");
  }

  /* ==========================================================
     Modal & toast
     ========================================================== */

  function openModal(content) {
    $("#modal-root").innerHTML = `
      <div class="modal-overlay">
        <div class="modal" role="dialog" aria-modal="true">
          ${content}
        </div>
      </div>`;
    const firstInput = $(".modal input, .modal textarea", $("#modal-root"));
    if (firstInput) setTimeout(() => firstInput.focus(), 50);
  }

  function closeModal() {
    $("#modal-root").innerHTML = "";
  }

  function confirmModal({ title, message, confirmLabel = "Hapus", action, id }) {
    openModal(`
      <h3>${esc(title)}</h3>
      <p>${esc(message)}</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-action="close-modal">Batal</button>
        <button class="btn btn-danger" data-action="${esc(action)}" data-id="${esc(id)}">${esc(confirmLabel)}</button>
      </div>`);
  }

  function editNovelModal(novel) {
    openModal(`
      <h3>Edit novel</h3>
      <p>Perbarui informasi dasar novel. Isi chapter tidak berubah.</p>
      <form data-form="edit-novel" data-id="${esc(novel.id)}">
        <div class="field">
          <label>Judul novel *</label>
          <input name="title" value="${esc(novel.title)}" required />
        </div>
        <div class="field">
          <label>Penulis</label>
          <input name="author" value="${esc(novel.author || "")}" />
        </div>
        <div class="grid-2">
          <div class="field">
            <label>Genre</label>
            <input name="genres" value="${esc(novelGenres(novel).join(", "))}" list="edit-genre-options" placeholder="Fantasi, Romansa" />
            <datalist id="edit-genre-options">
              ${NOVEL_GENRES.map((genre) => `<option value="${esc(genre)}"></option>`).join("")}
            </datalist>
          </div>
          <div class="field">
            <label>Status</label>
            <select name="status">
              ${NOVEL_STATUSES.map((status) => `<option value="${status.value}" ${novelStatus(novel) === status.value ? "selected" : ""}>${status.label}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="field">
          <label>Sinopsis</label>
          <textarea name="description">${esc(novel.description || "")}</textarea>
        </div>
        <div class="field">
          <label>Cover baru (opsional)</label>
          <input name="cover" type="file" accept="image/*" />
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Batal</button>
          <button type="submit" class="btn btn-primary">${icon("check")} Simpan</button>
        </div>
      </form>`);
  }

  async function saveEditedNovel(form) {
    const novel = novelById(form.dataset.id);
    if (!novel) return;

    const title = form.elements.title.value.trim();
    if (!title) {
      toast("Judul novel wajib diisi.", "error");
      return;
    }

    novel.title = title;
    novel.author = form.elements.author.value.trim();
    novel.description = form.elements.description.value.trim();
    novel.genres = parseGenres(form.elements.genres.value);
    novel.status = form.elements.status.value || "ongoing";
    novel.updatedAt = Date.now();

    const coverFile = form.elements.cover.files[0];
    if (coverFile) novel.cover = await readImageAsDataURL(coverFile);

    await putOne("novels", novel);
    closeModal();
    await loadAll();
    scheduleCloudPush();
    render();
    toast("Novel berhasil diperbarui.", "success");
  }

  function openBookmarkModal() {
    const chapter = chapterById(state.reader.chapterId);
    if (!chapter) return;

    const percent = Math.round(clamp(state.reader.progress, 0, 100));
    const blockIndex = currentBlockIndex();
    const existing = bookmarksOfChapter(chapter.id).length;

    openModal(`
      <h3>Simpan penanda</h3>
      <p>
        Posisi saat ini: <strong>${esc(chapter.title)}</strong> pada <strong>${percent}%</strong>,
        paragraf <strong>${blockIndex + 1}</strong>.
        ${existing ? `Chapter ini sudah punya ${existing} penanda.` : ""}
      </p>
      <form data-form="add-bookmark" data-chapter="${esc(chapter.id)}">
        <input type="hidden" name="blockIndex" value="${blockIndex}" />
        <div class="field">
          <label for="bookmark-note">Catatan (opsional)</label>
          <input id="bookmark-note" name="note" maxlength="120" placeholder="Contoh: Adegan hujan di stasiun" />
          <div class="field-hint">Penanda menyimpan posisi paragraf ini, jadi saat dibuka lagi kamu langsung kembali ke sini.</div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Batal</button>
          <button type="submit" class="btn btn-primary">${icon("bookmark")} Simpan penanda</button>
        </div>
      </form>`);
  }

  async function saveBookmark(form) {
    const chapter = chapterById(form.dataset.chapter);
    if (!chapter) return;

    const blockIndex = clamp(
      Number(form.elements.blockIndex?.value ?? currentBlockIndex()),
      0,
      5000
    );
    const bookmark = {
      id: uid("bm"),
      novelId: chapter.novelId,
      volumeId: chapter.volumeId,
      chapterId: chapter.id,
      percent: Math.round(clamp(state.reader.progress, 0, 100)),
      blockIndex,
      note: form.elements.note.value.trim(),
      createdAt: Date.now()
    };

    await flushProgress();
    bookmark.percent = Math.round(clamp(state.reader.progress, 0, 100));
    chapter.lastBlock = blockIndex;
    chapter.progress = bookmark.percent;
    await putOne("chapters", chapter);
    await putOne("bookmarks", bookmark);

    const cleanHash = `#/read/${encodeURIComponent(chapter.novelId)}/${encodeURIComponent(chapter.id)}`;
    if (location.hash !== cleanHash) history.replaceState(null, "", cleanHash);
    state.route = parseHash();
    state.reader.restoreProgress = bookmark.percent;
    state.reader.restoreBlock = blockIndex;

    closeModal();
    await loadAll();
    render();
    toast(`Penanda tersimpan di paragraf ${blockIndex + 1} (${bookmark.percent}%).`, "success");
  }

  async function deleteBookmark(id) {
    await deleteOne("bookmarks", id);
    await loadAll();
    render();
    toast("Penanda dihapus.", "success");
  }

  function currentBlockIndex(blocks = state.reader.blocks) {
    const article = $("#reader-content");
    if (!article || !blocks.length) return 0;

    const threshold = window.scrollY + 140;
    let index = 0;
    $$("[data-block]", article).forEach((element) => {
      const top = element.getBoundingClientRect().top + window.scrollY;
      if (top <= threshold) index = Number(element.dataset.block) || 0;
    });
    return clamp(index, 0, blocks.length - 1);
  }

  function clearSearchHighlights() {
    $$("mark.search-hit").forEach((mark) => mark.replaceWith(document.createTextNode(mark.textContent)));
    $("#reader-content")?.normalize();
    state.search.hits = [];
    state.search.index = -1;
  }

  function updateSearchCount() {
    const count = $("#reader-search-count");
    if (!count) return;
    if (!state.search.query.trim()) count.textContent = "";
    else if (!state.search.hits.length) count.textContent = "0 hasil";
    else count.textContent = `${state.search.index + 1}/${state.search.hits.length}`;
  }

  function focusSearchHit() {
    state.search.hits.forEach((hit) => hit.classList.remove("current"));
    const hit = state.search.hits[state.search.index];
    if (!hit) {
      updateSearchCount();
      return;
    }
    hit.classList.add("current");
    hit.scrollIntoView({ block: "center", behavior: "smooth" });
    updateSearchCount();
  }

  function runReaderSearch(query) {
    clearSearchHighlights();
    state.search.query = query || "";

    const needle = state.search.query.trim();
    const article = $("#reader-content");
    if (!needle || !article) {
      updateSearchCount();
      return;
    }

    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement?.closest(".search-hit")
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    const lowerNeedle = needle.toLocaleLowerCase("id");
    nodes.forEach((node) => {
      const text = node.nodeValue || "";
      const lowerText = text.toLocaleLowerCase("id");
      if (!lowerText.includes(lowerNeedle)) return;

      const fragment = document.createDocumentFragment();
      let from = 0;
      let position;
      while ((position = lowerText.indexOf(lowerNeedle, from)) !== -1 && state.search.hits.length < 300) {
        if (position > from) fragment.appendChild(document.createTextNode(text.slice(from, position)));
        const mark = document.createElement("mark");
        mark.className = "search-hit";
        mark.textContent = text.slice(position, position + needle.length);
        fragment.appendChild(mark);
        state.search.hits.push(mark);
        from = position + needle.length;
      }
      if (from < text.length) fragment.appendChild(document.createTextNode(text.slice(from)));
      node.replaceWith(fragment);
    });

    state.search.index = state.search.hits.length ? 0 : -1;
    focusSearchHit();
  }

  function setSearchOpen(open) {
    state.search.open = open;
    $("#reader-search-bar")?.classList.toggle("open", open);

    if (open) {
      const input = $("#reader-search-input");
      input?.focus();
      if (input) runReaderSearch(input.value || state.search.query);
      return;
    }

    clearSearchHighlights();
    const count = $("#reader-search-count");
    if (count) count.textContent = "";
  }

  function moveSearch(step) {
    if (!state.search.hits.length) return;
    const total = state.search.hits.length;
    state.search.index = (state.search.index + step + total) % total;
    focusSearchHit();
  }

  function refreshTtsButton() {
    const button = $("#tts-toggle-btn");
    if (!button) return;
    const active = state.tts.playing && !state.tts.paused;
    const label = active ? "Jeda" : state.tts.paused ? "Lanjutkan" : "Putar";
    button.innerHTML = `${icon(active ? "pause" : "play")} ${label}`;
  }

  function stopTts(silent = false) {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    state.tts = { chapterId: null, utterance: null, playing: false, paused: false };
    refreshTtsButton();
    if (!silent) toast("Bacaan dihentikan.");
  }

  function toggleTts() {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
      toast("Browser ini tidak mendukung fitur bacakan otomatis.", "error");
      return;
    }

    if (state.tts.playing && !state.tts.paused) {
      window.speechSynthesis.pause();
      state.tts.paused = true;
      refreshTtsButton();
      return;
    }

    if (state.tts.paused) {
      window.speechSynthesis.resume();
      state.tts.paused = false;
      refreshTtsButton();
      return;
    }

    const chapter = chapterById(state.reader.chapterId);
    if (!chapter) return;

    const blocks = state.reader.blocks.length ? state.reader.blocks : chapterBlocks(chapter.content);
    const start = currentBlockIndex(blocks);
    const text = blocks
      .slice(start)
      .map((block) => (block.type === "hr" ? "" : block.content))
      .filter(Boolean)
      .join(". ");

    if (!text) {
      toast("Chapter ini belum ada teks untuk dibacakan.", "error");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = clamp(Number(state.settings.ttsRate) || 1, 0.6, 1.8);

    const voices = window.speechSynthesis.getVoices() || [];
    const voice = voices.find((item) => item.voiceURI === state.settings.ttsVoice);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || "id-ID";

    const finish = () => {
      if (state.tts.utterance !== utterance) return;
      state.tts.playing = false;
      state.tts.paused = false;
      state.tts.utterance = null;
      refreshTtsButton();
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    state.tts = { chapterId: chapter.id, utterance, playing: true, paused: false };
    window.speechSynthesis.speak(utterance);
    refreshTtsButton();
    toast(`Membacakan dari paragraf ${start + 1}.`);
  }

  function refreshVoiceOptions() {
    const select = $('[data-change="tts-voice"]');
    if (!select) return;

    const voices = window.speechSynthesis ? (window.speechSynthesis.getVoices() || []) : [];
    const current = state.settings.ttsVoice || "";
    select.innerHTML = `<option value="">Default browser</option>` + voices.map((voice) =>
      `<option value="${esc(voice.voiceURI)}" ${current === voice.voiceURI ? "selected" : ""}>${esc(voice.name)} (${esc(voice.lang)})</option>`
    ).join("");
  }

  let selectionPopupData = null;
  let selectionCheckTimer = null;
  let selectionDismissed = false;
  let selectionPointerStart = null;

  function cancelSelectionCheck() {
    if (!selectionCheckTimer) return;
    clearTimeout(selectionCheckTimer);
    selectionCheckTimer = null;
  }

  function hideSelectionPopup() {
    const popup = $("#selection-pop");
    if (popup) popup.remove();
    selectionPopupData = null;
  }

  function resetSelectionPopup() {
    cancelSelectionCheck();
    hideSelectionPopup();
    selectionDismissed = true;
  }

  function readerSelectionInfo() {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount || selection.isCollapsed) return null;

    const article = $("#reader-content");
    if (!article) return null;

    const range = selection.getRangeAt(0);
    if (!article.contains(range.commonAncestorContainer)) return null;

    const text = (selection.toString() || "").replace(/\s+/g, " ").trim();
    if (!text) return null;

    const segments = [];
    $$("[data-block]", article).forEach((element) => {
      let intersects = false;
      try {
        intersects = range.intersectsNode(element);
      } catch {
        return;
      }
      if (!intersects) return;

      const blockIndex = Number(element.dataset.block);
      if (!Number.isInteger(blockIndex) || blockIndex < 0) return;

      try {
        const blockRange = document.createRange();
        blockRange.selectNodeContents(element);
        if (range.compareBoundaryPoints(Range.START_TO_START, blockRange) > 0) {
          blockRange.setStart(range.startContainer, range.startOffset);
        }
        if (range.compareBoundaryPoints(Range.END_TO_END, blockRange) < 0) {
          blockRange.setEnd(range.endContainer, range.endOffset);
        }
        const segmentText = blockRange.toString().replace(/\s+/g, " ").trim();
        if (segmentText) segments.push({ blockIndex, text: segmentText });
      } catch {
        // Blok yang tidak bisa dipotong dilewati.
      }
    });

    if (!segments.length) return null;

    const existingHighlights = [];
    $$("mark.hl[data-highlight]", article).forEach((mark) => {
      try {
        if (!range.intersectsNode(mark)) return;
      } catch {
        return;
      }
      const id = mark.dataset.highlight;
      if (!id || existingHighlights.some((item) => item.id === id)) return;
      const highlight = state.highlights.find((item) => item.id === id);
      if (highlight) existingHighlights.push(highlight);
    });

    let rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) {
      const first = article.querySelector(`[data-block="${segments[0].blockIndex}"]`);
      if (first) rect = first.getBoundingClientRect();
    }

    return {
      chapterId: state.reader.chapterId,
      blockIndex: segments[0].blockIndex,
      text,
      segments,
      existingHighlights,
      rect
    };
  }

  function positionSelectionPopup(rect) {
    const popup = $("#selection-pop");
    if (!popup || !rect) return;

    const margin = 10;
    const width = popup.offsetWidth;
    const height = popup.offsetHeight;
    const maxLeft = Math.max(margin, window.innerWidth - width - margin);
    const maxTop = Math.max(margin, window.innerHeight - height - margin);
    let left = rect.left + rect.width / 2 - width / 2;
    let top = rect.bottom + margin;

    if (top + height > window.innerHeight - margin) top = rect.top - height - margin;
    left = clamp(left, margin, maxLeft);
    top = clamp(top, margin, maxTop);

    popup.style.left = `${Math.round(left)}px`;
    popup.style.top = `${Math.round(top)}px`;
    popup.style.visibility = "visible";
  }

  function refreshSelectionPopupPosition() {
    if (!selectionPopupData) return;

    const selection = window.getSelection();
    if (!selection || !selection.rangeCount || selection.isCollapsed) {
      hideSelectionPopup();
      return;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (!rect.width && !rect.height)) return;
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      hideSelectionPopup();
      return;
    }

    selectionPopupData.rect = rect;
    positionSelectionPopup(rect);
  }

  function showSelectionPopup(info) {
    if (!info) return;
    selectionPopupData = info;
    selectionDismissed = false;

    let popup = $("#selection-pop");
    if (!popup) {
      popup = document.createElement("div");
      popup.id = "selection-pop";
      popup.className = "selection-pop";
      popup.setAttribute("role", "dialog");
      document.body.appendChild(popup);
    }

    const existingHighlights = info.existingHighlights || [];
    const hasExisting = existingHighlights.length > 0;
    const activeColors = new Set(existingHighlights.map((highlight) => highlight.color));
    const activeColor = activeColors.size === 1 ? [...activeColors][0] : "";

    popup.setAttribute("aria-label", hasExisting ? "Ganti atau hapus sorotan" : "Beri warna sorotan");
    popup.innerHTML = `
      <div class="selection-pop-head">
        <strong>${hasExisting ? "Ganti atau hapus?" : "Beri warna?"}</strong>
        <button type="button" class="selection-pop-close" data-action="close-selection-pop" aria-label="Tutup popup">${icon("close")}</button>
      </div>
      <div class="selection-pop-row">
        ${HIGHLIGHT_COLORS.map((color) => {
          const active = activeColor === color;
          return `
            <button type="button" class="selection-color hl-${color}${active ? " active" : ""}" data-action="quick-highlight" data-color="${color}" aria-label="Sorot ${HIGHLIGHT_LABELS[color]}" aria-pressed="${active}" title="Sorot ${HIGHLIGHT_LABELS[color]}"></button>
          `;
        }).join("")}
        ${hasExisting
          ? ""
          : `<button type="button" class="selection-pop-note" data-action="selection-note" aria-label="Sorot dengan catatan" title="Sorot dengan catatan">${icon("edit")}</button>`}
      </div>
      ${hasExisting ? `
        <button type="button" class="selection-pop-remove" data-action="quick-delete-highlight">${icon("trash")} Hapus sorotan</button>
      ` : ""}`;

    popup.style.visibility = "hidden";
    popup.style.left = "0px";
    popup.style.top = "0px";
    requestAnimationFrame(() => {
      if (selectionPopupData !== info) return;
      positionSelectionPopup(info.rect);
    });
  }

  function scheduleReaderSelectionPopup(delay = 180) {
    cancelSelectionCheck();
    selectionCheckTimer = setTimeout(() => {
      selectionCheckTimer = null;
      if (state.route.name !== "read" || selectionDismissed) {
        hideSelectionPopup();
        return;
      }
      const info = readerSelectionInfo();
      if (info) showSelectionPopup(info);
      else hideSelectionPopup();
    }, delay);
  }

  async function applyQuickHighlight(color) {
    const data = selectionPopupData;
    if (!data) return;

    const chapter = chapterById(data.chapterId);
    if (!chapter) {
      resetSelectionPopup();
      return;
    }

    const safeColor = HIGHLIGHT_COLORS.includes(color) ? color : "yellow";
    const existingHighlights = data.existingHighlights || [];

    resetSelectionPopup();
    window.getSelection()?.removeAllRanges();

    if (existingHighlights.length) {
      try {
        await flushProgress();
        chapter.lastBlock = data.blockIndex;
        chapter.progress = Math.round(clamp(state.reader.progress, 0, 100));
        await putOne("chapters", chapter);
        for (const item of existingHighlights) {
          const record = state.highlights.find((highlight) => highlight.id === item.id);
          if (record) await putOne("highlights", { ...record, color: safeColor });
        }
        state.reader.restoreProgress = Math.round(clamp(state.reader.progress, 0, 100));
        state.reader.restoreBlock = data.blockIndex;
        await loadAll();
        render();
        toast(`Warna sorotan diubah ke ${HIGHLIGHT_LABELS[safeColor]}.`, "success");
      } catch (error) {
        toast(error?.message || "Gagal mengubah warna sorotan.", "error");
      }
      return;
    }

    const segments = (data.segments?.length ? data.segments : [{ blockIndex: data.blockIndex, text: data.text }])
      .map((segment) => ({
        blockIndex: clamp(Number(segment.blockIndex) || 0, 0, 5000),
        text: String(segment.text || "").trim()
      }))
      .filter((segment) => segment.text);

    if (!segments.length) {
      toast("Teks yang dipilih kosong.", "error");
      return;
    }

    const createdAt = Date.now();
    const highlights = segments.map((segment) => ({
      id: uid("hl"),
      novelId: chapter.novelId,
      volumeId: chapter.volumeId,
      chapterId: chapter.id,
      blockIndex: segment.blockIndex,
      text: segment.text,
      color: safeColor,
      note: "",
      createdAt
    }));

    try {
      await flushProgress();
      chapter.lastBlock = data.blockIndex;
      chapter.progress = Math.round(clamp(state.reader.progress, 0, 100));
      await putOne("chapters", chapter);
      for (const highlight of highlights) await putOne("highlights", highlight);
      state.reader.restoreProgress = Math.round(clamp(state.reader.progress, 0, 100));
      state.reader.restoreBlock = data.blockIndex;
      await loadAll();
      render();
      toast(`Sorotan ${HIGHLIGHT_LABELS[safeColor]} disimpan.`, "success");
    } catch (error) {
      toast(error?.message || "Gagal menyimpan sorotan.", "error");
    }
  }

  async function deleteSelectionHighlights() {
    const data = selectionPopupData;
    if (!data) return;

    const chapter = chapterById(data.chapterId);
    const ids = Array.from(new Set((data.existingHighlights || []).map((highlight) => highlight.id).filter(Boolean)));
    if (!chapter || !ids.length) {
      resetSelectionPopup();
      return;
    }

    resetSelectionPopup();
    window.getSelection()?.removeAllRanges();

    try {
      await flushProgress();
      chapter.lastBlock = data.blockIndex;
      chapter.progress = Math.round(clamp(state.reader.progress, 0, 100));
      await putOne("chapters", chapter);
      await deleteMany("highlights", ids);
      state.reader.restoreProgress = Math.round(clamp(state.reader.progress, 0, 100));
      state.reader.restoreBlock = data.blockIndex;
      await loadAll();
      render();
      toast(ids.length > 1 ? `${ids.length} sorotan dihapus.` : "Sorotan dihapus.", "success");
    } catch (error) {
      toast(error?.message || "Gagal menghapus sorotan.", "error");
    }
  }

  function openHighlightModal(preset = null) {
    const chapter = chapterById(state.reader.chapterId);
    if (!chapter) return;

    const blocks = state.reader.blocks.length ? state.reader.blocks : chapterBlocks(chapter.content);
    const selection = window.getSelection();
    const anchor = selection?.anchorNode;
    const anchorBlock = anchor instanceof Element
      ? anchor.closest("[data-block]")
      : anchor?.parentElement?.closest("[data-block]");
    const selected = preset?.text || (selection?.toString() || "").trim();
    const index = preset && Number.isInteger(preset.blockIndex)
      ? clamp(preset.blockIndex, 0, blocks.length - 1)
      : (anchorBlock
        ? clamp(Number(anchorBlock.dataset.block) || 0, 0, blocks.length - 1)
        : currentBlockIndex(blocks));
    const block = blocks[index];
    if (!block) return;

    const text = preset?.segments?.[0]?.text || selected || block.content;
    resetSelectionPopup();

    openModal(`
      <h3>Sorot paragraf</h3>
      <p>Chapter <strong>${esc(chapter.title)}</strong> · paragraf <strong>${index + 1}</strong>. Teks bisa kamu edit dulu sebelum disimpan.</p>
      <form data-form="add-highlight" data-chapter="${esc(chapter.id)}" data-block="${index}">
        <div class="field">
          <label for="highlight-text">Teks yang disorot</label>
          <textarea id="highlight-text" name="text" rows="3" maxlength="600">${esc(text)}</textarea>
        </div>
        <div class="field">
          <label>Warna sorotan</label>
          <div class="color-options">
            ${HIGHLIGHT_COLORS.map((color, position) => `
              <label class="color-option">
                <input type="radio" name="color" value="${color}" ${position === 0 ? "checked" : ""} />
                <span class="color-swatch hl-${color}"></span>
                <small>${color}</small>
              </label>`).join("")}
          </div>
        </div>
        <div class="field">
          <label for="highlight-note">Catatan (opsional)</label>
          <input id="highlight-note" name="note" maxlength="120" placeholder="Misal: petunjuk penting" />
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Batal</button>
          <button type="submit" class="btn btn-primary">${icon("highlighter")} Simpan sorotan</button>
        </div>
      </form>`);
  }

  async function saveHighlight(form) {
    const chapter = chapterById(form.dataset.chapter);
    if (!chapter) return;

    const text = form.elements.text.value.trim();
    if (!text) {
      toast("Teks sorotan tidak boleh kosong.", "error");
      return;
    }

    const color = HIGHLIGHT_COLORS.includes(form.elements.color.value) ? form.elements.color.value : "yellow";
    const highlight = {
      id: uid("hl"),
      novelId: chapter.novelId,
      volumeId: chapter.volumeId,
      chapterId: chapter.id,
      blockIndex: clamp(Number(form.dataset.block) || 0, 0, 5000),
      text,
      color,
      note: form.elements.note.value.trim(),
      createdAt: Date.now()
    };

    await flushProgress();
    chapter.lastBlock = highlight.blockIndex;
    chapter.progress = Math.round(clamp(state.reader.progress, 0, 100));
    await putOne("chapters", chapter);
    await putOne("highlights", highlight);

    const cleanHash = `#/read/${encodeURIComponent(chapter.novelId)}/${encodeURIComponent(chapter.id)}`;
    if (location.hash !== cleanHash) history.replaceState(null, "", cleanHash);
    state.route = parseHash();
    state.reader.restoreProgress = Math.round(clamp(state.reader.progress, 0, 100));
    state.reader.restoreBlock = highlight.blockIndex;
    state.reader.focusBlock = null;

    closeModal();
    await loadAll();
    render();
    toast("Sorotan tersimpan.", "success");
  }

  async function deleteHighlight(id) {
    await deleteOne("highlights", id);
    await loadAll();
    render();
    toast("Sorotan dihapus.", "success");
  }

  async function toggleFocusMode() {
    state.settings.focusMode = !state.settings.focusMode;
    await saveSettings(state.settings);

    const chapter = chapterById(state.reader.chapterId);
    if (chapter) {
      const cleanHash = `#/read/${encodeURIComponent(chapter.novelId)}/${encodeURIComponent(chapter.id)}`;
      if (location.hash !== cleanHash) history.replaceState(null, "", cleanHash);
      state.route = parseHash();
      state.reader.restoreProgress = Math.round(clamp(state.reader.progress, 0, 100));
      state.reader.focusBlock = null;
    }

    applySettings();
    render();
    toast(state.settings.focusMode ? "Mode fokus aktif. Tekan F untuk keluar." : "Mode fokus dimatikan.");
  }

  function recordReadingTime(seconds = 15) {
    const key = dateKey();
    let day = state.readingDays.find((item) => item.date === key);
    if (!day) {
      day = { date: key, seconds: 0, chapters: 0 };
      state.readingDays.push(day);
    }
    day.seconds = (day.seconds || 0) + seconds;
    putOne("readingDays", day).catch(() => {});
  }

  function recordChapterDone() {
    const key = dateKey();
    let day = state.readingDays.find((item) => item.date === key);
    if (!day) {
      day = { date: key, seconds: 0, chapters: 0 };
      state.readingDays.push(day);
    }
    day.chapters = (day.chapters || 0) + 1;
    putOne("readingDays", day).catch(() => {});
  }

  function toast(message, type = "info") {
    const root = $("#toast-root");
    if (!root) return;

    const element = document.createElement("div");
    element.className = `toast ${type}`;
    element.textContent = message;
    root.appendChild(element);

    setTimeout(() => {
      element.style.opacity = "0";
      element.style.transform = "translateY(6px)";
      setTimeout(() => element.remove(), 250);
    }, 3200);
  }

  /* ==========================================================
     Progres baca
     ========================================================== */

  const saveProgress = debounce(async (chapterId, progress, blockIndex = null) => {
    const chapter = chapterById(chapterId);
    if (!chapter) return;

    chapter.progress = Math.round(clamp(progress, 0, 100));
    if (Number.isInteger(blockIndex) && blockIndex >= 0) chapter.lastBlock = blockIndex;
    if (chapter.progress > 2) chapter.lastReadAt = Date.now();
    chapter.updatedAt = Date.now();

    await putOne("chapters", chapter);
    const index = state.chapters.findIndex((item) => item.id === chapter.id);
    if (index >= 0) state.chapters[index] = chapter;
  }, 450);

  async function flushProgress() {
    await saveProgress.flush();
  }

  function updateProgressFill(progress) {
    const fill = $("#reader-progress-fill");
    if (fill) fill.style.width = `${clamp(progress, 0, 100)}%`;
  }

  function readerScrollMetrics() {
    const article = $("#reader-content");
    if (!article) return null;

    const start = Math.max(0, article.getBoundingClientRect().top + window.scrollY - 110);
    return {
      article,
      start,
      scrollable: Math.max(1, document.documentElement.scrollHeight - window.innerHeight - start)
    };
  }

  function readerProgressFromScroll() {
    const metrics = readerScrollMetrics();
    if (!metrics) return 0;
    const progress = clamp(((window.scrollY - metrics.start) / metrics.scrollable) * 100, 0, 100);
    if (progress >= 99) return 100;
    if (progress <= 1) return 0;
    return progress;
  }

  function updateReaderScrollbar(progress) {
    const track = $("#reader-scroll-track");
    const thumb = $("#reader-scroll-thumb");
    if (!track || !thumb) return;

    const trackHeight = track.clientHeight;
    if (!trackHeight) return;

    const metrics = readerScrollMetrics();
    const total = Math.max(1, (metrics?.scrollable || 1) + window.innerHeight);
    const thumbHeight = clamp((window.innerHeight / total) * trackHeight, 30, trackHeight);
    const travel = Math.max(0, trackHeight - thumbHeight);
    const value = clamp(progress, 0, 100);

    thumb.style.height = `${thumbHeight}px`;
    thumb.style.transform = `translateY(${travel * (value / 100)}px)`;
    track.setAttribute("aria-valuenow", String(Math.round(value)));
  }

  function scrollReaderTo(progress) {
    const metrics = readerScrollMetrics();
    if (!metrics) return;

    const value = clamp(progress, 0, 100);
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo({ top: metrics.start + metrics.scrollable * (value / 100), behavior: "instant" });
    requestAnimationFrame(() => { root.style.scrollBehavior = previousBehavior; });
    state.reader.progress = value;
    updateProgressFill(value);
    updateReaderScrollbar(value);
    saveProgress(state.reader.chapterId, value, currentBlockIndex());
  }

  function setupReaderScrollbar() {
    const track = $("#reader-scroll-track");
    if (!track) return;

    let dragging = false;
    const progressAt = (clientY) => {
      const rect = track.getBoundingClientRect();
      return clamp(((clientY - rect.top) / Math.max(1, rect.height)) * 100, 0, 100);
    };
    const jumpToPointer = (clientY) => scrollReaderTo(progressAt(clientY));

    track.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      dragging = true;
      try {
        track.setPointerCapture?.(event.pointerId);
      } catch {
        // Pointer capture tidak selalu tersedia; drag tetap jalan lewat pointermove.
      }
      jumpToPointer(event.clientY);
    });

    track.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      event.preventDefault();
      jumpToPointer(event.clientY);
    });

    const stopDrag = () => { dragging = false; };
    track.addEventListener("pointerup", stopDrag);
    track.addEventListener("pointercancel", stopDrag);
    track.addEventListener("lostpointercapture", stopDrag);

    track.addEventListener("keydown", (event) => {
      const current = readerProgressFromScroll();
      const step = event.shiftKey ? 10 : 5;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        scrollReaderTo(current + step);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        scrollReaderTo(current - step);
      } else if (event.key === "Home") {
        event.preventDefault();
        scrollReaderTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        scrollReaderTo(100);
      }
    });

    updateReaderScrollbar(readerProgressFromScroll());
  }

  function handleReaderScroll() {
    if (state.route.name !== "read" || state.reader.restoring) return;

    const progress = readerProgressFromScroll();
    state.reader.progress = progress;
    updateProgressFill(progress);
    updateReaderScrollbar(progress);
    saveProgress(state.reader.chapterId, progress, currentBlockIndex());
  }

  function setupReader() {
    const chapter = chapterById(state.reader.chapterId);
    if (!chapter) return;

    state.reader.progress = state.reader.restoreProgress || 0;
    updateProgressFill(state.reader.progress);
    setupReaderScrollbar();
    state.reader.restoring = true;

    requestAnimationFrame(() => {
      const article = $("#reader-content");
      if (!article) {
        state.reader.restoring = false;
        return;
      }

      const root = document.documentElement;
      const previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      const finishRestore = () => {
        requestAnimationFrame(() => { root.style.scrollBehavior = previousBehavior; });
        setTimeout(() => {
          state.reader.restoring = false;
          handleReaderScroll();
        }, 300);
      };
      const scrollToBlock = (blockIndex) => {
        const block = $(`#reader-content [data-block="${blockIndex}"]`);
        if (!block) return false;
        window.scrollTo({
          top: Math.max(0, block.getBoundingClientRect().top + window.scrollY - 110),
          behavior: "instant"
        });
        return true;
      };

      if (state.reader.focusBlock !== null) {
        const found = scrollToBlock(state.reader.focusBlock);
        state.reader.focusBlock = null;
        if (found) {
          finishRestore();
          return;
        }
      }

      if (state.reader.restoreBlock !== null && scrollToBlock(state.reader.restoreBlock)) {
        state.reader.restoreBlock = null;
        finishRestore();
        return;
      }

      const metrics = readerScrollMetrics();
      const target = (metrics?.start || 0) + (metrics?.scrollable || 1) * ((state.reader.restoreProgress || 0) / 100);
      window.scrollTo({ top: target, behavior: "instant" });
      state.reader.restoreBlock = null;
      finishRestore();
    });
  }

  /* ==========================================================
     Render utama & interaksi kecil
     ========================================================== */

  function toggleDrawer(which) {
    const drawers = $$(".drawer");
    const backdrop = $("#drawer-backdrop");
    if (!drawers.length || !backdrop) return;

    const target = $(`#${which}-drawer`);
    if (!target) return;

    const willOpen = !target.classList.contains("open");
    drawers.forEach((drawer) => drawer.classList.remove("open"));
    if (willOpen) target.classList.add("open");
    backdrop.classList.toggle("open", willOpen);
  }

  function closeDrawers() {
    $$(".drawer").forEach((drawer) => drawer.classList.remove("open"));
    $("#drawer-backdrop")?.classList.remove("open");
  }

  function toggleReaderMenu(forceOpen) {
    const menu = $("#reader-menu");
    const button = $('[data-action="toggle-reader-menu"]');
    if (!menu) return;

    const open = typeof forceOpen === "boolean" ? forceOpen : !menu.classList.contains("open");
    menu.classList.toggle("open", open);
    button?.setAttribute("aria-expanded", String(open));
  }

  function closeReaderMenu() {
    toggleReaderMenu(false);
  }

  function filterLibrary() {
    const query = state.ui.search.trim().toLocaleLowerCase("id");
    const cards = $$(".novel-card");
    let visible = 0;

    cards.forEach((card) => {
      const haystack = (card.dataset.search || "").toLocaleLowerCase("id");
      const shown = !query || haystack.includes(query);
      card.classList.toggle("is-hidden", !shown);
      if (shown) visible += 1;
    });

    const counter = $("#result-count");
    if (counter) {
      const words = state.chapters.reduce((sum, chapter) => sum + wordCount(chapter.content), 0);
      counter.textContent = `${visible} novel · ${formatNumber(words)} kata`;
    }

    const noResult = $("#no-result");
    if (noResult) noResult.hidden = visible > 0 || !cards.length;
  }

  function filterBrowse() {
    const query = state.ui.browseSearch.trim().toLocaleLowerCase("id");
    const cards = $$("#browse-grid .novel-card");
    let visible = 0;

    cards.forEach((card) => {
      const haystack = (card.dataset.search || "").toLocaleLowerCase("id");
      const shown = !query || haystack.includes(query);
      card.classList.toggle("is-hidden", !shown);
      if (shown) visible += 1;
    });

    const counter = $("#browse-count");
    if (counter) counter.textContent = `${visible} novel ditemukan`;

    const noResult = $("#browse-empty");
    if (noResult) noResult.hidden = visible > 0 || !cards.length;
  }

  function render() {
    resetSelectionPopup();
    state.route = parseHash();
    if (state.route.name !== "read" && state.tts.playing) stopTts(true);
    applySettings();

    let html;

    switch (state.route.name) {
      case "home":
        html = renderHome();
        break;
      case "browse":
        html = renderBrowse();
        break;
      case "rankings":
        html = renderRankings();
        break;
      case "dashboard":
        html = renderDashboard();
        break;
      case "novel":
        html = renderDetail(state.route.params[0]);
        break;
      case "author":
        html = renderAuthor(state.route.params[0]);
        break;
      case "read":
        html = renderReader(state.route.params[0], state.route.params[1]);
        break;
      case "upload":
        html = renderUpload();
        break;
      case "settings":
        html = renderSettingsPage();
        break;
      case "library":
        html = renderLibrary();
        break;
      default:
        html = renderNotFound();
        break;
    }

    $("#app").innerHTML = html;

    if (state.route.name === "read") setupReader();
    if (state.route.name === "library") filterLibrary();
    if (state.route.name === "browse") filterBrowse();
    if (state.route.name === "novel") setupNovelSocial(state.route.params[0]);
    if (state.route.name === "dashboard" && state.ui.dashboardTab === "comments") setupDashboardComments();
    if (state.route.name === "dashboard" && state.ui.dashboardTab === "overview") setupDashboardSocialSummary();
    if (state.route.name === "novel" || state.route.name === "read") {
      recordNovelView(state.route.params[0]);
    }
  }

  async function openUploadFor(novelId, volumeId = null) {
    state.upload.boundKey = null;
    const query = `novel=${encodeURIComponent(novelId)}${volumeId ? `&volume=${encodeURIComponent(volumeId)}` : ""}&mode=manual`;
    await go(`upload?${query}`);
  }

  async function openAddChapterModal(novelId) {
    const novel = novelById(novelId);
    if (!novel) return;

    const volumes = volumesOf(novelId).sort((a, b) => (a.number || 0) - (b.number || 0));
    if (!volumes.length) {
      await openUploadFor(novelId);
      return;
    }

    openModal(`
      <h3>Tambah chapter</h3>
      <p>Pilih volume yang sudah ada supaya chapter baru ditambahkan ke volume itu, bukan membuat volume baru.</p>
      <div class="volume-choice-list">
        ${volumes.map((volume) => `
          <button type="button" class="volume-choice" data-action="pick-add-volume" data-novel="${esc(novelId)}" data-volume="${esc(volume.id)}">
            <span class="volume-choice-number">${volume.number}</span>
            <span class="volume-choice-body">
              <strong>${esc(volume.title)}</strong>
              <small>${chaptersOfVolume(volume.id).length} chapter · ${formatNumber(wordCount(chaptersOfVolume(volume.id).map((chapter) => chapter.content).join(" ")))} kata</small>
            </span>
            ${icon("right")}
          </button>
        `).join("")}
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close-modal">Batal</button>
        <button type="button" class="btn btn-primary" data-action="pick-add-volume" data-novel="${esc(novelId)}" data-volume="">${icon("plus")} Volume baru</button>
      </div>
    `);
  }

  function selectUploadTargetVolume(volumeId) {
    const draft = state.upload;
    if (!draft.novelId) return;

    const volume = volumeId
      ? state.volumes.find((item) => item.id === volumeId && item.novelId === draft.novelId)
      : null;
    const existingVolumes = volumesOf(draft.novelId);
    const nextVolumeNumber = existingVolumes.reduce((max, item) => Math.max(max, item.number || 0), 0) + 1;
    const existingChapters = volume ? chaptersOfVolume(volume.id) : [];
    const chapterStart = volume
      ? existingChapters.reduce((max, chapter) => Math.max(max, chapter.number || 0), 0) + 1
      : 1;
    const current = draft.volumes[0];

    draft.targetVolumeId = volume?.id || null;
    const draftVolumeNumber = volume?.number || nextVolumeNumber;
    const draftVolumeTitle = volume?.title || `Volume ${draftVolumeNumber}`;

    if (!current) {
      draft.volumes = [makeDraftVolume(draftVolumeNumber, draftVolumeTitle, 3, chapterStart)];
      render();
      return;
    }

    current.number = draftVolumeNumber;
    current.title = draftVolumeTitle;
    current.chapterStart = chapterStart;

    const hasFiles = current.chapters.some((chapter) => chapter.file);
    const count = current.chapters.length || 3;

    if (hasFiles) {
      current.chapters.forEach((chapter, index) => {
        chapter.number = chapterStart + index;
        if (/^Chapter \d+$/i.test(String(chapter.title || "").trim())) {
          chapter.title = `Chapter ${chapter.number}`;
        }
      });
    } else {
      current.chapters = Array.from({ length: count }, (_, index) => {
        const previous = current.chapters[index];
        const customTitle = previous && !/^Chapter \d+$/i.test(String(previous.title || "").trim())
          ? previous.title
          : "";
        return {
          ...makeDraftChapter(chapterStart + index),
          title: customTitle || `Chapter ${chapterStart + index}`
        };
      });
    }

    render();
  }

  function refreshUploadSubmitState() {
    const total = state.upload.mode === "folder"
      ? state.upload.folderParsed.length
      : state.upload.volumes.reduce((sum, volume) => sum + volume.chapters.filter((chapter) => chapter.file).length, 0);

    $$('[data-form^="upload-"] button[type="submit"]').forEach((button) => {
      button.disabled = total === 0;
      const count = $(".submit-count", button);
      if (count) count.textContent = `(${total} chapter)`;
    });
  }

  function previewRangeSetting(key, value) {
    if (key === "settings-font-size") {
      state.settings.fontSize = Number(value);
      $("#font-size-out") && ($("#font-size-out").value = value);
      const row = $("#font-size-out")?.closest(".option-row");
      if (row) row.querySelector("small").textContent = `${value} px`;
    } else if (key === "settings-line-height") {
      state.settings.lineHeight = Number(value);
      $("#line-height-out") && ($("#line-height-out").value = Number(value).toFixed(2));
      const row = $("#line-height-out")?.closest(".option-row");
      if (row) row.querySelector("small").textContent = Number(value).toFixed(2);
    } else if (key === "settings-width") {
      state.settings.width = Number(value);
      $("#width-out") && ($("#width-out").value = value);
      const row = $("#width-out")?.closest(".option-row");
      if (row) row.querySelector("small").textContent = `${value} px`;
    } else if (key === "tts-rate") {
      state.settings.ttsRate = Number(value);
      const out = $("#tts-rate-out");
      if (out) out.value = `${Number(value).toFixed(1)}×`;
      const row = out?.closest(".option-row");
      if (row) row.querySelector("small").textContent = `${Number(value).toFixed(2)}×`;
    }
    applySettings();
  }

  /* ==========================================================
     Event listeners
     ========================================================== */

  document.addEventListener("click", async (event) => {
    if (event.target instanceof Element && event.target.classList.contains("modal-overlay")) {
      closeModal();
      return;
    }

    if (
      event.target instanceof Element
      && !event.target.closest("#reader-menu")
      && !event.target.closest('[data-action="toggle-reader-menu"]')
    ) {
      closeReaderMenu();
    }

    const link = event.target instanceof Element ? event.target.closest('a[href^="#/"]') : null;
    if (link && state.route.name === "read") await flushProgress();

    const element = event.target instanceof Element ? event.target.closest("[data-action]") : null;
    if (!element) return;

    const action = element.dataset.action;
    const id = element.dataset.id;

    try {
      switch (action) {
        case "close-modal":
          closeModal();
          break;

        case "theme": {
          const theme = element.dataset.theme;
          await saveSettings({ theme });
          $$('[data-action="theme"]').forEach((button) => {
            button.classList.toggle("active", button.dataset.theme === theme);
          });
          toast(`Tema ${theme} diterapkan.`);
          break;
        }

        case "browse-genre":
          state.ui.browseGenre = element.dataset.genre || "all";
          state.ui.browseSearch = "";
          if (state.route.name === "browse") render();
          else await go("browse");
          break;

        case "ranking-sort":
          state.ui.rankingSort = element.dataset.sort || "updated";
          render();
          break;

        case "dashboard-tab":
          state.ui.dashboardTab = element.dataset.tab || "overview";
          render();
          break;

        case "open-cloud-settings":
          state.ui.dashboardTab = "settings";
          await go("dashboard");
          break;

        case "rate-novel": {
          const novelId = element.dataset.novel;
          const rating = clamp(Number(element.dataset.rating) || 0, 1, 5);
          if (!novelId || !rating) break;
          element.disabled = true;
          try {
            const result = await socialRate(novelId, rating);
            updateSocialRating(result);
            toast("Rating kamu tersimpan.", "success");
          } catch (error) {
            toast(error?.message || "Gagal menyimpan rating.", "error");
          } finally {
            element.disabled = false;
          }
          break;
        }

        case "refresh-comments":
          await setupDashboardComments();
          break;

        case "refresh-social-summary":
          await setupDashboardSocialSummary();
          break;

        case "moderate-comment": {
          element.disabled = true;
          try {
            await socialAdminModerateComment(id, element.dataset.status || "approved");
            toast(element.dataset.status === "approved" ? "Komentar disetujui." : "Komentar disembunyikan.", "success");
            await setupDashboardComments();
          } catch (error) {
            toast(error?.message || "Gagal mengubah komentar.", "error");
            element.disabled = false;
          }
          break;
        }

        case "delete-comment":
          confirmModal({
            title: "Hapus komentar?",
            message: "Komentar ini akan dihapus permanen dari Supabase.",
            confirmLabel: "Ya, hapus",
            action: "confirm-delete-comment",
            id
          });
          break;

        case "confirm-delete-comment":
          closeModal();
          try {
            await socialAdminDeleteComment(id);
            toast("Komentar berhasil dihapus.", "success");
            await setupDashboardComments();
          } catch (error) {
            toast(error?.message || "Gagal menghapus komentar.", "error");
          }
          break;

        case "cloud-test": {
          try {
            const remote = await cloudFetchState();
            toast(
              remote
                ? `Terhubung. Data cloud terakhir diperbarui ${formatDate(remote.updated_at)}.`
                : "Terhubung. Belum ada data cloud; klik Kirim ke cloud untuk publikasi pertama.",
              "success"
            );
          } catch (error) {
            toast(error?.message || "Gagal terhubung ke Supabase.", "error");
          }
          break;
        }

        case "cloud-pull":
          confirmModal({
            title: "Ambil data dari cloud?",
            message: "Novel, volume, dan chapter lokal di perangkat ini akan diganti dengan data cloud. Progres baca dan penanda yang cocok tetap dipertahankan.",
            confirmLabel: "Ya, ambil data",
            action: "confirm-cloud-pull",
            id: "cloud"
          });
          break;

        case "confirm-cloud-pull": {
          closeModal();
          try {
            const remote = await cloudFetchState();
            if (!remote?.data) throw new Error("Belum ada data cloud untuk diambil.");
            await applyCloudLibrary(remote.data);
            saveCloudConfig({ lastPullAt: Date.now() });
            render();
            toast("Data cloud berhasil dimuat.", "success");
          } catch (error) {
            toast(error?.message || "Gagal mengambil data cloud.", "error");
          }
          break;
        }

        case "cloud-push":
          try {
            await cloudPush();
            render();
          } catch (error) {
            toast(error?.message || "Gagal mengirim data ke cloud.", "error");
          }
          break;

        case "toggle-reader-menu":
          toggleReaderMenu();
          break;

        case "toggle-toc":
          toggleDrawer("toc");
          break;

        case "toggle-bookmarks":
          toggleDrawer("bookmark");
          break;

        case "toggle-history":
          toggleDrawer("history");
          break;

        case "reader-scroll-top":
          scrollReaderTo(0);
          break;

        case "reader-scroll-bottom":
          scrollReaderTo(100);
          break;

        case "add-bookmark":
          openBookmarkModal();
          break;

        case "delete-bookmark":
          await deleteBookmark(id);
          break;

        case "toggle-search":
          setSearchOpen(!state.search.open);
          break;

        case "close-search":
          setSearchOpen(false);
          break;

        case "search-next":
          moveSearch(1);
          break;

        case "search-prev":
          moveSearch(-1);
          break;

        case "toggle-highlights":
          toggleDrawer("highlight");
          break;

        case "add-highlight":
          openHighlightModal();
          break;

        case "quick-highlight":
          await applyQuickHighlight(element.dataset.color);
          break;

        case "quick-delete-highlight":
          await deleteSelectionHighlights();
          break;

        case "selection-note": {
          const data = selectionPopupData;
          resetSelectionPopup();
          openHighlightModal(data);
          break;
        }

        case "close-selection-pop":
          resetSelectionPopup();
          break;

        case "delete-highlight":
          await deleteHighlight(id);
          break;

        case "open-tts":
          toggleDrawer("tts");
          break;

        case "tts-toggle":
          toggleTts();
          break;

        case "tts-stop":
          stopTts();
          break;

        case "toggle-focus":
          await toggleFocusMode();
          break;

        case "toggle-reader-settings":
          toggleDrawer("settings");
          break;

        case "close-drawers":
          closeDrawers();
          break;

        case "switch-upload-mode":
          state.upload.mode = element.dataset.mode;
          render();
          break;

        case "make-volumes": {
          const count = clamp(Number($("#volume-count")?.value) || 1, 1, 100);
          const chapterCount = clamp(Number($("#chapter-count")?.value) || 0, 0, 200);
          const draft = state.upload;
          const targetVolume = draft.targetVolumeId ? state.volumes.find((item) => item.id === draft.targetVolumeId) : null;
          const chapterStart = draft.volumes[0]?.chapterStart || 1;
          const existingMax = draft.novelId
            ? volumesOf(draft.novelId).reduce((max, item) => Math.max(max, item.number || 0), 0)
            : 0;
          let nextNewNumber = existingMax + 1;
          draft.volumes = Array.from({ length: count }, (_, index) => {
            if (index === 0 && targetVolume) {
              return makeDraftVolume(targetVolume.number, targetVolume.title, chapterCount, chapterStart);
            }
            return makeDraftVolume(nextNewNumber++, "", chapterCount, 1);
          });
          render();
          break;
        }

        case "generate-chapters": {
          const volumeIndex = Number(element.dataset.vi);
          const volume = state.upload.volumes[volumeIndex];
          if (!volume) break;

          const input = $(`[data-input="vol-chapter-count"][data-vi="${volumeIndex}"]`);
          const count = clamp(Number(input?.value) || 0, 0, 200);
          const start = Math.max(1, Number(volume.chapterStart) || 1);
          volume.chapters = Array.from({ length: count }, (_, index) => makeDraftChapter(start + index));
          render();
          break;
        }

        case "add-volume": {
          const draft = state.upload;
          const existingMax = draft.novelId
            ? volumesOf(draft.novelId).reduce((max, volume) => Math.max(max, volume.number || 0), 0)
            : 0;
          const draftMax = draft.volumes.reduce((max, volume) => Math.max(max, volume.number || 0), 0);
          const nextNumber = Math.max(existingMax, draftMax) + 1;
          draft.volumes.push(makeDraftVolume(nextNumber, "", 3));
          render();
          break;
        }

        case "remove-volume":
          state.upload.volumes.splice(Number(element.dataset.vi), 1);
          render();
          break;

        case "add-chapter": {
          const volume = state.upload.volumes[Number(element.dataset.vi)];
          if (volume) {
            const start = Math.max(1, Number(volume.chapterStart) || 1);
            volume.chapters.push(makeDraftChapter(start + volume.chapters.length));
          }
          render();
          break;
        }

        case "remove-chapter": {
          const volume = state.upload.volumes[Number(element.dataset.vi)];
          if (volume) volume.chapters.splice(Number(element.dataset.ci), 1);
          render();
          break;
        }

        case "mark-read": {
          const chapter = chapterById(id);
          if (!chapter) break;
          if ((chapter.progress || 0) < 100) recordChapterDone();
          chapter.progress = 100;
          chapter.lastBlock = Math.max(0, chapterBlocks(chapter.content).length - 1);
          chapter.lastReadAt = Date.now();
          chapter.updatedAt = Date.now();
          await putOne("chapters", chapter);
          await loadAll();
          render();
          toast("Chapter ditandai selesai.", "success");
          break;
        }

        case "reset-progress": {
          const chapter = chapterById(id);
          if (!chapter) break;
          chapter.progress = 0;
          chapter.lastBlock = 0;
          chapter.lastReadAt = null;
          chapter.updatedAt = Date.now();
          await putOne("chapters", chapter);
          await loadAll();
          render();
          toast("Progres chapter direset.");
          break;
        }

        case "edit-novel": {
          const novel = novelById(id);
          if (novel) editNovelModal(novel);
          break;
        }

        case "delete-novel": {
          const novel = novelById(id);
          if (!novel) break;
          confirmModal({
            title: "Hapus novel?",
            message: `Novel "${novel.title}" beserta seluruh volume, chapter, dan progres baca akan dihapus permanen dari perangkat ini.`,
            action: "confirm-delete-novel",
            id
          });
          break;
        }

        case "confirm-delete-novel": {
          const volumes = volumesOf(id).map((volume) => volume.id);
          const chapters = chaptersOfNovel(id).map((chapter) => chapter.id);
          const bookmarks = bookmarksOfNovel(id).map((bookmark) => bookmark.id);
          const highlights = highlightsOfNovel(id).map((highlight) => highlight.id);
          await deleteMany("bookmarks", bookmarks);
          await deleteMany("highlights", highlights);
          await deleteMany("chapters", chapters);
          await deleteMany("volumes", volumes);
          await deleteOne("novels", id);
          socialAdminDeleteNovel(id);
          closeModal();
          await loadAll();
          scheduleCloudPush();
          go("library");
          toast("Novel berhasil dihapus.", "success");
          break;
        }

        case "delete-chapter": {
          const chapter = chapterById(id);
          if (!chapter) break;
          confirmModal({
            title: "Hapus chapter?",
            message: `Chapter "${chapter.title}" akan dihapus permanen.`,
            action: "confirm-delete-chapter",
            id
          });
          break;
        }

        case "confirm-delete-chapter": {
          const wasReading = state.route.name === "read" && state.reader.chapterId === id;
          const bookmarks = bookmarksOfChapter(id).map((bookmark) => bookmark.id);
          const highlights = highlightsOfChapter(id).map((highlight) => highlight.id);
          await deleteMany("bookmarks", bookmarks);
          await deleteMany("highlights", highlights);
          await deleteOne("chapters", id);
          closeModal();
          await loadAll();
          scheduleCloudPush();

          if (wasReading) {
            const novelId = state.route.params[0];
            await go(`novel/${encodeURIComponent(novelId)}`);
          } else {
            render();
          }
          toast("Chapter berhasil dihapus.", "success");
          break;
        }

        case "choose-add-chapter":
          await openAddChapterModal(id);
          break;

        case "pick-add-volume": {
          const novelId = element.dataset.novel;
          const volumeId = element.dataset.volume || null;
          closeModal();
          await openUploadFor(novelId, volumeId);
          break;
        }

        case "add-volume-to-novel":
          await openUploadFor(id);
          break;

        case "add-chapter-to-volume":
          await openUploadFor(element.dataset.novel, element.dataset.volume || null);
          break;

        case "install-app": {
          const prompt = state.installPrompt;
          if (!prompt) {
            toast("Gunakan menu browser → Install app / Add to Home screen.", "info");
            break;
          }
          await prompt.prompt();
          const choice = await prompt.userChoice;
          if (choice?.outcome === "accepted") {
            state.installed = true;
            toast("NovelKu berhasil dipasang.", "success");
          }
          state.installPrompt = null;
          render();
          break;
        }

        case "dismiss-install":
          state.installDismissed = true;
          render();
          break;

        case "export":
          exportBackup();
          break;

        case "import":
          $("#import-input")?.click();
          break;

        case "confirm-import":
          await applyImport(element.dataset.mode);
          break;

        case "clear-all":
          confirmModal({
            title: "Hapus semua data?",
            message: "Seluruh novel, volume, chapter, dan progres baca akan dihapus permanen. Unduh cadangan dulu kalau belum yakin.",
            confirmLabel: "Ya, hapus semua",
            action: "confirm-clear",
            id: "all"
          });
          break;

        case "confirm-clear":
          await clearAllData();
          break;

        case "seed-demo":
          confirmModal({
            title: "Muat novel contoh?",
            message: "Novel contoh akan mengganti seluruh novel yang sedang tersimpan di perangkat ini.",
            confirmLabel: "Ya, ganti",
            action: "confirm-seed-demo",
            id: "demo"
          });
          break;

        case "confirm-seed-demo":
          await seedIfEmpty(true);
          await loadAll();
          go("library");
          toast("Novel contoh berhasil dimuat.", "success");
          break;

        default:
          break;
      }
    } catch (error) {
      toast(error?.message || "Ada kesalahan. Coba lagi.", "error");
    }

    if (action !== "toggle-reader-menu") closeReaderMenu();
  });

  document.addEventListener("change", async (event) => {
    const element = event.target;
    const key = element.dataset?.change;
    if (!key) return;

    try {
      switch (key) {
        case "sort":
          state.ui.sort = element.value;
          render();
          break;

        case "browse-genre":
          state.ui.browseGenre = element.value;
          render();
          break;

        case "browse-status":
          state.ui.browseStatus = element.value;
          render();
          break;

        case "browse-sort":
          state.ui.browseSort = element.value;
          render();
          break;

        case "novel-status":
          state.upload.novel.status = element.value;
          break;

        case "novel-cover": {
          const file = element.files[0];
          if (!file) break;
          state.upload.novel.cover = await readImageAsDataURL(file);
          render();
          toast("Cover siap dipakai.", "success");
          break;
        }

        case "chapter-file": {
          const volumeIndex = Number(element.dataset.vi);
          const chapterIndex = Number(element.dataset.ci);
          const chapter = state.upload.volumes[volumeIndex]?.chapters[chapterIndex];
          if (!chapter) break;

          chapter.file = element.files[0] || null;
          const label = $(`#label-${chapter.id}`);
          if (label) {
            label.classList.toggle("has-file", Boolean(chapter.file));
            const text = label.querySelector("span");
            if (text) text.textContent = chapter.file ? chapter.file.name : "Pilih file .txt / .md";
          }
          refreshUploadSubmitState();
          break;
        }

        case "folder-files":
          parseFolderFiles(element.files);
          render();
          if (state.upload.folderParsed.length) toast(`${state.upload.folderParsed.length} chapter terdeteksi.`, "success");
          break;

        case "import-file": {
          const file = element.files[0];
          if (!file) break;

          let payload;
          try {
            payload = JSON.parse(await file.text());
          } catch {
            toast("File bukan JSON yang valid.", "error");
            break;
          }

          if (!Array.isArray(payload?.novels) || !Array.isArray(payload?.volumes) || !Array.isArray(payload?.chapters)) {
            toast("Format cadangan tidak dikenali.", "error");
            break;
          }

          openImportModal(payload);
          element.value = "";
          break;
        }

        case "chapter-select":
          await go(`read/${encodeURIComponent(state.route.params[0])}/${encodeURIComponent(element.value)}`);
          break;

        case "settings-font-family":
          await saveSettings({ fontFamily: element.value });
          break;

        case "settings-font-size":
          await saveSettings({ fontSize: Number(element.value) });
          previewRangeSetting("settings-font-size", element.value);
          break;

        case "settings-line-height":
          await saveSettings({ lineHeight: Number(element.value) });
          previewRangeSetting("settings-line-height", element.value);
          break;

        case "settings-width":
          await saveSettings({ width: Number(element.value) });
          previewRangeSetting("settings-width", element.value);
          break;

        case "settings-focus":
          await toggleFocusMode();
          break;

        case "target-volume":
          selectUploadTargetVolume(element.value);
          break;

        case "tts-voice":
          await saveSettings({ ttsVoice: element.value });
          if (state.tts.playing) stopTts(true);
          toast("Suara bacaan diperbarui.", "success");
          break;

        case "tts-rate":
          await saveSettings({ ttsRate: Number(element.value) });
          previewRangeSetting("tts-rate", element.value);
          break;

        default:
          break;
      }
    } catch (error) {
      toast(error?.message || "Ada kesalahan.", "error");
    }
  });

  document.addEventListener("input", (event) => {
    const element = event.target;
    const inputKey = element.dataset?.input;

    if (inputKey === "search") {
      state.ui.search = element.value;
      filterLibrary();
      return;
    }

    if (inputKey === "browse-search") {
      state.ui.browseSearch = element.value;
      filterBrowse();
      return;
    }

    if (inputKey === "reader-search") {
      runReaderSearch(element.value);
      return;
    }

    if (inputKey === "tts-rate") {
      previewRangeSetting("tts-rate", element.value);
      return;
    }

    switch (inputKey) {
      case "novel-title": state.upload.novel.title = element.value; break;
      case "novel-author": state.upload.novel.author = element.value; break;
      case "novel-description": state.upload.novel.description = element.value; break;
      case "novel-genres": state.upload.novel.genres = element.value; break;
      case "vol-title": {
        const volume = state.upload.volumes[Number(element.dataset.vi)];
        if (volume) volume.title = element.value;
        break;
      }
      case "chap-title": {
        const chapter = state.upload.volumes[Number(element.dataset.vi)]?.chapters[Number(element.dataset.ci)];
        if (chapter) chapter.title = element.value;
        break;
      }
      default:
        break;
    }

    const changeKey = element.dataset?.change;
    if (
      changeKey === "settings-font-size" ||
      changeKey === "settings-line-height" ||
      changeKey === "settings-width"
    ) {
      previewRangeSetting(changeKey, element.value);
    }
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target;
    const key = form.dataset?.form;
    if (!key) return;

    event.preventDefault();

    try {
      if (key === "upload-manual") await saveUpload("manual");
      if (key === "upload-folder") await saveUpload("folder");
      if (key === "edit-novel") await saveEditedNovel(form);
      if (key === "add-bookmark") await saveBookmark(form);
      if (key === "add-highlight") await saveHighlight(form);
      if (key === "social-comment") await submitSocialComment(form);
      if (key === "cloud-settings") saveCloudSettings(form);
    } catch (error) {
      toast(error?.message || "Gagal menyimpan.", "error");
    }
  });

  window.addEventListener("hashchange", async () => {
    await flushProgress();
    state.route = parseHash();

    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    requestAnimationFrame(() => { root.style.scrollBehavior = previousBehavior; });

    render();
  });

  let scrollTicking = false;
  window.addEventListener("scroll", () => {
    if (state.route.name === "read" && selectionPopupData) refreshSelectionPopupPosition();
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      handleReaderScroll();
    });
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (state.route.name === "read" && selectionPopupData) refreshSelectionPopupPosition();
  });

  document.addEventListener("selectionchange", () => {
    if (state.route.name !== "read") return;
    selectionDismissed = false;
    scheduleReaderSelectionPopup(180);
  });

  document.addEventListener("pointerdown", (event) => {
    if (event.target instanceof Element && event.target.closest("#selection-pop")) return;
    selectionPointerStart = { x: event.clientX, y: event.clientY, time: Date.now() };
    selectionDismissed = true;
    hideSelectionPopup();
  }, { passive: true });

  const finishSelectionPointer = (event) => {
    if (event.target instanceof Element && event.target.closest("#selection-pop")) return;
    const start = selectionPointerStart;
    selectionPointerStart = null;
    if (!start || state.route.name !== "read") return;

    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest("#reader-content")) return;
    if (target.closest("button, a, input, textarea, select, label")) return;

    const point = event.changedTouches?.[0] || event;
    const dx = Number(point.clientX) - start.x;
    const dy = Number(point.clientY) - start.y;
    const held = Date.now() - start.time;
    if (held < 180 && Math.hypot(dx, dy) < 8) return;

    selectionDismissed = false;
    scheduleReaderSelectionPopup(80);
  };

  document.addEventListener("pointerup", finishSelectionPointer);
  document.addEventListener("pointercancel", () => { selectionPointerStart = null; });
  document.addEventListener("contextmenu", () => {
    if (state.route.name !== "read") return;
    selectionDismissed = false;
    scheduleReaderSelectionPopup(240);
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      resetSelectionPopup();
      closeModal();
      closeDrawers();
      closeReaderMenu();
      if (state.search.open) setSearchOpen(false);
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f" && state.route.name === "read") {
      event.preventDefault();
      setSearchOpen(true);
      return;
    }

    if (document.activeElement?.id === "reader-search-input" && event.key === "Enter") {
      event.preventDefault();
      moveSearch(event.shiftKey ? -1 : 1);
      return;
    }

    const tag = document.activeElement?.tagName;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
    if (state.route.name !== "read") return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const chapters = chaptersOfNovel(state.route.params[0]);
    const index = chapters.findIndex((chapter) => chapter.id === state.reader.chapterId);

    if (event.key === "ArrowRight" && chapters[index + 1]) {
      event.preventDefault();
      go(`read/${encodeURIComponent(state.route.params[0])}/${encodeURIComponent(chapters[index + 1].id)}`);
    }

    if (event.key === "ArrowLeft" && chapters[index - 1]) {
      event.preventDefault();
      go(`read/${encodeURIComponent(state.route.params[0])}/${encodeURIComponent(chapters[index - 1].id)}`);
    }

    if (event.key.toLowerCase() === "m") {
      event.preventDefault();
      toggleDrawer("toc");
    }

    if (event.key.toLowerCase() === "b") {
      event.preventDefault();
      openBookmarkModal();
    }

    if (event.key.toLowerCase() === "h") {
      event.preventDefault();
      openHighlightModal();
    }

    if (event.key === "Home") {
      event.preventDefault();
      scrollReaderTo(0);
    }

    if (event.key === "End") {
      event.preventDefault();
      scrollReaderTo(100);
    }

    if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      toggleFocusMode();
    }
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    state.installPrompt = event;
    if (state.booted) render();
  });

  window.addEventListener("appinstalled", () => {
    state.installed = true;
    state.installPrompt = null;
    if (state.booted) render();
    toast("NovelKu berhasil dipasang di perangkat.", "success");
  });

  /* ==========================================================
     Bootstrap
     ========================================================== */

  async function init() {
    try {
      await loadAll();
      await seedIfEmpty();
      await loadAll();
    } catch (error) {
      $("#app").innerHTML = `
        <main class="app-shell">
          <div class="empty" style="margin-top:40px">
            <div class="empty-icon">⚠️</div>
            <h2>Tidak bisa membuka penyimpanan</h2>
            <p>${esc(error?.message || "Browser tidak mengizinkan IndexedDB.")}</p>
            <p>Buka lewat <code>http://localhost</code> atau hosting HTTPS, bukan file lokal.</p>
          </div>
        </main>`;
      return;
    }

    render();
    state.booted = true;

    maybeAutoPullCloud().then((pulled) => {
      if (!pulled) return;
      render();
      toast("Data cloud berhasil dimuat.", "success");
    });

    setInterval(() => {
      if (state.route.name === "read" && !document.hidden) recordReadingTime(15);
    }, 15000);

    if (window.speechSynthesis) {
      window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoiceOptions);
    }
    window.addEventListener("pagehide", () => {
      flushProgress();
      stopTts(true);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) flushProgress();
    });

    if (
      "serviceWorker" in navigator &&
      (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))
    ) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  init();
})();
