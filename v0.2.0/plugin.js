"use strict";(()=>{var A=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},te=new Map;function xe(e,t){let r=null,l=!1,o=0,n=null,a=new Map,s=new Set,c=null,p=(f,i)=>{!r||l||(i&&i.length>0?r.postMessage(f,i):r.postMessage(f))},u=f=>p(f),m=(f,i,d)=>{if(l||!r)return Promise.reject(new A({code:"CANCELLED",message:"Plugin session is not active"}));if(d?.aborted)return Promise.reject(new A({code:"CANCELLED",message:"Request aborted"}));let x=`p_${++o}`;return new Promise((_,q)=>{let ge;if(d){let ye=()=>{a.get(x)&&(a.delete(x),u({kind:"notification",method:"cancelRequest",params:{requestId:x}}),q(new A({code:"CANCELLED",message:"Request cancelled"})))};d.addEventListener("abort",ye,{once:!0}),ge=()=>d.removeEventListener("abort",ye)}a.set(x,{resolve:_,reject:q,cleanupAbort:ge}),p({kind:"request",requestId:x,method:f,params:i})})},P=f=>({get init(){return n??f},getPeople:(i,d)=>m("getPeople",i,d?.signal),getAncestors:(i,d)=>m("getAncestors",i,d?.signal),getDescendants:(i,d)=>m("getDescendants",i,d?.signal),getAll:i=>m("getAll",{},i?.signal),getMedia:(i,d)=>m("getMedia",i,d?.signal),async getMediaObjectUrl(i,d){let x=await m("getMedia",{mediaId:i,maxWidth:d?.maxWidth,maxHeight:d?.maxHeight},d?.signal),_=new Blob([x.data],{type:x.mimeType||"application/octet-stream"}),q=URL.createObjectURL(_);return s.add(q),te.set(q,_),q},revokeMediaObjectUrl(i){if(s.delete(i)){te.delete(i);try{URL.revokeObjectURL(i)}catch{}}},openPersonLink:(i,d)=>m("openPersonLink",{personId:i,url:d}),selectPerson:i=>u({kind:"notification",method:"selectPerson",params:{personId:i}}),setRootPerson:i=>u({kind:"notification",method:"requestRootPerson",params:{personId:i}}),setPluginState:i=>u({kind:"notification",method:"updatePluginState",params:{pluginState:i}}),setSettingsSchema:i=>u({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:i}}),reportFatalError:(i,d)=>u({kind:"notification",method:"fatalError",params:{message:i,stack:d}})}),S=null,O=async f=>{if(l)return;let i=f.data;if(!(!i||typeof i!="object")){if(i.kind==="response"){let d=a.get(i.requestId);if(!d)return;a.delete(i.requestId),d.cleanupAbort?.();let x=i.payload;x.ok?d.resolve(x.result):d.reject(new A(x.error));return}if(i.kind==="request"&&i.method==="export"){if(!S||!e.onExport){p({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${i.params.format}" is not implemented`}}});return}try{let d=await e.onExport(i.params.format,i.params.options,S),x=d.data instanceof ArrayBuffer?[d.data]:[];p({kind:"response",requestId:i.requestId,payload:{ok:!0,result:d}},x)}catch(d){let x=d instanceof Error?d.message:String(d);p({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:x}}})}return}if(i.kind==="notification")try{switch(i.method){case"init":{n=i.params,S=P(i.params);let d=await e.onInit(i.params,S);u({kind:"notification",method:"ready",params:d});break}case"setRootPerson":{n&&(n={...n,rootPersonId:i.params.personId}),S&&e.onRootPersonChange&&await e.onRootPersonChange(i.params.personId,S);break}case"setSelectedPerson":{n&&(n={...n,selectedPersonId:i.params.personId}),S&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(i.params.personId,S);break}case"setSettings":{n&&(n={...n,settings:i.params.settings}),S&&e.onSettingsChange&&await e.onSettingsChange(i.params.settings,S);break}case"setLocale":{n&&(n={...n,locale:i.params.locale}),S&&e.onLocaleChange&&await e.onLocaleChange(i.params.locale,S);break}case"setTheme":{n&&(n={...n,theme:i.params.theme}),S&&e.onThemeChange&&await e.onThemeChange(i.params.theme,S);break}case"cancelRequest":break}}catch(d){let x=d instanceof Error?d.message:String(d),_=d instanceof Error?d.stack:void 0;u({kind:"notification",method:"fatalError",params:{message:x,stack:_}})}}},$=f=>{r||l||(r=f,r.onmessage=i=>{O(i)},r.start(),u({kind:"notification",method:"booted"}))};if(t?.port)$(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)$(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push($),c=f=>{if(f.source!==window.parent)return;let i=f.data;!i||i.type!=="oaks:bootstrap"||i.protocolVersion!=="1"||!f.ports?.[0]||(c&&(window.removeEventListener("message",c),c=null),$(f.ports[0]))},window.addEventListener("message",c);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!l){l=!0,c&&typeof window<"u"&&(window.removeEventListener("message",c),c=null);for(let[,f]of a)f.cleanupAbort?.(),f.reject(new A({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let f of s){te.delete(f);try{URL.revokeObjectURL(f)}catch{}}if(s.clear(),r){try{r.close()}catch{}r=null}e.onDestroy?.()}}}}function Pe(e){return e.toLowerCase().replace(/ł/g,"l").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/œ/g,"oe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}function we(e,t){let{year:r,month:l,day:o}=e;if(r===void 0&&l===void 0&&o===void 0)return"";let n=l!==void 0&&l>=1&&l<=12?t.monthsShort[l-1]:"";return o!==void 0&&n&&r!==void 0?`${o} ${n} ${r}`:n&&r!==void 0?`${n} ${r}`:r!==void 0?String(r):o!==void 0&&n?`${o} ${n}`:n}function Se(e,t){if(!e)return"";let r=we(e,t);if(!r)return e.raw?.trim()??"";if((e.qualifier==="between"||e.qualifier==="from_to")&&e.end){let l=we(e.end,t);if(l)return`${r}${t.qualAnd}${l}`}switch(e.qualifier){case"about":case"estimated":case"calculated":return`${t.qualAbout} ${r}`;case"before":return`${t.qualBefore} ${r}`;case"after":return`${t.qualAfter} ${r}`;default:return r}}function Ke(e){if(!e)return null;if(typeof e.year=="number"&&Number.isFinite(e.year)){let t=typeof e.month=="number"&&e.month>=1&&e.month<=12?e.month:0,r=typeof e.day=="number"&&e.day>=1&&e.day<=31?e.day:0;return e.year*1e4+t*100+r}if(e.raw){let t=/\b(\d{3,4})\b/.exec(e.raw);if(t)return Number(t[1])*1e4}return null}function Ue(e){let t=e.name.full?.trim()??"",r=e.name.given?.trim()??"",l=e.name.surname?.trim()??"";if(!r&&!l&&t){let o=t.split(/\s+/);o.length===1?r=o[0]:(l=o[o.length-1],r=o.slice(0,-1).join(" "))}return{firstName:r,lastName:l,fullName:t||[r,l].filter(Boolean).join(" ")||e.id}}function ve(e,t){if(!e)return[];let r=[];if(t&&r.push(t),e.raw&&r.push(e.raw),typeof e.year=="number"&&Number.isFinite(e.year)&&(r.push(String(e.year)),typeof e.month=="number"&&e.month>=1&&e.month<=12)){let l=String(e.month).padStart(2,"0");if(r.push(`${e.year}-${l}`),typeof e.day=="number"&&e.day>=1&&e.day<=31){let o=String(e.day).padStart(2,"0");r.push(`${e.year}-${l}-${o}`),r.push(`${o}.${l}.${e.year}`)}}return e.end?.year!==void 0&&Number.isFinite(e.end.year)&&r.push(String(e.end.year)),r}function Ve(e,t){let{firstName:r,lastName:l,fullName:o}=Ue(e),n=(e.alternateNames??[]).map(m=>m.full?.trim()||[m.given,m.surname].filter(Boolean).join(" ").trim()).filter(Boolean),a=Se(e.birth?.date,t),s=Se(e.death?.date,t),c=e.birth?.place?.trim()??"",p=e.death?.place?.trim()??"",u=[r,l,o,...n,e.id,...ve(e.birth?.date,a),c,...ve(e.death?.date,s),p];return{id:e.id,firstName:r,lastName:l,fullName:o,alternateNames:n,sex:e.sex??"U",birthDateText:a,birthSortKey:Ke(e.birth?.date),birthPlace:c,deathDateText:s,deathPlace:p,searchHaystack:Pe(u.filter(Boolean).join(" "))}}function De(e,t){return e.individuals.map(r=>Ve(r,t))}function oe(...e){let t=new Map,r=new Map;for(let l of e){for(let o of l.individuals??[]){let n=t.get(o.id);n?t.set(o.id,{...n,...o,birth:o.birth??n.birth,death:o.death??n.death,alternateNames:o.alternateNames??n.alternateNames}):t.set(o.id,o)}for(let o of l.families??[])r.set(o.id,o)}return{individuals:[...t.values()],families:[...r.values()]}}function j(e,t,r,l){let o=e.length===0,n=t.length===0;return o&&n?0:o?1:n?-1:r.compare(e,t)*l}function re(e,t,r){return e===null&&t===null?0:e===null?1:t===null?-1:(e-t)*r}function Le(e,t,r,l){let o=new Intl.Collator(l||"en",{sensitivity:"base",numeric:!0}),n=r==="desc"?-1:1;return[...e].sort((a,s)=>{let c=0;return t==="lastName"?c=j(a.lastName,s.lastName,o,n)||j(a.firstName,s.firstName,o,1)||re(a.birthSortKey,s.birthSortKey,1):t==="firstName"?c=j(a.firstName,s.firstName,o,n)||j(a.lastName,s.lastName,o,1)||re(a.birthSortKey,s.birthSortKey,1):c=re(a.birthSortKey,s.birthSortKey,n)||j(a.lastName,s.lastName,o,1)||j(a.firstName,s.firstName,o,1),c||o.compare(a.id,s.id)})}function ke(e){let{sortedRows:t,query:r,selectedPersonId:l}=e,o=Pe(r),n=o.length>0,a;if(!n)a=t;else{let c=o.split(" ").filter(Boolean);a=[];for(let p=0;p<t.length;p++){let u=t[p],m=!0;for(let P=0;P<c.length;P++)if(!u.searchHaystack.includes(c[P])){m=!1;break}m&&a.push(u)}}let s=null;return n&&l&&(a.some(p=>p.id===l)||(s=t.find(p=>p.id===l)??null)),{matched:a,outsideFilterSelected:s,totalCount:t.length,hasFilter:n}}var We=["lastName","firstName","birthDate","birthPlace","deathDate","deathPlace"],ne={lastName:{weight:18,minPx:95},firstName:{weight:16,minPx:85},birthDate:{weight:13,minPx:88},birthPlace:{weight:23,minPx:115},deathDate:{weight:13,minPx:88},deathPlace:{weight:23,minPx:115},fullName:{weight:100,minPx:140}},le=32,Ge='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>';function g(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function z(e){let t=We.filter(r=>e[r]);return t.length>0?t:["fullName"]}function ie(e,t){switch(e){case"lastName":return t.colLastName;case"firstName":return t.colFirstName;case"birthDate":return t.colBirthDate;case"birthPlace":return t.colBirthPlace;case"deathDate":return t.colDeathDate;case"deathPlace":return t.colDeathPlace;case"fullName":return t.colNameFallback}}function Je(e){return e==="lastName"||e==="firstName"||e==="birthDate"?e:null}function ae(e,t){switch(t){case"lastName":return e.lastName;case"firstName":return e.firstName;case"birthDate":return e.birthDateText;case"birthPlace":return e.birthPlace;case"deathDate":return e.deathDateText;case"deathPlace":return e.deathPlace;case"fullName":return e.fullName}}function Ne(e){let t=z(e),r=t.reduce((n,a)=>n+ne[a].weight,0),l=t.reduce((n,a)=>n+ne[a].minPx,0)+le,o=t.map(n=>{let a=(ne[n].weight/r*100).toFixed(2);return`<col style="width:calc((100% - ${le}px) * ${a} / 100)">`});return o.push(`<col style="width:${le}px">`),{colGroupHtml:o.join(""),minWidthPx:l}}function Ee(e,t){let l=z(e.columns).map(o=>{let n=ie(o,t),a=Je(o);if(!a)return`<th scope="col"><span class="pl-th-label">${g(n)}</span></th>`;let s=e.sortBy===a,c=s?e.sortDirection==="asc"?"ascending":"descending":"none",p=s?e.sortDirection==="asc"?"\u25B2":"\u25BC":"\u21C5",u=s&&e.sortDirection==="asc"?t.sortDescTitle(n):t.sortAscTitle(n);return`<th scope="col"><button type="button" class="pl-sort-btn" data-sort-field="${a}" aria-sort="${c}" title="${g(u)}"><span>${g(n)}</span><span class="pl-sort-icon" aria-hidden="true">${p}</span></button></th>`});return l.push('<th scope="col" class="pl-col-actions" aria-label=""></th>'),`<tr>${l.join("")}</tr>`}function Re(e){let{totalRows:t,scrollTop:r,viewportHeight:l,headerHeight:o}=e,n=e.footerHeight??0,a=e.overscan??12;if(t===0)return{startIndex:0,endIndex:0,topSpacerPx:0,bottomSpacerPx:0};let s=Math.max(0,r),c=Math.max(330,l-o-n),p=Math.max(0,Math.floor(s/33)-a),u=Math.min(t,Math.ceil((s+c)/33)+a);return{startIndex:p,endIndex:u,topSpacerPx:p*33,bottomSpacerPx:Math.max(0,(t-u)*33)}}function Te(e){let{display:t,selectedPersonId:r,currentScrollTop:l,viewportHeight:o,headerHeight:n}=e,a=e.footerHeight??0;if(!r||t.outsideFilterSelected?.id===r)return null;let s=t.matched.findIndex(m=>m.id===r);if(s===-1)return null;let c=s*33,p=c+33,u=Math.max(33,o-n-a);return c>=l&&p<=l+u?null:Math.max(0,c-Math.max(0,(u-33)/2))}function Ce(e){let{row:t,cols:r,isSelected:l,isOutsideFilter:o,strings:n}=e,a=["pl-row"];l&&a.push("pl-selected"),o&&a.push("pl-outside-filter");let s=r.map((c,p)=>{let u=ae(t,c),m=g(u),O=c==="birthDate"||c==="deathDate"?"pl-cell-date":c==="birthPlace"||c==="deathPlace"?"pl-cell-muted":"",$=u?` title="${m}"`:"";return p===0&&o?`<td class="${O}"${$}><span class="pl-cell-primary"><span class="pl-cell-text">${m||g(t.fullName)}</span><span class="pl-outside-badge" title="${g(n.outsideFilterTitle)}">${g(n.outsideFilterBadge)}</span></span></td>`:`<td class="${O}"${$}>${m}</td>`});return s.push(`<td class="pl-col-actions"><button type="button" class="pl-root-btn" data-root-person-id="${g(t.id)}" title="${g(n.setRootAction)}" aria-label="${g(n.setRootAction)}">${Ge}</button></td>`),`<tr class="${a.join(" ")}" data-person-id="${g(t.id)}" data-sex="${t.sex}"${l?' aria-selected="true"':""}${o?' data-outside-filter="true"':""}>${s.join("")}</tr>`}function Be(e){let{display:t,options:r,strings:l}=e;if(!t.outsideFilterSelected)return"";let o=z(r.columns);return Ce({row:t.outsideFilterSelected,cols:o,isSelected:!0,isOutsideFilter:!0,strings:l})}function He(e){let{display:t,options:r,selectedPersonId:l,strings:o,virtualRange:n}=e,a=z(r.columns),s=a.length+1;if(t.totalCount===0)return`<tr><td colspan="${s}" class="pl-empty-cell">${g(o.noPeople)}</td></tr>`;if(t.matched.length===0)return`<tr><td colspan="${s}" class="pl-empty-cell">${g(o.noMatches)}</td></tr>`;let c=[],p=n?n.startIndex:0,u=n?n.endIndex:t.matched.length;n&&n.topSpacerPx>0&&c.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${s}" style="height:${n.topSpacerPx}px"></td></tr>`);for(let m=p;m<u;m++){let P=t.matched[m];c.push(Ce({row:P,cols:a,isSelected:P.id===l,isOutsideFilter:!1,strings:o}))}return n&&n.bottomSpacerPx>0&&c.push(`<tr class="pl-spacer" aria-hidden="true"><td colspan="${s}" style="height:${n.bottomSpacerPx}px"></td></tr>`),c.join("")}function $e(e){let{display:t,options:r,strings:l,treeLabel:o,query:n}=e,a=z(r.columns),s=o?`${o} \u2014 ${l.title}`:l.title,c=l.printSubtitle(t.matched.length,t.totalCount,n.trim()),p=a.map(m=>`<th>${g(ie(m,l))}</th>`).join(""),u=t.matched.map(m=>{let P=r.colorBySex?` class="sex-${m.sex}"`:"",S=a.map(O=>`<td>${g(ae(m,O))}</td>`).join("");return`<tr${P}>${S}</tr>`}).join("");return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${g(s)}</title>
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
  <h1>${g(s)}</h1>
  <p>${g(c)}</p>
  <table>
    <thead><tr>${p}</tr></thead>
    <tbody>${u}</tbody>
  </table>
</body>
</html>`}var Xe={title:"Person List",searchPlaceholder:"Filter by name, date, or place\u2026",searchAriaLabel:"Filter people by name, date, or place",clearSearch:"Clear filter",matchCount:(e,t)=>`${e} of ${t}`,totalCount:e=>e===1?"1 person":`${e} people`,colLastName:"Last name",colFirstName:"First name",colBirthDate:"Birth date",colBirthPlace:"Birth place",colDeathDate:"Death date",colDeathPlace:"Death place",colNameFallback:"Name",outsideFilterBadge:"Not in filter",outsideFilterTitle:"Currently selected person does not match the active filter",setRootAction:"Show chart for this person",noPeople:"No people to display.",noMatches:"No people match your filter.",partialNotice:"Showing loaded profiles only (online source).",sortAscTitle:e=>`Sort by ${e} (ascending)`,sortDescTitle:e=>`Sort by ${e} (descending)`,sectionSort:"Sorting",sectionColumns:"Columns",sectionAppearance:"Appearance",fieldSortBy:"Sort by",fieldSortDirection:"Sort order",sortAsc:"Ascending",sortDesc:"Descending",fieldColorBySex:"Color-code by sex",qualAbout:"abt",qualBefore:"bef",qualAfter:"aft",qualBetween:"bet",qualAnd:"\u2013",monthsShort:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],printSubtitle:(e,t,r)=>r?`Showing ${e} of ${t} people matching \u201C${r}\u201D`:`${t} ${t===1?"person":"people"}`},Qe={title:"Lista os\xF3b",searchPlaceholder:"Filtruj po nazwisku, imieniu, dacie lub miejscu\u2026",searchAriaLabel:"Filtruj osoby po nazwisku, imieniu, dacie lub miejscu",clearSearch:"Wyczy\u015B\u0107 filtr",matchCount:(e,t)=>`${e} z ${t}`,totalCount:e=>{if(e===1)return"1 osoba";let t=e%10,r=e%100;return t>=2&&t<=4&&(r<12||r>14)?`${e} osoby`:`${e} os\xF3b`},colLastName:"Nazwisko",colFirstName:"Imi\u0119",colBirthDate:"Data ur.",colBirthPlace:"Miejsce ur.",colDeathDate:"Data zm.",colDeathPlace:"Miejsce zm.",colNameFallback:"Osoba",outsideFilterBadge:"Poza filtrem",outsideFilterTitle:"Aktualnie wybrana osoba nie pasuje do aktywnego filtra",setRootAction:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",noPeople:"Brak os\xF3b do wy\u015Bwietlenia.",noMatches:"Brak os\xF3b pasuj\u0105cych do filtra.",partialNotice:"Pokazano tylko wczytane profile (\u017Ar\xF3d\u0142o online).",sortAscTitle:e=>`Sortuj wed\u0142ug: ${e} (rosn\u0105co)`,sortDescTitle:e=>`Sortuj wed\u0142ug: ${e} (malej\u0105co)`,sectionSort:"Sortowanie",sectionColumns:"Kolumny",sectionAppearance:"Wygl\u0105d",fieldSortBy:"Sortuj wed\u0142ug",fieldSortDirection:"Kolejno\u015B\u0107",sortAsc:"Rosn\u0105co",sortDesc:"Malej\u0105co",fieldColorBySex:"Koloruj wed\u0142ug p\u0142ci",qualAbout:"ok.",qualBefore:"przed",qualAfter:"po",qualBetween:"mi\u0119dzy",qualAnd:"\u2013",monthsShort:["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","pa\u017A","lis","gru"],printSubtitle:(e,t,r)=>r?`Pokazano ${e} z ${t} os\xF3b dla filtra \u201E${r}\u201D`:`Liczba os\xF3b: ${t}`};function C(e){return e.toLowerCase().startsWith("pl")?Qe:Xe}var se={sortBy:"lastName",sortDirection:"asc",showLastName:!0,showFirstName:!0,showBirthDate:!0,showBirthPlace:!0,showDeathDate:!0,showDeathPlace:!1,colorBySex:!0};function ce(e){let t=C(e);return{sections:[{id:"columns",title:t.sectionColumns,fields:[{key:"showBirthPlace",type:"boolean",label:t.colBirthPlace,default:!0},{key:"showDeathPlace",type:"boolean",label:t.colDeathPlace,default:!1},{key:"showBirthDate",type:"boolean",label:t.colBirthDate,default:!0},{key:"showDeathDate",type:"boolean",label:t.colDeathDate,default:!0},{key:"showLastName",type:"boolean",label:t.colLastName,default:!0},{key:"showFirstName",type:"boolean",label:t.colFirstName,default:!0}]},{id:"appearance",title:t.sectionAppearance,fields:[{key:"colorBySex",type:"boolean",label:t.fieldColorBySex,default:!0}]},{id:"sort",title:t.sectionSort,fields:[{key:"sortBy",type:"select",label:t.fieldSortBy,options:[{value:"lastName",label:t.colLastName},{value:"firstName",label:t.colFirstName},{value:"birthDate",label:t.colBirthDate}],default:"lastName"},{key:"sortDirection",type:"select",label:t.fieldSortDirection,options:[{value:"asc",label:t.sortAsc},{value:"desc",label:t.sortDesc}],default:"asc"}]}]}}function G(e){return e==="firstName"||e==="birthDate"||e==="lastName"?e:"lastName"}function Y(e){return e==="desc"?"desc":"asc"}function K(e,t){return{sortBy:t?.sortBy??G(e.sortBy),sortDirection:t?.sortDirection??Y(e.sortDirection),columns:{lastName:!!(e.showLastName??!0),firstName:!!(e.showFirstName??!0),birthDate:!!(e.showBirthDate??!0),birthPlace:!!(e.showBirthPlace??!0),deathDate:!!(e.showDeathDate??!0),deathPlace:!!(e.showDeathPlace??!1)},colorBySex:!!(e.colorBySex??!0)}}var Ae=`:root {
  --pl-bg: #ffffff;
  --pl-surface: #f8fafc;
  --pl-surface-hover: #f1f5f9;
  --pl-border: #e2e8f0;
  --pl-border-strong: #cbd5e1;
  --pl-text: #0f172a;
  --pl-text-secondary: #475569;
  --pl-muted: #64748b;
  --pl-accent: #2563eb;
  --pl-accent-soft: #eff6ff;
  --pl-accent-border: #93c5fd;
  --pl-male-bar: #3b82f6;
  --pl-female-bar: #ec4899;
  --pl-other-bar: #8b5cf6;
  --pl-unknown-bar: #94a3b8;
  --pl-outside-bg: #fffbeb;
  --pl-outside-border: #f59e0b;
  --pl-outside-badge-bg: #fef3c7;
  --pl-outside-badge-text: #92400e;
  --pl-outside-badge-border: #fcd34d;
  --pl-notice-bg: #fefce8;
  --pl-notice-border: #fde68a;
  --pl-notice-text: #854d0e;
}

:root[data-theme='dark'] {
  --pl-bg: #0f172a;
  --pl-surface: #1e293b;
  --pl-surface-hover: #273449;
  --pl-border: #334155;
  --pl-border-strong: #475569;
  --pl-text: #f1f5f9;
  --pl-text-secondary: #cbd5e1;
  --pl-muted: #94a3b8;
  --pl-accent: #60a5fa;
  --pl-accent-soft: rgba(37, 99, 235, 0.24);
  --pl-accent-border: #3b82f6;
  --pl-male-bar: #60a5fa;
  --pl-female-bar: #f472b6;
  --pl-other-bar: #a78bfa;
  --pl-unknown-bar: #64748b;
  --pl-outside-bg: #2e2412;
  --pl-outside-border: #d97706;
  --pl-outside-badge-bg: rgba(245, 158, 11, 0.24);
  --pl-outside-badge-text: #fde68a;
  --pl-outside-badge-border: rgba(245, 158, 11, 0.55);
  --pl-notice-bg: rgba(234, 179, 8, 0.14);
  --pl-notice-border: rgba(234, 179, 8, 0.35);
  --pl-notice-text: #fef08a;
}

* {
  box-sizing: border-box;
}

html,
body {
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
  padding: 5px 12px;
  font-size: 11.5px;
  background: var(--pl-notice-bg);
  color: var(--pl-notice-text);
  border-bottom: 1px solid var(--pl-notice-border);
  flex-shrink: 0;
}

.pl-notice.visible {
  display: block;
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
`;var I=null,N="en",me="light",V=!0,Fe="",de=null,w=null,v={...se},H=null,F="",B={individuals:[],families:[]},he=[],_e=[],y={matched:[],outsideFilterSelected:null,totalCount:0,hasFilter:!1},U=null,pe=null,R=null,h=null,D=null,X=null,W=null,b=null,T=null,ee=null,L=null,E=null,k=null,Me=null;async function Oe(e,t){if(V){B=(await e.getAll()).data,Q();return}if(!t){B={individuals:[],families:[]},Q();return}let r=[B],[l,o,n]=await Promise.allSettled([e.getAncestors({personId:t,generations:4}),e.getDescendants({personId:t,generations:3}),e.getPeople({ids:[t],depth:2,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0})]);l.status==="fulfilled"&&r.push(l.value.data),o.status==="fulfilled"&&r.push(o.value.data),n.status==="fulfilled"&&r.push(n.value.data),B=oe(...r),Q()}async function Ze(e,t){if(!(V||!t)&&!B.individuals.some(r=>r.id===t))try{let r=await e.getPeople({ids:[t],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0});B=oe(B,r.data),Q()}catch{}}function Q(){he=De(B,C(N)),be()}function be(){let e=K(v,H);_e=Le(he,e.sortBy,e.sortDirection,N)}function qe(){document.documentElement.dataset.theme=me;let e=document.getElementById("person-list-oaks-style");e||(e=document.createElement("style"),e.id="person-list-oaks-style",e.textContent=Ae,document.head.appendChild(e))}function je(){if(R)return;document.body.innerHTML="",R=document.createElement("div"),R.className="pl-root";let e=document.createElement("div");e.className="pl-search-bar";let t=document.createElement("div");t.className="pl-search-field",t.innerHTML='<svg class="pl-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',h=document.createElement("input"),h.type="text",h.className="pl-search-input",h.autocomplete="off",h.spellcheck=!1,D=document.createElement("button"),D.type="button",D.className="pl-search-clear",D.textContent="\xD7",t.appendChild(h),t.appendChild(D),X=document.createElement("span"),X.className="pl-count",e.appendChild(t),e.appendChild(X),W=document.createElement("div"),W.className="pl-notice",b=document.createElement("div"),b.className="pl-table-wrap",b.tabIndex=0,T=document.createElement("table"),T.className="pl-table",ee=document.createElement("colgroup"),L=document.createElement("thead"),E=document.createElement("tbody"),k=document.createElement("tfoot"),T.appendChild(ee),T.appendChild(L),T.appendChild(E),T.appendChild(k),b.appendChild(T),R.appendChild(e),R.appendChild(W),R.appendChild(b),document.body.appendChild(R),b.addEventListener("scroll",()=>{pe===null&&(pe=requestAnimationFrame(()=>{pe=null,fe(!1)}))},{passive:!0}),Me=new ResizeObserver(()=>{fe(!1)}),Me.observe(b),h.addEventListener("input",()=>{F=h?.value??"",M(!0,"auto")}),h.addEventListener("keydown",o=>{o.key==="Escape"&&F?(o.preventDefault(),F="",h&&(h.value=""),M(!0,"auto")):o.key==="ArrowDown"?(o.preventDefault(),Z(1)):o.key==="ArrowUp"?(o.preventDefault(),Z(-1)):o.key==="Enter"&&w&&(o.preventDefault(),I?.setRootPerson(w))}),D.addEventListener("click",()=>{F="",h&&(h.value="",h.focus()),M(!0,"auto")}),L.addEventListener("click",o=>{let n=o.target?.closest("[data-sort-field]");if(!n)return;let a=G(n.dataset.sortField),s=K(v,H),c=s.sortBy===a&&s.sortDirection==="asc"?"desc":"asc";H={sortBy:a,sortDirection:c},be(),J(!0,"auto")});let r=o=>{let n=o.target?.closest("[data-root-person-id]");if(n?.dataset.rootPersonId){o.stopPropagation();let c=n.dataset.rootPersonId;ue(c),I?.setRootPerson(c);return}let s=o.target?.closest("tr[data-person-id]")?.dataset.personId;s&&(ue(s),I?.selectPerson(s))},l=o=>{let a=o.target?.closest("tr[data-person-id]")?.dataset.personId;a&&(window.getSelection()?.removeAllRanges(),ue(a),I?.setRootPerson(a))};E.addEventListener("click",r),E.addEventListener("dblclick",l),k.addEventListener("click",r),k.addEventListener("dblclick",l),b.addEventListener("keydown",o=>{o.key==="ArrowDown"?(o.preventDefault(),Z(1)):o.key==="ArrowUp"?(o.preventDefault(),Z(-1)):o.key==="Enter"&&w?(o.preventDefault(),I?.setRootPerson(w)):o.key==="/"&&h&&(o.preventDefault(),h.focus(),h.select())})}function ue(e){if(w=e,!E)return;!(y.outsideFilterSelected?.id===e)&&y.outsideFilterSelected&&(y={...y,outsideFilterSelected:null},k&&(k.innerHTML=""));for(let r of E.querySelectorAll("tr.pl-selected"))r.dataset.personId!==e&&(r.classList.remove("pl-selected"),r.removeAttribute("aria-selected"));for(let r of E.querySelectorAll("tr[data-person-id]"))if(r.dataset.personId===e){r.classList.add("pl-selected"),r.setAttribute("aria-selected","true");return}}function Z(e){let t=[];if(y.outsideFilterSelected&&t.push(y.outsideFilterSelected),t.push(...y.matched),t.length===0)return;let r=w?t.findIndex(n=>n.id===w):-1,l=r===-1?e>0?0:t.length-1:Math.max(0,Math.min(t.length-1,r+e)),o=t[l];!o||o.id===w||(w=o.id,I?.selectPerson(o.id),M(!0,"auto"))}function fe(e){if(!E||!b)return;let t=K(v,H),r=C(N);e&&k&&(k.innerHTML=Be({display:y,options:t,strings:r}));let l=Re({totalRows:y.matched.length,scrollTop:b.scrollTop,viewportHeight:b.clientHeight,headerHeight:L?L.offsetHeight:0,footerHeight:k?k.offsetHeight:0});!e&&U&&U.startIndex===l.startIndex&&U.endIndex===l.endIndex&&U.topSpacerPx===l.topSpacerPx&&U.bottomSpacerPx===l.bottomSpacerPx||(U=l,E.innerHTML=He({display:y,options:t,selectedPersonId:w,strings:r,virtualRange:l}))}function M(e,t="auto"){je();let r=C(N);D&&D.classList.toggle("visible",F.length>0),y=ke({sortedRows:_e,query:F,selectedPersonId:w}),X&&(X.textContent=y.hasFilter?r.matchCount(y.matched.length,y.totalCount):r.totalCount(y.totalCount));let l=y.outsideFilterSelected?33:0;if(b){let o=Math.max(0,b.clientHeight-(L?L.offsetHeight:0)-l),n=Math.max(0,y.matched.length*33-o);b.scrollTop>n&&(b.scrollTop=n)}if(e&&b){let o=Te({display:y,selectedPersonId:w,currentScrollTop:b.scrollTop,viewportHeight:b.clientHeight,headerHeight:L?L.offsetHeight:0,footerHeight:l});o!==null&&(t==="smooth"?b.scrollTo({top:o,behavior:"smooth"}):b.scrollTop=o)}fe(!0)}function J(e,t="auto"){je(),qe();let r=C(N),l=K(v,H);if(R&&(R.dataset.colorBySex=String(l.colorBySex)),h&&(h.placeholder=r.searchPlaceholder,h.setAttribute("aria-label",r.searchAriaLabel)),D&&(D.title=r.clearSearch,D.setAttribute("aria-label",r.clearSearch)),W&&(W.textContent=r.partialNotice,W.classList.toggle("visible",!V&&he.length>0)),ee&&T){let{colGroupHtml:o,minWidthPx:n}=Ne(l.columns);ee.innerHTML=o,T.style.minWidth=`${n}px`}L&&(L.innerHTML=Ee(l,r)),M(e,t)}xe({async onInit(e,t){return I=t,N=e.locale,me=e.theme,V=!!(e.sourceInfo?.isEager??!0),Fe=e.sourceInfo?.label??"",de=e.rootPersonId,w=e.selectedPersonId??e.rootPersonId,v={...se,...e.settings},H=null,await Oe(t,w??de),J(!0,"auto"),{settingsSchema:ce(N),supportedExports:["print-html"]}},async onRootPersonChange(e,t){de=e,w||(w=e),V?M(!0,"smooth"):(await Oe(t,e),J(!0,"smooth"))},async onSelectedPersonChange(e,t){let r=e===w;w=e,V||await Ze(t,e),!(r&&(E?.querySelector("tr.pl-selected")||k?.querySelector("tr.pl-selected")))&&M(!0,"smooth")},onSettingsChange(e){let t=G(v.sortBy),r=Y(v.sortDirection);v={...v,...e};let l=G(v.sortBy),o=Y(v.sortDirection);(l!==t||o!==r)&&(H=null,be()),J(!0,"auto")},onLocaleChange(e,t){N=e,t.setSettingsSchema(ce(N)),Q(),J(!1)},onThemeChange(e){me=e,qe()},async onExport(e){if(e!=="print-html")throw new Error(`Unsupported export format: ${e}`);let t=K(v,H);return{mimeType:"text/html",data:$e({display:y,options:t,strings:C(N),treeLabel:Fe,query:F}),filename:"person-list.html"}}});})();
