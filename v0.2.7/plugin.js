"use strict";(()=>{var V=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},ye=new Map;function Fe(e,t){let r=null,n=l=>{t?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=l)},o=!1,i=0,a=null,f=new Map,h=new Map,d=new Set,k=null,L=null,g=(l,s)=>{!r||o||(s&&s.length>0?r.postMessage(l,s):r.postMessage(l))},v=l=>g(l),N=(l,s,p)=>{if(o||!r)return Promise.reject(new V({code:"CANCELLED",message:"Plugin session is not active"}));if(p?.aborted)return Promise.reject(new V({code:"CANCELLED",message:"Request aborted"}));let m=`p_${++i}`;return new Promise((C,D)=>{let R;if(p){let P=()=>{f.get(m)&&(f.delete(m),v({kind:"notification",method:"cancelRequest",params:{requestId:m}}),D(new V({code:"CANCELLED",message:"Request cancelled"})))};p.addEventListener("abort",P,{once:!0}),R=()=>p.removeEventListener("abort",P)}f.set(m,{resolve:C,reject:D,cleanupAbort:R}),g({kind:"request",requestId:m,method:l,params:s})})},I=l=>({get init(){return a??l},getPeople:(s,p)=>N("getPeople",s,p?.signal),getAncestors:(s,p)=>N("getAncestors",s,p?.signal),getDescendants:(s,p)=>N("getDescendants",s,p?.signal),getAll:s=>N("getAll",{},s?.signal),getMedia:(s,p)=>N("getMedia",s,p?.signal),async getMediaObjectUrl(s,p){let m=await N("getMedia",{mediaId:s,maxWidth:p?.maxWidth,maxHeight:p?.maxHeight},p?.signal),C=new Blob([m.data],{type:m.mimeType||"application/octet-stream"}),D=URL.createObjectURL(C);return d.add(D),ye.set(D,C),D},revokeMediaObjectUrl(s){if(d.delete(s)){ye.delete(s);try{URL.revokeObjectURL(s)}catch{}}},openPersonLink:(s,p)=>N("openPersonLink",{personId:s,url:p}),selectPerson:s=>v({kind:"notification",method:"selectPerson",params:{personId:s}}),setRootPerson:s=>v({kind:"notification",method:"requestRootPerson",params:{personId:s}}),setPluginState:s=>v({kind:"notification",method:"updatePluginState",params:{pluginState:s}}),setSettingsSchema:s=>v({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:s}}),reportFatalError:(s,p)=>v({kind:"notification",method:"fatalError",params:{message:s,stack:p}})}),A=null,W=!1,X=[],O=Promise.resolve(),K=async l=>{if(!o)try{switch(l.method){case"setRootPerson":{a&&(a={...a,rootPersonId:l.params.personId}),A&&e.onRootPersonChange&&await e.onRootPersonChange(l.params.personId,A);break}case"setSelectedPerson":{a&&(a={...a,selectedPersonId:l.params.personId}),A&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(l.params.personId,A);break}case"setSettings":{a&&(a={...a,settings:l.params.settings}),A&&e.onSettingsChange&&await e.onSettingsChange(l.params.settings,A);break}case"setLocale":{n(l.params.locale),a&&(a={...a,locale:l.params.locale}),A&&e.onLocaleChange&&await e.onLocaleChange(l.params.locale,A);break}case"setTheme":{a&&(a={...a,theme:l.params.theme}),A&&e.onThemeChange&&await e.onThemeChange(l.params.theme,A);break}}}catch(s){let p=s instanceof Error?s.message:String(s),m=s instanceof Error?s.stack:void 0;v({kind:"notification",method:"fatalError",params:{message:p,stack:m}})}},G=l=>{O=O.then(()=>K(l))},w=async l=>{if(o)return;let s=l.data;if(!(!s||typeof s!="object")){if(s.kind==="response"){let p=f.get(s.requestId);if(!p)return;f.delete(s.requestId),p.cleanupAbort?.();let m=s.payload;m.ok?p.resolve(m.result):p.reject(new V(m.error));return}if(s.kind==="request"&&s.method==="export"){if(!A||!e.onExport){g({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${s.params.format}" is not implemented`}}});return}let p=new AbortController;h.set(s.requestId,p);try{let m=p.signal;if(await new Promise(R=>{let P=()=>{m.removeEventListener("abort",P),R()};m.addEventListener("abort",P,{once:!0}),O.then(P)}),m.aborted)throw new DOMException("Export cancelled","AbortError");let C=await e.onExport(s.params.format,s.params.options,A,p.signal);if(p.signal.aborted){g({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let D=C.data instanceof ArrayBuffer?[C.data]:[];g({kind:"response",requestId:s.requestId,payload:{ok:!0,result:C}},D)}catch(m){if(p.signal.aborted||m instanceof DOMException&&m.name==="AbortError"){g({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let C=m instanceof Error?m.message:String(m),D=m instanceof V?{code:m.code,message:m.message,...m.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:C};g({kind:"response",requestId:s.requestId,payload:{ok:!1,error:D}})}finally{h.get(s.requestId)===p&&h.delete(s.requestId)}return}if(s.kind==="notification"){if(s.method==="cancelRequest"){let p=h.get(s.params.requestId);p&&(p.abort(),h.delete(s.params.requestId));return}if(s.method==="init"){try{n(s.params.locale),a=s.params,A=I(s.params);let p=await e.onInit(s.params,A);if(o)return;v({kind:"notification",method:"ready",params:p}),W=!0;let m=X.splice(0);for(let C of m)G(C)}catch(p){let m=p instanceof Error?p.message:String(p),C=p instanceof Error?p.stack:void 0;v({kind:"notification",method:"fatalError",params:{message:m,stack:C}})}return}W?G(s):X.push(s)}}},$=l=>{r||o||(r=l,r.onmessage=s=>{w(s)},r.start(),v({kind:"notification",method:"booted"}))};if(t?.port)$(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)$(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push($),k=l=>{if(l.source!==window.parent)return;let s=l.data;!s||s.type!=="oaks:bootstrap"||s.protocolVersion!=="1"||!l.ports?.[0]||(k&&(window.removeEventListener("message",k),k=null),$(l.ports[0]))},window.addEventListener("message",k);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(L=l=>{if(o||!r||l.defaultPrevented)return;let s=l.target;if(s){let R=s.tagName?.toUpperCase();if(R==="INPUT"||R==="TEXTAREA"||R==="SELECT"||s.isContentEditable||s.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let p=l.key==="Escape"&&!l.ctrlKey&&!l.metaKey&&!l.altKey,m=l.key==="/"&&!l.ctrlKey&&!l.metaKey&&!l.altKey,C=(l.key==="k"||l.key==="K")&&(l.metaKey||l.ctrlKey)&&!l.altKey,D=l.altKey&&!l.ctrlKey&&!l.metaKey&&(l.key==="1"||l.key==="2"||l.key==="3"||l.code==="Digit1"||l.code==="Digit2"||l.code==="Digit3");!p&&!m&&!C&&!D||(l.preventDefault(),v({kind:"notification",method:"hostShortcut",params:{key:l.key,...l.code?{code:l.code}:{},...l.ctrlKey?{ctrlKey:!0}:{},...l.metaKey?{metaKey:!0}:{},...l.altKey?{altKey:!0}:{},...l.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",L)),{destroy(){if(!o){if(o=!0,X.length=0,typeof window<"u"&&(k&&(window.removeEventListener("message",k),k=null),L&&(window.removeEventListener("keydown",L),L=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let l=window.__OAKS_PORT_CALLBACKS__.indexOf($);l!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(l,1)}for(let[,l]of h)l.abort();h.clear();for(let[,l]of f)l.cleanupAbort?.(),l.reject(new V({code:"CANCELLED",message:"Plugin destroyed"}));f.clear();for(let l of d){ye.delete(l);try{URL.revokeObjectURL(l)}catch{}}if(d.clear(),r){try{r.close()}catch{}r=null}e.onDestroy?.()}}}}var ut={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function E(e){return e.replace(/[&<>"']/g,t=>ut[t]??t)}function we(e,t){if(t){let n=document.getElementById(t);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=e,n}let r=document.createElement("style");return t&&(r.id=t),r.textContent=e,(document.head??document.documentElement).appendChild(r),r}var Oe={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}},ft={about:"~",before:"<",after:">",calculated:"~",estimated:"~",betweenPrefix:"",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"*",died:"\u2020"};function pt(e,t=!1){if(t)return ft;let r=e.toLowerCase().split(/[-_]/)[0]??"en";return Oe[r]??Oe.en}function mt(e,t){let r=new Date(0);return r.setUTCFullYear(e??2e3,t,0),r.getUTCDate()}function _e(e,t,r){let{year:n,month:o,day:i}=e;if(n===void 0&&o===void 0&&i===void 0)return"";if(n!==void 0&&o===void 0&&i===void 0)return String(n);if(o!==void 0&&Number.isInteger(o)&&o>=1&&o<=12){let a=mt(n,o),f=i!==void 0&&Number.isInteger(i)&&i>=1&&i<=a?i:void 0;if(r==="numeric"){let h=String(o).padStart(2,"0"),d=f!==void 0?String(f).padStart(2,"0"):"";return n!==void 0&&d?`${n}-${h}-${d}`:n!==void 0?`${n}-${h}`:d?`${h}-${d}`:h}try{let h=new Date(0);h.setUTCFullYear(n??2e3,o-1,f??1);let d={timeZone:"UTC",month:r,...n!==void 0?{year:"numeric"}:{},...f!==void 0?{day:"numeric"}:{}};return new Intl.DateTimeFormat(t,d).format(h)}catch{let h=String(o).padStart(2,"0"),d=f!==void 0?`-${String(f).padStart(2,"0")}`:"";return n!==void 0?`${n}-${h}${d}`:`${h}${d}`}}return n!==void 0?String(n):""}function ht(e,t,r,n){if(!t||t==="exact")return r?`${e}\u2013${r}`:e;switch(t){case"about":return`${n.about}${e}`;case"before":return`${n.before}${e}`;case"after":return`${n.after}${e}`;case"calculated":return`${n.calculated}${e}`;case"estimated":return`${n.estimated}${e}`;case"between":return r?`${n.betweenPrefix}${e}${n.betweenJoin}${r}`:`${n.betweenPrefix}${e}`;case"from_to":return r?`${n.fromPrefix}${e}${n.fromJoin}${r}`:e}}function He(e,t={}){if(!e)return"";let r=t.locale??"en",n=!!t.compact,o=t.monthStyle??(n?"numeric":"short"),i=t.includeQualifier??!0,a=_e(e,r,o);if(!a)return e.raw?.trim()??"";let f=e.end?_e(e.end,r,o):"";return i?ht(a,e.qualifier,f,pt(r,n)):f?`${a}\u2013${f}`:a}function ve(e,t){let r=new Map;for(let o of e.individuals)r.set(o.id,o);for(let o of t.individuals){let i=r.get(o.id);i?r.set(o.id,{...i,...o,famc:[...new Set([...i.famc,...o.famc])],fams:[...new Set([...i.fams,...o.fams])],mediaIds:[...new Set([...i.mediaIds,...o.mediaIds])]}):r.set(o.id,o)}let n=new Map;for(let o of e.families)n.set(o.id,o);for(let o of t.families){let i=n.get(o.id);i?n.set(o.id,{...i,...o,husb:o.husb??i.husb,wife:o.wife??i.wife,children:[...new Set([...i.children,...o.children])]}):n.set(o.id,o)}return{individuals:[...r.values()],families:[...n.values()]}}function ae(e){return!!(e instanceof V&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function ke(){let e=0,t=null,r=()=>{e+=1,t?.abort(),t=null},n=()=>{t?.abort();let o=++e,i=new AbortController;return t=i,{seq:o,signal:i.signal,isCurrent:()=>o===e&&!i.signal.aborted}};return{begin:n,cancel:r,async run(o){let i=n();try{let a=await o(i);return i.isCurrent()?a:void 0}catch(a){if(!i.isCurrent()||ae(a))return;throw a}}}}var bt=`:root {
  color-scheme: light;
  --oaks-bg: #ffffff;
  --oaks-canvas: #f8fafc;
  --oaks-surface: rgba(255, 255, 255, 0.94);
  --oaks-surface-solid: #f8fafc;
  --oaks-surface-hover: #f1f5f9;
  --oaks-text: #0f172a;
  --oaks-text-secondary: #334155;
  --oaks-text-muted: #475569;
  --oaks-border: #e2e8f0;
  --oaks-border-strong: #cbd5e1;
  --oaks-accent: #2563eb;
  --oaks-accent-soft: rgba(37, 99, 235, 0.14);
  --oaks-accent-text: #1d4ed8;
  --oaks-shadow: 0 2px 12px rgba(15, 23, 42, 0.1);
  --oaks-warn-bg: #fffbeb;
  --oaks-warn-border: #f59e0b;
  --oaks-warn-text: #92400e;
  --oaks-error-bg: #fef2f2;
  --oaks-error-border: #fca5a5;
  --oaks-error-text: #991b1b;
  --oaks-info-bg: #eff6ff;
  --oaks-info-border: #bfdbfe;
  --oaks-info-text: #1e40af;
  --oaks-radius: 8px;
}
[data-theme="dark"] {
  color-scheme: dark;
  --oaks-bg: #0f172a;
  --oaks-canvas: #0f172a;
  --oaks-surface: rgba(30, 41, 59, 0.94);
  --oaks-surface-solid: #1e293b;
  --oaks-surface-hover: #334155;
  --oaks-text: #f1f5f9;
  --oaks-text-secondary: #cbd5e1;
  --oaks-text-muted: #94a3b8;
  --oaks-border: #334155;
  --oaks-border-strong: #475569;
  --oaks-accent: #60a5fa;
  --oaks-accent-soft: rgba(96, 165, 250, 0.2);
  --oaks-accent-text: #93c5fd;
  --oaks-shadow: 0 2px 14px rgba(0, 0, 0, 0.45);
  --oaks-warn-bg: #292014;
  --oaks-warn-border: #d97706;
  --oaks-warn-text: #fcd34d;
  --oaks-error-bg: #450a0a;
  --oaks-error-border: #dc2626;
  --oaks-error-text: #fecaca;
  --oaks-info-bg: #172554;
  --oaks-info-border: #1d4ed8;
  --oaks-info-text: #bfdbfe;
}
.oaks-toolbar {
  position: absolute;
  right: 14px;
  bottom: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-surface);
  border: 1px solid var(--oaks-border-strong);
  box-shadow: var(--oaks-shadow);
}
.oaks-toolbar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--oaks-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.oaks-toolbar-btn:hover {
  background: var(--oaks-surface-hover);
}
@media (pointer: coarse) {
  .oaks-toolbar-btn {
    min-width: 44px;
    height: 44px;
  }
}
.oaks-toolbar-btn:focus-visible,
.oaks-pill-btn:focus-visible,
.oaks-notice-close:focus-visible {
  outline: 2px solid var(--oaks-accent);
  outline-offset: 1px;
}
.oaks-selection-pill {
  position: absolute;
  left: 14px;
  bottom: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  max-width: min(360px, calc(100% - 240px));
  flex-wrap: wrap;
  overflow: hidden;
  padding: 6px 10px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-surface);
  border: 1px solid var(--oaks-border-strong);
  box-shadow: var(--oaks-shadow);
  color: var(--oaks-text);
  font-size: 12.5px;
}
.oaks-selection-pill[hidden],
.oaks-notice[hidden],
.oaks-empty[hidden] {
  display: none !important;
}
.oaks-pill-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.oaks-pill-meta {
  flex: 0 0 auto;
  font-size: 11px;
  color: var(--oaks-text-muted);
}
.oaks-pill-btn {
  flex: 0 1 auto;
  max-width: 100%;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--oaks-accent);
  background: var(--oaks-accent-soft);
  color: var(--oaks-accent-text);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.oaks-pill-btn:hover {
  background: var(--oaks-accent);
  color: #ffffff;
}
[data-theme="dark"] .oaks-pill-btn:hover {
  color: #0f172a;
}
@media (max-width: 600px) {
  .oaks-selection-pill {
    bottom: 76px;
    max-width: calc(100% - 28px);
  }
  .oaks-pill-btn {
    white-space: normal;
    text-align: center;
  }
}
.oaks-notice {
  position: absolute;
  top: 12px;
  left: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: min(520px, calc(100% - 28px));
  padding: 6px 10px 6px 12px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-info-bg);
  border: 1px solid var(--oaks-info-border);
  color: var(--oaks-info-text);
  font-size: 12px;
  line-height: 1.35;
  box-shadow: var(--oaks-shadow);
  user-select: text;
}
.oaks-notice.oaks-notice-warn {
  background: var(--oaks-warn-bg);
  border-color: var(--oaks-warn-border);
  color: var(--oaks-warn-text);
}
.oaks-notice.oaks-notice-error {
  background: var(--oaks-error-bg);
  border-color: var(--oaks-error-border);
  color: var(--oaks-error-text);
}
.oaks-notice.oaks-notice-inline {
  position: static;
  display: flex;
  justify-content: space-between;
  width: 100%;
  max-width: none;
  box-sizing: border-box;
  box-shadow: none;
}
.oaks-notice-close {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 16px;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
}
.oaks-notice-close:hover {
  background: rgba(128, 128, 128, 0.18);
}
.oaks-empty {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--oaks-text-muted);
  pointer-events: none;
  user-select: text;
}
`;function ze(e){let t=e==="dark"?"dark":"light";we(bt,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function Se(e,t){let r={...e};if(t)for(let[n,o]of Object.entries(t))o!==void 0&&(r[n]=o);return r}function de(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}function Ke(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:Fe(e())}function Q(e){if(typeof e=="string"){let t=e.trim().toUpperCase();if(t==="M"||t==="F"||t==="X"||t==="U")return t}return"U"}function qe(e){return e.toLowerCase().replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/œ/g,"oe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}function je(e,t="en"){return He(e,{locale:t,compact:!0})}function gt(e){if(!e)return null;if(typeof e.year=="number"&&Number.isFinite(e.year)){let t=typeof e.month=="number"&&e.month>=1&&e.month<=12?e.month:0,r=typeof e.day=="number"&&e.day>=1&&e.day<=31?e.day:0;return e.year*1e4+t*100+r}if(e.raw){let t=/\b(\d{3,4})\b/.exec(e.raw);if(t)return Number(t[1])*1e4}return null}function xt(e,t){let r=e.name?.full?.trim()??"",n=e.name?.given?.trim()??"",o=e.name?.surname?.trim()??"";if(!n&&!o&&r){let i=r.split(/\s+/);i.length===1?n=i[0]:(o=i[i.length-1],n=i.slice(0,-1).join(" "))}return{firstName:n,lastName:o,fullName:r||[n,o].filter(Boolean).join(" ")||t}}function Ue(e,t){if(!e)return[];let r=[];if(t&&r.push(t),e.raw&&r.push(e.raw),typeof e.year=="number"&&Number.isFinite(e.year)&&(r.push(String(e.year)),typeof e.month=="number"&&e.month>=1&&e.month<=12)){let n=String(e.month).padStart(2,"0");if(r.push(`${e.year}-${n}`),typeof e.day=="number"&&e.day>=1&&e.day<=31){let o=String(e.day).padStart(2,"0");r.push(`${e.year}-${n}-${o}`),r.push(`${o}.${n}.${e.year}`)}}return e.end?.year!==void 0&&Number.isFinite(e.end.year)&&r.push(String(e.end.year)),r}function yt(e,t,r="en"){let{firstName:n,lastName:o,fullName:i}=xt(e,t.unnamedPerson),a=(e.alternateNames??[]).map(g=>g?.full?.trim()||[g?.given,g?.surname].filter(Boolean).join(" ").trim()).filter(Boolean),f=je(e.birth?.date,r),h=je(e.death?.date,r),d=e.birth?.place?.trim()??"",k=e.death?.place?.trim()??"",L=[n,o,i,...a,e.id,...Ue(e.birth?.date,f),d,...Ue(e.death?.date,h),k];return{id:e.id,firstName:n,lastName:o,fullName:i,alternateNames:a,sex:Q(e.sex),birthDateText:f,birthSortKey:gt(e.birth?.date),birthPlace:d,deathDateText:h,deathPlace:k,searchHaystack:qe(L.filter(Boolean).join(" "))}}function Ve(e,t,r="en"){return e.individuals.map(n=>yt(n,t,r))}function ee(e,t,r,n){let o=e.length===0,i=t.length===0;return o&&i?0:o?1:i?-1:r.compare(e,t)*n}function Pe(e,t,r){return e===null&&t===null?0:e===null?1:t===null?-1:(e-t)*r}function We(e,t,r,n){let o=new Intl.Collator(n||"en",{sensitivity:"base",numeric:!0}),i=r==="desc"?-1:1;return[...e].sort((a,f)=>{let h=0;return t==="lastName"?h=ee(a.lastName,f.lastName,o,i)||ee(a.firstName,f.firstName,o,1)||Pe(a.birthSortKey,f.birthSortKey,1):t==="firstName"?h=ee(a.firstName,f.firstName,o,i)||ee(a.lastName,f.lastName,o,1)||Pe(a.birthSortKey,f.birthSortKey,1):h=Pe(a.birthSortKey,f.birthSortKey,i)||ee(a.lastName,f.lastName,o,1)||ee(a.firstName,f.firstName,o,1),h||o.compare(a.id,f.id)})}function Xe(e){let{sortedRows:t,query:r,selectedPersonId:n}=e,o=qe(r),i=o.length>0,a;if(!i)a=t;else{let h=o.split(" ").filter(Boolean);a=[];for(let d=0;d<t.length;d++){let k=t[d],L=!0;for(let g=0;g<h.length;g++)if(!k.searchHaystack.includes(h[g])){L=!1;break}L&&a.push(k)}}let f=null;return i&&n&&(a.some(d=>d.id===n)||(f=t.find(d=>d.id===n)??null)),{matched:a,outsideFilterSelected:f,totalCount:t.length,hasFilter:i}}var _=33,wt=12,vt=50,kt=["lastName","firstName","birthDate","birthPlace","deathDate","deathPlace"],Ce={lastName:{weight:17,minPx:92},firstName:{weight:15,minPx:82},birthDate:{weight:17,minPx:104},birthPlace:{weight:20,minPx:110},deathDate:{weight:17,minPx:104},deathPlace:{weight:20,minPx:110},fullName:{weight:100,minPx:140}},Ee=32;function Le(e){return`pl-row-${encodeURIComponent(e).replace(/%/g,"_")}`}var St='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>';function Ge(e){return!e.lastName&&!e.firstName}function Ne(e){return e.find(t=>t==="lastName"||t==="firstName"||t==="fullName")}function Ae(e,t,r,n){return t===r&&Ge(e)?n.unnamedPerson:Ct(e,t)}function te(e){let t=kt.filter(r=>e[r]);return t.length>0?t:["fullName"]}function De(e,t){switch(e){case"lastName":return t.colLastName;case"firstName":return t.colFirstName;case"birthDate":return t.colBirthDate;case"birthPlace":return t.colBirthPlace;case"deathDate":return t.colDeathDate;case"deathPlace":return t.colDeathPlace;case"fullName":return t.colNameFallback}}function Pt(e){return e==="lastName"||e==="firstName"||e==="birthDate"?e:null}function Ct(e,t){switch(t){case"lastName":return e.lastName;case"firstName":return e.firstName;case"birthDate":return e.birthDateText;case"birthPlace":return e.birthPlace;case"deathDate":return e.deathDateText;case"deathPlace":return e.deathPlace;case"fullName":return e.fullName}}function Ye(e){let t=te(e),r=t.reduce((i,a)=>i+Ce[a].weight,0),n=t.reduce((i,a)=>i+Ce[a].minPx,0)+Ee,o=t.map(i=>{let a=(Ce[i].weight/r*100).toFixed(2);return`<col style="width:calc((100% - ${Ee}px) * ${a} / 100)">`});return o.push(`<col style="width:${Ee}px">`),{colGroupHtml:o.join(""),minWidthPx:n}}function Ze(e,t){let n=te(e.columns).map(o=>{let i=De(o,t),a=Pt(o);if(!a)return`<th scope="col"><span class="pl-th-label">${E(i)}</span></th>`;let f=e.sortBy===a,h=f?e.sortDirection==="asc"?"ascending":"descending":"none",d=f?e.sortDirection==="asc"?"\u25B2":"\u25BC":"\u21C5",k=f&&e.sortDirection==="asc"?t.sortDescTitle(i):t.sortAscTitle(i);return`<th scope="col" aria-sort="${h}"><button type="button" class="pl-sort-btn" data-sort-field="${a}" title="${E(k)}"><span>${E(i)}</span><span class="pl-sort-icon" aria-hidden="true">${d}</span></button></th>`});return n.push(`<th scope="col" class="pl-col-actions" aria-label="${E(t.colActions)}"></th>`),`<tr>${n.join("")}</tr>`}function Je(e){let{totalRows:t,scrollTop:r,viewportHeight:n,headerHeight:o}=e,i=e.footerHeight??0,a=e.overscan??wt;if(t===0)return{startIndex:0,endIndex:0,topSpacerPx:0,bottomSpacerPx:0};let f=Math.max(0,r),h=Math.max(_*10,n-o-i),d=Math.max(0,Math.floor(f/_)-a),k=Math.min(t,Math.ceil((f+h)/_)+a);return{startIndex:d,endIndex:k,topSpacerPx:d*_,bottomSpacerPx:Math.max(0,(t-k)*_)}}function Qe(e){let{display:t,selectedPersonId:r,currentScrollTop:n,viewportHeight:o,headerHeight:i}=e,a=e.footerHeight??0;if(!r||t.outsideFilterSelected?.id===r)return null;let f=t.matched.findIndex(L=>L.id===r);if(f===-1)return null;let h=f*_,d=h+_,k=Math.max(_,o-i-a);return h>=n&&d<=n+k?null:Math.max(0,h-Math.max(0,(k-_)/2))}function et(e,t,r,n=_,o=vt){return r!=="smooth"?r:Math.abs(t-e)/n<=o?"smooth":"auto"}function tt(e){let{row:t,cols:r,isSelected:n,isRoot:o,isOutsideFilter:i,rowIndex:a,strings:f}=e,h=["pl-row"];n&&h.push("pl-selected"),o&&h.push("pl-root-person"),i&&h.push("pl-outside-filter");let d=Ne(r),k=Ge(t),L=r.map((v,N)=>{let I=Ae(t,v,d,f),A=E(I),W=v==="birthDate"||v==="deathDate",X=v==="birthPlace"||v==="deathPlace",O=v===d&&k,K=[];W?K.push("pl-cell-date"):X&&K.push("pl-cell-muted"),O&&K.push("pl-cell-unnamed");let G=K.join(" "),w=I?` title="${A}"`:"";if(N===0&&(o||i)){let $=[];return o&&$.push(`<span class="pl-root-badge" title="${E(f.currentRootTitle)}">${E(f.currentRootBadge)}</span>`),i&&$.push(`<span class="pl-outside-badge" title="${E(f.outsideFilterTitle)}">${E(f.outsideFilterBadge)}</span>`),`<td class="${G}"${w}><span class="pl-cell-primary"><span class="pl-cell-text">${A}</span>${$.join("")}</span></td>`}return`<td class="${G}"${w}>${A}</td>`});o?L.push('<td class="pl-col-actions"></td>'):L.push(`<td class="pl-col-actions"><button type="button" class="pl-root-btn" data-root-person-id="${E(t.id)}" title="${E(f.setRootAction)}" aria-label="${E(f.setRootAction)}">${St}</button></td>`);let g=E(Q(t.sex));return`<tr id="${Le(t.id)}" class="${h.join(" ")}" data-person-id="${E(t.id)}" data-sex="${g}"${n?' aria-selected="true"':""}${o?' data-root="true"':""}${i?' data-outside-filter="true"':""}${a!==void 0?` aria-rowindex="${a}"`:""}>${L.join("")}</tr>`}function rt(e){let{display:t,options:r,rootPersonId:n=null,strings:o}=e;if(!t.outsideFilterSelected)return"";let i=te(r.columns);return tt({row:t.outsideFilterSelected,cols:i,isSelected:!0,isRoot:t.outsideFilterSelected.id===n,isOutsideFilter:!0,rowIndex:t.matched.length+2,strings:o})}function ot(e){let{display:t,options:r,selectedPersonId:n,rootPersonId:o=null,strings:i,virtualRange:a,errorMessage:f=null}=e,h=te(r.columns),d=h.length+1;if(f)return`<tr><td colspan="${d}" class="pl-empty-cell" role="alert">${E(f)}</td></tr>`;if(t.totalCount===0)return`<tr><td colspan="${d}" class="pl-empty-cell">${E(i.noPeople)}</td></tr>`;if(t.matched.length===0)return`<tr><td colspan="${d}" class="pl-empty-cell">${E(i.noMatches)}</td></tr>`;let k=[],L=a?a.startIndex:0,g=a?a.endIndex:t.matched.length;a&&a.topSpacerPx>0&&k.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${d}" style="height:${a.topSpacerPx}px"></td></tr>`);for(let v=L;v<g;v++){let N=t.matched[v];k.push(tt({row:N,cols:h,isSelected:N.id===n,isRoot:N.id===o,isOutsideFilter:!1,rowIndex:v+2,strings:i}))}return a&&a.bottomSpacerPx>0&&k.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${d}" style="height:${a.bottomSpacerPx}px"></td></tr>`),k.join("")}function nt(e){let{display:t,options:r,strings:n,locale:o="en",treeLabel:i,query:a}=e,f=te(r.columns),h=Ne(f),d=i?`${i} \u2014 ${n.title}`:n.title,k=n.printSubtitle(t.matched.length,t.totalCount,a.trim()),L=f.map(v=>`<th>${E(De(v,n))}</th>`).join(""),g=t.matched.map(v=>{let N=E(Q(v.sex)),I=r.colorBySex?` class="sex-${N}"`:"",A=f.map(W=>`<td>${E(Ae(v,W,h,n))}</td>`).join("");return`<tr${I}>${A}</tr>`}).join("");return`<!DOCTYPE html>
<html lang="${E(o||"en")}">
<head>
<meta charset="utf-8">
<title>${E(d)}</title>
<style>
  @page { margin: 12mm; }
  body {
    margin: 0;
    padding: 16px;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #0f172a;
    background: #ffffff;
    font-size: 11px;
  }
  h1 { margin: 0 0 4px 0; font-size: 16px; }
  p { margin: 0 0 12px 0; color: #475569; font-size: 11px; }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; }
  th, td {
    padding: 5px 8px;
    text-align: left;
    border-bottom: 1px solid #cbd5e1;
    vertical-align: top;
  }
  th {
    background: #f1f5f9;
    font-weight: 600;
    border-bottom: 2px solid #94a3b8;
  }
  tr.sex-M td:first-child { border-left: 3px solid #3b82f6; }
  tr.sex-F td:first-child { border-left: 3px solid #ec4899; }
  tr.sex-X td:first-child { border-left: 3px solid #8b5cf6; }
  tr.sex-U td:first-child { border-left: 3px solid #94a3b8; }
</style>
</head>
<body>
  <h1>${E(d)}</h1>
  <p>${E(k)}</p>
  ${e.partial?`<p>${E(n.partialNotice)}</p>`:""}
  <table>
    <thead><tr>${L}</tr></thead>
    <tbody>${g}</tbody>
  </table>
</body>
</html>`}var Et={title:"Person List",searchPlaceholder:"Filter by name, date, or place\u2026",searchAriaLabel:"Filter people by name, date, or place",clearSearch:"Clear filter",matchCount:(e,t)=>`${e} of ${t}`,totalCount:e=>e===1?"1 person":`${e} people`,colLastName:"Last name",colFirstName:"First name",colBirthDate:"Birth date",colBirthPlace:"Birth place",colDeathDate:"Death date",colDeathPlace:"Death place",colNameFallback:"Name",colActions:"Actions",unnamedPerson:"N.N.",currentRootBadge:"Root",currentRootTitle:"Current root person in the chart",outsideFilterBadge:"Not in filter",outsideFilterTitle:"Currently selected person does not match the active filter",setRootAction:"Show chart for this person",noPeople:"No people to display.",noMatches:"No people match your filter.",loading:"Loading people\u2026",loadError:"Could not load people from this data source.",partialNotice:"Showing loaded profiles only (partial dataset).",dismissNotice:"Dismiss",sortAscTitle:e=>`Sort by ${e} (ascending)`,sortDescTitle:e=>`Sort by ${e} (descending)`,sectionColumns:"Columns",sectionAppearance:"Appearance",fieldColorBySex:"Color-code by sex",printSubtitle:(e,t,r)=>r?`Showing ${e} of ${t} people matching \u201C${r}\u201D`:`${t} ${t===1?"person":"people"}`},Lt={title:"Lista os\xF3b",searchPlaceholder:"Filtruj po nazwisku, imieniu, dacie lub miejscu\u2026",searchAriaLabel:"Filtruj osoby po nazwisku, imieniu, dacie lub miejscu",clearSearch:"Wyczy\u015B\u0107 filtr",matchCount:(e,t)=>`${e} z ${t}`,totalCount:e=>{if(e===1)return"1 osoba";let t=e%10,r=e%100;return t>=2&&t<=4&&(r<12||r>14)?`${e} osoby`:`${e} os\xF3b`},colLastName:"Nazwisko",colFirstName:"Imi\u0119",colBirthDate:"Data ur.",colBirthPlace:"Miejsce ur.",colDeathDate:"Data \u015Bmierci",colDeathPlace:"Miejsce \u015Bmierci",colNameFallback:"Osoba",colActions:"Akcje",unnamedPerson:"N.N.",currentRootBadge:"G\u0142\xF3wna",currentRootTitle:"Aktualna osoba g\u0142\xF3wna na wykresie",outsideFilterBadge:"Poza filtrem",outsideFilterTitle:"Aktualnie wybrana osoba nie pasuje do aktywnego filtra",setRootAction:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",noPeople:"Brak os\xF3b do wy\u015Bwietlenia.",noMatches:"Brak os\xF3b pasuj\u0105cych do filtra.",loading:"Wczytywanie os\xF3b\u2026",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 listy os\xF3b z tego \u017Ar\xF3d\u0142a danych.",partialNotice:"Pokazano tylko wczytane profile (cz\u0119\u015Bciowy zestaw danych).",dismissNotice:"Zamknij",sortAscTitle:e=>`Sortuj wed\u0142ug: ${e} (rosn\u0105co)`,sortDescTitle:e=>`Sortuj wed\u0142ug: ${e} (malej\u0105co)`,sectionColumns:"Kolumny",sectionAppearance:"Wygl\u0105d",fieldColorBySex:"Koloruj wed\u0142ug p\u0142ci",printSubtitle:(e,t,r)=>r?`Pokazano ${e} z ${t} os\xF3b dla filtra \u201E${r}\u201D`:`Liczba os\xF3b: ${t}`};function U(e){return e.toLowerCase().startsWith("pl")?Lt:Et}var ue={showLastName:!0,showFirstName:!0,showBirthDate:!0,showBirthPlace:!0,showDeathDate:!0,showDeathPlace:!1,colorBySex:!0};function $e(e){let t=U(e);return{sections:[{id:"columns",title:t.sectionColumns,fields:[{key:"showBirthPlace",type:"boolean",label:t.colBirthPlace,default:!0},{key:"showDeathPlace",type:"boolean",label:t.colDeathPlace,default:!1},{key:"showBirthDate",type:"boolean",label:t.colBirthDate,default:!0},{key:"showDeathDate",type:"boolean",label:t.colDeathDate,default:!0},{key:"showLastName",type:"boolean",label:t.colLastName,default:!0},{key:"showFirstName",type:"boolean",label:t.colFirstName,default:!0}]},{id:"appearance",title:t.sectionAppearance,fields:[{key:"colorBySex",type:"boolean",label:t.fieldColorBySex,default:!0}]}]}}function Re(e){return e==="firstName"||e==="birthDate"||e==="lastName"?e:"lastName"}function at(e){return e==="desc"?"desc":"asc"}function re(e,t){return{sortBy:t?.sortBy??"lastName",sortDirection:t?.sortDirection??"asc",columns:{lastName:!!(e.showLastName??!0),firstName:!!(e.showFirstName??!0),birthDate:!!(e.showBirthDate??!0),birthPlace:!!(e.showBirthPlace??!0),deathDate:!!(e.showDeathDate??!0),deathPlace:!!(e.showDeathPlace??!1)},colorBySex:!!(e.colorBySex??!0)}}var it=`:root {
  color-scheme: light;
  --pl-bg: var(--oaks-bg, #ffffff);
  --pl-surface: var(--oaks-canvas, #f8fafc);
  --pl-surface-hover: var(--oaks-surface-hover, #f1f5f9);
  --pl-border: var(--oaks-border, #e2e8f0);
  --pl-border-strong: var(--oaks-border-strong, #cbd5e1);
  --pl-text: var(--oaks-text, #0f172a);
  --pl-text-secondary: #475569;
  --pl-muted: var(--oaks-text-muted, #64748b);
  --pl-accent: var(--oaks-accent, #2563eb);
  --pl-accent-soft: var(--oaks-accent-soft, #eff6ff);
  --pl-accent-border: #93c5fd;
  --pl-male-bar: #3b82f6;
  --pl-female-bar: #ec4899;
  --pl-other-bar: #8b5cf6;
  --pl-unknown-bar: #94a3b8;
  --pl-outside-bg: var(--oaks-warn-bg, #fffbeb);
  --pl-outside-border: var(--oaks-warn-border, #f59e0b);
  --pl-outside-badge-bg: #fef3c7;
  --pl-outside-badge-text: var(--oaks-warn-text, #92400e);
  --pl-outside-badge-border: #fcd34d;
  --pl-notice-bg: var(--oaks-info-bg, #eff6ff);
  --pl-notice-border: var(--oaks-info-border, #bfdbfe);
  --pl-notice-text: var(--oaks-info-text, #1e40af);
}

:root[data-theme='dark'] {
  color-scheme: dark;
  --pl-bg: var(--oaks-bg, #0f172a);
  --pl-surface: var(--oaks-surface-solid, #1e293b);
  --pl-surface-hover: var(--oaks-surface-hover, #273449);
  --pl-border: var(--oaks-border, #334155);
  --pl-border-strong: var(--oaks-border-strong, #475569);
  --pl-text: var(--oaks-text, #f1f5f9);
  --pl-text-secondary: #cbd5e1;
  --pl-muted: var(--oaks-text-muted, #94a3b8);
  --pl-accent: var(--oaks-accent, #60a5fa);
  --pl-accent-soft: var(--oaks-accent-soft, rgba(37, 99, 235, 0.24));
  --pl-accent-border: #3b82f6;
  --pl-male-bar: #60a5fa;
  --pl-female-bar: #f472b6;
  --pl-other-bar: #a78bfa;
  --pl-unknown-bar: #64748b;
  --pl-outside-bg: var(--oaks-warn-bg, #2e2412);
  --pl-outside-border: var(--oaks-warn-border, #d97706);
  --pl-outside-badge-bg: rgba(245, 158, 11, 0.24);
  --pl-outside-badge-text: var(--oaks-warn-text, #fde68a);
  --pl-outside-badge-border: rgba(245, 158, 11, 0.55);
  --pl-notice-bg: var(--oaks-info-bg, #172554);
  --pl-notice-border: var(--oaks-info-border, #1d4ed8);
  --pl-notice-text: var(--oaks-info-text, #bfdbfe);
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--pl-bg);
  color: var(--pl-text);
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
  font-size: 13px;
  line-height: 1.4;
}

.pl-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: var(--pl-bg);
}

.pl-search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--pl-border);
  background: var(--pl-surface);
  flex-shrink: 0;
}

.pl-search-field {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.pl-search-icon {
  position: absolute;
  left: 9px;
  width: 14px;
  height: 14px;
  color: var(--pl-muted);
  pointer-events: none;
}

.pl-search-input {
  width: 100%;
  height: 32px;
  padding: 0 30px 0 30px;
  border: 1px solid var(--pl-border-strong);
  border-radius: 8px;
  background: var(--pl-bg);
  color: var(--pl-text);
  font-size: 13px;
  font-family: inherit;
  outline: none;
  transition:
    border-color 120ms ease,
    box-shadow 120ms ease;
}

.pl-search-input::placeholder {
  color: var(--pl-muted);
}

.pl-search-input:focus {
  border-color: var(--pl-accent);
  box-shadow: 0 0 0 2px var(--pl-accent-soft);
}

.pl-search-clear {
  position: absolute;
  right: 5px;
  display: none;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--pl-muted);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}

.pl-search-clear.visible {
  display: inline-flex;
}

.pl-search-clear:hover {
  background: var(--pl-surface-hover);
  color: var(--pl-text);
}

.pl-search-clear:focus-visible {
  outline: 2px solid var(--oaks-accent, var(--pl-accent));
  outline-offset: 1px;
}

.pl-count {
  flex-shrink: 0;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--pl-muted);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.pl-notice {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 10px 5px 12px;
  font-size: 11.5px;
  background: var(--pl-notice-bg);
  color: var(--pl-notice-text);
  border-bottom: 1px solid var(--pl-notice-border);
  flex-shrink: 0;
}

.pl-notice.visible {
  display: flex;
}

.pl-notice-close {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 16px;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
}

.pl-notice-close:hover {
  background: rgba(128, 128, 128, 0.18);
}

.pl-notice-close:focus-visible {
  outline: 2px solid var(--oaks-accent, var(--pl-accent));
  outline-offset: 1px;
}

.pl-table-wrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: var(--pl-bg);
}

.pl-table:focus-visible {
  outline: none;
}

.pl-table-wrap:has(> .pl-table:focus-visible) {
  outline: 2px solid var(--oaks-accent, var(--pl-accent));
  outline-offset: -2px;
}

.pl-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
}

.pl-table thead th {
  position: sticky;
  top: 0;
  z-index: 5;
  padding: 0;
  overflow: hidden;
  text-align: left;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--pl-text-secondary);
  background: var(--pl-surface);
  border-bottom: 1px solid var(--pl-border-strong);
  white-space: nowrap;
  user-select: none;
}

.pl-th-label {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 7px 10px;
}

.pl-sort-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  width: 100%;
  padding: 7px 10px;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms ease;
}

.pl-sort-btn > span:first-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pl-sort-btn:hover {
  background: var(--pl-surface-hover);
  color: var(--pl-text);
}

.pl-sort-btn:focus-visible {
  outline: 2px solid var(--oaks-accent, var(--pl-accent));
  outline-offset: -2px;
}

.pl-table thead th[aria-sort='ascending'] .pl-sort-btn,
.pl-table thead th[aria-sort='descending'] .pl-sort-btn {
  color: var(--pl-accent);
}

.pl-sort-icon {
  flex-shrink: 0;
  font-size: 9px;
  line-height: 1;
  opacity: 0.35;
}

.pl-table thead th[aria-sort='ascending'] .pl-sort-icon,
.pl-table thead th[aria-sort='descending'] .pl-sort-icon {
  opacity: 1;
}

.pl-row {
  height: 33px;
  cursor: pointer;
  user-select: none;
  background: var(--pl-bg);
  transition: background-color 80ms ease;
}

.pl-row td {
  height: 33px;
  padding: 0 10px;
  border-bottom: 1px solid var(--pl-border);
  vertical-align: middle;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pl-spacer td {
  padding: 0 !important;
  border: none !important;
  background: transparent !important;
  pointer-events: none;
}

.pl-row td:first-child {
  border-left: 3px solid transparent;
  padding-left: 9px;
}

.pl-row:hover {
  background: var(--pl-surface-hover);
}

/* Optional sex color-coding: crisp left strip only, keeping clean row background */
.pl-root[data-color-by-sex='true'] .pl-row[data-sex='M'] td:first-child {
  border-left-color: var(--pl-male-bar);
}

.pl-root[data-color-by-sex='true'] .pl-row[data-sex='F'] td:first-child {
  border-left-color: var(--pl-female-bar);
}

.pl-root[data-color-by-sex='true'] .pl-row[data-sex='X'] td:first-child {
  border-left-color: var(--pl-other-bar);
}

.pl-root[data-color-by-sex='true'] .pl-row[data-sex='U'] td:first-child {
  border-left-color: var(--pl-unknown-bar);
}

/* Selected row highlight (overrides sex tint so selection is always unmistakable) */
.pl-root .pl-table tbody .pl-row.pl-selected,
.pl-root[data-color-by-sex='true'] .pl-table tbody .pl-row.pl-selected {
  background: var(--pl-accent-soft);
}

.pl-root .pl-table tbody .pl-row.pl-selected td {
  border-bottom-color: var(--pl-accent-border);
  box-shadow: inset 0 1px 0 var(--pl-accent-border);
}

.pl-root .pl-table tbody .pl-row.pl-selected td:first-child {
  font-weight: 600;
}

.pl-root:not([data-color-by-sex='true']) .pl-table tbody .pl-row.pl-selected td:first-child {
  border-left-color: var(--pl-accent);
}

/* Selected person pinned in sticky tfoot when excluded by the active filter */
.pl-root .pl-table tfoot .pl-row.pl-outside-filter td,
.pl-root[data-color-by-sex='true'] .pl-table tfoot .pl-row.pl-outside-filter td {
  position: sticky;
  bottom: 0;
  z-index: 5;
  background: var(--pl-outside-bg);
  border-top: 2px dashed var(--pl-outside-border);
  border-bottom: 1px solid var(--pl-outside-border);
  box-shadow: var(--oaks-shadow, 0 -2px 8px rgba(15, 23, 42, 0.08));
}

.pl-root .pl-table tfoot .pl-row.pl-outside-filter td:first-child,
.pl-root[data-color-by-sex='true'] .pl-table tfoot .pl-row.pl-outside-filter td:first-child {
  border-left: 3px dashed var(--pl-outside-border);
  font-weight: 600;
}

.pl-cell-primary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  vertical-align: middle;
}

.pl-cell-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pl-cell-muted {
  color: var(--pl-text-secondary);
}

.pl-cell-date {
  font-variant-numeric: tabular-nums;
  color: var(--pl-text-secondary);
}

.pl-cell-unnamed {
  color: var(--pl-muted);
  font-style: italic;
}

.pl-root-badge {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding: 1px 6px;
  border-radius: 999px;
  border: 1px solid var(--pl-border-strong);
  background: var(--pl-surface);
  color: var(--pl-muted);
  font-size: 10.5px;
  font-weight: 600;
  font-style: normal;
  line-height: 1.4;
}

.pl-outside-badge {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding: 1px 6px;
  border-radius: 999px;
  border: 1px solid var(--pl-outside-badge-border);
  background: var(--pl-outside-badge-bg);
  color: var(--pl-outside-badge-text);
  font-size: 10.5px;
  font-weight: 600;
  font-style: normal;
  line-height: 1.4;
}

@media (max-width: 420px) {
  .pl-row td {
    padding: 0 7px;
  }

  .pl-row td:first-child {
    padding-left: 7px;
  }

  .pl-th-label,
  .pl-sort-btn {
    padding: 7px 7px;
  }

  .pl-cell-date {
    font-size: 12px;
  }

  .pl-cell-primary {
    gap: 4px;
  }

  .pl-root-badge {
    width: 7px;
    height: 7px;
    padding: 0;
    border-color: var(--pl-muted);
    background: var(--pl-text-secondary);
    font-size: 0;
    line-height: 0;
    overflow: hidden;
  }

  .pl-outside-badge {
    display: inline-block;
    flex-shrink: 1;
    max-width: 45%;
    padding: 1px 5px;
    font-size: 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.pl-col-actions {
  position: sticky;
  right: 0;
  width: 32px;
  padding-left: 4px !important;
  padding-right: 6px !important;
  text-align: right;
  box-shadow: -4px 0 6px -4px rgba(15, 23, 42, 0.14);
}

.pl-table thead th.pl-col-actions {
  z-index: 6;
  background: var(--pl-surface);
}

.pl-table tbody .pl-row td.pl-col-actions {
  z-index: 2;
  background: var(--pl-bg);
}

.pl-table tbody .pl-row:hover td.pl-col-actions {
  background: var(--pl-surface-hover);
}

.pl-root .pl-table tbody .pl-row.pl-selected td.pl-col-actions,
.pl-root[data-color-by-sex='true'] .pl-table tbody .pl-row.pl-selected td.pl-col-actions {
  background-color: var(--pl-bg);
  background-image: linear-gradient(var(--pl-accent-soft), var(--pl-accent-soft));
}

.pl-table tfoot .pl-row.pl-outside-filter td.pl-col-actions {
  z-index: 6;
  background: var(--pl-outside-bg);
}

.pl-root-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--pl-muted);
  cursor: pointer;
  opacity: 0;
  transition:
    opacity 100ms ease,
    background-color 100ms ease,
    color 100ms ease;
}

.pl-row:hover .pl-root-btn,
.pl-row.pl-selected .pl-root-btn,
.pl-root-btn:focus-visible {
  opacity: 1;
}

.pl-root-btn:focus-visible {
  outline: 2px solid var(--oaks-accent, var(--pl-accent));
  outline-offset: 1px;
}

.pl-root-btn:hover {
  background: var(--pl-bg);
  border-color: var(--pl-border-strong);
  color: var(--pl-accent);
}

.pl-empty-cell {
  padding: 28px 16px !important;
  text-align: center;
  color: var(--pl-muted);
  font-size: 13px;
  border-bottom: none !important;
}
`;function At(){let e=null,t=null,r="en",n="light",o=!0,i=!1,a=!1,f=!1,h=0,d=!1,k="",L=null,g=null,v={...ue},N=null,I="",A=!1,W=ke(),X=ke(),O={individuals:[],families:[]},K=[],G=[],w={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},$=null,l=0,s=null,p=null,m=null,C=null,D=null,R=null,P=null,S=null,oe=null,H=null,q=null,j=null,ie=null;function se(){e?.setPluginState({...N?{sortBy:N.sortBy,sortDirection:N.sortDirection}:{},searchQuery:I})}async function st(c,b){await W.run(async u=>{if(a=!1,o){try{let B=await c.getAll({signal:u.signal});if(!u.isCurrent()||d)return;de(B,t)&&(i=!0),O=B.data,Z()}catch(B){if(ae(B)||!u.isCurrent()||d)return;a=!0,O={individuals:[],families:[]},Z()}return}if(!b){Z();return}let[x,M,T]=await Promise.allSettled([c.getAncestors({personId:b,generations:4},{signal:u.signal}),c.getDescendants({personId:b,generations:3},{signal:u.signal}),c.getPeople({ids:[b],depth:2,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:u.signal})]);if(!u.isCurrent()||d)return;let y=[x,M,T],z=[],F=!0;for(let B of y)B.status==="fulfilled"?(F=!1,de(B.value,t)&&(i=!0),z.push(B.value.data)):ae(B.reason)&&(F=!1);for(let B of z)O=ve(O,B);F&&O.individuals.length===0&&(a=!0),Z()})}async function lt(c,b){d||o||!b||O.individuals.some(u=>u.id===b)||await X.run(async u=>{try{let x=await c.getPeople({ids:[b],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:u.signal});if(!u.isCurrent()||d||g!==b)return;let M=K.length===0;de(x,t)&&(i=!0),O=ve(O,x.data),Z(),M&&K.length>0&&(a=!1,xe())}catch(x){if(ae(x))return}})}function Z(){K=Ve(O,U(r),r),Me()}function Me(){let c=re(v,N);G=We(K,c.sortBy,c.sortDirection,r)}function fe(){d||(ze(n),we(it,"person-list-oaks-style"))}function pe(){if(d||p)return;let c=document.getElementById("app")??document.body;p=document.createElement("div"),p.className="pl-root";let b=document.createElement("div");b.className="pl-search-bar";let u=document.createElement("div");u.className="pl-search-field",u.innerHTML='<svg class="pl-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',m=document.createElement("input"),m.type="text",m.className="pl-search-input",m.autocomplete="off",m.spellcheck=!1,C=document.createElement("button"),C.type="button",C.className="pl-search-clear",C.textContent="\xD7",u.appendChild(m),u.appendChild(C),D=document.createElement("span"),D.className="pl-count",b.appendChild(u),b.appendChild(D),R=document.createElement("div"),R.className="pl-notice",R.setAttribute("role","status"),P=document.createElement("div"),P.className="pl-table-wrap",S=document.createElement("table"),S.className="pl-table",S.tabIndex=0,S.setAttribute("role","grid"),oe=document.createElement("colgroup"),H=document.createElement("thead"),q=document.createElement("tbody"),j=document.createElement("tfoot"),S.appendChild(oe),S.appendChild(H),S.appendChild(q),S.appendChild(j),P.appendChild(S),p.appendChild(b),p.appendChild(R),p.appendChild(P),c.replaceChildren(p);let x=()=>{d||s!==null||(s=requestAnimationFrame(()=>{s=null,d||le(!1)}))};P.addEventListener("scroll",x,{passive:!0}),typeof ResizeObserver<"u"&&(ie=new ResizeObserver(x),ie.observe(P)),m.addEventListener("input",()=>{I=m?.value??"",se(),Y(!0,"auto")}),m.addEventListener("keydown",y=>{y.key==="Escape"&&I?(y.preventDefault(),I="",m&&(m.value=""),se(),Y(!0,"auto")):y.key==="ArrowDown"?(y.preventDefault(),J(1)):y.key==="ArrowUp"?(y.preventDefault(),J(-1)):y.key==="Enter"&&g&&(y.preventDefault(),e?.setRootPerson(g))}),C.addEventListener("click",()=>{I="",m&&(m.value="",m.focus()),se(),Y(!0,"auto")}),H.addEventListener("click",y=>{let z=y.target?.closest("[data-sort-field]");if(!z)return;let F=Re(z.dataset.sortField),B=re(v,N),ne=B.sortBy===F&&B.sortDirection==="asc"?"desc":"asc";N={sortBy:F,sortDirection:ne},se(),Me();let ct=document.activeElement===z;ce(!0,"auto"),ct&&S?.focus({preventScroll:!0})});let M=y=>{let z=y.target?.closest("[data-root-person-id]");if(z?.dataset.rootPersonId){y.stopPropagation();let ne=z.dataset.rootPersonId;he(ne),e?.selectPerson(ne),e?.setRootPerson(ne);return}let B=y.target?.closest("tr[data-person-id]")?.dataset.personId;B&&(he(B),e?.selectPerson(B))},T=y=>{if(y.target?.closest("[data-root-person-id]"))return;let F=y.target?.closest("tr[data-person-id]")?.dataset.personId;F&&(window.getSelection()?.removeAllRanges(),he(F),e?.setRootPerson(F))};q.addEventListener("click",M),q.addEventListener("dblclick",T),j.addEventListener("click",M),j.addEventListener("dblclick",T),P.addEventListener("keydown",y=>{let z=y.target,F=!!z?.closest("button, input, a, select, textarea");y.key==="ArrowDown"?(y.preventDefault(),J(1)):y.key==="ArrowUp"?(y.preventDefault(),J(-1)):y.key==="Home"&&!F?(y.preventDefault(),ge(0)):y.key==="End"&&!F?(y.preventDefault(),ge(be().length-1)):y.key==="PageDown"&&!F?(y.preventDefault(),J(Ie())):y.key==="PageUp"&&!F?(y.preventDefault(),J(-Ie())):y.key==="Enter"&&g&&!F?(y.preventDefault(),e?.setRootPerson(g)):y.key==="/"&&m&&!z?.closest("input, textarea")&&(y.preventDefault(),m.focus(),m.select())})}function me(){if(!S)return;if(!g){S.removeAttribute("aria-activedescendant");return}let c=w.outsideFilterSelected?.id===g,b=!1;if(!c&&$){for(let u=$.startIndex;u<$.endIndex;u++)if(w.matched[u]?.id===g){b=!0;break}}c||b?S.setAttribute("aria-activedescendant",Le(g)):S.removeAttribute("aria-activedescendant")}function he(c){if(g=c,!q)return;!(w.outsideFilterSelected?.id===c)&&w.outsideFilterSelected&&(w={...w,outsideFilterSelected:null},j&&(j.innerHTML=""),S&&S.setAttribute("aria-rowcount",String(w.matched.length+1)));for(let u of q.querySelectorAll("tr.pl-selected"))u.dataset.personId!==c&&(u.classList.remove("pl-selected"),u.removeAttribute("aria-selected"));for(let u of q.querySelectorAll("tr[data-person-id]"))if(u.dataset.personId===c){u.classList.add("pl-selected"),u.setAttribute("aria-selected","true"),me();return}me()}function Te(c,b="auto"){if(!P)return;let u=w.outsideFilterSelected?_:0,x=Math.max(0,P.clientHeight-(H?H.offsetHeight:0)-u),M=Math.max(0,w.matched.length*_-x);if(P.scrollTop>M&&(P.scrollTop=M),c){let T=Qe({display:w,selectedPersonId:g,currentScrollTop:P.scrollTop,viewportHeight:P.clientHeight,headerHeight:H?H.offsetHeight:0,footerHeight:u});if(T!==null){let y=Math.min(T,M);et(P.scrollTop,y,b)==="smooth"&&typeof P.scrollTo=="function"?P.scrollTo({top:y,behavior:"smooth"}):P.scrollTop=y}}}function be(){let c=[...w.matched];return w.outsideFilterSelected&&c.push(w.outsideFilterSelected),c}function Ie(){if(!P)return 10;let c=w.outsideFilterSelected?_:0,b=Math.max(_,P.clientHeight-(H?H.offsetHeight:0)-c);return Math.max(1,Math.floor(b/_))}function ge(c){let b=be();if(b.length===0)return;let u=Math.max(0,Math.min(b.length-1,c)),x=b[u];!x||x.id===g||(g=x.id,w.outsideFilterSelected&&x.id!==w.outsideFilterSelected.id&&(w={...w,outsideFilterSelected:null},S&&S.setAttribute("aria-rowcount",String(w.matched.length+1))),e?.selectPerson(x.id),Te(!0,"auto"),le(!0))}function J(c){let b=be();if(b.length===0)return;let u=g?b.findIndex(M=>M.id===g):-1,x=u===-1?c>0?0:b.length-1:u+c;ge(x)}function le(c){if(d||!q||!P)return;let b=re(v,N),u=U(r),x=document.activeElement,M=!!(c&&x&&j?.contains(x));c&&j&&(j.innerHTML=rt({display:w,options:b,rootPersonId:L,strings:u}));let T=Je({totalRows:w.matched.length,scrollTop:P.scrollTop,viewportHeight:P.clientHeight,headerHeight:H?H.offsetHeight:0,footerHeight:j?j.offsetHeight:0});if(!c&&$&&$.startIndex===T.startIndex&&$.endIndex===T.endIndex&&$.topSpacerPx===T.topSpacerPx&&$.bottomSpacerPx===T.bottomSpacerPx){M&&S?.focus({preventScroll:!0});return}let y=!!(x&&q.contains(x));$=T,q.innerHTML=ot({display:w,options:b,selectedPersonId:g,rootPersonId:L,strings:u,virtualRange:T,errorMessage:a?u.loadError:null}),(y||M)&&S?.focus({preventScroll:!0}),me()}function Y(c,b="auto"){if(d)return;pe();let u=U(r);C&&C.classList.toggle("visible",I.length>0);let x=w;if(w=Xe({sortedRows:G,query:I,selectedPersonId:g}),S){let T=w.matched.length+1+(w.outsideFilterSelected?1:0);S.setAttribute("aria-rowcount",String(T)),S.style.minWidth=w.matched.length===0?"100%":`${l}px`}D&&(D.textContent=w.hasFilter?u.matchCount(w.matched.length,w.totalCount):u.totalCount(w.totalCount));let M=x.matched.length!==w.matched.length||!!x.outsideFilterSelected!=!!w.outsideFilterSelected;M&&le(!0),Te(c,b),le(!M)}function xe(){let c=U(r);if(R){let b=i&&K.length>0&&!A;if(R.classList.toggle("visible",b),b){R.replaceChildren();let u=document.createElement("span");u.textContent=c.partialNotice;let x=document.createElement("button");x.type="button",x.className="pl-notice-close",x.textContent="\xD7",x.title=c.dismissNotice,x.setAttribute("aria-label",c.dismissNotice),x.addEventListener("click",()=>{A=!0,R?.classList.remove("visible")}),R.append(u,x)}else R.replaceChildren()}}function ce(c,b="auto"){if(d)return;pe(),fe();let u=U(r),x=re(v,N);if(p&&(p.dataset.colorBySex=String(x.colorBySex)),S&&S.setAttribute("aria-label",u.title),m&&(m.placeholder=u.searchPlaceholder,m.setAttribute("aria-label",u.searchAriaLabel),m.value!==I&&(m.value=I)),C&&(C.title=u.clearSearch,C.setAttribute("aria-label",u.clearSearch)),xe(),oe&&S){let{colGroupHtml:M,minWidthPx:T}=Ye(x.columns);oe.innerHTML=M,l=T,S.style.minWidth=`${T}px`}H&&(H.innerHTML=Ze(x,u)),Y(c,b)}function Be(c,b,u){let x=++h;f=!0,fe(),pe(),S?.setAttribute("aria-busy","true"),D&&(D.textContent=U(r).loading),st(c,b).then(()=>{x!==h||d||ce(!0,u)}).catch(()=>{x!==h||d||(a=!0,D&&(D.textContent=U(r).loadError))}).finally(()=>{x!==h||d||(f=!1,S?.setAttribute("aria-busy","false"))})}return{async onInit(c,b){d=!1,e=b,t=c.sourceInfo??null,r=c.locale,n=c.theme,o=!!(c.sourceInfo?.isEager??!0),i=!o,a=!1,k=c.sourceInfo?.label??"",L=c.rootPersonId,g=c.selectedPersonId??c.rootPersonId,v=Se(ue,c.settings),A=!1;let u=c.pluginState;return N=u&&(u.sortBy!==void 0||u.sortDirection!==void 0)?{sortBy:Re(u.sortBy),sortDirection:at(u.sortDirection)}:null,I=typeof u?.searchQuery=="string"?u.searchQuery:"",Be(b,g??L,"auto"),{settingsSchema:$e(r),supportedExports:["print-html"]}},async onRootPersonChange(c,b){d||(L=c,g||(g=c),o?Y(!0,"smooth"):Be(b,c,"smooth"))},async onSelectedPersonChange(c,b){if(d)return;let u=c===g;if(g=c,!o){X.cancel(),lt(b,c).then(()=>{!d&&g===c&&Y(!0,"smooth")}).catch(()=>{!d&&g===c&&(i=!0,xe())});return}u&&(q?.querySelector("tr.pl-selected")||j?.querySelector("tr.pl-selected"))||Y(!0,"smooth")},onSettingsChange(c){d||(v=Se(ue,c),ce(!0,"auto"))},onLocaleChange(c,b){d||(r=c,b.setSettingsSchema($e(r)),Z(),ce(!1))},onThemeChange(c){d||(n=c,fe())},async onExport(c){if(c!=="print-html")throw new Error(`Unsupported export format: ${c}`);let b=re(v,N);if(f)throw new Error(U(r).loading);if(a)throw new Error(U(r).loadError);return{mimeType:"text/html",data:nt({partial:i,display:w,options:b,strings:U(r),locale:r,treeLabel:k,query:I}),filename:"person-list.html"}},onDestroy(){d=!0,++h,f=!1,W.cancel(),X.cancel(),s!==null&&(cancelAnimationFrame(s),s=null),ie?.disconnect(),ie=null;let c=document.getElementById("app");c?c.replaceChildren():p?.remove(),document.getElementById("person-list-oaks-style")?.remove(),p=null,m=null,C=null,D=null,R=null,P=null,S=null,oe=null,H=null,q=null,j=null,e=null,t=null,a=!1,O={individuals:[],families:[]},K=[],G=[],w={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},$=null,l=0}}}Ke(At);})();
