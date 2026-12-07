import{gN as st,gb as qt,BR as Bt,Ig as Ht,HK as Ut,ed as he,eq as V,nB as Z,en as ae,bk as It,bV as J,bu as j,gX as nt,oV as Ie,bA as Pe,rU as Gt,oX as kt,et as Lt,qt as Wt,f_ as Ge,fT as Nt,q4 as Kt,gg as Qt,n0 as ke,gj as Yt,al as Jt,mU as Xt,ap as I,ar as Zt,aq as ue,ax as $e,g7 as ei,bW as ti,gd as lt,qo as ii,id as ai,p6 as oi,fW as Ee,Ih as ri,oL as we,G$ as si,e2 as Re,hy as ni,_ as ct,aY as li,Hl as Le,h_ as ci,g3 as ui,yr as hi,r2 as di,bx as We,bw as fi,bJ as T,ep as H,bG as ut,bH as K,e9 as pi,eg as L,s2 as gi,eu as mi,ga as vi}from"./index-NEic1L8T.js";import{b0 as bi,n as xi,C as wi,q as yi,E as $i,x as Te,y as Me,d as E,t as q,A as Si,I as ht,$ as _i,M as Ci,a1 as dt,b1 as Ai,aG as Pi,T as ft,aP as pt,aK as Oi,b2 as gt,a6 as mt,a7 as vt,l as zi,f as fe,aN as ji,Q as Di,aF as Fi,a2 as Vi,a3 as Ti,Z as Oe,U as ze,L as Mi,a4 as Ei,R as Ri,aR as qi,e as Bi,aH as Hi,ae as Ui,aQ as Ii,b3 as Ne}from"./VertexColor.glsl-DhlvFW2Y.js";import{a as bt,K as xt,n as Ke}from"./InterleavedLayout-B98WJlXt.js";import{e as Gi,i as wt}from"./doublePrecisionUtils-CBKOW5ms.js";import{p as ki}from"./Octree-yFeeFn0H.js";import{t as Qe,n as D,e as U}from"./vec3f32-CTt429Kd.js";import{g as qe,d as Li}from"./Indices-DVmFCdvD.js";import{t as y}from"./orientedBoundingBox-CGi4EYxW.js";import{e as C,l as W,B as Wi,f as Ni,j as X,i as yt,t as R,u as Ye,s as Ki}from"./getEmissions.glsl-DsyUcZJH.js";import{T as $t,o as Qi,g as St,h as Yi}from"./RenderingContext-DfIuFqUd.js";import{t as _t}from"./NoParameters-B8kJavcx.js";function Ji(t){return Xi.has(t)}const Xi=new Set("position.normal.normalCompressed.uv0.size.rotation.offset.perspectiveDivide.centerOffset.groundDistance.previousDelta.lineParameters.sizeFeatureAttribute.profileRight.profileUp.pathVertexInfo.profileRotation.pathRotationUp.pathMaxStretchDistance.featureAttribute.position.size.sizeFeatureAttribute.profileRight.profileUp.profileRotation.pathRotationUp.pathMaxStretchDistance".split("."));let Je=class{constructor(){this.box=st(),this.sphere=new qt}};function Zi(t,e,i){let a=Bt(e,ta),o=Ht(e,ia);if(Ut(i)){let r=he(ea,i[12],i[13],i[14]);V(G,a,r),V(k,o,r),Z(t,G),Z(t,k);return}if(ae(G,a,i),Z(t,G),!It(a,o)){ae(k,o,i),Z(t,k);for(let r=0;r<3;++r)J(G,a),J(k,o),G[r]=o[r],k[r]=a[r],ae(G,G,i),ae(k,k,i),Z(t,G),Z(t,k)}}const ea=j(),G=j(),k=j(),ta=j(),ia=j();function aa(t,e){return t??=[],t.push(e),t}function oa(t,e){if(t==null)return null;let i=t.filter(a=>a!==e);return i.length===0?null:i}function wo(t,e,i,a,o){pe[0]=t.get(e,0),pe[1]=t.get(e,1),pe[2]=t.get(e,2),Gi(pe,Q,3),i.set(o,0,Q[0]),a.set(o,0,Q[1]),i.set(o,1,Q[2]),a.set(o,1,Q[3]),i.set(o,2,Q[4]),a.set(o,2,Q[5])}const pe=j(),Q=new Float32Array(6);let yo=class{constructor(e={}){this.id=nt(),this.type=0,this._highlightIds=new Set,this._shaderTransformation=null,this._visible=!0,this.castShadow=e.castShadow??!0,this.usesVerticalDistanceToGround=e.usesVerticalDistanceToGround??!1,this.graphicUid=e.graphicUid,this.layerViewUid=e.layerViewUid,e.isElevationSource&&(this.lastValidElevationBB=st()),this._geometries=e.geometries?Array.from(e.geometries):[]}dispose(){this._geometries.length=0}get layer(){return this._layer}set layer(e){bt(this._layer==null||e==null,"Object3D can only be added to a single Layer"),this._layer=e}addGeometry(e){e.visible=this._visible,this._geometries.push(e);for(let i of this._highlightIds)e.addHighlight(i);this._emit("geometriesChanged",{object:this,removed:[],added:[e]}),this._highlightIds.size&&this._emit("highlightChanged",this),this._invalidateBoundingVolume()}removeGeometry(e){let i=this._geometries.splice(e,1)[0];if(i){for(let a of this._highlightIds)i.removeHighlight(a);this._emit("geometriesChanged",{object:this,removed:[i],added:[]}),this._highlightIds.size&&this._emit("highlightChanged",this),this._invalidateBoundingVolume()}}removeAllGeometries(){for(;this._geometries.length>0;)this.removeGeometry(0)}replaceGeometries(e){let i=this._geometries,a=Array.from(e);for(let o of i)for(let r of this._highlightIds)o.removeHighlight(r);for(let o of a){o.visible=this._visible;for(let r of this._highlightIds)o.addHighlight(r)}this._geometries=a,this._invalidateBoundingVolume(),this._emit("geometriesChanged",{object:this,removed:i,added:a}),this._highlightIds.size&&this._emit("highlightChanged",this)}geometryVertexAttributeUpdated(e,i,a=!1){this._emit("attributesChanged",{object:this,geometry:e,attribute:i,sync:a}),Ji(i)&&this._invalidateBoundingVolume()}get visible(){return this._visible}set visible(e){if(this._visible!==e){this._visible=e;for(let i of this._geometries)i.visible=this._visible;this._emit("visibilityChanged",this)}}maskOccludee(){let e=new bi;for(let i of this._geometries)i.occludees=aa(i.occludees,e);return this._emit("occlusionChanged",this),e}removeOcclude(e){for(let i of this._geometries)i.occludees=oa(i.occludees,e);this._emit("occlusionChanged",this)}highlight(e){let i=new xi(e);for(let a of this._geometries)a.addHighlight(i);return this._emit("highlightChanged",this),this._highlightIds.add(i),i}removeHighlight(e){this._highlightIds.delete(e);for(let i of this._geometries)i.removeHighlight(e);this._emit("highlightChanged",this)}removeStateID(e){e.channel===0?this.removeHighlight(e):this.removeOcclude(e)}getCombinedStaticTransformation(e,i){return Ie(i,this.transformation,e.transformation)}getCombinedShaderTransformation(e,i=Pe()){return Ie(i,this.effectiveTransformation,e.transformation)}get boundingVolumeWorldSpace(){return this._bvWorldSpace||(this._bvWorldSpace=new Je,this._validateBoundingVolume(this._bvWorldSpace,0)),this._bvWorldSpace}get boundingVolumeObjectSpace(){return this._bvObjectSpace||(this._bvObjectSpace=new Je,this._validateBoundingVolume(this._bvObjectSpace,1)),this._bvObjectSpace}_validateBoundingVolume(e,i){let a=i===1;for(let o of this._geometries){let r=o.boundingInfo;r&&Zi(e.box,r.box,a?o.transformation:this.getCombinedShaderTransformation(o))}Gt(e.box,e.sphere.center);for(let o of this._geometries){let r=o.boundingInfo;if(r==null)continue;let n=a?o.transformation:this.getCombinedShaderTransformation(o),h=kt(n);ae(Xe,r.sphere.center,n);let d=Lt(Xe,e.sphere.center),s=r.sphere.radius*h;e.sphere.radius=Math.max(e.sphere.radius,d+s)}}_invalidateBoundingVolume(){let e=this._bvWorldSpace?.sphere;this._bvObjectSpace=this._bvWorldSpace=void 0,this.layer&&e&&this.layer.notifyObjectBBChanged(this,e)}_emit(e,i){this.layer?.events.emit(e,i)}get geometries(){return this._geometries}get transformation(){return this._transformation??Wt}set transformation(e){this._transformation=Ge(this._transformation??Pe(),e),this._invalidateBoundingVolume(),this._emit("transformationChanged",this)}get shaderTransformation(){return this._shaderTransformation}set shaderTransformation(e){this._shaderTransformation=e?Ge(this._shaderTransformation??Pe(),e):null,this._invalidateBoundingVolume(),this._emit("shaderTransformationChanged",this)}get effectiveTransformation(){return this.shaderTransformation??this.transformation}get test(){}};const Xe=j(),ra=["layerObjectAdded","layerObjectRemoved","layerObjectsAdded","layerObjectsRemoved","transformationChanged","shaderTransformationChanged","visibilityChanged","occlusionChanged","highlightChanged","geometriesChanged","attributesChanged"];let So=class{constructor(e,i,a=""){this.stage=e,this.apiLayerViewUid=a,this.id=nt(),this.events=new Nt,this.visible=!0,this.sliceable=!1,this._objectsAdded=[],this._handles=new Kt,this._objects=new Map,this._pickable=!0,this.visible=i?.visible??!0,this._pickable=i?.pickable??!0,this.updatePolicy=i?.updatePolicy??0,e.addLayer(this);for(let o of ra)this._handles.add(this.events.on(o,r=>e.handleEvent(o,r)))}destroy(){this._handles.size&&(this._handles.destroy(),this.stage.removeLayer(this),this.invalidateSpatialQueryAccelerator())}get objects(){return this._objects}getObject(e){return Qt(this._objects.get(e))}set pickable(e){this._pickable=e}get pickable(){return this._pickable&&this.visible}add(e){this._objects.set(e.id,e),e.layer=this,this.events.emit("layerObjectAdded",e),this._octree!=null&&this._objectsAdded.push(e)}remove(e){this._objects.delete(e.id)&&(this.events.emit("layerObjectRemoved",e),e.layer=null,this._octree!=null&&(ke(this._objectsAdded,e)||this._octree.remove([e])))}addMany(e){for(let i of e)this._objects.set(i.id,i),i.layer=this;this.events.emit("layerObjectsAdded",e),this._octree!=null&&this._objectsAdded.push(...e)}removeMany(e){let i=[];for(let a of e)this._objects.delete(a.id)&&i.push(a);if(i.length!==0&&(this.events.emit("layerObjectsRemoved",i),i.forEach(a=>a.layer=null),this._octree!=null)){for(let a=0;a<i.length;)ke(this._objectsAdded,i[a])?(i[a]=i[i.length-1],--i.length):++a;this._octree.remove(i)}}commit(){this.stage.commitLayer(this)}sync(){this.updatePolicy!==1&&this.stage.syncLayer(this.id)}notifyObjectBBChanged(e,i){this._octree!=null&&!this._objectsAdded.includes(e)&&this._octree.update(e,i)}getSpatialQueryAccelerator(){return this._octree==null&&this._objects.size>50?(this._octree=new ki(e=>e.boundingVolumeWorldSpace.sphere),this._octree.add(this._objects.values())):this._octree!=null&&this._objectsAdded.length>0&&(this._octree.add(this._objectsAdded),this._objectsAdded.length=0),this._octree}invalidateSpatialQueryAccelerator(){this._octree=Yt(this._octree),this._objectsAdded.length=0}get test(){}};var le;let ce=class extends Jt{static{le=this}constructor(e){super(e),this.type="foggy",this.fogStrength=.5}clone(){return new le({fogStrength:this.fogStrength})}get scattering(){return Xt(le.minScattering,le.maxScattering,this.fogStrength**3)}static{this.minScattering=3e-5}static{this.maxScattering=.005}};I([Zt({foggy:"foggy"}),ue({json:{write:{isRequired:!0}}})],ce.prototype,"type",void 0),I([ue({type:Number,nonNullable:!0,range:{min:0,max:1},json:{write:!0}})],ce.prototype,"fogStrength",void 0),ce=le=I([$e("esri.views.3d.environment.FoggyWeather")],ce);const sa=ce;function na(t){t.code.add(C`vec2 sphereIntersect(vec3 start, vec3 dir, float distance) {
float a = dot(dir, dir);
float b = 2.0 * dot(dir, start);
float d = (b * b) - 4.0 * a * distance;
if (d < 0.0) {
return vec2(1e5, -1e5);
}
return vec2((-b - sqrt(d)) / (2.0 * a), (-b + sqrt(d)) / (2.0 * a));
}`)}let la=class extends _t{constructor(){super(...arguments),this.atmosphereC=1}};function ca(t){t.include(na),t.uniforms.add(new W("atmosphereC",e=>e.atmosphereC),new wi("cameraPosition",e=>e.camera.eye)).constants.add("skyFalloffHeuristic","float",.11).code.add(C`float getDistanceFalloff(float dist, vec3 rayDir, float weight) {
if(dist == -1.0){
dist = skyFalloffHeuristic * sphereIntersect(cameraPosition, rayDir, atmosphereC).y;
}
return (1.0 - exp(-dist * weight));
}`)}let Po=class extends la{constructor(){super(...arguments),this.mipmapLevels=1,this.boost=1,this.scattering=1e-4}},Ct=class extends Wi{constructor(){super(...arguments),this.hasFog=!1}};I([yt()],Ct.prototype,"hasFog",void 0);function jo(t,e){t.include(Ni,e),t.include(ca),t.include(yi),t.include($i),t.uniforms.add(new X("emissionTexture",({emission:i})=>i?.attachment),new Te("depthTexture",({mainDepth:i})=>i),new W("scattering",({scattering:i})=>i),new W("boost",({boost:i})=>1+i*.5),new W("levels",({mipmapLevels:i},{camera:a})=>i+1+Math.log2(a.pixelScale)),new Me("pixelRatioCorrection",({camera:i})=>Math.log2(i.pixelScale)),new X("mipmapTexture",({mipmapTexture:i})=>i?.getTexture())).constants.add("maxScattering","float",sa.maxScattering).constants.add("maxDispersion","float",e.hasFog?1:.1).code.add(C`vec3 readEmission(float level) {
level *= levels;
level = max(0.0, level - pixelRatioCorrection);
return level < 1.0 ?
texture(emissionTexture, uv).rgb * floatBlendInputScale * (1.0 - level) +
textureLod(mipmapTexture, uv, 0.0).rgb * level * 0.5 :
textureLod(mipmapTexture, uv, level - 1.0).rgb / pow(2.0, level);
}
float gauss(float x, float sigmaSq) {
float expon = -(pow(x, 2.0) / (2.0 * sigmaSq));
return exp(expon) / sqrt(6.283185307179586 * sigmaSq);
}
vec3 applyEmissiveGlow() {
float mainDepth = -1.0;
float depthSample = depthFromTexture(depthTexture, uv);
if(depthSample < 1.0 && depthSample > 0.0){
vec3 cameraSpaceRay = normalize(eyeDir);
cameraSpaceRay /= cameraSpaceRay.z;
cameraSpaceRay *= linearizeDepth(depthSample);
mainDepth = max(0.0, length(cameraSpaceRay));
}
vec3 rayDir = normalize(worldRay);
float dispersionPerPixel = getDistanceFalloff(mainDepth, rayDir, scattering * 0.5);
float mainPoint = pow(dispersionPerPixel, 4.0) * maxDispersion;
vec3 emission = vec3(0.0);
float weights = 0.0;
float baseSigmaSq = 0.003 + 0.03 * (boost - 1.0);
float sigmaSq = baseSigmaSq + 0.1 * scattering / maxScattering;
float minPoint = mainPoint - 0.5;
float fullPoint = (minPoint + mainPoint) * 0.5;
for(float level = 0.0; level < levels; ++level) {
float point = level / levels;
float dist = point - mainPoint;
float weight = gauss(dist, sigmaSq) * smoothstep(minPoint, fullPoint, point);
if(weight > 0.0) {
emission += readEmission(point) * weight;
weights += weight;
}
}
return emission * boost / weights;
}`)}let At=class extends Ct{constructor(){super(...arguments),this.hasEmissive=!1}};I([yt()],At.prototype,"hasEmissive",void 0);function Pt(t,e,i){t.push(["olidColor",new y(e,i,4,!0)])}function ua(t,e=!1){return t<=ei?e?Array(t).fill(0):Array(t):new Float16Array(t)}function ha(t,e,i){let a=t.isGeographic&&e,{metersPerUnit:o}=t,r=0;return a?(o=1,r=ti(i)):t.isGeographic?o=lt(t).metersPerDegree:t.isWebMercator&&(r=ii(i)),o*Math.max(.2,Math.cos(r))}const F={dash:[4,3],dot:[1,3],"long-dash":[8,3],"short-dash":[4,1],"short-dot":[1,1]},da={dash:F.dash,"dash-dot":[...F.dash,...F.dot],dot:F.dot,"long-dash":F["long-dash"],"long-dash-dot":[...F["long-dash"],...F.dot],"long-dash-dot-dot":[...F["long-dash"],...F.dot,...F.dot],none:null,"short-dash":F["short-dash"],"short-dash-dot":[...F["short-dash"],...F["short-dot"]],"short-dash-dot-dot":[...F["short-dash"],...F["short-dot"],...F["short-dot"]],"short-dot":F["short-dot"],solid:null};let fa=class{constructor(e,i,a){this.image=e,this.width=i,this.length=a,this.uuid=ai()}};function pa(t){return t!=null&&"image"in t}function Ot(t,e){return t==null?t:{pattern:t.slice(),pixelRatio:e}}function Vo(t){return{pattern:[t,t],pixelRatio:2}}function To(t){switch(t?.type){case"style":return ga(t.style);case"template":return ma(t.normalizedDashTemplate);case"image":return new fa(t.image,t.width,t.length);case void 0:case null:return null}return null}function ga(t){return t==null?null:Ot(da[t],8)}function ma({dashTemplate:t,hidesLine:e}){return Ot(e||t.length===0?null:t,8)}function Mo(t){switch(t?.type){case"style":return t.style==="none";case"template":return t.normalizedDashTemplate.hidesLine;case"image":case void 0:case null:return!1}return!1}function Eo(t,e,i=null){let a=[],o=e.mapPositions,r=va(e,a),n=r.data,h=r.indices.length,d=qe(h);return ba(e,a,d),ya(e,a,d),xa(e,a,d),wa(e,a,r.indices,d),$a(e,a,r.indices,d),Sa(e,a),_a(e,a,r.indices,d),Ca(t,e,a,n),i!=null&&Pt(a,i,d),new E(t,a,o)}function va(t,e){let{attributeData:{position:i},removeDuplicateStartEnd:a}=t,o=i.length/3,r=o>2&&Aa(i)&&a,n=o-+!!r,h=Array(2*(n-1)),d=r?i.slice(0,-3):i,s=0;for(let p=0;p<n-1;p++)h[s++]=p,h[s++]=p+1;let u=new y(d,h,3,r);return e.push(["position",u]),u}function ba(t,e,i){if(t.attributeData.colorFeature!=null)return;let a=t.attributeData.color;e.push(["color",new y(a??oi,i,4)])}function xa(t,e,i){t.attributeData.normal&&e.push(["normal",new y(t.attributeData.normal,i,3)])}function wa(t,e,i,a){let o=t.attributeData.colorFeature;o!=null&&(typeof o=="number"?e.push(["colorFeatureAttribute",new y([o],a,1,!0)]):e.push(["colorFeatureAttribute",new y(o,i,1,!0)]))}function ya(t,e,i){t.attributeData.sizeFeature??e.push(["size",new y([t.attributeData.size??1],i,1,!0)])}function $a(t,e,i,a){let o=t.attributeData.sizeFeature;o!=null&&(typeof o=="number"?e.push(["sizeFeatureAttribute",new y([o],a,1,!0)]):e.push(["sizeFeatureAttribute",new y(o,i,1,!0)]))}function Sa(t,e){let{attributeData:{position:i,timeStamps:a}}=t;if(!a)return;let o=i.length/3,r=Array(2*(o-1)),n=0;for(let h=0;h<o-1;h++)r[n++]=h,r[n++]=h+1;e.push(["timeStamps",new y(a,r,zt,!0)])}function _a(t,e,i,a){let o=t.attributeData.opacityFeature;o!=null&&(typeof o=="number"?e.push(["opacityFeatureAttribute",new y([o],a,1,!0)]):e.push(["opacityFeatureAttribute",new y(o,i,1,!0)]))}function Ca(t,{overlayInfo:e},i,a){let o=t.parameters;if(e==null||!Pa(o)||o.stipplePattern==null)return;let{renderCoordsHelper:r,spatialReference:n}=e,h=n.isGeographic&&r.viewingMode===1,d=o.worldSized||pa(o.stipplePattern);if(!d&&!h)return;let s=a;if(h){let g=Ee(a.length),l=lt(n);for(let A=0;A<g.length;A+=3)ri(a,A,g,A,l);s=g}let u=a.length/3,p=q(u+1),b=r.viewingMode===1,w=Oa,x=za,m=0,f=0,v=0;we(w,s[f++],s[f++]),f++,p[0]=0;for(let g=1;g<u+1;++g){g===u&&(f=0);let l=f;we(x,s[f++],s[f++]),f++;let A=(a[v+1]+a[l+1])/2,c=d?ha(n,b,A):1;m+=si(w,x)*c,p[g]=m,[w,x]=[x,w],v=l}i.push(["distanceToStart",new y(p,i[0][1].indices,1,!0)])}function Aa(t){let e=t.length;return t[0]===t[e-3]&&t[1]===t[e-2]&&t[2]===t[e-1]}function Pa(t){return"stipplePattern"in t}const Oa=Re(),za=Re(),zt=4;function ja(t,e,i,a,o){if(t==null||t.length===0)return[];let r=[];return t.forEach((n,h)=>{let d=n.length,s=Ee(d*3);n.forEach((p,b)=>{s[b*3]=p[0],s[b*3+1]=p[1],s[b*3+2]=p[2]});let u={attributeData:{position:s,normal:e,colorFeature:i?.[h],opacityFeature:a?.[h],sizeFeature:o?.[h]},removeDuplicateStartEnd:!1};r.push(u)}),r}function Ro(t,e,i,a,o,r){if(t==null||t.length===0)return[];let n=ja(t,e,a,o,r);return t.forEach((h,d)=>{let s=i?.[d],u=s==null?void 0:jt(s.timeStamps,s.stage);n[d].attributeData.timeStamps=u}),n}function jt(t,e){let i=ua(t.length*4),a=t[0],o=t[t.length-1];for(let r=0;r<t.length;r++)i[r*4]=t[r],i[r*4+1]=a,i[r*4+2]=o,i[r*4+3]=e+.5;return i}function Ze(t,e){let i=t[e],a=t[e+1],o=t[e+2];return Math.sqrt(i*i+a*a+o*o)}function Da(t,e){let i=t[e],a=t[e+1],o=t[e+2],r=1/Math.sqrt(i*i+a*a+o*o);t[e]*=r,t[e+1]*=r,t[e+2]*=r}function et(t,e,i){t[e]*=i,t[e+1]*=i,t[e+2]*=i}function Fa(t,e,i,a,o,r=e){o||=t,o[r]=t[e]+i[a],o[r+1]=t[e+1]+i[a+1],o[r+2]=t[e+2]+i[a+2]}function Va(t){t.uniforms.add(new Si("alignPixelEnabled",e=>e.alignPixelEnabled)),t.code.add(C`vec4 alignToPixelCenter(vec4 clipCoord, vec2 widthHeight) {
if (!alignPixelEnabled)
return clipCoord;
vec2 xy = vec2(0.500123) + 0.5 * clipCoord.xy / clipCoord.w;
vec2 pixelSz = vec2(1.0) / widthHeight;
vec2 ij = (floor(xy * widthHeight) + vec2(0.5)) * pixelSz;
vec2 result = (ij * 2.0 - vec2(1.0)) * clipCoord.w;
return vec4(result, clipCoord.zw);
}`),t.code.add(C`vec4 alignToPixelOrigin(vec4 clipCoord, vec2 widthHeight) {
if (!alignPixelEnabled)
return clipCoord;
vec2 xy = vec2(0.5) + 0.5 * clipCoord.xy / clipCoord.w;
vec2 pixelSz = vec2(1.0) / widthHeight;
vec2 ij = floor((xy + 0.5 * pixelSz) * widthHeight) * pixelSz;
vec2 result = (ij * 2.0 - vec2(1.0)) * clipCoord.w;
return vec4(result, clipCoord.zw);
}`)}const Ta=.5;function Ma(t,e){let i=t.vertex;t.include(ht),t.attributes.add("position","vec3"),t.vertex.inputs.add("position",()=>"position"),t.attributes.add("normal","vec3"),e.hasVertexCenterOffset?t.attributes.add("centerOffset","vec3"):i.constants.add("centerOffset","vec3",[0,0,0]),t.attributes.add("groundDistance","float"),_i(i,e),Ci(i,e),i.uniforms.add(dt,new W("polygonOffset",a=>a.shaderPolygonOffset),new Me("aboveGround",a=>a.camera.aboveGround?1:-1)),e.hasVerticalOffset&&Ai(i),i.code.add(C`struct ProjectHUDAux {
vec3 posModel;
vec3 posView;
vec3 vnormal;
float distanceToCamera;
float absCosAngle;
};`),i.code.add(C`float applyHUDViewDependentPolygonOffset(float pointGroundDistance, float absCosAngle, inout vec3 posView) {
float pointGroundSign = sign(pointGroundDistance);
if (pointGroundSign == 0.0) {
pointGroundSign = aboveGround;
}
float groundRelative = aboveGround * pointGroundSign;
if (polygonOffset > .0) {
float cosAlpha = clamp(absCosAngle, 0.01, 1.0);
float tanAlpha = sqrt(1.0 - cosAlpha * cosAlpha) / cosAlpha;
float factor = (1.0 - tanAlpha / viewport[2]);
if (groundRelative > 0.0) {
posView *= factor;
}
else {
posView /= factor;
}
}
return groundRelative;
}`),(!e.draped||e.hasVerticalOffset)&&i.uniforms.add(Pi),e.draped||(i.uniforms.add(new Me("hudPixelSizePerDistance",a=>Math.tan(a.camera.fovY/2)/(a.camera.fullViewport[2]/2))),i.code.add(C`
      void applyHUDVerticalGroundOffset(vec3 normalModel, inout vec3 posModel, inout vec3 posView) {
        float distanceToCamera = length(posView);

        // Compute offset in world units for a half pixel shift
        float pixelOffset = distanceToCamera * hudPixelSizePerDistance * ${C.float(Ta)};

        // Apply offset along normal in the direction away from the ground surface
        vec3 modelOffset = normalModel * aboveGround * pixelOffset;

        // Apply the same offset also on the view space position
        vec3 viewOffset = (viewNormal * vec4(modelOffset, 1.0)).xyz;

        posModel += modelOffset;
        posView += viewOffset;
      }
    `)),e.screenCenterOffsetUnitsEnabled&&ft(i),e.hasScreenSizePerspective&&pt(i),i.code.add(C`
    vec4 projectPositionHUD(out ProjectHUDAux aux) {
      float pointGroundDistance = groundDistance;
      aux.posModel = position;
      aux.posView = (view * vec4(aux.posModel, 1.0)).xyz;
      aux.vnormal = normal;
      ${e.draped?"":"applyHUDVerticalGroundOffset(aux.vnormal, aux.posModel, aux.posView);"}

      // Screen sized offset in world space, used for example for line callouts
      // Note: keep this implementation in sync with the CPU implementation, see
      //   - MaterialUtil.verticalOffsetAtDistance
      //   - HUDMaterial.applyVerticalOffsetTransformation

      aux.distanceToCamera = length(aux.posView);

      vec3 viewDirObjSpace = normalize(cameraPosition - aux.posModel);
      float cosAngle = dot(aux.vnormal, viewDirObjSpace);

      aux.absCosAngle = abs(cosAngle);

      ${e.hasScreenSizePerspective&&(e.hasVerticalOffset||e.screenCenterOffsetUnitsEnabled)?"vec3 perspectiveFactor = screenSizePerspectiveScaleFactor(aux.absCosAngle, aux.distanceToCamera, screenSizePerspectiveAlignment);":""}

      ${e.hasVerticalOffset?e.hasScreenSizePerspective?"float verticalOffsetScreenHeight = applyScreenSizePerspectiveScaleFactorFloat(verticalOffset.x, perspectiveFactor);":"float verticalOffsetScreenHeight = verticalOffset.x;":""}

      ${e.hasVerticalOffset?C`
            float worldOffset = clamp(verticalOffsetScreenHeight * verticalOffset.y * aux.distanceToCamera, verticalOffset.z, verticalOffset.w);
            vec3 modelOffset = aux.vnormal * worldOffset;
            aux.posModel += modelOffset;
            vec3 viewOffset = (viewNormal * vec4(modelOffset, 1.0)).xyz;
            aux.posView += viewOffset;
            // Since we elevate the object, we need to take that into account
            // in the distance to ground
            pointGroundDistance += worldOffset;`:""}

      float groundRelative = applyHUDViewDependentPolygonOffset(pointGroundDistance, aux.absCosAngle, aux.posView);

      ${e.screenCenterOffsetUnitsEnabled?"":C`
            // Apply x/y in view space, but z in screen space (i.e. along posView direction)
            aux.posView += vec3(centerOffset.x, centerOffset.y, 0.0);

            // Same material all have same z != 0.0 condition so should not lead to
            // branch fragmentation and will save a normalization if it's not needed
            if (centerOffset.z != 0.0) {
              aux.posView -= normalize(aux.posView) * centerOffset.z;
            }
          `}

      vec4 posProj = proj * vec4(aux.posView, 1.0);

      ${e.screenCenterOffsetUnitsEnabled?e.hasScreenSizePerspective?"float centerOffsetY = applyScreenSizePerspectiveScaleFactorFloat(centerOffset.y, perspectiveFactor);":"float centerOffsetY = centerOffset.y;":""}

      ${e.screenCenterOffsetUnitsEnabled?"posProj.xy += vec2(centerOffset.x, centerOffsetY) * pixelRatio * 2.0 / viewport.zw * posProj.w;":""}

      // constant part of polygon offset emulation
      posProj.z -= groundRelative * polygonOffset * posProj.w;
      return posProj;
    }
  `)}const Ea=C`vec4(0.0, 0.0, 2.0, 1.0)`;let Be=class extends _t{constructor(){super(...arguments),this.effect=0,this.fadeFactor=ni(1)}};function Dt(t){let e=new wt;return e.include(Oi),e.outputs.add("fragColor","vec4",0),e.fragment.uniforms.add(new X("colorTexture",i=>i.color),new X("emissionTexture",i=>i.emission),new X("focusArea",i=>i.focusArea),new gt("focusAreaEffectMode",i=>i.effect),new W("fadeFactor",i=>i.fadeFactor.value)).constants.add("EffectBright","int",0).code.add("float getLuminance(in vec4 color) { return color.r * 0.25 + color.g * 0.5 + color.b * 0.25; }").main.add(`
      float mask = texture(focusArea, uv).r;
      
      if (focusAreaEffectMode == EffectBright) {
        vec4 color = texture(colorTexture, uv);
        float luminance = getLuminance(color);
        fragColor = mask > 0.0 ? color : mix(color, vec4(0.55 * luminance + 0.45), fadeFactor);
      } else {
        if(mask > 0.0) discard;
        fragColor = vec4(vec3(0.0), fadeFactor * 0.67);
      }
  `),t.hasEmissive&&(e.outputs.add("fragEmission","vec4",1),e.fragment.main.add(C`if (focusAreaEffectMode == EffectBright) {
vec4 color = texture(emissionTexture, uv);
float luminance = getLuminance(color);
fragEmission = mask > 0.0 ? color : mix(color, vec4(0.67 * luminance), fadeFactor);
} else
fragEmission = vec4(vec3(0.0), fadeFactor * 0.9);`)),e}const Ra=Object.freeze(Object.defineProperty({__proto__:null,FocusAreaPassParameters:Be,build:Dt},Symbol.toStringTag,{value:"Module"}));let ye=class extends mt{constructor(){super(...arguments),this.shader=new vt(Ra,()=>ct(()=>Promise.resolve().then(()=>ro),void 0,import.meta.url)),this.ignoreUnused=!0}initializePipeline(){return $t({colorWrite:St,blending:Qi})}};ye=I([$e("esri.views.3d.webgl-engine.effects.focusArea.FocusAreaTechnique")],ye);let ne=class extends zi{constructor(t){super({...t,view:t.focusAreasView.view}),this.consumes={required:[fe.FOCUSAREA,fe.FOCUSAREA_MASK]},this.produces=fe.FOCUSAREA,this._fadeDirection=0,this._configuration=new At,this._passParameters=new Be}fadeOut(t){this.removeAllHandles(),this._startTime=null,this._fadeDirection=1,this.addHandles(li(()=>this._passParameters.fadeFactor.value,e=>{e===0&&(this.removeAllHandles(),t())})),this.requestRender(2)}precompile(){this._configuration.hasEmissive=this.bindParameters.emissions!==0,this.techniques.precompile(ye,this._configuration)}render(t){let e=this.bindParameters;this._startTime??=this.view.stage?.renderer.renderContext.time;let i=this.view.qualitySettings.fadeDuration,a=i>0?Math.min(i,this.view.stage?.renderer.renderContext.time-this._startTime)/i:1,o=this.renderingContext,r=this.techniques.get(ye,this._configuration),n=this.input,h=t.find(({name:w})=>w===fe.FOCUSAREA_MASK),d=this.focusAreasView.style==="bright";this._passParameters.color=this._passParameters.emission=o.emptyTexture,this._passParameters.focusArea=h.getTexture(),this._passParameters.effect=Ft[this.focusAreasView.style],this._passParameters.fadeFactor.value=this._fadeDirection===0?a:1-a;let s=e.camera,u=s.fullViewport[2],p=s.fullViewport[3],b=d?this.fboCache.acquire(u,p,this.produces):n;if(d){if(this._passParameters.color=n.getTexture(),this._configuration.hasEmissive){this._passParameters.emission=n.getTexture(Le);let w=this._passParameters.emission?.descriptor.internalFormat===ci.RGBA16F?8:5;b.acquireColor(Le,w,"emissive")}b.moveAttachments(n),o.bindFramebuffer(b.fbo),o.setClearColor(0,0,0,0),o.clear(16384)}else o.bindFramebuffer(b.fbo);return o.bindTechnique(r,e,this._passParameters),o.screen.draw(),a<1&&this.requestRender(2),b}};I([ue()],ne.prototype,"consumes",void 0),I([ue()],ne.prototype,"produces",void 0),I([ue({constructOnly:!0})],ne.prototype,"focusAreasView",void 0),ne=I([$e("esri.views.3d.webgl-engine.effects.focusArea.FocusArea")],ne);const Ft={bright:0,dark:1},qa=t=>t?Ft[t]:0;function Vt(t){let e=new wt;e.include(Ma,t),e.vertex.include(ji,t);let{output:i,hasOcclusionTexture:a,signedDistanceFieldEnabled:o,pixelSnappingEnabled:r,hasEmission:n,hasScreenSizePerspective:h,debugDrawLabelBorder:d,hasVVSize:s,hasVVColor:u,hasRotation:p,occludedFragmentFade:b,sampleSignedDistanceFieldTexelCenter:w,hasVertexColor:x,hasVertexSize:m,hasVertexRotation:f,hasVertexUVi:v}=t;e.include(ht),e.include(Di,t),e.include(Fi,t),e.include(Vi,t);let{vertex:g,fragment:l}=e;l.include(Ti),l.code.add(C`
    vec4 applyFocusAreaStyle(vec4 color, int style) {
      const float factor = 0.46;
      const float factorBright = 0.32;

      if (style == ${C.int(0)}) {
        float luma = (color.r + color.g + color.b) / 3.0;
        float bright = luma * (1.0 - 0.6 * factorBright) + 0.6 * factorBright * color.a;
        float brightScaled = bright * factorBright;
        return vec4(brightScaled, brightScaled, brightScaled, color.a * factorBright);
      }

      float darkScaled = factor * factor;
      return vec4(color.rgb * darkScaled, color.a * factor);
    }
  `),e.varyings.add("vcolor","vec4"),e.varyings.add("vtc","vec2"),e.varyings.add("vsize","vec2");let A=i===10;g.uniforms.add(dt,new Oe("screenOffset",($,B)=>we(ge,$.screenOffset[0]*2*B.camera.pixelRatio,$.screenOffset[1]*2*B.camera.pixelRatio)),new Oe("anchorPosition",$=>He($)),new ze("materialColor",({color:$})=>$),new W("materialRotation",$=>$.rotation),new Oe("materialSize",$=>$.size),new X("tex",$=>$.texture)),ft(g),o&&(g.uniforms.add(new ze("outlineColor",$=>$.outlineColor)),l.uniforms.add(new ze("outlineColor",$=>tt($)?$.outlineColor:hi),new W("outlineSize",$=>tt($)?$.outlineSize:0))),r&&g.include(Va),h&&(Mi(g),pt(g)),d&&e.varyings.add("debugBorderCoords","vec4"),e.attributes.add("uv0","vec2"),v&&e.attributes.add("uvi","vec4"),x&&e.attributes.add("color","vec4"),m&&e.attributes.add("size","vec2"),f&&e.attributes.add("rotation","float"),(s||u)&&e.attributes.add("featureAttribute","vec4"),g.main.add(C`
    ProjectHUDAux projectAux;
    vec4 posProj = projectPositionHUD(projectAux);
    forwardObjectAndLayerIdColor();

    if (rejectBySlice(projectAux.posModel)) {
      gl_Position = ${Ea};
      return;
    }

    vec2 vertexSize = materialSize${R(m," * size")};
    vec2 inputSize;
    ${R(h,C`
        inputSize = screenSizePerspectiveScaleVec2(vertexSize, projectAux.absCosAngle, projectAux.distanceToCamera, screenSizePerspective);
        vec2 screenOffsetScaled = screenSizePerspectiveScaleVec2(screenOffset, projectAux.absCosAngle, projectAux.distanceToCamera, screenSizePerspectiveAlignment);`,C`
        inputSize = vertexSize;
        vec2 screenOffsetScaled = screenOffset;`)}
    ${R(s,C`inputSize *= vvScale(featureAttribute).xx;`)}

    vec2 combinedSize = inputSize * pixelRatio;
    vec4 quadOffset = vec4(0.0);
  `);let c=C`
  ${R(v,C`
    vec2 texSize = vec2(textureSize(tex, 0));
    vec2 uv = mix(uvi.xy, uvi.zw, bvec2(uv0)) / texSize;
    `,C`
    vec2 uv = mix(vec2(0.), vec2(1.), bvec2(uv0));
    `)}

    quadOffset.xy = (uv0 - anchorPosition) * 2.0 * combinedSize;

    ${R(p,C`
        float angle = radians(materialRotation${R(f," + rotation")});
        float cosAngle = cos(angle);
        float sinAngle = sin(angle);
        mat2 rotate = mat2(cosAngle, -sinAngle, sinAngle,  cosAngle);

        quadOffset.xy = rotate * quadOffset.xy;
      `)}

    quadOffset.xy = (quadOffset.xy + screenOffsetScaled) / viewport.zw * posProj.w;
  `,P=r?o?C`posProj = alignToPixelOrigin(posProj, viewport.zw) + quadOffset;`:C`posProj += quadOffset;
if (inputSize.x == vertexSize.x) {
posProj = alignToPixelOrigin(posProj, viewport.zw);
}`:C`posProj += quadOffset;`;g.include(Ei),g.main.add(C`
    ${c}
    ${u?"vcolor = interpolateVVColor(featureAttribute.y) * materialColor;":x?"vcolor = color * materialColor;":"vcolor = materialColor;"}

    ${R(i===11,C`vcolor.a = 1.0;`)}

    bool alphaDiscard = vcolor.a < alphaCutoff;
    ${R(o,"alphaDiscard = alphaDiscard && outlineColor.a < alphaCutoff;")}
    if (alphaDiscard) {
      // "early discard" if both symbol color (= fill) and outline color (if applicable) are transparent
      gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
      return;
    } else {
      ${P}
      gl_Position = posProj;
    }

    vtc = uv;

    ${R(d,C`debugBorderCoords = vec4(uv0, 1.5 / combinedSize);`)}
    vsize = inputSize;
  `);let O=Ye(i)&&t.hasFocusAreaStyle&&!t.draped;switch(l.uniforms.add(new X("tex",$=>$.texture)),O&&l.uniforms.add(new gt("focusAreaStyle",$=>qa($.focusAreaStyle))),b&&!A&&(l.include(Ri),l.uniforms.add(new Te("depthMap",$=>$.mainDepth),new W("occludedOpacity",$=>$.occludedFragmentOpacity?.value??1))),a&&l.uniforms.add(new Te("texOcclusion",$=>$.hudOcclusion?.attachment)),d?l.main.add(`
        float isBorder = float(any(lessThan(debugBorderCoords.xy, debugBorderCoords.zw)) || any(greaterThan(debugBorderCoords.xy, 1.0 - debugBorderCoords.zw)));
        // don't discard fragments on debug border
        float textureAlphaCutoff = isBorder > 0.0 ? 0.0 : alphaCutoff;
      `):l.main.add("float textureAlphaCutoff = alphaCutoff;"),l.main.add("vec2 samplePos = vtc;"),w&&l.main.add(C`float txSize = float(textureSize(tex, 0).x);
float texelSize = 1.0 / txSize;
vec2 scaleFactor = (vsize - txSize) * texelSize;
samplePos += (vec2(1.0, -1.0) * texelSize) * scaleFactor;`),o?l.main.add(C`
      vec4 fillPixelColor = vcolor;

      // Get distance in output units (i.e. pixels)

      float sdf = texture(tex, samplePos).r;
      float pixelDistance = sdf * vsize.x;

      // Create smooth transition from the icon into its outline
      float fillAlphaFactor = clamp(0.5 - pixelDistance, 0.0, 1.0);
      fillPixelColor.a *= fillAlphaFactor;

      if (outlineSize > 0.25) {
        vec4 outlinePixelColor = outlineColor;
        float clampedOutlineSize = min(outlineSize, 0.5*vsize.x);

        // Create smooth transition around outline
        float outlineAlphaFactor = clamp(0.5 - (abs(pixelDistance) - 0.5*clampedOutlineSize), 0.0, 1.0);
        outlinePixelColor.a *= outlineAlphaFactor;

        if (
          outlineAlphaFactor + fillAlphaFactor < textureAlphaCutoff ||
          fillPixelColor.a + outlinePixelColor.a < alphaCutoff
        ) {
          discard;
        }

        // perform un-premultiplied over operator (see https://en.wikipedia.org/wiki/Alpha_compositing#Description)
        float compositeAlpha = outlinePixelColor.a + fillPixelColor.a * (1.0 - outlinePixelColor.a);
        vec3 compositeColor = vec3(outlinePixelColor) * outlinePixelColor.a +
                              vec3(fillPixelColor) * fillPixelColor.a * (1.0 - outlinePixelColor.a);

        ${R(!A,C`fragColor = vec4(compositeColor, compositeAlpha);`)}
      } else {
        if (fillAlphaFactor < textureAlphaCutoff) {
          discard;
        }

        ${R(!A,C`fragColor = premultiplyAlpha(fillPixelColor);`)}
      }

      // visualize SDF:
      // fragColor = vec4(clamp(-pixelDistance/vsize.x*2.0, 0.0, 1.0), clamp(pixelDistance/vsize.x*2.0, 0.0, 1.0), 0.0, 1.0);
      `):l.main.add(C`
        vec4 texColor = texture(tex, samplePos, -0.5);
        if (texColor.a < textureAlphaCutoff) {
          discard;
        }
        ${R(!A,C`fragColor = texColor * premultiplyAlpha(vcolor);`)}
      `),b&&!A&&l.main.add(C`
        float zSample = -linearizeDepth(texelFetch(depthMap, ivec2(gl_FragCoord.xy), 0).x);
        float zFragment = -linearizeDepth(gl_FragCoord.z);
        if (zSample < ${C.float(1-Ha)} * zFragment) {
          fragColor *= occludedOpacity;
        }
      `),a&&l.main.add("fragColor *= texelFetch(texOcclusion, ivec2(gl_FragCoord.xy), 0).r;"),!A&&d&&l.main.add("fragColor = mix(fragColor, vec4(1.0, 0.0, 1.0, 1.0), isBorder * 0.5);"),i===2&&l.main.add(C`if (fragColor.a < alphaCutoff) {
discard;
}`),O&&l.main.add(C`fragColor = applyFocusAreaStyle(fragColor, focusAreaStyle);`),Ye(i)&&n&&l.main.add("fragEmission = vec4(0.0);"),i){case 1:l.main.add(`
        fragColor = vec4(fragColor.rgb * floatBlendOutputScale, fragColor.a);
        fragAlpha = fragColor.a * floatBlendOutputScale;
      `);break;case 2:l.main.add("fragColor.rgb /= fragColor.a;");break;case 11:l.main.add("outputObjectAndLayerIdColor();");break;case 10:e.include(qi,t),l.main.add("outputHighlight(false);")}return e}function tt(t){return t.outlineColor[3]>0&&t.outlineSize>0}function He(t){return t.textureIsSignedDistanceField?Ba(t.anchorPosition,t.distanceFieldBoundingBox,ge):ui(ge,t.anchorPosition),ge}const ge=Re();function Ba(t,e,i){we(i,t[0]*(e[2]-e[0])+e[0],t[1]*(e[3]-e[1])+e[1])}const Ha=.08,Ua=Object.freeze(Object.defineProperty({__proto__:null,anchorPosition:He,build:Vt},Symbol.toStringTag,{value:"Module"}));let it=class extends mt{constructor(t,e){super(t,e,Ke(Ia).concat(Ke(Ga(e)))),this.shader=new vt(Ua,()=>ct(()=>Promise.resolve().then(()=>so),void 0,import.meta.url)),this.ignoreUnused=!0,this.primitiveType=di.TRIANGLE_STRIP}initializePipeline(t){let{draped:e,output:i,depthTestEnabled:a}=t,o=Ki(i),r=a&&!e&&!o&&i!==10;return $t({blending:Ui(i,!0),depthTest:a&&!e?{func:515}:null,depthWrite:r?Yi:null,colorWrite:St,polygonOffset:Hi(t)})}};it=I([$e("esri.views.3d.webgl-engine.shaders.HUDMaterialTechnique")],it);const Ia=xt().vec2u8("uv0",{glNormalized:!0});function Ga(t){let e=xt().vec3f("position").vec3f("normal").f32("groundDistance");return t.hasVertexCenterOffset&&(e=e.vec3f("centerOffset")),t.hasVertexColor&&(e=e.vec4u8("color",{glNormalized:!0})),t.hasVertexSize&&(e=e.vec2f("size")),t.hasVertexRotation&&(e=e.f32("rotation")),(t.hasVVColor||t.hasVVSize)&&(e=e.vec4f("featureAttribute")),t.hasVertexUVi&&(e=e.vec4i16("uvi")),Bi()?e.vec4u8("olidColor"):e}function ka(){return at??=La(),at}function La(){let t=new y([0,0,0,255,255,0,255,255],[0,1,2,3],2,!0);return new Ii([["uv0",t]])}let at=null;const je=[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5]],Wa=[0,0,1,-1,0,0,1,0,0,0,-1,0,0,1,0,0,0,-1],Na=[0,0,1,0,1,1,0,1],Ka=[0,1,2,2,3,0,4,0,3,3,7,4,1,5,6,6,2,1,1,0,4,4,5,1,3,2,6,6,7,3,5,4,7,7,6,5],Tt=Array(36);for(let t=0;t<6;t++)for(let e=0;e<6;e++)Tt[t*6+e]=t;const Y=Array(36);for(let t=0;t<6;t++)Y[t*6]=0,Y[t*6+1]=1,Y[t*6+2]=2,Y[t*6+3]=2,Y[t*6+4]=3,Y[t*6+5]=0;function Bo(t,e){Array.isArray(e)||(e=[e,e,e]);let i=Array(24);for(let a=0;a<8;a++)i[a*3]=je[a][0]*e[0],i[a*3+1]=je[a][1]*e[1],i[a*3+2]=je[a][2]*e[2];return new E(t,[["position",new y(i,Ka,3,!0)],["normal",new y(Wa,Tt,3)],["uv0",new y(Na,Y,2)]])}const De=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[0,-.5,0],[0,.5,0]],Qa=[0,1,-1,1,1,0,0,1,1,-1,1,0,0,-1,-1,1,-1,0,0,-1,1,-1,-1,0],Ya=[5,1,0,5,2,1,5,3,2,5,0,3,4,0,1,4,1,2,4,2,3,4,3,0],Ja=[0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,6,7,7,7];function Ho(t,e){Array.isArray(e)||(e=[e,e,e]);let i=Array(18);for(let a=0;a<6;a++)i[a*3]=De[a][0]*e[0],i[a*3+1]=De[a][1]*e[1],i[a*3+2]=De[a][2]*e[2];return new E(t,[["position",new y(i,Ya,3,!0)],["normal",new y(Qa,Ja,3)]])}const me=D(-.5,0,-.5),ve=D(.5,0,-.5),be=D(0,0,.5),xe=D(0,.5,0),ee=U(),te=U(),oe=U(),re=U(),se=U();L(ee,me,xe),L(te,me,ve),K(oe,ee,te),T(oe,oe),L(ee,ve,xe),L(te,ve,be),K(re,ee,te),T(re,re),L(ee,be,xe),L(te,be,me),K(se,ee,te),T(se,se);const Fe=[me,ve,be,xe],Xa=[0,-1,0,oe[0],oe[1],oe[2],re[0],re[1],re[2],se[0],se[1],se[2]],Za=[0,1,2,3,1,0,3,2,1,3,0,2],eo=[0,0,0,1,1,1,2,2,2,3,3,3];function Uo(t,e){Array.isArray(e)||(e=[e,e,e]);let i=Array(12);for(let a=0;a<4;a++)i[a*3]=Fe[a][0]*e[0],i[a*3+1]=Fe[a][1]*e[1],i[a*3+2]=Fe[a][2]*e[2];return new E(t,[["position",new y(i,Za,3,!0)],["normal",new y(Xa,eo,3)]])}function Io(t,e,i,a,o={uv:!0}){let r=-Math.PI,n=Math.PI*2,h=-Math.PI/2,d=Math.PI,s=Math.max(3,Math.floor(i)),u=Math.max(2,Math.floor(a)),p=(s+1)*(u+1),b=q(p*3),w=q(p*3),x=q(p*2),m=[],f=0;for(let l=0;l<=u;l++){let A=[],c=l/u,P=h+c*d,O=Math.cos(P);for(let $=0;$<=s;$++){let B=$/s,S=r+B*n,M=Math.cos(S)*O,z=Math.sin(P),de=-Math.sin(S)*O;b[3*f]=M*e,b[3*f+1]=z*e,b[3*f+2]=de*e,w[3*f]=M,w[3*f+1]=z,w[3*f+2]=de,x[2*f]=B,x[2*f+1]=c,A.push(f),++f}m.push(A)}let v=[];for(let l=0;l<u;l++)for(let A=0;A<s;A++){let c=m[l][A],P=m[l][A+1],O=m[l+1][A+1],$=m[l+1][A];l===0?(v.push(c),v.push(O),v.push($)):l===u-1?(v.push(c),v.push(P),v.push(O)):(v.push(c),v.push(P),v.push(O),v.push(O),v.push($),v.push(c))}let g=[["position",new y(b,v,3,!0)],["normal",new y(w,v,3,!0)]];return o.uv&&g.push(["uv0",new y(x,v,2,!0)]),o.offset&&(g[0][0]="offset",g.push(["position",new y(Float64Array.from(o.offset),qe(v.length),3,!0)])),new E(t,g)}function Go(t,e,i,a){let o=to(e,i,a);return new E(t,o)}function to(t,e,i){let a=t,o,r;if(i)o=[0,-1,0,1,0,0,0,0,1,-1,0,0,0,0,-1,0,1,0],r=[0,1,2,0,2,3,0,3,4,0,4,1,1,5,2,2,5,3,3,5,4,4,5,1];else{let s=a*(1+Math.sqrt(5))/2;o=[-a,s,0,a,s,0,-a,-s,0,a,-s,0,0,-a,s,0,a,s,0,-a,-s,0,a,-s,s,0,-a,s,0,a,-s,0,-a,-s,0,a],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1]}for(let s=0;s<o.length;s+=3)et(o,s,t/Ze(o,s));let n={};function h(s,u){s>u&&([s,u]=[u,s]);let p=s.toString()+"."+u.toString();if(n[p])return n[p];let b=o.length;return o.length+=3,Fa(o,s*3,o,u*3,o,b),et(o,b,t/Ze(o,b)),b/=3,n[p]=b,b}for(let s=0;s<e;s++){let u=r.length,p=Array(u*4);for(let b=0;b<u;b+=3){let w=r[b],x=r[b+1],m=r[b+2],f=h(w,x),v=h(x,m),g=h(m,w),l=b*4;p[l]=w,p[l+1]=f,p[l+2]=g,p[l+3]=x,p[l+4]=v,p[l+5]=f,p[l+6]=m,p[l+7]=g,p[l+8]=v,p[l+9]=f,p[l+10]=v,p[l+11]=g}r=p,n={}}let d=Ne(o);for(let s=0;s<d.length;s+=3)Da(d,s);return[["position",new y(Ne(o),r,3,!0)],["normal",new y(d,r,3,!0)]]}function ko(t,{normal:e,position:i,color:a,rotation:o,size:r,centerOffset:n,groundDistance:h,uvi:d,featureAttribute:s,olidColor:u=null}={}){let p=i?We(i):j(),b=e?We(e):fi(0,0,1),w=h==null?[1]:[h],x=qe(1),m=[["position",new y(p,x,3,!0)],["normal",new y(b,x,3,!0)]],f=r!=null&&r.length===2?r:null;if(f&&m.push(["size",new y(f,x,2)]),o!=null&&m.push(["rotation",new y([o],x,1,!0)]),a){let v=[a[0],a[1],a[2],a.length>3?a[3]:255];m.push(["color",new y(v,x,4,!0)])}if(d&&m.push(["uvi",new y(d,x,d.length)]),n&&m.push(["centerOffset",new y(n,x,3)]),m.push(["groundDistance",new y(w,x,1)]),s){let v=[s[0],s[1],s[2],s[3]];m.push(["featureAttribute",new y(v,x,4)])}return u!=null&&Pt(m,u,x),new E(t,m,null,void 0,ka())}const io=[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]];function Lo(t,e=io){let i=Array(12);for(let h=0;h<4;h++)for(let d=0;d<3;d++)i[h*3+d]=e[h][d];let a=[0,1,2,2,3,0],o=[0,0,1],r=[0,0,0,0,0,0],n=[["position",new y(i,a,3,!0)],["normal",new y(o,r,3,!0)],["uv0",new y([0,0,1,0,1,1,0,1],a,2,!0)],["color",new y([255,255,255,255],r,4,!0)]];return new E(t,n)}function ao(t,e,i,a,o=!0,r=!0){let n=0,h=e,d=t,s=D(0,n,0),u=D(0,n+d,0),p=D(0,-1,0),b=D(0,1,0);a&&(n=d,u=D(0,0,0),s=D(0,n,0),p=D(0,1,0),b=D(0,-1,0));let w=[u,s],x=[p,b],m=i+2,f=Math.sqrt(d*d+h*h);if(a)for(let c=i-1;c>=0;c--){let P=2*Math.PI/i*c,O=D(Math.cos(P)*h,n,Math.sin(P)*h);w.push(O);let $=D(d*Math.cos(P)/f,-h/f,d*Math.sin(P)/f);x.push($)}else for(let c=0;c<i;c++){let P=2*Math.PI/i*c,O=D(Math.cos(P)*h,n,Math.sin(P)*h);w.push(O);let $=D(d*Math.cos(P)/f,h/f,d*Math.sin(P)/f);x.push($)}let v=[],g=[];if(o){for(let c=3;c<w.length;c++)v.push(1),v.push(c-1),v.push(c),g.push(0),g.push(0),g.push(0);v.push(w.length-1),v.push(2),v.push(1),g.push(0),g.push(0),g.push(0)}if(r){for(let c=3;c<w.length;c++)v.push(c),v.push(c-1),v.push(0),g.push(c),g.push(c-1),g.push(1);v.push(0),v.push(2),v.push(w.length-1),g.push(1),g.push(2),g.push(x.length-1)}let l=q(m*3);for(let c=0;c<m;c++)l[c*3]=w[c][0],l[c*3+1]=w[c][1],l[c*3+2]=w[c][2];let A=q(m*3);for(let c=0;c<m;c++)A[c*3]=x[c][0],A[c*3+1]=x[c][1],A[c*3+2]=x[c][2];return[["position",new y(l,v,3,!0)],["normal",new y(A,g,3,!0)]]}function Wo(t,e,i,a,o,r=!0,n=!0){return new E(t,ao(e,i,a,o,r,n))}function No(t,e,i,a,o,r,n){let h=o?Qe(o):D(1,0,0),d=r?Qe(r):D(0,0,0);n??=!0;let s=U();T(s,h);let u=U();H(u,s,Math.abs(e));let p=U();H(p,u,-.5),V(p,p,d);let b=D(0,1,0);Math.abs(1-ut(s,b))<.2&&he(b,0,0,1);let w=U();K(w,s,b),T(w,w),K(b,w,s);let x=a*2+(n?2:0),m=a+(n?2:0),f=q(x*3),v=q(m*3),g=q(x*2),l=Array(a*3*(n?4:2)),A=Array(a*3*(n?4:2));n&&(f[(x-2)*3]=p[0],f[(x-2)*3+1]=p[1],f[(x-2)*3+2]=p[2],g[(x-2)*2]=0,g[(x-2)*2+1]=0,f[(x-1)*3]=f[(x-2)*3]+u[0],f[(x-1)*3+1]=f[(x-2)*3+1]+u[1],f[(x-1)*3+2]=f[(x-2)*3+2]+u[2],g[(x-1)*2]=1,g[(x-1)*2+1]=1,v[(m-2)*3]=-s[0],v[(m-2)*3+1]=-s[1],v[(m-2)*3+2]=-s[2],v[(m-1)*3]=s[0],v[(m-1)*3+1]=s[1],v[(m-1)*3+2]=s[2]);let c=(S,M,z)=>{l[S]=M,A[S]=z},P=0,O=U(),$=U();for(let S=0;S<a;S++){let M=2*Math.PI/a*S;H(O,b,Math.sin(M)),H($,w,Math.cos(M)),V(O,O,$),v[S*3]=O[0],v[S*3+1]=O[1],v[S*3+2]=O[2],H(O,O,i),V(O,O,p),f[S*3]=O[0],f[S*3+1]=O[1],f[S*3+2]=O[2],g[S*2]=S/a,g[S*2+1]=0,f[(S+a)*3]=f[S*3]+u[0],f[(S+a)*3+1]=f[S*3+1]+u[1],f[(S+a)*3+2]=f[S*3+2]+u[2],g[(S+a)*2]=S/a,g[S*2+1]=1;let z=(S+1)%a;c(P++,S,S),c(P++,S+a,S),c(P++,z,z),c(P++,z,z),c(P++,S+a,S),c(P++,z+a,z)}if(n){for(let S=0;S<a;S++){let M=(S+1)%a;c(P++,x-2,m-2),c(P++,S,m-2),c(P++,M,m-2)}for(let S=0;S<a;S++){let M=(S+1)%a;c(P++,S+a,m-1),c(P++,x-1,m-1),c(P++,M+a,m-1)}}let B=[["position",new y(f,l,3,!0)],["normal",new y(v,A,3,!0)],["uv0",new y(g,l,2,!0)]];return new E(t,B)}function Ko(t,e,i,a,o,r){a||=10,o??=!0,bt(e.length>1);let n=[[0,0,0]],h=[],d=[];for(let s=0;s<a;s++){h.push([0,-s-1,-((s+1)%a)-1]);let u=s/a*2*Math.PI;d.push([Math.cos(u)*i,Math.sin(u)*i])}return oo(t,d,e,n,h,o,r)}function oo(t,e,i,a,o,r,n=D(0,0,0)){let h=e.length,d=q(i.length*h*3+(a.length*6||0)),s=q(i.length*h*3+(a?6:0)),u=[],p=[],b=0,w=0,x=j(),m=j(),f=j(),v=j(),g=j(),l=j(),A=j(),c=j(),P=j(),O=j(),$=j(),B=j(),S=j(),M=pi();he(P,0,1,0),L(m,i[1],i[0]),T(m,m),r?(V(c,i[0],n),T(f,c)):he(f,0,0,1),ot(m,f,P,P,g,f,rt),J(v,f),J(B,g);for(let _=0;_<a.length;_++)H(l,g,a[_][0]),H(c,f,a[_][2]),V(l,l,c),V(l,l,i[0]),d[b++]=l[0],d[b++]=l[1],d[b++]=l[2];s[w++]=-m[0],s[w++]=-m[1],s[w++]=-m[2];for(let _=0;_<o.length;_++)u.push(o[_][0]>0?o[_][0]:-o[_][0]-1+a.length),u.push(o[_][1]>0?o[_][1]:-o[_][1]-1+a.length),u.push(o[_][2]>0?o[_][2]:-o[_][2]-1+a.length),p.push(0),p.push(0),p.push(0);let z=a.length,de=a.length-1;for(let _=0;_<i.length;_++){let Ue=!1;_>0&&(J(x,m),_<i.length-1?(L(m,i[_+1],i[_]),T(m,m)):Ue=!0,V(O,x,m),T(O,O),V($,i[_-1],v),gi(i[_],O,M),mi(M,vi($,x),c)?(L(c,c,i[_]),T(f,c),K(g,O,f),T(g,g)):ot(O,v,B,P,g,f,rt),J(v,f),J(B,g)),r&&(V(c,i[_],n),T(S,c));for(let N=0;N<h;N++)if(H(l,g,e[N][0]),H(c,f,e[N][1]),V(l,l,c),T(A,l),s[w++]=A[0],s[w++]=A[1],s[w++]=A[2],V(l,l,i[_]),d[b++]=l[0],d[b++]=l[1],d[b++]=l[2],!Ue){let Ce=(N+1)%h;u.push(z+N),u.push(z+h+N),u.push(z+Ce),u.push(z+Ce),u.push(z+h+N),u.push(z+h+Ce);for(let Ae=0;Ae<6;Ae++){let Rt=u.length-6;p.push(u[Rt+Ae]-de)}}z+=h}let Mt=i[i.length-1];for(let _=0;_<a.length;_++)H(l,g,a[_][0]),H(c,f,a[_][1]),V(l,l,c),V(l,l,Mt),d[b++]=l[0],d[b++]=l[1],d[b++]=l[2];let Se=w/3;s[w++]=m[0],s[w++]=m[1],s[w++]=m[2];let _e=z-h;for(let _=0;_<o.length;_++)u.push(o[_][0]>=0?z+o[_][0]:-o[_][0]-1+_e),u.push(o[_][2]>=0?z+o[_][2]:-o[_][2]-1+_e),u.push(o[_][1]>=0?z+o[_][1]:-o[_][1]-1+_e),p.push(Se),p.push(Se),p.push(Se);let Et=[["position",new y(d,u,3,!0)],["normal",new y(s,p,3,!0)]];return new E(t,Et)}function Qo(t,e,i,a,o){let r=Ee(e.length*3),n=Array(2*(e.length-1)),h=0,d=0;for(let u=0;u<e.length;u++){for(let p=0;p<3;p++)r[h++]=e[u][p];u>0&&(n[d++]=u-1,n[d++]=u)}let s=[["position",new y(r,n,3,!0)]];if(i?.length===e.length&&i[0].length===3){let u=q(i.length*3),p=0;for(let b=0;b<e.length;b++)for(let w=0;w<3;w++)u[p++]=i[b][w];s.push(["normal",new y(u,n,3,!0)])}if(a&&s.push(["color",new y(a,Li(a.length/4),4)]),o?.length===e.length){let u=jt(o,1);s.push(["timeStamps",new y(u,n,zt,!0)])}return new E(t,s,null)}function Yo(t,e,i,a,o,r=0){let n=Array(18),h=[[-i,r,o/2],[a,r,o/2],[0,e+r,o/2],[-i,r,-o/2],[a,r,-o/2],[0,e+r,-o/2]],d=[0,1,2,3,0,2,2,5,3,1,4,5,5,2,1,1,0,3,3,4,1,4,3,5];for(let s=0;s<6;s++)n[s*3]=h[s][0],n[s*3+1]=h[s][1],n[s*3+2]=h[s][2];return new E(t,[["position",new y(n,d,3,!0)]])}function Jo(t,e){let i=t.getMutableAttribute("position").data;for(let a=0;a<i.length;a+=3){let o=i[a],r=i[a+1],n=i[a+2];he(ie,o,r,n),ae(ie,ie,e),i[a]=ie[0],i[a+1]=ie[1],i[a+2]=ie[2]}}function Xo(t,e=t){let i=t.attributes,a=i.get("position").data,o=i.get("normal").data;if(o){let r=e.getMutableAttribute("normal").data;for(let n=0;n<o.length;n+=3){let h=o[n+1];r[n+1]=-o[n+2],r[n+2]=h}}if(a){let r=e.getMutableAttribute("position").data;for(let n=0;n<a.length;n+=3){let h=a[n+1];r[n+1]=-a[n+2],r[n+2]=h}}}function Ve(t,e,i,a,o){return Math.abs(ut(e,t))>o?!1:(K(i,t,e),T(i,i),K(a,i,t),T(a,a),!0)}function ot(t,e,i,a,o,r,n){return Ve(t,e,o,r,n)||Ve(t,i,o,r,n)||Ve(t,a,o,r,n)}const rt=.99619469809,ie=j(),ro=Object.freeze(Object.defineProperty({__proto__:null,FocusAreaPassParameters:Be,build:Dt},Symbol.toStringTag,{value:"Module"})),so=Object.freeze(Object.defineProperty({__proto__:null,anchorPosition:He,build:Vt},Symbol.toStringTag,{value:"Module"}));export{ja as A,Go as B,Va as C,Ma as D,Pt as E,At as F,To as G,Mo as H,wo as I,ot as J,ha as K,na as L,to as M,He as N,Po as O,ca as P,jo as Q,Ct as R,Xo as S,Bo as V,Ko as _,Io as a,Qo as b,So as c,ne as d,ko as e,Yo as f,No as g,Eo as h,pa as i,Ro as j,Wo as k,Ji as l,sa as m,Ea as n,Vo as o,Lo as p,Ia as q,Ga as r,Ta as s,ua as t,it as u,oo as v,Ho as w,Jo as x,yo as y,Uo as z};
