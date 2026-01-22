/**
 * ODK XForm Handler
 * Manages XForm XML DOM manipulation for ODK form building
 */

const DEFAULT_OPTIONS = {
    debug: false,
    odkXformString: null,
    id: null,
    version: null,
    title: null,
    levels: 0,
};

const DEFAULT_XML_TEMPLATE =
    '<?xml version="1.0"?>' +
    '<h:html xmlns="http://www.w3.org/2002/xforms" xmlns:ev="http://www.w3.org/2001/xml-events" ' +
            'xmlns:h="http://www.w3.org/1999/xhtml" xmlns:jr="http://openrosa.org/javarosa" ' +
            'xmlns:odk="http://www.opendatakit.org/xforms" xmlns:orx="http://openrosa.org/xforms" ' +
            'xmlns:xsd="http://www.w3.org/2001/XMLSchema">' +
        '<h:head>' +
            '<h:title value="noVal">noTitle</h:title>' +
            '<model odk:xforms-version="1.0.0">' +
                '<instance data-odk-instance="primary">' +
                    '<data id="noID" version="noVer">' +
                        '<start/>' +
                        '<end/>' +
                        '<today/>' +
                        '<username/>' +
                        '<meta>' +
                            '<instanceID/>' +
                        '</meta>' +
                    '</data>' +
                '</instance>' +
                '<bind nodeset="/data/meta/instanceID" type="string" readonly="true()" calculate="concat(\'uuid:\', uuid())"/>' +
                '<bind jr:preload="timestamp" jr:preloadParams="start" nodeset="/data/start" type="dateTime"/>' +
                '<bind jr:preload="timestamp" jr:preloadParams="end" nodeset="/data/end" type="dateTime"/>' +
                '<bind jr:preload="date" jr:preloadParams="today" nodeset="/data/today" type="date"/>' +
                '<bind jr:preload="property" jr:preloadParams="username" nodeset="/data/username" type="string"/>' +
            '</model>' +
        '</h:head>' +
        '<h:body>' +
        '</h:body>' +
    '</h:html>';

export default class OdkXformHandler {
    // Private fields
    #debug;
    #odkXformString;
    #odkXformObject;
    #parser;
    #serializer;
    #id;
    #version;
    #title;
    #levels;
    #counter;
    #nodeRelocation;

