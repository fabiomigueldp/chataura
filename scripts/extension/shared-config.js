(function () {
    const STORAGE_KEY = 'chatAuraSettings';
    const LEGACY_STORAGE_KEY = 'chatauraConfig';

    const PRESETS = [
        {
            id: 'deep-space',
            name: 'Deep Space',
            description: 'Indigo surfaces with focused contrast and quiet depth.',
            backgroundColor: '#0F1327',
            bubbleColor: '#4F67FF',
            fontId: 'default',
            radius: 24
        },
        {
            id: 'linen-studio',
            name: 'Linen Studio',
            description: 'Warm neutrals with crisp structure and subtle formality.',
            backgroundColor: '#F5F1E8',
            bubbleColor: '#6A55D6',
            fontId: 'manrope',
            radius: 22
        },
        {
            id: 'sage-panel',
            name: 'Sage Panel',
            description: 'Soft green surfaces tuned for long, low-glare sessions.',
            backgroundColor: '#E8F0EA',
            bubbleColor: '#2E6B57',
            fontId: 'manrope',
            radius: 24
        },
        {
            id: 'terminal',
            name: 'Terminal',
            description: 'Dense dark surfaces with mono typography and precise edges.',
            backgroundColor: '#0B1413',
            bubbleColor: '#1C9E70',
            fontId: 'ibm-plex-mono',
            radius: 14
        },
        {
            id: 'studio-light',
            name: 'Studio Light',
            description: 'Bright editorial contrast with a confident indigo accent.',
            backgroundColor: '#F6F8FC',
            bubbleColor: '#2A2565',
            fontId: 'space-grotesk',
            radius: 20
        },
        {
            id: 'sunstone',
            name: 'Sunstone',
            description: 'Soft sand surfaces with premium warmth and calmer focus.',
            backgroundColor: '#FAF3E8',
            bubbleColor: '#9C5B2E',
            fontId: 'space-grotesk',
            radius: 24
        }
    ];

    const FONT_OPTIONS = [
        {
            id: 'default',
            label: 'ChatGPT Default',
            family: 'inherit',
            previewFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            sources: []
        },
        {
            id: 'manrope',
            label: 'Manrope',
            family: '"Manrope", "Segoe UI", sans-serif',
            previewFamily: '"Manrope", "Segoe UI", sans-serif',
            sources: [
                {
                    familyName: 'Manrope',
                    weight: '200 800',
                    style: 'normal',
                    path: 'assets/fonts/manrope-latin.woff2'
                }
            ]
        },
        {
            id: 'space-grotesk',
            label: 'Space Grotesk',
            family: '"Space Grotesk", "Segoe UI", sans-serif',
            previewFamily: '"Space Grotesk", "Segoe UI", sans-serif',
            sources: [
                {
                    familyName: 'Space Grotesk',
                    weight: '300 700',
                    style: 'normal',
                    path: 'assets/fonts/space-grotesk-latin.woff2'
                }
            ]
        },
        {
            id: 'ibm-plex-mono',
            label: 'IBM Plex Mono',
            family: '"IBM Plex Mono", "SFMono-Regular", Consolas, monospace',
            previewFamily: '"IBM Plex Mono", "SFMono-Regular", Consolas, monospace',
            sources: [
                {
                    familyName: 'IBM Plex Mono',
                    weight: '400',
                    style: 'normal',
                    path: 'assets/fonts/ibm-plex-mono-400-latin.woff2'
                },
                {
                    familyName: 'IBM Plex Mono',
                    weight: '500',
                    style: 'normal',
                    path: 'assets/fonts/ibm-plex-mono-500-latin.woff2'
                },
                {
                    familyName: 'IBM Plex Mono',
                    weight: '600',
                    style: 'normal',
                    path: 'assets/fonts/ibm-plex-mono-600-latin.woff2'
                }
            ]
        }
    ];

    const DEFAULT_SETTINGS = Object.freeze({
        presetId: PRESETS[0].id,
        backgroundColor: PRESETS[0].backgroundColor,
        bubbleColor: PRESETS[0].bubbleColor,
        fontId: PRESETS[0].fontId,
        radius: PRESETS[0].radius
    });

    function cloneSettings(settings) {
        return JSON.parse(JSON.stringify(settings));
    }

    function normalizeHex(value, fallback) {
        const rawValue = typeof value === 'string' ? value.trim() : '';
        const compact = rawValue.replace('#', '');
        if (/^[0-9a-fA-F]{3}$/.test(compact)) {
            return `#${compact.split('').map((char) => char + char).join('').toUpperCase()}`;
        }
        if (/^[0-9a-fA-F]{6}$/.test(compact)) {
            return `#${compact.toUpperCase()}`;
        }
        return fallback;
    }

    function clampRadius(value) {
        const numericValue = Number.parseInt(value, 10);
        if (Number.isNaN(numericValue)) {
            return DEFAULT_SETTINGS.radius;
        }
        return Math.min(32, Math.max(6, numericValue));
    }

    function getPreset(presetId) {
        return PRESETS.find((preset) => preset.id === presetId) || null;
    }

    function mapLegacyFontId(value) {
        const rawValue = typeof value === 'string' ? value.toLowerCase() : '';
        if (!rawValue || rawValue === 'default') {
            return 'default';
        }

        if (rawValue.includes('mono') || rawValue.includes('jetbrains')) {
            return 'ibm-plex-mono';
        }

        if (rawValue.includes('outfit') || rawValue.includes('merriweather')) {
            return 'space-grotesk';
        }

        return 'manrope';
    }

    function getFont(fontId) {
        return FONT_OPTIONS.find((font) => font.id === fontId) || FONT_OPTIONS[0];
    }

    function applyPreset(presetId) {
        const preset = getPreset(presetId) || PRESETS[0];
        return normalizeSettings({
            presetId: preset.id,
            backgroundColor: preset.backgroundColor,
            bubbleColor: preset.bubbleColor,
            fontId: preset.fontId,
            radius: preset.radius
        });
    }

    function normalizeSettings(settings) {
        const nextSettings = settings || {};
        return {
            presetId: typeof nextSettings.presetId === 'string' ? nextSettings.presetId : DEFAULT_SETTINGS.presetId,
            backgroundColor: normalizeHex(nextSettings.backgroundColor, DEFAULT_SETTINGS.backgroundColor),
            bubbleColor: normalizeHex(nextSettings.bubbleColor, DEFAULT_SETTINGS.bubbleColor),
            fontId: getFont(nextSettings.fontId).id,
            radius: clampRadius(nextSettings.radius)
        };
    }

    function findMatchingPreset(settings) {
        const normalizedSettings = normalizeSettings(settings);
        return PRESETS.find((preset) => (
            preset.backgroundColor === normalizedSettings.backgroundColor &&
            preset.bubbleColor === normalizedSettings.bubbleColor &&
            preset.fontId === normalizedSettings.fontId &&
            preset.radius === normalizedSettings.radius
        )) || null;
    }

    function markAsCustom(settings) {
        const normalizedSettings = normalizeSettings(settings);
        return {
            ...normalizedSettings,
            presetId: findMatchingPreset(normalizedSettings)?.id || 'custom'
        };
    }

    function adjustHex(hex, amount) {
        const normalized = normalizeHex(hex, '#000000').slice(1);
        const channels = [0, 2, 4].map((offset) => {
            const value = Number.parseInt(normalized.slice(offset, offset + 2), 16);
            const adjusted = Math.max(0, Math.min(255, value + amount));
            return adjusted.toString(16).padStart(2, '0');
        });
        return `#${channels.join('').toUpperCase()}`;
    }

    function getReadableTextColor(hex) {
        const normalized = normalizeHex(hex, '#000000').slice(1);
        const red = Number.parseInt(normalized.slice(0, 2), 16);
        const green = Number.parseInt(normalized.slice(2, 4), 16);
        const blue = Number.parseInt(normalized.slice(4, 6), 16);
        const yiq = ((red * 299) + (green * 587) + (blue * 114)) / 1000;
        return yiq >= 150 ? '#101626' : '#F8FAFC';
    }

    function migrateLegacySettings(legacySettings) {
        if (!legacySettings || typeof legacySettings !== 'object') {
            return null;
        }

        return markAsCustom({
            presetId: typeof legacySettings.themeId === 'string' ? legacySettings.themeId : DEFAULT_SETTINGS.presetId,
            backgroundColor: legacySettings.bgColor,
            bubbleColor: legacySettings.bubbleColor,
            fontId: mapLegacyFontId(legacySettings.font),
            radius: legacySettings.radius
        });
    }

    function hasChromeSyncStorage() {
        return typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.storage.sync;
    }

    function loadSettings() {
        if (hasChromeSyncStorage()) {
            return new Promise((resolve) => {
                chrome.storage.sync.get([STORAGE_KEY, LEGACY_STORAGE_KEY], (result) => {
                    const activeSettings = result[STORAGE_KEY] || migrateLegacySettings(result[LEGACY_STORAGE_KEY]) || DEFAULT_SETTINGS;
                    resolve(markAsCustom(activeSettings));
                });
            });
        }

        try {
            const rawValue = window.localStorage.getItem(STORAGE_KEY);
            if (!rawValue) {
                const legacyValue = window.localStorage.getItem(LEGACY_STORAGE_KEY);
                if (!legacyValue) {
                    return Promise.resolve(cloneSettings(DEFAULT_SETTINGS));
                }

                return Promise.resolve(migrateLegacySettings(JSON.parse(legacyValue)) || cloneSettings(DEFAULT_SETTINGS));
            }

            return Promise.resolve(markAsCustom(JSON.parse(rawValue)));
        } catch (error) {
            return Promise.resolve(cloneSettings(DEFAULT_SETTINGS));
        }
    }

    function saveSettings(settings) {
        const nextSettings = markAsCustom(settings);
        if (hasChromeSyncStorage()) {
            return new Promise((resolve, reject) => {
                chrome.storage.sync.set({ [STORAGE_KEY]: nextSettings }, () => {
                    const runtimeError = chrome.runtime && chrome.runtime.lastError;
                    if (runtimeError) {
                        reject(runtimeError);
                        return;
                    }

                    resolve(nextSettings);
                });
            });
        }

        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
        return Promise.resolve(nextSettings);
    }

    function buildFontFaceCss(fontId) {
        const font = getFont(fontId);
        if (!font.sources.length || typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.getURL) {
            return '';
        }

        return font.sources.map((source) => (
            `@font-face {font-family: ${JSON.stringify(source.familyName)}; font-style: ${source.style}; font-weight: ${source.weight}; font-display: swap; src: url("${chrome.runtime.getURL(source.path)}") format("woff2");}`
        )).join(' ');
    }

    function getFontStack(fontId) {
        return getFont(fontId).family;
    }

    function getPreviewFontStack(fontId) {
        return getFont(fontId).previewFamily;
    }

    window.ChatAuraConfig = {
        STORAGE_KEY,
        PRESETS,
        FONT_OPTIONS,
        DEFAULT_SETTINGS: cloneSettings(DEFAULT_SETTINGS),
        cloneSettings,
        normalizeSettings,
        applyPreset,
        getPreset,
        getFont,
        getFontStack,
        getPreviewFontStack,
        findMatchingPreset,
        markAsCustom,
        adjustHex,
        getReadableTextColor,
        loadSettings,
        saveSettings,
        buildFontFaceCss
    };
})();
