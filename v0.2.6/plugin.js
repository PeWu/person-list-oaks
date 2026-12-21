"use strict";(()=>{var q=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},be=new Map;function Be(e,t){let r=null,n=!1,a=0,i=null,c=new Map,l=new Map,b=new Set,f=null,m=null,k=(o,s)=>{!r||n||(s&&s.length>0?r.postMessage(o,s):r.postMessage(o))},y=o=>k(o),w=(o,s,h)=>{if(n||!r)return Promise.reject(new q({code:"CANCELLED",message:"Plugin session is not active"}));if(h?.aborted)return Promise.reject(new q({code:"CANCELLED",message:"Request aborted"}));let x=`p_${++a}`;return new Promise((C,v)=>{let A;if(h){let X=()=>{c.get(x)&&(c.delete(x),y({kind:"notification",method:"cancelRequest",params:{requestId:x}}),v(new q({code:"CANCELLED",message:"Request cancelled"})))};h.addEventListener("abort",X,{once:!0}),A=()=>h.removeEventListener("abort",X)}c.set(x,{resolve:C,reject:v,cleanupAbort:A}),k({kind:"request",requestId:x,method:o,params:s})})},O=o=>({get init(){return i??o},getPeople:(s,h)=>w("getPeople",s,h?.signal),getAncestors:(s,h)=>w("getAncestors",s,h?.signal),getDescendants:(s,h)=>w("getDescendants",s,h?.signal),getAll:s=>w("getAll",{},s?.signal),getMedia:(s,h)=>w("getMedia",s,h?.signal),async getMediaObjectUrl(s,h){let x=await w("getMedia",{mediaId:s,maxWidth:h?.maxWidth,maxHeight:h?.maxHeight},h?.signal),C=new Blob([x.data],{type:x.mimeType||"application/octet-stream"}),v=URL.createObjectURL(C);return b.add(v),be.set(v,C),v},revokeMediaObjectUrl(s){if(b.delete(s)){be.delete(s);try{URL.revokeObjectURL(s)}catch{}}},openPersonLink:(s,h)=>w("openPersonLink",{personId:s,url:h}),selectPerson:s=>y({kind:"notification",method:"selectPerson",params:{personId:s}}),setRootPerson:s=>y({kind:"notification",method:"requestRootPerson",params:{personId:s}}),setPluginState:s=>y({kind:"notification",method:"updatePluginState",params:{pluginState:s}}),setSettingsSchema:s=>y({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:s}}),reportFatalError:(s,h)=>y({kind:"notification",method:"fatalError",params:{message:s,stack:h}})}),N=null,j=!1,V=[],B=Promise.resolve(),G=async o=>{if(!n)try{switch(o.method){case"setRootPerson":{i&&(i={...i,rootPersonId:o.params.personId}),N&&e.onRootPersonChange&&await e.onRootPersonChange(o.params.personId,N);break}case"setSelectedPerson":{i&&(i={...i,selectedPersonId:o.params.personId}),N&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(o.params.personId,N);break}case"setSettings":{i&&(i={...i,settings:o.params.settings}),N&&e.onSettingsChange&&await e.onSettingsChange(o.params.settings,N);break}case"setLocale":{i&&(i={...i,locale:o.params.locale}),N&&e.onLocaleChange&&await e.onLocaleChange(o.params.locale,N);break}case"setTheme":{i&&(i={...i,theme:o.params.theme}),N&&e.onThemeChange&&await e.onThemeChange(o.params.theme,N);break}}}catch(s){let h=s instanceof Error?s.message:String(s),x=s instanceof Error?s.stack:void 0;y({kind:"notification",method:"fatalError",params:{message:h,stack:x}})}},$=o=>{B=B.then(()=>G(o))},W=async o=>{if(n)return;let s=o.data;if(!(!s||typeof s!="object")){if(s.kind==="response"){let h=c.get(s.requestId);if(!h)return;c.delete(s.requestId),h.cleanupAbort?.();let x=s.payload;x.ok?h.resolve(x.result):h.reject(new q(x.error));return}if(s.kind==="request"&&s.method==="export"){if(!N||!e.onExport){k({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${s.params.format}" is not implemented`}}});return}let h=new AbortController;l.set(s.requestId,h);try{let x=await e.onExport(s.params.format,s.params.options,N,h.signal);if(h.signal.aborted){k({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let C=x.data instanceof ArrayBuffer?[x.data]:[];k({kind:"response",requestId:s.requestId,payload:{ok:!0,result:x}},C)}catch(x){if(h.signal.aborted||x instanceof DOMException&&x.name==="AbortError"){k({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let C=x instanceof Error?x.message:String(x),v=x instanceof q?{code:x.code,message:x.message,...x.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:C};k({kind:"response",requestId:s.requestId,payload:{ok:!1,error:v}})}finally{l.get(s.requestId)===h&&l.delete(s.requestId)}return}if(s.kind==="notification"){if(s.method==="cancelRequest"){let h=l.get(s.params.requestId);h&&(h.abort(),l.delete(s.params.requestId));return}if(s.method==="init"){try{i=s.params,N=O(s.params);let h=await e.onInit(s.params,N);if(n)return;y({kind:"notification",method:"ready",params:h}),j=!0;let x=V.splice(0);for(let C of x)$(C)}catch(h){let x=h instanceof Error?h.message:String(h),C=h instanceof Error?h.stack:void 0;y({kind:"notification",method:"fatalError",params:{message:x,stack:C}})}return}j?$(s):V.push(s)}}},H=o=>{r||n||(r=o,r.onmessage=s=>{W(s)},r.start(),y({kind:"notification",method:"booted"}))};if(t?.port)H(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)H(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(H),f=o=>{if(o.source!==window.parent)return;let s=o.data;!s||s.type!=="oaks:bootstrap"||s.protocolVersion!=="1"||!o.ports?.[0]||(f&&(window.removeEventListener("message",f),f=null),H(o.ports[0]))},window.addEventListener("message",f);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(m=o=>{if(n||!r||o.defaultPrevented)return;let s=o.target;if(s){let A=s.tagName?.toUpperCase();if(A==="INPUT"||A==="TEXTAREA"||A==="SELECT"||s.isContentEditable||s.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let h=o.key==="Escape"&&!o.ctrlKey&&!o.metaKey&&!o.altKey,x=o.key==="/"&&!o.ctrlKey&&!o.metaKey&&!o.altKey,C=(o.key==="k"||o.key==="K")&&(o.metaKey||o.ctrlKey)&&!o.altKey,v=o.altKey&&!o.ctrlKey&&!o.metaKey&&(o.key==="1"||o.key==="2"||o.key==="3"||o.code==="Digit1"||o.code==="Digit2"||o.code==="Digit3");!h&&!x&&!C&&!v||(o.preventDefault(),y({kind:"notification",method:"hostShortcut",params:{key:o.key,...o.code?{code:o.code}:{},...o.ctrlKey?{ctrlKey:!0}:{},...o.metaKey?{metaKey:!0}:{},...o.altKey?{altKey:!0}:{},...o.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",m)),{destroy(){if(!n){if(n=!0,V.length=0,typeof window<"u"&&(f&&(window.removeEventListener("message",f),f=null),m&&(window.removeEventListener("keydown",m),m=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let o=window.__OAKS_PORT_CALLBACKS__.indexOf(H);o!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(o,1)}for(let[,o]of l)o.abort();l.clear();for(let[,o]of c)o.cleanupAbort?.(),o.reject(new q({code:"CANCELLED",message:"Plugin destroyed"}));c.clear();for(let o of b){be.delete(o);try{URL.revokeObjectURL(o)}catch{}}if(b.clear(),r){try{r.close()}catch{}r=null}e.onDestroy?.()}}}}var dt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function E(e){return e.replace(/[&<>"']/g,t=>dt[t]??t)}function ge(e,t){if(t){let n=document.getElementById(t);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=e,n}let r=document.createElement("style");return t&&(r.id=t),r.textContent=e,(document.head??document.documentElement).appendChild(r),r}var Fe={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}},ut={about:"~",before:"<",after:">",calculated:"~",estimated:"~",betweenPrefix:"",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"*",died:"\u2020"};function ft(e,t=!1){if(t)return ut;let r=e.toLowerCase().split(/[-_]/)[0]??"en";return Fe[r]??Fe.en}function pt(e,t){let r=new Date(0);return r.setUTCFullYear(e??2e3,t,0),r.getUTCDate()}function Oe(e,t,r){let{year:n,month:a,day:i}=e;if(n===void 0&&a===void 0&&i===void 0)return"";if(n!==void 0&&a===void 0&&i===void 0)return String(n);if(a!==void 0&&Number.isInteger(a)&&a>=1&&a<=12){let c=pt(n,a),l=i!==void 0&&Number.isInteger(i)&&i>=1&&i<=c?i:void 0;if(r==="numeric"){let b=String(a).padStart(2,"0"),f=l!==void 0?String(l).padStart(2,"0"):"";return n!==void 0&&f?`${n}-${b}-${f}`:n!==void 0?`${n}-${b}`:f?`${b}-${f}`:b}try{let b=new Date(0);b.setUTCFullYear(n??2e3,a-1,l??1);let f={timeZone:"UTC",month:r,...n!==void 0?{year:"numeric"}:{},...l!==void 0?{day:"numeric"}:{}};return new Intl.DateTimeFormat(t,f).format(b)}catch{let b=String(a).padStart(2,"0"),f=l!==void 0?`-${String(l).padStart(2,"0")}`:"";return n!==void 0?`${n}-${b}${f}`:`${b}${f}`}}return n!==void 0?String(n):""}function mt(e,t,r,n){if(!t||t==="exact")return r?`${e}\u2013${r}`:e;switch(t){case"about":return`${n.about}${e}`;case"before":return`${n.before}${e}`;case"after":return`${n.after}${e}`;case"calculated":return`${n.calculated}${e}`;case"estimated":return`${n.estimated}${e}`;case"between":return r?`${n.betweenPrefix}${e}${n.betweenJoin}${r}`:`${n.betweenPrefix}${e}`;case"from_to":return r?`${n.fromPrefix}${e}${n.fromJoin}${r}`:e}}function _e(e,t={}){if(!e)return"";let r=t.locale??"en",n=!!t.compact,a=t.monthStyle??(n?"numeric":"short"),i=t.includeQualifier??!0,c=Oe(e,r,a);if(!c)return e.raw?.trim()??"";let l=e.end?Oe(e.end,r,a):"";return i?mt(c,e.qualifier,l,ft(r,n)):l?`${c}\u2013${l}`:c}function xe(e,t){let r=new Map;for(let a of e.individuals)r.set(a.id,a);for(let a of t.individuals){let i=r.get(a.id);i?r.set(a.id,{...i,...a,famc:[...new Set([...i.famc,...a.famc])],fams:[...new Set([...i.fams,...a.fams])],mediaIds:[...new Set([...i.mediaIds,...a.mediaIds])]}):r.set(a.id,a)}let n=new Map;for(let a of e.families)n.set(a.id,a);for(let a of t.families){let i=n.get(a.id);i?n.set(a.id,{...i,...a,husb:a.husb??i.husb,wife:a.wife??i.wife,children:[...new Set([...i.children,...a.children])]}):n.set(a.id,a)}return{individuals:[...r.values()],families:[...n.values()]}}function se(e){return!!(e instanceof q&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function ye(){let e=0,t=null,r=()=>{e+=1,t?.abort(),t=null},n=()=>{t?.abort();let a=++e,i=new AbortController;return t=i,{seq:a,signal:i.signal,isCurrent:()=>a===e&&!i.signal.aborted}};return{begin:n,cancel:r,async run(a){let i=n();try{let c=await a(i);return i.isCurrent()?c:void 0}catch(c){if(!i.isCurrent()||se(c))return;throw c}}}}var ht=`:root {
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
  max-width: min(360px, calc(100% - 160px));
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
@media (max-width: 480px) {
  .oaks-selection-pill {
    bottom: 60px;
    max-width: calc(100% - 28px);
    flex-wrap: wrap;
    overflow: hidden;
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
`;function He(e){let t=e==="dark"?"dark":"light";ge(ht,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function we(e,t){let r={...e};if(t)for(let[n,a]of Object.entries(t))a!==void 0&&(r[n]=a);return r}function de(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}function ze(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:Be(e())}function ee(e){if(typeof e=="string"){let t=e.trim().toUpperCase();if(t==="M"||t==="F"||t==="X"||t==="U")return t}return"U"}function Ue(e){return e.toLowerCase().replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/œ/g,"oe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}function Ke(e,t="en"){return _e(e,{locale:t,compact:!0})}function bt(e){if(!e)return null;if(typeof e.year=="number"&&Number.isFinite(e.year)){let t=typeof e.month=="number"&&e.month>=1&&e.month<=12?e.month:0,r=typeof e.day=="number"&&e.day>=1&&e.day<=31?e.day:0;return e.year*1e4+t*100+r}if(e.raw){let t=/\b(\d{3,4})\b/.exec(e.raw);if(t)return Number(t[1])*1e4}return null}function gt(e,t){let r=e.name?.full?.trim()??"",n=e.name?.given?.trim()??"",a=e.name?.surname?.trim()??"";if(!n&&!a&&r){let i=r.split(/\s+/);i.length===1?n=i[0]:(a=i[i.length-1],n=i.slice(0,-1).join(" "))}return{firstName:n,lastName:a,fullName:r||[n,a].filter(Boolean).join(" ")||t}}function je(e,t){if(!e)return[];let r=[];if(t&&r.push(t),e.raw&&r.push(e.raw),typeof e.year=="number"&&Number.isFinite(e.year)&&(r.push(String(e.year)),typeof e.month=="number"&&e.month>=1&&e.month<=12)){let n=String(e.month).padStart(2,"0");if(r.push(`${e.year}-${n}`),typeof e.day=="number"&&e.day>=1&&e.day<=31){let a=String(e.day).padStart(2,"0");r.push(`${e.year}-${n}-${a}`),r.push(`${a}.${n}.${e.year}`)}}return e.end?.year!==void 0&&Number.isFinite(e.end.year)&&r.push(String(e.end.year)),r}function xt(e,t,r="en"){let{firstName:n,lastName:a,fullName:i}=gt(e,t.unnamedPerson),c=(e.alternateNames??[]).map(y=>y?.full?.trim()||[y?.given,y?.surname].filter(Boolean).join(" ").trim()).filter(Boolean),l=Ke(e.birth?.date,r),b=Ke(e.death?.date,r),f=e.birth?.place?.trim()??"",m=e.death?.place?.trim()??"",k=[n,a,i,...c,e.id,...je(e.birth?.date,l),f,...je(e.death?.date,b),m];return{id:e.id,firstName:n,lastName:a,fullName:i,alternateNames:c,sex:ee(e.sex),birthDateText:l,birthSortKey:bt(e.birth?.date),birthPlace:f,deathDateText:b,deathPlace:m,searchHaystack:Ue(k.filter(Boolean).join(" "))}}function qe(e,t,r="en"){return e.individuals.map(n=>xt(n,t,r))}function te(e,t,r,n){let a=e.length===0,i=t.length===0;return a&&i?0:a?1:i?-1:r.compare(e,t)*n}function ve(e,t,r){return e===null&&t===null?0:e===null?1:t===null?-1:(e-t)*r}function Ve(e,t,r,n){let a=new Intl.Collator(n||"en",{sensitivity:"base",numeric:!0}),i=r==="desc"?-1:1;return[...e].sort((c,l)=>{let b=0;return t==="lastName"?b=te(c.lastName,l.lastName,a,i)||te(c.firstName,l.firstName,a,1)||ve(c.birthSortKey,l.birthSortKey,1):t==="firstName"?b=te(c.firstName,l.firstName,a,i)||te(c.lastName,l.lastName,a,1)||ve(c.birthSortKey,l.birthSortKey,1):b=ve(c.birthSortKey,l.birthSortKey,i)||te(c.lastName,l.lastName,a,1)||te(c.firstName,l.firstName,a,1),b||a.compare(c.id,l.id)})}function We(e){let{sortedRows:t,query:r,selectedPersonId:n}=e,a=Ue(r),i=a.length>0,c;if(!i)c=t;else{let b=a.split(" ").filter(Boolean);c=[];for(let f=0;f<t.length;f++){let m=t[f],k=!0;for(let y=0;y<b.length;y++)if(!m.searchHaystack.includes(b[y])){k=!1;break}k&&c.push(m)}}let l=null;return i&&n&&(c.some(f=>f.id===n)||(l=t.find(f=>f.id===n)??null)),{matched:c,outsideFilterSelected:l,totalCount:t.length,hasFilter:i}}var I=33,yt=12,wt=50,vt=["lastName","firstName","birthDate","birthPlace","deathDate","deathPlace"],ke={lastName:{weight:17,minPx:92},firstName:{weight:15,minPx:82},birthDate:{weight:17,minPx:104},birthPlace:{weight:20,minPx:110},deathDate:{weight:17,minPx:104},deathPlace:{weight:20,minPx:110},fullName:{weight:100,minPx:140}},Se=32;function Pe(e){return`pl-row-${encodeURIComponent(e).replace(/%/g,"_")}`}var kt='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>';function Xe(e){return!e.lastName&&!e.firstName}function Ce(e){return e.find(t=>t==="lastName"||t==="firstName"||t==="fullName")}function Ee(e,t,r,n){return t===r&&Xe(e)?n.unnamedPerson:Pt(e,t)}function re(e){let t=vt.filter(r=>e[r]);return t.length>0?t:["fullName"]}function Le(e,t){switch(e){case"lastName":return t.colLastName;case"firstName":return t.colFirstName;case"birthDate":return t.colBirthDate;case"birthPlace":return t.colBirthPlace;case"deathDate":return t.colDeathDate;case"deathPlace":return t.colDeathPlace;case"fullName":return t.colNameFallback}}function St(e){return e==="lastName"||e==="firstName"||e==="birthDate"?e:null}function Pt(e,t){switch(t){case"lastName":return e.lastName;case"firstName":return e.firstName;case"birthDate":return e.birthDateText;case"birthPlace":return e.birthPlace;case"deathDate":return e.deathDateText;case"deathPlace":return e.deathPlace;case"fullName":return e.fullName}}function Ge(e){let t=re(e),r=t.reduce((i,c)=>i+ke[c].weight,0),n=t.reduce((i,c)=>i+ke[c].minPx,0)+Se,a=t.map(i=>{let c=(ke[i].weight/r*100).toFixed(2);return`<col style="width:calc((100% - ${Se}px) * ${c} / 100)">`});return a.push(`<col style="width:${Se}px">`),{colGroupHtml:a.join(""),minWidthPx:n}}function Ye(e,t){let n=re(e.columns).map(a=>{let i=Le(a,t),c=St(a);if(!c)return`<th scope="col"><span class="pl-th-label">${E(i)}</span></th>`;let l=e.sortBy===c,b=l?e.sortDirection==="asc"?"ascending":"descending":"none",f=l?e.sortDirection==="asc"?"\u25B2":"\u25BC":"\u21C5",m=l&&e.sortDirection==="asc"?t.sortDescTitle(i):t.sortAscTitle(i);return`<th scope="col" aria-sort="${b}"><button type="button" class="pl-sort-btn" data-sort-field="${c}" title="${E(m)}"><span>${E(i)}</span><span class="pl-sort-icon" aria-hidden="true">${f}</span></button></th>`});return n.push(`<th scope="col" class="pl-col-actions" aria-label="${E(t.colActions)}"></th>`),`<tr>${n.join("")}</tr>`}function Ze(e){let{totalRows:t,scrollTop:r,viewportHeight:n,headerHeight:a}=e,i=e.footerHeight??0,c=e.overscan??yt;if(t===0)return{startIndex:0,endIndex:0,topSpacerPx:0,bottomSpacerPx:0};let l=Math.max(0,r),b=Math.max(I*10,n-a-i),f=Math.max(0,Math.floor(l/I)-c),m=Math.min(t,Math.ceil((l+b)/I)+c);return{startIndex:f,endIndex:m,topSpacerPx:f*I,bottomSpacerPx:Math.max(0,(t-m)*I)}}function Je(e){let{display:t,selectedPersonId:r,currentScrollTop:n,viewportHeight:a,headerHeight:i}=e,c=e.footerHeight??0;if(!r||t.outsideFilterSelected?.id===r)return null;let l=t.matched.findIndex(k=>k.id===r);if(l===-1)return null;let b=l*I,f=b+I,m=Math.max(I,a-i-c);return b>=n&&f<=n+m?null:Math.max(0,b-Math.max(0,(m-I)/2))}function Qe(e,t,r,n=I,a=wt){return r!=="smooth"?r:Math.abs(t-e)/n<=a?"smooth":"auto"}function et(e){let{row:t,cols:r,isSelected:n,isRoot:a,isOutsideFilter:i,rowIndex:c,strings:l}=e,b=["pl-row"];n&&b.push("pl-selected"),a&&b.push("pl-root-person"),i&&b.push("pl-outside-filter");let f=Ce(r),m=Xe(t),k=r.map((w,O)=>{let N=Ee(t,w,f,l),j=E(N),V=w==="birthDate"||w==="deathDate",B=w==="birthPlace"||w==="deathPlace",G=w===f&&m,$=[];V?$.push("pl-cell-date"):B&&$.push("pl-cell-muted"),G&&$.push("pl-cell-unnamed");let W=$.join(" "),H=N?` title="${j}"`:"";if(O===0&&(a||i)){let o=[];return a&&o.push(`<span class="pl-root-badge" title="${E(l.currentRootTitle)}">${E(l.currentRootBadge)}</span>`),i&&o.push(`<span class="pl-outside-badge" title="${E(l.outsideFilterTitle)}">${E(l.outsideFilterBadge)}</span>`),`<td class="${W}"${H}><span class="pl-cell-primary"><span class="pl-cell-text">${j}</span>${o.join("")}</span></td>`}return`<td class="${W}"${H}>${j}</td>`});a?k.push('<td class="pl-col-actions"></td>'):k.push(`<td class="pl-col-actions"><button type="button" class="pl-root-btn" data-root-person-id="${E(t.id)}" title="${E(l.setRootAction)}" aria-label="${E(l.setRootAction)}">${kt}</button></td>`);let y=E(ee(t.sex));return`<tr id="${Pe(t.id)}" class="${b.join(" ")}" data-person-id="${E(t.id)}" data-sex="${y}"${n?' aria-selected="true"':""}${a?' data-root="true"':""}${i?' data-outside-filter="true"':""}${c!==void 0?` aria-rowindex="${c}"`:""}>${k.join("")}</tr>`}function tt(e){let{display:t,options:r,rootPersonId:n=null,strings:a}=e;if(!t.outsideFilterSelected)return"";let i=re(r.columns);return et({row:t.outsideFilterSelected,cols:i,isSelected:!0,isRoot:t.outsideFilterSelected.id===n,isOutsideFilter:!0,rowIndex:t.matched.length+2,strings:a})}function rt(e){let{display:t,options:r,selectedPersonId:n,rootPersonId:a=null,strings:i,virtualRange:c,errorMessage:l=null}=e,b=re(r.columns),f=b.length+1;if(l)return`<tr><td colspan="${f}" class="pl-empty-cell" role="alert">${E(l)}</td></tr>`;if(t.totalCount===0)return`<tr><td colspan="${f}" class="pl-empty-cell">${E(i.noPeople)}</td></tr>`;if(t.matched.length===0)return`<tr><td colspan="${f}" class="pl-empty-cell">${E(i.noMatches)}</td></tr>`;let m=[],k=c?c.startIndex:0,y=c?c.endIndex:t.matched.length;c&&c.topSpacerPx>0&&m.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${f}" style="height:${c.topSpacerPx}px"></td></tr>`);for(let w=k;w<y;w++){let O=t.matched[w];m.push(et({row:O,cols:b,isSelected:O.id===n,isRoot:O.id===a,isOutsideFilter:!1,rowIndex:w+2,strings:i}))}return c&&c.bottomSpacerPx>0&&m.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${f}" style="height:${c.bottomSpacerPx}px"></td></tr>`),m.join("")}function ot(e){let{display:t,options:r,strings:n,locale:a="en",treeLabel:i,query:c}=e,l=re(r.columns),b=Ce(l),f=i?`${i} \u2014 ${n.title}`:n.title,m=n.printSubtitle(t.matched.length,t.totalCount,c.trim()),k=l.map(w=>`<th>${E(Le(w,n))}</th>`).join(""),y=t.matched.map(w=>{let O=E(ee(w.sex)),N=r.colorBySex?` class="sex-${O}"`:"",j=l.map(V=>`<td>${E(Ee(w,V,b,n))}</td>`).join("");return`<tr${N}>${j}</tr>`}).join("");return`<!DOCTYPE html>
<html lang="${E(a||"en")}">
<head>
<meta charset="utf-8">
<title>${E(f)}</title>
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
  <h1>${E(f)}</h1>
  <p>${E(m)}</p>
  <table>
    <thead><tr>${k}</tr></thead>
    <tbody>${y}</tbody>
  </table>
</body>
</html>`}var Ct={title:"Person List",searchPlaceholder:"Filter by name, date, or place\u2026",searchAriaLabel:"Filter people by name, date, or place",clearSearch:"Clear filter",matchCount:(e,t)=>`${e} of ${t}`,totalCount:e=>e===1?"1 person":`${e} people`,colLastName:"Last name",colFirstName:"First name",colBirthDate:"Birth date",colBirthPlace:"Birth place",colDeathDate:"Death date",colDeathPlace:"Death place",colNameFallback:"Name",colActions:"Actions",unnamedPerson:"N.N.",currentRootBadge:"Root",currentRootTitle:"Current root person in the chart",outsideFilterBadge:"Not in filter",outsideFilterTitle:"Currently selected person does not match the active filter",setRootAction:"Show chart for this person",noPeople:"No people to display.",noMatches:"No people match your filter.",loadError:"Could not load people from this data source.",partialNotice:"Showing loaded profiles only (partial dataset).",dismissNotice:"Dismiss",sortAscTitle:e=>`Sort by ${e} (ascending)`,sortDescTitle:e=>`Sort by ${e} (descending)`,sectionColumns:"Columns",sectionAppearance:"Appearance",fieldColorBySex:"Color-code by sex",printSubtitle:(e,t,r)=>r?`Showing ${e} of ${t} people matching \u201C${r}\u201D`:`${t} ${t===1?"person":"people"}`},Et={title:"Lista os\xF3b",searchPlaceholder:"Filtruj po nazwisku, imieniu, dacie lub miejscu\u2026",searchAriaLabel:"Filtruj osoby po nazwisku, imieniu, dacie lub miejscu",clearSearch:"Wyczy\u015B\u0107 filtr",matchCount:(e,t)=>`${e} z ${t}`,totalCount:e=>{if(e===1)return"1 osoba";let t=e%10,r=e%100;return t>=2&&t<=4&&(r<12||r>14)?`${e} osoby`:`${e} os\xF3b`},colLastName:"Nazwisko",colFirstName:"Imi\u0119",colBirthDate:"Data ur.",colBirthPlace:"Miejsce ur.",colDeathDate:"Data \u015Bmierci",colDeathPlace:"Miejsce \u015Bmierci",colNameFallback:"Osoba",colActions:"Akcje",unnamedPerson:"N.N.",currentRootBadge:"G\u0142\xF3wna",currentRootTitle:"Aktualna osoba g\u0142\xF3wna na wykresie",outsideFilterBadge:"Poza filtrem",outsideFilterTitle:"Aktualnie wybrana osoba nie pasuje do aktywnego filtra",setRootAction:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",noPeople:"Brak os\xF3b do wy\u015Bwietlenia.",noMatches:"Brak os\xF3b pasuj\u0105cych do filtra.",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 listy os\xF3b z tego \u017Ar\xF3d\u0142a danych.",partialNotice:"Pokazano tylko wczytane profile (cz\u0119\u015Bciowy zestaw danych).",dismissNotice:"Zamknij",sortAscTitle:e=>`Sortuj wed\u0142ug: ${e} (rosn\u0105co)`,sortDescTitle:e=>`Sortuj wed\u0142ug: ${e} (malej\u0105co)`,sectionColumns:"Kolumny",sectionAppearance:"Wygl\u0105d",fieldColorBySex:"Koloruj wed\u0142ug p\u0142ci",printSubtitle:(e,t,r)=>r?`Pokazano ${e} z ${t} os\xF3b dla filtra \u201E${r}\u201D`:`Liczba os\xF3b: ${t}`};function Y(e){return e.toLowerCase().startsWith("pl")?Et:Ct}var ue={showLastName:!0,showFirstName:!0,showBirthDate:!0,showBirthPlace:!0,showDeathDate:!0,showDeathPlace:!1,colorBySex:!0};function Ne(e){let t=Y(e);return{sections:[{id:"columns",title:t.sectionColumns,fields:[{key:"showBirthPlace",type:"boolean",label:t.colBirthPlace,default:!0},{key:"showDeathPlace",type:"boolean",label:t.colDeathPlace,default:!1},{key:"showBirthDate",type:"boolean",label:t.colBirthDate,default:!0},{key:"showDeathDate",type:"boolean",label:t.colDeathDate,default:!0},{key:"showLastName",type:"boolean",label:t.colLastName,default:!0},{key:"showFirstName",type:"boolean",label:t.colFirstName,default:!0}]},{id:"appearance",title:t.sectionAppearance,fields:[{key:"colorBySex",type:"boolean",label:t.fieldColorBySex,default:!0}]}]}}function De(e){return e==="firstName"||e==="birthDate"||e==="lastName"?e:"lastName"}function nt(e){return e==="desc"?"desc":"asc"}function oe(e,t){return{sortBy:t?.sortBy??"lastName",sortDirection:t?.sortDirection??"asc",columns:{lastName:!!(e.showLastName??!0),firstName:!!(e.showFirstName??!0),birthDate:!!(e.showBirthDate??!0),birthPlace:!!(e.showBirthPlace??!0),deathDate:!!(e.showDeathDate??!0),deathPlace:!!(e.showDeathPlace??!1)},colorBySex:!!(e.colorBySex??!0)}}var at=`:root {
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

.pl-table-wrap:focus-visible {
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
`;function Nt(){let e=null,t=null,r="en",n="light",a=!0,i=!1,c=!1,l=!1,b="",f=null,m=null,k={...ue},y=null,w="",O=!1,N=ye(),j=ye(),V=200,B=null,G=!1,$={individuals:[],families:[]},W=[],H=[],o={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},s=null,h=0,x=null,C=null,v=null,A=null,X=null,z=null,S=null,D=null,ne=null,F=null,K=null,_=null,le=null;function ae(){B!==null&&(clearTimeout(B),B=null),G=!1,e?.setPluginState({...y?{sortBy:y.sortBy,sortDirection:y.sortDirection}:{},searchQuery:w})}function it(){G=!0,B!==null&&clearTimeout(B),B=setTimeout(()=>{B=null,!l&&G&&ae()},V)}function st(){B!==null&&(clearTimeout(B),B=null),G&&ae()}async function Ae(d,g){await N.run(async u=>{if(c=!1,a){try{let M=await d.getAll({signal:u.signal});if(!u.isCurrent()||l)return;de(M,t)&&(i=!0),$=M.data,Z()}catch(M){if(se(M)||!u.isCurrent()||l)return;c=!0,$={individuals:[],families:[]},Z()}return}if(!g){Z();return}let[P,R,p]=await Promise.allSettled([d.getAncestors({personId:g,generations:4},{signal:u.signal}),d.getDescendants({personId:g,generations:3},{signal:u.signal}),d.getPeople({ids:[g],depth:2,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:u.signal})]);if(!u.isCurrent()||l)return;let L=[P,R,p],T=[],U=!0;for(let M of L)M.status==="fulfilled"?(U=!1,de(M.value,t)&&(i=!0),T.push(M.value.data)):se(M.reason)&&(U=!1);for(let M of T)$=xe($,M);U&&$.individuals.length===0&&(c=!0),Z()})}async function lt(d,g){l||a||!g||$.individuals.some(u=>u.id===g)||await j.run(async u=>{try{let P=await d.getPeople({ids:[g],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:u.signal});if(!u.isCurrent()||l)return;de(P,t)&&(i=!0),$=xe($,P.data),Z()}catch(P){if(se(P))return}})}function Z(){W=qe($,Y(r),r),$e()}function $e(){let d=oe(k,y);H=Ve(W,d.sortBy,d.sortDirection,r)}function Re(){l||(He(n),ge(at,"person-list-oaks-style"))}function Te(){if(l||C)return;let d=document.getElementById("app")??document.body;C=document.createElement("div"),C.className="pl-root";let g=document.createElement("div");g.className="pl-search-bar";let u=document.createElement("div");u.className="pl-search-field",u.innerHTML='<svg class="pl-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',v=document.createElement("input"),v.type="text",v.className="pl-search-input",v.autocomplete="off",v.spellcheck=!1,A=document.createElement("button"),A.type="button",A.className="pl-search-clear",A.textContent="\xD7",u.appendChild(v),u.appendChild(A),X=document.createElement("span"),X.className="pl-count",g.appendChild(u),g.appendChild(X),z=document.createElement("div"),z.className="pl-notice",z.setAttribute("role","status"),S=document.createElement("div"),S.className="pl-table-wrap",S.tabIndex=0,D=document.createElement("table"),D.className="pl-table",D.setAttribute("role","grid"),ne=document.createElement("colgroup"),F=document.createElement("thead"),K=document.createElement("tbody"),_=document.createElement("tfoot"),D.appendChild(ne),D.appendChild(F),D.appendChild(K),D.appendChild(_),S.appendChild(D),C.appendChild(g),C.appendChild(z),C.appendChild(S),d.replaceChildren(C),S.addEventListener("scroll",()=>{x===null&&(x=requestAnimationFrame(()=>{x=null,ce(!1)}))},{passive:!0}),typeof ResizeObserver<"u"&&(le=new ResizeObserver(()=>{ce(!1)}),le.observe(S)),v.addEventListener("input",()=>{w=v?.value??"",it(),Q(!0,"auto")}),v.addEventListener("keydown",p=>{p.key==="Escape"&&w?(p.preventDefault(),w="",v&&(v.value=""),ae(),Q(!0,"auto")):p.key==="ArrowDown"?(p.preventDefault(),J(1)):p.key==="ArrowUp"?(p.preventDefault(),J(-1)):p.key==="Enter"&&m&&(p.preventDefault(),e?.setRootPerson(m))}),A.addEventListener("click",()=>{w="",v&&(v.value="",v.focus()),ae(),Q(!0,"auto")}),F.addEventListener("click",p=>{let L=p.target?.closest("[data-sort-field]");if(!L)return;let T=De(L.dataset.sortField),U=oe(k,y),M=U.sortBy===T&&U.sortDirection==="asc"?"desc":"asc";y={sortBy:T,sortDirection:M},ae(),$e(),ie(!0,"auto")});let P=p=>{let L=p.target?.closest("[data-root-person-id]");if(L?.dataset.rootPersonId){p.stopPropagation();let M=L.dataset.rootPersonId;pe(M),e?.selectPerson(M),e?.setRootPerson(M);return}let U=p.target?.closest("tr[data-person-id]")?.dataset.personId;U&&(pe(U),e?.selectPerson(U))},R=p=>{if(p.target?.closest("[data-root-person-id]"))return;let T=p.target?.closest("tr[data-person-id]")?.dataset.personId;T&&(window.getSelection()?.removeAllRanges(),pe(T),e?.setRootPerson(T))};K.addEventListener("click",P),K.addEventListener("dblclick",R),_.addEventListener("click",P),_.addEventListener("dblclick",R),S.addEventListener("keydown",p=>{let L=p.target,T=!!L?.closest("button, input, a, select, textarea");p.key==="ArrowDown"?(p.preventDefault(),J(1)):p.key==="ArrowUp"?(p.preventDefault(),J(-1)):p.key==="Home"&&!T?(p.preventDefault(),he(0)):p.key==="End"&&!T?(p.preventDefault(),he(me().length-1)):p.key==="PageDown"&&!T?(p.preventDefault(),J(Ie())):p.key==="PageUp"&&!T?(p.preventDefault(),J(-Ie())):p.key==="Enter"&&m&&!T?(p.preventDefault(),e?.setRootPerson(m)):p.key==="/"&&v&&!L?.closest("input, textarea")&&(p.preventDefault(),v.focus(),v.select())})}function fe(){if(!S)return;if(!m){S.removeAttribute("aria-activedescendant");return}let d=o.outsideFilterSelected?.id===m,g=!1;if(!d&&s){for(let u=s.startIndex;u<s.endIndex;u++)if(o.matched[u]?.id===m){g=!0;break}}d||g?S.setAttribute("aria-activedescendant",Pe(m)):S.removeAttribute("aria-activedescendant")}function pe(d){if(m=d,!K)return;!(o.outsideFilterSelected?.id===d)&&o.outsideFilterSelected&&(o={...o,outsideFilterSelected:null},_&&(_.innerHTML=""),D&&D.setAttribute("aria-rowcount",String(o.matched.length+1)));for(let u of K.querySelectorAll("tr.pl-selected"))u.dataset.personId!==d&&(u.classList.remove("pl-selected"),u.removeAttribute("aria-selected"));for(let u of K.querySelectorAll("tr[data-person-id]"))if(u.dataset.personId===d){u.classList.add("pl-selected"),u.setAttribute("aria-selected","true"),fe();return}fe()}function Me(d,g="auto"){if(!S)return;let u=o.outsideFilterSelected?I:0,P=Math.max(0,S.clientHeight-(F?F.offsetHeight:0)-u),R=Math.max(0,o.matched.length*I-P);if(S.scrollTop>R&&(S.scrollTop=R),d){let p=Je({display:o,selectedPersonId:m,currentScrollTop:S.scrollTop,viewportHeight:S.clientHeight,headerHeight:F?F.offsetHeight:0,footerHeight:u});if(p!==null){let L=Math.min(p,R);Qe(S.scrollTop,L,g)==="smooth"&&typeof S.scrollTo=="function"?S.scrollTo({top:L,behavior:"smooth"}):S.scrollTop=L}}}function me(){let d=[...o.matched];return o.outsideFilterSelected&&d.push(o.outsideFilterSelected),d}function Ie(){if(!S)return 10;let d=o.outsideFilterSelected?I:0,g=Math.max(I,S.clientHeight-(F?F.offsetHeight:0)-d);return Math.max(1,Math.floor(g/I))}function he(d){let g=me();if(g.length===0)return;let u=Math.max(0,Math.min(g.length-1,d)),P=g[u];!P||P.id===m||(m=P.id,o.outsideFilterSelected&&P.id!==o.outsideFilterSelected.id&&(o={...o,outsideFilterSelected:null},D&&D.setAttribute("aria-rowcount",String(o.matched.length+1))),e?.selectPerson(P.id),Me(!0,"auto"),ce(!0))}function J(d){let g=me();if(g.length===0)return;let u=m?g.findIndex(R=>R.id===m):-1,P=u===-1?d>0?0:g.length-1:u+d;he(P)}function ce(d){if(l||!K||!S)return;let g=oe(k,y),u=Y(r),P=document.activeElement,R=!!(d&&P&&_?.contains(P));d&&_&&(_.innerHTML=tt({display:o,options:g,rootPersonId:f,strings:u}));let p=Ze({totalRows:o.matched.length,scrollTop:S.scrollTop,viewportHeight:S.clientHeight,headerHeight:F?F.offsetHeight:0,footerHeight:_?_.offsetHeight:0});if(!d&&s&&s.startIndex===p.startIndex&&s.endIndex===p.endIndex&&s.topSpacerPx===p.topSpacerPx&&s.bottomSpacerPx===p.bottomSpacerPx){R&&S.focus();return}let L=!!(P&&K.contains(P));s=p,K.innerHTML=rt({display:o,options:g,selectedPersonId:m,rootPersonId:f,strings:u,virtualRange:p,errorMessage:c?u.loadError:null}),(L||R)&&S.focus(),fe()}function Q(d,g="auto"){if(l)return;Te();let u=Y(r);if(A&&A.classList.toggle("visible",w.length>0),o=We({sortedRows:H,query:w,selectedPersonId:m}),D){let P=o.matched.length+1+(o.outsideFilterSelected?1:0);D.setAttribute("aria-rowcount",String(P)),D.style.minWidth=o.matched.length===0?"100%":`${h}px`}X&&(X.textContent=o.hasFilter?u.matchCount(o.matched.length,o.totalCount):u.totalCount(o.totalCount)),Me(d,g),ce(!0)}function ie(d,g="auto"){if(l)return;Te(),Re();let u=Y(r),P=oe(k,y);if(C&&(C.dataset.colorBySex=String(P.colorBySex)),D&&D.setAttribute("aria-label",u.title),v&&(v.placeholder=u.searchPlaceholder,v.setAttribute("aria-label",u.searchAriaLabel),v.value!==w&&(v.value=w)),A&&(A.title=u.clearSearch,A.setAttribute("aria-label",u.clearSearch)),z){let R=i&&W.length>0&&!O;if(z.classList.toggle("visible",R),R){z.replaceChildren();let p=document.createElement("span");p.textContent=u.partialNotice;let L=document.createElement("button");L.type="button",L.className="pl-notice-close",L.textContent="\xD7",L.title=u.dismissNotice,L.setAttribute("aria-label",u.dismissNotice),L.addEventListener("click",()=>{O=!0,z?.classList.remove("visible")}),z.append(p,L)}else z.replaceChildren()}if(ne&&D){let{colGroupHtml:R,minWidthPx:p}=Ge(P.columns);ne.innerHTML=R,h=p,D.style.minWidth=`${p}px`}F&&(F.innerHTML=Ye(P,u)),Q(d,g)}return{async onInit(d,g){l=!1,e=g,t=d.sourceInfo??null,r=d.locale,n=d.theme,a=!!(d.sourceInfo?.isEager??!0),i=!a,c=!1,b=d.sourceInfo?.label??"",f=d.rootPersonId,m=d.selectedPersonId??d.rootPersonId,k=we(ue,d.settings),O=!1;let u=d.pluginState;return y=u&&(u.sortBy!==void 0||u.sortDirection!==void 0)?{sortBy:De(u.sortBy),sortDirection:nt(u.sortDirection)}:null,w=typeof u?.searchQuery=="string"?u.searchQuery:"",await Ae(g,m??f),l||ie(!0,"auto"),{settingsSchema:Ne(r),supportedExports:["print-html"]}},async onRootPersonChange(d,g){l||(f=d,m||(m=d),a?Q(!0,"smooth"):(await Ae(g,d),l||ie(!0,"smooth")))},async onSelectedPersonChange(d,g){if(l)return;let u=d===m;m=d,!(!a&&(await lt(g,d),l||m!==d))&&(u&&(K?.querySelector("tr.pl-selected")||_?.querySelector("tr.pl-selected"))||Q(!0,"smooth"))},onSettingsChange(d){l||(k=we(ue,d),ie(!0,"auto"))},onLocaleChange(d,g){l||(r=d,g.setSettingsSchema(Ne(r)),Z(),ie(!1))},onThemeChange(d){l||(n=d,Re())},async onExport(d){if(d!=="print-html")throw new Error(`Unsupported export format: ${d}`);let g=oe(k,y);return{mimeType:"text/html",data:ot({display:o,options:g,strings:Y(r),locale:r,treeLabel:b,query:w}),filename:"person-list.html"}},onDestroy(){st(),l=!0,N.cancel(),j.cancel(),x!==null&&(cancelAnimationFrame(x),x=null),le?.disconnect(),le=null;let d=document.getElementById("app");d?d.replaceChildren():C?.remove(),document.getElementById("person-list-oaks-style")?.remove(),C=null,v=null,A=null,X=null,z=null,S=null,D=null,ne=null,F=null,K=null,_=null,e=null,t=null,c=!1,$={individuals:[],families:[]},W=[],H=[],o={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},s=null,h=0}}}ze(Nt);})();
