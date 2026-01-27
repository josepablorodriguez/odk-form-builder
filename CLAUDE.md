# ODK Form Builder

A visual form builder for creating ODK (Open Data Kit) XForms - XML-based form definitions used for mobile data collection.

## Project Structure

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
│   ├── OdkController.php         # PHP backend (Slim Framework)
│   ├── custom_form_builder.twig  # Main builder UI template
│   ├── custom_form_details.twig  # Form metadata editor
│   ├── custom_forms.twig         # Form listing page
│   ├── custom_form_qr_code.twig  # QR code display
│   └── custom_form_delete_element.twig
├── demo.html                     # Standalone demo page
└── DOCUMENTATION.md              # Full technical reference
```

## Architecture

The library has three main components:
- **OdkXformHandler**: Manages XForm XML DOM manipulation (add/remove/update elements)
- **UIRenderer**: Handles all DOM rendering, element creation, and sibling counting
- **EventManager**: Manages events, drag-drop, FAB toggle, renumbering, and deletion

## Key Concepts

- **Levels**: Hierarchical grouping (1-4 levels deep) for organizing questions
- **Question Types**: `type_in` (text input), `select_one`, `select_multiple`
- **Data Types**: string, integer, decimal, date, dateTime, time, geopoint, barcode, binary

## UI Behavior

### Adding Elements
- The header contains a **FAB (Floating Action Button)** labeled "Add"
- Clicking it reveals floating buttons for each configured level name and questions
- Buttons close automatically after adding an element

### Element Numbering
- Elements are numbered `[1]`, `[2]`, `[3]`, etc. based on their **position among siblings**
- On creation: counts existing siblings in the target container + 1
- On drag-drop: renumbers all siblings in both source and destination containers
- On delete: renumbers remaining siblings in the parent container
- Numbers always reflect the actual DOM order (index + 1)

### Drag and Drop
- **Questions**: Always draggable
- **Levels**: Only draggable when **collapsed** (click the chevron to collapse)
- Levels can be reordered within the same parent
- Levels/questions can be moved between valid parent containers
- Validation ensures elements only drop into valid containers (e.g., level 2 into level 1)

### Collapse/Expand
- Each level has a chevron toggle (CSS-only, checkbox-based)
- Collapsed levels hide their content and become draggable
- Expanded levels show children and are not draggable

### Delete
- Click the X button on hover to delete elements
- Confirmation modal appears with child count summary
- Siblings are renumbered after deletion

## Usage

```javascript
const builder = new OdkFormBuilder({
    container: '#form-builder',
    id: 'my_form',
    title: 'My Form',
    levels: 2,
    levelNames: {
        level_one: 'Region',
        level_two: 'District'
    },
    onSave: (xml) => console.log(xml),
    debug: true
}).init();
```

## Running the Demo

```bash
python3 -m http.server 5000
```

Then open http://localhost:5000/demo.html (port 8080 is typically taken)

## Development Notes

- The `src/` directory contains the refactored standalone library
- Legacy files are in `legacyCode/` for reference (PHP/Twig integration)
- Use `demo.html` to test the standalone library in a browser
- The demo left sidebar ("Form Configuration") is part of demo.html, not the library
- Demo injects "View XML" and "Reset" buttons into the builder header via `onInit` callback

## Common Tasks

- **Add question type**: Update `metadata` in OdkFormBuilder config and templates.js
- **Modify XForm output**: Edit OdkXformHandler.js methods
- **Change UI layout/templates**: Edit UIRenderer.js and templates.js
- **Add/modify events**: Edit EventManager.js
- **Change styles**: Edit styles.js (note: modal styles use hardcoded values since modal is appended to body, outside the CSS variable scope)

## Planned Features

- [x] **Copy XML to Clipboard**: Add a copy button to the top-right corner of the "View XML" modal so users can easily copy the generated XML
- [x] **Custom Select Options**: Implemented per-question option editor for `select1` and `select` using a `<dialog>` element. Features:
  - Add/edit/remove individual options
  - Separate label (display text) and value (stored value)
  - Predefined options still available (Yes/No, Gender, etc.)
  - "+ Custom..." option opens dialog for creating custom options
  - Custom options stored in `data-odk-custom-options` attribute as JSON

## References

- **ODK XForms Specification**: https://getodk.github.io/xforms-spec/ — Official spec for XForm structure, bindings, data types, and form controls
- **Local XForms Reference**: `XFORMS_SPEC.md` — Comprehensive local documentation with examples, validation checklist, and builder-specific notes
