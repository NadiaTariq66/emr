export function alphaNumericSpaceMask(){
    return {'L': { pattern: new RegExp('\[a-zA-Z\\d\\s\]')}};
}
export function alphaNumericSpaceWithDotMask(){
    return {'L': { pattern: new RegExp('\[a-zA-Z\\d\.\\s\]')}};
}
export function alphaNumericMask(){
    return {'L': { pattern: new RegExp('\[a-zA-Z\\d\]')}};
}
export function ssnMask(){
    return {'X': { pattern: new RegExp('\\*|\[0-9\]')}};
}
export function alphabetSpaceMask(){
    return {'L': { pattern: new RegExp('\[a-zA-Z\\s\]')}};
}
export function alphaNumericWithHiphenMask(){
    return {'L': { pattern: new RegExp('\[a-zA-Z\\d\\-\]')}};
}
export function alphaNumericWithUnderscoreHiphenMask(){
    return {'L': { pattern: new RegExp('\[a-zA-Z\\d\\_-\]')}};
}
export function claimIndicatorMask(){
    return {'D': { pattern: new RegExp('\[a-zA-Z\\d\]')},'L': { pattern: new RegExp('\[a-zA-Z\\s\]')}};
}
export function numericWithUnderscoreHiphenMask(){
    return {'X': { pattern: new RegExp('\[0-9\\_-\]')}};
}
export function numericMask(){
    return {'X': { pattern: new RegExp('\[0-9\]')}};
}
export function FormatCodeMask() {
    return { 'X': { pattern: new RegExp("[ABCD]+") } };
}
export function alphabetSpaceHyphenApostropheMask(){
    return {'L': { pattern: new RegExp('[a-zA-Z\\s\\-\\\']')}};
}
export function namesCustomSpecialCharactersMask(){
    return {'L': { pattern: new RegExp("^[-',._() A-Za-z0-9áéíóúÁÉÍÓÚñÑüÜ]*$") }};
}