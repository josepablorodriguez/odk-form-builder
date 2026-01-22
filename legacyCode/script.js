import OdkXformHandler from './odk-xform-handler.js';

window.odkHandlerSet = function(config = {}){
	window.odkXform = new OdkXformHandler(config);
};