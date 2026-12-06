import{e2 as at,dG as Et,FM as Bt,FX as Ut,EZ as Rt,bZ as ue,c9 as V,sl as Z,c6 as te,b4 as Ht,bW as Q,L as j,nr as st,mW as Re,cn as Oe,of as It,oo as Gt,cc as qt,mU as kt,dD as He,hw as Lt,n8 as Wt,dK as Nt,jM as Ie,a4 as Kt,aF as Yt,xG as Qt,a9 as G,aH as Zt,aa as ne,ab as _e,dI as Jt,eI as Xt,oz as nt,mN as ei,gr as ti,lB as ii,lm as lt,FY as oi,p0 as we,E7 as ri,bP as Me,p9 as ai,_ as ct,a2 as si,Em as Ge,oq as ni,tf as li,vZ as ci,p5 as ui,bT as qe,bg as hi,bf as M,c8 as H,bc as ut,bd as N,bU as di,c0 as L,th as fi,cd as pi,dF as gi}from"./index-CvmZwoNo.js";import{ay as mi,az as vi,d as U,t as B,aA as bi,i as ht,s as xi,e as wi,w as dt,j as ke,aB as yi,ak as _i,k as ft,au as pt,aC as $i,aD as gt,B as mt,C as vt,aE as Si,aF as de,as as Ci,u as Ai,aj as Oi,x as zi,y as Pi,q as ze,l as Pe,b as ji,z as Fi,h as Di,aG as Le,aH as Vi,r as Mi,al as Ti,J as Ei,av as Bi,aI as We}from"./VertexColor.glsl-DvC_FEyB.js";import{a as bt,K as xt,n as Ne}from"./InterleavedLayout-p6Ngcc6U.js";import{e as Ui,i as wt}from"./doublePrecisionUtils-CRFq7xgV.js";import{p as Ri}from"./Octree-RYIFBloR.js";import{t as Ke,n as F,e as I}from"./vec3f32-CTt429Kd.js";import{g as Te,d as Hi}from"./Indices-BTrT3Y2X.js";import{t as w}from"./orientedBoundingBox-DXk7XpGK.js";import{v as Ii,i as yt,a as C,g as le,h as ce,d as E,u as Ye,s as Gi}from"./getEmissions.glsl-DOJtr-s-.js";import{T as _t,o as qi,g as $t,h as ki}from"./RenderingContext-CW4CCaRQ.js";import{t as Li}from"./NoParameters-oniR9cXl.js";function Wi(t){return Ni.has(t)}const Ni=new Set("position.normal.normalCompressed.uv0.size.rotation.offset.perspectiveDivide.centerOffset.groundDistance.previousDelta.lineParameters.sizeFeatureAttribute.profileRight.profileUp.pathVertexInfo.profileRotation.pathRotationUp.pathMaxStretchDistance.featureAttribute.position.size.sizeFeatureAttribute.profileRight.profileUp.profileRotation.pathRotationUp.pathMaxStretchDistance".split("."));let Qe=class{constructor(){this.box=at(),this.sphere=new Et}};function Ki(t,e,i){let o=Bt(e,Qi),r=Ut(e,Zi);if(Rt(i)){let a=ue(Yi,i[12],i[13],i[14]);V(q,o,a),V(k,r,a),Z(t,q),Z(t,k);return}if(te(q,o,i),Z(t,q),!Ht(o,r)){te(k,r,i),Z(t,k);for(let a=0;a<3;++a)Q(q,o),Q(k,r),q[a]=r[a],k[a]=o[a],te(q,q,i),te(k,k,i),Z(t,q),Z(t,k)}}const Yi=j(),q=j(),k=j(),Qi=j(),Zi=j();function Ji(t,e){return t??=[],t.push(e),t}function Xi(t,e){if(t==null)return null;let i=t.filter(o=>o!==e);return i.length===0?null:i}function ur(t,e,i,o,r){fe[0]=t.get(e,0),fe[1]=t.get(e,1),fe[2]=t.get(e,2),Ui(fe,K,3),i.set(r,0,K[0]),o.set(r,0,K[1]),i.set(r,1,K[2]),o.set(r,1,K[3]),i.set(r,2,K[4]),o.set(r,2,K[5])}const fe=j(),K=new Float32Array(6);let hr=class{constructor(e={}){this.id=st(),this.type=0,this._highlightIds=new Set,this._shaderTransformation=null,this._visible=!0,this.castShadow=e.castShadow??!0,this.usesVerticalDistanceToGround=e.usesVerticalDistanceToGround??!1,this.graphicUid=e.graphicUid,this.layerViewUid=e.layerViewUid,e.isElevationSource&&(this.lastValidElevationBB=at()),this._geometries=e.geometries?Array.from(e.geometries):[]}dispose(){this._geometries.length=0}get layer(){return this._layer}set layer(e){bt(this._layer==null||e==null,"Object3D can only be added to a single Layer"),this._layer=e}addGeometry(e){e.visible=this._visible,this._geometries.push(e);for(let i of this._highlightIds)e.addHighlight(i);this._emit("geometriesChanged",{object:this,removed:[],added:[e]}),this._highlightIds.size&&this._emit("highlightChanged",this),this._invalidateBoundingVolume()}removeGeometry(e){let i=this._geometries.splice(e,1)[0];if(i){for(let o of this._highlightIds)i.removeHighlight(o);this._emit("geometriesChanged",{object:this,removed:[i],added:[]}),this._highlightIds.size&&this._emit("highlightChanged",this),this._invalidateBoundingVolume()}}removeAllGeometries(){for(;this._geometries.length>0;)this.removeGeometry(0)}replaceGeometries(e){let i=this._geometries,o=Array.from(e);for(let r of i)for(let a of this._highlightIds)r.removeHighlight(a);for(let r of o){r.visible=this._visible;for(let a of this._highlightIds)r.addHighlight(a)}this._geometries=o,this._invalidateBoundingVolume(),this._emit("geometriesChanged",{object:this,removed:i,added:o}),this._highlightIds.size&&this._emit("highlightChanged",this)}geometryVertexAttributeUpdated(e,i,o=!1){this._emit("attributesChanged",{object:this,geometry:e,attribute:i,sync:o}),Wi(i)&&this._invalidateBoundingVolume()}get visible(){return this._visible}set visible(e){if(this._visible!==e){this._visible=e;for(let i of this._geometries)i.visible=this._visible;this._emit("visibilityChanged",this)}}maskOccludee(){let e=new mi;for(let i of this._geometries)i.occludees=Ji(i.occludees,e);return this._emit("occlusionChanged",this),e}removeOcclude(e){for(let i of this._geometries)i.occludees=Xi(i.occludees,e);this._emit("occlusionChanged",this)}highlight(e){let i=new vi(e);for(let o of this._geometries)o.addHighlight(i);return this._emit("highlightChanged",this),this._highlightIds.add(i),i}removeHighlight(e){this._highlightIds.delete(e);for(let i of this._geometries)i.removeHighlight(e);this._emit("highlightChanged",this)}removeStateID(e){e.channel===0?this.removeHighlight(e):this.removeOcclude(e)}getCombinedStaticTransformation(e,i){return Re(i,this.transformation,e.transformation)}getCombinedShaderTransformation(e,i=Oe()){return Re(i,this.effectiveTransformation,e.transformation)}get boundingVolumeWorldSpace(){return this._bvWorldSpace||(this._bvWorldSpace=new Qe,this._validateBoundingVolume(this._bvWorldSpace,0)),this._bvWorldSpace}get boundingVolumeObjectSpace(){return this._bvObjectSpace||(this._bvObjectSpace=new Qe,this._validateBoundingVolume(this._bvObjectSpace,1)),this._bvObjectSpace}_validateBoundingVolume(e,i){let o=i===1;for(let r of this._geometries){let a=r.boundingInfo;a&&Ki(e.box,a.box,o?r.transformation:this.getCombinedShaderTransformation(r))}It(e.box,e.sphere.center);for(let r of this._geometries){let a=r.boundingInfo;if(a==null)continue;let s=o?r.transformation:this.getCombinedShaderTransformation(r),p=Gt(s);te(Ze,a.sphere.center,s);let h=qt(Ze,e.sphere.center),n=a.sphere.radius*p;e.sphere.radius=Math.max(e.sphere.radius,h+n)}}_invalidateBoundingVolume(){let e=this._bvWorldSpace?.sphere;this._bvObjectSpace=this._bvWorldSpace=void 0,this.layer&&e&&this.layer.notifyObjectBBChanged(this,e)}_emit(e,i){this.layer?.events.emit(e,i)}get geometries(){return this._geometries}get transformation(){return this._transformation??kt}set transformation(e){this._transformation=He(this._transformation??Oe(),e),this._invalidateBoundingVolume(),this._emit("transformationChanged",this)}get shaderTransformation(){return this._shaderTransformation}set shaderTransformation(e){this._shaderTransformation=e?He(this._shaderTransformation??Oe(),e):null,this._invalidateBoundingVolume(),this._emit("shaderTransformationChanged",this)}get effectiveTransformation(){return this.shaderTransformation??this.transformation}get test(){}};const Ze=j(),eo=["layerObjectAdded","layerObjectRemoved","layerObjectsAdded","layerObjectsRemoved","transformationChanged","shaderTransformationChanged","visibilityChanged","occlusionChanged","highlightChanged","geometriesChanged","attributesChanged"];let fr=class{constructor(e,i,o=""){this.stage=e,this.apiLayerViewUid=o,this.id=st(),this.events=new Lt,this.visible=!0,this.sliceable=!1,this._objectsAdded=[],this._handles=new Wt,this._objects=new Map,this._pickable=!0,this.visible=i?.visible??!0,this._pickable=i?.pickable??!0,this.updatePolicy=i?.updatePolicy??0,e.addLayer(this);for(let r of eo)this._handles.add(this.events.on(r,a=>e.handleEvent(r,a)))}destroy(){this._handles.size&&(this._handles.destroy(),this.stage.removeLayer(this),this.invalidateSpatialQueryAccelerator())}get objects(){return this._objects}getObject(e){return Nt(this._objects.get(e))}set pickable(e){this._pickable=e}get pickable(){return this._pickable&&this.visible}add(e){this._objects.set(e.id,e),e.layer=this,this.events.emit("layerObjectAdded",e),this._octree!=null&&this._objectsAdded.push(e)}remove(e){this._objects.delete(e.id)&&(this.events.emit("layerObjectRemoved",e),e.layer=null,this._octree!=null&&(Ie(this._objectsAdded,e)||this._octree.remove([e])))}addMany(e){for(let i of e)this._objects.set(i.id,i),i.layer=this;this.events.emit("layerObjectsAdded",e),this._octree!=null&&this._objectsAdded.push(...e)}removeMany(e){let i=[];for(let o of e)this._objects.delete(o.id)&&i.push(o);if(i.length!==0&&(this.events.emit("layerObjectsRemoved",i),i.forEach(o=>o.layer=null),this._octree!=null)){for(let o=0;o<i.length;)Ie(this._objectsAdded,i[o])?(i[o]=i[i.length-1],--i.length):++o;this._octree.remove(i)}}commit(){this.stage.commitLayer(this)}sync(){this.updatePolicy!==1&&this.stage.syncLayer(this.id)}notifyObjectBBChanged(e,i){this._octree!=null&&!this._objectsAdded.includes(e)&&this._octree.update(e,i)}getSpatialQueryAccelerator(){return this._octree==null&&this._objects.size>50?(this._octree=new Ri(e=>e.boundingVolumeWorldSpace.sphere),this._octree.add(this._objects.values())):this._octree!=null&&this._objectsAdded.length>0&&(this._octree.add(this._objectsAdded),this._objectsAdded.length=0),this._octree}invalidateSpatialQueryAccelerator(){this._octree=Kt(this._octree),this._objectsAdded.length=0}get test(){}};var se;let pe=class extends Yt{static{se=this}constructor(e){super(e),this.type="foggy",this.fogStrength=.5}clone(){return new se({fogStrength:this.fogStrength})}get scattering(){return Qt(se.minScattering,se.maxScattering,this.fogStrength**3)}static{this.minScattering=3e-5}static{this.maxScattering=.005}};G([Zt({foggy:"foggy"}),ne({json:{write:{isRequired:!0}}})],pe.prototype,"type",void 0),G([ne({type:Number,nonNullable:!0,range:{min:0,max:1},json:{write:!0}})],pe.prototype,"fogStrength",void 0),pe=se=G([_e("esri.views.3d.environment.FoggyWeather")],pe);let St=class extends Ii{constructor(){super(...arguments),this.hasFog=!1}};G([yt()],St.prototype,"hasFog",void 0);let Ct=class extends St{constructor(){super(...arguments),this.hasEmissive=!1}};G([yt()],Ct.prototype,"hasEmissive",void 0);function At(t,e,i){t.push(["olidColor",new w(e,i,4,!0)])}function to(t,e=!1){return t<=Jt?e?Array(t).fill(0):Array(t):new Float16Array(t)}function io(t,e,i){let o=t.isGeographic&&e,{metersPerUnit:r}=t,a=0;return o?(r=1,a=Xt(i)):t.isGeographic?r=nt(t).metersPerDegree:t.isWebMercator&&(a=ei(i)),r*Math.max(.2,Math.cos(a))}const D={dash:[4,3],dot:[1,3],"long-dash":[8,3],"short-dash":[4,1],"short-dot":[1,1]},oo={dash:D.dash,"dash-dot":[...D.dash,...D.dot],dot:D.dot,"long-dash":D["long-dash"],"long-dash-dot":[...D["long-dash"],...D.dot],"long-dash-dot-dot":[...D["long-dash"],...D.dot,...D.dot],none:null,"short-dash":D["short-dash"],"short-dash-dot":[...D["short-dash"],...D["short-dot"]],"short-dash-dot-dot":[...D["short-dash"],...D["short-dot"],...D["short-dot"]],"short-dot":D["short-dot"],solid:null};let ro=class{constructor(e,i,o){this.image=e,this.width=i,this.length=o,this.uuid=ti()}};function ao(t){return t!=null&&"image"in t}function Ot(t,e){return t==null?t:{pattern:t.slice(),pixelRatio:e}}function xr(t){return{pattern:[t,t],pixelRatio:2}}function wr(t){switch(t?.type){case"style":return so(t.style);case"template":return no(t.normalizedDashTemplate);case"image":return new ro(t.image,t.width,t.length);case void 0:case null:return null}return null}function so(t){return t==null?null:Ot(oo[t],8)}function no({dashTemplate:t,hidesLine:e}){return Ot(e||t.length===0?null:t,8)}function yr(t){switch(t?.type){case"style":return t.style==="none";case"template":return t.normalizedDashTemplate.hidesLine;case"image":case void 0:case null:return!1}return!1}function _r(t,e,i=null){let o=[],r=e.mapPositions,a=lo(e,o),s=a.data,p=a.indices.length,h=Te(p);return co(e,o,h),fo(e,o,h),uo(e,o,h),ho(e,o,a.indices,h),po(e,o,a.indices,h),go(e,o),mo(e,o,a.indices,h),vo(t,e,o,s),i!=null&&At(o,i,h),new U(t,o,r)}function lo(t,e){let{attributeData:{position:i},removeDuplicateStartEnd:o}=t,r=i.length/3,a=r>2&&bo(i)&&o,s=r-+!!a,p=Array(2*(s-1)),h=a?i.slice(0,-3):i,n=0;for(let v=0;v<s-1;v++)p[n++]=v,p[n++]=v+1;let l=new w(h,p,3,a);return e.push(["position",l]),l}function co(t,e,i){if(t.attributeData.colorFeature!=null)return;let o=t.attributeData.color;e.push(["color",new w(o??ii,i,4)])}function uo(t,e,i){t.attributeData.normal&&e.push(["normal",new w(t.attributeData.normal,i,3)])}function ho(t,e,i,o){let r=t.attributeData.colorFeature;r!=null&&(typeof r=="number"?e.push(["colorFeatureAttribute",new w([r],o,1,!0)]):e.push(["colorFeatureAttribute",new w(r,i,1,!0)]))}function fo(t,e,i){t.attributeData.sizeFeature??e.push(["size",new w([t.attributeData.size??1],i,1,!0)])}function po(t,e,i,o){let r=t.attributeData.sizeFeature;r!=null&&(typeof r=="number"?e.push(["sizeFeatureAttribute",new w([r],o,1,!0)]):e.push(["sizeFeatureAttribute",new w(r,i,1,!0)]))}function go(t,e){let{attributeData:{position:i,timeStamps:o}}=t;if(!o)return;let r=i.length/3,a=Array(2*(r-1)),s=0;for(let p=0;p<r-1;p++)a[s++]=p,a[s++]=p+1;e.push(["timeStamps",new w(o,a,zt,!0)])}function mo(t,e,i,o){let r=t.attributeData.opacityFeature;r!=null&&(typeof r=="number"?e.push(["opacityFeatureAttribute",new w([r],o,1,!0)]):e.push(["opacityFeatureAttribute",new w(r,i,1,!0)]))}function vo(t,{overlayInfo:e},i,o){let r=t.parameters;if(e==null||!xo(r)||r.stipplePattern==null)return;let{renderCoordsHelper:a,spatialReference:s}=e,p=s.isGeographic&&a.viewingMode===1,h=r.worldSized||ao(r.stipplePattern);if(!h&&!p)return;let n=o;if(p){let d=lt(o.length),c=nt(s);for(let A=0;A<d.length;A+=3)oi(o,A,d,A,c);n=d}let l=o.length/3,v=B(l+1),S=a.viewingMode===1,x=wo,b=yo,g=0,f=0,m=0;we(x,n[f++],n[f++]),f++,v[0]=0;for(let d=1;d<l+1;++d){d===l&&(f=0);let c=f;we(b,n[f++],n[f++]),f++;let A=(o[m+1]+o[c+1])/2,u=h?io(s,S,A):1;g+=ri(x,b)*u,v[d]=g,[x,b]=[b,x],m=c}i.push(["distanceToStart",new w(v,i[0][1].indices,1,!0)])}function bo(t){let e=t.length;return t[0]===t[e-3]&&t[1]===t[e-2]&&t[2]===t[e-1]}function xo(t){return"stipplePattern"in t}const wo=Me(),yo=Me(),zt=4;function _o(t,e){let i=to(t.length*4),o=t[0],r=t[t.length-1];for(let a=0;a<t.length;a++)i[a*4]=t[a],i[a*4+1]=o,i[a*4+2]=r,i[a*4+3]=e+.5;return i}function Je(t,e){let i=t[e],o=t[e+1],r=t[e+2];return Math.sqrt(i*i+o*o+r*r)}function $o(t,e){let i=t[e],o=t[e+1],r=t[e+2],a=1/Math.sqrt(i*i+o*o+r*r);t[e]*=a,t[e+1]*=a,t[e+2]*=a}function Xe(t,e,i){t[e]*=i,t[e+1]*=i,t[e+2]*=i}function So(t,e,i,o,r,a=e){r||=t,r[a]=t[e]+i[o],r[a+1]=t[e+1]+i[o+1],r[a+2]=t[e+2]+i[o+2]}function Co(t){t.uniforms.add(new bi("alignPixelEnabled",e=>e.alignPixelEnabled)),t.code.add(C`vec4 alignToPixelCenter(vec4 clipCoord, vec2 widthHeight) {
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
}`)}const Ao=.5;function Oo(t,e){let i=t.vertex;t.include(ht),t.attributes.add("position","vec3"),t.vertex.inputs.add("position",()=>"position"),t.attributes.add("normal","vec3"),e.hasVertexCenterOffset?t.attributes.add("centerOffset","vec3"):i.constants.add("centerOffset","vec3",[0,0,0]),t.attributes.add("groundDistance","float"),xi(i,e),wi(i,e),i.uniforms.add(dt,new le("polygonOffset",o=>o.shaderPolygonOffset),new ke("aboveGround",o=>o.camera.aboveGround?1:-1)),e.hasVerticalOffset&&yi(i),i.code.add(C`struct ProjectHUDAux {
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
}`),(!e.draped||e.hasVerticalOffset)&&i.uniforms.add(_i),e.draped||(i.uniforms.add(new ke("hudPixelSizePerDistance",o=>Math.tan(o.camera.fovY/2)/(o.camera.fullViewport[2]/2))),i.code.add(C`
      void applyHUDVerticalGroundOffset(vec3 normalModel, inout vec3 posModel, inout vec3 posView) {
        float distanceToCamera = length(posView);

        // Compute offset in world units for a half pixel shift
        float pixelOffset = distanceToCamera * hudPixelSizePerDistance * ${C.float(Ao)};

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
  `)}const zo=C`vec4(0.0, 0.0, 2.0, 1.0)`;let Ee=class extends Li{constructor(){super(...arguments),this.effect=0,this.fadeFactor=ai(1)}};function Pt(t){let e=new wt;return e.include($i),e.outputs.add("fragColor","vec4",0),e.fragment.uniforms.add(new ce("colorTexture",i=>i.color),new ce("emissionTexture",i=>i.emission),new ce("focusArea",i=>i.focusArea),new gt("focusAreaEffectMode",i=>i.effect),new le("fadeFactor",i=>i.fadeFactor.value)).constants.add("EffectBright","int",0).code.add("float getLuminance(in vec4 color) { return color.r * 0.25 + color.g * 0.5 + color.b * 0.25; }").main.add(`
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
fragEmission = vec4(vec3(0.0), fadeFactor * 0.9);`)),e}const Po=Object.freeze(Object.defineProperty({__proto__:null,FocusAreaPassParameters:Ee,build:Pt},Symbol.toStringTag,{value:"Module"}));let ye=class extends mt{constructor(){super(...arguments),this.shader=new vt(Po,()=>ct(()=>Promise.resolve().then(()=>Qo),void 0,import.meta.url)),this.ignoreUnused=!0}initializePipeline(){return _t({colorWrite:$t,blending:qi})}};ye=G([_e("esri.views.3d.webgl-engine.effects.focusArea.FocusAreaTechnique")],ye);let ae=class extends Si{constructor(t){super({...t,view:t.focusAreasView.view}),this.consumes={required:[de.FOCUSAREA,de.FOCUSAREA_MASK]},this.produces=de.FOCUSAREA,this._fadeDirection=0,this._configuration=new Ct,this._passParameters=new Ee}fadeOut(t){this.removeAllHandles(),this._startTime=null,this._fadeDirection=1,this.addHandles(si(()=>this._passParameters.fadeFactor.value,e=>{e===0&&(this.removeAllHandles(),t())})),this.requestRender(2)}precompile(){this._configuration.hasEmissive=this.bindParameters.emissions!==0,this.techniques.precompile(ye,this._configuration)}render(t){let e=this.bindParameters;this._startTime??=this.view.stage?.renderer.renderContext.time;let i=this.view.qualitySettings.fadeDuration,o=i>0?Math.min(i,this.view.stage?.renderer.renderContext.time-this._startTime)/i:1,r=this.renderingContext,a=this.techniques.get(ye,this._configuration),s=this.input,p=t.find(({name:x})=>x===de.FOCUSAREA_MASK),h=this.focusAreasView.style==="bright";this._passParameters.color=this._passParameters.emission=r.emptyTexture,this._passParameters.focusArea=p.getTexture(),this._passParameters.effect=jt[this.focusAreasView.style],this._passParameters.fadeFactor.value=this._fadeDirection===0?o:1-o;let n=e.camera,l=n.fullViewport[2],v=n.fullViewport[3],S=h?this.fboCache.acquire(l,v,this.produces):s;if(h){if(this._passParameters.color=s.getTexture(),this._configuration.hasEmissive){this._passParameters.emission=s.getTexture(Ge);let x=this._passParameters.emission?.descriptor.internalFormat===ni.RGBA16F?8:5;S.acquireColor(Ge,x,"emissive")}S.moveAttachments(s),r.bindFramebuffer(S.fbo),r.setClearColor(0,0,0,0),r.clear(16384)}else r.bindFramebuffer(S.fbo);return r.bindTechnique(a,e,this._passParameters),r.screen.draw(),o<1&&this.requestRender(2),S}};G([ne()],ae.prototype,"consumes",void 0),G([ne()],ae.prototype,"produces",void 0),G([ne({constructOnly:!0})],ae.prototype,"focusAreasView",void 0),ae=G([_e("esri.views.3d.webgl-engine.effects.focusArea.FocusArea")],ae);const jt={bright:0,dark:1},jo=t=>t?jt[t]:0;function Ft(t){let e=new wt;e.include(Oo,t),e.vertex.include(Ci,t);let{output:i,hasOcclusionTexture:o,signedDistanceFieldEnabled:r,pixelSnappingEnabled:a,hasEmission:s,hasScreenSizePerspective:p,debugDrawLabelBorder:h,hasVVSize:n,hasVVColor:l,hasRotation:v,occludedFragmentFade:S,sampleSignedDistanceFieldTexelCenter:x,hasVertexColor:b,hasVertexSize:g,hasVertexRotation:f,hasVertexUVi:m}=t;e.include(ht),e.include(Ai,t),e.include(Oi,t),e.include(zi,t);let{vertex:d,fragment:c}=e;c.include(Pi),c.code.add(C`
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
  `),e.varyings.add("vcolor","vec4"),e.varyings.add("vtc","vec2"),e.varyings.add("vsize","vec2");let A=i===10;d.uniforms.add(dt,new ze("screenOffset",(y,R)=>we(ge,y.screenOffset[0]*2*R.camera.pixelRatio,y.screenOffset[1]*2*R.camera.pixelRatio)),new ze("anchorPosition",y=>Be(y)),new Pe("materialColor",({color:y})=>y),new le("materialRotation",y=>y.rotation),new ze("materialSize",y=>y.size),new ce("tex",y=>y.texture)),ft(d),r&&(d.uniforms.add(new Pe("outlineColor",y=>y.outlineColor)),c.uniforms.add(new Pe("outlineColor",y=>et(y)?y.outlineColor:ci),new le("outlineSize",y=>et(y)?y.outlineSize:0))),a&&d.include(Co),p&&(ji(d),pt(d)),h&&e.varyings.add("debugBorderCoords","vec4"),e.attributes.add("uv0","vec2"),m&&e.attributes.add("uvi","vec4"),b&&e.attributes.add("color","vec4"),g&&e.attributes.add("size","vec2"),f&&e.attributes.add("rotation","float"),(n||l)&&e.attributes.add("featureAttribute","vec4"),d.main.add(C`
    ProjectHUDAux projectAux;
    vec4 posProj = projectPositionHUD(projectAux);
    forwardObjectAndLayerIdColor();

    if (rejectBySlice(projectAux.posModel)) {
      gl_Position = ${zo};
      return;
    }

    vec2 vertexSize = materialSize${E(g," * size")};
    vec2 inputSize;
    ${E(p,C`
        inputSize = screenSizePerspectiveScaleVec2(vertexSize, projectAux.absCosAngle, projectAux.distanceToCamera, screenSizePerspective);
        vec2 screenOffsetScaled = screenSizePerspectiveScaleVec2(screenOffset, projectAux.absCosAngle, projectAux.distanceToCamera, screenSizePerspectiveAlignment);`,C`
        inputSize = vertexSize;
        vec2 screenOffsetScaled = screenOffset;`)}
    ${E(n,C`inputSize *= vvScale(featureAttribute).xx;`)}

    vec2 combinedSize = inputSize * pixelRatio;
    vec4 quadOffset = vec4(0.0);
  `);let u=C`
  ${E(m,C`
    vec2 texSize = vec2(textureSize(tex, 0));
    vec2 uv = mix(uvi.xy, uvi.zw, bvec2(uv0)) / texSize;
    `,C`
    vec2 uv = mix(vec2(0.), vec2(1.), bvec2(uv0));
    `)}

    quadOffset.xy = (uv0 - anchorPosition) * 2.0 * combinedSize;

    ${E(v,C`
        float angle = radians(materialRotation${E(f," + rotation")});
        float cosAngle = cos(angle);
        float sinAngle = sin(angle);
        mat2 rotate = mat2(cosAngle, -sinAngle, sinAngle,  cosAngle);

        quadOffset.xy = rotate * quadOffset.xy;
      `)}

    quadOffset.xy = (quadOffset.xy + screenOffsetScaled) / viewport.zw * posProj.w;
  `,O=a?r?C`posProj = alignToPixelOrigin(posProj, viewport.zw) + quadOffset;`:C`posProj += quadOffset;
if (inputSize.x == vertexSize.x) {
posProj = alignToPixelOrigin(posProj, viewport.zw);
}`:C`posProj += quadOffset;`;d.include(Fi),d.main.add(C`
    ${u}
    ${l?"vcolor = interpolateVVColor(featureAttribute.y) * materialColor;":b?"vcolor = color * materialColor;":"vcolor = materialColor;"}

    ${E(i===11,C`vcolor.a = 1.0;`)}

    bool alphaDiscard = vcolor.a < alphaCutoff;
    ${E(r,"alphaDiscard = alphaDiscard && outlineColor.a < alphaCutoff;")}
    if (alphaDiscard) {
      // "early discard" if both symbol color (= fill) and outline color (if applicable) are transparent
      gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
      return;
    } else {
      ${O}
      gl_Position = posProj;
    }

    vtc = uv;

    ${E(h,C`debugBorderCoords = vec4(uv0, 1.5 / combinedSize);`)}
    vsize = inputSize;
  `);let z=Ye(i)&&t.hasFocusAreaStyle&&!t.draped;switch(c.uniforms.add(new ce("tex",y=>y.texture)),z&&c.uniforms.add(new gt("focusAreaStyle",y=>jo(y.focusAreaStyle))),S&&!A&&(c.include(Di),c.uniforms.add(new Le("depthMap",y=>y.mainDepth),new le("occludedOpacity",y=>y.occludedFragmentOpacity?.value??1))),o&&c.uniforms.add(new Le("texOcclusion",y=>y.hudOcclusion?.attachment)),h?c.main.add(`
        float isBorder = float(any(lessThan(debugBorderCoords.xy, debugBorderCoords.zw)) || any(greaterThan(debugBorderCoords.xy, 1.0 - debugBorderCoords.zw)));
        // don't discard fragments on debug border
        float textureAlphaCutoff = isBorder > 0.0 ? 0.0 : alphaCutoff;
      `):c.main.add("float textureAlphaCutoff = alphaCutoff;"),c.main.add("vec2 samplePos = vtc;"),x&&c.main.add(C`float txSize = float(textureSize(tex, 0).x);
float texelSize = 1.0 / txSize;
vec2 scaleFactor = (vsize - txSize) * texelSize;
samplePos += (vec2(1.0, -1.0) * texelSize) * scaleFactor;`),r?c.main.add(C`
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

        ${E(!A,C`fragColor = vec4(compositeColor, compositeAlpha);`)}
      } else {
        if (fillAlphaFactor < textureAlphaCutoff) {
          discard;
        }

        ${E(!A,C`fragColor = premultiplyAlpha(fillPixelColor);`)}
      }

      // visualize SDF:
      // fragColor = vec4(clamp(-pixelDistance/vsize.x*2.0, 0.0, 1.0), clamp(pixelDistance/vsize.x*2.0, 0.0, 1.0), 0.0, 1.0);
      `):c.main.add(C`
        vec4 texColor = texture(tex, samplePos, -0.5);
        if (texColor.a < textureAlphaCutoff) {
          discard;
        }
        ${E(!A,C`fragColor = texColor * premultiplyAlpha(vcolor);`)}
      `),S&&!A&&c.main.add(C`
        float zSample = -linearizeDepth(texelFetch(depthMap, ivec2(gl_FragCoord.xy), 0).x);
        float zFragment = -linearizeDepth(gl_FragCoord.z);
        if (zSample < ${C.float(1-Do)} * zFragment) {
          fragColor *= occludedOpacity;
        }
      `),o&&c.main.add("fragColor *= texelFetch(texOcclusion, ivec2(gl_FragCoord.xy), 0).r;"),!A&&h&&c.main.add("fragColor = mix(fragColor, vec4(1.0, 0.0, 1.0, 1.0), isBorder * 0.5);"),i===2&&c.main.add(C`if (fragColor.a < alphaCutoff) {
discard;
}`),z&&c.main.add(C`fragColor = applyFocusAreaStyle(fragColor, focusAreaStyle);`),Ye(i)&&s&&c.main.add("fragEmission = vec4(0.0);"),i){case 1:c.main.add(`
        fragColor = vec4(fragColor.rgb * floatBlendOutputScale, fragColor.a);
        fragAlpha = fragColor.a * floatBlendOutputScale;
      `);break;case 2:c.main.add("fragColor.rgb /= fragColor.a;");break;case 11:c.main.add("outputObjectAndLayerIdColor();");break;case 10:e.include(Vi,t),c.main.add("outputHighlight(false);")}return e}function et(t){return t.outlineColor[3]>0&&t.outlineSize>0}function Be(t){return t.textureIsSignedDistanceField?Fo(t.anchorPosition,t.distanceFieldBoundingBox,ge):li(ge,t.anchorPosition),ge}const ge=Me();function Fo(t,e,i){we(i,t[0]*(e[2]-e[0])+e[0],t[1]*(e[3]-e[1])+e[1])}const Do=.08,Vo=Object.freeze(Object.defineProperty({__proto__:null,anchorPosition:Be,build:Ft},Symbol.toStringTag,{value:"Module"}));let tt=class extends mt{constructor(t,e){super(t,e,Ne(Mo).concat(Ne(To(e)))),this.shader=new vt(Vo,()=>ct(()=>Promise.resolve().then(()=>Zo),void 0,import.meta.url)),this.ignoreUnused=!0,this.primitiveType=ui.TRIANGLE_STRIP}initializePipeline(t){let{draped:e,output:i,depthTestEnabled:o}=t,r=Gi(i),a=o&&!e&&!r&&i!==10;return _t({blending:Ei(i,!0),depthTest:o&&!e?{func:515}:null,depthWrite:a?ki:null,colorWrite:$t,polygonOffset:Ti(t)})}};tt=G([_e("esri.views.3d.webgl-engine.shaders.HUDMaterialTechnique")],tt);const Mo=xt().vec2u8("uv0",{glNormalized:!0});function To(t){let e=xt().vec3f("position").vec3f("normal").f32("groundDistance");return t.hasVertexCenterOffset&&(e=e.vec3f("centerOffset")),t.hasVertexColor&&(e=e.vec4u8("color",{glNormalized:!0})),t.hasVertexSize&&(e=e.vec2f("size")),t.hasVertexRotation&&(e=e.f32("rotation")),(t.hasVVColor||t.hasVVSize)&&(e=e.vec4f("featureAttribute")),t.hasVertexUVi&&(e=e.vec4i16("uvi")),Mi()?e.vec4u8("olidColor"):e}function Eo(){return it??=Bo(),it}function Bo(){let t=new w([0,0,0,255,255,0,255,255],[0,1,2,3],2,!0);return new Bi([["uv0",t]])}let it=null;const je=[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5]],Uo=[0,0,1,-1,0,0,1,0,0,0,-1,0,0,1,0,0,0,-1],Ro=[0,0,1,0,1,1,0,1],Ho=[0,1,2,2,3,0,4,0,3,3,7,4,1,5,6,6,2,1,1,0,4,4,5,1,3,2,6,6,7,3,5,4,7,7,6,5],Dt=Array(36);for(let t=0;t<6;t++)for(let e=0;e<6;e++)Dt[t*6+e]=t;const Y=Array(36);for(let t=0;t<6;t++)Y[t*6]=0,Y[t*6+1]=1,Y[t*6+2]=2,Y[t*6+3]=2,Y[t*6+4]=3,Y[t*6+5]=0;function Sr(t,e){Array.isArray(e)||(e=[e,e,e]);let i=Array(24);for(let o=0;o<8;o++)i[o*3]=je[o][0]*e[0],i[o*3+1]=je[o][1]*e[1],i[o*3+2]=je[o][2]*e[2];return new U(t,[["position",new w(i,Ho,3,!0)],["normal",new w(Uo,Dt,3)],["uv0",new w(Ro,Y,2)]])}const Fe=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[0,-.5,0],[0,.5,0]],Io=[0,1,-1,1,1,0,0,1,1,-1,1,0,0,-1,-1,1,-1,0,0,-1,1,-1,-1,0],Go=[5,1,0,5,2,1,5,3,2,5,0,3,4,0,1,4,1,2,4,2,3,4,3,0],qo=[0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,6,7,7,7];function Cr(t,e){Array.isArray(e)||(e=[e,e,e]);let i=Array(18);for(let o=0;o<6;o++)i[o*3]=Fe[o][0]*e[0],i[o*3+1]=Fe[o][1]*e[1],i[o*3+2]=Fe[o][2]*e[2];return new U(t,[["position",new w(i,Go,3,!0)],["normal",new w(Io,qo,3)]])}const me=F(-.5,0,-.5),ve=F(.5,0,-.5),be=F(0,0,.5),xe=F(0,.5,0),J=I(),X=I(),ie=I(),oe=I(),re=I();L(J,me,xe),L(X,me,ve),N(ie,J,X),M(ie,ie),L(J,ve,xe),L(X,ve,be),N(oe,J,X),M(oe,oe),L(J,be,xe),L(X,be,me),N(re,J,X),M(re,re);const De=[me,ve,be,xe],ko=[0,-1,0,ie[0],ie[1],ie[2],oe[0],oe[1],oe[2],re[0],re[1],re[2]],Lo=[0,1,2,3,1,0,3,2,1,3,0,2],Wo=[0,0,0,1,1,1,2,2,2,3,3,3];function Ar(t,e){Array.isArray(e)||(e=[e,e,e]);let i=Array(12);for(let o=0;o<4;o++)i[o*3]=De[o][0]*e[0],i[o*3+1]=De[o][1]*e[1],i[o*3+2]=De[o][2]*e[2];return new U(t,[["position",new w(i,Lo,3,!0)],["normal",new w(ko,Wo,3)]])}function Or(t,e,i,o,r={uv:!0}){let a=-Math.PI,s=Math.PI*2,p=-Math.PI/2,h=Math.PI,n=Math.max(3,Math.floor(i)),l=Math.max(2,Math.floor(o)),v=(n+1)*(l+1),S=B(v*3),x=B(v*3),b=B(v*2),g=[],f=0;for(let c=0;c<=l;c++){let A=[],u=c/l,O=p+u*h,z=Math.cos(O);for(let y=0;y<=n;y++){let R=y/n,_=a+R*s,T=Math.cos(_)*z,P=Math.sin(O),he=-Math.sin(_)*z;S[3*f]=T*e,S[3*f+1]=P*e,S[3*f+2]=he*e,x[3*f]=T,x[3*f+1]=P,x[3*f+2]=he,b[2*f]=R,b[2*f+1]=u,A.push(f),++f}g.push(A)}let m=[];for(let c=0;c<l;c++)for(let A=0;A<n;A++){let u=g[c][A],O=g[c][A+1],z=g[c+1][A+1],y=g[c+1][A];c===0?(m.push(u),m.push(z),m.push(y)):c===l-1?(m.push(u),m.push(O),m.push(z)):(m.push(u),m.push(O),m.push(z),m.push(z),m.push(y),m.push(u))}let d=[["position",new w(S,m,3,!0)],["normal",new w(x,m,3,!0)]];return r.uv&&d.push(["uv0",new w(b,m,2,!0)]),r.offset&&(d[0][0]="offset",d.push(["position",new w(Float64Array.from(r.offset),Te(m.length),3,!0)])),new U(t,d)}function zr(t,e,i,o){let r=No(e,i);return new U(t,r)}function No(t,e,i){let o,r;o=[0,-1,0,1,0,0,0,0,1,-1,0,0,0,0,-1,0,1,0],r=[0,1,2,0,2,3,0,3,4,0,4,1,1,5,2,2,5,3,3,5,4,4,5,1];for(let h=0;h<o.length;h+=3)Xe(o,h,t/Je(o,h));let a={};function s(h,n){h>n&&([h,n]=[n,h]);let l=h.toString()+"."+n.toString();if(a[l])return a[l];let v=o.length;return o.length+=3,So(o,h*3,o,n*3,o,v),Xe(o,v,t/Je(o,v)),v/=3,a[l]=v,v}for(let h=0;h<e;h++){let n=r.length,l=Array(n*4);for(let v=0;v<n;v+=3){let S=r[v],x=r[v+1],b=r[v+2],g=s(S,x),f=s(x,b),m=s(b,S),d=v*4;l[d]=S,l[d+1]=g,l[d+2]=m,l[d+3]=x,l[d+4]=f,l[d+5]=g,l[d+6]=b,l[d+7]=m,l[d+8]=f,l[d+9]=g,l[d+10]=f,l[d+11]=m}r=l,a={}}let p=We(o);for(let h=0;h<p.length;h+=3)$o(p,h);return[["position",new w(We(o),r,3,!0)],["normal",new w(p,r,3,!0)]]}function Pr(t,{normal:e,position:i,color:o,rotation:r,size:a,centerOffset:s,groundDistance:p,uvi:h,featureAttribute:n,olidColor:l=null}={}){let v=i?qe(i):j(),S=e?qe(e):hi(0,0,1),x=p==null?[1]:[p],b=Te(1),g=[["position",new w(v,b,3,!0)],["normal",new w(S,b,3,!0)]],f=a!=null&&a.length===2?a:null;if(f&&g.push(["size",new w(f,b,2)]),r!=null&&g.push(["rotation",new w([r],b,1,!0)]),o){let m=[o[0],o[1],o[2],o.length>3?o[3]:255];g.push(["color",new w(m,b,4,!0)])}if(h&&g.push(["uvi",new w(h,b,h.length)]),s&&g.push(["centerOffset",new w(s,b,3)]),g.push(["groundDistance",new w(x,b,1)]),n){let m=[n[0],n[1],n[2],n[3]];g.push(["featureAttribute",new w(m,b,4)])}return l!=null&&At(g,l,b),new U(t,g,null,void 0,Eo())}function Ko(t,e,i,o,r=!0,a=!0){let s=0,p=e,h=t,n=F(0,s,0),l=F(0,s+h,0),v=F(0,-1,0),S=F(0,1,0);o&&(s=h,l=F(0,0,0),n=F(0,s,0),v=F(0,1,0),S=F(0,-1,0));let x=[l,n],b=[v,S],g=i+2,f=Math.sqrt(h*h+p*p);if(o)for(let u=i-1;u>=0;u--){let O=2*Math.PI/i*u,z=F(Math.cos(O)*p,s,Math.sin(O)*p);x.push(z);let y=F(h*Math.cos(O)/f,-p/f,h*Math.sin(O)/f);b.push(y)}else for(let u=0;u<i;u++){let O=2*Math.PI/i*u,z=F(Math.cos(O)*p,s,Math.sin(O)*p);x.push(z);let y=F(h*Math.cos(O)/f,p/f,h*Math.sin(O)/f);b.push(y)}let m=[],d=[];if(r){for(let u=3;u<x.length;u++)m.push(1),m.push(u-1),m.push(u),d.push(0),d.push(0),d.push(0);m.push(x.length-1),m.push(2),m.push(1),d.push(0),d.push(0),d.push(0)}if(a){for(let u=3;u<x.length;u++)m.push(u),m.push(u-1),m.push(0),d.push(u),d.push(u-1),d.push(1);m.push(0),m.push(2),m.push(x.length-1),d.push(1),d.push(2),d.push(b.length-1)}let c=B(g*3);for(let u=0;u<g;u++)c[u*3]=x[u][0],c[u*3+1]=x[u][1],c[u*3+2]=x[u][2];let A=B(g*3);for(let u=0;u<g;u++)A[u*3]=b[u][0],A[u*3+1]=b[u][1],A[u*3+2]=b[u][2];return[["position",new w(c,m,3,!0)],["normal",new w(A,d,3,!0)]]}function jr(t,e,i,o,r,a=!0,s=!0){return new U(t,Ko(e,i,o,r,a,s))}function Fr(t,e,i,o,r,a,s){let p=r?Ke(r):F(1,0,0),h=a?Ke(a):F(0,0,0);s??=!0;let n=I();M(n,p);let l=I();H(l,n,Math.abs(e));let v=I();H(v,l,-.5),V(v,v,h);let S=F(0,1,0);Math.abs(1-ut(n,S))<.2&&ue(S,0,0,1);let x=I();N(x,n,S),M(x,x),N(S,x,n);let b=o*2+(s?2:0),g=o+(s?2:0),f=B(b*3),m=B(g*3),d=B(b*2),c=Array(o*3*(s?4:2)),A=Array(o*3*(s?4:2));s&&(f[(b-2)*3]=v[0],f[(b-2)*3+1]=v[1],f[(b-2)*3+2]=v[2],d[(b-2)*2]=0,d[(b-2)*2+1]=0,f[(b-1)*3]=f[(b-2)*3]+l[0],f[(b-1)*3+1]=f[(b-2)*3+1]+l[1],f[(b-1)*3+2]=f[(b-2)*3+2]+l[2],d[(b-1)*2]=1,d[(b-1)*2+1]=1,m[(g-2)*3]=-n[0],m[(g-2)*3+1]=-n[1],m[(g-2)*3+2]=-n[2],m[(g-1)*3]=n[0],m[(g-1)*3+1]=n[1],m[(g-1)*3+2]=n[2]);let u=(_,T,P)=>{c[_]=T,A[_]=P},O=0,z=I(),y=I();for(let _=0;_<o;_++){let T=2*Math.PI/o*_;H(z,S,Math.sin(T)),H(y,x,Math.cos(T)),V(z,z,y),m[_*3]=z[0],m[_*3+1]=z[1],m[_*3+2]=z[2],H(z,z,i),V(z,z,v),f[_*3]=z[0],f[_*3+1]=z[1],f[_*3+2]=z[2],d[_*2]=_/o,d[_*2+1]=0,f[(_+o)*3]=f[_*3]+l[0],f[(_+o)*3+1]=f[_*3+1]+l[1],f[(_+o)*3+2]=f[_*3+2]+l[2],d[(_+o)*2]=_/o,d[_*2+1]=1;let P=(_+1)%o;u(O++,_,_),u(O++,_+o,_),u(O++,P,P),u(O++,P,P),u(O++,_+o,_),u(O++,P+o,P)}if(s){for(let _=0;_<o;_++){let T=(_+1)%o;u(O++,b-2,g-2),u(O++,_,g-2),u(O++,T,g-2)}for(let _=0;_<o;_++){let T=(_+1)%o;u(O++,_+o,g-1),u(O++,b-1,g-1),u(O++,T+o,g-1)}}let R=[["position",new w(f,c,3,!0)],["normal",new w(m,A,3,!0)],["uv0",new w(d,c,2,!0)]];return new U(t,R)}function Dr(t,e,i,o,r,a){o||=10,r??=!0,bt(e.length>1);let s=[[0,0,0]],p=[],h=[];for(let n=0;n<o;n++){p.push([0,-n-1,-((n+1)%o)-1]);let l=n/o*2*Math.PI;h.push([Math.cos(l)*i,Math.sin(l)*i])}return Yo(t,h,e,s,p,r,a)}function Yo(t,e,i,o,r,a,s=F(0,0,0)){let p=e.length,h=B(i.length*p*3+(o.length*6||0)),n=B(i.length*p*3+(o?6:0)),l=[],v=[],S=0,x=0,b=j(),g=j(),f=j(),m=j(),d=j(),c=j(),A=j(),u=j(),O=j(),z=j(),y=j(),R=j(),_=j(),T=di();ue(O,0,1,0),L(g,i[1],i[0]),M(g,g),a?(V(u,i[0],s),M(f,u)):ue(f,0,0,1),ot(g,f,O,O,d,f,rt),Q(m,f),Q(R,d);for(let $=0;$<o.length;$++)H(c,d,o[$][0]),H(u,f,o[$][2]),V(c,c,u),V(c,c,i[0]),h[S++]=c[0],h[S++]=c[1],h[S++]=c[2];n[x++]=-g[0],n[x++]=-g[1],n[x++]=-g[2];for(let $=0;$<r.length;$++)l.push(r[$][0]>0?r[$][0]:-r[$][0]-1+o.length),l.push(r[$][1]>0?r[$][1]:-r[$][1]-1+o.length),l.push(r[$][2]>0?r[$][2]:-r[$][2]-1+o.length),v.push(0),v.push(0),v.push(0);let P=o.length,he=o.length-1;for(let $=0;$<i.length;$++){let Ue=!1;$>0&&(Q(b,g),$<i.length-1?(L(g,i[$+1],i[$]),M(g,g)):Ue=!0,V(z,b,g),M(z,z),V(y,i[$-1],m),fi(i[$],z,T),pi(T,gi(y,b),u)?(L(u,u,i[$]),M(f,u),N(d,z,f),M(d,d)):ot(z,m,R,O,d,f,rt),Q(m,f),Q(R,d)),a&&(V(u,i[$],s),M(_,u));for(let W=0;W<p;W++)if(H(c,d,e[W][0]),H(u,f,e[W][1]),V(c,c,u),M(A,c),n[x++]=A[0],n[x++]=A[1],n[x++]=A[2],V(c,c,i[$]),h[S++]=c[0],h[S++]=c[1],h[S++]=c[2],!Ue){let Ce=(W+1)%p;l.push(P+W),l.push(P+p+W),l.push(P+Ce),l.push(P+Ce),l.push(P+p+W),l.push(P+p+Ce);for(let Ae=0;Ae<6;Ae++){let Tt=l.length-6;v.push(l[Tt+Ae]-he)}}P+=p}let Vt=i[i.length-1];for(let $=0;$<o.length;$++)H(c,d,o[$][0]),H(u,f,o[$][1]),V(c,c,u),V(c,c,Vt),h[S++]=c[0],h[S++]=c[1],h[S++]=c[2];let $e=x/3;n[x++]=g[0],n[x++]=g[1],n[x++]=g[2];let Se=P-p;for(let $=0;$<r.length;$++)l.push(r[$][0]>=0?P+r[$][0]:-r[$][0]-1+Se),l.push(r[$][2]>=0?P+r[$][2]:-r[$][2]-1+Se),l.push(r[$][1]>=0?P+r[$][1]:-r[$][1]-1+Se),v.push($e),v.push($e),v.push($e);let Mt=[["position",new w(h,l,3,!0)],["normal",new w(n,v,3,!0)]];return new U(t,Mt)}function Vr(t,e,i,o,r){let a=lt(e.length*3),s=Array(2*(e.length-1)),p=0,h=0;for(let l=0;l<e.length;l++){for(let v=0;v<3;v++)a[p++]=e[l][v];l>0&&(s[h++]=l-1,s[h++]=l)}let n=[["position",new w(a,s,3,!0)]];if(i?.length===e.length&&i[0].length===3){let l=B(i.length*3),v=0;for(let S=0;S<e.length;S++)for(let x=0;x<3;x++)l[v++]=i[S][x];n.push(["normal",new w(l,s,3,!0)])}if(o&&n.push(["color",new w(o,Hi(o.length/4),4)]),r?.length===e.length){let l=_o(r,1);n.push(["timeStamps",new w(l,s,zt,!0)])}return new U(t,n,null)}function Mr(t,e,i,o,r,a=0){let s=Array(18),p=[[-i,a,r/2],[o,a,r/2],[0,e+a,r/2],[-i,a,-r/2],[o,a,-r/2],[0,e+a,-r/2]],h=[0,1,2,3,0,2,2,5,3,1,4,5,5,2,1,1,0,3,3,4,1,4,3,5];for(let n=0;n<6;n++)s[n*3]=p[n][0],s[n*3+1]=p[n][1],s[n*3+2]=p[n][2];return new U(t,[["position",new w(s,h,3,!0)]])}function Tr(t,e){let i=t.getMutableAttribute("position").data;for(let o=0;o<i.length;o+=3){let r=i[o],a=i[o+1],s=i[o+2];ue(ee,r,a,s),te(ee,ee,e),i[o]=ee[0],i[o+1]=ee[1],i[o+2]=ee[2]}}function Er(t,e=t){let i=t.attributes,o=i.get("position").data,r=i.get("normal").data;if(r){let a=e.getMutableAttribute("normal").data;for(let s=0;s<r.length;s+=3){let p=r[s+1];a[s+1]=-r[s+2],a[s+2]=p}}if(o){let a=e.getMutableAttribute("position").data;for(let s=0;s<o.length;s+=3){let p=o[s+1];a[s+1]=-o[s+2],a[s+2]=p}}}function Ve(t,e,i,o,r){return Math.abs(ut(e,t))>r?!1:(N(i,t,e),M(i,i),N(o,i,t),M(o,o),!0)}function ot(t,e,i,o,r,a,s){return Ve(t,e,r,a,s)||Ve(t,i,r,a,s)||Ve(t,o,r,a,s)}const rt=.99619469809,ee=j(),Qo=Object.freeze(Object.defineProperty({__proto__:null,FocusAreaPassParameters:Ee,build:Pt},Symbol.toStringTag,{value:"Module"})),Zo=Object.freeze(Object.defineProperty({__proto__:null,anchorPosition:Be,build:Ft},Symbol.toStringTag,{value:"Module"}));export{wr as A,yr as B,ur as C,ot as D,to as E,Be as N,Er as S,Sr as V,To as _,fr as a,Fr as b,Or as c,Ao as d,jr as e,Co as f,Mo as g,tt as h,ao as i,Oo as j,At as k,zr as l,Wi as m,Cr as n,xr as o,_r as p,Mr as q,Dr as r,Ar as s,zo as t,Vr as u,Yo as v,Ct as w,Tr as x,hr as y,Pr as z};
