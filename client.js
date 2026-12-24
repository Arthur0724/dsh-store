window.__ModuleLoader__.load({
  id: 'plugin-store',
  factory(require) {
    const React = require('react');
    const { Fragment, useEffect, useMemo, useRef, useState } = React;
    const h = React.createElement;

    const markdownPrimitives = (() => {
      for (const specifier of ['@deepseek-ai/dsh-client-ui-primitives/client', '@deepseek-ai/dsh-client-ui-primitives']) {
        try {
          const candidate = require(specifier);
          if (candidate !== null && typeof candidate === 'object'
            && typeof candidate.DetailDocument === 'function'
            && typeof candidate.detailDocumentState === 'function'
            && typeof candidate.useDetailDocumentLabels === 'function') {
            return candidate;
          }
        } catch {
          // An older build without the public markdown document falls back to this plugin's renderer.
        }
      }
      return null;
    })();

    const NS = 'dshStore';
    const API_PATH = 'api/dsh-store/for-you';
    const README_PATH = 'api/dsh-store/readme';
    const PAGE_SIZE = 40;
    const FEED_TTL_MS = 12 * 60 * 60 * 1000;
    const STORAGE = {
      feedback: 'dsh-store:v1:feedback',
      consent: 'dsh-store:v1:consent',
      feed: 'dsh-store:v1:feed',
      hideUnavailable: 'dsh-store:v1:hide-unavailable',
      installTasks: 'dsh-store:v1:install-tasks',
      installRegistry: 'dsh-store:v1:install-registry',
    };

    const STRINGS = {
      en: {
        title: 'Store',
        panelLabel: 'Plugin Store',
        pageTitle: 'Plugin Store',
        pageSubtitle: 'Preview and install plugins for your DSH workspace.',
        tabToday: 'Today',
        tabTop: 'Top',
        tabLibrary: 'Library',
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
        hideUnavailable: 'Hide unavailable',
        hiddenUnavailable: '{count} unavailable hidden',
        hiddenUnavailableHint: 'Hide plugins that cannot be installed on this DSH version.',
        allHidden: 'Every matching plugin is unavailable. Turn off “Hide unavailable” to show them.',
        sidebarGuideDescription: 'Browse, preview, and install plugins without leaving your conversation.',
        preview: 'Preview',
        previewOne: '1 preview',
        previews: '{count} previews',
        fullDescription: 'Full description',
        readmeFromGithub: 'README from GitHub',
        detailTitle: 'Description',
        detailLoading: 'Loading full description…',
        copy: 'Copy',
        copied: 'Copied',
        codeBlockTitle: 'Code',
        codeBlockWrap: 'Wrap',
        codeBlockUnwrap: 'Unwrap',
        detailFootnotes: 'Footnotes',
        topCaption: 'Ranked by the selected index.',
        showMorePicks: 'Show more picks',
        pickForYou: 'Picked for you',
        resultCount: '{count} plugins',
        starsTitle: 'GitHub stars',
        downloadsTotalTitle: 'npm downloads (all time)',
        downloadsWeeklyTitle: 'npm downloads (last 7 days)',
        loading: 'Loading plugins…',
        buildingFeed: 'Building your feed…',
        refreshing: 'Refreshing suggestions…',
        loadMore: 'Load more',
        retry: 'Retry',
        get: 'Install',
        open: 'Open',
        updateAvailable: 'Update available',
        incompatible: 'Not compatible',
        incompatibleWith: 'Needs DSH {version}',
        incompatibleReason: 'This plugin needs DSH {version}.',
        noDescription: 'No description.',
        back: 'Back',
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
        resultEmpty: 'No plugins match those filters.',
        details: 'Details',
        installDialogTitle: 'Install plugin',
        installDialogNote: 'Installing runs third-party code in your DSH profile. Only install plugins you trust.',
        installDialogSource: 'Install source',
        installDialogAction: 'Install',
        installDialogCancel: 'Cancel',
        installDialogInstalling: 'Installing…',
        installDialogDone: 'Installed',
        installDialogDoneRestart: 'Installed. Restart DSH to finish loading it.',
        installDialogFailed: 'Could not install this plugin.',
        installDialogClose: 'Close',
        installDialogRetry: 'Try again',
        installDialogCancelRun: 'Cancel install',
        installDialogCancelling: 'Cancelling…',
        installDialogScripts: 'Install scripts were blocked:',
        installDialogAllowScripts: 'Allow scripts and retry',
        installDialogNoManager: 'The plugin manager is unavailable.',
        installDialogBackgroundNote: 'It keeps running in the background, so you can close this dialog and keep browsing.',
        installQueueTitle: 'Downloads',
        installQueueAria: 'Background installs',
        installQueueActive: '{count} active',
        installQueueWaiting: '{count} waiting',
        installQueueNote: 'Installs run in the background. You can keep browsing.',
        installStageQueued: 'Waiting to start…',
        installStageConnecting: 'Connecting to source…',
        installStageDownloading: 'Downloading packages…',
        installStagePreparing: 'Preparing package…',
        installStageNeedsApproval: 'Waiting for approval',
        installStageUnknown: 'Install status unknown',
        installPackages: '{done}/{total} packages',
        installProgressLabel: 'Download progress',
        installDismissAction: 'Dismiss',
        installUnknownNote: 'The install may have finished, or the Host restarted. Check the Plugins page before retrying.',
        installNpmFallbackNote: 'Git source could not be prepared; using the published npm package {spec}.',
        installNpmFallbackDoneNote: 'Installed from the published npm package {spec} because the Git source could not be prepared.',
        installNpmFallbackFailedNote: 'Git source could not be prepared, and the npm fallback {spec} also failed.',
        installDialogRegistry: 'Registry',
        installRegistryAuto: 'Auto (recommended)',
        installRegistryField: 'Registry',
        installRegistryOfficial: 'Official npm',
        installRegistryMirror: 'Mainland China mirror',
        installRegistryDefault: 'DSH default',
        installRegistryAutoHint: 'Uses your DSH registry first, then retries another public registry if it is unreachable.',
        installRegistryPinnedPublicHint: 'This plugin pins {registry}; Auto tries it first, then retries the other public registry if needed.',
        installRegistryPinnedPrivateHint: 'This plugin pins a custom registry ({registry}); Auto tries only that registry.',
        installRegistryFixedHint: 'If this registry is unreachable, the Store also tries the other public registry.',
        installRegistryDshDefault: 'DSH default registry: {registry}',
        installRegistryUnavailableHint: 'DSH registry details are unavailable, so Auto uses the DSH default without changing registries.',
        installRegistryRetrying: 'Previous registry was unreachable; retrying with {registry}.',
        installRegistryTried: 'Registries tried: {registries}',
        installRegistryFallbackDone: 'Installed via {registry} after another registry was unreachable.',
        installStageChecking: 'Checking plugin package…',
        installStageNotPlugin: 'Not a DSH plugin',
        installNotPluginMissing: 'This index entry pins a Git repository with no package.json at that commit, so it cannot be a DSH plugin. It is a broken index entry, not a drive or Store problem.',
        installNotPluginManifest: 'This Git package has no dsh.bundle manifest, so it cannot be installed as a DSH plugin. It is a broken index entry, not a drive or Store problem.',
        durationSeconds: '{seconds}s',
        durationMinutes: '{minutes}m {seconds}s',
      },
      zh: {
        title: '商店',
        panelLabel: '插件商店',
        pageTitle: '插件商店',
        pageSubtitle: '预览并安装适用于你的 DSH 工作区的插件。',
        tabToday: '今天',
        tabTop: '排行',
        tabLibrary: '插件库',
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
        hideUnavailable: '隐藏不可用',
        hiddenUnavailable: '已隐藏 {count} 个不可用插件',
        hiddenUnavailableHint: '隐藏无法在当前 DSH 版本安装的插件。',
        allHidden: '匹配的插件均不可用。关闭“隐藏不可用”即可查看。',
        sidebarGuideDescription: '无需离开对话，即可浏览、预览并安装插件。',
        preview: '预览',
        previewOne: '1 张预览',
        previews: '{count} 张预览',
        fullDescription: '完整介绍',
        readmeFromGithub: 'README 来自 GitHub',
        detailTitle: '插件介绍',
        detailLoading: '正在加载完整介绍…',
        copy: '复制',
        copied: '已复制',
        codeBlockTitle: '代码',
        codeBlockWrap: '自动换行',
        codeBlockUnwrap: '取消换行',
        detailFootnotes: '脚注',
        topCaption: '按所选索引排序。',
        showMorePicks: '显示更多推荐',
        pickForYou: '为你精选',
        resultCount: '{count} 个插件',
        starsTitle: 'GitHub 星标',
        downloadsTotalTitle: 'npm 累计下载量',
        downloadsWeeklyTitle: 'npm 近 7 天下载量',
        loading: '正在加载插件…',
        buildingFeed: '正在生成推荐…',
        refreshing: '正在刷新推荐…',
        loadMore: '加载更多',
        retry: '重试',
        get: '安装',
        open: '打开',
        updateAvailable: '有可用更新',
        incompatible: '不兼容',
        incompatibleWith: '需要 DSH {version}',
        incompatibleReason: '此插件需要 DSH {version}。',
        noDescription: '暂无描述。',
        back: '返回',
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
        resultEmpty: '没有符合筛选条件的插件。',
        details: '详情',
        installDialogTitle: '安装插件',
        installDialogNote: '安装会运行第三方代码，并写入你的 DSH 配置。请只安装你信任的插件。',
        installDialogSource: '安装来源',
        installDialogAction: '安装',
        installDialogCancel: '取消',
        installDialogInstalling: '正在安装…',
        installDialogDone: '安装完成',
        installDialogDoneRestart: '安装完成。重启 DSH 后生效。',
        installDialogFailed: '无法安装此插件。',
        installDialogClose: '关闭',
        installDialogRetry: '重试',
        installDialogCancelRun: '取消安装',
        installDialogCancelling: '正在取消…',
        installDialogScripts: '以下安装脚本被拦截：',
        installDialogAllowScripts: '允许脚本并重试',
        installDialogNoManager: '插件管理器不可用。',
        installDialogBackgroundNote: '安装会在后台继续，你可以关闭此对话框继续浏览。',
        installQueueTitle: '下载',
        installQueueAria: '后台安装任务',
        installQueueActive: '{count} 个进行中',
        installQueueWaiting: '{count} 个等待中',
        installQueueNote: '安装在后台进行，你可以继续浏览。',
        installStageQueued: '等待开始…',
        installStageConnecting: '正在连接来源…',
        installStageDownloading: '正在下载软件包…',
        installStagePreparing: '正在准备插件包…',
        installStageNeedsApproval: '等待确认',
        installStageUnknown: '安装状态未知',
        installPackages: '{done}/{total} 个软件包',
        installProgressLabel: '下载进度',
        installDismissAction: '关闭',
        installUnknownNote: '安装可能已完成，或 Host 已重启。重试前请先检查“插件”页。',
        installNpmFallbackNote: 'Git 源码无法准备，改用已发布的 npm 软件包 {spec}。',
        installNpmFallbackDoneNote: 'Git 源码无法准备，已从已发布的 npm 软件包 {spec} 安装。',
        installNpmFallbackFailedNote: 'Git 源码无法准备，npm 备用软件包 {spec} 也安装失败。',
        installDialogRegistry: '软件源',
        installRegistryAuto: '自动（推荐）',
        installRegistryField: '软件源',
        installRegistryOfficial: 'npm 官方源',
        installRegistryMirror: '中国大陆镜像',
        installRegistryDefault: 'DSH 默认源',
        installRegistryAutoHint: '优先使用 DSH 配置的软件源；无法连接时自动重试另一个公共源。',
        installRegistryPinnedPublicHint: '该插件指定了 {registry}；自动模式会先尝试它，失败时再重试另一个公共源。',
        installRegistryPinnedPrivateHint: '该插件指定了自定义源（{registry}）；自动模式只尝试该源。',
        installRegistryFixedHint: '优先尝试所选源；无法连接时也会重试另一个公共源。',
        installRegistryDshDefault: 'DSH 默认源：{registry}',
        installRegistryUnavailableHint: '无法读取 DSH 的软件源配置；自动模式只使用 DSH 默认源。',
        installRegistryRetrying: '上一个软件源无法连接，正在改用 {registry} 重试。',
        installRegistryTried: '已尝试的软件源：{registries}',
        installRegistryFallbackDone: '其他软件源无法连接，已通过 {registry} 完成安装。',
        installStageChecking: '正在检查插件包…',
        installStageNotPlugin: '不是 DSH 插件',
        installNotPluginMissing: '该索引条目指向的 Git 仓库在此提交上没有 package.json，因此它不是可安装的 DSH 插件。这是索引条目本身的问题，与磁盘盘符或商店无关。',
        installNotPluginManifest: '该 Git 软件包没有 dsh.bundle 清单，因此不能作为 DSH 插件安装。这是索引条目本身的问题，与磁盘盘符或商店无关。',
        durationSeconds: '{seconds} 秒',
        durationMinutes: '{minutes} 分 {seconds} 秒',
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

    function packageParts(name) {
      const full = typeof name === 'string' ? name.trim() : '';
      if (full.startsWith('@')) {
        const slash = full.indexOf('/');
        if (slash > 1 && slash < full.length - 1) {
          return { full, scope: full.slice(0, slash), base: full.slice(slash + 1) };
        }
      }
      return { full, scope: '', base: full };
    }

    function titleScopeCandidates(entry, parts) {
      const candidates = new Set();
      if (typeof parts?.scope === 'string' && parts.scope !== '') {
        candidates.add(parts.scope.replace(/^@/u, '').toLowerCase());
      }
      const author = entry?.author;
      if (typeof author === 'string' && author.trim() !== '') {
        candidates.add(author.trim().replace(/^@/u, '').toLowerCase());
      } else if (author !== null && typeof author === 'object') {
        for (const key of ['name', 'login']) {
          if (typeof author[key] === 'string' && author[key].trim() !== '') {
            candidates.add(author[key].trim().replace(/^@/u, '').toLowerCase());
          }
        }
      }
      const repository = httpUrl(entry?.repository?.url);
      if (repository !== '') {
        try {
          const owner = new URL(repository).pathname.split('/').filter(Boolean)[0];
          if (typeof owner === 'string' && owner !== '') candidates.add(owner.toLowerCase());
        } catch {
          // A malformed repository link simply contributes no prefix candidate.
        }
      }
      return candidates;
    }

    function stripTitleScope(value, entry, parts) {
      const text = String(value ?? '').trim();
      if (text === '') return '';
      const slash = text.indexOf('/');
      if (slash <= 0 || slash >= text.length - 1) return text;
      const prefix = text.slice(0, slash);
      const suffix = text.slice(slash + 1).trim();
      if (suffix === '') return text;
      if (prefix.startsWith('@')) return suffix;
      if (titleScopeCandidates(entry, parts).has(prefix.toLowerCase())) return suffix;
      return text;
    }

    function displayTitle(entry, ctx) {
      const parts = packageParts(entry?.name);
      const raw = localizeText(ctx, entry?.title);
      if (raw !== '') {
        const rawParts = packageParts(raw);
        if (rawParts.full === parts.full && parts.base !== '') return parts.base;
        const stripped = stripTitleScope(raw, entry, parts);
        return stripped !== '' ? stripped : (parts.base || raw);
      }
      return parts.base || parts.full || '';
    }

    function httpUrl(value) {
      if (typeof value !== 'string') return '';
      const cleaned = value.trim().replace(/^git\+/iu, '');
      return /^https?:\/\//iu.test(cleaned) ? cleaned : '';
    }

    function githubRepositoryParts(value) {
      const address = httpUrl(value);
      if (address === '') return undefined;
      try {
        const parsed = new URL(address);
        if (parsed.hostname.toLowerCase() !== 'github.com') return undefined;
        const segments = parsed.pathname.split('/').filter(segment => segment !== '');
        if (segments.length < 2) return undefined;
        const repo = segments[1].replace(/\.git$/iu, '');
        if (segments[0] === '' || repo === '') return undefined;
        return { owner: segments[0], repo };
      } catch {
        return undefined;
      }
    }

    function linkHost(value) {
      try {
        return new URL(value).hostname.replace(/^www\./iu, '');
      } catch {
        return '';
      }
    }

    const CATEGORY_TONE_RULES = [
      { pattern: /theme|skin|appearance|style|wallpaper|visual|look|主题|皮肤|外观|壁纸|样式/iu, a: '#ff5fa2', b: '#8b5cf6' },
      { pattern: /model|agent|llm|\bai\b|模型|智能体/iu, a: '#4e7cff', b: '#6366f1' },
      { pattern: /memory|knowledge|context|research|learn|记忆|知识|上下文/iu, a: '#7c5cff', b: '#b06bff' },
      { pattern: /file|data|storage|archive|backup|文件|数据|存储/iu, a: '#0ea5a4', b: '#22c55e' },
      { pattern: /office|document|spreadsheet|slide|pdf|note|办公|文档|表格|笔记/iu, a: '#12b76a', b: '#84cc16' },
      { pattern: /dev|code|workflow|terminal|build|git|开发|工作流|终端|代码/iu, a: '#f97316', b: '#f59e0b' },
      { pattern: /web|search|browser|network|http|联网|搜索|网络/iu, a: '#06b6d4', b: '#3b82f6' },
      { pattern: /media|creation|image|video|audio|art|design|music|媒体|创作|图像|视频|音频|设计/iu, a: '#fb7185', b: '#f43f5e' },
      { pattern: /fun|life|game|play|pet|entertain|娱乐|生活|游戏|宠物/iu, a: '#f59e0b', b: '#eab308' },
      { pattern: /workbench|desktop|\bui\b|layout|window|widget|panel|工作台|桌面|界面|布局|组件/iu, a: '#3b82f6', b: '#8b5cf6' },
      { pattern: /security|privacy|auth|secret|permission|安全|隐私|权限/iu, a: '#ef4444', b: '#f97316' },
      { pattern: /money|finance|billing|cost|price|market|财务|计费|价格/iu, a: '#eab308', b: '#f97316' },
      { pattern: /message|alert|notification|chat|mail|connector|消息|通知|聊天|邮件/iu, a: '#38bdf8', b: '#6366f1' },
    ];
    const FALLBACK_TONES = [
      ['#4e7cff', '#8b5cf6'],
      ['#0ea5a4', '#22d3ee'],
      ['#f472b6', '#a855f7'],
      ['#f59e0b', '#fb7185'],
      ['#22c55e', '#14b8a6'],
      ['#818cf8', '#e879f9'],
    ];

    function categoryTone(entry) {
      const text = `${entry?.category ?? ''} ${entry?.categoryTitle ?? ''}`.trim();
      if (text !== '') {
        for (const rule of CATEGORY_TONE_RULES) {
          if (rule.pattern.test(text)) return { a: rule.a, b: rule.b };
        }
        let hash = 0;
        for (const character of text) hash = (hash * 33 + character.codePointAt(0)) >>> 0;
        const pair = FALLBACK_TONES[hash % FALLBACK_TONES.length];
        return { a: pair[0], b: pair[1] };
      }
      return { a: '#4e7cff', b: '#8b5cf6' };
    }

    function toneStyle(tone) {
      return { '--dsh-store-tone-a': tone.a, '--dsh-store-tone-b': tone.b };
    }

    function hexToRgb(value) {
      const match = /^#([0-9a-f]{6})$/iu.exec(String(value));
      if (!match) return [0.3, 0.45, 0.9];
      const n = Number.parseInt(match[1], 16);
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }

    function mixHex(a, b, amount) {
      const x = hexToRgb(a);
      const y = hexToRgb(b);
      return '#' + x.map((channel, index) => Math.round((channel + (y[index] - channel) * amount) * 255).toString(16).padStart(2, '0')).join('');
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
          source: primary.source,
        },
      };
    }

    function isEntryAvailable(entry) {
      if (entry === null || typeof entry !== 'object') return false;
      const status = entry.installation?.status;
      if (status === 'installed' || status === 'update-available' || status === 'provided') return true;
      if (status === 'unavailable' || status === 'incompatible') return false;
      const version = entry.primaryVersion;
      if (version === null || version === undefined) return false;
      const compatibility = version.compatibility;
      const compatible = compatibility?.compatible === true || compatibility?.exempted === true;
      return compatible && typeof version.install?.spec === 'string';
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
      if (mode === 'search') return searchText;
      return '';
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
      if (typeof documentId !== 'string' || documentId === '') return undefined;
      try {
        const route = `api/plugin-market/detail-file?document=${encodeURIComponent(String(documentId))}&path=${encodeURIComponent(destination)}`;
        return new URL(route, document.baseURI).href;
      } catch {
        return undefined;
      }
    }

    function resolveAssetBase(imageBase, destination) {
      if (typeof imageBase !== 'string' || imageBase === '') return undefined;
      try {
        const root = imageBase.endsWith('/') ? imageBase : `${imageBase}/`;
        return new URL(String(destination).replace(/^\/+/u, ''), root).href;
      } catch {
        return undefined;
      }
    }

    function markdownImageSource(documentId, destination, imageBase) {
      const clean = cleanMarkdownDestination(destination);
      if (clean === '') return undefined;
      if (typeof imageBase === 'string' && imageBase !== '') {
        if (/^https?:\/\//iu.test(clean)) return clean;
        if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/iu.test(clean)) return undefined;
        return resolveAssetBase(imageBase, clean);
      }
      return detailImageUrl(documentId, clean);
    }

    function extractGallery(markdown, documentId, imageBase) {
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
      const rejected = /(?:shields\.io|badgen\.net|badge\.fury\.io|codecov\.io|coveralls\.io|travis-ci|circleci\.com|david-dm\.org|nodei\.co|snyk\.io|img\.shields|github\.com\/[^)\s]*\/badge|badge\.svg|\/badge\/|contrib\.rocks|trendshift\.io|star-history|avatars\.githubusercontent\.com|gravatar\.com|opencollective\.com|readme-typing-svg|profile-counter|visitor-badge|dshfind\.com\/api\/badge)/iu;
      const nonPreview = /(?:logo|icon|avatar|wordmark|sponsor|partner|banner|emblem|mascot|contributor|star[-_ ]?history|social[-_ ]?widget|徽标|图标|标志|头像|赞助|合作伙伴)/iu;
      const previewWords = /(?:preview|screenshot|screen[-_ ]?shot|demo|showcase|interface|dashboard|效果|预览|截图|演示|示例|界面)/iu;
      const raster = /\.(?:png|jpe?g|webp|gif|avif)(?:[?#]|$)/iu;
      const vector = /\.svg(?:[?#]|$)/iu;
      const seen = new Set();
      const ranked = [];
      candidates.forEach((candidate, order) => {
        const destination = cleanMarkdownDestination(candidate.destination);
        if (destination === '' || rejected.test(destination)) return;
        if (candidate.alt.length <= 40 && /badge|license|build status|coverage|npm version|徽章/iu.test(candidate.alt)) return;
        const label = `${candidate.alt} ${destination}`;
        if (nonPreview.test(label)) return;
        let score = 0;
        if (previewWords.test(label)) score += 5;
        if (raster.test(destination)) score += 2;
        if (vector.test(destination)) score -= 2;
        if (/\/assets\/|\/docs\/|\/preview\/|\/screenshots?\//iu.test(destination)) score += 1;
        if (/social[-_ ]?preview/iu.test(label)) score -= 2;
        ranked.push({ alt: candidate.alt, destination, score, order });
      });
      ranked.sort((left, right) => right.score - left.score || left.order - right.order);
      const images = [];
      for (const candidate of ranked) {
        const src = markdownImageSource(documentId, candidate.destination, imageBase);
        if (src === undefined || seen.has(src)) continue;
        seen.add(src);
        images.push({ src, alt: candidate.alt.trim() });
        if (images.length >= 12) break;
      }
      return images;
    }

    function bestPreview(images) {
      return Array.isArray(images) && images.length > 0 ? images[0] : undefined;
    }

    const ENTRY_DATA_CONCURRENCY = 3;
    const entryDataCache = new Map();
    const entryDataQueue = [];
    let entryDataActive = 0;

    function entryDataKey(sourceUrl, name, version, language, fallback, repository, homepage, sourceCommit = '') {
      return `${sourceUrl}\u0000${name}\u0000${version}\u0000${language}\u0000${fallback ? '1' : '0'}\u0000${repository}\u0000${homepage}\u0000${sourceCommit}`;
    }

    function pumpEntryDataQueue() {
      while (entryDataActive < ENTRY_DATA_CONCURRENCY && entryDataQueue.length > 0) {
        const job = entryDataQueue.shift();
        entryDataActive += 1;
        job.task()
          .then(job.resolve, job.reject)
          .finally(() => {
            entryDataActive -= 1;
            pumpEntryDataQueue();
          });
      }
    }

    function enqueueEntryData(task) {
      return new Promise((resolve, reject) => {
        entryDataQueue.push({ task, resolve, reject });
        pumpEntryDataQueue();
      });
    }

    async function fetchLinkedReadme(repository, homepage, language) {
      if (repository === '' && homepage === '') return null;
      try {
        const response = await fetch(apiPath(README_PATH), {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ repository, homepage, language }),
        });
        let payload = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }
        if (!response.ok || payload === null || payload.ok !== true) return null;
        if (typeof payload.markdown !== 'string' || payload.markdown.trim() === '') return null;
        return { markdown: payload.markdown, source: typeof payload.source === 'string' ? payload.source : 'linked' };
      } catch {
        return null;
      }
    }

    async function fetchJsDelivrReadme(repository, homepage, sourceCommit) {
      const parts = githubRepositoryParts(repository) ?? githubRepositoryParts(homepage);
      if (parts === undefined) return null;
      const refs = ['main', 'master'];
      if (/^[0-9a-f]{7,40}$/iu.test(String(sourceCommit ?? ''))) refs.push(sourceCommit);
      const owner = encodeURIComponent(parts.owner);
      const repo = encodeURIComponent(parts.repo);
      for (const ref of refs) {
        const imageBase = `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${ref}/`;
        for (const name of ['README.md', 'readme.md']) {
          let response;
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 8000);
            try {
              response = await fetch(`${imageBase}${name}`, {
                signal: controller.signal,
                credentials: 'omit',
              });
            } finally {
              clearTimeout(timer);
            }
          } catch {
            // CORS, CSP, or connectivity: let the Host route try before falling back to the detail document.
            return null;
          }
          if (!response.ok) continue;
          let markdown = '';
          try {
            markdown = await response.text();
          } catch {
            return null;
          }
          if (markdown.trim() === '') continue;
          if (markdown.length > 1_200_000) return null;
          return { markdown, source: 'github', imageBase };
        }
      }
      return null;
    }

    function decodeBase64Text(value) {
      try {
        const binary = atob(String(value ?? '').replace(/\s+/gu, ''));
        const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        return new TextDecoder().decode(bytes);
      } catch {
        return '';
      }
    }

    function imageBaseFromDownloadUrl(downloadUrl, path) {
      if (typeof downloadUrl !== 'string' || downloadUrl === '') return undefined;
      const clean = downloadUrl.split(/[?#]/u)[0];
      if (typeof path === 'string' && path !== '' && clean.endsWith(`/${path}`)) {
        return clean.slice(0, clean.length - path.length);
      }
      const slash = clean.lastIndexOf('/');
      return slash > 0 ? clean.slice(0, slash + 1) : undefined;
    }

    async function fetchBrowserGitHubReadme(repository, homepage) {
      const parts = githubRepositoryParts(repository) ?? githubRepositoryParts(homepage);
      if (parts === undefined) return null;
      try {
        const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(parts.owner)}/${encodeURIComponent(parts.repo)}/readme`, {
          credentials: 'omit',
        });
        if (!response.ok) return null;
        const payload = await response.json();
        if (payload === null || typeof payload.content !== 'string' || payload.encoding !== 'base64') return null;
        const markdown = decodeBase64Text(payload.content);
        if (markdown.trim() === '') return null;
        if (markdown.length > 1_200_000) return null;
        const imageBase = imageBaseFromDownloadUrl(payload.download_url, payload.path);
        return { markdown, source: 'github', imageBase };
      } catch {
        return null;
      }
    }

    function ensureEntryData({ sourceUrl, name, version, language, ctx, repository = '', homepage = '', fallback = false, sourceCommit = '' }) {
      const key = entryDataKey(sourceUrl, name, version, language, fallback, repository, homepage, sourceCommit);
      const cached = entryDataCache.get(key);
      if (cached !== undefined) return cached;
      const promise = enqueueEntryData(async () => {
        const market = ctx.remote?.pluginMarket;
        let status = 'error';
        let markdown = '';
        let documentId;
        let linked = null;
        const fromLinked = value => ({
          status: 'found',
          markdown: value.markdown,
          document: undefined,
          images: extractGallery(value.markdown, undefined, value.imageBase),
          source: value.source,
          imageBase: value.imageBase,
        });
        if (fallback && (repository !== '' || homepage !== '')) {
          linked = await fetchJsDelivrReadme(repository, homepage, sourceCommit);
          if (linked === null) linked = await fetchBrowserGitHubReadme(repository, homepage);
          if (linked === null) linked = await fetchLinkedReadme(repository, homepage, language);
          if (linked !== null && linked.markdown.trim().length >= 400) {
            return fromLinked(linked);
          }
        }
        if (typeof market?.readEntryDetail === 'function') {
          try {
            const answer = await market.readEntryDetail(sourceUrl, name, version, language);
            if (!answer?.ok) status = 'error';
            else if (answer.value?.status !== 'found') status = 'none';
            else {
              markdown = typeof answer.value.markdown === 'string' ? answer.value.markdown : '';
              documentId = answer.value.document;
              status = 'found';
            }
          } catch {
            status = 'error';
          }
        }
        if (linked !== null && (status !== 'found' || markdown.trim().length < linked.markdown.trim().length)) {
          return fromLinked(linked);
        }
        if (status === 'found' && markdown.trim() !== '') {
          return {
            status: 'found',
            markdown,
            document: documentId,
            images: extractGallery(markdown, documentId),
            source: 'detail',
          };
        }
        return { status: status === 'found' ? 'none' : status };
      });
      entryDataCache.set(key, promise);
      if (entryDataCache.size > 120) {
        const oldest = entryDataCache.keys().next().value;
        if (oldest !== undefined) entryDataCache.delete(oldest);
      }
      return promise;
    }

    function useEntryData(entry, sourceUrl, ctx, enabled, options = {}) {
      const language = languageOf(ctx);
      const version = entry?.primaryVersion?.version;
      const ready = typeof sourceUrl === 'string' && sourceUrl !== '' && typeof version === 'string';
      const fallback = options.fallback === true;
      const repository = typeof entry?.repository === 'string'
        ? entry.repository.trim()
        : typeof entry?.repository?.url === 'string' ? entry.repository.url.trim() : '';
      const homepage = typeof entry?.homepage === 'string' ? entry.homepage.trim() : '';
      const source = entry?.primaryVersion?.source;
      const sourceCommit = source !== null && typeof source === 'object' && typeof source.commit === 'string'
        ? source.commit.trim()
        : '';
      const key = ready ? entryDataKey(sourceUrl, entry.name, version, language, fallback, repository, homepage, sourceCommit) : '';
      const [state, setState] = useState({ status: 'idle' });
      useEffect(() => {
        if (!enabled || !ready) {
          setState({ status: 'idle' });
          return undefined;
        }
        let cancelled = false;
        setState({ status: 'loading' });
        const promise = ensureEntryData({
          sourceUrl,
          name: entry.name,
          version,
          language,
          ctx,
          repository,
          homepage,
          fallback,
          sourceCommit,
        });
        promise.then(result => {
          if (!cancelled) setState(result);
        });
        return () => { cancelled = true; };
      }, [enabled, ready, key, language, ctx, entry.name, sourceUrl, version, fallback, repository, homepage, sourceCommit]);
      return state;
    }

    function useInView() {
      const ref = useRef(null);
      const [inView, setInView] = useState(false);
      useEffect(() => {
        if (inView) return undefined;
        const node = ref.current;
        if (node === null || node === undefined) return undefined;
        if (typeof IntersectionObserver !== 'function') {
          setInView(true);
          return undefined;
        }
        const observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            setInView(true);
            observer.disconnect();
          }
        }, { rootMargin: '240px 0px' });
        observer.observe(node);
        return () => observer.disconnect();
      }, [inView]);
      return [ref, inView];
    }

    function decodeHtmlEntities(value) {
      return String(value ?? '').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/giu, (whole, entity) => {
        const key = entity.toLowerCase();
        if (key === 'amp') return '&';
        if (key === 'lt') return '<';
        if (key === 'gt') return '>';
        if (key === 'quot') return '"';
        if (key === 'apos') return "'";
        if (key === 'nbsp') return '\u00a0';
        if (key.startsWith('#x')) {
          const code = Number.parseInt(key.slice(2), 16);
          return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
        }
        if (key.startsWith('#')) {
          const code = Number.parseInt(key.slice(1), 10);
          return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
        }
        return whole;
      });
    }

    function cleanMarkdownDestination(value) {
      let result = String(value ?? '').trim();
      if (result.startsWith('<') && result.endsWith('>')) result = result.slice(1, -1).trim();
      return decodeHtmlEntities(result);
    }

    function markdownSafeHref(raw) {
      const value = cleanMarkdownDestination(raw);
      if (!/^(?:https?:|mailto:)/iu.test(value)) return undefined;
      try {
        const parsed = new URL(value);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') return parsed.href;
      } catch {
        // Invalid URLs render as plain text.
      }
      return undefined;
    }

    function htmlAttributes(source) {
      const attrs = {};
      const pattern = /([A-Za-z_:][-A-Za-z0-9_:.]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/gu;
      let match;
      while ((match = pattern.exec(String(source ?? ''))) !== null) {
        const name = match[1].toLowerCase();
        attrs[name] = match[2] ?? match[3] ?? match[4] ?? '';
      }
      return attrs;
    }

    function htmlDimension(attrs, name, maximum) {
      if (attrs[name] === undefined) return undefined;
      const value = Number.parseInt(String(attrs[name]), 10);
      return Number.isFinite(value) && value > 0 ? Math.min(value, maximum) : undefined;
    }

    function isBadgeImage(src, alt) {
      return /(?:shields\.io|badgen\.net|badge\.fury\.io|codecov\.io|coveralls\.io|travis-ci|circleci\.com|david-dm\.org|nodei\.co|snyk\.io|dshfind\.com\/api\/badge|github\.com\/[^)\s]*\/badge)/iu.test(src)
        || (typeof alt === 'string' && alt.length > 0 && alt.length <= 40 && /badge|license|build status|coverage|npm version/iu.test(alt));
    }

    function renderMarkdownImage({ documentId, imageBase, src, alt = '', title, width, height, href, key }) {
      const resolved = markdownImageSource(documentId, src, imageBase);
      const alternate = decodeHtmlEntities(alt);
      const hrefSafe = href === undefined ? undefined : markdownSafeHref(href);
      if (resolved === undefined || resolved === '') {
        if (alternate === '') return null;
        return hrefSafe === undefined
          ? alternate
          : h('a', { key, className: 'dsh-store-mdLink', href: hrefSafe, target: '_blank', rel: 'noreferrer noopener' }, alternate);
      }
      const badge = isBadgeImage(resolved, alternate);
      const small = badge
        || (width !== undefined && width <= 220)
        || (height !== undefined && height <= 120);
      const image = h('img', {
        className: badge ? 'dsh-store-mdBadge' : small ? 'dsh-store-mdInlineImg' : 'dsh-store-mdImg',
        src: resolved,
        alt: alternate,
        title: title === undefined ? undefined : decodeHtmlEntities(title),
        loading: 'lazy',
        decoding: 'async',
        referrerPolicy: 'no-referrer',
        ...(width !== undefined ? { width } : {}),
        ...(height !== undefined ? { height } : {}),
        onError: event => {
          const node = event.currentTarget;
          if (node !== null && node !== undefined && node.style !== undefined) node.style.display = 'none';
        },
      });
      if (hrefSafe === undefined) {
        return small ? image : h(Fragment, { key }, image);
      }
      return h('a', {
        key,
        className: `dsh-store-mdImageLink${badge ? ' is-badge' : ''}`,
        href: hrefSafe,
        target: '_blank',
        rel: 'noreferrer noopener',
      }, image);
    }

    function renderMarkdownInline(value, keyPrefix, options = {}) {
      let remaining = String(value ?? '').replace(/<!--[\s\S]*?-->/gu, '');
      const nodes = [];
      let index = 0;
      let guard = 0;
      const tokenPatterns = [
        { type: 'code', regex: /`([^`\n]+)`/u },
        { type: 'linkedImage', regex: /\[!\[([^\]]*)\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\s*\)\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\s*\)/u },
        { type: 'htmlAnchor', regex: /<a\b([^>]*)>([\s\S]*?)<\/a\s*>/iu },
        { type: 'image', regex: /!\[([^\]]*)\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\s*\)/u },
        { type: 'link', regex: /\[([^\]]+)\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\s*\)/u },
        { type: 'autolink', regex: /<((?:https?:\/\/|mailto:)[^>\s]+)>/iu },
        { type: 'htmlImage', regex: /<img\b([^>]*?)\/?>/iu },
        { type: 'htmlBr', regex: /<br\s*\/?>/iu },
        { type: 'htmlTag', regex: /<\/?[A-Za-z][^>]*>/u },
        { type: 'strong', regex: /\*\*([^*]+)\*\*/u },
        { type: 'strong', regex: /__([^_]+)__/u },
        { type: 'del', regex: /~~([^~]+)~~/u },
        { type: 'em', regex: /\*([^*\n]+)\*/u },
      ];
      while (remaining !== '' && guard < 4000) {
        guard += 1;
        let best = null;
        for (const pattern of tokenPatterns) {
          const match = pattern.regex.exec(remaining);
          if (match === null) continue;
          if (best === null || match.index < best.match.index) best = { type: pattern.type, match };
        }
        if (best === null) {
          nodes.push(decodeHtmlEntities(remaining));
          break;
        }
        const { match, type } = best;
        if (match.index > 0) nodes.push(decodeHtmlEntities(remaining.slice(0, match.index)));
        const key = `${keyPrefix}-${index}`;
        index += 1;
        if (type === 'code') {
          nodes.push(h('code', { key, className: 'dsh-store-mdCode' }, match[1]));
        } else if (type === 'linkedImage') {
          nodes.push(renderMarkdownImage({
            documentId: options.documentId,
            imageBase: options.imageBase,
            src: match[2],
            alt: match[1],
            href: match[3],
            key,
          }));
        } else if (type === 'image') {
          nodes.push(renderMarkdownImage({
            documentId: options.documentId,
            imageBase: options.imageBase,
            src: match[2],
            alt: match[1],
            key,
          }));
        } else if (type === 'link') {
          const label = renderMarkdownInline(match[1], `${key}-label`, options);
          const href = markdownSafeHref(match[2]);
          nodes.push(href === undefined
            ? h(Fragment, { key }, label)
            : h('a', { key, className: 'dsh-store-mdLink', href, target: '_blank', rel: 'noreferrer noopener' }, label));
        } else if (type === 'htmlAnchor') {
          const attrs = htmlAttributes(match[1]);
          const label = renderMarkdownInline(match[2], `${key}-anchor`, options);
          const href = markdownSafeHref(attrs.href ?? '');
          nodes.push(href === undefined
            ? h(Fragment, { key }, label)
            : h('a', { key, className: 'dsh-store-mdLink', href, target: '_blank', rel: 'noreferrer noopener' }, label));
        } else if (type === 'autolink') {
          const href = markdownSafeHref(match[1]);
          nodes.push(href === undefined
            ? decodeHtmlEntities(match[0])
            : h('a', { key, className: 'dsh-store-mdLink', href, target: '_blank', rel: 'noreferrer noopener' }, decodeHtmlEntities(match[1])));
        } else if (type === 'htmlImage') {
          const attrs = htmlAttributes(match[1]);
          if (attrs.src !== undefined) {
            nodes.push(renderMarkdownImage({
              documentId: options.documentId,
              imageBase: options.imageBase,
              src: attrs.src,
              alt: attrs.alt ?? '',
              title: attrs.title,
              width: htmlDimension(attrs, 'width', 600),
              height: htmlDimension(attrs, 'height', 600),
              key,
            }));
          }
        } else if (type === 'htmlBr') {
          nodes.push(h('br', { key }));
        } else if (type === 'htmlTag') {
          // Raw HTML beyond images and links is stripped; its text content stays.
        } else if (type === 'strong') {
          nodes.push(h('strong', { key }, renderMarkdownInline(match[1], `${key}-strong`, options)));
        } else if (type === 'del') {
          nodes.push(h('del', { key }, renderMarkdownInline(match[1], `${key}-del`, options)));
        } else {
          nodes.push(h('em', { key }, renderMarkdownInline(match[1], `${key}-em`, options)));
        }
        remaining = remaining.slice(match.index + match[0].length);
      }
      return nodes;
    }

    function markdownBlockStart(line) {
      const trimmed = line.trim();
      return trimmed === ''
        || /^(```|~~~)/u.test(trimmed)
        || /^#{1,6}\s+/u.test(trimmed)
        || /^(?:-{3,}|\*{3,}|_{3,})$/u.test(trimmed)
        || /^[-*+]\s+/u.test(trimmed)
        || /^\d+[.)]\s+/u.test(trimmed)
        || /^>\s?/u.test(trimmed)
        || /^<details\b/iu.test(trimmed)
        || /^\s*\|/u.test(trimmed);
    }

    function splitTableRow(line) {
      let row = String(line ?? '').trim();
      if (row.startsWith('|')) row = row.slice(1);
      if (row.endsWith('|')) row = row.slice(0, -1);
      const cells = [];
      let current = '';
      let brackets = 0;
      let parens = 0;
      let inCode = false;
      for (let index = 0; index < row.length; index += 1) {
        const character = row[index];
        if (character === '\\' && index + 1 < row.length) {
          current += character + row[index + 1];
          index += 1;
          continue;
        }
        if (character === '`') inCode = !inCode;
        if (!inCode) {
          if (character === '[') brackets += 1;
          else if (character === ']' && brackets > 0) brackets -= 1;
          else if (character === '(') parens += 1;
          else if (character === ')' && parens > 0) parens -= 1;
        }
        if (character === '|' && !inCode && brackets === 0 && parens === 0) {
          cells.push(current.trim());
          current = '';
          continue;
        }
        current += character;
      }
      cells.push(current.trim());
      return cells;
    }

    function parseTableSeparator(line) {
      if (typeof line !== 'string' || !line.includes('-') || !line.includes('|')) return null;
      const cells = splitTableRow(line);
      if (cells.length === 0) return null;
      const alignments = [];
      for (const cell of cells) {
        const match = /^(:?)-{3,}(:?)$/u.exec(cell.trim());
        if (match === null) return null;
        alignments.push(match[1] === ':' && match[2] === ':' ? 'center' : match[2] === ':' ? 'right' : 'left');
      }
      return alignments;
    }

    function tableAlignStyle(align) {
      if (align === 'center') return { textAlign: 'center' };
      if (align === 'right') return { textAlign: 'right' };
      return undefined;
    }

    function renderMarkdown(markdown, keyPrefix = 'md', options = {}) {
      let source = String(markdown ?? '').replace(/\r\n?/gu, '\n');
      source = source.replace(/^---\n[\s\S]*?\n---\n/u, '');
      const lines = source.split('\n');
      const nodes = [];
      let blockIndex = 0;
      let i = 0;
      const nextKey = () => `${keyPrefix}-${blockIndex++}`;

      while (i < lines.length) {
        const line = lines[i];
        const trimmed = line.trim();
        if (trimmed === '') {
          i += 1;
          continue;
        }

        if (/^<details\b/iu.test(trimmed)) {
          const openMatch = /^<details\b([^>]*)>([\s\S]*)$/iu.exec(trimmed);
          if (openMatch !== null) {
            const attrs = htmlAttributes(openMatch[1]);
            const chunks = [];
            let closed = false;
            let consumeTo = i;
            const sameLineClose = /<\/details>/iu.exec(openMatch[2]);
            if (sameLineClose !== null) {
              chunks.push(openMatch[2].slice(0, sameLineClose.index));
              consumeTo = i;
              closed = true;
            } else {
              chunks.push(openMatch[2]);
              for (let j = i + 1; j < lines.length; j += 1) {
                const closeMatch = /<\/details>/iu.exec(lines[j]);
                if (closeMatch !== null) {
                  chunks.push(lines[j].slice(0, closeMatch.index));
                  consumeTo = j;
                  closed = true;
                  break;
                }
                chunks.push(lines[j]);
              }
            }
            if (closed) {
              const body = chunks.join('\n');
              const summaryMatch = /<summary\b[^>]*>([\s\S]*?)<\/summary>/iu.exec(body);
              const summary = summaryMatch === null
                ? null
                : renderMarkdownInline(summaryMatch[1].trim(), `${keyPrefix}-summary`, options);
              const rest = summaryMatch === null ? body : body.replace(summaryMatch[0], '');
              nodes.push(h('details', {
                key: nextKey(),
                className: 'dsh-store-mdDetails',
                open: Object.prototype.hasOwnProperty.call(attrs, 'open'),
              },
                summary === null ? null : h('summary', { className: 'dsh-store-mdSummary' }, summary),
                h('div', { className: 'dsh-store-mdDetailsBody' }, renderMarkdown(rest, `${keyPrefix}-details`, options))));
              i = consumeTo + 1;
              continue;
            }
          }
        }

        const fence = /^\s*(```|~~~)\s*([\w+-]*)\s*$/u.exec(line);
        if (fence !== null) {
          const marker = fence[1];
          const body = [];
          i += 1;
          while (i < lines.length && lines[i].trim() !== marker) {
            body.push(lines[i]);
            i += 1;
          }
          if (i < lines.length) i += 1;
          nodes.push(h('pre', { key: nextKey(), className: 'dsh-store-mdPre' },
            h('code', null, body.join('\n'))));
          continue;
        }

        const heading = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/u.exec(line);
        if (heading !== null) {
          const level = heading[1].length;
          const tag = level <= 2 ? 'h3' : level <= 4 ? 'h4' : 'h5';
          nodes.push(h(tag, { key: nextKey(), className: `dsh-store-mdHeading dsh-store-mdH${level}` },
            renderMarkdownInline(heading[2], `${keyPrefix}-h`, options)));
          i += 1;
          continue;
        }

        if (/^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/u.test(line)) {
          nodes.push(h('hr', { key: nextKey(), className: 'dsh-store-mdRule' }));
          i += 1;
          continue;
        }

        if (line.includes('|') && i + 1 < lines.length) {
          const alignments = parseTableSeparator(lines[i + 1]);
          if (alignments !== null) {
            const headerCells = splitTableRow(line);
            const bodyRows = [];
            i += 2;
            while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) {
              bodyRows.push(splitTableRow(lines[i]));
              i += 1;
            }
            if (headerCells.length > 0) {
              const columnCount = Math.max(headerCells.length, ...bodyRows.map(row => row.length));
              const paddedHeader = Array.from({ length: columnCount }, (_, column) => headerCells[column] ?? '');
              const paddedAlignments = Array.from({ length: columnCount }, (_, column) => alignments[column] ?? 'left');
              nodes.push(h('div', { key: nextKey(), className: 'dsh-store-mdTableWrap' },
                h('table', { className: 'dsh-store-mdTable' },
                  h('thead', null,
                    h('tr', null, paddedHeader.map((cell, column) => h('th', {
                      key: `${keyPrefix}-th-${blockIndex}-${column}`,
                      scope: 'col',
                      style: tableAlignStyle(paddedAlignments[column]),
                    }, renderMarkdownInline(cell, `${keyPrefix}-th-${column}`, options))))),
                  bodyRows.length === 0
                    ? null
                    : h('tbody', null, bodyRows.map((row, rowIndex) => h('tr', { key: `${keyPrefix}-tr-${rowIndex}` },
                      Array.from({ length: columnCount }, (_, column) => h('td', {
                        key: `${keyPrefix}-td-${rowIndex}-${column}`,
                        style: tableAlignStyle(paddedAlignments[column]),
                      }, renderMarkdownInline(row[column] ?? '', `${keyPrefix}-td-${rowIndex}-${column}`, options)))))))));
              continue;
            }
          }
        }

        if (/^\s*>\s?/u.test(line)) {
          const quoted = [];
          while (i < lines.length && /^\s*>\s?/u.test(lines[i])) {
            quoted.push(lines[i].replace(/^\s*>\s?/u, ''));
            i += 1;
          }
          nodes.push(h('blockquote', { key: nextKey(), className: 'dsh-store-mdQuote' },
            renderMarkdown(quoted.join('\n'), `${keyPrefix}-quote`, options)));
          continue;
        }

        const firstUnordered = /^\s*[-*+]\s+(.+)$/u.exec(line);
        const firstOrdered = /^\s*(\d+)[.)]\s+(.+)$/u.exec(line);
        if (firstUnordered !== null || firstOrdered !== null) {
          const ordered = firstUnordered === null;
          const items = [];
          let start = 1;
          if (ordered) start = Number.parseInt(firstOrdered[1], 10);
          while (i < lines.length) {
            const match = ordered
              ? /^\s*(\d+)[.)]\s+(.+)$/u.exec(lines[i])
              : /^\s*[-*+]\s+(.+)$/u.exec(lines[i]);
            if (match !== null) {
              items.push(ordered ? match[2] : match[1]);
              i += 1;
              continue;
            }
            if (lines[i].trim() !== '' && !markdownBlockStart(lines[i]) && items.length > 0) {
              items[items.length - 1] = `${items[items.length - 1]} ${lines[i].trim()}`;
              i += 1;
              continue;
            }
            break;
          }
          const listTag = ordered ? 'ol' : 'ul';
          nodes.push(h(listTag, {
            key: nextKey(),
            className: 'dsh-store-mdList',
            ...(ordered && start !== 1 ? { start } : {}),
          }, items.map((item, itemIndex) => h('li', { key: `${keyPrefix}-li-${blockIndex}-${itemIndex}` },
            renderMarkdownInline(item, `${keyPrefix}-li`, options)))));
          continue;
        }

        const paragraph = [trimmed];
        i += 1;
        while (i < lines.length && lines[i].trim() !== '' && !markdownBlockStart(lines[i])) {
          paragraph.push(lines[i].trim());
          i += 1;
        }
        const inline = renderMarkdownInline(paragraph.join(' '), `${keyPrefix}-p`, options);
        if (inline.length > 0) nodes.push(h('p', { key: nextKey(), className: 'dsh-store-mdP' }, inline));
      }
      return nodes;
    }
    class ReadmeBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { failed: false };
      }

      static getDerivedStateFromError() {
        return { failed: true };
      }

      componentDidCatch() {
        // The fallback renderer below keeps the plugin's README readable.
      }

      render() {
        return this.state.failed ? this.props.fallback : this.props.children;
      }
    }

    function PrimitiveReadme({ markdown, documentId, imageBase, t }) {
      const labels = markdownPrimitives.useDetailDocumentLabels({
        title: t('detailTitle'),
        loading: t('detailLoading'),
        retry: t('retry'),
        copy: t('copy'),
        copied: t('copied'),
        codeBlock: t('codeBlockTitle'),
        wrap: t('codeBlockWrap'),
        unwrap: t('codeBlockUnwrap'),
        footnotes: t('detailFootnotes'),
      });
      const images = useMemo(() => ({
        resolve: value => {
          if (typeof value !== 'string' || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/iu.test(value)) return undefined;
          if (typeof imageBase === 'string' && imageBase !== '') return resolveAssetBase(imageBase, value);
          return detailImageUrl(documentId, value);
        },
      }), [documentId, imageBase]);
      const state = useMemo(() => markdownPrimitives.detailDocumentState({ status: 'ready', markdown }), [markdown]);
      return h(markdownPrimitives.DetailDocument, { state, labels, images });
    }

    function CustomReadme({ markdown, documentId, imageBase }) {
      return h('div', { className: 'dsh-store-md' }, renderMarkdown(markdown, 'detail-readme', { documentId, imageBase }));
    }

    function hasHtmlImages(markdown) {
      return /<(?:img|picture)\b/iu.test(String(markdown ?? ''));
    }

    function ReadmeDocument({ markdown, documentId, imageBase, t }) {
      const fallback = h(CustomReadme, { markdown, documentId, imageBase });
      if (markdownPrimitives === null) return fallback;
      // The built-in document omits raw HTML; READMEs often place their screenshots in <img> tags.
      if (hasHtmlImages(markdown)) return fallback;
      return h(ReadmeBoundary, { fallback }, h(PrimitiveReadme, { markdown, documentId, imageBase, t }));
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

    function TopIcon() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true, className: 'dsh-store-tabIcon' },
        h('path', { d: 'M6.4 3.5h7.2v3.2a3.6 3.6 0 0 1-7.2 0V3.5Z', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' }),
        h('path', { d: 'M6.4 5.2H4.3a.9.9 0 0 0-.9.9c0 1.7 1.2 2.7 2.9 2.9M13.6 5.2h2.1c.5 0 .9.4.9.9 0 1.7-1.2 2.7-2.9 2.9', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
        h('path', { d: 'M10 10.3v3.2M7.6 16.5h4.8M8.6 13.5h2.8v3h-2.8z', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function LibraryIcon() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true, className: 'dsh-store-tabIcon' },
        h('rect', { x: 2.9, y: 2.9, width: 5.7, height: 5.7, rx: 1.8, stroke: 'currentColor', strokeWidth: 1.5 }),
        h('rect', { x: 11.4, y: 2.9, width: 5.7, height: 5.7, rx: 1.8, stroke: 'currentColor', strokeWidth: 1.5 }),
        h('rect', { x: 2.9, y: 11.4, width: 5.7, height: 5.7, rx: 1.8, stroke: 'currentColor', strokeWidth: 1.5 }),
        h('rect', { x: 11.4, y: 11.4, width: 5.7, height: 5.7, rx: 1.8, stroke: 'currentColor', strokeWidth: 1.5 }));
    }

    function StorePanelIcon({ size = 18 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M6.2 6.6a3.8 3.8 0 0 1 7.6 0', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
        h('path', { d: 'M5.3 7.2h9.4l.7 6.3A2.1 2.1 0 0 1 13.3 16H6.7a2.1 2.1 0 0 1-2.1-2.5l.7-6.3Z', stroke: 'currentColor', strokeWidth: 1.6, strokeLinejoin: 'round' }),
        h('path', { d: 'm11.7 9.3.55 1.35 1.35.55-1.35.55-.55 1.35-.55-1.35-1.35-.55 1.35-.55.55-1.35Z', fill: 'currentColor' }));
    }

    function BackIcon() {
      return h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', 'aria-hidden': true, className: 'dsh-store-inlineIcon' },
        h('path', { d: 'm9.5 3.5-4.5 4.5 4.5 4.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function Spinner() {
      return h('span', { className: 'dsh-store-spinner', 'aria-hidden': true });
    }

    function ShaderBackdrop({ tone }) {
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
        const baseA = tone?.a ?? '#4e7cff';
        const baseB = tone?.b ?? '#8b5cf6';
        const color1 = hexToRgb(baseA);
        const color2 = hexToRgb(mixHex(baseA, baseB, 0.5));
        const color3 = hexToRgb(baseB);
        const color4 = hexToRgb(mixHex(baseB, '#ffffff', 0.35));
        gl.uniform3f(gl.getUniformLocation(program, 'u_c1'), color1[0], color1[1], color1[2]);
        gl.uniform3f(gl.getUniformLocation(program, 'u_c2'), color2[0], color2[1], color2[2]);
        gl.uniform3f(gl.getUniformLocation(program, 'u_c3'), color3[0], color3[1], color3[2]);
        gl.uniform3f(gl.getUniformLocation(program, 'u_c4'), color4[0], color4[1], color4[2]);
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
      }, [tone?.a, tone?.b]);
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

    function CategoryBadge({ label }) {
      if (typeof label !== 'string' || label === '') return null;
      return h('span', { className: 'dsh-store-categoryBadge' },
        h('span', { className: 'dsh-store-categoryDot', 'aria-hidden': true }),
        h('span', { className: 'dsh-store-categoryLabel' }, label));
    }

    function EntryMedia({ data, t, canLoad, variant = 'card' }) {
      const [failed, setFailed] = useState([]);
      const images = data?.status === 'found' && Array.isArray(data.images) ? data.images : [];
      const image = bestPreview(images.filter(item => item !== null && typeof item === 'object'
        && typeof item.src === 'string' && !failed.includes(item.src)));
      const count = images.length;
      const loading = data?.status === 'loading' || (data?.status === 'idle' && canLoad === true);
      if (image === undefined && !loading) return null;
      const backdrop = image !== undefined
        ? h('span', {
            className: 'dsh-store-mediaBackdrop',
            'aria-hidden': true,
            style: { backgroundImage: `url("${image.src.replace(/"/gu, '%22')}")` },
          })
        : null;
      return h('span', {
        className: `dsh-store-cardMedia${variant === 'hero' ? ' is-hero' : ''}`,
        'aria-busy': loading ? 'true' : undefined,
      },
        backdrop,
        image === undefined
          ? h('span', { className: 'dsh-store-mediaSkeleton', 'aria-hidden': 'true' })
          : h('img', {
              className: 'dsh-store-mediaImg',
              src: image.src,
              alt: image.alt === '' ? t('preview') : image.alt,
              loading: 'lazy',
              decoding: 'async',
              referrerPolicy: 'no-referrer',
              onError: () => setFailed(previous => previous.includes(image.src) ? previous : [...previous, image.src]),
            }),
        image !== undefined && count > 0
          ? h('span', { className: 'dsh-store-previewCount' },
              count === 1 ? t('previewOne') : t('previews', { count }))
          : null);
    }

    function EntryAction({ entry, title, t, install, openPackage, onAction, busy = false }) {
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
            name: entry.name,
            spec: version.install.spec,
            registry: version.install.registry,
            title,
            version: version.version,
            sourceType: version.source?.type,
            sourceUrl: version.source?.url,
            sourceCommit: version.source?.commit,
            sourcePath: version.source?.path,
          });
        }
      };
      if (busy) {
        return h('button', {
          type: 'button',
          className: 'dsh-store-action is-busy',
          disabled: true,
          'aria-busy': true,
        }, t('installDialogInstalling'));
      }
      if (status !== 'not-installed' && status !== 'provided') {
        return h('button', {
          type: 'button',
          className: status === 'update-available' ? 'dsh-store-action is-update' : 'dsh-store-action is-installed',
          onClick: () => run('open'),
        }, status === 'update-available' ? t('updateAvailable') : t('open'));
      }
      if (status === 'provided') {
        return h('button', {
          type: 'button',
          className: 'dsh-store-action is-provided',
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
          className: 'dsh-store-action is-incompatible',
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

    function EntryDetail({ entry, t, ctx, install, openPackage, onBack, onAction, installingNames }) {
      const title = displayTitle(entry, ctx);
      const description = displayDescription(entry, ctx);
      const parts = packageParts(entry.name);
      const compatibility = entry.primaryVersion?.compatibility;
      const tone = categoryTone(entry);
      const canLoad = typeof entry.sourceUrl === 'string' && entry.sourceUrl !== '';
      const data = useEntryData(entry, entry.sourceUrl, ctx, canLoad, { fallback: true });
      const hasReadme = data.status === 'found' && data.markdown.trim() !== '';
      const showPackage = parts.full !== '' && (parts.full !== title || parts.scope !== '');
      const homepage = httpUrl(entry.homepage);
      const repository = httpUrl(entry.repository?.url);
      const hasSourceLinks = homepage !== '' || repository !== '';
      return h(Fragment, null,
        h('button', { type: 'button', className: 'dsh-store-back', onClick: onBack },
          h(BackIcon),
          h('span', null, t('back'))),
        h('article', { className: 'dsh-store-detail', style: toneStyle(tone) },
          h('header', { className: 'dsh-store-detailHead' },
            h(ShaderBackdrop, { tone }),
            h(EntryIcon, { entry, size: 80 }),
            h('div', { className: 'dsh-store-detailHeadText' },
              h('h2', { className: 'dsh-store-detailTitle' }, title),
              showPackage
                ? h('div', { className: 'dsh-store-detailIdentity' },
                    h('span', { className: 'dsh-store-package' }, parts.full))
                : null,
              h('div', { className: 'dsh-store-detailMeta' },
                entry.primaryVersion?.version !== undefined
                  ? h('span', { className: 'dsh-store-version', title: t('version') }, `v${entry.primaryVersion.version}`)
                  : null,
                h(EntryStats, { entry, t, ctx }),
                typeof entry.categoryTitle === 'string' && entry.categoryTitle !== ''
                  ? h(CategoryBadge, { label: entry.categoryTitle })
                  : null)),
            h(EntryAction, { entry, title, t, install, openPackage, onAction, busy: installingNames?.has(entry.name) === true })),
          description !== '' || !hasReadme
            ? h('p', { className: 'dsh-store-detailDescription' }, description === '' ? t('noDescription') : description)
            : null,
          hasSourceLinks
            ? h('div', { className: 'dsh-store-sourceLinks' },
                repository !== ''
                  ? h('a', {
                      className: 'dsh-store-sourceLink',
                      href: repository,
                      target: '_blank',
                      rel: 'noreferrer noopener',
                    },
                      h('span', null, t('sourceCode')),
                      h('span', { className: 'dsh-store-sourceHost' }, linkHost(repository)),
                      h('span', { className: 'dsh-store-sourceArrow', 'aria-hidden': true }, '↗'))
                  : null,
                homepage !== ''
                  ? h('a', {
                      className: 'dsh-store-sourceLink',
                      href: homepage,
                      target: '_blank',
                      rel: 'noreferrer noopener',
                    },
                      h('span', null, t('homepage')),
                      h('span', { className: 'dsh-store-sourceHost' }, linkHost(homepage)),
                      h('span', { className: 'dsh-store-sourceArrow', 'aria-hidden': true }, '↗'))
                  : null)
            : null,
          compatibility?.compatible === false
            ? h('p', { className: 'dsh-store-notice dsh-store-compatNotice', role: 'note' }, t('incompatibleReason', { version: compatibility.runtimeVersion }))
            : null,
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
          data.status === 'loading'
            ? h('section', { className: 'dsh-store-readmeSection', 'aria-busy': 'true', 'aria-label': t('fullDescription') },
                h('div', { className: 'dsh-store-mdSkeleton', 'aria-hidden': 'true' },
                  h('span'), h('span'), h('span')))
            : hasReadme
              ? h('section', { className: 'dsh-store-readmeSection', 'aria-label': t('fullDescription') },
                  data.source === 'github'
                    ? h('p', { className: 'dsh-store-readmeSource' }, t('readmeFromGithub'))
                    : null,
                  h(ReadmeDocument, {
                    key: `${entry.name}:${data.document ?? ''}:${data.imageBase ?? ''}`,
                    markdown: data.markdown,
                    documentId: data.document,
                    imageBase: data.imageBase,
                    t,
                  }))
              : null,
          h('section', { className: 'dsh-store-detailSection dsh-store-factsSection' },
            h('h3', { className: 'dsh-store-sectionTitle' }, t('details')),
            h('dl', { className: 'dsh-store-facts' },
              h(FactRows, { entry, t, ctx })))));
    }

    function PreviewCard({ entry, t, ctx, install, openPackage, onOpen, onAction, sourceUrl, rank, eager = false, installingNames }) {
      const [rootRef, inView] = useInView();
      const tone = categoryTone(entry);
      const title = displayTitle(entry, ctx);
      const parts = packageParts(entry.name);
      const description = displayDescription(entry, ctx);
      const why = typeof entry.whyForYou === 'string' ? entry.whyForYou : '';
      const what = typeof entry.whatItDoes === 'string' && entry.whatItDoes !== ''
        ? entry.whatItDoes
        : (description === '' ? t('noDescription') : description);
      const canLoad = typeof sourceUrl === 'string' && sourceUrl !== '' && typeof entry.primaryVersion?.version === 'string';
      const data = useEntryData(entry, sourceUrl, ctx, eager || inView, { fallback: true });
      const showPackage = parts.full !== '' && (parts.full !== title || parts.scope !== '');
      return h('article', {
        ref: rootRef,
        className: 'dsh-store-card',
        style: toneStyle(tone),
      },
        h('button', {
          type: 'button',
          className: 'dsh-store-cardMain',
          onClick: () => onOpen(entry),
        },
          h(EntryMedia, { data, t, canLoad }),
          h('span', { className: 'dsh-store-cardBody' },
            h('span', { className: 'dsh-store-cardHead' },
              rank !== undefined && rank !== null
                ? h('span', { className: `dsh-store-rankBadge${rank <= 3 ? ` is-rank-${rank}` : ''}` }, `#${rank}`)
                : null,
              h(EntryIcon, { entry, size: 40 }),
              h('span', { className: 'dsh-store-cardTitleWrap' },
                h('span', { className: 'dsh-store-title' }, title),
                showPackage ? h('span', { className: 'dsh-store-package' }, parts.full) : null)),
            h('span', { className: 'dsh-store-cardMeta' },
              entry.primaryVersion?.version !== undefined
                ? h('span', { className: 'dsh-store-version', title: t('version') }, `v${entry.primaryVersion.version}`)
                : null,
              h(EntryStats, { entry, t, ctx })),
            h('span', { className: 'dsh-store-desc' }, what),
            why !== ''
              ? h('span', { className: 'dsh-store-cardWhy' },
                  h('span', { className: 'dsh-store-whyLabel' }, t('whyForYou')),
                  h('span', { className: 'dsh-store-whyText' }, why))
              : null)),
        h('div', { className: 'dsh-store-cardFoot' },
          typeof entry.categoryTitle === 'string' && entry.categoryTitle !== ''
            ? h(CategoryBadge, { label: entry.categoryTitle })
            : h('span', { className: 'dsh-store-grow' }),
          h(EntryAction, { entry, title, t, install, openPackage, onAction, busy: installingNames?.has(entry.name) === true })));
    }

    function TodayHero({ entry, t, ctx, install, openPackage, onOpen, onAction, sourceUrl, installingNames }) {
      const tone = categoryTone(entry);
      const title = displayTitle(entry, ctx);
      const parts = packageParts(entry.name);
      const description = displayDescription(entry, ctx);
      const what = typeof entry.whatItDoes === 'string' && entry.whatItDoes !== ''
        ? entry.whatItDoes
        : (description === '' ? t('noDescription') : description);
      const why = typeof entry.whyForYou === 'string' ? entry.whyForYou : '';
      const canLoad = typeof sourceUrl === 'string' && sourceUrl !== '' && typeof entry.primaryVersion?.version === 'string';
      const data = useEntryData(entry, sourceUrl, ctx, canLoad, { fallback: true });
      const showPackage = parts.full !== '' && (parts.full !== title || parts.scope !== '');
      return h('article', { className: 'dsh-store-todayHero', style: toneStyle(tone) },
        h(ShaderBackdrop, { tone }),
        h('button', {
          type: 'button',
          className: 'dsh-store-todayHeroMain',
          onClick: () => onOpen(entry),
        },
          h('span', { className: 'dsh-store-todayHeroContent' },
            h('span', { className: 'dsh-store-todayBadges' },
              h('span', { className: 'dsh-store-todayPick' }, t('pickForYou')),
              typeof entry.categoryTitle === 'string' && entry.categoryTitle !== ''
                ? h(CategoryBadge, { label: entry.categoryTitle })
                : null),
            h('span', { className: 'dsh-store-todayHeroTitle' }, title),
            showPackage
              ? h('span', { className: 'dsh-store-todayIdentity' },
                  h('span', { className: 'dsh-store-package' }, parts.full))
              : null,
            h('span', { className: 'dsh-store-todayMeta' },
              entry.primaryVersion?.version !== undefined
                ? h('span', { className: 'dsh-store-version', title: t('version') }, `v${entry.primaryVersion.version}`)
                : null,
              h(EntryStats, { entry, t, ctx })),
            h('span', { className: 'dsh-store-kicker' }, t('whatItDoes')),
            h('span', { className: 'dsh-store-todayWhat' }, what),
            why !== ''
              ? h('span', { className: 'dsh-store-todayWhy' },
                  h('span', { className: 'dsh-store-whyLabel' }, t('whyForYou')),
                  h('span', { className: 'dsh-store-whyText' }, why))
              : null),
          h(EntryMedia, { data, t, canLoad, variant: 'hero' })),
        h('div', { className: 'dsh-store-todayHeroActions' },
          h(EntryAction, { entry, title, t, install, openPackage, onAction, busy: installingNames?.has(entry.name) === true }),
          h('button', { type: 'button', className: 'dsh-store-linkButton', onClick: () => onOpen(entry) }, t('details'))));
    }

    // ---- Background installs -------------------------------------------------

    const INSTALL_ACTIVE_STATUSES = new Set(['queued', 'connecting', 'installing', 'applying', 'cancelling']);
    const INSTALL_RUNNING_STATUSES = new Set(['connecting', 'installing', 'applying', 'cancelling']);
    const INSTALL_UNSETTLED_STATUSES = new Set(['queued', 'connecting', 'installing', 'applying', 'cancelling', 'needs-approval']);
    const INSTALL_SETTLED_STATUSES = new Set(['done', 'error', 'unknown']);
    const INSTALL_PERSISTED_STATUSES = new Set(['queued', 'connecting', 'installing', 'applying', 'cancelling', 'needs-approval']);
    const OFFICIAL_NPM_REGISTRY = 'https://registry.npmjs.org/';
    const MIRROR_NPM_REGISTRY = 'https://registry.npmmirror.com/';
    const INSTALL_REGISTRY_FAILURE = /(?:ERR_PNPM_META_FETCH_FAIL|ERR_PNPM_FETCH_|ERR_PNPM_REGISTRY|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|getaddrinfo|fetch failed)/iu;

    const installTaskState = {
      tasks: [],
      listeners: new Set(),
      activeId: null,
      runtime: null,
      restored: false,
      emitTimer: null,
      registryInfo: null,
    };
    const installLogBuffers = new Map();

    function newInstallId(prefix = 'install') {
      try {
        if (typeof globalThis.crypto?.randomUUID === 'function') return `${prefix}-${globalThis.crypto.randomUUID()}`;
      } catch {
        // Fall through to the timestamp id.
      }
      return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    }

    function installTaskById(id) {
      return installTaskState.tasks.find(task => task.id === id);
    }

    function installTaskByRequest(requestId) {
      if (typeof requestId !== 'string' || requestId === '') return undefined;
      return installTaskState.tasks.find(task => task.requestId === requestId);
    }

    function openInstallTaskFor(name) {
      if (typeof name !== 'string' || name === '') return undefined;
      return installTaskState.tasks.find(task => task.name === name && INSTALL_UNSETTLED_STATUSES.has(task.status));
    }

    const INSTALL_SOURCE_FAILURE = /(?:dist-ready|source install without dist|install the published package|published package instead of the git source|ERR_PNPM_PREPARE_PACKAGE|ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED|Failed to prepare git-hosted package)/iu;

    function installSourceTypeOf(declared, spec) {
      if (declared === 'git' || declared === 'npm') return declared;
      if (typeof declared === 'string' && declared !== '') return declared;
      if (typeof spec !== 'string' || spec === '') return '';
      if (/^(?:git\+|github:|git@|ssh:\/\/|https?:\/\/|file:)/iu.test(spec)) return 'git';
      return 'npm';
    }

    function isGitSourceTask(task) {
      return (task.sourceType || installSourceTypeOf('', task.spec)) === 'git';
    }

    function npmFallbackSpecForTask(task) {
      if (typeof task.name !== 'string' || task.name === '') return '';
      if (typeof task.version === 'string' && task.version !== '') return `${task.name}@${task.version}`;
      return task.name;
    }

    function startNpmFallbackIfNeeded(task, diagnostic) {
      if (task.fallbackAttempted || task.npmFallback) return false;
      if (!isGitSourceTask(task)) return false;
      const failure = stripTerminalCodes(diagnostic);
      if (!INSTALL_SOURCE_FAILURE.test(failure)) return false;
      const fallbackSpec = npmFallbackSpecForTask(task);
      if (fallbackSpec === '' || fallbackSpec === task.spec) return false;
      installLogBuffers.delete(task.id);
      task.fallbackAttempted = true;
      task.npmFallback = true;
      task.sourceType = 'npm';
      task.spec = fallbackSpec;
      task.requestId = '';
      task.status = 'queued';
      task.stage = 'queued';
      task.progress = 0;
      task.indeterminate = false;
      task.packagesTotal = 0;
      task.packagesAdded = 0;
      task.packagesDownloaded = 0;
      task.building = false;
      task.lastLog = '';
      task.error = '';
      task.errorCode = '';
      task.pendingBuilds = [];
      task.approvedBuilds = [];
      task.restartRequired = false;
      task.cancelling = false;
      task.registryCandidates = [];
      task.registryTried = [];
      task.activeRegistry = '';
      task.registryPlanReady = false;
      task.startedAt = 0;
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
      return true;
    }

    function normalizeRegistryUrl(value) {
      if (typeof value !== 'string') return '';
      const trimmed = value.trim();
      if (trimmed === '') return '';
      try {
        const url = new URL(trimmed);
        return `${url.origin}${url.pathname.replace(/\/+$/u, '')}/`;
      } catch {
        return `${trimmed.replace(/\/+$/u, '')}/`;
      }
    }

    function isKnownPublicRegistry(value) {
      const normalized = normalizeRegistryUrl(value);
      return normalized !== ''
        && (normalized === normalizeRegistryUrl(OFFICIAL_NPM_REGISTRY) || normalized === normalizeRegistryUrl(MIRROR_NPM_REGISTRY));
    }

    function registryCandidateKey(value, info) {
      const normalized = normalizeRegistryUrl(value);
      if (normalized !== '') return normalized;
      const resolved = normalizeRegistryUrl(info?.resolved ?? '');
      return resolved !== '' ? resolved : 'dsh-default';
    }

    function installRegistryLabel(value, t) {
      const normalized = normalizeRegistryUrl(value);
      if (normalized === '') return t('installRegistryDefault');
      if (normalized === normalizeRegistryUrl(OFFICIAL_NPM_REGISTRY)) return t('installRegistryOfficial');
      if (normalized === normalizeRegistryUrl(MIRROR_NPM_REGISTRY)) return t('installRegistryMirror');
      return String(value).trim().replace(/^https?:\/\//iu, '').replace(/\/+$/u, '');
    }

    function buildInstallRegistryCandidates(task, info) {
      const official = normalizeRegistryUrl(OFFICIAL_NPM_REGISTRY);
      const mirror = normalizeRegistryUrl(MIRROR_NPM_REGISTRY);
      const mode = task.registryMode === 'official' || task.registryMode === 'mirror' ? task.registryMode : 'auto';
      const pinned = normalizeRegistryUrl(task.registry);
      let candidates;
      if (mode === 'official') {
        candidates = [official, mirror];
      } else if (mode === 'mirror') {
        candidates = [mirror, official];
      } else if (pinned !== '') {
        if (pinned === official) candidates = [official, mirror];
        else if (pinned === mirror) candidates = [mirror, official];
        else if (isKnownPublicRegistry(pinned)) candidates = [pinned, official];
        else candidates = [pinned];
      } else {
        const infoRegistry = normalizeRegistryUrl(info?.registry ?? '');
        const resolved = normalizeRegistryUrl(info?.resolved ?? '');
        const fallbacks = Array.isArray(info?.fallbackRegistries)
          ? info.fallbackRegistries.map(normalizeRegistryUrl).filter(Boolean)
          : [];
        const publicValue = value => value === '' || isKnownPublicRegistry(value);
        const publicDefault = info !== null && info !== undefined
          && publicValue(infoRegistry)
          && publicValue(resolved)
          && fallbacks.every(publicValue);
        candidates = publicDefault ? ['', official, mirror] : [''];
      }
      const seen = new Set();
      const unique = [];
      for (const candidate of candidates) {
        const key = candidate === '' ? 'default' : normalizeRegistryUrl(candidate);
        if (seen.has(key)) continue;
        seen.add(key);
        unique.push(candidate);
      }
      return unique;
    }

    async function readInstallRegistries(manager, timeoutMs = 4000) {
      if (manager === undefined || manager === null || typeof manager.registries !== 'function') return null;
      let timer = null;
      try {
        const pending = Promise.resolve(manager.registries());
        const answer = await Promise.race([
          pending,
          new Promise(resolve => {
            timer = setTimeout(() => resolve(null), timeoutMs);
          }),
        ]);
        let value = answer;
        if (answer !== null && typeof answer === 'object' && Object.prototype.hasOwnProperty.call(answer, 'ok')) {
          if (answer.ok !== true) return null;
          value = answer.value;
        }
        if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
        return {
          registry: typeof value.registry === 'string' && value.registry !== '' ? value.registry : null,
          fallbackRegistries: Array.isArray(value.fallbackRegistries)
            ? value.fallbackRegistries.filter(item => typeof item === 'string')
            : [],
          resolved: typeof value.resolved === 'string' && value.resolved !== '' ? value.resolved : null,
        };
      } catch {
        return null;
      } finally {
        if (timer !== null) clearTimeout(timer);
      }
    }

    const FULL_GIT_COMMIT = /^[0-9a-f]{40}$/iu;

    function githubRepoFromUrl(value) {
      if (typeof value !== 'string' || value.trim() === '') return null;
      const match = /^https?:\/\/(?:www\.)?github\.com\/([^/#?\s]+)\/([^/#?\s]+?)(?:\.git)?\/?$/iu.exec(value.trim());
      if (match === null) return null;
      return { owner: match[1], repo: match[2] };
    }

    function parseGithubInstallSpec(spec) {
      if (typeof spec !== 'string' || spec.trim() === '') return null;
      const text = spec.trim();
      let repoText = '';
      let fragment = '';
      const shorthand = /^github:([^#]+)(?:#(.*))?$/iu.exec(text);
      if (shorthand !== null) {
        repoText = shorthand[1];
        fragment = shorthand[2] ?? '';
      } else {
        const gitUrl = /^git\+?(https?:\/\/github\.com\/[^#]+?)(?:#(.*))?$/iu.exec(text);
        if (gitUrl === null) return null;
        repoText = gitUrl[1];
        fragment = gitUrl[2] ?? '';
      }
      const repository = githubRepoFromUrl(repoText.startsWith('http') ? repoText : `https://github.com/${repoText}`);
      if (repository === null) return null;
      const parts = fragment.split('&');
      const ref = (parts[0] ?? '').trim();
      let path = '';
      for (const part of parts.slice(1)) {
        if (part.startsWith('path:/')) path = part.slice('path:/'.length);
      }
      return { ...repository, ref, path };
    }

    function gitSourceCoordinates(task) {
      const fromSource = githubRepoFromUrl(task.sourceUrl);
      const parsedSpec = parseGithubInstallSpec(task.spec);
      let owner = '';
      let repo = '';
      let ref = '';
      let path = '';
      if (fromSource !== null) {
        owner = fromSource.owner;
        repo = fromSource.repo;
        ref = typeof task.sourceCommit === 'string' ? task.sourceCommit : '';
        path = typeof task.sourcePath === 'string' ? task.sourcePath : '';
        if (ref === '' && parsedSpec !== null) {
          ref = parsedSpec.ref;
          if (path === '') path = parsedSpec.path;
        }
      } else if (parsedSpec !== null) {
        owner = parsedSpec.owner;
        repo = parsedSpec.repo;
        ref = parsedSpec.ref;
        path = parsedSpec.path;
      } else {
        return null;
      }
      if (!FULL_GIT_COMMIT.test(ref)) return null;
      return { owner, repo, ref, path };
    }

    function encodeRepositoryPath(path) {
      return String(path ?? '')
        .replace(/^\/+|\/+$/gu, '')
        .split('/')
        .filter(part => part !== '' && part !== '.' && part !== '..')
        .map(part => encodeURIComponent(part))
        .join('/');
    }

    async function fetchWithTimeout(url, timeoutMs = 7000) {
      const controller = new AbortController();
      const timer = setTimeout(() => {
        try { controller.abort(); } catch { /* already aborted */ }
      }, timeoutMs);
      try {
        return await fetch(url, { signal: controller.signal, cache: 'no-store' });
      } finally {
        clearTimeout(timer);
      }
    }

    async function checkGitPluginManifest(coordinates) {
      const path = encodeRepositoryPath(coordinates.path);
      const manifestPath = path === '' ? 'package.json' : `${path}/package.json`;
      const owner = encodeURIComponent(coordinates.owner);
      const repo = encodeURIComponent(coordinates.repo);
      const ref = encodeURIComponent(coordinates.ref);
      const urls = [
        `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${manifestPath}`,
        `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${ref}/${manifestPath}`,
      ];
      let missing = 0;
      for (const url of urls) {
        let response;
        try {
          response = await fetchWithTimeout(url);
        } catch {
          continue;
        }
        if (response.status === 404) {
          missing += 1;
          if (missing >= 2) return { ok: false, errorCode: 'not-plugin-missing' };
          continue;
        }
        if (!response.ok) continue;
        let manifest;
        try {
          manifest = await response.json();
        } catch {
          continue;
        }
        if (manifest === null || typeof manifest !== 'object' || Array.isArray(manifest)) continue;
        const bundle = manifest.dsh !== null && typeof manifest.dsh === 'object' ? manifest.dsh.bundle : undefined;
        if (bundle !== undefined && bundle !== null) return { ok: true };
        return { ok: false, errorCode: 'not-plugin-manifest' };
      }
      // GitHub's contents API is the third check for the case where one CDN is unreachable.
      try {
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${manifestPath}?ref=${ref}`;
        const response = await fetchWithTimeout(apiUrl);
        if (response.status === 404) {
          missing += 1;
          if (missing >= 2) return { ok: false, errorCode: 'not-plugin-missing' };
        } else if (response.ok) {
          const payload = await response.json();
          if (payload !== null && typeof payload === 'object' && typeof payload.content === 'string' && payload.encoding === 'base64') {
            let manifest;
            try {
              manifest = JSON.parse(decodeBase64Text(payload.content));
            } catch {
              manifest = undefined;
            }
            if (manifest !== null && typeof manifest === 'object' && !Array.isArray(manifest)) {
              const bundle = manifest.dsh !== null && typeof manifest.dsh === 'object' ? manifest.dsh.bundle : undefined;
              if (bundle !== undefined && bundle !== null) return { ok: true };
              return { ok: false, errorCode: 'not-plugin-manifest' };
            }
          }
        }
      } catch {
        // Inconclusive; let the Host's installer be the judge.
      }
      // Network/HTTP failures are inconclusive; let the Host's installer be the judge.
      return { ok: true };
    }

    function makeInstallTask(request) {
      const source = request !== null && typeof request === 'object' ? request : {};
      const name = typeof source.name === 'string' ? source.name : '';
      const title = typeof source.title === 'string' && source.title !== '' ? source.title : name;
      const spec = typeof source.spec === 'string' ? source.spec : '';
      return {
        id: newInstallId('task'),
        requestId: '',
        name,
        title,
        version: typeof source.version === 'string' ? source.version : '',
        spec,
        sourceType: installSourceTypeOf(source.sourceType, spec),
        sourceUrl: typeof source.sourceUrl === 'string' ? source.sourceUrl : '',
        sourceCommit: typeof source.sourceCommit === 'string' ? source.sourceCommit : '',
        sourcePath: typeof source.sourcePath === 'string' ? source.sourcePath : '',
        fallbackAttempted: false,
        npmFallback: false,
        registry: typeof source.registry === 'string' ? source.registry : '',
        registryMode: source.registryMode === 'official' || source.registryMode === 'mirror' ? source.registryMode : 'auto',
        activeRegistry: '',
        registryCandidates: [],
        registryTried: [],
        registryPlanReady: false,
        status: 'queued',
        stage: 'queued',
        progress: 0,
        indeterminate: false,
        packagesTotal: 0,
        packagesAdded: 0,
        packagesDownloaded: 0,
        building: false,
        lastLog: '',
        error: '',
        errorCode: '',
        pendingBuilds: [],
        approvedBuilds: [],
        restartRequired: false,
        cancelling: false,
        queuedAt: Date.now(),
        startedAt: 0,
        updatedAt: Date.now(),
      };
    }

    function restoreInstallTask(raw) {
      const base = makeInstallTask(raw);
      const status = INSTALL_PERSISTED_STATUSES.has(raw.status) ? raw.status : 'queued';
      const finite = (value, fallback, maximum = Number.MAX_SAFE_INTEGER) => Number.isFinite(value)
        ? Math.max(0, Math.min(maximum, value))
        : fallback;
      const strings = values => Array.isArray(values) ? values.filter(value => typeof value === 'string' && value !== '') : [];
      return {
        ...base,
        id: typeof raw.id === 'string' && raw.id !== '' ? raw.id : base.id,
        requestId: typeof raw.requestId === 'string' ? raw.requestId : '',
        name: typeof raw.name === 'string' ? raw.name : '',
        title: typeof raw.title === 'string' && raw.title !== '' ? raw.title : base.title,
        version: typeof raw.version === 'string' ? raw.version : '',
        spec: typeof raw.spec === 'string' ? raw.spec : '',
        sourceType: installSourceTypeOf(raw.sourceType, typeof raw.spec === 'string' ? raw.spec : ''),
        sourceUrl: typeof raw.sourceUrl === 'string' ? raw.sourceUrl : '',
        sourceCommit: typeof raw.sourceCommit === 'string' ? raw.sourceCommit : '',
        sourcePath: typeof raw.sourcePath === 'string' ? raw.sourcePath : '',
        fallbackAttempted: raw.fallbackAttempted === true,
        npmFallback: raw.npmFallback === true,
        registry: typeof raw.registry === 'string' ? raw.registry : '',
        registryMode: raw.registryMode === 'official' || raw.registryMode === 'mirror' ? raw.registryMode : 'auto',
        activeRegistry: typeof raw.activeRegistry === 'string' ? raw.activeRegistry : '',
        registryCandidates: strings(raw.registryCandidates),
        registryTried: strings(raw.registryTried),
        registryPlanReady: raw.registryPlanReady === true,
        status,
        stage: typeof raw.stage === 'string' && raw.stage !== '' ? raw.stage : (status === 'needs-approval' ? 'needsApproval' : 'queued'),
        progress: finite(raw.progress, 0, 1),
        indeterminate: raw.indeterminate === true,
        packagesTotal: finite(raw.packagesTotal, 0),
        packagesAdded: finite(raw.packagesAdded, 0),
        packagesDownloaded: finite(raw.packagesDownloaded, 0),
        building: raw.building === true,
        lastLog: typeof raw.lastLog === 'string' ? raw.lastLog : '',
        error: typeof raw.error === 'string' ? raw.error : '',
        errorCode: typeof raw.errorCode === 'string' ? raw.errorCode : '',
        pendingBuilds: strings(raw.pendingBuilds),
        approvedBuilds: strings(raw.approvedBuilds),
        restartRequired: raw.restartRequired === true,
        cancelling: raw.cancelling === true,
        queuedAt: Number.isFinite(raw.queuedAt) ? raw.queuedAt : base.queuedAt,
        startedAt: Number.isFinite(raw.startedAt) ? raw.startedAt : 0,
        updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : Date.now(),
      };
    }

    function installTaskSnapshot() {
      return installTaskState.tasks.map(task => ({
        ...task,
        pendingBuilds: [...task.pendingBuilds],
        approvedBuilds: [...task.approvedBuilds],
        registryCandidates: [...task.registryCandidates],
        registryTried: [...task.registryTried],
      }));
    }

    function subscribeInstallTasks(listener) {
      installTaskState.listeners.add(listener);
      return () => { installTaskState.listeners.delete(listener); };
    }

    function emitInstallTasks() {
      const snapshot = installTaskSnapshot();
      for (const listener of [...installTaskState.listeners]) {
        try {
          listener(snapshot);
        } catch {
          // One mounted Store cannot break the others or the background task.
        }
      }
    }

    function scheduleInstallEmit() {
      if (installTaskState.emitTimer !== null) return;
      installTaskState.emitTimer = setTimeout(() => {
        installTaskState.emitTimer = null;
        emitInstallTasks();
      }, 140);
    }

    function persistInstallTasks() {
      const saved = installTaskState.tasks
        .filter(task => INSTALL_PERSISTED_STATUSES.has(task.status))
        .map(task => ({
          id: task.id,
          requestId: task.requestId,
          name: task.name,
          title: task.title,
          version: task.version,
          spec: task.spec,
          sourceType: task.sourceType,
          sourceUrl: task.sourceUrl,
          sourceCommit: task.sourceCommit,
          sourcePath: task.sourcePath,
          fallbackAttempted: task.fallbackAttempted,
          npmFallback: task.npmFallback,
          registry: task.registry,
          registryMode: task.registryMode,
          activeRegistry: task.activeRegistry,
          registryCandidates: [...task.registryCandidates],
          registryTried: [...task.registryTried],
          registryPlanReady: task.registryPlanReady,
          status: task.status,
          stage: task.stage,
          progress: task.progress,
          indeterminate: task.indeterminate,
          packagesTotal: task.packagesTotal,
          packagesAdded: task.packagesAdded,
          packagesDownloaded: task.packagesDownloaded,
          building: task.building,
          lastLog: task.lastLog,
          error: task.error,
          errorCode: task.errorCode,
          pendingBuilds: [...task.pendingBuilds],
          approvedBuilds: [...task.approvedBuilds],
          restartRequired: task.restartRequired,
          cancelling: task.cancelling,
          queuedAt: task.queuedAt,
          startedAt: task.startedAt,
          updatedAt: task.updatedAt,
        }));
      if (saved.length === 0) removeStored(STORAGE.installTasks);
      else writeStored(STORAGE.installTasks, saved);
    }

    function installPluginManager() {
      const runtime = installTaskState.runtime;
      if (runtime === null || runtime === undefined) return undefined;
      return runtime.remote?.pluginManager;
    }

    function removeInstallTask(id) {
      const index = installTaskState.tasks.findIndex(task => task.id === id);
      if (index === -1) return;
      installTaskState.tasks.splice(index, 1);
      installLogBuffers.delete(id);
      if (installTaskState.activeId === id) installTaskState.activeId = null;
      persistInstallTasks();
      emitInstallTasks();
    }

    function installTaskStageLabel(task, t) {
      if (task.status === 'queued') return t('installStageQueued');
      if (task.status === 'connecting') return task.stage === 'checking' ? t('installStageChecking') : t('installStageConnecting');
      if (task.status === 'cancelling') return t('installDialogCancelling');
      if (task.status === 'applying') return t('installStageApplying');
      if (task.status === 'needs-approval') return t('installStageNeedsApproval');
      if (task.status === 'unknown') return t('installStageUnknown');
      if (task.status === 'error') {
        return task.errorCode === 'not-plugin-missing' || task.errorCode === 'not-plugin-manifest'
          ? t('installStageNotPlugin')
          : t('installDialogFailed');
      }
      if (task.status === 'done') return task.restartRequired ? t('installDialogDoneRestart') : t('installDialogDone');
      if (task.building || task.stage === 'preparing') return t('installStagePreparing');
      if (task.packagesAdded > 0 && task.packagesTotal > 0 && task.packagesAdded < task.packagesTotal) return t('installStageDownloading');
      if (task.packagesAdded > 0 || task.stage === 'installing') return t('installDialogInstalling');
      return t('installStageDownloading');
    }

    function installTaskElapsed(task, now, t) {
      if (!Number.isFinite(task.startedAt) || task.startedAt <= 0) return '';
      const seconds = Math.max(0, Math.floor((now - task.startedAt) / 1000));
      const minutes = Math.floor(seconds / 60);
      const rest = seconds % 60;
      return minutes > 0
        ? t('durationMinutes', { minutes, seconds: rest })
        : t('durationSeconds', { seconds: rest });
    }

    function installTaskDetail(task, now, t) {
      if (!INSTALL_ACTIVE_STATUSES.has(task.status)) return '';
      const parts = [];
      if (task.packagesTotal > 0 && task.packagesAdded > 0) {
        parts.push(t('installPackages', {
          done: Math.min(task.packagesAdded, task.packagesTotal),
          total: task.packagesTotal,
        }));
      }
      if (INSTALL_RUNNING_STATUSES.has(task.status)) {
        const elapsed = installTaskElapsed(task, now, t);
        if (elapsed !== '') parts.push(elapsed);
      }
      return parts.join(' · ');
    }

    function pendingBuildsOf(error) {
      const details = error?.details;
      if (details !== null && typeof details === 'object' && Array.isArray(details.pendingBuilds)) {
        return details.pendingBuilds.filter(value => typeof value === 'string' && value !== '');
      }
      return [];
    }

    function installTaskNeedsApproval(task, builds) {
      installLogBuffers.delete(task.id);
      task.status = 'needs-approval';
      task.stage = 'needsApproval';
      task.pendingBuilds = [...builds];
      task.approvedBuilds = [];
      task.registryCandidates = [];
      task.registryTried = [];
      task.activeRegistry = '';
      task.registryPlanReady = false;
      task.error = '';
      task.errorCode = '';
      task.cancelling = false;
      task.indeterminate = false;
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
    }

    function installTaskFailed(task, errorCode, message) {
      installLogBuffers.delete(task.id);
      task.status = 'error';
      task.stage = 'error';
      task.errorCode = errorCode;
      task.error = typeof message === 'string' ? message : '';
      task.pendingBuilds = [];
      task.registryCandidates = [];
      task.registryPlanReady = false;
      task.cancelling = false;
      task.indeterminate = false;
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
    }

    function advanceInstallRegistry(task, result) {
      const diagnostic = result?.error?.diagnostic || result?.error?.message || result?.error?.code || '';
      const registryFailure = result?.failedAt === 'registry'
        || (result?.failedAt === undefined && INSTALL_REGISTRY_FAILURE.test(stripTerminalCodes(diagnostic)));
      if (!registryFailure) return false;
      if (typeof task.activeRegistry === 'string' && !task.registryTried.includes(task.activeRegistry)) {
        task.registryTried.push(task.activeRegistry);
      }
      const attempted = new Set();
      for (const value of task.registryTried) attempted.add(registryCandidateKey(value, installTaskState.registryInfo));
      if (Array.isArray(result?.registries)) {
        for (const entry of result.registries) {
          attempted.add(registryCandidateKey(entry === null || entry === undefined ? '' : entry, installTaskState.registryInfo));
        }
      }
      const remaining = task.registryCandidates.filter(candidate => !attempted.has(registryCandidateKey(candidate, installTaskState.registryInfo)));
      task.registryCandidates = remaining;
      if (remaining.length === 0) return false;
      installLogBuffers.delete(task.id);
      task.status = 'queued';
      task.stage = 'queued';
      task.requestId = '';
      task.progress = 0;
      task.indeterminate = false;
      task.building = false;
      task.packagesTotal = 0;
      task.packagesAdded = 0;
      task.packagesDownloaded = 0;
      task.lastLog = '';
      task.error = '';
      task.errorCode = '';
      task.pendingBuilds = [];
      task.cancelling = false;
      task.registryPlanReady = true;
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
      return true;
    }

    function installTaskSettleAnswer(task, answer) {
      let result;
      if (answer !== null && typeof answer === 'object' && Object.prototype.hasOwnProperty.call(answer, 'ok')) {
        if (answer.ok !== true) {
          if (task.cancelling) {
            removeInstallTask(task.id);
            return;
          }
          const pending = pendingBuildsOf(answer.error);
          if (pending.length > 0) installTaskNeedsApproval(task, pending);
          else {
            const failure = answer.error !== null && typeof answer.error === 'object' ? answer.error : {};
            const diagnostic = failure.diagnostic || failure.message || failure.code || (typeof answer.error === 'string' ? answer.error : '');
            if (advanceInstallRegistry(task, {
              failedAt: failure.failedAt,
              registries: failure.registries,
              error: { diagnostic: failure.diagnostic || '', message: failure.message || '', code: failure.code || '' },
            })) return;
            if (!startNpmFallbackIfNeeded(task, diagnostic)) installTaskFailed(task, 'error', diagnostic);
          }
          return;
        }
        result = answer.value;
      } else {
        result = answer;
      }
      if (result === null || result === undefined || typeof result !== 'object') {
        if (task.cancelling) removeInstallTask(task.id);
        else installTaskFailed(task, 'error', '');
        return;
      }
      const pending = Array.isArray(result.pendingBuilds)
        ? result.pendingBuilds.filter(value => typeof value === 'string' && value !== '')
        : [];
      if (result.application === 'failed' || result.application === 'cancelled') {
        if (task.cancelling || result.application === 'cancelled') {
          removeInstallTask(task.id);
          return;
        }
        if (pending.length > 0) {
          installTaskNeedsApproval(task, pending);
          return;
        }
        if (advanceInstallRegistry(task, result)) return;
        const diagnostic = result.error?.diagnostic || result.error?.message || result.error?.code || '';
        if (!startNpmFallbackIfNeeded(task, diagnostic)) installTaskFailed(task, 'error', diagnostic);
        return;
      }
      task.status = 'done';
      installLogBuffers.delete(task.id);
      task.stage = result.application === 'restart-required' ? 'doneRestart' : 'done';
      task.restartRequired = result.application === 'restart-required';
      task.progress = 1;
      task.indeterminate = false;
      task.building = false;
      task.cancelling = false;
      task.error = '';
      task.errorCode = '';
      task.pendingBuilds = [];
      task.registryCandidates = [];
      task.registryPlanReady = false;
      task.lastLog = '';
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
    }

    async function runInstallTask(task) {
      const manager = installPluginManager();
      const coordinates = isGitSourceTask(task) ? gitSourceCoordinates(task) : null;
      if (!task.registryPlanReady) {
        let info = installTaskState.registryInfo;
        if (info === null || info === undefined) {
          const fetched = manager !== undefined && manager !== null && typeof manager.registries === 'function'
            ? await readInstallRegistries(manager)
            : null;
          if (fetched !== null) {
            installTaskState.registryInfo = fetched;
            info = fetched;
          }
        }
        if (!installTaskState.tasks.includes(task)) {
          if (installTaskState.activeId === task.id) installTaskState.activeId = null;
          pumpInstallTasks();
          return;
        }
        task.registryCandidates = buildInstallRegistryCandidates(task, info);
        task.registryPlanReady = true;
      }
      if (task.registryCandidates.length === 0) {
        installTaskFailed(task, 'error', '');
        if (installTaskState.activeId === task.id) installTaskState.activeId = null;
        pumpInstallTasks();
        return;
      }
      const registry = task.registryCandidates.shift();
      task.activeRegistry = registry;
      if (!task.registryTried.includes(registry)) task.registryTried.push(registry);
      const requestId = newInstallId('install');
      task.requestId = requestId;
      task.status = 'connecting';
      task.stage = coordinates === null ? 'connecting' : 'checking';
      task.progress = 0.03;
      task.indeterminate = true;
      task.building = false;
      task.packagesTotal = 0;
      task.packagesAdded = 0;
      task.packagesDownloaded = 0;
      task.lastLog = '';
      task.error = '';
      task.errorCode = '';
      task.pendingBuilds = [];
      task.cancelling = false;
      if (!Number.isFinite(task.startedAt) || task.startedAt <= 0) task.startedAt = Date.now();
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
      try {
        if (manager === undefined || manager === null || typeof manager.installBundle !== 'function') {
          installTaskFailed(task, 'no-manager', '');
          return;
        }
        if (coordinates !== null) {
          const checked = await checkGitPluginManifest(coordinates);
          if (!installTaskState.tasks.includes(task)) return;
          if (task.cancelling) {
            removeInstallTask(task.id);
            return;
          }
          if (!checked.ok) {
            installTaskFailed(task, checked.errorCode, '');
            return;
          }
          task.stage = 'connecting';
          task.updatedAt = Date.now();
          emitInstallTasks();
        }
        const answer = await manager.installBundle(task.spec, {
          enabled: true,
          requestId,
          ...(registry !== '' ? { registry } : {}),
          ...(task.approvedBuilds.length > 0 ? { approvedBuilds: [...task.approvedBuilds] } : {}),
        });
        if (installTaskState.tasks.includes(task)) installTaskSettleAnswer(task, answer);
      } catch (error) {
        if (!installTaskState.tasks.includes(task)) return;
        if (task.cancelling) removeInstallTask(task.id);
        else {
          const diagnostic = messageOf(error);
          if (INSTALL_REGISTRY_FAILURE.test(stripTerminalCodes(diagnostic))
            && advanceInstallRegistry(task, { failedAt: 'registry', error: { message: diagnostic } })) return;
          if (!startNpmFallbackIfNeeded(task, diagnostic)) installTaskFailed(task, 'error', diagnostic);
        }
      } finally {
        if (installTaskState.activeId === task.id) installTaskState.activeId = null;
        pumpInstallTasks();
      }
    }

    function pumpInstallTasks() {
      if (installTaskState.activeId !== null) return;
      const next = installTaskState.tasks.find(task => task.status === 'queued');
      if (next === undefined) return;
      installTaskState.activeId = next.id;
      void runInstallTask(next);
    }

    function enqueueInstallTask(request, ctx) {
      if (ctx !== undefined && ctx !== null) installTaskState.runtime = ctx;
      const name = request !== null && typeof request === 'object' && typeof request.name === 'string' ? request.name : '';
      const existing = openInstallTaskFor(name);
      if (existing !== undefined) {
        emitInstallTasks();
        return existing;
      }
      installTaskState.tasks = installTaskState.tasks.filter(task => !(task.name === name && INSTALL_SETTLED_STATUSES.has(task.status)));
      const task = makeInstallTask(request);
      installTaskState.tasks.push(task);
      persistInstallTasks();
      emitInstallTasks();
      pumpInstallTasks();
      return task;
    }

    function cancelInstallTask(id) {
      const task = installTaskById(id);
      if (task === undefined) return;
      if (task.status === 'queued' || task.status === 'needs-approval') {
        removeInstallTask(id);
        return;
      }
      if (!INSTALL_RUNNING_STATUSES.has(task.status) || task.cancelling) return;
      task.cancelling = true;
      task.status = 'cancelling';
      task.stage = 'cancelling';
      task.indeterminate = true;
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
      const manager = installPluginManager();
      if (manager !== undefined && manager !== null && typeof manager.cancelInstall === 'function') {
        try {
          const cancellation = manager.cancelInstall(task.requestId);
          if (cancellation !== null && cancellation !== undefined && typeof cancellation.catch === 'function') {
            cancellation.catch(() => { /* The original install promise settles on its own. */ });
          }
        } catch {
          // The original install promise settles on its own.
        }
      }
    }

    function approveInstallTask(id) {
      const task = installTaskById(id);
      if (task === undefined || task.status !== 'needs-approval' || task.pendingBuilds.length === 0) return;
      task.approvedBuilds = [...task.pendingBuilds];
      task.pendingBuilds = [];
      task.status = 'queued';
      task.stage = 'queued';
      task.progress = 0;
      task.indeterminate = false;
      task.error = '';
      task.errorCode = '';
      task.registryCandidates = [];
      task.registryTried = [];
      task.activeRegistry = '';
      task.registryPlanReady = false;
      task.requestId = '';
      task.building = false;
      task.startedAt = 0;
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
      pumpInstallTasks();
    }

    function retryInstallTask(id) {
      const task = installTaskById(id);
      if (task === undefined || (task.status !== 'error' && task.status !== 'unknown')) return;
      task.status = 'queued';
      task.stage = 'queued';
      task.progress = 0;
      task.indeterminate = false;
      task.error = '';
      task.errorCode = '';
      task.pendingBuilds = [];
      task.cancelling = false;
      task.requestId = '';
      task.building = false;
      task.registryCandidates = [];
      task.registryTried = [];
      task.activeRegistry = '';
      task.registryPlanReady = false;
      task.startedAt = 0;
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
      pumpInstallTasks();
    }

    function dismissInstallTask(id) {
      const task = installTaskById(id);
      if (task === undefined) return;
      if (INSTALL_RUNNING_STATUSES.has(task.status) || task.status === 'queued') return;
      removeInstallTask(id);
    }

    function stripTerminalCodes(value) {
      return String(value ?? '')
        .replace(/\u001b\[[0-?]*[ -/]*[@-~]/gu, '')
        .replace(/\u001b\][^\u0007]*(?:\u0007|\u001b\\)/gu, '');
    }

    function recomputeInstallProgress(task) {
      if (task.status === 'cancelling') {
        task.indeterminate = true;
        return;
      }
      if (task.status === 'applying') {
        task.stage = 'applying';
        task.progress = Math.max(task.progress, 0.94);
        task.indeterminate = false;
        return;
      }
      if (task.building) {
        task.stage = 'preparing';
        task.indeterminate = true;
        task.progress = Math.max(task.progress, 0.35);
        return;
      }
      if (task.packagesTotal > 0 && task.packagesAdded > 0) {
        const fraction = Math.min(1, task.packagesAdded / task.packagesTotal);
        task.stage = fraction >= 1 ? 'installing' : 'downloading';
        task.progress = Math.max(task.progress, Math.min(0.86, 0.12 + 0.74 * fraction));
        task.indeterminate = false;
        return;
      }
      if (task.packagesTotal > 0 && task.packagesDownloaded > 0) {
        task.stage = 'downloading';
        task.progress = Math.max(task.progress, 0.12);
        task.indeterminate = true;
        return;
      }
      task.indeterminate = true;
      if (task.status === 'installing') task.stage = 'downloading';
      task.progress = Math.max(task.progress, 0.08);
    }

    function installTaskIngestLog(task, rawText) {
      if (typeof rawText !== 'string' || rawText === '') return;
      const clean = stripTerminalCodes(rawText).replace(/\r/gu, '\n');
      const combined = (installLogBuffers.get(task.id) ?? '') + clean;
      const segments = combined.split('\n');
      const remainder = segments.pop() ?? '';
      if (remainder === '') installLogBuffers.delete(task.id);
      else installLogBuffers.set(task.id, remainder.length > 8192 ? remainder.slice(-8192) : remainder);
      const lines = segments.map(line => line.trim()).filter(line => line !== '');
      const last = lines.length > 0 ? lines[lines.length - 1] : remainder.trim();
      if (typeof last === 'string' && last !== '') task.lastLog = last.slice(0, 240);
      if (lines.length === 0) {
        task.updatedAt = Date.now();
        scheduleInstallEmit();
        return;
      }
      let progressChanged = false;
      for (const line of lines) {
        const nested = /\bpnpm-install\b/u.test(line) || /(?:^|\s)\. prepare:/u.test(line);
        if (nested) {
          if (!task.building) {
            task.building = true;
            progressChanged = true;
          }
          if (task.status !== 'cancelling' && task.status !== 'applying' && task.stage !== 'preparing') {
            task.stage = 'preparing';
            progressChanged = true;
          }
          continue;
        }
        const packages = /\bPackages:\s*\+(\d+)/u.exec(line);
        if (packages !== null) {
          const total = Number.parseInt(packages[1], 10);
          if (Number.isFinite(total) && total > 0) {
            task.packagesTotal = Math.max(task.packagesTotal, total);
            task.building = false;
            progressChanged = true;
          }
        }
        const progress = /\bProgress:\s*resolved\s+(\d+),\s*reused\s+(\d+),\s*downloaded\s+(\d+),\s*added\s+(\d+)/u.exec(line);
        if (progress !== null) {
          task.packagesDownloaded = Math.max(task.packagesDownloaded, Number.parseInt(progress[3], 10) || 0);
          task.packagesAdded = Math.max(task.packagesAdded, Number.parseInt(progress[4], 10) || 0);
          task.building = false;
          progressChanged = true;
        }
      }
      if (progressChanged) recomputeInstallProgress(task);
      else if (task.status === 'installing' && task.stage !== 'preparing' && task.stage !== 'applying' && !task.packagesTotal) {
        task.indeterminate = true;
        task.progress = Math.max(task.progress, 0.08);
      }
      task.updatedAt = Date.now();
      scheduleInstallEmit();
    }

    function installTaskStateEvent(progress) {
      if (progress === null || typeof progress !== 'object' || typeof progress.requestId !== 'string') return;
      const task = installTaskByRequest(progress.requestId);
      if (task === undefined || INSTALL_SETTLED_STATUSES.has(task.status)) return;
      if (progress.phase === 'cancelling') {
        task.cancelling = true;
        task.status = 'cancelling';
        task.stage = 'cancelling';
        task.indeterminate = true;
      } else if (progress.phase === 'applying') {
        if (!task.cancelling) {
          task.status = 'applying';
          task.stage = 'applying';
          task.progress = Math.max(task.progress, 0.94);
          task.indeterminate = false;
        }
      } else if (progress.phase === 'installing') {
        if (!task.cancelling) {
          task.status = 'installing';
          if (task.stage === 'queued' || task.stage === 'connecting') task.stage = task.building ? 'preparing' : 'downloading';
          task.progress = Math.max(task.progress, 0.08);
          if (task.building) task.indeterminate = true;
        }
        if (progress.attempt !== null && typeof progress.attempt === 'object') {
          task.attemptIndex = Number(progress.attempt.index) || 0;
          task.attemptTotal = Number(progress.attempt.total) || 0;
        }
      }
      task.updatedAt = Date.now();
      persistInstallTasks();
      emitInstallTasks();
    }

    function installTaskLogEvent(chunk) {
      if (chunk === null || typeof chunk !== 'object' || typeof chunk.requestId !== 'string' || typeof chunk.text !== 'string') return;
      const task = installTaskByRequest(chunk.requestId);
      if (task === undefined || INSTALL_SETTLED_STATUSES.has(task.status)) return;
      installTaskIngestLog(task, chunk.text);
    }

    async function reattachInstallTask(task) {
      const manager = installPluginManager();
      if (!task.registryPlanReady) {
        let info = installTaskState.registryInfo;
        if (info === null || info === undefined) {
          const fetched = manager !== undefined && manager !== null && typeof manager.registries === 'function'
            ? await readInstallRegistries(manager)
            : null;
          if (fetched !== null) {
            installTaskState.registryInfo = fetched;
            info = fetched;
          }
        }
        if (!installTaskState.tasks.includes(task)) {
          if (installTaskState.activeId === task.id) installTaskState.activeId = null;
          pumpInstallTasks();
          return;
        }
        task.registryCandidates = buildInstallRegistryCandidates(task, info);
        task.registryPlanReady = true;
        persistInstallTasks();
      }
      task.startedAt = task.startedAt > 0 ? task.startedAt : Date.now();
      task.updatedAt = Date.now();
      task.indeterminate = true;
      if (task.status !== 'cancelling') {
        task.status = 'installing';
        if (task.stage === 'queued' || task.stage === 'connecting') task.stage = 'downloading';
      }
      emitInstallTasks();
      try {
        if (manager === undefined || manager === null || typeof manager.waitForInstall !== 'function') {
          installTaskFailed(task, 'no-manager', '');
          return;
        }
        const answer = await manager.waitForInstall(task.requestId);
        if (!installTaskState.tasks.includes(task)) return;
        let result;
        if (answer !== null && typeof answer === 'object' && Object.prototype.hasOwnProperty.call(answer, 'ok')) {
          if (answer.ok !== true) {
            installTaskSettleAnswer(task, answer);
            return;
          }
          result = answer.value;
        } else {
          result = answer;
        }
        if (result === null || result === undefined) {
          if (task.cancelling) removeInstallTask(task.id);
          else {
            installLogBuffers.delete(task.id);
            task.status = 'unknown';
            task.stage = 'unknown';
            task.indeterminate = false;
            task.errorCode = 'unknown';
            task.error = '';
            task.finishedAt = Date.now();
            task.updatedAt = Date.now();
            persistInstallTasks();
            emitInstallTasks();
          }
          return;
        }
        installTaskSettleAnswer(task, result);
      } catch (error) {
        if (!installTaskState.tasks.includes(task)) return;
        if (task.cancelling) removeInstallTask(task.id);
        else {
          const diagnostic = messageOf(error);
          if (INSTALL_REGISTRY_FAILURE.test(stripTerminalCodes(diagnostic))
            && advanceInstallRegistry(task, { failedAt: 'registry', error: { message: diagnostic } })) return;
          if (!startNpmFallbackIfNeeded(task, diagnostic)) installTaskFailed(task, 'error', diagnostic);
        }
      } finally {
        if (installTaskState.activeId === task.id) installTaskState.activeId = null;
        pumpInstallTasks();
      }
    }

    function restoreInstallTasks() {
      if (installTaskState.restored) return;
      installTaskState.restored = true;
      const saved = readStored(STORAGE.installTasks, []);
      if (!Array.isArray(saved) || saved.length === 0) {
        emitInstallTasks();
        return;
      }
      let added = false;
      for (const raw of saved) {
        if (raw === null || typeof raw !== 'object' || typeof raw.name !== 'string' || typeof raw.spec !== 'string') continue;
        const task = restoreInstallTask(raw);
        if (installTaskState.tasks.some(existing => existing.id === task.id)) continue;
        if (task.requestId !== '' && installTaskState.tasks.some(existing => existing.requestId === task.requestId)) continue;
        installTaskState.tasks.push(task);
        added = true;
      }
      if (!added) {
        emitInstallTasks();
        return;
      }
      const running = installTaskState.tasks.find(task => INSTALL_RUNNING_STATUSES.has(task.status));
      if (running !== undefined) {
        for (const task of installTaskState.tasks) {
          if (task === running || !INSTALL_RUNNING_STATUSES.has(task.status)) continue;
          task.status = 'queued';
          task.stage = 'queued';
          task.requestId = '';
          task.cancelling = false;
          task.indeterminate = false;
        }
        installTaskState.activeId = running.id;
        emitInstallTasks();
        void reattachInstallTask(running);
        return;
      }
      emitInstallTasks();
      pumpInstallTasks();
    }

    function attachInstallTasks(ctx) {
      installTaskState.runtime = ctx;
      const disposers = [];
      const remote = ctx.remote;
      if (remote !== null && remote !== undefined && typeof remote.$on === 'function') {
        for (const [eventName, handler] of [
          ['plugin-manager/install-log', installTaskLogEvent],
          ['plugin-manager/install-state', installTaskStateEvent],
        ]) {
          try {
            const result = remote.$on(eventName, handler);
            if (typeof result === 'function') disposers.push(result);
            else if (result !== null && result !== undefined && typeof result.dispose === 'function') disposers.push(() => result.dispose());
          } catch {
            // Older Hosts settle through the Remote reply even without streamed progress.
          }
        }
      }
      restoreInstallTasks();
      return () => {
        for (const dispose of disposers) {
          try { dispose(); } catch { /* already gone */ }
        }
        if (installTaskState.runtime === ctx) installTaskState.runtime = null;
      };
    }

    function useInstallTasks() {
      const [tasks, setTasks] = useState(() => installTaskSnapshot());
      useEffect(() => {
        const update = snapshot => setTasks(snapshot);
        const unsubscribe = subscribeInstallTasks(update);
        setTasks(installTaskSnapshot());
        return unsubscribe;
      }, []);
      return tasks;
    }

    function DownloadIcon({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M8 2v8m0 0 3-3m-3 3L5 7', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M2.5 12.5h11', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }));
    }

    function InstallTaskRow({ task, t, now, onCancel, onApprove, onRetry, onDismiss }) {
      const active = INSTALL_ACTIVE_STATUSES.has(task.status);
      const running = INSTALL_RUNNING_STATUSES.has(task.status);
      const queued = task.status === 'queued';
      const needsApproval = task.status === 'needs-approval';
      const failed = task.status === 'error';
      const unknown = task.status === 'unknown';
      const done = task.status === 'done';
      const notPluginError = failed && (task.errorCode === 'not-plugin-missing' || task.errorCode === 'not-plugin-manifest');
      const showProgress = active || done;
      const determinate = showProgress && !queued && !task.cancelling && !task.indeterminate;
      const progress = Number.isFinite(task.progress) ? Math.max(0, Math.min(1, task.progress)) : 0;
      const percent = Math.round(progress * 100);
      const stage = installTaskStageLabel(task, t);
      const detail = installTaskDetail(task, now, t);
      const rawError = task.errorCode === 'no-manager'
        ? t('installDialogNoManager')
        : task.errorCode === 'not-plugin-missing'
          ? t('installNotPluginMissing')
          : task.errorCode === 'not-plugin-manifest'
            ? t('installNotPluginManifest')
            : task.error || (unknown ? '' : t('installDialogFailed'));
      const fallbackNote = task.npmFallback
        ? (done
            ? t('installNpmFallbackDoneNote', { spec: task.spec })
            : (failed || unknown
                ? t('installNpmFallbackFailedNote', { spec: task.spec })
                : t('installNpmFallbackNote', { spec: task.spec })))
        : '';
      const registryTriedLabels = [...new Set(task.registryTried.map(value => installRegistryLabel(value, t)))];
      const previousRegistryLabels = [...new Set(task.registryTried
        .filter(value => value !== task.activeRegistry)
        .map(value => installRegistryLabel(value, t)))];
      const activeRegistryLabel = installRegistryLabel(task.activeRegistry, t);
      const retryingNote = running && previousRegistryLabels.length > 0
        ? t('installRegistryRetrying', { registry: activeRegistryLabel })
        : '';
      const registryFallbackDoneNote = done && registryTriedLabels.length > 0 && previousRegistryLabels.length > 0
        ? t('installRegistryFallbackDone', { registry: activeRegistryLabel })
        : '';
      const triedNote = (failed || unknown) && registryTriedLabels.length > 0
        ? t('installRegistryTried', { registries: registryTriedLabels.join(', ') })
        : '';
      const buttons = [];
      if (queued) {
        buttons.push(h('button', { key: 'cancel', type: 'button', className: 'dsh-store-taskAction', onClick: () => onCancel(task.id) }, t('installDialogCancel')));
      } else if (running) {
        buttons.push(h('button', {
          key: 'cancel', type: 'button', className: 'dsh-store-taskAction', disabled: task.cancelling,
          onClick: () => onCancel(task.id),
        }, task.cancelling ? t('installDialogCancelling') : t('installDialogCancelRun')));
      } else if (needsApproval) {
        buttons.push(h('button', { key: 'dismiss', type: 'button', className: 'dsh-store-taskAction', onClick: () => onDismiss(task.id) }, t('installDismissAction')));
        buttons.push(h('button', { key: 'approve', type: 'button', className: 'dsh-store-taskAction is-primary', onClick: () => onApprove(task.id) }, t('installDialogAllowScripts')));
      } else if (failed || unknown) {
        buttons.push(h('button', { key: 'dismiss', type: 'button', className: 'dsh-store-taskAction', onClick: () => onDismiss(task.id) }, t('installDismissAction')));
        if (!notPluginError) buttons.push(h('button', { key: 'retry', type: 'button', className: 'dsh-store-taskAction is-primary', onClick: () => onRetry(task.id) }, t('installDialogRetry')));
      } else if (done) {
        buttons.push(h('button', { key: 'dismiss', type: 'button', className: 'dsh-store-taskAction', onClick: () => onDismiss(task.id) }, t('installDismissAction')));
      }
      return h('div', { className: `dsh-store-taskRow is-${task.status}${failed || unknown ? ' is-bad' : ''}` },
        h('div', { className: 'dsh-store-taskTop' },
          h('span', { className: 'dsh-store-taskName' }, task.title || task.name),
          h('span', { className: 'dsh-store-taskStage' }, stage),
          determinate ? h('span', { className: 'dsh-store-taskPercent' }, `${percent}%`) : null),
        showProgress
          ? h('div', {
              className: `dsh-store-taskProgress${queued ? ' is-queued' : determinate ? '' : ' is-indeterminate'}`,
              role: 'progressbar',
              'aria-label': t('installProgressLabel'),
              'aria-valuemin': 0,
              'aria-valuemax': 100,
              ...(determinate ? { 'aria-valuenow': percent } : {}),
            }, h('span', { className: 'dsh-store-taskProgressFill', style: { width: determinate ? `${percent}%` : undefined } }))
          : null,
        detail !== '' ? h('div', { className: 'dsh-store-taskMeta' }, detail) : null,
        fallbackNote !== '' ? h('p', { className: 'dsh-store-taskHint dsh-store-taskFallback' }, fallbackNote) : null,
        retryingNote !== '' ? h('p', { className: 'dsh-store-taskHint dsh-store-taskRegistryNote' }, retryingNote) : null,
        registryFallbackDoneNote !== '' ? h('p', { className: 'dsh-store-taskHint dsh-store-taskFallback' }, registryFallbackDoneNote) : null,
        active && !queued && task.lastLog !== ''
          ? h('div', { className: 'dsh-store-taskLog', title: task.lastLog }, task.lastLog)
          : null,
        needsApproval
          ? h(Fragment, null,
              h('p', { className: 'dsh-store-taskHint' }, t('installDialogScripts')),
              h('div', { className: 'dsh-store-taskScripts' },
                task.pendingBuilds.map(name => h('code', { key: name }, name))))
          : null,
        failed || unknown
          ? h('div', { className: 'dsh-store-taskErrorBox' },
              rawError !== '' ? h('p', { className: 'dsh-store-taskError' }, rawError) : null,
              unknown ? h('p', { className: 'dsh-store-taskHint' }, t('installUnknownNote')) : null)
          : null,
        triedNote !== '' ? h('p', { className: 'dsh-store-taskHint' }, triedNote) : null,
        buttons.length > 0 ? h('div', { className: 'dsh-store-taskActions' }, buttons) : null);
    }

    function InstallTaskDock({ tasks, t, onCancel, onApprove, onRetry, onDismiss }) {
      const [now, setNow] = useState(() => Date.now());
      const live = tasks.some(task => INSTALL_ACTIVE_STATUSES.has(task.status));
      useEffect(() => {
        if (!live) return undefined;
        setNow(Date.now());
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
      }, [live]);
      if (!Array.isArray(tasks) || tasks.length === 0) return null;
      const running = tasks.filter(task => INSTALL_RUNNING_STATUSES.has(task.status)).length;
      const waiting = tasks.filter(task => task.status === 'queued').length;
      const summary = [];
      if (running > 0) summary.push(t('installQueueActive', { count: running }));
      if (waiting > 0) summary.push(t('installQueueWaiting', { count: waiting }));
      return h('section', { className: 'dsh-store-taskDock', 'aria-label': t('installQueueAria') },
        h('div', { className: 'dsh-store-taskDockHead' },
          h('span', { className: 'dsh-store-taskDockTitle' },
            h(DownloadIcon, { size: 15 }),
            h('span', null, t('installQueueTitle'))),
          summary.length > 0 ? h('span', { className: 'dsh-store-taskDockSummary' }, summary.join(' · ')) : null),
        h('p', { className: 'dsh-store-taskDockNote' }, t('installQueueNote')),
        h('div', { className: 'dsh-store-taskList' },
          tasks.map(task => h(InstallTaskRow, {
            key: task.id,
            task,
            t,
            now,
            onCancel,
            onApprove,
            onRetry,
            onDismiss,
          }))));
    }

    function InstallDialog({ request, t, onClose, onConfirm, registryMode, onRegistryModeChange, registryInfo }) {
      const dialogRef = useRef(null);
      const cancelRef = useRef(null);
      useEffect(() => {
        const dialog = dialogRef.current;
        if (dialog !== null && typeof dialog.showModal === 'function' && !dialog.open) {
          try { dialog.showModal(); } catch { /* The browser refused a modal; the content still renders. */ }
        }
        const cancel = cancelRef.current;
        if (cancel !== null && typeof cancel.focus === 'function') {
          try { cancel.focus(); } catch { /* The browser keeps its own focus choice. */ }
        }
        return () => {
          if (dialog !== null && dialog.open) {
            try { dialog.close(); } catch { /* The dialog may already be gone. */ }
          }
        };
      }, []);
      const title = typeof request.title === 'string' && request.title !== '' ? request.title : request.name;
      const specText = typeof request.spec === 'string' ? request.spec : '';
      const mode = registryMode === 'official' || registryMode === 'mirror' ? registryMode : 'auto';
      const pinnedRegistry = typeof request.registry === 'string' ? normalizeRegistryUrl(request.registry) : '';
      const registryHint = mode === 'official' || mode === 'mirror'
        ? t('installRegistryFixedHint')
        : pinnedRegistry !== ''
          ? (isKnownPublicRegistry(pinnedRegistry)
              ? t('installRegistryPinnedPublicHint', { registry: installRegistryLabel(pinnedRegistry, t) })
              : t('installRegistryPinnedPrivateHint', { registry: installRegistryLabel(pinnedRegistry, t) }))
          : registryInfo === null || registryInfo === undefined
            ? t('installRegistryUnavailableHint')
            : t('installRegistryAutoHint');
      const resolvedRegistry = registryInfo !== null && registryInfo !== undefined && typeof registryInfo.resolved === 'string'
        ? installRegistryLabel(registryInfo.resolved, t)
        : '';
      return h('dialog', {
        ref: dialogRef,
        className: 'dsh-store-dialog',
        onCancel: event => {
          event.preventDefault();
          onClose();
        },
        onClick: event => {
          if (event.target === dialogRef.current) onClose();
        },
      }, h('div', { className: 'dsh-store-dialogCard' },
        h('div', { className: 'dsh-store-dialogHead' },
          h('h2', { className: 'dsh-store-dialogTitle' }, t('installDialogTitle')),
          h('button', { type: 'button', className: 'dsh-store-dialogClose', 'aria-label': t('installDialogClose'), onClick: onClose }, '×')),
        h('p', { className: 'dsh-store-dialogLead' }, title),
        h('p', { className: 'dsh-store-dialogPackage' }, request.name),
        request.version !== undefined
          ? h('p', { className: 'dsh-store-dialogMeta' }, t('versionLabel', { version: request.version }))
          : null,
        h('p', { className: 'dsh-store-dialogNote' }, t('installDialogNote')),
        h('p', { className: 'dsh-store-dialogNote dsh-store-dialogBackgroundNote' }, t('installDialogBackgroundNote')),
        h('div', { className: 'dsh-store-dialogRegistry' },
          h('label', { className: 'dsh-store-dialogRegistryField' },
            h('span', { className: 'dsh-store-dialogSourceLabel' }, t('installRegistryField')),
            h('select', {
              className: 'dsh-store-select dsh-store-dialogRegistrySelect',
              'aria-label': t('installRegistryField'),
              value: mode,
              onChange: event => {
                if (typeof onRegistryModeChange === 'function') onRegistryModeChange(event.target.value);
              },
            },
              h('option', { value: 'auto' }, t('installRegistryAuto')),
              h('option', { value: 'official' }, t('installRegistryOfficial')),
              h('option', { value: 'mirror' }, t('installRegistryMirror')))),
          h('p', { className: 'dsh-store-dialogRegistryHint' }, registryHint),
          resolvedRegistry !== '' && mode === 'auto' && pinnedRegistry === ''
            ? h('p', { className: 'dsh-store-dialogRegistryInfo' }, t('installRegistryDshDefault', { registry: resolvedRegistry }))
            : null),
        specText !== ''
          ? h('div', { className: 'dsh-store-dialogSource' },
              h('span', { className: 'dsh-store-dialogSourceLabel' }, t('installDialogSource')),
              h('code', { className: 'dsh-store-dialogSpec' }, specText))
          : null,
        h('div', { className: 'dsh-store-dialogActions' },
          h('button', { ref: cancelRef, type: 'button', className: 'dsh-store-action', autoFocus: true, onClick: onClose }, t('installDialogCancel')),
          h('button', { type: 'button', className: 'dsh-store-action is-primary', onClick: () => onConfirm({ ...request, registryMode: mode }) }, t('installDialogAction')))));
    }

    const TODAY_FIRST_BATCH = 5;
    const TODAY_MORE_STEP = 6;
    const TOP_LIMIT = 12;

    function StoreView(props) {
      const { t, install, openPackage, ctx } = props;
      const host = props.host === 'panel' || props.host === 'page' ? props.host : 'tab';
      const language = languageOf(ctx);
      const installTasks = useInstallTasks();

      const [mode, setMode] = useState(() => readStored(STORAGE.consent, false) === true ? 'today' : 'library');
      const [selected, setSelected] = useState(null);
      const [feedback, setFeedback] = useState(() => normalizeFeedback(readStored(STORAGE.feedback, null)));
      const [consent, setConsent] = useState(() => readStored(STORAGE.consent, false) === true);
      const initialCache = consent ? loadFeedCache(language) : null;
      const [feed, setFeed] = useState(() => initialCache?.data ?? null);
      const [queue, setQueue] = useState(() => initialCache === null ? [] : cachedQueue(initialCache.data, feedback));
      const [feedLoading, setFeedLoading] = useState(false);
      const [feedError, setFeedError] = useState(null);
      const [visibleCount, setVisibleCount] = useState(TODAY_FIRST_BATCH);
      const [installDialog, setInstallDialog] = useState(null);
      const [installRegistryMode, setInstallRegistryMode] = useState(() => {
        const stored = readStored(STORAGE.installRegistry, 'auto');
        return stored === 'official' || stored === 'mirror' ? stored : 'auto';
      });
      const [registryInfo, setRegistryInfo] = useState(() => installTaskState.registryInfo);
      const [hideUnavailable, setHideUnavailable] = useState(() => readStored(STORAGE.hideUnavailable, true) !== false);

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
      const handledInstallTasks = useRef(new Set());
      const nativeInstall = typeof install === 'function' ? install : null;
      const busyInstallNames = useMemo(
        () => new Set(installTasks.filter(task => INSTALL_UNSETTLED_STATUSES.has(task.status)).map(task => task.name)),
        [installTasks]);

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

      function triggerInstall(request) {
        if (request === null || typeof request !== 'object') return;
        const name = typeof request.name === 'string' ? request.name : '';
        if (name !== '' && openInstallTaskFor(name) !== undefined) return;
        const manager = ctx.remote?.pluginManager;
        if ((manager === undefined || manager === null || typeof manager.installBundle !== 'function') && nativeInstall !== null) {
          nativeInstall(request);
          return;
        }
        setInstallDialog(request);
      }

      function updateInstallRegistryMode(next) {
        const mode = next === 'official' || next === 'mirror' ? next : 'auto';
        setInstallRegistryMode(mode);
        writeStored(STORAGE.installRegistry, mode);
      }

      useEffect(() => {
        let cancelled = false;
        const manager = ctx.remote?.pluginManager;
        if (manager === undefined || manager === null || typeof manager.registries !== 'function') return undefined;
        (async () => {
          const info = await readInstallRegistries(manager);
          if (cancelled || info === null) return;
          installTaskState.registryInfo = info;
          setRegistryInfo(info);
        })();
        return () => {
          cancelled = true;
        };
      }, [installDialog]);

      function openPackageHandler(name) {
        if (typeof openPackage === 'function') {
          openPackage(name);
          return;
        }
        try {
          const navigation = typeof ctx.get === 'function' ? ctx.get('pluginNavigation') : undefined;
          if (navigation !== undefined && navigation !== null && typeof navigation.openBundle === 'function') {
            navigation.openBundle(name);
            return;
          }
        } catch {
          // Fall through to the Plugins panel.
        }
        try {
          const layout = typeof ctx.get === 'function' ? ctx.get('layout') : undefined;
          if (layout !== undefined && layout !== null && typeof layout.selectPanel === 'function') layout.selectPanel('plugins');
        } catch {
          // The Store stays usable without cross-panel navigation.
        }
      }

      useEffect(() => {
        let installedAny = false;
        for (const task of installTasks) {
          if (task.status !== 'done' || handledInstallTasks.current.has(task.id)) continue;
          handledInstallTasks.current.add(task.id);
          const name = task.name;
          if (typeof name !== 'string' || name === '') continue;
          setQueue(previous => previous.map(pick => pick?.name === name
            ? { ...pick, installation: { ...(pick.installation ?? {}), status: 'installed' } }
            : pick));
          setSelected(previous => previous !== null && previous.name === name
            ? { ...previous, installation: { ...(previous.installation ?? {}), status: 'installed' } }
            : previous);
          installedAny = true;
        }
        if (installedAny) setBrowseReload(value => value + 1);
      }, [installTasks]);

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
        const visibleQueue = hideUnavailable ? queue.filter(isEntryAvailable) : queue;
        const names = visibleQueue
          .slice(0, visibleCount)
          .map(pick => (pick !== null && typeof pick === 'object' ? pick.name : undefined))
          .filter(name => typeof name === 'string' && name !== '');
        const unseen = names.filter(name => !feedback.seen.includes(name));
        if (unseen.length === 0) return;
        updateFeedback(previous => {
          const nextSeen = [...previous.seen];
          for (const name of unseen) {
            if (!nextSeen.includes(name)) nextSeen.push(name);
          }
          return { ...previous, seen: nextSeen.slice(-300) };
        });
      }, [mode, selected, queue, visibleCount, consent, feedback.seen, hideUnavailable]);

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
          setVisibleCount(TODAY_FIRST_BATCH);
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
        setVisibleCount(TODAY_FIRST_BATCH);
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

      function showMorePicks() {
        const visibleQueue = hideUnavailable ? queue.filter(isEntryAvailable) : queue;
        setVisibleCount(previous => Math.min(visibleQueue.length, previous + TODAY_MORE_STEP));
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
      const visibleEntries = hideUnavailable ? entries.filter(isEntryAvailable) : entries;
      const hiddenUnavailableCount = entries.length - visibleEntries.length;
      const visibleQueue = hideUnavailable ? queue.filter(isEntryAvailable) : queue;
      const hiddenPickCount = queue.length - visibleQueue.length;
      const selectedIndexInfo = indexes.find(index => index.url === selectedIndex);
      const selectedIndexTitle = selectedIndexInfo === undefined
        ? ''
        : (localizeText(ctx, selectedIndexInfo.title) || selectedIndexInfo.url);
      const learningCount = feedback.clicked.reduce((sum, item) => sum + (Number.isFinite(item.count) ? item.count : 1), 0);
      const defaultSortLabel = libraryQueryText(mode, searchText) === '' ? t('sortRecommended') : t('sortBestMatch');

      function hideUnavailableToggle() {
        return h('button', {
          type: 'button',
          className: 'dsh-store-toggle',
          'aria-pressed': hideUnavailable,
          title: t('hiddenUnavailableHint'),
          onClick: () => setHideUnavailable(previous => {
            const next = !previous;
            writeStored(STORAGE.hideUnavailable, next);
            return next;
          }),
        },
          h('span', { className: 'dsh-store-toggleTrack', 'aria-hidden': true },
            h('span', { className: 'dsh-store-toggleThumb' })),
          h('span', { className: 'dsh-store-toggleLabel' }, t('hideUnavailable')));
      }

      const topSwitcher = h('div', { className: 'dsh-store-switch', role: 'group', 'aria-label': t('title') },
        [
          { id: 'today', label: t('tabToday'), Icon: TodayIcon },
          { id: 'top', label: t('tabTop'), Icon: TopIcon },
          { id: 'library', label: t('tabLibrary'), Icon: LibraryIcon },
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

      function pageHeader() {
        return h('header', { className: 'dsh-store-pageHead' },
          h('div', { className: 'dsh-store-pageHeadTitle' },
            h('span', { className: 'dsh-store-pageMark', 'aria-hidden': true }, h(StorePanelIcon, { size: 24 })),
            h('h1', { className: 'dsh-store-pageTitle' }, t('pageTitle'))),
          h('p', { className: 'dsh-store-pageSubtitle' }, t('pageSubtitle')));
      }

      function shell(content, withTabs = true) {
        const pageClass = host === 'panel' ? 'dsh-store-page is-panel' : host === 'page' ? 'dsh-store-page is-page' : 'dsh-store-page is-tab';
        return h('div', { className: pageClass },
          h('style', null, STYLE),
          host === 'page' || host === 'panel' ? pageHeader() : null,
          h('div', { className: 'dsh-store-root' },
            withTabs ? topSwitcher : null,
            installTasks.length > 0
              ? h(InstallTaskDock, {
                  tasks: installTasks,
                  t,
                  onCancel: cancelInstallTask,
                  onApprove: approveInstallTask,
                  onRetry: retryInstallTask,
                  onDismiss: dismissInstallTask,
                })
              : null,
            content,
            installDialog !== null
              ? h(InstallDialog, {
                  request: installDialog,
                  t,
                  registryMode: installRegistryMode,
                  onRegistryModeChange: updateInstallRegistryMode,
                  registryInfo,
                  onClose: () => setInstallDialog(null),
                  onConfirm: request => {
                    setInstallDialog(null);
                    enqueueInstallTask(request, ctx);
                  },
                })
              : null));
      }

      if (selected !== null) {
        return shell(h(EntryDetail, {
          entry: selected,
          t,
          ctx,
          install: triggerInstall,
          openPackage: openPackageHandler,
          onBack: () => setSelected(null),
          onAction: () => recordClick(selected),
          installingNames: busyInstallNames,
        }), false);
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
          const isTop = mode === 'top';
          const isSearch = mode === 'search';
          const sortSelect = h('select', {
            className: 'dsh-store-select',
            'aria-label': t('sortLabel'),
            value: sortId,
            onChange: event => setSortId(event.target.value),
          },
            h('option', { value: 'default' }, defaultSortLabel),
            h('option', { value: 'published' }, t('sortNewest')),
            sortOptions.map(option => h('option', { key: option.id, value: `key:${option.id}` }, option.title)));
          const indexSelect = indexes.length > 1
            ? h('select', {
                className: 'dsh-store-select',
                'aria-label': t('indexLabel'),
                title: selectedIndexTitle,
                value: selectedIndex,
                onChange: event => chooseIndex(event.target.value),
              },
                indexes.map(index => h('option', { key: index.url, value: index.url },
                  localizeText(ctx, index.title) || index.url)))
            : null;
          const controls = [];
          if (!isTop) controls.push(sortSelect);
          controls.push(hideUnavailableToggle());
          if (indexSelect !== null) controls.push(indexSelect);
          const header = h('div', { className: 'dsh-store-libraryHeader' },
            isSearch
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
                    style: toneStyle(categoryTone({ category: option.id, categoryTitle: option.title })),
                    onClick: () => setCategory(option.id),
                  },
                    h('span', { className: 'dsh-store-categoryDot', 'aria-hidden': true }),
                    h('span', { className: 'dsh-store-categoryChipLabel' }, option.title))))
              : null,
            controls.length > 0 ? h('div', { className: 'dsh-store-controls' }, controls) : null);
          const shownEntries = isTop ? visibleEntries.slice(0, TOP_LIMIT) : visibleEntries;
          const grid = shownEntries.length > 0
            ? h('div', { className: `dsh-store-grid${isTop ? ' is-top' : ''}` },
                shownEntries.map((entry, index) => h(PreviewCard, {
                  key: entry.name,
                  entry,
                  t,
                  ctx,
                  install: triggerInstall,
                  openPackage: openPackageHandler,
                  sourceUrl: selectedIndex,
                  rank: isTop ? index + 1 : undefined,
                  onOpen: item => openEntry(item, selectedIndex),
                  onAction: () => recordClick(entry),
                  installingNames: busyInstallNames,
                })))
            : null;
          return h(Fragment, null,
            header,
            h('div', { className: 'dsh-store-statusRow', role: 'status' },
              browse.loading
                ? h(Fragment, null, h(Spinner), h('span', null, t('loading')))
                : hasData
                  ? h(Fragment, null,
                      h('span', null, t('resultCount', { count: formatCount(browse.data.total, language) })),
                      hiddenUnavailableCount > 0
                        ? h('span', { className: 'dsh-store-muted' }, ` · ${t('hiddenUnavailable', { count: hiddenUnavailableCount })}`)
                        : null,
                      isTop ? h('span', { className: 'dsh-store-muted' }, ` · ${t('topCaption')}`) : null)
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
                : visibleEntries.length === 0
                  ? h('div', { className: 'dsh-store-empty' }, h('p', { className: 'dsh-store-muted' }, t('allHidden')))
                : h(Fragment, null,
                    grid,
                    !isTop && browse.data.nextOffset !== null
                      ? h('div', { className: 'dsh-store-row dsh-store-center' },
                          h('button', {
                            type: 'button',
                            className: 'dsh-store-action',
                            disabled: browse.loadingMore,
                            onClick: () => void loadMore(),
                          }, browse.loadingMore ? t('loading') : t('loadMore')))
                      : null));
        })();
        return shell(browseBody);
      }

      const todayBody = (() => {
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
        const metaParts = [];
        if (sessionCount > 0) {
          metaParts.push(sessionCount === 1 ? t('forYouSessionsOne') : t('forYouSessions', { count: sessionCount }));
        }
        if (learningCount > 0) {
          metaParts.push(learningCount === 1 ? t('forYouLearningOne') : t('forYouLearning', { count: learningCount }));
        }
        const hasContext = profileSummary !== '' || metaParts.length > 0;
        const currentPicks = visibleQueue.slice(0, visibleCount);
        const hero = currentPicks[0];
        const sidePicks = currentPicks.slice(1, 2);
        const morePicks = currentPicks.slice(2);
        const hasMorePicks = visibleQueue.length > currentPicks.length;
        const feedIndexUrl = feed.indexUrl;
        const openToday = item => openEntry(item, feedIndexUrl);
        const board = currentPicks.length === 0
          ? h('div', { className: 'dsh-store-empty' },
              h('p', { className: 'dsh-store-muted' }, queue.length === 0
                ? (!Array.isArray(feed.picks) || feed.picks.length === 0 ? t('forYouEmpty') : t('forYouEnd'))
                : t('allHidden')))
          : h('div', { className: `dsh-store-todayBoard${sidePicks.length > 0 ? ' hasSide' : ''}` },
              h(TodayHero, {
                key: hero.name,
                entry: hero,
                t,
                ctx,
                install: triggerInstall,
                openPackage: openPackageHandler,
                sourceUrl: feedIndexUrl,
                onOpen: openToday,
                onAction: () => recordClick(hero),
                installingNames: busyInstallNames,
              }),
              sidePicks.length > 0
                ? h('div', { className: 'dsh-store-todaySide' },
                    sidePicks.map(item => h(PreviewCard, {
                      key: item.name,
                      entry: item,
                      t,
                      ctx,
                      install: triggerInstall,
                      openPackage: openPackageHandler,
                      sourceUrl: feedIndexUrl,
                      eager: true,
                      onOpen: openToday,
                      onAction: () => recordClick(item),
                      installingNames: busyInstallNames,
                    })))
                : null,
              morePicks.length > 0
                ? h('div', { className: 'dsh-store-todayMore' },
                    morePicks.map(item => h(PreviewCard, {
                      key: item.name,
                      entry: item,
                      t,
                      ctx,
                      install: triggerInstall,
                      openPackage: openPackageHandler,
                      sourceUrl: feedIndexUrl,
                      onOpen: openToday,
                      onAction: () => recordClick(item),
                      installingNames: busyInstallNames,
                    })))
                : null);
        return h(Fragment, null,
          h('div', { className: 'dsh-store-feedActionsRow' },
            hideUnavailableToggle(),
            hiddenPickCount > 0
              ? h('span', { className: 'dsh-store-muted' }, t('hiddenUnavailable', { count: hiddenPickCount }))
              : null,
            h('span', { className: 'dsh-store-grow' }),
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
          board,
          hasMorePicks
            ? h('div', { className: 'dsh-store-row dsh-store-center' },
                h('button', { type: 'button', className: 'dsh-store-action', onClick: showMorePicks }, t('showMorePicks')))
            : null,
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

      return shell(todayBody);
    }
    const STYLE = `
.dsh-store-page{display:flex;flex-direction:column;gap:18px;width:100%;max-width:1180px;margin:0 auto;padding:24px 28px 48px;min-width:0;color:var(--dsw-alias-label-primary);}
.dsh-store-page.is-tab{max-width:none;margin:0;padding:0;gap:0;}
.dsh-store-root{display:flex;flex-direction:column;gap:16px;min-width:0;color:var(--dsw-alias-label-primary);}
.dsh-store-root *{box-sizing:border-box;}
.dsh-store-root button:focus-visible,.dsh-store-root select:focus-visible,.dsh-store-root input:focus-visible,.dsh-store-root a:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}
.dsh-store-root .dsh-store-gallery:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}
.dsh-store-srOnly{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
.dsh-store-inlineIcon{flex:none;display:block;}
.dsh-store-pageHead{display:flex;flex-direction:column;gap:6px;min-width:0;padding:2px 2px 0;}
.dsh-store-pageHeadTitle{display:flex;align-items:center;gap:11px;min-width:0;}
.dsh-store-pageMark{display:inline-flex;flex:none;align-items:center;justify-content:center;width:40px;height:40px;border-radius:14px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,var(--dsw-alias-border-l1));background:var(--dsw-alias-bg-layer-1);background:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,var(--dsw-alias-bg-layer-1)),color-mix(in srgb,var(--dsw-alias-state-success-primary,var(--dsw-alias-brand-primary)) 10%,var(--dsw-alias-bg-layer-1)));color:var(--dsw-alias-brand-primary);box-shadow:0 8px 22px color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);}
.dsh-store-pageTitle{margin:0;font-size:26px;font-weight:650;line-height:34px;letter-spacing:-.015em;overflow-wrap:anywhere;}
.dsh-store-pageSubtitle{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-switch{display:inline-flex;align-self:flex-start;gap:4px;max-width:100%;padding:4px;overflow-x:auto;border:1px solid var(--dsw-alias-border-l1);border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l1));border-radius:999px;background:var(--dsw-alias-bg-layer-2);background:linear-gradient(120deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,var(--dsw-alias-bg-layer-2)),color-mix(in srgb,var(--dsw-alias-state-success-primary,var(--dsw-alias-brand-primary)) 8%,var(--dsw-alias-bg-layer-2)));box-shadow:0 8px 24px color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent),inset 0 1px 0 color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);scrollbar-width:thin;-webkit-backdrop-filter:blur(18px) saturate(150%);backdrop-filter:blur(18px) saturate(150%);}
.dsh-store-switchBtn{display:inline-flex;flex:none;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 14px;border:1px solid transparent;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;font-weight:500;line-height:20px;white-space:nowrap;cursor:pointer;transition:background .18s ease,color .18s ease,border-color .18s ease,box-shadow .18s ease;}
.dsh-store-switchBtn svg{flex:none;display:block;width:18px;height:18px;}
.dsh-store-switchBtn:hover{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,transparent);}
.dsh-store-switchBtn[aria-pressed="true"]{background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 88%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--dsw-alias-border-l1));color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:0 4px 14px color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent);}
.dsh-store-switchBtn[aria-pressed="true"] svg{color:var(--dsw-alias-brand-primary);}
.dsh-store-libraryHeader{display:flex;flex-wrap:wrap;align-items:center;gap:10px;min-width:0;}
.dsh-store-searchRow{display:flex;flex:1 1 100%;min-width:0;}
.dsh-store-searchRow .dsh-store-search{flex:1 1 auto;max-width:100%;}
.dsh-store-categoryBar{display:flex;flex:1 1 100%;align-items:center;gap:6px;min-width:0;padding:2px 0;overflow-x:auto;scrollbar-width:thin;}
.dsh-store-categoryChip{display:inline-flex;flex:none;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 82%,transparent);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:18px;white-space:nowrap;cursor:pointer;transition:background .16s ease,color .16s ease,border-color .16s ease;}
.dsh-store-categoryChip:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l3);}
.dsh-store-categoryChip[aria-pressed="true"]{border-color:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 55%,var(--dsw-alias-border-l2));background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 15%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);font-weight:600;}
.dsh-store-categoryDot{display:inline-block;flex:none;width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,var(--dsh-store-tone-a,#4e7cff),var(--dsh-store-tone-b,#8b5cf6));}
.dsh-store-categoryChipLabel{overflow:hidden;text-overflow:ellipsis;}
.dsh-store-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-left:auto;}
.dsh-store-search{display:flex;flex:1 1 260px;align-items:center;gap:8px;min-width:220px;height:38px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 84%,transparent);color:var(--dsw-alias-label-secondary);-webkit-backdrop-filter:blur(14px) saturate(150%);backdrop-filter:blur(14px) saturate(150%);}
.dsh-store-search:focus-within{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;}
.dsh-store-search input{flex:1;min-width:0;padding:0;border:0;outline:none;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;line-height:20px;}
.dsh-store-search input::placeholder{color:var(--dsw-alias-label-tertiary);}
.dsh-store-select{max-width:220px;height:36px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;}
.dsh-store-statusRow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:20px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}
.dsh-store-center{justify-content:center;}
.dsh-store-grow{flex:1;}
.dsh-store-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;align-items:stretch;}
.dsh-store-grid.is-top{align-items:stretch;}
.dsh-store-card{position:relative;display:flex;flex-direction:column;min-width:0;padding:12px;border:1px solid var(--dsw-alias-border-l1);border-color:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 18%,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(160deg,color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 7%,transparent),color-mix(in srgb,var(--dsh-store-tone-b,#8b5cf6) 3%,transparent) 42%,transparent 72%);box-shadow:0 10px 28px color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent);transition:border-color .18s ease,box-shadow .18s ease;}
.dsh-store-card:hover{border-color:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 38%,var(--dsw-alias-border-l2));box-shadow:0 18px 38px color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 12%,transparent);}
.dsh-store-cardMain{display:flex;flex:1;flex-direction:column;gap:12px;width:100%;min-width:0;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.dsh-store-cardBody{display:flex;flex-direction:column;gap:7px;min-width:0;padding:0 2px;}
.dsh-store-cardHead{display:flex;align-items:flex-start;gap:10px;min-width:0;}
.dsh-store-cardTitleWrap{display:flex;flex:1;flex-direction:column;gap:2px;min-width:0;}
.dsh-store-icon{display:inline-flex;flex:none;align-items:center;justify-content:center;width:40px;height:40px;overflow:hidden;border:0.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-lg);background:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 8%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-secondary);}
.dsh-store-iconImg{width:100%;height:100%;object-fit:contain;}
.dsh-store-title{display:-webkit-box;overflow:hidden;font-size:16px;font-weight:600;line-height:22px;overflow-wrap:anywhere;-webkit-box-orient:vertical;-webkit-line-clamp:2;}
.dsh-store-package{margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.dsh-store-authorRow{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:100%;}
.dsh-store-authorMark{display:inline-flex;flex:none;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 22%,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-primary);font-size:10px;font-weight:700;line-height:1;text-transform:uppercase;}
.dsh-store-author{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-cardMeta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:18px;}
.dsh-store-version{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;font-variant-numeric:tabular-nums;white-space:nowrap;}
.dsh-store-stats{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;font-variant-numeric:tabular-nums;}
.dsh-store-stat{display:inline-flex;align-items:center;gap:2px;white-space:nowrap;}
.dsh-store-desc{display:-webkit-box;overflow:hidden;font-size:13px;line-height:19px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;-webkit-box-orient:vertical;-webkit-line-clamp:2;}
.dsh-store-cardWhy{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:var(--dsw-radius-md);background:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 8%,var(--dsw-alias-bg-layer-2));}
.dsh-store-whyLabel{font-size:10px;font-weight:700;line-height:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.dsh-store-whyText{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-cardFoot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;padding:10px 2px 2px;border-top:0.5px solid var(--dsw-alias-border-l2);}
.dsh-store-categoryBadge{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:100%;padding:3px 9px 3px 7px;overflow:hidden;border:1px solid color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 25%,var(--dsw-alias-border-l1));border-radius:999px;background:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 9%,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;font-weight:500;}
.dsh-store-categoryLabel{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.dsh-store-cardMedia{position:relative;display:block;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:calc(var(--dsw-radius-xl) - 6px);background:var(--dsw-alias-bg-layer-2);isolation:isolate;}
.dsh-store-mediaImg{display:block;width:100%;height:100%;object-fit:cover;object-position:center top;}
.dsh-store-mediaFallback{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;width:100%;height:100%;padding:16px;text-align:center;color:var(--dsw-alias-label-secondary);background:linear-gradient(135deg,color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 18%,var(--dsw-alias-bg-layer-2)),color-mix(in srgb,var(--dsh-store-tone-b,#8b5cf6) 12%,var(--dsw-alias-bg-layer-2)));}
.dsh-store-mediaFallback svg{color:var(--dsh-store-tone-a,#4e7cff);}
.dsh-store-mediaFallbackText{font-size:12px;line-height:18px;}
.dsh-store-mediaSkeleton{display:block;width:100%;height:100%;background:linear-gradient(100deg,var(--dsw-alias-bg-layer-2) 28%,color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 12%,var(--dsw-alias-bg-layer-2)) 50%,var(--dsw-alias-bg-layer-2) 72%);background-size:200% 100%;animation:dsh-store-shimmer 1.4s linear infinite;}
@keyframes dsh-store-shimmer{from{background-position:200% 0;}to{background-position:-200% 0;}}
.dsh-store-rankBadge{position:absolute;top:10px;left:10px;z-index:2;display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:26px;padding:0 8px;border-radius:999px;background:rgba(12,14,22,.72);color:#fff;font-size:12px;font-weight:700;line-height:18px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}
.dsh-store-rankBadge.is-rank-1{background:linear-gradient(135deg,#f8cd62,#e6a21a);color:#2a1c02;}
.dsh-store-rankBadge.is-rank-2{background:linear-gradient(135deg,#e2e7ef,#b2bccb);color:#1d2533;}
.dsh-store-rankBadge.is-rank-3{background:linear-gradient(135deg,#e9aa79,#cc7f4c);color:#321c0b;}
.dsh-store-previewCount{position:absolute;top:10px;right:10px;z-index:2;display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:999px;background:rgba(12,14,22,.72);color:#fff;font-size:11px;line-height:16px;font-weight:500;white-space:nowrap;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}
.dsh-store-action{display:inline-flex;flex:none;align-items:center;justify-content:center;min-height:32px;padding:0 13px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:500;line-height:20px;white-space:nowrap;cursor:pointer;transition:background .16s ease,border-color .16s ease,color .16s ease,box-shadow .16s ease;}
.dsh-store-action:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);}
.dsh-store-action.is-primary{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-1);background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-bg-layer-1)),color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-1)));color:var(--dsw-alias-brand-primary);font-weight:600;box-shadow:0 4px 14px color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent);}
.dsh-store-action.is-primary:hover:not(:disabled){background:var(--dsw-alias-bg-layer-1);background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,var(--dsw-alias-bg-layer-1)),color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,var(--dsw-alias-bg-layer-1)));}
.dsh-store-action.is-installed{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,#2f9e5b) 42%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#2f9e5b) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);}
.dsh-store-action.is-installed::before,.dsh-store-action.is-update::before,.dsh-store-action.is-incompatible::before,.dsh-store-action.is-provided::before,.dsh-store-action.is-busy::before{content:'';flex:none;width:6px;height:6px;border-radius:50%;margin-right:6px;}
.dsh-store-action.is-installed::before{background:var(--dsw-alias-state-success-primary,#2f9e5b);}
.dsh-store-action.is-update{border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d97706) 45%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d97706) 11%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);}
.dsh-store-action.is-update::before{background:var(--dsw-alias-state-warn-primary,#d97706);}
.dsh-store-action.is-provided{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);}
.dsh-store-action.is-provided::before{background:var(--dsw-alias-label-tertiary);}
.dsh-store-action.is-incompatible{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary);}
.dsh-store-action.is-incompatible::before{background:var(--dsw-alias-state-error-primary);}
.dsh-store-action.is-busy{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 42%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);}
.dsh-store-action.is-busy::before{background:var(--dsw-alias-brand-primary);animation:dsh-store-pulse 1.1s ease-in-out infinite;}
.dsh-store-action.is-busy:disabled{opacity:1;cursor:progress;}
@keyframes dsh-store-pulse{0%,100%{opacity:.35;transform:scale(.82);}50%{opacity:1;transform:scale(1);}}
.dsh-store-action:disabled{opacity:.55;cursor:not-allowed;}
.dsh-store-linkButton{padding:4px 2px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:20px;cursor:pointer;}
.dsh-store-linkButton:hover{color:var(--dsw-alias-label-primary);text-decoration:underline;}
.dsh-store-back{display:inline-flex;align-self:flex-start;align-items:center;gap:5px;padding:4px 2px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:20px;cursor:pointer;}
.dsh-store-back:hover{color:var(--dsw-alias-label-primary);}
.dsh-store-muted{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.dsh-store-meta{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-notice{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0;padding:10px 12px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow-wrap:anywhere;}
.dsh-store-error{color:var(--dsw-alias-state-error-primary);font-size:13px;line-height:20px;overflow-wrap:anywhere;}
.dsh-store-errorBox{display:flex;flex-direction:column;gap:8px;padding:16px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);}
.dsh-store-errorTitle{margin:0;font-size:14px;font-weight:500;line-height:20px;}
.dsh-store-loader{display:flex;align-items:center;justify-content:center;gap:8px;padding:48px 0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;}
.dsh-store-spinner{display:inline-block;flex:none;width:14px;height:14px;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:dsh-store-spin .8s linear infinite;}
@keyframes dsh-store-spin{to{transform:rotate(360deg);}}
.dsh-store-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:44px 0;text-align:center;}
.dsh-store-empty .dsh-store-action{margin-top:4px;}
.dsh-store-intro{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:10px;padding:22px;border:1px solid var(--dsw-alias-border-l1);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-1)) 0%,var(--dsw-alias-bg-layer-1) 65%);box-shadow:0 12px 32px color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent);}
.dsh-store-introTitle{margin:0;font-size:18px;font-weight:600;line-height:26px;}
.dsh-store-introBody{margin:0;font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-note{margin:0;padding:10px 12px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.dsh-store-feedActionsRow{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;}
.dsh-store-context{display:flex;flex-direction:column;gap:6px;padding-top:12px;border-top:0.5px solid var(--dsw-alias-border-l2);min-width:0;}
.dsh-store-contextText{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;}
.dsh-store-sectionTitle{margin:0;font-size:14px;font-weight:600;line-height:20px;}
.dsh-store-todayBoard{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:stretch;min-width:0;}
.dsh-store-todayBoard.hasSide{grid-template-columns:minmax(0,1.6fr) minmax(290px,1fr);}
.dsh-store-todaySide{display:flex;flex-direction:column;gap:14px;min-width:0;}
.dsh-store-todaySide > .dsh-store-card{flex:1;}
.dsh-store-todayMore{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px;align-items:stretch;}
.dsh-store-todayHero{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;min-width:0;border:1px solid var(--dsw-alias-border-l1);border-color:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 28%,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(135deg,color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 16%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1) 65%);box-shadow:0 18px 46px color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 12%,transparent),0 2px 10px color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);}
.dsh-store-todayHeroMain{display:grid;flex:1;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);align-items:stretch;gap:0;width:100%;min-height:330px;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
.dsh-store-todayHeroContent{display:flex;flex-direction:column;align-items:flex-start;gap:9px;min-width:0;padding:24px 24px 18px;}
.dsh-store-todayBadges{display:flex;flex-wrap:wrap;align-items:center;gap:6px;}
.dsh-store-todayPick{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:11px;font-weight:600;line-height:16px;letter-spacing:.02em;}
.dsh-store-todayHeroTitle{font-size:26px;font-weight:650;line-height:34px;letter-spacing:-.01em;overflow-wrap:anywhere;}
.dsh-store-todayIdentity{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;min-width:0;}
.dsh-store-todayMeta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0;}
.dsh-store-kicker{font-size:11px;font-weight:700;line-height:16px;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.dsh-store-todayWhat{display:-webkit-box;overflow:hidden;font-size:16px;font-weight:500;line-height:24px;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;-webkit-box-orient:vertical;-webkit-line-clamp:3;}
.dsh-store-todayWhy{display:flex;flex-direction:column;gap:2px;width:100%;padding:9px 11px;border-radius:var(--dsw-radius-md);background:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 8%,var(--dsw-alias-bg-layer-2));}
.dsh-store-todayHeroActions{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:10px;padding:12px 24px 16px;border-top:0.5px solid var(--dsw-alias-border-l2);}
.dsh-store-todayHeroMain > .dsh-store-cardMedia{height:100%;min-height:330px;aspect-ratio:auto;border-radius:0;}
.dsh-store-todaySide .dsh-store-title{font-size:15px;}
.dsh-store-detail{display:flex;flex-direction:column;gap:18px;min-width:0;}
.dsh-store-shader{position:absolute;inset:0;z-index:0;display:block;overflow:hidden;border-radius:inherit;pointer-events:none;}
.dsh-store-shaderCanvas{position:absolute;inset:0;display:block;width:100%;height:100%;}
.dsh-store-shaderGlass{position:absolute;inset:0;display:block;background:var(--dsw-alias-bg-layer-1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 64%,transparent);-webkit-backdrop-filter:blur(22px) saturate(155%);backdrop-filter:blur(22px) saturate(155%);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);}
.dsh-store-todayHero > :not(.dsh-store-shader),.dsh-store-detailHead > :not(.dsh-store-shader){position:relative;z-index:1;}
.dsh-store-detailHead{position:relative;overflow:hidden;isolation:isolate;display:flex;align-items:flex-start;gap:16px;min-width:0;padding:20px;border:1px solid var(--dsw-alias-border-l1);border-color:color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 28%,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(135deg,color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 18%,var(--dsw-alias-bg-layer-1)) 0%,var(--dsw-alias-bg-layer-1) 65%);box-shadow:0 16px 40px color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 12%,transparent);}
.dsh-store-detail > .dsh-store-detailHead > .dsh-store-action{margin-left:auto;}
.dsh-store-detailHeadText{display:flex;flex:1;flex-direction:column;align-items:flex-start;gap:6px;min-width:0;}
.dsh-store-detailTitle{margin:0;font-size:24px;font-weight:650;line-height:32px;letter-spacing:-.01em;overflow-wrap:anywhere;}
.dsh-store-detailIdentity{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;min-width:0;}
.dsh-store-detailMeta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0;}
.dsh-store-detailDescription{margin:0;font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-detailBody,.dsh-store-detailWhat{margin:0;font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-detailWhat{font-size:16px;line-height:24px;color:var(--dsw-alias-label-primary);}
.dsh-store-detailSection{display:flex;flex-direction:column;gap:6px;min-width:0;}
.dsh-store-readmeSection{padding-top:14px;border-top:0.5px solid var(--dsw-alias-border-l2);}
.dsh-store-gallerySection{display:flex;flex-direction:column;gap:8px;min-width:0;}
.dsh-store-gallery{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 8px;scroll-snap-type:x proximity;scrollbar-width:thin;}
.dsh-store-galleryItem{flex:0 0 auto;margin:0;min-width:0;scroll-snap-align:start;}
.dsh-store-galleryImg{display:block;max-width:min(420px,70vw);max-height:260px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-2);}
.dsh-store-md{display:flex;flex-direction:column;gap:10px;min-width:0;max-width:920px;font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-mdP{margin:0;}
.dsh-store-mdHeading{margin:8px 0 0;font-weight:650;line-height:1.35;color:var(--dsw-alias-label-primary);}
.dsh-store-mdH1,.dsh-store-mdH2{font-size:19px;}
.dsh-store-mdH3,.dsh-store-mdH4{font-size:16px;}
.dsh-store-mdH5,.dsh-store-mdH6{font-size:14px;}
.dsh-store-mdList{display:flex;flex-direction:column;gap:4px;margin:0;padding-left:20px;}
.dsh-store-mdQuote{margin:0;padding:8px 12px;border-left:3px solid var(--dsh-store-tone-a,var(--dsw-alias-brand-primary));border-radius:0 var(--dsw-radius-md) var(--dsw-radius-md) 0;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);}
.dsh-store-mdRule{margin:4px 0;border:0;border-top:0.5px solid var(--dsw-alias-border-l2);}
.dsh-store-mdPre{margin:0;padding:12px;overflow-x:auto;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);font-size:12px;line-height:19px;}
.dsh-store-mdPre code{padding:0;border-radius:0;background:transparent;font-size:inherit;white-space:pre;}
.dsh-store-mdCode{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.92em;padding:1px 4px;border-radius:4px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}
.dsh-store-mdLink{color:var(--dsw-alias-link);text-decoration:none;overflow-wrap:anywhere;}
.dsh-store-mdLink:hover{text-decoration:underline;}
.dsh-store-md strong{font-weight:650;color:var(--dsw-alias-label-primary);}
.dsh-store-mdSkeleton{display:flex;flex-direction:column;gap:8px;}
.dsh-store-mdSkeleton span{display:block;height:12px;border-radius:6px;background:linear-gradient(100deg,var(--dsw-alias-bg-layer-2) 28%,color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--dsw-alias-bg-layer-2)) 50%,var(--dsw-alias-bg-layer-2) 72%);background-size:200% 100%;animation:dsh-store-shimmer 1.4s linear infinite;}
.dsh-store-mdSkeleton span:nth-child(1){width:88%;}
.dsh-store-mdSkeleton span:nth-child(2){width:72%;}
.dsh-store-mdSkeleton span:nth-child(3){width:80%;}
.dsh-store-facts{display:flex;flex-direction:column;margin:0;}
.dsh-store-fact{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:42px;padding:8px 2px;border-bottom:0.5px solid var(--dsw-alias-border-l2);}
.dsh-store-fact dt{flex:none;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);}
.dsh-store-fact dd{min-width:0;margin:0;font-size:13px;line-height:20px;text-align:end;overflow-wrap:anywhere;}
.dsh-store-link{color:var(--dsw-alias-link);text-decoration:none;overflow-wrap:anywhere;}
.dsh-store-link:hover{text-decoration:underline;}
.dsh-store-dialog{width:min(520px,calc(100vw - 32px));max-width:none;margin:auto;padding:0;border:0;border-radius:var(--dsw-radius-xl);background:transparent;color:var(--dsw-alias-label-primary);box-shadow:0 30px 80px rgba(0,0,0,.35);}
.dsh-store-dialog::backdrop{background:rgba(10,12,20,.52);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}
.dsh-store-dialogCard{display:flex;flex-direction:column;gap:12px;padding:22px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);background-image:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1) 60%);}
.dsh-store-dialogHead{display:flex;align-items:center;justify-content:space-between;gap:12px;}
.dsh-store-dialogTitle{margin:0;font-size:18px;font-weight:600;line-height:26px;}
.dsh-store-dialogClose{display:inline-flex;flex:none;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:20px;line-height:1;cursor:pointer;}
.dsh-store-dialogClose:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.dsh-store-dialogLead{margin:0;font-size:17px;font-weight:600;line-height:24px;overflow-wrap:anywhere;}
.dsh-store-dialogPackage{margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-dialogMeta{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-dialogNote{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-dialogSource{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);min-width:0;}
.dsh-store-dialogSourceLabel{font-size:11px;font-weight:600;line-height:16px;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.dsh-store-dialogSpec{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-dialogRegistry{display:flex;flex-direction:column;gap:6px;min-width:0;padding:10px 12px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);}
.dsh-store-dialogRegistryField{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;min-width:0;}
.dsh-store-dialogRegistrySelect{flex:1 1 180px;min-width:0;max-width:100%;}
.dsh-store-dialogRegistryHint,.dsh-store-dialogRegistryInfo{margin:0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-dialogRegistryInfo{color:var(--dsw-alias-label-tertiary);}
.dsh-store-dialogActions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:4px;}
@media (prefers-reduced-motion:reduce){.dsh-store-spinner,.dsh-store-mediaSkeleton,.dsh-store-mdSkeleton span{animation:none;}.dsh-store-switchBtn,.dsh-store-card,.dsh-store-categoryChip,.dsh-store-action{transition:none;}}
@media (max-width:900px){
  .dsh-store-todayBoard.hasSide{grid-template-columns:minmax(0,1fr);}
  .dsh-store-todaySide{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));}
  .dsh-store-todaySide > .dsh-store-card{height:auto;}
  .dsh-store-todayHeroMain{grid-template-columns:minmax(0,1fr);}
  .dsh-store-todayHeroMain > .dsh-store-cardMedia{order:-1;min-height:220px;max-height:300px;}
  .dsh-store-todayHeroContent{padding:20px 20px 16px;}
  .dsh-store-todayHeroTitle{font-size:23px;line-height:31px;}
  .dsh-store-todayHeroActions{padding:12px 20px 16px;}
}
@media (max-width:600px){
  .dsh-store-page{padding:16px 14px 36px;gap:14px;}
  .dsh-store-pageMark{width:34px;height:34px;border-radius:12px;}
  .dsh-store-pageTitle{font-size:22px;line-height:30px;}
  .dsh-store-switch{align-self:stretch;}
  .dsh-store-switchBtn{flex:1 0 auto;}
  .dsh-store-select{max-width:100%;}
  .dsh-store-libraryHeader{gap:8px;}
  .dsh-store-categoryBar{flex-basis:100%;}
  .dsh-store-controls{margin-left:0;}
  .dsh-store-search{flex-basis:100%;min-width:0;}
  .dsh-store-grid{grid-template-columns:minmax(0,1fr);gap:12px;}
  .dsh-store-todaySide{grid-template-columns:minmax(0,1fr);}
  .dsh-store-todayMore{grid-template-columns:minmax(0,1fr);gap:12px;}
  .dsh-store-todayHeroMain{min-height:0;}
  .dsh-store-todayHeroMain > .dsh-store-cardMedia{min-height:190px;max-height:240px;}
  .dsh-store-todayHeroContent{padding:16px 16px 14px;}
  .dsh-store-todayHeroTitle{font-size:21px;line-height:29px;}
  .dsh-store-todayWhat{font-size:15px;line-height:22px;}
  .dsh-store-todayHeroActions{padding:10px 16px 14px;}
  .dsh-store-detailHead{flex-wrap:wrap;padding:16px;}
  .dsh-store-detailHead .dsh-store-action{margin-left:auto;}
  .dsh-store-detailTitle{font-size:21px;line-height:29px;}
  .dsh-store-dialogCard{padding:18px;}
  .dsh-store-dialog{width:min(520px,calc(100vw - 24px));}
}

/* Side-panel and responsive layout overrides. */
.dsh-store-page{container-type:inline-size;container-name:dsh-store;min-width:0;}
.dsh-store-page.is-panel{width:100%;max-width:none;height:100%;max-height:100%;min-height:0;margin:0;padding:16px 16px 32px;gap:14px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;box-sizing:border-box;}
.dsh-store-page.is-page{width:100%;height:100%;max-height:100%;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;box-sizing:border-box;}
.dsh-store-page.is-panel .dsh-store-root{gap:14px;}
.dsh-store-page.is-tab{width:100%;max-width:none;min-width:0;min-height:0;}
.dsh-store-switch{flex-wrap:wrap;overflow:visible;border-radius:18px;}
.dsh-store-switchBtn{min-width:0;}
.dsh-store-categoryBar{flex-wrap:wrap;overflow:visible;}
.dsh-store-search{min-width:0;flex:1 1 220px;}
.dsh-store-controls{flex-wrap:wrap;}
.dsh-store-grid{grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));}
.dsh-store-todayMore{grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));}
.dsh-store-todayBoard.hasSide{grid-template-columns:minmax(0,1.6fr) minmax(min(290px,100%),1fr);}
.dsh-store-feedActionsRow{justify-content:flex-start;align-items:center;}
.dsh-store-desc{-webkit-line-clamp:3;}
.dsh-store-todayHeroMain{display:flex;align-items:stretch;gap:0;min-height:0;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;width:100%;}
.dsh-store-todayHeroContent{flex:1 1 52%;min-width:0;}
.dsh-store-todayHeroMain > .dsh-store-cardMedia{flex:1 1 48%;width:auto;min-width:0;min-height:300px;height:auto;align-self:stretch;aspect-ratio:auto;border-radius:0;}
.dsh-store-todayHeroMain > .dsh-store-cardMedia{background:linear-gradient(145deg,color-mix(in srgb,var(--dsh-store-tone-a,#4e7cff) 24%,var(--dsw-alias-bg-layer-2)),color-mix(in srgb,var(--dsh-store-tone-b,#8b5cf6) 16%,var(--dsw-alias-bg-layer-2)));}
.dsh-store-mediaBackdrop{position:absolute;inset:-24px;z-index:0;display:block;background-position:center;background-size:cover;filter:blur(24px) saturate(1.2);opacity:.86;transform:scale(1.06);}
.dsh-store-cardMedia .dsh-store-mediaImg{position:relative;z-index:1;object-fit:contain;object-position:center;padding:8px;}
.dsh-store-cardMedia .dsh-store-mediaSkeleton{position:relative;z-index:1;}
.dsh-store-todayHeroMain > .dsh-store-cardMedia .dsh-store-mediaImg{position:relative;z-index:1;object-fit:contain;object-position:center;padding:10px;}
.dsh-store-todayHeroMain > .dsh-store-cardMedia .dsh-store-mediaSkeleton{position:relative;z-index:1;}
.dsh-store-todaySide > .dsh-store-card{height:auto;}
.dsh-store-rankBadge{position:static;top:auto;left:auto;z-index:auto;flex:none;min-width:30px;height:24px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:700;line-height:16px;-webkit-backdrop-filter:none;backdrop-filter:none;}
.dsh-store-toggle{display:inline-flex;flex:none;align-items:center;gap:7px;height:32px;padding:0 11px 0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:18px;white-space:nowrap;cursor:pointer;transition:background .16s ease,border-color .16s ease,color .16s ease;}
.dsh-store-toggle:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l3);}
.dsh-store-toggle[aria-pressed="true"]{color:var(--dsw-alias-label-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 34%,var(--dsw-alias-border-l2));}
.dsh-store-toggleTrack{position:relative;display:inline-block;flex:none;width:26px;height:16px;border-radius:999px;background:var(--dsw-alias-border-l3);transition:background .16s ease;}
.dsh-store-toggleThumb{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:var(--dsw-alias-bg-base,#fff);box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .16s ease;}
.dsh-store-toggle[aria-pressed="true"] .dsh-store-toggleTrack{background:var(--dsw-alias-brand-primary);}
.dsh-store-toggle[aria-pressed="true"] .dsh-store-toggleThumb{transform:translateX(10px);}
.dsh-store-toggleLabel{overflow:hidden;text-overflow:ellipsis;}
.dsh-store-tabIcon{display:block;flex:none;}
.dsh-store-detailHead{flex-wrap:wrap;}
.dsh-store-detailHead > .dsh-store-action{margin-left:auto;}
.dsh-store-sourceLinks{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0;}
.dsh-store-sourceLink{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;font-weight:500;line-height:18px;text-decoration:none;transition:background .16s ease,border-color .16s ease;}
.dsh-store-sourceLink:hover{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3);text-decoration:none;}
.dsh-store-sourceHost{font-size:11px;font-weight:400;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-sourceArrow{font-size:12px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-compatNotice{border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#ef4444) 26%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#ef4444) 7%,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-primary);}
.dsh-store-factsSection{padding-top:12px;border-top:0.5px solid var(--dsw-alias-border-l2);}
.dsh-store-readmeSection > *{max-width:100%;}
.dsh-store-readmeSource{display:flex;align-items:center;gap:6px;margin:0 0 2px;font-size:11px;font-weight:700;line-height:16px;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.dsh-store-readmeSource::before{content:'';flex:none;width:6px;height:6px;border-radius:50%;background:var(--dsh-store-tone-a,var(--dsw-alias-brand-primary));}
.dsh-store-mdImg{display:block;width:auto;max-width:100%;height:auto;margin:6px 0;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-2);}
.dsh-store-mdBadge{display:inline-block;width:auto;height:20px;max-width:100%;margin:0 2px;vertical-align:middle;}
.dsh-store-mdInlineImg{display:inline-block;width:auto;max-width:100%;height:auto;max-height:160px;margin:2px 4px 2px 0;vertical-align:middle;border-radius:6px;}
.dsh-store-mdImageLink{display:inline-block;max-width:100%;text-decoration:none;}
.dsh-store-mdImageLink.is-badge{display:inline-flex;align-items:center;vertical-align:middle;}
.dsh-store-mdImageLink:hover{text-decoration:none;}
.dsh-store-mdTableWrap{max-width:100%;overflow-x:auto;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);}
.dsh-store-mdTable{width:100%;border-collapse:collapse;font-size:13px;line-height:20px;}
.dsh-store-mdTable th,.dsh-store-mdTable td{padding:8px 10px;border-bottom:0.5px solid var(--dsw-alias-border-l2);text-align:left;vertical-align:top;overflow-wrap:anywhere;}
.dsh-store-mdTable th{font-weight:600;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);}
.dsh-store-mdTable th:first-child,.dsh-store-mdTable td:first-child{min-width:5.5em;}
.dsh-store-mdTable tr:last-child td{border-bottom:0;}
.dsh-store-mdTable img{max-width:100%;height:auto;}
.dsh-store-mdDetails{margin:2px 0;padding:8px 12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);}
.dsh-store-mdSummary{cursor:pointer;font-weight:600;color:var(--dsw-alias-label-primary);}
.dsh-store-mdDetailsBody{display:flex;flex-direction:column;gap:10px;margin-top:8px;min-width:0;}
.dsh-store-md{border:0;background:transparent;}
.dsh-store-mdSkeleton span{animation-duration:1.4s;}
.dsh-store-sidebarAction{flex:none;}
.dsh-store-featureImage{max-width:100%;height:auto;}
.dsh-store-md p,.dsh-store-md li{overflow-wrap:anywhere;}
/* Background install tasks. */
.dsh-store-taskDock{position:sticky;top:8px;z-index:8;display:flex;flex-direction:column;gap:8px;margin:2px 0 4px;padding:10px 12px 12px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-xl);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 94%,transparent);background-image:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1) 70%);box-shadow:0 12px 32px rgba(15,23,42,.12);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);}
.dsh-store-taskDockHead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;min-width:0;}
.dsh-store-taskDockTitle{display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:700;line-height:18px;color:var(--dsw-alias-label-primary);}
.dsh-store-taskDockTitle svg{flex:none;color:var(--dsw-alias-brand-primary);}
.dsh-store-taskDockSummary{font-size:11px;font-weight:500;line-height:16px;color:var(--dsw-alias-label-secondary);}
.dsh-store-taskDockNote{margin:0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.dsh-store-taskList{display:flex;flex-direction:column;gap:7px;max-height:min(48vh,340px);overflow-y:auto;overscroll-behavior:contain;}
.dsh-store-taskRow{display:flex;flex-direction:column;gap:6px;padding:9px 10px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 86%,var(--dsw-alias-bg-layer-2));min-width:0;}
.dsh-store-taskRow.is-needs-approval{border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d97706) 45%,var(--dsw-alias-border-l2));}
.dsh-store-taskRow.is-error,.dsh-store-taskRow.is-unknown{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 42%,var(--dsw-alias-border-l2));}
.dsh-store-taskRow.is-done{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,#16a34a) 36%,var(--dsw-alias-border-l2));}
.dsh-store-taskTop{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;min-width:0;}
.dsh-store-taskName{min-width:0;font-size:13px;font-weight:600;line-height:18px;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;}
.dsh-store-taskStage{min-width:0;font-size:11px;font-weight:500;line-height:16px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-taskRow.is-error .dsh-store-taskStage,.dsh-store-taskRow.is-unknown .dsh-store-taskStage{color:var(--dsw-alias-state-error-primary,#dc2626);}
.dsh-store-taskRow.is-done .dsh-store-taskStage{color:var(--dsw-alias-state-success-primary,#16a34a);}
.dsh-store-taskRow.is-needs-approval .dsh-store-taskStage{color:var(--dsw-alias-state-warn-primary,#d97706);}
.dsh-store-taskPercent{margin-left:auto;flex:none;font-size:11px;font-weight:700;line-height:16px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);}
.dsh-store-taskProgress{position:relative;display:block;width:100%;height:6px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-tertiary) 18%,var(--dsw-alias-bg-layer-2));overflow:hidden;}
.dsh-store-taskProgressFill{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--dsw-alias-brand-primary),color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,#22d3ee));transition:width .35s ease;}
.dsh-store-taskProgress.is-indeterminate .dsh-store-taskProgressFill{width:38% !important;animation:dsh-store-indeterminate 1.35s ease-in-out infinite;}
.dsh-store-taskProgress.is-queued .dsh-store-taskProgressFill{width:0 !important;animation:none;}
.dsh-store-taskRow.is-done .dsh-store-taskProgressFill{background:var(--dsw-alias-state-success-primary,#16a34a);}
@keyframes dsh-store-indeterminate{0%{transform:translateX(-120%);}100%{transform:translateX(310%);}}
.dsh-store-taskMeta{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;}
.dsh-store-taskLog{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.dsh-store-taskHint{margin:0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-taskRegistryNote{color:var(--dsw-alias-label-secondary);}
.dsh-store-taskFallback{display:flex;align-items:flex-start;gap:6px;color:var(--dsw-alias-label-secondary);}
.dsh-store-taskFallback::before{content:'';flex:none;width:6px;height:6px;margin-top:5px;border-radius:50%;background:var(--dsw-alias-brand-primary);}
.dsh-store-taskScripts{display:flex;flex-wrap:wrap;gap:4px;min-width:0;}
.dsh-store-taskScripts code{padding:2px 6px;border-radius:6px;background:var(--dsw-alias-bg-layer-2);font-size:10px;line-height:15px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.dsh-store-taskErrorBox{display:flex;flex-direction:column;gap:4px;min-width:0;}
.dsh-store-taskError{margin:0;max-height:84px;overflow-y:auto;padding:6px 8px;border-radius:var(--dsw-radius-md);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 8%,var(--dsw-alias-bg-layer-2));font-size:11px;line-height:16px;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;white-space:pre-wrap;}
.dsh-store-taskActions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;margin-top:1px;}
.dsh-store-taskAction{display:inline-flex;flex:none;align-items:center;justify-content:center;min-height:28px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:500;line-height:18px;white-space:nowrap;cursor:pointer;transition:background .16s ease,border-color .16s ease,color .16s ease;}
.dsh-store-taskAction:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);}
.dsh-store-taskAction.is-primary{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);font-weight:600;}
.dsh-store-taskAction:disabled{opacity:.55;cursor:not-allowed;}
.dsh-store-dialogBackgroundNote{color:var(--dsw-alias-label-tertiary);}
@media (prefers-reduced-motion:reduce){.dsh-store-taskProgress.is-indeterminate .dsh-store-taskProgressFill{animation:none;width:100% !important;}}
@container dsh-store (max-width:900px){
  .dsh-store-todayBoard.hasSide{grid-template-columns:minmax(0,1fr);}
  .dsh-store-todaySide{display:block;}
  .dsh-store-todayHeroMain{flex-direction:column;}
  .dsh-store-todayHeroMain > .dsh-store-cardMedia{order:-1;flex:none;width:100%;min-height:210px;max-height:300px;}
  .dsh-store-todayHeroContent{flex:none;padding:20px 20px 16px;}
  .dsh-store-todayHeroTitle{font-size:23px;line-height:31px;}
  .dsh-store-todayHeroActions{padding:12px 20px 16px;}
  .dsh-store-detailHead{padding:18px;}
}
@container dsh-store (max-width:560px){
  .dsh-store-pageHead{padding-top:0;}
  .dsh-store-pageMark{width:34px;height:34px;border-radius:12px;}
  .dsh-store-pageTitle{font-size:22px;line-height:30px;}
  .dsh-store-pageSubtitle{font-size:12px;line-height:18px;}
  .dsh-store-switch{align-self:stretch;width:100%;border-radius:16px;}
  .dsh-store-switchBtn{flex:1 1 42%;}
  .dsh-store-select{max-width:100%;}
  .dsh-store-libraryHeader{gap:8px;}
  .dsh-store-categoryBar{flex-basis:100%;}
  .dsh-store-controls{margin-left:0;width:100%;}
  .dsh-store-search{flex-basis:100%;}
  .dsh-store-grid{grid-template-columns:minmax(0,1fr);gap:12px;}
  .dsh-store-todaySide{grid-template-columns:minmax(0,1fr);}
  .dsh-store-todayMore{grid-template-columns:minmax(0,1fr);gap:12px;}
  .dsh-store-todayHeroMain > .dsh-store-cardMedia{min-height:190px;max-height:240px;}
  .dsh-store-todayHeroContent{padding:16px 16px 14px;}
  .dsh-store-todayHeroTitle{font-size:21px;line-height:29px;}
  .dsh-store-todayWhat{font-size:15px;line-height:22px;}
  .dsh-store-todayHeroActions{padding:10px 16px 14px;}
  .dsh-store-detailHead{padding:16px;}
  .dsh-store-detailTitle{font-size:21px;line-height:29px;}
  .dsh-store-feedActionsRow .dsh-store-grow{display:none;}
  .dsh-store-dialogCard{padding:18px;}
  .dsh-store-detailDescription{font-size:13px;line-height:20px;}
  .dsh-store-sourceLink{height:30px;}
  .dsh-store-taskDock{top:6px;padding:9px 10px 10px;}
  .dsh-store-taskDockNote{display:none;}
  .dsh-store-taskList{max-height:42vh;}
}
`;

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, STRINGS), 'plugin-store: dictionaries');
      const t = ctx.locale.bind(NS);
      const STORE_PANEL_ID = 'plugin-store';
      const SIDEBAR_TAB_ID = 'plugin-store';
      const SIDEBAR_TAB_KIND = 'plugin-store';

      function RegisteredStore(props) {
        return h(StoreView, {
          ...props,
          t: typeof props.t === 'function' ? props.t : t,
          ctx,
          host: 'tab',
        });
      }

      function SidebarStorePanel(props) {
        return h(StoreView, {
          ...props,
          t,
          ctx,
          host: 'panel',
        });
      }

      function StoreMain(props) {
        const [ready, setReady] = useState(false);
        useEffect(() => {
          const timer = setTimeout(() => setReady(true), 160);
          return () => clearTimeout(timer);
        }, []);
        if (!ready) return null;
        return h(StoreView, {
          ...props,
          t: typeof props.t === 'function' ? props.t : t,
          ctx,
          host: 'page',
        });
      }

      ctx.slots.inject('plugins.tab', () => ctx.slots.register({
        name: 'plugins.tab',
        id: 'store',
        order: -2,
        label: () => t('title'),
        locale: NS,
      }, RegisteredStore));

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: STORE_PANEL_ID,
        order: 30,
        label: () => t('panelLabel'),
        locale: NS,
      }, StorePanelIcon));

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: STORE_PANEL_ID,
        locale: NS,
      }, StoreMain));

      ctx.effect(() => attachInstallTasks(ctx), 'plugin-store: background installs');

      // The sidebar row is the obvious entry. On Hosts that have the right sidebar, selecting it
      // opens the Store beside the conversation instead of replacing the whole window. Older
      // Hosts, or a Host with no Session selected, fall back to the full Store page.
      ctx.effect(() => {
        if (typeof ctx.inject !== 'function') return undefined;
        const setup = layout => {
        const info = layout === undefined || layout === null ? undefined : layout.panelInfo;
        if (info === undefined || info === null || typeof info.subscribe !== 'function' || typeof info.getSnapshot !== 'function') return undefined;
        let disposed = false;
        let redirecting = false;
        let fallbackPending = false;
        let timer = null;
        const readActive = () => {
          try {
            const active = info.getSnapshot().activePanelId;
            return active === undefined ? null : active;
          } catch {
            return null;
          }
        };
        const sidebarRight = () => (typeof ctx.get === 'function' ? ctx.get('sidebarRight') : undefined);
        const tryOpen = () => {
          const right = sidebarRight();
          if (right === undefined || right === null || typeof right.openTab !== 'function') return false;
          try {
            right.openTab(SIDEBAR_TAB_KIND);
            return true;
          } catch {
            return false;
          }
        };
        const onPanel = () => {
          if (disposed) return;
          const active = readActive();
          if (active === STORE_PANEL_ID) {
            if (fallbackPending) {
              fallbackPending = false;
              redirecting = false;
              return;
            }
            if (redirecting || typeof layout.selectPanel !== 'function') return;
            const right = sidebarRight();
            if (right === undefined || right === null || typeof right.openTab !== 'function') return;
            redirecting = true;
            try {
              layout.selectPanel(null);
            } catch {
              redirecting = false;
              return;
            }
            let attempts = 3;
            const attemptOpen = () => {
              timer = null;
              if (disposed || !redirecting) return;
              if (readActive() !== null) {
                redirecting = false;
                return;
              }
              if (tryOpen()) {
                redirecting = false;
                return;
              }
              attempts -= 1;
              if (attempts > 0) {
                timer = setTimeout(attemptOpen, 160);
                return;
              }
              redirecting = false;
              fallbackPending = true;
              try {
                layout.selectPanel(STORE_PANEL_ID);
              } catch {
                fallbackPending = false;
              }
            };
            timer = setTimeout(attemptOpen, 140);
            return;
          }
          if (redirecting) {
            if (active === null) return;
            redirecting = false;
            if (timer !== null) {
              clearTimeout(timer);
              timer = null;
            }
            return;
          }
          fallbackPending = false;
          if (timer !== null) {
            clearTimeout(timer);
            timer = null;
          }
        };
        const unsubscribe = info.subscribe(onPanel);
        onPanel();
        return () => {
          disposed = true;
          if (timer !== null) clearTimeout(timer);
          if (typeof unsubscribe === 'function') unsubscribe();
        };
        };
        const injected = ctx.inject(['layout'], layoutCtx => setup(
          layoutCtx !== undefined && layoutCtx !== null && layoutCtx.layout !== undefined
            ? layoutCtx.layout
            : (typeof ctx.get === 'function' ? ctx.get('layout') : undefined),
        ));
        return () => {
          if (injected !== undefined && injected !== null && typeof injected.dispose === 'function') injected.dispose();
        };
      }, 'plugin-store: sidebar panel navigation');

      ctx.effect(() => {
        if (typeof ctx.inject !== 'function') return undefined;
        const injected = ctx.inject(['sidebarRightTabs'], rightCtx => {
          const disposers = [];
          const track = disposer => {
            if (typeof disposer === 'function') disposers.push(disposer);
          };
          try {
            const registry = rightCtx.sidebarRightTabs;
            if (registry === undefined || registry === null || typeof registry.register !== 'function') return undefined;
            track(registry.register({
              id: SIDEBAR_TAB_ID,
              kind: SIDEBAR_TAB_KIND,
              title: () => t('panelLabel'),
              guide: [{
                id: 'store',
                order: 30,
                title: () => t('panelLabel'),
                description: () => t('sidebarGuideDescription'),
                icon: StorePanelIcon,
              }],
            }));
            track(rightCtx.slots.inject('sidebar.right.pane.tab', () => rightCtx.slots.register({
              name: 'sidebar.right.pane.tab',
              key: SIDEBAR_TAB_ID,
              locale: NS,
            }, SidebarStorePanel)));
          } catch {
            for (const dispose of disposers) {
              try {
                dispose();
              } catch {
                // The registration may already be gone.
              }
            }
            return undefined;
          }
          return () => {
            for (const dispose of disposers) {
              try {
                dispose();
              } catch {
                // The registration may already be gone.
              }
            }
          };
        });
        return () => {
          if (injected !== undefined && injected !== null && typeof injected.dispose === 'function') injected.dispose();
        };
      }, 'plugin-store: right sidebar tab');
    }

    const plugin = {
      inject: ['slots', 'locale', 'remote', 'remote.pluginMarket', 'remote.pluginManager'],
      apply,
    };
    if (globalThis.__DSH_STORE_TEST__ === true) {
      plugin.__test = {
        installTaskState,
        snapshot: installTaskSnapshot,
        enqueue: enqueueInstallTask,
        cancel: cancelInstallTask,
        approve: approveInstallTask,
        retry: retryInstallTask,
        dismiss: dismissInstallTask,
        attach: attachInstallTasks,
        restore: restoreInstallTasks,
        emitState: installTaskStateEvent,
        emitLog: installTaskLogEvent,
        installTaskById,
        persist: persistInstallTasks,
        setRegistryInfo: value => { installTaskState.registryInfo = value; },
        buildRegistryCandidates: buildInstallRegistryCandidates,
        readRegistries: readInstallRegistries,
        registryLabel: installRegistryLabel,
        StoreView,
      };
    }
    return plugin;
  },
});
