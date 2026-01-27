/**
 * ODK Form Builder - Main Class
 * A visual form builder for creating ODK XForms
 */

import OdkXformHandler from './OdkXformHandler.js';
import UIRenderer from './UIRenderer.js';
import EventManager from './EventManager.js';
import { injectStyles, removeStyles } from './styles.js';

const DEFAULT_CONFIG = {
    // Target container
    container: null,

    // Form metadata
    id: null,
    version: '1',
    title: 'Untitled Form',

    // Hierarchy configuration
    levels: 0,
    levelNames: {
        level_one: 'Level 1',
        level_two: 'Level 2',
        level_three: 'Level 3',
        level_four: 'Level 4'
    },

    // Question configuration
    questionName: 'Question',

    // Existing XML (for editing)
    xml: null,

    // Metadata for select options
    metadata: {
        'data-odk-data-type': [
            { value: 'string', label: 'Text', short: 'Text' },
            { value: 'integer', label: 'Integer', short: 'Int' },
            { value: 'decimal', label: 'Decimal', short: 'Dec' },
            { value: 'date', label: 'Date', short: 'Date' },
            { value: 'dateTime', label: 'Date & Time', short: 'DateTime' },
            { value: 'time', label: 'Time', short: 'Time' },
            { value: 'geopoint', label: 'GPS Location', short: 'GPS' },
            { value: 'barcode', label: 'Barcode', short: 'Barcode' },
            { value: 'binary', label: 'Image/File', short: 'File' }
        ],
        'data-odk-input-type': [
            { value: 'type_in', label: 'Text Input', short: 'Input' },
            { value: 'select_one', label: 'Single Choice', short: 'Select One' },
            { value: 'select_multiple', label: 'Multiple Choice', short: 'Select Multi' }
        ],
        'data-odk-select-one': [
            { value: 'custom', label: '+ Custom...', short: 'Custom', isCustomTrigger: true }
        ],
        'data-odk-select-multiple': [
            { value: 'custom', label: '+ Custom...', short: 'Custom', isCustomTrigger: true }
        ]
    },

    // Labels (for i18n)
    labels: {
        save: 'Save',
        pleaseSelect: 'Please select...',
        yes: 'Yes',
        no: 'No',
        code: 'Code',
        title: 'Title',
        hint: 'Hint',
        dataType: 'Data Type',
        inputType: 'Input Type',
        selectOne: 'Options',
        selectMultiple: 'Options',
        required: 'Required',
        readonly: 'Read Only',
        delete: 'Delete',
        cancel: 'Cancel',
        apply: 'Apply',
        confirmDelete: 'Are you sure you want to delete this element?',
        cannotUndo: 'This action cannot be undone.',
        // Options dialog
        customOptions: 'Custom Options',
        optionSetName: 'Option Set Name',
        optionSetNamePlaceholder: 'e.g., Colors, Sizes, Status...',
        optionLabel: 'Label',
        optionValue: 'Value',
        addOption: 'Add Option'
    },

    // Callbacks
    onSave: null,
    onChange: null,
    onInit: null,

    // Debug mode
    debug: false
};

export default class OdkFormBuilder {
    #config;
    #xform;
    #ui;
    #events;
    #initialized;

    /**
     * Create a new form builder instance
     * @param {Object} config - Configuration options
     */
    constructor(config = {}) {
        this.#config = { ...DEFAULT_CONFIG, ...config };
        this.#initialized = false;

        // Merge nested objects
        if (config.levelNames) {
            this.#config.levelNames = { ...DEFAULT_CONFIG.levelNames, ...config.levelNames };
        }
        if (config.metadata) {
            this.#config.metadata = { ...DEFAULT_CONFIG.metadata, ...config.metadata };

            // Ensure "Custom..." option is always at the end of select arrays
            const customOption = { value: 'custom', label: '+ Custom...', short: 'Custom', isCustomTrigger: true };

            // For select-one: prepend user options, append custom
            if (config.metadata['data-odk-select-one']) {
                const userOptions = config.metadata['data-odk-select-one'].filter(o => o.value !== 'custom');
                this.#config.metadata['data-odk-select-one'] = [...userOptions, customOption];
            }

            // For select-multiple: prepend user options, append custom
            if (config.metadata['data-odk-select-multiple']) {
                const userOptions = config.metadata['data-odk-select-multiple'].filter(o => o.value !== 'custom');
                this.#config.metadata['data-odk-select-multiple'] = [...userOptions, customOption];
            }
        }
        if (config.labels) {
            this.#config.labels = { ...DEFAULT_CONFIG.labels, ...config.labels };
        }
    }

