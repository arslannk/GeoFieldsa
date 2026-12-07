const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./index-DfFRI9f8.js","./index-DIS3-149.css"])))=>i.map(i=>d[i]);
import{S as d,d as S,e as s,c as l,f as u,g as k,_ as x}from"./index-DfFRI9f8.js";const t=(e,o)=>o==null||o===""?"":`<dt>${s(e)}</dt><dd>${o}</dd>`,m=e=>e?`${e.ymin.toFixed(5)}, ${e.xmin.toFixed(5)} → ${e.ymax.toFixed(5)}, ${e.xmax.toFixed(5)}`:"";async function p(e){try{const o=await e.queryExtent();if(!o.count)return null;const{toGeo:c}=await x(async()=>{const{toGeo:i}=await import("./index-DfFRI9f8.js").then(a=>a.LS);return{toGeo:i}},__vite__mapDeps([0,1]),import.meta.url);return c(o.extent)}catch{return null}}async function g(e){const o=d.fcLayers.get(e.id),c=await S.countByIndex("features","fcId",e.id),i=o?await p(o):null,a=e.source||{kind:"app"};return`<dl class="kv meta">
    ${t("Layer",s(e.name))}
    ${t("Type",`Feature class (${e.geometryType})`)}
    ${t("Coordinate system",s(l(e.crs||4326)))}
    ${t("Storage","WGS 1984 (EPSG:4326) phone par, output/coordinates upar wale system mein")}
    ${t("Source",a.kind==="import"?`Imported: ${s(a.file||"file")} (${s(a.format||"")})`:"GeoField mein banaya")}
    ${a.crs?t("Source CRS",s(`${a.crs.name||""}${a.crs.code?` (EPSG:${a.crs.code})`:""}`)):""}
    ${t("Features",c)}
    ${t("Fields",`${e.fields.length}: ${e.fields.map(n=>s(n.alias||n.name)).join(", ")}`)}
    ${t("Extent",m(i))}
    ${t("Created",u(e.created))}
  </dl>`}async function w(e){if(!e)return"";const o=d.offline.find(r=>r.layer===e),c=d.ext.find(r=>r.layer===e||r.layer?.allLayers?.includes?.(e)),i=e.spatialReference,a=i?k(i.latestWkid||i.wkid)?l(i.latestWkid||i.wkid):i.wkid?`EPSG:${i.latestWkid||i.wkid}`:i.wkt?"Custom (WKT)":"":"";let n="";if(o){const r=o.rec.source||{};n=o.rec.kind==="geojson"?`${t("Source",`Imported: ${s(r.file||o.rec.title)}${r.format?` (${s(r.format)})`:""}`)}${r.crs?t("Source CRS",s(`${r.crs.name||""}${r.crs.code?` (EPSG:${r.crs.code})`:""}`)):""}${t("Display / storage","WGS 1984 (EPSG:4326)")}`:`${t("Source","ArcGIS service ki offline copy")}${t("Copied",u(o.rec.created))}`}else c?n=`${t("Source","ArcGIS service")}${t("URL",`<span style="word-break:break-all">${s(e.url?`${e.url}${e.layerId!=null?`/${e.layerId}`:""}`:c.cfg.url||c.cfg.itemId||"")}</span>`)}${e.portalItem?.id?t("Portal item",s(e.portalItem.id)):""}${e.capabilities?.operations?t("Editing",e.capabilities.operations.supportsAdd?"Haan":"Nahi"):""}${e.copyright?t("Copyright",s(e.copyright)):""}`:e===d.tracksLayer?n=t("Source","GeoField GPS tracks"):e===d.bookmarksLayer&&(n=t("Source","GeoField bookmarks"));let $=null;try{$=await e.queryFeatureCount()}catch{}const f=await p(e);return`<dl class="kv meta">
    ${t("Layer",s(e.title||""))}
    ${t("Type",s(`${e.type||""}${e.geometryType?` (${e.geometryType})`:""}`))}
    ${n}
    ${t("Coordinate system",s(a))}
    ${t("Features",$)}
    ${t("Fields",e.fields?e.fields.filter(r=>!r.name.startsWith("__")).length:"")}
    ${t("Extent",m(f))}
  </dl>`}export{g as fcMetadataHtml,w as layerMetadataHtml};
