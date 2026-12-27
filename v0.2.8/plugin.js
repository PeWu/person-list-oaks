"use strict";(()=>{var V=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},we=new Map;function Ie(e,t){let o=null,n=l=>{t?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=l)},r=!1,s=0,i=null,f=new Map,m=new Map,u=new Set,S=null,L=null,g=(l,a)=>{!o||r||(a&&a.length>0?o.postMessage(l,a):o.postMessage(l))},v=l=>g(l),$=(l,a,d)=>{if(r||!o)return Promise.reject(new V({code:"CANCELLED",message:"Plugin session is not active"}));if(d?.aborted)return Promise.reject(new V({code:"CANCELLED",message:"Request aborted"}));let h=`p_${++s}`;return new Promise((N,E)=>{let P;if(d){let k=()=>{f.get(h)&&(f.delete(h),v({kind:"notification",method:"cancelRequest",params:{requestId:h}}),E(new V({code:"CANCELLED",message:"Request cancelled"})))};d.addEventListener("abort",k,{once:!0}),P=()=>d.removeEventListener("abort",k)}f.set(h,{resolve:N,reject:E,cleanupAbort:P}),g({kind:"request",requestId:h,method:l,params:a})})},F=l=>({get init(){return i??l},getPeople:(a,d)=>$("getPeople",a,d?.signal),getAncestors:(a,d)=>$("getAncestors",a,d?.signal),getDescendants:(a,d)=>$("getDescendants",a,d?.signal),getAll:a=>$("getAll",{},a?.signal),getMedia:(a,d)=>$("getMedia",a,d?.signal),async getMediaObjectUrl(a,d){let h=await $("getMedia",{mediaId:a,maxWidth:d?.maxWidth,maxHeight:d?.maxHeight},d?.signal),N=new Blob([h.data],{type:h.mimeType||"application/octet-stream"}),E=URL.createObjectURL(N);return u.add(E),we.set(E,N),E},revokeMediaObjectUrl(a){if(u.delete(a)){we.delete(a);try{URL.revokeObjectURL(a)}catch{}}},openPersonLink:(a,d,h)=>$("openPersonLink",{personId:a,url:d},h?.signal),selectPerson:a=>v({kind:"notification",method:"selectPerson",params:{personId:a}}),setRootPerson:a=>v({kind:"notification",method:"requestRootPerson",params:{personId:a}}),setPluginState:a=>v({kind:"notification",method:"updatePluginState",params:{pluginState:a}}),setSettingsSchema:a=>v({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:a}}),reportFatalError:(a,d)=>v({kind:"notification",method:"fatalError",params:{message:a,stack:d}})}),A=null,q=!1,J=!1,M=[],O=Promise.resolve(),G=async l=>{if(!r)try{switch(l.method){case"setRootPerson":{i&&(i={...i,rootPersonId:l.params.personId}),A&&e.onRootPersonChange&&await e.onRootPersonChange(l.params.personId,A);break}case"setSelectedPerson":{i&&(i={...i,selectedPersonId:l.params.personId}),A&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(l.params.personId,A);break}case"setSettings":{i&&(i={...i,settings:l.params.settings}),A&&e.onSettingsChange&&await e.onSettingsChange(l.params.settings,A);break}case"setLocale":{n(l.params.locale),i&&(i={...i,locale:l.params.locale}),A&&e.onLocaleChange&&await e.onLocaleChange(l.params.locale,A);break}case"setTheme":{i&&(i={...i,theme:l.params.theme}),A&&e.onThemeChange&&await e.onThemeChange(l.params.theme,A);break}}}catch(a){let d=a instanceof Error?a.message:String(a),h=a instanceof Error?a.stack:void 0;v({kind:"notification",method:"fatalError",params:{message:d,stack:h}})}},w=l=>{O=O.then(()=>G(l))},z=async l=>{if(r)return;let a=l.data;if(!(!a||typeof a!="object")){if(a.kind==="response"){let d=f.get(a.requestId);if(!d)return;f.delete(a.requestId),d.cleanupAbort?.();let h=a.payload;h.ok?d.resolve(h.result):d.reject(new V(h.error));return}if(a.kind==="request"){if(a.method!=="export"){let h=a;typeof h.requestId=="string"&&g({kind:"response",requestId:h.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_METHOD",message:`Unknown RPC method: ${String(h.method)}`}}});return}if(!J||!A){g({kind:"response",requestId:a.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:"Plugin is not initialized yet"}}});return}if(!e.onExport){g({kind:"response",requestId:a.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${a.params.format}" is not implemented`}}});return}let d=new AbortController;m.set(a.requestId,d);try{let h=d.signal;if(await new Promise(P=>{let k=()=>{h.removeEventListener("abort",k),P()};h.addEventListener("abort",k,{once:!0}),O.then(k)}),h.aborted)throw new DOMException("Export cancelled","AbortError");let N=await e.onExport(a.params.format,a.params.options,A,d.signal);if(d.signal.aborted){g({kind:"response",requestId:a.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let E=N.data instanceof ArrayBuffer?[N.data]:[];g({kind:"response",requestId:a.requestId,payload:{ok:!0,result:N}},E)}catch(h){if(d.signal.aborted||h instanceof DOMException&&h.name==="AbortError"){g({kind:"response",requestId:a.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let N=h instanceof Error?h.message:String(h),E=h instanceof V?{code:h.code,message:h.message,...h.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:N};g({kind:"response",requestId:a.requestId,payload:{ok:!1,error:E}})}finally{m.get(a.requestId)===d&&m.delete(a.requestId)}return}if(a.kind==="notification"){if(a.method==="cancelRequest"){let d=m.get(a.params.requestId);d&&(d.abort(),m.delete(a.params.requestId));return}if(a.method==="init"){if(q)return;q=!0;try{n(a.params.locale),i=a.params,A=F(a.params);let d=await e.onInit(a.params,A);if(r)return;J=!0,v({kind:"notification",method:"ready",params:d});let h=M.splice(0);for(let N of h)w(N)}catch(d){let h=d instanceof Error?d.message:String(d),N=d instanceof Error?d.stack:void 0;v({kind:"notification",method:"fatalError",params:{message:h,stack:N}})}return}J?w(a):M.push(a)}}},W=l=>{o||r||(o=l,o.onmessage=a=>{z(a)},o.start(),v({kind:"notification",method:"booted"}))};if(t?.port)W(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)W(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(W),S=l=>{if(l.source!==window.parent)return;let a=l.data;!a||a.type!=="oaks:bootstrap"||a.protocolVersion!=="1"||!l.ports?.[0]||(S&&(window.removeEventListener("message",S),S=null),W(l.ports[0]))},window.addEventListener("message",S);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return t?.forwardHostShortcuts!==!1&&typeof window<"u"&&typeof window.addEventListener=="function"&&(L=l=>{if(r||!o||l.defaultPrevented)return;let a=l.target;if(a){let P=a.tagName?.toUpperCase();if(P==="INPUT"||P==="TEXTAREA"||P==="SELECT"||a.isContentEditable||a.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let d=l.key==="Escape"&&!l.ctrlKey&&!l.metaKey&&!l.altKey,h=l.key==="/"&&!l.ctrlKey&&!l.metaKey&&!l.altKey,N=(l.key==="k"||l.key==="K")&&(l.metaKey||l.ctrlKey)&&!l.altKey,E=l.altKey&&!l.ctrlKey&&!l.metaKey&&(l.key==="1"||l.key==="2"||l.key==="3"||l.code==="Digit1"||l.code==="Digit2"||l.code==="Digit3");!d&&!h&&!N&&!E||(l.preventDefault(),v({kind:"notification",method:"hostShortcut",params:{key:l.key,...l.code?{code:l.code}:{},...l.ctrlKey?{ctrlKey:!0}:{},...l.metaKey?{metaKey:!0}:{},...l.altKey?{altKey:!0}:{},...l.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",L)),{destroy(){if(!r){if(r=!0,M.length=0,typeof window<"u"&&(S&&(window.removeEventListener("message",S),S=null),L&&(window.removeEventListener("keydown",L),L=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let l=window.__OAKS_PORT_CALLBACKS__.indexOf(W);l!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(l,1)}for(let[,l]of m)l.abort();m.clear();for(let[,l]of f)l.cleanupAbort?.(),l.reject(new V({code:"CANCELLED",message:"Plugin destroyed"}));f.clear();for(let l of u){we.delete(l);try{URL.revokeObjectURL(l)}catch{}}if(u.clear(),o){try{o.close()}catch{}o=null}e.onDestroy?.()}}}}var Et={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function C(e){return e.replace(/[&<>"']/g,t=>Et[t]??t)}function ke(e,t){if(t){let n=document.getElementById(t);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=e,n}let o=document.createElement("style");return t&&(o.id=t),o.textContent=e,(document.head??document.documentElement).appendChild(o),o}var Oe={bg:{about:"\u043E\u043A. ",before:"\u043F\u0440\u0435\u0434\u0438 ",after:"\u0441\u043B\u0435\u0434 ",calculated:"\u043F\u0440\u0438\u0431\u043B. ",estimated:"\u043E\u0446. ",betweenPrefix:"\u043C\u0435\u0436\u0434\u0443 ",betweenJoin:" \u0438 ",fromPrefix:"",fromJoin:"\u2013",born:"\u0440\u043E\u0434. ",died:"\u043F\u043E\u0447. "},cs:{about:"okolo ",before:"p\u0159ed ",after:"po ",calculated:"vypo\u010Dt. ",estimated:"odhadem ",betweenPrefix:"mezi ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},es:{about:"aprox. ",before:"antes de ",after:"despu\xE9s de ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" y ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"f. "},fi:{about:"n. ",before:"ennen ",after:{text:" j\xE4lkeen",suffix:!0},calculated:"lask. ",estimated:"arv. ",betweenPrefix:"",betweenJoin:"\u2013",betweenSuffix:" v\xE4lill\xE4",fromPrefix:"",fromJoin:"\u2013",born:"s. ",died:"k. "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "},hu:{about:"kb. ",before:{text:" el\u0151tt",suffix:!0},after:{text:" ut\xE1n",suffix:!0},calculated:"sz\xE1m. ",estimated:"becs. ",betweenPrefix:"",betweenJoin:" \xE9s ",betweenSuffix:" k\xF6z\xF6tt",fromPrefix:"",fromJoin:"\u2013",born:"sz\xFCl. ",died:"\u2020 "},it:{about:"circa ",before:"prima del ",after:"dopo il ",calculated:"calc. ",estimated:"stim. ",betweenPrefix:"tra ",betweenJoin:" e ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"m. "},nl:{about:"ca. ",before:"voor ",after:"na ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"tussen ",betweenJoin:" en ",fromPrefix:"",fromJoin:"\u2013",born:"geb. ",died:"overl. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},pt:{about:"aprox. ",before:"antes de ",after:"ap\xF3s ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" e ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"f. "},ru:{about:"\u043E\u043A. ",before:"\u0434\u043E ",after:"\u043F\u043E\u0441\u043B\u0435 ",calculated:"\u0432\u044B\u0447. ",estimated:"\u043E\u0446\u0435\u043D. ",betweenPrefix:"\u043C\u0435\u0436\u0434\u0443 ",betweenJoin:" \u0438 ",fromPrefix:"",fromJoin:"\u2013",born:"\u0440\u043E\u0434. ",died:"\u0443\u043C. "},sv:{about:"ung. ",before:"f\xF6re ",after:"efter ",calculated:"ber. ",estimated:"uppsk. ",betweenPrefix:"mellan ",betweenJoin:" och ",fromPrefix:"",fromJoin:"\u2013",born:"f. ",died:"d. "},uk:{about:"\u0431\u043B. ",before:"\u0434\u043E ",after:"\u043F\u0456\u0441\u043B\u044F ",calculated:"\u043E\u0431\u0447\u0438\u0441\u043B. ",estimated:"\u043E\u0440\u0456\u0454\u043D\u0442. ",betweenPrefix:"\u043C\u0456\u0436 ",betweenJoin:" \u0456 ",fromPrefix:"",fromJoin:"\u2013",born:"\u043D\u0430\u0440. ",died:"\u043F\u043E\u043C. "}},Dt={about:"~",before:"<",after:">",calculated:"~",estimated:"~",betweenPrefix:"",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"*",died:"\u2020"};function Rt(e,t=!1){if(t)return Dt;let o=e.toLowerCase().split(/[-_]/)[0]??"en";return Oe[o]??Oe.en}function Ft(e,t){let o=new Date(0);return o.setUTCFullYear(e??2e3,t,0),o.getUTCDate()}function _e(e,t,o){let{year:n,month:r,day:s}=e;if(n===void 0&&r===void 0&&s===void 0)return"";if(n!==void 0&&r===void 0&&s===void 0)return String(n);if(r!==void 0&&Number.isInteger(r)&&r>=1&&r<=12){let i=Ft(n,r),f=s!==void 0&&Number.isInteger(s)&&s>=1&&s<=i?s:void 0;if(o==="numeric"){let m=String(r).padStart(2,"0"),u=f!==void 0?String(f).padStart(2,"0"):"";return n!==void 0&&u?`${n}-${m}-${u}`:n!==void 0?`${n}-${m}`:u?`${m}-${u}`:m}try{let m=new Date(0);m.setUTCFullYear(n??2e3,r-1,f??1);let u={timeZone:"UTC",month:o,...n!==void 0?{year:"numeric"}:{},...f!==void 0?{day:"numeric"}:{}};return new Intl.DateTimeFormat(t,u).format(m)}catch{let m=String(r).padStart(2,"0"),u=f!==void 0?`-${String(f).padStart(2,"0")}`:"";return n!==void 0?`${n}-${m}${u}`:`${m}${u}`}}return n!==void 0?String(n):""}function ae(e,t){return typeof t=="string"?`${t}${e}`:t.suffix?`${e}${t.text}`:`${t.text}${e}`}function Tt(e,t,o,n){if(!t||t==="exact")return o?`${e}\u2013${o}`:e;switch(t){case"about":return ae(e,n.about);case"before":return ae(e,n.before);case"after":return ae(e,n.after);case"calculated":return ae(e,n.calculated);case"estimated":return ae(e,n.estimated);case"between":return o?`${n.betweenPrefix}${e}${n.betweenJoin}${o}${n.betweenSuffix??""}`:`${n.betweenPrefix}${e}${n.betweenSuffix??""}`;case"from_to":return o?`${n.fromPrefix}${e}${n.fromJoin}${o}`:e}}function He(e,t={}){if(!e)return"";let o=t.locale??"en",n=!!t.compact,r=t.monthStyle??(n?"numeric":"short"),s=t.includeQualifier??!0,i=_e(e,o,r);if(!i)return e.raw?.trim()??"";let f=e.end?_e(e.end,o,r):"";return s?Tt(i,e.qualifier,f,Rt(o,n)):f?`${i}\u2013${f}`:i}function ve(e,t){let o=new Map;for(let r of e.individuals)o.set(r.id,r);for(let r of t.individuals){let s=o.get(r.id);s?o.set(r.id,{...s,...r,famc:[...new Set([...s.famc,...r.famc])],fams:[...new Set([...s.fams,...r.fams])],mediaIds:[...new Set([...s.mediaIds,...r.mediaIds])]}):o.set(r.id,r)}let n=new Map;for(let r of e.families)n.set(r.id,r);for(let r of t.families){let s=n.get(r.id);s?n.set(r.id,{...s,...r,husb:r.husb??s.husb,wife:r.wife??s.wife,children:[...new Set([...s.children,...r.children])]}):n.set(r.id,r)}return{individuals:[...o.values()],families:[...n.values()]}}function ie(e){return!!(e instanceof V&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function Se(){let e=0,t=null,o=()=>{e+=1,t?.abort(),t=null},n=()=>{t?.abort();let r=++e,s=new AbortController;return t=s,{seq:r,signal:s.signal,isCurrent:()=>r===e&&!s.signal.aborted}};return{begin:n,cancel:o,async run(r){let s=n();try{let i=await r(s);return s.isCurrent()?i:void 0}catch(i){if(!s.isCurrent()||ie(i))return;throw i}}}}var Bt=`:root {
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
  --oaks-selection: #0f172a;
  --oaks-selection-soft: rgba(15, 23, 42, 0.14);
  --oaks-selection-shadow: drop-shadow(0 0 4px rgba(15, 23, 42, 0.48));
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
  --oaks-selection: #f8fafc;
  --oaks-selection-soft: rgba(248, 250, 252, 0.22);
  --oaks-selection-shadow: drop-shadow(0 0 5px rgba(248, 250, 252, 0.55));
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
:focus:not(:focus-visible) {
  outline: none;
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
`;function je(e){let t=e==="dark"?"dark":"light";ke(Bt,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function Pe(e,t){let o={...e};if(t)for(let[n,r]of Object.entries(t))r!==void 0&&(o[n]=r);return o}function ue(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}function Ke(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:Ie(e())}function ee(e){if(typeof e=="string"){let t=e.trim().toUpperCase();if(t==="M"||t==="F"||t==="X"||t==="U")return t}return"U"}function qe(e){return e.toLowerCase().replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/œ/g,"oe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}function Ue(e,t="en"){return He(e,{locale:t,compact:!0})}function Mt(e){if(!e)return null;if(typeof e.year=="number"&&Number.isFinite(e.year)){let t=typeof e.month=="number"&&e.month>=1&&e.month<=12?e.month:0,o=typeof e.day=="number"&&e.day>=1&&e.day<=31?e.day:0;return e.year*1e4+t*100+o}if(e.raw){let t=/\b(\d{3,4})\b/.exec(e.raw);if(t)return Number(t[1])*1e4}return null}function zt(e,t){let o=e.name?.full?.trim()??"",n=e.name?.given?.trim()??"",r=e.name?.surname?.trim()??"";if(!n&&!r&&o){let s=o.split(/\s+/);s.length===1?n=s[0]:(r=s[s.length-1],n=s.slice(0,-1).join(" "))}return{firstName:n,lastName:r,fullName:o||[n,r].filter(Boolean).join(" ")||t}}function Ve(e,t){if(!e)return[];let o=[];if(t&&o.push(t),e.raw&&o.push(e.raw),typeof e.year=="number"&&Number.isFinite(e.year)&&(o.push(String(e.year)),typeof e.month=="number"&&e.month>=1&&e.month<=12)){let n=String(e.month).padStart(2,"0");if(o.push(`${e.year}-${n}`),typeof e.day=="number"&&e.day>=1&&e.day<=31){let r=String(e.day).padStart(2,"0");o.push(`${e.year}-${n}-${r}`),o.push(`${r}.${n}.${e.year}`)}}return e.end?.year!==void 0&&Number.isFinite(e.end.year)&&o.push(String(e.end.year)),o}function It(e,t,o="en"){let{firstName:n,lastName:r,fullName:s}=zt(e,t.unnamedPerson),i=(e.alternateNames??[]).map(g=>g?.full?.trim()||[g?.given,g?.surname].filter(Boolean).join(" ").trim()).filter(Boolean),f=Ue(e.birth?.date,o),m=Ue(e.death?.date,o),u=e.birth?.place?.trim()??"",S=e.death?.place?.trim()??"",L=[n,r,s,...i,e.id,...Ve(e.birth?.date,f),u,...Ve(e.death?.date,m),S];return{id:e.id,firstName:n,lastName:r,fullName:s,alternateNames:i,sex:ee(e.sex),birthDateText:f,birthSortKey:Mt(e.birth?.date),birthPlace:u,deathDateText:m,deathPlace:S,searchHaystack:qe(L.filter(Boolean).join(" "))}}function Je(e,t,o="en"){return e.individuals.map(n=>It(n,t,o))}function te(e,t,o,n){let r=e.length===0,s=t.length===0;return r&&s?0:r?1:s?-1:o.compare(e,t)*n}function Ne(e,t,o){return e===null&&t===null?0:e===null?1:t===null?-1:(e-t)*o}function We(e,t,o,n){let r=new Intl.Collator(n||"en",{sensitivity:"base",numeric:!0}),s=o==="desc"?-1:1;return[...e].sort((i,f)=>{let m=0;return t==="lastName"?m=te(i.lastName,f.lastName,r,s)||te(i.firstName,f.firstName,r,1)||Ne(i.birthSortKey,f.birthSortKey,1):t==="firstName"?m=te(i.firstName,f.firstName,r,s)||te(i.lastName,f.lastName,r,1)||Ne(i.birthSortKey,f.birthSortKey,1):m=Ne(i.birthSortKey,f.birthSortKey,s)||te(i.lastName,f.lastName,r,1)||te(i.firstName,f.firstName,r,1),m||r.compare(i.id,f.id)})}function Ge(e){let{sortedRows:t,query:o,selectedPersonId:n}=e,r=qe(o),s=r.length>0,i;if(!s)i=t;else{let m=r.split(" ").filter(Boolean);i=[];for(let u=0;u<t.length;u++){let S=t[u],L=!0;for(let g=0;g<m.length;g++)if(!S.searchHaystack.includes(m[g])){L=!1;break}L&&i.push(S)}}let f=null;return s&&n&&(i.some(u=>u.id===n)||(f=t.find(u=>u.id===n)??null)),{matched:i,outsideFilterSelected:f,totalCount:t.length,hasFilter:s}}var I=33,Ot=12,_t=50,Ht=["lastName","firstName","birthDate","birthPlace","deathDate","deathPlace"],Ce={lastName:{weight:17,minPx:92},firstName:{weight:15,minPx:82},birthDate:{weight:17,minPx:104},birthPlace:{weight:20,minPx:110},deathDate:{weight:17,minPx:104},deathPlace:{weight:20,minPx:110},fullName:{weight:100,minPx:140}},Le=32;function $e(e){return`pl-row-${encodeURIComponent(e).replace(/%/g,"_")}`}var jt='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>';function Xe(e){return!e.lastName&&!e.firstName}function Ae(e){return e.find(t=>t==="lastName"||t==="firstName"||t==="fullName")}function Ee(e,t,o,n){return t===o&&Xe(e)?n.unnamedPerson:Ut(e,t)}function oe(e){let t=Ht.filter(o=>e[o]);return t.length>0?t:["fullName"]}function De(e,t){switch(e){case"lastName":return t.colLastName;case"firstName":return t.colFirstName;case"birthDate":return t.colBirthDate;case"birthPlace":return t.colBirthPlace;case"deathDate":return t.colDeathDate;case"deathPlace":return t.colDeathPlace;case"fullName":return t.colNameFallback}}function Kt(e){return e==="lastName"||e==="firstName"||e==="birthDate"?e:null}function Ut(e,t){switch(t){case"lastName":return e.lastName;case"firstName":return e.firstName;case"birthDate":return e.birthDateText;case"birthPlace":return e.birthPlace;case"deathDate":return e.deathDateText;case"deathPlace":return e.deathPlace;case"fullName":return e.fullName}}function Ye(e){let t=oe(e),o=t.reduce((s,i)=>s+Ce[i].weight,0),n=t.reduce((s,i)=>s+Ce[i].minPx,0)+Le,r=t.map(s=>{let i=(Ce[s].weight/o*100).toFixed(2);return`<col style="width:calc((100% - ${Le}px) * ${i} / 100)">`});return r.push(`<col style="width:${Le}px">`),{colGroupHtml:r.join(""),minWidthPx:n}}function Ze(e,t){let n=oe(e.columns).map(r=>{let s=De(r,t),i=Kt(r);if(!i)return`<th scope="col"><span class="pl-th-label">${C(s)}</span></th>`;let f=e.sortBy===i,m=f?e.sortDirection==="asc"?"ascending":"descending":"none",u=f?e.sortDirection==="asc"?"\u25B2":"\u25BC":"\u21C5",S=f&&e.sortDirection==="asc"?t.sortDescTitle(s):t.sortAscTitle(s);return`<th scope="col" aria-sort="${m}"><button type="button" class="pl-sort-btn" data-sort-field="${i}" title="${C(S)}"><span>${C(s)}</span><span class="pl-sort-icon" aria-hidden="true">${u}</span></button></th>`});return n.push(`<th scope="col" class="pl-col-actions" aria-label="${C(t.colActions)}"></th>`),`<tr>${n.join("")}</tr>`}function Qe(e){let{totalRows:t,scrollTop:o,viewportHeight:n,headerHeight:r}=e,s=e.footerHeight??0,i=e.overscan??Ot;if(t===0)return{startIndex:0,endIndex:0,topSpacerPx:0,bottomSpacerPx:0};let f=Math.max(0,o),m=Math.max(I*10,n-r-s),u=Math.max(0,Math.floor(f/I)-i),S=Math.min(t,Math.ceil((f+m)/I)+i);return{startIndex:u,endIndex:S,topSpacerPx:u*I,bottomSpacerPx:Math.max(0,(t-S)*I)}}function et(e){let{display:t,selectedPersonId:o,currentScrollTop:n,viewportHeight:r,headerHeight:s}=e,i=e.footerHeight??0;if(!o||t.outsideFilterSelected?.id===o)return null;let f=t.matched.findIndex(L=>L.id===o);if(f===-1)return null;let m=f*I,u=m+I,S=Math.max(I,r-s-i);return m>=n&&u<=n+S?null:Math.max(0,m-Math.max(0,(S-I)/2))}function tt(e,t,o,n=I,r=_t){return o!=="smooth"?o:Math.abs(t-e)/n<=r?"smooth":"auto"}function ot(e){let{row:t,cols:o,isSelected:n,isRoot:r,isOutsideFilter:s,rowIndex:i,strings:f}=e,m=["pl-row"];n&&m.push("pl-selected"),r&&m.push("pl-root-person"),s&&m.push("pl-outside-filter");let u=Ae(o),S=Xe(t),L=o.map((v,$)=>{let F=Ee(t,v,u,f),A=C(F),q=v==="birthDate"||v==="deathDate",J=v==="birthPlace"||v==="deathPlace",M=v===u&&S,O=[];q?O.push("pl-cell-date"):J&&O.push("pl-cell-muted"),M&&O.push("pl-cell-unnamed");let G=O.join(" "),w=F?` title="${A}"`:"";if($===0&&(r||s)){let z=[];return r&&z.push(`<span class="pl-root-badge" title="${C(f.currentRootTitle)}">${C(f.currentRootBadge)}</span>`),s&&z.push(`<span class="pl-outside-badge" title="${C(f.outsideFilterTitle)}">${C(f.outsideFilterBadge)}</span>`),`<td class="${G}"${w}><span class="pl-cell-primary"><span class="pl-cell-text">${A}</span>${z.join("")}</span></td>`}return`<td class="${G}"${w}>${A}</td>`});r?L.push('<td class="pl-col-actions"></td>'):L.push(`<td class="pl-col-actions"><button type="button" class="pl-root-btn" data-root-person-id="${C(t.id)}" title="${C(f.setRootAction)}" aria-label="${C(f.setRootAction)}">${jt}</button></td>`);let g=C(ee(t.sex));return`<tr id="${$e(t.id)}" class="${m.join(" ")}" data-person-id="${C(t.id)}" data-sex="${g}"${n?' aria-selected="true"':""}${r?' data-root="true"':""}${s?' data-outside-filter="true"':""}${i!==void 0?` aria-rowindex="${i}"`:""}>${L.join("")}</tr>`}function rt(e){let{display:t,options:o,rootPersonId:n=null,strings:r}=e;if(!t.outsideFilterSelected)return"";let s=oe(o.columns);return ot({row:t.outsideFilterSelected,cols:s,isSelected:!0,isRoot:t.outsideFilterSelected.id===n,isOutsideFilter:!0,rowIndex:t.matched.length+2,strings:r})}function nt(e){let{display:t,options:o,selectedPersonId:n,rootPersonId:r=null,strings:s,virtualRange:i,errorMessage:f=null}=e,m=oe(o.columns),u=m.length+1;if(f)return`<tr><td colspan="${u}" class="pl-empty-cell" role="alert">${C(f)}</td></tr>`;if(t.totalCount===0)return`<tr><td colspan="${u}" class="pl-empty-cell">${C(s.noPeople)}</td></tr>`;if(t.matched.length===0)return`<tr><td colspan="${u}" class="pl-empty-cell">${C(s.noMatches)}</td></tr>`;let S=[],L=i?i.startIndex:0,g=i?i.endIndex:t.matched.length;i&&i.topSpacerPx>0&&S.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${u}" style="height:${i.topSpacerPx}px"></td></tr>`);for(let v=L;v<g;v++){let $=t.matched[v];S.push(ot({row:$,cols:m,isSelected:$.id===n,isRoot:$.id===r,isOutsideFilter:!1,rowIndex:v+2,strings:s}))}return i&&i.bottomSpacerPx>0&&S.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${u}" style="height:${i.bottomSpacerPx}px"></td></tr>`),S.join("")}function at(e){let{display:t,options:o,strings:n,locale:r="en",treeLabel:s,query:i}=e,f=oe(o.columns),m=Ae(f),u=s?`${s} \u2014 ${n.title}`:n.title,S=n.printSubtitle(t.matched.length,t.totalCount,i.trim()),L=f.map(v=>`<th>${C(De(v,n))}</th>`).join(""),g=t.matched.map(v=>{let $=C(ee(v.sex)),F=o.colorBySex?` class="sex-${$}"`:"",A=f.map(q=>`<td>${C(Ee(v,q,m,n))}</td>`).join("");return`<tr${F}>${A}</tr>`}).join("");return`<!DOCTYPE html>
<html lang="${C(r||"en")}">
<head>
<meta charset="utf-8">
<title>${C(u)}</title>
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
  <h1>${C(u)}</h1>
  <p>${C(S)}</p>
  ${e.partial?`<p>${C(n.partialNotice)}</p>`:""}
  <table>
    <thead><tr>${L}</tr></thead>
    <tbody>${g}</tbody>
  </table>
</body>
</html>`}var it={title:"\u0421\u043F\u0438\u0441\u044A\u043A \u043D\u0430 \u043B\u0438\u0446\u0430\u0442\u0430",searchPlaceholder:"\u0424\u0438\u043B\u0442\u0440\u0438\u0440\u0430\u043D\u0435 \u043F\u043E \u0438\u043C\u0435, \u0434\u0430\u0442\u0430 \u0438\u043B\u0438 \u043C\u044F\u0441\u0442\u043E\u2026",searchAriaLabel:"\u0424\u0438\u043B\u0442\u0440\u0438\u0440\u0430\u043D\u0435 \u043D\u0430 \u043B\u0438\u0446\u0430 \u043F\u043E \u0438\u043C\u0435, \u0434\u0430\u0442\u0430 \u0438\u043B\u0438 \u043C\u044F\u0441\u0442\u043E",clearSearch:"\u0418\u0437\u0447\u0438\u0441\u0442\u0432\u0430\u043D\u0435 \u043D\u0430 \u0444\u0438\u043B\u0442\u044A\u0440\u0430",matchCount:(e,t)=>`${e} \u043E\u0442 ${t}`,totalCount:e=>e===1?"1 \u0447\u043E\u0432\u0435\u043A":`${e} \u0434\u0443\u0448\u0438`,colLastName:"\u0424\u0430\u043C\u0438\u043B\u0438\u044F",colFirstName:"\u0418\u043C\u0435",colBirthDate:"\u0414\u0430\u0442\u0430 \u043D\u0430 \u0440\u0430\u0436\u0434\u0430\u043D\u0435",colBirthPlace:"\u041C\u044F\u0441\u0442\u043E \u043D\u0430 \u0440\u0430\u0436\u0434\u0430\u043D\u0435",colDeathDate:"\u0414\u0430\u0442\u0430 \u043D\u0430 \u0441\u043C\u044A\u0440\u0442",colDeathPlace:"\u041C\u044F\u0441\u0442\u043E \u043D\u0430 \u0441\u043C\u044A\u0440\u0442",colNameFallback:"\u0418\u043C\u0435",colActions:"\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u044F",unnamedPerson:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E",currentRootBadge:"\u041E\u0441\u043D\u043E\u0432\u043D\u043E",currentRootTitle:"\u0422\u0435\u043A\u0443\u0449\u043E \u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435 \u0432 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430",outsideFilterBadge:"\u0418\u0437\u0432\u044A\u043D \u0444\u0438\u043B\u0442\u044A\u0440\u0430",outsideFilterTitle:"\u0422\u0435\u043A\u0443\u0449\u043E \u0438\u0437\u0431\u0440\u0430\u043D\u043E\u0442\u043E \u043B\u0438\u0446\u0435 \u043D\u0435 \u043E\u0442\u0433\u043E\u0432\u0430\u0440\u044F \u043D\u0430 \u0430\u043A\u0442\u0438\u0432\u043D\u0438\u044F \u0444\u0438\u043B\u0442\u044A\u0440",setRootAction:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435 \u043D\u0430 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435",noPeople:"\u041D\u044F\u043C\u0430 \u043B\u0438\u0446\u0430 \u0437\u0430 \u043F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435.",noMatches:"\u041D\u044F\u043C\u0430 \u043B\u0438\u0446\u0430, \u043E\u0442\u0433\u043E\u0432\u0430\u0440\u044F\u0449\u0438 \u043D\u0430 \u0444\u0438\u043B\u0442\u044A\u0440\u0430.",loading:"\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u043B\u0438\u0446\u0430\u2026",loadError:"\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u043B\u0438\u0446\u0430 \u043E\u0442 \u0442\u043E\u0437\u0438 \u0438\u0437\u0442\u043E\u0447\u043D\u0438\u043A \u043D\u0430 \u0434\u0430\u043D\u043D\u0438.",partialNotice:"\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u0438 \u0441\u0430 \u0441\u0430\u043C\u043E \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438\u0442\u0435 \u043F\u0440\u043E\u0444\u0438\u043B\u0438 (\u0447\u0430\u0441\u0442\u0438\u0447\u0435\u043D \u043D\u0430\u0431\u043E\u0440 \u043E\u0442 \u0434\u0430\u043D\u043D\u0438).",dismissNotice:"\u0417\u0430\u0442\u0432\u0430\u0440\u044F\u043D\u0435",sortAscTitle:e=>`\u0421\u043E\u0440\u0442\u0438\u0440\u0430\u043D\u0435 \u043F\u043E ${e} (\u0432\u044A\u0437\u0445\u043E\u0434\u044F\u0449\u043E)`,sortDescTitle:e=>`\u0421\u043E\u0440\u0442\u0438\u0440\u0430\u043D\u0435 \u043F\u043E ${e} (\u043D\u0438\u0437\u0445\u043E\u0434\u044F\u0449\u043E)`,sectionColumns:"\u041A\u043E\u043B\u043E\u043D\u0438",sectionAppearance:"\u0418\u0437\u0433\u043B\u0435\u0434",fieldColorBySex:"\u041E\u0446\u0432\u0435\u0442\u044F\u0432\u0430\u043D\u0435 \u043F\u043E \u043F\u043E\u043B",printSubtitle:(e,t,o)=>o?`\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u0438 ${e} \u043E\u0442 ${t} \u0434\u0443\u0448\u0438 \u0437\u0430 \u201E${o}\u201C`:t===1?"1 \u0447\u043E\u0432\u0435\u043A":`${t} \u0434\u0443\u0448\u0438`};var st={title:"Seznam osob",searchPlaceholder:"Filtrovat podle jm\xE9na, data nebo m\xEDsta\u2026",searchAriaLabel:"Filtrovat osoby podle jm\xE9na, data nebo m\xEDsta",clearSearch:"Vymazat filtr",matchCount:(e,t)=>`${e} z ${t}`,totalCount:e=>e===1?"1 osoba":e>=2&&e<=4?`${e} osoby`:`${e} osob`,colLastName:"P\u0159\xEDjmen\xED",colFirstName:"Jm\xE9no",colBirthDate:"Datum narozen\xED",colBirthPlace:"M\xEDsto narozen\xED",colDeathDate:"Datum \xFAmrt\xED",colDeathPlace:"M\xEDsto \xFAmrt\xED",colNameFallback:"Jm\xE9no",colActions:"Akce",unnamedPerson:"N.N.",currentRootBadge:"Hlavn\xED",currentRootTitle:"Aktu\xE1ln\xED v\xFDchoz\xED osoba v grafu",outsideFilterBadge:"Mimo filtr",outsideFilterTitle:"Aktu\xE1ln\u011B vybran\xE1 osoba neodpov\xEDd\xE1 aktivn\xEDmu filtru",setRootAction:"Zobrazit graf pro tuto osobu",noPeople:"\u017D\xE1dn\xE9 osoby k zobrazen\xED.",noMatches:"\u017D\xE1dn\xE9 osoby neodpov\xEDdaj\xED filtru.",loading:"Na\u010D\xEDt\xE1n\xED osob\u2026",loadError:"Nepoda\u0159ilo se na\u010D\xEDst osoby z tohoto zdroje dat.",partialNotice:"Zobrazeny jsou pouze na\u010Dten\xE9 profily (\u010D\xE1ste\u010Dn\xE1 datov\xE1 sada).",dismissNotice:"Zav\u0159\xEDt",sortAscTitle:e=>`Se\u0159adit podle ${e} (vzestupn\u011B)`,sortDescTitle:e=>`Se\u0159adit podle ${e} (sestupn\u011B)`,sectionColumns:"Sloupce",sectionAppearance:"Vzhled",fieldColorBySex:"Barevn\u011B rozli\u0161it podle pohlav\xED",printSubtitle:(e,t,o)=>o?`Zobrazeno ${e} z ${t} osob pro filtr \u201E${o}\u201C`:`Po\u010Det osob: ${t}`};var lt={title:"Personenliste",searchPlaceholder:"Nach Name, Datum oder Ort filtern\u2026",searchAriaLabel:"Personen nach Name, Datum oder Ort filtern",clearSearch:"Filter l\xF6schen",matchCount:(e,t)=>`${e} von ${t}`,totalCount:e=>e===1?"1 Person":`${e} Personen`,colLastName:"Nachname",colFirstName:"Vorname",colBirthDate:"Geburtsdatum",colBirthPlace:"Geburtsort",colDeathDate:"Sterbedatum",colDeathPlace:"Sterbeort",colNameFallback:"Name",colActions:"Aktionen",unnamedPerson:"N.N.",currentRootBadge:"Start",currentRootTitle:"Aktuelle Ausgangsperson im Diagramm",outsideFilterBadge:"Nicht im Filter",outsideFilterTitle:"Die aktuell ausgew\xE4hlte Person entspricht nicht dem aktiven Filter",setRootAction:"Diagramm f\xFCr diese Person anzeigen",noPeople:"Keine Personen zum Anzeigen.",noMatches:"Keine Personen entsprechen dem Filter.",loading:"Personen werden geladen\u2026",loadError:"Personen konnten nicht aus dieser Datenquelle geladen werden.",partialNotice:"Es werden nur geladene Profile angezeigt (unvollst\xE4ndiger Datensatz).",dismissNotice:"Schlie\xDFen",sortAscTitle:e=>`Nach ${e} sortieren (aufsteigend)`,sortDescTitle:e=>`Nach ${e} sortieren (absteigend)`,sectionColumns:"Spalten",sectionAppearance:"Darstellung",fieldColorBySex:"Nach Geschlecht einf\xE4rben",printSubtitle:(e,t,o)=>o?`${e} von ${t} Personen f\xFCr \u201E${o}\u201C`:t===1?"1 Person":`${t} Personen`};var ct={title:"Person List",searchPlaceholder:"Filter by name, date, or place\u2026",searchAriaLabel:"Filter people by name, date, or place",clearSearch:"Clear filter",matchCount:(e,t)=>`${e} of ${t}`,totalCount:e=>e===1?"1 person":`${e} people`,colLastName:"Last name",colFirstName:"First name",colBirthDate:"Birth date",colBirthPlace:"Birth place",colDeathDate:"Death date",colDeathPlace:"Death place",colNameFallback:"Name",colActions:"Actions",unnamedPerson:"N.N.",currentRootBadge:"Root",currentRootTitle:"Current root person in the chart",outsideFilterBadge:"Not in filter",outsideFilterTitle:"Currently selected person does not match the active filter",setRootAction:"Show chart for this person",noPeople:"No people to display.",noMatches:"No people match your filter.",loading:"Loading people\u2026",loadError:"Could not load people from this data source.",partialNotice:"Showing loaded profiles only (partial dataset).",dismissNotice:"Dismiss",sortAscTitle:e=>`Sort by ${e} (ascending)`,sortDescTitle:e=>`Sort by ${e} (descending)`,sectionColumns:"Columns",sectionAppearance:"Appearance",fieldColorBySex:"Color-code by sex",printSubtitle:(e,t,o)=>o?`Showing ${e} of ${t} people matching \u201C${o}\u201D`:`${t} ${t===1?"person":"people"}`};var dt={title:"Lista de personas",searchPlaceholder:"Filtrar por nombre, fecha o lugar\u2026",searchAriaLabel:"Filtrar personas por nombre, fecha o lugar",clearSearch:"Borrar filtro",matchCount:(e,t)=>`${e} de ${t}`,totalCount:e=>e===1?"1 persona":`${e} personas`,colLastName:"Apellido",colFirstName:"Nombre",colBirthDate:"Fecha nac.",colBirthPlace:"Lugar nac.",colDeathDate:"Fecha def.",colDeathPlace:"Lugar def.",colNameFallback:"Nombre",colActions:"Acciones",unnamedPerson:"N.N.",currentRootBadge:"Ra\xEDz",currentRootTitle:"Persona ra\xEDz actual en el gr\xE1fico",outsideFilterBadge:"Fuera del filtro",outsideFilterTitle:"La persona seleccionada actualmente no coincide con el filtro activo",setRootAction:"Mostrar gr\xE1fico para esta persona",noPeople:"No hay personas para mostrar.",noMatches:"Ninguna persona coincide con el filtro.",loading:"Cargando personas\u2026",loadError:"No se pudieron cargar las personas desde esta fuente de datos.",partialNotice:"Mostrando solo los perfiles cargados (conjunto de datos parcial).",dismissNotice:"Descartar",sortAscTitle:e=>`Ordenar por ${e} (ascendente)`,sortDescTitle:e=>`Ordenar por ${e} (descendente)`,sectionColumns:"Columnas",sectionAppearance:"Apariencia",fieldColorBySex:"Colorear por sexo",printSubtitle:(e,t,o)=>o?`Mostrando ${e} de ${t} personas que coinciden con \xAB${o}\xBB`:t===1?"1 persona":`${t} personas`};var ut={title:"Henkil\xF6luettelo",searchPlaceholder:"Suodata nimen, p\xE4iv\xE4m\xE4\xE4r\xE4n tai paikan mukaan\u2026",searchAriaLabel:"Suodata henkil\xF6it\xE4 nimen, p\xE4iv\xE4m\xE4\xE4r\xE4n tai paikan mukaan",clearSearch:"Tyhjenn\xE4 suodatin",matchCount:(e,t)=>`${e} / ${t}`,totalCount:e=>e===1?"1 henkil\xF6":`${e} henkil\xF6\xE4`,colLastName:"Sukunimi",colFirstName:"Etunimi",colBirthDate:"Syntym\xE4aika",colBirthPlace:"Syntym\xE4paikka",colDeathDate:"Kuolinaika",colDeathPlace:"Kuolinpaikka",colNameFallback:"Nimi",colActions:"Toiminnot",unnamedPerson:"N.N.",currentRootBadge:"P\xE4\xE4henkil\xF6",currentRootTitle:"Kaavion nykyinen p\xE4\xE4henkil\xF6",outsideFilterBadge:"Ei suodattimessa",outsideFilterTitle:"Valittu henkil\xF6 ei vastaa aktiivista suodatinta",setRootAction:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle",noPeople:"Ei n\xE4ytett\xE4vi\xE4 henkil\xF6it\xE4.",noMatches:"Yksik\xE4\xE4n henkil\xF6 ei vastaa suodatinta.",loading:"Ladataan henkil\xF6it\xE4\u2026",loadError:"Henkil\xF6it\xE4 ei voitu ladata t\xE4st\xE4 tietol\xE4hteest\xE4.",partialNotice:"N\xE4ytet\xE4\xE4n vain ladatut profiilit (osittainen aineisto).",dismissNotice:"Sulje",sortAscTitle:e=>`Lajittele sarakkeen ${e} mukaan (nouseva)`,sortDescTitle:e=>`Lajittele sarakkeen ${e} mukaan (laskeva)`,sectionColumns:"Sarakkeet",sectionAppearance:"Ulkoasu",fieldColorBySex:"V\xE4rikoodaa sukupuolen mukaan",printSubtitle:(e,t,o)=>o?`N\xE4ytet\xE4\xE4n ${e} / ${t} henkil\xF6\xE4 haulla \u201D${o}\u201D`:t===1?"1 henkil\xF6":`${t} henkil\xF6\xE4`};var pt={title:"Liste des personnes",searchPlaceholder:"Filtrer par nom, date ou lieu\u2026",searchAriaLabel:"Filtrer les personnes par nom, date ou lieu",clearSearch:"Effacer le filtre",matchCount:(e,t)=>`${e} sur ${t}`,totalCount:e=>e<=1?`${e} personne`:`${e} personnes`,colLastName:"Nom",colFirstName:"Pr\xE9nom",colBirthDate:"Date de naiss.",colBirthPlace:"Lieu de naiss.",colDeathDate:"Date de d\xE9c\xE8s",colDeathPlace:"Lieu de d\xE9c\xE8s",colNameFallback:"Nom",colActions:"Actions",unnamedPerson:"N.N.",currentRootBadge:"Racine",currentRootTitle:"Personne racine actuelle dans le graphique",outsideFilterBadge:"Hors filtre",outsideFilterTitle:"La personne actuellement s\xE9lectionn\xE9e ne correspond pas au filtre actif",setRootAction:"Afficher le graphique pour cette personne",noPeople:"Aucune personne \xE0 afficher.",noMatches:"Aucune personne ne correspond au filtre.",loading:"Chargement des personnes\u2026",loadError:"Impossible de charger les personnes depuis cette source de donn\xE9es.",partialNotice:"Affichage des profils charg\xE9s uniquement (jeu de donn\xE9es partiel).",dismissNotice:"Fermer",sortAscTitle:e=>`Trier par ${e} (croissant)`,sortDescTitle:e=>`Trier par ${e} (d\xE9croissant)`,sectionColumns:"Colonnes",sectionAppearance:"Apparence",fieldColorBySex:"Colorer par sexe",printSubtitle:(e,t,o)=>o?`${e} sur ${t} personnes correspondant \xE0 \xAB ${o} \xBB`:t<=1?`${t} personne`:`${t} personnes`};var ft={title:"Szem\xE9lyek list\xE1ja",searchPlaceholder:"Sz\u0171r\xE9s n\xE9v, d\xE1tum vagy hely szerint\u2026",searchAriaLabel:"Szem\xE9lyek sz\u0171r\xE9se n\xE9v, d\xE1tum vagy hely szerint",clearSearch:"Sz\u0171r\u0151 t\xF6rl\xE9se",matchCount:(e,t)=>`${e} / ${t}`,totalCount:e=>`${e} szem\xE9ly`,colLastName:"Vezet\xE9kn\xE9v",colFirstName:"Keresztn\xE9v",colBirthDate:"Sz\xFClet\xE9si d\xE1tum",colBirthPlace:"Sz\xFClet\xE9si hely",colDeathDate:"Hal\xE1loz\xE1si d\xE1tum",colDeathPlace:"Hal\xE1loz\xE1si hely",colNameFallback:"N\xE9v",colActions:"M\u0171veletek",unnamedPerson:"N.N.",currentRootBadge:"Gy\xF6k\xE9r",currentRootTitle:"A diagram aktu\xE1lis kiindul\xF3 szem\xE9lye",outsideFilterBadge:"Sz\u0171r\u0151n k\xEDv\xFCl",outsideFilterTitle:"A jelenleg kijel\xF6lt szem\xE9ly nem felel meg az akt\xEDv sz\u0171r\u0151nek",setRootAction:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez",noPeople:"Nincs megjelen\xEDthet\u0151 szem\xE9ly.",noMatches:"Egyetlen szem\xE9ly sem felel meg a sz\u0171r\u0151nek.",loading:"Szem\xE9lyek bet\xF6lt\xE9se\u2026",loadError:"Nem siker\xFClt bet\xF6lteni a szem\xE9lyeket ebb\u0151l az adatforr\xE1sb\xF3l.",partialNotice:"Csak a bet\xF6lt\xF6tt profilok l\xE1that\xF3k (r\xE9szleges adatk\xE9szlet).",dismissNotice:"Elvet\xE9s",sortAscTitle:e=>`Rendez\xE9s: ${e} (n\xF6vekv\u0151)`,sortDescTitle:e=>`Rendez\xE9s: ${e} (cs\xF6kken\u0151)`,sectionColumns:"Oszlopok",sectionAppearance:"Megjelen\xE9s",fieldColorBySex:"Sz\xEDnez\xE9s nem szerint",printSubtitle:(e,t,o)=>o?`${e} / ${t} szem\xE9ly a(z) \u201E${o}\u201D sz\u0171r\u0151re`:`${t} szem\xE9ly`};var mt={title:"Elenco persone",searchPlaceholder:"Filtra per nome, data o luogo\u2026",searchAriaLabel:"Filtra persone per nome, data o luogo",clearSearch:"Cancella filtro",matchCount:(e,t)=>`${e} di ${t}`,totalCount:e=>e===1?"1 persona":`${e} persone`,colLastName:"Cognome",colFirstName:"Nome",colBirthDate:"Data di nascita",colBirthPlace:"Luogo di nascita",colDeathDate:"Data di morte",colDeathPlace:"Luogo di morte",colNameFallback:"Nome",colActions:"Azioni",unnamedPerson:"N.N.",currentRootBadge:"Radice",currentRootTitle:"Persona radice attuale nel grafico",outsideFilterBadge:"Fuori dal filtro",outsideFilterTitle:"La persona selezionata non corrisponde al filtro attivo",setRootAction:"Mostra il grafico per questa persona",noPeople:"Nessuna persona da mostrare.",noMatches:"Nessuna persona corrisponde al filtro.",loading:"Caricamento persone\u2026",loadError:"Impossibile caricare le persone da questa origine dati.",partialNotice:"Visualizzati solo i profili caricati (set di dati parziale).",dismissNotice:"Chiudi",sortAscTitle:e=>`Ordina per ${e} (crescente)`,sortDescTitle:e=>`Ordina per ${e} (decrescente)`,sectionColumns:"Colonne",sectionAppearance:"Aspetto",fieldColorBySex:"Colora per sesso",printSubtitle:(e,t,o)=>o?`${e} di ${t} persone corrispondenti a \xAB${o}\xBB`:t===1?"1 persona":`${t} persone`};var ht={title:"Personenlijst",searchPlaceholder:"Filter op naam, datum of plaats\u2026",searchAriaLabel:"Filter personen op naam, datum of plaats",clearSearch:"Filter wissen",matchCount:(e,t)=>`${e} van ${t}`,totalCount:e=>e===1?"1 persoon":`${e} personen`,colLastName:"Achternaam",colFirstName:"Voornaam",colBirthDate:"Geboortedatum",colBirthPlace:"Geboorteplaats",colDeathDate:"Overlijdensdatum",colDeathPlace:"Overlijdensplaats",colNameFallback:"Naam",colActions:"Acties",unnamedPerson:"N.N.",currentRootBadge:"Start",currentRootTitle:"Huidige startpersoon in de grafiek",outsideFilterBadge:"Buiten filter",outsideFilterTitle:"De geselecteerde persoon voldoet niet aan het actieve filter",setRootAction:"Grafiek voor deze persoon tonen",noPeople:"Geen personen om weer te geven.",noMatches:"Geen personen komen overeen met het filter.",loading:"Personen laden\u2026",loadError:"Kan geen personen laden uit deze gegevensbron.",partialNotice:"Alleen geladen profielen worden weergegeven (gedeeltelijke dataset).",dismissNotice:"Sluiten",sortAscTitle:e=>`Sorteren op ${e} (oplopend)`,sortDescTitle:e=>`Sorteren op ${e} (aflopend)`,sectionColumns:"Kolommen",sectionAppearance:"Weergave",fieldColorBySex:"Kleurcoderen op geslacht",printSubtitle:(e,t,o)=>o?`${e} van ${t} personen voor \u201C${o}\u201D`:t===1?"1 persoon":`${t} personen`};var bt={title:"Lista os\xF3b",searchPlaceholder:"Filtruj po nazwisku, imieniu, dacie lub miejscu\u2026",searchAriaLabel:"Filtruj osoby po nazwisku, imieniu, dacie lub miejscu",clearSearch:"Wyczy\u015B\u0107 filtr",matchCount:(e,t)=>`${e} z ${t}`,totalCount:e=>{if(e===1)return"1 osoba";let t=e%10,o=e%100;return t>=2&&t<=4&&(o<12||o>14)?`${e} osoby`:`${e} os\xF3b`},colLastName:"Nazwisko",colFirstName:"Imi\u0119",colBirthDate:"Data ur.",colBirthPlace:"Miejsce ur.",colDeathDate:"Data \u015Bmierci",colDeathPlace:"Miejsce \u015Bmierci",colNameFallback:"Osoba",colActions:"Akcje",unnamedPerson:"N.N.",currentRootBadge:"G\u0142\xF3wna",currentRootTitle:"Aktualna osoba g\u0142\xF3wna na wykresie",outsideFilterBadge:"Poza filtrem",outsideFilterTitle:"Aktualnie wybrana osoba nie pasuje do aktywnego filtra",setRootAction:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",noPeople:"Brak os\xF3b do wy\u015Bwietlenia.",noMatches:"Brak os\xF3b pasuj\u0105cych do filtra.",loading:"Wczytywanie os\xF3b\u2026",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 listy os\xF3b z tego \u017Ar\xF3d\u0142a danych.",partialNotice:"Pokazano tylko wczytane profile (cz\u0119\u015Bciowy zestaw danych).",dismissNotice:"Zamknij",sortAscTitle:e=>`Sortuj wed\u0142ug: ${e} (rosn\u0105co)`,sortDescTitle:e=>`Sortuj wed\u0142ug: ${e} (malej\u0105co)`,sectionColumns:"Kolumny",sectionAppearance:"Wygl\u0105d",fieldColorBySex:"Koloruj wed\u0142ug p\u0142ci",printSubtitle:(e,t,o)=>o?`Pokazano ${e} z ${t} os\xF3b dla filtra \u201E${o}\u201D`:`Liczba os\xF3b: ${t}`};var gt={title:"Lista de pessoas",searchPlaceholder:"Filtrar por nome, data ou local\u2026",searchAriaLabel:"Filtrar pessoas por nome, data ou local",clearSearch:"Limpar filtro",matchCount:(e,t)=>`${e} de ${t}`,totalCount:e=>e===1?"1 pessoa":`${e} pessoas`,colLastName:"Sobrenome",colFirstName:"Nome",colBirthDate:"Data nasc.",colBirthPlace:"Local nasc.",colDeathDate:"Data falec.",colDeathPlace:"Local falec.",colNameFallback:"Nome",colActions:"A\xE7\xF5es",unnamedPerson:"N.N.",currentRootBadge:"Raiz",currentRootTitle:"Pessoa raiz atual no gr\xE1fico",outsideFilterBadge:"Fora do filtro",outsideFilterTitle:"A pessoa selecionada atualmente n\xE3o corresponde ao filtro ativo",setRootAction:"Mostrar gr\xE1fico para esta pessoa",noPeople:"Nenhuma pessoa para exibir.",noMatches:"Nenhuma pessoa corresponde ao filtro.",loading:"Carregando pessoas\u2026",loadError:"N\xE3o foi poss\xEDvel carregar as pessoas desta fonte de dados.",partialNotice:"Exibindo apenas os perfis carregados (conjunto de dados parcial).",dismissNotice:"Dispensar",sortAscTitle:e=>`Ordenar por ${e} (crescente)`,sortDescTitle:e=>`Ordenar por ${e} (decrescente)`,sectionColumns:"Colunas",sectionAppearance:"Apar\xEAncia",fieldColorBySex:"Colorir por sexo",printSubtitle:(e,t,o)=>o?`Exibindo ${e} de ${t} pessoas correspondentes a \u201C${o}\u201D`:t===1?"1 pessoa":`${t} pessoas`};function xt(e){let t=e%10,o=e%100;return t>=2&&t<=4&&(o<12||o>14)?`${e} \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430`:`${e} \u0447\u0435\u043B\u043E\u0432\u0435\u043A`}var yt={title:"\u0421\u043F\u0438\u0441\u043E\u043A \u043B\u044E\u0434\u0435\u0439",searchPlaceholder:"\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u0438\u043C\u0435\u043D\u0438, \u0434\u0430\u0442\u0435 \u0438\u043B\u0438 \u043C\u0435\u0441\u0442\u0443\u2026",searchAriaLabel:"\u0424\u0438\u043B\u044C\u0442\u0440\u043E\u0432\u0430\u0442\u044C \u043B\u044E\u0434\u0435\u0439 \u043F\u043E \u0438\u043C\u0435\u043D\u0438, \u0434\u0430\u0442\u0435 \u0438\u043B\u0438 \u043C\u0435\u0441\u0442\u0443",clearSearch:"\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440",matchCount:(e,t)=>`${e} \u0438\u0437 ${t}`,totalCount:xt,colLastName:"\u0424\u0430\u043C\u0438\u043B\u0438\u044F",colFirstName:"\u0418\u043C\u044F",colBirthDate:"\u0414\u0430\u0442\u0430 \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u044F",colBirthPlace:"\u041C\u0435\u0441\u0442\u043E \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u044F",colDeathDate:"\u0414\u0430\u0442\u0430 \u0441\u043C\u0435\u0440\u0442\u0438",colDeathPlace:"\u041C\u0435\u0441\u0442\u043E \u0441\u043C\u0435\u0440\u0442\u0438",colNameFallback:"\u0418\u043C\u044F",colActions:"\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u044F",unnamedPerson:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E",currentRootBadge:"\u0413\u043B\u0430\u0432\u043D\u044B\u0439",currentRootTitle:"\u0422\u0435\u043A\u0443\u0449\u0438\u0439 \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u0439 \u0447\u0435\u043B\u043E\u0432\u0435\u043A \u043D\u0430 \u0441\u0445\u0435\u043C\u0435",outsideFilterBadge:"\u0412\u043D\u0435 \u0444\u0438\u043B\u044C\u0442\u0440\u0430",outsideFilterTitle:"\u0412\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0439 \u0447\u0435\u043B\u043E\u0432\u0435\u043A \u043D\u0435 \u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u043C\u0443 \u0444\u0438\u043B\u044C\u0442\u0440\u0443",setRootAction:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0441\u0445\u0435\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430",noPeople:"\u041D\u0435\u0442 \u043B\u044E\u0434\u0435\u0439 \u0434\u043B\u044F \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F.",noMatches:"\u041D\u0438\u043A\u0442\u043E \u043D\u0435 \u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0444\u0438\u043B\u044C\u0442\u0440\u0443.",loading:"\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u043B\u044E\u0434\u0435\u0439\u2026",loadError:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043B\u044E\u0434\u0435\u0439 \u0438\u0437 \u044D\u0442\u043E\u0433\u043E \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0430 \u0434\u0430\u043D\u043D\u044B\u0445.",partialNotice:"\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u044B \u0442\u043E\u043B\u044C\u043A\u043E \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043D\u044B\u0435 \u043F\u0440\u043E\u0444\u0438\u043B\u0438 (\u0447\u0430\u0441\u0442\u0438\u0447\u043D\u044B\u0439 \u043D\u0430\u0431\u043E\u0440 \u0434\u0430\u043D\u043D\u044B\u0445).",dismissNotice:"\u0421\u043A\u0440\u044B\u0442\u044C",sortAscTitle:e=>`\u0421\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u043E: ${e} (\u043F\u043E \u0432\u043E\u0437\u0440\u0430\u0441\u0442\u0430\u043D\u0438\u044E)`,sortDescTitle:e=>`\u0421\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u043E: ${e} (\u043F\u043E \u0443\u0431\u044B\u0432\u0430\u043D\u0438\u044E)`,sectionColumns:"\u0421\u0442\u043E\u043B\u0431\u0446\u044B",sectionAppearance:"\u041E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u0438\u0435",fieldColorBySex:"\u0412\u044B\u0434\u0435\u043B\u044F\u0442\u044C \u0446\u0432\u0435\u0442\u043E\u043C \u043F\u043E \u043F\u043E\u043B\u0443",printSubtitle:(e,t,o)=>o?`\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u043E ${e} \u0438\u0437 ${t} \u0434\u043B\u044F \u0437\u0430\u043F\u0440\u043E\u0441\u0430 \xAB${o}\xBB`:xt(t)};var wt={title:"Personlista",searchPlaceholder:"Filtrera efter namn, datum eller plats\u2026",searchAriaLabel:"Filtrera personer efter namn, datum eller plats",clearSearch:"Rensa filter",matchCount:(e,t)=>`${e} av ${t}`,totalCount:e=>e===1?"1 person":`${e} personer`,colLastName:"Efternamn",colFirstName:"F\xF6rnamn",colBirthDate:"F\xF6delsedatum",colBirthPlace:"F\xF6delseplats",colDeathDate:"D\xF6dsdatum",colDeathPlace:"D\xF6dsplats",colNameFallback:"Namn",colActions:"\xC5tg\xE4rder",unnamedPerson:"N.N.",currentRootBadge:"Start",currentRootTitle:"Nuvarande startperson i diagrammet",outsideFilterBadge:"Utanf\xF6r filter",outsideFilterTitle:"Den valda personen matchar inte det aktiva filtret",setRootAction:"Visa diagram f\xF6r denna person",noPeople:"Inga personer att visa.",noMatches:"Inga personer matchar filtret.",loading:"L\xE4ser in personer\u2026",loadError:"Kunde inte l\xE4sa in personer fr\xE5n denna datak\xE4lla.",partialNotice:"Visar endast inl\xE4sta profiler (partiell datam\xE4ngd).",dismissNotice:"St\xE4ng",sortAscTitle:e=>`Sortera efter ${e} (stigande)`,sortDescTitle:e=>`Sortera efter ${e} (fallande)`,sectionColumns:"Kolumner",sectionAppearance:"Utseende",fieldColorBySex:"F\xE4rgkoda efter k\xF6n",printSubtitle:(e,t,o)=>o?`Visar ${e} av ${t} personer som matchar \u201D${o}\u201D`:t===1?"1 person":`${t} personer`};function kt(e){let t=e%10,o=e%100;return t===1&&o!==11?`${e} \u043E\u0441\u043E\u0431\u0430`:t>=2&&t<=4&&(o<12||o>14)?`${e} \u043E\u0441\u043E\u0431\u0438`:`${e} \u043E\u0441\u0456\u0431`}var vt={title:"\u0421\u043F\u0438\u0441\u043E\u043A \u043E\u0441\u0456\u0431",searchPlaceholder:"\u0424\u0456\u043B\u044C\u0442\u0440 \u0437\u0430 \u0456\u043C\u0435\u043D\u0435\u043C, \u0434\u0430\u0442\u043E\u044E \u0430\u0431\u043E \u043C\u0456\u0441\u0446\u0435\u043C\u2026",searchAriaLabel:"\u0424\u0456\u043B\u044C\u0442\u0440\u0443\u0432\u0430\u0442\u0438 \u043E\u0441\u0456\u0431 \u0437\u0430 \u0456\u043C\u0435\u043D\u0435\u043C, \u0434\u0430\u0442\u043E\u044E \u0430\u0431\u043E \u043C\u0456\u0441\u0446\u0435\u043C",clearSearch:"\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u0438 \u0444\u0456\u043B\u044C\u0442\u0440",matchCount:(e,t)=>`${e} \u0437 ${t}`,totalCount:kt,colLastName:"\u041F\u0440\u0456\u0437\u0432\u0438\u0449\u0435",colFirstName:"\u0406\u043C\u2019\u044F",colBirthDate:"\u0414\u0430\u0442\u0430 \u043D\u0430\u0440.",colBirthPlace:"\u041C\u0456\u0441\u0446\u0435 \u043D\u0430\u0440.",colDeathDate:"\u0414\u0430\u0442\u0430 \u0441\u043C\u0435\u0440\u0442\u0456",colDeathPlace:"\u041C\u0456\u0441\u0446\u0435 \u0441\u043C\u0435\u0440\u0442\u0456",colNameFallback:"\u041E\u0441\u043E\u0431\u0430",colActions:"\u0414\u0456\u0457",unnamedPerson:"\u041D.\u041D.",currentRootBadge:"\u0413\u043E\u043B\u043E\u0432\u043D\u0430",currentRootTitle:"\u041F\u043E\u0442\u043E\u0447\u043D\u0430 \u0433\u043E\u043B\u043E\u0432\u043D\u0430 \u043E\u0441\u043E\u0431\u0430 \u043D\u0430 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0456",outsideFilterBadge:"\u041F\u043E\u0437\u0430 \u0444\u0456\u043B\u044C\u0442\u0440\u043E\u043C",outsideFilterTitle:"\u041F\u043E\u0442\u043E\u0447\u043D\u043E \u0432\u0438\u0431\u0440\u0430\u043D\u0430 \u043E\u0441\u043E\u0431\u0430 \u043D\u0435 \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u0430\u0454 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u043C\u0443 \u0444\u0456\u043B\u044C\u0442\u0440\u0443",setRootAction:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438",noPeople:"\u041D\u0435\u043C\u0430\u0454 \u043E\u0441\u0456\u0431 \u0434\u043B\u044F \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u043D\u044F.",noMatches:"\u0416\u043E\u0434\u043D\u0430 \u043E\u0441\u043E\u0431\u0430 \u043D\u0435 \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u0430\u0454 \u0444\u0456\u043B\u044C\u0442\u0440\u0443.",loading:"\u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F \u043E\u0441\u0456\u0431\u2026",loadError:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u043E\u0441\u0456\u0431 \u0456\u0437 \u0446\u044C\u043E\u0433\u043E \u0434\u0436\u0435\u0440\u0435\u043B\u0430 \u0434\u0430\u043D\u0438\u0445.",partialNotice:"\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u043E \u043B\u0438\u0448\u0435 \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u0456 \u043F\u0440\u043E\u0444\u0456\u043B\u0456 (\u0447\u0430\u0441\u0442\u043A\u043E\u0432\u0438\u0439 \u043D\u0430\u0431\u0456\u0440 \u0434\u0430\u043D\u0438\u0445).",dismissNotice:"\u0417\u0430\u043A\u0440\u0438\u0442\u0438",sortAscTitle:e=>`\u0421\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u0437\u0430: ${e} (\u0437\u0430 \u0437\u0440\u043E\u0441\u0442\u0430\u043D\u043D\u044F\u043C)`,sortDescTitle:e=>`\u0421\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u0437\u0430: ${e} (\u0437\u0430 \u0441\u043F\u0430\u0434\u0430\u043D\u043D\u044F\u043C)`,sectionColumns:"\u0421\u0442\u043E\u0432\u043F\u0446\u0456",sectionAppearance:"\u0412\u0438\u0433\u043B\u044F\u0434",fieldColorBySex:"\u041F\u043E\u0437\u043D\u0430\u0447\u0430\u0442\u0438 \u043A\u043E\u043B\u044C\u043E\u0440\u043E\u043C \u0437\u0430 \u0441\u0442\u0430\u0442\u0442\u044E",printSubtitle:(e,t,o)=>o?`\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u043E ${e} \u0437 ${t} \u043E\u0441\u0456\u0431 \u0434\u043B\u044F \u0444\u0456\u043B\u044C\u0442\u0440\u0430 \xAB${o}\xBB`:kt(t)};var St={bg:it,cs:st,de:lt,en:ct,es:dt,fi:ut,fr:pt,hu:ft,it:mt,nl:ht,pl:bt,pt:gt,ru:yt,sv:wt,uk:vt};function Vt(e){let t=e?.trim().split(/[-_.@]/)[0]?.toLowerCase();return t&&Object.prototype.hasOwnProperty.call(St,t)?t:"en"}function K(e){return St[Vt(e)]}var pe={showLastName:!0,showFirstName:!0,showBirthDate:!0,showBirthPlace:!0,showDeathDate:!0,showDeathPlace:!1,colorBySex:!0};function Re(e){let t=K(e);return{sections:[{id:"columns",title:t.sectionColumns,fields:[{key:"showBirthPlace",type:"boolean",label:t.colBirthPlace,default:!0},{key:"showDeathPlace",type:"boolean",label:t.colDeathPlace,default:!1},{key:"showBirthDate",type:"boolean",label:t.colBirthDate,default:!0},{key:"showDeathDate",type:"boolean",label:t.colDeathDate,default:!0},{key:"showLastName",type:"boolean",label:t.colLastName,default:!0},{key:"showFirstName",type:"boolean",label:t.colFirstName,default:!0}]},{id:"appearance",title:t.sectionAppearance,fields:[{key:"colorBySex",type:"boolean",label:t.fieldColorBySex,default:!0}]}]}}function Fe(e){return e==="firstName"||e==="birthDate"||e==="lastName"?e:"lastName"}function Pt(e){return e==="desc"?"desc":"asc"}function re(e,t){return{sortBy:t?.sortBy??"lastName",sortDirection:t?.sortDirection??"asc",columns:{lastName:!!(e.showLastName??!0),firstName:!!(e.showFirstName??!0),birthDate:!!(e.showBirthDate??!0),birthPlace:!!(e.showBirthPlace??!0),deathDate:!!(e.showDeathDate??!0),deathPlace:!!(e.showDeathPlace??!1)},colorBySex:!!(e.colorBySex??!0)}}var Nt=`:root {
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
`;function Jt(){let e=null,t=null,o="en",n="light",r=!0,s=!1,i=!1,f=!1,m=0,u=!1,S="",L=null,g=null,v={...pe},$=null,F="",A=!1,q=Se(),J=Se(),M={individuals:[],families:[]},O=[],G=[],w={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},z=null,W=0,l=null,a=null,d=null,h=null,N=null,E=null,P=null,k=null,Y=null,_=null,U=null,j=null,se=null;function le(){e?.setPluginState({...$?{sortBy:$.sortBy,sortDirection:$.sortDirection}:{},searchQuery:F})}async function Ct(c,b){await q.run(async p=>{if(i=!1,r){try{let T=await c.getAll({signal:p.signal});if(!p.isCurrent()||u)return;ue(T,t)&&(s=!0),M=T.data,Z()}catch(T){if(ie(T)||!p.isCurrent()||u)return;i=!0,M={individuals:[],families:[]},Z()}return}if(!b){Z();return}let[x,D,R]=await Promise.allSettled([c.getAncestors({personId:b,generations:4},{signal:p.signal}),c.getDescendants({personId:b,generations:3},{signal:p.signal}),c.getPeople({ids:[b],depth:2,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:p.signal})]);if(!p.isCurrent()||u)return;let y=[x,D,R],H=[],B=!0;for(let T of y)T.status==="fulfilled"?(B=!1,ue(T.value,t)&&(s=!0),H.push(T.value.data)):ie(T.reason)&&(B=!1);for(let T of H)M=ve(M,T);B&&M.individuals.length===0&&(i=!0),Z()})}async function Lt(c,b){u||r||!b||M.individuals.some(p=>p.id===b)||await J.run(async p=>{try{let x=await c.getPeople({ids:[b],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:p.signal});if(!p.isCurrent()||u||g!==b)return;let D=O.length===0;ue(x,t)&&(s=!0),M=ve(M,x.data),Z(),D&&O.length>0&&(i=!1,ye())}catch(x){if(ie(x))return}})}function Z(){O=Je(M,K(o),o),Te()}function Te(){let c=re(v,$);G=We(O,c.sortBy,c.sortDirection,o)}function fe(){u||(je(n),ke(Nt,"person-list-oaks-style"))}function me(){if(u||a)return;let c=document.getElementById("app")??document.body;a=document.createElement("div"),a.className="pl-root";let b=document.createElement("div");b.className="pl-search-bar";let p=document.createElement("div");p.className="pl-search-field",p.innerHTML='<svg class="pl-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',d=document.createElement("input"),d.type="text",d.className="pl-search-input",d.autocomplete="off",d.spellcheck=!1,h=document.createElement("button"),h.type="button",h.className="pl-search-clear",h.textContent="\xD7",p.appendChild(d),p.appendChild(h),N=document.createElement("span"),N.className="pl-count",b.appendChild(p),b.appendChild(N),E=document.createElement("div"),E.className="pl-notice",E.setAttribute("role","status"),P=document.createElement("div"),P.className="pl-table-wrap",k=document.createElement("table"),k.className="pl-table",k.tabIndex=0,k.setAttribute("role","grid"),Y=document.createElement("colgroup"),_=document.createElement("thead"),U=document.createElement("tbody"),j=document.createElement("tfoot"),k.appendChild(Y),k.appendChild(_),k.appendChild(U),k.appendChild(j),P.appendChild(k),a.appendChild(b),a.appendChild(E),a.appendChild(P),c.replaceChildren(a);let x=()=>{u||l!==null||(l=requestAnimationFrame(()=>{l=null,u||ce(!1)}))};P.addEventListener("scroll",x,{passive:!0}),typeof ResizeObserver<"u"&&(se=new ResizeObserver(x),se.observe(P)),d.addEventListener("input",()=>{F=d?.value??"",le(),X(!0,"auto")}),d.addEventListener("keydown",y=>{y.key==="Escape"&&F?(y.preventDefault(),F="",d&&(d.value=""),le(),X(!0,"auto")):y.key==="ArrowDown"?(y.preventDefault(),Q(1)):y.key==="ArrowUp"?(y.preventDefault(),Q(-1)):y.key==="Enter"&&g&&(y.preventDefault(),e?.setRootPerson(g))}),h.addEventListener("click",()=>{F="",d&&(d.value="",d.focus()),le(),X(!0,"auto")}),_.addEventListener("click",y=>{let H=y.target?.closest("[data-sort-field]");if(!H)return;let B=Fe(H.dataset.sortField),T=re(v,$),ne=T.sortBy===B&&T.sortDirection==="asc"?"desc":"asc";$={sortBy:B,sortDirection:ne},le(),Te();let $t=document.activeElement===H;de(!0,"auto"),$t&&k?.focus({preventScroll:!0})});let D=y=>{let H=y.target?.closest("[data-root-person-id]");if(H?.dataset.rootPersonId){y.stopPropagation();let ne=H.dataset.rootPersonId;be(ne),e?.selectPerson(ne),e?.setRootPerson(ne);return}let T=y.target?.closest("tr[data-person-id]")?.dataset.personId;T&&(be(T),e?.selectPerson(T))},R=y=>{if(y.target?.closest("[data-root-person-id]"))return;let B=y.target?.closest("tr[data-person-id]")?.dataset.personId;B&&(window.getSelection()?.removeAllRanges(),be(B),e?.setRootPerson(B))};U.addEventListener("click",D),U.addEventListener("dblclick",R),j.addEventListener("click",D),j.addEventListener("dblclick",R),P.addEventListener("keydown",y=>{let H=y.target,B=!!H?.closest("button, input, a, select, textarea");y.key==="ArrowDown"?(y.preventDefault(),Q(1)):y.key==="ArrowUp"?(y.preventDefault(),Q(-1)):y.key==="Home"&&!B?(y.preventDefault(),xe(0)):y.key==="End"&&!B?(y.preventDefault(),xe(ge().length-1)):y.key==="PageDown"&&!B?(y.preventDefault(),Q(Me())):y.key==="PageUp"&&!B?(y.preventDefault(),Q(-Me())):y.key==="Enter"&&g&&!B?(y.preventDefault(),e?.setRootPerson(g)):y.key==="/"&&d&&!H?.closest("input, textarea")&&(y.preventDefault(),d.focus(),d.select())})}function he(){if(!k)return;if(!g){k.removeAttribute("aria-activedescendant");return}let c=w.outsideFilterSelected?.id===g,b=!1;if(!c&&z){for(let p=z.startIndex;p<z.endIndex;p++)if(w.matched[p]?.id===g){b=!0;break}}c||b?k.setAttribute("aria-activedescendant",$e(g)):k.removeAttribute("aria-activedescendant")}function be(c){if(g=c,!U)return;!(w.outsideFilterSelected?.id===c)&&w.outsideFilterSelected&&(w={...w,outsideFilterSelected:null},j&&(j.innerHTML=""),k&&k.setAttribute("aria-rowcount",String(w.matched.length+1)));for(let p of U.querySelectorAll("tr.pl-selected"))p.dataset.personId!==c&&(p.classList.remove("pl-selected"),p.removeAttribute("aria-selected"));for(let p of U.querySelectorAll("tr[data-person-id]"))if(p.dataset.personId===c){p.classList.add("pl-selected"),p.setAttribute("aria-selected","true"),he();return}he()}function Be(c,b="auto"){if(!P)return;let p=w.outsideFilterSelected?I:0,x=Math.max(0,P.clientHeight-(_?_.offsetHeight:0)-p),D=Math.max(0,w.matched.length*I-x);if(P.scrollTop>D&&(P.scrollTop=D),c){let R=et({display:w,selectedPersonId:g,currentScrollTop:P.scrollTop,viewportHeight:P.clientHeight,headerHeight:_?_.offsetHeight:0,footerHeight:p});if(R!==null){let y=Math.min(R,D);tt(P.scrollTop,y,b)==="smooth"&&typeof P.scrollTo=="function"?P.scrollTo({top:y,behavior:"smooth"}):P.scrollTop=y}}}function ge(){let c=[...w.matched];return w.outsideFilterSelected&&c.push(w.outsideFilterSelected),c}function Me(){if(!P)return 10;let c=w.outsideFilterSelected?I:0,b=Math.max(I,P.clientHeight-(_?_.offsetHeight:0)-c);return Math.max(1,Math.floor(b/I))}function xe(c){let b=ge();if(b.length===0)return;let p=Math.max(0,Math.min(b.length-1,c)),x=b[p];!x||x.id===g||(g=x.id,w.outsideFilterSelected&&x.id!==w.outsideFilterSelected.id&&(w={...w,outsideFilterSelected:null},k&&k.setAttribute("aria-rowcount",String(w.matched.length+1))),e?.selectPerson(x.id),Be(!0,"auto"),ce(!0))}function Q(c){let b=ge();if(b.length===0)return;let p=g?b.findIndex(D=>D.id===g):-1,x=p===-1?c>0?0:b.length-1:p+c;xe(x)}function ce(c){if(u||!U||!P)return;let b=re(v,$),p=K(o),x=document.activeElement,D=!!(c&&x&&j?.contains(x));c&&j&&(j.innerHTML=rt({display:w,options:b,rootPersonId:L,strings:p}));let R=Qe({totalRows:w.matched.length,scrollTop:P.scrollTop,viewportHeight:P.clientHeight,headerHeight:_?_.offsetHeight:0,footerHeight:j?j.offsetHeight:0});if(!c&&z&&z.startIndex===R.startIndex&&z.endIndex===R.endIndex&&z.topSpacerPx===R.topSpacerPx&&z.bottomSpacerPx===R.bottomSpacerPx){D&&k?.focus({preventScroll:!0});return}let y=!!(x&&U.contains(x));z=R,U.innerHTML=nt({display:w,options:b,selectedPersonId:g,rootPersonId:L,strings:p,virtualRange:R,errorMessage:i?p.loadError:null}),(y||D)&&k?.focus({preventScroll:!0}),he()}function X(c,b="auto"){if(u)return;me();let p=K(o);h&&h.classList.toggle("visible",F.length>0);let x=w;if(w=Ge({sortedRows:G,query:F,selectedPersonId:g}),k){let R=w.matched.length+1+(w.outsideFilterSelected?1:0);k.setAttribute("aria-rowcount",String(R)),k.style.minWidth=w.matched.length===0?"100%":`${W}px`}N&&(N.textContent=w.hasFilter?p.matchCount(w.matched.length,w.totalCount):p.totalCount(w.totalCount));let D=x.matched.length!==w.matched.length||!!x.outsideFilterSelected!=!!w.outsideFilterSelected;D&&ce(!0),Be(c,b),ce(!D)}function ye(){let c=K(o);if(E){let b=s&&O.length>0&&!A;if(E.classList.toggle("visible",b),b){E.replaceChildren();let p=document.createElement("span");p.textContent=c.partialNotice;let x=document.createElement("button");x.type="button",x.className="pl-notice-close",x.textContent="\xD7",x.title=c.dismissNotice,x.setAttribute("aria-label",c.dismissNotice),x.addEventListener("click",()=>{A=!0,E?.classList.remove("visible")}),E.append(p,x)}else E.replaceChildren()}}function de(c,b="auto"){if(u)return;me(),fe();let p=K(o),x=re(v,$);if(a&&(a.dataset.colorBySex=String(x.colorBySex)),k&&k.setAttribute("aria-label",p.title),d&&(d.placeholder=p.searchPlaceholder,d.setAttribute("aria-label",p.searchAriaLabel),d.value!==F&&(d.value=F)),h&&(h.title=p.clearSearch,h.setAttribute("aria-label",p.clearSearch)),ye(),Y&&k){let{colGroupHtml:D,minWidthPx:R}=Ye(x.columns);Y.innerHTML=D,W=R,k.style.minWidth=`${R}px`}_&&(_.innerHTML=Ze(x,p)),X(c,b)}function ze(c,b,p){let x=++m;f=!0,fe(),me(),k?.setAttribute("aria-busy","true"),N&&(N.textContent=K(o).loading),Ct(c,b).then(()=>{x!==m||u||de(!0,p)}).catch(()=>{x!==m||u||(i=!0,N&&(N.textContent=K(o).loadError))}).finally(()=>{x!==m||u||(f=!1,k?.setAttribute("aria-busy","false"))})}return{async onInit(c,b){u=!1,e=b,t=c.sourceInfo??null,o=c.locale,n=c.theme,r=!!(c.sourceInfo?.isEager??!0),s=!r,i=!1,S=c.sourceInfo?.label??"",L=c.rootPersonId,g=c.selectedPersonId??c.rootPersonId,v=Pe(pe,c.settings),A=!1;let p=c.pluginState;return $=p&&(p.sortBy!==void 0||p.sortDirection!==void 0)?{sortBy:Fe(p.sortBy),sortDirection:Pt(p.sortDirection)}:null,F=typeof p?.searchQuery=="string"?p.searchQuery:"",ze(b,g??L,"auto"),{settingsSchema:Re(o),supportedExports:["print-html"]}},async onRootPersonChange(c,b){u||(L=c,g||(g=c),r?X(!0,"smooth"):ze(b,c,"smooth"))},async onSelectedPersonChange(c,b){if(u)return;let p=c===g;if(g=c,!r){J.cancel(),Lt(b,c).then(()=>{!u&&g===c&&X(!0,"smooth")}).catch(()=>{!u&&g===c&&(s=!0,ye())});return}p&&(U?.querySelector("tr.pl-selected")||j?.querySelector("tr.pl-selected"))||X(!0,"smooth")},onSettingsChange(c){u||(v=Pe(pe,c),de(!0,"auto"))},onLocaleChange(c,b){u||(o=c,b.setSettingsSchema(Re(o)),Z(),de(!1))},onThemeChange(c){u||(n=c,fe())},async onExport(c){if(c!=="print-html")throw new Error(`Unsupported export format: ${c}`);let b=re(v,$);if(f)throw new Error(K(o).loading);if(i)throw new Error(K(o).loadError);return{mimeType:"text/html",data:at({partial:s,display:w,options:b,strings:K(o),locale:o,treeLabel:S,query:F}),filename:"person-list.html"}},onDestroy(){u=!0,++m,f=!1,q.cancel(),J.cancel(),l!==null&&(cancelAnimationFrame(l),l=null),se?.disconnect(),se=null;let c=document.getElementById("app");c?c.replaceChildren():a?.remove(),document.getElementById("person-list-oaks-style")?.remove(),a=null,d=null,h=null,N=null,E=null,P=null,k=null,Y=null,_=null,U=null,j=null,e=null,t=null,i=!1,M={individuals:[],families:[]},O=[],G=[],w={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},z=null,W=0}}}Ke(Jt);})();
