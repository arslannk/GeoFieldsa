import{HH as Jt,e7 as fe,bx as G,li as ae,e4 as X,g0 as Bi,e2 as Se,eg as oe,ee as ce,qe as _t,k6 as it,q4 as Wa,by as Ht,ea as Ma,bA as Ue,bl as P,g2 as Na,g1 as Ua,ng as ja,bM as Y,bC as Ji,h2 as ka,bq as Ba,AV as Hi,br as qi,Hf as Ja,BB as Ha,gO as Gi,j8 as Nt,hQ as st,j7 as Ut,hR as ot,yi as qa,bu as Ga,s2 as lt,HI as Ya,hP as We,oC as le,dV as J,HJ as qt,ag as S,_ as Xa,qV as Gt,ao as Ka,ae as Lt,fW as at,rQ as ke,e9 as ee,e3 as Yt,eh as Xt,ek as ve,eF as Kt,zn as Qa,cM as Ft,oZ as Et,te as he,e0 as ct,dO as Yi,h4 as Za,bc as er,st as tr,HK as ir,kN as ar,eZ as Xi,sP as rr,w3 as Ki,fp as Ie,bN as Qi,gG as nr,qH as Be,bn as sr}from"./index-B_8_kMRm.js";import{g as $e,_ as or,C as lr,v as Qt,y as cr,f as Zi}from"./lineSegment-DTpZHseF.js";import{h as ea,d as we,X as Zt,g as dr,N as pr}from"./BufferView-AmOGQq-q.js";import{u as Me,l as Z,e as s,d as Ce,t as y,j as ur,m as fr,i as x,a as hr,n as mr,o as gr,p as ei,q as vr,v as Je,w as Sr}from"./getEmissions.glsl-DP1POPHa.js";import{a as ta,G as xr,K as $r,H as At,I as yr,L as br,M as jt,O as ia,P as ti,Q as Dr,R as Pr,y as dt,T as kt,U as Rt,u as aa,W as ra,X as na,Y as Tr,Z as wr,e as sa,$ as Cr,a0 as zr,a1 as Or,a2 as _r,a3 as Lr,a4 as Fr,a5 as Er,a6 as Ar,a7 as Rr,a8 as ii,a9 as Vr,aa as ai,ab as He,ac as Ir,ad as Wr,ae as Mr,af as Nr,ag as ri,ah as Ur,ai as jr,aj as ni,ak as oa,al as kr,am as si,an as Vt,g as la,ao as Br,ap as Jr,aq as It,ar as Hr,as as qr,i as Gr,at as Yr,au as Xr,av as Kr,_ as Qr,v as oi,aw as Zr,ax as en,ay as li,az as ci,aA as tn,aB as qe,aC as an}from"./VertexColor.glsl-CyarQcmL.js";import{i as rn,b as nn,g as sn,v as on,c as ln,d as cn,r as dn,_ as pn,f as un,h as fn,j as hn,o as mn,k as gn}from"./SSAO.glsl-D7bp_Go1.js";import{a as se,K as vn,n as Sn,f as di}from"./InterleavedLayout-BLrDww2D.js";import{i as rt,n as xn,N as pi,q as $n,r as yn,s as bn,u as Dn}from"./HUDMaterial.glsl-DKn9GJ8u.js";import{u as Pn,g as ft,N as ca,s as Tn,p as wn}from"./frustumPlanes-rtHq0rH-.js";import{T as Ge,g as ht,c as ui}from"./RenderingContext-Hy0NpjOt.js";import{e as Ne}from"./RayIntersections-Dy67RiiW.js";import{j as Cn}from"./ManagedTexture-CqlLKbzg.js";import{c as fi,i as zn}from"./doublePrecisionUtils-u2vRxgNU.js";import{i as On}from"./TextureBackedBufferLayout-BZpZkB49.js";import{t as _n}from"./NoParameters-B8kJavcx.js";let go=class extends $r{constructor(){super(...arguments),this.renderOccluded=1,this.testsTransparentRenderOrder=0,this.shadingEnabled=!1,this.isDecoration=!1,this.worldSized=!1}},Ln=class extends ta{constructor(){super(...arguments),this.primitiveVertexCount=1}updateConfiguration(e){super.updateConfiguration(e),this._configuration.pbrMode=this.parameters.shadingEnabled?2:0,this._configuration.draped=e.slot===18,this._configuration.shadingEnabled=this.parameters.shadingEnabled,this._configuration.worldSized=this.parameters.worldSized,this._configuration.emissionSource=+!!this.emissions,this._configuration.hasVVSize=this.parameters.hasVVSize,this._configuration.hasVVColor=this.parameters.hasVVColor,this._configuration.hasVVOpacity=this.parameters.hasVVOpacity,this._configuration.hasOccludees=e.hasOccludees,this._configuration.occluder=this.parameters.renderOccluded===8,Me(e.output)&&this.parameters.shadingEnabled?(this._configuration.receiveShadows=e.shadowMap.enabled,this._configuration.hasShadowHighlights=rn(this._configuration,e),this._configuration.receiveAmbientOcclusion=e.ssao!=null,this._configuration.receiveGlobalIllumination=e.globalIlluminationEnabled):this._configuration.receiveShadows=this._configuration.hasShadowHighlights=this._configuration.receiveAmbientOcclusion=this._configuration.receiveGlobalIllumination=!1}computeAttachmentOrigin(e,t,i){return xr(e,t,i,this._isClosed(i))}_isClosed(e){return(this.parameters.isClosed??!1)&&e>2}};function Fn(a,e,t,i,r,n){Pn(r,0,1/0,K);for(let m of[0,1,2])if(!ft(m,Math.min(a[m],e[m])-t,Math.max(a[m],e[m])+t,K))return null;if(!Jt(i.frustum[4],K)||!Jt(i.frustum[5],K))return null;let o=da(a,e,i,Q,j,n);if(o===0)return null;fe(ie,r.origin,a);let l=G(ie,n),c=G(r.direction,n),d=mi(r.direction,n);if(Math.abs(c)>d){let m=-l/c;return m<K.c0||m>K.c1?null:(ae(ie,ie,r.direction,m),ua(G(ie,Q),G(ie,j),o,t*t)?m:null)}if(Math.abs(l)>mi(ie,n))return null;let p=G(ie,Q),u=G(ie,j),h=G(r.direction,Q),v=G(r.direction,j);return X(K.ray.origin,p,u,0),X(K.ray.direction,h,v,0),!ft(0,-t,o+t,K)||!ft(1,-t,t,K)?null:En(K,o,t)}function En(a,e,t){let i=wn(a,ie);if(ua(i[0],i[1],e,t*t))return a.c0;X(mt.center,i[0]<0?0:e,0,0),mt.radius=t;let r=a.ray.direction;if(!mt.intersectRay(Ua(i,r),gi))return null;let n=Math.abs(r[0])>Math.abs(r[1])?0:1,o=a.c0+(gi[n]-i[n])/r[n];return o<=a.c1?o:null}function An(a,e,t,i,r){let n=pa(a,e,t,fa);if(!ca(r.broadPhaseFrustum,n,null)||da(a,e,i,Q,j,Rn)===0)return!1;let[o,l,c,d]=gt;return Pe(o,a,Q,j,-t,-t),Pe(l,e,Q,j,t,-t),Pe(c,e,Q,j,t,t),Pe(d,a,Q,j,-t,t),At(r,gt,i,Wt)?(ae(o,a,j,-t),ae(l,e,j,-t),ae(c,e,j,t),ae(d,a,j,t),At(r,gt,i,Wt)?!0:hi(a,-t,Q,j,i,r)||hi(e,t,Q,j,i,r)):!1}function hi(a,e,t,i,r,n){let o=Math.abs(e);if(!ca(n.broadPhaseFrustum,pa(a,a,o,fa),null))return!1;Oe.length=0,Y(Oe.pushNew(),a),Pe(Oe.pushNew(),a,t,i,0,o);for(let[l,c]of Vn)Pe(Oe.pushNew(),a,t,i,l*e,c*o);return At(n,Oe,r,Wt)}function da(a,e,t,i,r,n){fe(i,e,a);let o=Se(i);if(o===0)return 0;oe(i,i,1/o);let l=t.viewMatrix;ce(Ye,a,l),_t(ze,l),it(Xe,i,ze);let c=t.projectionMatrix,d=c[11]*Ye[2]+c[15],p=c[11]*Xe[2],u=c[0]*(Xe[0]*d-Ye[0]*p),h=c[5]*(Xe[1]*d-Ye[1]*p),v=t.fullViewport,m=h*v[3]/(c[0]*v[2]),g=-u*v[2]/(c[5]*v[3]),$=Math.hypot(m,g);if($===0)return 0;let f=m/$,b=g/$;return X(r,f,b,0),Wa(ze,ze),it(r,r,ze),Ht(n,i,r),Ma(n)===0?0:(Ue(n,n),Ht(r,n,i),o)}function pa(a,e,t,i){return ja(Math.min(a[0],e[0])-t,Math.min(a[1],e[1])-t,Math.min(a[2],e[2])-t,Math.max(a[0],e[0])+t,Math.max(a[1],e[1])+t,Math.max(a[2],e[2])+t,i)}function mi(a,e){return 16*2**-52*(Math.abs(a[0]*e[0])+Math.abs(a[1]*e[1])+Math.abs(a[2]*e[2]))}function Pe(a,e,t,i,r,n){ae(a,e,t,r),ae(a,a,i,n)}function ua(a,e,t,i){let r=a<0?a:a>t?a-t:0;return r*r+e*e<=i}const Q=P(),j=P(),Rn=P(),ie=P(),Ye=P(),ze=Ji(),Xe=P(),K=Tn(),mt=new Na,gi=P(),fa=ka(),Vn=Array.from({length:3},(a,e)=>{let t=(e+1)*Math.PI/3;return e===2?[0,-1]:[Math.sin(t),Math.cos(t)]}),gt=[P(),P(),P(),P()],Oe=new Bi({allocator:a=>a??P()}),Wt=new Bi({allocator:a=>a??P()});function In(a,e){let{vertex:t}=a;t.uniforms.add(new Z("intrinsicWidth",n=>n.width));let{hasScreenSizePerspective:i,spherical:r}=e;i?(a.include(yr,e),br(t),jt(t,e),t.uniforms.add(new ia("inverseViewMatrix",(n,o)=>Ba(vi,Hi(vi,o.camera.viewMatrix,n.origin)))),t.code.add(s`
      float applyLineSizeScreenSizePerspective(float size, vec3 pos) {
        vec3 worldPos = (inverseViewMatrix * vec4(pos, 1)).xyz;
        vec3 groundUp = ${r?s`normalize(worldPos + localOrigin)`:s`vec3(0.0, 0.0, 1.0)`};
        float absCosAngle = abs(dot(groundUp, normalize(worldPos - cameraPosition)));

        return screenSizePerspectiveScaleFloat(size, absCosAngle, length(pos), screenSizePerspective);
      }
    `)):t.code.add(s`float applyLineSizeScreenSizePerspective(float size, vec3 pos) {
return size;
}`),e.hasVVSize?(t.uniforms.add(new Ce("vvSizeMinSize",n=>n.vvSize.minSize),new Ce("vvSizeMaxSize",n=>n.vvSize.maxSize),new Ce("vvSizeOffset",n=>n.vvSize.offset),new Ce("vvSizeFactor",n=>n.vvSize.factor),new Ce("vvSizeFallback",n=>n.vvSize.fallback)),t.code.add(s`
    float getSize(${y(i,"vec3 pos")}) {
      float value = ${t.inputs.get("sizeFeatureAttribute")};
      float size = isnan(value)
        ? vvSizeFallback.x
        : intrinsicWidth * clamp(vvSizeOffset + value * vvSizeFactor, vvSizeMinSize, vvSizeMaxSize).x;

      return ${y(i,"applyLineSizeScreenSizePerspective(size, pos)","size")};
    }
    `)):t.code.add(s`
    float getSize(${y(i,"vec3 pos")}) {
      float fullSize = intrinsicWidth * ${t.inputs.get("size")};
      return ${y(i,"applyLineSizeScreenSizePerspective(fullSize, pos)","fullSize")};
    }
    `),e.hasVVOpacity?(t.constants.add("vvOpacityNumber","int",8),t.uniforms.add(new ti("vvOpacityValues",8,n=>n.vvOpacity.values),new ti("vvOpacityOpacities",8,n=>n.vvOpacity.opacityValues),new Z("vvOpacityFallback",n=>n.vvOpacity.fallback,{supportsNaN:!0})),t.code.add(s`
    float interpolateOpacity(float value) {
      if (value <= vvOpacityValues[0]) {
        return vvOpacityOpacities[0];
      }

      for (int i = 1; i < vvOpacityNumber; ++i) {
        if (vvOpacityValues[i] >= value) {
          float f = (value - vvOpacityValues[i-1]) / (vvOpacityValues[i] - vvOpacityValues[i-1]);
          return mix(vvOpacityOpacities[i-1], vvOpacityOpacities[i], f);
        }
      }

      return vvOpacityOpacities[vvOpacityNumber - 1];
    }

    vec4 applyOpacity(vec4 color) {
      float value = ${t.inputs.get("opacityFeatureAttribute")};
      if (isnan(value)) {
        // If there is a color vv then it will already have taken care of applying the fallback
        return ${y(e.hasVVColor,"color","vec4(color.rgb, vvOpacityFallback)")};
      }

      return vec4(color.rgb, interpolateOpacity(value));
    }
    `)):t.code.add(s`vec4 applyOpacity(vec4 color) {
return color;
}`),e.hasVVColor?(a.include(Dr,e),t.code.add(s`
    vec4 getColor() {
      vec4 color = interpolateVVColor(${t.inputs.get("colorFeatureAttribute")});

      // if we encounter NaN in the color it means the color is in the fallback case where the symbol color
      // is not defined and there is no valid color visual variable override. In this case just return a fully
      // transparent color
      if (isnan(color.r)) {
        return vec4(0);
      }

      return applyOpacity(color);
    }
    `)):t.code.add(s`
    vec4 getColor() {
      return applyOpacity(${t.inputs.get("color")});
    }
    `)}const vi=qi();let xo=class extends _n{constructor(){super(...arguments),this.localOrigin=Ha()}};function Wn(a){a.include(nn),a.fragment.uniforms.add(new ia("inverseViewMatrix",(e,t)=>{let i=Hi(Mn,t.camera.viewMatrix,e.localOrigin);return Ja(i,i)})).code.add(s`vec4 reconstructLocalPosition(vec2 coord, float linearDepth) {
vec4 cameraSpace = vec4(reconstructPosition(coord, linearDepth), 1.0);
return inverseViewMatrix * cameraSpace;
}`)}const Mn=qi();function Nn(a,e){a.include(sn,e),a.include(Wn),a.fragment.include(Pr),a.fragment.code.add(s`float readFragmentShadow(float additionalAmbientScale) {
vec3 pos = reconstructLocalPosition(gl_FragCoord.xy, linearizeDepth(gl_FragCoord.z)).xyz;
return readShadow(additionalAmbientScale, pos);
}`)}function Un(a,e){let{vertex:t,fragment:i}=a;a.include(Nn,e),i.include(on,e),i.include(ln,e),cn(i),jt(i,e),t.main.add("forwardLinearDepthToReadShadow();"),i.uniforms.add(dn,pn,t.uniforms.get("localOrigin")).code.add(s`vec4 evaluateSceneLightingFragment(vec3 vpos, vec3 normal, vec4 albedo) {
vec3 posWorld = vpos + localOrigin;
float additionalAmbientScale = additionalDirectedAmbientLight(posWorld);
float shadow = readFragmentShadow(additionalAmbientScale);
float ssao = evaluateAmbientOcclusionInverse();
vec3 additionalLight = ssao * mainLightIntensity * additionalAmbientScale * ambientBoostFactor * lightingGlobalFactor;
vec3 viewDirection = normalize(vpos - cameraPosition);
return vec4(
evaluateSceneLighting(normal, albedo.rgb, shadow, 1.0 - ssao, additionalLight, viewDirection, normal),
albedo.a);
}`)}function jn(a){a.vertex.code.add("#define noPerspectiveWrite(x, w) (x * w)")}function ha(a){a.fragment.code.add("#define noPerspectiveRead(x) (x * gl_FragCoord.w)")}let kn=class{constructor(e,t,i){this._createTexture=e,this._parametersKey=t,this._repository=new Map,this._orphanCache=i.newCache(`procedural-texture-repository:${Gi()}`,r=>r.dispose())}destroy(){for(let{texture:e}of this._repository.values())e.dispose();this._repository.clear(),this._orphanCache.destroy()}swap(e,t=null){let i=this._acquire(e);return this.release(t),i}release(e){if(e==null)return;let t=this._parametersKey(e),i=this._repository.get(t);if(i&&(i.refCount--,i.refCount===0)){this._repository.delete(t);let{texture:r}=i;this._orphanCache.put(t,r)}}_acquire(e){if(e==null)return null;let t=this._parametersKey(e),i=this._repository.get(t);if(i)return i.refCount++,i.texture;let r=this._orphanCache.pop(t)??this._createTexture(e),n=new Bn(r);return this._repository.set(t,n),r}},Bn=class{constructor(e){this.texture=e,this.refCount=1}};function Do(a,e){return new kn(t=>{if(rt(t))return Hn(a,t.image);let{data:i,textureSize:r}=Jn(t),n=new Ut(r,1);return n.dataType=st.FLOAT,n.pixelFormat=6403,n.internalFormat=ot.R16F,n.wrapMode=10497,new Nt(a,n,i)},t=>rt(t)?`image-${t.uuid}`:`${t.pattern.join(",")}-r${t.pixelRatio}`,e)}function Jn(a){let e=ma(a),t=1/a.pixelRatio,i=ga(a),r=[],n=0,o=0,l=0,c=1;for(let u of e)u>0&&(o!==c&&(r.push(l),n||=c),o=c,l+=u),c=-c;r.length>1&&n===o&&(r[0]=r.pop());let d=Math.round(e[0]/2),p=new Float32Array(i);if(r.length===1)p.fill(n*65504);else if(r.length>1){let u=0,h=n,v=r[0]===0?0:r[0]-i,m=r[1];for(let g=0;g<i;g++){let $=g+d+.5;if($>=m){u=(u+1)%r.length,h=-h,v=m;let f=r[(u+1)%r.length];m+=(f-r[u]+i)%i}p[g]=h*Math.min($-v,m-$)*t}}return{data:p,textureSize:i}}function ma(a){return a.pattern.map(e=>Math.round(e*a.pixelRatio))}function ga(a){if(a==null)return 1;let e=ma(a);return Math.floor(e.reduce((t,i)=>t+i,0))}function Hn(a,e){let{data:t,width:i,height:r}=e,n=new Ut(i,r);return n.dataType=st.UNSIGNED_BYTE,n.pixelFormat=6408,n.internalFormat=ot.RGBA8,n.wrapMode={s:10497,t:33071},n.hasMipmap=!0,n.samplingMode=9987,new Nt(a,n,t)}function qn(a){return a==null?qa:a.length===4?a:Ga(Gn,a[0],a[1],a[2],1)}const Gn=lt();function Yn(a,e){if(!e.stippleEnabled){a.fragment.code.add(s`float getStippleAlpha(float lineWidth) { return 1.0; }
void discardByStippleAlpha(float stippleAlpha, float threshold) {}
vec4 blendStipple(vec4 color, float stippleAlpha) { return color; }`);return}let t=!(e.draped&&e.stipplePreferContinuous),{vertex:i,fragment:r}=a;e.draped||(jt(i,e),i.uniforms.add(new dt("worldToScreenPerDistanceRatio",({camera:l})=>1/l.screenPixelSizePerDistance)).code.add(s`float computeWorldToScreenRatio(vec3 segmentCenter) {
float segmentDistanceToCamera = length(segmentCenter - cameraPosition);
return worldToScreenPerDistanceRatio / segmentDistanceToCamera;
}`)),a.varyings.add("vStippleDistance","float"),a.varyings.add("vStippleLimitsAndCaps","vec4"),a.varyings.add("vStipplePatternStretch","float"),i.code.add(s`
    float discretizeStippleDistanceToScreenRatio(float stippleDistanceToScreenRatio) {
      float step = ${s.float(Xn)};

      float discreteStippleDistanceToScreenRatio = log(stippleDistanceToScreenRatio);
      discreteStippleDistanceToScreenRatio = ceil(discreteStippleDistanceToScreenRatio / step) * step;
      discreteStippleDistanceToScreenRatio = exp(discreteStippleDistanceToScreenRatio);
      return discreteStippleDistanceToScreenRatio;
    }
  `),kt(i),i.code.add(s`
    vec2 computeStippleDistanceLimits(float startPseudoScreen, float segmentLengthPseudoScreen, float segmentLengthScreen, float patternLength) {

      // First check if the segment is long enough to support fully screen space patterns.
      // Force sparse mode for segments that are very large in screen space even if it is not allowed,
      // to avoid imprecision from calculating with large floats.
      if (segmentLengthPseudoScreen >= ${t?"patternLength":"1e4"}) {
        // Round the screen length to get an integer number of pattern repetitions (minimum 1).
        float repetitions = segmentLengthScreen / (patternLength * pixelRatio);
        float flooredRepetitions = max(1.0, floor(repetitions + 0.5));
        float segmentLengthScreenRounded = flooredRepetitions * patternLength;

        float stretch = repetitions / flooredRepetitions;

        // We need to impose a lower bound on the stretch factor to prevent the dots from merging together when there is only 1 repetition.
        // 0.75 is the lowest possible stretch value for flooredRepetitions > 1, so it makes sense as lower bound.
        vStipplePatternStretch = max(0.75, stretch);

        return vec2(0.0, segmentLengthScreenRounded);
      }
      return vec2(startPseudoScreen, startPseudoScreen + segmentLengthPseudoScreen);
    }
  `),r.uniforms.add(new ur("stipplePatternTexture",l=>l.stippleTexture),new Z("stipplePatternPixelSizeInv",l=>1/va(l))),e.stippleOffColorEnabled&&r.uniforms.add(new Rt("stippleOffColor",l=>qn(l.stippleOffColor))),a.include(ha);let n=e.worldSized&&e.imagePattern,{usePerspectiveCorrectStipple:o}=e;o&&a.varyings.add("vStipplePerspective","vec4"),n?(a.varyings.add("vStippleV","float"),a.fragment.include(un),r.code.add(s`vec4 getStippleColor(out bool isClamped) {
vec2 aaCorrectedLimits = vStippleLimitsAndCaps.xy + vec2(1.0, -1.0) / gl_FragCoord.w;
isClamped = (vStippleLimitsAndCaps.z <= 0.0 && vStippleDistance < aaCorrectedLimits.x) ||
(vStippleLimitsAndCaps.w <= 0.0 && vStippleDistance > aaCorrectedLimits.y);
float u = vStippleDistance * stipplePatternPixelSizeInv;
float v = vStippleV == -1.0 ? 0.5 : vStippleV;
return texture(stipplePatternTexture, vec2(u, v));
}
vec4 getStippleColor() {
bool ignored;
return getStippleColor(ignored);
}
float getStippleSDF() {
vec4 color = getStippleColor();
return color.a == 0.0 ? -0.5 : 0.5;
}
float getStippleAlpha(float lineWidth) {
return getStippleColor().a;
}
vec4 blendStipple(vec4 color, float stippleAlpha) {
vec4 stippleColor = getStippleColor();
int mixMode  = 1;
vec3 col = mixExternalColor(color.rgb, vec3(1.0), stippleColor.rgb, mixMode);
float opacity = mixExternalOpacity(color.a, 1.0, stippleColor.a, mixMode);
return vec4(col, opacity);
}`)):r.code.add(s`
    float getStippleSDF(out bool isClamped) {
      ${y(e.worldSized,s`
          float unclampedStippleDistance = noPerspectiveRead(vStippleDistance);
          float stippleDistancePerPixel = length(vec2(dFdx(unclampedStippleDistance), dFdy(unclampedStippleDistance)));
        `,s`float stippleDistancePerPixel = 1.0;`)}

      bool clampStart = vStippleLimitsAndCaps.z <= 0.0;
      bool clampEnd = vStippleLimitsAndCaps.w <= 0.0;
      float stippleDistance = vStippleDistance;
      if (clampStart) {
        stippleDistance = max(stippleDistance, vStippleLimitsAndCaps.x);
      }
      if (clampEnd) {
        stippleDistance = min(stippleDistance, vStippleLimitsAndCaps.y);
      }
      stippleDistance = noPerspectiveRead(stippleDistance);
      float lineSizeInv = noPerspectiveRead(vLineSizeInv);

      ${y(o,s`
          // Convert screen-space progress to progress along the 3D segment using the endpoints' inverse clip-W values.
          // This keeps dash lengths constant in world units, so farther dashes appear shorter on screen.
          vec4 stipplePerspective = noPerspectiveRead(vStipplePerspective);
          float segmentLength = stipplePerspective.y - stipplePerspective.x;
          float segmentFactor = segmentLength > 0.0 ? (stippleDistance - stipplePerspective.x) / segmentLength : 0.0;
          float interpolatedInverseW = mix(stipplePerspective.z, stipplePerspective.w, segmentFactor);
          float perspectiveFactor = segmentFactor * stipplePerspective.w / interpolatedInverseW;
          stippleDistance = mix(stipplePerspective.x, stipplePerspective.y, perspectiveFactor);
        `)}

        vec2 aaCorrectedLimits = vStippleLimitsAndCaps.xy + vec2(1.0, -1.0) * stippleDistancePerPixel / gl_FragCoord.w;
      isClamped = (clampStart && vStippleDistance < aaCorrectedLimits.x) ||
          (clampEnd && vStippleDistance > aaCorrectedLimits.y);

      float u = stippleDistance * stipplePatternPixelSizeInv * lineSizeInv;
      u = fract(u);

      float sdf = texture(stipplePatternTexture, vec2(u, 0.5)).r;

      return sdf;
    }

    float getStippleSDF() {
      bool ignored;
      return getStippleSDF(ignored);
    }

    float getStippleAlpha(float lineWidth) {
      bool isClamped;
      float stippleSDF = getStippleSDF(isClamped);
      float antiAliasedResult = clamp(stippleSDF * lineWidth + 0.5, 0.0, 1.0);
      return isClamped ? floor(antiAliasedResult + 0.5) : antiAliasedResult;
    }

    vec4 blendStipple(vec4 color, float stippleAlpha) {
      return ${e.stippleOffColorEnabled?"mix(color, stippleOffColor, stippleAlpha)":"vec4(color.rgb, color.a * stippleAlpha)"};
    }
  `),r.code.add(s`
    float getStippleCapDistance() {
      return (getStippleSDF() * 2.0 - 1.0) * vStipplePatternStretch;
    }

    void discardByStippleAlpha(float stippleAlpha, float threshold) {
     ${y(!e.stippleOffColorEnabled,"if (stippleAlpha < threshold) { discard; }")}
    }
  `)}function va(a){let e=a.stipplePattern;return rt(e)?e.length:e?ga(e)/e.pixelRatio:1}const Xn=.4,Po=128,me=.5,To=Ya(me/2,me/2,1-me/2,1-me/2);function wo(a){return a==="cross"||a==="x"}function Co(a,e=128,t=e*me,i=0){let{data:r,parameters:n}=Kn(a,e,t,i);return new Cn(r,n)}function Kn(a,e=128,t=e*me,i=0){return{data:Sa(a,e,t,i),parameters:{mipmap:!1,wrap:{s:33071,t:33071},width:e,height:e,noUnpackFlip:!0,dataType:st.FLOAT,pixelFormat:6403,internalFormat:ot.R16F,reloadable:!0}}}function Sa(a,e=128,t=e*me,i=0){switch(a){case"circle":return Si(e,t);case"square":return Qn(e,t);case"cross":return es(e,t,i);case"x":return ts(e,t,i);case"kite":return Zn(e,t);case"triangle":return is(e,t);case"arrow":return as(e,t);default:return Si(e,t)}}function Si(a,e){let t=a/2-.5;return je(a,ya(t,t,e/2))}function Qn(a,e){return xa(a,e,!1)}function Zn(a,e){return xa(a,e,!0)}function es(a,e,t=0){return $a(a,e,!1,t)}function ts(a,e,t=0){return $a(a,e,!0,t)}function is(a,e){return je(a,ba(a/2,e,e/2))}function as(a,e){let t=e,i=e/2,r=a/2,n=.8*t,o=ya(r,(a-e)/2-n,Math.sqrt(n*n+i*i)),l=ba(r,t,i);return je(a,(c,d)=>Math.max(l(c,d),-o(c,d)))}function xa(a,e,t){return t&&(e/=Math.SQRT2),je(a,(i,r)=>{let n=i-.5*a+.25,o=-r+.5*a-.75;if(t){let l=(n+o)/Math.SQRT2;o=(o-n)/Math.SQRT2,n=l}return Math.max(Math.abs(n),Math.abs(o))-.5*e})}function $a(a,e,t,i=0){e-=i,t&&(e*=Math.SQRT2);let r=.5*e;return je(a,(n,o)=>{let l=n-.5*a,c=-o+.5*a-1;if(t){let p=(l+c)/Math.SQRT2;c=(c-l)/Math.SQRT2,l=p}let d;return l=Math.abs(l),c=Math.abs(c),d=l>c?l>r?Math.sqrt((l-r)*(l-r)+c*c):c:c>r?Math.sqrt(l*l+(c-r)*(c-r)):l,d-=i/2,d})}function ya(a,e,t){return(i,r)=>{let n=i-a,o=r-e;return Math.sqrt(n*n+o*o)-t}}function ba(a,e,t){let i=Math.sqrt(e*e+t*t);return(r,n)=>{let o=Math.abs(r-a)-t,l=n-a+e/2+.75,c=(e*o+t*l)/i,d=-l;return Math.max(c,d)}}function je(a,e){let t=new Float32Array(a*a);for(let i=0;i<a;i++)for(let r=0;r<a;r++){let n=r+a*i;t[n]=e(r,i)/a}return t}const zo=64,Oo=32,Da=32/5,rs=64/Da,_o=.25;function Lo(a,e){let t=Sa(a,64,32,Da),i=new Ut(64);return i.internalFormat=ot.R16F,i.dataType=st.FLOAT,i.pixelFormat=6403,i.wrapMode=33071,new Nt(e,i,t)}function ns(a,e){let t=a.vertex,i=e.hasScreenSizePerspective,r=e.worldSized,n=r&&!e.draped;kt(t),t.constants.add("markerSizePerLineWidth","float",rs),t.uniforms.add(new Z("markerScale",({markerScale:o})=>o)),r&&t.uniforms.add(new dt("groundMetersToScreenRatio",o=>1/(o.screenToPlanarDistanceRatio*o.planarDistanceToGroundRatio))),t.code.add(s`float getScreenMarkerSize(float lineWidth) {
return markerScale * markerSizePerLineWidth * lineWidth;
}`),t.code.add(y(n,s`
        float getLineWidth(vec3 pos) {
          float size = getSize(${y(i,"pos")});
          float metersPerScreenPixel = max(-pos.z, nearFar[0]) * metersPerRenderUnit * screenPixelSizePerDistance;
          return max(size / metersPerScreenPixel, 1.0) * pixelRatio;
        }
    `,s`
        float getLineWidth(${y(e.lineWidthRequiresPosition,"vec3 pos")}) {
          float size = max(getSize(${y(i,"pos")}), 1.0);
          return ${y(r,"size * pixelRatio * groundMetersToScreenRatio","size * pixelRatio")};
        }
    `)),n?t.uniforms.add(aa,ra,na):t.uniforms.add(Tr),t.code.add(y(n,s`
        float getWorldMarkerSize(vec3 pos) {
          return markerScale * markerSizePerLineWidth * getSize(${y(i,"pos")}) * 0.5 / metersPerRenderUnit;
        }
      `,s`
        float getWorldMarkerSize(vec3 pos) {
          float distanceToCamera = length(pos);
          float screenToWorldRatio = renderPixelSizePerDistance * distanceToCamera * 0.5;
          return getScreenMarkerSize(getLineWidth(${y(i,"pos")})) * screenToWorldRatio;
        }
      `)),t.constants.add("maxSegmentLengthFraction","float",.45),t.code.add(y(n,s`bool areWorldMarkersHidden(vec3 pos, vec3 other) {
return getWorldMarkerSize(pos) > maxSegmentLengthFraction * length(pos - other);
}`,s`
        bool areWorldMarkersHidden(vec3 pos, vec3 other) {
          vec3 midPoint = mix(pos, other, 0.5);
          float distanceToCamera = length(midPoint);
          float screenToWorldRatio = renderPixelSizePerDistance * distanceToCamera * 0.5;
          float worldMarkerSize = getScreenMarkerSize(getLineWidth(${y(i,"pos")})) * screenToWorldRatio;
          float segmentLen = length(pos - other);
          return worldMarkerSize > maxSegmentLengthFraction * segmentLen;
        }
      `))}const Fo=.1,ss=We(1),os=We(1),Eo=1e3,Ao=!1,Ro=3,Vo=1,Io=27e6,Wo=501,Mo=256,No=3,Uo=2,jo=2;function ls(a,e){let{animation:t}=e,{varyings:i,vertex:r,fragment:n}=a;i.add("vTimeStamp","float"),i.add("vFirstTime","float"),i.add("vLastTime","float"),i.add("vTransitionType","float"),r.main.add(s`vTimeStamp = animatedAlphaTimeStamps.x;
vFirstTime = animatedAlphaTimeStamps.y;
vLastTime = animatedAlphaTimeStamps.z;
vTransitionType = animatedAlphaTimeStamps.w;`),t===3&&n.constants.add("decayRate","float",2.3),n.code.add(s`
    float getTrailOpacity(float x) {
      if (x < 0.0) {
        return 0.0;
      }

      ${cs(t)}
    }`),n.uniforms.add(new Z("timeElapsed",o=>o.timeElapsed),new Z("trailLength",o=>o.trailLength),new Z("speed",o=>o.animationSpeed),new wr("startEndTime",o=>le(ds,o.startTime,o.endTime))),n.constants.add("fadeInTime","float",os),n.constants.add("fadeOutTime","float",ss),n.constants.add("incomingTransition","int",0),n.constants.add("outgoingTransition","int",2),n.code.add(s`float fadeIn(float x) {
return smoothstep(0.0, fadeInTime, x);
}
float fadeOut(float x) {
return isinf(fadeOutTime) ? 1.0 : smoothstep(fadeOutTime, 0.0, x);
}
void updateAlphaIf(inout float alpha, bool condition, float newAlpha) {
alpha = condition ? min(alpha, newAlpha) : alpha;
}
float animatedAlpha() {
float startTime = startEndTime[0];
float endTime = startEndTime[1];
float totalTime = vLastTime - vFirstTime;
float actualFadeOutTime = min(fadeOutTime * speed, trailLength);
float longStreamlineThreshold = (fadeInTime + 1.0) * speed + actualFadeOutTime;
bool longStreamline = totalTime > longStreamlineThreshold;
float totalTimeWithFadeOut = longStreamline && actualFadeOutTime != trailLength ? totalTime : totalTime + actualFadeOutTime;
float fadeOutStartTime = longStreamline ? totalTime - actualFadeOutTime : totalTime;
float originTime =  -vFirstTime;
float actualEndTime = int(vTransitionType) == outgoingTransition ? min(endTime, startTime + vLastTime / speed) : endTime;
if (speed == 0.0) {
float alpha = getTrailOpacity((totalTimeWithFadeOut - (vTimeStamp - vFirstTime)) / trailLength);
updateAlphaIf(alpha, !isinf(actualEndTime), fadeOut(timeElapsed - actualEndTime));
updateAlphaIf(alpha, true, fadeIn(timeElapsed - startTime));
return alpha;
}
float relativeStartTime = mod(startTime, totalTimeWithFadeOut);
float shiftedTimeElapsed = timeElapsed - relativeStartTime + originTime;
float headRelativeToFirst = mod(shiftedTimeElapsed * speed, totalTimeWithFadeOut);
float vRelativeToHead = headRelativeToFirst - originTime - vTimeStamp;
float vAbsoluteTime = timeElapsed - vRelativeToHead / speed;
if (startTime > timeElapsed) {
return 0.0;
}
float alpha = getTrailOpacity(vRelativeToHead / trailLength);
updateAlphaIf(alpha, true, fadeIn(timeElapsed - startTime));
updateAlphaIf(alpha, !isinf(actualEndTime), fadeOut(timeElapsed - actualEndTime));
updateAlphaIf(alpha, int(vTransitionType) != incomingTransition, step(startTime, vAbsoluteTime));
updateAlphaIf(alpha, headRelativeToFirst > fadeOutStartTime, fadeOut((headRelativeToFirst - fadeOutStartTime) / speed));
alpha *= fadeIn(vTimeStamp - vFirstTime);
return alpha;
}`)}function cs(a){switch(a){case 2:return"return x >= 0.0 && x <= 1.0 ? 1.0 : 0.0;";case 3:return`float cutOff = exp(-decayRate);
        return (exp(-decayRate * x) - cutOff) / (1.0 - cutOff);`;default:return"return 1.0;"}}const ds=J();function ps(a){switch(a.elementType){case"float":switch(a.elementCount){case 1:return s`float`;case 2:return s`vec2`;case 3:return s`vec3`;case 4:return s`vec4`;case 9:return s`mat3`;default:a.elementCount}break;case"int":switch(a.elementCount){case 1:return s`int`;case 2:return s`ivec2`;case 3:return s`ivec3`;case 4:return s`ivec4`;case 9:throw Error("Invalid element count 9 for type int");default:a.elementCount}break;case"uint":switch(a.elementCount){case 1:return s`uint`;case 2:return s`uvec2`;case 3:return s`uvec3`;case 4:return s`uvec4`;case 9:throw Error("Invalid element count 9 for type uint");default:a.elementCount}break;default:a.elementType}throw Error("unsupported field")}const Pa=new dt("constNaN",()=>NaN,{supportsNaN:!0});let Bt=class extends fr{constructor(e){super(),this.supportNaN=e}};S([x()],Bt.prototype,"supportNaN",void 0);function us(a,e){let t=e?.supportNaN;t&&(a.uniforms.add(Pa),a.code.add(s`bool bitsEncodeFloat16NaN(highp uint bits) {
const highp uint nanExponent = 0x00007c00u;
highp uint exponent = bits & nanExponent;
highp uint mantissa = bits & 0x000003ffu;
return exponent == nanExponent && mantissa != 0u;
}`)),a.code.add(s`
    mediump float unpackHalf1x16(highp uint bits) {
      ${y(t,s`
        if (bitsEncodeFloat16NaN(bits)) {
          return constNaN;
        }`)}
      return unpackHalf2x16(bits).x;
    }`),a.code.add(s`
    mediump vec2 unpackHalf2x16NaNSupport(highp uint bits) {
      vec2 result = unpackHalf2x16(bits);
      ${y(t,s`
        if (bitsEncodeFloat16NaN(bits)) {
          result.x = constNaN;
        }
        if (bitsEncodeFloat16NaN(bits >> ${s.uint(ge[2])})) {
          result.y = constNaN;
        }
        `)}
      return result;
    }`)}function fs(a,e){let t=e?.supportNaN;t&&(a.uniforms.add(Pa),a.code.add(s`bool bitsEncodeFloat32NaN(highp uint bits) {
const highp uint nanExponent = 0x7f800000u;
highp uint exponent = bits & nanExponent;
highp uint mantissa = bits & 0x007fffffu;
return exponent == nanExponent && mantissa != 0u;
}`)),a.code.add(s`
    highp float unpackFloat1x32(highp uint bits) {
      ${y(t,s`
        if (bitsEncodeFloat32NaN(bits)) {
          return constNaN;
        }`)}
      return uintBitsToFloat(bits);
    }`)}function hs(a){a.code.add(s`mediump int unpackInt1x16(highp uint bits) {
highp uint signExtendedBits = (bits & 0x8000u) != 0u ? (bits | 0xffff0000u) : bits;
return int(signExtendedBits);
}`)}function ms(a,e){let{fieldType:t}=a,i=Ss[t];return`${i(xs(a,e))}`}function Ke(a,e){let t=[];for(let i of a){let r=s`unpackFloat1x32(${i})`;t.push(r)}return t.join(e)}const gs=a=>s`${a[0]}`,vs=a=>s`uvec4(${a.join(", ")})`,xi=a=>s`${a[0]}`,$i=a=>{let e=a[0],t=s`uvec4(${s.uint(ge[0])}, ${s.uint(ge[1])}, ${s.uint(ge[2])}, ${s.uint(ge[3])})`,i=s`uvec4(${s.hexuint(Ta[1])})`;return s`((uvec4(${e}) >> ${t}) & ${i})`},Ss={u8:xi,u32:gs,vec4u32:vs,unorm8:a=>s`(float(${xi(a)})/${s.float(qt)})`,vec4unorm8:a=>s`(vec4(${$i(a)})/${s.float(qt)})`,snorm16:a=>s`unpackSnorm2x16(${a[0]}).x`,vec2snorm16:a=>s`unpackSnorm2x16(${a[0]})`,f16:a=>s`unpackHalf1x16(${a[0]})`,vec4f16:a=>s`vec4(unpackHalf2x16NaNSupport(${a[0]}), unpackHalf2x16NaNSupport(${a[1]}))`,f32:a=>s`unpackFloat1x32(${a[0]})`,vec4u8:$i,vec2f32:a=>s`vec2(${Ke(a,", ")})`,vec3f32:a=>s`vec3(${Ke(a,", ")})`,vec4f32:a=>s`vec4(${Ke(a,", ")})`,mat3f32:a=>s`mat3(${Ke(a,`,
`)})`};function xs(a,e){let{byteOffset:t,byteSize:i}=a,r=e.channelByteStride,n=e.byteStride,o=Math.ceil(i/vt),l=$s[e.channels],c=[];for(let d=0;d<o;++d){let p=d*vt,u=t+p,h=i-p,v=Math.min(h,vt),m=0,g=[];for(;m<v;){let $=u+m,f=Math.floor($/n),b=$%n,C=Math.floor(b/r),w=b%r,T=r-w,z=v-m,A=Math.min(T,z),O=s`texel${s.int(f)}${l[C]}`,R=A===4?"":s` & ${s.hexuint(Ta[A])}`,_=w===0?"":s` >> ${s.uint(ge[w])}`,L=s`((${O}${_})${R})`,D=m===0?"":s` << ${s.uint(ge[m])}`,F=s`(${L})${D}`;g.push(F),m+=A}c.push(s`(${g.join(" | ")})`)}return c}const vt=4,ge=[0,8,16,24],Ta=[0,255,65535,16777215,4294967295],$s={1:[s``],2:[s`.x`,s`.y`],4:[s`.x`,s`.y`,s`.z`,s`.w`]},ys=new Bt(!0),bs=new Bt(!1);let Ds=class{constructor(e,t){this._shader=e,this._namespace=t,this._used=new Map}getItemSuffix(e){return e===0?"":`${e<0?"Minus":"Plus"}${Math.abs(e)}`}getItemDataName(e=0){return`${this._namespace}ItemData${this.getItemSuffix(e)}`}getStructName(e=0){return`${this._namespace}TextureBackedBufferItemData${this.getItemSuffix(e)}`}getFetchName(e=0){return`${this._namespace}fetchTextureBackedBufferItemData${this.getItemSuffix(e)}`}getStrideName(){return`${this._namespace}tbbStride`}getTextureAttribute(e,t=0){let i=this._used,r=this.getItemDataName(t),n=i.get(t);return n??(n=new Set,i.set(t,n)),n.add(e),s`${r}.${e}`}generateVertexCode(e){let{_shader:t,_used:i}=this,r=new fi(t.vertex);for(let n of i.keys())this._generateFetchFunction(n,r,e);return r.generateSource()}generateVertexMainCode(e){let{_shader:t,_used:i}=this,r=new fi(t.vertex);for(let n of i.keys())this._generateFetchFunctionCall(n,r,e);return r.generateSource()}_generateFetchFunctionCall(e,t,i){let{itemIndexExpression:r}=i,n=this._used.get(e);if(n==null||n.size===0)return;let o=this.getItemDataName(e),l=this.getFetchName(e);t.add(s`${o} = ${l}(${r});`)}_getIndexOffset(e=0){return e===0?s``:s`${e<0?"-":"+"}${s.uint(Math.abs(e))}`}_generateFetchFunction(e,t,i){let{bufferUniform:r,layout:n}=i,{texelFormatInfo:o}=n,l=this._used.get(e);if(l==null||l.size===0)return;let c=this.getStrideName(),d=this.getStructName(e),p=this.getItemDataName(e),u=this.getFetchName(e),h=this._getIndexOffset(e),v=[];for(let f of n.fields.values())l.has(f.name)&&v.push(f);if(v.length===0)return;let m=[];for(let f=0;f<n.texelStride;++f)m.push(!1);for(let f of v)for(let b=0;b<f.numTexels;++b)m[f.startTexel+b]=!0;t.add(s`
  struct ${d} {`);for(let f of v)t.add(s`\t${ps(f)} ${f.name};`);t.add(s`};`),t.add(s`\n${d} ${u}( highp uint baseIndex ) {
    ${d} itemData;
    highp uint index = (baseIndex${h}) * ${c};
    highp uint rowWidth = uint(textureSize(${r.name}, 0).x);
    int coordX = int(index % rowWidth);
    int coordY = int(index / rowWidth);\n`);let g=Ts[o.channels],$=ws[o.channels];for(let f=0;f<m.length;++f)m[f]!==!1&&t.add(s`highp ${g} texel${s.int(f)} = texelFetch(${r.name}, ivec2(coordX + ${s.int(f)}, coordY), 0)${$};`);for(let f of v)t.add(s`itemData.${f.name} = ${ms(f,o)};`);t.add(s`return itemData;\n}`),t.add(s`${d} ${p};`)}},Ps=class{constructor(e){this._parameters=e,this.moduleId=Gi(),this.namespace=`_tbb_${this.moduleId}_`}createBuilder(e,t){let i=null,r=n=>{i=this._buildTextureBackedBufferShaderCode(n)};return t?e.include(r,t):e.include(r),se(i!=null,"Valid builder expected."),i}_buildTextureBackedBufferShaderCode(e){let{namespace:t,_parameters:i}=this,{bufferUniform:r,layout:n}=i,o=i.enableNaNSupport?ys:bs,{vertex:l}=e,c=new Ds(e,t);l.include(fs,o),l.include(us,o),l.include(hs);let d=c.getStrideName(),p=c.getStructName(),u=c.getFetchName(),h=c.getItemDataName();for(let v of[d,p,u,h])se(v.length<1024,"Identifiers do not have a valid length");return l.constants.add(d,"uint",n.texelStride),l.uniforms.add(r),l.code.add(()=>c.generateVertexCode(i)),l.main.add(()=>c.generateVertexMainCode(i)),c}};const Ts={1:s`uint`,2:s`uvec2`,4:s`uvec4`},ws={1:s`.x`,2:s`.xy`,4:""};let Cs=class extends hr{constructor(e,t){super(e,"usampler2D",2,(i,r,n)=>i.bindTexture(e,t(r,n)))}};function wa(a){return vn().u32("textureElementIndex",{integer:!0}).vec2f16("lineParameters")}const zs=[{type:"vec3f32",name:"position"},{type:"f32",name:"u0"}];function Ca(a){let e=[...zs];return a.hasVVColor?e.push({type:"f32",name:"colorFeatureAttribute"}):e.push({type:"vec4unorm8",name:"color"}),a.hasVVSize?e.push({type:"f32",name:"sizeFeatureAttribute"}):e.push({type:"f32",name:"size"}),a.hasVVOpacity&&e.push({type:"f32",name:"opacityFeatureAttribute"}),sa()&&e.push({type:"vec4unorm8",name:"olidColor"}),a.hasAnimation&&e.push({type:"vec4f16",name:"timeStamps"}),new On(e)}const Os=new Cs("componentTextureBuffer",a=>a.textureBuffer);function _s(a){return new Ps({layout:Ca(a),itemIndexExpression:"textureElementIndex",bufferUniform:Os})}const za=1;function Oa(a){let e=new zn,{attributes:t,varyings:i,vertex:r,fragment:n}=e,{applyMarkerOffset:o,draped:l,shadingEnabled:c,output:d,capType:p,stippleEnabled:u,falloffEnabled:h,wireframe:v,innerColorEnabled:m,hasAnimation:g,hasScreenSizePerspective:$,worldSized:f,imagePattern:b,useFlatJoinVarying:C}=a,w=p===2,T=u&&w,z=h||T,A=u||w,O=f&&!l,R=a.usePerspectiveCorrectStipple,_=_s(a).createBuilder(e,a);r.inputs.add("position",()=>_.getTextureAttribute("position")),a.hasVVSize?r.inputs.add("sizeFeatureAttribute",()=>_.getTextureAttribute("sizeFeatureAttribute")):r.inputs.add("size",()=>_.getTextureAttribute("size")),a.hasVVOpacity&&r.inputs.add("opacityFeatureAttribute",()=>_.getTextureAttribute("opacityFeatureAttribute")),a.hasVVColor?r.inputs.add("colorFeatureAttribute",()=>_.getTextureAttribute("colorFeatureAttribute")):r.inputs.add("color",()=>_.getTextureAttribute("color")),n.include(fn),e.include(In,a),e.include(Yn,a),d===11?(e.varyings.add("objectAndLayerIdColorVarying","vec4"),r.code.add(s`
      vec4 getOlidColor() {
        return ${_.getTextureAttribute("olidColor")};
      }

      void forwardObjectAndLayerIdColor() {
        objectAndLayerIdColorVarying = getOlidColor();
      }
    `),n.code.add(s`void outputObjectAndLayerIdColor() {
fragColor = objectAndLayerIdColorVarying;
}`)):(r.code.add(s`void forwardObjectAndLayerIdColor() {}`),n.code.add(s`void outputObjectAndLayerIdColor() {}`));let L=o&&!l;if(L&&e.include(ns,a),Cr(r,a),l&&(f||u)){let D=f?"groundMetersToScreenRatio":"planarDistanceToScreenRatio";r.uniforms.add(new dt(D,F=>1/(F.screenToPlanarDistanceRatio*(f?F.planarDistanceToGroundRatio:1))))}return O&&r.uniforms.add(ra,na),r.uniforms.add(zr,aa,Or,new Z("miterLimit",D=>D.join==="miter"?D.miterLimit:0)),r.constants.add("LARGE_HALF_FLOAT","float",65500),r.constants.add("EPS","float",.001),r.constants.add("NUM_JOIN_SUBDIVISIONS","float",a.numJoinSubdivisions),t.add("textureElementIndex","uint"),t.add("lineParameters","vec2"),i.add("vColor","vec4"),i.add("vpos","vec3",{invariant:!0}),i.add("vLineDistance","float"),i.add("vLineWidth","float"),C?i.add("vIsInsideJoin","int",{flat:!0}):i.add("vIsInsideJoin","float"),i.add("vStretchFactor","float"),i.add("vJoinCenterLineSDFs","vec2"),O&&i.add("vJoinLineWidths","vec2"),i.add("vSubdivisionFactor","float"),u&&i.add("vLineSizeInv","float"),z&&i.add("vLineDistanceNorm","float"),w&&(i.add("vSegmentSDF","float"),i.add("vReverseSegmentSDF","float")),r.code.add(s`vec3 perpendicular(vec3 v) {
return vec3(v.y, -v.x, 0.0);
}
float nearPlaneInterpolationFactor(float nearPlaneDistance, vec4 start, vec4 end) {
return (-nearPlaneDistance - start.z) / (end.z - start.z);
}
vec3 rotateZ(vec3 v, float a) {
float s = sin(a);
float c = cos(a);
mat2 m = mat2(c, -s, s, c);
return vec3(m * v.xy, v.z);
}`),r.code.add(s`vec4 projectAndScale(vec4 pos) {
vec4 posNdc = proj * pos;
posNdc.xy *= viewport.zw / posNdc.w;
posNdc.z /= posNdc.w;
return posNdc;
}`),r.code.add(s`
    void clip(
      inout vec4 pos,
      inout vec4 prev,
      inout vec4 next,
      ${y(R,s`inout float u0, inout float prevU0, inout float nextU0,`)}
      bool isStartVertex
    ) {
      float adjustedNearPlaneDistance = nearFar[0] * 0.99;

      if (pos.z > -nearFar[0]) {
        // Current position behind near plane, so we need to clip
        if (!isStartVertex) {
          if (prev.z < -nearFar[0]) {
            // Previous position in front of near plane
            float clipFactor = nearPlaneInterpolationFactor(adjustedNearPlaneDistance, prev, pos);
            ${y(R,s`u0 = mix(prevU0, u0, clipFactor); nextU0 = u0;`)}
            pos = mix(prev, pos, clipFactor);
            next = pos;
          } else {
            pos = vec4(0.0, 0.0, 0.0, 1.0);
          }
        } else {
          if (next.z < -nearFar[0]) {
            // Next position in front of near plane
            float clipFactor = nearPlaneInterpolationFactor(adjustedNearPlaneDistance, pos, next);
            ${y(R,s`u0 = mix(u0, nextU0, clipFactor); prevU0 = u0;`)}
            pos = mix(pos, next, clipFactor);
            prev = pos;
          } else {
            pos = vec4(0.0, 0.0, 0.0, 1.0);
          }
        }
      } else {
        // Current position visible
        if (prev.z > -nearFar[0]) {
          // Previous position behind near plane
          float clipFactor = nearPlaneInterpolationFactor(adjustedNearPlaneDistance, pos, prev);
          ${y(R,s`prevU0 = mix(u0, prevU0, clipFactor);`)}
          prev = mix(pos, prev, clipFactor);
        }

        if (next.z > -nearFar[0]) {
          // Next position behind near plane
          float clipFactor = nearPlaneInterpolationFactor(adjustedNearPlaneDistance, next, pos);
          ${y(R,s`nextU0 = mix(nextU0, u0, clipFactor);`)}
          next = mix(next, pos, clipFactor);
        }
      }
    }
  `),kt(r),r.constants.add("aaWidth","float",1),n.constants.add("aaWidth","float",1),r.main.add(s`
    vec3 position = ${_.getTextureAttribute("position")};
    float u0 = ${_.getTextureAttribute("u0")};
    ${y(f,s`
        float prevU0 = ${_.getTextureAttribute("u0",-1)};
        float nextU0 = ${_.getTextureAttribute("u0",1)};
        ${y(!l,s`
            u0 *= metersPerRenderUnit;
            prevU0 *= metersPerRenderUnit;
            nextU0 *= metersPerRenderUnit;
          `)}
      `)}

    // unpack values from vertex type
    float vertexType = abs(lineParameters.y);
    ${y(!C,s`
      bool isInsideJoin = vertexType > 8.0;
      vertexType -= isInsideJoin ? 8.0 : 0.0;
    `)}
    float lineSide = sign(lineParameters.y);
    bool isStartVertex = vertexType == 2.0 || vertexType == 4.0;
    vec3 prevPosition = ${_.getTextureAttribute("position",-1)};
    vec3 nextPosition = ${_.getTextureAttribute("position",1)};

    // Check for special value of lineParameters.y which is used by the Renderer when graphics are removed before the
    // VBO is recompacted. If this is the case, then we just project outside of clip space.
    if (lineParameters.y == 0.0) {
      gl_Position = ${xn};
    }
    else {
      vec4 pos  = view * vec4(position, 1.0);
      vec4 prev = view * vec4(prevPosition, 1.0);
      vec4 next = view * vec4(nextPosition, 1.0);

      bool isJoin = vertexType < 3.0;
  `),L&&r.main.add(s`vec4 other = isStartVertex ? next : prev;
bool markersHidden = areWorldMarkersHidden(pos.xyz, other.xyz);
if (!isJoin && !markersHidden) {
pos.xyz += normalize(other.xyz - pos.xyz) * getWorldMarkerSize(pos.xyz) * 0.5;
}`),e.include(jn),O&&r.code.add(s`vec2 computePerspectiveInnerJoin(
vec2 leftDirection,
vec2 rightDirection,
float leftLength,
float rightLength,
float previousWidth,
float currentWidth,
float nextWidth,
float lineSide,
bool isStartVertex
) {
vec2 leftNormal = vec2(leftDirection.y, -leftDirection.x) * lineSide;
vec2 rightNormal = vec2(rightDirection.y, -rightDirection.x) * lineSide;
vec2 segmentOffset = (isStartVertex ? rightNormal : leftNormal) * currentWidth;
if (min(leftLength, rightLength) <= EPS) {
return segmentOffset;
}
vec2 leftEdge = leftDirection + leftNormal * ((currentWidth - previousWidth) / leftLength);
vec2 rightEdge = rightDirection + rightNormal * ((nextWidth - currentWidth) / rightLength);
vec2 offset = (rightNormal - leftNormal) * currentWidth;
float determinant = leftEdge.x * rightEdge.y - leftEdge.y * rightEdge.x;
float determinantScale = length(leftEdge) * length(rightEdge);
const float parallelTolerance = EPS * EPS;
if (!(abs(determinant) > parallelTolerance * determinantScale)) {
return segmentOffset;
}
float leftDistance = (offset.x * rightEdge.y - offset.y * rightEdge.x) / determinant;
float rightDistance = (offset.x * leftEdge.y - offset.y * leftEdge.x) / determinant;
if (!(leftDistance >= -leftLength && leftDistance <= 0.0 &&
rightDistance >= 0.0 && rightDistance <= rightLength)) {
return segmentOffset;
}
return leftNormal * currentWidth + leftDistance * leftEdge;
}`),O&&r.code.add(s`float perspectiveWidthAtOffset(vec2 offset, vec2 segment, float widthAtOrigin, float widthChange) {
float segmentFraction = dot(offset, segment) / max(dot(segment, segment), EPS * EPS);
return widthAtOrigin + segmentFraction * widthChange;
}`),r.code.add(s`
    vec2 computeJoinAndCapDisplacement(
      bool isJoin,
      bool isStartVertex,
      inout vec3 left,
      inout vec3 right,
      float lineSide,
      float lineWidth,
      ${y(O,"vec2 neighborWidths,")}
      float subdivisionFactor,
      float perspectiveDivisor
    ) {
      float leftLen = length(${y(O,s`left.xy`,s`left`)});
      float rightLen = length(${y(O,s`right.xy`,s`right`)});
      left = leftLen > EPS ? left / leftLen : vec3(0.0);
      right = rightLen > EPS ? right / rightLen : vec3(0.0);

      vec3 capDisplacementDir = vec3(0.0);
      vec3 joinDisplacementDir = vec3(0.0);
      float displacementLen = lineWidth;
      float miterDisplacementLen = lineWidth;
      float innerDisplacementLen = lineWidth;
      bool isOutside = false;
      ${y(O,"vec2 innerDisplacement = vec2(0.0);")}

      if (isJoin) {
        // Determine if the vertex is on the outside or inside of the join.
        isOutside = (left.x * right.y - left.y * right.x) * lineSide > 0.0;

        // Compute the miter join position first.
        ${y(O,s`
            vec2 bisector = left.xy + right.xy;
            vec2 segmentDirection = isStartVertex ? right.xy : left.xy;
            vec3 joinDirection = vec3(length(bisector) > EPS ? normalize(bisector) : segmentDirection, 0.0);
            joinDisplacementDir = perpendicular(joinDirection);

            if (leftLen > EPS && rightLen > EPS) {
              float nDotSeg = dot(joinDisplacementDir, left);
              displacementLen /= length(nDotSeg * left.xy - joinDisplacementDir.xy);
              miterDisplacementLen = displacementLen;
            }

            innerDisplacement = computePerspectiveInnerJoin(
              left.xy, right.xy, leftLen, rightLen,
              neighborWidths.x, lineWidth, neighborWidths.y,
              isOutside ? -lineSide : lineSide, isStartVertex
            );
            innerDisplacementLen = length(innerDisplacement);
          `,s`
            vec3 joinDirection = normalize(left + right);
            joinDisplacementDir = perpendicular(joinDirection);

            if (leftLen > EPS && rightLen > EPS) {
              float nDotSeg = dot(joinDisplacementDir, left);
              displacementLen /= length(nDotSeg * left - joinDisplacementDir);
              miterDisplacementLen = displacementLen;
              innerDisplacementLen = min(displacementLen, min(leftLen, rightLen) / abs(nDotSeg));

              // Limit displacement of inner vertices.
              if (!isOutside) {
                displacementLen = innerDisplacementLen;
              }
            }
          `)}

        // Compute stretch compensation for feathering.
        ${y(C,s`
          if (subdivisionFactor > 0.0) {
            vIsInsideJoin = 1;
          }
        `)}
        vSubdivisionFactor = isOutside ? subdivisionFactor : 0.5;

        if (miterDisplacementLen > miterLimit * lineWidth) {
          vec2 leftScreenDir = left.xy;
          vec2 rightScreenDir = right.xy;
          float leftScreenLen = length(leftScreenDir);
          float rightScreenLen = length(rightScreenDir);

          if (leftScreenLen > EPS && rightScreenLen > EPS) {
            leftScreenDir /= leftScreenLen;
            rightScreenDir /= rightScreenLen;

            /**
             * Feathering AA needs special considerations on join triangles because these can get stretched a lot at acute angles.
             * We use the triangle height to determine by how much they get stretched.
             */
            float theta = acos(clamp(dot(leftScreenDir, rightScreenDir), -1.0, 1.0));
            /**
             * The argument of cos here is half the angle of a join triangle.
             * We start with one triangle, and every subdivision adds another triangle.
             */
            float subdividedTriangleHeight = (innerDisplacementLen + lineWidth) * cos(theta / (2.0 + 2.0 * NUM_JOIN_SUBDIVISIONS));
            float bevelTriangleHeight = innerDisplacementLen + lineWidth * cos(theta * 0.5);
            float triangleHeight = NUM_JOIN_SUBDIVISIONS > 0.0 ? subdividedTriangleHeight : bevelTriangleHeight;
            vStretchFactor = noPerspectiveWrite(max(triangleHeight / (2.0 * lineWidth), 1.0), perspectiveDivisor);
          }
        }

        if (isOutside && displacementLen > miterLimit * lineWidth) {
          ${y(a.roundJoins,s`
              vec3 startDir = perpendicular(leftLen < EPS ? right : left);
              vec3 endDir = perpendicular(rightLen < EPS ? left : right);
              float factor = ${u?s`min(1.0, subdivisionFactor * ((NUM_JOIN_SUBDIVISIONS + 1.0) / NUM_JOIN_SUBDIVISIONS))`:s`subdivisionFactor`};

              float rotationAngle = acos(clamp(dot(startDir.xy, endDir.xy), -1.0, 1.0));
              joinDisplacementDir = rotateZ(startDir, -lineSide * factor * rotationAngle);
            `,s`
              /**
               * Convert to bevel join if miterLimit is exceeded.
               * Here vertices with a subdivisionFactor > 0 are either START vertices or
               * an additional END vertex to fix line pattern interpolation.
               * The additional vertex is considered to be the END of the previous segment.
               * However, it is pushed to the position of the START of the next segment,
               * so that the entire bevel join will be part of the first segment, pattern-wise.
               */
              vec3 startDir = perpendicular(leftLen < EPS ? right : left);
              vec3 endDir = perpendicular(rightLen < EPS ? left : right);

              ${y(u,s`joinDisplacementDir = (isStartVertex || subdivisionFactor > 0.0) ? endDir : startDir;`,s`joinDisplacementDir = mix(startDir, endDir, subdivisionFactor);`)}
            `)}
          displacementLen = lineWidth;
        }
      } else {
        joinDisplacementDir = perpendicular(isStartVertex ? right : left);
        ${p===0?"":s`capDisplacementDir = vec3((isStartVertex ? -right : left).xy, 0.0);`}
      }

      ${y(O,s`
        if (isJoin && !isOutside) {
          return innerDisplacement;
        }
      `)}
      return (joinDisplacementDir.xy * lineSide + capDisplacementDir.xy) * displacementLen;
    }
  `),r.main.add(s`
      clip(pos, prev, next, ${y(R,s`u0, prevU0, nextU0,`)} isStartVertex);

      vec3 clippedPos = pos.xyz;
      vec3 clippedCenter = mix(pos.xyz, isStartVertex ? next.xyz : prev.xyz, 0.5);

      pos = projectAndScale(pos);
      next = projectAndScale(next);
      prev = projectAndScale(prev);

      vec3 left = (pos.xyz - prev.xyz);
      vec3 right = (next.xyz - pos.xyz);

      float lineSize = getSize(${y($,"clippedPos")});
      ${y(u&&$,"float patternLineSize = getSize(clippedCenter);")}
      ${y(u&&!$,"float patternLineSize = lineSize;")}

      ${y(f,s`
          ${y(l,s`float lineSizeScreen = lineSize * groundMetersToScreenRatio;`,s`
              float widthPerInverseDepth = lineSize / (metersPerRenderUnit * screenPixelSizePerDistance);
              float lineSizeScreen = widthPerInverseDepth / max(-clippedPos.z, nearFar[0]);
            `)}
          float lineWidth = lineSizeScreen * pixelRatio + aaWidth;
        `,s`
          float lineWidth = lineSize * pixelRatio + aaWidth;
        `)}

      vLineWidth = noPerspectiveWrite(lineWidth, pos.w);
      ${u?s`vLineSizeInv = noPerspectiveWrite(1.0 / ${f?"lineSize":"max(lineSize, 1.0)"}, pos.w);`:""}
  `),A&&r.main.add(s`
      float isEndVertex = float(!isStartVertex);
      vec3 segmentOrigin = mix(pos.xyz, prev.xyz, isEndVertex);
      vec3 segment = mix(right, left, isEndVertex);
      ${w?s`vec3 segmentEnd = mix(next.xyz, pos.xyz, isEndVertex);`:""}
    `),r.main.add(s`
    vIsInsideJoin = ${C?s`0`:s`float(isInsideJoin)`};
    vStretchFactor = 1.0;
    vSubdivisionFactor = 0.0;
    vJoinCenterLineSDFs = vec2(LARGE_HALF_FLOAT);

    ${y(O,s`
        vec2 neighborWidths = widthPerInverseDepth / max(vec2(prev.w, next.w), vec2(nearFar[0])) * pixelRatio + aaWidth;
      `)}

    vec2 displacementXY = computeJoinAndCapDisplacement(
      isJoin,
      isStartVertex,
      left,
      right,
      lineSide,
      lineWidth,
      ${y(O,"neighborWidths,")}
      lineParameters.x,
      pos.w
    );
    ${y(O,s`
        // Feathering must use each strip's width at the displaced vertex, not at the original join.
        float leftWidth = perspectiveWidthAtOffset(displacementXY, pos.xy - prev.xy, lineWidth, lineWidth - neighborWidths.x);
        float rightWidth = perspectiveWidthAtOffset(displacementXY, next.xy - pos.xy, lineWidth, neighborWidths.y - lineWidth);
        // Match vJoinCenterLineSDFs: right first, selected when vSubdivisionFactor > 0.5.
        vJoinLineWidths = noPerspectiveWrite(vec2(rightWidth, leftWidth), pos.w);
      `)}
    vec3 segmentDirection = isStartVertex ? right : left;

    /**
     * To prevent z-fighting between layers, we also adjust the z value.
     * We want to ensure that the orientation of the final triangles is the same, regardless of the line width.
     * To do so, the below formula projects the xy displacement onto the original segment direction
     * to find the z-offset necessary so the triangle orientation is independent of the width.
     */
    float displacementZ = dot(displacementXY, segmentDirection.xy) / dot(segmentDirection.xy, segmentDirection.xy) * segmentDirection.z;
    vec3 displacement = vec3(displacementXY, displacementZ);

    float lineDistNorm = noPerspectiveWrite(lineSide, pos.w);

    vLineDistance = lineWidth * lineDistNorm;
    ${z?s`vLineDistanceNorm = lineDistNorm;`:""}

    pos.xyz += displacement;
  `),r.main.add(s`if (isJoin) {
vec2 joinCenterToVertex = displacementXY;
vec2 leftCenterlineDir = left.xy;
vec2 rightCenterlineDir = right.xy;
float leftCenterlineLen = length(leftCenterlineDir);
float rightCenterlineLen = length(rightCenterlineDir);
leftCenterlineDir = leftCenterlineLen > EPS ? leftCenterlineDir / leftCenterlineLen : vec2(1.0, 0.0);
rightCenterlineDir = rightCenterlineLen > EPS ? rightCenterlineDir / rightCenterlineLen : leftCenterlineDir;
vJoinCenterLineSDFs = noPerspectiveWrite(
vec2(
dot(vec2(rightCenterlineDir.y, -rightCenterlineDir.x), joinCenterToVertex),
dot(vec2(leftCenterlineDir.y, -leftCenterlineDir.x), joinCenterToVertex)
),
pos.w
);
}`),w&&r.main.add(s`vec2 segmentDir = normalize(segment.xy);
vSegmentSDF = noPerspectiveWrite((isJoin && isStartVertex) ? LARGE_HALF_FLOAT : (dot(pos.xy - segmentOrigin.xy, segmentDir)), pos.w);
vReverseSegmentSDF = noPerspectiveWrite((isJoin && !isStartVertex) ? LARGE_HALF_FLOAT : (dot(pos.xy - segmentEnd.xy, -segmentDir)), pos.w);`),u&&(l?r.main.add(s`float stippleDistanceToScreenRatio = ${f?"groundMetersToScreenRatio":"planarDistanceToScreenRatio"};`):r.main.add(s`vec3 segmentCenter = mix((nextPosition + position) * 0.5, (position + prevPosition) * 0.5, isEndVertex);
float stippleDistanceToScreenRatio = computeWorldToScreenRatio(segmentCenter);`),r.main.add(s`
      float segmentLengthScreenDouble = length(segment.xy);
      float segmentLengthScreen = segmentLengthScreenDouble * 0.5;
      float discreteStippleDistanceToScreenRatio = discretizeStippleDistanceToScreenRatio(stippleDistanceToScreenRatio);
      float segmentLengthRender = ${y(f,s`abs(mix(nextU0 - u0, u0 - prevU0, isEndVertex))`,s`length(mix(nextPosition - position, position - prevPosition, isEndVertex))`)};

      ${y(!l||f,s`
          float segmentStartRender = ${y(f,s`mix(u0, prevU0, isEndVertex)`,s`mix(u0, u0 - segmentLengthRender, isEndVertex)`)};
        `)}

      vStipplePatternStretch = stippleDistanceToScreenRatio / discreteStippleDistanceToScreenRatio;
    `),l?r.main.add(s`float segmentLengthPseudoScreen = segmentLengthScreen / pixelRatio * discreteStippleDistanceToScreenRatio / stippleDistanceToScreenRatio;
float startPseudoScreen = u0 * discreteStippleDistanceToScreenRatio - mix(0.0, segmentLengthPseudoScreen, isEndVertex);`):r.main.add(s`float startPseudoScreen = segmentStartRender * discreteStippleDistanceToScreenRatio;
float segmentLengthPseudoScreen = segmentLengthRender * discreteStippleDistanceToScreenRatio;`),r.uniforms.add(new Z("stipplePatternPixelSize",D=>va(D))),r.main.add(s`
      float patternLength = patternLineSize * stipplePatternPixelSize;
      vec2 stippleDistanceLimits;

      ${y(f,s`
          stippleDistanceLimits = vec2(segmentStartRender, segmentStartRender + segmentLengthRender);
          vStipplePatternStretch = 1.0;

          ${y(b,s`
              // The v-coordinate used in case of an image pattern.
              bool isLeft = lineSide < 0.0;
              vStippleV = isLeft ? 0.0 : 1.0;
            `)}
        `,s`
          // Compute the coordinates at both start and end of the line segment, because we need both to clamp to in the
          // fragment shader
          stippleDistanceLimits = computeStippleDistanceLimits(startPseudoScreen, segmentLengthPseudoScreen, segmentLengthScreen, patternLength);
        `)}

      vStippleDistance = mix(stippleDistanceLimits.x, stippleDistanceLimits.y, isEndVertex);

      // Adjust the coordinate to the displaced position (the pattern is shortened/overextended on the in/outside of
      // joins)
      if (segmentLengthScreenDouble >= EPS) {
        // Project the actual vertex position onto the line segment. Note that the resulting factor is within [0..1]
        // at the original vertex positions, and slightly outside of that range at the displaced positions
        vec3 stippleDisplacement = pos.xyz - segmentOrigin;
        float stippleDisplacementFactor = dot(segment.xy, stippleDisplacement.xy) / (segmentLengthScreenDouble * segmentLengthScreenDouble);

        // Apply this offset to the actual vertex coordinate (can be screen or pseudo-screen space)
        vStippleDistance += (stippleDisplacementFactor - isEndVertex) * (stippleDistanceLimits.y - stippleDistanceLimits.x);
      }

      ${y(R,s`
          float segmentStartInverseW = 1.0 / mix(pos.w, prev.w, isEndVertex);
          float segmentEndInverseW = 1.0 / mix(next.w, pos.w, isEndVertex);
          vStipplePerspective = noPerspectiveWrite(
            vec4(stippleDistanceLimits, segmentStartInverseW, segmentEndInverseW),
            pos.w
          );
        `)}

      // Cancel out perspective-correct interpolation for screen-space stipple distances.
      vStippleLimitsAndCaps.xy = noPerspectiveWrite(stippleDistanceLimits, pos.w);
      vStippleDistance = noPerspectiveWrite(vStippleDistance, pos.w);

      // Disable stipple distance limits on caps
      vStippleLimitsAndCaps.zw = isJoin ? vec2(0.0) :
               isStartVertex ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    `)),r.main.add(s`
      // Convert back into NDC
      pos.xy = (pos.xy / viewport.zw) * pos.w;
      pos.z = pos.z * pos.w;

      vColor = getColor();
      vColor.a = noPerspectiveWrite(vColor.a, pos.w);

      ${v&&!l?"pos.z -= EPS * pos.w;":""}

      // transform final position to camera space for slicing
      vpos = (inverseProjectionMatrix * pos).xyz;
      gl_Position = pos;
      forwardObjectAndLayerIdColor();
    }`),e.include(_r,a),e.include(ha),n.include(Lr),n.include(Fr),n.include(Er,a),n.main.add("discardBySlice(vpos);"),n.code.add(s`
    float lineFeatheringFactor(float lineWidth, float lineDistance) {
      /**
       * Determine whether we are inside the feathering region or not, under
       * consideration of triangle stretch and the distance to the centerline.
       */
      float stretchFactor = float(vIsInsideJoin) > 0.5 ? noPerspectiveRead(vStretchFactor) : 1.0;
      float featherWidth = 2.0;
      // Keep the filter in render-target pixels, including when its two sides overlap on a subpixel stroke.
      float featherStartDistance = lineWidth - featherWidth / stretchFactor;
      float straightLineWidth = ${O?s`noPerspectiveRead(vSubdivisionFactor > 0.5 ? vJoinLineWidths.x : vJoinLineWidths.y)`:"lineWidth"};
      float straightFeatherStartDistance = straightLineWidth - featherWidth;
      float value = abs(lineDistance);
      float feather = (value - featherStartDistance) / (lineWidth - featherStartDistance);
      vec2 joinCenterSDFs = noPerspectiveRead(vJoinCenterLineSDFs);
      float joinCenterDistance = abs(vSubdivisionFactor > 0.5 ? joinCenterSDFs.x : joinCenterSDFs.y);
      float straightFeather = (joinCenterDistance - straightFeatherStartDistance) / featherWidth;
      feather = float(vIsInsideJoin) > 0.5 ? max(feather, straightFeather) : feather;
      float coverage = min(lineWidth - aaWidth, 1.0);
      return clamp(1.0 - feather, 0.0, coverage);
    }
  `),n.main.add(s`
    float lineWidth = noPerspectiveRead(vLineWidth);
    float lineDistance = noPerspectiveRead(vLineDistance);
    ${y(z,s`float lineDistanceNorm = noPerspectiveRead(vLineDistanceNorm);`)}
  `),T&&n.main.add(s`float nominalLineWidth = lineWidth - aaWidth;`),v?n.main.add(s`vec4 albedo = vec4(1.0, 0.0, 1.0, 1.0);
vec4 finalColor = albedo;`):(w&&n.main.add(s`
        float sdf = noPerspectiveRead(min(vSegmentSDF, vReverseSegmentSDF));
        vec2 fragmentPosition = vec2(min(sdf, 0.0), lineDistance);

        float fragmentRadius = length(fragmentPosition);
        float fragmentCapSDF = (fragmentRadius - ${T?"nominalLineWidth":"lineWidth"}) * 0.5; // Divide by 2 to transform from double pixel scale
        float capCoverage = clamp(0.5 - fragmentCapSDF, 0.0, 1.0);

        if (capCoverage < alphaCutoff) {
          discard;
        }
      `),T?n.main.add(s`vec2 stipplePosition = vec2(
min(getStippleCapDistance(), 0.0) * nominalLineWidth,
lineDistance
);
float stippleRadius = length(stipplePosition);
float stippleCapSDF = (stippleRadius - nominalLineWidth) * 0.5;
float stippleCoverage = clamp(0.5 - stippleCapSDF, 0.0, 1.0);
float lineCoverage = min(lineFeatheringFactor(lineWidth, lineDistance), capCoverage);
float stippleAlpha = lineCoverage > 0.0 ? min(stippleCoverage, lineCoverage) / lineCoverage : 0.0;`):n.main.add(s`float stippleAlpha = getStippleAlpha(lineWidth);`),d!==11&&n.main.add(s`discardByStippleAlpha(stippleAlpha, alphaCutoff);`),n.uniforms.add(new Rt("intrinsicColor",D=>D.color)).main.add(s`vec4 color = intrinsicColor * vColor;
color.a = noPerspectiveRead(color.a);`),m&&n.uniforms.add(new Rt("innerColor",D=>D.innerColor??D.color),new Z("innerWidth",(D,F)=>D.innerWidth*F.camera.pixelRatio)).main.add(s`float distToInner = abs(lineDistance) - innerWidth;
float innerAA = clamp(0.5 - distToInner, 0.0, 1.0);
float innerAlpha = innerColor.a + color.a * (1.0 - innerColor.a);
color = mix(color, vec4(innerColor.rgb, innerAlpha), innerAA);`),n.main.add("vec4 albedo = blendStipple(color, stippleAlpha);"),h&&(n.uniforms.add(new Z("falloff",D=>D.falloff)),n.main.add(s`albedo.a *= pow(max(0.0, 1.0 - abs(lineDistanceNorm)), falloff);`)),n.main.add(s`albedo.a *= ${T?"lineCoverage":"lineFeatheringFactor(lineWidth, lineDistance)"};`),g&&(r.main.add(`vec4 animatedAlphaTimeStamps = ${_.getTextureAttribute("timeStamps")};`),e.include(ls,a),n.main.add("albedo.a *= animatedAlpha();")),c?(i.add("vnormal","vec3"),r.include(hn,a),r.main.add("vnormal = getLocalUp(vpos, localOrigin);"),e.include(Un,a),n.main.add("vec4 finalColor = evaluateSceneLightingFragment(vpos, vnormal, albedo);")):n.main.add("vec4 finalColor = albedo;")),n.main.add(s`outputColorHighlightOLID(applySlice(finalColor, vpos), albedo.rgb);`),e}const Ls=Object.freeze(Object.defineProperty({__proto__:null,build:Oa,numRoundJoinSubdivisions:1},Symbol.toStringTag,{value:"Module"}));let Mt=class extends Ar{constructor(a,e){super(a,e,Sn(wa())),this.shader=new Rr(Ls,()=>Xa(()=>Promise.resolve().then(()=>Zs),void 0,import.meta.url)),this.ignoreUnused=!0,this.primitiveType=e.wireframe?Gt.LINES:Gt.TRIANGLE_STRIP}_makePipelineState(a,e){let{output:t,hasOccludees:i}=a;return Ge({blending:Mr(t,!1,a.emissionDimmingPass),depthTest:Wr(t),depthWrite:Ir(a),colorWrite:ht,stencilWrite:i?ai:null,stencilTest:i?e?ii:Vr:null,polygonOffset:He(a)})}initializePipeline(a){if(a.occluder){let{hasOccludees:e}=a;this._occluderPipelineTransparent=Ge({blending:ui,polygonOffset:He(a),depthTest:ri,depthWrite:null,colorWrite:ht,stencilWrite:null,stencilTest:e?Nr:null}),this._occluderPipelineOpaque=Ge({blending:ui,polygonOffset:He(a),depthTest:e?ri:ni,depthWrite:null,colorWrite:ht,stencilWrite:e?jr:null,stencilTest:e?Ur:null}),this._occluderPipelineMaskWrite=Ge({blending:null,polygonOffset:He(a),depthTest:ni,depthWrite:null,colorWrite:null,stencilWrite:e?ai:null,stencilTest:e?ii:null})}return this._occludeePipeline=this._makePipelineState(a,!0),this._makePipelineState(a,!1)}getPipeline(a,e,t){if(t)return this._occludeePipeline;switch(a.occluder){case 11:return this._occluderPipelineTransparent??super.getPipeline(a,e,t);case 10:return this._occluderPipelineOpaque??super.getPipeline(a,e,t);default:a.occluder;case void 0:case null:return this._occluderPipelineMaskWrite??super.getPipeline(a,e,t)}}};Mt=S([Ka("esri.views.3d.webgl-engine.shaders.RibbonLineTechnique")],Mt);let U=class extends oa{constructor(e){super(),this.spherical=e,this.emissionSource=0,this.pbrMode=0,this.draped=!1,this.shadingEnabled=!1,this.worldSized=!1,this.hasScreenSizePerspective=!1,this.hasVVSize=!1,this.hasVVColor=!1,this.hasVVOpacity=!1,this.hasOccludees=!1,this.occluder=!1,this.receiveShadows=!0,this.hasShadowHighlights=!1,this.receiveAmbientOcclusion=!0,this.receiveGlobalIllumination=!0,this.textureCoordinateType=0,this.hasVVInstancing=!1,this.hasSliceTranslatedView=!0,this.overlayEnabled=!1,this.snowCover=!1,this.renderOccluded=!1,this.useCustomDTRExponentForWater=!1,this.hasColorTexture=!1,this.useFillLights=!1}get lineWidthRequiresPosition(){return this.hasScreenSizePerspective||this.worldSized&&!this.draped}};S([x({count:8})],U.prototype,"emissionSource",void 0),S([x({count:8})],U.prototype,"pbrMode",void 0),S([x()],U.prototype,"draped",void 0),S([x()],U.prototype,"shadingEnabled",void 0),S([x()],U.prototype,"worldSized",void 0),S([x()],U.prototype,"hasScreenSizePerspective",void 0),S([x()],U.prototype,"hasVVSize",void 0),S([x()],U.prototype,"hasVVColor",void 0),S([x()],U.prototype,"hasVVOpacity",void 0),S([x()],U.prototype,"hasOccludees",void 0),S([x()],U.prototype,"occluder",void 0),S([x()],U.prototype,"receiveShadows",void 0),S([x()],U.prototype,"hasShadowHighlights",void 0),S([x()],U.prototype,"receiveAmbientOcclusion",void 0),S([x()],U.prototype,"receiveGlobalIllumination",void 0);const Go=16;let M=class extends U{constructor(){super(...arguments),this.capType=0,this.animation=2,this.polygonOffsetIndex=0,this.numJoinSubdivisions=1,this.polygonOffset=0,this.writeDepth=!1,this.transparent=!1,this.enableOITOffset=!0,this.stippleEnabled=!1,this.stippleOffColorEnabled=!1,this.stipplePreferContinuous=!0,this.roundJoins=!1,this.applyMarkerOffset=!1,this.falloffEnabled=!1,this.innerColorEnabled=!1,this.wireframe=!1,this.imagePattern=!1,this.useFlatJoinVarying=!1}get hasAnimation(){return this.animation!==0}get usePerspectiveCorrectStipple(){return this.worldSized&&!this.draped}};S([x({count:3})],M.prototype,"capType",void 0),S([x({count:4})],M.prototype,"animation",void 0),S([x({count:16})],M.prototype,"polygonOffsetIndex",void 0),S([x({count:8})],M.prototype,"numJoinSubdivisions",void 0),S([x({count:5})],M.prototype,"polygonOffset",void 0),S([x()],M.prototype,"writeDepth",void 0),S([x()],M.prototype,"transparent",void 0),S([x()],M.prototype,"enableOITOffset",void 0),S([x()],M.prototype,"stippleEnabled",void 0),S([x()],M.prototype,"stippleOffColorEnabled",void 0),S([x()],M.prototype,"stipplePreferContinuous",void 0),S([x()],M.prototype,"roundJoins",void 0),S([x()],M.prototype,"applyMarkerOffset",void 0),S([x()],M.prototype,"falloffEnabled",void 0),S([x()],M.prototype,"innerColorEnabled",void 0),S([x()],M.prototype,"wireframe",void 0),S([x()],M.prototype,"imagePattern",void 0),S([x()],M.prototype,"useFlatJoinVarying",void 0);class Xo extends Ln{constructor(e,t){super(e,Es),this.produces=new Map([[2,i=>mr(i)||Me(i)&&this.parameters.renderOccluded===8],[3,i=>gr(i)],[10,i=>ei(i)&&this.parameters.renderOccluded===8],[11,i=>ei(i)&&this.parameters.renderOccluded===8],[4,i=>Me(i)&&this.parameters.writeDepth&&this.parameters.renderOccluded!==8],[8,i=>Me(i)&&!this.parameters.writeDepth&&this.parameters.renderOccluded!==8],[18,i=>vr(i)]]),this._configuration=new M(t.state.isGlobal),this._isAssumedMetalDriver=t.stage.renderer.renderContext.rctx.isAssumedMetalDriver}updateConfiguration(e){super.updateConfiguration(e),this._configuration.useFlatJoinVarying=!this._isAssumedMetalDriver;let t=this.parameters.stipplePattern!=null&&this.parameters.stippleTexture!=null&&e.output!==10,i=t&&this.parameters.isImagePattern()&&this._configuration.draped,r=this.parameters.usesWorldSizedWidth(i);this._configuration.polygonOffset=this.parameters.polygonOffset,this._configuration.stippleEnabled=t,this._configuration.stippleOffColorEnabled=t&&this.parameters.stippleOffColor!=null,this._configuration.stipplePreferContinuous=t&&this.parameters.stipplePreferContinuous,this._configuration.numJoinSubdivisions=_a(this.parameters.join,t),this._configuration.hasSlicePlane=this.parameters.hasSlicePlane,this._configuration.roundJoins=this.parameters.join==="round",this._configuration.capType=this.parameters.cap,this._configuration.applyMarkerOffset=this.parameters.markerParameters!=null&&Rs(this.parameters.markerParameters),this._configuration.polygonOffsetIndex=this.parameters.polygonOffsetIndex,this._configuration.writeDepth=this.parameters.writeDepth,this._configuration.innerColorEnabled=this.parameters.innerWidth>0&&this.parameters.innerColor!=null,this._configuration.falloffEnabled=this.parameters.falloff>0,this._configuration.wireframe=this.parameters.wireframe,this._configuration.animation=this.parameters.animation,this._configuration.emissionSource=+!!this.emissions,this._configuration.hasScreenSizePerspective=!!this.parameters.screenSizePerspective&&!r,this._configuration.worldSized=r,this._configuration.imagePattern=i}get visible(){return this.parameters.color[3]>=Ne||this.parameters.stipplePattern!=null&&(this.parameters.stippleOffColor?.[3]??0)>Ne}get emissions(){return this.parameters.emissiveStrength>0?this.parameters.renderOccluded===8?1:2:0}setParameters(e,t){e.animation=this.parameters.animation,super.setParameters(e,t)}intersectRayDraped({attributes:e},t,i,r,n,o,l){if(!t.options.selectionMode)return;let c=this._getLineSize(e,!0),d=i[0],p=i[1],u=yi(c,o,l,this.parameters.usesWorldSizedWidth()),h=Number.MAX_VALUE,v=0;for(let m of bi(de,_e,this.parameters,e)){let g=d-de[0],$=p-de[1],f=_e[0]-de[0],b=_e[1]-de[1],C=f*g+b*$,w=f*f+b*b,T=Ft(C/w,0,1),z=f*T-g,A=b*T-$,O=z*z+A*A;O<h&&(h=O,v=m)}h<u*u&&r(n.distance,n.renderDistance,n.normal,v)}intersectRay(e,t,i,r,n,o){let{options:l,camera:c}=i;if(!l.selectionMode||!e.visible||!c)return;if(!di(t)){Lt.getLogger("esri.views.3d.webgl-engine.materials.RibbonLineMaterial").error("intersection assumes a translation-only matrix");return}let d=this._getLineSize(e.attributes);this.parameters.worldSized?this._intersectRayWithWorldSizedLine(e,t,i,d,o):this._intersectRayWithScreenSizedLine(e,t,i,d,o)}_intersectRayWithScreenSizedLine(e,t,i,r,n){let{camera:o}=i,l=e.attributes,c=l.get("position").data,d=xt;at(d,i.point);let p=r*o.pixelRatio,u=nt*o.pixelRatio,h=p/2+u;X(Ee[0],d[0]-h,d[1]+h,0),X(Ee[1],d[0]+h,d[1]+h,0),X(Ee[2],d[0]+h,d[1]-h,0),X(Ee[3],d[0]-h,d[1]-h,0);for(let g=0;g<4;g++)if(!o.unprojectFromRenderScreen(Ee[g],ne[g]))return;ke(o.eye,ne[0],ne[1],bt),ke(o.eye,ne[1],ne[2],Dt),ke(o.eye,ne[2],ne[3],Pt),ke(o.eye,ne[3],ne[0],Tt);let v=Number.MAX_VALUE,m=0;for(let g of this._forEachTransformedLineSegment(V,I,c,t,Te(this.parameters,l))){if(ee(bt,V)<0&&ee(bt,I)<0||ee(Dt,V)<0&&ee(Dt,I)<0||ee(Pt,V)<0&&ee(Pt,I)<0||ee(Tt,V)<0&&ee(Tt,I)<0)continue;let $=o.projectToRenderScreen(V,Le),f=o.projectToRenderScreen(I,Fe);if($==null||f==null)continue;if($[2]<0&&f[2]>0){fe(te,V,I);let w=o.frustum,T=-ee(w[4],V)/G(te,Yt(w[4]));if(oe(te,te,T),Xt(V,V,te),!o.projectToRenderScreen(V,$))continue}else if($[2]>0&&f[2]<0){fe(te,I,V);let w=o.frustum,T=-ee(w[4],I)/G(te,Yt(w[4]));if(oe(te,te,T),Xt(I,I,te),!o.projectToRenderScreen(I,f))continue}else if($[2]<0&&f[2]<0)continue;$[2]=0,f[2]=0;let b=$e($,f,$t),C=or(b,d);if(!(C>=v)){if(this.parameters.screenSizePerspective){let w=this.computeScreenSizePerspectiveWidth(b,V,I,d,o,r,u);if(C>=w*w)continue}v=C,Y(Ci,V),Y(zi,I),m=g}}if(v<h*h){let{rayBegin:g,rayEnd:$}=i,f=Number.MAX_VALUE;if(lr($e(Ci,zi,$t),$e(g,$,yt),q)){fe(q,q,g);let b=Se(q);oe(q,q,1/b),f=b/ve(g,$)}n(f,f,q,m)}}_intersectRayWithWorldSizedLine(e,t,i,r,n){let{camera:o,ray:l,metersPerRenderUnit:c}=i,d=e.attributes,p=d.get("position").data,u=r/(2*c),h=1/0,v=0;for(let m of this._forEachTransformedLineSegment(V,I,p,t,Te(this.parameters,d))){let g=Fn(V,I,u,o,l,Oi);if(g!=null&&g<h&&(h=g,v=m,Y(q,Oi),g===0))break}h<1/0&&n(h,h,q,v)}intersectScreenPolygon(e,t,i,r){let{options:n}=i;if(!n.selectionMode||!e.visible)return null;if(!di(t))return Lt.getLogger("esri.views.3d.webgl-engine.materials.RibbonLineMaterial").error("intersection assumes a translation-only matrix"),null;let o=this._getLineSize(e.attributes);return this.parameters.worldSized?this._intersectWorldSizedPolygon(e,t,i,r,o):this._intersectScreenSizedPolygon(e,t,i,r,o)}_intersectScreenSizedPolygon(e,t,i,r,n){let{camera:o,screenPolygonPrimitiveProcessor:l}=i,c=e.attributes,d=c.get("position").data,p=nt,u=p*o.pixelRatio,h=new Vt(4);for(let v of this._forEachTransformedLineSegment(V,I,d,t,Te(this.parameters,c)))for(let[m,g]of l.processLineSegment(_i,V,I)){if(!kr(o,m,g,Le,Fe))continue;let $=$e(Le,Fe,$t),f=n/2+p;this.parameters.screenSizePerspective&&(Kt(xt,Le,Fe,.5),f=Math.max(f,this.computeScreenSizePerspectiveWidth($,m,g,xt,o,n,u)/o.pixelRatio)),o.renderToScreen(Le,Ti),o.renderToScreen(Fe,wi),si(r,Ti,wi,f)&&(Qt($e(m,g,yt),o.eye,re),h.updateIfCloserFromValues(ve(o.eye,re),v,re,null))}return h}_intersectWorldSizedPolygon(e,t,i,r,n){let{camera:o,screenPolygonPrimitiveProcessor:l,metersPerRenderUnit:c}=i,{attributes:d}=e,p=d.get("position").data,u=n/(2*c),h=new Vt(4);for(let v of this._forEachTransformedLineSegment(V,I,p,t,Te(this.parameters,d)))for(let[m,g]of l.processLineSegment(_i,V,I)){Qt($e(m,g,yt),o.eye,re);let $=ve(o.eye,re);h.valid&&$>=h.distance||An(m,g,u,o,r)&&h.updateIfCloserFromValues($,v,re,null)}return h}intersectScreenPolygonDraped({attributes:e},t,i,r,n,o){if(!i.options.selectionMode)return null;let l=yi(this._getLineSize(e,!0),n,o,this.parameters.usesWorldSizedWidth());for(let c of bi(de,_e,this.parameters,e,t))if(si(r,de,_e,l))return new la(c);return null}createBufferWriter(){return new As(wa(this.parameters),Ca(this.parameters),this.parameters,this._isAssumedMetalDriver)}createGLMaterial(e){return new Fs(e)}validateParameters(e){e.join!=="miter"&&(e.miterLimit=0),e.markerParameters!=null&&(e.markerScale=e.markerParameters.width/e.width)}update(e){return this.parameters.hasAnimation?(this.setParameters({timeElapsed:Qa(e.time)},!1),e.dt!==0):!1}computeScreenSizePerspectiveWidth(e,t,i,r,n,o,l){let c=cr(e,r);Kt(re,t,i,c),ce(Pi,re,n.viewMatrix);let d=Se(Pi),p=this.computeCameraAbsCosAngle(re,n,this._configuration.spherical);return Di.update(p,d,this.parameters.screenSizePerspective,this.parameters.screenSizePerspectiveMinPixelReferenceSize),Di.apply(o)*n.pixelRatio/2+l}computeCameraAbsCosAngle(e,t,i){return i?Ue(q,e):X(q,0,0,1),fe(Qe,e,t.eye),Ue(Qe,Qe),Math.abs(G(q,Qe))}_getLineSize(e,t=!1){let i=this.parameters.width;if(this.parameters.vvSize){let r=e.get("sizeFeatureAttribute").data[0];Number.isNaN(r)?t&&(i*=this.parameters.vvSize.fallback[0]):i*=Ft(this.parameters.vvSize.offset[0]+r*this.parameters.vvSize.factor[0],this.parameters.vvSize.minSize[0],this.parameters.vvSize.maxSize[0])}else e.has("size")&&(i*=e.get("size").data[0]);return i}*_forEachTransformedLineSegment(e,t,i,r,n){let o=n?i.length-2:i.length-5;for(let l=0;l<o;l+=3){e[0]=i[l]+r[12],e[1]=i[l+1]+r[13],e[2]=i[l+2]+r[14];let c=(l+3)%i.length;t[0]=i[c]+r[12],t[1]=i[c+1]+r[13],t[2]=i[c+2]+r[14],yield l/3}}}let Fs=class extends Hr{constructor(){super(...arguments),this._stipplePattern=null}dispose(){super.dispose(),this._stippleTextures?.release(this._stipplePattern),this._stipplePattern=null}beginSlot(e){let{stipplePattern:t}=this._material.parameters;return this._stipplePattern!==t&&(this._material.setParameters({stippleTexture:this._stippleTextures.swap(t,this._stipplePattern)}),this._stipplePattern=t),this.getTechnique(Mt,e)}},Es=class extends Jr{constructor(){super(...arguments),this._width=0,this.color=Et,this.join="miter",this.cap=0,this.miterLimit=5,this.shadingEnabled=!1,this.writeDepth=!0,this.polygonOffset=0,this.polygonOffsetIndex=0,this.stippleTexture=null,this.stipplePreferContinuous=!0,this.markerParameters=null,this.markerScale=1,this.hasSlicePlane=!1,this.vvFastUpdate=!1,this.isClosed=!1,this.falloff=0,this.innerWidth=0,this.wireframe=!1,this.timeElapsed=We(0),this.animation=0,this.animationSpeed=1,this.trailLength=1,this.startTime=We(0),this.endTime=We(1/0),this.worldSized=!1}get width(){return this.isImagePattern()?this.stipplePattern.width:this._width}set width(e){this._width=e}get transparent(){return this.color[3]<1||this.hasAnimation||this.stipplePattern!=null&&(this.stippleOffColor?.[3]??0)<1}get hasAnimation(){return this.animation!==0}usesWorldSizedWidth(e=this.isImagePattern()){return this.worldSized||e}isImagePattern(){return rt(this.stipplePattern)&&this.stippleTexture!=null}},As=class{constructor(e,t,i,r){this.layout=e,this.textureBufferLayout=t,this._parameters=i,this._isAssumedMetalDriver=r,this.numJoinSubdivisions=_a(this._parameters.join,this._parameters.stipplePattern!=null)}_isClosed(e){return Te(this._parameters,e)}allocate(e){return this.layout.createBuffer(e)}elementCountTextureBuffer(e){return e.get("position").data.length/3+(this._isClosed(e)?3:2)}elementCount(e){let t=e.get("position").indices.length/2+1,i=this._isClosed(e),r=i?2:4,n=+!i,o=i?t:t-1,l=this.numJoinSubdivisions*2+(this._isAssumedMetalDriver?8:4);return r+=(o-n)*l,r+=2,this._parameters.wireframe&&(r=2+(r-2)*4),r}write(e,t,i,r,n,o){o!=null&&this._writeTextureBuffer(e,i,o),r!=null&&this._writeVertexBuffer(e,i,r,n)}_writeTextureBuffer(e,t,i){let r=t.get("position"),n=r.data.length/3,o=this._isClosed(t),{buffer:l,offset:c}=i,d=l.getField("position",ea),p=l.getField("u0",we),u=l.getField("sizeFeatureAttribute",we),h=l.getField("size",we),v=l.getField("colorFeatureAttribute",we),m=l.getField("color",Zt),g=l.getField("olidColor",Zt),$=l.getField("timeStamps",dr),f=l.getField("opacityFeatureAttribute",we),b=t.get("sizeFeatureAttribute")?.data,C=t.get("size")?.data,w=t.get("colorFeatureAttribute")?.data,T=t.get("color")?.data,z=t.get("opacityFeatureAttribute")?.data,A=t.get("distanceToStart")?.data,O=t.get("timeStamps");se(d!==null,"Expected valid position field in texture buffer"),se(p!==null,"Expected valid u0 field in texture buffer");let R=0;for(let L=0;L<n;++L){this._getTransformedPosition(ye,r.data,L,e),L>0&&(A==null?R+=ve(Ze,ye):R=A[L]??R);let D=c+L+1;if(d.setVec(D,ye),p.set(D,R),Y(Ze,ye),u&&u.set(D,b?.length===1?b[0]:b?.[L]??0),h&&h.set(D,C?.length===1?C[0]:C?.[L]??1),v&&v.set(D,w?.length===1?w[0]:w?.[L]??0),m)if(T!=null){let F=Math.min(L*4,T.length-4);m.setValues(D,T[F],T[F+1],T[F+2],T[F+3])}else m.setValues(D,1,1,1,1);f&&f.set(D,z?.length===1?z[0]:z?.[L]??0)}if($!=null&&O!=null){se(O.size===4);let L=O.data;for(let D=0;D<n;++D){let F=D*4,H=c+D+1;$.set(H,0,L[F]),$.set(H,1,L[F+1]),$.set(H,2,L[F+2]),$.set(H,3,L[F+3])}}if(o){let L=c,D=c+1,F=c+2,H=c+n,xe=H+1,Va=H+2;l.copyItem(H,L),l.copyItem(D,xe),l.copyItem(F,Va),d.getVec(H,Ze),d.getVec(D,ye);let Ia=A?.[n]??R+ve(Ze,ye);p.set(xe,Ia)}else{let L=c,D=c+1,F=c+n,H=F+1;l.copyItem(D,L),l.copyItem(F,H)}let _=t.get("olidColor");sa()&&_!=null&&g!=null&&It(_,4,g,c)}_writeVertexBuffer(e,t,i,r){let{buffer:n,offset:o}=i,{layout:l}=this,c=t.get("position"),d=c.indices,p=c.data.length/3,u=this._isClosed(t),h=p+(u?3:2);d&&d.length!==2*(p-1)&&console.warn("RibbonLineMaterial does not support indices");let v=n.getField("textureElementIndex",pr);se(v!=null,"Missing texture buffer index field"),se(r!=null,"Using a texture layout, but the texture range for this instance was not provided");let m=r.from;se(r.numElements===h,"Expected number of elements in TextureBuffer to equal number of points");let g=new Float32Array(n.buffer),$=new Float16Array(n.buffer),f=new Uint32Array(n.buffer),b=l.stride/4,C=o*b,w=C,T=g.BYTES_PER_ELEMENT/$.BYTES_PER_ELEMENT,z=(_,L,D,F=!1)=>{let H=D+1;f[C]=m+H,C++;let xe=C*T;$[xe++]=_,$[xe++]=L+(F?Math.sign(L)*8:0),C=Math.ceil(xe/T)};C+=b;let A=0,O=0;u?(A=0,O=p):(z(1,-4,0),z(1,4,0),A=1,O=p-1);let R=this._isAssumedMetalDriver;for(let _=A;_<O;_++){z(0,-1,_),z(0,1,_),R&&(z(0,-1,_,!0),z(0,1,_,!0));let L=this.numJoinSubdivisions;for(let D=0;D<L;++D){let F=(D+1)/(L+1);z(F,-1,_,R),z(F,1,_,R)}z(1,-2,_,R),z(1,2,_,R),R&&(z(1,-2,_),z(1,2,_))}u?(z(0,-1,O),z(0,1,O)):(z(0,-5,O),z(0,5,O)),St(g,w+b,g,w,b),C=St(g,C-b,g,C,b),this._parameters.wireframe&&this._addWireframeVertices(n,w,C,b)}_getTransformedPosition(e,t,i,r){let n=i*3;X(e,t[n+0],t[n+1],t[n+2]),r&&ce(e,e,r)}_addWireframeVertices(e,t,i,r){let n=new Uint8Array(e.buffer,i*Float32Array.BYTES_PER_ELEMENT),o=new Uint8Array(e.buffer,t*Float32Array.BYTES_PER_ELEMENT,(i-t)*Float32Array.BYTES_PER_ELEMENT),l=r*Float32Array.BYTES_PER_ELEMENT,c=0,d=p=>c=St(o,p,n,c,l);for(let p=0;p<=o.length-4*l;p+=l*2)d(p),d(p+2*l),d(p+1*l),d(p+2*l),d(p+1*l),d(p+3*l)}};function St(a,e,t,i,r){for(let n=0;n<r;n++)t[i++]=a[e++];return i}function Te(a,e){return a.isClosed?e.get("position").indices.length>2:!1}function yi(a,e,t,i){return i?a/(2*t)+nt*e:(a/2+nt)*e}function*bi(a,e,t,i,r){let n=i.get("position").data,o=Te(t,i)?n.length-2:n.length-5,l=r?.[0]??0,c=r?.[1]??0;le(a,n[0]+l,n[1]+c);for(let d=3;d<o+3;d+=3){let p=d%n.length;le(e,n[p]+l,n[p+1]+c),yield d/3,at(a,e)}}function Rs(a){return a.anchor===1&&a.hideOnShortSegments&&a.placement==="begin-end"&&a.worldSpace}function _a(a,e){let t=+!!e;switch(a){case"miter":case"bevel":return t;case"round":return za+t}}const Di=new Br,V=P(),I=P(),de=J(),_e=J(),re=P(),Pi=P(),Qe=P(),te=P(),q=P(),xt=P(),Le=he(),Fe=he(),Ti=Yi(),wi=Yi(),Ci=P(),zi=P(),Oi=P(),$t=Zi(),yt=Zi(),Ze=P(),ye=P(),Ee=[he(),he(),he(),he()],ne=[P(),P(),P(),P()],bt=ct(),Dt=ct(),Pt=ct(),Tt=ct(),nt=4,_i=[P(),P()],Vs=()=>Lt.getLogger("esri.views.3d.layers.graphics.featureExpressionInfoUtils");function Is(a){return{cachedResult:a.cachedResult,arcade:a.arcade?{func:a.arcade.func,context:a.arcade.modules.arcadeUtils.createExecContext(null,{sr:a.arcade.context.spatialReference}),modules:a.arcade.modules}:null}}function el(a){let e=a?.expression;if(typeof e=="string"){let t=Fa(e);if(t!=null)return{cachedResult:t}}return null}async function tl(a,e,t,i){let r=a?.expression;if(typeof r!="string")return null;let n=Fa(r);if(n!=null)return{cachedResult:n};let o=await Za();er(t);let l=o.arcadeUtils,c=l.createSyntaxTree(r);if(!c)return null;if(l.dependsOnView(c))return i?.error("Expressions containing '$view' are not supported on ElevationInfo"),{cachedResult:0};let d=l.createFunction(c);return d?{arcade:{modules:o,func:d,context:l.createExecContext(null,{sr:e})}}:null}function Ws(a,e,t){return a.arcadeUtils.arcadeFeature.createFromGraphicLikeObject(a.arcadeUtils.createArcadeGeometryFromDehydratedGeometry(e.geometry),e.attributes,t,null)}function Ms(a,e){if(a!=null&&!La(a)){if(!e||!a.arcade){Vs().errorOncePerTick("Arcade support required but not provided");return}a.arcade.modules.arcadeUtils.updateExecContext(a.arcade.context,e)}}function Ns(a){if(a!=null){if(La(a))return a.cachedResult;let e=a.arcade,t=e?.modules.arcadeUtils.executeFunction(e.func,e.context);return typeof t!="number"&&(a.cachedResult=0,t=0),t}return 0}function il(a,e=!1){let t=a?.featureExpressionInfo,i=t?.expression;return!e&&i!=="0"&&(t=null),t??null}const al={cachedResult:0};function La(a){return a.cachedResult!=null}function Fa(a){return a==="0"?0:null}class Ea{constructor(){this._meterUnitOffset=0,this._renderUnitOffset=0,this._unit="meters",this._metersPerElevationInfoUnit=1,this._featureExpressionInfoContext=null,this.mode=null,this.centerInElevationSR=null}get featureExpressionInfoContext(){return this._featureExpressionInfoContext}get meterUnitOffset(){return this._meterUnitOffset}get unit(){return this._unit}set unit(e){this._unit=e,this._metersPerElevationInfoUnit=tr(e)}get requiresSampledElevationInfo(){return this.mode!=="absolute-height"}reset(){this.mode=null,this._meterUnitOffset=0,this._renderUnitOffset=0,this._featureExpressionInfoContext=null,this.unit="meters"}set offsetMeters(e){this._meterUnitOffset=e,this._renderUnitOffset=0}set offsetElevationInfoUnits(e){this._meterUnitOffset=e*this._metersPerElevationInfoUnit,this._renderUnitOffset=0}addOffsetRenderUnits(e){this._renderUnitOffset+=e}geometryZWithOffset(e,t){let i=this.calculateOffsetRenderUnits(t);return this.featureExpressionInfoContext==null?e+i:i}calculateOffsetRenderUnits(e){let t=this._meterUnitOffset,i=this.featureExpressionInfoContext;return i!=null&&(t+=Ns(i)*this._metersPerElevationInfoUnit),t/e.unitInMeters+this._renderUnitOffset}setFromElevationInfo(e){this.mode=e.mode,this.unit=ir(e.unit)?e.unit:"meters",this.offsetElevationInfoUnits=e.offset??0}setFeatureExpressionInfoContext(e){this._featureExpressionInfoContext=e}updateFeatureExpressionInfoContextForGraphic(e,t,i){e.arcade?(this._featureExpressionInfoContext=Is(e),this.updateFeatureExpressionFeature(t,i)):this._featureExpressionInfoContext=e}updateFeatureExpressionFeature(e,t){let i=this.featureExpressionInfoContext;i?.arcade&&(i.cachedResult=void 0,Ms(this._featureExpressionInfoContext,e.geometry?Ws(i.arcade.modules,e,t):null))}static fromElevationInfo(e){let t=new Ea;return e!=null&&t.setFromElevationInfo(e),t}}function pt(a,e){return a.size===e?new Us(a):null}let Us=class{constructor(e){this._attribute=e}get count(){return this._attribute.indices.length}get(e,t=0){let{data:i,indices:r,stride:n}=this._attribute;return i[r[e]*n+t]}getVec(e,t){let{data:i,indices:r,size:n,stride:o}=this._attribute,l=r[e]*o;for(let c=0;c<n;c++)t[c]=i[l+c];return t}};function Li(a,e){return ut(a,e,1,pt)}function Fi(a,e){return ut(a,e,2,pt)}function et(a,e){return ut(a,e,3,pt)}function Ei(a,e){return ut(a,e,4,pt)}function ut(a,e,t,i){if(a.type===1){let{vertex:n}=a.buffers,o=n.layout.fields.get(e);return o==null||o.constructor.ElementCount!==t?null:n.getField(e,o.constructor)}let r=a.attributes.get(e);return r==null?null:i(r,t)}class js extends ta{constructor(){super(...arguments),this.primitiveVertexCount=1}computeAttachmentOrigin(e,t,i){return qr(e,t,i)}}class E extends oa{constructor(e,t){super(),this.spherical=e,this.polygonOffset=0,this.enableOITOffset=!1,this.screenCenterOffsetUnitsEnabled=!1,this.signedDistanceFieldEnabled=!1,this.sampleSignedDistanceFieldTexelCenter=!1,this.hasVVSize=!1,this.hasVVColor=!1,this.hasVerticalOffset=!1,this.hasScreenSizePerspective=!1,this.hasRotation=!1,this.debugDrawLabelBorder=!1,this.depthTestEnabled=!0,this.pixelSnappingEnabled=!0,this.draped=!1,this.occludedFragmentFade=!1,this.hasOcclusionTexture=!1,this.hasFocusAreaStyle=!1,this.hasVertexColor=!0,this.hasVertexSize=!0,this.hasVertexRotation=!0,this.hasVertexUVi=!0,this.hasVertexCenterOffset=!0,this.olidColorInstanced=!1,this.textureCoordinateType=0,this.emissionSource=0,this.hasVVInstancing=!1,this.snowCover=!1,this.renderOccluded=!1,this.transparentOccluded=t}}S([x()],E.prototype,"transparentOccluded",void 0),S([x({count:5})],E.prototype,"polygonOffset",void 0),S([x()],E.prototype,"enableOITOffset",void 0),S([x()],E.prototype,"screenCenterOffsetUnitsEnabled",void 0),S([x()],E.prototype,"signedDistanceFieldEnabled",void 0),S([x()],E.prototype,"sampleSignedDistanceFieldTexelCenter",void 0),S([x()],E.prototype,"hasVVSize",void 0),S([x()],E.prototype,"hasVVColor",void 0),S([x()],E.prototype,"hasVerticalOffset",void 0),S([x()],E.prototype,"hasScreenSizePerspective",void 0),S([x()],E.prototype,"hasRotation",void 0),S([x()],E.prototype,"debugDrawLabelBorder",void 0),S([x()],E.prototype,"depthTestEnabled",void 0),S([x()],E.prototype,"pixelSnappingEnabled",void 0),S([x()],E.prototype,"draped",void 0),S([x()],E.prototype,"occludedFragmentFade",void 0),S([x()],E.prototype,"hasOcclusionTexture",void 0),S([x()],E.prototype,"hasFocusAreaStyle",void 0),S([x()],E.prototype,"hasVertexColor",void 0),S([x()],E.prototype,"hasVertexSize",void 0),S([x()],E.prototype,"hasVertexRotation",void 0),S([x()],E.prototype,"hasVertexUVi",void 0),S([x()],E.prototype,"hasVertexCenterOffset",void 0);class nl extends js{constructor(e,t,i=!1){super(e,Xs),this.produces=new Map([[12,r=>Je(r)&&!this.parameters.drawAsLabel&&!this._configuration.transparentOccluded],[13,r=>Je(r)&&!this.parameters.drawAsLabel&&this._configuration.transparentOccluded],[14,r=>Je(r)&&this.parameters.drawAsLabel],[18,r=>this.parameters.draped&&Je(r)]]),this._visible=!0,this._configuration=new E(t,i)}updateConfiguration(e){super.updateConfiguration(e);let{parameters:t,_configuration:i}=this,r=t.draped;i.enableOITOffset=e.enableOITOffset,i.hasSlicePlane=this.parameters.hasSlicePlane,i.hasVerticalOffset=!!this.parameters.verticalOffset,i.hasScreenSizePerspective=!!this.parameters.screenSizePerspective,i.screenCenterOffsetUnitsEnabled=this.parameters.centerOffsetUnits==="screen",i.polygonOffset=this.parameters.polygonOffset,i.draped=r,i.pixelSnappingEnabled=this.parameters.pixelSnappingEnabled,i.signedDistanceFieldEnabled=this.parameters.textureIsSignedDistanceField,i.sampleSignedDistanceFieldTexelCenter=this.parameters.sampleSignedDistanceFieldTexelCenter,i.hasRotation=this.parameters.hasRotation,i.hasVVSize=!!this.parameters.vvSize,i.hasVVColor=!!this.parameters.vvColor,i.occludedFragmentFade=!r&&!!this.parameters.occludedFragmentOpacity,i.hasFocusAreaStyle=this.parameters.focusAreaStyle!=null,i.depthTestEnabled=this.parameters.depthEnabled,i.hasVertexColor=this.parameters.hasVertexColor,i.hasVertexSize=this.parameters.hasVertexSize,i.hasVertexRotation=this.parameters.hasVertexRotation,i.hasVertexUVi=this.parameters.hasVertexUVi,i.hasVertexCenterOffset=this.parameters.hasVertexCenterOffset,Me(e.output)&&(i.debugDrawLabelBorder=!!Gr.LABELS_SHOW_BORDER),i.hasOcclusionTexture=!t.drawAsLabel&&i.transparentOccluded&&Sr(e.output)}intersectRay(e,t,i,r,n,o){let{options:{selectionMode:l,hud:c,excludeLabels:d},point:p,camera:u}=i,{parameters:h}=this;if(l&&c&&(!d||!h.isLabel)&&e.visible&&p&&u){for(let{renderScreenPosition:v,screenSize:m,pixelRatioTolerance:g,halfOutlineSize:$,rotationAngle:f,anchor:b,centerView:C}of this._forEachScreenSpaceHUDInstance(Mi,e,t,u))if(Ri(p,v[0],v[1],m,g,$,f,h,b)){let w=i.ray;if(tt[0]=p[0],tt[1]=p[1],tt[2]=v[2],u.unprojectFromRenderScreen(tt,W)){let T=P();Y(T,w.direction);let z=1/Se(T);oe(T,T,z);let A=ve(w.origin,W)*z,O=P();ce(O,C,u.inverseViewMatrix),o(A,A,T,-1,O)}}}}*_forEachScreenSpaceHUDInstance(e,t,i,r){let{parameters:n}=this,o=et(t,"position"),l=Fi(t,"size"),c=et(t,"normal"),d=Li(t,"rotation"),p=et(t,"centerOffset"),u=Ei(t,"featureAttribute"),h=n.size,v=_t(Ii,i),m=n.centerOffsetUnits==="screen";for(let g=0;g<o.count;g++){let{scaleX:$,scaleY:f}=ji(u?.getVec(g,Wi)??null,n,r.pixelRatio);if(o.getVec(g,W),ce(W,W,i),ce(W,W,r.viewMatrix),p?p.getVec(g,B):X(B,0,0,0),!m&&(W[0]+=B[0],W[1]+=B[1],B[2]!==0)){let T=B[2];Ue(B,W),fe(W,W,oe(B,B,T))}c.getVec(g,pe),it(pe,pe,v);let{normal:b,cosAngle:C}=Ai(pe,r,Ui),w=ki(n,W,C,r,wt);if(ae(W,W,b,w),r.applyProjection(W,k),k[0]>-1){m&&(B[0]||B[1])&&(k[0]+=B[0]*r.pixelRatio,B[1]!==0&&(k[1]+=wt.alignmentEvaluator.apply(B[1])*r.pixelRatio),r.unapplyProjection(k,W)),k[0]+=n.screenOffset[0]*r.pixelRatio,k[1]+=n.screenOffset[1]*r.pixelRatio,k[0]=Math.floor(k[0]),k[1]=Math.floor(k[1]),N[0]=h[0],N[1]=h[1],l!=null&&(N[0]*=l.get(g,0),N[1]*=l.get(g,1)),wt.evaluator.applyVec2(N,N);let T=0;n.textureIsSignedDistanceField&&(T=Math.min(n.outlineSize,.5*N[0])*r.pixelRatio/2),N[0]*=$,N[1]*=f,Y(e.centerView,W),X(e.renderScreenPosition,k[0],k[1],k[2]),at(e.screenSize,N),e.pixelRatioTolerance=qs*r.pixelRatio,e.halfOutlineSize=T,e.rotationAngle=n.rotation+(d?.get(g)??0),e.anchor=pi(n),yield e}}}*_forEachDrapedHUDInstance(e,t,i){let r=et(t,"position"),n=Fi(t,"size"),o=Li(t,"rotation"),l=Ei(t,"featureAttribute"),c=this.parameters,d=c.size;e.pixelRatioTolerance=Gs*i,e.anchor=pi(c);for(let p=0;p<r.count;p++){let{scaleX:u,scaleY:h}=ji(l?.getVec(p,Wi)??null,c,i);e.x=r.get(p,0),e.y=r.get(p,1),N[0]=d[0],N[1]=d[1],n!=null&&(N[0]*=n.get(p,0),N[1]*=n.get(p,1)),e.halfOutlineSize=0,c.textureIsSignedDistanceField&&(e.halfOutlineSize=Math.min(c.outlineSize,.5*N[0])*i/2),N[0]*=u,N[1]*=h,at(e.screenSize,N),e.rotationAngle=c.rotation+(o?.get(p)??0),yield e}}intersectRayDraped(e,t,i,r,n,o){let l=this.parameters;for(let{x:c,y:d,screenSize:p,pixelRatioTolerance:u,halfOutlineSize:h,rotationAngle:v,anchor:m}of this._forEachDrapedHUDInstance(Ni,e,o))Ri(i,c,d,p,u,h,v,l,m)&&r(n.distance,n.renderDistance,n.normal,-1)}intersectScreenPolygonDraped(e,t,i,r,n){if(!i.options.selectionMode||i.options.excludeLabels&&this.parameters.isLabel)return null;let o=this.parameters;for(let{x:l,y:c,screenSize:d,pixelRatioTolerance:p,halfOutlineSize:u,rotationAngle:h,anchor:v}of this._forEachDrapedHUDInstance(Ni,e,n))if(Vi(r,l+t[0],c+t[1],d,p,u,h,o,v,!1))return new la(-1);return null}intersectScreenPolygon(e,t,i,r){let{options:{selectionMode:n,hud:o,excludeLabels:l},camera:c}=i,{parameters:d}=this;if(!n||!o||l&&d.isLabel||!e.visible||t==null)return null;let p=new Vt(1),u=1/c.pixelRatio;for(let{renderScreenPosition:h,screenSize:v,pixelRatioTolerance:m,halfOutlineSize:g,rotationAngle:$,anchor:f,centerView:b}of this._forEachScreenSpaceHUDInstance(Mi,e,t,c)){let C=ce(W,b,c.inverseViewMatrix);if(!i.screenPolygonPrimitiveProcessor?.validatePoint(C))continue;let w=h[0]*u,T=(c.fullHeight-h[1])*u;if(Ot[0]=v[0]*u,Ot[1]=v[1]*u,Vi(r,w,T,Ot,m*u,g*u,$,d,f,!0)){let z=ve(c.eye,C);p.updateIfCloserFromValues(z,-1,C,null)}}return p.valid?p:null}createBufferWriter(){return new Ks(this.parameters)}createPrimitivePositionReader(e,t){se(t!=null,"HUD geometry requires instancing");let i=e.vertex.getField("position",ea);return r=>i.getVec(0,r)}applyShaderOffsets(e,t,i,r,n,o,l,c){it(Ct,i,_t(Ii,r));let d=Ai(Ct,l,Ui),p=Qs(Se(t),l),u=ki(this.parameters,t,d.cosAngle,l,c);ae(t,t,d.normal,u+p),ae(e,e,Ct,u+p);let h=o+u;this._applyPolygonOffsetView(t,d,h,l,t),this._applyCenterOffsetView(t,n,t)}applyShaderOffsetsNDC(e,t,i,r,n,o){return this._applyCenterOffsetNDC(e,t,r,n),o!=null&&Y(o,n),this._applyPolygonOffsetNDC(n,i,r,n),n}_applyPolygonOffsetView(e,t,i,r,n){let o=r.aboveGround?1:-1,l=Math.sign(i);l===0&&(l=o);let c=o*l;if(this.parameters.shaderPolygonOffset<=0)return Y(n,e);let d=Ft(Math.abs(t.cosAngle),.01,1),p=1-Math.sqrt(1-d*d)/d/r.viewport[2];return c>0?oe(n,e,p):oe(n,e,1/p),n}_applyCenterOffsetView(e,t,i){let r=this.parameters.centerOffsetUnits!=="screen";return i!==e&&Y(i,e),r&&(i[0]+=t[0],i[1]+=t[1],t[2]&&(Ue(pe,i),ar(i,i,oe(pe,pe,t[2])))),i}_applyCenterOffsetNDC(e,t,i,r){let n=this.parameters.centerOffsetUnits!=="screen";return r!==e&&Y(r,e),n||(r[0]+=t[0]/i.fullWidth*2,r[1]+=t[1]/i.fullHeight*2),r}_applyPolygonOffsetNDC(e,t,i,r){let n=this.parameters.shaderPolygonOffset;if(e!==r&&Y(r,e),n){let o=i.aboveGround?1:-1,l=o*Math.sign(t);r[2]-=(l||o)*n}return r}set visible(e){this._visible=e}get visible(){let{color:e,outlineSize:t,outlineColor:i}=this.parameters,r=e[3]>=Ne||t>=Ne&&i[3]>=Ne;return this._visible&&r}createGLMaterial(e){return new ks(e)}calculateRelativeScreenBounds(e,t,i=Xi()){return Bs(this.parameters,e,t,i),i[2]=i[0]+e[0],i[3]=i[1]+e[1],i}}class ks extends gn{constructor(e){super({...e,...e.material.parameters})}beginSlot(e){return this.updateTexture(this._material.parameters.textureId),this._material.setParameters(this.textureBindParameters),this.getTechnique(Dn,e)}}function Bs(a,e,t,i){i[0]=a.anchorPosition[0]*-e[0]+a.screenOffset[0]*t,i[1]=a.anchorPosition[1]*-e[1]+a.screenOffset[1]*t}function Ai(a,e,t){return ce(t.normal,a,e.viewInverseTransposeMatrix),t.cosAngle=G(t.normal,Ys),t}function Ri(a,e,t,i,r,n,o,l,c){let d=Aa(e,t,i,r,n,l,c,Ra);return le(ue,e,t),Ie(Ae,a,ue,Qi(o)),Ae[0]>d[0]&&Ae[0]<d[2]&&Ae[1]>d[1]&&Ae[1]<d[3]}function Vi(a,e,t,i,r,n,o,l,c,d){let p=Aa(e,t,i,r,n,l,c,Ra,d);if(le(be,p[0],p[1]),le(Re,p[2],p[1]),le(De,p[2],p[3]),le(Ve,p[0],p[3]),o!==0){let u=Qi(o);le(ue,e,t),Ie(be,be,ue,u),Ie(Re,Re,ue,u),Ie(De,De,ue,u),Ie(Ve,Ve,ue,u),nr(p),Be(p,be),Be(p,Re),Be(p,De),Be(p,Ve)}return Qr(a,p)?oi(a,be,Re,De)||oi(a,be,De,Ve):!1}function Aa(a,e,t,i,r,n,o,l,c=!1){let d=a-i-t[0]*o[0],p=d+t[0]+2*i,u=c?1-o[1]:o[1],h=e-i-t[1]*u,v=h+t[1]+2*i,m=n.distanceFieldBoundingBox;return n.textureIsSignedDistanceField&&m!=null&&(d+=t[0]*m[0],h+=t[1]*(c?1-m[3]:m[1]),p-=t[0]*(1-m[2]),v-=t[1]*(c?m[1]:1-m[3]),d-=r,p+=r,h-=r,v+=r),l[0]=d,l[1]=h,l[2]=p,l[3]=v,l}const wt=new Yr,W=P(),pe=P(),k=lt(),tt=he(),Ct=P(),Ae=J(),ue=J(),Ii=Ji(),B=P(),zt=P(),Wi=lt(),Ra=Xi(),be=J(),Re=J(),De=J(),Ve=J(),Ot=J();class Js{constructor(){this.renderScreenPosition=P(),this.screenSize=J(),this.centerView=P(),this.pixelRatioTolerance=0,this.halfOutlineSize=0,this.rotationAngle=0,this.anchor=J()}}class Hs{constructor(){this.x=0,this.y=0,this.screenSize=J(),this.pixelRatioTolerance=0,this.halfOutlineSize=0,this.rotationAngle=0,this.anchor=J()}}const Mi=new Js,Ni=new Hs,Ui={normal:P(),cosAngle:0},qs=1,Gs=2,N=Ki(0,0),Ys=sr(0,0,1);class Xs extends mn{constructor(){super(...arguments),this.renderOccluded=1,this.testsTransparentRenderOrder=0,this.isDecoration=!1,this.color=Et,this.size=rr,this.polygonOffset=0,this.anchorPosition=Ki(.5,.5),this.screenOffset=[0,0],this.shaderPolygonOffset=1e-5,this.textureIsSignedDistanceField=!1,this.sampleSignedDistanceFieldTexelCenter=!1,this.outlineColor=Et,this.outlineSize=0,this.distanceFieldBoundingBox=lt(),this.rotation=0,this.hasRotation=!1,this.vvSizeEnabled=!1,this.vvSize=null,this.vvColor=null,this.vvOpacity=null,this.hasVertexColor=!1,this.hasVertexSize=!1,this.hasVertexRotation=!1,this.hasVertexUVi=!1,this.hasVertexCenterOffset=!1,this.hasSlicePlane=!1,this.pixelSnappingEnabled=!0,this.centerOffsetUnits="world",this.drawAsLabel=!1,this.depthEnabled=!0,this.focusAreaStyle=null,this.draped=!1,this.isLabel=!1}get hasVVSize(){return!!this.vvSize}get hasVVColor(){return!!this.vvColor}get hasVVOpacity(){return!!this.vvOpacity}}class Ks{constructor(e){this.baseInstanceLayout=$n,this.layout=yn(e)}elementCount(e){return e.get("position").indices.length}elementCountBaseInstance(e){return e.get("uv0").indices.length}write(e,t,i,r){if(r==null)return;let{buffer:n,offset:o}=r,{position:l,normal:c,color:d,size:p,rotation:u,centerOffset:h,groundDistance:v,featureAttribute:m,uvi:g,olidColor:$}=n;Zr(i.get("position"),e,l,o),en(i.get("normal"),t,c,o);let f=i.get("position").indices.length;if(g){let b=i.get("uvi")?.data;if(b&&b.length>=4){let[C,w,T,z]=b;for(let A=0;A<f;++A){let O=o+A;g.setValues(O,C,w,T,z)}}}if(d&&It(i.get("color"),4,d,o),p&&li(i.get("size"),p,o),u&&ci(i.get("rotation"),u,o),h&&(i.get("centerOffset")?tn(i.get("centerOffset"),h,o):qe(h,o,f)),i.get("groundDistance")?ci(i.get("groundDistance"),v,o):qe(v,o,f),m&&(i.get("featureAttribute")?an(i.get("featureAttribute"),m,o):qe(m,o,f)),$!=null){let b=i.get("olidColor");b==null?qe($,o,f):It(b,4,$,o)}}writeBaseInstance(e,t){let{uv0:i}=t;li(e.get("uv0"),i,0)}rebaseBuffers(e,t){if(t==null)return;let{buffer:i,offset:r}=t;i.copyFrom(e.vertex,0,r)}}function ji(a,e,t){return a==null||e.vvSize==null?{scaleX:t,scaleY:t}:(Xr(zt,e,a),{scaleX:zt[0]*t,scaleY:zt[1]*t})}function Qs(a,e){let t=e.computeRenderPixelSizeAtDistance(a)*bn;return(e.aboveGround?1:-1)*t}function ki(a,e,t,i,r){if(!a.verticalOffset?.screenLength){let c=Se(e);return r.update(t,c,a.screenSizePerspective,a.screenSizePerspectiveMinPixelReferenceSize,a.screenSizePerspectiveAlignment,null),0}let n=Se(e),o=a.screenSizePerspectiveAlignment??a.screenSizePerspective,l=Kr(i,n,a.verticalOffset,t,o,a.screenSizePerspectiveMinPixelReferenceSize);return r.update(t,n,a.screenSizePerspective,a.screenSizePerspectiveMinPixelReferenceSize,a.screenSizePerspectiveAlignment,null),l}const Zs=Object.freeze(Object.defineProperty({__proto__:null,build:Oa,numRoundJoinSubdivisions:za},Symbol.toStringTag,{value:"Module"}));export{nl as A,go as B,In as C,ns as D,jn as E,zo as F,ha as G,Oo as H,_o as I,Un as J,xo as K,Wn as L,Ps as M,Cs as N,js as O,Po as P,Go as Q,kn as R,Lo as S,Do as T,tl as a,To as b,me as c,Co as d,Io as e,No as f,Vo as g,Ro as h,Eo as i,Ao as j,Xo as k,Wo as l,jo as m,ss as n,Ea as o,Uo as p,Mo as q,os as r,wo as s,Fo as t,il as u,el as v,rs as w,al as x,U as y,Ln as z};
