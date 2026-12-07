import{bL as X,sb as nt,bo as lt,fT as ct,oV as dt,ed as R,qn as ut,Ii as ht,yc as mt,qd as pt,Ij as ye,bA as Te,bu as x,ap as n,aq as j,ax as ee,Ik as vt,Il as ft,qt as ne,ql as gt,sY as le,qA as V,h2 as be,h1 as ce,fU as xt,_ as we,bk as yt,eg as G,Im as Tt,eq as de,BR as bt,In as wt,Ig as _t,bV as Mt,bJ as Ct,eb as $t,ep as ue,bG as Ot,kf as St,bw as Vt}from"./index-NEic1L8T.js";import{e as i,l as K,t as p,z as Ft,C as M,j as b,D as _e,A as Y,d as A,c as Nt,m as It,u as te,i as u,E as he}from"./getEmissions.glsl-DsyUcZJH.js";import{p as zt,f as Rt,l as At,q as Me,u as Ce,g as $e,v as Oe,c as Se,w as Ve,j as Fe,d as Ne,_ as Ie,r as ze,a as Dt,i as Pt,k as kt}from"./SSAO.glsl-w0HzFfqi.js";import{aY as Ut,aZ as w,b9 as Bt,e as Re,a_ as Lt,C as me,aG as Et,ba as ae,bb as Ae,bc as De,b2 as Ht,bd as k,aE as Wt,be as jt,a4 as Pe,U as Gt,$ as C,aD as $,Q as z,a5 as O,aR as qt,aF as Qt,u as Kt,Z as Yt,y as Zt,bf as ke,M as U,a2 as Ue,a6 as Jt,a7 as Be,aH as Xt,ac as ea,ae as ta,a8 as aa,a9 as ra,aa as oa,ad as ia,aI as sa,a as na,b as la,bg as ca,s as da,c as ua,av as ha}from"./VertexColor.glsl-DhlvFW2Y.js";import{e as Le,u as ma}from"./RayIntersections-DdobrZcT.js";import{t as pa}from"./DefaultBufferWriter-CddInQJA.js";import{n as Z,a as y,K as re}from"./InterleavedLayout-B98WJlXt.js";import{_ as Ee,k as B,E as pe}from"./BufferView-BiNeF1CE.js";import{t as va}from"./VertexBuffer-El2M1AoR.js";import{i as fa}from"./pbrUtils-BydaB_70.js";import{T as ga,f as xa,g as ya}from"./RenderingContext-DfIuFqUd.js";import{n as Ta,r as ba,i as He}from"./doublePrecisionUtils-CBKOW5ms.js";function H(t,e){switch(t.fragment.code.add(i`vec3 screenDerivativeNormal(vec3 positionView) {
return normalize(cross(dFdx(positionView), dFdy(positionView)));
}`),e.normalType){case 1:t.attributes.add("normalCompressed","vec2"),t.vertex.code.add(i`vec3 decompressNormal(vec2 normal) {
float z = 1.0 - abs(normal.x) - abs(normal.y);
return vec3(normal + sign(normal) * min(z, 0.0), z);
}
vec3 normalModel() {
return decompressNormal(normalCompressed);
}`);break;case 0:t.attributes.add("normal","vec3"),t.vertex.code.add(i`vec3 normalModel() {
return normal;
}`);break;default:e.normalType;case 2:case 3:}}function We(t,e){let{vertex:a,varyings:r}=t;switch(e.normalType){case 0:case 1:t.include(H,e),r.add("vNormalWorld","vec3"),r.add("vNormalView","vec3"),a.uniforms.add(new w("transformNormalViewFromGlobal",o=>o.transformNormalViewFromGlobal)),a.code.add(i`void forwardNormal() {
vNormalWorld = normalModel();
vNormalView = transformNormalViewFromGlobal * vNormalWorld;
}`);break;case 2:t.vertex.code.add(i`void forwardNormal() {}`);break;default:e.normalType;case 3:}}class wa extends Ut{constructor(){super(...arguments),this.transformNormalViewFromGlobal=X()}}let _a=class extends Bt{constructor(){super(...arguments),this.toMapSpace=nt()}};class Ma{constructor(e,a,r){this.elementSize=a.stride,this._buffer=new va(e,Z(a,1)),this.resize(r)}destroy(){this._buffer.dispose()}get capacity(){return this._capacity}get array(){return this._array}get buffer(){return this._buffer}get usedMemory(){return this._array.byteLength+this._buffer.usedMemory}copyRange(e,a,r,o=0){let s=new Uint8Array(this.array,e*this.elementSize,(a-e)*this.elementSize);new Uint8Array(r.array,o*this.elementSize).set(s)}transferAll(){this._buffer.setData(this._array)}transferRange(e,a){let r=e*this.elementSize,o=a*this.elementSize;this._buffer.setSubData(new Uint8Array(this._array),r,r,o)}resize(e){let a=e*this.elementSize,r=new ArrayBuffer(a);this._array&&(e>=this._capacity?new Uint8Array(r).set(new Uint8Array(this._array)):new Uint8Array(r).set(new Uint8Array(this._array).subarray(0,e*this.elementSize))),this._array=r,this._buffer.setSize(a),this._capacity=e}}class ve{constructor(e){this.localTransform=e.localTransform,this.globalTransform=e.globalTransform,this.modelOrigin=e.modelOrigin,this.model=e.instanceModel,this.modelNormal=e.instanceModelNormal,this.modelScaleFactors=e.modelScaleFactors,this.boundingSphere=e.boundingSphere,this.featureAttribute=e.getField("instanceFeatureAttribute",Ee),this.color=e.getField("instanceColor",B),this.olidColor=e.getField("instanceOlidColor",B),this.state=e.getField("state",pe),this.lodLevel=e.getField("lodLevel",pe)}}let I=class extends lt{constructor(t,e){super(t),this.events=new ct,this._capacity=0,this._size=0,this._next=0,this._highlightOptionsMap=new Map,this._highlightOptionsMapPrev=new Map,this._layout=Oa(e),this._capacity=L,this._buffer=this._layout.createBuffer(this._capacity),this._view=new ve(this._buffer)}get capacity(){return this._capacity}get size(){return this._size}get view(){return this._view}addInstance(){this._size+1>this._capacity&&this._grow();let t=this._findSlot();return this._view.state.set(t,1),this._size++,this.events.emit("instances-changed"),t}removeInstance(t){let e=this._view.state;y(t>=0&&t<this._capacity&&!!(e.get(t)&1),"invalid instance handle"),this._getStateFlag(t,18)?this._setStateFlags(t,32):this.freeInstance(t),this.events.emit("instances-changed")}freeInstance(t){let e=this._view.state;y(t>=0&&t<this._capacity&&!!(e.get(t)&1),"invalid instance handle"),e.set(t,0),this._size--}setLocalTransform(t,e,a=!0){this._view.localTransform.setMat(t,e),a&&this.updateModelTransform(t)}getLocalTransform(t,e){this._view.localTransform.getMat(t,e)}setGlobalTransform(t,e,a=!0){this._view.globalTransform.setMat(t,e),a&&this.updateModelTransform(t)}getGlobalTransform(t,e){this._view.globalTransform.getMat(t,e)}updateModelTransform(t){let e=this._view,a=v,r=g;e.localTransform.getMat(t,fe),e.globalTransform.getMat(t,q);let o=dt(q,q,fe);R(a,o[12],o[13],o[14]),e.modelOrigin.setVec(t,a),ut(r,o),e.model.setMat(t,r);let s=ht(v,o);s.sort(),e.modelScaleFactors.set(t,0,s[1]),e.modelScaleFactors.set(t,1,s[2]),mt(r,r),pt(r,r),e.modelNormal.setMat(t,r),this._setStateFlags(t,64),this.events.emit("instance-transform-changed",{index:t})}getModelTransform(t,e){let a=this._view;a.model.getMat(t,g),a.modelOrigin.getVec(t,v),e[0]=g[0],e[1]=g[1],e[2]=g[2],e[3]=0,e[4]=g[3],e[5]=g[4],e[6]=g[5],e[7]=0,e[8]=g[6],e[9]=g[7],e[10]=g[8],e[11]=0,e[12]=v[0],e[13]=v[1],e[14]=v[2],e[15]=1}applyShaderTransformation(t,e){this.shaderTransformation!=null&&this.shaderTransformation.applyTransform(this,t,e)}getCombinedModelTransform(t,e){return this.getModelTransform(t,e),this.shaderTransformation!=null&&this.shaderTransformation.applyTransform(this,t,e),e}getCombinedLocalTransform(t,e){this._view.localTransform.getMat(t,e),this.shaderTransformation!=null&&this.shaderTransformation.applyTransform(this,t,e)}getCombinedMaxScaleFactor(t){let e=this._view.modelScaleFactors.get(t,1);return this.shaderTransformation!=null&&(this.shaderTransformation.scaleFactor(v,this,t),e*=Math.max(v[0],v[1],v[2])),e}getCombinedMedianScaleFactor(t){let e=this._view.modelScaleFactors.get(t,0);return this.shaderTransformation!=null&&(this.shaderTransformation.scaleFactor(v,this,t),e*=Ca(v[0],v[1],v[2])),e}getModel(t,e){this._view.model.getMat(t,e)}setFeatureAttribute(t,e){this._view.featureAttribute?.setVec(t,e)}getFeatureAttribute(t,e){this._view.featureAttribute?.getVec(t,e)}setColor(t,e){this._view.color?.setVec(t,e)}setObjectAndLayerIdColor(t,e){this._view.olidColor?.setVec(t,e)}setVisible(t,e){e!==this.getVisible(t)&&(this._setStateFlag(t,4,e),this.events.emit("instance-visibility-changed",{index:t}))}getVisible(t){return this._getStateFlag(t,4)}setHighlight(t,e){let{_highlightOptionsMap:a}=this,r=a.get(t);e?e!==r&&(a.set(t,e),this._setStateFlag(t,8,!0),this.events.emit("instance-highlight-changed")):r&&(a.delete(t),this._setStateFlag(t,8,!1),this.events.emit("instance-highlight-changed"))}get highlightOptionsMap(){return this._highlightOptionsMap}getHighlightStateFlag(t){return this._getStateFlag(t,8)}geHighlightOptionsPrev(t){let e=this._highlightOptionsMapPrev.get(t)??null;return this._highlightOptionsMapPrev.delete(t),e}getHighlightName(t){let e=this.highlightOptionsMap.get(t)??null;return e?this._highlightOptionsMapPrev.set(t,e):this._highlightOptionsMapPrev.delete(t),e}getState(t){return this._view.state.get(t)}getLodLevel(t){return this._view.lodLevel.get(t)}countFlags(t){let e=0;for(let a=0;a<this._capacity;++a)this.getState(a)&t&&++e;return e}_setStateFlags(t,e){let a=this._view.state;e=a.get(t)|e,a.set(t,e)}_clearStateFlags(t,e){let a=this._view.state;e=a.get(t)&~e,a.set(t,e)}_setStateFlag(t,e,a){a?this._setStateFlags(t,e):this._clearStateFlags(t,e)}_getStateFlag(t,e){return!!(this._view.state.get(t)&e)}_grow(){this._capacity=Math.max(L,Math.floor(this._capacity*ye)),this._buffer=this._layout.createBuffer(this._capacity).copyFrom(this._buffer),this._view=new ve(this._buffer)}_findSlot(){let t=this._view.state,e=this._next;for(;t.get(e)&1;)e=e+1===this._capacity?0:e+1;return this._next=e+1===this._capacity?0:e+1,e}};n([j({constructOnly:!0})],I.prototype,"shaderTransformation",void 0),n([j()],I.prototype,"_size",void 0),n([j({readOnly:!0})],I.prototype,"size",null),I=n([ee("esri.views.3d.webgl-engine.lib.lodRendering.InstanceData")],I);function Ca(t,e,a){return Math.max(Math.min(t,e),Math.min(Math.max(t,e),a))}const $a=re().mat4f64("localTransform").mat4f64("globalTransform").vec4f64("boundingSphere").vec3f64("modelOrigin").mat3f("instanceModel").mat3f("instanceModelNormal").vec2f("modelScaleFactors");function Oa(t){return je($a.clone(),t).u8("state").u8("lodLevel")}function je(t,e){return e.instancedFeatureAttribute&&t.vec4f("instanceFeatureAttribute"),e.instancedColor&&t.vec4u8("instanceColor"),Re()&&t.vec4u8("instanceOlidColor"),t}const v=x(),g=X(),fe=Te(),q=Te(),L=64;let Sa=class{constructor(e){this.model=e.instanceModel,this.modelNormal=e.instanceModelNormal,this.modelOriginHi=e.instanceModelOriginHi,this.modelOriginLo=e.instanceModelOriginLo,this.featureAttribute=e.getField("instanceFeatureAttribute",Ee),this.color=e.getField("instanceColor",B),this.olidColor=e.getField("instanceOlidColor",B)}},mr=class{constructor(e,a){this._rctx=e,this._layout=a,this._headIndex=0,this._tailIndex=0,this._firstIndex=null,this._captureFirstIndex=!0,this._updating=!1,this._prevHeadIndex=0,this._resized=!1,this._capacity=1}destroy(){this._buffer&&this._buffer.destroy()}get buffer(){return this._buffer.buffer}get view(){return this._view}get capacity(){return this._capacity}get size(){let e=this._headIndex,a=this._tailIndex;return e>=a?e-a:e+this._capacity-a}get isEmpty(){return this._headIndex===this._tailIndex}get isFull(){return this._tailIndex===(this._headIndex+1)%this._capacity}get headIndex(){return this._headIndex}get tailIndex(){return this._tailIndex}get firstIndex(){return this._firstIndex}get usedMemory(){return this._buffer?.usedMemory??0}reset(){this._headIndex=0,this._tailIndex=0,this._firstIndex=null}startUpdateCycle(){this._captureFirstIndex=!0}beginUpdate(){y(!this._updating,"already updating"),this._updating=!0,this._prevHeadIndex=this._headIndex}endUpdate(){y(this._updating,"not updating"),this.size<vt*this.capacity&&this._shrink(),this._resized?(this._buffer.transferAll(),this._resized=!1):this._transferRange(this._prevHeadIndex,this._headIndex),this._updating=!1}allocateHead(){y(this._updating,"not updating"),this.isFull&&this._grow();let e=this.headIndex;return this._captureFirstIndex&&=(this._firstIndex=e,!1),this._incrementHead(),y(this._headIndex!==this._tailIndex,"invalid pointers"),e}freeTail(){y(this._updating,"not updating"),y(this.size>0,"invalid size");let e=this._tailIndex===this._firstIndex;this._incrementTail(),e&&(this._firstIndex=this._tailIndex)}_grow(){let e=Math.max(L,Math.floor(this._capacity*ye));this._resize(e)}_shrink(){let e=Math.max(L,Math.floor(this._capacity*ft));this._resize(e)}_resize(e){if(y(this._updating,"not updating"),e===this._capacity)return;let a=new Ma(this._rctx,this._layout,e);if(this._buffer){this._firstIndex&&=(this._firstIndex+this._capacity-this._tailIndex)%this._capacity;let r=this.size,o=this._compactInstances(a);y(o===r,"invalid compaction"),this._buffer.destroy(),this._tailIndex=0,this._headIndex=o,this._prevHeadIndex=0}this._resized=!0,this._capacity=e,this._buffer=a,this._view=new Sa(this._layout.createView(this._buffer.array))}_compactInstances(e){let a=this._headIndex,r=this._tailIndex;return r<a?(this._buffer.copyRange(r,a,e),a-r):r>a?(this._buffer.copyRange(r,this._capacity,e),a>0&&this._buffer.copyRange(0,a,e,this._capacity-r),a+(this._capacity-r)):0}_incrementHead(e=1){this._headIndex=(this._headIndex+e)%this._capacity}_incrementTail(e=1){this._tailIndex=(this._tailIndex+e)%this._capacity}_transferRange(e,a){e<a?this._buffer.transferRange(e,a):e>a&&(a>0&&this._buffer.transferRange(0,a),this._buffer.transferRange(e,this._capacity))}};const Va=re().vec3f("instanceModelOriginHi").vec3f("instanceModelOriginLo").mat3f("instanceModel").mat3f("instanceModelNormal");function Fa(t){return je(Va.clone(),t)}function Ge(t){t.vertex.code.add(i`vec4 offsetBackfacingClipPosition(vec4 posClip, vec3 posWorld, vec3 normalWorld, vec3 camPosWorld) {
vec3 camToVert = posWorld - camPosWorld;
bool isBackface = dot(camToVert, normalWorld) > 0.0;
if (isBackface) {
posClip.z += 0.0000003 * posClip.w;
}
return posClip;
}`)}const ge=X();function qe(t,e){let{hasModelTransformation:a,instancedDoublePrecision:r,instanced:o,output:s,hasVertexTangents:h}=e;a&&t.vertex.uniforms.add(new zt("model",m=>m.modelTransformation??ne),new w("normalLocalOriginFromModel",m=>(gt(ge,m.modelTransformation??ne),ge))),o&&r&&(t.attributes.add("instanceModelOriginHi","vec3"),t.attributes.add("instanceModelOriginLo","vec3"),t.attributes.add("instanceModel","mat3"),t.attributes.add("instanceModelNormal","mat3"));let d=t.vertex;r&&(d.include(Lt),d.uniforms.add(new me("viewOriginHi",m=>Ta(R(D,m.camera.viewInverseTransposeMatrix[3],m.camera.viewInverseTransposeMatrix[7],m.camera.viewInverseTransposeMatrix[11]),D)),new me("viewOriginLo",m=>ba(R(D,m.camera.viewInverseTransposeMatrix[3],m.camera.viewInverseTransposeMatrix[7],m.camera.viewInverseTransposeMatrix[11]),D)))),d.code.add(i`
    vec3 getVertexInLocalOriginSpace() {
      return ${a?r?"(model * vec4(instanceModel * localPosition().xyz, 1.0)).xyz":"(model * localPosition()).xyz":r?"instanceModel * localPosition().xyz":"localPosition().xyz"};
    }

    vec3 subtractOrigin(vec3 _pos) {
      ${r?i`
          // Issue: (should be resolved now with invariant position) https://devtopia.esri.com/WebGIS/arcgis-js-api/issues/56280
          vec3 originDelta = dpAdd(viewOriginHi, viewOriginLo, -instanceModelOriginHi, -instanceModelOriginLo);
          return _pos - originDelta;`:"return vpos;"}
    }

    vec3 dpNormal(vec4 _normal) {
      return normalize(${a?r?"normalLocalOriginFromModel * (instanceModelNormal * _normal.xyz)":"normalLocalOriginFromModel * _normal.xyz":r?"instanceModelNormal * _normal.xyz":"_normal.xyz"});
    }
  `),s===4&&d.uniforms.add(Et).code.add(i`
    vec3 dpNormalView(vec4 _normal) {
      return normalize((viewNormal * ${a?r?"vec4(normalLocalOriginFromModel * (instanceModelNormal * _normal.xyz), 1.0)":"vec4(normalLocalOriginFromModel * _normal.xyz, 1.0)":r?"vec4(instanceModelNormal * _normal.xyz, 1.0)":"_normal"}).xyz);
    }
    `),h&&d.code.add(i`
    vec4 dpTransformVertexTangent(vec4 _tangent) {
      ${a?r?"return vec4(normalLocalOriginFromModel * (instanceModelNormal * _tangent.xyz), _tangent.w);":"return vec4(normalLocalOriginFromModel * _tangent.xyz, _tangent.w);":r?"return vec4(instanceModelNormal * _tangent.xyz, _tangent.w);":"return _tangent;"}
    }`)}const D=x();function Na(t,e){e.instancedColor?(t.attributes.add("instanceColor","vec4"),t.vertex.include(ae),t.vertex.include(Ae),t.vertex.include(De),t.vertex.code.add(i`
      MaskedColor applyInstanceColor(MaskedColor color) {
        return multiplyMaskedColors( color, createMaskedFromUInt8NaNColor(${"instanceColor"}));
      }
    `)):t.vertex.code.add(i`MaskedColor applyInstanceColor(MaskedColor color) {
return color;
}`)}function Ia(t,e){t.varyings.add("colorMixMode","float"),t.varyings.add("opacityMixMode","float"),t.vertex.uniforms.add(new Ht("symbolColorMixMode",a=>k[a.colorMixMode])),e.hasSymbolColors?(t.vertex.include(ae),t.vertex.include(Ae),t.vertex.include(De),t.attributes.add("symbolColor","vec4"),t.vertex.code.add(i`
    MaskedColor applySymbolColor(MaskedColor color) {
      return multiplyMaskedColors(color, createMaskedFromUInt8NaNColor(${"symbolColor"}));
    }
  `)):t.vertex.code.add(i`MaskedColor applySymbolColor(MaskedColor color) {
return color;
}`),t.vertex.code.add(i`
    void forwardColorMixMode(bvec4 mask) {
      colorMixMode = float(mask.r ? ${i.int(k.ignore)} : symbolColorMixMode) + 0.5;
      opacityMixMode = float(mask.a ? ${i.int(k.ignore)} : symbolColorMixMode) + 0.5;
    }
  `)}function oe(t,e){let{vertex:a,fragment:r,varyings:o}=t;t.include(Na,e),t.include(Ia,e),t.include(Wt,e),a.include(ae),a.include(jt),a.include(Pe),a.uniforms.add(new Gt("externalColor",s=>s.externalColor,{supportsNaN:!0})),o.add("vExternalColor","vec4"),a.code.add(i`
    void forwardDefaultMaterialExternalColor() {
      forwardVertexColor();

      MaskedColor maskedColor =
        applySymbolColor(applyVVColor(applyInstanceColor(createMaskedFromNaNColor(externalColor))));

      vExternalColor = maskedColor.color;
      forwardColorMixMode(maskedColor.mask);
    }

    bool shouldCullByOpacity() {
      return int(opacityMixMode) != ${i.int(k.ignore)} && vExternalColor.a < alphaCutoff;
    }
  `),r.include(Rt),r.uniforms.add(new K("opacity",s=>s.opacity),new K("layerOpacity",s=>s.layerOpacity)),r.code.add(i`
    float getDefaultMaterialOpacity(float textureOpacity) {
      return layerOpacity * mixExternalOpacity(
        ${p(e.hasVertexColors,"vColor.a * ")} opacity,
        textureOpacity,
        vExternalColor.a,
        int(opacityMixMode)
      );
    }
  `)}function za(t,e){switch(e.output){case 5:case 6:case 7:case 8:t.fragment.code.add(i`void outputDepth(float _linearDepth){
const float slope_scale = 2.0;
const float bias = 20.0 * .000015259;
float m = max(abs(dFdx(_linearDepth)), abs(dFdy(_linearDepth)));
gl_FragDepth = _linearDepth + slope_scale * m + bias;
}`)}}function S(t,e){Qe(t,e,new K("textureAlphaCutoff",a=>a.textureAlphaCutoff))}function vr(t,e){Qe(t,e,new Ft("textureAlphaCutoff",a=>a.textureAlphaCutoff))}function Qe(t,e,a){let r=t.fragment;switch(r.code.add("void discardOrAdjustAlpha(inout vec4 color) {"),e.alphaDiscardMode){case 1:r.code.add("color.a = 1.0;");break;case 0:e.output!==0&&(r.include(Pe),r.code.add("if (color.a < alphaCutoff) discard;"));break;case 3:e.output!==0&&r.uniforms.add(a).code.add("if (color.a < textureAlphaCutoff) discard;");break;case 2:r.uniforms.add(a).code.add(`
        if (color.a < textureAlphaCutoff) discard;
        color.a = 1.0;
      `);break;case 4:break;default:e.alphaDiscardMode}r.code.add("}")}function Ke(t,e){let{vertex:a,fragment:r,varyings:o}=t,{hasColorTexture:s,alphaDiscardMode:h}=e,d=s&&h!==1,{output:m,normalType:l,hasColorTextureTransform:T}=e;switch(m){case 3:C(a,e),t.include($),r.include(O,e),t.include(M,e),d&&r.uniforms.add(new b("tex",f=>f.texture)),a.main.add(i`vpos = getVertexInLocalOriginSpace();
vpos = subtractOrigin(vpos);
vpos = addVerticalOffset(vpos, localOrigin);
gl_Position = transformPosition(proj, view, vpos);
forwardTextureCoordinates();`),t.include(S,e),r.main.add(i`
        discardBySlice(vpos);
        ${p(d,i`vec4 texColor = texture(tex, ${T?"colorUV":"vuv0"});
                discardOrAdjustAlpha(texColor);`)}`);break;case 5:case 6:case 7:case 8:case 11:C(a,e),t.include($),t.include(M,e),t.include(z,e),t.include(za,e),r.include(O,e),t.include(Qt,e),o.add("depth","float",{invariant:!0}),d&&r.uniforms.add(new b("tex",f=>f.texture)),a.uniforms.add(Kt).main.add(i`vpos = getVertexInLocalOriginSpace();
vpos = subtractOrigin(vpos);
vpos = addVerticalOffset(vpos, localOrigin);
gl_Position = transformPositionWithDepth(proj, view, vpos, nearFar, depth);
forwardTextureCoordinates();
forwardObjectAndLayerIdColor();`),t.include(S,e),r.main.add(i`
        discardBySlice(vpos);
        ${p(d,i`vec4 texColor = texture(tex, ${T?"colorUV":"vuv0"});
               discardOrAdjustAlpha(texColor);`)}
        ${m===11?i`outputObjectAndLayerIdColor();`:i`outputDepth(depth);`}`);break;case 4:{C(a,e),t.include($),t.include(H,e),t.include(We,e),t.include(M,e),t.include(z,e),t.include(oe,e),d&&r.uniforms.add(new b("tex",F=>F.texture)),l===2&&o.add("vPositionView","vec3",{invariant:!0});let f=l===0||l===1;a.main.add(i`
        forwardDefaultMaterialExternalColor();

        if (shouldCullByOpacity()) {
          gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
          return;
        }

        vpos = getVertexInLocalOriginSpace();
        ${f?i`vNormalWorld = dpNormalView(vvLocalNormal(normalModel()));`:i`vPositionView = (view * vec4(vpos, 1.0)).xyz;`}
        vpos = subtractOrigin(vpos);
        vpos = addVerticalOffset(vpos, localOrigin);
        gl_Position = transformPosition(proj, view, vpos);
        forwardTextureCoordinates();`),r.include(O,e),t.include(S,e),r.main.add(i`
        discardBySlice(vpos);
        ${p(d,i`vec4 texColor = texture(tex, ${T?"colorUV":"vuv0"});
               discardOrAdjustAlpha(texColor);`,i`vec4 texColor = vec4(1.0);`)}
        float opacity = getDefaultMaterialOpacity(texColor.a);

        ${l===2?i`vec3 normal = screenDerivativeNormal(vPositionView);`:i`vec3 normal = normalize(vNormalWorld);
                    if (gl_FrontFacing == false){
                      normal = -normal;
                    }`}
        fragColor = vec4(0.5 + 0.5 * normal, opacity);`);break}case 10:C(a,e),t.include($),t.include(M,e),t.include(z,e),d&&r.uniforms.add(new b("tex",f=>f.texture)),a.main.add(i`vpos = getVertexInLocalOriginSpace();
vpos = subtractOrigin(vpos);
vpos = addVerticalOffset(vpos, localOrigin);
gl_Position = transformPosition(proj, view, vpos);
forwardTextureCoordinates();`),r.include(O,e),t.include(S,e),t.include(qt,e),r.main.add(i`
        discardBySlice(vpos);
        ${p(d,i`vec4 texColor = texture(tex, ${T?"colorUV":"vuv0"});
                discardOrAdjustAlpha(texColor);`)}
        calculateOcclusionAndOutputHighlight();`)}}function Ra(t,e){return Ye(t,e)}function fr(t,e){return Ye(t,e)}function Ye(t,e){let a=t.fragment,{hasVertexTangents:r,doubleSidedMode:o,hasNormalTexture:s,textureCoordinateType:h,bindType:d,hasNormalTextureTransform:m}=e;r?(t.attributes.add("tangent","vec4"),t.varyings.add("vTangent","vec4"),o===2?a.code.add(i`mat3 computeTangentSpace(vec3 normal) {
float tangentHeadedness = gl_FrontFacing ? vTangent.w : -vTangent.w;
vec3 tangent = normalize(gl_FrontFacing ? vTangent.xyz : -vTangent.xyz);
vec3 bitangent = cross(normal, tangent) * tangentHeadedness;
return mat3(tangent, bitangent, normal);
}`):a.code.add(i`mat3 computeTangentSpace(vec3 normal) {
float tangentHeadedness = vTangent.w;
vec3 tangent = normalize(vTangent.xyz);
vec3 bitangent = cross(normal, tangent) * tangentHeadedness;
return mat3(tangent, bitangent, normal);
}`)):a.code.add(i`mat3 computeTangentSpace(vec3 normal, vec3 pos, vec2 st) {
vec3 Q1 = dFdx(pos);
vec3 Q2 = dFdy(pos);
vec2 stx = dFdx(st);
vec2 sty = dFdy(st);
float det = stx.t * sty.s - sty.t * stx.s;
vec3 T = stx.t * Q2 - sty.t * Q1;
T = T - normal * dot(normal, T);
T *= inversesqrt(max(dot(T,T), 1.e-10));
vec3 B = sign(det) * cross(normal, T);
return mat3(T, B, normal);
}`),s&&h!==0&&(t.include(_e,e),a.uniforms.add(d===1?new b("normalTexture",l=>l.textureNormal):new Y("normalTexture",l=>l.textureNormal)),m&&(a.uniforms.add(d===1?new Yt("scale",l=>l.scale??le):new At("scale",l=>l.scale??le)),a.uniforms.add(new w("normalTextureTransformMatrix",l=>l.normalTextureTransformMatrix??V))),a.code.add(i`vec3 computeTextureNormal(mat3 tangentSpace, vec2 uv) {
vec3 rawNormal = textureLookup(normalTexture, uv).rgb * 2.0 - 1.0;`),m&&a.code.add(i`mat3 normalRotation = mat3(normalTextureTransformMatrix[0][0]/scale[0], normalTextureTransformMatrix[0][1]/scale[1], 0.0,
normalTextureTransformMatrix[1][0]/scale[0], normalTextureTransformMatrix[1][1]/scale[1], 0.0,
0.0, 0.0, 0.0 );
rawNormal.xy = (normalRotation * vec3(rawNormal.x, rawNormal.y, 1.0)).xy;`),a.code.add(i`return tangentSpace * rawNormal;
}`))}function Aa(t,e){let a=t.fragment;switch(e.doubleSidedMode){case 0:a.code.add("vec3 shadingNormal(vec3 normalView, vec3 viewDirection) { return normalize(normalView); }");break;case 1:a.code.add(i`vec3 shadingNormal(vec3 normalView, vec3 viewDirection) {
return dot(normalView, viewDirection) > 0.0 ? normalize(-normalView) : normalize(normalView);
}`);break;case 2:a.code.add(i`vec3 shadingNormal(vec3 normalView, vec3 viewDirection) {
return gl_FrontFacing ? normalize(normalView) : normalize(-normalView);
}`);break;default:e.doubleSidedMode;case 3:}}class gr extends It{constructor(){super(...arguments),this.pbrMode=0}}function Ze(t,e){let a=e.pbrMode,r=t.fragment;switch(a){case 5:case 3:case 4:case 6:r.code.add(i`void applyPBRFactors() {}`);return;case 0:case 7:r.code.add(i`void applyPBRFactors() {}
float getBakedOcclusion() { return 1.0; }`);return;case 2:r.code.add(i`float occlusion = 1.0;
void applyPBRFactors() {}
float getBakedOcclusion() { return 1.0; }`);return;case 1:{let{hasMetallicRoughnessTexture:o,hasMetallicRoughnessTextureTransform:s,hasOcclusionTexture:h,hasOcclusionTextureTransform:d,bindType:m}=e;(o||h)&&t.include(_e,e),r.code.add("float occlusion;"),o&&r.uniforms.add(m===1?new b("texMetallicRoughness",l=>l.textureMetallicRoughness):new Y("texMetallicRoughness",l=>l.textureMetallicRoughness)),h&&r.uniforms.add(m===1?new b("texOcclusion",l=>l.textureOcclusion):new Y("texOcclusion",l=>l.textureOcclusion)),r.uniforms.add(m===1?new A("mrrFactors",l=>l.mrrFactors):new Nt("mrrFactors",l=>l.mrrFactors)),r.include(Me),o&&r.code.add(i`void applyMetallicRoughness(vec2 uv) {
vec3 metallicRoughness = textureLookup(texMetallicRoughness, uv).rgb;
mrr[0] *= metallicRoughness.b;
mrr[1] *= metallicRoughness.g;
}`),h&&r.code.add("void applyOcclusion(vec2 uv) { occlusion *= textureLookup(texOcclusion, uv).r; }"),r.code.add(i`
          float getBakedOcclusion() {
            return ${h?"occlusion":"1.0"};
          }

          void applyPBRFactors() {
            mrr = mrrFactors;
            occlusion = 1.0;

            ${p(o,`applyMetallicRoughness(${s?"metallicRoughnessUV":"vuv0"});`)}
            ${p(h,`applyOcclusion(${d?"occlusionUV":"vuv0"});`)}
          }`)}}}function Je(t,e){e.hasColorTextureTransform?(t.varyings.add("colorUV","vec2"),t.vertex.uniforms.add(new w("colorTextureTransformMatrix",a=>a.colorTextureTransformMatrix??V)).code.add(i`void forwardColorUV(){
colorUV = (colorTextureTransformMatrix * vec3(vuv0, 1.0)).xy;
}`)):t.vertex.code.add(i`void forwardColorUV(){}`)}function Da(t,e){e.hasNormalTextureTransform&&e.textureCoordinateType!==0?(t.varyings.add("normalUV","vec2"),t.vertex.uniforms.add(new w("normalTextureTransformMatrix",a=>a.normalTextureTransformMatrix??V)).code.add(i`void forwardNormalUV(){
normalUV = (normalTextureTransformMatrix * vec3(vuv0, 1.0)).xy;
}`)):t.vertex.code.add(i`void forwardNormalUV(){}`)}function Xe(t,e){e.hasEmissionTextureTransform&&e.textureCoordinateType!==0?(t.varyings.add("emissiveUV","vec2"),t.vertex.uniforms.add(new w("emissiveTextureTransformMatrix",a=>a.emissiveTextureTransformMatrix??V)).code.add(i`void forwardEmissiveUV(){
emissiveUV = (emissiveTextureTransformMatrix * vec3(vuv0, 1.0)).xy;
}`)):t.vertex.code.add(i`void forwardEmissiveUV(){}`)}function Pa(t,e){e.hasOcclusionTextureTransform&&e.textureCoordinateType!==0?(t.varyings.add("occlusionUV","vec2"),t.vertex.uniforms.add(new w("occlusionTextureTransformMatrix",a=>a.occlusionTextureTransformMatrix??V)).code.add(i`void forwardOcclusionUV(){
occlusionUV = (occlusionTextureTransformMatrix * vec3(vuv0, 1.0)).xy;
}`)):t.vertex.code.add(i`void forwardOcclusionUV(){}`)}function ka(t,e){e.hasMetallicRoughnessTextureTransform&&e.textureCoordinateType!==0?(t.varyings.add("metallicRoughnessUV","vec2"),t.vertex.uniforms.add(new w("metallicRoughnessTextureTransformMatrix",a=>a.metallicRoughnessTextureTransformMatrix??V)).code.add(i`void forwardMetallicRoughnessUV(){
metallicRoughnessUV = (metallicRoughnessTextureTransformMatrix * vec3(vuv0, 1.0)).xy;
}`)):t.vertex.code.add(i`void forwardMetallicRoughnessUV(){}`)}function et(t,e){e.snowCover&&(t.uniforms.add(new Zt("snowCover",a=>a.snowCover)).code.add(i`float getSnow(vec3 normal, vec3 groundNormal) {
return smoothstep(0.5, 0.55, dot(normal, groundNormal)) * snowCover;
}
float getRealisticTreeSnow(vec3 faceNormal, vec3 shadingNormal, vec3 groundNormal) {
float snow = min(1.0, smoothstep(0.5, 0.55, dot(faceNormal, groundNormal)) +
smoothstep(0.5, 0.55, dot(-faceNormal, groundNormal)) +
smoothstep(0.0, 0.1, dot(shadingNormal, groundNormal)));
return snow * snowCover;
}`),t.include(Me),t.code.add(i`void applySnowToMRR(float snow) {
mrr = mix(mrr, vec3(0.0, 1.0, 0.04), snow);
}`))}function tt(t){let e=new He,{attributes:a,vertex:r,fragment:o,varyings:s}=e,{output:h,normalType:d,offsetBackfaces:m,snowCover:l,pbrMode:T,textureAlphaPremultiplied:f,instancedDoublePrecision:F,hasVertexColors:_,hasVertexTangents:ie,hasColorTexture:se,hasNormalTexture:ot,hasNormalTextureTransform:it,hasColorTextureTransform:st}=t;if(C(r,t),a.add("position","vec3"),r.inputs.add("position",()=>"position"),s.add("vpos","vec3",{invariant:!0}),e.include(z,t),e.include(qe,t),e.include(ke,t),e.include(Je,t),!te(h))return e.include(Ke,t),e;e.include(Da,t),e.include(Xe,t),e.include(Pa,t),e.include(ka,t),U(r,t),e.include(H,t),e.include($);let W=d===0||d===1;return W&&m&&e.include(Ge),e.include(Ra,t),e.include(We,t),s.add("vPositionLocal","vec3"),e.include(M,t),e.include(oe,t),e.include(F?Ce:$e,t),r.main.add(i`
    forwardDefaultMaterialExternalColor();

    vpos = getVertexInLocalOriginSpace();
    vPositionLocal = vpos - view[3].xyz;
    vpos = subtractOrigin(vpos);
    ${p(W,"vNormalWorld = dpNormal(vvLocalNormal(normalModel()));")}
    vpos = addVerticalOffset(vpos, localOrigin);
    ${p(ie,"vTangent = dpTransformVertexTangent(tangent);")}
    gl_Position = transformPosition(proj, view, vpos);
    ${p(W&&m,"gl_Position = offsetBackfacingClipPosition(gl_Position, vpos, vNormalWorld, cameraPosition);")}

    forwardTextureCoordinates();
    forwardColorUV();
    forwardNormalUV();
    forwardEmissiveUV();
    forwardOcclusionUV();
    forwardMetallicRoughnessUV();

    if (shouldCullByOpacity()) {
      gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
    }
    forwardLinearDepthToReadShadow();
  `),o.include(Oe,t),o.include(Se,t),e.include(S,t),o.include(O,t),e.include(Ue,t),U(o,t),o.uniforms.add(r.uniforms.get("localOrigin"),new A("ambient",N=>N.ambient),new A("diffuse",N=>N.diffuse)),se&&o.uniforms.add(new b("tex",N=>N.texture)),e.include(Ze,t),o.include(Ve,t),e.include(Aa,t),o.include(et,t),o.include(Fe,t),Ne(o),o.uniforms.add(Ie),o.uniforms.add(ze).main.add(i`
    discardBySlice(vpos);
    ${se?i`
            vec4 texColor = texture(tex, ${st?"colorUV":"vuv0"});
            ${p(f,"texColor.rgb /= texColor.a;")}
            discardOrAdjustAlpha(texColor);`:"vec4 texColor = vec4(1.0);"}
    vec3 viewDirection = normalize(vpos - cameraPosition);
    vec3 posWorld = vpos + localOrigin;
    vec3 upNormal = getLocalUp(posWorld);
    ${d===2?"vec3 normal = screenDerivativeNormal(vPositionLocal);":"vec3 normal = shadingNormal(vNormalWorld, viewDirection);"}
    applyPBRFactors();
    float ssao = evaluateAmbientOcclusionInverse() * getBakedOcclusion();

    float additionalAmbientScale = additionalDirectedAmbientLight(posWorld);
    float shadow = readShadow(additionalAmbientScale, vpos);

    vec3 matColor = max(ambient, diffuse);
    vec3 albedo = mixExternalColor(
      ${p(_,"vColor.rgb *")} matColor,
      texColor.rgb,
      vExternalColor.rgb,
      int(colorMixMode)
    );
    float opacity_ = getDefaultMaterialOpacity(texColor.a);

    ${ot?`mat3 tangentSpace = computeTangentSpace(${ie?"normal":"normal, vpos, vuv0"});
           vec3 shadingNormal = computeTextureNormal(tangentSpace, ${it?"normalUV":"vuv0"});`:"vec3 shadingNormal = normal;"}

    ${p(l,i`
          float snow = getSnow(normal, upNormal);
          albedo = mix(albedo, vec3(1), snow);
          shadingNormal = mix(shadingNormal, normal, snow);
          ssao = mix(ssao, 1.0, snow);`)}

    vec3 additionalLight = ssao * mainLightIntensity * additionalAmbientScale * ambientBoostFactor * lightingGlobalFactor;
    ${p((T===1||T===2)&&l,"applySnowToMRR(snow);")}

    vec3 shadedColor = evaluateSceneLighting(shadingNormal, albedo, shadow, 1.0 - ssao, additionalLight, viewDirection, upNormal);
    vec4 finalColor = vec4(shadedColor, opacity_);
    outputColorHighlightOLID(applySlice(finalColor, vpos), albedo ${p(l,", snow")});
  `),e}const Ua=Object.freeze(Object.defineProperty({__proto__:null,build:tt},Symbol.toStringTag,{value:"Module"}));let Ba=class extends wa{constructor(){super(...arguments),this.isSchematic=!1,this.usePBR=!1,this.mrrFactors=fa,this.hasVertexColors=!1,this.hasSymbolColors=!1,this.doubleSided=!1,this.doubleSidedType="normal",this.cullFace=2,this.instanced=!1,this.instancedFeatureAttribute=!1,this.instancedColor=!1,this.instanceColorEncodesAlphaIgnore=!1,this.emissiveStrengthFromSymbol=0,this.emissiveStrengthKHR=1,this.emissiveSource=1,this.emissiveBaseColor=be,this.instancedDoublePrecision=!1,this.normalType=0,this.receiveShadows=!0,this.receiveAmbientOcclusion=!0,this.castShadows=!0,this.ambient=ce(.2,.2,.2),this.diffuse=ce(.8,.8,.8),this.externalColor=xt(1,1,1,1),this.colorMixMode="multiply",this.opacity=1,this.layerOpacity=1,this.origin=x(),this.hasSlicePlane=!1,this.offsetTransparentBackfaces=!1,this.vvSize=null,this.vvColor=null,this.vvOpacity=null,this.modelTransformation=null,this.drivenOpacity=!1,this.customDepthTest=0,this.textureAlphaMode=0,this.textureAlphaCutoff=Le,this.textureAlphaPremultiplied=!1,this.renderOccluded=1,this.testsTransparentRenderOrder=0,this.isDecoration=!1}get emissiveStrength(){return this.emissiveStrengthFromSymbol*this.emissiveStrengthKHR}get hasVVSize(){return!!this.vvSize}get hasVVColor(){return!!this.vvColor}get hasVVOpacity(){return!!this.vvOpacity}};class yr extends _a{constructor(){super(...arguments),this.origin=x(),this.slicePlaneLocalOrigin=this.origin}get localOrigin(){return this.origin}}let E=class extends Jt{constructor(t,e){let a=Z(at(e));e.instanced&&e.instancedDoublePrecision&&(a=a.concat(Z(Fa(e)))),super(t,e,a),this.shader=new Be(Ua,()=>we(()=>Promise.resolve().then(()=>Za),void 0,import.meta.url)),this.ignoreUnused=!0}_makePipeline(t,e){let{output:a,transparent:r,cullFace:o,customDepthTest:s,hasOccludees:h}=t;return ga({blending:r?ta(a,!1,t.emissionDimmingPass):null,culling:Ea(t)?xa(o):null,depthTest:ia(a,La(s)),depthWrite:ea(t),colorWrite:ya,stencilWrite:h?oa:null,stencilTest:h?e?aa:ra:null,polygonOffset:Xt(t)})}initializePipeline(t){return this._occludeePipelineState=this._makePipeline(t,!0),this._makePipeline(t,!1)}getPipeline(t,e,a){return a?this._occludeePipelineState:super.getPipeline(t,e,a)}};E=n([ee("esri.views.3d.webgl-engine.shaders.DefaultMaterialTechnique")],E);function La(t){switch(t){case 1:return 515;case 0:return 513;case 2:return 516;case 3:return 514;case 4:return 513}}function Ea(t){return t.cullFace!==0||!t.hasSlicePlane&&!t.transparent&&!t.doubleSidedMode}function at(t){let e=re().vec3f("position");return t.normalType===1?e.vec2i16("normalCompressed",{glNormalized:!0}):e.vec3f("normal"),t.hasVertexTangents&&e.vec4f("tangent"),t.hasTextures&&e.vec2f16("uv0"),t.hasVertexColors&&e.vec4u8("color",{glNormalized:!0}),t.hasSymbolColors&&e.vec4u8("symbolColor"),!t.instanced&&Re()&&e.vec4u8("olidColor"),e}class c extends sa{constructor(e){super(),this.spherical=e,this.alphaDiscardMode=1,this.doubleSidedMode=0,this.pbrMode=0,this.cullFace=0,this.normalType=0,this.customDepthTest=0,this.emissionSource=0,this.hasVertexColors=!1,this.hasSymbolColors=!1,this.hasVerticalOffset=!1,this.hasColorTexture=!1,this.hasMetallicRoughnessTexture=!1,this.hasOcclusionTexture=!1,this.hasNormalTexture=!1,this.hasScreenSizePerspective=!1,this.hasVertexTangents=!1,this.hasOccludees=!1,this.instanced=!1,this.instancedDoublePrecision=!1,this.hasModelTransformation=!1,this.offsetBackfaces=!1,this.hasVVSize=!1,this.hasVVColor=!1,this.receiveShadows=!1,this.hasShadowHighlights=!1,this.receiveAmbientOcclusion=!1,this.receiveGlobalIllumination=!1,this.textureAlphaPremultiplied=!1,this.instancedFeatureAttribute=!1,this.instancedColor=!1,this.writeDepth=!0,this.snowCover=!1,this.hasColorTextureTransform=!1,this.hasEmissionTextureTransform=!1,this.hasNormalTextureTransform=!1,this.hasOcclusionTextureTransform=!1,this.hasMetallicRoughnessTextureTransform=!1,this.useCustomDTRExponentForWater=!1,this.useFillLights=!0,this.draped=!1,this.renderOccluded=!1}get textureCoordinateType(){return+!!this.hasTextures}get hasTextures(){return this.hasColorTexture||this.hasNormalTexture||this.hasMetallicRoughnessTexture||this.emissionSource===3||this.hasOcclusionTexture}get hasVVInstancing(){return this.instanced}}n([u({count:4})],c.prototype,"alphaDiscardMode",void 0),n([u({count:3})],c.prototype,"doubleSidedMode",void 0),n([u({count:8})],c.prototype,"pbrMode",void 0),n([u({count:3})],c.prototype,"cullFace",void 0),n([u({count:3})],c.prototype,"normalType",void 0),n([u({count:4})],c.prototype,"customDepthTest",void 0),n([u({count:8})],c.prototype,"emissionSource",void 0),n([u()],c.prototype,"hasVertexColors",void 0),n([u()],c.prototype,"hasSymbolColors",void 0),n([u()],c.prototype,"hasVerticalOffset",void 0),n([u()],c.prototype,"hasColorTexture",void 0),n([u()],c.prototype,"hasMetallicRoughnessTexture",void 0),n([u()],c.prototype,"hasOcclusionTexture",void 0),n([u()],c.prototype,"hasNormalTexture",void 0),n([u()],c.prototype,"hasScreenSizePerspective",void 0),n([u()],c.prototype,"hasVertexTangents",void 0),n([u()],c.prototype,"hasOccludees",void 0),n([u()],c.prototype,"instanced",void 0),n([u()],c.prototype,"instancedDoublePrecision",void 0),n([u()],c.prototype,"hasModelTransformation",void 0),n([u()],c.prototype,"offsetBackfaces",void 0),n([u()],c.prototype,"hasVVSize",void 0),n([u()],c.prototype,"hasVVColor",void 0),n([u()],c.prototype,"receiveShadows",void 0),n([u()],c.prototype,"hasShadowHighlights",void 0),n([u()],c.prototype,"receiveAmbientOcclusion",void 0),n([u()],c.prototype,"receiveGlobalIllumination",void 0),n([u()],c.prototype,"textureAlphaPremultiplied",void 0),n([u()],c.prototype,"instancedFeatureAttribute",void 0),n([u()],c.prototype,"instancedColor",void 0),n([u()],c.prototype,"writeDepth",void 0),n([u()],c.prototype,"snowCover",void 0),n([u()],c.prototype,"hasColorTextureTransform",void 0),n([u()],c.prototype,"hasEmissionTextureTransform",void 0),n([u()],c.prototype,"hasNormalTextureTransform",void 0),n([u()],c.prototype,"hasOcclusionTextureTransform",void 0),n([u()],c.prototype,"hasMetallicRoughnessTextureTransform",void 0);function rt(t){let e=new He,{attributes:a,vertex:r,fragment:o,varyings:s}=e,{output:h,offsetBackfaces:d,pbrMode:m,snowCover:l}=t,T=m===1||m===2;if(C(r,t),a.add("position","vec3"),r.inputs.add("position",()=>"position"),s.add("vpos","vec3",{invariant:!0}),e.include(z,t),e.include(qe,t),e.include(ke,t),e.include(Je,t),!te(h))return e.include(Ke,t),e;e.include(Xe,t),U(e.vertex,t),e.include(H,t),e.include($),d&&e.include(Ge),s.add("vNormalWorld","vec3"),s.add("localvpos","vec3",{invariant:!0}),e.include(M,t),e.include(oe,t),e.include(t.instancedDoublePrecision?Ce:$e,t),r.main.add(i`
    forwardDefaultMaterialExternalColor();

    vpos = getVertexInLocalOriginSpace();

    localvpos = vpos - view[3].xyz;
    vpos = subtractOrigin(vpos);
    vNormalWorld = dpNormal(vvLocalNormal(normalModel()));
    vpos = addVerticalOffset(vpos, localOrigin);
    vec4 basePosition = transformPosition(proj, view, vpos);

    forwardTextureCoordinates();
    forwardColorUV();
    forwardEmissiveUV();
    forwardLinearDepthToReadShadow();

    gl_Position = shouldCullByOpacity() ? vec4(1e38, 1e38, 1e38, 1.0) :
    ${p(d,"offsetBackfacingClipPosition(basePosition, vpos, vNormalWorld, cameraPosition);","basePosition;")}
  `);let{hasColorTexture:f,hasColorTextureTransform:F}=t;return o.include(Oe,t),o.include(Se,t),e.include(S,t),o.include(O,t),e.include(Ue,t),U(o,t),Ne(o),o.uniforms.add(Dt,Ie,r.uniforms.get("localOrigin"),r.uniforms.get("view"),new A("ambient",_=>_.ambient),new A("diffuse",_=>_.diffuse)),f&&o.uniforms.add(new b("tex",_=>_.texture)),e.include(Ze,t),o.include(Ve,t),o.include(et,t),o.include(Fe,t),o.uniforms.add(ze).main.add(i`
    discardBySlice(vpos);
    vec4 texColor = ${f?`texture(tex, ${F?"colorUV":"vuv0"})`:" vec4(1.0)"};
    ${p(f,`${p(t.textureAlphaPremultiplied,"texColor.rgb /= texColor.a;")}
      discardOrAdjustAlpha(texColor);`)}
    applyPBRFactors();
    float ssao = evaluateAmbientOcclusionInverse();
    ssao *= getBakedOcclusion();

    float additionalAmbientScale = additionalDirectedAmbientLight(vpos + localOrigin);
    vec3 additionalLight = ssao * mainLightIntensity * additionalAmbientScale * ambientBoostFactor * lightingGlobalFactor;
    float shadow = readShadow(additionalAmbientScale, vpos);
    vec3 matColor = max(ambient, diffuse);
    vec3 albedo = mixExternalColor(
      ${p(t.hasVertexColors,"vColor.rgb * ")} matColor,
      texColor.rgb,
      vExternalColor.rgb,
      int(colorMixMode)
    );
    float opacity_ = getDefaultMaterialOpacity(texColor.a);

    vec3 shadingNormal = normalize(vNormalWorld);
    vec3 viewDirection = normalize(vpos - cameraPosition);
    vec3 upNormal = getLocalUp(vpos, localOrigin);

    ${p(l,`vec3 faceNormal = screenDerivativeNormal(vpos);
        float snow = getRealisticTreeSnow(faceNormal, shadingNormal, upNormal);
        albedo = mix(albedo, vec3(1), snow);`)}

    ${i`albedo *= 1.2;
            vec3 viewForward = vec3(view[0][2], view[1][2], view[2][2]);
            float alignmentLightView = clamp(dot(viewForward, -mainLightDirection), 0.0, 1.0);
            float transmittance = 1.0 - clamp(dot(viewForward, shadingNormal), 0.0, 1.0);
            float treeRadialFalloff = vColor.r;
            float backLightFactor = 0.5 * treeRadialFalloff * alignmentLightView * transmittance * (1.0 - shadow);
            additionalLight += backLightFactor * mainLightIntensity;`}

    ${p(T&&l,"applySnowToMRR(snow);")}

    vec3 shadedColor = evaluateSceneLighting(shadingNormal, albedo, shadow, 1.0 - ssao, additionalLight, viewDirection, upNormal);
    vec4 finalColor = vec4(shadedColor, opacity_);
    outputColorHighlightOLID(applySlice(finalColor, vpos), albedo ${p(l,", 1.0")});
  `),e}const Ha=Object.freeze(Object.defineProperty({__proto__:null,build:rt},Symbol.toStringTag,{value:"Module"}));let J=class extends E{constructor(){super(...arguments),this.shader=new Be(Ha,()=>we(()=>Promise.resolve().then(()=>Ja),void 0,import.meta.url))}};J=n([ee("esri.views.3d.webgl-engine.shaders.RealisticTreeTechnique")],J);class Tr extends na{constructor(e,a){super(e,ja),this.materialType="default",this.supportsEdges=!0,this.intersectRayDraped=void 0,this.intersectScreenPolygonDraped=void 0,this.produces=new Map([[2,r=>he(r)&&!this.transparent],[4,r=>he(r)&&this.transparent]]),this._layout=at(this.parameters),this._configuration=new c(a.spherical)}isVisibleForOutput(e){return e===5||e===7||e===6?this.parameters.castShadows:!0}get visible(){let{layerOpacity:e,colorMixMode:a,opacity:r,externalColor:o}=this.parameters,s=a==="replace"?1:r,h=a==="ignore"||isNaN(o[3])?1:o[3];return e*s*h>=Le}get _hasEmissiveBase(){return!!this.parameters.emissiveTextureId||!yt(this.parameters.emissiveBaseColor,be)}get emissions(){return this.parameters.emissiveStrength>0&&(this.parameters.emissiveSource===0&&this._hasEmissiveBase||this.parameters.emissiveSource===1)?this.transparent?2:1:0}updateConfiguration(e){super.updateConfiguration(e);let{parameters:a,_configuration:r}=this;r.hasNormalTexture=a.hasNormalTexture,r.hasColorTexture=a.hasColorTexture,r.hasMetallicRoughnessTexture=a.hasMetallicRoughnessTexture,r.hasOcclusionTexture=a.hasOcclusionTexture;let{treeRendering:o,doubleSided:s,doubleSidedType:h}=a;r.hasVertexTangents=!o&&a.hasVertexTangents,r.instanced=a.instanced,r.instancedDoublePrecision=a.instancedDoublePrecision,r.hasVVColor=!!a.vvColor,r.hasVVSize=!!a.vvSize,r.hasVerticalOffset=a.verticalOffset!=null,r.hasScreenSizePerspective=a.screenSizePerspective!=null,r.hasSlicePlane=a.hasSlicePlane,r.alphaDiscardMode=a.textureAlphaMode,r.normalType=o?0:a.normalType,r.transparent=this.transparent,r.enableOITOffset=e.enableOITOffset,r.customDepthTest=a.customDepthTest??0,r.hasOccludees=e.hasOccludees,r.cullFace=a.hasSlicePlane?0:a.cullFace,r.hasModelTransformation=!o&&a.modelTransformation!=null,r.hasVertexColors=a.hasVertexColors,r.hasSymbolColors=a.hasSymbolColors,r.doubleSidedMode=o?2:s&&h==="normal"?1:s&&h==="winding-order"?2:0,r.instancedFeatureAttribute=a.instancedFeatureAttribute,r.instancedColor=a.instancedColor,te(e.output)?(r.receiveShadows=a.receiveShadows,r.hasShadowHighlights=Pt(r,e),r.receiveAmbientOcclusion=a.receiveAmbientOcclusion&&e.ssao!=null,r.receiveGlobalIllumination=a.receiveAmbientOcclusion&&e.globalIlluminationEnabled):r.receiveShadows=r.hasShadowHighlights=r.receiveAmbientOcclusion=r.receiveGlobalIllumination=!1,r.textureAlphaPremultiplied=!!a.textureAlphaPremultiplied,r.pbrMode=a.usePBR?a.unlit?7:a.isSchematic?2:1:0,r.emissionSource=a.emissionSource,r.offsetBackfaces=!!(this.transparent&&a.offsetTransparentBackfaces),r.snowCover=e.snowCover>0,r.hasColorTextureTransform=!!a.colorTextureTransformMatrix,r.hasNormalTextureTransform=!!a.normalTextureTransformMatrix,r.hasEmissionTextureTransform=!!a.emissiveTextureTransformMatrix,r.hasOcclusionTextureTransform=!!a.occlusionTextureTransformMatrix,r.hasMetallicRoughnessTextureTransform=!!a.metallicRoughnessTextureTransformMatrix}intersectRay(e,a,r,o,s,h){let d=this._getMaterialVerticalOffset(a,r);d!=null&&(o=G(Ga,o,d),s=G(qa,s,d)),h=la(h,this._configuration,o,s),ma(e,r,o,s,ca(r.verticalOffset),h)}intersectScreenPolygon(e,a,r,o){return da(ua(e,r,a,o,this._createScreenPolygonVertexDisplacement(a,r)),this._configuration,r.camera.eye)}createGLMaterial(e){return new Wa(e)}createBufferWriter(){return new pa(this._layout)}get transparent(){let{drivenOpacity:e,opacity:a,externalColor:r,layerOpacity:o,texture:s,textureId:h,textureAlphaMode:d,colorMixMode:m}=this.parameters,l=r[3];return e||a<1&&m!=="replace"||l<1&&m!=="ignore"||o<1||(s!=null||h!=null)&&d!==1&&d!==2&&m!=="replace"}_createScreenPolygonVertexDisplacement(e,a){let r=this._getMaterialVerticalOffset(e,a);return r==null?null:{applyToVertex:(o,s,h,d)=>(o[0]=s+r[0],o[1]=h+r[1],o[2]=d+r[2],o),applyToAabb:o=>(Tt(o,de(P,bt(o,P),r)),wt(o,de(P,_t(o,P),r)),o)}}_getMaterialVerticalOffset(e,a){if(this.parameters.verticalOffset==null)return null;let r=a.camera;R(Q,e[12],e[13],e[14]);let o=null;switch(a.viewingMode){case 1:o=Ct(xe,Q);break;case 2:o=Mt(xe,Qa)}let s=G(Ka,Q,r.eye),h=$t(s),d=ue(s,s,1/h),m=null;this.parameters.screenSizePerspective&&(m=Ot(o,d));let l=ha(r,h,this.parameters.verticalOffset,m??0,this.parameters.screenSizePerspective,null);return ue(o,o,l),St(Ya,o,a.transform.inverseRotation)}}class Wa extends kt{constructor(e){super({...e,...e.material.parameters})}beginSlot(e){this._material.setParameters({receiveShadows:e.shadowMap.enabled});let a=this._material.parameters;this.updateTexture(a.textureId);let r=e.camera.viewInverseTransposeMatrix;return R(a.origin,r[3],r[7],r[11]),this._material.setParameters(this.textureBindParameters),this.getTechnique(a.treeRendering?J:E,e)}}class ja extends Ba{constructor(){super(...arguments),this.treeRendering=!1,this.useIndexing=!1,this.hasVertexTangents=!1,this.unlit=!1}get hasNormalTexture(){return!this.treeRendering&&!!this.normalTextureId}get hasColorTexture(){return!!this.textureId}get hasMetallicRoughnessTexture(){return!this.treeRendering&&!!this.metallicRoughnessTextureId}get hasOcclusionTexture(){return!this.treeRendering&&!!this.occlusionTextureId}get emissionSource(){return this.emissiveTextureId!=null&&this.emissiveSource===0?3:this.emissiveSource===0?2:1}get hasTextures(){return this.hasColorTexture||this.hasNormalTexture||this.hasMetallicRoughnessTexture||this.emissionSource===3||this.hasOcclusionTexture}}const Ga=x(),qa=x(),Qa=Vt(0,0,1),xe=x(),Q=x(),Ka=x(),Ya=x(),P=x(),Za=Object.freeze(Object.defineProperty({__proto__:null,build:tt},Symbol.toStringTag,{value:"Module"})),Ja=Object.freeze(Object.defineProperty({__proto__:null,build:rt},Symbol.toStringTag,{value:"Module"}));export{Ba as D,Tr as F,yr as O,I as S,Ge as a,za as b,Ze as c,mr as d,Aa as e,c as f,gr as g,wa as h,Ea as j,E as k,_a as l,vr as o,Fa as p,et as r,We as s,H as t,fr as u};
