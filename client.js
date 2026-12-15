window.__ModuleLoader__.load({
  id: '@Arthur0724/dsh-store',
  factory(require) {
    const React = require('react');
    const { Fragment, useEffect, useRef, useState } = React;
    const h = React.createElement;

    const NS = 'dshStore';
    const API_PATH = 'api/dsh-store/for-you';
    const PAGE_SIZE = 40;
    const FEED_TTL_MS = 12 * 60 * 60 * 1000;
    const STORAGE = {
      feedback: 'dsh-store:v1:feedback',
      consent: 'dsh-store:v1:consent',
      feed: 'dsh-store:v1:feed',
    };

    const STRINGS = {
      en: {
        title: 'Store',
        tabAll: 'All plugins',
        tabForYou: 'For you',
        tabToday: 'Today',
        tabGames: 'Games',
        tabApps: 'Apps',
        tabSearch: 'Search',
        searchLabel: 'Search all plugins',
        searchPlaceholder: 'Search by name, task, or author…',
        categoryLabel: 'Category',
        allCategories: 'All categories',
        sortLabel: 'Sort',
        sortRecommended: 'Recommended',
        sortBestMatch: 'Best match',
        sortNewest: 'Newest',
        indexLabel: 'Index',
        featured: 'Featured',
        screenshots: 'Screenshots',
        preview: 'Preview',
        resultCount: '{count} plugins',
        starsTitle: 'GitHub stars',
        downloadsTotalTitle: 'npm downloads (all time)',
        downloadsWeeklyTitle: 'npm downloads (last 7 days)',
        loading: 'Loading plugins…',
        buildingFeed: 'Building your feed…',
        refreshing: 'Refreshing suggestions…',
        loadMore: 'Load more',
        retry: 'Retry',
        get: 'Get',
        open: 'Open',
        updateAvailable: 'Update available',
        incompatible: 'Not compatible',
        incompatibleWith: 'Needs DSH {version}',
        incompatibleReason: 'This plugin needs DSH {version}.',
        noDescription: 'No description.',
        back: 'Back',
        by: 'by {author}',
        homepage: 'Homepage',
        sourceCode: 'Source code',
        version: 'Version',
        versionLabel: 'Version {version}',
        noIndexesTitle: 'No plugin indexes are configured',
        noIndexesBody: 'Turn on Custom plugin indexes and add an index source under Plugins → Discover, then come back.',
        libraryErrorTitle: "Couldn't load the plugin library",
        forYouErrorTitle: "Couldn't build your For you feed",
        forYouIntroTitle: 'A store that learns what you need',
        forYouIntroBody: 'Turn on For you to use your recent DSH sessions. Short excerpts of your messages are sent to your configured model to build a work profile and pick fitting plugins.',
        forYouConsentNote: 'Only while For you is on: the model receives short excerpts of recent session messages, a generated work profile, and plugin descriptions. Raw session text is not stored by this plugin. Clicks in the Store and the last feed are stored locally.',
        forYouEnable: 'Turn on For you',
        forYouDisable: 'Turn off and clear',
        forYouDisableHint: 'Stop personalized suggestions and clear stored clicks and feed cache.',
        forYouRefresh: 'Refresh suggestions',
        forYouBuild: 'Build my feed',
        forYouBuildHint: 'Build the first batch with your configured model. This uses tokens.',
        forYouBecause: 'Based on your recent work',
        forYouSessions: '{count} recent sessions',
        forYouSessionsOne: '1 recent session',
        forYouLearning: 'Learning from {count} clicks',
        forYouLearningOne: 'Learning from 1 click',
        forYouEnd: 'That is this batch. Refresh for more suggestions.',
        forYouEmpty: 'There are no new suggestions right now.',
        whatItDoes: 'What it does',
        whyForYou: 'Why for you',
        showAnother: 'Show another',
        resultEmpty: 'No plugins match those filters.',
        details: 'Details',
        forYouNotice: 'Note',
        provided: 'Built in',
      },
      zh: {
        title: '商店',
        tabAll: '全部插件',
        tabForYou: '为你推荐',
        tabToday: '今天',
        tabGames: '游戏',
        tabApps: '应用',
        tabSearch: '搜索',
        searchLabel: '搜索全部插件',
        searchPlaceholder: '按名称、用途或作者搜索…',
        categoryLabel: '分类',
        allCategories: '全部分类',
        sortLabel: '排序',
        sortRecommended: '推荐',
        sortBestMatch: '最佳匹配',
        sortNewest: '最新',
        indexLabel: '索引',
        featured: '精选',
        screenshots: '截图',
        preview: '预览',
        resultCount: '{count} 个插件',
        starsTitle: 'GitHub 星标',
        downloadsTotalTitle: 'npm 累计下载量',
        downloadsWeeklyTitle: 'npm 近 7 天下载量',
        loading: '正在加载插件…',
        buildingFeed: '正在生成推荐…',
        refreshing: '正在刷新推荐…',
        loadMore: '加载更多',
        retry: '重试',
        get: '获取',
        open: '打开',
        updateAvailable: '有可用更新',
        incompatible: '不兼容',
        incompatibleWith: '需要 DSH {version}',
        incompatibleReason: '此插件需要 DSH {version}。',
        noDescription: '暂无描述。',
        back: '返回',
        by: '作者：{author}',
        homepage: '主页',
        sourceCode: '源代码',
        version: '版本',
        versionLabel: '版本 {version}',
        noIndexesTitle: '尚未配置插件索引',
        noIndexesBody: '请先在「插件 → 发现」中启用「自定义插件索引」并添加索引源，然后回到这里。',
        libraryErrorTitle: '无法加载插件库',
        forYouErrorTitle: '无法生成「为你推荐」',
        forYouIntroTitle: '会学习你需要什么的应用商店',
        forYouIntroBody: '开启「为你推荐」后，商店会把你近期会话中的简短消息片段发送给你配置的模型，用来生成工作画像并挑选插件。',
        forYouConsentNote: '仅在开启「为你推荐」期间：模型会收到近期会话消息的简短片段、生成的工作画像和插件说明。本插件不会保存原始会话文本。商店中的点击和上次推荐结果只保存在本机。',
        forYouEnable: '开启「为你推荐」',
        forYouDisable: '关闭并清除',
        forYouDisableHint: '停止个性化推荐，并清除已保存的点击记录和推荐缓存。',
        forYouRefresh: '刷新推荐',
        forYouBuild: '生成我的推荐',
        forYouBuildHint: '使用你配置的模型生成第一批推荐，会消耗 token。',
        forYouBecause: '基于你最近的工作',
        forYouSessions: '{count} 个近期会话',
        forYouSessionsOne: '1 个近期会话',
        forYouLearning: '已根据 {count} 次点击学习',
        forYouLearningOne: '已根据 1 次点击学习',
        forYouEnd: '这一批已经看完，刷新以获取更多推荐。',
        forYouEmpty: '暂时没有新的推荐。',
        whatItDoes: '它能做什么',
        whyForYou: '推荐理由',
        showAnother: '换一个',
        resultEmpty: '没有符合筛选条件的插件。',
        details: '详情',
        forYouNotice: '提示',
        provided: '内置',
      },
    };

    function readStored(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    }

    function writeStored(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // The Store still works without browser storage; personalisation simply will not persist.
      }
    }

    function removeStored(key) {
      try {
        localStorage.removeItem(key);
      } catch {
        // Nothing to do.
      }
    }

    function emptyFeedback() {
      return { clicked: [], skipped: [], seen: [] };
    }

    function stringList(value) {
      return Array.isArray(value)
        ? value.filter(item => typeof item === 'string' && item !== '').slice(-300)
        : [];
    }

    function normalizeFeedback(raw) {
      const source = raw !== null && typeof raw === 'object' ? raw : {};
      const clicked = Array.isArray(source.clicked)
        ? source.clicked.filter(item => item !== null && typeof item === 'object' && typeof item.name === 'string' && item.name !== '').slice(-100).map(item => ({
            name: item.name,
            title: typeof item.title === 'string' ? item.title : item.name,
            category: typeof item.category === 'string' ? item.category : '',
            categoryTitle: typeof item.categoryTitle === 'string' ? item.categoryTitle : '',
            keywords: Array.isArray(item.keywords) ? item.keywords.filter(keyword => typeof keyword === 'string').slice(0, 8) : [],
            count: Number.isFinite(item.count) && item.count > 0 ? Math.min(99, Math.floor(item.count)) : 1,
          }))
        : [];
      return { clicked, skipped: stringList(source.skipped), seen: stringList(source.seen) };
    }

    function messageOf(error) {
      return error instanceof Error ? error.message : String(error);
    }

    function apiPath(path) {
      const relative = String(path).replace(/^\/+/u, '');
      try {
        return new URL(relative, document.baseURI).pathname;
      } catch {
        return `/${relative}`;
      }
    }

    function languageOf(ctx) {
      try {
        const snapshot = ctx.locale?.getSnapshot?.();
        if (snapshot !== null && typeof snapshot === 'object' && typeof snapshot.active === 'string') return snapshot.active;
      } catch {
        // Fall through to the browser language.
      }
      return typeof navigator !== 'undefined' && typeof navigator.language === 'string' ? navigator.language : 'en';
    }

    function localizeText(ctx, text) {
      if (typeof text === 'string') return text;
      if (text === null || typeof text !== 'object') return '';
      try {
        if (typeof ctx.locale?.resolveText === 'function') {
          const resolved = ctx.locale.resolveText(text);
          if (typeof resolved === 'string' && resolved !== '') return resolved;
        }
      } catch {
        // Use the local fallback below.
      }
      const language = languageOf(ctx);
      if (typeof text[language] === 'string') return text[language];
      const base = language.toLowerCase().split('-')[0];
      if (base !== undefined && base !== '' && typeof text[base] === 'string') return text[base];
      return typeof text.en === 'string' ? text.en : '';
    }

    function displayTitle(entry, ctx) {
      return localizeText(ctx, entry?.title) || entry?.name || '';
    }

    function displayDescription(entry, ctx) {
      return localizeText(ctx, entry?.description) || '';
    }

    function statsForEntry(entry, metadata, ctx) {
      const sortKeys = entry?.metadata?.sortKeys ?? {};
      const declared = metadata?.sortKeys ?? {};
      const titleOf = id => localizeText(ctx, declared[id]?.title) || id;
      const find = (match, reject) => {
        for (const [id, value] of Object.entries(sortKeys)) {
          if (typeof value !== 'number' || !Number.isFinite(value)) continue;
          const text = `${id} ${titleOf(id)}`;
          if (match.test(text) && (reject === undefined || !reject.test(text))) return value;
        }
        return undefined;
      };
      const stars = typeof sortKeys.stars === 'number'
        ? sortKeys.stars
        : find(/stars?|星标|likes?/iu, /gain|week|7d|↑/iu);
      const total = typeof sortKeys['npm-total'] === 'number' ? sortKeys['npm-total'] : undefined;
      const weekly = typeof sortKeys.downloads === 'number'
        ? sortKeys.downloads
        : find(/download|npm|下载/iu);
      const downloads = total ?? weekly;
      return {
        stars,
        downloads,
        downloadsPeriod: total !== undefined ? 'total' : downloads !== undefined ? 'weekly' : undefined,
      };
    }

    function normalizeEntry(entry, metadata, ctx) {
      const primary = Array.isArray(entry?.versions)
        ? entry.versions.find(version => version.version === entry.defaultVersion) ?? entry.versions[0]
        : undefined;
      return {
        name: entry.name,
        title: entry.title,
        description: entry.description,
        icon: entry.icon,
        author: entry.author,
        homepage: entry.homepage,
        repository: entry.repository,
        category: entry.metadata?.category,
        categoryTitle: entry.metadata?.category === undefined
          ? ''
          : localizeText(ctx, metadata?.categories?.[entry.metadata.category]?.title),
        keywords: Array.isArray(entry.metadata?.keywords) ? entry.metadata.keywords : [],
        stats: statsForEntry(entry, metadata, ctx),
        installation: entry.installation,
        primaryVersion: primary === undefined ? null : {
          version: primary.version,
          install: primary.install,
          compatibility: primary.compatibility,
          update: primary.update,
        },
      };
    }

    function addClick(feedback, entry, title) {
      const clickedEntry = {
        name: entry.name,
        title,
        category: typeof entry.category === 'string' ? entry.category : '',
        categoryTitle: typeof entry.categoryTitle === 'string' ? entry.categoryTitle : '',
        keywords: Array.isArray(entry.keywords) ? entry.keywords.slice(0, 8) : [],
      };
      const existing = feedback.clicked.find(item => item.name === clickedEntry.name);
      const clicked = existing === undefined
        ? [...feedback.clicked, { ...clickedEntry, count: 1 }].slice(-100)
        : feedback.clicked.map(item => item.name === clickedEntry.name
          ? { ...item, ...clickedEntry, count: Math.min(99, (item.count ?? 1) + 1) }
          : item);
      return { ...feedback, clicked };
    }

    function feedbackForHost(feedback) {
      return {
        clicked: feedback.clicked,
        skipped: feedback.skipped,
        seen: feedback.seen,
      };
    }

    function freshQueue(data, feedback) {
      const skipped = new Set(feedback.skipped);
      return (Array.isArray(data?.picks) ? data.picks : []).filter(pick => !skipped.has(pick.name));
    }

    function cachedQueue(data, feedback) {
      const skipped = new Set(feedback.skipped);
      const available = (Array.isArray(data?.picks) ? data.picks : []).filter(pick => !skipped.has(pick.name));
      const seen = new Set(feedback.seen);
      const unseen = available.filter(pick => !seen.has(pick.name));
      return unseen.length > 0 ? unseen : available;
    }

    function loadFeedCache(language) {
      const cached = readStored(STORAGE.feed, null);
      if (cached === null || typeof cached !== 'object') return null;
      if (cached.language !== language) return null;
      if (typeof cached.savedAt !== 'number' || Date.now() - cached.savedAt > FEED_TTL_MS) return null;
      if (cached.data === null || typeof cached.data !== 'object') return null;
      return cached;
    }

    function saveFeedCache(language, data) {
      writeStored(STORAGE.feed, { savedAt: Date.now(), language, data });
    }

    function hostQuery({ text, category, sortId, metadata, offset, limit, fetchedAt }) {
      const trimmed = text.trim();
      let sort;
      if (sortId === 'published') {
        sort = { kind: 'published', direction: 'desc' };
      } else if (sortId.startsWith('key:')) {
        const id = sortId.slice(4);
        const declaration = metadata?.sortKeys?.[id];
        sort = declaration === undefined
          ? (trimmed === '' ? { kind: 'index' } : { kind: 'relevance' })
          : { kind: 'key', id, direction: declaration.order };
      } else {
        sort = trimmed === '' ? { kind: 'index' } : { kind: 'relevance' };
      }
      return {
        ...(trimmed === '' ? {} : { text: trimmed }),
        ...(category === '' ? {} : { category }),
        sort,
        offset,
        limit,
        ...(fetchedAt === undefined ? {} : { fetchedAt }),
      };
    }

    function libraryQueryText(mode, searchText) {
      if (mode === 'games') return 'game';
      if (mode === 'search') return searchText;
      return '';
    }

    const ACCENT_PALETTES = [
      ['#4e7cff', '#8b5cf6'],
      ['#12a594', '#22d3ee'],
      ['#f472b6', '#a855f7'],
      ['#f59e0b', '#fb7185'],
      ['#22c55e', '#14b8a6'],
      ['#818cf8', '#e879f9'],
    ];

    function accentFor(name) {
      let hash = 0;
      for (const character of String(name ?? '')) {
        hash = (hash * 31 + character.codePointAt(0)) >>> 0;
      }
      return ACCENT_PALETTES[hash % ACCENT_PALETTES.length];
    }

    function formatCount(value, language) {
      try {
        return new Intl.NumberFormat(language).format(value);
      } catch {
        return String(value);
      }
    }

    function formatCompact(value, language) {
      try {
        return new Intl.NumberFormat(language, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
      } catch {
        return String(value);
      }
    }

    function detailImageUrl(documentId, destination) {
      if (typeof destination !== 'string' || destination === '') return undefined;
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/iu.test(destination)) {
        return /^https?:\/\//iu.test(destination) ? destination : undefined;
      }
      try {
        const route = `api/plugin-market/detail-file?document=${encodeURIComponent(String(documentId))}&path=${encodeURIComponent(destination)}`;
        return new URL(route, document.baseURI).href;
      } catch {
        return undefined;
      }
    }

    function extractGallery(markdown, documentId) {
      if (typeof markdown !== 'string' || markdown === '') return [];
      const text = markdown.replace(/```[\s\S]*?```/gu, ' ');
      const candidates = [];
      const markdownImages = /!\[([^\]]*)\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\s*\)/gu;
      let match;
      while ((match = markdownImages.exec(text)) !== null) {
        const destination = match[2].startsWith('<') && match[2].endsWith('>') ? match[2].slice(1, -1) : match[2];
        candidates.push({ alt: match[1], destination });
      }
      const htmlImages = /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/giu;
      while ((match = htmlImages.exec(text)) !== null) candidates.push({ alt: '', destination: match[1] });
      const rejected = /(?:shields\.io|badgen\.net|badge\.fury\.io|codecov\.io|coveralls\.io|travis-ci|circleci\.com|david-dm\.org|nodei\.co|snyk\.io|img\.shields|github\.com\/[^)]*\/badge)/iu;
      const seen = new Set();
      const images = [];
      for (const candidate of candidates) {
        if (candidate.destination === '' || rejected.test(candidate.destination)) continue;
        if (candidate.alt.length <= 40 && /badge|license|build status|coverage|npm version/iu.test(candidate.alt)) continue;
        const src = detailImageUrl(documentId, candidate.destination);
        if (src === undefined || seen.has(src)) continue;
        seen.add(src);
        images.push({ src, alt: candidate.alt.trim() });
        if (images.length >= 6) break;
      }
      return images;
    }

    function bestPreview(images) {
      if (!Array.isArray(images) || images.length === 0) return undefined;
      const byAlt = images.find(image => /screen|shot|preview|demo|interface|dashboard/iu.test(image.alt));
      if (byAlt !== undefined) return byAlt;
      return images.find(image => !/(?:logo|icon|banner|wordmark)/iu.test(`${image.alt} ${image.src}`)) ?? images[0];
    }

    function clickAffinity(feedback) {
      const categories = new Map();
      const keywords = new Map();
      for (const item of feedback.clicked) {
        if (typeof item.category === 'string' && item.category !== '') {
          categories.set(item.category, (categories.get(item.category) ?? 0) + (item.count ?? 1));
        }
        for (const keyword of item.keywords) {
          keywords.set(keyword, (keywords.get(keyword) ?? 0) + (item.count ?? 1));
        }
      }
      return { categories, keywords };
    }

    function clickScore(pick, affinity) {
      let score = 0;
      if (typeof pick.category === 'string' && affinity.categories.has(pick.category)) {
        score += affinity.categories.get(pick.category) * 3;
      }
      for (const keyword of Array.isArray(pick.keywords) ? pick.keywords : []) {
        score += affinity.keywords.get(keyword) ?? 0;
      }
      return score;
    }

    function reorderByClicks(queue, feedback) {
      if (queue.length < 2) return queue;
      const affinity = clickAffinity(feedback);
      return queue
        .map((pick, index) => ({ pick, index, score: clickScore(pick, affinity) }))
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .map(item => item.pick);
    }

    function SortIcon() {
      return h('svg', { width: 15, height: 15, viewBox: '0 0 16 16', 'aria-hidden': true, className: 'dsh-store-inlineIcon' },
        h('path', { d: 'M2.5 4h11M4.5 8h7M6.5 12h3', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }));
    }

    function SearchIcon() {
      return h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true, className: 'dsh-store-inlineIcon' },
        h('circle', { cx: 7, cy: 7, r: 4.5, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }),
        h('path', { d: 'm10.5 10.5 3.5 3.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }));
    }

    function TodayIcon() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true, className: 'dsh-store-tabIcon' },
        h('rect', { x: 2.75, y: 3.25, width: 14.5, height: 13.5, rx: 3.5, stroke: 'currentColor', strokeWidth: 1.5 }),
        h('path', { d: 'M6.2 7.4h7.6M6.2 10.5h5.2M6.2 13.6h3.4', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }));
    }

    function GamesIcon() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true, className: 'dsh-store-tabIcon' },
        h('path', {
          d: 'M7.1 6.4h5.8c1.6 0 2.9 1.1 3.3 2.6l.8 3.4c.3 1.2-.6 2.3-1.8 2.3-.7 0-1.3-.3-1.7-.9L12.3 13H7.7l-1.2 1.8c-.4.6-1 .9-1.7.9-1.2 0-2.1-1.1-1.8-2.3l.8-3.4c.4-1.5 1.7-2.6 3.3-2.6Z',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinejoin: 'round',
        }),
        h('path', { d: 'M6.4 9.2v2.6M5.1 10.5h2.6', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
        h('circle', { cx: 12.8, cy: 9.5, r: 0.95, fill: 'currentColor' }),
        h('circle', { cx: 14.4, cy: 11.1, r: 0.95, fill: 'currentColor' }));
    }

    function AppsIcon() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true, className: 'dsh-store-tabIcon' },
        h('rect', { x: 2.9, y: 2.9, width: 5.7, height: 5.7, rx: 1.8, stroke: 'currentColor', strokeWidth: 1.5 }),
        h('rect', { x: 11.4, y: 2.9, width: 5.7, height: 5.7, rx: 1.8, stroke: 'currentColor', strokeWidth: 1.5 }),
        h('rect', { x: 2.9, y: 11.4, width: 5.7, height: 5.7, rx: 1.8, stroke: 'currentColor', strokeWidth: 1.5 }),
        h('rect', { x: 11.4, y: 11.4, width: 5.7, height: 5.7, rx: 1.8, stroke: 'currentColor', strokeWidth: 1.5 }));
    }

    function BackIcon() {
      return h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', 'aria-hidden': true, className: 'dsh-store-inlineIcon' },
        h('path', { d: 'm9.5 3.5-4.5 4.5 4.5 4.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function Spinner() {
      return h('span', { className: 'dsh-store-spinner', 'aria-hidden': true });
    }

    function ShaderBackdrop() {
      const canvasRef = useRef(null);
      useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas === null || canvas === undefined) return undefined;
        let gl = null;
        try {
          gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
        } catch {
          gl = null;
        }
        if (gl === null || gl === undefined) return undefined;

        const vertexSource = 'attribute vec2 a_position; void main() { gl_Position = vec4(a_position, 0.0, 1.0); }';
        const fragmentSource = `
          precision mediump float;
          uniform vec2 u_res;
          uniform float u_time;
          uniform vec3 u_c1;
          uniform vec3 u_c2;
          uniform vec3 u_c3;
          uniform vec3 u_c4;
          float blob(vec2 p, vec2 c, float r) {
            return 1.0 - smoothstep(0.0, r, distance(p, c));
          }
          void main() {
            vec2 uv = gl_FragCoord.xy / u_res;
            float t = u_time * 0.12;
            vec2 a = vec2(0.18 + 0.10 * sin(t * 0.9), 0.72 + 0.12 * cos(t * 0.7));
            vec2 b = vec2(0.62 + 0.12 * cos(t * 0.8 + 1.2), 0.32 + 0.10 * sin(t * 0.6));
            vec2 c = vec2(0.86 + 0.08 * sin(t * 0.55 + 2.1), 0.76 + 0.12 * cos(t * 0.75 + 0.4));
            vec2 d = vec2(0.42 + 0.10 * cos(t * 0.6 + 0.7), 0.08 + 0.08 * sin(t * 0.8));
            float wa = blob(uv, a, 0.52);
            float wb = blob(uv, b, 0.58);
            float wc = blob(uv, c, 0.50);
            float wd = blob(uv, d, 0.46);
            float weight = wa + wb + wc + wd;
            vec3 color = (u_c1 * wa + u_c2 * wb + u_c3 * wc + u_c4 * wd) / max(weight, 0.0001);
            float alpha = clamp(weight * 0.38, 0.0, 0.58);
            gl_FragColor = vec4(color * alpha, alpha);
          }
        `;
        const removeShader = (shader) => {
          if (shader) gl.deleteShader(shader);
        };
        const compile = (type, source) => {
          const shader = gl.createShader(type);
          if (!shader) return null;
          gl.shaderSource(shader, source);
          gl.compileShader(shader);
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            removeShader(shader);
            return null;
          }
          return shader;
        };
        const vertex = compile(gl.VERTEX_SHADER, vertexSource);
        const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
        if (!vertex || !fragment) {
          removeShader(vertex);
          removeShader(fragment);
          return undefined;
        }
        const program = gl.createProgram();
        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.deleteProgram(program);
          removeShader(vertex);
          removeShader(fragment);
          return undefined;
        }
        gl.useProgram(program);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, 'a_position');
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        const resolution = gl.getUniformLocation(program, 'u_res');
        const time = gl.getUniformLocation(program, 'u_time');
        gl.uniform3f(gl.getUniformLocation(program, 'u_c1'), 0.24, 0.52, 1.0);
        gl.uniform3f(gl.getUniformLocation(program, 'u_c2'), 0.58, 0.36, 0.98);
        gl.uniform3f(gl.getUniformLocation(program, 'u_c3'), 1.0, 0.36, 0.66);
        gl.uniform3f(gl.getUniformLocation(program, 'u_c4'), 0.12, 0.78, 0.82);
        gl.clearColor(0, 0, 0, 0);
        const reducedMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let running = true;
        let frame = 0;
        let width = 0;
        let height = 0;
        const resize = () => {
          const ratio = Math.min(window.devicePixelRatio || 1, 2);
          const nextWidth = Math.max(1, Math.round(canvas.clientWidth * ratio));
          const nextHeight = Math.max(1, Math.round(canvas.clientHeight * ratio));
          if (nextWidth === width && nextHeight === height) return;
          width = nextWidth;
          height = nextHeight;
          canvas.width = width;
          canvas.height = height;
          gl.viewport(0, 0, width, height);
        };
        const render = (now) => {
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform2f(resolution, width, height);
          gl.uniform1f(time, now / 1000);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        const loop = (now) => {
          if (!running) return;
          render(now);
          if (!reducedMotion) frame = requestAnimationFrame(loop);
        };
        resize();
        if (reducedMotion) render(700);
        else frame = requestAnimationFrame(loop);
        const observer = typeof ResizeObserver === 'function'
          ? new ResizeObserver(() => {
              resize();
              if (running && reducedMotion) render(700);
            })
          : null;
        if (observer !== null) observer.observe(canvas);
        return () => {
          running = false;
          cancelAnimationFrame(frame);
          if (observer !== null) observer.disconnect();
          gl.deleteBuffer(buffer);
          gl.deleteProgram(program);
          removeShader(vertex);
          removeShader(fragment);
        };
      }, []);
      return h('span', { className: 'dsh-store-shader', 'aria-hidden': 'true' },
        h('canvas', { className: 'dsh-store-shaderCanvas', ref: canvasRef }),
        h('span', { className: 'dsh-store-shaderGlass' }));
    }

    function PlaceholderArt({ size = 24 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M5 8.5 12 4l7 4.5v7L12 20l-7-4.5v-7Z', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' }),
        h('path', { d: 'M5 8.5 12 13l7-4.5M12 13v7', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' }));
    }

    function EntryIcon({ entry, size = 40 }) {
      const [failed, setFailed] = useState(false);
      useEffect(() => {
        setFailed(false);
      }, [entry.icon]);
      const source = typeof entry.icon === 'string' ? entry.icon : '';
      return h('span', { className: 'dsh-store-icon', style: { width: size, height: size }, 'aria-hidden': true },
        source !== '' && !failed
          ? h('img', {
              className: 'dsh-store-iconImg',
              src: source,
              width: Math.max(16, size - 14),
              height: Math.max(16, size - 14),
              alt: '',
              loading: 'lazy',
              referrerPolicy: 'no-referrer',
              onError: () => setFailed(true),
            })
          : h(PlaceholderArt, { size: Math.max(18, size - 18) }));
    }

    function EntryStats({ entry, t, ctx }) {
      const stats = entry.stats;
      if (stats === null || typeof stats !== 'object') return null;
      const stars = typeof stats.stars === 'number' && Number.isFinite(stats.stars) ? stats.stars : undefined;
      const downloads = typeof stats.downloads === 'number' && Number.isFinite(stats.downloads) ? stats.downloads : undefined;
      if (stars === undefined && downloads === undefined) return null;
      const language = languageOf(ctx);
      return h('span', { className: 'dsh-store-stats' },
        stars === undefined
          ? null
          : h('span', { className: 'dsh-store-stat', title: t('starsTitle') },
              h('span', { 'aria-hidden': true }, '★'),
              ` ${formatCompact(stars, language)}`),
        downloads === undefined
          ? null
          : h('span', {
              className: 'dsh-store-stat',
              title: stats.downloadsPeriod === 'total' ? t('downloadsTotalTitle') : t('downloadsWeeklyTitle'),
            },
              h('span', { 'aria-hidden': true }, '↓'),
              ` ${formatCompact(downloads, language)}`));
    }

    function EntryGallery({ entry, t, ctx }) {
      const [images, setImages] = useState([]);
      const [failed, setFailed] = useState([]);
      const sourceUrl = typeof entry.sourceUrl === 'string' ? entry.sourceUrl : '';
      const version = entry.primaryVersion?.version;
      const language = languageOf(ctx);
      useEffect(() => {
        let cancelled = false;
        setFailed([]);
        setImages([]);
        const market = ctx.remote?.pluginMarket;
        if (sourceUrl === '' || typeof version !== 'string' || typeof market?.readEntryDetail !== 'function') {
          return () => { cancelled = true; };
        }
        (async () => {
          try {
            const answer = await market.readEntryDetail(sourceUrl, entry.name, version, language);
            if (cancelled) return;
            if (!answer?.ok || answer.value?.status !== 'found') return;
            setImages(extractGallery(answer.value.markdown, answer.value.document));
          } catch {
            // The detail page remains usable without a gallery.
          }
        })();
        return () => { cancelled = true; };
      }, [entry.name, sourceUrl, version, language, ctx]);
      const visible = images.filter(image => !failed.includes(image.src));
      if (visible.length === 0) return null;
      return h('section', { className: 'dsh-store-gallerySection' },
        h('h3', { className: 'dsh-store-sectionTitle' }, t('screenshots')),
        h('div', { className: 'dsh-store-gallery', role: 'list', tabIndex: 0, 'aria-label': t('screenshots') },
          visible.map(image => h('figure', { className: 'dsh-store-galleryItem', role: 'listitem', key: image.src },
            h('img', {
              className: 'dsh-store-galleryImg',
              src: image.src,
              alt: image.alt === '' ? t('screenshots') : image.alt,
              loading: 'lazy',
              referrerPolicy: 'no-referrer',
              onError: () => setFailed(previous => previous.includes(image.src) ? previous : [...previous, image.src]),
            })))));
    }

    function useEntryPreview(entry, sourceUrl, ctx) {
      const [image, setImage] = useState(null);
      const language = languageOf(ctx);
      const version = entry.primaryVersion?.version;
      useEffect(() => {
        let cancelled = false;
        setImage(null);
        const market = ctx.remote?.pluginMarket;
        if (typeof sourceUrl !== 'string' || sourceUrl === '' || typeof version !== 'string' || typeof market?.readEntryDetail !== 'function') {
          return () => { cancelled = true; };
        }
        (async () => {
          try {
            const answer = await market.readEntryDetail(sourceUrl, entry.name, version, language);
            if (cancelled || !answer?.ok || answer.value?.status !== 'found') return;
            const next = bestPreview(extractGallery(answer.value.markdown, answer.value.document));
            if (next !== undefined) setImage(next);
          } catch {
            // A missing preview must not affect the card.
          }
        })();
        return () => { cancelled = true; };
      }, [entry.name, sourceUrl, version, language, ctx]);
      return image;
    }

    function EntryPreview({ entry, sourceUrl, t, ctx }) {
      const [failedSrc, setFailedSrc] = useState('');
      const image = useEntryPreview(entry, sourceUrl, ctx);
      if (image === null || image === undefined || failedSrc === image.src) return null;
      return h('span', { className: 'dsh-store-preview' },
        h('img', {
          className: 'dsh-store-previewImg',
          src: image.src,
          alt: image.alt === '' ? t('preview') : image.alt,
          loading: 'lazy',
          referrerPolicy: 'no-referrer',
          onError: () => setFailedSrc(image.src),
        }));
    }

    function EntryAction({ entry, title, t, install, openPackage, onAction }) {
      const status = entry.installation?.status ?? 'not-installed';
      const version = entry.primaryVersion;
      const compatibility = version?.compatibility;
      const run = (action) => {
        if (typeof onAction === 'function') onAction();
        if (action === 'open') {
          if (typeof openPackage === 'function') openPackage(entry.name);
          return;
        }
        if (typeof install === 'function') {
          install({
            spec: version.install.spec,
            registry: version.install.registry,
            title,
            version: version.version,
          });
        }
      };
      if (status !== 'not-installed' && status !== 'provided') {
        return h('button', {
          type: 'button',
          className: 'dsh-store-action',
          onClick: () => run('open'),
        }, status === 'update-available' ? t('updateAvailable') : t('open'));
      }
      if (status === 'provided') {
        return h('button', {
          type: 'button',
          className: 'dsh-store-action',
          onClick: () => run('open'),
        }, t('open'));
      }
      const compatible = version !== null && version !== undefined &&
        (compatibility?.compatible === true || compatibility?.exempted === true) &&
        typeof version.install?.spec === 'string';
      if (!compatible) {
        const title = compatibility?.compatible === false
          ? t('incompatibleWith', { version: compatibility.runtimeVersion })
          : t('incompatible');
        return h('button', {
          type: 'button',
          className: 'dsh-store-action',
          disabled: true,
          title,
        }, t('incompatible'));
      }
      return h('button', {
        type: 'button',
        className: 'dsh-store-action is-primary',
        onClick: () => run('install'),
      }, t('get'));
    }

    function FactRows({ entry, t, ctx }) {
      const rows = [];
      if (entry.primaryVersion !== null && entry.primaryVersion !== undefined) {
        rows.push({
          key: 'version',
          label: t('version'),
          value: entry.primaryVersion.version,
        });
      }
      if (typeof entry.homepage === 'string' && /^https?:\/\//iu.test(entry.homepage)) {
        rows.push({
          key: 'homepage',
          label: t('homepage'),
          value: h('a', { className: 'dsh-store-link', href: entry.homepage, target: '_blank', rel: 'noreferrer' }, entry.homepage),
        });
      }
      const repo = typeof entry.repository?.url === 'string' && /^https?:\/\//iu.test(entry.repository.url)
        ? entry.repository.url
        : null;
      if (repo !== null) {
        rows.push({
          key: 'repo',
          label: t('sourceCode'),
          value: h('a', { className: 'dsh-store-link', href: repo, target: '_blank', rel: 'noreferrer' }, repo),
        });
      }
      return rows.map(row => h('div', { className: 'dsh-store-fact', key: row.key },
        h('dt', null, row.label),
        h('dd', null, row.value)));
    }

    function EntryDetail({ entry, t, ctx, install, openPackage, onBack, onAction }) {
      const title = displayTitle(entry, ctx);
      const description = displayDescription(entry, ctx);
      const compatibility = entry.primaryVersion?.compatibility;
      const accent = accentFor(entry.name);
      return h(Fragment, null,
        h('button', { type: 'button', className: 'dsh-store-back', onClick: onBack },
          h(BackIcon),
          h('span', null, t('back'))),
        h('div', { className: 'dsh-store-detail' },
          h('div', {
            className: 'dsh-store-detailHead',
            style: { '--dsh-store-accent-a': accent[0], '--dsh-store-accent-b': accent[1] },
          },
            h(ShaderBackdrop),
            h(EntryIcon, { entry, size: 80 }),
            h('div', { className: 'dsh-store-detailHeadText' },
              h('h2', { className: 'dsh-store-detailTitle' }, title),
              typeof entry.name === 'string' && entry.name !== '' && entry.name !== title
                ? h('p', { className: 'dsh-store-package' }, entry.name)
                : null,
              typeof entry.author === 'string' && entry.author !== '' &&
                !(typeof entry.name === 'string' && entry.name.startsWith('@'))
                ? h('p', { className: 'dsh-store-author' }, t('by', { author: entry.author }))
                : null,
              h(EntryStats, { entry, t, ctx }),
              typeof entry.categoryTitle === 'string' && entry.categoryTitle !== ''
                ? h('span', { className: 'dsh-store-chip' }, entry.categoryTitle)
                : null),
            h(EntryAction, { entry, title, t, install, openPackage, onAction })),
          h(EntryGallery, { entry, t, ctx }),
          typeof entry.whatItDoes === 'string' && entry.whatItDoes !== ''
            ? h('section', { className: 'dsh-store-detailSection' },
                h('h3', { className: 'dsh-store-sectionTitle' }, t('whatItDoes')),
                h('p', { className: 'dsh-store-detailWhat' }, entry.whatItDoes))
            : null,
          typeof entry.whyForYou === 'string' && entry.whyForYou !== ''
            ? h('section', { className: 'dsh-store-detailSection' },
                h('h3', { className: 'dsh-store-sectionTitle' }, t('whyForYou')),
                h('p', { className: 'dsh-store-detailBody' }, entry.whyForYou))
            : null,
          h('p', { className: 'dsh-store-detailDescription' }, description === '' ? t('noDescription') : description),
          compatibility?.compatible === false
            ? h('p', { className: 'dsh-store-error' }, t('incompatibleReason', { version: compatibility.runtimeVersion }))
            : null,
          h('dl', { className: 'dsh-store-facts' },
            h(FactRows, { entry, t, ctx }))));
    }

    function PluginCard({ entry, t, ctx, install, openPackage, onOpen, onAction }) {
      const title = displayTitle(entry, ctx);
      const description = displayDescription(entry, ctx) || t('noDescription');
      const packageName = typeof entry.name === 'string' ? entry.name : '';
      const showPackage = packageName !== '' && packageName !== title;
      const showAuthor = !packageName.startsWith('@') && typeof entry.author === 'string' && entry.author !== '';
      const accent = accentFor(entry.name);
      return h('article', {
        className: 'dsh-store-card',
        style: { '--dsh-store-accent-a': accent[0], '--dsh-store-accent-b': accent[1] },
      },
        h('button', {
          type: 'button',
          className: 'dsh-store-cardMain',
          onClick: () => onOpen(entry),
        },
          h(EntryIcon, { entry }),
          h('span', { className: 'dsh-store-cardBody' },
            h('span', { className: 'dsh-store-title' }, title),
            showPackage ? h('span', { className: 'dsh-store-package' }, packageName) : null,
            showAuthor
              ? h('span', { className: 'dsh-store-author' }, t('by', { author: entry.author }))
              : null,
            h(EntryStats, { entry, t, ctx }),
            h('span', { className: 'dsh-store-desc' }, description))),
        h('div', { className: 'dsh-store-cardFoot' },
          typeof entry.categoryTitle === 'string' && entry.categoryTitle !== ''
            ? h('span', { className: 'dsh-store-chip' }, entry.categoryTitle)
            : h('span', { className: 'dsh-store-grow' }),
          h(EntryAction, { entry, title, t, install, openPackage, onAction })));
    }

    function FeedCard({ entry, t, ctx, install, openPackage, onOpen, onAction, onNext, sourceUrl }) {
      const title = displayTitle(entry, ctx);
      const description = displayDescription(entry, ctx);
      const packageName = typeof entry.name === 'string' ? entry.name : '';
      const showPackage = packageName !== '' && packageName !== title;
      const showAuthor = !packageName.startsWith('@') && typeof entry.author === 'string' && entry.author !== '';
      const accent = accentFor(entry.name);
      const what = typeof entry.whatItDoes === 'string' && entry.whatItDoes !== ''
        ? entry.whatItDoes
        : (description === '' ? t('noDescription') : description);
      return h('article', {
        className: 'dsh-store-feedCard',
        style: { '--dsh-store-accent-a': accent[0], '--dsh-store-accent-b': accent[1] },
      },
        h(ShaderBackdrop),
        h('button', {
          type: 'button',
          className: 'dsh-store-feedMain',
          onClick: () => onOpen(entry),
        },
          h(EntryPreview, { key: entry.name, entry, sourceUrl, t, ctx }),
          h('span', { className: 'dsh-store-feedHead' },
            h(EntryIcon, { entry, size: 56 }),
            h('span', { className: 'dsh-store-feedTitleWrap' },
              h('span', { className: 'dsh-store-feedTitle' }, title),
              showPackage ? h('span', { className: 'dsh-store-package' }, packageName) : null,
              showAuthor
                ? h('span', { className: 'dsh-store-author' }, t('by', { author: entry.author }))
                : null,
              h(EntryStats, { entry, t, ctx })),
            typeof entry.categoryTitle === 'string' && entry.categoryTitle !== ''
              ? h('span', { className: 'dsh-store-chip' }, entry.categoryTitle)
              : null),
          h('span', { className: 'dsh-store-kicker' }, t('whatItDoes')),
          h('span', { className: 'dsh-store-what' }, what),
          typeof entry.whyForYou === 'string' && entry.whyForYou !== ''
            ? h('span', { className: 'dsh-store-why' },
                h('span', { className: 'dsh-store-whyLabel' }, t('whyForYou')),
                h('span', { className: 'dsh-store-whyText' }, entry.whyForYou))
            : null),
        h('div', { className: 'dsh-store-feedActions' },
          h(EntryAction, { entry, title, t, install, openPackage, onAction }),
          h('button', { type: 'button', className: 'dsh-store-linkButton', onClick: onNext }, t('showAnother'))));
    }

    function FeaturedCard({ entry, t, ctx, install, openPackage, onOpen, onAction }) {
      const title = displayTitle(entry, ctx);
      const description = displayDescription(entry, ctx) || t('noDescription');
      const packageName = typeof entry.name === 'string' ? entry.name : '';
      const showPackage = packageName !== '' && packageName !== title;
      const showAuthor = !packageName.startsWith('@') && typeof entry.author === 'string' && entry.author !== '';
      const accent = accentFor(entry.name);
      return h('section', { className: 'dsh-store-featuredSection', 'aria-label': t('featured') },
        h('div', { className: 'dsh-store-featuredLabel' }, t('featured')),
        h('article', {
          className: 'dsh-store-featured',
          style: { '--dsh-store-accent-a': accent[0], '--dsh-store-accent-b': accent[1] },
        },
          h(ShaderBackdrop),
          h('button', {
            type: 'button',
            className: 'dsh-store-featuredMain',
            onClick: () => onOpen(entry),
          },
            h(EntryIcon, { entry, size: 72 }),
            h('span', { className: 'dsh-store-featuredBody' },
              h('span', { className: 'dsh-store-featuredTitle' }, title),
              showPackage ? h('span', { className: 'dsh-store-package' }, packageName) : null,
              showAuthor
                ? h('span', { className: 'dsh-store-author' }, t('by', { author: entry.author }))
                : null,
              h(EntryStats, { entry, t, ctx }),
              h('span', { className: 'dsh-store-featuredDesc' }, description))),
          h(EntryAction, { entry, title, t, install, openPackage, onAction })));
    }

    function StoreView(props) {
      const { t, install, openPackage, ctx } = props;
      const language = languageOf(ctx);

      const [mode, setMode] = useState(() => readStored(STORAGE.consent, false) === true ? 'today' : 'apps');
      const [selected, setSelected] = useState(null);
      const [feedback, setFeedback] = useState(() => normalizeFeedback(readStored(STORAGE.feedback, null)));
      const [consent, setConsent] = useState(() => readStored(STORAGE.consent, false) === true);
      const initialCache = consent ? loadFeedCache(language) : null;
      const [feed, setFeed] = useState(() => initialCache?.data ?? null);
      const [queue, setQueue] = useState(() => initialCache === null ? [] : cachedQueue(initialCache.data, feedback));
      const [feedLoading, setFeedLoading] = useState(false);
      const [feedError, setFeedError] = useState(null);

      const [indexes, setIndexes] = useState([]);
      const [indexesLoading, setIndexesLoading] = useState(true);
      const [indexError, setIndexError] = useState(null);
      const [selectedIndex, setSelectedIndex] = useState('');
      const [indexReload, setIndexReload] = useState(0);

      const [searchInput, setSearchInput] = useState('');
      const [searchText, setSearchText] = useState('');
      const [category, setCategory] = useState('');
      const [sortId, setSortId] = useState('default');
      const [browse, setBrowse] = useState({ data: null, loading: false, loadingMore: false, error: null });
      const [browseReload, setBrowseReload] = useState(0);
      const metaRef = useRef(null);
      const searchSeq = useRef(0);
      const indexSeq = useRef(0);
      const feedBusy = useRef(false);
      const searchInputRef = useRef(null);

      function updateFeedback(updater) {
        setFeedback(previous => {
          const next = updater(previous);
          if (next !== previous) writeStored(STORAGE.feedback, next);
          return next;
        });
      }

      function recordClick(entry) {
        if (!consent) return;
        const title = displayTitle(entry, ctx);
        updateFeedback(previous => addClick(previous, entry, title));
      }

      useEffect(() => {
        let cancelled = false;
        const seq = ++indexSeq.current;
        setIndexesLoading(true);
        setIndexError(null);
        (async () => {
          try {
            const answer = await ctx.remote.pluginMarket.listIndexes();
            if (cancelled || seq !== indexSeq.current) return;
            if (!answer.ok) {
              setIndexError(answer.error?.message || 'The index sources could not be read.');
              setIndexesLoading(false);
              return;
            }
            const list = Array.isArray(answer.value) ? answer.value : [];
            setIndexes(list);
            setSelectedIndex(previous => list.some(index => index.url === previous) ? previous : (list[0]?.url ?? ''));
            setIndexesLoading(false);
          } catch (error) {
            if (cancelled || seq !== indexSeq.current) return;
            setIndexError(messageOf(error));
            setIndexesLoading(false);
          }
        })();
        return () => {
          cancelled = true;
        };
      }, [indexReload]);

      useEffect(() => {
        const listeners = [];
        if (typeof ctx.remote?.$on === 'function') {
          try {
            listeners.push(ctx.remote.$on('plugin-manager/changed', () => setBrowseReload(value => value + 1)));
          } catch {
            // The event is advisory; the Store still has explicit controls.
          }
          try {
            listeners.push(ctx.remote.$on('plugin-market/changed', () => setIndexReload(value => value + 1)));
          } catch {
            // Older hosts may not broadcast this event.
          }
        }
        return () => {
          for (const dispose of listeners) {
            if (typeof dispose === 'function') {
              try {
                dispose();
              } catch {
                // The connection is already gone.
              }
            }
          }
        };
      }, []);

      useEffect(() => {
        if (mode !== 'today' || selected !== null || queue.length === 0 || !consent) return;
        const name = queue[0]?.name;
        if (typeof name !== 'string' || feedback.seen.includes(name)) return;
        updateFeedback(previous => previous.seen.includes(name)
          ? previous
          : { ...previous, seen: [...previous.seen, name].slice(-300) });
      }, [mode, selected, queue, consent, feedback.seen]);

      useEffect(() => {
        const timer = setTimeout(() => {
          setSearchText(searchInput.trim());
        }, 250);
        return () => clearTimeout(timer);
      }, [searchInput]);

      useEffect(() => {
        if (mode === 'search' && searchInputRef.current !== null) {
          searchInputRef.current.focus();
        }
      }, [mode]);

      useEffect(() => {
        if (mode === 'today') {
          searchSeq.current += 1;
          return;
        }
        if (selectedIndex === '') {
          searchSeq.current += 1;
          setBrowse({ data: null, loading: false, loadingMore: false, error: null });
          return;
        }
        const seq = ++searchSeq.current;
        setBrowse(previous => ({ ...previous, loading: true, loadingMore: false, error: null }));
        (async () => {
          try {
            const query = hostQuery({
              text: libraryQueryText(mode, searchText),
              category,
              sortId,
              metadata: metaRef.current,
              offset: 0,
              limit: PAGE_SIZE,
            });
            const answer = await ctx.remote.pluginMarket.search(selectedIndex, query);
            if (seq !== searchSeq.current) return;
            if (!answer.ok) {
              setBrowse(previous => ({
                ...previous,
                loading: false,
                error: answer.error?.message || 'Search failed.',
              }));
              return;
            }
            const value = answer.value;
            metaRef.current = value.metadata;
            setBrowse({ data: value, loading: false, loadingMore: false, error: null });
            if (category !== '' && !value.metadata.categories[category]) setCategory('');
            if (sortId.startsWith('key:') && !value.metadata.sortKeys[sortId.slice(4)]) setSortId('default');
          } catch (error) {
            if (seq !== searchSeq.current) return;
            setBrowse(previous => ({ ...previous, loading: false, error: messageOf(error) }));
          }
        })();
      }, [mode, selectedIndex, searchText, category, sortId, browseReload]);

      async function loadMore() {
        const current = browse.data;
        if (current === null || current.nextOffset === null || browse.loading || browse.loadingMore) return;
        const seq = ++searchSeq.current;
        setBrowse(previous => ({ ...previous, loadingMore: true, error: null }));
        try {
          const query = hostQuery({
            text: libraryQueryText(mode, searchText),
            category,
            sortId,
            metadata: current.metadata,
            offset: current.entries.length,
            limit: PAGE_SIZE,
            fetchedAt: current.fetchedAt,
          });
          const answer = await ctx.remote.pluginMarket.search(selectedIndex, query);
          if (seq !== searchSeq.current) return;
          if (!answer.ok) {
            setBrowse(previous => ({ ...previous, loadingMore: false, error: answer.error?.message || 'Search failed.' }));
            return;
          }
          if (answer.value.fetchedAt !== current.fetchedAt) {
            setBrowse(previous => ({ ...previous, loadingMore: false }));
            setBrowseReload(value => value + 1);
            return;
          }
          setBrowse(previous => previous.data === null
            ? { ...previous, loadingMore: false }
            : {
                ...previous,
                loadingMore: false,
                data: { ...answer.value, entries: [...previous.data.entries, ...answer.value.entries] },
              });
        } catch (error) {
          if (seq !== searchSeq.current) return;
          setBrowse(previous => ({ ...previous, loadingMore: false, error: messageOf(error) }));
        }
      }

      async function loadForYou() {
        if (feedBusy.current) return;
        feedBusy.current = true;
        setFeedLoading(true);
        setFeedError(null);
        try {
          const response = await fetch(apiPath(API_PATH), {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              language,
              consent: true,
              ...(selectedIndex === '' ? {} : { indexUrl: selectedIndex }),
              feedback: feedbackForHost(feedback),
            }),
          });
          let payload = null;
          try {
            payload = await response.json();
          } catch {
            payload = null;
          }
          if (!response.ok || payload === null || payload.ok !== true) {
            throw new Error(payload?.error?.message || `${response.status} ${response.statusText}`);
          }
          const data = { ...payload };
          delete data.ok;
          setFeed(data);
          saveFeedCache(language, data);
          setQueue(freshQueue(data, feedback));
        } catch (error) {
          setFeedError(messageOf(error));
        } finally {
          feedBusy.current = false;
          setFeedLoading(false);
        }
      }

      function enableForYou() {
        setConsent(true);
        writeStored(STORAGE.consent, true);
        void loadForYou();
      }

      function disableForYou() {
        setConsent(false);
        writeStored(STORAGE.consent, false);
        removeStored(STORAGE.feed);
        removeStored(STORAGE.feedback);
        setFeedback(emptyFeedback());
        setFeed(null);
        setQueue([]);
        setFeedError(null);
      }

      function chooseIndex(url) {
        if (url === selectedIndex) return;
        metaRef.current = null;
        setSelectedIndex(url);
        setCategory('');
        setSortId('default');
        setSearchInput('');
        setSearchText('');
        setSelected(null);
        setBrowse({ data: null, loading: true, loadingMore: false, error: null });
      }

      function switchMode(next) {
        if (next === mode) return;
        setSelected(null);
        setMode(next);
        setCategory('');
        setSortId('default');
        if (next !== 'today') {
          metaRef.current = null;
          setBrowse({ data: null, loading: true, loadingMore: false, error: null });
        }
      }

      function openEntry(entry, sourceUrl) {
        recordClick(entry);
        setSelected(typeof sourceUrl === 'string' && sourceUrl !== '' ? { ...entry, sourceUrl } : entry);
      }

      function nextFeed() {
        setQueue(previous => reorderByClicks(previous.slice(1), feedback));
      }

      const metadata = browse.data?.metadata;
      const categoryOptions = metadata === undefined
        ? []
        : Object.entries(metadata.categories ?? {})
            .map(([id, declaration]) => ({ id, title: localizeText(ctx, declaration.title) || id }))
            .sort((a, b) => a.title.localeCompare(b.title, language) || a.id.localeCompare(b.id));
      const sortOptions = metadata === undefined
        ? []
        : Object.entries(metadata.sortKeys ?? {})
            .map(([id, declaration]) => ({ id, title: localizeText(ctx, declaration.title) || id }))
            .sort((a, b) => a.title.localeCompare(b.title, language) || a.id.localeCompare(b.id));
      const entries = browse.data === null || browse.data === undefined
        ? []
        : browse.data.entries.map(entry => normalizeEntry(entry, browse.data.metadata, ctx));
      const selectedIndexInfo = indexes.find(index => index.url === selectedIndex);
      const selectedIndexTitle = selectedIndexInfo === undefined
        ? ''
        : (localizeText(ctx, selectedIndexInfo.title) || selectedIndexInfo.url);
      const learningCount = feedback.clicked.reduce((sum, item) => sum + (Number.isFinite(item.count) ? item.count : 1), 0);
      const defaultSortLabel = libraryQueryText(mode, searchText) === '' ? t('sortRecommended') : t('sortBestMatch');

      const topSwitcher = h('div', { className: 'dsh-store-switch', role: 'group', 'aria-label': t('title') },
        [
          { id: 'today', label: t('tabToday'), Icon: TodayIcon },
          { id: 'games', label: t('tabGames'), Icon: GamesIcon },
          { id: 'apps', label: t('tabApps'), Icon: AppsIcon },
          { id: 'search', label: t('tabSearch'), Icon: SearchIcon },
        ].map(tab => h('button', {
          key: tab.id,
          type: 'button',
          className: 'dsh-store-switchBtn',
          'aria-pressed': mode === tab.id,
          onClick: () => switchMode(tab.id),
        },
          h(tab.Icon),
          h('span', null, tab.label))));

      if (selected !== null) {
        return h('div', { className: 'dsh-store-root' },
          h('style', null, STYLE),
          h(EntryDetail, {
            entry: selected,
            t,
            ctx,
            install,
            openPackage,
            onBack: () => setSelected(null),
            onAction: () => recordClick(selected),
          }));
      }

      if (mode !== 'today') {
        const browseBody = (() => {
          if (indexesLoading) {
            return h('div', { className: 'dsh-store-loader', role: 'status' }, h(Spinner), h('span', null, t('loading')));
          }
          if (indexError !== null) {
            return h('div', { className: 'dsh-store-errorBox', role: 'alert' },
              h('p', { className: 'dsh-store-errorTitle' }, t('libraryErrorTitle')),
              h('p', { className: 'dsh-store-error' }, indexError),
              h('div', { className: 'dsh-store-row' },
                h('button', { type: 'button', className: 'dsh-store-action', onClick: () => setIndexReload(value => value + 1) }, t('retry'))));
          }
          if (indexes.length === 0) {
            return h('div', { className: 'dsh-store-empty' },
              h('h2', { className: 'dsh-store-sectionTitle' }, t('noIndexesTitle')),
              h('p', { className: 'dsh-store-muted' }, t('noIndexesBody')));
          }
          const hasData = browse.data !== null && browse.data !== undefined;
          const canFeature = hasData && (mode === 'apps' || mode === 'games') && category === '' && sortId === 'default';
          const featuredIndex = canFeature
            ? entries.findIndex(entry => entry.primaryVersion?.compatibility?.compatible === true || entry.primaryVersion?.compatibility?.exempted === true)
            : -1;
          const featuredEntry = featuredIndex >= 0 ? entries[featuredIndex] : null;
          const gridEntries = featuredEntry === null ? entries : entries.filter((_, index) => index !== featuredIndex);
          return h(Fragment, null,
            h('div', { className: 'dsh-store-libraryHeader' },
              mode === 'search'
                ? h('div', { className: 'dsh-store-searchRow' },
                    h('label', { className: 'dsh-store-search' },
                      h(SearchIcon),
                      h('span', { className: 'dsh-store-srOnly' }, t('searchLabel')),
                      h('input', {
                        ref: searchInputRef,
                        type: 'search',
                        value: searchInput,
                        placeholder: t('searchPlaceholder'),
                        autoComplete: 'off',
                        onChange: event => setSearchInput(event.target.value),
                      })))
                : null,
              categoryOptions.length > 0
                ? h('div', { className: 'dsh-store-categoryBar', role: 'group', 'aria-label': t('categoryLabel') },
                    h('button', {
                      type: 'button',
                      className: 'dsh-store-categoryChip',
                      'aria-pressed': category === '',
                      onClick: () => setCategory(''),
                    }, t('allCategories')),
                    categoryOptions.map(option => h('button', {
                      key: option.id,
                      type: 'button',
                      className: 'dsh-store-categoryChip',
                      'aria-pressed': category === option.id,
                      onClick: () => setCategory(option.id),
                    }, option.title)))
                : null,
              h('div', { className: 'dsh-store-controls' },
                h('select', {
                  className: 'dsh-store-select',
                  'aria-label': t('sortLabel'),
                  value: sortId,
                  onChange: event => setSortId(event.target.value),
                },
                  h('option', { value: 'default' }, defaultSortLabel),
                  h('option', { value: 'published' }, t('sortNewest')),
                  sortOptions.map(option => h('option', { key: option.id, value: `key:${option.id}` }, option.title))),
                indexes.length > 1
                  ? h('select', {
                      className: 'dsh-store-select',
                      'aria-label': t('indexLabel'),
                      title: selectedIndexTitle,
                      value: selectedIndex,
                      onChange: event => chooseIndex(event.target.value),
                    },
                      indexes.map(index => h('option', { key: index.url, value: index.url },
                        localizeText(ctx, index.title) || index.url)))
                  : null)),
            h('div', { className: 'dsh-store-statusRow', role: 'status' },
              browse.loading
                ? h(Fragment, null, h(Spinner), h('span', null, t('loading')))
                : hasData
                  ? h('span', null, t('resultCount', { count: formatCount(browse.data.total, language) }))
                  : null),
            browse.error !== null
              ? h('div', { className: 'dsh-store-notice', role: 'alert' },
                  h('span', null, browse.error),
                  h('button', { type: 'button', className: 'dsh-store-linkButton', onClick: () => setBrowseReload(value => value + 1) }, t('retry')))
              : null,
            !hasData
              ? (browse.loading
                  ? null
                  : browse.error !== null
                    ? null
                    : h('div', { className: 'dsh-store-empty' }, h('p', { className: 'dsh-store-muted' }, t('resultEmpty'))))
              : entries.length === 0
                ? h('div', { className: 'dsh-store-empty' }, h('p', { className: 'dsh-store-muted' }, t('resultEmpty')))
                : h(Fragment, null,
                    featuredEntry !== null
                      ? h(FeaturedCard, {
                          key: 'featured',
                          entry: featuredEntry,
                          t,
                          ctx,
                          install,
                          openPackage,
                          onOpen: entry => openEntry(entry, selectedIndex),
                          onAction: () => recordClick(featuredEntry),
                        })
                      : null,
                    gridEntries.length > 0
                      ? h('div', { className: 'dsh-store-grid' },
                          gridEntries.map(entry => h(PluginCard, {
                            key: entry.name,
                            entry,
                            t,
                            ctx,
                            install,
                            openPackage,
                            onOpen: entry => openEntry(entry, selectedIndex),
                            onAction: () => recordClick(entry),
                          })))
                      : null,
                    browse.data.nextOffset !== null
                      ? h('div', { className: 'dsh-store-row dsh-store-center' },
                          h('button', {
                            type: 'button',
                            className: 'dsh-store-action',
                            disabled: browse.loadingMore,
                            onClick: () => void loadMore(),
                          }, browse.loadingMore ? t('loading') : t('loadMore')))
                      : null));
        })();
        return h('div', { className: 'dsh-store-root' },
          h('style', null, STYLE),
          topSwitcher,
          browseBody);
      }

      const forYouBody = (() => {
        if (!consent) {
          return h('div', { className: 'dsh-store-intro' },
            h('h2', { className: 'dsh-store-introTitle' }, t('forYouIntroTitle')),
            h('p', { className: 'dsh-store-introBody' }, t('forYouIntroBody')),
            h('p', { className: 'dsh-store-note' }, t('forYouConsentNote')),
            h('div', { className: 'dsh-store-row' },
              h('button', { type: 'button', className: 'dsh-store-action is-primary', onClick: enableForYou }, t('forYouEnable'))));
        }
        if (feedLoading && feed === null) {
          return h('div', { className: 'dsh-store-loader', role: 'status' },
            h(Spinner),
            h('span', null, t('buildingFeed')));
        }
        if (feed === null) {
          if (feedError !== null) {
            return h('div', { className: 'dsh-store-errorBox', role: 'alert' },
              h('p', { className: 'dsh-store-errorTitle' }, t('forYouErrorTitle')),
              h('p', { className: 'dsh-store-error' }, feedError),
              h('div', { className: 'dsh-store-row' },
                h('button', { type: 'button', className: 'dsh-store-action', onClick: () => void loadForYou() }, t('retry')),
                h('button', { type: 'button', className: 'dsh-store-linkButton', onClick: disableForYou, title: t('forYouDisableHint') }, t('forYouDisable'))));
          }
          return h('div', { className: 'dsh-store-intro' },
            h('h2', { className: 'dsh-store-introTitle' }, t('forYouIntroTitle')),
            h('p', { className: 'dsh-store-introBody' }, t('forYouBuildHint')),
            h('div', { className: 'dsh-store-row' },
              h('button', { type: 'button', className: 'dsh-store-action is-primary', onClick: () => void loadForYou() }, t('forYouBuild')),
              h('button', { type: 'button', className: 'dsh-store-linkButton', onClick: disableForYou, title: t('forYouDisableHint') }, t('forYouDisable'))));
        }
        const profileSummary = typeof feed.profile?.summary === 'string' ? feed.profile.summary : '';
        const sessionCount = Number.isFinite(feed.sessionCount) ? feed.sessionCount : 0;
        const current = queue[0];
        const metaParts = [];
        if (sessionCount > 0) {
          metaParts.push(sessionCount === 1 ? t('forYouSessionsOne') : t('forYouSessions', { count: sessionCount }));
        }
        if (learningCount > 0) {
          metaParts.push(learningCount === 1 ? t('forYouLearningOne') : t('forYouLearning', { count: learningCount }));
        }
        const hasContext = profileSummary !== '' || metaParts.length > 0;
        return h(Fragment, null,
          h('div', { className: 'dsh-store-feedActionsRow' },
            h('button', {
              type: 'button',
              className: 'dsh-store-action',
              disabled: feedLoading,
              onClick: () => void loadForYou(),
            }, feedLoading ? t('refreshing') : t('forYouRefresh')),
            h('button', {
              type: 'button',
              className: 'dsh-store-linkButton',
              onClick: disableForYou,
              title: t('forYouDisableHint'),
            }, t('forYouDisable'))),
          typeof feed.notice === 'string' && feed.notice !== ''
            ? h('p', { className: 'dsh-store-notice', role: 'status' }, feed.notice)
            : null,
          feedError !== null
            ? h('div', { className: 'dsh-store-notice', role: 'alert' },
                h('span', null, feedError),
                h('button', { type: 'button', className: 'dsh-store-linkButton', onClick: () => void loadForYou() }, t('retry')))
            : null,
          current === undefined
            ? h('div', { className: 'dsh-store-empty' },
                h('p', { className: 'dsh-store-muted' }, !Array.isArray(feed.picks) || feed.picks.length === 0 ? t('forYouEmpty') : t('forYouEnd')))
            : h(FeedCard, {
                key: current.name,
                entry: current,
                t,
                ctx,
                install,
                openPackage,
                sourceUrl: feed.indexUrl,
                onOpen: entry => openEntry(entry, feed.indexUrl),
                onAction: () => recordClick(current),
                onNext: nextFeed,
              }),
          hasContext
            ? h('div', { className: 'dsh-store-context' },
                profileSummary !== '' || sessionCount > 0
                  ? h('h2', { className: 'dsh-store-sectionTitle' }, t('forYouBecause'))
                  : null,
                profileSummary !== ''
                  ? h('p', { className: 'dsh-store-contextText' }, profileSummary)
                  : null,
                metaParts.length > 0
                  ? h('p', { className: 'dsh-store-meta' }, metaParts.join(' · '))
                  : null)
            : null);
      })();

      return h('div', { className: 'dsh-store-root' },
        h('style', null, STYLE),
        topSwitcher,
        forYouBody);
    }

    const STYLE = `
.dsh-store-root{display:flex;flex-direction:column;gap:16px;min-width:0;color:var(--dsw-alias-label-primary);}
.dsh-store-root *{box-sizing:border-box;}
.dsh-store-root button:focus-visible,.dsh-store-root select:focus-visible,.dsh-store-root input:focus-visible,.dsh-store-root a:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}
.dsh-store-root .dsh-store-gallery:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}
.dsh-store-srOnly{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
.dsh-store-switch{display:inline-flex;align-self:flex-start;gap:4px;max-width:100%;padding:4px;overflow-x:auto;border:1px solid var(--dsw-alias-border-l1);border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l1));border-radius:999px;background:var(--dsw-alias-bg-layer-2);background:linear-gradient(120deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,var(--dsw-alias-bg-layer-2)),color-mix(in srgb,var(--dsw-alias-state-success-primary,var(--dsw-alias-brand-primary)) 8%,var(--dsw-alias-bg-layer-2)));box-shadow:0 8px 24px color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent),inset 0 1px 0 color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);-webkit-backdrop-filter:blur(18px) saturate(150%);backdrop-filter:blur(18px) saturate(150%);}
.dsh-store-switchBtn{display:inline-flex;flex:none;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 14px;border:1px solid transparent;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;font-weight:500;line-height:20px;white-space:nowrap;cursor:pointer;transition:background .18s ease,color .18s ease,border-color .18s ease,box-shadow .18s ease;}
.dsh-store-switchBtn svg{flex:none;display:block;width:18px;height:18px;}
.dsh-store-switchBtn:hover{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,transparent);}
.dsh-store-switchBtn[aria-pressed="true"]{background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 88%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--dsw-alias-border-l1));color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:0 4px 14px color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent);}
.dsh-store-switchBtn[aria-pressed="true"] svg{color:var(--dsw-alias-brand-primary);}
.dsh-store-libraryHeader{display:flex;flex-wrap:wrap;align-items:center;gap:10px;min-width:0;}
.dsh-store-searchRow{display:flex;flex:1 1 100%;min-width:0;}
.dsh-store-searchRow .dsh-store-search{flex:1 1 auto;max-width:100%;}
.dsh-store-categoryBar{display:flex;flex:1 1 100%;align-items:center;gap:6px;min-width:0;padding:2px 0;overflow-x:auto;scrollbar-width:thin;}
.dsh-store-categoryChip{display:inline-flex;flex:none;align-items:center;height:32px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 82%,transparent);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:18px;white-space:nowrap;cursor:pointer;transition:background .16s ease,color .16s ease,border-color .16s ease;}
.dsh-store-categoryChip:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l3);}
.dsh-store-categoryChip[aria-pressed="true"]{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);font-weight:600;}
.dsh-store-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-left:auto;}
.dsh-store-search{display:flex;flex:1 1 260px;align-items:center;gap:8px;min-width:220px;height:38px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 84%,transparent);color:var(--dsw-alias-label-secondary);-webkit-backdrop-filter:blur(14px) saturate(150%);backdrop-filter:blur(14px) saturate(150%);}
.dsh-store-search:focus-within{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;}
.dsh-store-search input{flex:1;min-width:0;padding:0;border:0;outline:none;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;line-height:20px;}
.dsh-store-search input::placeholder{color:var(--dsw-alias-label-tertiary);}
.dsh-store-select{max-width:220px;height:36px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;}
.dsh-store-inlineIcon{flex:none;display:block;}
.dsh-store-statusRow{display:flex;align-items:center;gap:8px;min-height:20px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}
.dsh-store-center{justify-content:center;}
.dsh-store-grow{flex:1;}
.dsh-store-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;align-items:start;}
.dsh-store-card{display:flex;flex-direction:column;gap:12px;min-width:0;padding:14px;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(145deg,color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 10%,transparent),color-mix(in srgb,var(--dsh-store-accent-b,var(--dsw-alias-brand-primary)) 4%,transparent) 42%,transparent 70%);box-shadow:0 6px 20px color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);transition:border-color .18s ease,box-shadow .18s ease;}
.dsh-store-card:hover{border-color:color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 35%,var(--dsw-alias-border-l2));box-shadow:0 12px 30px color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent);}
.dsh-store-cardMain{display:flex;align-items:flex-start;gap:12px;width:100%;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.dsh-store-cardBody{display:flex;flex:1;flex-direction:column;gap:2px;min-width:0;}
.dsh-store-icon{display:inline-flex;flex:none;align-items:center;justify-content:center;width:40px;height:40px;overflow:hidden;border:0.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-lg);color:var(--dsw-alias-label-secondary);}
.dsh-store-iconImg{width:100%;height:100%;object-fit:contain;}
.dsh-store-title{font-size:14px;font-weight:500;line-height:20px;overflow-wrap:anywhere;}
.dsh-store-author{margin:2px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.dsh-store-package{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-stats{display:inline-flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;font-variant-numeric:tabular-nums;}
.dsh-store-stat{display:inline-flex;align-items:center;gap:2px;white-space:nowrap;}
.dsh-store-desc{display:-webkit-box;overflow:hidden;margin-top:4px;font-size:13px;line-height:18px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;-webkit-box-orient:vertical;-webkit-line-clamp:2;}
.dsh-store-cardFoot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;}
.dsh-store-chip{display:inline-flex;align-items:center;max-width:100%;padding:2px 8px;overflow:hidden;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;text-overflow:ellipsis;white-space:nowrap;}
.dsh-store-action{display:inline-flex;flex:none;align-items:center;justify-content:center;min-height:30px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:400;line-height:20px;white-space:nowrap;cursor:pointer;}
.dsh-store-action:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);}
.dsh-store-action.is-primary{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-1);background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-bg-layer-1)),color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-1)));color:var(--dsw-alias-brand-primary);font-weight:600;box-shadow:0 4px 14px color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent);}
.dsh-store-action.is-primary:hover:not(:disabled){background:var(--dsw-alias-bg-layer-1);background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,var(--dsw-alias-bg-layer-1)),color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,var(--dsw-alias-bg-layer-1)));}
.dsh-store-action:disabled{opacity:.5;cursor:not-allowed;}
.dsh-store-linkButton{padding:4px 2px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:20px;cursor:pointer;}
.dsh-store-linkButton:hover{color:var(--dsw-alias-label-primary);text-decoration:underline;}
.dsh-store-muted{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.dsh-store-meta{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-error{color:var(--dsw-alias-state-error-primary);font-size:13px;line-height:20px;overflow-wrap:anywhere;}
.dsh-store-errorBox{display:flex;flex-direction:column;gap:8px;padding:16px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);}
.dsh-store-errorTitle{margin:0;font-size:14px;font-weight:500;line-height:20px;}
.dsh-store-notice{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0;padding:10px 12px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow-wrap:anywhere;}
.dsh-store-errorBox .dsh-store-notice{padding:0;background:transparent;}
.dsh-store-loader{display:flex;align-items:center;justify-content:center;gap:8px;padding:48px 0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;}
.dsh-store-spinner{display:inline-block;flex:none;width:14px;height:14px;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:dsh-store-spin .8s linear infinite;}
@keyframes dsh-store-spin{to{transform:rotate(360deg);}}
.dsh-store-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:48px 0;text-align:center;}
.dsh-store-empty .dsh-store-action{margin-top:4px;}
.dsh-store-intro{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:10px;padding:22px;border:1px solid var(--dsw-alias-border-l1);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-1)) 0%,var(--dsw-alias-bg-layer-1) 65%);box-shadow:0 12px 32px color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent);}
.dsh-store-introTitle{margin:0;font-size:18px;font-weight:500;line-height:26px;}
.dsh-store-introBody{margin:0;font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-note{margin:0;padding:10px 12px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.dsh-store-feedActionsRow{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;}
.dsh-store-context{display:flex;flex-direction:column;gap:6px;padding-top:12px;border-top:0.5px solid var(--dsw-alias-border-l2);min-width:0;}
.dsh-store-contextText{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.dsh-store-featuredSection{display:flex;flex-direction:column;gap:8px;min-width:0;}
.dsh-store-featuredLabel{font-size:12px;font-weight:600;line-height:18px;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-brand-primary);}
.dsh-store-featured{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:18px;padding:22px;border:1px solid var(--dsw-alias-border-l1);border-color:color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 28%,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(135deg,color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 20%,var(--dsw-alias-bg-layer-1)) 0%,color-mix(in srgb,var(--dsh-store-accent-b,var(--dsw-alias-brand-primary)) 8%,var(--dsw-alias-bg-layer-1)) 52%,var(--dsw-alias-bg-layer-1) 78%);box-shadow:0 16px 40px color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 14%,transparent),0 2px 8px color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);-webkit-backdrop-filter:blur(20px) saturate(140%);backdrop-filter:blur(20px) saturate(140%);}
.dsh-store-featuredMain{display:flex;flex:1 1 320px;align-items:flex-start;gap:16px;min-width:0;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.dsh-store-featuredBody{display:flex;flex:1;flex-direction:column;gap:4px;min-width:0;}
.dsh-store-featuredTitle{font-size:22px;font-weight:600;line-height:30px;overflow-wrap:anywhere;}
.dsh-store-featuredDesc{display:-webkit-box;overflow:hidden;margin-top:4px;font-size:14px;line-height:21px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;-webkit-box-orient:vertical;-webkit-line-clamp:3;}
.dsh-store-featured > .dsh-store-action{align-self:center;}
.dsh-store-shader{position:absolute;inset:0;z-index:0;display:block;overflow:hidden;border-radius:inherit;pointer-events:none;}
.dsh-store-shaderCanvas{position:absolute;inset:0;display:block;width:100%;height:100%;}
.dsh-store-shaderGlass{position:absolute;inset:0;display:block;background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 64%,transparent);-webkit-backdrop-filter:blur(22px) saturate(155%);backdrop-filter:blur(22px) saturate(155%);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);}
.dsh-store-featured > :not(.dsh-store-shader),.dsh-store-feedCard > :not(.dsh-store-shader),.dsh-store-detailHead > :not(.dsh-store-shader){position:relative;z-index:1;}
.dsh-store-preview{display:block;width:100%;max-height:260px;overflow:hidden;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-2);aspect-ratio:16/9;}
.dsh-store-previewImg{display:block;width:100%;height:100%;object-fit:cover;object-position:top center;background:var(--dsw-alias-bg-layer-2);}
.dsh-store-sectionTitle{margin:0;font-size:14px;font-weight:500;line-height:20px;}
.dsh-store-feedCard{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;gap:14px;padding:22px;border:1px solid var(--dsw-alias-border-l1);border-color:color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 28%,var(--dsw-alias-border-l1));border-top:3px solid var(--dsw-alias-brand-primary);border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(135deg,color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 18%,var(--dsw-alias-bg-layer-1)) 0%,color-mix(in srgb,var(--dsh-store-accent-b,var(--dsw-alias-brand-primary)) 7%,var(--dsw-alias-bg-layer-1)) 55%,var(--dsw-alias-bg-layer-1) 80%);box-shadow:0 18px 46px color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 14%,transparent),0 2px 10px color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);}
.dsh-store-feedMain{display:flex;flex-direction:column;gap:12px;width:100%;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.dsh-store-feedHead{display:flex;align-items:flex-start;gap:12px;min-width:0;}
.dsh-store-feedTitleWrap{display:flex;flex:1;flex-direction:column;gap:2px;min-width:0;}
.dsh-store-feedTitle{font-size:20px;font-weight:500;line-height:28px;overflow-wrap:anywhere;}
.dsh-store-kicker{display:block;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-what{display:block;font-size:18px;font-weight:500;line-height:26px;overflow-wrap:anywhere;}
.dsh-store-why{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-2);}
.dsh-store-whyLabel{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-whyText{font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-feedActions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}
.dsh-store-back{display:inline-flex;align-items:center;align-self:flex-start;gap:4px;padding:2px 0;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:20px;cursor:pointer;}
.dsh-store-back:hover{color:var(--dsw-alias-label-primary);}
.dsh-store-detail{display:flex;flex-direction:column;gap:16px;min-width:0;}
.dsh-store-detailHead{position:relative;overflow:hidden;isolation:isolate;display:flex;align-items:flex-start;gap:16px;min-width:0;padding:20px;border:1px solid var(--dsw-alias-border-l1);border-color:color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 28%,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(135deg,color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 18%,var(--dsw-alias-bg-layer-1)) 0%,var(--dsw-alias-bg-layer-1) 65%);box-shadow:0 16px 40px color-mix(in srgb,var(--dsh-store-accent-a,var(--dsw-alias-brand-primary)) 12%,transparent);}
.dsh-store-detailHeadText{display:flex;flex:1;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;}
.dsh-store-detailTitle{margin:0;font-size:24px;font-weight:600;line-height:32px;overflow-wrap:anywhere;}
.dsh-store-detailDescription{margin:0;font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-detailBody,.dsh-store-detailWhat{margin:0;font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-detailWhat{font-size:16px;line-height:24px;color:var(--dsw-alias-label-primary);}
.dsh-store-detailSection{display:flex;flex-direction:column;gap:6px;}
.dsh-store-gallerySection{display:flex;flex-direction:column;gap:8px;min-width:0;}
.dsh-store-gallery{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 8px;scroll-snap-type:x proximity;}
.dsh-store-galleryItem{flex:0 0 auto;margin:0;min-width:0;scroll-snap-align:start;}
.dsh-store-galleryImg{display:block;max-width:min(420px,70vw);max-height:260px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-2);}
.dsh-store-facts{display:flex;flex-direction:column;margin:0;}
.dsh-store-fact{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:42px;padding:8px 2px;border-bottom:0.5px solid var(--dsw-alias-border-l2);}
.dsh-store-fact dt{flex:none;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);}
.dsh-store-fact dd{min-width:0;margin:0;font-size:13px;line-height:20px;text-align:end;overflow-wrap:anywhere;}
.dsh-store-link{color:var(--dsw-alias-link);text-decoration:none;overflow-wrap:anywhere;}
.dsh-store-link:hover{text-decoration:underline;}
@media (prefers-reduced-motion:reduce){.dsh-store-spinner{animation:none;}.dsh-store-switchBtn,.dsh-store-card,.dsh-store-categoryChip,.dsh-store-action{transition:none;}}
@media (max-width:600px){
  .dsh-store-select{max-width:100%;}
  .dsh-store-switch{align-self:stretch;}
  .dsh-store-switchBtn{flex:1 0 auto;}
  .dsh-store-libraryHeader{gap:8px;}
  .dsh-store-categoryBar{flex-basis:100%;}
  .dsh-store-controls{margin-left:0;}
  .dsh-store-search{flex-basis:100%;}
  .dsh-store-feedCard{padding:16px;}
  .dsh-store-preview{max-height:200px;}
  .dsh-store-feedTitle{font-size:18px;line-height:26px;}
  .dsh-store-what{font-size:16px;line-height:24px;}
  .dsh-store-featured{padding:16px;}
  .dsh-store-featuredTitle{font-size:20px;line-height:28px;}
  .dsh-store-detailHead{flex-wrap:wrap;padding:16px;}
  .dsh-store-detailHead .dsh-store-action{margin-left:auto;}
}
`;

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, STRINGS), 'dsh-store: dictionaries');
      const t = ctx.locale.bind(NS);
      function RegisteredStore(props) {
        return h(StoreView, { ...props, ctx });
      }
      ctx.slots.inject('plugins.tab', () => ctx.slots.register({
        name: 'plugins.tab',
        id: 'store',
        order: -2,
        label: () => t('title'),
        locale: NS,
      }, RegisteredStore));
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.pluginMarket'],
      apply,
    };
  },
});
