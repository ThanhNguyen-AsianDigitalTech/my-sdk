"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AS_ALLOWED_ROOT_EXPRESSIONS = exports.AS_RUNTIME_PREFIXED_EXPRESSIONS = exports.AS_RUNTIME_SINGLE_TOKEN_EXPRESSIONS = void 0;
const enums_1 = require("./enums");
exports.AS_RUNTIME_SINGLE_TOKEN_EXPRESSIONS = [
    enums_1.ASRuntimeExpressions.URL,
    enums_1.ASRuntimeExpressions.METHOD,
    enums_1.ASRuntimeExpressions.STATUS_CODE,
];
exports.AS_RUNTIME_PREFIXED_EXPRESSIONS = [
    enums_1.ASRuntimeExpressions.INPUTS,
    enums_1.ASRuntimeExpressions.OUTPUTS,
    enums_1.ASRuntimeExpressions.STEPS,
    enums_1.ASRuntimeExpressions.WORKFLOWS,
];
exports.AS_ALLOWED_ROOT_EXPRESSIONS = [
    enums_1.ASRuntimeExpressions.INPUTS,
    enums_1.ASRuntimeExpressions.OUTPUTS,
    enums_1.ASRuntimeExpressions.STEPS,
    enums_1.ASRuntimeExpressions.WORKFLOWS,
    enums_1.ASRuntimeExpressions.REQUEST,
    enums_1.ASRuntimeExpressions.RESPONSE,
    enums_1.ASRuntimeExpressions.URL,
    enums_1.ASRuntimeExpressions.METHOD,
    enums_1.ASRuntimeExpressions.STATUS_CODE,
];
