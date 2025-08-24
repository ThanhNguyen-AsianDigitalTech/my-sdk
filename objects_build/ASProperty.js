"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASProperty = exports.ASPropertySubCategory = void 0;
const _1 = require(".");
/* eslint-disable no-unused-vars */
var ASPropertySubCategory;
(function (ASPropertySubCategory) {
    ASPropertySubCategory["VISIBILITY"] = "Visibility";
    ASPropertySubCategory["STYLING"] = "Styling";
    ASPropertySubCategory["PADDING"] = "Padding";
    ASPropertySubCategory["TEXT"] = "Text";
})(ASPropertySubCategory = exports.ASPropertySubCategory || (exports.ASPropertySubCategory = {}));
class ASProperty {
    constructor() {
        this.valueList = [];
        this.propertyParameterMapping = {};
        this.isLocked = false;
        this.isInherited = false;
        this.setDescription = (description) => {
            this.description = description;
        };
        this.getDescription = () => {
            return this.description;
        };
        this.getName = () => {
            return this.name;
        };
        this.setId = (id) => {
            this.id = id;
        };
        this.getId = () => {
            return this.id;
        };
        this.setStyleProp = (styleProp) => {
            this.styleProp = styleProp;
        };
        this.setSubCategory = (subCategory) => {
            this.subCategory = subCategory;
        };
        this.getSubCategory = () => {
            return this.subCategory;
        };
        this.getCategory = () => {
            return this.category;
        };
        this.setCategory = (category) => {
            this.category = category;
        };
        this.setIsLocked = (isLocked) => {
            this.isLocked = isLocked;
        };
        this.getIsLocked = () => {
            return this.isLocked;
        };
        this.setIsInherited = (isInherited) => {
            this.isInherited = isInherited;
        };
        this.getIsInherited = () => {
            return this.isInherited;
        };
        this.getStyleProp = () => {
            return this.styleProp;
        };
        this.setIsStyleProp = (isStyleProp) => {
            this.isStyleProp = isStyleProp;
        };
        this.getIsStyleProp = () => {
            return this.isStyleProp;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getType = () => {
            return this.type;
        };
        this.setValue = (value) => {
            if (!this.parentRef) {
                this.value = value;
                return;
            }
            const propertyValue = value.value;
            if (_1.ASUtils.isDataMappingEncoded("", propertyValue)) {
                this.getParentRef().getDependencyGraph() &&
                    this.getParentRef()
                        .getDependencyGraph()
                        .removePropertyConnectionNode(this);
                this.value = value;
                this.getParentRef().getDependencyGraph() &&
                    this.getParentRef()
                        .getDependencyGraph()
                        .addPropertyReference(this.getParentRef().getScreenRef().getId(), this, "reference");
            }
            else {
                const encoded = _1.ASUtils.encodeDataMapping("", propertyValue, undefined, this.parentRef.getScreenRef());
                this.getParentRef().getDependencyGraph() &&
                    this.getParentRef()
                        .getDependencyGraph()
                        .removePropertyConnectionNode(this);
                this.value = {
                    value: encoded.dataMap,
                };
                this.getParentRef().getDependencyGraph() &&
                    this.getParentRef()
                        .getDependencyGraph()
                        .addPropertyReference(this.getParentRef().getScreenRef().getId(), this, "reference");
            }
        };
        this.getValue = (decode = true) => {
            if (!this.parentRef) {
                return this.value;
            }
            if (decode) {
                const result = {};
                const decoded = _1.ASUtils.decodeDataMapping("", this.value.value, undefined, this.parentRef.getScreenRef());
                result["value"] = decoded.dataMap;
                return result;
            }
            else {
                return this.value;
            }
        };
        this.setValueList = (valueList) => {
            this.valueList = valueList;
        };
        this.getValueList = () => {
            return this.valueList;
        };
        this.setWidget = (widget) => {
            this.widget = widget;
        };
        this.getWidget = () => {
            return this.widget;
        };
        this.setPropertyParameterMapping = (parameterMapping) => {
            this.propertyParameterMapping = parameterMapping;
        };
        this.getPropertyParameterMapping = () => {
            return this.propertyParameterMapping;
        };
    }
    getParentRef() {
        return this.parentRef;
    }
    setParentRef(value) {
        this.parentRef = value;
    }
    setName(name) {
        this.name = name;
    }
}
exports.ASProperty = ASProperty;
