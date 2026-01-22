/**
 * ODK Form Builder - Event Manager
 * Handles all event binding and delegation
 */

export default class EventManager {
    #builder;
    #ui;
    #xform;
    #config;
    #boundHandlers;
    #sourceContainer;

    constructor(builder, ui, xform, config) {
        this.#builder = builder;
        this.#ui = ui;
        this.#xform = xform;
        this.#config = config;
        this.#boundHandlers = new Map();
        this.#sourceContainer = null;
    }

    /**
     * Initialize all event listeners
     */
    init() {
        this.#bindToolboxEvents();
        this.#bindCanvasEvents();
        this.#bindPanelEvents();
        this.#bindHeaderEvents();
    }

    /**
     * Bind events for an element (level or question)
     * @param {HTMLElement} element - Element to bind events to
     */
    bindElementEvents(element) {
        // Click to select
        element.addEventListener('click', (e) => {
            e.stopPropagation();
            this.#ui.selectElement(element);
        });

        // Close button
        const closeBtn = element.querySelector('.odk-fb-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.#handleDelete(element);
            });
        }

        // Toggle collapse (for levels)
        const toggle = element.querySelector('.odk-fb-toggle');
        if (toggle) {
            toggle.addEventListener('click', (e) => {
                e.stopPropagation();
            });

            toggle.addEventListener('change', (e) => {
                // Update draggable state based on collapsed
                element.draggable = !e.target.checked;
            });
        }

        // Level content click (select parent level) and drag events
        const levelContent = element.querySelector('.odk-fb-level-content');
        if (levelContent) {
            levelContent.addEventListener('click', (e) => {
                if (e.target === levelContent) {
                    e.stopPropagation();
                    this.#ui.selectElement(element);
                }
            });

            // Bind drag events to level content (dropzone)
            levelContent.addEventListener('dragover', (e) => {
                this.#handleDragOver(e);
            });

            levelContent.addEventListener('dragleave', (e) => {
                this.#handleDragLeave(e);
            });

            levelContent.addEventListener('drop', (e) => {
                this.#handleDrop(e);
            });
        }

        // Drag events for questions
        if (element.classList.contains('odk-fb-question')) {
            element.addEventListener('dragstart', (e) => {
                element.classList.add('odk-fb-dragging');
                // Track source container
                this.#sourceContainer = element.parentElement;
            });

            element.addEventListener('dragend', (e) => {
                element.classList.remove('odk-fb-dragging');
                this.#xform.relocateNode();
                this.#ui.enableSaveButton();
                // Renumber source container if different from current
                this.#renumberSourceIfNeeded(element);
            });
        }

        // Drag events for levels (only draggable when collapsed)
        if (element.classList.contains('odk-fb-level')) {
            element.addEventListener('dragstart', (e) => {
                if (element.draggable) {
                    element.classList.add('odk-fb-dragging');
                    // Track source container
                    this.#sourceContainer = element.parentElement;
                }
            });

            element.addEventListener('dragend', (e) => {
                element.classList.remove('odk-fb-dragging');
                this.#xform.relocateNode();
                this.#ui.enableSaveButton();
                // Renumber source container if different from current
                this.#renumberSourceIfNeeded(element);
            });
        }
    }

    /**
     * Destroy all event listeners
     */
    destroy() {
        this.#boundHandlers.forEach((handler, element) => {
            if (element && handler) {
                element.removeEventListener(handler.type, handler.fn);
            }
        });
        this.#boundHandlers.clear();
    }

    // =========================================================================
    // Private Methods
    // =========================================================================

    #bindToolboxEvents() {
        const container = this.#ui.getContainer();

        // Add level buttons (now inside FAB menu)
        container.querySelectorAll('.odk-fb-btn-add-level').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const level = parseInt(btn.dataset.odkLevel);
                this.#handleAddLevel(level);
                this.#closeFab();
            });
        });

        // Add question button (now inside FAB menu)
        const questionBtn = container.querySelector('.odk-fb-btn-add-question');
        if (questionBtn) {
            questionBtn.addEventListener('click', () => {
                this.#handleAddQuestion();
                this.#closeFab();
            });
        }
    }

    #bindCanvasEvents() {
        const canvas = this.#ui.getCanvas();

        // Click to select canvas
        canvas.addEventListener('click', (e) => {
            if (e.target === canvas) {
                this.#ui.selectElement(canvas);
            }
        });

        // Dragover for dropzones
        canvas.addEventListener('dragover', (e) => {
            this.#handleDragOver(e);
        });

        canvas.addEventListener('dragleave', (e) => {
            this.#handleDragLeave(e);
        });

        canvas.addEventListener('drop', (e) => {
            this.#handleDrop(e);
        });
    }

    #bindPanelEvents() {
        const panel = this.#ui.getPanel();

        // Use event delegation for dynamic inputs
        panel.addEventListener('input', (e) => {
            if (e.target.classList.contains('odk-fb-input-text')) {
                this.#handleTextInput(e.target);
            }
        });

        panel.addEventListener('change', (e) => {
            if (e.target.classList.contains('odk-fb-input-select')) {
                this.#handleSelectChange(e.target);
            } else if (e.target.classList.contains('odk-fb-input-toggle')) {
                this.#handleToggleChange(e.target);
            }
        });

        panel.addEventListener('blur', (e) => {
            if (e.target.classList.contains('odk-fb-input-text')) {
                this.#handleTextBlur(e.target);
            }
        }, true);
    }

    #bindHeaderEvents() {
        const container = this.#ui.getContainer();

        // Save button
        const saveBtn = container.querySelector('.odk-fb-btn-save');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.#handleSave();
            });
        }

        // FAB trigger button
        const fabTrigger = container.querySelector('.odk-fb-fab-trigger');
        const fabContainer = container.querySelector('.odk-fb-fab-container');
        if (fabTrigger && fabContainer) {
            fabTrigger.addEventListener('click', (e) => {
                e.stopPropagation();
                fabContainer.classList.toggle('odk-fb-fab-open');
            });

            // Close FAB when clicking outside
            document.addEventListener('click', (e) => {
                if (!fabContainer.contains(e.target)) {
                    fabContainer.classList.remove('odk-fb-fab-open');
                }
            });
        }
    }

    #closeFab() {
        const container = this.#ui.getContainer();
        const fabContainer = container.querySelector('.odk-fb-fab-container');
        if (fabContainer) {
            fabContainer.classList.remove('odk-fb-fab-open');
        }
    }

    #handleAddLevel(level) {
        const container = this.#ui.getContainer();
        const selected = container.querySelector('.odk-fb-selected');

        // Find appropriate parent
        const levelWords = ['one', 'two', 'three', 'four'];
        const expectedParentLevel = level - 1;

        let parentElement = null;

        if (level === 1) {
            // Level 1 goes in canvas
            if (selected && selected.classList.contains('odk-fb-canvas')) {
                parentElement = selected;
            } else if (selected && selected.classList.contains('odk-fb-level-one')) {
                // If another level 1 is selected, add to canvas
                parentElement = this.#ui.getCanvas();
            } else {
                parentElement = this.#ui.getCanvas();
            }
        } else {
            // Other levels need a parent level
            const parentClass = `odk-fb-level-${levelWords[expectedParentLevel - 1]}`;

            if (selected && selected.classList.contains(parentClass)) {
                parentElement = selected;
            } else if (selected) {
                // Try to find closest valid parent
                parentElement = selected.closest(`.${parentClass}`);
            }

            if (!parentElement) {
                this.#showWarning(`Please select a ${this.#config.levelNames?.[`level_${levelWords[expectedParentLevel - 1]}`] || `Level ${expectedParentLevel}`} first.`);
                return;
            }
        }

        // Create the level
        const element = this.#ui.createLevel({
            level,
            parentElement
        });

        // Add to XForm
        const parentId = parentElement.classList.contains('odk-fb-canvas')
            ? null
            : parentElement.id;

        this.#xform.addGroup({
            id: element.id,
            label: element.querySelector('.odk-fb-level-title')?.textContent || '',
            parent_id: parentId,
            code: element.querySelector('.odk-fb-level-code')?.textContent || '',
            title: '',
            classes: ''
        });

        // Bind events
        this.bindElementEvents(element);

        // Select the new element
        this.#ui.selectElement(element);

        // Enable save
        this.#ui.enableSaveButton();
    }

    #handleAddQuestion() {
        const container = this.#ui.getContainer();
        const selected = container.querySelector('.odk-fb-selected');

        // Determine valid parent
        const levels = this.#config.levels || 0;
        let parentElement = null;

        if (levels === 0) {
            // Questions go directly in canvas
            parentElement = this.#ui.getCanvas();
        } else {
            // Questions go in the deepest level configured
            const levelWords = ['one', 'two', 'three', 'four'];
            const questionContainerClass = `odk-fb-level-${levelWords[levels - 1]}`;

            if (selected && selected.classList.contains(questionContainerClass)) {
                parentElement = selected;
            } else if (selected) {
                parentElement = selected.closest(`.${questionContainerClass}`);
            }

            if (!parentElement) {
                const levelName = this.#config.levelNames?.[`level_${levelWords[levels - 1]}`] || `Level ${levels}`;
                this.#showWarning(`Please select a ${levelName} first.`);
                return;
            }
        }

        // Create the question
        const element = this.#ui.createQuestion({ parentElement });

        // Get parent ID for XForm
        let parentId = null;
        if (!parentElement.classList.contains('odk-fb-canvas')) {
            parentId = `g_${parentElement.id}`;
        }

        // Add to XForm
        this.#xform.addQuestion({
            id: element.id,
            parent_id: parentId,
            label: '',
            hint: '',
            code: element.querySelector('.odk-fb-question-code')?.textContent || '',
            title: '',
            dataType: 'string',
            required: 'true',
            readonly: 'false'
        });

        // Bind events
        this.bindElementEvents(element);

        // Select the new element
        this.#ui.selectElement(element);

        // Enable save
        this.#ui.enableSaveButton();
    }

    async #handleDelete(element) {
        const elementType = element.classList.contains('odk-fb-question')
            ? (this.#config.questionName || 'Question')
            : this.#getElementLevelName(element);

        const childCount = this.#countChildren(element);
        let content = '';

        if (childCount.total > 0) {
            content = '<div style="margin-top: 10px;">';
            Object.entries(childCount.breakdown).forEach(([type, count]) => {
                if (count > 0) {
                    content += `<div><strong>${type}:</strong> ${count}</div>`;
                }
            });
            content += '</div>';
        }

        const confirmed = await this.#ui.showConfirmModal({
            title: `Delete ${elementType}`,
            message: `Are you sure you want to delete this ${elementType.toLowerCase()}?`,
            warning: 'This action cannot be undone.',
            content: content || undefined,
            confirmLabel: 'Delete',
            cancelLabel: 'Cancel'
        });

        if (confirmed) {
            const elementId = element.id;
            const elementPrefix = element.classList.contains('odk-fb-question') ? 'q' : 'g';

            // Save parent container before removing (for renumbering)
            const parentContainer = element.parentElement;

            // Delete from XForm
            this.#xform.deleteNode({
                elementId: elementId,
                element: elementPrefix
            });

            // Remove from DOM
            this.#ui.removeElement(element);

            // Renumber siblings in the parent container
            if (parentContainer) {
                this.#renumberSiblings(parentContainer);
            }

            // Clear panel
            this.#ui.clearPanel();

            // Select canvas
            this.#ui.selectElement(this.#ui.getCanvas());

            // Enable save
            this.#ui.enableSaveButton();
        }
    }

    #handleDragOver(e) {
        e.preventDefault();

        const dragging = document.querySelector('.odk-fb-dragging');
        if (!dragging) return;

        const dropzone = e.target.closest('.odk-fb-dropzone');
        if (!dropzone) return;

        // Check if valid dropzone for this element
        if (!this.#isValidDropzone(dragging, dropzone)) return;

        dropzone.classList.add('odk-fb-drag-over');

        // Find closest element after cursor
        const afterElement = this.#getDragAfterElement(dropzone, e.clientY);

        if (afterElement) {
            dropzone.insertBefore(dragging, afterElement);
        } else {
            dropzone.appendChild(dragging);
        }

        // Set relocation params
        const containerId = dropzone.closest('.odk-fb-level')?.id || 'body';
        const closestId = afterElement?.id;

        this.#xform.setNodeRelocation({
            toMoveNodeId: dragging.id,
            closestNodeId: closestId,
            containerId: containerId
        });
    }

    #handleDragLeave(e) {
        const dropzone = e.target.closest('.odk-fb-dropzone');
        if (dropzone) {
            dropzone.classList.remove('odk-fb-drag-over');
        }
    }

    #handleDrop(e) {
        e.preventDefault();
        const dropzone = e.target.closest('.odk-fb-dropzone');
        if (dropzone) {
            dropzone.classList.remove('odk-fb-drag-over');
            // Renumber all siblings in this container
            this.#renumberSiblings(dropzone);
        }
    }

    /**
     * Renumber all direct children in a container based on DOM order
     * @param {HTMLElement} container - The dropzone container
     */
    #renumberSiblings(container) {
        // Get all direct children (levels and questions)
        const children = container.querySelectorAll(':scope > .odk-fb-level, :scope > .odk-fb-question');

        children.forEach((element, index) => {
            const newIndex = index + 1;
            const codeEl = element.querySelector('.odk-fb-level-code, .odk-fb-question-code');

            if (codeEl) {
                codeEl.textContent = `[${newIndex}]`;
            }
        });

        if (this.#config.debug) {
            console.log(`[EventManager] Renumbered ${children.length} elements in container`);
        }
    }

    /**
     * Renumber the source container if element moved to a different container
     * @param {HTMLElement} element - The moved element
     */
    #renumberSourceIfNeeded(element) {
        const currentContainer = element.parentElement;

        // If source container exists and is different from current, renumber it
        if (this.#sourceContainer && this.#sourceContainer !== currentContainer) {
            this.#renumberSiblings(this.#sourceContainer);

            if (this.#config.debug) {
                console.log('[EventManager] Renumbered source container');
            }
        }

        // Clear the source container reference
        this.#sourceContainer = null;
    }

    #handleTextInput(input) {
        const selected = this.#ui.getContainer().querySelector('.odk-fb-selected');
        if (!selected) return;

        const elementData = selected.querySelector('.odk-fb-element-data');
        if (!elementData) return;

        const name = input.dataset.odkName;
        const attribute = input.dataset.odkAttribute;

        // Find the corresponding data field
        let dataField;
        if (attribute) {
            dataField = elementData.querySelector(`[data-odk-attribute="${attribute}"]`);
        } else {
            dataField = elementData.querySelector(`[data-odk-name="${name}"]`);
        }

        if (dataField) {
            dataField.textContent = input.value;
            if (attribute) {
                const attrName = attribute.replace('data-', '').replace(/-/g, '');
                // Convert to camelCase for dataset
                const camelCase = attribute.replace('data-', '').replace(/-([a-z])/g, g => g[1].toUpperCase());
                dataField.dataset[camelCase] = input.value;
            }
        }
    }

    #handleTextBlur(input) {
        this.#updateXForm();
        this.#ui.enableSaveButton();
    }

    #handleSelectChange(select) {
        const selected = this.#ui.getContainer().querySelector('.odk-fb-selected');
        if (!selected) return;

        const elementData = selected.querySelector('.odk-fb-element-data');
        if (!elementData) return;

        const attribute = select.dataset.odkAttribute;
        const value = select.value;

        // Find and update the data field
        if (attribute) {
            const dataField = elementData.querySelector(`[data-odk-attribute="${attribute}"]`);
            if (dataField) {
                const camelCase = attribute.replace('data-', '').replace(/-([a-z])/g, g => g[1].toUpperCase());

                // Store old value for input type changes
                if (attribute === 'data-odk-input-type') {
                    dataField.dataset.odkInputTypeOld = dataField.dataset.odkInputType;
                }

                dataField.dataset[camelCase] = value;

                // Handle visibility of select options based on input type
                if (attribute === 'data-odk-input-type') {
                    this.#handleInputTypeChange(elementData, value);
                }
            }
        }

        this.#updateXForm();
        this.#ui.enableSaveButton();

        // Refresh panel to show/hide fields
        if (attribute === 'data-odk-input-type') {
            this.#ui.populatePanel(selected);
        }
    }

    #handleToggleChange(toggle) {
        const selected = this.#ui.getContainer().querySelector('.odk-fb-selected');
        if (!selected) return;

        const elementData = selected.querySelector('.odk-fb-element-data');
        if (!elementData) return;

        const attribute = toggle.dataset.odkAttribute;

        if (attribute) {
            const dataField = elementData.querySelector(`[data-odk-attribute="${attribute}"]`);
            if (dataField) {
                const camelCase = attribute.replace('data-', '').replace(/-([a-z])/g, g => g[1].toUpperCase());
                dataField.dataset[camelCase] = toggle.checked.toString();
            }
        }

        this.#updateXForm();
        this.#ui.enableSaveButton();
    }

    #handleInputTypeChange(elementData, inputType) {
        const selectOneEl = elementData.querySelector('[data-odk-attribute="data-odk-select-one"]');
        const selectMultipleEl = elementData.querySelector('[data-odk-attribute="data-odk-select-multiple"]');

        if (inputType === 'select_one') {
            if (selectOneEl) selectOneEl.dataset.odkHidden = 'false';
            if (selectMultipleEl) selectMultipleEl.dataset.odkHidden = 'true';
        } else if (inputType === 'select_multiple') {
            if (selectOneEl) selectOneEl.dataset.odkHidden = 'true';
            if (selectMultipleEl) selectMultipleEl.dataset.odkHidden = 'false';
        } else {
            if (selectOneEl) selectOneEl.dataset.odkHidden = 'true';
            if (selectMultipleEl) selectMultipleEl.dataset.odkHidden = 'true';
        }
    }

    #handleSave() {
        const xml = this.#xform.getXFormString();

        // Call the onSave callback
        if (typeof this.#config.onSave === 'function') {
            this.#config.onSave(xml);
        }

        // Disable save button after saving
        this.#ui.disableSaveButton();
    }

    #updateXForm() {
        const selected = this.#ui.getContainer().querySelector('.odk-fb-selected');
        if (!selected || selected.classList.contains('odk-fb-canvas')) return;

        const elementData = selected.querySelector('.odk-fb-element-data');
        if (!elementData) return;

        const isQuestion = selected.classList.contains('odk-fb-question');

        if (isQuestion) {
            // Get parent group ID
            const parentLevel = selected.closest('.odk-fb-level');
            const groupId = parentLevel ? parentLevel.id : null;

            const params = {
                questionId: selected.id,
                groupId: groupId,
                code: elementData.querySelector('.odk-fb-question-code')?.textContent || '',
                title: elementData.querySelector('.odk-fb-question-title')?.textContent || '',
                hint: elementData.querySelector('[data-odk-attribute="data-odk-hint"]')?.dataset.odkHint || '',
                dataType: elementData.querySelector('[data-odk-attribute="data-odk-data-type"]')?.dataset.odkDataType || 'string',
                inputType: elementData.querySelector('[data-odk-attribute="data-odk-input-type"]')?.dataset.odkInputType || 'type_in',
                inputTypeOld: elementData.querySelector('[data-odk-attribute="data-odk-input-type"]')?.dataset.odkInputTypeOld || 'type_in',
            };

            // Add options if select type
            const metadata = this.#config.metadata || {};
            if (params.inputType === 'select_one') {
                const optionIndex = elementData.querySelector('[data-odk-attribute="data-odk-select-one"]')?.dataset.odkSelectOne;
                if (optionIndex && metadata['data-odk-select-one']) {
                    const optionSet = metadata['data-odk-select-one'][optionIndex];
                    if (optionSet && optionSet.items) {
                        params.options = this.#parseOptions(optionSet.items, metadata);
                        params.optionIndex = optionIndex;
                    }
                }
            } else if (params.inputType === 'select_multiple') {
                const optionIndex = elementData.querySelector('[data-odk-attribute="data-odk-select-multiple"]')?.dataset.odkSelectMultiple;
                if (optionIndex && metadata['data-odk-select-multiple']) {
                    const optionSet = metadata['data-odk-select-multiple'][optionIndex];
                    if (optionSet && optionSet.items) {
                        params.options = this.#parseOptions(optionSet.items, metadata);
                        params.optionIndex = optionIndex;
                    }
                }
            }

            this.#xform.editQuestion(params);
        } else {
            // Level/group
            const params = {
                groupId: selected.id,
                code: elementData.querySelector('.odk-fb-level-code')?.textContent || '',
                title: elementData.querySelector('.odk-fb-level-title')?.textContent || ''
            };

            this.#xform.editGroup(params);
        }
    }

    #parseOptions(itemsString, metadata) {
        // Items can be a comma-separated list of values
        // We need to look them up in metadata
        if (!itemsString) return [];

        const items = itemsString.split(',').map(s => s.trim());
        return items.map(item => ({
            label: item,
            value: item
        }));
    }

    #isValidDropzone(element, dropzone) {
        if (element.classList.contains('odk-fb-question')) {
            return dropzone.classList.contains('odk-fb-for-question');
        }

        // Validate level drops
        if (element.classList.contains('odk-fb-level-one')) {
            return dropzone.classList.contains('odk-fb-for-level-one');
        }
        if (element.classList.contains('odk-fb-level-two')) {
            return dropzone.classList.contains('odk-fb-for-level-two');
        }
        if (element.classList.contains('odk-fb-level-three')) {
            return dropzone.classList.contains('odk-fb-for-level-three');
        }
        if (element.classList.contains('odk-fb-level-four')) {
            return dropzone.classList.contains('odk-fb-for-level-four');
        }

        return false;
    }

    #getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.odk-fb-question:not(.odk-fb-dragging), .odk-fb-level:not(.odk-fb-dragging)')];

        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;

            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    #getElementLevelName(element) {
        const levelWords = ['one', 'two', 'three', 'four'];
        for (let i = 0; i < levelWords.length; i++) {
            if (element.classList.contains(`odk-fb-level-${levelWords[i]}`)) {
                return this.#config.levelNames?.[`level_${levelWords[i]}`] || `Level ${i + 1}`;
            }
        }
        return 'Element';
    }

    #countChildren(element) {
        const result = { total: 0, breakdown: {} };
        const levelWords = ['one', 'two', 'three', 'four'];

        // Count nested levels
        levelWords.forEach((word, index) => {
            const levelName = this.#config.levelNames?.[`level_${word}`] || `Level ${index + 1}`;
            const count = element.querySelectorAll(`.odk-fb-level-${word}`).length;
            if (count > 0) {
                result.breakdown[levelName] = count;
                result.total += count;
            }
        });

        // Count questions
        const questionName = this.#config.questionName || 'Question';
        const questionCount = element.querySelectorAll('.odk-fb-question').length;
        if (questionCount > 0) {
            result.breakdown[questionName] = questionCount;
            result.total += questionCount;
        }

        return result;
    }

    #showWarning(message) {
        // Simple alert for now - could be replaced with toast notification
        alert(message);
    }
}
