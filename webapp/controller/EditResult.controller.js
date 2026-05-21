sap.ui.define([
  "sap/ui/core/mvc/Controller"
], (BaseController) => {
  "use strict";

  return BaseController.extend("zzitelligence.labs.dc.qualityinsp.zdcqins.controller.EditResult", {
      onInit() {
        this.router = sap.ui.core.UIComponent.getRouterFor(this);
		this.router.attachRoutePatternMatched(this._handleRouteMatched, this);
		this.Count;
      },
      getI18nValue: function (sKey) {
		return this.getView().getModel("i18n").getProperty(sKey);
	},

	_handleRouteMatched: function (evt) {
		this.Count = 0;
		var viewname = evt.getParameter("name");
		if (viewname == "EditResult") {
			var oView = this.getView();
			var wtTicketNum = evt.getParameter("arguments").obj1;
			var itemNo = evt.getParameter("arguments").obj2;
			var insLot = evt.getParameter("arguments").obj3;
			var aFilters = [];
			var oFilter1 = new sap.ui.model.Filter("WtTicketNum", "EQ", wtTicketNum);
			var oFilter2 = new sap.ui.model.Filter("ItemNum", "EQ", itemNo);
			var oFilter3 = new sap.ui.model.Filter("Prueflos", "EQ", insLot);
			aFilters.push(oFilter1, oFilter2);

			var aFilters1 = [];
			aFilters1.push(oFilter3);
			var oModel = oView.getModel();
			//Binding Header Data
			sap.ui.core.BusyIndicator.show();
		     oModel.read("/ReadItemDataSet", {
				filters: aFilters,
				method: "GET",
				success: function (response) {
					sap.ui.core.BusyIndicator.hide();
					var jsonModel = new sap.ui.model.json.JSONModel(response.results);
					//oView.byId("udForm").setModel(jsonModel, "udformList");
					oView.setModel(jsonModel, "udformList");
				},
				error: function (oError) {
					sap.ui.core.BusyIndicator.hide();
					if (oError.name) {
						sap.m.MessageBox.show(oError.name, sap.m.MessageBox.Icon.ERROR);
					} else {
						var obj = JSON.parse(oError.responseText);
						sap.m.MessageBox.show(obj.error.message.value, sap.m.MessageBox.Icon.ERROR);
					}
				}
			}); 
			//Binding Table Data
			sap.ui.core.BusyIndicator.show();
			oModel.read("/EditResultSet", { 
				filters: aFilters1,
				method: "GET",
				success: function (response) {
					sap.ui.core.BusyIndicator.hide();
					var jsonModel = new sap.ui.model.json.JSONModel();
					jsonModel.setData({
						udset: response.results
					});

					for (var i = 0; i < jsonModel.oData.udset.length; i++) {
						var resStatus = jsonModel.oData.udset[i].Evaluation;
						var result = jsonModel.oData.udset[i].Result;
						var spec = jsonModel.oData.udset[i].Specification;
						if (resStatus === "A") {
							jsonModel.oData.udset[i].Evaluation = 0;
						} else {
							jsonModel.oData.udset[i].Evaluation = 1;
						}
						jsonModel.oData.udset[i].Result = parseFloat(result);
						jsonModel.oData.udset[i].Specification = spec.replace("%", "");

					}
					oView.setModel(jsonModel, "udList");
				},
				error: function (oError) {
					sap.ui.core.BusyIndicator.hide();
					if (oError.name) {
						sap.m.MessageBox.show(oError.name, sap.m.MessageBox.Icon.ERROR);
					} else {
						var obj = JSON.parse(oError.responseText);
						sap.m.MessageBox.show(obj.error.message.value, sap.m.MessageBox.Icon.ERROR);
					}
				}
			});
			//Set model To the Qty Field
			var mModel = new sap.ui.model.json.JSONModel(jQuery.sap.getModulePath("zzitelligence.labs.dc.qualityinsp.model.stockModel", ".json"));
			oView.setModel(mModel, "qty");
		}
	},

	validRange: function (oEvent) {
		var resValue = oEvent.getParameter("value");
		var that = this;
		var contextPath = oEvent.getSource().getParent().getBindingContextPath();
		this.context = new sap.ui.model.Context(this.oView.getModel("udList"), contextPath);
		var resEle = oEvent.oSource;
		var oView = this.getView();
		var charModel = oView.getModel("udList");
		var oModel = oView.getModel();
		var data = charModel.oData.udset;
		var inpId = oEvent.getSource().getId();
		var inpIndex = inpId[inpId.length - 1];
		var spec = data[inpIndex].Specification.trim();
		var strArr = spec.split("-");
		var upperLimit = parseFloat(strArr[1].trim());
		var lowerLimit = parseFloat(strArr[0].trim());
		resValue = parseFloat(resValue);
		if (!resValue || resValue == 0 || resValue < 0) {
			resEle.setValueState(sap.ui.core.ValueState.Error);
			resEle.setValueStateText("Result should not be zero or blank");
		} else {
			resEle.setValueState(sap.ui.core.ValueState.None);
		}

		if (!resValue || isNaN(resValue)) {
			resEle.setValueState(sap.ui.core.ValueState.Error);
			var enterRange = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("ENTERRANGE", this);
			resEle.setValueStateText(enterRange);
		} else {
			resEle.setValueState(sap.ui.core.ValueState.None);
		}
		//charmodel = oView.getModel("udList");
		var selectedRecord = charModel.oData.udset[that.context.sPath.split("/")[2]];
		if (resValue < lowerLimit || resValue > upperLimit) {
			var dialogInfo = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("DIALOGINFO", this);
			var rangeMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("RANGEMSG", this);
			var acceptBtn = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("ACCEPT", this);
			var rejectBtn = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("REJECT", this);
			var dialog = new sap.m.Dialog({
				title: dialogInfo,
				type: 'Message',
				content: new sap.m.Text({
					text: rangeMsg
				}),
				beginButton: new sap.m.Button({
					text: acceptBtn,
					type: 'Accept',
					press: function () {
						dialog.close();
						selectedRecord.Evaluation = 0;
						charModel.refresh(true);
					}
				}),
				endButton: new sap.m.Button({
					text: rejectBtn,
					type: 'Reject',
					press: function () {
						dialog.close();
						selectedRecord.Evaluation = 1;
						charModel.refresh(true);
					}
				}),
				afterClose: function () {
					dialog.destroy();
				}
			});

			dialog.open();

		} else {
			selectedRecord.Evaluation = 0;
		}
		this.changeResult(oEvent);
	},

	changeResult: function (oEvent) {
		var resValue = oEvent.getParameter("value");
		var resEle = oEvent.oSource;
		var oView = this.getView();
		var charModel = oView.getModel("udList");
		var oModel = oView.getModel();
		var data = charModel.oData.udset;
		var inpId = oEvent.getSource().getId();
		var inpIndex = inpId[inpId.length - 1];
		var spec = data[inpIndex].Specification.trim();
		var strArr = spec.split("-");
		var upperLimit = parseFloat(strArr[1].trim());
		var lowerLimit = parseFloat(strArr[0].trim());
		resValue = parseFloat(resValue);
		if (!resValue || resValue == 0 || resValue < 0) {
			resEle.setValueState(sap.ui.core.ValueState.Error);
			resEle.setValueStateText("Result should not be zero or blank");
		} else {
			resEle.setValueState(sap.ui.core.ValueState.None);
		}
	},

	//Edit Result Posting
	_onUpdate: function () {
		var oView = this.getView();
		var charModel = oView.getModel("udList");
		var oModel = oView.getModel();
		var data = charModel.oData.udset;
		var oEntry = {};
		var oError = 0;
		var charCollection = [];
		for (var i = 0; i < data.length; i++) {
			var charObj = {};
			charObj.Prueflos = data[i].Prueflos;
			charObj.MstrChar = data[i].MstrChar;
			charObj.CharDescr = data[i].CharDescr;
			charObj.Merknr = data[i].Merknr;
			// charObj.Specification = data[i].LwTolLmt.trim()+"-"+data[i].UpTolLmt.trim();
			charObj.Merknr = data[i].Merknr;
			if (data[i].Inspected) {
				if (!isNaN(data[i].Inspected)) {
					charObj.InspQty = parseInt(data[i].Inspected);
				} else {
					oError++;
				}
			} else {
				charObj.InspQty = 0;
			}

		/*	if (data[i].Flag == "") {
				charObj.Qflag = "";
			} else {
				charObj.Qflag = "X";
			} */
			var resString = data[i].Result;
			if(resString) {
				resString = resString.toString();
			}
            charObj.Qflag = "";
			if (charObj.Qflag == "") {
				charObj.Result = resString;
			} else {
				charObj.CodeGrp = data[i].CodeGrp;
				charObj.Result = resString;
			}

			//choose Accept or Reject based on selectedIndex
			if (data[i].Evaluation == 0) {
				charObj.Flag = "A";
			} else {
				charObj.Flag = "R";
			}
			charCollection.push(charObj);
		}

		// PS2020 - 678
		var tb = oView.byId("udTable");
		var successCount = 0;
		for (var l = 0; l < tb.getItems().length; l++) {
			var resValue = parseFloat(tb.getItems()[l].getCells()[2].getValue());
			var resEle = tb.getItems()[l].getCells()[2];
			if (!resValue || resValue === 0 || resValue < 0) {
				resEle.setValueState(sap.ui.core.ValueState.Error);
				resEle.setValueStateText("Result should not be zero or blank");
			} else {
				resEle.setValueState(sap.ui.core.ValueState.None);
				successCount++;
			}
		}  
		// PS2020 - 678

		var formModel = oView.byId("udForm").getModel("udformList");
		oEntry.WtTicketNum = formModel.getData()[0].WtTicketNum;
		oEntry.ItemNum = formModel.getData()[0].ItemNum;
		oEntry.Prueflos = formModel.getData()[0].Prueflos;
		oEntry.ResultsRecordItemSet = charCollection;
		var that = this;
		if (oError > 0) {
			var dialogMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("VALIDINSPECT", this);
			sap.m.MessageBox.alert(dialogMsg);
		} else {
            var charCount = tb.getItems().length;
			if (successCount >= charCount) {
				var saveRecord = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("SAVERECORD", this);
				var dialogInfo = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("DIALOGINFO", this);
				sap.ui.core.BusyIndicator.show();
				oModel.create("/ResultsRecordHeaderSet", oEntry, {
					success: function (response) {
						sap.ui.core.BusyIndicator.hide();
						sap.m.MessageBox.alert(saveRecord, {
							title: dialogInfo,
							onClose: function () {
								that.router.navTo("qualityInsp");
							}
						});
					},
					error: function (oError) {
						sap.ui.core.BusyIndicator.hide();
						if (oError.name) {
							sap.m.MessageBox.show(oError.name, sap.m.MessageBox.Icon.ERROR);
						} else {
							var obj = JSON.parse(oError.responseText);
							sap.m.MessageBox.show(obj.error.message.value, sap.m.MessageBox.Icon.ERROR);
						}
					}
				});
			} else {
				sap.m.MessageBox.show("Inspected / Result value should not be zero or blank", sap.m.MessageBox.Icon.ERROR);
				return;
			}
		}

	},

	_onNavBack: function (oEvent) {
		this.router.navTo("qualityInsp");
	}

	/**
	 * Similar to onAfterRendering, but this hook is invoked before the controller's
	 * View is re-rendered (NOT before the first rendering! onInit() is used for
	 * that one!).
	 *
	 * @memberOf view.InspectionLot
	 */
	// onBeforeRendering: function() {
	//
	// },
	/**
	 * Called when the View has been rendered (so its HTML is part of the document).
	 * Post-rendering manipulations of the HTML could be done here. This hook is the
	 * same one that SAPUI5 controls get after being rendered.
	 *
	 * @memberOf view.InspectionLot
	 */
	// onAfterRendering: function() {
	//
	// },
	/**
	 * Called when the Controller is destroyed. Use this one to free resources and
	 * finalize activities.
	 *
	 * @memberOf view.InspectionLot
	 */
	// onExit: function() {
	//
	// }
  });
});