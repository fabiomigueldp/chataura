(function () {
    if (window.location.hostname !== 'chatgpt.com') {
        return;
    }

    const config = window.ChatAuraConfig;
    const STYLE_ID = 'chat-aura-style';

    function ensureStyleElement() {
        let styleElement = document.getElementById(STYLE_ID);
        if (styleElement) {
            return styleElement;
        }

        styleElement = document.createElement('style');
        styleElement.id = STYLE_ID;
        (document.head || document.documentElement).appendChild(styleElement);
        return styleElement;
    }

    function createThemeCss(settings) {
        const normalizedSettings = config.normalizeSettings(settings);
        const fontStack = config.getFontStack(normalizedSettings.fontId);
        const bubbleText = config.getReadableTextColor(normalizedSettings.bubbleColor);
        const backgroundElevated = config.adjustHex(normalizedSettings.backgroundColor, 8);
        const backgroundHover = config.adjustHex(normalizedSettings.backgroundColor, 14);
        const backgroundMuted = config.adjustHex(normalizedSettings.backgroundColor, 18);
        const borderColor = config.adjustHex(normalizedSettings.backgroundColor, 24);
        const assistantSurface = config.adjustHex(normalizedSettings.backgroundColor, 12);
        const bubbleShadow = `${normalizedSettings.bubbleColor}30`;
        const sidebarText = config.getReadableTextColor(backgroundElevated) === '#101626' ? '#111827' : '#F5F7FB';

        return `
            ${config.buildFontFaceCss(normalizedSettings.fontId)}

            :root {
                --chat-aura-surface: ${normalizedSettings.backgroundColor} !important;
                --chat-aura-surface-elevated: ${backgroundElevated} !important;
                --chat-aura-surface-hover: ${backgroundHover} !important;
                --chat-aura-surface-muted: ${backgroundMuted} !important;
                --chat-aura-border: ${borderColor} !important;
                --chat-aura-accent: ${normalizedSettings.bubbleColor} !important;
                --chat-aura-accent-ink: ${bubbleText} !important;
                --chat-aura-radius: ${normalizedSettings.radius}px !important;
                --chat-aura-font: ${fontStack} !important;
            }

            html.chat-aura-enabled,
            body.chat-aura-enabled {
                background-color: var(--chat-aura-surface) !important;
            }

            body.chat-aura-enabled,
            body.chat-aura-enabled .prose,
            body.chat-aura-enabled .prose *,
            body.chat-aura-enabled [data-testid='conversation-turn'],
            body.chat-aura-enabled [data-testid='message-container'],
            body.chat-aura-enabled textarea,
            body.chat-aura-enabled input,
            body.chat-aura-enabled button {
                font-family: var(--chat-aura-font);
            }

            body.chat-aura-enabled [class*='bg-token-main-surface-primary'],
            body.chat-aura-enabled [class*='bg-token-sidebar-surface-primary'],
            body.chat-aura-enabled [class*='bg-token-bg-elevated-secondary'],
            body.chat-aura-enabled [class*='bg-token-bg-primary'],
            body.chat-aura-enabled [class*='bg-main-surface-primary'],
            body.chat-aura-enabled [class*='bg-token-sidebar-surface-secondary'],
            body.chat-aura-enabled main,
            body.chat-aura-enabled nav,
            body.chat-aura-enabled aside {
                background-color: var(--chat-aura-surface) !important;
            }

            body.chat-aura-enabled [class*='border-token-border'],
            body.chat-aura-enabled [class*='border-token-sidebar-surface-secondary'],
            body.chat-aura-enabled [class*='border-token-bg-elevated-secondary'],
            body.chat-aura-enabled [class*='border-token-border-default'] {
                border-color: var(--chat-aura-border) !important;
            }

            body.chat-aura-enabled aside,
            body.chat-aura-enabled nav,
            body.chat-aura-enabled [data-testid='left-sidebar'],
            body.chat-aura-enabled [data-testid='navigation-panel'] {
                color: ${sidebarText} !important;
            }

            body.chat-aura-enabled [class*='hover:bg-token-sidebar-surface-secondary']:hover,
            body.chat-aura-enabled [class*='hover:bg-token-main-surface-secondary']:hover {
                background-color: var(--chat-aura-surface-hover) !important;
            }

            body.chat-aura-enabled [data-message-author-role='user'] .user-message-bubble-color,
            body.chat-aura-enabled [data-message-author-role='user'] [class*='bg-token-message-surface'] {
                background: linear-gradient(180deg, ${config.adjustHex(normalizedSettings.bubbleColor, 8)} 0%, ${normalizedSettings.bubbleColor} 100%) !important;
                color: var(--chat-aura-accent-ink) !important;
                border-radius: var(--chat-aura-radius) !important;
                box-shadow: 0 18px 36px ${bubbleShadow} !important;
            }

            body.chat-aura-enabled [data-message-author-role='user'] .user-message-bubble-color *,
            body.chat-aura-enabled [data-message-author-role='user'] [class*='bg-token-message-surface'] * {
                color: inherit !important;
            }

            body.chat-aura-enabled [data-message-author-role='assistant'] [class*='bg-token-message-surface'] {
                border-radius: 20px !important;
                background: linear-gradient(180deg, ${assistantSurface} 0%, ${backgroundElevated} 100%) !important;
            }

            body.chat-aura-enabled form[data-type='unified-composer'],
            body.chat-aura-enabled #prompt-textarea,
            body.chat-aura-enabled [data-testid='composer'],
            body.chat-aura-enabled [class*='composer'] {
                background-color: var(--chat-aura-surface-elevated) !important;
                border-color: var(--chat-aura-border) !important;
                border-radius: 22px !important;
            }

            body.chat-aura-enabled ::selection {
                background: ${config.adjustHex(normalizedSettings.bubbleColor, 20)}80;
            }

            body.chat-aura-enabled ::-webkit-scrollbar-thumb {
                background-color: ${config.adjustHex(normalizedSettings.bubbleColor, -8)} !important;
                border: 3px solid ${normalizedSettings.backgroundColor} !important;
            }

            body.chat-aura-enabled ::-webkit-scrollbar-track {
                background: transparent !important;
            }
        `;
    }

    function applyTheme(settings) {
        const styleElement = ensureStyleElement();
        styleElement.textContent = createThemeCss(settings);
        document.documentElement.classList.add('chat-aura-enabled');
        document.body?.classList.add('chat-aura-enabled');
    }

    function boot() {
        config.loadSettings().then(applyTheme).catch((error) => {
            console.error('Chat Aura failed to load settings', error);
        });

        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
            chrome.storage.onChanged.addListener((changes, areaName) => {
                if (areaName !== 'sync' || !changes[config.STORAGE_KEY]) {
                    return;
                }

                applyTheme(changes[config.STORAGE_KEY].newValue);
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
        boot();
    }
})();
