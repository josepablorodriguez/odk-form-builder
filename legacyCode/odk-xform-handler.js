
const DEFAULT_OPTIONS = {
	debug: false,
	odkXformString: null,
	id: null,
	version: null,
	title: null,
	levels: 0,
};

export default class OdkXformHandler {
	/*region PRIVATE VARS */
	#debug;
	#odkXformString;
	#odkXformObject;
	#parser;
	#serializer;
	#id;
	#version;
	#title;
	#levels;
	#versions;

	#counter;
	#nodeRelocation;
	/*endregion*/

	constructor(options) {
		this.update( { ...DEFAULT_OPTIONS, ...options } );
		this.#create();
		this.#init();
		this.update( { ...DEFAULT_OPTIONS, ...options } );
		if(this.#debug) {
			console.log('OPTIONS:', options);
			console.log('xForm:', this.#odkXformObject);
		}

	}
	/*region SETTERS */
	set id(value){
		if(this.#debug) console.group('SET: id');

		if(null === value || undefined === value){ return ''; }
		if(null !== this.#odkXformObject && undefined !== this.#odkXformObject){
			this.#odkXformObject.getElementsByTagName('h:head')[0].
				querySelector('model > instance > data').
				setAttribute('id', value);
			this.#id = this.#odkXformObject.getElementsByTagName('h:head')[0].
				querySelector('model > instance > data').
				getAttribute('id');
		}

		if(this.#debug) console.groupEnd();
	}
	set version(value){
		if(this.#debug) console.group('SET: version');

		if(null === value || undefined === value){ if(this.#debug) console.groupEnd(); return ''; }
		if(null !== this.#odkXformObject && undefined !== this.#odkXformObject){
			this.#odkXformObject.getElementsByTagName('h:head')[0].
				querySelector('model > instance > data').
				setAttribute('version', value);
			this.#version = this.#odkXformObject.getElementsByTagName('h:head')[0].
				querySelector('model > instance > data').
				getAttribute('version');
		}

		if(this.#debug) console.groupEnd();
	}
	set title(value){
		if(this.#debug) console.group('SET: title');

		if(null !== value && undefined !== value) {
			this.setTitle(value); }

		if(this.#debug) console.groupEnd();
	}
	set levels(value){
		if(this.#debug) console.group('SET: levels');

		if( null === value ||
			undefined === value ||
			isNaN(value)){ return 'ARROJAR ERROR'; }

		switch (value){
			case 1: this.#levels = { one: {}, }; break;
			case 2: this.#levels = { one: {}, two: {}, }; break;
			case 3: this.#levels = { one: {}, two: {}, three: {}, }; break;
			case 4: this.#levels = { one: {}, two: {}, three: {}, four: {}, }; break;
			default: this.#levels = {}; break;
		}

		if(this.#debug) console.groupEnd();
	}
	set odkXformString(value){
		if(this.#debug) console.group('SET: odkXformString');

		if(null !== value && undefined !== value && value.length > 0) {
			this.#odkXformString = value;
		}
		else {
			this.#odkXformString =
				'<?xml version="1.0"?>' +
				'<h:html xmlns="http://www.w3.org/2002/xforms" xmlns:ev="http://www.w3.org/2001/xml-events" '+
						'xmlns:h="http://www.w3.org/1999/xhtml" xmlns:jr="http://openrosa.org/javarosa" '+
						'xmlns:odk="http://www.opendatakit.org/xforms" xmlns:orx="http://openrosa.org/xforms" '+
						'xmlns:xsd="http://www.w3.org/2001/XMLSchema">'+
					'<h:head>'+
						'<h:title value="noVal">noTitle</h:title>'+
						'<model odk:xforms-version="1.0.0">'+
							'<instance data-odk-instance="primary">'+
								'<data id="noID" version="noVer">'+
									'<start/>'+
									'<end/>'+
									'<today/>'+
									'<username/>'+
									'<meta>'+
										'<instanceID/>'+
									'</meta>'+
								'</data>'+
							'</instance>'+
							'<bind nodeset="/data/meta/instanceID" type="string" readonly="true()" calculate="concat(\'uuid:\', uuid())"/>'+
							'<bind jr:preload="timestamp" jr:preloadParams="start" nodeset="/data/start" type="dateTime"/>'+
							'<bind jr:preload="timestamp" jr:preloadParams="end" nodeset="/data/end" type="dateTime"/>'+
							'<bind jr:preload="date" jr:preloadParams="today" nodeset="/data/today" type="date"/>'+
							'<bind jr:preload="property" jr:preloadParams="username" nodeset="/data/username" type="string"/>'+
						'</model>'+
					'</h:head>'+
					'<h:body>'+
					'</h:body>'+
				'</h:html>';
		}
		this.#odkXformString = this.#odkXformString.replace(/(\r\n|\n|\r)/gm, '');

		if(this.#debug) console.groupEnd();
	}
	set debug(value){
		if(this.#debug) console.log('SET: debug');

		if(typeof value === 'string')
			value = (value.toLowerCase() === 'true');
		if(typeof value === 'boolean')
			this.#debug = value;

		if(this.#debug) console.groupEnd();
	}
	/*endregion*/

	/*region METHODS */
	#create(){
		if(this.#debug) console.group('CREATE()');
		this.#parser = new DOMParser();
		this.#serializer = new XMLSerializer();
		if(null !== this.#odkXformString && undefined !== this.#odkXformString) {
			this.#odkXformObject = this.#parser.parseFromString(this.#odkXformString, "text/xml"); }
		if(this.#debug) console.groupEnd();
	}
	#init(){
		if(this.#debug) console.group('INIT()');
		this.#counter = 1;
		if(this.#debug) console.groupEnd();
	}
	#areParamsAndXMLDocAvailable(params){
		if(null === params || undefined === params){ return false; }
		return !(null === this.#odkXformObject ||
			undefined === this.#odkXformObject ||
			typeof (this.#odkXformObject) !== 'object');
	}
	#getXMLElementFromText(textElement, tag){
		return this.#parser.parseFromString(textElement, 'text/xml').getElementsByTagName(tag)[0];
	}
	#buildInput(params){
		const { id, label, hint, ref, code, title, classes, } = params;
		console.log('input params:', params);
		let input =
			`<input ref="${ ref }/${ id }" id="q_${ id }" class="${ classes }">` +
				`<label data-odk-code="${ code }" data-odk-title="${ title }">${ label }</label>` +
				`<hint>${ hint }</hint>` +
			`</input>`;

		return this.#getXMLElementFromText(input, 'input');
	}
	#buildSelect(params){
		console.group('BUILD SELECT');
		const { tag, id, label, hint, ref, code, title, classes, } = params;
		console.log('params:', params);
		let select =
			`<${ tag } ref="${ ref }/${ id }" id="q_${ id }" class="${ classes }">` +
				`<label data-odk-code="${ code }" data-odk-title="${ title }">${ label }</label>` +
				`<hint>${ hint }</hint>` +
			`</${ tag }>`;

		select = this.#getXMLElementFromText(select, tag);

		console.groupEnd();
		return select;
	}
	//PUBLIC
	update(options){
		if(this.#debug) console.group('update()');
		Object.entries( options ).forEach(([key, value]) => {
			this[key] = value;
		});
		if(this.#debug) console.groupEnd();
	}
	getXFormDom(){
		if(this.#debug) console.group('getXFormDom()');
		if(this.#debug) console.groupEnd();
		return this.#odkXformObject;
	}
	getXFormString(scape = false){
		let modifiedXmlString = /*'<?xml version="1.0"?>' +*/
			this.#serializer.serializeToString(odkXform.getXFormDom());
		modifiedXmlString = modifiedXmlString.replaceAll(`bind xmlns=\"\"`, 'bind');
		modifiedXmlString = modifiedXmlString.replaceAll(`group xmlns=\"\"`, 'group');
		modifiedXmlString = modifiedXmlString.replaceAll(`input xmlns=\"\"`, 'input');
		modifiedXmlString = modifiedXmlString.replaceAll(`select1 xmlns=\"\"`, 'select1');
		modifiedXmlString = modifiedXmlString.replaceAll(`select xmlns=\"\"`, 'select');
		modifiedXmlString = modifiedXmlString.replaceAll(` xmlns=\"\">`, '>');
		modifiedXmlString = modifiedXmlString.replaceAll(` xmlns=\"\"/>`, '/>');

		if(scape){
			modifiedXmlString = JSON.stringify(modifiedXmlString);
		}

		return modifiedXmlString.replace(/(\r\n|\n|\r)/gm, '');
	}
	getId(){
		if(this.#debug) console.group('getId()');
		if(this.#debug) console.groupEnd();
		return this.#id;
	}
	getVersion(){
		if(this.#debug) console.group('getVersion()');
		if(this.#debug) console.groupEnd();
		return this.#version;
	}
	getTitle(){
		if(this.#debug) console.group('getTitle()');
		if(this.#debug) console.groupEnd();
		return this.#title;
	}
	setTitle(title){
		if(this.#debug) console.group('setTitle()');

		if(null !== title && undefined !== title)
			if(typeof(this.#odkXformObject) === 'object') {
				this.#odkXformObject.getElementsByTagName('h:title')[0].innerText = title;
				this.#title = this.#odkXformObject.getElementsByTagName('h:title')[0].innerText;
			}

		if(this.#debug) console.groupEnd();
	}
	setNodeRelocation(params){
		this.#nodeRelocation = params;
	}
	addGroup(params){
		if(!this.#areParamsAndXMLDocAvailable(params)){ return null; }

		const { id, label, parent_id, code, title, classes } = params;
		let ref,
			allBodyGroups = this.#odkXformObject.getElementsByTagName('h:body')[0].getElementsByTagName('group'),
			parentBodyGroup,
			newBodyGroup,
			allHMIData = this.#odkXformObject.getElementsByTagName('h:head')[0].getElementsByTagName('data')[0],
			parentHMIDataGroup,
			headModelInstanceDataGroup;

		//BODY
		if(params.hasOwnProperty('parent_id') && null !== parent_id && undefined !== parent_id && "" !== parent_id){
			//this adds "level 2+" groups as child of another group
			parentBodyGroup = allBodyGroups[`g_${ parent_id }`];
			ref = parentBodyGroup.getAttribute('ref');
		}
		else{
			//this adds "level 1" groups
			parentBodyGroup = this.#odkXformObject.getElementsByTagName('h:body')[0];
			ref = '/data';
			params.parent_id = 'body';
		}
		//HEAD
		//Head-model-instance-data
		let tags = ref.split('/');
		if(tags.length > 2){
			parentHMIDataGroup = allHMIData.getElementsByTagName(tags[ (tags.length - 1) ])[0];
		}
		else{
			parentHMIDataGroup = allHMIData;
		}

		//HEAD
		//Head-model-instance-data
		headModelInstanceDataGroup= `<${ id }></${ id }>`;
		headModelInstanceDataGroup = this.#getXMLElementFromText(headModelInstanceDataGroup, id);
		parentHMIDataGroup.appendChild(headModelInstanceDataGroup);
		//BODY
		newBodyGroup =
			`<group appearance="field-list ${ classes }" ref="${ ref }/${ id }" id="g_${ id }">` +
				`<label data-odk-code="${ code }" data-odk-title="${ title }">` +
					`<span>${ label }</span>` +
				`</label>` +
			`</group>`;
		newBodyGroup = this.#getXMLElementFromText(newBodyGroup, 'group');
		parentBodyGroup.appendChild(newBodyGroup);

		if(this.#debug){
			console.log("PARAMS:", params);
			console.log('PARENT GROUP:', parentBodyGroup);
			console.log('NEW GROUP:', newBodyGroup);
			console.log('REF:', ref);
			console.log('PARENT HMID:', parentHMIDataGroup);
			console.log('NEW HMID GROUP:', headModelInstanceDataGroup);
		}
	}
	editGroup(params){
		if(!this.#areParamsAndXMLDocAvailable(params)){ return null; }

		const { groupId, code, title } = params,
			allBodyGroups = this.#odkXformObject.getElementsByTagName('h:body')[0].getElementsByTagName('group'),
			parentBodyGroup = '',
			bodyGroup = allBodyGroups[`g_${ groupId }`],
			label = bodyGroup.querySelector('label');

		label.textContent = `${ code } ${ title }`;
		label.setAttribute('data-odk-code', code);
		label.setAttribute('data-odk-title', title);
	}
	deleteNode(params){
		if(!this.#areParamsAndXMLDocAvailable(params)){ return null; }

		const { elementId, element, } = params;
		console.log('DELETE:', params);
		let allBody = this.#odkXformObject.getElementsByTagName('h:body')[0],
			allBodyGroups = allBody.getElementsByTagName('group'),
			bodyGroup = allBodyGroups[`${ element }_${ elementId }`],
			allBodyInputs = allBody.getElementsByTagName('input'),
			bodyInput = allBodyInputs[`${ element }_${ elementId }`],
			allBodySelects = allBody.getElementsByTagName('select'),
			bodySelect = allBodySelects[`${ element }_${ elementId }`],
			allBodySelectOnes = allBody.getElementsByTagName('select1'),
			bodySelectOne = allBodySelectOnes[`${ element }_${ elementId }`],
			allHMIData = this.#odkXformObject.getElementsByTagName('h:head')[0].getElementsByTagName('data')[0],
			HMIDataGroup = allHMIData.getElementsByTagName(elementId)[0],
			headModel = this.#odkXformObject.getElementsByTagName('h:head')[0].getElementsByTagName('model')[0],
			headModelGroup = headModel.querySelectorAll(`[nodeset*="/${ elementId }"]`);

		console.log('params:', params);
		console.log('bodyGroup:', bodyGroup);
		console.log('input:', bodyInput);
		console.log('select:', bodySelect);
		console.log('select1:', bodySelectOne);
		console.log('HMIDataGroup:', HMIDataGroup);
		console.log('headNModelGroup:', headModelGroup);
		if(undefined !== headModelGroup && null !== headModelGroup) {
			const binds = Array.from(headModelGroup);
			for (let i = 0; i < binds.length; i++) { binds[i].remove(); }
		}
		if(undefined !== HMIDataGroup && null !== HMIDataGroup)
			HMIDataGroup.remove();
		if(undefined !== bodyGroup && null !== bodyGroup)
			bodyGroup.remove();
		if(undefined !== bodyInput && null !== bodyInput)
			bodyInput.remove();
		if(undefined !== bodySelect && null !== bodySelect)
			bodySelect.remove();
		if(undefined !== bodySelectOne && null !== bodySelectOne)
			bodySelectOne.remove();
	}
	addQuestion(params) {
		if (!this.#areParamsAndXMLDocAvailable(params)) { return null; }

		console.log('params:', params);

		const { id, parent_id, dataType, required, relevant, readonly, } = params,
			//HEAD
			allHead = this.#odkXformObject.getElementsByTagName('h:head')[0],
			allHeadModel = allHead.getElementsByTagName('model')[0],
			allHeadModelInstanceData = allHeadModel.getElementsByTagName('data')[0],
			//GROUP
			isParentIdAvailable = ( null !== parent_id && undefined !== parent_id && '' !== parent_id ),
			allBody = this.#odkXformObject.getElementsByTagName('h:body')[0],
			allBodyGroups = allBody.getElementsByTagName('group'),
			parentBodyGroup = isParentIdAvailable ? allBodyGroups[`${ parent_id }`] : allBody,
			//DATA
			parentHeadModelInstanceDataGroup = isParentIdAvailable ?
				allHeadModelInstanceData.getElementsByTagName(parentBodyGroup.getAttribute('ref').split('/').pop())[0] :
				allHeadModelInstanceData;

		params['ref'] = isParentIdAvailable ? parentBodyGroup.getAttribute('ref') : '/data';
		params['tag'] = 'input';

		const headModelInstanceDataQuestion = this.#getXMLElementFromText(`<${ id }/>`, id),
			headModelBind = this.#getXMLElementFromText(
				`<bind nodeset="${ params.ref }/${ id }" `+
								`type="${ dataType }" ` +
								`required="${ required }()" `+
								`id="b_${ id }"/>`, 'bind'),
			bodyQuestion = this.#buildInput(params);

		parentHeadModelInstanceDataGroup.appendChild(headModelInstanceDataQuestion);
		allHeadModel.appendChild(headModelBind);
		parentBodyGroup.appendChild(bodyQuestion);
	}
	editQuestion(params){
		if(!this.#areParamsAndXMLDocAvailable(params)){ return null; }
		if(this.#debug) console.group('EDIT question');
		const { groupId, questionId, code, title, dataType, inputType, inputTypeOld, hint } = params,
			inputTypes = {
				type_in: 'input',
				select_one: 'select1',
				select_multiple: 'select',
			};

		//console.log('params:', params);

		let allBody = this.#odkXformObject.getElementsByTagName('h:body')[0],
			allBodyGroups = allBody.getElementsByTagName('group'),
			parentBodyGroup = allBodyGroups[`g_${ groupId }`],
			bodyQuestion = (undefined === parentBodyGroup)
				? allBody.getElementsByTagName(`${ inputTypes[inputTypeOld] }`)[`q_${ questionId }`]
				: parentBodyGroup.getElementsByTagName(`${ inputTypes[inputTypeOld] }`)[`q_${ questionId }`],
			allHead = this.#odkXformObject.getElementsByTagName('h:head')[0],
			allHeadModel = allHead.getElementsByTagName('model')[0],
			headModelBind = allHeadModel.getElementsByTagName('bind')[`b_${ questionId }`],
			allHeadModelInstanceData = allHead.getElementsByTagName('data')[0],
			parentHMIDataGroup,
			headModelInstanceDataQuestion = `<${ questionId }/>`;

		console.log('parentBodyGroup:', parentBodyGroup);
		console.log('bodyQuestion:', bodyQuestion);
		console.log('inputType:', inputType);
		//set params
		params['label'] = `${ code } ${ title }`;
		params['id'] = questionId;
		params['ref'] = bodyQuestion.getAttribute('ref').replace(`/${ questionId }`, '');

		if(inputType.includes('select_')){
			if(inputType !== inputTypeOld){
				//set the TAG node
				params['tag'] = inputTypes[inputType];
				//add the NEW element before the OLD one.
				if(undefined !== parentBodyGroup)
					parentBodyGroup.insertBefore(this.#buildSelect(params), bodyQuestion);
				else
					allBody.insertBefore(this.#buildSelect(params), bodyQuestion);
				//remove the OLD element, this way the NEW element will keep the position of the OLD one.
				bodyQuestion.remove();
				//set BIND option attribute
				headModelBind.setAttribute('option', params.optionIndex);
			}
			else {
				//remove all the OLD ITEMS if any
				const items = Array.from(bodyQuestion.getElementsByTagName('item'));
				for (let i = 0; i < items.length; i++) { items[i].remove(); }
				//build the NEW ITEMS
				params.options.forEach((data, index)=>{
					//create it
					const item = this.#getXMLElementFromText(
						`<item id="i_${ index }"><label>${ data.label }</label><value>${ data.value }</value></item>`,
						'item');
					//add the ITEM to the QUESTION
					bodyQuestion.appendChild(item);
				});
				//set BIND option attribute
				headModelBind.setAttribute('option', params.optionIndex);
			}
			bodyQuestion.getElementsByTagName('label')[0].textContent = `${ code } ${ title }`;
			bodyQuestion.getElementsByTagName('hint')[0].textContent = `${ hint }`;
		}
		else{
			//add the NEW element before the OLD one.
			if(undefined !== parentBodyGroup)
				parentBodyGroup.insertBefore( this.#buildInput(params), bodyQuestion );
			else
				allBody.insertBefore(this.#buildInput(params), bodyQuestion);
			//remove the OLD element, this way the NEW element will keep the position of the OLD one.
			bodyQuestion.remove();
		}
		headModelBind.setAttribute('type', dataType);
		if(this.#debug) console.groupEnd();
	}
	relocateNode(){
		const allBody = this.#odkXformObject.getElementsByTagName('h:body')[0],
			allHead = this.#odkXformObject.getElementsByTagName('h:head')[0],
			allHeadModel = allHead.getElementsByTagName('model')[0],
			allHeadModelData = allHeadModel.getElementsByTagName('data')[0];

		console.log('nodeRelocation:', this.#nodeRelocation);
		if(undefined !== this.#nodeRelocation && null !== this.#nodeRelocation){
			const { toMoveNodeId, closestNodeId, containerId, } = this.#nodeRelocation,
				toMoveNodeBody = allBody.querySelector(`[id*="${ toMoveNodeId }"]`),
				containerNodeBody = allBody.querySelector(`[id*="${ containerId }"]`),
				toMoveNodeData = allHeadModelData.getElementsByTagName(`${ toMoveNodeId }`)[0],
				containerNodeData = allHeadModelData.getElementsByTagName(`${ containerId }`)[0],
				toMoveNodeBind = allHeadModel.querySelector(`[id*="${ toMoveNodeId }"]`);

			if(undefined === closestNodeId){ // runs only if it is relocated at the end of the container.
				console.log('last element');
				containerNodeData.appendChild(toMoveNodeData);
				console.log('containerId:', containerId);
				let lastNodeBindOnTheLevel = allHeadModel.querySelectorAll(`[nodeset*="${ containerId }"]`)[
						allHeadModel.querySelectorAll(`[nodeset*="${ containerId }"]`).length -1
					],
					level = containerId.split('_'),
					nextSibling = lastNodeBindOnTheLevel.nextSibling;
					level = `${ level[0] }_${ level[1] }`;
				let containerIdOld = toMoveNodeBind.getAttribute('nodeset').substring(
					toMoveNodeBind.getAttribute('nodeset').indexOf(level),
					toMoveNodeBind.getAttribute('nodeset').length
				);

				containerIdOld = containerIdOld.substring(0, containerIdOld.indexOf('/'));
				toMoveNodeBind.setAttribute(
					'nodeset',
					toMoveNodeBind.getAttribute('nodeset').replace(containerIdOld, containerId)
				);

				toMoveNodeBody.setAttribute(
					'ref',
					toMoveNodeBody.getAttribute('ref').replace(containerIdOld, containerId)
				);
				containerNodeBody.appendChild(toMoveNodeBody);

				if(undefined !== nextSibling && null !== nextSibling){
					allHeadModel.insertBefore(toMoveNodeBind, nextSibling);
				}
				else{
					allHeadModel.appendChild(toMoveNodeBind);
				}
				//test = test.getElementsByTagName(`bind:last-child`);
				console.log('all:', allHeadModel);
				console.log('lastNodeBindOnTheLevel:', lastNodeBindOnTheLevel);

				console.log('MOVED:', this.getXFormString());
				this.#nodeRelocation = null;
			}
			else { // runs for every other scenario.
				console.log('every scenario');
				const closestNodeBody = allBody.querySelector(`[id*="${ closestNodeId }"]`),
					closestNodeData = allHeadModelData.getElementsByTagName(`${ closestNodeId }`)[0],
					closestNodeBind = allHeadModel.querySelector(`[id*="${ closestNodeId }"]`);

				console.log('containerNodeData:', containerNodeData);
				console.log('toMoveNodeData:', toMoveNodeData);
				console.log('closestNodeData:', closestNodeData);
				containerNodeData.insertBefore(toMoveNodeData, closestNodeData);
				if(toMoveNodeBind.getAttribute('nodeset').includes(containerId)){
					containerNodeBody.insertBefore(toMoveNodeBody, closestNodeBody);
					allHeadModel.insertBefore(toMoveNodeBind, closestNodeBind);
				}
				else {
					let level = containerId.split('_');
					level = `${ level[0] }_${ level[1] }`;
					let containerIdOld = toMoveNodeBind.getAttribute('nodeset').substring(
						toMoveNodeBind.getAttribute('nodeset').indexOf(level),
						toMoveNodeBind.getAttribute('nodeset').length
					);
					containerIdOld = containerIdOld.substring(0, containerIdOld.indexOf('/'));
					toMoveNodeBind.setAttribute(
						'nodeset',
						toMoveNodeBind.getAttribute('nodeset').replace(containerIdOld, containerId)
					);
					toMoveNodeBody.setAttribute(
						'ref',
						toMoveNodeBody.getAttribute('ref').replace(containerIdOld, containerId)
					);
					containerNodeBody.insertBefore(toMoveNodeBody, closestNodeBody);
					allHeadModel.insertBefore(toMoveNodeBind, closestNodeBind);
				}
				console.log('MOVED:', this.getXFormString());
				this.#nodeRelocation = null;
			}
		}
	}

	/*endregion*/
}