sap.ui.define([
  "sap/ui/core/mvc/Controller"
], (BaseController) => {
  "use strict";

  return BaseController.extend("zzitelligence.labs.dc.qualityinsp.zdcqins.controller.ResultsRecord", {

      oSelInputRow: null,
      onInit() {
        this.router = sap.ui.core.UIComponent.getRouterFor(this);
		this.router.attachRoutePatternMatched(this._handleRouteMatched, this);
      },
      _handleRouteMatched: function (evt) {
		var viewname = evt.getParameter("name");
		if (viewname == "ResultsRecord") {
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
					oView.byId("form").setModel(jsonModel, "formList");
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

			//Binding Characteristic Table
			sap.ui.core.BusyIndicator.show();
			oModel.read("/DisplayCharacteristicsSet", {
				filters: aFilters1,
				method: "GET",
				success: function (response) {
					sap.ui.core.BusyIndicator.hide();
					$.each(response.results, function (key, value) {
						value.IndexD = 0;
						value.CodeGrp;
					});
					var setD = $.extend({}, response);
					var jsonModel = new sap.ui.model.json.JSONModel();
					jsonModel.setData({
						charset: setD.results
					});
					// sha
					for (var i = 0; i < jsonModel.getData().charset.length; i++) {
						jsonModel.getData().charset[i].Inspected = 1;
					}
					// sha
					oView.setModel(jsonModel, "charList");
					if (response.results.length > 0) {
						oView.byId("save").setEnabled(true);
					} else {
						oView.byId("save").setEnabled(false);
					}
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
		}
	},

	validRange: function (oEvent) {
		var oView = this.getView();
		var that = this;
		var contextPath = oEvent.getSource().getParent().getParent().getBindingContextPath();
		this.context = new sap.ui.model.Context(this.oView.getModel("charList"), contextPath);
		var value = oEvent.getParameter("value");
		var rangeField = oEvent.oSource;
		if (!value || isNaN(value)) {
			rangeField.setValueState(sap.ui.core.ValueState.Error);
			var enterRange = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("ENTERRANGE", this);
			rangeField.setValueStateText(enterRange);
		} else {
			rangeField.setValueState(sap.ui.core.ValueState.None);
		}
		var lowlimit = this.context.getProperty("LwTolLmt");
		var upperlimit = this.context.getProperty("UpTolLmt");
		var charmodel = oView.getModel("charList");
		var selectedRecord = charmodel.getData().charset[that.context.sPath.split("/")[2]];
		if (value < parseFloat(lowlimit) || value > parseFloat(upperlimit)) {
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

						selectedRecord.IndexD = 0;
						charmodel.refresh(true);
					}
				}),
				endButton: new sap.m.Button({
					text: rejectBtn,
					type: 'Reject',
					press: function () {
						dialog.close();
						selectedRecord.IndexD = 1;
						charmodel.refresh(true);
					}
				}),
				afterClose: function () {
					dialog.destroy();
				}
			});

			dialog.open();

		} else {
			selectedRecord.IndexD = 0;
		}
		this.changeResult(oEvent);
	},

	changeResult: function (oEvent) {
		var resValue = oEvent.getParameter("value");
		var resEle = oEvent.oSource;
		var oView = this.getView();
		var charModel = oView.getModel("charList");
		var oModel = oView.getModel();
		var data = charModel.getData().charset;
		var inpId = oEvent.getSource().getId();
		var inpIndex = inpId[inpId.length - 1];
		var upperLimit = parseFloat(data[inpIndex].UpTolLmt);
		var lowerLimit = parseFloat(data[inpIndex].LwTolLmt);
		resValue = parseFloat(resValue);
		//if (!resValue || resValue == 0 || resValue > upperLimit || resValue < 0) {
		if (!resValue || resValue == 0 || resValue < 0) {
			resEle.setValueState(sap.ui.core.ValueState.Error);
			resEle.setValueStateText("Result should not be zero or blank");
		} else {
			resEle.setValueState(sap.ui.core.ValueState.None);
		}

	},

	changeInspect: function (oEvent) {
		var insValue = oEvent.getParameter("value");
		var insField = oEvent.oSource;
		var resultinputField = insField.getParent().getCells()[4].getItems()[0];
		var resultvalueField = insField.getParent().getCells()[4].getItems()[1];
		if (isNaN(insValue)) {
			insField.setValueState(sap.ui.core.ValueState.Error);
			var validInspect = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("VALIDINSPECT", this);
			insField.setValueStateText(validInspect);
			resultinputField.setEnabled(false).setValue("");
			resultvalueField.setEnabled(false).setValue("");
		} else if (!insValue) {
			resultinputField.setEnabled(false);
			resultvalueField.setEnabled(false);
			insField.setValueState(sap.ui.core.ValueState.None);
		} else {
			resultinputField.setEnabled(true);
			resultvalueField.setEnabled(true);
			insField.setValueState(sap.ui.core.ValueState.None);
		}
		//PS2020 - 678

		var oView = this.getView();
		var charModel = oView.getModel("charList");
		var data = charModel.getData().charset;
		var inpId = oEvent.getSource().getId();
		var inpIndex = inpId[inpId.length - 1];
		var upperLimit = parseFloat(data[inpIndex].UpTolLmt);
		var lowerLimit = parseFloat(data[inpIndex].LwTolLmt);
		insValue = parseFloat(insValue);
		if (!insValue || insValue == 0 || insValue < 0) {
			insField.setValueState(sap.ui.core.ValueState.Error);
			insField.setValueStateText("Inspection Value should not be zero or blank");
		} else {
			insField.setValueState(sap.ui.core.ValueState.None);
		}
		//PS2020 - 678
	},

	handleValueHelpResult: function (oEvent) {
		oSelInputRow = oEvent.getSource().getParent().getParent();
		var inp = oEvent.getSource();
		var contextPath = oEvent.getSource().getParent().getParent()
			.getBindingContextPath();
		this.charcontext = new sap.ui.model.Context(this.oView.getModel("charList"),
			contextPath);
		var MastChar = this.charcontext.getProperty("MstrChar");
		var InspectionLot = this.charcontext.getProperty("Prueflos");
		var Oper = this.charcontext.getProperty("Vornr");

		var aFilters = [];
		var oFilter1 = new sap.ui.model.Filter("Mkmnr", "EQ", MastChar);
		var oFilter2 = new sap.ui.model.Filter("Prueflos", "EQ", InspectionLot);
		aFilters.push(oFilter1, oFilter2);

		if (oEvent) {
			this.inputId = oEvent.getSource().getId();
			// create value help dialog
			if (!this._valueHelpResultDialog) {
				this._valueHelpResultDialog = sap.ui.xmlfragment(
					"zzitelligence.labs.dc.qualityinsp.fragment.resultDialog", this);
			}
			var oModel = this.getView().getModel();
			var jsModel = new sap.ui.model.json.JSONModel();
			sap.ui.core.BusyIndicator.show();
			// getting the Agreement type data
			oModel.read("/QualitativeDetailsSet", {
				filters: aFilters,
				method: "GET",
				success: function (response) {
					sap.ui.core.BusyIndicator.hide();
					jsModel.setData({
						resultF4helpSet: response.results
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

			this._valueHelpResultDialog.setModel(jsModel, "resultList");
			this.getView().addDependent(this._valueHelpResultDialog);
			// open value help dialog filtered by the input value
			this._valueHelpResultDialog.open();
			var dialogagg = this._valueHelpResultDialog.getAggregation('_dialog');
			dialogagg.setEndButton(new sap.m.Button({
				text: "Reset",
				press: function (evt) {
					inp.setValue("");
					evt.getSource().getParent().close();
				}
			}));

		}
	},
	_handleValueHelpResultSearch: function (evt) {
		var sValue = evt.getParameter("value");
		var oFilter = new sap.ui.model.Filter("Kurztext",
			sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
		var oFilter1 = new sap.ui.model.Filter("Code",
			sap.ui.model.FilterOperator.Contains, sValue
			.toUpperCase());
		evt.getSource().getBinding("items").filter([new sap.ui.model.Filter([oFilter, oFilter1], false)]);
	},
	_handleValueHelpResultClose: function (evt) {
		var that = this;
		var oSelectedItem = evt.getParameter("selectedItem");
		var resultField = oSelInputRow.getCells()[4].getItems()[1];
		var oView = this.getView();

		var charmodel = oView.getModel("charList");
		this.context = this.charcontext;
		if (oSelectedItem) {
			resultField.setValueState(sap.ui.core.ValueState.None);
			var resultInput = oView.byId(this.inputId);
			resultInput.setValue(oSelectedItem.getTitle());
			var selectedRecord = charmodel.getData().charset[that.context.sPath.split("/")[2]];
			var info = oSelectedItem.getInfo();
			selectedRecord.CodeGrp = oSelectedItem.getDescription();
			if (info == "A") {
				selectedRecord.IndexD = 0;
			} else {
				selectedRecord.IndexD = 1;
			}
		} else {
			/*
					      resultField.setValueState(sap.ui.core.ValueState.Error);
					      var rangeMsg = i18nModel.getProperty('SELECTRANGE');
					      resultField.setValueStateText(rangeMsg);
					    */
		}
		evt.getSource().getBinding("items").filter([]);
	},

	_onSave: function (oEvent) {
		var oView = this.getView();
		var charModel = oView.getModel("charList");
		var oModel = oView.getModel();
		var data = charModel.getData().charset;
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

			if (data[i].Flag == "") {
				charObj.Qflag = "";
			} else {
				charObj.Qflag = "X";
			}

			if (charObj.Qflag == "") {
				charObj.Result = data[i].Result;
			} else {
				charObj.CodeGrp = data[i].CodeGrp;
				charObj.Result = data[i].Result.split("-")[0];
			}

			//choose Accept or Reject based on selectedIndex
			if (data[i].IndexD == 0) {
				charObj.Flag = "A";
			} else {
				charObj.Flag = "R";
			}
			charCollection.push(charObj);
		}

		// PS2020 - 678
		var tb = oView.byId("charTable");
		var successCount = 0;
		for (var l = 0; l < tb.getItems().length; l++) {
			var inspValue = parseFloat(tb.getItems()[l].getCells()[3].getValue());
			var inspEle = tb.getItems()[l].getCells()[3];
			var resValue = parseFloat(tb.getItems()[l].getCells()[4].getItems()[0].getValue());
			var resEle = tb.getItems()[l].getCells()[4].getItems()[0];
			var upperLimit = parseFloat(data[l].UpTolLmt);
			var lowerLimit = parseFloat(data[l].LwTolLmt);
			var range = lowerLimit + "-" + upperLimit;
			//if (!inspValue || inspValue === 0 || inspValue > upperLimit || inspValue < 0) {
			if (!inspValue || inspValue === 0 || inspValue < 0) {
				inspEle.setValueState(sap.ui.core.ValueState.Error);
				inspEle.setValueStateText("Inspection Value should should not be zero or blank");
			} else {
				inspEle.setValueState(sap.ui.core.ValueState.None);
				successCount++;
			}
			//if (!resValue || resValue === 0 || resValue > upperLimit || resValue < 0) {
			if (!resValue || resValue === 0 || resValue < 0) {
				resEle.setValueState(sap.ui.core.ValueState.Error);
				resEle.setValueStateText("Result should not be zero or blank");
			} else {
				resEle.setValueState(sap.ui.core.ValueState.None);
				successCount++;
			}

		}
		// PS2020 - 678

		var formModel = oView.byId("form").getModel("formList");
		oEntry.WtTicketNum = formModel.getData()[0].WtTicketNum;
		oEntry.ItemNum = formModel.getData()[0].ItemNum;
		oEntry.Prueflos = formModel.getData()[0].Prueflos;
		oEntry.ResultsRecordItemSet = charCollection;
		var that = this;
		if (oError > 0) {
			var dialogMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("VALIDINSPECT", this);
			sap.m.MessageBox.alert(dialogMsg);
		} else {
            var charCount = data.length * 2; 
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