import{Y as l,aq as S}from"./index-p1UUobKi.js";const d=()=>S.getLogger("esri.views.3d.webgl-engine.core.shaderModules.shaderBuilder");let f=class{constructor(){this._includedModules=new Map}include(e,r){if(this._includedModules.has(e)){this._includedModules.get(e);return}this._includedModules.set(e,r),e(this.builder,r)}},x=class extends f{constructor(){super(...arguments),this.vertex=new g,this.fragment=new g,this.attributes=new F,this.varyings=new E,this.outputs=new m}get attributeNames(){return this.attributes.names}get builder(){return this}generate(e,r=!1){let t=this.attributes.generateSource(e),n=this.varyings.generateSource(e),s=e==="vertex"?this.vertex:this.fragment,a=s.uniforms.generateSource(),u=s.code.generateSource(),c=s.main.generateSource(r),b=this.debugName?`// ${this.debugName}
`:"",p=e==="vertex"?A:D,$=s.constants.generateSource(),_=this.outputs.generateSource(e);return`#version 300 es
${b}
${p}
${$.join(`
`)}
${a.join(`
`)}
${t.join(`
`)}
${n.join(`
`)}
${_.join(`
`)}
${u.join(`
`)}
${c.join(`
`)}`}generateBind(e){let r=new Map;this.vertex.uniforms.entries.forEach(s=>{let a=s.bind[0];a&&r.set(s.name,a)}),this.fragment.uniforms.entries.forEach(s=>{let a=s.bind[0];a&&r.set(s.name,a)});let t=Array.from(r.values()),n=t.length;return s=>{for(let a=0;a<n;++a)t[a](e,s)}}generateBindPass(e){let r=new Map;this.vertex.uniforms.entries.forEach(s=>{let a=s.bind[1];a&&r.set(s.name,a)}),this.fragment.uniforms.entries.forEach(s=>{let a=s.bind[1];a&&r.set(s.name,a)});let t=Array.from(r.values()),n=t.length;return(s,a)=>{for(let u=0;u<n;++u)t[u](e,a,s)}}generateBindDraw(e){let r=new Map;this.vertex.uniforms.entries.forEach(s=>{let a=s.bind[2];a&&r.set(s.name,a)}),this.fragment.uniforms.entries.forEach(s=>{let a=s.bind[2];a&&r.set(s.name,a)});let t=Array.from(r.values()),n=t.length;return(s,a,u)=>{for(let c=0;c<n;++c)t[c](e,u,s,a)}}};class v{constructor(e){this._stage=e,this._entries=new Map}add(...e){for(let r of e)this._add(r);return this._stage}get(e){return this._entries.get(e)}_add(e){if(e==null){d().error(`Trying to add null Uniform from ${Error().stack}.`);return}if(this._entries.has(e.name)&&!this._entries.get(e.name).equals(e))throw new l("shaderbuilder:duplicate-uniform",`Duplicate uniform name ${e.name} for different uniform type`);this._entries.set(e.name,e)}generateSource(){return Array.from(this._entries.values()).map(({name:e,arraySize:r,type:t})=>r==null?`uniform ${t} ${e};`:`uniform ${t} ${e}[${r}];`)}get entries(){return Array.from(this._entries.values())}}class T{constructor(){this._entries=new Map}add(e,r){if(this._entries.has(e))throw new l("shaderbuilder:duplicate-input",`Duplicate input for ${e}`);this._entries.set(e,r)}get(e){let r=this._entries.get(e);if(r==null)throw new l("shaderbuilder:input-resolver-error",`No resolver for input ${e} found.`);return r()}}class w{constructor(e){this._stage=e,this._bodies=[]}add(e){return this._bodies.push(e),this._stage}generateSource(e){if(this._bodies.length>0){let r=[];for(let t of this._bodies)typeof t=="string"?r.push(t):r.push(...t());return[`void main() {
 ${r.join(`
`)||""} 
}`]}if(e)throw new l("shaderbuilder:missing-main","Shader does not contain main function body.");return[]}}class y{constructor(e){this._stage=e,this._entries=[]}add(e){return this._entries.push(e),this._stage}generateSource(){let e=[];for(let r of this._entries)typeof r=="string"?e.push(r):e.push(...r());return e}}class g extends f{constructor(){super(...arguments),this.uniforms=new v(this),this.main=new w(this),this.code=new y(this),this.constants=new i(this),this.inputs=new T}get builder(){return this}}class F{constructor(){this._entries=[]}add(e,r){this._entries.push([e,r])}generateSource(e){return e==="fragment"?[]:this._entries.map(r=>`in ${r[1]} ${r[0]};`)}get names(){return this._entries.map(([e])=>e)}}class E{constructor(){this._entries=new Map}add(e,r,t){if(this._entries.has(e)){d().warn(`Ignoring duplicate varying ${r} ${e}`);return}this._entries.set(e,{type:r,flat:t?.flat??!1,invariant:t?.invariant??!1})}generateSource(e){let r=[];return this._entries.forEach((t,n)=>r.push((t.invariant&&e==="vertex"?"invariant ":"")+(t.flat?"flat ":"")+(e==="vertex"?"out":"in")+` ${t.type} ${n};`)),r}}class m{constructor(){this._entries=new Map}add(e,r,t=0){let n=this._entries.get(t);if(n?.name===e&&n?.type===r){d().warn(`Fragment shader output location ${t} occupied`);return}this._entries.set(t,{name:e,type:r})}static{this.DEFAULT_TYPE="vec4"}static{this.DEFAULT_NAME="fragColor"}generateSource(e){if(e==="vertex")return[];this._entries.size===0&&this._entries.set(0,{name:m.DEFAULT_NAME,type:m.DEFAULT_TYPE});let r=[];return this._entries.forEach((t,n)=>r.push(`layout(location = ${n}) out ${t.type} ${t.name};`)),r}}class i{constructor(e){this._stage=e,this._entries=new Set}add(e,r,t){let n="ERROR_CONSTRUCTOR_STRING";switch(r){case"float":n=i._numberToFloatStr(t);break;case"int":n=i._numberToIntStr(t);break;case"uint":n=i._numberToUintStr(t);break;case"bool":n=t.toString();break;case"vec2":n=`vec2(${i._numberToFloatStr(t[0])},                            ${i._numberToFloatStr(t[1])})`;break;case"vec3":n=`vec3(${i._numberToFloatStr(t[0])},                            ${i._numberToFloatStr(t[1])},                            ${i._numberToFloatStr(t[2])})`;break;case"vec4":n=`vec4(${i._numberToFloatStr(t[0])},                            ${i._numberToFloatStr(t[1])},                            ${i._numberToFloatStr(t[2])},                            ${i._numberToFloatStr(t[3])})`;break;case"ivec2":n=`ivec2(${i._numberToIntStr(t[0])},                             ${i._numberToIntStr(t[1])})`;break;case"ivec3":n=`ivec3(${i._numberToIntStr(t[0])},                             ${i._numberToIntStr(t[1])},                             ${i._numberToIntStr(t[2])})`;break;case"ivec4":n=`ivec4(${i._numberToIntStr(t[0])},                             ${i._numberToIntStr(t[1])},                             ${i._numberToIntStr(t[2])},                             ${i._numberToIntStr(t[3])})`;break;case"uvec2":n=`uvec2(${i._numberToUintStr(t[0])},                             ${i._numberToUintStr(t[1])})`;break;case"uvec3":n=`uvec3(${i._numberToUintStr(t[0])},                             ${i._numberToUintStr(t[1])},                             ${i._numberToUintStr(t[2])})`;break;case"uvec4":n=`uvec4(${i._numberToUintStr(t[0])},                             ${i._numberToUintStr(t[1])},                             ${i._numberToUintStr(t[2])},                             ${i._numberToUintStr(t[3])})`;break;case"mat2":case"mat3":case"mat4":n=`${r}(${Array.prototype.map.call(t,s=>i._numberToFloatStr(s)).join(", ")})`}return this._entries.add(`const ${r} ${e} = ${n};`),this._stage}static _numberToIntStr(e){return e.toFixed(0)}static _numberToUintStr(e){return`${e.toFixed(0)}u`}static _numberToFloatStr(e){return Number.isInteger(e)?e.toFixed(1):e.toString()}generateSource(){return Array.from(this._entries)}}const D=`#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  precision highp int;
  precision highp sampler2D;
  precision highp usampler2D;
  precision highp sampler2DArray;
  precision highp sampler2DShadow;
#else
  precision mediump float;
  precision mediump int;
  precision mediump sampler2D;
  precision mediump usampler2D;
  precision mediump sampler2DArray;
  precision mediump sampler2DShadow;
#endif`,A=`precision highp float;
 precision highp int;
 precision highp sampler2D;
 precision highp usampler2D;
 precision highp sampler2DArray;
 precision highp sampler2DShadow;


 invariant gl_Position;
 `;function k(o,e,r){for(let t=0;t<r;++t)e[t*2]=o[t],e[t*2+1]=o[t]-e[t*2]}function N(o,e){let r=o.length;for(let t=0;t<r;++t)h[0]=o[t],e[t]=h[0];return e}function j(o,e){let r=o.length;for(let t=0;t<r;++t)h[0]=o[t],h[1]=o[t]-h[0],e[t]=h[1];return e}const h=new Float32Array(2);export{y as c,k as e,x as i,N as n,j as r};
