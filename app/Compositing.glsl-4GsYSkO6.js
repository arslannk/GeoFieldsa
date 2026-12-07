import{_ as b,ac as d,ak as T,zv as x}from"./index-GPR2--iD.js";import{aK as $,q as F,u as A,a6 as C,a7 as O}from"./VertexColor.glsl-DTNMbww1.js";import{T as u,g as l,o as w,c as P}from"./RenderingContext-CeDILtl3.js";import{e as n,j as y,l as p,t as E,m as L,i as _}from"./getEmissions.glsl-BBLRpfKE.js";import{i as R}from"./doublePrecisionUtils-_At1BVM7.js";import{t as S}from"./NoParameters-B8kJavcx.js";function V(t){t.code.add(`
  vec4 blendColorsPremultiplied(vec4 source, vec4 dest) {
    float oneMinusSourceAlpha = 1.0 - source.a;
    return source + dest * oneMinusSourceAlpha;
  }
  `)}function X(t,e){return t[0]=e[0]*e[3],t[1]=e[1]*e[3],t[2]=e[2]*e[3],t[3]=e[3],t}function W(t,e){e.hasEmissive&&(t.outputs.add("fragEmission","vec4",1),t.fragment.main.add("fragEmission = vec4(vec3(0.0), fragColor.a);"))}function q(t){t.code.add(n`const float MAX_RGBA_FLOAT =
255.0 / 256.0 +
255.0 / 256.0 / 256.0 +
255.0 / 256.0 / 256.0 / 256.0 +
255.0 / 256.0 / 256.0 / 256.0 / 256.0;
const vec4 FIXED_POINT_FACTORS = vec4(1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0);
vec4 floatToRgba(const float value) {
float valueInValidDomain = clamp(value, 0.0, MAX_RGBA_FLOAT);
vec4 fixedPointU8 = floor(fract(valueInValidDomain * FIXED_POINT_FACTORS) * 256.0);
const float toU8AsFloat = 1.0 / 255.0;
return fixedPointU8 * toU8AsFloat;
}`),t.code.add(n`const vec4 RGBA_TO_FLOAT_FACTORS = vec4(
255.0 / (256.0),
255.0 / (256.0 * 256.0),
255.0 / (256.0 * 256.0 * 256.0),
255.0 / (256.0 * 256.0 * 256.0 * 256.0)
);
float rgbaToFloat(vec4 rgba) {
return dot(rgba, RGBA_TO_FLOAT_FACTORS);
}`)}class f extends S{constructor(){super(...arguments),this.opacity=1,this.mipmapLevel=0}}function g(t){let e=new R,{blendEmissive:o,mode:i}=t;e.include($),e.fragment.uniforms.add(new y("tex",({texture:a})=>a));let s=i===3;return s?(e.fragment.include(F),e.fragment.include(q),e.fragment.uniforms.add(A)):e.fragment.uniforms.add(new p("opacity",a=>a.opacity),new p("level",({mipmapLevel:a})=>a)),o&&(e.outputs.add("fragColor","vec4",0),e.outputs.add("fragEmission","vec4",1)),e.fragment.main.add(n`
    ${s?n`
          float normalizedLinearDepth = (-linearDepthFromTexture(tex, uv) - nearFar[0]) / (nearFar[1] - nearFar[0]);
          fragColor = floatToRgba(normalizedLinearDepth);`:n`fragColor = textureLod(tex, uv, level) * opacity;`}
    ${E(o,"fragEmission = vec4(0.0, 0.0, 0.0, fragColor.a);")}`),e}const D=Object.freeze(Object.defineProperty({__proto__:null,CompositingPassParameters:f,build:g},Symbol.toStringTag,{value:"Module"}));let c=class extends C{constructor(){super(...arguments),this.shader=new O(D,()=>b(()=>Promise.resolve().then(()=>I),void 0,import.meta.url))}initializePipeline(t){switch(t.mode){case 0:case 3:return u({colorWrite:l});case 1:return u({blending:P,colorWrite:l});default:t.mode;case 2:case 4:return u({blending:w,colorWrite:l})}}};c=d([T("esri.views.3d.webgl-engine.shaders.CompositingTechnique")],c);let m=class extends L{constructor(){super(...arguments),this.mode=0,this.blendEmissive=!1}};d([_({count:4})],m.prototype,"mode",void 0),d([_()],m.prototype,"blendEmissive",void 0);class k{constructor(e,o=0){this._techniques=e,this._parameters=new f,this._configuration=new m,this._configuration.mode=o}precompile(){this._techniques.precompile(c,this._configuration)}toFramebuffer(e,o){this.blitTexture(e.getTexture(),o)}blitTexture(e,o,i,s,a=0){let r=this._rctx;r.temporaryBindFramebuffer(i,()=>{let h=this._configuration.mode;this._configuration.mode=s??this._configuration.mode,i||r.setViewport(0,0,e.descriptor.width,e.descriptor.height),(this._configuration.mode===1||this._configuration.mode===2)&&(r.setClearColor(0,0,0,1),r.clear(16384)),this._parameters.texture=e,this._parameters.mipmapLevel=a;let v=this._techniques.get(c,this._configuration);r.bindTechnique(v,o,this._parameters),r.screen.draw(),this._configuration.mode=h})}blend(e,o,i,s=1){let a=this._techniques.getCompiled(c,this._configuration);if(!a)return!1;let r=this._rctx;return r.bindFramebuffer(o.fbo),this._parameters.texture=e.getTexture(),this._parameters.opacity=s,r.bindTechnique(a,i,this._parameters),r.setDrawBuffers([x]),r.screen.draw(),this._parameters.opacity=1,!0}get _rctx(){return this._techniques.context.rctx}}const I=Object.freeze(Object.defineProperty({__proto__:null,CompositingPassParameters:f,build:g},Symbol.toStringTag,{value:"Module"}));export{W as a,V as e,k as i,c as l,m as r,X as t,f as u};
