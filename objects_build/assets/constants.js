"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FALLBACK_SUPPORT_VERSIONS = exports.SUB_SCHEMA_TYPES = exports.UNSUPPORTED_SUB_SCHEMAS = exports.JSON_SCHEMA_TYPE = exports.SCREEN_OPTIONS = exports.DEFAULT_THEME = exports.NON_COMPOSITE_WIDGETS = exports.APP_LOAD_KEYS = exports.AJV_OPTIONS = exports.WIDGET_TYPES = exports.VALIDATION_MSGS = exports.PLACEHOLDER_TXT = exports.FONT_TYPE = exports.PROPERTY_TYPE = void 0;
exports.PROPERTY_TYPE = {
    TYPOGRAPHY: "typography",
    ITALIC: "italic",
    UNDERLINE: "underline",
};
exports.FONT_TYPE = {
    PRIMARY: "primaryFont",
    SECONDARY: "secondaryFont",
};
exports.PLACEHOLDER_TXT = {
    TEXTFIELD: "Enter",
    DROPDOWN: "Select",
};
exports.VALIDATION_MSGS = {
    REQUIRED: "is required",
    MIN: "minimum length is",
    MAX: "maximum length is",
    EMAIL: "Invalid email address",
};
exports.WIDGET_TYPES = {
    AS_TEXT_FIELD: "ASTextField",
    AS_PASSWORD_FIELD: "ASPasswordTextField",
    AS_DROPDOWN: "ASDropDown",
};
exports.AJV_OPTIONS = {
    allErrors: true,
    strict: true,
    strictSchema: true,
    strictTypes: true,
    strictRequired: true,
    validateFormats: true,
    strictTuples: false,
    logger: false, // Ensure it's typed correctly
};
exports.APP_LOAD_KEYS = {
    APP_IMAGES: "APP_IMAGES",
    THEME: "THEME",
    SPLASH_SCREEN: "SPLASH_SCREEN",
    APP_CONFIG: "APP_CONFIG",
    ENVIRONMENTS: "ENVIRONMENTS",
    NOTIFICATIONS: "NOTIFICATIONS",
    VARIABLES: "VARIABLES",
    APP_WORKFLOWS: "APP_WORKFLOWS"
};
exports.NON_COMPOSITE_WIDGETS = [
    "ASTextField",
    "ASPasswordTextField",
    "ASImage",
    "ASSwipeButton",
    "ASDropDown",
    "ASRadioButton"
];
exports.DEFAULT_THEME = "147c4e70-480b-431c-b7ea-4ac9119abd70";
exports.SCREEN_OPTIONS = {
    SAFE_AREA: 'SAFE_AREA',
    BACKGROUND_COLOR: 'BACKGROUND_COLOR'
};
exports.JSON_SCHEMA_TYPE = {
    OBJECT: "object",
    ARRAY: "array"
};
exports.UNSUPPORTED_SUB_SCHEMAS = ['allOf', 'anyOf', 'oneOf', 'not'];
exports.SUB_SCHEMA_TYPES = ['allOf', 'anyOf', 'oneOf', 'not'];
exports.FALLBACK_SUPPORT_VERSIONS = ["1.0.0"];
