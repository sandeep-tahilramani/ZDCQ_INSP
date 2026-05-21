/*global QUnit*/

sap.ui.define([
	"zzitelligence/labs/dc/qualityinsp/zdcqins/controller/QualityInsp.controller"
], function (Controller) {
	"use strict";

	QUnit.module("QualityInsp Controller");

	QUnit.test("I should test the QualityInsp controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
