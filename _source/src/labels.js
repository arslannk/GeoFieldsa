// Labeling: expression templates, fonts, halo, placement, scale range, overlap — for any layer.
import { S, showSheet } from "./state.js";
import { $, $$, esc, toast } from "./util.js";

export const FONTS = ["Arial Unicode MS", "Noto Sans", "Noto Serif"];
const PLACEMENTS = {
  point: [["above-center", "Upar"], ["below-center", "Neeche"], ["center-right", "Daayen"], ["center-left", "Baayen"], ["center-center", "Beech mein"], ["above-right", "Upar-daayen"]],
  polyline: [["center-along", "Line ke saath (beech)"], ["above-along", "Line ke upar"], ["below-along", "Line ke neeche"]],
  polygon: [["always-horizontal", "Polygon ke andar (seedha)"]],
};
const ZOOMS = [[0, "Hamesha"], [10, "Zoom 10+"], [12, "Zoom 12+"], [14, "Zoom 14+"], [15, "Zoom 15+"], [16, "Zoom 16+"], [17, "Zoom 17+"], [18, "Zoom 18+"]];
const scaleForZoom = (z) => (z ? 591657527.591555 / 2 ** z : 0);
const hex = (h, a = 1) => { const n = parseInt(String(h || "#000").replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a]; };

export function defaultLabelCfg(field = null) {
  return { on: !!field, template: field ? `{${field}}` : "", font: "Arial Unicode MS", size: 11, color: "#142019", bold: true, italic: false, halo: "#ffffff", haloSize: 1.5, placement: null, minZoom: 14, overlap: false, repeat: true };
}
// accepts the new config object, or (legacy) a field name + {color,size}
export function normalizeLabelCfg(cfgOrField, legacy = {}) {
  if (cfgOrField && typeof cfgOrField === "object") return { ...defaultLabelCfg(), ...cfgOrField };
  const c = defaultLabelCfg(cfgOrField || null);
  if (legacy?.color) c.color = legacy.color;
  if (legacy?.size) c.size = legacy.size;
  return c;
}
// "{name} ({floors} floors)\n{Area}" -> Arcade
export function templateToArcade(tpl) {
  const parts = String(tpl || "").split(/(\{[^}]+\})/).filter((p) => p !== "");
  if (!parts.length) return '""';
  return parts.map((p) => {
    const m = p.match(/^\{([^}]+)\}$/);
    if (!m) return p.split("\\n").map((t) => JSON.stringify(t)).join(" + TextFormatting.NewLine + ");
    const f = m[1].trim();
    if (f === "Area") return `Text(Round(AreaGeodetic($feature, 'hectares'), 2)) + ' ha'`;
    if (f === "AreaM2") return `Text(Round(AreaGeodetic($feature, 'square-meters'), 0), '#,###') + ' m²'`;
    if (f === "Length") return `IIf(LengthGeodetic($feature, 'meters') > 1000, Text(Round(LengthGeodetic($feature, 'kilometers'), 2)) + ' km', Text(Round(LengthGeodetic($feature, 'meters'), 1)) + ' m')`;
    if (f === "Perimeter") return `Text(Round(LengthGeodetic($feature, 'meters'), 1)) + ' m'`;
    return `DefaultValue($feature["${f.replace(/"/g, "")}"], "")`;
  }).join(" + ");
}
export function labelingFor(gtype, cfgOrField, legacy) {
  const c = normalizeLabelCfg(cfgOrField, legacy);
  if (!c.on || !c.template) return [];
  const gt = gtype === "multipoint" ? "point" : gtype;
  const placement = c.placement && PLACEMENTS[gt]?.some((p) => p[0] === c.placement) ? c.placement : PLACEMENTS[gt]?.[0][0];
  return [{
    labelExpressionInfo: { expression: templateToArcade(c.template) },
    labelPlacement: placement,
    minScale: scaleForZoom(c.minZoom),
    deconflictionStrategy: c.overlap ? "none" : "static",
    repeatLabel: gt === "polyline" ? !!c.repeat : undefined,
    symbol: {
      type: "text", color: hex(c.color), haloColor: hex(c.halo), haloSize: c.haloSize,
      font: { family: c.font, size: c.size, weight: c.bold ? "bold" : "normal", style: c.italic ? "italic" : "normal" },
    },
  }];
}
export function applyLabels(layer, gtype, cfg) {
  const c = normalizeLabelCfg(cfg);
  layer.labelingInfo = labelingFor(gtype, c);
  layer.labelsVisible = S.settings.labels && c.on && !!c.template;
}

