/**
 * ODK Form Builder - HTML Templates
 * Reusable HTML template strings for form builder components
 */

/**
 * Creates a level template (for hierarchical groups)
 * @param {Object} config - Level configuration
 * @param {number} config.level - Level number (1-4)
 * @param {string} config.levelName - Display name for this level
 * @param {string} config.nextLevelClass - CSS class for child container
 * @returns {string} HTML template string
 */
export function createLevelTemplate(config) {
    const { level, levelName, nextLevelClass } = config;
    const levelWord = ['one', 'two', 'three', 'four'][level - 1];

    return `
        <div class="odk-fb-level odk-fb-level-${levelWord}" draggable="false">
            <span class="odk-fb-close-btn" data-odk-element="${levelName}" title="Delete ${levelName}">
                <svg viewBox="0 0 24 24" width="16" height="16">
                    <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
            </span>
            <input type="checkbox" class="odk-fb-toggle" checked>
            <div class="odk-fb-level-header">
                <label class="odk-fb-toggle-label odk-fb-toggle-level-${levelWord}"></label>
                <span class="odk-fb-element-data">
                    <span class="odk-fb-level-code" data-odk-type="text" data-odk-name="code"></span>
                    <span class="odk-fb-level-title odk-fb-level-${levelWord}-title" data-odk-type="text" data-odk-name="title">[ Add ${levelName} ]</span>
                </span>
            </div>
            <div class="odk-fb-level-content ${nextLevelClass} odk-fb-dropzone"></div>
        </div>
    `;
}

/**
 * Creates a question template
 * @param {Object} config - Question configuration
 * @param {string} config.questionName - Display name for questions (e.g., "Indicator", "Question")
 * @param {Object} config.labels - Localized labels
 * @returns {string} HTML template string
 */
export function createQuestionTemplate(config) {
    const { questionName, labels = {} } = config;
    const {
        code = 'Code',
        title = 'Title',
        hint = 'Hint',
        dataType = 'Data Type',
        inputType = 'Input Type',
        selectOne = 'Select One Options',
        selectMultiple = 'Select Multiple Options',
        required = 'Required',
        readonly = 'Read Only',
        requiredMessage = 'This field is required'
    } = labels;

    return `
        <div class="odk-fb-question" draggable="true">
            <span class="odk-fb-close-btn" data-odk-element="${questionName}" title="Delete ${questionName}">
                <svg viewBox="0 0 24 24" width="16" height="16">
                    <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
            </span>
            <span class="odk-fb-element-data">
                <span class="odk-fb-question-code"
                      data-odk-type="text"
                      data-odk-name="${code}"
                      data-odk-attribute="data-odk-name"></span>
                <span class="odk-fb-question-title"
                      data-odk-type="text"
                      data-odk-name="${title}"
                      data-odk-attribute="data-odk-label">[ Add ${questionName} ]</span>
                <span class="odk-fb-hidden"
                      data-odk-type="text"
                      data-odk-name="${hint}"
                      data-odk-hint=""
                      data-odk-attribute="data-odk-hint"></span>
                <span class="odk-fb-hidden"
                      data-odk-type="select"
                      data-odk-name="${dataType}"
                      data-odk-attribute="data-odk-data-type"
                      data-odk-data-type="string"
                      data-odk-set="false"
                      data-odk-hidden="false"></span>
                <span class="odk-fb-hidden"
                      data-odk-type="select"
                      data-odk-name="${inputType}"
                      data-odk-input-type="type_in"
                      data-odk-attribute="data-odk-input-type"
                      data-odk-input-type-old="type_in"
                      data-odk-set="false"
                      data-odk-hidden="false"></span>
                <span class="odk-fb-hidden"
                      data-odk-type="select"
                      data-odk-name="${selectOne}"
                      data-odk-attribute="data-odk-select-one"
                      data-odk-select-one=""
                      data-odk-set="false"
                      data-odk-hidden="true"></span>
                <span class="odk-fb-hidden"
                      data-odk-type="select"
                      data-odk-name="${selectMultiple}"
                      data-odk-attribute="data-odk-select-multiple"
                      data-odk-select-multiple=""
                      data-odk-set="false"
                      data-odk-hidden="true"></span>
                <span class="odk-fb-hidden"
                      data-odk-type="toggle"
                      data-odk-name="${required}"
                      data-odk-attribute="data-odk-required"
                      data-odk-required="true"
                      data-odk-required-message="${requiredMessage}"
                      data-odk-hidden="false"></span>
                <span class="odk-fb-hidden"
                      data-odk-type="toggle"
                      data-odk-name="${readonly}"
                      data-odk-attribute="data-odk-readonly"
                      data-odk-readonly="false"
                      data-odk-hidden="false"></span>
            </span>
        </div>
    `;
}