    /**
     * Initialize the form builder
     * @returns {OdkFormBuilder} The builder instance
     */
    init() {
        if (this.#initialized) {
            console.warn('[OdkFormBuilder] Already initialized');
            return this;
        }

        // Inject styles
        injectStyles();

        // Initialize XForm handler
        this.#xform = new OdkXformHandler({
            debug: this.#config.debug,
            odkXformString: this.#config.xml,
            id: this.#config.id,
            version: this.#config.version,
            title: this.#config.title,
            levels: this.#config.levels
        });

        // Initialize UI renderer
        this.#ui = new UIRenderer({
            formTitle: this.#config.title,
            levels: this.#config.levels,
            levelNames: this.#config.levelNames,
            questionName: this.#config.questionName,
            labels: this.#config.labels,
            metadata: this.#config.metadata
        });

        // Render the UI
        this.#ui.init(this.#config.container);

        // Initialize event manager
        this.#events = new EventManager(
            this,
            this.#ui,
            this.#xform,
            this.#config
        );
        this.#events.init();

        // Load existing form if XML provided
        if (this.#config.xml) {
            this.#loadExistingForm();
        }

        this.#initialized = true;

        // Call onInit callback
        if (typeof this.#config.onInit === 'function') {
            this.#config.onInit(this);
        }

        if (this.#config.debug) {
            console.log('[OdkFormBuilder] Initialized', this.#config);
        }

        return this;
    }

    /**
     * Get the current XML string
     * @param {boolean} escape - Whether to escape the string
     * @returns {string} The XForm XML
     */
    getXml(escape = false) {
        return this.#xform.getXFormString(escape);
    }

    /**
     * Get the XForm DOM object
     * @returns {Document} The XML DOM
     */
    getXFormDom() {
        return this.#xform.getXFormDom();
    }

    /**
     * Set form metadata
     * @param {Object} metadata - Metadata to set (id, version, title)
     */
    setMetadata(metadata) {
        if (metadata.id) this.#xform.id = metadata.id;
        if (metadata.version) this.#xform.version = metadata.version;
        if (metadata.title) this.#xform.title = metadata.title;
    }

    /**
     * Get form metadata
     * @returns {Object} Form metadata
     */
    getMetadata() {
        return {
            id: this.#xform.getId(),
            version: this.#xform.getVersion(),
            title: this.#xform.getTitle()
        };
    }

    /**
     * Add a custom option set to the metadata
     * @param {string} type - 'select_one' or 'select_multiple'
     * @param {Object} optionSet - { title, options: [{label, value}] }
     * @returns {string} The value/id of the new option set
     */
    addCustomOptionSet(type, optionSet) {
        const metadataKey = type === 'select_one'
            ? 'data-odk-select-one'
            : 'data-odk-select-multiple';

        const metadata = this.#config.metadata[metadataKey];
        if (!metadata) return null;

        // Generate a unique value for this option set
        const existingValues = metadata.map(o => o.value).filter(v => v !== 'custom');
        const maxValue = existingValues.reduce((max, v) => {
            const num = parseInt(v, 10);
            return isNaN(num) ? max : Math.max(max, num);
        }, -1);
        const newValue = String(maxValue + 1);

        // Create the items string (comma-separated values)
        const items = optionSet.options.map(o => o.value).join(',');

        // Create new option set entry
        const newOptionSet = {
            value: newValue,
            label: optionSet.title,
            short: optionSet.title,
            items: items,
            customOptions: optionSet.options // Store full options for label/value pairs
        };

        // Insert before the "custom" option (which should be last)
        const customIndex = metadata.findIndex(o => o.value === 'custom');
        if (customIndex > -1) {
            metadata.splice(customIndex, 0, newOptionSet);
        } else {
            metadata.push(newOptionSet);
        }

        if (this.#config.debug) {
            console.log('[OdkFormBuilder] Added custom option set:', newOptionSet);
        }

        return newValue;
    }

    /**
     * Get the config (for internal use by EventManager)
     * @returns {Object}
     */
    getConfig() {
        return this.#config;
    }

    /**
     * Destroy the form builder and clean up
     */
    destroy() {
        if (this.#events) {
            this.#events.destroy();
        }

        // Remove styles
        removeStyles();

        // Clear container
        const container = typeof this.#config.container === 'string'
            ? document.querySelector(this.#config.container)
            : this.#config.container;

        if (container) {
            container.innerHTML = '';
        }

        this.#initialized = false;

        if (this.#config.debug) {
            console.log('[OdkFormBuilder] Destroyed');
        }
    }

    /**
     * Get the XForm handler instance
     * @returns {OdkXformHandler}
     */
    getXformHandler() {
        return this.#xform;
    }

    /**
     * Get the UI renderer instance
     * @returns {UIRenderer}
     */
    getUIRenderer() {
        return this.#ui;
    }

    // =========================================================================
    // Private Methods
    // =========================================================================

    #loadExistingForm() {
        const xformDom = this.#xform.getXFormDom();
        if (!xformDom) return;

        const body = xformDom.querySelector('h\\:body, body');
        if (!body) return;

        const model = xformDom.querySelector('h\\:head model, head model');
        const levelWords = ['one', 'two', 'three', 'four'];

        // Process level 1 groups
        const levelOneGroups = body.querySelectorAll(':scope > group[id^="level_one"], :scope > group[id^="g_level_one"]');

        if (levelOneGroups.length === 0) {
            // No levels - check for questions directly in body
            this.#loadQuestions(body, null);
            return;
        }

        levelOneGroups.forEach(group => {
            this.#loadLevel(group, 1, null, model);
        });
    }

    #loadLevel(groupElement, level, parentElement, model) {
        const levelWords = ['one', 'two', 'three', 'four'];
        const levelWord = levelWords[level - 1];

        // Extract ID (remove g_ prefix if present)
        let id = groupElement.getAttribute('id') || '';
        if (id.startsWith('g_')) {
            id = id.substring(2);
        }

        // Get label data
        const label = groupElement.querySelector(':scope > label');
        const code = label?.getAttribute('data-odk-code') || '';
        const title = label?.getAttribute('data-odk-title') || '';

        // Create the UI element
        const element = this.#ui.createLevel({
            level,
            parentElement: parentElement || this.#ui.getCanvas(),
            rebuild: { id, code, title }
        });

        // Bind events
        this.#events.bindElementEvents(element);

        // Process nested levels
        const nextLevel = level + 1;
        if (nextLevel <= this.#config.levels) {
            const nextLevelWord = levelWords[nextLevel - 1];
            const nestedGroups = groupElement.querySelectorAll(`:scope > group[id^="level_${nextLevelWord}"], :scope > group[id^="g_level_${nextLevelWord}"]`);
            nestedGroups.forEach(nestedGroup => {
                this.#loadLevel(nestedGroup, nextLevel, element, model);
            });
        }

        // Process questions at this level
        this.#loadQuestions(groupElement, element, model);
    }

    #loadQuestions(container, parentElement, model) {
        const inputTypes = {
            'input': 'type_in',
            'select1': 'select_one',
            'select': 'select_multiple'
        };

        // Find all questions (input, select1, select)
        const questions = container.querySelectorAll(':scope > input[id^="q_"], :scope > input[id^="question_"], :scope > select1[id^="q_"], :scope > select1[id^="question_"], :scope > select[id^="q_"], :scope > select[id^="question_"]');

        questions.forEach(question => {
            // Extract ID (remove q_ prefix if present)
            let id = question.getAttribute('id') || '';
            if (id.startsWith('q_')) {
                id = id.substring(2);
            }

            // Get label data
            const label = question.querySelector('label');
            const code = label?.getAttribute('data-odk-code') || '';
            const title = label?.getAttribute('data-odk-title') || '';
            const hint = question.querySelector('hint')?.textContent || '';

            // Get bind data
            const bind = model?.querySelector(`bind[id="b_${id}"]`);
            const dataType = bind?.getAttribute('type') || 'string';
            const required = bind?.getAttribute('required')?.replace('()', '') || 'false';
            const readonly = bind?.getAttribute('readonly')?.replace('()', '') || 'false';
            const optionIndex = bind?.getAttribute('option') || '';

            // Determine input type
            const tagName = question.tagName.toLowerCase();
            const inputType = inputTypes[tagName] || 'type_in';

            // Create the UI element
            const element = this.#ui.createQuestion({
                parentElement: parentElement || this.#ui.getCanvas(),
                rebuild: {
                    id,
                    code,
                    title,
                    hint,
                    dataType,
                    inputType,
                    required,
                    readonly,
                    selectOne: inputType === 'select_one' ? optionIndex : '',
                    selectMultiple: inputType === 'select_multiple' ? optionIndex : ''
                }
            });

            // Bind events
            this.#events.bindElementEvents(element);
        });
    }
}

// Also export individual components for advanced use
export { OdkXformHandler, UIRenderer, EventManager };
