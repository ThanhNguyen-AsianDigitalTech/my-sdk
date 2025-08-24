export const PROPERTY_TYPE = {
  TYPOGRAPHY: "typography",
  ITALIC: "italic",
  UNDERLINE: "underline",
};

export const FONT_TYPE = {
  PRIMARY: "primaryFont",
  SECONDARY: "secondaryFont",
};

export const PLACEHOLDER_TXT = {
  TEXTFIELD: "Enter",
  DROPDOWN: "Select",
};

export const VALIDATION_MSGS = {
  REQUIRED: "is required",
  MIN: "minimum length is",
  MAX: "maximum length is",
  EMAIL: "Invalid email address",
};

export const WIDGET_TYPES = {
  AS_TEXT_FIELD: "ASTextField",
  AS_PASSWORD_FIELD: "ASPasswordTextField",
  AS_DROPDOWN: "ASDropDown",
};

export const AJV_OPTIONS = {
  allErrors: true,
  strict: true,
  strictSchema: true,
  strictTypes: true,
  strictRequired: true,
  validateFormats: true,
  strictTuples: false,
  logger: false as false | undefined, // Ensure it's typed correctly
};

export const APP_LOAD_KEYS = {
  APP_IMAGES: "APP_IMAGES",
  THEME: "THEME",
  SPLASH_SCREEN: "SPLASH_SCREEN",
  APP_CONFIG: "APP_CONFIG",
  ENVIRONMENTS: "ENVIRONMENTS",
  NOTIFICATIONS: "NOTIFICATIONS",
  VARIABLES: "VARIABLES",
  APP_WORKFLOWS: "APP_WORKFLOWS"
}

export const NON_COMPOSITE_WIDGETS = [
  "ASTextField",
  "ASPasswordTextField",
  "ASImage",
  "ASSwipeButton",
  "ASDropDown",
  "ASRadioButton"
]

export const DEFAULT_THEME = "147c4e70-480b-431c-b7ea-4ac9119abd70"

export const SCREEN_OPTIONS = {
  SAFE_AREA: 'SAFE_AREA',
  BACKGROUND_COLOR: 'BACKGROUND_COLOR'
}

export const JSON_SCHEMA_TYPE = {
  OBJECT: "object",
  ARRAY: "array"
}

export const UNSUPPORTED_SUB_SCHEMAS = ['allOf', 'anyOf', 'oneOf', 'not'];

export const SUB_SCHEMA_TYPES = ['allOf', 'anyOf', 'oneOf', 'not'];

export const FALLBACK_SUPPORT_VERSIONS = ["1.0.0"];