/**
 * Creates a text input template for the side panel
 * @returns {string} HTML template string
 */
export function createTextInputTemplate() {
    return `
        <div class="odk-fb-form-field">
            <label class="odk-fb-form-label"></label>
            <input type="text" class="odk-fb-input odk-fb-input-text" value="">
        </div>
    `;
}

/**
 * Creates a textarea input template for the side panel
 * @returns {string} HTML template string
 */
export function createTextareaTemplate() {
    return `
        <div class="odk-fb-form-field">
            <label class="odk-fb-form-label"></label>
            <textarea class="odk-fb-input odk-fb-input-textarea"></textarea>
        </div>
    `;
}

/**
 * Creates a select input template for the side panel
 * @returns {string} HTML template string
 */
export function createSelectTemplate() {
    return `
        <div class="odk-fb-form-field">
            <label class="odk-fb-form-label"></label>
            <select class="odk-fb-input odk-fb-input-select"></select>
        </div>
    `;
}

/**
 * Creates a toggle switch template for the side panel
 * @param {Object} config - Toggle configuration
 * @param {string} config.yesLabel - Label for checked state
 * @param {string} config.noLabel - Label for unchecked state
 * @returns {string} HTML template string
 */
export function createToggleTemplate(config = {}) {
    const { yesLabel = 'Yes', noLabel = 'No' } = config;
    return `
        <div class="odk-fb-form-field odk-fb-toggle-field">
            <label class="odk-fb-form-label"></label>
            <div class="odk-fb-toggle-wrapper">
                <label class="odk-fb-toggle-switch">
                    <input type="checkbox" class="odk-fb-input odk-fb-input-toggle">
                    <span class="odk-fb-toggle-slider" data-yes="${yesLabel}" data-no="${noLabel}"></span>
                </label>
            </div>
        </div>
    `;
}

/**
 * Creates the main builder layout
 * @param {Object} config - Builder configuration
 * @returns {string} HTML template string
 */
