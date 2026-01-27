/**
 * ODK Form Builder - UI Renderer
 * Handles DOM manipulation and template rendering
 */

import {
    createLevelTemplate,
    createQuestionTemplate,
    createTextInputTemplate,
    createSelectTemplate,
    createToggleTemplate,
    createBuilderLayout,
    createConfirmModal,
    createOptionsDialog,
    createOptionRow
} from './templates.js';

export default class UIRenderer {
    #config;
    #container;
    #canvas;
    #panel;
    #counters;
    #inputCounter;
    #optionsDialog;

    constructor(config) {
        this.#config = config;
        this.#container = null;
        this.#canvas = null;
        this.#panel = null;
        this.#optionsDialog = null;
        this.#counters = {
            level_one: 0,
            level_two: 0,
            level_three: 0,
            level_four: 0,
            question: 0
        };
        this.#inputCounter = 0; // For panel input IDs
    }

    /**
     * Initialize the builder UI in the target container
     * @param {HTMLElement|string} target - Target element or selector
     */
    init(target) {
        // Get container element
        if (typeof target === 'string') {
            this.#container = document.querySelector(target);
        } else {
            this.#container = target;
        }

        if (!this.#container) {
            throw new Error('ODK Form Builder: Target container not found');
        }

        // Render the builder layout
        this.#container.innerHTML = createBuilderLayout(this.#config);

        // Cache references
        this.#canvas = this.#container.querySelector('.odk-fb-canvas');
        this.#panel = this.#container.querySelector('.odk-fb-panel-content');

        return this;
    }

    /**
     * Get the canvas element
     * @returns {HTMLElement}
     */
    getCanvas() {
        return this.#canvas;
    }

    /**
     * Get the panel element
     * @returns {HTMLElement}
     */
    getPanel() {
        return this.#panel;
    }

    /**
     * Get the container element
     * @returns {HTMLElement}
     */
    getContainer() {
        return this.#container;
    }

    /**
     * Increment and return counter for a specific type
     * @param {string} type - Type: 'level_one', 'level_two', 'level_three', 'level_four', 'question'
     * @returns {number}
     */
    incrementCounter(type) {
        if (type && this.#counters.hasOwnProperty(type)) {
            return ++this.#counters[type];
        }
        // Fallback for input IDs in panel
        return ++this.#inputCounter;
    }

    /**
     * Set counter value for a specific type
     * @param {string} type - Type: 'level_one', 'level_two', 'level_three', 'level_four', 'question'
     * @param {number} value
     */
    setCounter(type, value) {
        if (type && this.#counters.hasOwnProperty(type)) {
            if (value > this.#counters[type]) {
                this.#counters[type] = value;
            }
        }
    }

    /**
     * Get current counter value for a specific type
     * @param {string} type - Type (optional, returns all if not specified)
     * @returns {number|Object}
     */
    getCounter(type) {
        if (type && this.#counters.hasOwnProperty(type)) {
            return this.#counters[type];
        }
        return { ...this.#counters };
    }

    /**
     * Create and append a level element
     * @param {Object} params - Level parameters
     * @returns {HTMLElement} The created element
     */
    createLevel(params) {
        const { level, parentElement, rebuild } = params;
        const levelWords = ['one', 'two', 'three', 'four'];
        const levelWord = levelWords[level - 1];

        // Determine next level class
        let nextLevelClass = 'odk-fb-for-question';
        if (level < this.#config.levels) {
            nextLevelClass = `odk-fb-for-level-${levelWords[level]}`;
        }

        // Get level name
        const levelName = this.#config.levelNames[`level_${levelWord}`] || `Level ${level}`;

        // Create element from template
        const html = createLevelTemplate({
            level,
            levelName,
            nextLevelClass
        });

        const wrapper = document.createElement('div');
        wrapper.innerHTML = html.trim();
        const element = wrapper.firstChild;

        // Counter type for this level
        const counterType = `level_${levelWord}`;

        // Assign unique ID (global counter for uniqueness)
        const counter = this.incrementCounter(counterType);
        const id = rebuild?.id || `level_${levelWord}_${counter}`;
        element.id = id;

        // Set up toggle
        const toggle = element.querySelector('.odk-fb-toggle');
        const toggleLabel = element.querySelector('.odk-fb-toggle-label');
        toggle.id = `toggle_${id}`;
        toggleLabel.setAttribute('for', `toggle_${id}`);

        // Determine the dropzone first (needed for sibling count)
        const parent = parentElement || this.#canvas;
        const dropzone = parent.classList.contains('odk-fb-dropzone')
            ? parent
            : parent.querySelector('.odk-fb-level-content');

        // Set content if rebuilding
        if (rebuild) {
            const codeEl = element.querySelector('.odk-fb-level-code');
            const titleEl = element.querySelector('.odk-fb-level-title');
            if (codeEl && rebuild.code) codeEl.textContent = rebuild.code;
            if (titleEl && rebuild.title) titleEl.textContent = rebuild.title;

            // Update counter if needed
            const idNum = parseInt(id.split('_').pop());
            if (!isNaN(idNum)) {
                this.setCounter(counterType, idNum);
            }
        } else {
            // Count existing siblings + 1 for the display code
            const siblingCount = dropzone ? dropzone.querySelectorAll(`:scope > .odk-fb-level-${levelWord}`).length : 0;
            const displayCode = siblingCount + 1;
            const codeEl = element.querySelector('.odk-fb-level-code');
            if (codeEl) codeEl.textContent = `[${displayCode}]`;
        }

        // Append to parent
        if (dropzone) {
            dropzone.appendChild(element);
        }

        return element;
    }

    /**
     * Create and append a question element
     * @param {Object} params - Question parameters
     * @returns {HTMLElement} The created element
     */
    createQuestion(params) {
        const { parentElement, rebuild } = params;

        const questionName = this.#config.questionName || 'Question';

        // Create element from template
        const html = createQuestionTemplate({
            questionName,
            labels: this.#config.labels || {}
        });

        const wrapper = document.createElement('div');
        wrapper.innerHTML = html.trim();
        const element = wrapper.firstChild;

        // Assign unique ID (global counter for uniqueness)
        const counter = this.incrementCounter('question');
        const id = rebuild?.id || `question_${counter}`;
        element.id = id;

        // Determine the dropzone first (needed for sibling count)
        const parent = parentElement || this.#canvas;
        const dropzone = parent.classList.contains('odk-fb-dropzone')
            ? parent
            : parent.querySelector('.odk-fb-level-content');

        // Set content if rebuilding
        if (rebuild) {
            const codeEl = element.querySelector('.odk-fb-question-code');
            const titleEl = element.querySelector('.odk-fb-question-title');
            const hintEl = element.querySelector('[data-odk-attribute="data-odk-hint"]');
            const dataTypeEl = element.querySelector('[data-odk-attribute="data-odk-data-type"]');
            const inputTypeEl = element.querySelector('[data-odk-attribute="data-odk-input-type"]');
            const selectOneEl = element.querySelector('[data-odk-attribute="data-odk-select-one"]');
            const selectMultipleEl = element.querySelector('[data-odk-attribute="data-odk-select-multiple"]');
            const requiredEl = element.querySelector('[data-odk-attribute="data-odk-required"]');
            const readonlyEl = element.querySelector('[data-odk-attribute="data-odk-readonly"]');

            if (codeEl && rebuild.code) codeEl.textContent = rebuild.code;
            if (titleEl && rebuild.title) titleEl.textContent = rebuild.title;
            if (hintEl && rebuild.hint) hintEl.dataset.odkHint = rebuild.hint;
            if (dataTypeEl && rebuild.dataType) dataTypeEl.dataset.odkDataType = rebuild.dataType;
            if (inputTypeEl && rebuild.inputType) {
                inputTypeEl.dataset.odkInputType = rebuild.inputType;
                inputTypeEl.dataset.odkInputTypeOld = rebuild.inputType;
            }
            if (selectOneEl && rebuild.selectOne !== undefined) {
                selectOneEl.dataset.odkSelectOne = rebuild.selectOne;
                selectOneEl.dataset.odkSet = (rebuild.selectOne !== '').toString();
                selectOneEl.dataset.odkHidden = (rebuild.selectOne === '').toString();
            }
            if (selectMultipleEl && rebuild.selectMultiple !== undefined) {
                selectMultipleEl.dataset.odkSelectMultiple = rebuild.selectMultiple;
                selectMultipleEl.dataset.odkSet = (rebuild.selectMultiple !== '').toString();
                selectMultipleEl.dataset.odkHidden = (rebuild.selectMultiple === '').toString();
            }
            if (requiredEl && rebuild.required !== undefined) {
                requiredEl.dataset.odkRequired = rebuild.required;
            }
            if (readonlyEl && rebuild.readonly !== undefined) {
                readonlyEl.dataset.odkReadonly = rebuild.readonly;
            }

            // Update counter if needed
            const idNum = parseInt(id.split('_').pop());
            if (!isNaN(idNum)) {
                this.setCounter('question', idNum);
            }
        } else {
            // Count existing siblings + 1 for the display code
            const siblingCount = dropzone ? dropzone.querySelectorAll(':scope > .odk-fb-question').length : 0;
            const displayCode = siblingCount + 1;
            const codeEl = element.querySelector('.odk-fb-question-code');
            if (codeEl) codeEl.textContent = `[${displayCode}]`;
        }

        // Append to parent
        if (dropzone) {
            dropzone.appendChild(element);
        }

        return element;
    }

    /**
     * Select an element and populate the properties panel
     * @param {HTMLElement} element - Element to select
     */
    selectElement(element) {
        // Remove previous selection
        const previousSelected = this.#container.querySelector('.odk-fb-selected');
        if (previousSelected) {
            previousSelected.classList.remove('odk-fb-selected');
        }

        // Add selection to new element
        element.classList.add('odk-fb-selected');

        // Populate panel
        this.populatePanel(element);
    }

    /**
     * Populate the properties panel for an element
     * @param {HTMLElement} element - Selected element
     */
    populatePanel(element) {
        this.#panel.innerHTML = '';

        // Skip if canvas is selected
        if (element.classList.contains('odk-fb-canvas')) {
            return;
        }

        const elementData = element.querySelector('.odk-fb-element-data');
        if (!elementData) return;

        const isQuestion = element.classList.contains('odk-fb-question');
        const metadata = this.#config.metadata || {};

        // Iterate through data fields
        Array.from(elementData.children).forEach(dataField => {
            const type = dataField.dataset.odkType;
            const name = dataField.dataset.odkName;
            const attribute = dataField.dataset.odkAttribute;
            const isHidden = dataField.dataset.odkHidden === 'true';

            if (isHidden) return;

            let input;

            switch (type) {
                case 'text':
                    input = this.#createTextInput({
                        name,
                        value: dataField.textContent.trim(),
                        attribute
                    });
                    break;

                case 'select':
                    const metadataKey = attribute; // e.g., 'data-odk-data-type'
                    const options = metadata[metadataKey] || [];
                    const currentValue = dataField.dataset[this.#toCamelCase(attribute.replace('data-', ''))];

                    input = this.#createSelectInput({
                        name,
                        value: currentValue,
                        options,
                        attribute
                    });
                    break;

                case 'toggle':
                    const checked = dataField.dataset[this.#toCamelCase(attribute.replace('data-', ''))] === 'true';
                    input = this.#createToggleInput({
                        name,
                        checked,
                        attribute
                    });
                    break;
            }

            if (input) {
                this.#panel.appendChild(input);
            }
        });
    }

    /**
     * Clear the properties panel
     */
    clearPanel() {
        this.#panel.innerHTML = '';
    }

    /**
     * Enable the save button
     */
    enableSaveButton() {
        const btn = this.#container.querySelector('.odk-fb-btn-save');
        if (btn) btn.disabled = false;
    }

    /**
     * Disable the save button
     */
    disableSaveButton() {
        const btn = this.#container.querySelector('.odk-fb-btn-save');
        if (btn) btn.disabled = true;
    }

    /**
     * Show a confirmation modal
     * @param {Object} config - Modal configuration
     * @returns {Promise<boolean>} Resolves to true if confirmed
     */
    showConfirmModal(config) {
        return new Promise((resolve) => {
            const html = createConfirmModal(config);
            const wrapper = document.createElement('div');
            wrapper.innerHTML = html.trim();
            const modal = wrapper.firstChild;

            // Add content if provided
            if (config.content) {
                const contentEl = modal.querySelector('.odk-fb-modal-content');
                if (contentEl) {
                    contentEl.innerHTML = config.content;
                }
            }

            document.body.appendChild(modal);

            // Handle confirm
            modal.querySelector('.odk-fb-btn-confirm').addEventListener('click', () => {
                modal.remove();
                resolve(true);
            });

            // Handle cancel
            modal.querySelector('.odk-fb-btn-cancel').addEventListener('click', () => {
                modal.remove();
                resolve(false);
            });

            // Handle close
            modal.querySelector('.odk-fb-modal-close').addEventListener('click', () => {
                modal.remove();
                resolve(false);
            });

            // Handle overlay click
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.remove();
                    resolve(false);
                }
            });
        });
    }

    /**
     * Remove an element from the DOM
     * @param {HTMLElement} element - Element to remove
     */
    removeElement(element) {
        element.remove();
    }

    // =========================================================================
    // Private Methods
    // =========================================================================

    #createTextInput(config) {
        const { name, value, attribute } = config;
        const html = createTextInputTemplate();
        const wrapper = document.createElement('div');
        wrapper.innerHTML = html.trim();
        const field = wrapper.firstChild;

        const label = field.querySelector('.odk-fb-form-label');
        const input = field.querySelector('.odk-fb-input');

        const id = `input_${this.incrementCounter()}`;
        label.textContent = name;
        label.setAttribute('for', id);
        input.id = id;
        input.value = (value || '').trim();
        input.dataset.odkName = name;
        if (attribute) input.dataset.odkAttribute = attribute;

        return field;
    }

    #createSelectInput(config) {
        const { name, value, options, attribute } = config;
        const html = createSelectTemplate();
        const wrapper = document.createElement('div');
        wrapper.innerHTML = html.trim();
        const field = wrapper.firstChild;

        const label = field.querySelector('.odk-fb-form-label');
        const select = field.querySelector('.odk-fb-input');

        const id = `select_${this.incrementCounter()}`;
        label.textContent = name;
        label.setAttribute('for', id);
        select.id = id;
        select.dataset.odkName = name;
        if (attribute) select.dataset.odkAttribute = attribute;

        // Add placeholder option
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = this.#config.labels?.pleaseSelect || 'Please select...';
        select.appendChild(placeholder);

        // Add options
        if (Array.isArray(options)) {
            options.forEach((opt, index) => {
                // Add separator before custom option (if it's marked as custom trigger)
                if (opt.isCustomTrigger && index > 0) {
                    const separator = document.createElement('option');
                    separator.disabled = true;
                    separator.textContent = '──────────';
                    separator.style.color = '#999';
                    select.appendChild(separator);
                }

                const option = document.createElement('option');
                option.value = opt.value;
                option.textContent = opt.short || opt.label;
                if (opt.value === value) option.selected = true;

                // Style custom option differently
                if (opt.isCustomTrigger) {
                    option.style.fontStyle = 'italic';
                    option.style.color = '#0066cc';
                }

                select.appendChild(option);
            });
        }

        return field;
    }

    #createToggleInput(config) {
        const { name, checked, attribute } = config;
        const html = createToggleTemplate({
            yesLabel: this.#config.labels?.yes || 'Yes',
            noLabel: this.#config.labels?.no || 'No'
        });
        const wrapper = document.createElement('div');
        wrapper.innerHTML = html.trim();
        const field = wrapper.firstChild;

        const label = field.querySelector('.odk-fb-form-label');
        const input = field.querySelector('.odk-fb-input');

        const id = `toggle_${this.incrementCounter()}`;
        label.textContent = name;
        input.id = id;
        input.checked = checked;
        input.dataset.odkName = name;
        if (attribute) input.dataset.odkAttribute = attribute;

        return field;
    }

    #toCamelCase(str) {
        return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    }

    // =========================================================================
    // Options Dialog Methods
    // =========================================================================

    /**
     * Create and append the options dialog to the container
     */
    createOptionsDialog() {
        if (this.#optionsDialog) return this.#optionsDialog;

        const labels = this.#config.labels || {};
        const dialogHtml = createOptionsDialog({
            title: labels.customOptions || 'Custom Options',
            nameLabel: labels.optionSetName || 'Option Set Name',
            namePlaceholder: labels.optionSetNamePlaceholder || 'e.g., Colors, Sizes, Status...',
            labelPlaceholder: labels.optionLabel || 'Label',
            valuePlaceholder: labels.optionValue || 'Value',
            addLabel: labels.addOption || 'Add Option',
            cancelLabel: labels.cancel || 'Cancel',
            applyLabel: labels.apply || 'Apply'
        });

        const wrapper = document.createElement('div');
        wrapper.innerHTML = dialogHtml;
        this.#optionsDialog = wrapper.firstElementChild;
        document.body.appendChild(this.#optionsDialog);

        return this.#optionsDialog;
    }

    /**
     * Get the options dialog element
     * @returns {HTMLDialogElement}
     */
    getOptionsDialog() {
        return this.#optionsDialog;
    }

    /**
     * Show the options dialog with existing options
     * @param {Array} options - Array of {label, value} objects
     * @param {string} title - Title/name for the option set
     * @param {Function} onApply - Callback when options are applied
     */
    showOptionsDialog(options = [], title = '', onApply = null) {
        const dialog = this.createOptionsDialog();
        const list = dialog.querySelector('.odk-fb-options-list');
        const titleInput = dialog.querySelector('.odk-fb-options-title-input');

        // Clear existing rows
        list.innerHTML = '';

        // Set title
        if (titleInput) {
            titleInput.value = title || '';
        }

        // Add existing options or one empty row
        if (options.length > 0) {
            options.forEach(opt => this.addOptionRow(opt));
        } else {
            this.addOptionRow();
        }

        // Store callback
        dialog._onApply = onApply;

        // Show dialog and focus title if empty
        dialog.showModal();
        if (titleInput && !title) {
            titleInput.focus();
        }
    }

    /**
     * Hide the options dialog
     */
    hideOptionsDialog() {
        if (this.#optionsDialog) {
            this.#optionsDialog.close();
        }
    }

    /**
     * Add an option row to the dialog
     * @param {Object} option - Option data {label, value}
     */
    addOptionRow(option = { label: '', value: '' }) {
        const dialog = this.#optionsDialog;
        if (!dialog) return;

        const list = dialog.querySelector('.odk-fb-options-list');
        const rowHtml = createOptionRow(option);
        const wrapper = document.createElement('div');
        wrapper.innerHTML = rowHtml;
        const row = wrapper.firstElementChild;
        list.appendChild(row);

        // Focus the label input if empty
        if (!option.label) {
            row.querySelector('.odk-fb-option-label').focus();
        }

        return row;
    }

    /**
     * Remove an option row from the dialog
     * @param {HTMLElement} row - The row element to remove
     */
    removeOptionRow(row) {
        const dialog = this.#optionsDialog;
        if (!dialog) return;

        const list = dialog.querySelector('.odk-fb-options-list');
        row.remove();

        // Ensure at least one row exists
        if (list.children.length === 0) {
            this.addOptionRow();
        }
    }

    /**
     * Get all options from the dialog
     * @returns {Array} Array of {label, value} objects
     */
    getDialogOptions() {
        const dialog = this.#optionsDialog;
        if (!dialog) return [];

        const rows = dialog.querySelectorAll('.odk-fb-option-row');
        const options = [];

        rows.forEach(row => {
            const label = row.querySelector('.odk-fb-option-label').value.trim();
            const value = row.querySelector('.odk-fb-option-value').value.trim();

            // Only include rows with at least a label or value
            if (label || value) {
                options.push({
                    label: label || value, // Use value as label if label is empty
                    value: value || label  // Use label as value if value is empty
                });
            }
        });

        return options;
    }

    /**
     * Get the title/name from the dialog
     * @returns {string} The option set title
     */
    getDialogTitle() {
        const dialog = this.#optionsDialog;
        if (!dialog) return '';

        const titleInput = dialog.querySelector('.odk-fb-options-title-input');
        return titleInput ? titleInput.value.trim() : '';
    }

    /**
     * Destroy the options dialog
     */
    destroyOptionsDialog() {
        if (this.#optionsDialog) {
            this.#optionsDialog.remove();
            this.#optionsDialog = null;
        }
    }
}
