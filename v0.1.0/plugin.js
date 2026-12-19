"use strict";(()=>{var E=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},K=new Map;function re(e,t){let r=null,o=!1,a=0,s=null,i=new Map,d=new Set,l=null,h=(m,n)=>{!r||o||(n&&n.length>0?r.postMessage(m,n):r.postMessage(m))},p=m=>h(m),f=(m,n,c)=>{if(o||!r)return Promise.reject(new E({code:"CANCELLED",message:"Plugin session is not active"}));if(c?.aborted)return Promise.reject(new E({code:"CANCELLED",message:"Request aborted"}));let b=`p_${++a}`;return new Promise((T,L)=>{let te;if(c){let oe=()=>{i.get(b)&&(i.delete(b),p({kind:"notification",method:"cancelRequest",params:{requestId:b}}),L(new E({code:"CANCELLED",message:"Request cancelled"})))};c.addEventListener("abort",oe,{once:!0}),te=()=>c.removeEventListener("abort",oe)}i.set(b,{resolve:T,reject:L,cleanupAbort:te}),h({kind:"request",requestId:b,method:m,params:n})})},u=m=>({get init(){return s??m},getPeople:(n,c)=>f("getPeople",n,c?.signal),getAncestors:(n,c)=>f("getAncestors",n,c?.signal),getDescendants:(n,c)=>f("getDescendants",n,c?.signal),getAll:n=>f("getAll",{},n?.signal),getMedia:(n,c)=>f("getMedia",n,c?.signal),async getMediaObjectUrl(n,c){let b=await f("getMedia",{mediaId:n,maxWidth:c?.maxWidth,maxHeight:c?.maxHeight},c?.signal),T=new Blob([b.data],{type:b.mimeType||"application/octet-stream"}),L=URL.createObjectURL(T);return d.add(L),K.set(L,T),L},revokeMediaObjectUrl(n){if(d.delete(n)){K.delete(n);try{URL.revokeObjectURL(n)}catch{}}},openPersonLink:(n,c)=>f("openPersonLink",{personId:n,url:c}),selectPerson:n=>p({kind:"notification",method:"selectPerson",params:{personId:n}}),setRootPerson:n=>p({kind:"notification",method:"requestRootPerson",params:{personId:n}}),setPluginState:n=>p({kind:"notification",method:"updatePluginState",params:{pluginState:n}}),setSettingsSchema:n=>p({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:n}}),reportFatalError:(n,c)=>p({kind:"notification",method:"fatalError",params:{message:n,stack:c}})}),g=null,C=async m=>{if(o)return;let n=m.data;if(!(!n||typeof n!="object")){if(n.kind==="response"){let c=i.get(n.requestId);if(!c)return;i.delete(n.requestId),c.cleanupAbort?.();let b=n.payload;b.ok?c.resolve(b.result):c.reject(new E(b.error));return}if(n.kind==="request"&&n.method==="export"){if(!g||!e.onExport){h({kind:"response",requestId:n.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${n.params.format}" is not implemented`}}});return}try{let c=await e.onExport(n.params.format,n.params.options,g),b=c.data instanceof ArrayBuffer?[c.data]:[];h({kind:"response",requestId:n.requestId,payload:{ok:!0,result:c}},b)}catch(c){let b=c instanceof Error?c.message:String(c);h({kind:"response",requestId:n.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:b}}})}return}if(n.kind==="notification")try{switch(n.method){case"init":{s=n.params,g=u(n.params);let c=await e.onInit(n.params,g);p({kind:"notification",method:"ready",params:c});break}case"setRootPerson":{s&&(s={...s,rootPersonId:n.params.personId}),g&&e.onRootPersonChange&&await e.onRootPersonChange(n.params.personId,g);break}case"setSelectedPerson":{s&&(s={...s,selectedPersonId:n.params.personId}),g&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(n.params.personId,g);break}case"setSettings":{s&&(s={...s,settings:n.params.settings}),g&&e.onSettingsChange&&await e.onSettingsChange(n.params.settings,g);break}case"setLocale":{s&&(s={...s,locale:n.params.locale}),g&&e.onLocaleChange&&await e.onLocaleChange(n.params.locale,g);break}case"setTheme":{s&&(s={...s,theme:n.params.theme}),g&&e.onThemeChange&&await e.onThemeChange(n.params.theme,g);break}case"cancelRequest":break}}catch(c){let b=c instanceof Error?c.message:String(c),T=c instanceof Error?c.stack:void 0;p({kind:"notification",method:"fatalError",params:{message:b,stack:T}})}}},v=m=>{r||o||(r=m,r.onmessage=n=>{C(n)},r.start(),p({kind:"notification",method:"booted"}))};if(t?.port)v(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)v(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(v),l=m=>{if(m.source!==window.parent)return;let n=m.data;!n||n.type!=="oaks:bootstrap"||n.protocolVersion!=="1"||!m.ports?.[0]||(l&&(window.removeEventListener("message",l),l=null),v(m.ports[0]))},window.addEventListener("message",l);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!o){o=!0,l&&typeof window<"u"&&(window.removeEventListener("message",l),l=null);for(let[,m]of i)m.cleanupAbort?.(),m.reject(new E({code:"CANCELLED",message:"Plugin destroyed"}));i.clear();for(let m of d){K.delete(m);try{URL.revokeObjectURL(m)}catch{}}if(d.clear(),r){try{r.close()}catch{}r=null}e.onDestroy?.()}}}}var ne={en:{searchPlaceholder:"Filter by name, date, or place\u2026",clearSearch:"Clear filter",sortByLabel:"Sort by",sortAsc:"Ascending",sortDesc:"Descending",toggleSortDir:"Toggle sort direction",colLastName:"Last name",colFirstName:"First name",colName:"Name",colBirthDate:"Birth date",colBirthPlace:"Birth place",colDeathDate:"Death date",colDeathPlace:"Death place",notInFilterBadge:"Not in filter",notInFilterTooltip:"Selected person does not match the current filter",emptyDataset:"No people to display.",noMatches:"No people match the current filter.",unknownName:"N.N.",sexM:"Male",sexF:"Female",sexX:"Non-binary",sexU:"Unknown",partialNotice:"Showing loaded people only (online source). Select people in the tree to load more.",dismissNotice:"Dismiss",printTitle:"Person List",setRoot:"Show chart for this person",rowTooltip:"Click to select, double-click or press Enter to show chart for this person",countTotal:e=>`${e}`,countFiltered:(e,t)=>`${e} / ${t}`,appearanceSection:"Appearance",columnsSection:"Columns",colorsSection:"Sex colors",settingShowLastName:"Last name",settingShowFirstName:"First name",settingShowBirthDate:"Birth date",settingShowBirthPlace:"Birth place",settingShowDeathDate:"Death date",settingShowDeathPlace:"Death place",settingSortBy:"Sort by",settingSortDirection:"Sort direction",settingColorBySex:"Color-code by sex",settingSexColorStyle:"Color style",colorStyleTint:"Row tint & accent bar",colorStyleAccent:"Accent bar only",settingMaleColor:"Male color",settingFemaleColor:"Female color",settingOtherColor:"Non-binary color",settingUnknownColor:"Unknown sex color"},pl:{searchPlaceholder:"Filtruj po nazwisku, dacie lub miejscu\u2026",clearSearch:"Wyczy\u015B\u0107 filtr",sortByLabel:"Sortuj wed\u0142ug",sortAsc:"Rosn\u0105co",sortDesc:"Malej\u0105co",toggleSortDir:"Zmie\u0144 kierunek sortowania",colLastName:"Nazwisko",colFirstName:"Imi\u0119",colName:"Imi\u0119 i nazwisko",colBirthDate:"Data ur.",colBirthPlace:"Miejsce ur.",colDeathDate:"Data \u015Bm.",colDeathPlace:"Miejsce \u015Bm.",notInFilterBadge:"Poza filtrem",notInFilterTooltip:"Wybrana osoba nie pasuje do bie\u017C\u0105cego filtra",emptyDataset:"Brak os\xF3b do wy\u015Bwietlenia.",noMatches:"Brak os\xF3b pasuj\u0105cych do filtra.",unknownName:"N.N.",sexM:"M\u0119\u017Cczyzna",sexF:"Kobieta",sexX:"Osoba niebinarna",sexU:"Nieznana",partialNotice:"Pokazano tylko wczytane osoby (\u017Ar\xF3d\u0142o online). Wybieraj osoby na wykresie, aby wczyta\u0107 wi\u0119cej.",dismissNotice:"Zamknij",printTitle:"Lista os\xF3b",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",rowTooltip:"Kliknij, aby wybra\u0107; kliknij dwukrotnie lub naci\u015Bnij Enter, aby ustawi\u0107 jako osob\u0119 g\u0142\xF3wn\u0105",countTotal:e=>`${e}`,countFiltered:(e,t)=>`${e} / ${t}`,appearanceSection:"Wygl\u0105d",columnsSection:"Kolumny",colorsSection:"Kolory p\u0142ci",settingShowLastName:"Nazwisko",settingShowFirstName:"Imi\u0119",settingShowBirthDate:"Data urodzenia",settingShowBirthPlace:"Miejsce urodzenia",settingShowDeathDate:"Data \u015Bmierci",settingShowDeathPlace:"Miejsce \u015Bmierci",settingSortBy:"Sortuj wed\u0142ug",settingSortDirection:"Kierunek sortowania",settingColorBySex:"Koloruj wed\u0142ug p\u0142ci",settingSexColorStyle:"Styl kolorowania",colorStyleTint:"T\u0142o wiersza i pasek",colorStyleAccent:"Tylko pasek boczny",settingMaleColor:"Kolor (m\u0119\u017Cczyzna)",settingFemaleColor:"Kolor (kobieta)",settingOtherColor:"Kolor (osoba niebinarna)",settingUnknownColor:"Kolor (p\u0142e\u0107 nieznana)"}};function M(e){return e.startsWith("pl")?ne.pl:ne.en}var U={colorBySex:!0,sexColorStyle:"tint",showLastName:!0,showFirstName:!0,showBirthDate:!0,showBirthPlace:!0,showDeathDate:!0,showDeathPlace:!0,maleColor:"#3b82f6",femaleColor:"#ec4899",otherColor:"#8b5cf6",unknownColor:"#94a3b8"};function W(e){let t=M(e);return{sections:[{id:"appearance",title:t.appearanceSection,fields:[{key:"colorBySex",type:"boolean",label:t.settingColorBySex,default:!0},{key:"sexColorStyle",type:"select",label:t.settingSexColorStyle,default:"tint",options:[{value:"tint",label:t.colorStyleTint},{value:"accent",label:t.colorStyleAccent}]}]},{id:"columns",title:t.columnsSection,fields:[{key:"showLastName",type:"boolean",label:t.settingShowLastName,default:!0},{key:"showFirstName",type:"boolean",label:t.settingShowFirstName,default:!0},{key:"showBirthDate",type:"boolean",label:t.settingShowBirthDate,default:!0},{key:"showBirthPlace",type:"boolean",label:t.settingShowBirthPlace,default:!0},{key:"showDeathDate",type:"boolean",label:t.settingShowDeathDate,default:!0},{key:"showDeathPlace",type:"boolean",label:t.settingShowDeathPlace,default:!0}]},{id:"colors",title:t.colorsSection,fields:[{key:"maleColor",type:"color",label:t.settingMaleColor,default:"#3b82f6"},{key:"femaleColor",type:"color",label:t.settingFemaleColor,default:"#ec4899"},{key:"otherColor",type:"color",label:t.settingOtherColor,default:"#8b5cf6"},{key:"unknownColor",type:"color",label:t.settingUnknownColor,default:"#94a3b8"}]}]}}function y(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function H(e){return e.toLowerCase().replace(/ł/g,"l").replace(/ø/g,"o").replace(/đ/g,"d").replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim()}function Q(e,t){if(e.year&&e.month&&e.day)try{return new Intl.DateTimeFormat(t,{year:"numeric",month:"short",day:"numeric"}).format(new Date(Date.UTC(e.year,e.month-1,e.day)))}catch{return`${e.year}-${String(e.month).padStart(2,"0")}-${String(e.day).padStart(2,"0")}`}if(e.year&&e.month)try{return new Intl.DateTimeFormat(t,{year:"numeric",month:"short"}).format(new Date(Date.UTC(e.year,e.month-1,1)))}catch{return`${e.year}-${String(e.month).padStart(2,"0")}`}return e.year?String(e.year):""}function z(e,t){if(!e)return"";let r=Q(e,t);if(!r)return e.raw??"";let o=t.startsWith("pl");switch(e.qualifier){case"about":return`${o?"ok.":"abt."} ${r}`;case"before":return`${o?"przed":"bef."} ${r}`;case"after":return`${o?"po":"aft."} ${r}`;case"calculated":return`${o?"obl.":"cal."} ${r}`;case"estimated":return`${o?"szac.":"est."} ${r}`;case"between":return e.end?`${o?"mi\u0119dzy":"bet."} ${r} ${o?"a":"and"} ${Q(e.end,t)}`:r;case"from_to":return e.end?`${r} \u2013 ${Q(e.end,t)}`:r;default:return r}}function q(e){if(!e)return[];let t=[],r=o=>{if(o.year!==void 0&&(t.push(String(o.year)),o.month!==void 0)){let a=String(o.month).padStart(2,"0");if(t.push(`${o.year}-${a}`),o.day!==void 0){let s=String(o.day).padStart(2,"0");t.push(`${o.year}-${a}-${s}`),t.push(`${s}.${a}.${o.year}`)}}};return r(e),e.end&&r(e.end),e.raw&&t.push(e.raw),t}function O(e){if(!e)return[];let t=new Set;if(typeof e.year=="number"&&Number.isFinite(e.year)&&t.add(e.year),e.end&&typeof e.end.year=="number"&&Number.isFinite(e.end.year)&&t.add(e.end.year),e.raw){let r=e.raw.match(/\b\d{3,4}\b/g);if(r)for(let o of r){let a=Number(o);Number.isFinite(a)&&t.add(a)}}return Array.from(t)}function se(e){if(!e)return null;if(typeof e.year=="number"&&Number.isFinite(e.year)){let t=typeof e.month=="number"&&e.month>=1&&e.month<=12?e.month:0,r=typeof e.day=="number"&&e.day>=1&&e.day<=31?e.day:0;return e.year*1e4+t*100+r}if(e.raw){let t=e.raw.match(/\b(\d{3,4})\b/);if(t)return Number(t[1])*1e4}return null}function ae(e){let t=e.name.given?.trim()??"",r=e.name.surname?.trim()??"",o=e.name.full?.trim()??"";if(t||r)return{firstName:t,lastName:r,fullName:o||[t,r].filter(Boolean).join(" ")};if(o){let a=o.split(/\s+/).filter(Boolean);return a.length>=2?{firstName:a.slice(0,-1).join(" "),lastName:a[a.length-1],fullName:o}:{firstName:o,lastName:"",fullName:o}}return{firstName:"",lastName:"",fullName:""}}function ie(e,t){return e.map(r=>{let{firstName:o,lastName:a,fullName:s}=ae(r),i=z(r.birth?.date,t),d=r.birth?.place?.trim()??"",l=z(r.death?.date,t),h=r.death?.place?.trim()??"",p=[r.id,s,o,a,r.name.prefix??"",r.name.suffix??"",i,d,l,h,...q(r.birth?.date),...q(r.death?.date)],f=new Set([...O(r.birth?.date),...O(r.death?.date)]);if(r.alternateNames)for(let u of r.alternateNames)u.full&&p.push(u.full),u.given&&p.push(u.given),u.surname&&p.push(u.surname);if(r.otherEvents)for(let u of r.otherEvents){if(u.date){p.push(z(u.date,t)),p.push(...q(u.date));for(let g of O(u.date))f.add(g)}u.place&&p.push(u.place)}return{id:r.id,person:r,firstName:o,lastName:a,fullName:s,sex:r.sex,birthDateText:i,birthDateKey:se(r.birth?.date),birthPlace:d,deathDateText:l,deathPlace:h,searchText:H(p.filter(Boolean).join(" ")),years:Array.from(f)}})}var ve=/^(\d{3,4})(?:-|–|\.\.)(\d{3,4})$/;function ke(e,t){let r=H(t);if(!r)return!0;let o=r.split(/\s+/).filter(Boolean);for(let a of o){if(e.searchText.includes(a))continue;let s=a.match(ve);if(s){let i=Number(s[1]),d=Number(s[2]),l=Math.min(i,d),h=Math.max(i,d);if(e.years.some(p=>p>=l&&p<=h))continue}return!1}return!0}function B(e,t,r,o){let a=e.length===0,s=t.length===0;return a&&s?0:a?1:s?-1:r.compare(e,t)*o}function G(e,t,r){return e===null&&t===null?0:e===null?1:t===null?-1:(e-t)*r}function De(e,t,r,o){let a=r==="desc"?-1:1,s=new Intl.Collator(o,{sensitivity:"base",numeric:!0});return[...e].sort((i,d)=>{let l=0;return t==="lastName"?l=B(i.lastName,d.lastName,s,a)||B(i.firstName,d.firstName,s,1)||G(i.birthDateKey,d.birthDateKey,1):t==="firstName"?l=B(i.firstName,d.firstName,s,a)||B(i.lastName,d.lastName,s,1)||G(i.birthDateKey,d.birthDateKey,1):l=G(i.birthDateKey,d.birthDateKey,a)||B(i.lastName,d.lastName,s,1)||B(i.firstName,d.firstName,s,1),l||s.compare(i.id,d.id)})}function le(e,t){let{query:r,sortBy:o,sortDirection:a,locale:s,selectedPersonId:i}=t,l=H(r).length>0?e.filter(u=>ke(u,r)):[...e],h=De(l,o,a,s),p=-1,f=null;return i&&(p=h.findIndex(u=>u.id===i),p===-1&&(f=e.find(u=>u.id===i)??null)),{rows:h,selectedIndex:p,pinnedSelectedRow:f,totalCount:e.length,matchedCount:h.length}}var x=36,Y=34,ce=10,Ee=`
.pl-root {
  color-scheme: light;
  --bg: var(--oaks-bg, #ffffff);
  --bg-subtle: var(--oaks-canvas, #f8fafc);
  --bg-hover: var(--oaks-surface-hover, #f1f5f9);
  --border: var(--oaks-border, #e2e8f0);
  --border-strong: var(--oaks-border-strong, #cbd5e1);
  --text: var(--oaks-text, #0f172a);
  --text-muted: var(--oaks-text-muted, #64748b);
  --accent: var(--oaks-accent, #2563eb);
  --accent-soft: var(--oaks-accent-soft, rgba(37, 99, 235, 0.14));
  --accent-text: var(--oaks-accent-text, #1d4ed8);
  --warn-bg: var(--oaks-warn-bg, #fffbeb);
  --warn-border: var(--oaks-warn-border, #f59e0b);
  --warn-text: var(--oaks-warn-text, #92400e);
  --warn-badge-bg: #fef3c7;
  --notice-bg: var(--oaks-info-bg, #eff6ff);
  --notice-border: var(--oaks-info-border, #bfdbfe);
  --notice-text: var(--oaks-info-text, #1e40af);
  --input-bg: var(--oaks-bg, #ffffff);
  --header-bg: var(--oaks-surface-hover, #f1f5f9);
  --shadow-sticky: 0 2px 6px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 13px;
  line-height: 1.35;
  box-sizing: border-box;
  overflow: hidden;
}
.pl-root[data-theme="dark"] {
  color-scheme: dark;
  --bg: var(--oaks-bg, #0f172a);
  --bg-subtle: #1e293b;
  --bg-hover: #1e293b;
  --border: var(--oaks-border, #334155);
  --border-strong: var(--oaks-border-strong, #475569);
  --text: var(--oaks-text, #f1f5f9);
  --text-muted: var(--oaks-text-muted, #94a3b8);
  --accent: var(--oaks-accent, #60a5fa);
  --accent-soft: var(--oaks-accent-soft, rgba(96, 165, 250, 0.2));
  --accent-text: var(--oaks-accent-text, #93c5fd);
  --warn-bg: var(--oaks-warn-bg, #292014);
  --warn-border: var(--oaks-warn-border, #d97706);
  --warn-text: var(--oaks-warn-text, #fcd34d);
  --warn-badge-bg: rgba(245, 158, 11, 0.2);
  --notice-bg: var(--oaks-info-bg, #172554);
  --notice-border: var(--oaks-info-border, #1d4ed8);
  --notice-text: var(--oaks-info-text, #bfdbfe);
  --input-bg: #1e293b;
  --header-bg: #1e293b;
  --shadow-sticky: 0 2px 8px rgba(0, 0, 0, 0.35);
}
.pl-root *, .pl-root *::before, .pl-root *::after {
  box-sizing: border-box;
}
.pl-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-subtle);
  flex-shrink: 0;
}
.pl-search-wrap {
  position: relative;
  flex: 1 1 180px;
  min-width: 140px;
  display: flex;
  align-items: center;
}
.pl-search-icon {
  position: absolute;
  left: 9px;
  color: var(--text-muted);
  pointer-events: none;
  display: flex;
  align-items: center;
}
.pl-search-input {
  width: 100%;
  height: 30px;
  padding: 0 28px 0 30px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--input-bg);
  color: var(--text);
  font-size: 13px;
  outline: none;
}
.pl-search-input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-soft);
}
.pl-search-clear {
  position: absolute;
  right: 4px;
  width: 22px;
  height: 22px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: 4px;
  cursor: pointer;
  display: none;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  line-height: 1;
}
.pl-search-clear:hover {
  background: var(--bg-hover);
  color: var(--text);
}
.pl-search-clear.visible {
  display: flex;
}
.pl-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.pl-sort-select {
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--input-bg);
  color: var(--text);
  font-size: 12px;
  cursor: pointer;
}
.pl-sort-dir {
  height: 30px;
  width: 30px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--input-bg);
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.pl-sort-dir:hover {
  background: var(--bg-hover);
}
.pl-set-root {
  display: none;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--accent);
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.pl-set-root.visible {
  display: inline-flex;
  align-items: center;
}
.pl-set-root:hover {
  background: var(--accent);
  color: #ffffff;
}
.pl-sort-select:focus-visible,
.pl-sort-dir:focus-visible,
.pl-set-root:focus-visible,
.pl-search-clear:focus-visible,
.pl-notice-close:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.pl-count {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  white-space: nowrap;
  padding: 0 4px;
  font-variant-numeric: tabular-nums;
}
.pl-notice {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  background: var(--notice-bg);
  border-bottom: 1px solid var(--notice-border);
  color: var(--notice-text);
  font-size: 12px;
  flex-shrink: 0;
}
.pl-notice.visible {
  display: flex;
}
.pl-notice-close {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
}
.pl-notice-close:hover {
  background: rgba(128, 128, 128, 0.15);
}
.pl-scroll {
  flex: 1 1 auto;
  overflow: auto;
  position: relative;
  outline: none;
}
.pl-table-wrap {
  min-width: 100%;
  width: max-content;
}
.pl-header {
  position: sticky;
  top: 0;
  z-index: 4;
  display: grid;
  height: ${Y}px;
  align-items: center;
  background: var(--header-bg);
  border-bottom: 1px solid var(--border-strong);
  border-left: 4px solid transparent;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--text-muted);
  user-select: none;
}
.pl-header-cell {
  padding: 0 10px;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 4px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.pl-header-cell.sortable {
  cursor: pointer;
}
.pl-header-cell.sortable:hover {
  color: var(--text);
  background: var(--bg-hover);
}
.pl-header-cell.sorted {
  color: var(--accent);
}
.pl-sort-arrow {
  font-size: 10px;
  opacity: 0.9;
}
.pl-pinned-slot {
  position: sticky;
  top: ${Y}px;
  z-index: 3;
  display: none;
  background: var(--bg);
  box-shadow: var(--shadow-sticky);
}
.pl-pinned-slot.visible {
  display: block;
}
.pl-body {
  position: relative;
  width: 100%;
}
.pl-rows {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
}
.pl-row {
  display: grid;
  height: ${x}px;
  align-items: center;
  border-bottom: 1px solid var(--border);
  border-left: 4px solid var(--row-accent, transparent);
  background: var(--row-bg, var(--bg));
  cursor: pointer;
  user-select: none;
  transition: background-color 80ms ease;
}
.pl-row:hover {
  background: var(--row-hover-bg, var(--bg-hover));
}
.pl-row.selected {
  background: var(--row-selected-bg, var(--accent-soft));
  box-shadow: inset 0 0 0 1.5px var(--accent);
}
.pl-row.selected .pl-cell-name {
  font-weight: 600;
}
.pl-row.out-of-filter {
  border-bottom: 2px dashed var(--warn-border);
  background: var(--warn-bg);
  box-shadow: inset 0 0 0 1.5px var(--warn-border);
}
.pl-row.out-of-filter .pl-cell {
  opacity: 0.85;
}
.pl-cell {
  padding: 0 10px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.pl-cell-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pl-cell-muted {
  color: var(--text-muted);
}
.pl-badge-oof {
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  border: 1px solid var(--warn-border);
  background: var(--warn-badge-bg);
  color: var(--warn-text);
  letter-spacing: 0.01em;
}
.pl-empty {
  padding: 28px 16px;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
}
`;function pe(e,t){let r=[];return(e.showLastName??!0)&&r.push({id:"lastName",label:t.colLastName,sortable:"lastName",gridTrack:"minmax(120px, 1.15fr)"}),(e.showFirstName??!0)&&r.push({id:"firstName",label:t.colFirstName,sortable:"firstName",gridTrack:"minmax(120px, 1.15fr)"}),(e.showBirthDate??!0)&&r.push({id:"birthDate",label:t.colBirthDate,sortable:"birthDate",gridTrack:"minmax(96px, 0.85fr)"}),(e.showBirthPlace??!0)&&r.push({id:"birthPlace",label:t.colBirthPlace,gridTrack:"minmax(130px, 1.25fr)"}),(e.showDeathDate??!0)&&r.push({id:"deathDate",label:t.colDeathDate,gridTrack:"minmax(96px, 0.85fr)"}),(e.showDeathPlace??!0)&&r.push({id:"deathPlace",label:t.colDeathPlace,gridTrack:"minmax(130px, 1.25fr)"}),r.length===0&&r.push({id:"fullName",label:t.colName,sortable:"lastName",gridTrack:"minmax(180px, 1fr)"}),r}function _(e,t){return typeof e=="string"&&/^#[0-9a-fA-F]{3,8}$/.test(e.trim())?e.trim():t}function ue(e,t){if(!(t.colorBySex??!0))return null;switch(e){case"M":return _(t.maleColor,"#3b82f6");case"F":return _(t.femaleColor,"#ec4899");case"X":return _(t.otherColor,"#8b5cf6");default:return _(t.unknownColor,"#94a3b8")}}function Ne(e,t,r,o){let a=[`grid-template-columns:${o}`],s=ue(e,t);return s&&(a.push(`--row-accent:${s}`),(t.sexColorStyle||"tint")==="tint"&&!r&&(a.push(`--row-bg:color-mix(in srgb, ${s} 10%, var(--bg))`),a.push(`--row-hover-bg:color-mix(in srgb, ${s} 18%, var(--bg))`),a.push(`--row-selected-bg:color-mix(in srgb, ${s} 24%, var(--bg))`))),a.join(";")}function he(e,t,r){switch(t){case"lastName":return e.lastName;case"firstName":return e.firstName;case"fullName":return e.fullName||r.unknownName;case"birthDate":return e.birthDateText;case"birthPlace":return e.birthPlace;case"deathDate":return e.deathDateText;case"deathPlace":return e.deathPlace}}function de(e,t,r,o){let{selected:a,outOfFilter:s,settings:i,s:d}=o,l=["pl-row"];a&&l.push("selected"),s&&l.push("out-of-filter");let h=Ne(e.sex,i,s,r),p=s?d.notInFilterTooltip:d.rowTooltip,f=t.map((u,g)=>{let C=he(e,u.id,d),v=u.id==="lastName"||u.id==="firstName"||u.id==="fullName",m=C||(g===0&&!e.lastName&&!e.firstName?d.unknownName:""),n=!C&&(u.id==="birthDate"||u.id==="deathDate"),c=s&&g===0?`<span class="pl-badge-oof" title="${y(d.notInFilterTooltip)}">${y(d.notInFilterBadge)}</span>`:"";return`<div class="pl-cell${v?" pl-cell-name":""}${n?" pl-cell-muted":""}" title="${y(m)}"><span class="pl-cell-text">${y(m)}</span>${c}</div>`}).join("");return`<div class="${l.join(" ")}" role="row" aria-selected="${a?"true":"false"}" data-person-id="${y(e.id)}" style="${h}" title="${y(p)}">${f}</div>`}var V=class{constructor(t,r){this.callbacks=r;t.innerHTML="",t.style.cssText="width:100%;height:100%;margin:0;padding:0;overflow:hidden;";let o=document.createElement("style");o.textContent=Ee,t.appendChild(o),this.root=document.createElement("div"),this.root.className="pl-root",this.root.innerHTML=`
      <div class="pl-toolbar">
        <div class="pl-search-wrap">
          <span class="pl-search-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </span>
          <input type="text" class="pl-search-input" autocomplete="off" spellcheck="false" />
          <button type="button" class="pl-search-clear" aria-label="Clear">&times;</button>
        </div>
        <div class="pl-controls">
          <select class="pl-sort-select"></select>
          <button type="button" class="pl-sort-dir"></button>
          <button type="button" class="pl-set-root"></button>
          <span class="pl-count"></span>
        </div>
      </div>
      <div class="pl-notice" role="status">
        <span class="pl-notice-text"></span>
        <button type="button" class="pl-notice-close"></button>
      </div>
      <div class="pl-scroll" tabindex="0">
        <div class="pl-table-wrap" role="grid">
          <div class="pl-header" role="row"></div>
          <div class="pl-pinned-slot"></div>
          <div class="pl-body">
            <div class="pl-rows"></div>
          </div>
          <div class="pl-empty" style="display:none;"></div>
        </div>
      </div>
    `,t.appendChild(this.root),this.searchInput=this.root.querySelector(".pl-search-input"),this.clearBtn=this.root.querySelector(".pl-search-clear"),this.sortSelect=this.root.querySelector(".pl-sort-select"),this.sortDirBtn=this.root.querySelector(".pl-sort-dir"),this.setRootBtn=this.root.querySelector(".pl-set-root"),this.countEl=this.root.querySelector(".pl-count"),this.noticeEl=this.root.querySelector(".pl-notice"),this.noticeTextEl=this.root.querySelector(".pl-notice-text"),this.noticeCloseBtn=this.root.querySelector(".pl-notice-close"),this.scrollEl=this.root.querySelector(".pl-scroll"),this.headerEl=this.root.querySelector(".pl-header"),this.pinnedSlotEl=this.root.querySelector(".pl-pinned-slot"),this.bodyEl=this.root.querySelector(".pl-body"),this.rowsEl=this.root.querySelector(".pl-rows"),this.emptyEl=this.root.querySelector(".pl-empty"),this.bindEvents()}root;searchInput;clearBtn;sortSelect;sortDirBtn;setRootBtn;countEl;noticeEl;noticeTextEl;noticeCloseBtn;scrollEl;headerEl;pinnedSlotEl;bodyEl;rowsEl;emptyEl;state=null;columns=[];gridTemplate="";renderedRange=null;rafId=0;bindEvents(){this.searchInput.addEventListener("input",()=>{this.callbacks.onQueryChange(this.searchInput.value)}),this.searchInput.addEventListener("keydown",o=>{o.key==="Escape"&&this.searchInput.value&&(o.preventDefault(),this.searchInput.value="",this.callbacks.onQueryChange(""))}),this.clearBtn.addEventListener("click",()=>{this.searchInput.value="",this.callbacks.onQueryChange(""),this.searchInput.focus()}),this.sortSelect.addEventListener("change",()=>{if(!this.state)return;let o=this.sortSelect.value;this.callbacks.onSortChange(o,this.state.sortDirection)}),this.sortDirBtn.addEventListener("click",()=>{if(!this.state)return;let o=this.state.sortDirection==="asc"?"desc":"asc";this.callbacks.onSortChange(this.state.sortBy,o)}),this.setRootBtn.addEventListener("click",()=>{this.state?.selectedPersonId&&this.callbacks.onSetRootPerson(this.state.selectedPersonId)}),this.noticeCloseBtn.addEventListener("click",()=>{this.callbacks.onDismissNotice()}),this.headerEl.addEventListener("click",o=>{if(!this.state)return;let a=o.target.closest("[data-sort-field]");if(!a)return;let s=a.dataset.sortField,i=this.state.sortBy===s&&this.state.sortDirection==="asc"?"desc":"asc";this.callbacks.onSortChange(s,i)});let t=o=>{let a=o.target.closest(".pl-row[data-person-id]");a?.dataset.personId&&this.callbacks.onSelectPerson(a.dataset.personId)},r=o=>{let a=o.target.closest(".pl-row[data-person-id]");a?.dataset.personId&&this.callbacks.onSetRootPerson(a.dataset.personId)};this.rowsEl.addEventListener("click",t),this.rowsEl.addEventListener("dblclick",r),this.pinnedSlotEl.addEventListener("click",t),this.pinnedSlotEl.addEventListener("dblclick",r),this.scrollEl.addEventListener("scroll",()=>{this.rafId||(this.rafId=requestAnimationFrame(()=>{this.rafId=0,this.renderVisibleRows(!1)}))}),this.scrollEl.addEventListener("keydown",o=>{if(!this.state)return;if(o.key==="Enter"&&this.state.selectedPersonId){o.preventDefault(),this.callbacks.onSetRootPerson(this.state.selectedPersonId);return}if(this.state.list.rows.length===0||o.key!=="ArrowDown"&&o.key!=="ArrowUp")return;o.preventDefault();let{rows:a,selectedIndex:s}=this.state.list,i;o.key==="ArrowDown"?i=s<0?0:Math.min(a.length-1,s+1):i=s<0?a.length-1:Math.max(0,s-1);let d=a[i];d&&(this.callbacks.onSelectPerson(d.id),this.scrollToIndex(i,"auto"))})}render(t,r){this.state=t;let o=M(t.locale);this.root.dataset.theme=t.theme,document.documentElement.dataset.theme=t.theme,document.documentElement.style.colorScheme=t.theme==="dark"?"dark":"light",this.searchInput.placeholder=o.searchPlaceholder,this.searchInput.value!==t.query&&(this.searchInput.value=t.query),this.clearBtn.title=o.clearSearch,this.clearBtn.setAttribute("aria-label",o.clearSearch),this.clearBtn.classList.toggle("visible",t.query.length>0),this.sortSelect.title=o.sortByLabel,this.sortSelect.setAttribute("aria-label",o.sortByLabel);let a=[{value:"lastName",label:o.colLastName},{value:"firstName",label:o.colFirstName},{value:"birthDate",label:o.colBirthDate}];this.sortSelect.options.length!==a.length?this.sortSelect.innerHTML=a.map(l=>`<option value="${l.value}">${y(l.label)}</option>`).join(""):a.forEach((l,h)=>{this.sortSelect.options[h].textContent!==l.label&&(this.sortSelect.options[h].textContent=l.label)}),this.sortSelect.value=t.sortBy,this.sortDirBtn.textContent=t.sortDirection==="asc"?"\u2191":"\u2193",this.sortDirBtn.title=`${o.toggleSortDir} (${t.sortDirection==="asc"?o.sortAsc:o.sortDesc})`,this.sortDirBtn.setAttribute("aria-label",this.sortDirBtn.title);let s=!!(t.selectedPersonId&&t.selectedPersonId!==t.rootPersonId);this.setRootBtn.textContent=o.setRoot,this.setRootBtn.classList.toggle("visible",s);let i=t.query.trim().length>0;this.countEl.textContent=i?o.countFiltered(t.list.matchedCount,t.list.totalCount):o.countTotal(t.list.totalCount),this.noticeTextEl.textContent=o.partialNotice,this.noticeCloseBtn.textContent=o.dismissNotice,this.noticeEl.classList.toggle("visible",t.showPartialNotice),this.columns=pe(t.settings,o),this.gridTemplate=this.columns.map(l=>l.gridTrack).join(" "),this.headerEl.style.gridTemplateColumns=this.gridTemplate,this.headerEl.innerHTML=this.columns.map(l=>{let h=l.sortable===t.sortBy,p=h?t.sortDirection==="asc"?"\u25B2":"\u25BC":"",f=["pl-header-cell"];l.sortable&&f.push("sortable"),h&&f.push("sorted");let u=h?t.sortDirection==="asc"?"ascending":"descending":"none",g=l.sortable?` data-sort-field="${l.sortable}"`:"";return`<div class="${f.join(" ")}" role="columnheader" aria-sort="${u}"${g}><span>${y(l.label)}</span>${p?`<span class="pl-sort-arrow">${p}</span>`:""}</div>`}).join(""),t.list.pinnedSelectedRow?(this.pinnedSlotEl.innerHTML=de(t.list.pinnedSelectedRow,this.columns,this.gridTemplate,{selected:!0,outOfFilter:!0,settings:t.settings,s:o}),this.pinnedSlotEl.classList.add("visible")):(this.pinnedSlotEl.innerHTML="",this.pinnedSlotEl.classList.remove("visible"));let d=t.list.rows.length*x;this.bodyEl.style.height=`${d}px`,t.list.rows.length===0?(this.emptyEl.style.display="block",this.emptyEl.textContent=t.list.totalCount===0?o.emptyDataset:o.noMatches,this.rowsEl.innerHTML="",this.renderedRange=null):(this.emptyEl.style.display="none",this.renderVisibleRows(!0)),r?.autoScroll&&t.list.selectedIndex>=0&&this.scrollToIndex(t.list.selectedIndex,"smooth")}renderVisibleRows(t){if(!this.state)return;let r=this.state.list.rows;if(r.length===0)return;let o=this.scrollEl.scrollTop,a=Math.max(this.scrollEl.clientHeight,300),s=Math.max(0,Math.floor(o/x)-ce),i=Math.min(r.length,Math.ceil((o+a)/x)+ce);if(!t&&this.renderedRange&&this.renderedRange.start===s&&this.renderedRange.end===i)return;this.renderedRange={start:s,end:i};let d=M(this.state.locale),l=this.state.selectedPersonId,h=[];for(let p=s;p<i;p++){let f=r[p];h.push(de(f,this.columns,this.gridTemplate,{selected:f.id===l,outOfFilter:!1,settings:this.state.settings,s:d}))}this.rowsEl.style.transform=`translateY(${s*x}px)`,this.rowsEl.innerHTML=h.join("")}scrollToIndex(t,r="smooth"){if(t<0||!this.state||t>=this.state.list.rows.length)return;let o=t*x,a=o+x,s=Y+(this.state.list.pinnedSelectedRow?x:0),i=this.scrollEl.scrollTop,d=Math.max(this.scrollEl.clientHeight-s,x),l=i+d;if(o>=i&&a<=l)return;let h=Math.max(0,o-(d-x)/2);this.scrollEl.scrollTo({top:h,behavior:r})}destroy(){this.rafId&&(cancelAnimationFrame(this.rafId),this.rafId=0)}};function me(e){let t=M(e.locale),r=e.locale.startsWith("pl")?"pl":"en",o=pe(e.settings,t),a=e.settings.sexColorStyle||"tint",s=o.map(l=>`<th>${y(l.label)}</th>`).join(""),i=(l,h)=>{let p=ue(l.sex,e.settings),f=h?"background:#fffbeb;":p&&a==="tint"?`background:color-mix(in srgb, ${p} 10%, #ffffff);`:"",u=p?`border-left:4px solid ${p};`:"",g=o.map((C,v)=>{let m=he(l,C.id,t),n=h&&v===0?` <span style="font-size:10px;padding:1px 5px;border:1px solid #f59e0b;border-radius:999px;background:#fef3c7;color:#92400e;">${y(t.notInFilterBadge)}</span>`:"";return`<td>${y(m)}${n}</td>`}).join("");return`<tr style="${u}${f}">${g}</tr>`},d=[...e.list.pinnedSelectedRow?[i(e.list.pinnedSelectedRow,!0)]:[],...e.list.rows.map(l=>i(l,!1))].join("");return`<!DOCTYPE html>
<html lang="${r}">
<head>
<meta charset="utf-8">
<title>${y(t.printTitle)}</title>
<style>
  body { margin: 20px; font-family: system-ui, -apple-system, sans-serif; color: #0f172a; background: #fff; font-size: 12px; }
  h1 { font-size: 18px; margin: 0 0 12px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #e2e8f0; }
  th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; letter-spacing: 0.03em; color: #475569; }
</style>
</head>
<body>
  <h1>${y(t.printTitle)} (${e.list.matchedCount})</h1>
  <table>
    <thead><tr>${s}</tr></thead>
    <tbody>${d}</tbody>
  </table>
</body>
</html>`}var R=null,F=null,N="en",X="light",A=null,S=null,k={...U},j="",I="lastName",$="asc",P=!0,ye=!1,D=new Map,ee=[];function fe(e){return e==="lastName"||e==="firstName"||e==="birthDate"}function ge(e){return e==="asc"||e==="desc"}function we(){ee=ie(Array.from(D.values()),N)}function Z(e){let t=!1;for(let r of e)D.has(r.id)?D.set(r.id,r):(D.set(r.id,r),t=!0);return(t||ee.length!==D.size)&&we(),t}function xe(){return{list:le(ee,{query:j,sortBy:I,sortDirection:$,locale:N,selectedPersonId:S}),query:j,sortBy:I,sortDirection:$,rootPersonId:A,selectedPersonId:S,locale:N,theme:X,settings:k,showPartialNotice:!P&&!ye}}function w(e){F&&F.render(xe(),e)}function be(){R?.setPluginState({query:j,sortBy:I,sortDirection:$})}async function Pe(e){if(D.clear(),e.init.sourceInfo.isEager){let r=await e.getAll();P=r.complete,Z(r.data.individuals);return}try{let r=await e.getAll();P=r.complete,Z(r.data.individuals)}catch{P=!1}let t=[S,A].filter(r=>!!r);t.length>0&&await J(e,t)}async function J(e,t){if(t.length!==0)try{let r=await e.getPeople({ids:t,depth:2,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});r.complete&&(P=!0),Z(r.data.individuals)}catch{}}re({async onInit(e,t){if(R=t,N=e.locale,X=e.theme,A=e.rootPersonId,S=e.selectedPersonId??e.rootPersonId,k={...U,...e.settings},fe(k.sortBy)&&(I=k.sortBy),ge(k.sortDirection)&&($=k.sortDirection),e.pluginState&&typeof e.pluginState=="object"){let o=e.pluginState;typeof o.query=="string"&&(j=o.query),fe(o.sortBy)&&(I=o.sortBy),ge(o.sortDirection)&&($=o.sortDirection)}let r=document.getElementById("app");return r&&(F=new V(r,{onQueryChange(o){j=o,be(),w({autoScroll:!1})},onSortChange(o,a){I=o,$=a,be(),w({autoScroll:!1})},onSelectPerson(o){S=o,R?.selectPerson(o),w({autoScroll:!1})},onSetRootPerson(o){S=o,A=o,R?.selectPerson(o),R?.setRootPerson(o),w({autoScroll:!1})},onDismissNotice(){ye=!0,w({autoScroll:!1})}})),await Pe(t),w({autoScroll:!0}),{settingsSchema:W(N),supportedExports:["print-html"]}},async onRootPersonChange(e,t){A=e,S||(S=e),!P&&e&&!D.has(e)&&await J(t,[e]),w({autoScroll:!1})},async onSelectedPersonChange(e,t){S=e,!P&&e&&!D.has(e)&&await J(t,[e]),w({autoScroll:!0})},onSettingsChange(e){k={...k,...e},w({autoScroll:!1})},onLocaleChange(e,t){N=e,we(),t.setSettingsSchema(W(N)),w({autoScroll:!1})},onThemeChange(e){X=e,w({autoScroll:!1})},async onExport(e){if(e==="print-html")return{mimeType:"text/html",data:me(xe()),filename:"person-list.html"};throw new Error(`Unsupported export format: ${e}`)},onDestroy(){F?.destroy(),F=null,R=null}});})();