export function createBuilderLayout(config) {
    const {
        formTitle = 'Form Builder',
        levels = 0,
        levelNames = {},
        questionName = 'Question',
        labels = {}
    } = config;

    const {
        save = 'Save',
        addLevel = 'Add',
        addQuestion = 'Add Question'
    } = labels;

    // Build FAB menu items
    let fabMenuItems = '';
    const levelWords = ['one', 'two', 'three', 'four'];

    for (let i = 1; i <= levels; i++) {
        const levelName = levelNames[`level_${levelWords[i-1]}`] || `Level ${i}`;
        fabMenuItems += `
            <button type="button" class="odk-fb-fab-item odk-fb-btn-add-level" data-odk-level="${i}" title="${levelName}">
                <span class="odk-fb-fab-label">${levelName}</span>
                <span class="odk-fb-fab-icon">
                    <svg viewBox="0 0 24 24" width="20" height="20">
                        <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                    </svg>
                </span>
            </button>
        `;
    }

    // Add question button
    fabMenuItems += `
        <button type="button" class="odk-fb-fab-item odk-fb-btn-add-question" data-odk-level="0" title="${questionName}">
            <span class="odk-fb-fab-label">${questionName}</span>
            <span class="odk-fb-fab-icon">
                <svg viewBox="0 0 24 24" width="20" height="20">
                    <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                </svg>
            </span>
        </button>
    `;

    // Question container class based on levels
    let questionContainerClass = 'odk-fb-for-question';
    if (levels > 0) {
        questionContainerClass = `odk-fb-for-level-${levelWords[levels - 1]}`;
    }

    return `
        <div class="odk-fb-container">
            <div class="odk-fb-header">
                <div class="odk-fb-header-title">
                    <h2>${formTitle}</h2>
                </div>
                <div class="odk-fb-header-actions">
                    <div class="odk-fb-fab-container">
                        <button type="button" class="odk-fb-fab-trigger odk-fb-btn odk-fb-btn-primary">
                            <svg class="odk-fb-fab-plus" viewBox="0 0 24 24" width="18" height="18">
                                <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                            </svg>
                            Add
                        </button>
                        <div class="odk-fb-fab-menu">
                            ${fabMenuItems}
                        </div>
                    </div>
                    <button type="button" class="odk-fb-btn odk-fb-btn-primary odk-fb-btn-save" disabled>
                        <svg viewBox="0 0 24 24" width="16" height="16">
                            <path fill="currentColor" d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/>
                        </svg>
                        ${save}
                    </button>
                </div>
            </div>
            <div class="odk-fb-body">
                <div class="odk-fb-canvas-wrapper">
                    <div class="odk-fb-canvas ${levels === 0 ? 'odk-fb-for-question' : 'odk-fb-for-level-one'} odk-fb-dropzone odk-fb-selected"></div>
                </div>
                <div class="odk-fb-sidebar">
                    <div class="odk-fb-panel">
                        <div class="odk-fb-panel-header">Properties</div>
                        <div class="odk-fb-panel-content"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Creates a confirmation modal template
 * @param {Object} config - Modal configuration
 * @returns {string} HTML template string
 */
export function createConfirmModal(config = {}) {
    const {
        title = 'Confirm Delete',
        message = 'Are you sure you want to delete this element?',
        warning = 'This action cannot be undone.',
        confirmLabel = 'Delete',
        cancelLabel = 'Cancel'
    } = config;

    return `
        <div class="odk-fb-modal-overlay">
            <div class="odk-fb-modal">
                <div class="odk-fb-modal-header">
                    <h3>${title}</h3>
                    <button type="button" class="odk-fb-modal-close">
                        <svg viewBox="0 0 24 24" width="20" height="20">
                            <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                        </svg>
                    </button>
                </div>
                <div class="odk-fb-modal-body">
                    <p>${message}</p>
                    <p class="odk-fb-modal-warning">${warning}</p>
                    <div class="odk-fb-modal-content"></div>
                </div>
                <div class="odk-fb-modal-footer">
                    <button type="button" class="odk-fb-btn odk-fb-btn-cancel">${cancelLabel}</button>
                    <button type="button" class="odk-fb-btn odk-fb-btn-danger odk-fb-btn-confirm">${confirmLabel}</button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Creates a custom options dialog template
 * @param {Object} config - Dialog configuration
 * @returns {string} HTML template string
 */
export function createOptionsDialog(config = {}) {
    const {
        title = 'Custom Options',
        nameLabel = 'Option Set Name',
        namePlaceholder = 'e.g., Colors, Sizes, Status...',
        labelPlaceholder = 'Label',
        valuePlaceholder = 'Value',
        addLabel = 'Add Option',
        cancelLabel = 'Cancel',
        applyLabel = 'Apply'
    } = config;

    return `
        <dialog class="odk-fb-options-dialog">
            <div class="odk-fb-dialog-header">
                <h3>${title}</h3>
                <button type="button" class="odk-fb-dialog-close" aria-label="Close">
                    <svg viewBox="0 0 24 24" width="20" height="20">
                        <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                </button>
            </div>
            <div class="odk-fb-dialog-body">
                <div class="odk-fb-options-title-field">
                    <label for="odk-fb-options-title">${nameLabel}</label>
                    <input type="text" id="odk-fb-options-title" class="odk-fb-options-title-input" placeholder="${namePlaceholder}">
                </div>
                <div class="odk-fb-options-header">
                    <span class="odk-fb-options-col-label">${labelPlaceholder}</span>
                    <span class="odk-fb-options-col-value">${valuePlaceholder}</span>
                    <span class="odk-fb-options-col-action"></span>
                </div>
                <div class="odk-fb-options-list"></div>
                <button type="button" class="odk-fb-btn odk-fb-btn-add-option">
                    <svg viewBox="0 0 24 24" width="16" height="16">
                        <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                    </svg>
                    ${addLabel}
                </button>
            </div>
            <div class="odk-fb-dialog-footer">
                <button type="button" class="odk-fb-btn odk-fb-btn-cancel">${cancelLabel}</button>
                <button type="button" class="odk-fb-btn odk-fb-btn-primary odk-fb-btn-apply">${applyLabel}</button>
            </div>
        </dialog>
    `;
}

/**
 * Creates an option row template
 * @param {Object} option - Option data
 * @returns {string} HTML template string
 */
export function createOptionRow(option = {}) {
    const { label = '', value = '' } = option;
    return `
        <div class="odk-fb-option-row">
            <input type="text" class="odk-fb-option-label" placeholder="Label" value="${label}">
            <input type="text" class="odk-fb-option-value" placeholder="Value" value="${value}">
            <button type="button" class="odk-fb-btn-remove-option" aria-label="Remove option">
                <svg viewBox="0 0 24 24" width="16" height="16">
                    <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
            </button>
        </div>
    `;
}

export default {
    createLevelTemplate,
    createQuestionTemplate,
    createTextInputTemplate,
    createTextareaTemplate,
    createSelectTemplate,
    createToggleTemplate,
    createBuilderLayout,
    createConfirmModal,
    createOptionsDialog,
    createOptionRow
};
