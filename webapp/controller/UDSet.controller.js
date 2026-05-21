sap.ui.define([
  "sap/ui/core/mvc/Controller"
], (BaseController) => {
  "use strict";

  return BaseController.extend("zzitelligence.labs.dc.qualityinsp.zdcqins.controller.UDSet", {
      onInit() {
        this.router = sap.ui.core.UIComponent.getRouterFor(this);
        this.router.attachRoutePatternMatched(this._handleRouteMatched, this);
        this.Count;
      },
      getI18nValue: function(sKey) {
      return this.getView().getModel("i18n").getProperty(sKey);
},

  _handleRouteMatched : function(evt) {
    this.Count = 0;
    var viewname = evt.getParameter("name");
      if (viewname == "UDSet") {
        var oView = this.getView();
        var wtTicketNum = evt.getParameter("arguments").obj1;
          var itemNo = evt.getParameter("arguments").obj2;
          var insLot = evt.getParameter("arguments").obj3;
          var aFilters = [];
          var oFilter1 = new sap.ui.model.Filter("WtTicketNum", "EQ", wtTicketNum);
          var oFilter2 = new sap.ui.model.Filter("ItemNum", "EQ", itemNo);
          var oFilter3 = new sap.ui.model.Filter("Prueflos", "EQ", insLot);
          aFilters.push(oFilter1,oFilter2);

          var aFilters1 = [];
          aFilters1.push(oFilter3);
          var oModel = oView.getModel();
          //Binding Header Data
          sap.ui.core.BusyIndicator.show();
            oModel.read("/ReadItemDataSet",{
              filters : aFilters,
              method: "GET",
          success : function(response){
                  sap.ui.core.BusyIndicator.hide();
                      var jsonModel = new sap.ui.model.json.JSONModel(response.results);
                      //oView.byId("udForm").setModel(jsonModel, "udformList");
                      oView.setModel(jsonModel, "udformList");
          },
          error : function(oError){
           sap.ui.core.BusyIndicator.hide();
           if (oError.name) {
              sap.m.MessageBox.show(oError.name,sap.m.MessageBox.Icon.ERROR);
            } else
             {
                var obj=JSON.parse(oError.responseText);
                 sap.m.MessageBox.show(obj.error.message.value,sap.m.MessageBox.Icon.ERROR);
             }
           }
        });
            //Binding Table Data
            sap.ui.core.BusyIndicator.show();
            oModel.read("/DisplayUdCharSet",{
              filters : aFilters1,
                method: "GET",
              success : function(response){
                sap.ui.core.BusyIndicator.hide();
                var jsonModel = new sap.ui.model.json.JSONModel();
                jsonModel.setData({
                  udset : response.results
                });
                oView.setModel(jsonModel, "udList");
              },
              error : function(oError){
                  sap.ui.core.BusyIndicator.hide();
                  if (oError.name) {
                       sap.m.MessageBox.show(oError.name,sap.m.MessageBox.Icon.ERROR);
                   } else
                   {
                       var obj=JSON.parse(oError.responseText);
                       sap.m.MessageBox.show(obj.error.message.value,sap.m.MessageBox.Icon.ERROR);
                    }
              }
            });
        //Set model To the Qty Field
          var mModel = new sap.ui.model.json.JSONModel(jQuery.sap.getModulePath("zzitelligence.labs.dc.qualityinsp.model.stockModel",".json"));
          oView.setModel(mModel, "qty");
      }
  },


  //Adding Quantity For Posting
  onaddQty : function(){
      this.Count++;
      var oView = this.getView();
      var model = oView.getModel("qty");
      var array = model.getData().qtyList;
      var stockDataLength = array[0].StockCollection.length;
      var obj = array[0];

      if(this.Count < stockDataLength-1){
        var extObj = $.extend({}, obj);
        extObj.selectedKey = "";
        extObj.qualityColl = "";
        extObj.flag = false;
        array.push(extObj);

        model.refresh(true);
      }else{
        oView.byId("addQty").setEnabled(false);
      }
    },

    //Validating Quantity Type Value Help Field
    onSelectionChange : function(oEvt){
        var duplicateCount=0;
        var selectedItem = oEvt.getSource().getSelectedItem().getText();
        var oView = this.getView();
        var listItems = oView.byId("stockList").getItems();
        var oContext = oEvt.getSource().getBindingContext('qty');
        oContext.getObject().flag = true;
             for(var i=0; i<listItems.length; i++){
              var selkey = listItems[i].getContent()[0].getContent()[0].getSelectedKey();
              if(selkey == ""){
                var qtyInput = listItems[i].getContent()[0].getContent()[1];
                qtyInput.setValue("");
                qtyInput.setValueState(sap.ui.core.ValueState.None);
              }
              if(oContext.getPath().split('/')[2] != i && selkey != ""){
                if(selkey == selectedItem){
                  duplicateCount++;
                    oContext.getObject().selectedKey = "";
                    oContext.getObject().flag = false;
                  }
              }
            }
             if(duplicateCount>0){
               var itemMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("ALRSELITEM",this);
               sap.m.MessageBox.alert(itemMsg);
             }
      },

    //Validating Quantity Field
      onQtyChange : function(oEvt){
        var oView = this.getView();
          var ActualQty = oView.byId("udQty").getValue();
          var listItems = oView.byId("stockList").getItems();
          var qty=0;
          var oContext = oEvt.getSource().getBindingContext('qty');
          for(var i=0;i<listItems.length; i++){
            var selInput = listItems[i].getContent()[0].getContent()[1];
            var itemQty = selInput.getValue();
            if(isNaN(itemQty) == false){
              selInput.setValueState(sap.ui.core.ValueState.None);
              qty += parseFloat(itemQty);
            }else{
            var validQtyMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("VAIDQTY",this);
              selInput.setValueState(sap.ui.core.ValueState.Error);
              selInput.setValueStateText(validQtyMsg);
            }
          }
          if(qty > ActualQty){
            var qtyErrMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("QTYERRMSG",this);
            this.errorCount++;
            sap.m.MessageBox.alert(qtyErrMsg);
            oContext.getObject().qualityColl = "";
          }
        },

  //Valuehelp Filed For Storage Location
  handleValueSloc : function(oEvent) {
    this.inputId = oEvent.getSource().getId();
     var inp = oEvent.getSource();
    var formModel = this.getView().getModel("udformList");
      var plant = formModel.getData()[0].Werks;
    // create value help dialog
    if (!this._valueHelpSlocDialog) {
      this._valueHelpSlocDialog = sap.ui.xmlfragment("zzitelligence.labs.dc.qualityinsp.fragment.SlocDialog", this);
    }
    var oModel = this.getView().getModel();
    var jslocModel = new sap.ui.model.json.JSONModel();

    var aFilters = [];
    var oFilter = new sap.ui.model.Filter("Werks", "EQ", plant);
    aFilters.push(oFilter);

    sap.ui.core.BusyIndicator.show();
     // getting the Storage Location data
    oModel.read("/StrLocationF4HelpSet",{
      method: "GET",
      filters : aFilters,
      success : function(response){
        sap.ui.core.BusyIndicator.hide();
        jslocModel.setData({slocF4helpSet : response.results});
      },
      error : function(oError){
        sap.ui.core.BusyIndicator.hide();
        if (oError.name) {
            sap.m.MessageBox.show(oError.name,sap.m.MessageBox.Icon.ERROR);
         } else {
                  var oXmlData = oError.response.body;
                  var oXMLModel = new sap.ui.model.xml.XMLModel();
                  oXMLModel.setXML(oXmlData);
                  var otext = oXMLModel.getProperty("/message");
                  sap.m.MessageBox.show(otext,
                      sap.m.MessageBox.Icon.ERROR);
                }
        }
      });

    this._valueHelpSlocDialog.setModel(jslocModel, "slocList");
    this.getView().addDependent(this._valueHelpSlocDialog);

    // open value help dialog filtered by the input value
    this._valueHelpSlocDialog.open();
    var dialogagg=this._valueHelpSlocDialog.getAggregation('_dialog');
        dialogagg.setEndButton(new sap.m.Button({text:"Reset",press : function(evt){
          inp.setValue("");
          evt.getSource().getParent().close();
        }}));
  },
   _handleValueHelpSlocSearch : function(evt) {
    var sValue = evt.getParameter("value");
    var oFilter = new sap.ui.model.Filter("Lgort",
    sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
    var oFilter1 = new sap.ui.model.Filter("Lgobe",
    sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
    evt.getSource().getBinding("items").filter([ new sap.ui.model.Filter([oFilter,oFilter1],false)]);
  },

   _handleValueHelpSlocClose : function(evt) {
    var oSelectedItem = evt.getParameter("selectedItem");
    /*if (oSelectedItem) {
      var inp = this.getView().byId(this.inputId);
      inp.removeAllTokens();
      inp.addToken(new sap.m.Token({key:oSelectedItem.getTitle(), text:oSelectedItem.getTitle()}));
    }*/
     if (oSelectedItem) {
      var locInput = this.getView().byId(this.inputId);
      locInput.setValue(oSelectedItem.getTitle());
      //this.getView().byId("cancelSloc").setVisible(true);
      // this.changeSLOC();
      }else{
        //this.getView().byId("cancelSloc").setVisible(false);
      }
     evt.getSource().getBinding("items").filter([]);
  },

   pressCancel : function(){
      this.getView().byId("udSdlc").setValue("");
      this.getView().byId("cancelSloc").setVisible(false);
    },

    //If Storage Location is input Field (Valuehelponly=false)
/*
  changeSLOC : function(){
    var oView = this.getView();
    var slocField = oView.byId('udSdlc');
    var slocValue = slocField.getValue();
    var stLocMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("STLOCERRMSG",this);
    if (!slocValue) {
      slocField.setValueState(sap.ui.core.ValueState.Error);
      slocField.setValueStateText(stLocMsg);
    } else {
       slocField.setValueState(sap.ui.core.ValueState.None);
      }
  },*/

  handleValueUDcode : function(oEvent) {
      this.inputId = oEvent.getSource().getId();
      var inp = oEvent.getSource();
      var formModel = this.getView().getModel("udformList");
      var inspectionlot = formModel.getData()[0].Prueflos;
      // create value help dialog
      if (!this._valueHelpUDcodeDialog) {
        this._valueHelpUDcodeDialog = sap.ui.xmlfragment(
            "zzitelligence.labs.dc.qualityinsp.fragment.UDcodeDialog", this);
      }
      var oModel = this.getView().getModel();
      var jsUDModel = new sap.ui.model.json.JSONModel();

      var aFilters = [];
      var oFilter = new sap.ui.model.Filter("Prueflos", "EQ", inspectionlot);
      aFilters.push(oFilter);

      // getting the Agreement type data
      sap.ui.core.BusyIndicator.show();
        oModel.read("/UDCodeF4HelpSet",{
              method: "GET",
              filters : aFilters,
            success : function(response){
            sap.ui.core.BusyIndicator.hide();
            jsUDModel.setData({
              UDcodeF4helpSet : response.results
            });
          },
          error : function(oError){
            sap.ui.core.BusyIndicator.hide();
            if (oError.name) {
              sap.m.MessageBox.show(oError.name,
                  sap.m.MessageBox.Icon.ERROR);
            } else {
              var oXmlData = oError.response.body;
              var oXMLModel = new sap.ui.model.xml.XMLModel();
              oXMLModel.setXML(oXmlData);
              var otext = oXMLModel.getProperty("/message");
              sap.m.MessageBox.show(otext, sap.m.MessageBox.Icon.ERROR);
            }
          }
          });

      this._valueHelpUDcodeDialog.setModel(jsUDModel, "UDList");
      this.getView().addDependent(this._valueHelpUDcodeDialog);

      // open value help dialog filtered by the input value
      this._valueHelpUDcodeDialog.open();
      var that = this;
      var dialogagg=this._valueHelpUDcodeDialog.getAggregation('_dialog');
        dialogagg.setEndButton(new sap.m.Button({text:"Reset",press : function(evt){
          inp.setValue("");
          that.getView().byId("uddata").setValue("");
          evt.getSource().getParent().close();
        }}));
    },
    _handleValueHelpUDcodeSearch : function(evt) {
      var sValue = evt.getParameter("value");
      var oFilter = new sap.ui.model.Filter("Ss",
          sap.ui.model.FilterOperator.Contains, sValue.toUpperCase());
      var oFilter1 = new sap.ui.model.Filter("Vc",
          sap.ui.model.FilterOperator.Contains, sValue
              .toUpperCase());
      evt.getSource().getBinding("items").filter([ new sap.ui.model.Filter([oFilter,oFilter1],false)]);
    },

    _handleValueHelpUDcodeClose : function(evt) {
      var oSelectedItem = evt.getParameter("selectedItem");
      if (oSelectedItem) {
        var udInput = this.getView().byId(this.inputId);
        udInput.setValue(oSelectedItem.getInfo());
        var contextpath = oSelectedItem.getBindingContextPath();
        var context = new sap.ui.model.Context(oSelectedItem
            .getModel('UDList'), contextpath);
        this.UDcodecontext = context;
        this.getView().byId("uddata").setValue(context.getProperty("Cg"));
        this.changeUDcode();
      }
      evt.getSource().getBinding("items").filter([]);
    },

    changeUDcode : function() {
      var oView = this.getView();
      var UDcodeField = oView.byId('udcode');
      var UDcode = UDcodeField.getValue();
      if (!UDcode) {
        var udCodeMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("UDCODEMSG",this);
        UDcodeField.setValueState(sap.ui.core.ValueState.Error);
        UDcodeField.setValueStateText(udCodeMsg);
      } else {
        UDcodeField.setValueState(sap.ui.core.ValueState.None);
      }
    },

    //UD Posting
    _onPost : function() {
        var pErrorCount=0;
        var oView = this.getView();
        var oModel = oView.getModel();
        var formModel = this.getView().getModel("udformList");
        var inspectionLot = formModel.getData()[0].Prueflos;
        var weightTicketNo = formModel.getData()[0].WtTicketNum;
        var itemNo = formModel.getData()[0].ItemNum;
        var stoloc = oView.byId("udSdlc").getValue();
        var UDcode = oView.byId("udcode").getValue();
        var cg = oView.byId("uddata").getValue();
        var qty = this.getView().getModel("udformList").getContext("/0").getProperty("Qty");//oView.byId("udQty").getValue();

        var mData = oView.getModel("qty").getData().qtyList;
        var addQty=0;
        var oEntry = {};
        for(var i=0; i<mData.length; i++){
          var selectedKey = mData[i].selectedKey;
          if(mData[i].qualityColl == ""){
            if(selectedKey !== ""){
              mData[i].qtyvalueState="Error";
              pErrorCount ++;
              this.getView().getModel("qty").refresh(true);
            }
          }else{
            addQty += parseInt(mData[i].qualityColl);
            switch(selectedKey){
              case "Unrestricted" :
                oEntry.QtyUnrestricted =  mData[i].qualityColl;
                break;
              case "Scrap" :
                oEntry.QtyScrap =  mData[i].qualityColl;
                break;
              case "Sample" :
                oEntry.QtySampleUsage =  mData[i].qualityColl;
                break;
              case "Blocked" :
                oEntry.QtyBlockedStock =  mData[i].qualityColl;
                break;
            }
          }


        }
        var remQty = parseInt(qty)-parseInt(addQty)+"";

        oEntry.IvWtnum = weightTicketNo;
        oEntry.IvItem = itemNo;
        oEntry.Prueflos = inspectionLot;
        oEntry.Lgort = stoloc;
        oEntry.Cg = cg;
        oEntry.Code = UDcode;
        oEntry.RemainingQty = remQty;
        var ss = "";
        if (this.UDcodecontext) {
          oEntry.Ss = this.UDcodecontext.getProperty("Ss");
          ss = this.UDcodecontext.getProperty("Ss");
        }
          var that = this;
          var dialogInfo = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("DIALOGINFO",this);
        if (ss && UDcode && pErrorCount == 0) {
          sap.ui.core.BusyIndicator.show();
          oModel.create("/UdPostSet", oEntry, {
              success: function(response){
              sap.ui.core.BusyIndicator.hide();
               sap.m.MessageBox.alert(response.Ret,{
                        title : dialogInfo,
                        onClose : function(){
                          that.router.navTo("qualityinsp");
                        }
                      });
            }, error: function(oError){
              sap.ui.core.BusyIndicator.hide();
               if (oError.name) {
                     sap.m.MessageBox.show(oError.name,sap.m.MessageBox.Icon.ERROR);
                  } else
                  {
                     var obj=JSON.parse(oError.responseText);
                     sap.m.MessageBox.show(obj.error.message.value,sap.m.MessageBox.Icon.ERROR);
                   }
            }
              });

        } else if(pErrorCount >0){
          var qtyItemMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("QTYFORSELITEM",this);
          sap.m.MessageBox.alert(qtyItemMsg);
        }else{
          var manDatMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("MANDT",this);
            sap.m.MessageBox.alert(manDatMsg);
          this.getView().byId('udcode').setValueState(
              sap.ui.core.ValueState.Error);
          var udCodeMsg = zzitelligence.labs.dc.qualityinsp.util.Formatter.i18nBundle("UDCODEMSG",this);
          this.getView().byId('udcode').setValueStateText(udCodeMsg);
        }
      },

  _onNavBack : function(oEvent) {
      this.router.navTo("qualityinsp");
    },
  handleSuggest: function(oEvent) {
   this.inputId = oEvent.getSource().getId();
      var sTerm = oEvent.getParameter("suggestValue");
     var value = oEvent.getSource().getId().split("--")[1];
     if(value.indexOf("clone") > -1)
     value=value.split("-")[0];
      var aFilters = [];
      var oFilter,oFilter1;
      if (sTerm) {
       switch(value){
    case "udSdlc":
    var formModel = this.getView().getModel("udformList");
      var plant = formModel.getData()[0].Werks;
    oFilter = new sap.ui.model.Filter("Lgort",sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
     oFilter1 = new sap.ui.model.Filter("Lgobe",sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
     oFilter2 = new sap.ui.model.Filter("Werks",sap.ui.model.FilterOperator.EQ, plant);
     var cFilters = [];
    cFilters.push(oFilter);
    cFilters.push(oFilter1);
    cFilters.push(oFilter2);
    aFilters = new sap.ui.model.Filter({filters: cFilters, and: true });
    break;
    case "udcode":
    var formModel = this.getView().getModel("udformList");
      var inspectionlot = formModel.getData()[0].Prueflos;
    oFilter = new sap.ui.model.Filter("Ss",sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
     oFilter1 = new sap.ui.model.Filter("Vc",sap.ui.model.FilterOperator.Contains, sTerm.toUpperCase());
     oFilter2 = new sap.ui.model.Filter("Prueflos",sap.ui.model.FilterOperator.EQ, inspectionlot);
     var cFilters = [];
    cFilters.push(oFilter);
    cFilters.push(oFilter1);
    cFilters.push(oFilter2);
    aFilters = new sap.ui.model.Filter({filters: cFilters, and: true });
    break;
    }
    }
      oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
      oEvent.getSource().setFilterSuggests(false);
    },

  //live change F4
  handleLiveChange:function(oEvt){
    this.inputId = oEvt.getSource().getId();
    var newValue = oEvt.getParameter("value");
    var oModel  = this.getView().getModel();
    this.getView().byId(this.inputId).setValue(newValue.toUpperCase());
    var inValue = this.getView().byId(this.inputId);
     var aFilter,oFilter,oFilter1;
    var serviceUrl;
    var value = this.inputId.split("--")[1];
     if(value.indexOf("clone") > -1)
     value=value.split("-")[0];
     switch(value){
    case "udSdlc":
     var formModel = this.getView().getModel("udformList");
      var plant = formModel.getData()[0].Werks;
    oFilter = new sap.ui.model.Filter("Lgort",sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
     oFilter1 = new sap.ui.model.Filter("Werks",sap.ui.model.FilterOperator.EQ, plant);
     var cFilters = [];
    cFilters.push(oFilter);
    cFilters.push(oFilter1);
    aFilter = new sap.ui.model.Filter({filters: cFilters, and: true });
    serviceUrl = "/StrLocationF4HelpSet";
    //this.changeSLOC();
    break;
    case "udcode":
     var formModel = this.getView().getModel("udformList");
      var inspectionlot = formModel.getData()[0].Prueflos;
    oFilter = new sap.ui.model.Filter("Code",sap.ui.model.FilterOperator.EQ, newValue.toUpperCase());
     oFilter1 = new sap.ui.model.Filter("Prueflos",sap.ui.model.FilterOperator.EQ, inspectionlot);
     var cFilters = [];
    cFilters.push(oFilter);
    cFilters.push(oFilter1);
    aFilter = new sap.ui.model.Filter({filters: cFilters, and: true });
    serviceUrl = "/UDCodeF4HelpSet";
    this.changeUDcode();
    break;

    }

      var that = this;
      oModel.read(serviceUrl, {
          method: "GET",
          filters: [aFilter],
          success: function(response) {
              var res = response.results;
             if(newValue === "" || res.length === 0){
                if(newValue === ""){
                inValue.setValueState(sap.ui.core.ValueState.None);
                }else{
                inValue.setValueState(sap.ui.core.ValueState.Error);
               }
             }else{
                 inValue.setValueState(sap.ui.core.ValueState.Error);
               }
                if(res.length!== 0){
                  inValue.setValueState(sap.ui.core.ValueState.None);
                }
          },
          error: function(oError) {
            sap.ui.core.BusyIndicator.hide();
            if (oError.name) {
    sap.m.MessageBox.show(oError.name,sap.m.MessageBox.Icon.ERROR);
            } else {
    var oXmlData = oError.response.body;
    var oXMLModel = new sap.ui.model.xml.XMLModel();
    oXMLModel.setXML(oXmlData);
    var otext = oXMLModel.getProperty("/message");
    sap.m.MessageBox.show(otext,sap.m.MessageBox.Icon.ERROR);
            }
        }
      });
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