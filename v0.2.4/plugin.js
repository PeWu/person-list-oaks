"use strict";(()=>{var j=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},he=new Map;function Be(e,t){let r=null,i=!1,n=0,o=null,l=new Map,s=new Map,b=new Set,m=null,p=(w,a)=>{!r||i||(a&&a.length>0?r.postMessage(w,a):r.postMessage(w))},x=w=>p(w),S=(w,a,f)=>{if(i||!r)return Promise.reject(new j({code:"CANCELLED",message:"Plugin session is not active"}));if(f?.aborted)return Promise.reject(new j({code:"CANCELLED",message:"Request aborted"}));let g=`p_${++n}`;return new Promise(($,B)=>{let y;if(f){let q=()=>{l.get(g)&&(l.delete(g),x({kind:"notification",method:"cancelRequest",params:{requestId:g}}),B(new j({code:"CANCELLED",message:"Request cancelled"})))};f.addEventListener("abort",q,{once:!0}),y=()=>f.removeEventListener("abort",q)}l.set(g,{resolve:$,reject:B,cleanupAbort:y}),p({kind:"request",requestId:g,method:w,params:a})})},v=w=>({get init(){return o??w},getPeople:(a,f)=>S("getPeople",a,f?.signal),getAncestors:(a,f)=>S("getAncestors",a,f?.signal),getDescendants:(a,f)=>S("getDescendants",a,f?.signal),getAll:a=>S("getAll",{},a?.signal),getMedia:(a,f)=>S("getMedia",a,f?.signal),async getMediaObjectUrl(a,f){let g=await S("getMedia",{mediaId:a,maxWidth:f?.maxWidth,maxHeight:f?.maxHeight},f?.signal),$=new Blob([g.data],{type:g.mimeType||"application/octet-stream"}),B=URL.createObjectURL($);return b.add(B),he.set(B,$),B},revokeMediaObjectUrl(a){if(b.delete(a)){he.delete(a);try{URL.revokeObjectURL(a)}catch{}}},openPersonLink:(a,f)=>S("openPersonLink",{personId:a,url:f}),selectPerson:a=>x({kind:"notification",method:"selectPerson",params:{personId:a}}),setRootPerson:a=>x({kind:"notification",method:"requestRootPerson",params:{personId:a}}),setPluginState:a=>x({kind:"notification",method:"updatePluginState",params:{pluginState:a}}),setSettingsSchema:a=>x({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:a}}),reportFatalError:(a,f)=>x({kind:"notification",method:"fatalError",params:{message:a,stack:f}})}),C=null,U=async w=>{if(i)return;let a=w.data;if(!(!a||typeof a!="object")){if(a.kind==="response"){let f=l.get(a.requestId);if(!f)return;l.delete(a.requestId),f.cleanupAbort?.();let g=a.payload;g.ok?f.resolve(g.result):f.reject(new j(g.error));return}if(a.kind==="request"&&a.method==="export"){if(!C||!e.onExport){p({kind:"response",requestId:a.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${a.params.format}" is not implemented`}}});return}let f=new AbortController;s.set(a.requestId,f);try{let g=await e.onExport(a.params.format,a.params.options,C,f.signal);if(f.signal.aborted){p({kind:"response",requestId:a.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let $=g.data instanceof ArrayBuffer?[g.data]:[];p({kind:"response",requestId:a.requestId,payload:{ok:!0,result:g}},$)}catch(g){if(f.signal.aborted||g instanceof DOMException&&g.name==="AbortError"){p({kind:"response",requestId:a.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let $=g instanceof Error?g.message:String(g),B=g instanceof j?{code:g.code,message:g.message,...g.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:$};p({kind:"response",requestId:a.requestId,payload:{ok:!1,error:B}})}finally{s.get(a.requestId)===f&&s.delete(a.requestId)}return}if(a.kind==="notification")try{switch(a.method){case"init":{o=a.params,C=v(a.params);let f=await e.onInit(a.params,C);x({kind:"notification",method:"ready",params:f});break}case"setRootPerson":{o&&(o={...o,rootPersonId:a.params.personId}),C&&e.onRootPersonChange&&await e.onRootPersonChange(a.params.personId,C);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:a.params.personId}),C&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(a.params.personId,C);break}case"setSettings":{o&&(o={...o,settings:a.params.settings}),C&&e.onSettingsChange&&await e.onSettingsChange(a.params.settings,C);break}case"setLocale":{o&&(o={...o,locale:a.params.locale}),C&&e.onLocaleChange&&await e.onLocaleChange(a.params.locale,C);break}case"setTheme":{o&&(o={...o,theme:a.params.theme}),C&&e.onThemeChange&&await e.onThemeChange(a.params.theme,C);break}case"cancelRequest":{let f=s.get(a.params.requestId);f&&(f.abort(),s.delete(a.params.requestId));break}}}catch(f){let g=f instanceof Error?f.message:String(f),$=f instanceof Error?f.stack:void 0;x({kind:"notification",method:"fatalError",params:{message:g,stack:$}})}}},M=w=>{r||i||(r=w,r.onmessage=a=>{U(a)},r.start(),x({kind:"notification",method:"booted"}))};if(t?.port)M(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)M(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(M),m=w=>{if(w.source!==window.parent)return;let a=w.data;!a||a.type!=="oaks:bootstrap"||a.protocolVersion!=="1"||!w.ports?.[0]||(m&&(window.removeEventListener("message",m),m=null),M(w.ports[0]))},window.addEventListener("message",m);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!i){if(i=!0,typeof window<"u"&&(m&&(window.removeEventListener("message",m),m=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let w=window.__OAKS_PORT_CALLBACKS__.indexOf(M);w!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(w,1)}for(let[,w]of s)w.abort();s.clear();for(let[,w]of l)w.cleanupAbort?.(),w.reject(new j({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let w of b){he.delete(w);try{URL.revokeObjectURL(w)}catch{}}if(b.clear(),r){try{r.close()}catch{}r=null}e.onDestroy?.()}}}}var it={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function L(e){return e.replace(/[&<>"']/g,t=>it[t]??t)}function ge(e,t){if(t){let i=document.getElementById(t);if(i&&i.tagName.toLowerCase()==="style")return i.textContent=e,i}let r=document.createElement("style");return t&&(r.id=t),r.textContent=e,(document.head??document.documentElement).appendChild(r),r}function be(e,t){let r=new Map;for(let n of e.individuals)r.set(n.id,n);for(let n of t.individuals){let o=r.get(n.id);o?r.set(n.id,{...o,...n,famc:[...new Set([...o.famc,...n.famc])],fams:[...new Set([...o.fams,...n.fams])],mediaIds:[...new Set([...o.mediaIds,...n.mediaIds])]}):r.set(n.id,n)}let i=new Map;for(let n of e.families)i.set(n.id,n);for(let n of t.families){let o=i.get(n.id);o?i.set(n.id,{...o,...n,husb:n.husb??o.husb,wife:n.wife??o.wife,children:[...new Set([...o.children,...n.children])]}):i.set(n.id,n)}return{individuals:[...r.values()],families:[...i.values()]}}function de(e){return!!(e instanceof j&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function xe(){let e=0,t=null,r=()=>{e+=1,t?.abort(),t=null},i=()=>{t?.abort();let n=++e,o=new AbortController;return t=o,{seq:n,signal:o.signal,isCurrent:()=>n===e&&!o.signal.aborted}};return{begin:i,cancel:r,async run(n){let o=i();try{let l=await n(o);return o.isCurrent()?l:void 0}catch(l){if(!o.isCurrent()||de(l))return;throw l}}}}var st=`:root {
  color-scheme: light;
  --oaks-bg: #ffffff;
  --oaks-canvas: #f8fafc;
  --oaks-surface: rgba(255, 255, 255, 0.94);
  --oaks-surface-solid: #f8fafc;
  --oaks-surface-hover: #f1f5f9;
  --oaks-text: #0f172a;
  --oaks-text-muted: #64748b;
  --oaks-border: #e2e8f0;
  --oaks-border-strong: #cbd5e1;
  --oaks-accent: #2563eb;
  --oaks-accent-soft: rgba(37, 99, 235, 0.14);
  --oaks-accent-text: #1d4ed8;
  --oaks-shadow: 0 2px 12px rgba(15, 23, 42, 0.1);
  --oaks-warn-bg: #fffbeb;
  --oaks-warn-border: #f59e0b;
  --oaks-warn-text: #92400e;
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
  flex: 0 0 auto;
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
@media (max-width: 420px) {
  .oaks-selection-pill {
    bottom: 60px;
    max-width: calc(100% - 28px);
    flex-wrap: wrap;
    overflow: hidden;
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
}
`;function Me(e){let t=e==="dark"?"dark":"light";ge(st,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function we(e,t){return{...e,...t??{}}}function Y(e,t){return!!(e.scope?.truncated===!0||t&&t.isEager===!1&&e.complete===!1)}function Ie(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:Be(e())}function Q(e){if(typeof e=="string"){let t=e.trim().toUpperCase();if(t==="M"||t==="F"||t==="X"||t==="U")return t}return"U"}function _e(e){return e.toLowerCase().replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/œ/g,"oe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}function Fe(e,t){let{year:r,month:i,day:n}=e;if(r===void 0&&i===void 0&&n===void 0)return"";let o=i!==void 0&&i>=1&&i<=12?t.monthsShort[i-1]:"";return n!==void 0&&o&&r!==void 0?`${n} ${o} ${r}`:o&&r!==void 0?`${o} ${r}`:r!==void 0?String(r):n!==void 0&&o?`${n} ${o}`:o}function Oe(e,t){if(!e)return"";let r=Fe(e,t);if(!r)return e.raw?.trim()??"";if((e.qualifier==="between"||e.qualifier==="from_to")&&e.end){let i=Fe(e.end,t);if(i)return`${r}${t.qualAnd}${i}`}switch(e.qualifier){case"about":case"estimated":case"calculated":return`${t.qualAbout} ${r}`;case"before":return`${t.qualBefore} ${r}`;case"after":return`${t.qualAfter} ${r}`;default:return r}}function lt(e){if(!e)return null;if(typeof e.year=="number"&&Number.isFinite(e.year)){let t=typeof e.month=="number"&&e.month>=1&&e.month<=12?e.month:0,r=typeof e.day=="number"&&e.day>=1&&e.day<=31?e.day:0;return e.year*1e4+t*100+r}if(e.raw){let t=/\b(\d{3,4})\b/.exec(e.raw);if(t)return Number(t[1])*1e4}return null}function ct(e,t){let r=e.name?.full?.trim()??"",i=e.name?.given?.trim()??"",n=e.name?.surname?.trim()??"";if(!i&&!n&&r){let o=r.split(/\s+/);o.length===1?i=o[0]:(n=o[o.length-1],i=o.slice(0,-1).join(" "))}return{firstName:i,lastName:n,fullName:r||[i,n].filter(Boolean).join(" ")||t}}function He(e,t){if(!e)return[];let r=[];if(t&&r.push(t),e.raw&&r.push(e.raw),typeof e.year=="number"&&Number.isFinite(e.year)&&(r.push(String(e.year)),typeof e.month=="number"&&e.month>=1&&e.month<=12)){let i=String(e.month).padStart(2,"0");if(r.push(`${e.year}-${i}`),typeof e.day=="number"&&e.day>=1&&e.day<=31){let n=String(e.day).padStart(2,"0");r.push(`${e.year}-${i}-${n}`),r.push(`${n}.${i}.${e.year}`)}}return e.end?.year!==void 0&&Number.isFinite(e.end.year)&&r.push(String(e.end.year)),r}function dt(e,t){let{firstName:r,lastName:i,fullName:n}=ct(e,t.unnamedPerson),o=(e.alternateNames??[]).map(x=>x?.full?.trim()||[x?.given,x?.surname].filter(Boolean).join(" ").trim()).filter(Boolean),l=Oe(e.birth?.date,t),s=Oe(e.death?.date,t),b=e.birth?.place?.trim()??"",m=e.death?.place?.trim()??"",p=[r,i,n,...o,e.id,...He(e.birth?.date,l),b,...He(e.death?.date,s),m];return{id:e.id,firstName:r,lastName:i,fullName:n,alternateNames:o,sex:Q(e.sex),birthDateText:l,birthSortKey:lt(e.birth?.date),birthPlace:b,deathDateText:s,deathPlace:m,searchHaystack:_e(p.filter(Boolean).join(" "))}}function ze(e,t){return e.individuals.map(r=>dt(r,t))}function ee(e,t,r,i){let n=e.length===0,o=t.length===0;return n&&o?0:n?1:o?-1:r.compare(e,t)*i}function ye(e,t,r){return e===null&&t===null?0:e===null?1:t===null?-1:(e-t)*r}function qe(e,t,r,i){let n=new Intl.Collator(i||"en",{sensitivity:"base",numeric:!0}),o=r==="desc"?-1:1;return[...e].sort((l,s)=>{let b=0;return t==="lastName"?b=ee(l.lastName,s.lastName,n,o)||ee(l.firstName,s.firstName,n,1)||ye(l.birthSortKey,s.birthSortKey,1):t==="firstName"?b=ee(l.firstName,s.firstName,n,o)||ee(l.lastName,s.lastName,n,1)||ye(l.birthSortKey,s.birthSortKey,1):b=ye(l.birthSortKey,s.birthSortKey,o)||ee(l.lastName,s.lastName,n,1)||ee(l.firstName,s.firstName,n,1),b||n.compare(l.id,s.id)})}function je(e){let{sortedRows:t,query:r,selectedPersonId:i}=e,n=_e(r),o=n.length>0,l;if(!o)l=t;else{let b=n.split(" ").filter(Boolean);l=[];for(let m=0;m<t.length;m++){let p=t[m],x=!0;for(let S=0;S<b.length;S++)if(!p.searchHaystack.includes(b[S])){x=!1;break}x&&l.push(p)}}let s=null;return o&&i&&(l.some(m=>m.id===i)||(s=t.find(m=>m.id===i)??null)),{matched:l,outsideFilterSelected:s,totalCount:t.length,hasFilter:o}}var T=33,ut=12,pt=50,ft=["lastName","firstName","birthDate","birthPlace","deathDate","deathPlace"],ve={lastName:{weight:18,minPx:95},firstName:{weight:16,minPx:85},birthDate:{weight:13,minPx:88},birthPlace:{weight:23,minPx:115},deathDate:{weight:13,minPx:88},deathPlace:{weight:23,minPx:115},fullName:{weight:100,minPx:140}},ke=32,mt='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>';function Ue(e){return!e.lastName&&!e.firstName}function Se(e){return e.find(t=>t==="lastName"||t==="firstName"||t==="fullName")}function Pe(e,t,r,i){return t===r&&Ue(e)?i.unnamedPerson:gt(e,t)}function te(e){let t=ft.filter(r=>e[r]);return t.length>0?t:["fullName"]}function Ce(e,t){switch(e){case"lastName":return t.colLastName;case"firstName":return t.colFirstName;case"birthDate":return t.colBirthDate;case"birthPlace":return t.colBirthPlace;case"deathDate":return t.colDeathDate;case"deathPlace":return t.colDeathPlace;case"fullName":return t.colNameFallback}}function ht(e){return e==="lastName"||e==="firstName"||e==="birthDate"?e:null}function gt(e,t){switch(t){case"lastName":return e.lastName;case"firstName":return e.firstName;case"birthDate":return e.birthDateText;case"birthPlace":return e.birthPlace;case"deathDate":return e.deathDateText;case"deathPlace":return e.deathPlace;case"fullName":return e.fullName}}function Ke(e){let t=te(e),r=t.reduce((o,l)=>o+ve[l].weight,0),i=t.reduce((o,l)=>o+ve[l].minPx,0)+ke,n=t.map(o=>{let l=(ve[o].weight/r*100).toFixed(2);return`<col style="width:calc((100% - ${ke}px) * ${l} / 100)">`});return n.push(`<col style="width:${ke}px">`),{colGroupHtml:n.join(""),minWidthPx:i}}function Ve(e,t){let i=te(e.columns).map(n=>{let o=Ce(n,t),l=ht(n);if(!l)return`<th scope="col"><span class="pl-th-label">${L(o)}</span></th>`;let s=e.sortBy===l,b=s?e.sortDirection==="asc"?"ascending":"descending":"none",m=s?e.sortDirection==="asc"?"\u25B2":"\u25BC":"\u21C5",p=s&&e.sortDirection==="asc"?t.sortDescTitle(o):t.sortAscTitle(o);return`<th scope="col" aria-sort="${b}"><button type="button" class="pl-sort-btn" data-sort-field="${l}" title="${L(p)}"><span>${L(o)}</span><span class="pl-sort-icon" aria-hidden="true">${m}</span></button></th>`});return i.push(`<th scope="col" class="pl-col-actions" aria-label="${L(t.colActions)}"></th>`),`<tr>${i.join("")}</tr>`}function We(e){let{totalRows:t,scrollTop:r,viewportHeight:i,headerHeight:n}=e,o=e.footerHeight??0,l=e.overscan??ut;if(t===0)return{startIndex:0,endIndex:0,topSpacerPx:0,bottomSpacerPx:0};let s=Math.max(0,r),b=Math.max(T*10,i-n-o),m=Math.max(0,Math.floor(s/T)-l),p=Math.min(t,Math.ceil((s+b)/T)+l);return{startIndex:m,endIndex:p,topSpacerPx:m*T,bottomSpacerPx:Math.max(0,(t-p)*T)}}function Ge(e){let{display:t,selectedPersonId:r,currentScrollTop:i,viewportHeight:n,headerHeight:o}=e,l=e.footerHeight??0;if(!r||t.outsideFilterSelected?.id===r)return null;let s=t.matched.findIndex(x=>x.id===r);if(s===-1)return null;let b=s*T,m=b+T,p=Math.max(T,n-o-l);return b>=i&&m<=i+p?null:Math.max(0,b-Math.max(0,(p-T)/2))}function Xe(e,t,r,i=T,n=pt){return r!=="smooth"?r:Math.abs(t-e)/i<=n?"smooth":"auto"}function Ze(e){let{row:t,cols:r,isSelected:i,isRoot:n,isOutsideFilter:o,rowIndex:l,strings:s}=e,b=["pl-row"];i&&b.push("pl-selected"),n&&b.push("pl-root-person"),o&&b.push("pl-outside-filter");let m=Se(r),p=Ue(t),x=r.map((v,C)=>{let U=Pe(t,v,m,s),M=L(U),w=v==="birthDate"||v==="deathDate",a=v==="birthPlace"||v==="deathPlace",f=v===m&&p,g=[];w?g.push("pl-cell-date"):a&&g.push("pl-cell-muted"),f&&g.push("pl-cell-unnamed");let $=g.join(" "),B=U?` title="${M}"`:"";if(C===0&&(n||o)){let y=[];return n&&y.push(`<span class="pl-root-badge" title="${L(s.currentRootTitle)}">${L(s.currentRootBadge)}</span>`),o&&y.push(`<span class="pl-outside-badge" title="${L(s.outsideFilterTitle)}">${L(s.outsideFilterBadge)}</span>`),`<td class="${$}"${B}><span class="pl-cell-primary"><span class="pl-cell-text">${M}</span>${y.join("")}</span></td>`}return`<td class="${$}"${B}>${M}</td>`});n?x.push('<td class="pl-col-actions"></td>'):x.push(`<td class="pl-col-actions"><button type="button" class="pl-root-btn" data-root-person-id="${L(t.id)}" title="${L(s.setRootAction)}" aria-label="${L(s.setRootAction)}">${mt}</button></td>`);let S=L(Q(t.sex));return`<tr class="${b.join(" ")}" data-person-id="${L(t.id)}" data-sex="${S}"${i?' aria-selected="true"':""}${n?' data-root="true"':""}${o?' data-outside-filter="true"':""}${l!==void 0?` aria-rowindex="${l}"`:""}>${x.join("")}</tr>`}function Je(e){let{display:t,options:r,rootPersonId:i=null,strings:n}=e;if(!t.outsideFilterSelected)return"";let o=te(r.columns);return Ze({row:t.outsideFilterSelected,cols:o,isSelected:!0,isRoot:t.outsideFilterSelected.id===i,isOutsideFilter:!0,strings:n})}function Ye(e){let{display:t,options:r,selectedPersonId:i,rootPersonId:n=null,strings:o,virtualRange:l,errorMessage:s=null}=e,b=te(r.columns),m=b.length+1;if(s)return`<tr><td colspan="${m}" class="pl-empty-cell">${L(s)}</td></tr>`;if(t.totalCount===0)return`<tr><td colspan="${m}" class="pl-empty-cell">${L(o.noPeople)}</td></tr>`;if(t.matched.length===0)return`<tr><td colspan="${m}" class="pl-empty-cell">${L(o.noMatches)}</td></tr>`;let p=[],x=l?l.startIndex:0,S=l?l.endIndex:t.matched.length;l&&l.topSpacerPx>0&&p.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${m}" style="height:${l.topSpacerPx}px"></td></tr>`);for(let v=x;v<S;v++){let C=t.matched[v];p.push(Ze({row:C,cols:b,isSelected:C.id===i,isRoot:C.id===n,isOutsideFilter:!1,rowIndex:v+2,strings:o}))}return l&&l.bottomSpacerPx>0&&p.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${m}" style="height:${l.bottomSpacerPx}px"></td></tr>`),p.join("")}function Qe(e){let{display:t,options:r,strings:i,locale:n="en",treeLabel:o,query:l}=e,s=te(r.columns),b=Se(s),m=o?`${o} \u2014 ${i.title}`:i.title,p=i.printSubtitle(t.matched.length,t.totalCount,l.trim()),x=s.map(v=>`<th>${L(Ce(v,i))}</th>`).join(""),S=t.matched.map(v=>{let C=L(Q(v.sex)),U=r.colorBySex?` class="sex-${C}"`:"",M=s.map(w=>`<td>${L(Pe(v,w,b,i))}</td>`).join("");return`<tr${U}>${M}</tr>`}).join("");return`<!DOCTYPE html>
<html lang="${L(n||"en")}">
<head>
<meta charset="utf-8">
<title>${L(m)}</title>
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
  <h1>${L(m)}</h1>
  <p>${L(p)}</p>
  <table>
    <thead><tr>${x}</tr></thead>
    <tbody>${S}</tbody>
  </table>
</body>
</html>`}var bt={title:"Person List",searchPlaceholder:"Filter by name, date, or place\u2026",searchAriaLabel:"Filter people by name, date, or place",clearSearch:"Clear filter",matchCount:(e,t)=>`${e} of ${t}`,totalCount:e=>e===1?"1 person":`${e} people`,colLastName:"Last name",colFirstName:"First name",colBirthDate:"Birth date",colBirthPlace:"Birth place",colDeathDate:"Death date",colDeathPlace:"Death place",colNameFallback:"Name",colActions:"Actions",unnamedPerson:"N.N.",currentRootBadge:"Root",currentRootTitle:"Current root person in the chart",outsideFilterBadge:"Not in filter",outsideFilterTitle:"Currently selected person does not match the active filter",setRootAction:"Show chart for this person",noPeople:"No people to display.",noMatches:"No people match your filter.",loadError:"Could not load people from this data source.",partialNotice:"Showing loaded profiles only (partial dataset).",dismissNotice:"Dismiss",sortAscTitle:e=>`Sort by ${e} (ascending)`,sortDescTitle:e=>`Sort by ${e} (descending)`,sectionColumns:"Columns",sectionAppearance:"Appearance",fieldColorBySex:"Color-code by sex",qualAbout:"abt",qualBefore:"bef",qualAfter:"aft",qualAnd:"\u2013",monthsShort:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],printSubtitle:(e,t,r)=>r?`Showing ${e} of ${t} people matching \u201C${r}\u201D`:`${t} ${t===1?"person":"people"}`},xt={title:"Lista os\xF3b",searchPlaceholder:"Filtruj po nazwisku, imieniu, dacie lub miejscu\u2026",searchAriaLabel:"Filtruj osoby po nazwisku, imieniu, dacie lub miejscu",clearSearch:"Wyczy\u015B\u0107 filtr",matchCount:(e,t)=>`${e} z ${t}`,totalCount:e=>{if(e===1)return"1 osoba";let t=e%10,r=e%100;return t>=2&&t<=4&&(r<12||r>14)?`${e} osoby`:`${e} os\xF3b`},colLastName:"Nazwisko",colFirstName:"Imi\u0119",colBirthDate:"Data ur.",colBirthPlace:"Miejsce ur.",colDeathDate:"Data zm.",colDeathPlace:"Miejsce zm.",colNameFallback:"Osoba",colActions:"Akcje",unnamedPerson:"N.N.",currentRootBadge:"G\u0142\xF3wna",currentRootTitle:"Aktualna osoba g\u0142\xF3wna na wykresie",outsideFilterBadge:"Poza filtrem",outsideFilterTitle:"Aktualnie wybrana osoba nie pasuje do aktywnego filtra",setRootAction:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",noPeople:"Brak os\xF3b do wy\u015Bwietlenia.",noMatches:"Brak os\xF3b pasuj\u0105cych do filtra.",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 listy os\xF3b z tego \u017Ar\xF3d\u0142a danych.",partialNotice:"Pokazano tylko wczytane profile (cz\u0119\u015Bciowy zestaw danych).",dismissNotice:"Zamknij",sortAscTitle:e=>`Sortuj wed\u0142ug: ${e} (rosn\u0105co)`,sortDescTitle:e=>`Sortuj wed\u0142ug: ${e} (malej\u0105co)`,sectionColumns:"Kolumny",sectionAppearance:"Wygl\u0105d",fieldColorBySex:"Koloruj wed\u0142ug p\u0142ci",qualAbout:"ok.",qualBefore:"przed",qualAfter:"po",qualAnd:"\u2013",monthsShort:["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","pa\u017A","lis","gru"],printSubtitle:(e,t,r)=>r?`Pokazano ${e} z ${t} os\xF3b dla filtra \u201E${r}\u201D`:`Liczba os\xF3b: ${t}`};function K(e){return e.toLowerCase().startsWith("pl")?xt:bt}var ue={showLastName:!0,showFirstName:!0,showBirthDate:!0,showBirthPlace:!0,showDeathDate:!0,showDeathPlace:!1,colorBySex:!0};function Ee(e){let t=K(e);return{sections:[{id:"columns",title:t.sectionColumns,fields:[{key:"showBirthPlace",type:"boolean",label:t.colBirthPlace,default:!0},{key:"showDeathPlace",type:"boolean",label:t.colDeathPlace,default:!1},{key:"showBirthDate",type:"boolean",label:t.colBirthDate,default:!0},{key:"showDeathDate",type:"boolean",label:t.colDeathDate,default:!0},{key:"showLastName",type:"boolean",label:t.colLastName,default:!0},{key:"showFirstName",type:"boolean",label:t.colFirstName,default:!0}]},{id:"appearance",title:t.sectionAppearance,fields:[{key:"colorBySex",type:"boolean",label:t.fieldColorBySex,default:!0}]}]}}function Le(e){return e==="firstName"||e==="birthDate"||e==="lastName"?e:"lastName"}function et(e){return e==="desc"?"desc":"asc"}function re(e,t){return{sortBy:t?.sortBy??"lastName",sortDirection:t?.sortDirection??"asc",columns:{lastName:!!(e.showLastName??!0),firstName:!!(e.showFirstName??!0),birthDate:!!(e.showBirthDate??!0),birthPlace:!!(e.showBirthPlace??!0),deathDate:!!(e.showDeathDate??!0),deathPlace:!!(e.showDeathPlace??!1)},colorBySex:!!(e.colorBySex??!0)}}var tt=`:root {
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

@media (max-width: 420px) {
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

.pl-col-actions {
  position: sticky;
  right: 0;
  width: 32px;
  padding-left: 2px !important;
  padding-right: 6px !important;
  text-align: right;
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
`;function yt(){let e=null,t=null,r="en",i="light",n=!0,o=!1,l=!1,s=!1,b="",m=null,p=null,x={...ue},S=null,v="",C=!1,U=xe(),M=xe(),w=200,a=null,f=!1,g={individuals:[],families:[]},$=[],B=[],y={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},q=null,se=0,V=null,_=null,D=null,O=null,W=null,z=null,E=null,R=null,oe=null,I=null,H=null,F=null,le=null;function ne(){a!==null&&(clearTimeout(a),a=null),f=!1,e?.setPluginState({...S?{sortBy:S.sortBy,sortDirection:S.sortDirection}:{},searchQuery:v})}function rt(){f=!0,a!==null&&clearTimeout(a),a=setTimeout(()=>{a=null,!s&&f&&ne()},w)}function ot(){a!==null&&(clearTimeout(a),a=null),f&&ne()}async function De(c,h){await U.run(async d=>{if(l=!1,n){try{let N=await c.getAll({signal:d.signal});if(!d.isCurrent()||s)return;Y(N,t)&&(o=!0),g=N.data,G()}catch(N){if(de(N)||!d.isCurrent()||s)return;l=!0,g={individuals:[],families:[]},G()}return}if(!h){G();return}let[k,A,u]=await Promise.allSettled([c.getAncestors({personId:h,generations:4},{signal:d.signal}),c.getDescendants({personId:h,generations:3},{signal:d.signal}),c.getPeople({ids:[h],depth:2,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:d.signal})]);if(!d.isCurrent()||s)return;let P=[];k.status==="fulfilled"&&(Y(k.value,t)&&(o=!0),P.push(k.value.data)),A.status==="fulfilled"&&(Y(A.value,t)&&(o=!0),P.push(A.value.data)),u.status==="fulfilled"&&(Y(u.value,t)&&(o=!0),P.push(u.value.data));for(let N of P)g=be(g,N);G()})}async function nt(c,h){s||n||!h||g.individuals.some(d=>d.id===h)||await M.run(async d=>{try{let k=await c.getPeople({ids:[h],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:d.signal});if(!d.isCurrent()||s)return;Y(k,t)&&(o=!0),g=be(g,k.data),G()}catch(k){if(de(k))return}})}function G(){$=ze(g,K(r)),Ne()}function Ne(){let c=re(x,S);B=qe($,c.sortBy,c.sortDirection,r)}function Ae(){s||(Me(i),ge(tt,"person-list-oaks-style"))}function $e(){if(s||_)return;let c=document.getElementById("app")??document.body;_=document.createElement("div"),_.className="pl-root";let h=document.createElement("div");h.className="pl-search-bar";let d=document.createElement("div");d.className="pl-search-field",d.innerHTML='<svg class="pl-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',D=document.createElement("input"),D.type="text",D.className="pl-search-input",D.autocomplete="off",D.spellcheck=!1,O=document.createElement("button"),O.type="button",O.className="pl-search-clear",O.textContent="\xD7",d.appendChild(D),d.appendChild(O),W=document.createElement("span"),W.className="pl-count",h.appendChild(d),h.appendChild(W),z=document.createElement("div"),z.className="pl-notice",z.setAttribute("role","status"),E=document.createElement("div"),E.className="pl-table-wrap",E.tabIndex=0,R=document.createElement("table"),R.className="pl-table",R.setAttribute("role","grid"),oe=document.createElement("colgroup"),I=document.createElement("thead"),H=document.createElement("tbody"),F=document.createElement("tfoot"),R.appendChild(oe),R.appendChild(I),R.appendChild(H),R.appendChild(F),E.appendChild(R),_.appendChild(h),_.appendChild(z),_.appendChild(E),c.replaceChildren(_),E.addEventListener("scroll",()=>{V===null&&(V=requestAnimationFrame(()=>{V=null,ce(!1)}))},{passive:!0}),typeof ResizeObserver<"u"&&(le=new ResizeObserver(()=>{ce(!1)}),le.observe(E)),D.addEventListener("input",()=>{v=D?.value??"",rt(),Z(!0,"auto")}),D.addEventListener("keydown",u=>{u.key==="Escape"&&v?(u.preventDefault(),v="",D&&(D.value=""),ne(),Z(!0,"auto")):u.key==="ArrowDown"?(u.preventDefault(),X(1)):u.key==="ArrowUp"?(u.preventDefault(),X(-1)):u.key==="Enter"&&p&&(u.preventDefault(),e?.setRootPerson(p))}),O.addEventListener("click",()=>{v="",D&&(D.value="",D.focus()),ne(),Z(!0,"auto")}),I.addEventListener("click",u=>{let P=u.target?.closest("[data-sort-field]");if(!P)return;let N=Le(P.dataset.sortField),J=re(x,S),ie=J.sortBy===N&&J.sortDirection==="asc"?"desc":"asc";S={sortBy:N,sortDirection:ie},ne(),Ne(),ae(!0,"auto")});let k=u=>{let P=u.target?.closest("[data-root-person-id]");if(P?.dataset.rootPersonId){u.stopPropagation();let ie=P.dataset.rootPersonId;pe(ie),e?.selectPerson(ie),e?.setRootPerson(ie);return}let J=u.target?.closest("tr[data-person-id]")?.dataset.personId;J&&(pe(J),e?.selectPerson(J))},A=u=>{if(u.target?.closest("[data-root-person-id]"))return;let N=u.target?.closest("tr[data-person-id]")?.dataset.personId;N&&(window.getSelection()?.removeAllRanges(),pe(N),e?.setRootPerson(N))};H.addEventListener("click",k),H.addEventListener("dblclick",A),F.addEventListener("click",k),F.addEventListener("dblclick",A),E.addEventListener("keydown",u=>{let P=u.target,N=!!P?.closest("button, input, a, select, textarea");u.key==="ArrowDown"?(u.preventDefault(),X(1)):u.key==="ArrowUp"?(u.preventDefault(),X(-1)):u.key==="Home"&&!N?(u.preventDefault(),me(0)):u.key==="End"&&!N?(u.preventDefault(),me(fe().length-1)):u.key==="PageDown"&&!N?(u.preventDefault(),X(Te())):u.key==="PageUp"&&!N?(u.preventDefault(),X(-Te())):u.key==="Enter"&&p&&!N?(u.preventDefault(),e?.setRootPerson(p)):u.key==="/"&&D&&!P?.closest("input, textarea")&&(u.preventDefault(),D.focus(),D.select())})}function pe(c){if(p=c,!H)return;!(y.outsideFilterSelected?.id===c)&&y.outsideFilterSelected&&(y={...y,outsideFilterSelected:null},F&&(F.innerHTML=""));for(let d of H.querySelectorAll("tr.pl-selected"))d.dataset.personId!==c&&(d.classList.remove("pl-selected"),d.removeAttribute("aria-selected"));for(let d of H.querySelectorAll("tr[data-person-id]"))if(d.dataset.personId===c){d.classList.add("pl-selected"),d.setAttribute("aria-selected","true");return}}function Re(c,h="auto"){if(!E)return;let d=y.outsideFilterSelected?T:0,k=Math.max(0,E.clientHeight-(I?I.offsetHeight:0)-d),A=Math.max(0,y.matched.length*T-k);if(E.scrollTop>A&&(E.scrollTop=A),c){let u=Ge({display:y,selectedPersonId:p,currentScrollTop:E.scrollTop,viewportHeight:E.clientHeight,headerHeight:I?I.offsetHeight:0,footerHeight:d});if(u!==null){let P=Math.min(u,A);Xe(E.scrollTop,P,h)==="smooth"&&typeof E.scrollTo=="function"?E.scrollTo({top:P,behavior:"smooth"}):E.scrollTop=P}}}function fe(){let c=[...y.matched];return y.outsideFilterSelected&&c.push(y.outsideFilterSelected),c}function Te(){if(!E)return 10;let c=y.outsideFilterSelected?T:0,h=Math.max(T,E.clientHeight-(I?I.offsetHeight:0)-c);return Math.max(1,Math.floor(h/T))}function me(c){let h=fe();if(h.length===0)return;let d=Math.max(0,Math.min(h.length-1,c)),k=h[d];!k||k.id===p||(p=k.id,y.outsideFilterSelected&&k.id!==y.outsideFilterSelected.id&&(y={...y,outsideFilterSelected:null}),e?.selectPerson(k.id),Re(!0,"auto"),ce(!0))}function X(c){let h=fe();if(h.length===0)return;let d=p?h.findIndex(A=>A.id===p):-1,k=d===-1?c>0?0:h.length-1:d+c;me(k)}function ce(c){if(s||!H||!E)return;let h=re(x,S),d=K(r),k=document.activeElement,A=!!(c&&k&&F?.contains(k));c&&F&&(F.innerHTML=Je({display:y,options:h,rootPersonId:m,strings:d}));let u=We({totalRows:y.matched.length,scrollTop:E.scrollTop,viewportHeight:E.clientHeight,headerHeight:I?I.offsetHeight:0,footerHeight:F?F.offsetHeight:0});if(!c&&q&&q.startIndex===u.startIndex&&q.endIndex===u.endIndex&&q.topSpacerPx===u.topSpacerPx&&q.bottomSpacerPx===u.bottomSpacerPx){A&&E.focus();return}let P=!!(k&&H.contains(k));q=u,H.innerHTML=Ye({display:y,options:h,selectedPersonId:p,rootPersonId:m,strings:d,virtualRange:u,errorMessage:l?d.loadError:null}),(P||A)&&E.focus()}function Z(c,h="auto"){if(s)return;$e();let d=K(r);O&&O.classList.toggle("visible",v.length>0),y=je({sortedRows:B,query:v,selectedPersonId:p}),R&&(R.setAttribute("aria-rowcount",String(y.matched.length+1)),R.style.minWidth=y.matched.length===0?"100%":`${se}px`),W&&(W.textContent=y.hasFilter?d.matchCount(y.matched.length,y.totalCount):d.totalCount(y.totalCount)),Re(c,h),ce(!0)}function ae(c,h="auto"){if(s)return;$e(),Ae();let d=K(r),k=re(x,S);if(_&&(_.dataset.colorBySex=String(k.colorBySex)),R&&R.setAttribute("aria-label",d.title),D&&(D.placeholder=d.searchPlaceholder,D.setAttribute("aria-label",d.searchAriaLabel),D.value!==v&&(D.value=v)),O&&(O.title=d.clearSearch,O.setAttribute("aria-label",d.clearSearch)),z){let A=o&&$.length>0&&!C;if(z.classList.toggle("visible",A),A){z.replaceChildren();let u=document.createElement("span");u.textContent=d.partialNotice;let P=document.createElement("button");P.type="button",P.className="pl-notice-close",P.textContent="\xD7",P.title=d.dismissNotice,P.setAttribute("aria-label",d.dismissNotice),P.addEventListener("click",()=>{C=!0,z?.classList.remove("visible")}),z.append(u,P)}else z.replaceChildren()}if(oe&&R){let{colGroupHtml:A,minWidthPx:u}=Ke(k.columns);oe.innerHTML=A,se=u,R.style.minWidth=`${u}px`}I&&(I.innerHTML=Ve(k,d)),Z(c,h)}return{async onInit(c,h){s=!1,e=h,t=c.sourceInfo??null,r=c.locale,i=c.theme,n=!!(c.sourceInfo?.isEager??!0),o=!n,l=!1,b=c.sourceInfo?.label??"",m=c.rootPersonId,p=c.selectedPersonId??c.rootPersonId,x=we(ue,c.settings),C=!1;let d=c.pluginState;return S=d&&(d.sortBy!==void 0||d.sortDirection!==void 0)?{sortBy:Le(d.sortBy),sortDirection:et(d.sortDirection)}:null,v=typeof d?.searchQuery=="string"?d.searchQuery:"",await De(h,p??m),s||ae(!0,"auto"),{settingsSchema:Ee(r),supportedExports:["print-html"]}},async onRootPersonChange(c,h){s||(m=c,p||(p=c),n?Z(!0,"smooth"):(await De(h,c),s||ae(!0,"smooth")))},async onSelectedPersonChange(c,h){if(s)return;let d=c===p;p=c,!(!n&&(await nt(h,c),s||p!==c))&&(d&&(H?.querySelector("tr.pl-selected")||F?.querySelector("tr.pl-selected"))||Z(!0,"smooth"))},onSettingsChange(c){s||(x=we(ue,c),ae(!0,"auto"))},onLocaleChange(c,h){s||(r=c,h.setSettingsSchema(Ee(r)),G(),ae(!1))},onThemeChange(c){s||(i=c,Ae())},async onExport(c){if(c!=="print-html")throw new Error(`Unsupported export format: ${c}`);let h=re(x,S);return{mimeType:"text/html",data:Qe({display:y,options:h,strings:K(r),locale:r,treeLabel:b,query:v}),filename:"person-list.html"}},onDestroy(){ot(),s=!0,U.cancel(),M.cancel(),V!==null&&(cancelAnimationFrame(V),V=null),le?.disconnect(),le=null;let c=document.getElementById("app");c?c.replaceChildren():_?.remove(),document.getElementById("person-list-oaks-style")?.remove(),_=null,D=null,O=null,W=null,z=null,E=null,R=null,oe=null,I=null,H=null,F=null,e=null,t=null,l=!1,g={individuals:[],families:[]},$=[],B=[],y={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},q=null,se=0}}}Ie(yt);})();
