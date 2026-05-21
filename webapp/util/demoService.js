sap.ui.define([], function () {
    "use strict";

    return {
        oData : {
            _persoSchemaVersion: "1.0",
            aColumns : [
                { id: "demoPersoApp-inspTable-wtNo", order: 0, text: "{i18n>WTNO}", visible: true },            
                { id: "demoPersoApp-inspTable-itemNo", order: 1, text: "{i18n>ITEMNO}", visible: true },
                { id: "demoPersoApp-inspTable-inspLot", order: 2, text: "{i18n>INSPLOT}", visible: true },
                { id: "demoPersoApp-inspTable-material", order: 3, text: "{i18n>MATERIAL}", visible: true },
                { id: "demoPersoApp-inspTable-matDesc", order: 4, text: "{i18n>DESCRIPTION}", visible: true },
                { id: "demoPersoApp-inspTable-qty", order: 5, text: "{i18n>QTY}", visible: true },
                { id: "demoPersoApp-inspTable-uom", order: 6, text: "{i18n>UOM}", visible: true },
                { id: "demoPersoApp-inspTable-vendorName", order: 7, text: "{i18n>VENDOR}", visible: true },
                { id: "demoPersoApp-inspTable-batch", order: 8, text: "{i18n>BATCH}", visible: true },
                { id: "demoPersoApp-inspTable-po", order: 9, text: "{i18n>PURCHORDER}", visible: true }
            ]
        },

        getPersData : function () {
            var oDeferred = new jQuery.Deferred();
            if (!this._oBundle) {
                this._oBundle = this.oData;
            }
            var oBundle = this._oBundle;
            oDeferred.resolve(oBundle);
            return oDeferred.promise();
        },

        setPersData : function (oBundle) {
            var oDeferred = new jQuery.Deferred();
            this._oBundle = oBundle;
            oDeferred.resolve();
            return oDeferred.promise();
        },
    
        resetPersData : function () {
            var oDeferred = new jQuery.Deferred();
            var oInitialData = {
                _persoSchemaVersion: "1.0",
                aColumns : [
                    { id: "demoPersoApp-inspTable-wtNo", order: 0, text: "{i18n>WTNO}", visible: true },            
                    { id: "demoPersoApp-inspTable-itemNo", order: 1, text: "{i18n>ITEMNO}", visible: true },
                    { id: "demoPersoApp-inspTable-inspLot", order: 2, text: "{i18n>INSPLOT}", visible: true },
                    { id: "demoPersoApp-inspTable-material", order: 3, text: "{i18n>MATERIAL}", visible: true },
                    { id: "demoPersoApp-inspTable-matDesc", order: 4, text: "{i18n>DESCRIPTION}", visible: true },
                    { id: "demoPersoApp-inspTable-qty", order: 5, text: "{i18n>QTY}", visible: true },
                    { id: "demoPersoApp-inspTable-uom", order: 6, text: "{i18n>UOM}", visible: true },
                    { id: "demoPersoApp-inspTable-vendor", order: 7, text: "{i18n>VENDOR}", visible: true },
                    { id: "demoPersoApp-inspTable-batch", order: 8, text: "{i18n>BATCH}", visible: true },
                    { id: "demoPersoApp-inspTable-po", order: 9, text: "{i18n>PURCHORDER}", visible: true }
                ]
            };

            this._oBundle = oInitialData;
            oDeferred.resolve();
            return oDeferred.promise();
        }
    };
});
