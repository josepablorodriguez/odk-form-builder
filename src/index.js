/**
 * ODK Form Builder
 * A standalone JavaScript library for building ODK XForms
 *
 * @version 1.0.0
 * @license MIT
 */

import OdkFormBuilder, { OdkXformHandler, UIRenderer, EventManager } from './OdkFormBuilder.js';
import { injectStyles, removeStyles } from './styles.js';
import * as templates from './templates.js';

// Export main class
export default OdkFormBuilder;

// Export individual components for advanced use
export {
    OdkFormBuilder,
    OdkXformHandler,
    UIRenderer,
    EventManager,
    injectStyles,
    removeStyles,
    templates
};

// Expose to window for non-module usage
if (typeof window !== 'undefined') {
    window.OdkFormBuilder = OdkFormBuilder;
    window.OdkFormBuilder.OdkXformHandler = OdkXformHandler;
    window.OdkFormBuilder.UIRenderer = UIRenderer;
    window.OdkFormBuilder.EventManager = EventManager;
}
