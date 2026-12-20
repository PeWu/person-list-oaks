"use strict";(()=>{var $=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},oe=new Map;function Se(e,t){let r=null,i=!1,n=0,o=null,a=new Map,l=new Set,c=null,u=(m,s)=>{!r||i||(s&&s.length>0?r.postMessage(m,s):r.postMessage(m))},p=m=>u(m),f=(m,s,d)=>{if(i||!r)return Promise.reject(new $({code:"CANCELLED",message:"Plugin session is not active"}));if(d?.aborted)return Promise.reject(new $({code:"CANCELLED",message:"Request aborted"}));let w=`p_${++n}`;return new Promise((q,j)=>{let we;if(d){let xe=()=>{a.get(w)&&(a.delete(w),p({kind:"notification",method:"cancelRequest",params:{requestId:w}}),j(new $({code:"CANCELLED",message:"Request cancelled"})))};d.addEventListener("abort",xe,{once:!0}),we=()=>d.removeEventListener("abort",xe)}a.set(w,{resolve:q,reject:j,cleanupAbort:we}),u({kind:"request",requestId:w,method:m,params:s})})},P=m=>({get init(){return o??m},getPeople:(s,d)=>f("getPeople",s,d?.signal),getAncestors:(s,d)=>f("getAncestors",s,d?.signal),getDescendants:(s,d)=>f("getDescendants",s,d?.signal),getAll:s=>f("getAll",{},s?.signal),getMedia:(s,d)=>f("getMedia",s,d?.signal),async getMediaObjectUrl(s,d){let w=await f("getMedia",{mediaId:s,maxWidth:d?.maxWidth,maxHeight:d?.maxHeight},d?.signal),q=new Blob([w.data],{type:w.mimeType||"application/octet-stream"}),j=URL.createObjectURL(q);return l.add(j),oe.set(j,q),j},revokeMediaObjectUrl(s){if(l.delete(s)){oe.delete(s);try{URL.revokeObjectURL(s)}catch{}}},openPersonLink:(s,d)=>f("openPersonLink",{personId:s,url:d}),selectPerson:s=>p({kind:"notification",method:"selectPerson",params:{personId:s}}),setRootPerson:s=>p({kind:"notification",method:"requestRootPerson",params:{personId:s}}),setPluginState:s=>p({kind:"notification",method:"updatePluginState",params:{pluginState:s}}),setSettingsSchema:s=>p({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:s}}),reportFatalError:(s,d)=>p({kind:"notification",method:"fatalError",params:{message:s,stack:d}})}),S=null,_=async m=>{if(i)return;let s=m.data;if(!(!s||typeof s!="object")){if(s.kind==="response"){let d=a.get(s.requestId);if(!d)return;a.delete(s.requestId),d.cleanupAbort?.();let w=s.payload;w.ok?d.resolve(w.result):d.reject(new $(w.error));return}if(s.kind==="request"&&s.method==="export"){if(!S||!e.onExport){u({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${s.params.format}" is not implemented`}}});return}try{let d=await e.onExport(s.params.format,s.params.options,S),w=d.data instanceof ArrayBuffer?[d.data]:[];u({kind:"response",requestId:s.requestId,payload:{ok:!0,result:d}},w)}catch(d){let w=d instanceof Error?d.message:String(d);u({kind:"response",requestId:s.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:w}}})}return}if(s.kind==="notification")try{switch(s.method){case"init":{o=s.params,S=P(s.params);let d=await e.onInit(s.params,S);p({kind:"notification",method:"ready",params:d});break}case"setRootPerson":{o&&(o={...o,rootPersonId:s.params.personId}),S&&e.onRootPersonChange&&await e.onRootPersonChange(s.params.personId,S);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:s.params.personId}),S&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(s.params.personId,S);break}case"setSettings":{o&&(o={...o,settings:s.params.settings}),S&&e.onSettingsChange&&await e.onSettingsChange(s.params.settings,S);break}case"setLocale":{o&&(o={...o,locale:s.params.locale}),S&&e.onLocaleChange&&await e.onLocaleChange(s.params.locale,S);break}case"setTheme":{o&&(o={...o,theme:s.params.theme}),S&&e.onThemeChange&&await e.onThemeChange(s.params.theme,S);break}case"cancelRequest":break}}catch(d){let w=d instanceof Error?d.message:String(d),q=d instanceof Error?d.stack:void 0;p({kind:"notification",method:"fatalError",params:{message:w,stack:q}})}}},I=m=>{r||i||(r=m,r.onmessage=s=>{_(s)},r.start(),p({kind:"notification",method:"booted"}))};if(t?.port)I(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)I(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(I),c=m=>{if(m.source!==window.parent)return;let s=m.data;!s||s.type!=="oaks:bootstrap"||s.protocolVersion!=="1"||!m.ports?.[0]||(c&&(window.removeEventListener("message",c),c=null),I(m.ports[0]))},window.addEventListener("message",c);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!i){i=!0,c&&typeof window<"u"&&(window.removeEventListener("message",c),c=null);for(let[,m]of a)m.cleanupAbort?.(),m.reject(new $({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let m of l){oe.delete(m);try{URL.revokeObjectURL(m)}catch{}}if(l.clear(),r){try{r.close()}catch{}r=null}e.onDestroy?.()}}}}function Ge(e){return!!(e instanceof $&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function ve(){let e=0,t=null,r=()=>{e+=1,t?.abort(),t=null},i=()=>{t?.abort();let n=++e,o=new AbortController;return t=o,{seq:n,signal:o.signal,isCurrent:()=>n===e&&!o.signal.aborted}};return{begin:i,cancel:r,async run(n){let o=i();try{let a=await n(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||Ge(a))return;throw a}}}}function Le(e){return e.toLowerCase().replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/œ/g,"oe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}function Pe(e,t){let{year:r,month:i,day:n}=e;if(r===void 0&&i===void 0&&n===void 0)return"";let o=i!==void 0&&i>=1&&i<=12?t.monthsShort[i-1]:"";return n!==void 0&&o&&r!==void 0?`${n} ${o} ${r}`:o&&r!==void 0?`${o} ${r}`:r!==void 0?String(r):n!==void 0&&o?`${n} ${o}`:o}function ke(e,t){if(!e)return"";let r=Pe(e,t);if(!r)return e.raw?.trim()??"";if((e.qualifier==="between"||e.qualifier==="from_to")&&e.end){let i=Pe(e.end,t);if(i)return`${r}${t.qualAnd}${i}`}switch(e.qualifier){case"about":case"estimated":case"calculated":return`${t.qualAbout} ${r}`;case"before":return`${t.qualBefore} ${r}`;case"after":return`${t.qualAfter} ${r}`;default:return r}}function Je(e){if(!e)return null;if(typeof e.year=="number"&&Number.isFinite(e.year)){let t=typeof e.month=="number"&&e.month>=1&&e.month<=12?e.month:0,r=typeof e.day=="number"&&e.day>=1&&e.day<=31?e.day:0;return e.year*1e4+t*100+r}if(e.raw){let t=/\b(\d{3,4})\b/.exec(e.raw);if(t)return Number(t[1])*1e4}return null}function Qe(e){let t=e.name.full?.trim()??"",r=e.name.given?.trim()??"",i=e.name.surname?.trim()??"";if(!r&&!i&&t){let n=t.split(/\s+/);n.length===1?r=n[0]:(i=n[n.length-1],r=n.slice(0,-1).join(" "))}return{firstName:r,lastName:i,fullName:t||[r,i].filter(Boolean).join(" ")||e.id}}function De(e,t){if(!e)return[];let r=[];if(t&&r.push(t),e.raw&&r.push(e.raw),typeof e.year=="number"&&Number.isFinite(e.year)&&(r.push(String(e.year)),typeof e.month=="number"&&e.month>=1&&e.month<=12)){let i=String(e.month).padStart(2,"0");if(r.push(`${e.year}-${i}`),typeof e.day=="number"&&e.day>=1&&e.day<=31){let n=String(e.day).padStart(2,"0");r.push(`${e.year}-${i}-${n}`),r.push(`${n}.${i}.${e.year}`)}}return e.end?.year!==void 0&&Number.isFinite(e.end.year)&&r.push(String(e.end.year)),r}function Xe(e,t){let{firstName:r,lastName:i,fullName:n}=Qe(e),o=(e.alternateNames??[]).map(f=>f.full?.trim()||[f.given,f.surname].filter(Boolean).join(" ").trim()).filter(Boolean),a=ke(e.birth?.date,t),l=ke(e.death?.date,t),c=e.birth?.place?.trim()??"",u=e.death?.place?.trim()??"",p=[r,i,n,...o,e.id,...De(e.birth?.date,a),c,...De(e.death?.date,l),u];return{id:e.id,firstName:r,lastName:i,fullName:n,alternateNames:o,sex:e.sex??"U",birthDateText:a,birthSortKey:Je(e.birth?.date),birthPlace:c,deathDateText:l,deathPlace:u,searchHaystack:Le(p.filter(Boolean).join(" "))}}function Ee(e,t){return e.individuals.map(r=>Xe(r,t))}function ie(...e){let t=new Map,r=new Map;for(let i of e){for(let n of i.individuals??[]){let o=t.get(n.id);o?t.set(n.id,{...o,...n,birth:n.birth??o.birth,death:n.death??o.death,alternateNames:n.alternateNames??o.alternateNames}):t.set(n.id,n)}for(let n of i.families??[])r.set(n.id,n)}return{individuals:[...t.values()],families:[...r.values()]}}function U(e,t,r,i){let n=e.length===0,o=t.length===0;return n&&o?0:n?1:o?-1:r.compare(e,t)*i}function ne(e,t,r){return e===null&&t===null?0:e===null?1:t===null?-1:(e-t)*r}function Ce(e,t,r,i){let n=new Intl.Collator(i||"en",{sensitivity:"base",numeric:!0}),o=r==="desc"?-1:1;return[...e].sort((a,l)=>{let c=0;return t==="lastName"?c=U(a.lastName,l.lastName,n,o)||U(a.firstName,l.firstName,n,1)||ne(a.birthSortKey,l.birthSortKey,1):t==="firstName"?c=U(a.firstName,l.firstName,n,o)||U(a.lastName,l.lastName,n,1)||ne(a.birthSortKey,l.birthSortKey,1):c=ne(a.birthSortKey,l.birthSortKey,o)||U(a.lastName,l.lastName,n,1)||U(a.firstName,l.firstName,n,1),c||n.compare(a.id,l.id)})}function Ne(e){let{sortedRows:t,query:r,selectedPersonId:i}=e,n=Le(r),o=n.length>0,a;if(!o)a=t;else{let c=n.split(" ").filter(Boolean);a=[];for(let u=0;u<t.length;u++){let p=t[u],f=!0;for(let P=0;P<c.length;P++)if(!p.searchHaystack.includes(c[P])){f=!1;break}f&&a.push(p)}}let l=null;return o&&i&&(a.some(u=>u.id===i)||(l=t.find(u=>u.id===i)??null)),{matched:a,outsideFilterSelected:l,totalCount:t.length,hasFilter:o}}var Ye=["lastName","firstName","birthDate","birthPlace","deathDate","deathPlace"],ae={lastName:{weight:18,minPx:95},firstName:{weight:16,minPx:85},birthDate:{weight:13,minPx:88},birthPlace:{weight:23,minPx:115},deathDate:{weight:13,minPx:88},deathPlace:{weight:23,minPx:115},fullName:{weight:100,minPx:140}},se=32,Ze='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>';function b(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function z(e){let t=Ye.filter(r=>e[r]);return t.length>0?t:["fullName"]}function le(e,t){switch(e){case"lastName":return t.colLastName;case"firstName":return t.colFirstName;case"birthDate":return t.colBirthDate;case"birthPlace":return t.colBirthPlace;case"deathDate":return t.colDeathDate;case"deathPlace":return t.colDeathPlace;case"fullName":return t.colNameFallback}}function et(e){return e==="lastName"||e==="firstName"||e==="birthDate"?e:null}function ce(e,t){switch(t){case"lastName":return e.lastName;case"firstName":return e.firstName;case"birthDate":return e.birthDateText;case"birthPlace":return e.birthPlace;case"deathDate":return e.deathDateText;case"deathPlace":return e.deathPlace;case"fullName":return e.fullName}}function Re(e){let t=z(e),r=t.reduce((o,a)=>o+ae[a].weight,0),i=t.reduce((o,a)=>o+ae[a].minPx,0)+se,n=t.map(o=>{let a=(ae[o].weight/r*100).toFixed(2);return`<col style="width:calc((100% - ${se}px) * ${a} / 100)">`});return n.push(`<col style="width:${se}px">`),{colGroupHtml:n.join(""),minWidthPx:i}}function $e(e,t){let i=z(e.columns).map(n=>{let o=le(n,t),a=et(n);if(!a)return`<th scope="col"><span class="pl-th-label">${b(o)}</span></th>`;let l=e.sortBy===a,c=l?e.sortDirection==="asc"?"ascending":"descending":"none",u=l?e.sortDirection==="asc"?"\u25B2":"\u25BC":"\u21C5",p=l&&e.sortDirection==="asc"?t.sortDescTitle(o):t.sortAscTitle(o);return`<th scope="col"><button type="button" class="pl-sort-btn" data-sort-field="${a}" aria-sort="${c}" title="${b(p)}"><span>${b(o)}</span><span class="pl-sort-icon" aria-hidden="true">${u}</span></button></th>`});return i.push('<th scope="col" class="pl-col-actions" aria-label=""></th>'),`<tr>${i.join("")}</tr>`}function Be(e){let{totalRows:t,scrollTop:r,viewportHeight:i,headerHeight:n}=e,o=e.footerHeight??0,a=e.overscan??12;if(t===0)return{startIndex:0,endIndex:0,topSpacerPx:0,bottomSpacerPx:0};let l=Math.max(0,r),c=Math.max(330,i-n-o),u=Math.max(0,Math.floor(l/33)-a),p=Math.min(t,Math.ceil((l+c)/33)+a);return{startIndex:u,endIndex:p,topSpacerPx:u*33,bottomSpacerPx:Math.max(0,(t-p)*33)}}function Ae(e){let{display:t,selectedPersonId:r,currentScrollTop:i,viewportHeight:n,headerHeight:o}=e,a=e.footerHeight??0;if(!r||t.outsideFilterSelected?.id===r)return null;let l=t.matched.findIndex(f=>f.id===r);if(l===-1)return null;let c=l*33,u=c+33,p=Math.max(33,n-o-a);return c>=i&&u<=i+p?null:Math.max(0,c-Math.max(0,(p-33)/2))}function Te(e,t,r,i=33,n=50){return r!=="smooth"?r:Math.abs(t-e)/i<=n?"smooth":"auto"}function Me(e){let{row:t,cols:r,isSelected:i,isOutsideFilter:n,strings:o}=e,a=["pl-row"];i&&a.push("pl-selected"),n&&a.push("pl-outside-filter");let l=r.map((c,u)=>{let p=ce(t,c),f=b(p),_=c==="birthDate"||c==="deathDate"?"pl-cell-date":c==="birthPlace"||c==="deathPlace"?"pl-cell-muted":"",I=p?` title="${f}"`:"";return u===0&&n?`<td class="${_}"${I}><span class="pl-cell-primary"><span class="pl-cell-text">${f||b(t.fullName)}</span><span class="pl-outside-badge" title="${b(o.outsideFilterTitle)}">${b(o.outsideFilterBadge)}</span></span></td>`:`<td class="${_}"${I}>${f}</td>`});return l.push(`<td class="pl-col-actions"><button type="button" class="pl-root-btn" data-root-person-id="${b(t.id)}" title="${b(o.setRootAction)}" aria-label="${b(o.setRootAction)}">${Ze}</button></td>`),`<tr class="${a.join(" ")}" data-person-id="${b(t.id)}" data-sex="${t.sex}"${i?' aria-selected="true"':""}${n?' data-outside-filter="true"':""}>${l.join("")}</tr>`}function He(e){let{display:t,options:r,strings:i}=e;if(!t.outsideFilterSelected)return"";let n=z(r.columns);return Me({row:t.outsideFilterSelected,cols:n,isSelected:!0,isOutsideFilter:!0,strings:i})}function Ie(e){let{display:t,options:r,selectedPersonId:i,strings:n,virtualRange:o}=e,a=z(r.columns),l=a.length+1;if(t.totalCount===0)return`<tr><td colspan="${l}" class="pl-empty-cell">${b(n.noPeople)}</td></tr>`;if(t.matched.length===0)return`<tr><td colspan="${l}" class="pl-empty-cell">${b(n.noMatches)}</td></tr>`;let c=[],u=o?o.startIndex:0,p=o?o.endIndex:t.matched.length;o&&o.topSpacerPx>0&&c.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${l}" style="height:${o.topSpacerPx}px"></td></tr>`);for(let f=u;f<p;f++){let P=t.matched[f];c.push(Me({row:P,cols:a,isSelected:P.id===i,isOutsideFilter:!1,strings:n}))}return o&&o.bottomSpacerPx>0&&c.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${l}" style="height:${o.bottomSpacerPx}px"></td></tr>`),c.join("")}function Fe(e){let{display:t,options:r,strings:i,treeLabel:n,query:o}=e,a=z(r.columns),l=n?`${n} \u2014 ${i.title}`:i.title,c=i.printSubtitle(t.matched.length,t.totalCount,o.trim()),u=a.map(f=>`<th>${b(le(f,i))}</th>`).join(""),p=t.matched.map(f=>{let P=r.colorBySex?` class="sex-${f.sex}"`:"",S=a.map(_=>`<td>${b(ce(f,_))}</td>`).join("");return`<tr${P}>${S}</tr>`}).join("");return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${b(l)}</title>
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
  <h1>${b(l)}</h1>
  <p>${b(c)}</p>
  <table>
    <thead><tr>${u}</tr></thead>
    <tbody>${p}</tbody>
  </table>
</body>
</html>`}var tt={title:"Person List",searchPlaceholder:"Filter by name, date, or place\u2026",searchAriaLabel:"Filter people by name, date, or place",clearSearch:"Clear filter",matchCount:(e,t)=>`${e} of ${t}`,totalCount:e=>e===1?"1 person":`${e} people`,colLastName:"Last name",colFirstName:"First name",colBirthDate:"Birth date",colBirthPlace:"Birth place",colDeathDate:"Death date",colDeathPlace:"Death place",colNameFallback:"Name",outsideFilterBadge:"Not in filter",outsideFilterTitle:"Currently selected person does not match the active filter",setRootAction:"Show chart for this person",noPeople:"No people to display.",noMatches:"No people match your filter.",partialNotice:"Showing loaded profiles only (online source).",dismissNotice:"Dismiss",sortAscTitle:e=>`Sort by ${e} (ascending)`,sortDescTitle:e=>`Sort by ${e} (descending)`,sectionSort:"Sorting",sectionColumns:"Columns",sectionAppearance:"Appearance",fieldSortBy:"Sort by",fieldSortDirection:"Sort order",sortAsc:"Ascending",sortDesc:"Descending",fieldColorBySex:"Color-code by sex",qualAbout:"abt",qualBefore:"bef",qualAfter:"aft",qualBetween:"bet",qualAnd:"\u2013",monthsShort:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],printSubtitle:(e,t,r)=>r?`Showing ${e} of ${t} people matching \u201C${r}\u201D`:`${t} ${t===1?"person":"people"}`},rt={title:"Lista os\xF3b",searchPlaceholder:"Filtruj po nazwisku, imieniu, dacie lub miejscu\u2026",searchAriaLabel:"Filtruj osoby po nazwisku, imieniu, dacie lub miejscu",clearSearch:"Wyczy\u015B\u0107 filtr",matchCount:(e,t)=>`${e} z ${t}`,totalCount:e=>{if(e===1)return"1 osoba";let t=e%10,r=e%100;return t>=2&&t<=4&&(r<12||r>14)?`${e} osoby`:`${e} os\xF3b`},colLastName:"Nazwisko",colFirstName:"Imi\u0119",colBirthDate:"Data ur.",colBirthPlace:"Miejsce ur.",colDeathDate:"Data zm.",colDeathPlace:"Miejsce zm.",colNameFallback:"Osoba",outsideFilterBadge:"Poza filtrem",outsideFilterTitle:"Aktualnie wybrana osoba nie pasuje do aktywnego filtra",setRootAction:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",noPeople:"Brak os\xF3b do wy\u015Bwietlenia.",noMatches:"Brak os\xF3b pasuj\u0105cych do filtra.",partialNotice:"Pokazano tylko wczytane profile (\u017Ar\xF3d\u0142o online).",dismissNotice:"Zamknij",sortAscTitle:e=>`Sortuj wed\u0142ug: ${e} (rosn\u0105co)`,sortDescTitle:e=>`Sortuj wed\u0142ug: ${e} (malej\u0105co)`,sectionSort:"Sortowanie",sectionColumns:"Kolumny",sectionAppearance:"Wygl\u0105d",fieldSortBy:"Sortuj wed\u0142ug",fieldSortDirection:"Kolejno\u015B\u0107",sortAsc:"Rosn\u0105co",sortDesc:"Malej\u0105co",fieldColorBySex:"Koloruj wed\u0142ug p\u0142ci",qualAbout:"ok.",qualBefore:"przed",qualAfter:"po",qualBetween:"mi\u0119dzy",qualAnd:"\u2013",monthsShort:["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","pa\u017A","lis","gru"],printSubtitle:(e,t,r)=>r?`Pokazano ${e} z ${t} os\xF3b dla filtra \u201E${r}\u201D`:`Liczba os\xF3b: ${t}`};function M(e){return e.toLowerCase().startsWith("pl")?rt:tt}var de={sortBy:"lastName",sortDirection:"asc",showLastName:!0,showFirstName:!0,showBirthDate:!0,showBirthPlace:!0,showDeathDate:!0,showDeathPlace:!1,colorBySex:!0};function ue(e){let t=M(e);return{sections:[{id:"columns",title:t.sectionColumns,fields:[{key:"showBirthPlace",type:"boolean",label:t.colBirthPlace,default:!0},{key:"showDeathPlace",type:"boolean",label:t.colDeathPlace,default:!1},{key:"showBirthDate",type:"boolean",label:t.colBirthDate,default:!0},{key:"showDeathDate",type:"boolean",label:t.colDeathDate,default:!0},{key:"showLastName",type:"boolean",label:t.colLastName,default:!0},{key:"showFirstName",type:"boolean",label:t.colFirstName,default:!0}]},{id:"appearance",title:t.sectionAppearance,fields:[{key:"colorBySex",type:"boolean",label:t.fieldColorBySex,default:!0}]}]}}function W(e){return e==="firstName"||e==="birthDate"||e==="lastName"?e:"lastName"}function Q(e){return e==="desc"?"desc":"asc"}function K(e,t){return{sortBy:t?.sortBy??W(e.sortBy),sortDirection:t?.sortDirection??Q(e.sortDirection),columns:{lastName:!!(e.showLastName??!0),firstName:!!(e.showFirstName??!0),birthDate:!!(e.showBirthDate??!0),birthPlace:!!(e.showBirthPlace??!0),deathDate:!!(e.showDeathDate??!0),deathPlace:!!(e.showDeathPlace??!1)},colorBySex:!!(e.colorBySex??!0)}}var Oe=`:root {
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
  --pl-surface: #1e293b;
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
  outline: 2px solid var(--pl-accent);
  outline-offset: 1px;
}

.pl-table-wrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: var(--pl-bg);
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

.pl-sort-btn[aria-sort='ascending'],
.pl-sort-btn[aria-sort='descending'] {
  color: var(--pl-accent);
}

.pl-sort-icon {
  font-size: 9px;
  line-height: 1;
  opacity: 0.35;
}

.pl-sort-btn[aria-sort='ascending'] .pl-sort-icon,
.pl-sort-btn[aria-sort='descending'] .pl-sort-icon {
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
  line-height: 1.4;
}

.pl-col-actions {
  width: 30px;
  padding-left: 2px !important;
  padding-right: 6px !important;
  text-align: right;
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
`;var A=null,N="en",me="light",G=!0,qe="",pe=null,x=null,v={...de},T=null,F="",he=!1,Ue=ve(),H={individuals:[],families:[]},be=[],ze=[],y={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},V=null,J=null,E=null,g=null,k=null,Y=null,C=null,h=null,B=null,te=null,D=null,R=null,L=null,re=null;async function je(e,t){await Ue.run(async r=>{if(G){let l=await e.getAll({signal:r.signal});if(!r.isCurrent())return;H=l.data,Z();return}if(!t){H={individuals:[],families:[]},Z();return}let i=[H],[n,o,a]=await Promise.allSettled([e.getAncestors({personId:t,generations:4},{signal:r.signal}),e.getDescendants({personId:t,generations:3},{signal:r.signal}),e.getPeople({ids:[t],depth:2,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:r.signal})]);r.isCurrent()&&(n.status==="fulfilled"&&i.push(n.value.data),o.status==="fulfilled"&&i.push(o.value.data),a.status==="fulfilled"&&i.push(a.value.data),H=ie(...i),Z())})}async function nt(e,t){if(!(G||!t)&&!H.individuals.some(r=>r.id===t))try{let r=await e.getPeople({ids:[t],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});H=ie(H,r.data),Z()}catch{}}function Z(){be=Ee(H,M(N)),ye()}function ye(){let e=K(v,T);ze=Ce(be,e.sortBy,e.sortDirection,N)}function We(){let e=me==="dark"?"dark":"light";document.documentElement.dataset.theme=e,document.documentElement.style.colorScheme=e;let t=document.getElementById("person-list-oaks-style");t||(t=document.createElement("style"),t.id="person-list-oaks-style",t.textContent=Oe,document.head.appendChild(t))}function Ke(){if(E)return;let e=document.getElementById("app")??document.body;E=document.createElement("div"),E.className="pl-root";let t=document.createElement("div");t.className="pl-search-bar";let r=document.createElement("div");r.className="pl-search-field",r.innerHTML='<svg class="pl-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',g=document.createElement("input"),g.type="text",g.className="pl-search-input",g.autocomplete="off",g.spellcheck=!1,k=document.createElement("button"),k.type="button",k.className="pl-search-clear",k.textContent="\xD7",r.appendChild(g),r.appendChild(k),Y=document.createElement("span"),Y.className="pl-count",t.appendChild(r),t.appendChild(Y),C=document.createElement("div"),C.className="pl-notice",C.setAttribute("role","status"),h=document.createElement("div"),h.className="pl-table-wrap",h.tabIndex=0,B=document.createElement("table"),B.className="pl-table",te=document.createElement("colgroup"),D=document.createElement("thead"),R=document.createElement("tbody"),L=document.createElement("tfoot"),B.appendChild(te),B.appendChild(D),B.appendChild(R),B.appendChild(L),h.appendChild(B),E.appendChild(t),E.appendChild(C),E.appendChild(h),e.replaceChildren(E),h.addEventListener("scroll",()=>{J===null&&(J=requestAnimationFrame(()=>{J=null,ge(!1)}))},{passive:!0}),re=new ResizeObserver(()=>{ge(!1)}),re.observe(h),g.addEventListener("input",()=>{F=g?.value??"",O(!0,"auto")}),g.addEventListener("keydown",o=>{o.key==="Escape"&&F?(o.preventDefault(),F="",g&&(g.value=""),O(!0,"auto")):o.key==="ArrowDown"?(o.preventDefault(),ee(1)):o.key==="ArrowUp"?(o.preventDefault(),ee(-1)):o.key==="Enter"&&x&&(o.preventDefault(),A?.setRootPerson(x))}),k.addEventListener("click",()=>{F="",g&&(g.value="",g.focus()),O(!0,"auto")}),D.addEventListener("click",o=>{let a=o.target?.closest("[data-sort-field]");if(!a)return;let l=W(a.dataset.sortField),c=K(v,T),u=c.sortBy===l&&c.sortDirection==="asc"?"desc":"asc";T={sortBy:l,sortDirection:u},A?.setPluginState(T),ye(),X(!0,"auto")});let i=o=>{let a=o.target?.closest("[data-root-person-id]");if(a?.dataset.rootPersonId){o.stopPropagation();let u=a.dataset.rootPersonId;fe(u),A?.setRootPerson(u);return}let c=o.target?.closest("tr[data-person-id]")?.dataset.personId;c&&(fe(c),A?.selectPerson(c))},n=o=>{let l=o.target?.closest("tr[data-person-id]")?.dataset.personId;l&&(window.getSelection()?.removeAllRanges(),fe(l),A?.setRootPerson(l))};R.addEventListener("click",i),R.addEventListener("dblclick",n),L.addEventListener("click",i),L.addEventListener("dblclick",n),h.addEventListener("keydown",o=>{o.key==="ArrowDown"?(o.preventDefault(),ee(1)):o.key==="ArrowUp"?(o.preventDefault(),ee(-1)):o.key==="Enter"&&x?(o.preventDefault(),A?.setRootPerson(x)):o.key==="/"&&g&&(o.preventDefault(),g.focus(),g.select())})}function fe(e){if(x=e,!R)return;!(y.outsideFilterSelected?.id===e)&&y.outsideFilterSelected&&(y={...y,outsideFilterSelected:null},L&&(L.innerHTML=""));for(let r of R.querySelectorAll("tr.pl-selected"))r.dataset.personId!==e&&(r.classList.remove("pl-selected"),r.removeAttribute("aria-selected"));for(let r of R.querySelectorAll("tr[data-person-id]"))if(r.dataset.personId===e){r.classList.add("pl-selected"),r.setAttribute("aria-selected","true");return}}function ee(e){let t=[];if(y.outsideFilterSelected&&t.push(y.outsideFilterSelected),t.push(...y.matched),t.length===0)return;let r=x?t.findIndex(o=>o.id===x):-1,i=r===-1?e>0?0:t.length-1:Math.max(0,Math.min(t.length-1,r+e)),n=t[i];!n||n.id===x||(x=n.id,A?.selectPerson(n.id),O(!0,"auto"))}function ge(e){if(!R||!h)return;let t=K(v,T),r=M(N);e&&L&&(L.innerHTML=He({display:y,options:t,strings:r}));let i=Be({totalRows:y.matched.length,scrollTop:h.scrollTop,viewportHeight:h.clientHeight,headerHeight:D?D.offsetHeight:0,footerHeight:L?L.offsetHeight:0});!e&&V&&V.startIndex===i.startIndex&&V.endIndex===i.endIndex&&V.topSpacerPx===i.topSpacerPx&&V.bottomSpacerPx===i.bottomSpacerPx||(V=i,R.innerHTML=Ie({display:y,options:t,selectedPersonId:x,strings:r,virtualRange:i}))}function O(e,t="auto"){Ke();let r=M(N);k&&k.classList.toggle("visible",F.length>0),y=Ne({sortedRows:ze,query:F,selectedPersonId:x}),Y&&(Y.textContent=y.hasFilter?r.matchCount(y.matched.length,y.totalCount):r.totalCount(y.totalCount));let i=y.outsideFilterSelected?33:0,n=0;if(h){let o=Math.max(0,h.clientHeight-(D?D.offsetHeight:0)-i);n=Math.max(0,y.matched.length*33-o),h.scrollTop>n&&(h.scrollTop=n)}if(e&&h){let o=Ae({display:y,selectedPersonId:x,currentScrollTop:h.scrollTop,viewportHeight:h.clientHeight,headerHeight:D?D.offsetHeight:0,footerHeight:i});if(o!==null){let a=Math.min(o,n);Te(h.scrollTop,a,t)==="smooth"?h.scrollTo({top:a,behavior:"smooth"}):h.scrollTop=a}}ge(!0)}function X(e,t="auto"){Ke(),We();let r=M(N),i=K(v,T);if(E&&(E.dataset.colorBySex=String(i.colorBySex)),g&&(g.placeholder=r.searchPlaceholder,g.setAttribute("aria-label",r.searchAriaLabel)),k&&(k.title=r.clearSearch,k.setAttribute("aria-label",r.clearSearch)),C){let n=!G&&be.length>0&&!he;if(C.classList.toggle("visible",n),n){C.replaceChildren();let o=document.createElement("span");o.textContent=r.partialNotice;let a=document.createElement("button");a.type="button",a.className="pl-notice-close",a.textContent="\xD7",a.title=r.dismissNotice,a.setAttribute("aria-label",r.dismissNotice),a.addEventListener("click",()=>{he=!0,C?.classList.remove("visible")}),C.append(o,a)}else C.replaceChildren()}if(te&&B){let{colGroupHtml:n,minWidthPx:o}=Re(i.columns);te.innerHTML=n,B.style.minWidth=`${o}px`}D&&(D.innerHTML=$e(i,r)),O(e,t)}Se({async onInit(e,t){A=t,N=e.locale,me=e.theme,G=!!(e.sourceInfo?.isEager??!0),qe=e.sourceInfo?.label??"",pe=e.rootPersonId,x=e.selectedPersonId??e.rootPersonId,v={...de,...e.settings},he=!1;let r=e.pluginState;return T=r&&(r.sortBy!==void 0||r.sortDirection!==void 0)?{sortBy:W(r.sortBy),sortDirection:Q(r.sortDirection)}:null,await je(t,x??pe),X(!0,"auto"),{settingsSchema:ue(N),supportedExports:["print-html"]}},async onRootPersonChange(e,t){pe=e,x||(x=e),G?O(!0,"smooth"):(await je(t,e),X(!0,"smooth"))},async onSelectedPersonChange(e,t){let r=e===x;x=e,G||await nt(t,e),!(r&&(R?.querySelector("tr.pl-selected")||L?.querySelector("tr.pl-selected")))&&O(!0,"smooth")},onSettingsChange(e){let t=W(v.sortBy),r=Q(v.sortDirection);v={...v,...e};let i=W(v.sortBy),n=Q(v.sortDirection);(i!==t||n!==r)&&(T=null,ye()),X(!0,"auto")},onLocaleChange(e,t){N=e,t.setSettingsSchema(ue(N)),Z(),X(!1)},onThemeChange(e){me=e,We()},async onExport(e){if(e!=="print-html")throw new Error(`Unsupported export format: ${e}`);let t=K(v,T);return{mimeType:"text/html",data:Fe({display:y,options:t,strings:M(N),treeLabel:qe,query:F}),filename:"person-list.html"}},onDestroy(){Ue.cancel(),J!==null&&(cancelAnimationFrame(J),J=null),re?.disconnect(),re=null,E=null,A=null}});})();
