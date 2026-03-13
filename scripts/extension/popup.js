document.addEventListener('DOMContentLoaded', async () => {
    const config = window.ChatAuraConfig;

    const elements = {
        presetGrid: document.getElementById('preset-grid'),
        backgroundColor: document.getElementById('background-color'),
        backgroundColorValue: document.getElementById('background-color-value'),
        bubbleColor: document.getElementById('bubble-color'),
        bubbleColorValue: document.getElementById('bubble-color-value'),
        fontFamily: document.getElementById('font-family'),
        bubbleRadius: document.getElementById('bubble-radius'),
        bubbleRadiusValue: document.getElementById('bubble-radius-value'),
        previewSurface: document.getElementById('preview-surface'),
        previewFontLabel: document.getElementById('preview-font-label'),
        previewRadiusLabel: document.getElementById('preview-radius-label'),
        saveStatus: document.getElementById('save-status'),
        resetButton: document.getElementById('reset-settings'),
        openOptionsButton: document.getElementById('open-options')
    };

    let currentSettings = await config.loadSettings();

    function setStatus(message, tone) {
        elements.saveStatus.textContent = message;
        elements.saveStatus.dataset.tone = tone;
    }

    function createPresetCard(preset) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'preset-card';
        if (currentSettings.presetId === preset.id) {
            button.classList.add('is-active');
        }

        const fontLabel = config.getFont(preset.fontId).label.split(' ')[0];

        button.innerHTML = `
            <span class="preset-card__preview" style="--preset-background:${preset.backgroundColor};--preset-elevated:${config.adjustHex(preset.backgroundColor, 10)};--preset-bubble:${preset.bubbleColor};--preset-radius:${preset.radius}px;">
                <span class="preset-card__preview-top">
                    <span class="preset-card__site">chatgpt.com</span>
                    <span class="preset-card__font">${fontLabel.slice(0, 1)}</span>
                </span>
                <span class="preset-card__bubble preset-card__bubble--assistant"></span>
                <span class="preset-card__bubble preset-card__bubble--user"></span>
                <span class="preset-card__bubble preset-card__bubble--assistant" style="width:61%;"></span>
            </span>
            <span class="preset-card__body">
                <h3>${preset.name}</h3>
                <p>${preset.description}</p>
            </span>
        `;

        button.addEventListener('click', async () => {
            currentSettings = config.applyPreset(preset.id);
            render();
            await persist('Preset saved', 'success');
        });

        return button;
    }

    function renderPresetGrid() {
        elements.presetGrid.replaceChildren(...config.PRESETS.map(createPresetCard));
    }

    function renderFontOptions() {
        elements.fontFamily.innerHTML = '';

        config.FONT_OPTIONS.forEach((font) => {
            const option = document.createElement('option');
            option.value = font.id;
            option.textContent = font.label;
            option.style.fontFamily = config.getPreviewFontStack(font.id);
            elements.fontFamily.appendChild(option);
        });
    }

    function renderControls() {
        elements.backgroundColor.value = currentSettings.backgroundColor;
        elements.backgroundColorValue.textContent = currentSettings.backgroundColor;
        elements.bubbleColor.value = currentSettings.bubbleColor;
        elements.bubbleColorValue.textContent = currentSettings.bubbleColor;
        elements.fontFamily.value = currentSettings.fontId;
        elements.bubbleRadius.value = String(currentSettings.radius);
        elements.bubbleRadiusValue.textContent = `${currentSettings.radius}px`;
    }

    function renderPreview() {
        const font = config.getFont(currentSettings.fontId);
        elements.previewSurface.style.setProperty('--preview-background', currentSettings.backgroundColor);
        elements.previewSurface.style.setProperty('--preview-surface-elevated', config.adjustHex(currentSettings.backgroundColor, 10));
        elements.previewSurface.style.setProperty('--preview-bubble', currentSettings.bubbleColor);
        elements.previewSurface.style.setProperty('--preview-bubble-text', config.getReadableTextColor(currentSettings.bubbleColor));
        elements.previewSurface.style.setProperty('--preview-radius', `${currentSettings.radius}px`);
        elements.previewSurface.style.setProperty('--preview-font', config.getPreviewFontStack(currentSettings.fontId));
        elements.previewFontLabel.textContent = `Font: ${font.label}`;
        elements.previewRadiusLabel.textContent = `Radius: ${currentSettings.radius}px`;
    }

    function render() {
        renderPresetGrid();
        renderControls();
        renderPreview();
    }

    async function persist(successMessage, tone) {
        setStatus('Saving', 'saving');
        try {
            currentSettings = await config.saveSettings(currentSettings);
            render();
            setStatus(successMessage, tone);
        } catch (error) {
            console.error(error);
            setStatus('Save failed', 'danger');
        }
    }

    function updateManualSettings(partialSettings) {
        currentSettings = config.markAsCustom({
            ...currentSettings,
            ...partialSettings
        });
        render();
        setStatus('Unsaved changes', 'warning');
    }

    renderFontOptions();
    render();

    elements.backgroundColor.addEventListener('input', (event) => {
        updateManualSettings({ backgroundColor: event.target.value.toUpperCase() });
    });

    elements.backgroundColor.addEventListener('change', async () => {
        await persist('Background updated', 'success');
    });

    elements.bubbleColor.addEventListener('input', (event) => {
        updateManualSettings({ bubbleColor: event.target.value.toUpperCase() });
    });

    elements.bubbleColor.addEventListener('change', async () => {
        await persist('Accent updated', 'success');
    });

    elements.fontFamily.addEventListener('change', async (event) => {
        updateManualSettings({ fontId: event.target.value });
        await persist('Typography updated', 'success');
    });

    elements.bubbleRadius.addEventListener('input', (event) => {
        updateManualSettings({ radius: Number.parseInt(event.target.value, 10) });
    });

    elements.bubbleRadius.addEventListener('change', async () => {
        await persist('Radius updated', 'success');
    });

    elements.resetButton.addEventListener('click', async () => {
        currentSettings = config.cloneSettings(config.DEFAULT_SETTINGS);
        render();
        await persist('Defaults restored', 'success');
    });

    elements.openOptionsButton.addEventListener('click', () => {
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.openOptionsPage) {
            chrome.runtime.openOptionsPage();
            return;
        }

        window.location.href = '../pages/options.html';
    });
});
