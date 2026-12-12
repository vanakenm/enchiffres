// Each language has its own URLs: French at the root (/inequalities/), the others under a prefix
// (/nl/inequalities/). The page's <html lang> says which one this is; switching language loads
// another page, so `lang` and `t` are constants.
import * as fr from './fr.js'
import * as nl from './nl.js'
import * as en from './en.js'

const messages = { fr, nl, en }

export const LANGS = Object.keys(messages)
export const lang = LANGS.includes(document.documentElement.lang) ? document.documentElement.lang : 'fr'

/** `t.common`, `t.inequalities`, `t.expenditure`: see fr.js, the reference the others translate */
export const t = messages[lang]

/** URL of a page (path without language prefix) in a given language */
export const url = (path, l = lang) => (l === 'fr' ? '' : `/${l}`) + path

/** path of the current page, without its language prefix */
export const path = location.pathname.replace(/^\/(nl|en)(?=\/)/, '')
