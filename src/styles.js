/**
 * ODK Form Builder - CSS Styles
 * Injects styles into the document head
 */

const styles = `
/* ==========================================================================
   ODK Form Builder - Base Styles
   ========================================================================== */

.odk-fb-container {
    --odk-primary: #0066cc;
    --odk-primary-hover: #0052a3;
    --odk-danger: #dc3545;
    --odk-danger-hover: #c82333;
    --odk-success: #28a745;
    --odk-warning: #ffc107;
    --odk-gray-100: #f8f9fa;
    --odk-gray-200: #e9ecef;
    --odk-gray-300: #dee2e6;
    --odk-gray-400: #ced4da;
    --odk-gray-500: #adb5bd;
    --odk-gray-600: #6c757d;
    --odk-gray-700: #495057;
    --odk-gray-800: #343a40;
    --odk-gray-900: #212529;
    --odk-white: #ffffff;
    --odk-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    --odk-shadow-lg: 0 4px 12px rgba(0, 0, 0, 0.15);
    --odk-radius: 4px;
    --odk-radius-lg: 8px;
    --odk-transition: 0.2s ease;

    --odk-level-1: #e3f2fd;
    --odk-level-1-border: #90caf9;
    --odk-level-2: #f3e5f5;
    --odk-level-2-border: #ce93d8;
    --odk-level-3: #e8f5e9;
    --odk-level-3-border: #a5d6a7;
    --odk-level-4: #fff3e0;
    --odk-level-4-border: #ffcc80;
    --odk-question: #fafafa;
    --odk-question-border: #bdbdbd;

    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    font-size: 14px;
    line-height: 1.5;
    color: var(--odk-gray-800);
    box-sizing: border-box;
}

.odk-fb-container *,
.odk-fb-container *::before,
.odk-fb-container *::after {
    box-sizing: inherit;
}

/* ==========================================================================
   Layout
   ========================================================================== */

.odk-fb-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 500px;
    background: var(--odk-gray-100);
    border: 1px solid var(--odk-gray-300);
    border-radius: var(--odk-radius-lg);
    overflow: hidden;
}

.odk-fb-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: var(--odk-white);
    border-bottom: 1px solid var(--odk-gray-300);
}

.odk-fb-header-title h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: var(--odk-gray-800);
}

.odk-fb-header-actions {
    display: flex;
    gap: 8px;
}

.odk-fb-body {
    display: flex;
    flex: 1;
    overflow: hidden;
}

.odk-fb-canvas-wrapper {
    flex: 1;
    padding: 16px;
    overflow: auto;
}

.odk-fb-canvas {
    min-height: 300px;
    padding: 16px;
    background: var(--odk-white);
    border: 2px dashed var(--odk-gray-400);
    border-radius: var(--odk-radius-lg);
    transition: border-color var(--odk-transition), background var(--odk-transition);
}

.odk-fb-canvas.odk-fb-selected {
    border-color: var(--odk-primary);
    background: var(--odk-white);
}

.odk-fb-canvas.odk-fb-drag-over {
    border-color: var(--odk-primary);
    background: rgba(0, 102, 204, 0.05);
}

.odk-fb-sidebar {
    width: 280px;
    display: flex;
    flex-direction: column;
    background: var(--odk-white);
    border-left: 1px solid var(--odk-gray-300);
}

/* ==========================================================================
   Panel & Toolbox
   ========================================================================== */

.odk-fb-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-bottom: 1px solid var(--odk-gray-300);
}

.odk-fb-panel-header,
.odk-fb-toolbox-header {
    padding: 12px 16px;
    font-size: 13px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--odk-gray-600);
    background: var(--odk-gray-100);
    border-bottom: 1px solid var(--odk-gray-200);
}

.odk-fb-panel-content {
    flex: 1;
    padding: 16px;
    overflow-y: auto;
}

.odk-fb-panel-content:empty::after {
    content: 'Select an element to edit its properties';
    display: block;
    text-align: center;
    color: var(--odk-gray-500);
    font-style: italic;
    padding: 20px;
}

.odk-fb-toolbox {
    padding-bottom: 8px;
}

.odk-fb-toolbox-buttons {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px 16px;
}

/* ==========================================================================
   Buttons
   ========================================================================== */

.odk-fb-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 500;
    text-align: center;
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    border: 1px solid var(--odk-gray-300);
    border-radius: var(--odk-radius);
    background: var(--odk-white);
    color: var(--odk-gray-700);
    transition: all var(--odk-transition);
}

.odk-fb-btn:hover:not(:disabled) {
    background: var(--odk-gray-100);
    border-color: var(--odk-gray-400);
}

.odk-fb-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.odk-fb-btn-primary {
    background: var(--odk-primary);
    border-color: var(--odk-primary);
    color: var(--odk-white);
}

.odk-fb-btn-primary:hover:not(:disabled) {
    background: var(--odk-primary-hover);
    border-color: var(--odk-primary-hover);
}

.odk-fb-btn-danger {
    background: var(--odk-danger);
    border-color: var(--odk-danger);
    color: var(--odk-white);
}

.odk-fb-btn-danger:hover:not(:disabled) {
    background: var(--odk-danger-hover);
    border-color: var(--odk-danger-hover);
}

.odk-fb-btn-add-level,
.odk-fb-btn-add-question {
    justify-content: flex-start;
    padding: 10px 12px;
}

.odk-fb-btn svg {
    flex-shrink: 0;
}

/* ==========================================================================
   Levels
   ========================================================================== */

.odk-fb-level {
    position: relative;
    margin-bottom: 12px;
    border-radius: var(--odk-radius);
    transition: all var(--odk-transition);
}

.odk-fb-level:last-child {
    margin-bottom: 0;
}

.odk-fb-level-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    padding-right: 36px;
    cursor: pointer;
    border-radius: var(--odk-radius) var(--odk-radius) 0 0;
}

.odk-fb-level-content {
    padding: 12px;
    border-radius: 0 0 var(--odk-radius) var(--odk-radius);
    min-height: 60px;
    border-top: 1px dashed;
}

/* Level colors */
.odk-fb-level-one {
    background: var(--odk-level-1);
    border: 1px solid var(--odk-level-1-border);
}
.odk-fb-level-one > .odk-fb-level-content {
    border-color: var(--odk-level-1-border);
}

.odk-fb-level-two {
    background: var(--odk-level-2);
    border: 1px solid var(--odk-level-2-border);
}
.odk-fb-level-two > .odk-fb-level-content {
    border-color: var(--odk-level-2-border);
}

.odk-fb-level-three {
    background: var(--odk-level-3);
    border: 1px solid var(--odk-level-3-border);
}
.odk-fb-level-three > .odk-fb-level-content {
    border-color: var(--odk-level-3-border);
}

.odk-fb-level-four {
    background: var(--odk-level-4);
    border: 1px solid var(--odk-level-4-border);
}
.odk-fb-level-four > .odk-fb-level-content {
    border-color: var(--odk-level-4-border);
}

/* Level toggle */
.odk-fb-toggle {
    display: none;
}

.odk-fb-toggle-label {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    cursor: pointer;
    transition: transform var(--odk-transition);
}

.odk-fb-toggle-label::before {
    content: '';
    border: 5px solid transparent;
    border-left: 7px solid var(--odk-gray-600);
    border-right: 0;
    margin-left: 3px;
}

.odk-fb-toggle:checked + .odk-fb-level-header .odk-fb-toggle-label::before {
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 7px solid var(--odk-gray-600);
    border-bottom: 0;
    margin-left: 0;
    margin-top: 3px;
}

.odk-fb-toggle:not(:checked) ~ .odk-fb-level-content {
    display: none;
}

.odk-fb-toggle:not(:checked) + .odk-fb-level-header {
    border-radius: var(--odk-radius);
}

/* Level data */
.odk-fb-element-data {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
}

.odk-fb-level-code,
.odk-fb-question-code {
    font-weight: 600;
    color: var(--odk-gray-600);
    white-space: nowrap;
}

.odk-fb-level-title,
.odk-fb-question-title {
    flex: 1;
    color: var(--odk-gray-800);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* ==========================================================================
   Questions
   ========================================================================== */

.odk-fb-question {
    position: relative;
    display: flex;
    align-items: center;
    padding: 10px 12px;
    padding-right: 36px;
    margin-bottom: 8px;
    background: var(--odk-question);
    border: 1px solid var(--odk-question-border);
    border-radius: var(--odk-radius);
    cursor: grab;
    transition: all var(--odk-transition);
}

.odk-fb-question:last-child {
    margin-bottom: 0;
}

.odk-fb-question:hover {
    border-color: var(--odk-gray-500);
}

.odk-fb-question.odk-fb-dragging,
.odk-fb-level.odk-fb-dragging {
    opacity: 0.5;
    cursor: grabbing;
}

/* ==========================================================================
   Selection & Close Button
   ========================================================================== */

.odk-fb-level.odk-fb-selected,
.odk-fb-question.odk-fb-selected {
    outline: 2px solid var(--odk-primary);
    outline-offset: 1px;
}

.odk-fb-close-btn {
    position: absolute;
    top: 8px;
    right: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--odk-gray-500);
    cursor: pointer;
    opacity: 0;
    transition: all var(--odk-transition);
}

.odk-fb-level:hover > .odk-fb-close-btn,
.odk-fb-question:hover > .odk-fb-close-btn {
    opacity: 1;
}

.odk-fb-close-btn:hover {
    background: var(--odk-danger);
    color: var(--odk-white);
}

/* ==========================================================================
   Dropzone States
   ========================================================================== */

.odk-fb-dropzone {
    min-height: 40px;
}

.odk-fb-dropzone:empty::after {
    content: 'Drop elements here';
    display: flex;
    align-items: center;
    justify-content: center;
    height: 40px;
    color: var(--odk-gray-500);
    font-style: italic;
    font-size: 13px;
}

.odk-fb-dropzone.odk-fb-drag-over {
    background: rgba(0, 102, 204, 0.08);
    border-style: solid;
}

/* ==========================================================================
   Form Fields (Side Panel)
   ========================================================================== */

.odk-fb-form-field {
    margin-bottom: 16px;
}

.odk-fb-form-field:last-child {
    margin-bottom: 0;
}

.odk-fb-form-label {
    display: block;
    margin-bottom: 6px;
    font-size: 13px;
    font-weight: 500;
    color: var(--odk-gray-700);
}

.odk-fb-input {
    width: 100%;
    padding: 8px 10px;
    font-size: 14px;
    font-family: inherit;
    color: var(--odk-gray-800);
    background: var(--odk-white);
    border: 1px solid var(--odk-gray-300);
    border-radius: var(--odk-radius);
    transition: border-color var(--odk-transition), box-shadow var(--odk-transition);
}

.odk-fb-input:focus {
    outline: none;
    border-color: var(--odk-primary);
    box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.15);
}

.odk-fb-input-textarea {
    min-height: 80px;
    resize: vertical;
}

.odk-fb-input-select {
    cursor: pointer;
}

/* Toggle Switch */
.odk-fb-toggle-field {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.odk-fb-toggle-field .odk-fb-form-label {
    margin-bottom: 0;
}

.odk-fb-toggle-wrapper {
    flex-shrink: 0;
}

.odk-fb-toggle-switch {
    position: relative;
    display: inline-block;
    width: 48px;
    height: 26px;
}

.odk-fb-toggle-switch input {
    opacity: 0;
    width: 0;
    height: 0;
}

.odk-fb-toggle-slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: var(--odk-gray-300);
    border-radius: 26px;
    transition: var(--odk-transition);
}

.odk-fb-toggle-slider::before {
    content: '';
    position: absolute;
    height: 20px;
    width: 20px;
    left: 3px;
    bottom: 3px;
    background: var(--odk-white);
    border-radius: 50%;
    transition: var(--odk-transition);
}

.odk-fb-toggle-switch input:checked + .odk-fb-toggle-slider {
    background: var(--odk-primary);
}

.odk-fb-toggle-switch input:checked + .odk-fb-toggle-slider::before {
    transform: translateX(22px);
}

/* ==========================================================================
   Modal
   ========================================================================== */

.odk-fb-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    font-size: 14px;
    --odk-primary: #0066cc;
    --odk-primary-hover: #0052a3;
    --odk-danger: #dc3545;
    --odk-danger-hover: #c82333;
    --odk-gray-300: #dee2e6;
    --odk-gray-700: #495057;
    --odk-white: #ffffff;
    --odk-radius: 4px;
    --odk-transition: 0.2s ease;
}

.odk-fb-modal {
    width: 100%;
    max-width: 400px;
    background: #ffffff;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    overflow: hidden;
}

.odk-fb-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    background: #f8f9fa;
    border-bottom: 1px solid #e9ecef;
}

.odk-fb-modal-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
}

.odk-fb-modal-close {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    border: none;
    background: none;
    color: #adb5bd;
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.2s ease;
}

.odk-fb-modal-close:hover {
    background: #e9ecef;
    color: #495057;
}

.odk-fb-modal-body {
    padding: 20px;
}

.odk-fb-modal-body p {
    margin: 0 0 12px;
}

.odk-fb-modal-warning {
    padding: 10px;
    background: #fff3cd;
    border-radius: 4px;
    color: #856404;
    font-size: 13px;
}

.odk-fb-modal-content {
    margin-top: 16px;
}

.odk-fb-modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 16px 20px;
    background: #f8f9fa;
    border-top: 1px solid #e9ecef;
}

/* ==========================================================================
   Floating Action Button (FAB)
   ========================================================================== */

.odk-fb-fab-container {
    position: relative;
}

.odk-fb-fab-trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.odk-fb-fab-plus {
    transition: transform 0.2s ease;
}

.odk-fb-fab-container.odk-fb-fab-open .odk-fb-fab-plus {
    transform: rotate(45deg);
}

.odk-fb-fab-menu {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 8px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-10px);
    transition: all 0.2s ease;
    z-index: 100;
}

.odk-fb-fab-container.odk-fb-fab-open .odk-fb-fab-menu {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
}

.odk-fb-fab-item {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
    white-space: nowrap;
}

.odk-fb-fab-label {
    padding: 8px 12px;
    background: var(--odk-gray-800);
    color: var(--odk-white);
    font-size: 13px;
    font-weight: 500;
    border-radius: var(--odk-radius);
    box-shadow: var(--odk-shadow);
    opacity: 0;
    transform: translateX(10px);
    transition: all 0.2s ease;
}

.odk-fb-fab-container.odk-fb-fab-open .odk-fb-fab-label {
    opacity: 1;
    transform: translateX(0);
}

.odk-fb-fab-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    background: var(--odk-primary);
    color: var(--odk-white);
    border-radius: 50%;
    box-shadow: var(--odk-shadow);
    transition: all 0.2s ease;
}

.odk-fb-fab-item:hover .odk-fb-fab-icon {
    background: var(--odk-primary-hover);
    transform: scale(1.1);
}

/* Different colors for level buttons */
.odk-fb-fab-item[data-odk-level="1"] .odk-fb-fab-icon {
    background: #1976d2;
}
.odk-fb-fab-item[data-odk-level="1"]:hover .odk-fb-fab-icon {
    background: #1565c0;
}

.odk-fb-fab-item[data-odk-level="2"] .odk-fb-fab-icon {
    background: #7b1fa2;
}
.odk-fb-fab-item[data-odk-level="2"]:hover .odk-fb-fab-icon {
    background: #6a1b9a;
}

.odk-fb-fab-item[data-odk-level="3"] .odk-fb-fab-icon {
    background: #388e3c;
}
.odk-fb-fab-item[data-odk-level="3"]:hover .odk-fb-fab-icon {
    background: #2e7d32;
}

.odk-fb-fab-item[data-odk-level="4"] .odk-fb-fab-icon {
    background: #f57c00;
}
.odk-fb-fab-item[data-odk-level="4"]:hover .odk-fb-fab-icon {
    background: #ef6c00;
}

.odk-fb-fab-item[data-odk-level="0"] .odk-fb-fab-icon {
    background: var(--odk-gray-600);
}
.odk-fb-fab-item[data-odk-level="0"]:hover .odk-fb-fab-icon {
    background: var(--odk-gray-700);
}

/* ==========================================================================
   Utilities
   ========================================================================== */

.odk-fb-hidden {
    display: none !important;
}

/* ==========================================================================
   Responsive
   ========================================================================== */

@media (max-width: 768px) {
    .odk-fb-body {
        flex-direction: column;
    }

    .odk-fb-sidebar {
        width: 100%;
        border-left: none;
        border-top: 1px solid var(--odk-gray-300);
    }

    .odk-fb-canvas-wrapper {
        min-height: 300px;
    }
}

/* ==========================================================================
   Options Dialog (using <dialog> element)
   ========================================================================== */

.odk-fb-options-dialog {
    border: none;
    border-radius: 8px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    padding: 0;
    min-width: 400px;
    max-width: 500px;
    max-height: 80vh;
    overflow: hidden;
    /* Center the dialog */
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    margin: 0;
}

.odk-fb-options-dialog::backdrop {
    background: rgba(0, 0, 0, 0.5);
}

/* Title input for naming the option set */
.odk-fb-options-title-field {
    margin-bottom: 16px;
}

.odk-fb-options-title-field label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: #666;
    margin-bottom: 6px;
    text-transform: uppercase;
}

.odk-fb-options-title-field input {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #d0d0d0;
    border-radius: 4px;
    font-size: 14px;
    transition: border-color 0.15s ease;
    box-sizing: border-box;
}

.odk-fb-options-title-field input:focus {
    outline: none;
    border-color: #4a90d9;
    box-shadow: 0 0 0 2px rgba(74, 144, 217, 0.1);
}

.odk-fb-dialog-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid #e0e0e0;
    background: #f8f9fa;
}

.odk-fb-dialog-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #333;
}

.odk-fb-dialog-close {
    background: none;
    border: none;
    cursor: pointer;
    color: #666;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    transition: all 0.15s ease;
}

.odk-fb-dialog-close:hover {
    background: #e0e0e0;
    color: #333;
}

.odk-fb-dialog-body {
    padding: 16px 20px;
    overflow-y: auto;
    max-height: 50vh;
}

.odk-fb-options-header {
    display: flex;
    gap: 8px;
    padding-bottom: 8px;
    margin-bottom: 8px;
    border-bottom: 1px solid #e0e0e0;
    font-size: 12px;
    font-weight: 600;
    color: #666;
    text-transform: uppercase;
}

.odk-fb-options-col-label {
    flex: 1;
}

.odk-fb-options-col-value {
    flex: 1;
}

.odk-fb-options-col-action {
    width: 32px;
}

.odk-fb-options-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
}

.odk-fb-option-row {
    display: flex;
    gap: 8px;
    align-items: center;
}

.odk-fb-option-row input {
    flex: 1;
    padding: 8px 10px;
    border: 1px solid #d0d0d0;
    border-radius: 4px;
    font-size: 13px;
    transition: border-color 0.15s ease;
}

.odk-fb-option-row input:focus {
    outline: none;
    border-color: #4a90d9;
    box-shadow: 0 0 0 2px rgba(74, 144, 217, 0.1);
}

.odk-fb-btn-remove-option {
    background: none;
    border: none;
    cursor: pointer;
    color: #999;
    padding: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    transition: all 0.15s ease;
}

.odk-fb-btn-remove-option:hover {
    background: #fee;
    color: #d33;
}

.odk-fb-btn-add-option {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    padding: 10px;
    border: 1px dashed #ccc;
    border-radius: 4px;
    background: #fafafa;
    color: #666;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.15s ease;
}

.odk-fb-btn-add-option:hover {
    background: #f0f0f0;
    border-color: #999;
    color: #333;
}

.odk-fb-dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 16px 20px;
    border-top: 1px solid #e0e0e0;
    background: #f8f9fa;
}

.odk-fb-btn-apply {
    min-width: 80px;
}
`;

/**
 * Injects styles into the document head
 * @param {string} id - Unique ID for the style element
 */
export function injectStyles(id = 'odk-form-builder-styles') {
    // Check if already injected
    if (document.getElementById(id)) {
        return;
    }

    const styleElement = document.createElement('style');
    styleElement.id = id;
    styleElement.textContent = styles;
    document.head.appendChild(styleElement);
}

/**
 * Removes injected styles from the document
 * @param {string} id - ID of the style element to remove
 */
export function removeStyles(id = 'odk-form-builder-styles') {
    const styleElement = document.getElementById(id);
    if (styleElement) {
        styleElement.remove();
    }
}

export default {
    styles,
    injectStyles,
    removeStyles
};