    constructor(options = {}) {
        const mergedOptions = { ...DEFAULT_OPTIONS, ...options };
        this.#debug = mergedOptions.debug;
        this.#counter = 1;
        this.#nodeRelocation = null;

        // Initialize parser and serializer
        this.#parser = new DOMParser();
        this.#serializer = new XMLSerializer();

        // Set XML string (uses default template if not provided)
        this.odkXformString = mergedOptions.odkXformString;

        // Parse XML to DOM
        this.#odkXformObject = this.#parser.parseFromString(this.#odkXformString, "text/xml");

        // Set metadata
        if (mergedOptions.id) this.id = mergedOptions.id;
        if (mergedOptions.version) this.version = mergedOptions.version;
        if (mergedOptions.title) this.title = mergedOptions.title;
        if (mergedOptions.levels !== undefined) this.levels = mergedOptions.levels;

        if (this.#debug) {
            console.log('[OdkXformHandler] Initialized with options:', mergedOptions);
            console.log('[OdkXformHandler] XForm DOM:', this.#odkXformObject);
        }
    }

    // =========================================================================
    // Setters
    // =========================================================================

    set id(value) {
        if (value == null) return;
        if (this.#odkXformObject) {
            const dataEl = this.#odkXformObject.querySelector('h\\:head model > instance > data, head model > instance > data');
            if (dataEl) {
                dataEl.setAttribute('id', value);
                this.#id = dataEl.getAttribute('id');
            }
        }
        if (this.#debug) console.log('[OdkXformHandler] Set id:', this.#id);
    }

    set version(value) {
        if (value == null) return;
        if (this.#odkXformObject) {
            const dataEl = this.#odkXformObject.querySelector('h\\:head model > instance > data, head model > instance > data');
            if (dataEl) {
                dataEl.setAttribute('version', value);
                this.#version = dataEl.getAttribute('version');
            }
        }
        if (this.#debug) console.log('[OdkXformHandler] Set version:', this.#version);
    }

    set title(value) {
        if (value != null) {
            this.setTitle(value);
        }
    }

    set levels(value) {
        if (value == null || isNaN(value)) return;

        switch (parseInt(value)) {
            case 1: this.#levels = { one: {} }; break;
            case 2: this.#levels = { one: {}, two: {} }; break;
            case 3: this.#levels = { one: {}, two: {}, three: {} }; break;
            case 4: this.#levels = { one: {}, two: {}, three: {}, four: {} }; break;
            default: this.#levels = {}; break;
        }
        if (this.#debug) console.log('[OdkXformHandler] Set levels:', this.#levels);
    }

    set odkXformString(value) {
        if (value && value.length > 0) {
            this.#odkXformString = value;
        } else {
            this.#odkXformString = DEFAULT_XML_TEMPLATE;
        }
        // Remove newlines
        this.#odkXformString = this.#odkXformString.replace(/(\r\n|\n|\r)/gm, '');

        if (this.#debug) console.log('[OdkXformHandler] Set odkXformString');
    }

    set debug(value) {
        if (typeof value === 'string') {
            value = (value.toLowerCase() === 'true');
        }
        if (typeof value === 'boolean') {
            this.#debug = value;
        }
    }

    // =========================================================================
    // Getters
    // =========================================================================

    getId() {
        return this.#id;
    }

    getVersion() {
        return this.#version;
    }

    getTitle() {
        return this.#title;
    }

    getXFormDom() {
        return this.#odkXformObject;
    }

    getXFormString(escape = false) {
        let xmlString = this.#serializer.serializeToString(this.#odkXformObject);

        // Clean up namespace issues
        xmlString = xmlString.replaceAll('bind xmlns=""', 'bind');
        xmlString = xmlString.replaceAll('group xmlns=""', 'group');
        xmlString = xmlString.replaceAll('input xmlns=""', 'input');
        xmlString = xmlString.replaceAll('select1 xmlns=""', 'select1');
        xmlString = xmlString.replaceAll('select xmlns=""', 'select');
        xmlString = xmlString.replaceAll(' xmlns="">', '>');
        xmlString = xmlString.replaceAll(' xmlns=""/>', '/>');

        if (escape) {
            xmlString = JSON.stringify(xmlString);
        }

        return xmlString.replace(/(\r\n|\n|\r)/gm, '');
    }

    getCounter() {
        return this.#counter;
    }

    // =========================================================================
    // Public Methods
    // =========================================================================

    /**
     * Update handler options
     * @param {Object} options - Options to update
     */
    update(options) {
        if (this.#debug) console.log('[OdkXformHandler] Update:', options);
        Object.entries(options).forEach(([key, value]) => {
            this[key] = value;
        });
    }

    /**
     * Set the form title
     * @param {string} title - New title
     */
    setTitle(title) {
        if (title != null && this.#odkXformObject) {
            const titleEl = this.#odkXformObject.querySelector('h\\:title, title');
            if (titleEl) {
                titleEl.textContent = title;
                this.#title = titleEl.textContent;
            }
        }
        if (this.#debug) console.log('[OdkXformHandler] Set title:', this.#title);
    }

    /**
     * Increment and return counter
     * @returns {number} New counter value
     */
    incrementCounter() {
        return ++this.#counter;
    }

    /**
     * Set counter to specific value (used when rebuilding)
     * @param {number} value - Counter value
     */
    setCounter(value) {
        if (value > this.#counter) {
            this.#counter = value;
        }
    }

    /**
     * Set node relocation parameters for drag-drop
     * @param {Object} params - Relocation parameters
     */
    setNodeRelocation(params) {
        this.#nodeRelocation = params;
    }

    /**
     * Add a group (level) to the form
     * @param {Object} params - Group parameters
     */
    addGroup(params) {
        if (!this.#areParamsAndXMLDocAvailable(params)) return null;

        const { id, label, parent_id, code, title, classes = '' } = params;

        let ref;
        const body = this.#odkXformObject.querySelector('h\\:body, body');
        const allBodyGroups = body.getElementsByTagName('group');
        const allData = this.#odkXformObject.querySelector('h\\:head model > instance > data, head model > instance > data');

        let parentBodyGroup;
        let parentDataGroup;

        // Determine parent
        if (parent_id && parent_id !== 'body') {
            parentBodyGroup = allBodyGroups[`g_${parent_id}`] || body.querySelector(`[id="g_${parent_id}"]`);
            if (parentBodyGroup) {
                ref = parentBodyGroup.getAttribute('ref');
            } else {
                ref = '/data';
                parentBodyGroup = body;
            }
        } else {
            parentBodyGroup = body;
            ref = '/data';
        }

        // Find parent data element
        const tags = ref.split('/');
        if (tags.length > 2) {
            parentDataGroup = allData.getElementsByTagName(tags[tags.length - 1])[0] || allData;
        } else {
            parentDataGroup = allData;
        }

        // Create data element
        const dataElement = this.#getXMLElementFromText(`<${id}></${id}>`, id);
        parentDataGroup.appendChild(dataElement);

        // Create body group
        const groupXml =
            `<group appearance="field-list ${classes}" ref="${ref}/${id}" id="g_${id}">` +
                `<label data-odk-code="${code || ''}" data-odk-title="${title || ''}">` +
                    `<span>${label || ''}</span>` +
                `</label>` +
            `</group>`;

        const groupElement = this.#getXMLElementFromText(groupXml, 'group');
        parentBodyGroup.appendChild(groupElement);

        if (this.#debug) {
            console.log('[OdkXformHandler] addGroup:', { params, ref, parentBodyGroup, groupElement });
        }

        return groupElement;
    }

    /**
     * Edit an existing group
     * @param {Object} params - Group parameters
     */
    editGroup(params) {
        if (!this.#areParamsAndXMLDocAvailable(params)) return null;

        const { groupId, code, title } = params;
        const body = this.#odkXformObject.querySelector('h\\:body, body');
        const bodyGroup = body.querySelector(`[id="g_${groupId}"]`);

        if (bodyGroup) {
            const label = bodyGroup.querySelector('label');
            if (label) {
                label.textContent = `${code || ''} ${title || ''}`.trim();
                label.setAttribute('data-odk-code', code || '');
                label.setAttribute('data-odk-title', title || '');
            }
        }

        if (this.#debug) console.log('[OdkXformHandler] editGroup:', params);
    }

    /**
     * Add a question to the form
     * @param {Object} params - Question parameters
     */
    addQuestion(params) {
        if (!this.#areParamsAndXMLDocAvailable(params)) return null;

        if (this.#debug) console.log('[OdkXformHandler] addQuestion params:', params);

        const { id, parent_id, label, hint, code, title, classes = '', dataType = 'string', required = 'true', relevant, readonly } = params;

        const head = this.#odkXformObject.querySelector('h\\:head, head');
        const model = head.querySelector('model');
        const data = model.querySelector('instance > data');
        const body = this.#odkXformObject.querySelector('h\\:body, body');

        const isParentIdAvailable = parent_id && parent_id !== 'body' && parent_id !== '';
        const allBodyGroups = body.getElementsByTagName('group');

        let parentBodyGroup;
        let parentDataGroup;
        let ref;

        if (isParentIdAvailable) {
            parentBodyGroup = allBodyGroups[parent_id] || body.querySelector(`[id="${parent_id}"]`);
            if (parentBodyGroup) {
                ref = parentBodyGroup.getAttribute('ref');
                const refParts = ref.split('/');
                parentDataGroup = data.getElementsByTagName(refParts[refParts.length - 1])[0] || data;
            } else {
                parentBodyGroup = body;
                parentDataGroup = data;
                ref = '/data';
            }
        } else {
            parentBodyGroup = body;
            parentDataGroup = data;
            ref = '/data';
        }

        // Create data element
        const dataElement = this.#getXMLElementFromText(`<${id}/>`, id);
        parentDataGroup.appendChild(dataElement);

        // Create bind element
        const bindXml = `<bind nodeset="${ref}/${id}" type="${dataType}" required="${required}()" id="b_${id}"/>`;
        const bindElement = this.#getXMLElementFromText(bindXml, 'bind');
        model.appendChild(bindElement);

        // Create input element
        const inputElement = this.#buildInput({
            id,
            label: label || `${code || ''} ${title || ''}`.trim(),
            hint: hint || '',
            ref,
            code: code || '',
            title: title || '',
            classes
        });
        parentBodyGroup.appendChild(inputElement);

        if (this.#debug) {
            console.log('[OdkXformHandler] addQuestion:', { ref, parentBodyGroup, inputElement, bindElement });
        }

        return inputElement;
    }

    /**
     * Edit an existing question
     * @param {Object} params - Question parameters
     */
    editQuestion(params) {
        if (!this.#areParamsAndXMLDocAvailable(params)) return null;
        if (this.#debug) console.log('[OdkXformHandler] editQuestion:', params);

        const { groupId, questionId, code, title, dataType, inputType, inputTypeOld, hint, options = [], optionIndex } = params;

        const inputTypes = {
            type_in: 'input',
            select_one: 'select1',
            select_multiple: 'select',
        };

        const body = this.#odkXformObject.querySelector('h\\:body, body');
        const head = this.#odkXformObject.querySelector('h\\:head, head');
        const model = head.querySelector('model');

        let parentBodyGroup = groupId ? body.querySelector(`[id="g_${groupId}"]`) : body;
        if (!parentBodyGroup) parentBodyGroup = body;

        const oldTagName = inputTypes[inputTypeOld] || 'input';
        let bodyQuestion = parentBodyGroup.querySelector(`${oldTagName}[id="q_${questionId}"]`);

        if (!bodyQuestion) {
            // Try finding in body directly
            bodyQuestion = body.querySelector(`${oldTagName}[id="q_${questionId}"]`);
        }

        if (!bodyQuestion) {
            console.warn('[OdkXformHandler] Question not found:', questionId);
            return null;
        }

        const headModelBind = model.querySelector(`bind[id="b_${questionId}"]`);
        const ref = bodyQuestion.getAttribute('ref').replace(`/${questionId}`, '');
        const labelText = `${code || ''} ${title || ''}`.trim();

        // Handle type conversion
        if (inputType && inputType !== inputTypeOld) {
            const newTagName = inputTypes[inputType];
            let newElement;

            if (inputType.includes('select_')) {
                newElement = this.#buildSelect({
                    tag: newTagName,
                    id: questionId,
                    label: labelText,
                    hint: hint || '',
                    ref,
                    code: code || '',
                    title: title || '',
                    classes: bodyQuestion.getAttribute('class') || ''
                });
            } else {
                newElement = this.#buildInput({
                    id: questionId,
                    label: labelText,
                    hint: hint || '',
                    ref,
                    code: code || '',
                    title: title || '',
                    classes: bodyQuestion.getAttribute('class') || ''
                });
            }

            bodyQuestion.parentNode.insertBefore(newElement, bodyQuestion);
            bodyQuestion.remove();
            bodyQuestion = newElement;

            if (headModelBind && optionIndex !== undefined) {
                headModelBind.setAttribute('option', optionIndex);
            }
        } else if (inputType && inputType.includes('select_')) {
            // Update select options
            const items = Array.from(bodyQuestion.getElementsByTagName('item'));
            items.forEach(item => item.remove());

            if (options && options.length > 0) {
                options.forEach((data, index) => {
                    const item = this.#getXMLElementFromText(
                        `<item id="i_${index}"><label>${data.label}</label><value>${data.value}</value></item>`,
                        'item'
                    );
                    bodyQuestion.appendChild(item);
                });
            }

            if (headModelBind && optionIndex !== undefined) {
                headModelBind.setAttribute('option', optionIndex);
            }
        }

        // Update label and hint
        const labelEl = bodyQuestion.querySelector('label');
        if (labelEl) {
            labelEl.textContent = labelText;
            labelEl.setAttribute('data-odk-code', code || '');
            labelEl.setAttribute('data-odk-title', title || '');
        }

        const hintEl = bodyQuestion.querySelector('hint');
        if (hintEl) {
            hintEl.textContent = hint || '';
        }

        // Update bind type
        if (headModelBind && dataType) {
            headModelBind.setAttribute('type', dataType);
        }
    }

    /**
     * Delete a node from the form
     * @param {Object} params - Delete parameters
     */
    deleteNode(params) {
        if (!this.#areParamsAndXMLDocAvailable(params)) return null;

        const { elementId, element } = params;
        if (this.#debug) console.log('[OdkXformHandler] deleteNode:', params);

        const body = this.#odkXformObject.querySelector('h\\:body, body');
        const head = this.#odkXformObject.querySelector('h\\:head, head');
        const data = head.querySelector('model > instance > data');
        const model = head.querySelector('model');

        // Find and remove body element
        const bodyElement = body.querySelector(`[id="${element}_${elementId}"]`);
        if (bodyElement) {
            bodyElement.remove();
        }

        // Find and remove data element
        const dataElement = data.getElementsByTagName(elementId)[0];
        if (dataElement) {
            dataElement.remove();
        }

        // Find and remove bind element(s)
        const binds = model.querySelectorAll(`[nodeset*="/${elementId}"]`);
        binds.forEach(bind => bind.remove());
    }

    /**
     * Relocate a node (after drag-drop)
     */
    relocateNode() {
        if (!this.#nodeRelocation) return;

        const { toMoveNodeId, closestNodeId, containerId } = this.#nodeRelocation;

        if (this.#debug) console.log('[OdkXformHandler] relocateNode:', this.#nodeRelocation);

        const body = this.#odkXformObject.querySelector('h\\:body, body');
        const head = this.#odkXformObject.querySelector('h\\:head, head');
        const model = head.querySelector('model');
        const data = model.querySelector('instance > data');

        const toMoveNodeBody = body.querySelector(`[id*="${toMoveNodeId}"]`);
        const containerNodeBody = body.querySelector(`[id*="${containerId}"]`);
        const toMoveNodeData = data.getElementsByTagName(toMoveNodeId)[0];
        const containerNodeData = data.getElementsByTagName(containerId)[0];
        const toMoveNodeBind = model.querySelector(`[id*="${toMoveNodeId}"]`);

        if (!toMoveNodeBody || !containerNodeBody) {
            this.#nodeRelocation = null;
            return;
        }

        if (closestNodeId === undefined) {
            // Moving to end of container
            if (containerNodeData && toMoveNodeData) {
                containerNodeData.appendChild(toMoveNodeData);
            }

            const lastNodeBindOnLevel = Array.from(model.querySelectorAll(`[nodeset*="${containerId}"]`)).pop();

            // Update ref paths
            this.#updateNodePaths(toMoveNodeBody, toMoveNodeBind, containerId);

            containerNodeBody.appendChild(toMoveNodeBody);

            if (toMoveNodeBind) {
                if (lastNodeBindOnLevel && lastNodeBindOnLevel.nextSibling) {
                    model.insertBefore(toMoveNodeBind, lastNodeBindOnLevel.nextSibling);
                } else {
                    model.appendChild(toMoveNodeBind);
                }
            }
        } else {
            // Moving before another element
            const closestNodeBody = body.querySelector(`[id*="${closestNodeId}"]`);
            const closestNodeData = data.getElementsByTagName(closestNodeId)[0];
            const closestNodeBind = model.querySelector(`[id*="${closestNodeId}"]`);

            if (containerNodeData && toMoveNodeData && closestNodeData) {
                containerNodeData.insertBefore(toMoveNodeData, closestNodeData);
            }

            const currentNodeset = toMoveNodeBind ? toMoveNodeBind.getAttribute('nodeset') : '';

            if (!currentNodeset.includes(containerId)) {
                this.#updateNodePaths(toMoveNodeBody, toMoveNodeBind, containerId);
            }

            if (closestNodeBody) {
                containerNodeBody.insertBefore(toMoveNodeBody, closestNodeBody);
            }

            if (toMoveNodeBind && closestNodeBind) {
                model.insertBefore(toMoveNodeBind, closestNodeBind);
            }
        }

        if (this.#debug) console.log('[OdkXformHandler] Relocated:', this.getXFormString());
        this.#nodeRelocation = null;
    }

    // =========================================================================
    // Private Methods
    // =========================================================================

    #areParamsAndXMLDocAvailable(params) {
        if (params == null) return false;
        return this.#odkXformObject != null && typeof this.#odkXformObject === 'object';
    }

    #getXMLElementFromText(textElement, tag) {
        const doc = this.#parser.parseFromString(textElement, 'text/xml');
        return doc.getElementsByTagName(tag)[0];
    }

    #buildInput(params) {
        const { id, label, hint, ref, code, title, classes } = params;
        const inputXml =
            `<input ref="${ref}/${id}" id="q_${id}" class="${classes || ''}">` +
                `<label data-odk-code="${code || ''}" data-odk-title="${title || ''}">${label || ''}</label>` +
                `<hint>${hint || ''}</hint>` +
            `</input>`;
        return this.#getXMLElementFromText(inputXml, 'input');
    }

    #buildSelect(params) {
        const { tag, id, label, hint, ref, code, title, classes } = params;
        const selectXml =
            `<${tag} ref="${ref}/${id}" id="q_${id}" class="${classes || ''}">` +
                `<label data-odk-code="${code || ''}" data-odk-title="${title || ''}">${label || ''}</label>` +
                `<hint>${hint || ''}</hint>` +
            `</${tag}>`;
        return this.#getXMLElementFromText(selectXml, tag);
    }

    #updateNodePaths(bodyNode, bindNode, newContainerId) {
        if (!bodyNode) return;

        const currentRef = bodyNode.getAttribute('ref');
        if (!currentRef) return;

        // Extract level pattern (e.g., "level_one_1")
        const levelMatch = newContainerId.match(/level_\w+_\d+/);
        if (!levelMatch) return;

        const levelPrefix = levelMatch[0].split('_').slice(0, 2).join('_');

        // Find old container in path
        const refParts = currentRef.split('/');
        let oldContainerIndex = -1;

        for (let i = 0; i < refParts.length; i++) {
            if (refParts[i].startsWith(levelPrefix)) {
                oldContainerIndex = i;
                break;
            }
        }

        if (oldContainerIndex !== -1) {
            const oldContainer = refParts[oldContainerIndex];
            const newRef = currentRef.replace(oldContainer, newContainerId);
            bodyNode.setAttribute('ref', newRef);

            if (bindNode) {
                const nodeset = bindNode.getAttribute('nodeset');
                if (nodeset) {
                    bindNode.setAttribute('nodeset', nodeset.replace(oldContainer, newContainerId));
                }
            }
        }
    }
}
