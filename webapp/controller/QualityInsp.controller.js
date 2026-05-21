sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/TablePersoController",
   "zzitelligence/labs/dc/qualityinsp/zdcqins/util/Formatter",
    "zzitelligence/labs/dc/qualityinsp/zdcqins/util/demoService"
], function (
    Controller,
    MessageBox,
    TablePersoController,
    Formatter,
    demoService
) {
    "use strict";

    return Controller.extend("zzitelligence.labs.dc.qualityinsp.zdcqins.controller.QualityInsp", {
        onInit() {
            this.router = sap.ui.core.UIComponent.getRouterFor(this);
		    this.router.attachRoutePatternMatched(this._handleRouteMatched, this);

            // Initializing Demo Perso Service for All table Tab
            this._oTPC = new sap.m.TablePersoController({
                table: this.getView().byId("inspTable"),
                // specify the first part of persistence ids e.g.
                // 'demoApp-productsTable-dimensionsCol'
                componentName: "demoPersoApp",
                persoService: demoService,
            }).activate();

            this.frmGr = false;
        },
        _handleRouteMatched: function (evt) {
            if ("qualityinsp" !== evt.getParameter("name")) {
                return;
            }
            this.getView().getModel().refresh(true);

            var plant, WtNum;

            //if parameters are coming from cross application
            if (sap.ushell && sap.ushell.Container && sap.ushell.Container.getService && !this.frmGr) {
                var u = sap.ushell.Container.getService("URLParsing");
                var urlparts = u.getShellHash(location.href);
                var parameters = u.parseParameters(urlparts);
                if (parameters.Plant && parameters.WtNum) {
                    plant = parameters.Plant[0];
                    WtNum = parameters.WtNum[0];
                }
                if (plant && WtNum) {

                    this.getView().byId("plant").setValue(plant);
                    this.getView().byId("fromWTN").setValue(WtNum);
                    this.getView().byId("fromWTN").setEnabled(true);
                    this.getView().byId("status").setSelectedKey("03");
                    this.statuscode = "03";
                    this.handleSearch();
                }

            }

            //
            if (!this.getView().byId('plant').getValue()) {
                var viw = this.getView();
                var oSuccess = function (response) {
                    sap.ui.core.BusyIndicator.hide();
                    viw.byId('plant').setValue(response.EvParameterValue);
                    viw.byId("fromWTN").setEnabled(true);
                    viw.byId("fromMat").setEnabled(true);
                    viw.byId("fromInsLot").setEnabled(true);
                    if (!viw.byId('stDate').getValue());
                    viw.byId('stDate').setValue(sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "YYYY-MM-dd"
                    }).format(response.EvDate));
                    if (!viw.byId('endDate').getValue())
                        viw.byId('endDate').setValue(sap.ui.core.format.DateFormat.getDateTimeInstance({
                            pattern: "YYYY-MM-dd"
                        }).format(response.EvDate));

                };
                var oError = function (error) {
                    sap.ui.core.BusyIndicator.hide();
                    if (error.name) {
                        sap.m.MessageBox.show(error.name, sap.m.MessageBox.Icon.ERROR);
                    } else {
                        var oXmlData = error.responseText;
                        var oXMLModel = new sap.ui.model.xml.XMLModel();
                        oXMLModel.setXML(oXmlData);
                        var otext = oXMLModel.getProperty("/message");
                        sap.m.MessageBox.show(otext, sap.m.MessageBox.Icon.ERROR);
                    }
                };
                sap.ui.core.BusyIndicator.show();
                this.getView().getModel().read("/usr_paramSet('')", {
                    success: oSuccess,
                    error: oError
                });
            }

		},

		//valuehelpFiled for Plant
		valueHelpPlant: function (oEvent) {
			this.inputId = oEvent.getSource().getId();
			var inp = oEvent.getSource();
			// create value help dialog
			if (!this._valueHelpplantDialog) {
				this._valueHelpplantDialog = sap.ui.xmlfragment(
					"zzitelligence.labs.dc.qualityinsp.fragment.zdcqins.plantDialog", this);
			}

			this.getView().addDependent(this._valueHelpplantDialog);
			// open value help dialog filtered by the input value
			this._valueHelpplantDialog.open();
			var that = this;
			var dialogagg = this._valueHelpplantDialog.getAggregation('_dialog');
			dialogagg.setEndButton(new sap.m.Button({
				text: "Reset",
				press: function (evt) {
					inp.setValue("");
					var oView = that.getView();
					oView.byId("plant").setValue("");
					oView.byId("plantname").setValue("");
					oView.byId("fromWTN").setValue("").setEnabled(false);
					oView.byId("toWTN").setValue("").setEnabled(false);
					oView.byId("fromMat").setValue("").setEnabled(false);
					oView.byId("toMat").setValue("").setEnabled(false);
					oView.byId("fromInsLot").setValue("").setEnabled(false);
					oView.byId("toInsLot").setValue("").setEnabled(false);
					evt.getSource().getParent().close();
				}
			}));
		},
		_valueHelpPlantSearch: function (evt) {
			var sValue = evt.getParameter("value");
			if (sValue) {
				var oFilter = new sap.ui.model.Filter("Werks", sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
				var oFilter1 = new sap.ui.model.Filter("Name1", sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
				evt.getSource().getBinding("items").filter([oFilter, oFilter1], false);
			} else {
				evt.getSource().getBinding("items").filter();
			}

		},

		_valueHelpPlantClose: function (evt) {
			var oSelectedItem = evt.getParameter("selectedItem");
			var oView = this.getView();

			if (oSelectedItem) {
				oView.byId("tabBar").setVisible(false);
				oView.byId("inspbtn").setVisible(false);
				oView.byId("udbtn").setVisible(false);

				var plantInput = this.getView().byId(this.inputId);
				plantInput.setValue(oSelectedItem.getTitle());
				oView.byId("plantname").setValue(oSelectedItem.getDescription());
				oView.byId("fromWTN").setValue("").setValueState(sap.ui.core.ValueState.None);
				oView.byId("toWTN").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);
				oView.byId("fromMat").setValue("").setValueState(sap.ui.core.ValueState.None);
				oView.byId("toMat").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);
				oView.byId("fromInsLot").setValue("").setValueState(sap.ui.core.ValueState.None);
				oView.byId("toInsLot").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);

				oView.byId("fromWTN").setEnabled(true);
				oView.byId("fromMat").setEnabled(true);
				oView.byId("fromInsLot").setEnabled(true);
				oView.byId("plant").setValueState(sap.ui.core.ValueState.None);
				oView.byId("searchbtn").setEnabled(true);
			} else {
				oView.byId(this.inputId).setValue("");
				oView.byId("plantname").setValue("");
			}
		},

		//valuehelpFiled for Weight Ticket No
		valueHelpWeightTctNo: function (oEvent) {
			var plant = this.getView().byId("plant").getValue();
			this.inputId = oEvent.getSource().getId();
			var inp = oEvent.getSource();
			// create value help dialog
			if (!this._valueHelpweightTctDialog) {
				this._valueHelpweightTctDialog = sap.ui.xmlfragment(
					"zzitelligence.labs.dc.qualityinsp.fragment.zdcqins.weightTctDialog", this);
			}

			var oFilter = new sap.ui.model.Filter("Werks", "EQ", plant);
			this._valueHelpweightTctDialog.bindAggregation("items", {
				path: "/WeighTicketF4HelpSet",
				filters: oFilter,
				factory: function (sId) {
					return new sap.m.StandardListItem({
						title: "{WtTicketNum}"
					});
				}
			});

			this.getView().addDependent(this._valueHelpweightTctDialog);
			// open value help dialog filtered by the input value
			this._valueHelpweightTctDialog.open();
			var that = this;
			var dialogagg = this._valueHelpweightTctDialog.getAggregation('_dialog');
			dialogagg.setEndButton(new sap.m.Button({
				text: "Reset",
				press: function (evt) {
					inp.setValue("");
					var oView = that.getView();
					if (oView.byId("fromWTN").getValue()) {
						oView.byId("toWTN").setValue("");
					} else {
						oView.byId("toWTN").setValue("").setEnabled(false);
					}
					that.onWTChange();
					evt.getSource().getParent().close();
				}
			}));
		},
		_valueHelpWeightTctNoSearch: function (evt) {
			var sValue = evt.getParameter("value");
			var oFilter = new sap.ui.model.Filter("WtTicketNum", sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
			evt.getSource().getBinding("items").filter([oFilter]);
		},

		_valueHelpWeightTctNoClose: function (evt) {
			var oSelectedItem = evt.getParameter("selectedItem");
			var oView = this.getView();
			if (oSelectedItem) {
				oView.byId("tabBar").setVisible(false);
				oView.byId("inspbtn").setVisible(false);
				oView.byId("udbtn").setVisible(false);

				var ticketInput = this.getView().byId(this.inputId);
				ticketInput.setValue(oSelectedItem.getTitle());
				this.onWTChange();
			}
		},

	//valuehelpFiled for Material No
	valueHelpMaterial: function (oEvent) {
		var plant = this.getView().byId("plant").getValue();
		this.inputId = oEvent.getSource().getId();
		var inp = oEvent.getSource();
		// create value help dialog
		if (!this._valueHelpMaterialDialog) {
			this._valueHelpMaterialDialog = sap.ui.xmlfragment(
				"zzitelligence.labs.dc.qualityinsp.fragment.zdcqins.materialDialog", this);
		}
		var oFilter = new sap.ui.model.Filter("Werks", "EQ", plant);
		this._valueHelpMaterialDialog.bindAggregation("items", {
			path: "/PlantWiseMaterialF4HelpSet",
			filters: oFilter,
			factory: function (sId) {
				return new sap.m.StandardListItem({
					title: "{Matnr}",
					description: "{Maktg}"
				});
			}
		});

		this.getView().addDependent(this._valueHelpMaterialDialog);
		// open value help dialog filtered by the input value
		this._valueHelpMaterialDialog.open();
		var that = this;
		var dialogagg = this._valueHelpMaterialDialog.getAggregation('_dialog');
		dialogagg.setEndButton(new sap.m.Button({
			text: "Reset",
			press: function (evt) {
				inp.setValue("");
				var oView = that.getView();
				if (oView.byId("fromMat").getValue()) {
					oView.byId("toMat").setValue("");
				} else {
					oView.byId("toMat").setValue("").setEnabled(false);
				}
				that.onMatChange();
				evt.getSource().getParent().close();
			}
		}));
	},
	_valueHelpMaterialSearch: function (evt) {
		var sValue = evt.getParameter("value");
		var oFilter = new sap.ui.model.Filter("Matnr", sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
		var oFilter1 = new sap.ui.model.Filter("Maktg", sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
		evt.getSource().getBinding("items").filter([oFilter, oFilter1]);
	},

	_valueHelpMaterialClose: function (evt) {
		var oView = this.getView();
		var oSelectedItem = evt.getParameter("selectedItem");
		if (oSelectedItem) {
			oView.byId("tabBar").setVisible(false);
			oView.byId("inspbtn").setVisible(false);
			oView.byId("udbtn").setVisible(false);

			var materialInput = this.getView().byId(this.inputId);
			materialInput.setValue(oSelectedItem.getTitle());
			this.onMatChange();
		}
	},

	//valuehelpFiled for Vendor
	valueHelpVendor: function (oEvent) {
		this.inputId = oEvent.getSource().getId();
		var inp = oEvent.getSource();
		// create value help dialog
		if (!this._valueHelpVendorDialog) {
			this._valueHelpVendorDialog = sap.ui.xmlfragment(
				"zzitelligence.labs.dc.qualityinsp.fragment.zdcqins.vendorDialog", this);
		}

		var oModel = this.getView().getModel();
		var jsModel = new sap.ui.model.json.JSONModel();
		sap.ui.core.BusyIndicator.show();
		// getting the Agreement type data
		oModel.read("/VendorF4HelpSet", {
			method: "GET",
			success: function (response) {
				sap.ui.core.BusyIndicator.hide();
				jsModel
					.setData({
						vendorF4helpSet: response.results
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

		this._valueHelpVendorDialog.setModel(jsModel, "vendorList");

		this.getView().addDependent(this._valueHelpVendorDialog);
		// open value help dialog filtered by the input value
		this._valueHelpVendorDialog.open();
		var dialogagg = this._valueHelpVendorDialog.getAggregation('_dialog');
		dialogagg.setEndButton(new sap.m.Button({
			text: "Reset",
			press: function (evt) {
				inp.setValue("");
				evt.getSource().getParent().close();
			}
		}));
	},
	_valueHelpVendorSearch: function (evt) {
		var sValue = evt.getParameter("value");
		var oFilter = new sap.ui.model.Filter("Lifnr", sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
		var oFilter1 = new sap.ui.model.Filter("Mcod1", sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
		evt.getSource().getBinding("items").filter(new sap.ui.model.Filter([oFilter, oFilter1], false));
	},

	_valueHelpVendorClose: function (evt) {
		var oSelectedItem = evt.getParameter("selectedItem");
		var oView = this.getView();
		if (oSelectedItem) {
			oView.byId("tabBar").setVisible(false);
			oView.byId("inspbtn").setVisible(false);
			oView.byId("udbtn").setVisible(false);
			var vendorInput = this.getView().byId(this.inputId);
			vendorInput.setValue(oSelectedItem.getTitle());
		}
	},

	//valuehelpFiled for Inspection Lot
	valueHelpInsLot: function (oEvent) {
		var plant = this.getView().byId("plant").getValue();
		this.inputId = oEvent.getSource().getId();
		var inp = oEvent.getSource();
		// create value help dialog
		if (!this._valueHelpInsLotDialog) {
			this._valueHelpInsLotDialog = sap.ui.xmlfragment(
				"zzitelligence.labs.dc.qualityinsp.fragment.zdcqins.insLotDialog", this);
		}

		var oFilter = new sap.ui.model.Filter("Werks", "EQ", plant);
		this._valueHelpInsLotDialog.bindAggregation("items", {
			path: "/InspF4HelpSet",
			filters: oFilter,
			factory: function (sId) {
				return new sap.m.StandardListItem({
					title: "{Prueflos}"
				});
			}
		});

		this.getView().addDependent(this._valueHelpInsLotDialog);
		// open value help dialog filtered by the input value
		this._valueHelpInsLotDialog.open();
		var that = this;
		var dialogagg = this._valueHelpInsLotDialog.getAggregation('_dialog');
		dialogagg.setEndButton(new sap.m.Button({
			text: "Reset",
			press: function (evt) {
				inp.setValue("");
				var oView = that.getView();
				if (oView.byId("fromInsLot").getValue()) {
					oView.byId("toInsLot").setValue("");
				} else {
					oView.byId("toInsLot").setValue("").setEnabled(false);
				}
				that.onLotChange();
				evt.getSource().getParent().close();
			}
		}));
	},
	_valueHelpInslotSearch: function (evt) {
		var sValue = evt.getParameter("value");
		var oFilter = new sap.ui.model.Filter("Prueflos", sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
		evt.getSource().getBinding("items").filter([oFilter]);
	},

	_valueHelpInslotClose: function (evt) {
		var oView = this.getView();
		var oSelectedItem = evt.getParameter("selectedItem");
		if (oSelectedItem) {
			oView.byId("tabBar").setVisible(false);
			oView.byId("inspbtn").setVisible(false);
			oView.byId("udbtn").setVisible(false);
			var insLotInput = this.getView().byId(this.inputId);
			insLotInput.setValue(oSelectedItem.getTitle());
			this.onLotChange();
		}
	},

	//Select the status Field
	onSelectionChange: function (oEvent) {
		var oView = this.getView();
		if (oEvent.getSource().getSelectedItem().getText()) {
			this.statuscode = oEvent.getSource().getSelectedKey();
			//        oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			oView.byId("searchbtn").setEnabled(true);
			oView.byId("tabBar").setVisible(false);
			oView.byId("inspbtn").setVisible(false);
			oView.byId("udbtn").setVisible(false);
		} else {
			this.statuscode = "";
		}
	},
	//Validating Weight Ticket Fields
	onWTChange: function () {
		var oView = this.getView();
		var fWTNo = oView.byId("fromWTN").getValue();
		var tWTNo = oView.byId("toWTN").getValue();
		var oErrorCount = 0;
		oView.byId("tabBar").setVisible(false);
		oView.byId("inspbtn").setVisible(false);
		oView.byId("udbtn").setVisible(false);
		// Validating From Weight Ticket and To Weight Ticket
		if (fWTNo) {
			oView.byId("toWTN").setEnabled(true);
			oView.byId('fromWTN').setValueState(sap.ui.core.ValueState.None);
			oView.byId("toWTN").setValueState(sap.ui.core.ValueState.None);
		} else {
			if (tWTNo) {
				var wtValid = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("VALIDINPUT", this);
				oView.byId('fromWTN').setValueState(sap.ui.core.ValueState.Error);
				oView.byId('fromWTN').setValueStateText(wtValid);
				oErrorCount++;
			} else {
				oView.byId('fromWTN').setValueState(sap.ui.core.ValueState.None);
				oView.byId("toWTN").setValueState(sap.ui.core.ValueState.None);
			}
		}
		if (fWTNo && tWTNo) {
			if (fWTNo > tWTNo) {
				var fromWTNValid = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("FROMVALID", this);
				var toWTNValid = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("TOVALID", this);
				oView.byId('fromWTN').setValueState(sap.ui.core.ValueState.Error);
				oView.byId('fromWTN').setValueStateText(fromWTNValid);
				oView.byId('toWTN').setValueState(sap.ui.core.ValueState.Error);
				oView.byId('toWTN').setValueStateText(toWTNValid);
				oErrorCount++;
			} else {
				oView.byId('fromWTN').setValueState(sap.ui.core.ValueState.None);
				oView.byId('toWTN').setValueState(sap.ui.core.ValueState.None);
			}
		}

		if (oErrorCount > 0) {
			oView.byId("searchbtn").setEnabled(false);
		} else {
			oView.byId("searchbtn").setEnabled(true);
		}
	},

	//Validating Material Fields
	onMatChange: function () {
		var oView = this.getView();
		var fmatNo = oView.byId("fromMat").getValue();
		var tmatNo = oView.byId("toMat").getValue();
		var oErrorCount = 0;
		oView.byId("tabBar").setVisible(false);
		oView.byId("inspbtn").setVisible(false);
		oView.byId("udbtn").setVisible(false);
		// Validating From Material No and To Material No
		if (fmatNo) {
			oView.byId("toMat").setEnabled(true);
			oView.byId('fromMat').setValueState(sap.ui.core.ValueState.None);
			oView.byId("toMat").setValueState(sap.ui.core.ValueState.None);
		} else {
			if (tmatNo) {
				var matValid = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("VALIDINPUT", this);
				oView.byId('fromMat').setValueState(sap.ui.core.ValueState.Error);
				oView.byId('toMat').setValueStateText(matValid);
				oErrorCount++;
			} else {
				oView.byId('fromMat').setValueState(sap.ui.core.ValueState.None);
				oView.byId("toMat").setValueState(sap.ui.core.ValueState.None);
			}
		}
		if (fmatNo && tmatNo) {
			if (fmatNo > tmatNo) {
				var frommatValid = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("FROMVALID", this);
				var tomatValid = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("TOVALID", this);
				oView.byId('fromMat').setValueState(sap.ui.core.ValueState.Error);
				oView.byId('fromMat').setValueStateText(frommatValid);
				oView.byId('toMat').setValueState(sap.ui.core.ValueState.Error);
				oView.byId('toMat').setValueStateText(tomatValid);
				oErrorCount++;
			} else {
				oView.byId('fromMat').setValueState(sap.ui.core.ValueState.None);
				oView.byId('toMat').setValueState(sap.ui.core.ValueState.None);
			}
		}

		if (oErrorCount > 0) {
			oView.byId("searchbtn").setEnabled(false);
		} else {
			oView.byId("searchbtn").setEnabled(true);
		}
	},

	//Validating Date Fields
	onDateChange: function (oEvent) {
		var oView = this.getView();
		var fromDate = oView.byId("stDate").getValue();
		var toDate = oView.byId("endDate").getValue();
		var valid = oEvent.getParameter("valid");
		oView.byId("tabBar").setVisible(false);
		oView.byId("inspbtn").setVisible(false);
		oView.byId("udbtn").setVisible(false);
		var oErrorCount = 0;
		var validMsg = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("VALIDINPUT", this);
		var todayMsg = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("TODAYMSG", this);
		var fromToValid = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("FROMTOVALID", this);;
		if (valid) {
			var date = oEvent.getSource().getValue();
			if (new Date() < new Date(date)) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
				oEvent.getSource().setValueStateText(todayMsg);
				oErrorCount++;
			} else {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
				if (fromDate) {
					oView.byId('stDate').setValueState(sap.ui.core.ValueState.None);
					oView.byId("endDate").setValueState(sap.ui.core.ValueState.None);
				} else {
					if (toDate) {
						var mandtFrmDate = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("FDATEMANDT", this);
						oView.byId('stDate').setValueState(sap.ui.core.ValueState.Error);
						oView.byId('stDate').setValueStateText(mandtFrmDate);
						oErrorCount++;
					} else {
						oView.byId('stDate').setValueState(sap.ui.core.ValueState.None);
						oView.byId("endDate").setValueState(sap.ui.core.ValueState.None);
					}
				}

				if (fromDate && toDate) {
					if (Date.parse(fromDate) > Date.parse(toDate)) {
						oView.byId('stDate').setValueState(sap.ui.core.ValueState.Error);
						oView.byId('stDate').setValueStateText(fromToValid);
						oView.byId('endDate').setValueState(sap.ui.core.ValueState.Error);
						oView.byId('endDate').setValueStateText(fromToValid);
						oErrorCount++;
					} else {
						oView.byId('stDate').setValueState(sap.ui.core.ValueState.None);
						oView.byId('endDate').setValueState(sap.ui.core.ValueState.None);
					}
				}

			}
		} else {
			oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			oEvent.getSource().setValueStateText(validMsg);
			oErrorCount++;
		}

		if (oErrorCount > 0) {
			oView.byId("searchbtn").setEnabled(false);
		} else {
			oView.byId("searchbtn").setEnabled(true);
		}
	},

	//Validating Inspection Lot Fields
	onLotChange: function () {
		var oView = this.getView();
		var flotNo = oView.byId("fromInsLot").getValue();
		var tlotNo = oView.byId("toInsLot").getValue();
		var oErrorCount = 0;
		oView.byId("tabBar").setVisible(false);
		oView.byId("inspbtn").setVisible(false);
		oView.byId("udbtn").setVisible(false);
		// Validating From Weight Ticket and To Weight Ticket
		if (flotNo) {
			oView.byId("toInsLot").setEnabled(true);
			oView.byId('fromInsLot').setValueState(sap.ui.core.ValueState.None);
			oView.byId("toInsLot").setValueState(sap.ui.core.ValueState.None);
		} else {
			if (tlotNo) {
				var ValidMsg = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("VALIDINPUT", this);
				oView.byId('fromInsLot').setValueState(sap.ui.core.ValueState.Error);
				oView.byId('toInsLot').setValueStateText(ValidMsg);
				oErrorCount++;
			} else {
				oView.byId('fromInsLot').setValueState(sap.ui.core.ValueState.None);
				oView.byId("toInsLot").setValueState(sap.ui.core.ValueState.None);
			}
		}
		if (flotNo && tlotNo) {
			if (flotNo > tlotNo) {
				var fromLotValid = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("FROMVALID", this);
				var toLotValid = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("TOVALID", this);
				oView.byId('fromInsLot').setValueState(sap.ui.core.ValueState.Error);
				oView.byId('fromInsLot').setValueStateText(fromLotValid);
				oView.byId('toInsLot').setValueState(sap.ui.core.ValueState.Error);
				oView.byId('toInsLot').setValueStateText(toLotValid);
				oErrorCount++;
			} else {
				oView.byId('fromInsLot').setValueState(sap.ui.core.ValueState.None);
				oView.byId('toInsLot').setValueState(sap.ui.core.ValueState.None);
			}
		}

		if (oErrorCount > 0) {
			oView.byId("searchbtn").setEnabled(false);
		} else {
			oView.byId("searchbtn").setEnabled(true);
		}
	},

	//Reset Function to get clear all the data
	/*handleReset : function(){
	  var oView = this.getView();
	  oView.byId("plant").setValue("");
	  oView.byId("plantname").setValue("");
	  oView.byId("fromWTN").setValue("").setEnabled(false);
	  oView.byId("toWTN").setValue("").setEnabled(false);
	  oView.byId("fromMat").setValue("").setEnabled(false);
	  oView.byId("toMat").setValue("").setEnabled(false);
	  oView.byId("stDate").setValue("");
	  oView.byId("endDate").setValue("");
	  oView.byId("vendor").setValue("");
	  oView.byId("fromInsLot").setValue("").setEnabled(false);
	  oView.byId("toInsLot").setValue("").setEnabled(false);
	  oView.byId("status").setValue("");
	},*/

	// //Search function to get the list of Inspection Lots
	handleSearch: function () {
		var editStatCode;
		var oView = this.getView();
		var plant = oView.byId("plant").getValue();
		var fWTNo = oView.byId("fromWTN").getValue();
		var tWTNo = oView.byId("toWTN").getValue();
		var fmatNo = oView.byId("fromMat").getValue();
		var tmatNo = oView.byId("toMat").getValue();
		var fromDate = oView.byId("stDate").getValue();
		var toDate = oView.byId("endDate").getValue();
		var vendor = oView.byId("vendor").getValue();
		var frominsLot = oView.byId("fromInsLot").getValue();
		var toinsLot = oView.byId("toInsLot").getValue();
		//var status = oView.byId("status").getValue();
		var status = oView.byId("status").getSelectedItem().getText();

		var oErrorCount = 0;
		var aFilters = [];
		oView.byId("status").setValueState(sap.ui.core.ValueState.None);
		oView.byId("plant").setValueState(sap.ui.core.ValueState.None);
		if (plant && status) {
			if (this.statuscode == "03") {
				oView.byId("tabBar").setVisible(true);
				oView.byId("inspbtn").setVisible(true);
				oView.byId("udbtn").setVisible(false);
				//PS2020-1156
				oView.byId("editResBut").setVisible(false);
			} else if (this.statuscode == "04") {
				oView.byId("tabBar").setVisible(true);
				oView.byId("udbtn").setVisible(true);
				oView.byId("inspbtn").setVisible(false);
				//PS2020-1156
				oView.byId("editResBut").setVisible(false);
			} else {
				oView.byId("tabBar").setVisible(true);
				oView.byId("udbtn").setVisible(false);
				oView.byId("inspbtn").setVisible(false);
				oView.byId("editResBut").setVisible(true);
			}

			aFilters.push(new sap.ui.model.Filter("Werks", "EQ", plant));
			if (this.statuscode == "00") {
				aFilters.push(new sap.ui.model.Filter("Status", "EQ", "04"));
			} else {
				aFilters.push(new sap.ui.model.Filter("Status", "EQ", this.statuscode));
			}
			//Weight Ticket Search
			if (fWTNo && tWTNo) {
				aFilters.push(new sap.ui.model.Filter("WtTicketNum", "BT", fWTNo, tWTNo));
			} else {
				if (fWTNo) {
					aFilters.push(new sap.ui.model.Filter("WtTicketNum", "EQ", fWTNo));
				} else if ((tWTNo)) {
					aFilters.push(new sap.ui.model.Filter("WtTicketNum", "EQ", tWTNo));
				}
			}
			//Material Search
			if (fmatNo && tmatNo) {
				aFilters.push(new sap.ui.model.Filter("Matnr", "BT", fmatNo, tmatNo));
			} else {
				if (fmatNo) {
					aFilters.push(new sap.ui.model.Filter("Matnr", "EQ", fmatNo));
				} else if ((tmatNo)) {
					aFilters.push(new sap.ui.model.Filter("Matnr", "EQ", tmatNo));
				}
			}

			//Date Search
			if (fromDate && toDate) {
				aFilters.push(new sap.ui.model.Filter("Erdat", "BT", fromDate, toDate));
			} else {
				if (fromDate) {
					aFilters.push(new sap.ui.model.Filter("Erdat", "EQ", fromDate));
				}
			}
			//Vendor Search
			if (vendor) {
				aFilters.push(new sap.ui.model.Filter("Vendor", "EQ", vendor));
			}
			//Inspectionlot Search
			if (frominsLot && toinsLot) {
				aFilters.push(new sap.ui.model.Filter("Prueflos", "BT", frominsLot, toinsLot));
			} else {
				if (frominsLot) {
					aFilters.push(new sap.ui.model.Filter("Prueflos", "EQ", frominsLot));
				} else if ((toinsLot)) {
					aFilters.push(new sap.ui.model.Filter("Prueflos", "EQ", toinsLot));
				}
			}
			var oTable = oView.byId("inspTable");
			this.oTemplate = oView.byId('custList');
			oTable.bindItems({
				path: "/QualityInspectionSet",
				template: this.oTemplate,
				filters: aFilters
			});
			//if(this.frmGr){
			//	oTable.setSelectedItem(oTable.getItems()[0]);
			//	this._onRecordResults();
			//}

		} else {
			if (status) {
				var mandtPlant = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("MANDT", this);
				oView.byId("plant").setValueState(sap.ui.core.ValueState.Error);
				oView.byId("plant").setValueStateText(mandtPlant);
				oErrorCount++;
			} else {
				if (plant) {
					var mandtPlant = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("MANDT", this);
					oView.byId("status").setValueState(sap.ui.core.ValueState.Error);
					oView.byId("status").setValueStateText(mandtPlant);
					oErrorCount++;
				} else {
					var mandtPlant = zzitelligence.labs.dc.qualityinsp.zdcqins.util.Formatter.i18nBundle("MANDT", this);
					oView.byId("plant").setValueState(sap.ui.core.ValueState.Error);
					oView.byId("plant").setValueStateText(mandtPlant);
					oView.byId("status").setValueState(sap.ui.core.ValueState.Error);
					oView.byId("status").setValueStateText(mandtPlant);
					oErrorCount++;
				}

			}

		}

		if (oErrorCount > 0) {
			oView.byId("searchbtn").setEnabled(false);
		} else {
			oView.byId("searchbtn").setEnabled(true);
		}

	},

	onUpdateFinished: function (oEvent) {
		if (!this.frmGr) {
			var oTable = this.getView().byId("inspTable");
			oTable.setSelectedItem(oTable.getItems()[0]);
			this.frmGr = true;
			this._onRecordResults();
		}

	},

	//For Sorting
	uiSortPress: function () {
		var that = this;
		var jModel;
		jModel = new sap.ui.model.json.JSONModel(jQuery.sap.getModulePath("zzitelligence.labs.dc.qualityinsp.model.isortFields", ".json"));
		// create value help dialog
		if (!that._valueHelpDialogSort) {
			that._valueHelpDialogSort = sap.ui.xmlfragment(
				"zzitelligence.labs.dc.qualityinsp.fragment.zdcqins.sort", that);
			that._valueHelpDialogSort.setModel(jModel);
			that.getView().addDependent(that._valueHelpDialogSort);
		}
		that._valueHelpDialogSort.open();
		that._valueHelpDialogSort.setModel(jModel);
	},
	handleSortClose: function (oEvent) {
		var oSrc, oSrtPnl, oSrtItems, oSrtLen, aSorters, oTble, binding;
		oSrc = oEvent.getSource();
		oSrtPnl = oSrc.getPanels()[0];
		oSrtItems = oSrtPnl._getConditions();
		oSrtLen = oSrtItems.length;
		aSorters = [];
		for (var i = 0; i < oSrtLen; i++) {
			var oAsc = oSrtItems[i].operation;
			var sPath = oSrtItems[i].keyField;
			if (sPath == 'name') {
				this._valueHelpDialogSort.close();
				return false;
			}
			var bDescending = true;
			if (oAsc == "Ascending") {
				bDescending = false;
			}
			var oTempSort = new sap.ui.model.Sorter(sPath, bDescending);
			if (sPath != "name") {
				aSorters.push(oTempSort);
			}
		}
		oView = this.getView();
		oTble = oView.byId("inspTable");
		binding = oTble.getBinding("items");
		binding.sort(aSorters);
		this._valueHelpDialogSort.close();
	},

	handleSortReset: function (oEvent) {
		this.removeSearch();
	},

	// For Filtering
	uiFilterPress: function (oEvt) {
		var that = this;
		var jModel = new sap.ui.model.json.JSONModel(jQuery.sap.getModulePath("zzitelligence.labs.dc.qualityinsp.model.ifilterFields", ".json"));
		// create value help dialog
		if (!that._valueHelpDialogFilter) {
			that._valueHelpDialogFilter = sap.ui.xmlfragment("zzitelligence.labs.dc.qualityinsp.fragment.zdcqins.Filter", that);
			that._valueHelpDialogFilter.setModel(jModel);
			that.getView().addDependent(that._valueHelpDialogFilter);
		}
		that._valueHelpDialogFilter.open();
		that._valueHelpDialogFilter.setModel(jModel);
	},
	handleFilterClose: function (oEvent) {
		var oSrc, oFltrPnl, oFltrIncludeItems, oFltrExcludeItems, oFltrIncLen, oFltrExcLen, oFilters, oView, oTble, binding;
		oSrc = oEvent.getSource();
		oFltrPnl = oSrc.getPanels()[0];
		oFltrIncludeItems = oFltrPnl._oIncludeFilterPanel._oConditionsGrid
			.getAggregation("content");
		oFltrIncLen = oFltrIncludeItems.length;
		oFltrExcludeItems = oFltrPnl._oExcludeFilterPanel._oConditionsGrid
			.getAggregation("content");
		oFltrExcLen = oFltrExcludeItems.length;

		oFilters = [];
		oFiltersExcl = [];
		// Include loop
		for (var i = 0; i < oFltrIncLen; i++) {
			var tempItem = oFltrIncludeItems[i];
			var opr = tempItem.operation.getSelectedKey();
			var sPath = tempItem.keyField.getSelectedKey();
			if (opr === "BT") {
				var oVal = tempItem.value1.getValue();
				var oVal2 = tempItem.value2.getValue();
				if (oVal && oVal2 && sPath !== "name") {
					oFilters.push(new sap.ui.model.Filter(
						sPath, opr, oVal, oVal2));
				}
			} else {
				var oVal = tempItem.value1.getValue();
				if (oVal && sPath !== "name") {
					oFilters.push(new sap.ui.model.Filter(
						sPath, opr, oVal));
				}
			}
		}
		// Exclude loop
		for (var i = 0; i < oFltrExcLen; i++) {
			var tempItem = oFltrExcludeItems[i];
			var opr = tempItem.operation.getSelectedKey();
			if (opr = "EQ") {
				opr = "NE";
			}
			var sPath = tempItem.keyField.getSelectedKey();
			var oVal = tempItem.value1.getValue();
			if (oVal && sPath !== "name") {
				oFiltersExcl.push(new sap.ui.model.Filter(
					sPath, opr, oVal));
			}
		}

		oView = this.getView();
		oTble = oView.byId("inspTable");
		binding = oTble.getBinding("items");

		if (oFilters.length > 0 || oFiltersExcl.length > 0) {
			var tF = new sap.ui.model.Filter(oFilters, true); // And Filter
			var tF2 = new sap.ui.model.Filter(oFiltersExcl, true); // And Filter
			var formFilters = new sap.ui.model.Filter(this.aFilters, true); // And Filter
			var newFilters = new sap.ui.model.Filter([tF, tF2], true);

			if (oFilters.length > 0 && oFiltersExcl.length > 0) {
				binding.filter(new sap.ui.model.Filter({
					filters: [formFilters, newFilters],
					and: true
				}));
			} else if (oFilters.length > 0) {
				binding.filter(new sap.ui.model.Filter({
					filters: [formFilters, tF],
					and: true
				}));

			} else {
				binding.filter([formFilters, tF2]);
			}

		} else {
			binding.filter(this.aFilters);
		}
		this._valueHelpDialogFilter.close();
	},

	handleFilterReset: function (oEvent) {
		this.removeSearch();
	},

	// For Grouping
	uiGroupPress: function (oEvt) {
		var that = this;
		// create value help dialog
		if (!this._valueHelpDialogGrouper) {
			this._valueHelpDialogGrouper = sap.ui.xmlfragment(
				"zzitelligence.labs.dc.qualityinsp.fragment.zdcqins.Grouper", this);
			var jModel;
			jModel = new sap.ui.model.json.JSONModel(jQuery.sap
				.getModulePath(
					"zzitelligence.labs.dc.qualityinsp.model.oDataFields",
					".json"));
			this._valueHelpDialogGrouper.setModel(jModel);
			this.getView().addDependent(
				this._valueHelpDialogGrouper);
		}
		that._valueHelpDialogGrouper.open();
	},
	handleGrouperClose: function (oEvent) {
		var oSrc, oGrpPnl, oGrpLen, oView, oTble, oColKey, binding, aSorters;
		oSrc = oEvent.getSource();
		oGrpPnl = oSrc.getPanels()[0];
		oGrpLen = oGrpPnl.getGroupItems()[0];
		if (oGrpLen) {
			oColKey = oGrpLen.getColumnKey();
			// (grouping comes before sorting)
			aSorters = [];
			if (oColKey) {
				var sPath = oColKey;
				var bDescending = false;
				var vGroup = function (oContext) {
					var name = oContext.getProperty(oColKey);
					return {
						key: name,
						text: name
					};
				};
				if (sPath !== "name") {
					aSorters.push(new sap.ui.model.Sorter(sPath,
						bDescending, vGroup));
				}

			}

			oView = this.getView();
			oTble = oView.byId("inspTable");
			binding = oTble.getBinding("items");
			binding.sort(aSorters);
		}
		this._valueHelpDialogGrouper.close();
	},

	handleGrouperReset: function (oEvent) {
		this.removeSearch();
	},

	removeSearch: function () {
		var oView = this.getView();
		oTble = oView.byId("inspTable");

		var binding = oTble.getBinding("items");
		var oFilters = this.aFilters;

		binding.filter(oFilters);
		binding.sort([]);
		if (this._valueHelpDialogFilter)
			this._valueHelpDialogFilter.close();
		if (this._valueHelpDialogGrouper)
			this._valueHelpDialogGrouper.close();
		if (this._valueHelpDialogSort)
			this._valueHelpDialogSort.close();
	},

	//User Settings
	onPersoButtonPressedForAll: function (oEvent) {
		this._oTPC.openDialog();
	},

	//Results Recording
	_onRecordResults: function (oEvent) {
		var oView = this.getView();
		var oTable = oView.byId('inspTable');
		var context = oTable.getSelectedContexts();
		if (context.length > 0) {
			var selectedData = context[0].getObject();
			this.router.navTo("ResultsRecord", {
				obj1: selectedData.WtTicketNum,
				obj2: selectedData.ItemNum,
				obj3: selectedData.Prueflos
			});
		} else {
			var dialogMsg = Formatter.i18nBundle("SELECTITEM", this);
			sap.m.MessageBox.alert(dialogMsg);
		}
	},

	_onUD: function (oEvent) {
		var oView = this.getView();
		var oTable = oView.byId('inspTable');
		var context = oTable.getSelectedContexts();
		if (context.length > 0) {
			var selectedData = context[0].getObject();
			this.router.navTo("UDSet", {
				obj1: selectedData.WtTicketNum,
				obj2: selectedData.ItemNum,
				obj3: selectedData.Prueflos
			});
		} else {
			var dialogMsg = Formatter.i18nBundle("SELECTITEM", this);
			sap.m.MessageBox.alert(dialogMsg);
		}
	},
	//PS2020-1156
	_onEditResult: function (oEvent) {
		var oView = this.getView();
		var oTable = oView.byId('inspTable');
		var context = oTable.getSelectedContexts();
		if (context.length > 0) {
			var selectedData = context[0].getObject();
			this.router.navTo("EditResult", {
				obj1: selectedData.WtTicketNum,
				obj2: selectedData.ItemNum,
				obj3: selectedData.Prueflos
			});
		} else {
			var dialogMsg = Formatter.i18nBundle("SELECTITEM", this);
			sap.m.MessageBox.alert(dialogMsg);
		}
	},
	//PS2020-1156
	handleSuggest: function (oEvent) {
		this.inputId = oEvent.getSource().getId();
		var sTerm = oEvent.getParameter("suggestValue");
		var value = oEvent.getSource().getId().split("--")[1];
		if (value.indexOf("clone") > -1)
			value = value.split("-")[0];
		var aFilters = [];
		var oFilter, oFilter1;
		if (sTerm) {
			switch (value) {
			case "plant":
				oFilter = new sap.ui.model.Filter("Werks", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				oFilter1 = new sap.ui.model.Filter("Name1", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				var cFilters = [];
				cFilters.push(oFilter);
				cFilters.push(oFilter1);
				aFilters = new sap.ui.model.Filter({
					filters: cFilters,
					and: true
				});
				break;
			case "fromWTN":
				oFilter = new sap.ui.model.Filter("WtTicketNum", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				var cFilters = [];
				cFilters.push(oFilter);
				aFilters = new sap.ui.model.Filter({
					filters: cFilters,
					and: true
				});
				break;
			case "toWTN":
				oFilter = new sap.ui.model.Filter("WtTicketNum", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				var cFilters = [];
				cFilters.push(oFilter);
				aFilters = new sap.ui.model.Filter({
					filters: cFilters,
					and: true
				});
				break;
			case "vendor":
				oFilter = new sap.ui.model.Filter("Lifnr", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				oFilter1 = new sap.ui.model.Filter("Mcod1", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				var cFilters = [];
				cFilters.push(oFilter);
				cFilters.push(oFilter1);
				aFilters = new sap.ui.model.Filter({
					filters: cFilters,
					and: true
				});
				break;
			case "fromMat":
				oFilter = new sap.ui.model.Filter("Matnr", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				oFilter1 = new sap.ui.model.Filter("Maktg", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				var cFilters = [];
				cFilters.push(oFilter);
				cFilters.push(oFilter1);
				aFilters = new sap.ui.model.Filter({
					filters: cFilters,
					and: true
				});
				break;
			case "toMat":
				oFilter = new sap.ui.model.Filter("Matnr", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				oFilter1 = new sap.ui.model.Filter("Maktg", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				var cFilters = [];
				cFilters.push(oFilter);
				cFilters.push(oFilter1);
				aFilters = new sap.ui.model.Filter({
					filters: cFilters,
					and: true
				});
				break;
			case "fromInsLot":
				oFilter = new sap.ui.model.Filter("Prueflos", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				var cFilters = [];
				cFilters.push(oFilter);
				aFilters = new sap.ui.model.Filter({
					filters: cFilters,
					and: true
				});
				break;
			case "toInsLot":
				oFilter = new sap.ui.model.Filter("Prueflos", sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
				var cFilters = [];
				cFilters.push(oFilter);
				aFilters = new sap.ui.model.Filter({
					filters: cFilters,
					and: true
				});
				break;
			}
		}
		oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
		oEvent.getSource().setFilterSuggests(false);
	},

	//live change F4
	// handleLiveChange: function (oEvt) {
	// 	this.inputId = oEvt.getSource().getId();
	// 	var newValue = oEvt.getParameter("value");
	// 	var oModel = this.getView().getModel();
	// 	this.getView().byId(this.inputId).setValue(newValue.toUpperCase());
	// 	var inValue = this.getView().byId(this.inputId);
	// 	var aFilter, oFilter, oFilter1;
	// 	var serviceUrl;
	// 	var value = this.inputId.split("--")[1];
	// 	if (value.indexOf("clone") > -1)
	// 		value = value.split("-")[0];
	// 	switch (value) {
	// 	case "plant":
	// 		oFilter = new sap.ui.model.Filter("Werks", sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
	// 		oFilter1 = new sap.ui.model.Filter("Name1", sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
	// 		var cFilters = [];
	// 		cFilters.push(oFilter);
	// 		cFilters.push(oFilter1);
	// 		aFilter = new sap.ui.model.Filter({
	// 			filters: cFilters,
	// 			and: true
	// 		});
	// 		serviceUrl = "/PlantF4HelpSet";
	// 		break;
	// 	case "fromWTN":
	// 		oFilter = new sap.ui.model.Filter("WtTicketNum", sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
	// 		var cFilters = [];
	// 		cFilters.push(oFilter);
	// 		aFilter = new sap.ui.model.Filter({
	// 			filters: cFilters,
	// 			and: true
	// 		});
	// 		serviceUrl = "/WeighTicketF4HelpSet";
	// 		this.onWTChange();
	// 		break;
	// 	case "toWTN":
	// 		oFilter = new sap.ui.model.Filter("WtTicketNum", sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
	// 		var cFilters = [];
	// 		cFilters.push(oFilter);
	// 		aFilter = new sap.ui.model.Filter({
	// 			filters: cFilters,
	// 			and: true
	// 		});
	// 		serviceUrl = "/WeighTicketF4HelpSet";
	// 		this.onWTChange();
	// 		break;
	// 	case "vendor":
	// 		oFilter = new sap.ui.model.Filter("Lifnr", sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
	// 		var cFilters = [];
	// 		cFilters.push(oFilter);
	// 		aFilter = new sap.ui.model.Filter({
	// 			filters: cFilters,
	// 			and: true
	// 		});
	// 		serviceUrl = "/VendorF4HelpSet";
	// 		break;
	// 	case "fromInsLot":
	// 		oFilter = new sap.ui.model.Filter("Prueflos", sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
	// 		var cFilters = [];
	// 		cFilters.push(oFilter);
	// 		aFilter = new sap.ui.model.Filter({
	// 			filters: cFilters,
	// 			and: true
	// 		});
	// 		serviceUrl = "/InspF4HelpSet";
	// 		this.onLotChange();
	// 		break;
	// 	case "toInsLot":
	// 		oFilter = new sap.ui.model.Filter("Prueflos", sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
	// 		var cFilters = [];
	// 		cFilters.push(oFilter);
	// 		aFilter = new sap.ui.model.Filter({
	// 			filters: cFilters,
	// 			and: true
	// 		});
	// 		serviceUrl = "/InspF4HelpSet";
	// 		this.onLotChange();
	// 		break;
	// 	case "fromMat":
	// 		oFilter = new sap.ui.model.Filter("Matnr", sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
	// 		var cFilters = [];
	// 		cFilters.push(oFilter);
	// 		aFilter = new sap.ui.model.Filter({
	// 			filters: cFilters,
	// 			and: true
	// 		});
	// 		serviceUrl = "/MaterialF4HelpSet";
	// 		this.onMatChange();
	// 		break;
	// 	case "toMat":
	// 		oFilter = new sap.ui.model.Filter("Matnr", sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
	// 		var cFilters = [];
	// 		cFilters.push(oFilter);
	// 		aFilter = new sap.ui.model.Filter({
	// 			filters: cFilters,
	// 			and: true
	// 		});
	// 		serviceUrl = "/MaterialF4HelpSet";
	// 		this.onMatChange();
	// 		break;
	// 	}

	// 	var that = this;
	// 	oModel.read(serviceUrl, {
	// 		method: "GET",
	// 		filters: [aFilter],
	// 		success: function (response) {
	// 			var res = response.results;
	// 			if (newValue === "" || res.length === 0) {
	// 				if (newValue === "") {
	// 					inValue.setValueState(sap.ui.core.ValueState.None);
	// 				} else {
	// 					inValue.setValueState(sap.ui.core.ValueState.Error);
	// 				}
	// 			} else {
	// 				inValue.setValueState(sap.ui.core.ValueState.Error);
	// 			}
	// 			if (res.length !== 0) {
	// 				inValue.setValueState(sap.ui.core.ValueState.None);
	// 				if (serviceUrl === "/PlantF4HelpSet") {
	// 					that.getView().byId('plantname').setValue(res[0].Name1);
	// 					that.byId("fromWTN").setEnabled(true);
	// 					that.byId("fromMat").setEnabled(true);
	// 					that.byId("fromInsLot").setEnabled(true);
	// 				}
	// 				if (value === "fromWTN") {
	// 					that.byId("toWTN").setEnabled(true);
	// 				}
	// 				if (value === "fromMat") {
	// 					that.byId("toMat").setEnabled(true);
	// 				}
	// 				if (value === "fromInsLot") {
	// 					that.byId("toInsLot").setEnabled(true);
	// 				}

	// 			} else {
	// 				if (serviceUrl === "/PlantF4HelpSet") {
	// 					that.getView().byId('plantname').setValue("");
	// 					that.byId("fromWTN").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);
	// 					that.byId("toWTN").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);
	// 					that.byId("fromInsLot").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);
	// 					that.byId("fromMat").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);
	// 				}
	// 				if (value === "fromWTN") {
	// 					that.byId("toWTN").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);
	// 				}
	// 				if (value === "fromMat") {
	// 					that.byId("toMat").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);
	// 				}
	// 				if (value === "fromInsLot") {
	// 					that.byId("toInsLot").setValue("").setValueState(sap.ui.core.ValueState.None).setEnabled(false);
	// 				}
	// 			}
	// 		},
	// 		error: function (oError) {
	// 			sap.ui.core.BusyIndicator.hide();
	// 			if (oError.name) {
	// 				sap.m.MessageBox.show(oError.name, sap.m.MessageBox.Icon.ERROR);
	// 			} else {
	// 				var oXmlData = oError.response.body;
	// 				var oXMLModel = new sap.ui.model.xml.XMLModel();
	// 				oXMLModel.setXML(oXmlData);
	// 				var otext = oXMLModel.getProperty("/message");
	// 				sap.m.MessageBox.show(otext, sap.m.MessageBox.Icon.ERROR);
	// 			}
	// 		}
	// 	});
	// }
	handleSearch: function () {
		var editStatCode;
		var oView = this.getView();
		var plant = oView.byId("plant").getValue();
		var fWTNo = oView.byId("fromWTN").getValue();
		var tWTNo = oView.byId("toWTN").getValue();
		var fmatNo = oView.byId("fromMat").getValue();
		var tmatNo = oView.byId("toMat").getValue();
		var fromDate = oView.byId("stDate").getValue();
		var toDate = oView.byId("endDate").getValue();
		var vendor = oView.byId("vendor").getValue();
		var frominsLot = oView.byId("fromInsLot").getValue();
		var toinsLot = oView.byId("toInsLot").getValue();
		var status = oView.byId("status").getSelectedItem().getText();

		var oErrorCount = 0;
		var aFilters = [];
		oView.byId("status").setValueState(sap.ui.core.ValueState.None);
		oView.byId("plant").setValueState(sap.ui.core.ValueState.None);
		
		if (plant && status) {
			if (this.statuscode == "03") {
				oView.byId("tabBar").setVisible(true);
				oView.byId("inspbtn").setVisible(true);
				oView.byId("udbtn").setVisible(false);
				oView.byId("editResBut").setVisible(false);
			} else if (this.statuscode == "04") {
				oView.byId("tabBar").setVisible(true);
				oView.byId("udbtn").setVisible(true);
				oView.byId("inspbtn").setVisible(false);
				oView.byId("editResBut").setVisible(false);
			} else {
				oView.byId("tabBar").setVisible(true);
				oView.byId("udbtn").setVisible(false);
				oView.byId("inspbtn").setVisible(false);
				oView.byId("editResBut").setVisible(true);
			}

			aFilters.push(new sap.ui.model.Filter("Werks", "EQ", plant));
			if (this.statuscode == "00") {
				aFilters.push(new sap.ui.model.Filter("Status", "EQ", "04"));
			} else {
				aFilters.push(new sap.ui.model.Filter("Status", "EQ", this.statuscode));
			}
			
			// Weight Ticket Search
			if (fWTNo && tWTNo) {
				aFilters.push(new sap.ui.model.Filter("WtTicketNum", "BT", fWTNo, tWTNo));
			} else {
				if (fWTNo) {
					aFilters.push(new sap.ui.model.Filter("WtTicketNum", "EQ", fWTNo));
				} else if ((tWTNo)) {
					aFilters.push(new sap.ui.model.Filter("WtTicketNum", "EQ", tWTNo));
				}
			}
			
			// Material Search
			if (fmatNo && tmatNo) {
				aFilters.push(new sap.ui.model.Filter("Matnr", "BT", fmatNo, tmatNo));
			} else {
				if (fmatNo) {
					aFilters.push(new sap.ui.model.Filter("Matnr", "EQ", fmatNo));
				} else if ((tmatNo)) {
					aFilters.push(new sap.ui.model.Filter("Matnr", "EQ", tmatNo));
				}
			}

			// Date Search
			if (fromDate && toDate) {
				aFilters.push(new sap.ui.model.Filter("Erdat", "BT", fromDate, toDate));
			} else {
				if (fromDate) {
					aFilters.push(new sap.ui.model.Filter("Erdat", "EQ", fromDate));
				}
			}
			
			// Vendor Search
			if (vendor) {
				aFilters.push(new sap.ui.model.Filter("Vendor", "EQ", vendor));
			}
			
			// Inspectionlot Search
			if (frominsLot && toinsLot) {
				aFilters.push(new sap.ui.model.Filter("Prueflos", "BT", frominsLot, toinsLot));
			} else {
				if (frominsLot) {
					aFilters.push(new sap.ui.model.Filter("Prueflos", "EQ", frominsLot));
				} else if ((toinsLot)) {
					aFilters.push(new sap.ui.model.Filter("Prueflos", "EQ", toinsLot));
				}
			}
			
			var oTable = oView.byId("inspTable");
			this.oTemplate = oView.byId('custList');
			oTable.bindItems({
				path: "/QualityInspectionSet",
				template: this.oTemplate,
				filters: aFilters
			});

		} else {
			if (status) {
				var mandtPlant = Formatter.i18nBundle("MANDT", this);
				oView.byId("plant").setValueState(sap.ui.core.ValueState.Error);
				oView.byId("plant").setValueStateText(mandtPlant);
				oErrorCount++;
			} else {
				if (plant) {
					var mandtPlant = Formatter.i18nBundle("MANDT", this);
					oView.byId("status").setValueState(sap.ui.core.ValueState.Error);
					oView.byId("status").setValueStateText(mandtPlant);
					oErrorCount++;
				} else {
					var mandtPlant = Formatter.i18nBundle("MANDT", this);
					oView.byId("plant").setValueState(sap.ui.core.ValueState.Error);
					oView.byId("plant").setValueStateText(mandtPlant);
					oView.byId("status").setValueState(sap.ui.core.ValueState.Error);
					oView.byId("status").setValueStateText(mandtPlant);
					oErrorCount++;
				}
			}
		}
	},

	/**
	 * Similar to onAfterRendering, but this hook is invoked before the controller's
	 * View is re-rendered (NOT before the first rendering! onInit() is used for
	 * that one!).
	 *
	 * @memberOf view.Qualityinsp
	 */
	// onBeforeRendering: function() {
	//
	// },
	/**
	 * Called when the View has been rendered (so its HTML is part of the document).
	 * Post-rendering manipulations of the HTML could be done here. This hook is the
	 * same one that SAPUI5 controls get after being rendered.
	 *
	 * @memberOf view.Qualityinsp
	 */
	/*
	// onAfterRendering: function() {
	//
	// },
	*/
	/**
	 * Called when the Controller is destroyed. Use this one to free resources and
	 * finalize activities.
	 *
	 * @memberOf view.Qualityinsp
	 */
	// onExit: function() {
	//
	// }
    });
});
