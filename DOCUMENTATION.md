# ODK Form Builder - Technical Documentation

> Reference documentation for building a standalone JavaScript form builder library.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture](#2-architecture)
3. [XForm Handler API Reference](#3-xform-handler-api-reference)
4. [XForm XML Structure](#4-xform-xml-structure)
5. [UI Components & Templates](#5-ui-components--templates)
6. [Event System](#6-event-system)
7. [Data Flow](#7-data-flow)
8. [Data Structures](#8-data-structures)
9. [Question Types & Configuration](#9-question-types--configuration)
10. [Backend Integration](#10-backend-integration)

---

## 1. Project Overview

### Purpose
A visual form builder for creating ODK (Open Data Kit) XForms - XML-based form definitions used for mobile data collection.

### Current Stack
| Layer | Technology |
|-------|------------|
| Frontend | Vanilla JavaScript (ES6 modules) |
| Legacy Backend | PHP (Slim Framework) |
| Legacy Templating | Twig |
| Legacy Database | MySQL (via Medoo ORM) |
| External API | ODK Central |

### File Structure
```
odk-form-builder/
├── src/                          # Standalone library (ES6 modules)
│   ├── index.js                  # Library entry point & exports
│   ├── OdkFormBuilder.js         # Main class, orchestrates components
│   ├── OdkXformHandler.js        # Core XForm XML DOM manipulation
│   ├── UIRenderer.js             # DOM rendering & element creation
│   ├── EventManager.js           # Event handling, drag-drop & renumbering
│   ├── templates.js              # HTML templates (layout, levels, questions)
│   └── styles.js                 # Injected CSS styles
├── legacyCode/                   # Legacy PHP/Twig integration files
│   ├── odk-xform-handler.js      # Legacy XForm handler
│   ├── script.js                 # Legacy entry point
│   ├── OdkController.php         # PHP backend controller
│   ├── custom_form_builder.twig  # Legacy builder UI template
│   ├── custom_form_details.twig  # Form metadata editor
│   ├── custom_forms.twig         # Form listing page
│   ├── custom_form_qr_code.twig  # QR code display
│   └── custom_form_delete_element.twig
├── demo.html                     # Standalone demo page
└── DOCUMENTATION.md              # This file
```

---

## 2. Architecture

### Component Diagram
```
┌─────────────────────────────────────────────────────────────────────┐
│                    OdkFormBuilder (main orchestrator)                  │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  - Initializes all components                                │   │
│  │  - Provides public API (getXml, setMetadata, destroy)        │   │
│  │  - Manages configuration and callbacks                       │   │
│  └─────────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
┌──────────────────┐ ┌──────────────┐ ┌──────────────────┐
│   UIRenderer     │ │ EventManager │ │ OdkXformHandler  │
│                  │ │              │ │                  │
│ - DOM rendering  │ │ - Click      │ │ - XML DOM        │
│ - Templates      │ │ - Drag/drop  │ │ - Add/edit/      │
│ - Element        │ │ - FAB toggle │ │   delete nodes   │
│   creation       │ │ - Renumber   │ │ - Serialization  │
│ - Panel          │ │ - Delete     │ │ - Relocation     │
│ - Sibling count  │ │ - Panel I/O  │ │                  │
└──────────────────┘ └──────────────┘ └──────────────────┘
```

### Initialization Flow
```javascript
// Standalone usage
import OdkFormBuilder from './src/index.js';

const builder = new OdkFormBuilder({
    container: '#builder-container',
    id: 'my_form',
    version: '1',
    title: 'My Form',
    levels: 2,
    levelNames: {
        level_one: 'Region',
        level_two: 'District'
    },
    onSave: (xml) => { /* handle save */ },
    debug: true
});

builder.init();
// Internally:
// 1. Injects CSS styles
// 2. Creates OdkXformHandler (parses existing XML or creates template)
// 3. Creates UIRenderer (renders layout, FAB, panel)
// 4. Creates EventManager (binds all events)
// 5. Loads existing form if xml config provided
// 6. Calls onInit callback
```

---

## 3. XForm Handler API Reference

### Constructor Options
```javascript
const DEFAULT_OPTIONS = {
    debug: false,           // Enable console logging
    odkXformString: null,   // Initial XML string (or null for new form)
    id: null,               // Form ID
    version: null,          // Form version
    title: null,            // Form title
    levels: 0,              // Hierarchy depth (0-4)
};

const handler = new OdkXformHandler(options);
```

### Private Properties
```javascript
#debug              // Debug mode flag
#odkXformString     // Raw XML string
#odkXformObject     // Parsed DOM Document
#parser             // DOMParser instance
#serializer         // XMLSerializer instance
#id                 // Form ID
#version            // Form version
#title              // Form title
#levels             // Level configuration object
#versions           // Version tracking
#counter            // Element counter
#nodeRelocation     // Relocation parameters for drag-drop
```

### Setters (Property Assignment)
```javascript
handler.id = 'form_123';           // Updates <data id="...">
handler.version = '2.0';           // Updates <data version="...">
handler.title = 'My Form';         // Updates <h:title>
handler.levels = 3;                // Sets { one: {}, two: {}, three: {} }
handler.odkXformString = '<xml>';  // Parses and sets XML
handler.debug = true;              // Enables debug logging
```

### Getters
```javascript
handler.getId()        // Returns form ID
handler.getVersion()   // Returns form version
handler.getTitle()     // Returns form title
handler.getXFormDom()  // Returns parsed XML DOM Document
handler.getXFormString(escape = false)  // Returns serialized XML string
```

### Methods

#### `update(options)`
Batch update multiple properties.
```javascript
handler.update({
    id: 'new_id',
    title: 'New Title',
    version: '2.0'
});
```

#### `setTitle(title)`
Sets the form title in `<h:title>`.
```javascript
handler.setTitle('Survey Form');
```

#### `addGroup(params)`
Adds a new group (level) to the form.
```javascript
handler.addGroup({
    id: 'level_one_1',          // Unique ID
    label: 'Region A',          // Display label
    parent_id: null,            // null for level 1, or parent group ID
    code: 'R1',                 // Short code
    title: 'Region',            // Title attribute
    classes: 'custom-class'     // CSS classes
});
```

**XML Generated:**
- Adds `<group>` to `<h:body>`
- Adds data element to `<instance><data>`

#### `editGroup(params)`
Modifies an existing group's label and attributes.
```javascript
handler.editGroup({
    groupId: 'level_one_1',
    code: 'R1-Updated',
    title: 'Updated Region'
});
```

#### `addQuestion(params)`
Adds a new question/input field.
```javascript
handler.addQuestion({
    id: 'question_1',           // Unique ID (becomes element name)
    parent_id: 'g_level_one_1', // Parent group ID (or null for body)
    label: 'What is your name?',
    hint: 'Enter full name',
    code: 'Q1',
    title: 'Name',
    classes: '',
    dataType: 'string',         // XSD type
    required: 'true',           // 'true' or 'false'
    relevant: '',               // XPath condition
    readonly: 'false'
});
```

**XML Generated:**
- Adds `<input>` to parent group in `<h:body>`
- Adds data element to `<instance><data>`
- Adds `<bind>` to `<model>`

#### `editQuestion(params)`
Modifies an existing question.
```javascript
handler.editQuestion({
    questionId: 'question_1',
    groupId: 'level_one_1',
    code: 'Q1',
    title: 'Updated Name',
    hint: 'Please enter your full legal name',
    dataType: 'string',
    inputType: 'type_in',           // 'type_in', 'select_one', 'select_multiple'
    inputTypeOld: 'type_in',        // Previous type (for conversion)
    options: [                       // For select types
        { label: 'Option 1', value: 'opt1' },
        { label: 'Option 2', value: 'opt2' }
    ],
    optionIndex: 0                   // Index in metadata
});
```

#### `deleteNode(params)`
Removes a group or question from the form.
```javascript
handler.deleteNode({
    elementId: 'question_1',    // ID without prefix
    element: 'q'                // 'q' for question, 'g' for group
});
```

**Removes:**
- Element from `<h:body>`
- Data element from `<instance><data>`
- Related `<bind>` elements from `<model>`

#### `setNodeRelocation(params)`
Prepares a node for relocation (used with drag-drop).
```javascript
handler.setNodeRelocation({
    toMoveNodeId: 'question_1',
    closestNodeId: 'question_2',    // undefined if moving to end
    containerId: 'level_one_1'
});
```

#### `relocateNode()`
Executes the prepared relocation.
```javascript
handler.relocateNode();
```

---

## 4. XForm XML Structure

### Default Template (Empty Form)
```xml
<?xml version="1.0"?>
<h:html xmlns="http://www.w3.org/2002/xforms"
        xmlns:ev="http://www.w3.org/2001/xml-events"
        xmlns:h="http://www.w3.org/1999/xhtml"
        xmlns:jr="http://openrosa.org/javarosa"
        xmlns:odk="http://www.opendatakit.org/xforms"
        xmlns:orx="http://openrosa.org/xforms"
        xmlns:xsd="http://www.w3.org/2001/XMLSchema">
    <h:head>
        <h:title value="noVal">Form Title</h:title>
        <model odk:xforms-version="1.0.0">
            <instance data-odk-instance="primary">
                <data id="form_id" version="1">
                    <start/>
                    <end/>
                    <today/>
                    <username/>
                    <meta>
                        <instanceID/>
                    </meta>
                </data>
            </instance>
            <!-- System binds -->
            <bind nodeset="/data/meta/instanceID" type="string" readonly="true()"
                  calculate="concat('uuid:', uuid())"/>
            <bind jr:preload="timestamp" jr:preloadParams="start"
                  nodeset="/data/start" type="dateTime"/>
            <bind jr:preload="timestamp" jr:preloadParams="end"
                  nodeset="/data/end" type="dateTime"/>
            <bind jr:preload="date" jr:preloadParams="today"
                  nodeset="/data/today" type="date"/>
            <bind jr:preload="property" jr:preloadParams="username"
                  nodeset="/data/username" type="string"/>
        </model>
    </h:head>
    <h:body>
        <!-- Form elements go here -->
    </h:body>
</h:html>
```

### Group Element
```xml
<!-- In <h:body> -->
<group appearance="field-list custom-class" ref="/data/level_one_1" id="g_level_one_1">
    <label data-odk-code="L1" data-odk-title="Region">
        <span>L1 Region</span>
    </label>
    <!-- Nested groups or questions -->
</group>

<!-- In <instance><data> -->
<level_one_1>
    <!-- Child elements -->
</level_one_1>
```

### Input Element
```xml
<!-- In <h:body> (inside a group or directly in body) -->
<input ref="/data/level_one_1/question_1" id="q_question_1" class="">
    <label data-odk-code="Q1" data-odk-title="Name">Q1 Name</label>
    <hint>Enter your name</hint>
</input>

<!-- In <instance><data> (inside parent element) -->
<question_1/>

<!-- In <model> -->
<bind nodeset="/data/level_one_1/question_1"
      type="string"
      required="true()"
      id="b_question_1"/>
```

### Select Elements
```xml
<!-- Single select (select1) -->
<select1 ref="/data/level_one_1/question_2" id="q_question_2" class="">
    <label data-odk-code="Q2" data-odk-title="Gender">Q2 Gender</label>
    <hint>Select one</hint>
    <item id="i_0"><label>Male</label><value>male</value></item>
    <item id="i_1"><label>Female</label><value>female</value></item>
</select1>

<!-- Multiple select (select) -->
<select ref="/data/level_one_1/question_3" id="q_question_3" class="">
    <label data-odk-code="Q3" data-odk-title="Hobbies">Q3 Hobbies</label>
    <hint>Select all that apply</hint>
    <item id="i_0"><label>Reading</label><value>reading</value></item>
    <item id="i_1"><label>Sports</label><value>sports</value></item>
</select>
```

### Bind Attributes
| Attribute | Description | Example |
|-----------|-------------|---------|
| `nodeset` | XPath to data element | `/data/question_1` |
| `type` | XSD data type | `string`, `integer`, `date` |
| `required` | Required validation | `true()` or `false()` |
| `readonly` | Read-only field | `true()` or `false()` |
| `relevant` | Conditional visibility | `../q1 = 'yes'` |
| `constraint` | Validation constraint | `. > 0 and . < 100` |
| `calculate` | Calculated value | `concat('ID:', ../id)` |
| `option` | Option set index | `0` (for selects) |

---

## 5. UI Components & Templates

### HTML Templates (in src/templates.js)

#### Main Layout (createBuilderLayout)
```html
<div class="odk-fb-container">
    <div class="odk-fb-header">
        <div class="odk-fb-header-title"><h2>Form Title</h2></div>
        <div class="odk-fb-header-actions">
            <!-- FAB (Floating Action Button) -->
            <div class="odk-fb-fab-container">
                <button class="odk-fb-fab-trigger odk-fb-btn odk-fb-btn-primary">Add</button>
                <div class="odk-fb-fab-menu">
                    <!-- Level buttons + Question button appear here -->
                    <button class="odk-fb-fab-item odk-fb-btn-add-level" data-odk-level="1">
                        <span class="odk-fb-fab-label">Region</span>
                        <span class="odk-fb-fab-icon">+</span>
                    </button>
                    <!-- ... more items ... -->
                </div>
            </div>
            <button class="odk-fb-btn odk-fb-btn-primary odk-fb-btn-save">Save</button>
        </div>
    </div>
    <div class="odk-fb-body">
        <div class="odk-fb-canvas-wrapper">
            <div class="odk-fb-canvas odk-fb-for-level-one odk-fb-dropzone"></div>
        </div>
        <div class="odk-fb-sidebar">
            <div class="odk-fb-panel">
                <div class="odk-fb-panel-header">Properties</div>
                <div class="odk-fb-panel-content"></div>
            </div>
        </div>
    </div>
</div>
```

#### Level Template (createLevelTemplate)
```html
<div class="odk-fb-level odk-fb-level-one" draggable="false">
    <span class="odk-fb-close-btn" data-odk-element="Region" title="Delete Region">×</span>
    <input type="checkbox" class="odk-fb-toggle" checked>
    <div class="odk-fb-level-header">
        <label class="odk-fb-toggle-label odk-fb-toggle-level-one"></label>
        <span class="odk-fb-element-data">
            <span class="odk-fb-level-code" data-odk-type="text" data-odk-name="code">[1]</span>
            <span class="odk-fb-level-title" data-odk-type="text" data-odk-name="title">
                [ Add Region ]
            </span>
        </span>
    </div>
    <div class="odk-fb-level-content odk-fb-for-level-two odk-fb-dropzone"></div>
</div>
```

#### Question Template (createQuestionTemplate)
```html
<div class="odk-fb-question" draggable="true">
    <span class="odk-fb-close-btn" data-odk-element="Question" title="Delete Question">×</span>
    <span class="odk-fb-element-data">
        <span class="odk-fb-question-code" data-odk-type="text" data-odk-name="Code">[1]</span>
        <span class="odk-fb-question-title" data-odk-type="text" data-odk-name="Title">
            [ Add Question ]
        </span>
        <!-- Hidden config fields (data-odk-* attributes) -->
        <span class="odk-fb-hidden" data-odk-type="text" data-odk-name="Hint"
              data-odk-attribute="data-odk-hint"></span>
        <span class="odk-fb-hidden" data-odk-type="select" data-odk-name="Data Type"
              data-odk-attribute="data-odk-data-type" data-odk-data-type="string"></span>
        <span class="odk-fb-hidden" data-odk-type="select" data-odk-name="Input Type"
              data-odk-attribute="data-odk-input-type" data-odk-input-type="type_in"></span>
        <span class="odk-fb-hidden" data-odk-type="select" data-odk-name="Select One"
              data-odk-attribute="data-odk-select-one" data-odk-hidden="true"></span>
        <span class="odk-fb-hidden" data-odk-type="select" data-odk-name="Select Multiple"
              data-odk-attribute="data-odk-select-multiple" data-odk-hidden="true"></span>
        <span class="odk-fb-hidden" data-odk-type="toggle" data-odk-name="Required"
              data-odk-attribute="data-odk-required" data-odk-required="true"></span>
        <span class="odk-fb-hidden" data-odk-type="toggle" data-odk-name="Read Only"
              data-odk-attribute="data-odk-readonly" data-odk-readonly="false"></span>
    </span>
</div>
```

### CSS Classes Reference

| Class | Purpose |
|-------|---------|
| `.odk-fb-container` | Root container, defines CSS variables |
| `.odk-fb-header` | Header bar with title and actions |
| `.odk-fb-fab-container` | FAB wrapper |
| `.odk-fb-fab-trigger` | FAB toggle button |
| `.odk-fb-fab-menu` | FAB dropdown with add buttons |
| `.odk-fb-fab-item` | Individual FAB menu item |
| `.odk-fb-fab-open` | Applied to fab-container when open |
| `.odk-fb-canvas` | Main building area (root dropzone) |
| `.odk-fb-level` | Level group container |
| `.odk-fb-level-one/two/three/four` | Specific level styling |
| `.odk-fb-level-header` | Level header (contains toggle label, code, title) |
| `.odk-fb-level-content` | Level content area (child dropzone) |
| `.odk-fb-question` | Question element container |
| `.odk-fb-close-btn` | Delete button (appears on hover) |
| `.odk-fb-toggle` | Collapse/expand checkbox (hidden, CSS-driven) |
| `.odk-fb-toggle-label` | Clickable chevron for toggle |
| `.odk-fb-element-data` | Data container for element |
| `.odk-fb-level-code` / `.odk-fb-question-code` | Code display `[N]` |
| `.odk-fb-level-title` / `.odk-fb-question-title` | Title display |
| `.odk-fb-dropzone` | Valid drop target for drag-drop |
| `.odk-fb-for-level-*` / `.odk-fb-for-question` | Specifies allowed child type |
| `.odk-fb-dragging` | Currently dragging element |
| `.odk-fb-drag-over` | Dropzone being hovered during drag |
| `.odk-fb-selected` | Currently selected element |
| `.odk-fb-hidden` | Hidden element |
| `.odk-fb-panel` | Properties panel |
| `.odk-fb-sidebar` | Right sidebar container |
| `.odk-fb-btn-save` | Save button |

---

## 6. Event System

All events are managed by `EventManager` (src/EventManager.js) using vanilla JavaScript.

### FAB (Add Elements)
```javascript
// FAB trigger toggles the menu open/closed
fabTrigger.addEventListener('click', (e) => {
    fabContainer.classList.toggle('odk-fb-fab-open');
});

// Clicking outside closes the FAB
document.addEventListener('click', (e) => {
    if (!fabContainer.contains(e.target)) {
        fabContainer.classList.remove('odk-fb-fab-open');
    }
});

// Add level button (closes FAB after adding)
btn.addEventListener('click', () => {
    this.#handleAddLevel(level);
    this.#closeFab();
});

// Add question button
questionBtn.addEventListener('click', () => {
    this.#handleAddQuestion();
    this.#closeFab();
});
```

### Element Selection
```javascript
// Click on element to select it
element.addEventListener('click', (e) => {
    e.stopPropagation();
    this.#ui.selectElement(element);  // Highlights element, populates panel
});
```

### Delete
```javascript
// Close button triggers confirmation modal
closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    this.#handleDelete(element);
    // Shows modal, on confirm:
    // 1. Saves parent container reference
    // 2. Removes from XForm XML
    // 3. Removes from DOM
    // 4. Renumbers remaining siblings
});
```

### Collapse/Expand (Levels)
```javascript
// Toggle checkbox controls collapse via CSS
// When unchecked: .odk-fb-toggle:not(:checked) ~ .odk-fb-level-content { display: none }
toggle.addEventListener('change', (e) => {
    element.draggable = !e.target.checked;  // Draggable only when collapsed
});
```

### Drag and Drop
```javascript
// Drag Start (questions and collapsed levels)
element.addEventListener('dragstart', (e) => {
    element.classList.add('odk-fb-dragging');
    this.#sourceContainer = element.parentElement;  // Track source for renumbering
});

// Drag Over (on canvas and level content areas)
container.addEventListener('dragover', (e) => {
    e.preventDefault();
    const dragging = container.querySelector('.odk-fb-dragging');
    const dropzone = e.target.closest('.odk-fb-dropzone');
    if (!this.#isValidDropzone(dragging, dropzone)) return;

    const afterElement = this.#getDragAfterElement(dropzone, e.clientY);
    if (afterElement) {
        dropzone.insertBefore(dragging, afterElement);
    } else {
        dropzone.appendChild(dragging);
    }
    // Set XForm relocation params
    this.#xform.setNodeRelocation({...});
});

// Drop - renumber destination container
container.addEventListener('drop', (e) => {
    e.preventDefault();
    const dropzone = e.target.closest('.odk-fb-dropzone');
    this.#renumberSiblings(dropzone);
});

// Drag End - relocate XML node, renumber source if moved between containers
element.addEventListener('dragend', (e) => {
    element.classList.remove('odk-fb-dragging');
    this.#xform.relocateNode();
    this.#renumberSourceIfNeeded(element);
});
```

### Dropzone Validation
```javascript
// Elements can only be dropped into valid containers
#isValidDropzone(element, dropzone) {
    if (element is question)  → dropzone must have .odk-fb-for-question
    if (element is level-one) → dropzone must have .odk-fb-for-level-one
    if (element is level-two) → dropzone must have .odk-fb-for-level-two
    // etc.
}
```

### Renumbering
```javascript
// After drop/delete, renumber all direct children based on DOM order
#renumberSiblings(container) {
    const children = container.querySelectorAll(':scope > .odk-fb-level, :scope > .odk-fb-question');
    children.forEach((element, index) => {
        codeEl.textContent = `[${index + 1}]`;
    });
}

// If element moved to different container, also renumber the source
#renumberSourceIfNeeded(element) {
    if (this.#sourceContainer !== element.parentElement) {
        this.#renumberSiblings(this.#sourceContainer);
    }
}
```

### Panel Events
```javascript
// Text input (real-time update of element data)
panel.addEventListener('input', (e) => {
    if (e.target is text input) → update element's data attribute
});

// Select/toggle change (triggers XForm XML update)
panel.addEventListener('change', (e) => {
    if (e.target is select) → update element data, call editQuestion/editGroup
    if (e.target is toggle) → update element data, call editQuestion/editGroup
});

// Blur (triggers XForm XML update for text fields)
panel.addEventListener('blur', (e) => {
    if (e.target is text input) → call editQuestion/editGroup
});
```

---

## 7. Data Flow

### Adding a New Element

```
1. User clicks FAB "Add" button → selects element type
           │
           ▼
2. EventManager.#handleAddLevel() or #handleAddQuestion()
   - Determines valid parent container (selected element or canvas)
   - Validates parent type matches expected level hierarchy
           │
           ▼
3. UIRenderer.createLevel() or createQuestion()
   - Creates element from template (templates.js)
   - Assigns unique ID (global counter for uniqueness)
   - Counts existing siblings in dropzone → sets display code [N]
   - Appends to target dropzone
           │
           ▼
4. EventManager.bindElementEvents(element)
   - Attaches click, drag, toggle, close events
   - Attaches dragover/dragleave/drop to level content areas
           │
           ▼
5. XForm handler updates XML DOM
   - odkXform.addGroup() or odkXform.addQuestion()
   - Creates data element, bind, and body element
           │
           ▼
6. FAB closes, element is selected, save button enabled
```

### Editing an Element

```
1. User clicks on element
           │
           ▼
2. UIRenderer.selectElement(element)
   - Adds .odk-fb-selected class
   - Calls populatePanel(element)
           │
           ▼
3. Panel populated with form fields
   - Reads data-odk-* attributes from element
   - Creates text inputs, selects, toggles based on data-odk-type
           │
           ▼
4. User modifies field value
           │
           ▼
5. EventManager handles input/change/blur events
   - Updates element's data attributes in DOM
   - Calls odkXform.editQuestion() or editGroup()
           │
           ▼
6. XML DOM updated, save button enabled
```

### Drag and Drop Reordering

```
1. User collapses level (or drags question)
           │
           ▼
2. dragstart: Track source container, add .odk-fb-dragging
           │
           ▼
3. dragover: Validate dropzone, reposition element in DOM
   - #isValidDropzone() checks level compatibility
   - #getDragAfterElement() finds insertion point by Y position
   - setNodeRelocation() prepares XForm update
           │
           ▼
4. drop: Renumber siblings in destination container
           │
           ▼
5. dragend: Execute XForm relocation, renumber source container
   - #renumberSourceIfNeeded() if element changed containers
```

### Saving Form

```
1. User clicks "Save" button
           │
           ▼
2. EventManager.#handleSave()
   - Calls config.onSave callback with XML string
   - odkXform.getXFormString() serializes DOM
           │
           ▼
3. Consumer handles save (e.g., AJAX POST to backend)
```

### Loading Existing Form

```
1. OdkFormBuilder initialized with xml config option
           │
           ▼
2. OdkXformHandler parses XML string to DOM
           │
           ▼
3. OdkFormBuilder.#loadExistingForm()
   - Queries all groups from XML DOM
   - For each group: creates level with rebuild params (id, code, title)
   - For each question: creates question with rebuild params
   - Binds events to all created elements
           │
           ▼
4. UI rebuilt to match XML structure
```

---

## 8. Data Structures

### Container Class Mapping
```javascript
// Canvas class determines what top-level elements are allowed:
// levels=0 → .odk-fb-for-question (questions directly on canvas)
// levels=1 → .odk-fb-for-level-one (level 1 on canvas)
// levels=2 → .odk-fb-for-level-one (level 1 on canvas, level 2 inside level 1)

// Level content classes determine allowed children:
// Level 1 content → .odk-fb-for-level-two (if more levels) or .odk-fb-for-question
// Level 2 content → .odk-fb-for-level-three (if more levels) or .odk-fb-for-question
// etc.
```

### Element Numbering
```javascript
// Display codes are based on sibling position (DOM order), not global counters
// On creation: count existing siblings in target container + 1
const siblingCount = dropzone.querySelectorAll(':scope > .odk-fb-level-one').length;
const displayCode = siblingCount + 1;  // → [N]

// On drag/drop/delete: renumber all siblings
children.forEach((element, index) => {
    codeEl.textContent = `[${index + 1}]`;
});
```

### Element ID Patterns
```
DOM IDs:   level_one_1, level_two_1, question_1, question_2
XForm Groups:   g_level_one_1, g_level_two_1
XForm Questions: q_question_1, q_question_2
XForm Binds:    b_question_1, b_question_2
XForm Items:    i_0, i_1, i_2
```

Note: DOM IDs use a global counter for uniqueness. The display code `[N]` is independent and reflects DOM order.

### Input Types Mapping
```javascript
const inputTypes = {
    type_in: 'input',       // → <input> in XForm
    select_one: 'select1',  // → <select1> in XForm
    select_multiple: 'select', // → <select> in XForm
};
```

### Metadata Configuration
```javascript
// Passed via config.metadata to OdkFormBuilder
{
    "data-odk-data-type": [
        { value: "string", label: "Text", short: "Text" },
        { value: "integer", label: "Integer Number", short: "Integer" },
        { value: "decimal", label: "Decimal Number", short: "Decimal" },
        { value: "date", label: "Date", short: "Date" },
        { value: "dateTime", label: "Date and Time", short: "DateTime" },
        { value: "time", label: "Time", short: "Time" },
        { value: "geopoint", label: "GPS Location", short: "GPS" },
        { value: "barcode", label: "Barcode", short: "Barcode" },
        { value: "binary", label: "Image/File", short: "File" }
    ],
    "data-odk-input-type": [
        { value: "type_in", label: "Text Input", short: "Input" },
        { value: "select_one", label: "Single Choice", short: "Select One" },
        { value: "select_multiple", label: "Multiple Choice", short: "Select Multi" }
    ],
    "data-odk-select-one": [
        { value: "0", label: "Yes / No", short: "Yes/No", items: "yes,no" },
        { value: "1", label: "Gender", short: "Gender", items: "male,female,other" }
    ],
    "data-odk-select-multiple": [
        { value: "0", label: "Days of Week", short: "Days", items: "monday,tuesday,..." }
    ]
}
```

### Rebuild Params (for loading existing form)
```javascript
// For levels
{
    id: 'level_one_1',
    code: '[1]',
    title: 'Region Name'
}

// For questions
{
    id: 'question_1',
    code: '[1]',
    title: 'Question Title',
    hint: 'Help text',
    inputType: 'type_in',
    dataType: 'string',
    required: 'true',
    readonly: 'false',
    selectOne: '',           // Option set index for select1
    selectMultiple: ''       // Option set index for select
}
```

---

## 9. Question Types & Configuration

### Data Types
| Type | Description | Example |
|------|-------------|---------|
| `string` | Text | Names, descriptions |
| `integer` | Whole numbers | Age, count |
| `decimal` | Decimal numbers | Price, measurement |
| `date` | Date only | 2024-01-15 |
| `dateTime` | Date and time | 2024-01-15T10:30:00 |
| `time` | Time only | 10:30:00 |
| `boolean` | True/False | Yes/No questions |
| `geopoint` | GPS coordinates | Location capture |
| `barcode` | Barcode scan | Product codes |
| `binary` | File/Image | Photo capture |

### Input Types
| Type | XML Element | Use Case |
|------|------------|----------|
| `type_in` | `<input>` | Text, numbers, dates |
| `select_one` | `<select1>` | Single choice (radio/dropdown) |
| `select_multiple` | `<select>` | Multiple choice (checkboxes) |

### Question Configuration Attributes

| Attribute | Data Attribute | Values | Description |
|-----------|---------------|--------|-------------|
| Data Type | `data-odk-data-type` | string, integer, etc. | XSD type for validation |
| Input Type | `data-odk-input-type` | type_in, select_one, select_multiple | UI control type |
| Required | `data-odk-required` | true, false | Field is mandatory |
| Read Only | `data-odk-readonly` | true, false | Field cannot be edited |
| Select One Options | `data-odk-select-one` | Index into metadata | Predefined option set |
| Select Multiple Options | `data-odk-select-multiple` | Index into metadata | Predefined option set |
| Hint | `data-odk-hint` | Text | Help text for field |

---

## 10. Backend Integration (Legacy)

> **Note:** This section documents the legacy PHP/Twig integration (files in `legacyCode/`).
> The standalone library (`src/`) uses the `onSave` callback instead of direct AJAX calls.
> Integration with any backend is done by the consumer via the callback.

### PHP Controller Routes

| Route | Method | Handler | Description |
|-------|--------|---------|-------------|
| `odk.custom.forms` | GET | `CustomForms()` | List all forms |
| `odk.custom.form.new` | GET | `CustomFormNew()` | New form modal |
| `odk.custom.form.edit` | GET | `CustomFormEdit()` | Edit form modal |
| `odk.custom.form.save` | POST | `CustomFormSave()` | Save form metadata |
| `odk.custom.form.builder` | GET | `CustomFormBuilder()` | Builder interface |
| `odk.custom.form.build.save` | POST | `CustomFormBuildSave()` | Save XML draft |
| `odk.custom.form.qr` | GET | `CustomFormQRCode()` | Get QR code |
| `ajax.odk.options` | GET | `GetOptions()` | Fetch option items |

### Database Schema (ihub_schemes table)

```sql
-- Key columns
rid                 VARCHAR(26)    -- Unique ID
name                VARCHAR(255)   -- Form name
type                INT            -- 18 = custom
levels              INT            -- 0-4
level_one           VARCHAR(255)   -- Level 1 name
level_two           VARCHAR(255)   -- Level 2 name
level_three         VARCHAR(255)   -- Level 3 name
level_four          VARCHAR(255)   -- Level 4 name
indicator           VARCHAR(255)   -- Question term name
xml                 TEXT           -- XForm XML content
version             INT            -- Form version
active              BOOLEAN        -- Is active
odk_builder_project INT            -- ODK Central project ID
client              VARCHAR(26)    -- Client/tenant ID
```

### AJAX Endpoints

#### Save Draft
```javascript
$.ajax({
    url: '{{ path_for("odk.custom.form.build.save") }}',
    type: "POST",
    data: {
        rid: form_id,
        xml: encodeURI(odkXform.getXFormString())
    }
});
```

#### Fetch Options
```javascript
$.ajax({
    url: `{{ path_for("ajax.odk.options", {category: "item", items: ""}) }}${items}`,
    type: 'GET'
}).done(function(response) {
    // response.items = [{ value: 'yes', label: 'Yes' }, ...]
});
```

### Twig Variables Passed to Builder

```php
// In CustomFormBuilder()
$this->view->getEnvironment()->addGlobal("odkCustomForm", [
    "rid" => "abc123...",
    "name" => "Form Name",
    "version" => 1,
    "levels" => 3,
    "level_one" => "Region",
    "level_two" => "District",
    "level_three" => "Facility",
    "level_four" => null,
    "indicator" => "Question",
    "xml" => "<h:html>...</h:html>",
    "questionContainer" => "ihub-cf-level_three",
    "odk_builder_project" => 123,
    "preview" => ["enketoId" => "..."]
]);

$this->view->getEnvironment()->addGlobal("input_data_json", json_encode([
    "data-odk-data-type" => [...],
    "data-odk-input-type" => [...],
    "data-odk-select-one" => [...],
    "data-odk-select-multiple" => [...]
]));
```

---

## Appendix A: Key Functions Reference

### appendDraggableElementOnclick(params)
Creates and appends a new draggable element to the builder.

**Parameters:**
```javascript
{
    containerClass: string,    // Parent container CSS class
    elementClass: string,      // New element CSS class
    templateId: string,        // Template ID to clone
    dragover: boolean,         // Has drop zone for children
    rebuild: object           // Optional: data for rebuilding from XML
}
```

### selectElementOnClick(params)
Handles element selection and side panel population.

**Parameters:**
```javascript
{
    elementClass: string,      // CSS class of clicked element
    currentElement: Element    // The DOM element clicked
}
```

### setElementFieldsOnClick(element)
Populates side panel with input fields for selected element.

### xFormDocumentToHTML(xFormDoc)
Rebuilds UI from parsed XML DOM (used on page load).

### xFormQuestionToHTML(params)
Processes and renders questions from XML.

**Parameters:**
```javascript
{
    xFormDoc: Document,        // XML DOM
    arrayBodies: Array,        // Parent elements array
    bodyIdx: number,           // Current index
    containerClass: string     // Target container class
}
```

### getInputFromTemplate(params)
Creates input control from template for side panel.

**Parameters:**
```javascript
{
    templateId: string,        // Template ID
    elemId: string,           // Element ID
    label: string,            // Label text
    value: string,            // Current value
    attributes: object,       // Data attributes
    type: string              // Input type
}
```

---

## Appendix B: Naming Conventions

| Pattern | Usage | Example |
|---------|-------|---------|
| `ihub-` | iHub framework CSS prefix | `ihub-btn`, `ihub-grid` |
| `ihub-cf-` | Custom form builder CSS | `ihub-cf-question` |
| `data-ihub-` | iHub data attributes | `data-ihub-name` |
| `data-odk-` | ODK-specific attributes | `data-odk-data-type` |
| `g_` | Group ID prefix | `g_level_one_1` |
| `q_` | Question ID prefix | `q_question_1` |
| `b_` | Bind ID prefix | `b_question_1` |
| `i_` | Item ID prefix | `i_0` |
| `lvl_*_temp` | Level template IDs | `lvl_one_temp` |
| `input_*` | Input template IDs | `input_text` |

---

*Documentation generated for ODK Form Builder standalone library development.*
