"use strict";(()=>{var O=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},de=new Map;function $e(e,t){let r=null,n=!1,a=0,o=null,i=new Map,l=new Set,c=null,u=(f,s)=>{!r||n||(s&&s.length>0?r.postMessage(f,s):r.postMessage(f))},p=f=>u(f),y=(f,s,d)=>{if(n||!r)return Promise.reject(new O({code:"CANCELLED",message:"Plugin session is not active"}));if(d?.aborted)return Promise.reject(new O({code:"CANCELLED",message:"Request aborted"}));let g=`p_${++a}`;return new Promise((I,H)=>{let K;if(d){let Ne=()=>{i.get(g)&&(i.delete(g),p({kind:"notification",method:"cancelRequest",params:{requestId:g}}),H(new O({code:"CANCELLED",message:"Request cancelled"})))};d.addEventListener("abort",Ne,{once:!0}),K=()=>d.removeEventListener("abort",Ne)}i.set(g,{resolve:I,reject:H,cleanupAbort:K}),u({kind:"request",requestId:g,method:f,params:s})})},k=f=>({get init(){return o??f},getPeople:(s,d)=>y("getPeople",s,d?.signal),getAncestors:(s,d)=>y("getAncestors",s,d?.signal),getDescendants:(s,d)=>y("getDescendants",s,d?.signal),getAll:s=>y("getAll",{},s?.signal),getMedia:(s,d)=>y("getMedia",s,d?.signal),async getMediaObjectUrl(s,d){let g=await y("getMedia",{mediaId:s,maxWidth:d?.maxWidth,maxHeight:d?.maxHeight},d?.signal),I=new Blob([g.data],{type:g.mimeType||"application/octet-stream"}),H=URL.createObjectURL(I);return l.add(H),de.set(H,I),H},revokeMediaObjectUrl(s){if(l.delete(s)){de.delete(s);try{URL.revokeObjectURL(s)}catch{}}},openPersonLink:(s,d)=>y("openPersonLink",{personId:s,url:d}),selectPerson:s=>p({kind:"notification",method:"selectPerson",params:{personId:s}}),setRootPerson:s=>p({kind:"notification",method:"requestRootPerson",params:{personId:s}}),setPluginState:s=>p({kind:"notification",method:"updatePluginState",params:{pluginState:s}}),setSettingsSchema:s=>p({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:s}}),reportFatalError:(s,d)=>p({kind:"notification",method:"fatalError",params:{message:s,stack:d}})}),h=null,U=async f=>{if(n)return;let s=f.data;if(!(!s||typeof s!="object")){if(s.kind==="response"){let d=i.get(s.requestId);if(!d)return;i.delete(s.requestId),d.cleanupAbort?.();let g=s.payload;g.ok?d.resolve(g.result):d.reject(new O(g.error));return}if(s.kind==="request"&&s.method==="export"){if(!h||!e.onExport){u({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${s.params.format}" is not implemented`}}});return}try{let d=await e.onExport(s.params.format,s.params.options,h),g=d.data instanceof ArrayBuffer?[d.data]:[];u({kind:"response",requestId:s.requestId,payload:{ok:!0,result:d}},g)}catch(d){let g=d instanceof Error?d.message:String(d);u({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:g}}})}return}if(s.kind==="notification")try{switch(s.method){case"init":{o=s.params,h=k(s.params);let d=await e.onInit(s.params,h);p({kind:"notification",method:"ready",params:d});break}case"setRootPerson":{o&&(o={...o,rootPersonId:s.params.personId}),h&&e.onRootPersonChange&&await e.onRootPersonChange(s.params.personId,h);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:s.params.personId}),h&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(s.params.personId,h);break}case"setSettings":{o&&(o={...o,settings:s.params.settings}),h&&e.onSettingsChange&&await e.onSettingsChange(s.params.settings,h);break}case"setLocale":{o&&(o={...o,locale:s.params.locale}),h&&e.onLocaleChange&&await e.onLocaleChange(s.params.locale,h);break}case"setTheme":{o&&(o={...o,theme:s.params.theme}),h&&e.onThemeChange&&await e.onThemeChange(s.params.theme,h);break}case"cancelRequest":break}}catch(d){let g=d instanceof Error?d.message:String(d),I=d instanceof Error?d.stack:void 0;p({kind:"notification",method:"fatalError",params:{message:g,stack:I}})}}},A=f=>{r||n||(r=f,r.onmessage=s=>{U(s)},r.start(),p({kind:"notification",method:"booted"}))};if(t?.port)A(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)A(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(A),c=f=>{if(f.source!==window.parent)return;let s=f.data;!s||s.type!=="oaks:bootstrap"||s.protocolVersion!=="1"||!f.ports?.[0]||(c&&(window.removeEventListener("message",c),c=null),A(f.ports[0]))},window.addEventListener("message",c);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!n){n=!0,c&&typeof window<"u"&&(window.removeEventListener("message",c),c=null);for(let[,f]of i)f.cleanupAbort?.(),f.reject(new O({code:"CANCELLED",message:"Plugin destroyed"}));i.clear();for(let f of l){de.delete(f);try{URL.revokeObjectURL(f)}catch{}}if(l.clear(),r){try{r.close()}catch{}r=null}e.onDestroy?.()}}}}var it={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function m(e){return e.replace(/[&<>"']/g,t=>it[t]??t)}function ue(e,t){if(t){let n=document.getElementById(t);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=e,n}let r=document.createElement("style");return t&&(r.id=t),r.textContent=e,(document.head??document.documentElement).appendChild(r),r}function pe(e){return!!(e instanceof O&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function fe(){let e=0,t=null,r=()=>{e+=1,t?.abort(),t=null},n=()=>{t?.abort();let a=++e,o=new AbortController;return t=o,{seq:a,signal:o.signal,isCurrent:()=>a===e&&!o.signal.aborted}};return{begin:n,cancel:r,async run(a){let o=n();try{let i=await a(o);return o.isCurrent()?i:void 0}catch(i){if(!o.isCurrent()||pe(i))return;throw i}}}}var st=`:root {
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
`;function Re(e){let t=e==="dark"?"dark":"light";ue(st,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function Y(e){return e==="M"||e==="F"||e==="X"||e==="U"?e:"U"}function Me(e){return e.toLowerCase().replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/œ/g,"oe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}function Be(e,t){let{year:r,month:n,day:a}=e;if(r===void 0&&n===void 0&&a===void 0)return"";let o=n!==void 0&&n>=1&&n<=12?t.monthsShort[n-1]:"";return a!==void 0&&o&&r!==void 0?`${a} ${o} ${r}`:o&&r!==void 0?`${o} ${r}`:r!==void 0?String(r):a!==void 0&&o?`${a} ${o}`:o}function Ae(e,t){if(!e)return"";let r=Be(e,t);if(!r)return e.raw?.trim()??"";if((e.qualifier==="between"||e.qualifier==="from_to")&&e.end){let n=Be(e.end,t);if(n)return`${r}${t.qualAnd}${n}`}switch(e.qualifier){case"about":case"estimated":case"calculated":return`${t.qualAbout} ${r}`;case"before":return`${t.qualBefore} ${r}`;case"after":return`${t.qualAfter} ${r}`;default:return r}}function lt(e){if(!e)return null;if(typeof e.year=="number"&&Number.isFinite(e.year)){let t=typeof e.month=="number"&&e.month>=1&&e.month<=12?e.month:0,r=typeof e.day=="number"&&e.day>=1&&e.day<=31?e.day:0;return e.year*1e4+t*100+r}if(e.raw){let t=/\b(\d{3,4})\b/.exec(e.raw);if(t)return Number(t[1])*1e4}return null}function ct(e,t){let r=e.name?.full?.trim()??"",n=e.name?.given?.trim()??"",a=e.name?.surname?.trim()??"";if(!n&&!a&&r){let o=r.split(/\s+/);o.length===1?n=o[0]:(a=o[o.length-1],n=o.slice(0,-1).join(" "))}return{firstName:n,lastName:a,fullName:r||[n,a].filter(Boolean).join(" ")||t}}function Te(e,t){if(!e)return[];let r=[];if(t&&r.push(t),e.raw&&r.push(e.raw),typeof e.year=="number"&&Number.isFinite(e.year)&&(r.push(String(e.year)),typeof e.month=="number"&&e.month>=1&&e.month<=12)){let n=String(e.month).padStart(2,"0");if(r.push(`${e.year}-${n}`),typeof e.day=="number"&&e.day>=1&&e.day<=31){let a=String(e.day).padStart(2,"0");r.push(`${e.year}-${n}-${a}`),r.push(`${a}.${n}.${e.year}`)}}return e.end?.year!==void 0&&Number.isFinite(e.end.year)&&r.push(String(e.end.year)),r}function dt(e,t){let{firstName:r,lastName:n,fullName:a}=ct(e,t.unnamedPerson),o=(e.alternateNames??[]).map(y=>y?.full?.trim()||[y?.given,y?.surname].filter(Boolean).join(" ").trim()).filter(Boolean),i=Ae(e.birth?.date,t),l=Ae(e.death?.date,t),c=e.birth?.place?.trim()??"",u=e.death?.place?.trim()??"",p=[r,n,a,...o,e.id,...Te(e.birth?.date,i),c,...Te(e.death?.date,l),u];return{id:e.id,firstName:r,lastName:n,fullName:a,alternateNames:o,sex:Y(e.sex),birthDateText:i,birthSortKey:lt(e.birth?.date),birthPlace:c,deathDateText:l,deathPlace:u,searchHaystack:Me(p.filter(Boolean).join(" "))}}function Fe(e,t){return e.individuals.map(r=>dt(r,t))}function he(...e){let t=new Map,r=new Map;for(let n of e){for(let a of n.individuals??[]){let o=t.get(a.id);o?t.set(a.id,{...o,...a,birth:a.birth??o.birth,death:a.death??o.death,alternateNames:a.alternateNames??o.alternateNames}):t.set(a.id,a)}for(let a of n.families??[])r.set(a.id,a)}return{individuals:[...t.values()],families:[...r.values()]}}function V(e,t,r,n){let a=e.length===0,o=t.length===0;return a&&o?0:a?1:o?-1:r.compare(e,t)*n}function me(e,t,r){return e===null&&t===null?0:e===null?1:t===null?-1:(e-t)*r}function Ie(e,t,r,n){let a=new Intl.Collator(n||"en",{sensitivity:"base",numeric:!0}),o=r==="desc"?-1:1;return[...e].sort((i,l)=>{let c=0;return t==="lastName"?c=V(i.lastName,l.lastName,a,o)||V(i.firstName,l.firstName,a,1)||me(i.birthSortKey,l.birthSortKey,1):t==="firstName"?c=V(i.firstName,l.firstName,a,o)||V(i.lastName,l.lastName,a,1)||me(i.birthSortKey,l.birthSortKey,1):c=me(i.birthSortKey,l.birthSortKey,o)||V(i.lastName,l.lastName,a,1)||V(i.firstName,l.firstName,a,1),c||a.compare(i.id,l.id)})}function He(e){let{sortedRows:t,query:r,selectedPersonId:n}=e,a=Me(r),o=a.length>0,i;if(!o)i=t;else{let c=a.split(" ").filter(Boolean);i=[];for(let u=0;u<t.length;u++){let p=t[u],y=!0;for(let k=0;k<c.length;k++)if(!p.searchHaystack.includes(c[k])){y=!1;break}y&&i.push(p)}}let l=null;return o&&n&&(i.some(u=>u.id===n)||(l=t.find(u=>u.id===n)??null)),{matched:i,outsideFilterSelected:l,totalCount:t.length,hasFilter:o}}var P=33,ut=12,pt=50,ft=["lastName","firstName","birthDate","birthPlace","deathDate","deathPlace"],be={lastName:{weight:18,minPx:95},firstName:{weight:16,minPx:85},birthDate:{weight:13,minPx:88},birthPlace:{weight:23,minPx:115},deathDate:{weight:13,minPx:88},deathPlace:{weight:23,minPx:115},fullName:{weight:100,minPx:140}},ge=32,mt='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>';function Oe(e){return!e.lastName&&!e.firstName}function xe(e){return e.find(t=>t==="lastName"||t==="firstName"||t==="fullName")}function ye(e,t,r,n){return t===r&&Oe(e)?n.unnamedPerson:bt(e,t)}function W(e){let t=ft.filter(r=>e[r]);return t.length>0?t:["fullName"]}function we(e,t){switch(e){case"lastName":return t.colLastName;case"firstName":return t.colFirstName;case"birthDate":return t.colBirthDate;case"birthPlace":return t.colBirthPlace;case"deathDate":return t.colDeathDate;case"deathPlace":return t.colDeathPlace;case"fullName":return t.colNameFallback}}function ht(e){return e==="lastName"||e==="firstName"||e==="birthDate"?e:null}function bt(e,t){switch(t){case"lastName":return e.lastName;case"firstName":return e.firstName;case"birthDate":return e.birthDateText;case"birthPlace":return e.birthPlace;case"deathDate":return e.deathDateText;case"deathPlace":return e.deathPlace;case"fullName":return e.fullName}}function ze(e){let t=W(e),r=t.reduce((o,i)=>o+be[i].weight,0),n=t.reduce((o,i)=>o+be[i].minPx,0)+ge,a=t.map(o=>{let i=(be[o].weight/r*100).toFixed(2);return`<col style="width:calc((100% - ${ge}px) * ${i} / 100)">`});return a.push(`<col style="width:${ge}px">`),{colGroupHtml:a.join(""),minWidthPx:n}}function qe(e,t){let n=W(e.columns).map(a=>{let o=we(a,t),i=ht(a);if(!i)return`<th scope="col"><span class="pl-th-label">${m(o)}</span></th>`;let l=e.sortBy===i,c=l?e.sortDirection==="asc"?"ascending":"descending":"none",u=l?e.sortDirection==="asc"?"\u25B2":"\u25BC":"\u21C5",p=l&&e.sortDirection==="asc"?t.sortDescTitle(o):t.sortAscTitle(o);return`<th scope="col" aria-sort="${c}"><button type="button" class="pl-sort-btn" data-sort-field="${i}" title="${m(p)}"><span>${m(o)}</span><span class="pl-sort-icon" aria-hidden="true">${u}</span></button></th>`});return n.push(`<th scope="col" class="pl-col-actions" aria-label="${m(t.colActions)}"></th>`),`<tr>${n.join("")}</tr>`}function _e(e){let{totalRows:t,scrollTop:r,viewportHeight:n,headerHeight:a}=e,o=e.footerHeight??0,i=e.overscan??ut;if(t===0)return{startIndex:0,endIndex:0,topSpacerPx:0,bottomSpacerPx:0};let l=Math.max(0,r),c=Math.max(P*10,n-a-o),u=Math.max(0,Math.floor(l/P)-i),p=Math.min(t,Math.ceil((l+c)/P)+i);return{startIndex:u,endIndex:p,topSpacerPx:u*P,bottomSpacerPx:Math.max(0,(t-p)*P)}}function je(e){let{display:t,selectedPersonId:r,currentScrollTop:n,viewportHeight:a,headerHeight:o}=e,i=e.footerHeight??0;if(!r||t.outsideFilterSelected?.id===r)return null;let l=t.matched.findIndex(y=>y.id===r);if(l===-1)return null;let c=l*P,u=c+P,p=Math.max(P,a-o-i);return c>=n&&u<=n+p?null:Math.max(0,c-Math.max(0,(p-P)/2))}function Ue(e,t,r,n=P,a=pt){return r!=="smooth"?r:Math.abs(t-e)/n<=a?"smooth":"auto"}function Ke(e){let{row:t,cols:r,isSelected:n,isRoot:a,isOutsideFilter:o,strings:i}=e,l=["pl-row"];n&&l.push("pl-selected"),a&&l.push("pl-root-person"),o&&l.push("pl-outside-filter");let c=xe(r),u=Oe(t),p=r.map((k,h)=>{let U=ye(t,k,c,i),A=m(U),f=k==="birthDate"||k==="deathDate",s=k==="birthPlace"||k==="deathPlace",d=k===c&&u,g=[];f?g.push("pl-cell-date"):s&&g.push("pl-cell-muted"),d&&g.push("pl-cell-unnamed");let I=g.join(" "),H=U?` title="${A}"`:"";if(h===0&&(a||o)){let K=[];return a&&K.push(`<span class="pl-root-badge" title="${m(i.currentRootTitle)}">${m(i.currentRootBadge)}</span>`),o&&K.push(`<span class="pl-outside-badge" title="${m(i.outsideFilterTitle)}">${m(i.outsideFilterBadge)}</span>`),`<td class="${I}"${H}><span class="pl-cell-primary"><span class="pl-cell-text">${A||m(t.fullName)}</span>${K.join("")}</span></td>`}return`<td class="${I}"${H}>${A}</td>`});a?p.push('<td class="pl-col-actions"></td>'):p.push(`<td class="pl-col-actions"><button type="button" class="pl-root-btn" data-root-person-id="${m(t.id)}" title="${m(i.setRootAction)}" aria-label="${m(i.setRootAction)}">${mt}</button></td>`);let y=m(Y(t.sex));return`<tr class="${l.join(" ")}" data-person-id="${m(t.id)}" data-sex="${y}"${n?' aria-selected="true"':""}${a?' data-root="true"':""}${o?' data-outside-filter="true"':""}>${p.join("")}</tr>`}function Ve(e){let{display:t,options:r,rootPersonId:n=null,strings:a}=e;if(!t.outsideFilterSelected)return"";let o=W(r.columns);return Ke({row:t.outsideFilterSelected,cols:o,isSelected:!0,isRoot:t.outsideFilterSelected.id===n,isOutsideFilter:!0,strings:a})}function We(e){let{display:t,options:r,selectedPersonId:n,rootPersonId:a=null,strings:o,virtualRange:i}=e,l=W(r.columns),c=l.length+1;if(t.totalCount===0)return`<tr><td colspan="${c}" class="pl-empty-cell">${m(o.noPeople)}</td></tr>`;if(t.matched.length===0)return`<tr><td colspan="${c}" class="pl-empty-cell">${m(o.noMatches)}</td></tr>`;let u=[],p=i?i.startIndex:0,y=i?i.endIndex:t.matched.length;i&&i.topSpacerPx>0&&u.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${c}" style="height:${i.topSpacerPx}px"></td></tr>`);for(let k=p;k<y;k++){let h=t.matched[k];u.push(Ke({row:h,cols:l,isSelected:h.id===n,isRoot:h.id===a,isOutsideFilter:!1,strings:o}))}return i&&i.bottomSpacerPx>0&&u.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${c}" style="height:${i.bottomSpacerPx}px"></td></tr>`),u.join("")}function Ge(e){let{display:t,options:r,strings:n,locale:a="en",treeLabel:o,query:i}=e,l=W(r.columns),c=xe(l),u=o?`${o} \u2014 ${n.title}`:n.title,p=n.printSubtitle(t.matched.length,t.totalCount,i.trim()),y=l.map(h=>`<th>${m(we(h,n))}</th>`).join(""),k=t.matched.map(h=>{let U=m(Y(h.sex)),A=r.colorBySex?` class="sex-${U}"`:"",f=l.map(s=>`<td>${m(ye(h,s,c,n))}</td>`).join("");return`<tr${A}>${f}</tr>`}).join("");return`<!DOCTYPE html>
<html lang="${m(a||"en")}">
<head>
<meta charset="utf-8">
<title>${m(u)}</title>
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
  <h1>${m(u)}</h1>
  <p>${m(p)}</p>
  <table>
    <thead><tr>${y}</tr></thead>
    <tbody>${k}</tbody>
  </table>
</body>
</html>`}var gt={title:"Person List",searchPlaceholder:"Filter by name, date, or place\u2026",searchAriaLabel:"Filter people by name, date, or place",clearSearch:"Clear filter",matchCount:(e,t)=>`${e} of ${t}`,totalCount:e=>e===1?"1 person":`${e} people`,colLastName:"Last name",colFirstName:"First name",colBirthDate:"Birth date",colBirthPlace:"Birth place",colDeathDate:"Death date",colDeathPlace:"Death place",colNameFallback:"Name",colActions:"Actions",unnamedPerson:"N.N.",currentRootBadge:"Root",currentRootTitle:"Current root person in the chart",outsideFilterBadge:"Not in filter",outsideFilterTitle:"Currently selected person does not match the active filter",setRootAction:"Show chart for this person",noPeople:"No people to display.",noMatches:"No people match your filter.",partialNotice:"Showing loaded profiles only (partial dataset).",dismissNotice:"Dismiss",sortAscTitle:e=>`Sort by ${e} (ascending)`,sortDescTitle:e=>`Sort by ${e} (descending)`,sectionColumns:"Columns",sectionAppearance:"Appearance",fieldColorBySex:"Color-code by sex",qualAbout:"abt",qualBefore:"bef",qualAfter:"aft",qualBetween:"bet",qualAnd:"\u2013",monthsShort:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],printSubtitle:(e,t,r)=>r?`Showing ${e} of ${t} people matching \u201C${r}\u201D`:`${t} ${t===1?"person":"people"}`},xt={title:"Lista os\xF3b",searchPlaceholder:"Filtruj po nazwisku, imieniu, dacie lub miejscu\u2026",searchAriaLabel:"Filtruj osoby po nazwisku, imieniu, dacie lub miejscu",clearSearch:"Wyczy\u015B\u0107 filtr",matchCount:(e,t)=>`${e} z ${t}`,totalCount:e=>{if(e===1)return"1 osoba";let t=e%10,r=e%100;return t>=2&&t<=4&&(r<12||r>14)?`${e} osoby`:`${e} os\xF3b`},colLastName:"Nazwisko",colFirstName:"Imi\u0119",colBirthDate:"Data ur.",colBirthPlace:"Miejsce ur.",colDeathDate:"Data zm.",colDeathPlace:"Miejsce zm.",colNameFallback:"Osoba",colActions:"Akcje",unnamedPerson:"N.N.",currentRootBadge:"G\u0142\xF3wna",currentRootTitle:"Aktualna osoba g\u0142\xF3wna na wykresie",outsideFilterBadge:"Poza filtrem",outsideFilterTitle:"Aktualnie wybrana osoba nie pasuje do aktywnego filtra",setRootAction:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",noPeople:"Brak os\xF3b do wy\u015Bwietlenia.",noMatches:"Brak os\xF3b pasuj\u0105cych do filtra.",partialNotice:"Pokazano tylko wczytane profile (cz\u0119\u015Bciowy zestaw danych).",dismissNotice:"Zamknij",sortAscTitle:e=>`Sortuj wed\u0142ug: ${e} (rosn\u0105co)`,sortDescTitle:e=>`Sortuj wed\u0142ug: ${e} (malej\u0105co)`,sectionColumns:"Kolumny",sectionAppearance:"Wygl\u0105d",fieldColorBySex:"Koloruj wed\u0142ug p\u0142ci",qualAbout:"ok.",qualBefore:"przed",qualAfter:"po",qualBetween:"mi\u0119dzy",qualAnd:"\u2013",monthsShort:["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","pa\u017A","lis","gru"],printSubtitle:(e,t,r)=>r?`Pokazano ${e} z ${t} os\xF3b dla filtra \u201E${r}\u201D`:`Liczba os\xF3b: ${t}`};function q(e){return e.toLowerCase().startsWith("pl")?xt:gt}var ve={showLastName:!0,showFirstName:!0,showBirthDate:!0,showBirthPlace:!0,showDeathDate:!0,showDeathPlace:!1,colorBySex:!0};function ke(e){let t=q(e);return{sections:[{id:"columns",title:t.sectionColumns,fields:[{key:"showBirthPlace",type:"boolean",label:t.colBirthPlace,default:!0},{key:"showDeathPlace",type:"boolean",label:t.colDeathPlace,default:!1},{key:"showBirthDate",type:"boolean",label:t.colBirthDate,default:!0},{key:"showDeathDate",type:"boolean",label:t.colDeathDate,default:!0},{key:"showLastName",type:"boolean",label:t.colLastName,default:!0},{key:"showFirstName",type:"boolean",label:t.colFirstName,default:!0}]},{id:"appearance",title:t.sectionAppearance,fields:[{key:"colorBySex",type:"boolean",label:t.fieldColorBySex,default:!0}]}]}}function Se(e){return e==="firstName"||e==="birthDate"||e==="lastName"?e:"lastName"}function Je(e){return e==="desc"?"desc":"asc"}function G(e,t){return{sortBy:t?.sortBy??"lastName",sortDirection:t?.sortDirection??"asc",columns:{lastName:!!(e.showLastName??!0),firstName:!!(e.showFirstName??!0),birthDate:!!(e.showBirthDate??!0),birthPlace:!!(e.showBirthPlace??!0),deathDate:!!(e.showDeathDate??!0),deathPlace:!!(e.showDeathPlace??!1)},colorBySex:!!(e.colorBySex??!0)}}var Qe=`:root {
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
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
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
  display: inline-flex;
  align-items: center;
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
  box-shadow: 0 -2px 8px rgba(15, 23, 42, 0.08);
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
`;var M=null,N="en",Ce="light",J=!0,De=!1,v=!1,Xe="",re=null,S=null,_={...ve},F=null,R="",Le=!1,Ye=fe(),et=fe(),z={individuals:[],families:[]},ce=[],Ee=[],b={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},j=null,Q=null,E=null,x=null,C=null,X=null,$=null,w=null,T=null,ne=null,L=null,B=null,D=null,se=null;function ee(e){(e.complete===!1||e.scope?.truncated===!0)&&(De=!0)}function ae(){M?.setPluginState({...F?{sortBy:F.sortBy,sortDirection:F.sortDirection}:{},searchQuery:R})}async function Ze(e,t){await Ye.run(async r=>{if(J){let l=await e.getAll({signal:r.signal});if(!r.isCurrent()||v)return;ee(l),z=l.data,oe();return}if(!t){z={individuals:[],families:[]},oe();return}let n=[z],[a,o,i]=await Promise.allSettled([e.getAncestors({personId:t,generations:4},{signal:r.signal}),e.getDescendants({personId:t,generations:3},{signal:r.signal}),e.getPeople({ids:[t],depth:2,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:r.signal})]);!r.isCurrent()||v||(a.status==="fulfilled"&&(ee(a.value),n.push(a.value.data)),o.status==="fulfilled"&&(ee(o.value),n.push(o.value.data)),i.status==="fulfilled"&&(ee(i.value),n.push(i.value.data)),z=he(...n),oe())})}async function wt(e,t){v||J||!t||z.individuals.some(r=>r.id===t)||await et.run(async r=>{try{let n=await e.getPeople({ids:[t],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:r.signal});if(!r.isCurrent()||v)return;ee(n),z=he(z,n.data),oe()}catch(n){if(pe(n))return}})}function oe(){ce=Fe(z,q(N)),tt()}function tt(){let e=G(_,F);Ee=Ie(ce,e.sortBy,e.sortDirection,N)}function rt(){v||(Re(Ce),ue(Qe,"person-list-oaks-style"))}function ot(){if(v||E)return;let e=document.getElementById("app")??document.body;E=document.createElement("div"),E.className="pl-root";let t=document.createElement("div");t.className="pl-search-bar";let r=document.createElement("div");r.className="pl-search-field",r.innerHTML='<svg class="pl-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',x=document.createElement("input"),x.type="text",x.className="pl-search-input",x.autocomplete="off",x.spellcheck=!1,C=document.createElement("button"),C.type="button",C.className="pl-search-clear",C.textContent="\xD7",r.appendChild(x),r.appendChild(C),X=document.createElement("span"),X.className="pl-count",t.appendChild(r),t.appendChild(X),$=document.createElement("div"),$.className="pl-notice",$.setAttribute("role","status"),w=document.createElement("div"),w.className="pl-table-wrap",w.tabIndex=0,T=document.createElement("table"),T.className="pl-table",ne=document.createElement("colgroup"),L=document.createElement("thead"),B=document.createElement("tbody"),D=document.createElement("tfoot"),T.appendChild(ne),T.appendChild(L),T.appendChild(B),T.appendChild(D),w.appendChild(T),E.appendChild(t),E.appendChild($),E.appendChild(w),e.replaceChildren(E),w.addEventListener("scroll",()=>{Q===null&&(Q=requestAnimationFrame(()=>{Q=null,le(!1)}))},{passive:!0}),se=new ResizeObserver(()=>{le(!1)}),se.observe(w),x.addEventListener("input",()=>{R=x?.value??"",ae(),Z(!0,"auto")}),x.addEventListener("keydown",o=>{o.key==="Escape"&&R?(o.preventDefault(),R="",x&&(x.value=""),ae(),Z(!0,"auto")):o.key==="ArrowDown"?(o.preventDefault(),ie(1)):o.key==="ArrowUp"?(o.preventDefault(),ie(-1)):o.key==="Enter"&&S&&(o.preventDefault(),M?.setRootPerson(S))}),C.addEventListener("click",()=>{R="",x&&(x.value="",x.focus()),ae(),Z(!0,"auto")}),L.addEventListener("click",o=>{let i=o.target?.closest("[data-sort-field]");if(!i)return;let l=Se(i.dataset.sortField),c=G(_,F),u=c.sortBy===l&&c.sortDirection==="asc"?"desc":"asc";F={sortBy:l,sortDirection:u},ae(),tt(),te(!0,"auto")});let n=o=>{let i=o.target?.closest("[data-root-person-id]");if(i?.dataset.rootPersonId){o.stopPropagation();let u=i.dataset.rootPersonId;Pe(u),M?.selectPerson(u),M?.setRootPerson(u);return}let c=o.target?.closest("tr[data-person-id]")?.dataset.personId;c&&(Pe(c),M?.selectPerson(c))},a=o=>{let l=o.target?.closest("tr[data-person-id]")?.dataset.personId;l&&(window.getSelection()?.removeAllRanges(),Pe(l),M?.setRootPerson(l))};B.addEventListener("click",n),B.addEventListener("dblclick",a),D.addEventListener("click",n),D.addEventListener("dblclick",a),w.addEventListener("keydown",o=>{let i=o.target,l=!!i?.closest("button, input, a, select, textarea");o.key==="ArrowDown"?(o.preventDefault(),ie(1)):o.key==="ArrowUp"?(o.preventDefault(),ie(-1)):o.key==="Enter"&&S&&!l?(o.preventDefault(),M?.setRootPerson(S)):o.key==="/"&&x&&!i?.closest("input, textarea")&&(o.preventDefault(),x.focus(),x.select())})}function Pe(e){if(S=e,!B)return;!(b.outsideFilterSelected?.id===e)&&b.outsideFilterSelected&&(b={...b,outsideFilterSelected:null},D&&(D.innerHTML=""));for(let r of B.querySelectorAll("tr.pl-selected"))r.dataset.personId!==e&&(r.classList.remove("pl-selected"),r.removeAttribute("aria-selected"));for(let r of B.querySelectorAll("tr[data-person-id]"))if(r.dataset.personId===e){r.classList.add("pl-selected"),r.setAttribute("aria-selected","true");return}}function nt(e,t="auto"){if(!w)return;let r=b.outsideFilterSelected?P:0,n=Math.max(0,w.clientHeight-(L?L.offsetHeight:0)-r),a=Math.max(0,b.matched.length*P-n);if(w.scrollTop>a&&(w.scrollTop=a),e){let o=je({display:b,selectedPersonId:S,currentScrollTop:w.scrollTop,viewportHeight:w.clientHeight,headerHeight:L?L.offsetHeight:0,footerHeight:r});if(o!==null){let i=Math.min(o,a);Ue(w.scrollTop,i,t)==="smooth"?w.scrollTo({top:i,behavior:"smooth"}):w.scrollTop=i}}}function ie(e){let t=[];if(b.outsideFilterSelected&&t.push(b.outsideFilterSelected),t.push(...b.matched),t.length===0)return;let r=S?t.findIndex(o=>o.id===S):-1,n=r===-1?e>0?0:t.length-1:Math.max(0,Math.min(t.length-1,r+e)),a=t[n];!a||a.id===S||(S=a.id,b.outsideFilterSelected&&a.id!==b.outsideFilterSelected.id&&(b={...b,outsideFilterSelected:null}),M?.selectPerson(a.id),nt(!0,"auto"),le(!0))}function le(e){if(v||!B||!w)return;let t=G(_,F),r=q(N);e&&D&&(D.innerHTML=Ve({display:b,options:t,rootPersonId:re,strings:r}));let n=_e({totalRows:b.matched.length,scrollTop:w.scrollTop,viewportHeight:w.clientHeight,headerHeight:L?L.offsetHeight:0,footerHeight:D?D.offsetHeight:0});!e&&j&&j.startIndex===n.startIndex&&j.endIndex===n.endIndex&&j.topSpacerPx===n.topSpacerPx&&j.bottomSpacerPx===n.bottomSpacerPx||(j=n,B.innerHTML=We({display:b,options:t,selectedPersonId:S,rootPersonId:re,strings:r,virtualRange:n}))}function Z(e,t="auto"){if(v)return;ot();let r=q(N);C&&C.classList.toggle("visible",R.length>0),b=He({sortedRows:Ee,query:R,selectedPersonId:S}),X&&(X.textContent=b.hasFilter?r.matchCount(b.matched.length,b.totalCount):r.totalCount(b.totalCount)),nt(e,t),le(!0)}function te(e,t="auto"){if(v)return;ot(),rt();let r=q(N),n=G(_,F);if(E&&(E.dataset.colorBySex=String(n.colorBySex)),x&&(x.placeholder=r.searchPlaceholder,x.setAttribute("aria-label",r.searchAriaLabel),x.value!==R&&(x.value=R)),C&&(C.title=r.clearSearch,C.setAttribute("aria-label",r.clearSearch)),$){let a=De&&ce.length>0&&!Le;if($.classList.toggle("visible",a),a){$.replaceChildren();let o=document.createElement("span");o.textContent=r.partialNotice;let i=document.createElement("button");i.type="button",i.className="pl-notice-close",i.textContent="\xD7",i.title=r.dismissNotice,i.setAttribute("aria-label",r.dismissNotice),i.addEventListener("click",()=>{Le=!0,$?.classList.remove("visible")}),$.append(o,i)}else $.replaceChildren()}if(ne&&T){let{colGroupHtml:a,minWidthPx:o}=ze(n.columns);ne.innerHTML=a,T.style.minWidth=`${o}px`}L&&(L.innerHTML=qe(n,r)),Z(e,t)}$e({async onInit(e,t){v=!1,M=t,N=e.locale,Ce=e.theme,J=!!(e.sourceInfo?.isEager??!0),De=!J,Xe=e.sourceInfo?.label??"",re=e.rootPersonId,S=e.selectedPersonId??e.rootPersonId,_={...ve,...e.settings},Le=!1;let r=e.pluginState;return F=r&&(r.sortBy!==void 0||r.sortDirection!==void 0)?{sortBy:Se(r.sortBy),sortDirection:Je(r.sortDirection)}:null,R=typeof r?.searchQuery=="string"?r.searchQuery:"",await Ze(t,S??re),v||te(!0,"auto"),{settingsSchema:ke(N),supportedExports:["print-html"]}},async onRootPersonChange(e,t){v||(re=e,S||(S=e),J?Z(!0,"smooth"):(await Ze(t,e),v||te(!0,"smooth")))},async onSelectedPersonChange(e,t){if(v)return;let r=e===S;S=e,!(!J&&(await wt(t,e),v))&&(r&&(B?.querySelector("tr.pl-selected")||D?.querySelector("tr.pl-selected"))||Z(!0,"smooth"))},onSettingsChange(e){v||(_={..._,...e},te(!0,"auto"))},onLocaleChange(e,t){v||(N=e,t.setSettingsSchema(ke(N)),oe(),te(!1))},onThemeChange(e){v||(Ce=e,rt())},async onExport(e){if(e!=="print-html")throw new Error(`Unsupported export format: ${e}`);let t=G(_,F);return{mimeType:"text/html",data:Ge({display:b,options:t,strings:q(N),locale:N,treeLabel:Xe,query:R}),filename:"person-list.html"}},onDestroy(){v=!0,Ye.cancel(),et.cancel(),Q!==null&&(cancelAnimationFrame(Q),Q=null),se?.disconnect(),se=null;let e=document.getElementById("app");e?e.replaceChildren():E?.remove(),document.getElementById("person-list-oaks-style")?.remove(),E=null,x=null,C=null,X=null,$=null,w=null,T=null,ne=null,L=null,B=null,D=null,M=null,z={individuals:[],families:[]},ce=[],Ee=[],b={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},j=null}});})();
