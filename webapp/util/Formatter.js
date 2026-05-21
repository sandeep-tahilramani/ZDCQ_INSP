sap.ui.define([], function () {
    "use strict";

    return {
        i18nBundle: function (oText, x) {
            if (oText) {
                var resourceBundle = x.getView().getModel("i18n").getResourceBundle();
                return resourceBundle.getText(oText);
            } else {
                return "";
            }
        },
        status: function (oVal) {
            return oVal !== "X";
        },
        visibleStatus: function (oVal) {
            return oVal === "X";
        }
    };
});