// target: { title, geometryType, fields:[{name,alias}], labels, layer, save(cfg) }
export function openLabels(target, onBack = null) {
  const gt = target.geometryType === "multipoint" ? "point" : target.geometryType;
  const c = normalizeLabelCfg(target.labels);
  const fields = target.fields || [];
  const tokens = [...fields.map((f) => ({ t: `{${f.name}}`, l: f.alias || f.name })),
    ...(gt === "polygon" ? [{ t: "{Area}", l: "Area (ha)" }, { t: "{AreaM2}", l: "Area (m²)" }, { t: "{Perimeter}", l: "Perimeter" }] : []),
    ...(gt === "polyline" ? [{ t: "{Length}", l: "Length" }] : [])];
  const presets = [];
  const nameF = fields.find((f) => /name|title|naam/i.test(f.name)) || fields[0];
  if (nameF) presets.push([`Sirf ${nameF.alias || nameF.name}`, `{${nameF.name}}`]);
  if (nameF && gt === "polygon") presets.push(["Naam + area", `{${nameF.name}}\\n{Area}`]);
  if (nameF && gt === "polyline") presets.push(["Naam + length", `{${nameF.name}} ({Length})`]);
  if (fields.length > 1) presets.push([`${fields[0].alias || fields[0].name} + ${fields[1].alias || fields[1].name}`, `{${fields[0].name}} - {${fields[1].name}}`]);
  const live = () => {
    applyLabels(target.layer, gt, c);
  };
  showSheet({
    title: `Labels: ${target.title}`,
    tall: true,
    onBack,
    html: `
      <label class="row"><label class="switch"><input type="checkbox" id="lbOn" ${c.on ? "checked" : ""}><span></span></label><span><b>Labels dikhayein</b></span></label>
      <div class="sec">Label text (expression)</div>
      <textarea id="lbTpl" class="sql" placeholder="{name}  ya  {name} - {floors} floors">${esc(c.template)}</textarea>
      <div class="muted">Fields {curly brackets} mein. Nayi line ke liye \\n likhein.</div>
      <div class="chips" style="margin-top:6px">${tokens.map((t) => `<button data-tok="${esc(t.t)}">${esc(t.l)}</button>`).join("")}</div>
      ${presets.length ? `<div class="sec">Presets</div><div class="chips sug">${presets.map((p, i) => `<button data-pre="${i}">${esc(p[0])}</button>`).join("")}</div>` : ""}
      <div class="sec">Font</div>
      <div class="grid2">
        <label class="field">Font<select id="lbFont">${FONTS.map((f) => `<option ${f === c.font ? "selected" : ""}>${f}</option>`).join("")}</select></label>
        <label class="field">Size: <b id="lbSizeV">${c.size}</b><input type="range" id="lbSize" min="7" max="28" step="1" value="${c.size}" /></label>
        <label class="field">Text color<input type="color" id="lbColor" value="${esc(c.color)}" /></label>
        <label class="field">Halo color<input type="color" id="lbHalo" value="${esc(c.halo)}" /></label>
      </div>
      <label class="field">Halo size: <b id="lbHaloV">${c.haloSize}</b><input type="range" id="lbHaloSize" min="0" max="4" step="0.5" value="${c.haloSize}" /></label>
      <div class="row" style="gap:16px;margin:6px 0">
        <label class="row"><label class="switch"><input type="checkbox" id="lbBold" ${c.bold ? "checked" : ""}><span></span></label><span>Bold</span></label>
        <label class="row"><label class="switch"><input type="checkbox" id="lbItalic" ${c.italic ? "checked" : ""}><span></span></label><span>Italic</span></label>
      </div>
      <div class="sec">Placement & visibility</div>
      <div class="grid2">
        <label class="field">Placement<select id="lbPlace">${(PLACEMENTS[gt] || []).map(([v, l]) => `<option value="${v}" ${v === c.placement ? "selected" : ""}>${l}</option>`).join("")}</select></label>
        <label class="field">Kab dikhein<select id="lbZoom">${ZOOMS.map(([z, l]) => `<option value="${z}" ${z === c.minZoom ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      </div>
      <label class="row" style="margin-top:8px"><label class="switch"><input type="checkbox" id="lbOverlap" ${c.overlap ? "checked" : ""}><span></span></label><span>Overlap allow karein (sab labels, chahe takrayein)</span></label>
      ${gt === "polyline" ? `<label class="row" style="margin-top:8px"><label class="switch"><input type="checkbox" id="lbRepeat" ${c.repeat ? "checked" : ""}><span></span></label><span>Lambi line par label repeat</span></label>` : ""}
      <div class="grid2" style="margin-top:12px"><button class="btn" id="lbOff">Labels band</button><button class="btn primary" id="lbSave">Save</button></div>`,
    bind: (el) => {
      const ta = $("#lbTpl");
      const upd = () => { c.template = ta.value; live(); };
      ta.oninput = upd;
      $$("[data-tok]", el).forEach((b) => (b.onclick = () => {
        const s = ta.selectionStart ?? ta.value.length;
        ta.value = ta.value.slice(0, s) + b.dataset.tok + ta.value.slice(ta.selectionEnd ?? s);
        c.on = true; $("#lbOn").checked = true; upd();
      }));
      $$("[data-pre]", el).forEach((b) => (b.onclick = () => { ta.value = presets[+b.dataset.pre][1]; c.on = true; $("#lbOn").checked = true; upd(); }));
      const bindv = (id, key, ev = "oninput", conv = (v) => v, out = null) => { const e = $(id); if (!e) return; e[ev] = () => { c[key] = conv(e.type === "checkbox" ? e.checked : e.value); if (out) $(out).textContent = e.value; live(); }; };
      bindv("#lbOn", "on", "onchange");
      bindv("#lbFont", "font", "onchange");
      bindv("#lbSize", "size", "oninput", Number, "#lbSizeV");
      bindv("#lbColor", "color");
      bindv("#lbHalo", "halo");
      bindv("#lbHaloSize", "haloSize", "oninput", Number, "#lbHaloV");
      bindv("#lbBold", "bold", "onchange");
      bindv("#lbItalic", "italic", "onchange");
      bindv("#lbPlace", "placement", "onchange");
      bindv("#lbZoom", "minZoom", "onchange", Number);
      bindv("#lbOverlap", "overlap", "onchange");
      bindv("#lbRepeat", "repeat", "onchange");
      $("#lbOff").onclick = async () => { c.on = false; live(); await target.save({ ...c }); toast("Labels band"); onBack && onBack(); };
      $("#lbSave").onclick = async () => {
        if (c.on && !c.template.trim()) return toast("Label text likhein ya field chunein", true);
        if (c.on && !S.settings.labels) { S.settings.labels = true; const { saveSettings } = await import("./state.js"); await saveSettings(); }
        live();
        await target.save({ ...c });
        toast("Labels save ho gaye");
        onBack && onBack();
      };
      live();
    },
  });
}
