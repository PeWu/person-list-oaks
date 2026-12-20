"use strict";(()=>{var _=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},le=new Map;function Le(e,t){let o=null,n=!1,a=0,r=null,l=new Map,p=new Set,d=null,m=(x,i)=>{!o||n||(i&&i.length>0?o.postMessage(x,i):o.postMessage(x))},h=x=>m(x),g=(x,i,s)=>{if(n||!o)return Promise.reject(new _({code:"CANCELLED",message:"Plugin session is not active"}));if(s?.aborted)return Promise.reject(new _({code:"CANCELLED",message:"Request aborted"}));let w=`p_${++a}`;return new Promise((A,$)=>{let N;if(s){let k=()=>{l.get(w)&&(l.delete(w),h({kind:"notification",method:"cancelRequest",params:{requestId:w}}),$(new _({code:"CANCELLED",message:"Request cancelled"})))};s.addEventListener("abort",k,{once:!0}),N=()=>s.removeEventListener("abort",k)}l.set(w,{resolve:A,reject:$,cleanupAbort:N}),m({kind:"request",requestId:w,method:x,params:i})})},E=x=>({get init(){return r??x},getPeople:(i,s)=>g("getPeople",i,s?.signal),getAncestors:(i,s)=>g("getAncestors",i,s?.signal),getDescendants:(i,s)=>g("getDescendants",i,s?.signal),getAll:i=>g("getAll",{},i?.signal),getMedia:(i,s)=>g("getMedia",i,s?.signal),async getMediaObjectUrl(i,s){let w=await g("getMedia",{mediaId:i,maxWidth:s?.maxWidth,maxHeight:s?.maxHeight},s?.signal),A=new Blob([w.data],{type:w.mimeType||"application/octet-stream"}),$=URL.createObjectURL(A);return p.add($),le.set($,A),$},revokeMediaObjectUrl(i){if(p.delete(i)){le.delete(i);try{URL.revokeObjectURL(i)}catch{}}},openPersonLink:(i,s)=>g("openPersonLink",{personId:i,url:s}),selectPerson:i=>h({kind:"notification",method:"selectPerson",params:{personId:i}}),setRootPerson:i=>h({kind:"notification",method:"requestRootPerson",params:{personId:i}}),setPluginState:i=>h({kind:"notification",method:"updatePluginState",params:{pluginState:i}}),setSettingsSchema:i=>h({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:i}}),reportFatalError:(i,s)=>h({kind:"notification",method:"fatalError",params:{message:i,stack:s}})}),y=null,z=async x=>{if(n)return;let i=x.data;if(!(!i||typeof i!="object")){if(i.kind==="response"){let s=l.get(i.requestId);if(!s)return;l.delete(i.requestId),s.cleanupAbort?.();let w=i.payload;w.ok?s.resolve(w.result):s.reject(new _(w.error));return}if(i.kind==="request"&&i.method==="export"){if(!y||!e.onExport){m({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${i.params.format}" is not implemented`}}});return}try{let s=await e.onExport(i.params.format,i.params.options,y),w=s.data instanceof ArrayBuffer?[s.data]:[];m({kind:"response",requestId:i.requestId,payload:{ok:!0,result:s}},w)}catch(s){let w=s instanceof Error?s.message:String(s);m({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:w}}})}return}if(i.kind==="notification")try{switch(i.method){case"init":{r=i.params,y=E(i.params);let s=await e.onInit(i.params,y);h({kind:"notification",method:"ready",params:s});break}case"setRootPerson":{r&&(r={...r,rootPersonId:i.params.personId}),y&&e.onRootPersonChange&&await e.onRootPersonChange(i.params.personId,y);break}case"setSelectedPerson":{r&&(r={...r,selectedPersonId:i.params.personId}),y&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(i.params.personId,y);break}case"setSettings":{r&&(r={...r,settings:i.params.settings}),y&&e.onSettingsChange&&await e.onSettingsChange(i.params.settings,y);break}case"setLocale":{r&&(r={...r,locale:i.params.locale}),y&&e.onLocaleChange&&await e.onLocaleChange(i.params.locale,y);break}case"setTheme":{r&&(r={...r,theme:i.params.theme}),y&&e.onThemeChange&&await e.onThemeChange(i.params.theme,y);break}case"cancelRequest":break}}catch(s){let w=s instanceof Error?s.message:String(s),A=s instanceof Error?s.stack:void 0;h({kind:"notification",method:"fatalError",params:{message:w,stack:A}})}}},D=x=>{o||n||(o=x,o.onmessage=i=>{z(i)},o.start(),h({kind:"notification",method:"booted"}))};if(t?.port)D(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)D(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(D),d=x=>{if(x.source!==window.parent)return;let i=x.data;!i||i.type!=="oaks:bootstrap"||i.protocolVersion!=="1"||!x.ports?.[0]||(d&&(window.removeEventListener("message",d),d=null),D(x.ports[0]))},window.addEventListener("message",d);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!n){n=!0,d&&typeof window<"u"&&(window.removeEventListener("message",d),d=null);for(let[,x]of l)x.cleanupAbort?.(),x.reject(new _({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let x of p){le.delete(x);try{URL.revokeObjectURL(x)}catch{}}if(p.clear(),o){try{o.close()}catch{}o=null}e.onDestroy?.()}}}}var Xe={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function S(e){return e.replace(/[&<>"']/g,t=>Xe[t]??t)}function se(e,t){if(t){let n=document.getElementById(t);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=e,n}let o=document.createElement("style");return t&&(o.id=t),o.textContent=e,(document.head??document.documentElement).appendChild(o),o}function ce(e){return!!(e instanceof _&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function de(){let e=0,t=null,o=()=>{e+=1,t?.abort(),t=null},n=()=>{t?.abort();let a=++e,r=new AbortController;return t=r,{seq:a,signal:r.signal,isCurrent:()=>a===e&&!r.signal.aborted}};return{begin:n,cancel:o,async run(a){let r=n();try{let l=await a(r);return r.isCurrent()?l:void 0}catch(l){if(!r.isCurrent()||ce(l))return;throw l}}}}var Je=`:root {
  color-scheme: light;
  --oaks-bg: #ffffff;
  --oaks-canvas: #f8fafc;
  --oaks-surface: rgba(255, 255, 255, 0.94);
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
`;function Ee(e){let t=e==="dark"?"dark":"light";se(Je,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function ue(e,t){return{...e,...t??{}}}function ee(e){return e==="M"||e==="F"||e==="X"||e==="U"?e:"U"}function Re(e){return e.toLowerCase().replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/œ/g,"oe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}function De(e,t){let{year:o,month:n,day:a}=e;if(o===void 0&&n===void 0&&a===void 0)return"";let r=n!==void 0&&n>=1&&n<=12?t.monthsShort[n-1]:"";return a!==void 0&&r&&o!==void 0?`${a} ${r} ${o}`:r&&o!==void 0?`${r} ${o}`:o!==void 0?String(o):a!==void 0&&r?`${a} ${r}`:r}function Ne(e,t){if(!e)return"";let o=De(e,t);if(!o)return e.raw?.trim()??"";if((e.qualifier==="between"||e.qualifier==="from_to")&&e.end){let n=De(e.end,t);if(n)return`${o}${t.qualAnd}${n}`}switch(e.qualifier){case"about":case"estimated":case"calculated":return`${t.qualAbout} ${o}`;case"before":return`${t.qualBefore} ${o}`;case"after":return`${t.qualAfter} ${o}`;default:return o}}function Ze(e){if(!e)return null;if(typeof e.year=="number"&&Number.isFinite(e.year)){let t=typeof e.month=="number"&&e.month>=1&&e.month<=12?e.month:0,o=typeof e.day=="number"&&e.day>=1&&e.day<=31?e.day:0;return e.year*1e4+t*100+o}if(e.raw){let t=/\b(\d{3,4})\b/.exec(e.raw);if(t)return Number(t[1])*1e4}return null}function Qe(e,t){let o=e.name?.full?.trim()??"",n=e.name?.given?.trim()??"",a=e.name?.surname?.trim()??"";if(!n&&!a&&o){let r=o.split(/\s+/);r.length===1?n=r[0]:(a=r[r.length-1],n=r.slice(0,-1).join(" "))}return{firstName:n,lastName:a,fullName:o||[n,a].filter(Boolean).join(" ")||t}}function $e(e,t){if(!e)return[];let o=[];if(t&&o.push(t),e.raw&&o.push(e.raw),typeof e.year=="number"&&Number.isFinite(e.year)&&(o.push(String(e.year)),typeof e.month=="number"&&e.month>=1&&e.month<=12)){let n=String(e.month).padStart(2,"0");if(o.push(`${e.year}-${n}`),typeof e.day=="number"&&e.day>=1&&e.day<=31){let a=String(e.day).padStart(2,"0");o.push(`${e.year}-${n}-${a}`),o.push(`${a}.${n}.${e.year}`)}}return e.end?.year!==void 0&&Number.isFinite(e.end.year)&&o.push(String(e.end.year)),o}function Ye(e,t){let{firstName:o,lastName:n,fullName:a}=Qe(e,t.unnamedPerson),r=(e.alternateNames??[]).map(g=>g?.full?.trim()||[g?.given,g?.surname].filter(Boolean).join(" ").trim()).filter(Boolean),l=Ne(e.birth?.date,t),p=Ne(e.death?.date,t),d=e.birth?.place?.trim()??"",m=e.death?.place?.trim()??"",h=[o,n,a,...r,e.id,...$e(e.birth?.date,l),d,...$e(e.death?.date,p),m];return{id:e.id,firstName:o,lastName:n,fullName:a,alternateNames:r,sex:ee(e.sex),birthDateText:l,birthSortKey:Ze(e.birth?.date),birthPlace:d,deathDateText:p,deathPlace:m,searchHaystack:Re(h.filter(Boolean).join(" "))}}function Ae(e,t){return e.individuals.map(o=>Ye(o,t))}function fe(...e){let t=new Map,o=new Map;for(let n of e){for(let a of n.individuals??[]){let r=t.get(a.id);r?t.set(a.id,{...r,...a,birth:a.birth??r.birth,death:a.death??r.death,alternateNames:a.alternateNames??r.alternateNames}):t.set(a.id,a)}for(let a of n.families??[])o.set(a.id,a)}return{individuals:[...t.values()],families:[...o.values()]}}function K(e,t,o,n){let a=e.length===0,r=t.length===0;return a&&r?0:a?1:r?-1:o.compare(e,t)*n}function pe(e,t,o){return e===null&&t===null?0:e===null?1:t===null?-1:(e-t)*o}function Be(e,t,o,n){let a=new Intl.Collator(n||"en",{sensitivity:"base",numeric:!0}),r=o==="desc"?-1:1;return[...e].sort((l,p)=>{let d=0;return t==="lastName"?d=K(l.lastName,p.lastName,a,r)||K(l.firstName,p.firstName,a,1)||pe(l.birthSortKey,p.birthSortKey,1):t==="firstName"?d=K(l.firstName,p.firstName,a,r)||K(l.lastName,p.lastName,a,1)||pe(l.birthSortKey,p.birthSortKey,1):d=pe(l.birthSortKey,p.birthSortKey,r)||K(l.lastName,p.lastName,a,1)||K(l.firstName,p.firstName,a,1),d||a.compare(l.id,p.id)})}function Te(e){let{sortedRows:t,query:o,selectedPersonId:n}=e,a=Re(o),r=a.length>0,l;if(!r)l=t;else{let d=a.split(" ").filter(Boolean);l=[];for(let m=0;m<t.length;m++){let h=t[m],g=!0;for(let E=0;E<d.length;E++)if(!h.searchHaystack.includes(d[E])){g=!1;break}g&&l.push(h)}}let p=null;return r&&n&&(l.some(m=>m.id===n)||(p=t.find(m=>m.id===n)??null)),{matched:l,outsideFilterSelected:p,totalCount:t.length,hasFilter:r}}var F=33,et=12,tt=50,rt=["lastName","firstName","birthDate","birthPlace","deathDate","deathPlace"],me={lastName:{weight:18,minPx:95},firstName:{weight:16,minPx:85},birthDate:{weight:13,minPx:88},birthPlace:{weight:23,minPx:115},deathDate:{weight:13,minPx:88},deathPlace:{weight:23,minPx:115},fullName:{weight:100,minPx:140}},he=32,ot='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>';function Me(e){return!e.lastName&&!e.firstName}function be(e){return e.find(t=>t==="lastName"||t==="firstName"||t==="fullName")}function ge(e,t,o,n){return t===o&&Me(e)?n.unnamedPerson:at(e,t)}function W(e){let t=rt.filter(o=>e[o]);return t.length>0?t:["fullName"]}function xe(e,t){switch(e){case"lastName":return t.colLastName;case"firstName":return t.colFirstName;case"birthDate":return t.colBirthDate;case"birthPlace":return t.colBirthPlace;case"deathDate":return t.colDeathDate;case"deathPlace":return t.colDeathPlace;case"fullName":return t.colNameFallback}}function nt(e){return e==="lastName"||e==="firstName"||e==="birthDate"?e:null}function at(e,t){switch(t){case"lastName":return e.lastName;case"firstName":return e.firstName;case"birthDate":return e.birthDateText;case"birthPlace":return e.birthPlace;case"deathDate":return e.deathDateText;case"deathPlace":return e.deathPlace;case"fullName":return e.fullName}}function Fe(e){let t=W(e),o=t.reduce((r,l)=>r+me[l].weight,0),n=t.reduce((r,l)=>r+me[l].minPx,0)+he,a=t.map(r=>{let l=(me[r].weight/o*100).toFixed(2);return`<col style="width:calc((100% - ${he}px) * ${l} / 100)">`});return a.push(`<col style="width:${he}px">`),{colGroupHtml:a.join(""),minWidthPx:n}}function Ie(e,t){let n=W(e.columns).map(a=>{let r=xe(a,t),l=nt(a);if(!l)return`<th scope="col"><span class="pl-th-label">${S(r)}</span></th>`;let p=e.sortBy===l,d=p?e.sortDirection==="asc"?"ascending":"descending":"none",m=p?e.sortDirection==="asc"?"\u25B2":"\u25BC":"\u21C5",h=p&&e.sortDirection==="asc"?t.sortDescTitle(r):t.sortAscTitle(r);return`<th scope="col" aria-sort="${d}"><button type="button" class="pl-sort-btn" data-sort-field="${l}" title="${S(h)}"><span>${S(r)}</span><span class="pl-sort-icon" aria-hidden="true">${m}</span></button></th>`});return n.push(`<th scope="col" class="pl-col-actions" aria-label="${S(t.colActions)}"></th>`),`<tr>${n.join("")}</tr>`}function He(e){let{totalRows:t,scrollTop:o,viewportHeight:n,headerHeight:a}=e,r=e.footerHeight??0,l=e.overscan??et;if(t===0)return{startIndex:0,endIndex:0,topSpacerPx:0,bottomSpacerPx:0};let p=Math.max(0,o),d=Math.max(F*10,n-a-r),m=Math.max(0,Math.floor(p/F)-l),h=Math.min(t,Math.ceil((p+d)/F)+l);return{startIndex:m,endIndex:h,topSpacerPx:m*F,bottomSpacerPx:Math.max(0,(t-h)*F)}}function Oe(e){let{display:t,selectedPersonId:o,currentScrollTop:n,viewportHeight:a,headerHeight:r}=e,l=e.footerHeight??0;if(!o||t.outsideFilterSelected?.id===o)return null;let p=t.matched.findIndex(g=>g.id===o);if(p===-1)return null;let d=p*F,m=d+F,h=Math.max(F,a-r-l);return d>=n&&m<=n+h?null:Math.max(0,d-Math.max(0,(h-F)/2))}function ze(e,t,o,n=F,a=tt){return o!=="smooth"?o:Math.abs(t-e)/n<=a?"smooth":"auto"}function _e(e){let{row:t,cols:o,isSelected:n,isRoot:a,isOutsideFilter:r,strings:l}=e,p=["pl-row"];n&&p.push("pl-selected"),a&&p.push("pl-root-person"),r&&p.push("pl-outside-filter");let d=be(o),m=Me(t),h=o.map((E,y)=>{let z=ge(t,E,d,l),D=S(z),x=E==="birthDate"||E==="deathDate",i=E==="birthPlace"||E==="deathPlace",s=E===d&&m,w=[];x?w.push("pl-cell-date"):i&&w.push("pl-cell-muted"),s&&w.push("pl-cell-unnamed");let A=w.join(" "),$=z?` title="${D}"`:"";if(y===0&&(a||r)){let N=[];return a&&N.push(`<span class="pl-root-badge" title="${S(l.currentRootTitle)}">${S(l.currentRootBadge)}</span>`),r&&N.push(`<span class="pl-outside-badge" title="${S(l.outsideFilterTitle)}">${S(l.outsideFilterBadge)}</span>`),`<td class="${A}"${$}><span class="pl-cell-primary"><span class="pl-cell-text">${D}</span>${N.join("")}</span></td>`}return`<td class="${A}"${$}>${D}</td>`});a?h.push('<td class="pl-col-actions"></td>'):h.push(`<td class="pl-col-actions"><button type="button" class="pl-root-btn" data-root-person-id="${S(t.id)}" title="${S(l.setRootAction)}" aria-label="${S(l.setRootAction)}">${ot}</button></td>`);let g=S(ee(t.sex));return`<tr class="${p.join(" ")}" data-person-id="${S(t.id)}" data-sex="${g}"${n?' aria-selected="true"':""}${a?' data-root="true"':""}${r?' data-outside-filter="true"':""}>${h.join("")}</tr>`}function qe(e){let{display:t,options:o,rootPersonId:n=null,strings:a}=e;if(!t.outsideFilterSelected)return"";let r=W(o.columns);return _e({row:t.outsideFilterSelected,cols:r,isSelected:!0,isRoot:t.outsideFilterSelected.id===n,isOutsideFilter:!0,strings:a})}function je(e){let{display:t,options:o,selectedPersonId:n,rootPersonId:a=null,strings:r,virtualRange:l}=e,p=W(o.columns),d=p.length+1;if(t.totalCount===0)return`<tr><td colspan="${d}" class="pl-empty-cell">${S(r.noPeople)}</td></tr>`;if(t.matched.length===0)return`<tr><td colspan="${d}" class="pl-empty-cell">${S(r.noMatches)}</td></tr>`;let m=[],h=l?l.startIndex:0,g=l?l.endIndex:t.matched.length;l&&l.topSpacerPx>0&&m.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${d}" style="height:${l.topSpacerPx}px"></td></tr>`);for(let E=h;E<g;E++){let y=t.matched[E];m.push(_e({row:y,cols:p,isSelected:y.id===n,isRoot:y.id===a,isOutsideFilter:!1,strings:r}))}return l&&l.bottomSpacerPx>0&&m.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${d}" style="height:${l.bottomSpacerPx}px"></td></tr>`),m.join("")}function Ue(e){let{display:t,options:o,strings:n,locale:a="en",treeLabel:r,query:l}=e,p=W(o.columns),d=be(p),m=r?`${r} \u2014 ${n.title}`:n.title,h=n.printSubtitle(t.matched.length,t.totalCount,l.trim()),g=p.map(y=>`<th>${S(xe(y,n))}</th>`).join(""),E=t.matched.map(y=>{let z=S(ee(y.sex)),D=o.colorBySex?` class="sex-${z}"`:"",x=p.map(i=>`<td>${S(ge(y,i,d,n))}</td>`).join("");return`<tr${D}>${x}</tr>`}).join("");return`<!DOCTYPE html>
<html lang="${S(a||"en")}">
<head>
<meta charset="utf-8">
<title>${S(m)}</title>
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
  <h1>${S(m)}</h1>
  <p>${S(h)}</p>
  <table>
    <thead><tr>${g}</tr></thead>
    <tbody>${E}</tbody>
  </table>
</body>
</html>`}var it={title:"Person List",searchPlaceholder:"Filter by name, date, or place\u2026",searchAriaLabel:"Filter people by name, date, or place",clearSearch:"Clear filter",matchCount:(e,t)=>`${e} of ${t}`,totalCount:e=>e===1?"1 person":`${e} people`,colLastName:"Last name",colFirstName:"First name",colBirthDate:"Birth date",colBirthPlace:"Birth place",colDeathDate:"Death date",colDeathPlace:"Death place",colNameFallback:"Name",colActions:"Actions",unnamedPerson:"N.N.",currentRootBadge:"Root",currentRootTitle:"Current root person in the chart",outsideFilterBadge:"Not in filter",outsideFilterTitle:"Currently selected person does not match the active filter",setRootAction:"Show chart for this person",noPeople:"No people to display.",noMatches:"No people match your filter.",partialNotice:"Showing loaded profiles only (partial dataset).",dismissNotice:"Dismiss",sortAscTitle:e=>`Sort by ${e} (ascending)`,sortDescTitle:e=>`Sort by ${e} (descending)`,sectionColumns:"Columns",sectionAppearance:"Appearance",fieldColorBySex:"Color-code by sex",qualAbout:"abt",qualBefore:"bef",qualAfter:"aft",qualAnd:"\u2013",monthsShort:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],printSubtitle:(e,t,o)=>o?`Showing ${e} of ${t} people matching \u201C${o}\u201D`:`${t} ${t===1?"person":"people"}`},lt={title:"Lista os\xF3b",searchPlaceholder:"Filtruj po nazwisku, imieniu, dacie lub miejscu\u2026",searchAriaLabel:"Filtruj osoby po nazwisku, imieniu, dacie lub miejscu",clearSearch:"Wyczy\u015B\u0107 filtr",matchCount:(e,t)=>`${e} z ${t}`,totalCount:e=>{if(e===1)return"1 osoba";let t=e%10,o=e%100;return t>=2&&t<=4&&(o<12||o>14)?`${e} osoby`:`${e} os\xF3b`},colLastName:"Nazwisko",colFirstName:"Imi\u0119",colBirthDate:"Data ur.",colBirthPlace:"Miejsce ur.",colDeathDate:"Data zm.",colDeathPlace:"Miejsce zm.",colNameFallback:"Osoba",colActions:"Akcje",unnamedPerson:"N.N.",currentRootBadge:"G\u0142\xF3wna",currentRootTitle:"Aktualna osoba g\u0142\xF3wna na wykresie",outsideFilterBadge:"Poza filtrem",outsideFilterTitle:"Aktualnie wybrana osoba nie pasuje do aktywnego filtra",setRootAction:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",noPeople:"Brak os\xF3b do wy\u015Bwietlenia.",noMatches:"Brak os\xF3b pasuj\u0105cych do filtra.",partialNotice:"Pokazano tylko wczytane profile (cz\u0119\u015Bciowy zestaw danych).",dismissNotice:"Zamknij",sortAscTitle:e=>`Sortuj wed\u0142ug: ${e} (rosn\u0105co)`,sortDescTitle:e=>`Sortuj wed\u0142ug: ${e} (malej\u0105co)`,sectionColumns:"Kolumny",sectionAppearance:"Wygl\u0105d",fieldColorBySex:"Koloruj wed\u0142ug p\u0142ci",qualAbout:"ok.",qualBefore:"przed",qualAfter:"po",qualAnd:"\u2013",monthsShort:["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","pa\u017A","lis","gru"],printSubtitle:(e,t,o)=>o?`Pokazano ${e} z ${t} os\xF3b dla filtra \u201E${o}\u201D`:`Liczba os\xF3b: ${t}`};function q(e){return e.toLowerCase().startsWith("pl")?lt:it}var ae={showLastName:!0,showFirstName:!0,showBirthDate:!0,showBirthPlace:!0,showDeathDate:!0,showDeathPlace:!1,colorBySex:!0};function we(e){let t=q(e);return{sections:[{id:"columns",title:t.sectionColumns,fields:[{key:"showBirthPlace",type:"boolean",label:t.colBirthPlace,default:!0},{key:"showDeathPlace",type:"boolean",label:t.colDeathPlace,default:!1},{key:"showBirthDate",type:"boolean",label:t.colBirthDate,default:!0},{key:"showDeathDate",type:"boolean",label:t.colDeathDate,default:!0},{key:"showLastName",type:"boolean",label:t.colLastName,default:!0},{key:"showFirstName",type:"boolean",label:t.colFirstName,default:!0}]},{id:"appearance",title:t.sectionAppearance,fields:[{key:"colorBySex",type:"boolean",label:t.fieldColorBySex,default:!0}]}]}}function ye(e){return e==="firstName"||e==="birthDate"||e==="lastName"?e:"lastName"}function Ve(e){return e==="desc"?"desc":"asc"}function G(e,t){return{sortBy:t?.sortBy??"lastName",sortDirection:t?.sortDirection??"asc",columns:{lastName:!!(e.showLastName??!0),firstName:!!(e.showFirstName??!0),birthDate:!!(e.showBirthDate??!0),birthPlace:!!(e.showBirthPlace??!0),deathDate:!!(e.showDeathDate??!0),deathPlace:!!(e.showDeathPlace??!1)},colorBySex:!!(e.colorBySex??!0)}}var Ke=`:root {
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
  --pl-surface: var(--oaks-canvas, #1e293b);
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
    border-color: var(--pl-accent);
    background: var(--pl-accent);
    font-size: 0;
    line-height: 0;
    overflow: hidden;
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
  width: 30px;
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
`;function ct(){let e=null,t="en",o="light",n=!0,a=!1,r=!1,l="",p=null,d=null,m={...ae},h=null,g="",E=!1,y=de(),z=de(),D={individuals:[],families:[]},x=[],i=[],s={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},w=null,A=0,$=null,N=null,k=null,B=null,j=null,O=null,P=null,R=null,X=null,I=null,H=null,T=null,te=null;function J(c){(c.complete===!1||c.scope?.truncated===!0)&&(a=!0)}function re(){e?.setPluginState({...h?{sortBy:h.sortBy,sortDirection:h.sortDirection}:{},searchQuery:g})}async function ve(c,b){await y.run(async u=>{if(n){let M=await c.getAll({signal:u.signal});if(!u.isCurrent()||r)return;J(M),D=M.data,Z();return}if(!b){Z();return}let[C,L,f]=await Promise.allSettled([c.getAncestors({personId:b,generations:4},{signal:u.signal}),c.getDescendants({personId:b,generations:3},{signal:u.signal}),c.getPeople({ids:[b],depth:2,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:u.signal})]);if(!u.isCurrent()||r)return;let v=[];C.status==="fulfilled"&&(J(C.value),v.push(C.value.data)),L.status==="fulfilled"&&(J(L.value),v.push(L.value.data)),f.status==="fulfilled"&&(J(f.value),v.push(f.value.data)),D=fe(D,...v),Z()})}async function We(c,b){r||n||!b||D.individuals.some(u=>u.id===b)||await z.run(async u=>{try{let C=await c.getPeople({ids:[b],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:u.signal});if(!u.isCurrent()||r)return;J(C),D=fe(D,C.data),Z()}catch(C){if(ce(C))return}})}function Z(){x=Ae(D,q(t)),ke()}function ke(){let c=G(m,h);i=Be(x,c.sortBy,c.sortDirection,t)}function Se(){r||(Ee(o),se(Ke,"person-list-oaks-style"))}function Pe(){if(r||N)return;let c=document.getElementById("app")??document.body;N=document.createElement("div"),N.className="pl-root";let b=document.createElement("div");b.className="pl-search-bar";let u=document.createElement("div");u.className="pl-search-field",u.innerHTML='<svg class="pl-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',k=document.createElement("input"),k.type="text",k.className="pl-search-input",k.autocomplete="off",k.spellcheck=!1,B=document.createElement("button"),B.type="button",B.className="pl-search-clear",B.textContent="\xD7",u.appendChild(k),u.appendChild(B),j=document.createElement("span"),j.className="pl-count",b.appendChild(u),b.appendChild(j),O=document.createElement("div"),O.className="pl-notice",O.setAttribute("role","status"),P=document.createElement("div"),P.className="pl-table-wrap",P.tabIndex=0,R=document.createElement("table"),R.className="pl-table",R.setAttribute("role","grid"),X=document.createElement("colgroup"),I=document.createElement("thead"),H=document.createElement("tbody"),T=document.createElement("tfoot"),R.appendChild(X),R.appendChild(I),R.appendChild(H),R.appendChild(T),P.appendChild(R),N.appendChild(b),N.appendChild(O),N.appendChild(P),c.replaceChildren(N),P.addEventListener("scroll",()=>{$===null&&($=requestAnimationFrame(()=>{$=null,ne(!1)}))},{passive:!0}),typeof ResizeObserver<"u"&&(te=new ResizeObserver(()=>{ne(!1)}),te.observe(P)),k.addEventListener("input",()=>{g=k?.value??"",re(),U(!0,"auto")}),k.addEventListener("keydown",f=>{f.key==="Escape"&&g?(f.preventDefault(),g="",k&&(k.value=""),re(),U(!0,"auto")):f.key==="ArrowDown"?(f.preventDefault(),oe(1)):f.key==="ArrowUp"?(f.preventDefault(),oe(-1)):f.key==="Enter"&&d&&(f.preventDefault(),e?.setRootPerson(d))}),B.addEventListener("click",()=>{g="",k&&(k.value="",k.focus()),re(),U(!0,"auto")}),I.addEventListener("click",f=>{let v=f.target?.closest("[data-sort-field]");if(!v)return;let M=ye(v.dataset.sortField),V=G(m,h),Y=V.sortBy===M&&V.sortDirection==="asc"?"desc":"asc";h={sortBy:M,sortDirection:Y},re(),ke(),Q(!0,"auto")});let C=f=>{let v=f.target?.closest("[data-root-person-id]");if(v?.dataset.rootPersonId){f.stopPropagation();let Y=v.dataset.rootPersonId;ie(Y),e?.selectPerson(Y),e?.setRootPerson(Y);return}let V=f.target?.closest("tr[data-person-id]")?.dataset.personId;V&&(ie(V),e?.selectPerson(V))},L=f=>{if(f.target?.closest("[data-root-person-id]"))return;let M=f.target?.closest("tr[data-person-id]")?.dataset.personId;M&&(window.getSelection()?.removeAllRanges(),ie(M),e?.setRootPerson(M))};H.addEventListener("click",C),H.addEventListener("dblclick",L),T.addEventListener("click",C),T.addEventListener("dblclick",L),P.addEventListener("keydown",f=>{let v=f.target,M=!!v?.closest("button, input, a, select, textarea");f.key==="ArrowDown"?(f.preventDefault(),oe(1)):f.key==="ArrowUp"?(f.preventDefault(),oe(-1)):f.key==="Enter"&&d&&!M?(f.preventDefault(),e?.setRootPerson(d)):f.key==="/"&&k&&!v?.closest("input, textarea")&&(f.preventDefault(),k.focus(),k.select())})}function ie(c){if(d=c,!H)return;!(s.outsideFilterSelected?.id===c)&&s.outsideFilterSelected&&(s={...s,outsideFilterSelected:null},T&&(T.innerHTML=""));for(let u of H.querySelectorAll("tr.pl-selected"))u.dataset.personId!==c&&(u.classList.remove("pl-selected"),u.removeAttribute("aria-selected"));for(let u of H.querySelectorAll("tr[data-person-id]"))if(u.dataset.personId===c){u.classList.add("pl-selected"),u.setAttribute("aria-selected","true");return}}function Ce(c,b="auto"){if(!P)return;let u=s.outsideFilterSelected?F:0,C=Math.max(0,P.clientHeight-(I?I.offsetHeight:0)-u),L=Math.max(0,s.matched.length*F-C);if(P.scrollTop>L&&(P.scrollTop=L),c){let f=Oe({display:s,selectedPersonId:d,currentScrollTop:P.scrollTop,viewportHeight:P.clientHeight,headerHeight:I?I.offsetHeight:0,footerHeight:u});if(f!==null){let v=Math.min(f,L);ze(P.scrollTop,v,b)==="smooth"&&typeof P.scrollTo=="function"?P.scrollTo({top:v,behavior:"smooth"}):P.scrollTop=v}}}function oe(c){let b=[...s.matched];if(s.outsideFilterSelected&&b.push(s.outsideFilterSelected),b.length===0)return;let u=d?b.findIndex(f=>f.id===d):-1,C=u===-1?c>0?0:b.length-1:Math.max(0,Math.min(b.length-1,u+c)),L=b[C];!L||L.id===d||(d=L.id,s.outsideFilterSelected&&L.id!==s.outsideFilterSelected.id&&(s={...s,outsideFilterSelected:null}),e?.selectPerson(L.id),Ce(!0,"auto"),ne(!0))}function ne(c){if(r||!H||!P)return;let b=G(m,h),u=q(t),C=document.activeElement,L=!!(c&&C&&T?.contains(C));c&&T&&(T.innerHTML=qe({display:s,options:b,rootPersonId:p,strings:u}));let f=He({totalRows:s.matched.length,scrollTop:P.scrollTop,viewportHeight:P.clientHeight,headerHeight:I?I.offsetHeight:0,footerHeight:T?T.offsetHeight:0});if(!c&&w&&w.startIndex===f.startIndex&&w.endIndex===f.endIndex&&w.topSpacerPx===f.topSpacerPx&&w.bottomSpacerPx===f.bottomSpacerPx){L&&P.focus();return}let v=!!(C&&H.contains(C));w=f,H.innerHTML=je({display:s,options:b,selectedPersonId:d,rootPersonId:p,strings:u,virtualRange:f}),(v||L)&&P.focus()}function U(c,b="auto"){if(r)return;Pe();let u=q(t);B&&B.classList.toggle("visible",g.length>0),s=Te({sortedRows:i,query:g,selectedPersonId:d}),R&&(R.style.minWidth=s.matched.length===0?"100%":`${A}px`),j&&(j.textContent=s.hasFilter?u.matchCount(s.matched.length,s.totalCount):u.totalCount(s.totalCount)),Ce(c,b),ne(!0)}function Q(c,b="auto"){if(r)return;Pe(),Se();let u=q(t),C=G(m,h);if(N&&(N.dataset.colorBySex=String(C.colorBySex)),R&&R.setAttribute("aria-label",u.title),k&&(k.placeholder=u.searchPlaceholder,k.setAttribute("aria-label",u.searchAriaLabel),k.value!==g&&(k.value=g)),B&&(B.title=u.clearSearch,B.setAttribute("aria-label",u.clearSearch)),O){let L=a&&x.length>0&&!E;if(O.classList.toggle("visible",L),L){O.replaceChildren();let f=document.createElement("span");f.textContent=u.partialNotice;let v=document.createElement("button");v.type="button",v.className="pl-notice-close",v.textContent="\xD7",v.title=u.dismissNotice,v.setAttribute("aria-label",u.dismissNotice),v.addEventListener("click",()=>{E=!0,O?.classList.remove("visible")}),O.append(f,v)}else O.replaceChildren()}if(X&&R){let{colGroupHtml:L,minWidthPx:f}=Fe(C.columns);X.innerHTML=L,A=f,R.style.minWidth=`${f}px`}I&&(I.innerHTML=Ie(C,u)),U(c,b)}return{async onInit(c,b){r=!1,e=b,t=c.locale,o=c.theme,n=!!(c.sourceInfo?.isEager??!0),a=!n,l=c.sourceInfo?.label??"",p=c.rootPersonId,d=c.selectedPersonId??c.rootPersonId,m=ue(ae,c.settings),E=!1;let u=c.pluginState;return h=u&&(u.sortBy!==void 0||u.sortDirection!==void 0)?{sortBy:ye(u.sortBy),sortDirection:Ve(u.sortDirection)}:null,g=typeof u?.searchQuery=="string"?u.searchQuery:"",await ve(b,d??p),r||Q(!0,"auto"),{settingsSchema:we(t),supportedExports:["print-html"]}},async onRootPersonChange(c,b){r||(p=c,d||(d=c),n?U(!0,"smooth"):(await ve(b,c),r||Q(!0,"smooth")))},async onSelectedPersonChange(c,b){if(r)return;let u=c===d;d=c,!(!n&&(await We(b,c),r||d!==c))&&(u&&(H?.querySelector("tr.pl-selected")||T?.querySelector("tr.pl-selected"))||U(!0,"smooth"))},onSettingsChange(c){r||(m=ue(ae,c),Q(!0,"auto"))},onLocaleChange(c,b){r||(t=c,b.setSettingsSchema(we(t)),Z(),Q(!1))},onThemeChange(c){r||(o=c,Se())},async onExport(c){if(c!=="print-html")throw new Error(`Unsupported export format: ${c}`);let b=G(m,h);return{mimeType:"text/html",data:Ue({display:s,options:b,strings:q(t),locale:t,treeLabel:l,query:g}),filename:"person-list.html"}},onDestroy(){r=!0,y.cancel(),z.cancel(),$!==null&&(cancelAnimationFrame($),$=null),te?.disconnect(),te=null;let c=document.getElementById("app");c?c.replaceChildren():N?.remove(),document.getElementById("person-list-oaks-style")?.remove(),N=null,k=null,B=null,j=null,O=null,P=null,R=null,X=null,I=null,H=null,T=null,e=null,D={individuals:[],families:[]},x=[],i=[],s={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},w=null,A=0}}}var dt=typeof globalThis<"u"&&("__vitest_worker__"in globalThis||!!globalThis.process?.env?.VITEST);!dt&&typeof window<"u"&&Le(ct());})();
