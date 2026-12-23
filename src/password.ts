import type { Key } from './i18n';
/** Same rules as Firebase's password policy, including its list of symbols, so that both always agree. */
const RULES: [Key, RegExp][] = [
  ['ruleLen', /^.{8,}$/s], ['ruleUp', /[A-Z]/], ['ruleLow', /[a-z]/], ['ruleNum', /[0-9]/], ['ruleSym', /[\^$*.[\]{}()?"!@#%&/\\,><':;|_~]/],
];
export const checkPassword = (pw: string) => RULES.map(([key, re]) => ({ key, ok: re.test(pw) }));
export const strong = (pw: string) => RULES.every(([, re]) => re.test(pw));
