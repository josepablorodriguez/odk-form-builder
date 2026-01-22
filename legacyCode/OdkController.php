<?php

namespace App\Controllers;

use App\Ihub\orm\Project;
use App\Ihub\Shared;
use DOMDocument;
//use JsonException;
use Exception;
use JsonException;
use \Medoo\Medoo;
use OdkApiHandler\OdkApiHandler;
use Psr\Http\Message\ResponseInterface;
use \Slim\Http\Request as Request;
use \Slim\Http\Response as Response;

class OdkController extends Controller
{
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 */
	public function CustomForms(Request $request, Response $response): Response{
		$access['api']['odk'] = $this->AuthController->checkPermission($_SESSION["USER"], 'odk');
		if (!$access['api']['odk']['get']) {
			$this->view->getEnvironment()->addGlobal('title', 'Access Denied');
			$this->view->getEnvironment()->addGlobal('body_message', 'Your username does not have access to this section. If you need access to this section please contact the system administrator.');
			$this->view->getEnvironment()->addGlobal('path', $this->router->pathFor('hub.home'));
			return $this->view->render($response, '/hub/denied.twig');
		}

		$is_admin = $this->AuthController->checkRole("administrator");
		$account = $this->database->get("ihub_clients", ["rid", "name"], ["rid" => $_SESSION["USER"]["client"]]);
		//BREADCRUMBS
		$title = $_SESSION["USER"]["customization"]["titles"]["custom_schemes"];
		$letter = substr($title, 0, 1);
		$this->setBreadcrumb(
			$account["name"]."",
			null,
			false,
			"<sup class='ihub-breadcrumb_sup' data-ihub-fulltext='{$title}' data-ihub-letter='{$letter}'></sup>");

		$this->view->getEnvironment()->addGlobal('access', $access);
		$this->view->getEnvironment()->addGlobal('is_admin', $is_admin);
		$this->view->getEnvironment()->addGlobal('account', $account);
		$this->view->getEnvironment()->addGlobal('locale', $_SESSION["USER"]["locale"]);
		$this->view->getEnvironment()->addGlobal('client_rid', $_SESSION['USER']['client']);
		$this->view->getEnvironment()->addGlobal('language_file', $_SESSION['USER']['language_file']);
		return $this->view->render($response, '/odk/custom_forms.twig');
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 */
	public function CustomFormNew(Request $request, Response $response): Response{
		$odkCustomForm = [
			"client" => $_SESSION["USER"]["client"],
		];

		$standard_params = [
			"client" => $_SESSION["USER"]["client"],
			"for_benchmark" => true,
		];

		$no_levels_text = str_replace(
			'%INDICATORS%',
			$odkCustomForm['indicator']."(s)",
			$this->languages['no_custom_form_levels_indicators_only']."",
		);

		$select = [
			"search_input_message" => [
				"no_results_found" => $this->languages['no_results_found'],
				"check_your_spelling" => $this->languages['check_your_spelling'],
			],
			"levels" => [
				0 => [
					"value" => "",
					"text" => $this->languages["please_select"],
					"selected" => 1,
				],
				1 => [
					"value" => 1,
					"text" => 1,
					"selected" => 0,
				],
				2 => [
					"value" => 2,
					"text" => 2,
					"selected" => 0,
				],
				3 => [
					"value" => 3,
					"text" => 3,
					"selected" => 0,
				],
				4 => [
					"value" => 0,
					"text" => $no_levels_text,
					"selected" => 0,
				]
			],
			"standard_search" => $this->HubController->StandardsForAutocomplete($standard_params),
		];

		$url = [

		];

		$this->view->getEnvironment()->addGlobal('odkCustomForm', $odkCustomForm);
		$this->view->getEnvironment()->addGlobal('select_json_utf8', utf8_encode(json_encode($select)));
		$this->view->getEnvironment()->addGlobal('csrf', [
			'getTokenNameKey' => $this->csrf->getTokenNameKey(),
			'getTokenName' => $this->csrf->getTokenName(),
			'getTokenValueKey' => $this->csrf->getTokenValueKey(),
			'getTokenValue' => $this->csrf->getTokenValue()
		]);
		return $this->view->render($response, '/odk/custom_form_details.twig');
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 */
	public function CustomFormEdit(Request $request, Response $response): Response{
		$access = $this->AuthController->checkPermission($_SESSION["USER"], "scheme");
		$access["api"]["odk"] = $this->AuthController->checkPermission($_SESSION["USER"], "odk");
		if (!$access["api"]["odk"]["put"]) {
			$this->view->getEnvironment()->addGlobal('title', 'Access Denied');
			$this->view->getEnvironment()->addGlobal('body_message', 'Your username does not have access to this section. If you need access to this section please contact the system administrator.');
			$this->view->getEnvironment()->addGlobal('path', $this->router->pathFor('hub.home'));
			return $this->view->render($response, '/hub/denied.twig');
		}
		$odkCustomForm["rid"] = $request->getAttribute("scheme_rid");
		$odkCustomForm = $this->database->get("ihub_schemes",
			[
				"rid",
				"name",
				"type",
				"levels[Int]",
				"acronym",
				"level_one",
				"level_two",
				"level_three",
				"level_four",
				"indicator",
				"performance",
				"icon",
				"benchmark[Int]",
				"standards[JSON]",
				"client",
				"version",
				"active[Int]",
			],
			[
				"rid" => $odkCustomForm["rid"],
				"isdeleted" => 0
			]);

		if(null != $odkCustomForm and $odkCustomForm["benchmark"])
			$odkCustomForm["standards"] = array_combine($odkCustomForm["standards"],$odkCustomForm["standards"]);

		$standard_params = [
			"client" => $_SESSION["USER"]["client"],
			"for_benchmark" => true,
		];

		$no_levels_text = str_replace(
			'%INDICATORS%',
			$odkCustomForm['indicator']."(s)",
			$this->languages['no_custom_form_levels_indicators_only']."",
		);
		if($odkCustomForm["levels"] === 0)
			$odkCustomForm["levels_text"] = $no_levels_text;
		else
			$odkCustomForm["levels_text"] = $odkCustomForm["levels"];

		$select = [
			"search_input_message" => [
				"no_results_found" => $this->languages['no_results_found'],
				"check_your_spelling" => $this->languages['check_your_spelling'],
			],
			"levels" => [
				0 => [
					"value" => "",
					"text" => $this->languages["please_select"],
					"selected" => 1,
				],
				1 => [
					"value" => 1,
					"text" => 1,
					"selected" => 0,
				],
				2 => [
					"value" => 2,
					"text" => 2,
					"selected" => 0,
				],
				3 => [
					"value" => 3,
					"text" => 3,
					"selected" => 0,
				],
				4 => [
					"value" => 0,
					"text" => $no_levels_text,
					"selected" => 0,
					]
			],
			"standard_search" => $this->HubController->StandardsForAutocomplete($standard_params),
		];

		//BREADCRUMBS
		$title = $_SESSION["USER"]["customization"]["titles"]["custom_scheme"];
		$letter = substr($title, 0, 1);
		$this->setBreadcrumb(
			$odkCustomForm["name"]."",
			null,
			false,
			"<sup class='ihub-breadcrumb_sup' data-ihub-fulltext='{$title}' data-ihub-letter='{$letter}'></sup>");

		$this->view->getEnvironment()->addGlobal('odkCustomForm', $odkCustomForm);
		$this->view->getEnvironment()->addGlobal('select_json_utf8', utf8_encode(json_encode($select)));
		$this->view->getEnvironment()->addGlobal('csrf', [
			'getTokenNameKey' => $this->csrf->getTokenNameKey(), 'getTokenName' => $this->csrf->getTokenName(),
			'getTokenValueKey' => $this->csrf->getTokenValueKey(), 'getTokenValue' => $this->csrf->getTokenValue()
		]);
		return $this->view->render($response, '/odk/custom_form_details.twig');
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return void
	 */
	public function CustomFormDelete(Request $request, Response $response){

	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 */
	public function CustomFormDeleteElement(Request $request, Response $response): Response{
		$elements_contained_in_it = $request->getParams();

		return $this->view->render($response, '/odk/custom_form_delete_element.twig');
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 */
	public function CustomFormSave(Request $request, Response $response): Response{
		$access = $this->AuthController->checkPermission($_SESSION["USER"], 'scheme');
		$access['api']['odk'] = $this->AuthController->checkPermission($_SESSION["USER"], 'odk');
		if (!$access['api']['odk']['post']) {
			$this->view->getEnvironment()->addGlobal('title', 'Access Denied');
			$this->view->getEnvironment()->addGlobal('body_message', 'Your username does not have access to this section. If you need access to this section please contact the system administrator.');
			$this->view->getEnvironment()->addGlobal('path', $this->router->pathFor('hub.home'));
			return $this->view->render($response, '/hub/denied.twig');
		}

		$odkCustomForm = $request->getParam('odkCustomForm');

		//$odkCustomForm["benchmark"] = (array_key_exists("benchmark", $odkCustomForm));
		$odkCustomForm["benchmark"] = ($odkCustomForm["benchmark"] ?? "off") === "on";
		//$odkCustomForm["active"] = (array_key_exists("active", $odkCustomForm));
		$odkCustomForm["active"] = ($odkCustomForm["active"] ?? "off") === "on";
		if($odkCustomForm["benchmark"])
			$odkCustomForm["standards"] = json_encode(explode(",", $odkCustomForm["standards"]));
		else
			$odkCustomForm["standards"] = "[]";
		$odkCustomForm["modified_by"] = $_SESSION["USER"]["id"];
		$odkCustomForm["modified_date"] = time();

		$oa_handler = null;

		if(strlen($odkCustomForm["rid"]) === 26){
			//EDIT
			$this->database->update("ihub_schemes", $odkCustomForm, ["rid" => $odkCustomForm["rid"]]);
		}
		else{
			//NEW
			$odkCustomForm["created_by"] = $_SESSION["USER"]["id"];
			$odkCustomForm["created_date"] = time();
			//ODK
			if(array_key_exists("odktk", $_SESSION["USER"]) and
				strlen($_SESSION["USER"]["odktk"]) > 0) {
				$odk_params = [
					"client" => $_SESSION["USER"]["client"],
					"name" => "ODK Central",
				];
				$odk_config = $this->SetupController->ApiServiceGet($odk_params);
				if(count($odk_config) > 0){
					$oa_admin_credentials = $this->SetupController->ApiServiceAdminCredentials($odk_config["ua"]);
					$oa_admin_handler = new OdkApiHandler($odk_config);
					$oa_admin_handler->authentication()->logIn($oa_admin_credentials);
					$client_name = $this->database->get("ihub_clients", "name", ["rid" => $odk_params["client"]]);
					$builder_odk_project = $oa_admin_handler->project()->get(["name" => $client_name . "_Builder_Project"]);
					if(count($builder_odk_project) === 0) {
						$request_data = [
							"data" => ["name" => $client_name . "_Builder_Project"],
						];
						$builder_odk_project = $oa_admin_handler->project()->add($request_data);
						//$builder_odk_project = $oa_admin_handler->project()->get(["name" => $client_name . "_Builder_Project"]);
					}
					$odkCustomForm["odk_builder_project"] = $builder_odk_project["id"];
					$request_data = [
						"id" => $builder_odk_project["id"],
						"role" => $oa_admin_handler->role()::PROJECT_MANAGER_ROLE,
						"actor" => $oa_admin_handler->user()->get(["email" => $_SESSION["USER"]["email"]])[0]["id"],
					];
					$oa_admin_handler->project()->assignment()->add($request_data);
					$oa_admin_handler->authentication()->logOut();
					$odk_config["token"] = $_SESSION["USER"]["odktk"];
					$oa_handler = new OdkApiHandler($odk_config);
				}
			}
			$shared = new Shared();
			$shared->SetDatabase($this->database);
			$newForm = $shared->insert("scheme", $odkCustomForm, false);
			$odkCustomForm["rid"] = $newForm["rid"];
			$odkCustomForm["xml"] =
				'<?xml version="1.0" encoding="UTF-8"?>'.
					'<h:html xmlns="http://www.w3.org/2002/xforms" xmlns:ev="http://www.w3.org/2001/xml-events" '.
					'xmlns:h="http://www.w3.org/1999/xhtml" xmlns:jr="http://openrosa.org/javarosa" '.
					'xmlns:odk="http://www.opendatakit.org/xforms" xmlns:orx="http://openrosa.org/xforms" '.
					'xmlns:xsd="http://www.w3.org/2001/XMLSchema">'.
					'<h:head>'.
						'<h:title value="noVal">'.$odkCustomForm["name"].'</h:title>'.
						'<model odk:xforms-version="1.0.0">'.
							'<instance data-odk-instance="primary">'.
								'<data id="'.$odkCustomForm["rid"].'" version="noVer">'.
									'<start/>'.
									'<end/>'.
									'<today/>'.
									'<username/>'.
									'<meta>'.
										'<instanceID/>'.
									'</meta>'.
								'</data>'.
							'</instance>'.
							'<bind nodeset="/data/meta/instanceID" type="string" readonly="true()" calculate="concat(\'uuid:\', uuid())"/>'.
							'<bind jr:preload="timestamp" jr:preloadParams="start" nodeset="/data/start" type="dateTime"/>'.
							'<bind jr:preload="timestamp" jr:preloadParams="end" nodeset="/data/end" type="dateTime"/>'.
							'<bind jr:preload="date" jr:preloadParams="today" nodeset="/data/today" type="date"/>'.
							'<bind jr:preload="property" jr:preloadParams="username" nodeset="/data/username" type="string"/>'.
						'</model>'.
					'</h:head>'.
					'<h:body>'.
					'</h:body>'.
				'</h:html>';

			$this->database->update("ihub_schemes", $odkCustomForm, ["rid" => $odkCustomForm["rid"]]);

			$requestData = [
				"xml_form_id" => $odkCustomForm["rid"],
				"project_id" => $odkCustomForm["odk_builder_project"],
				"form" => $odkCustomForm["xml"],
			];
			$result = $oa_handler->form()->create($requestData);
			$result = $oa_handler->form()->draft($requestData);
		}

		$this->view->getEnvironment()->addGlobal('access', $access);
		return $response->withRedirect($this->router->pathFor('odk.custom.forms'));
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 */
	public function CustomFormBuilder(Request $request, Response $response): Response{
		$odkCustomForm["rid"] = $request->getAttribute("scheme_rid");
		//$this->Dump($odkCustomForm["rid"], "rid", false);
		$odkCustomForm = $this->database->get("ihub_schemes",
			[
				"rid",
				"client",
				"name",
				"version[Int]",
				"acronym",
				"odk[Int]",
				"active[Int]",
				"type[Int]",
				"levels[Int]",
				"customization[JSON]",
				"level_one",
				"level_two",
				"level_three",
				"level_four",
				"indicator",
				"performance",
				"xml",
				"instruments",
				"odk_builder_project",
				"reference_link",
			],["rid" => $odkCustomForm["rid"]]);

		//we might need to create a CLEANING method to change every special character that causes trouble.
		if(null !== $odkCustomForm["xml"] and strlen($odkCustomForm["xml"]) > 0){
			$odkCustomForm["xml"] = str_replace("&oacute;", "&amp;oacute;", $odkCustomForm["xml"]);
		}
		//$this->Dump($odkCustomForm, "scheme", true, "v");
		switch($odkCustomForm["levels"]) {
			case 4: $odkCustomForm["questionContainer"] = "ihub-cf-level_four"; break;
			case 3: $odkCustomForm["questionContainer"] = "ihub-cf-level_three"; break;
			case 2: $odkCustomForm["questionContainer"] = "ihub-cf-level_two"; break;
			case 1: $odkCustomForm["questionContainer"] = "ihub-cf-level_one"; break;
			case 0: $odkCustomForm["questionContainer"] = "ihub-custom-form-builder-main"; break;
		}
		$odk_params = [
			"client" => $_SESSION["USER"]["client"],
			"name" => "ODK Central",
		];
		$odk_config = $this->SetupController->ApiServiceGet($odk_params);
		$odk_config['token'] = $_SESSION["USER"]["odktk"];
		//$this->Dump($odk_config, "odk_config", false);
		$oa_handler = new OdkApiHandler($odk_config);
		$requestData = [
			"xml_form_id" => $odkCustomForm["rid"],
			"form" => $odkCustomForm["rid"],
			"project_id" => $odkCustomForm["odk_builder_project"],
			"project" => $odkCustomForm["odk_builder_project"],
		];
		$odkCustomForm["preview"] = $oa_handler->form()->get($requestData);

		/*$this->Dump([
			"requestData" => $requestData,
			"preview" => $odkCustomForm["preview"],
		]);//*/

		$params = [
			"data_type" => [
				"language" => $_SESSION["USER"]["language_system"],
				"category" => "data_type",
			],
			"input_type" => [
				"language" => $_SESSION["USER"]["language_system"],
				"category" => "input_type",
			],
			"select_one" => [
				"language" => $_SESSION["USER"]["language_system"],
				"category" => "select_one",
			],
			"select_multiple" => [
				"language" => $_SESSION["USER"]["language_system"],
				"category" => "select_multiple",
			],
		];

		$select = [
			"search_input_message" => [
				"no_results_found" => $this->languages['no_results_found'],
				"check_your_spelling" => $this->languages['check_your_spelling'],
			],
			"data-odk-data-type" => $this->OdkTypesForAutocomplete($params["data_type"]),
			"data-odk-input-type" => $this->OdkTypesForAutocomplete($params["input_type"]),
			"data-odk-select-one" => $this->OdkTypesForAutocomplete($params["select_one"]),
			"data-odk-select-multiple" => $this->OdkTypesForAutocomplete($params["select_multiple"]),
		];

		//BREADCRUMBS
		$title = $_SESSION["USER"]["customization"]["titles"]["custom_scheme"];
		$letter = substr($title, 0, 1);
		$this->setBreadcrumb(
			$odkCustomForm["name"]."",
			null,
			false,
			"<sup class='ihub-breadcrumb_sup' data-ihub-fulltext='{$title}' data-ihub-letter='{$letter}'></sup>");

		//return $this->Dump($odkCustomForm, "form", true, "json", $response);

		$this->view->getEnvironment()->addGlobal("odkCustomForm", $odkCustomForm);
		$this->view->getEnvironment()->addGlobal("input_data_json", utf8_encode(json_encode($select)));
		$this->view->getEnvironment()->addGlobal('csrf', [
			'getTokenNameKey' => $this->csrf->getTokenNameKey(),
			'getTokenName' => $this->csrf->getTokenName(),
			'getTokenValueKey' => $this->csrf->getTokenValueKey(),
			'getTokenValue' => $this->csrf->getTokenValue()
		]);
		return $this->view->render($response, "/odk/custom_form_builder.twig");
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return ResponseInterface|Response
	 */
	public function CustomFormBuildSave(Request $request, Response $response){
		$access = $this->AuthController->checkPermission($_SESSION["USER"], "scheme");
		$access["api"]["odk"] = $this->AuthController->checkPermission($_SESSION["USER"], "odk");
		if (!$access["api"]["odk"]["post"]) {
			$this->view->getEnvironment()->addGlobal("title", "Access Denied");
			$this->view->getEnvironment()->addGlobal("body_message", "Your username does not have access to this section. If you need access to this section please contact the system administrator.");
			$this->view->getEnvironment()->addGlobal("path", $this->router->pathFor("hub.home"));
			return $this->view->render($response, "/hub/denied.twig");
		}

		$params = $request->getParams();
		$params["xml"] = urldecode($params["xml"]);
		$this->database->update("ihub_schemes", ["xml" => null], ["rid" => $params["rid"]]);
		$this->database->update("ihub_schemes", $params, ["rid" => $params["rid"]]);

		$odkCustomForm = $this->database->get("ihub_schemes", "*", ["rid" => $params["rid"]]);
		if(array_key_exists("odktk", $_SESSION["USER"]) and
			strlen($_SESSION["USER"]["odktk"]) > 0) {
			$odk_params = [
				"client" => $_SESSION["USER"]["client"],
				"name" => "ODK Central",
			];
			$odk_config = $this->SetupController->ApiServiceGet($odk_params);
			$odk_config["token"] = $_SESSION["USER"]["odktk"];
			$oa_handler = new OdkApiHandler($odk_config);
			$requestData = [
				"form" => $odkCustomForm["rid"],
				"project" => $odkCustomForm["odk_builder_project"],
				"data" => $odkCustomForm["xml"],
			];

			$result = $oa_handler->form()->draft($requestData);
		}

		return $response->withJson($params);
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 */
	public function GetOptions(Request $request, Response $response): Response{

		$category = $request->getAttribute("category");
		$names = explode(',', $request->getAttribute("items"));

		$items = $this->database->select('ihub_odk_metadata',
			[
				'name(value)',
				$_SESSION["USER"]["language_system"].'(label)',
			],[
				"isdeleted" => 0,
				"category" => $category,
				"name" => $names,
			]);
		//$this->HubController->Dump($items);
		$data = [
			"items" => $items,
			"result" => "success",
		];
		return $response->withJson($data);
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 */
	public function CustomFormQRCode(Request $request, Response $response): Response{
		$requestData['xml_form_id'] = $request->getAttribute('scheme_rid');
		$requestData['project_id'] = $request->getParam('project');
		$draft_qr_code = [
			'qrSource' => '',
		];

		//$this->OdkGetMobileQRCode();

		if(array_key_exists("odktk", $_SESSION["USER"]) and
			strlen($_SESSION["USER"]["odktk"]) > 0) {
			$odk_params = [
				"client" => $_SESSION["USER"]["client"],
				"name" => "ODK Central",
			];

			$odk_config = $this->SetupController->ApiServiceGet($odk_params);
			$odk_config['token'] = $_SESSION["USER"]["odktk"];
			$oa_handler = new OdkApiHandler($odk_config);

			$requestData["user_name"] = $_SESSION['USER']['firstname'] . ' ' . $_SESSION['USER']['lastname'];
			//$user = $oa_handler->project()->getAppUserByName($requestData);
			$project = $oa_handler->project()->get(["id" => $requestData["project_id"]]);
			$form = $oa_handler->form()->getById($requestData);

			$requestData["project_name"] = $project["name"];
			//$requestData["token"] = $user['token'];
			$requestData["token"] = 'dpJydQpwqpC3CCo8p4OIAFnp2ANFCPS!wFU6Qq$DYJeVqZwH$DVN8H6VaLLleiIG'; // this ID needs to be stored
			$requestData["xml_form_title"] = $form['name'];

			try {
				$draft_qr_code = $oa_handler->form()->getDraftQRCode($requestData);
				$test = ''; //use to test the encrypted string from a ODK Central QR code
				//$this->OdkDecryptConfigSettings($test);
			} catch (JsonException $e) {
				$this->HubController->Dump($e, 'json exception error');
			}
		}

		$this->view->getEnvironment()->addGlobal('qrSource', $draft_qr_code['qrSource']);
		return $this->view->render($response, '/odk/custom_form_qr_code.twig');
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 */
	public function CustomSchemes(Request $request, Response $response): Response{
		$client = $request->getAttribute('client_rid');
		//schemes
		$schemes = $this->database->select("ihub_schemes",[
			"rid",
			"acronym",
			"name" => Medoo::raw("CONCAT(`ihub_schemes`.`name`, ' [v', `ihub_schemes`.`version`,'] (',`ihub_schemes`.`acronym`, ')')"),
		],[
			"client" => $client,
			"odk" => 1,
			"isdeleted" => 0,
		]);
		foreach($schemes as $idx => $scheme){
			$schemes[$idx]["name"] = str_replace("[v1] ", "", $scheme["name"]);
		}

		return $response->write(json_encode($schemes));
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return ResponseInterface
	 */
	public function ObjectList(Request $request, Response $response): ResponseInterface{
		$object = $request->getAttribute("object");
		$object_name = $request->getParam("name");
		$result["view_path"] = "";

		if(strlen($_SESSION["USER"]["odktk"]) > 0){
			$odk_params = [
				"client" => $_SESSION["USER"]["client"],
				"name" => "ODK Central",
			];
			$odk_config = $this->SetupController->ApiServiceGet($odk_params);
			$odk_config["token"] = $_SESSION["USER"]["odktk"];
			$oa_handler = new OdkApiHandler($odk_config);

			switch ($object){
				case "project":{
					$result["data"] = $oa_handler->project()->get(["forms" => true]);
					foreach($result["data"] as $index => $prj){
						if(strpos($prj["description"], $_SESSION["USER"]["client"]) === false){
							unset($prj[$index]);
						}
					}

					$result["view_path"] = "/project/odk_projects.twig";
					$result["objects"] = "projects";
					$result["info_message"] = $this->replaceCustomLabels("",
						[
							"%PROJECT%" => "project",
							"%PROJECTS%" => "projects",
						],
						$this->languages["odk_link_project_message"]);
					$result["info_message"] = str_replace("%PROJECT_NAME%", $object_name, $result["info_message"]);
					break;
				}
			}

			$this->view->getEnvironment()->addGlobal($result["objects"], $result["data"]);
			$this->view->getEnvironment()->addGlobal("message", $result["info_message"]);
		}
		return $this->view->render($response, $result["view_path"]);
	}
	/**
	 * @param Request $request
	 * @param Response $response
	 * @return Response
	 * @throws Exception
	 */
	public function SyncProjectSubmissions(Request $request, Response $response): Response{
		$rid = $request->getAttribute("rid");
		//PROJECT
		$project = new Project($this->database, [], $_SESSION["USER"]);
		$project->fetch($rid);
		$result = [
			"status" => null,
			"content" => [
				"projectName" => $project->get("name"),
			],
			"count" => 0,
		];
		$data = [
			"organization" => $project->get("organization"),
			"project" => $project->get("rid"),
			"processes" => [],
			"operation" => [],
			"plots" => [],
			"operation_processes" => [],
			"plot_processes" => [],
		];
		//ODK
		$odk_config = $this->SetupController->ApiServiceGet([
			"client" => $_SESSION["USER"]["client"],
			"name" => "ODK Central",
		]);
		$odk_config["token"] = $_SESSION["USER"]["odktk"];
		$odk = new OdkApiHandler($odk_config);
		//SUBMISSIONS
		$submission_api = $odk->submission([
			"project" => $project->get("odk_id"),
			"form" => $project->get("scheme_rid"),
		]);
		$submissions = $submission_api->get();
		foreach($submissions as $idx => $submission){
			if("rejected" === $submission["reviewState"]){
			//if($submission_api::RECEIVED_STATE !== $submission["reviewState"]){
				unset($submissions[$idx]);
				continue;
			}
			$submission_api->setId($submission["instanceId"]);
			$xml_string = $submission_api->get(["xml" => true]);
			$xml = simplexml_load_string($xml_string);
			//Producer - Operation - Process
			$producer = (string)$xml->xpath("//*[local-name() = 'producer']")[0];
			$operation = (string)$xml->xpath("//*[local-name() = 'operation']")[0];
			$operation = explode(",", $operation);
			$process = $operation[1];
			$operation = $operation[0];
			//Questions
			$matches = $xml->xpath("//*[substring(local-name(), 1, 13) = 'question_iS02']");
			$successful_updates = 0;
			foreach($matches as $match){
				$indicator = str_replace("question_", "", $match->getName());

				$successful_updates += $this->database->update("ihub_process_custom_indicators",
					["performance" => (string)$match],
					[
						"indicator" => $indicator,
						"process" => $process,
					]
				)->rowCount();
			}
			if(count($matches) === $successful_updates){
				$result["count"]++;
			}
			/*$submission["date"] = substr($submission["updatedAt"], 0, 10);
			$submission["auditor"]  = $odk->appUser();
			$this->database->update("ihub_tools",
				[
					"metadata" => $this->database::raw("JSON_SET(IFNULL(`metadata`, '{}'), '$.odk.submission', {$submission["instanceId"]})"),
					"visit_date" => $submission["date"],

				],[

				]);*/
			$data["processes"][] = $process;
			$data["operation"][] = $operation;
			$data["operation_processes"][$operation] = $process;

			$submission_api->setId($submission["instanceId"]);
			$submission_api->comment()->add([
				"project" => $project->get("odk_id"),
				"form" => $project->get("scheme_rid"),
				"submission" => $submission["instanceId"],
				"data" => $data,
			]);
			$submission_api->update(["data" => ["state" => $submission_api::EDITED_STATE,]]);
		}

		if($result["count"] === count($submissions)){
			$result["status"] = "success";
		}
		else{
			$result["status"] = "info";
		}
		return $response->write(json_encode($result));
	}

	///public function

	//functions

	/**
	 * @param $params
	 * @return array
	 */
	public function OdkTypesForAutocomplete($params): array {
		//records in database MUST have the "short" options AFTER the "normal" option to assure overwrite.
		return $this->database->select("ihub_odk_metadata",[
				"[>]ihub_odk_metadata(short)" => ["name" => "name"],
			],[
				"ihub_odk_metadata.name" =>[ //necessary to ensure the "short" version overwrites the "normal" version.
				"ihub_odk_metadata.name(value)",
				"ihub_odk_metadata.category_items(items)",
				"ihub_odk_metadata.".$params["language"]."(label)",
				"short.".$params["language"]."(short)",
				"ihub_odk_metadata.isdeleted(selected)[Int]",
				],
			],[
				"ihub_odk_metadata.category" => $params["category"],
				"ihub_odk_metadata.isdeleted" => 0,
			]);
	}

	/**
	 * @param string $data
	 * @return array
	 */
	public function OdkDecryptConfigSettings(string $data): array {
		$test = base64_decode($data);
		//$this->HubController->Dump($test, '65_decode', false);
		$test = zlib_decode($test);
		//$this->HubController->Dump($test, 'zlib_decode', false);
		$test = json_decode($test, true);
		//$this->HubController->Dump($test, 'json_decode');
		return $test;
	}

	/**
	 * @return void
	 */
	public function OdkGetMobileQRCode(){
		// Initial cURL request to fetch the login page and potentially get a CSRF token or other necessary hidden inputs
		$ch = curl_init();
		curl_setopt($ch, CURLOPT_URL, 'https://odk.san.eco/#/login?next=%2F');
		curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
		curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
		curl_setopt($ch, CURLOPT_COOKIEJAR, 'cookie.txt');  // Store cookies
		curl_setopt($ch, CURLOPT_COOKIEFILE, 'cookie.txt');  // Retrieve cookies
		$html = curl_exec($ch);

		$this->HubController->Dump($html);
// If your site uses a CSRF token or any hidden input, you'll need to extract it here.
// Let's say the token is in a hidden input like: <input type="hidden" name="csrf_token" value="sometoken" />
// We can use regex or simple string functions to get it.
// This is just a simple example using regex:
		preg_match('/<input type="hidden" name="csrf_token" value="(.*?)"/', $html, $matches);
		$csrfToken = $matches[1];

// Now, login using cURL
		$postFields = [
			'username' => 'yourUsername',
			'password' => 'yourPassword',
			//'csrf_token' => $csrfToken  // If you extracted a CSRF token, add it to the post fields
		];

		curl_setopt($ch, CURLOPT_URL, 'https://yourwebsite.com/login'); // The URL to which the login form submits
		curl_setopt($ch, CURLOPT_POST, true);
		curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($postFields));
		$response = curl_exec($ch);

		curl_close($ch);

		echo $response; // This will be the content of the page after the login attempt.

	}
}
