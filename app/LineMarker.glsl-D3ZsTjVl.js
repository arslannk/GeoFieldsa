import{_ as ee,ap as _,ax as te,ed as E,dY as re,en as D,bu as J}from"./index-NEic1L8T.js";import{e as o,t as g,j as ae,i as w,u as A,o as ie,p as U}from"./getEmissions.glsl-DsyUcZJH.js";import{$ as se,u as oe,a1 as ne,aG as le,a0 as ce,X as pe,T as de,a5 as he,a2 as ue,a3 as ve,a4 as me,U as fe,aR as ge,a6 as Se,a7 as Pe,aS as ye,a8 as I,a9 as ze,aa as q,ac as be,ad as xe,ae as _e,af as $e,ag as B,ah as we,ai as ke,aj as Te,ap as Oe,ar as We,aT as Ce}from"./VertexColor.glsl-DhlvFW2Y.js";import{C as Le,D as Ve,E as Ae,F as G,G as H,H as Fe,I as Me,J as je,y as Ne,z as Re}from"./RibbonLine.glsl-svUXvRCL.js";import{K as Ee,n as De}from"./InterleavedLayout-B98WJlXt.js";import{T as L,g as F,c as Y}from"./RenderingContext-DfIuFqUd.js";import{e as Ue}from"./RayIntersections-DdobrZcT.js";import"./ManagedTexture-CQq3-eqC.js";import{j as Ie}from"./SSAO.glsl-w0HzFfqi.js";import{n as K}from"./HUDMaterial.glsl-X6Glyewx.js";import{i as qe}from"./doublePrecisionUtils-CBKOW5ms.js";function X(t){let e=new qe,{draped:a,worldSpace:r,anchor:S,hasTip:m,shadingEnabled:V}=t,u=!a&&!r;e.attributes.add("position","vec3"),e.attributes.add(t.hasVVSize?"sizeFeatureAttribute":"size","float"),t.hasVVOpacity&&e.attributes.add("opacityFeatureAttribute","float"),e.attributes.add(t.hasVVColor?"colorFeatureAttribute":"color",t.hasVVColor?"float":"vec4"),e.vertex.inputs.add("position",()=>"position"),t.hasVVSize?e.vertex.inputs.add("sizeFeatureAttribute",()=>"sizeFeatureAttribute"):e.vertex.inputs.add("size",()=>"size"),t.hasVVOpacity&&e.vertex.inputs.add("opacityFeatureAttribute",()=>"opacityFeatureAttribute"),t.hasVVColor?e.vertex.inputs.add("colorFeatureAttribute",()=>"colorFeatureAttribute"):e.vertex.inputs.add("color",()=>"color"),e.include(Le,t),e.include(Ve,t);let{vertex:i,fragment:l,varyings:v}=e;se(i,t),e.attributes.add("previousDelta","vec4"),e.attributes.add("uv0","vec2"),v.add("vColor","vec4"),v.add("vpos","vec3",{invariant:!0}),v.add("vUV","vec2"),v.add("vSize","float"),m&&v.add("vLineWidth","float"),i.uniforms.add(oe,ne).code.add(o`vec4 projectAndScale(vec4 pos) {
vec4 posNdc = proj * pos;
posNdc.xy *= viewport.zw / posNdc.w;
return posNdc;
}`),i.code.add(o`void clip(vec4 pos, inout vec4 prev) {
float vnp = nearFar[0] * 0.99;
if (prev.z > -nearFar[0]) {
float interpolation = (-vnp - pos.z) / (prev.z - pos.z);
prev = mix(pos, prev, interpolation);
}
}`),r?(e.attributes.add("normal","vec3"),i.constants.add("tiltThreshold","float",.7).uniforms.add(le).code.add(o`vec3 perpendicular(vec3 v) {
vec3 n = (viewNormal * vec4(normal.xyz, 1.0)).xyz;
vec3 n2 = cross(v, n);
vec3 forward = vec3(0.0, 0.0, 1.0);
float tiltDot = dot(forward, n);
return abs(tiltDot) < tiltThreshold ? n : n2;
}`)):i.code.add(o`vec2 perpendicular(vec2 v) {
return vec2(v.y, -v.x);
}`);let c=r?"vec3":"vec2";return i.code.add(o`
    ${c} normalizedSegment(${c} pos, ${c} prev) {
      ${c} segment = pos - prev;
      float segmentLen = length(segment);

      // normalize or zero if too short
      return (segmentLen > 0.001) ? segment / segmentLen : ${r?"vec3(0.0, 0.0, 0.0)":"vec2(0.0, 0.0)"};
    }

    ${c} displace(${c} pos, ${c} prev, float displacementLen) {
      ${c} segment = normalizedSegment(pos, prev);

      ${c} displacementDirU = perpendicular(segment);
      ${c} displacementDirV = segment;

      ${S===1?"pos -= 0.5 * displacementLen * displacementDirV;":""}

      return pos + displacementLen * (uv0.x * displacementDirU + uv0.y * displacementDirV);
    }
  `),u&&(i.uniforms.add(ce),i.code.add(o`vec3 inverseProject(vec4 posScreen) {
posScreen.xy = (posScreen.xy / viewport.zw) * posScreen.w;
return (inverseProjectionMatrix * posScreen).xyz;
}`),i.code.add(o`bool rayIntersectPlane(vec3 rayDir, vec3 planeOrigin, vec3 planeNormal, out vec3 intersection) {
float cos = dot(rayDir, planeNormal);
float t = dot(planeOrigin, planeNormal) / cos;
intersection = t * rayDir;
return abs(cos) > 0.001 && t > 0.0;
}`),i.uniforms.add(pe),i.code.add(o`
      vec4 toFront(vec4 displacedPosScreen, vec3 posLeft, vec3 posRight, vec3 prev, float lineWidth) {
        // Project displaced position back to camera space
        vec3 displacedPos = inverseProject(displacedPosScreen);

        // Calculate the plane that we want the marker to lie in. Note that this will always be an approximation since ribbon lines are generally
        // not planar and we do not know the actual position of the displaced prev vertices (they are offset in screen space, too).
        vec3 planeNormal = normalize(cross(posLeft - posRight, posLeft - prev));
        vec3 planeOrigin = posLeft;

        ${g(t.hasCap,`if(prev.z > posLeft.z) {
                vec2 diff = posLeft.xy - posRight.xy;
                planeOrigin.xy += perpendicular(diff) / 2.0;
             }`)};

        // Move the plane towards the camera by a margin dependent on the line width (approximated in world space). This tolerance corrects for the
        // non-planarity in most cases, but sharp joins can place the prev vertices at arbitrary positions so markers can still clip.
        float offset = lineWidth * screenPixelSizePerDistance;
        planeOrigin *= (1.0 - offset);

        // Intersect camera ray with the plane and make sure it is within clip space
        vec3 rayDir = normalize(displacedPos);
        vec3 intersection;
        if (rayIntersectPlane(rayDir, planeOrigin, planeNormal, intersection) && intersection.z < -nearFar[0] && intersection.z > -nearFar[1]) {
          return vec4(intersection.xyz, 1.0);
        }

        // Fallback: use depth of pos or prev, whichever is closer to the camera
        float minDepth = planeOrigin.z > prev.z ? length(planeOrigin) : length(prev);
        displacedPos *= minDepth / length(displacedPos);
        return vec4(displacedPos.xyz, 1.0);
      }
  `)),de(i),e.include(Ae),i.main.add(o`
    // Check for special value of uv0.y which is used by the Renderer when graphics are removed before the VBO is
    // recompacted. If this is the case, then we just project outside of clip space.
    if (uv0.y == 0.0) {
      // Project out of clip space
      gl_Position = ${K};
      return;
    }

    vec4 pos  = view * vec4(position, 1.0);
    vec4 prev = view * vec4(position + previousDelta.xyz * previousDelta.w, 1.0);

    float lineWidth = getLineWidth(${g(t.lineWidthRequiresPosition,"pos.xyz")});
    float screenMarkerSize = getScreenMarkerSize(lineWidth);

    clip(pos, prev);

    ${r?o`${g(t.hideOnShortSegments,o`
              if (areWorldMarkersHidden(pos.xyz, prev.xyz)) {
                gl_Position = ${K};
                return;
              }`)}
          pos.xyz = displace(pos.xyz, prev.xyz, getWorldMarkerSize(pos.xyz));
          vec4 displacedPosScreen = projectAndScale(pos);`:o`
          vec4 posScreen = projectAndScale(pos);
          vec4 prevScreen = projectAndScale(prev);
          vec4 displacedPosScreen = posScreen;

          displacedPosScreen.xy = displace(posScreen.xy, prevScreen.xy, screenMarkerSize);
          ${g(u,o`
              vec2 displacementDirU = perpendicular(normalizedSegment(posScreen.xy, prevScreen.xy));

              // We need three points of the ribbon line in camera space to calculate the plane it lies in
              // Note that we approximate the third point, since we have no information about the join around prev
              vec3 lineRight = inverseProject(posScreen + lineWidth * vec4(displacementDirU.xy, 0.0, 0.0));
              vec3 lineLeft = pos.xyz + (pos.xyz - lineRight);

              pos = toFront(displacedPosScreen, lineLeft, lineRight, prev.xyz, lineWidth);
              displacedPosScreen = projectAndScale(pos);
            `)}`}
    // Convert back into NDC
    displacedPosScreen.xy = (displacedPosScreen.xy / viewport.zw) * displacedPosScreen.w;

    // Convert texture coordinate into [0,1]
    vUV = (uv0 + 1.0) / 2.0;
    ${g(!r,"vUV = noPerspectiveWrite(vUV, displacedPosScreen.w);")}
    ${g(m,"vLineWidth = noPerspectiveWrite(lineWidth, displacedPosScreen.w);")}

    vSize = screenMarkerSize;
    vColor = getColor();

    // Use camera space for slicing
    vpos = pos.xyz;

    gl_Position = displacedPosScreen;
  `),l.include(he,t),e.include(ue,t),l.include(ve),l.include(me),l.uniforms.add(new fe("intrinsicColor",({color:y})=>y),new ae("tex",({markerTexture:y})=>y)).constants.add("texelSize","float",1/G).code.add(o`float markerAlpha(vec2 samplePos) {
samplePos += vec2(0.5, -0.5) * texelSize;
float sdf = texture(tex, samplePos).r;
float pixelDistance = sdf * vSize;
pixelDistance -= 0.5;
return clamp(0.5 - pixelDistance, 0.0, 1.0);
}`),m&&(e.include(H),l.constants.add("relativeMarkerSize","float",Fe/G).constants.add("relativeTipLineWidth","float",Me).code.add(o`
        float tipAlpha(vec2 samplePos) {
          // Convert coordinates s.t. they are in pixels and relative to the tip of an arrow marker
          samplePos -= vec2(0.5, 0.5 + 0.5 * relativeMarkerSize);
          samplePos *= vSize;

          float halfMarkerSize = 0.5 * relativeMarkerSize * vSize;
          float halfTipLineWidth = 0.5 * max(1.0, relativeTipLineWidth * noPerspectiveRead(vLineWidth));

          ${g(r,"halfTipLineWidth *= fwidth(samplePos.y);")}

          float distance = max(abs(samplePos.x) - halfMarkerSize, abs(samplePos.y) - halfTipLineWidth);
          return clamp(0.5 - distance, 0.0, 1.0);
        }
      `)),e.include(ge,t),e.include(H),l.main.add(o`
    discardBySlice(vpos);

    vec4 albedo = intrinsicColor * vColor;

    // Cancel out perspective correct interpolation if in screen space or draped
    vec2 samplePos = ${g(r,"vUV","noPerspectiveRead(vUV)")};
    albedo.a *= ${m?"max(markerAlpha(samplePos), tipAlpha(samplePos))":"markerAlpha(samplePos)"};
    if(albedo.a < alphaCutoff) discard; // We also want to discard in the opaque color pass
  `),V?(v.add("vnormal","vec3"),i.include(Ie,t),i.main.add("vnormal = getLocalUp(vpos, localOrigin);"),e.include(je,t),l.main.add("vec4 finalColor = evaluateSceneLightingFragment(vpos, vnormal, albedo);")):l.main.add("vec4 finalColor = albedo;"),l.main.add("outputColorHighlightOLID(applySlice(finalColor, vpos), albedo.rgb);"),e}const Be=Object.freeze(Object.defineProperty({__proto__:null,build:X},Symbol.toStringTag,{value:"Module"}));let M=class extends Se{constructor(t,e){super(t,e,De(Q(e))),this.shader=new Pe(Be,()=>ee(()=>Promise.resolve().then(()=>Xe),void 0,import.meta.url))}_makePipelineState(t,e){let{output:a,draped:r,hasOccludees:S}=t;return L({blending:_e(a,!1,t.emissionDimmingPass),depthTest:r?null:xe(a),depthWrite:be(t),colorWrite:F,stencilWrite:S?q:null,stencilTest:S?e?I:ze:null,polygonOffset:ye})}initializePipeline(t){return t.occluder?(this._occluderPipelineTransparent=L({blending:Y,depthTest:B,depthWrite:null,colorWrite:F,stencilWrite:null,stencilTest:$e}),this._occluderPipelineOpaque=L({blending:Y,depthTest:B,depthWrite:null,colorWrite:F,stencilWrite:ke,stencilTest:we}),this._occluderPipelineMaskWrite=L({blending:null,depthTest:Te,depthWrite:null,colorWrite:null,stencilWrite:q,stencilTest:I})):this._occluderPipelineTransparent=this._occluderPipelineOpaque=this._occluderPipelineMaskWrite=null,this._occludeePipelineState=this._makePipelineState(t,!0),this._makePipelineState(t,!1)}getPipeline(t,e,a){return a?this._occludeePipelineState:t.occluder===11?this._occluderPipelineTransparent??super.getPipeline(t,e,a):t.occluder===10?this._occluderPipelineOpaque??super.getPipeline(t,e,a):this._occluderPipelineMaskWrite??super.getPipeline(t,e,a)}};M=_([te("esri.views.3d.webgl-engine.shaders.LineMarkerTechnique")],M);function Q(t){let e=Ee().vec3f("position").vec4f16("previousDelta").vec2f16("uv0");return t.hasVVColor?e.f32("colorFeatureAttribute"):e.vec4u8("color",{glNormalized:!0}),t.hasVVOpacity&&e.f32("opacityFeatureAttribute"),t.hasVVSize?e.f32("sizeFeatureAttribute"):e.f16("size"),t.worldSpace&&e.vec3f16("normal"),e.freeze()}class $ extends Ne{constructor(){super(...arguments),this.anchor=0,this.worldSpace=!1,this.hideOnShortSegments=!1,this.hasCap=!1,this.hasTip=!1,this.occlusionPass=!1,this.olidColorInstanced=!1}}_([w({count:2})],$.prototype,"anchor",void 0),_([w()],$.prototype,"worldSpace",void 0),_([w()],$.prototype,"hideOnShortSegments",void 0),_([w()],$.prototype,"hasCap",void 0),_([w()],$.prototype,"hasTip",void 0);class ct extends Re{constructor(e,a){super(e,He),this.produces=new Map([[2,r=>r===10||A(r)&&this.parameters.renderOccluded===8],[3,r=>ie(r)],[10,r=>U(r)&&this.parameters.renderOccluded===8],[11,r=>U(r)&&this.parameters.renderOccluded===8],[4,r=>A(r)],[18,r=>A(r)||r===10]]),this.intersectRayDraped=void 0,this.intersectScreenPolygonDraped=void 0,this._configuration=new $(a)}updateConfiguration(e){super.updateConfiguration(e),this._configuration.hideOnShortSegments=this.parameters.hideOnShortSegments,this._configuration.hasCap=this.parameters.cap!==0,this._configuration.anchor=this.parameters.anchor,this._configuration.hasTip=this.parameters.hasTip,this._configuration.hasSlicePlane=this.parameters.hasSlicePlane,this._configuration.worldSpace=this.parameters.worldSpace&&!this._configuration.draped,this._configuration.hasScreenSizePerspective=this.parameters.screenSizePerspective!=null&&!this._configuration.worldSized}get visible(){return this.parameters.color[3]>=Ue}get emissions(){return this.parameters.emissiveStrength>0?this.parameters.renderOccluded===8?1:2:0}intersectRay(){}intersectScreenPolygon(){return null}createBufferWriter(){return new Ye(Q(this.parameters),this.parameters)}createGLMaterial(e){return new Ge(e)}}class Ge extends We{dispose(){super.dispose(),this._markerTextures?.release(this._markerPrimitive),this._markerPrimitive=null}beginSlot(e){let a=this._material.parameters.markerPrimitive;return a!==this._markerPrimitive&&(this._material.setParameters({markerTexture:this._markerTextures.swap(a,this._markerPrimitive)}),this._markerPrimitive=a),this.getTechnique(M,e)}}class He extends Oe{constructor(){super(...arguments),this.width=0,this.color=[1,1,1,1],this.markerPrimitive="arrow",this.markerScale=1,this.placement="end",this.cap=0,this.anchor=0,this.hasTip=!1,this.shadingEnabled=!1,this.worldSpace=!1,this.worldSized=!1,this.hideOnShortSegments=!1,this.hasSlicePlane=!1,this.vvFastUpdate=!1,this.stipplePattern=null,this.markerTexture=null}}class Ye{constructor(e,a){this.layout=e,this._parameters=a}elementCount(){return this._parameters.placement==="begin-end"?12:6}write(e,a,r,S){if(S==null)return;let{buffer:m,offset:V}=S,u=r.get("position").data,i=u.length/3,l=[1,0,0],v=r.get("normal");this._parameters.worldSpace&&v!=null&&(l=v.data);let c=1,y=0;this._parameters.vvSize?y=r.get("sizeFeatureAttribute").data[0]:r.has("size")&&(c=r.get("size").data[0]);let z=[1,1,1,1],j=0;this._parameters.vvColor?j=r.get("colorFeatureAttribute").data[0]:r.has("color")&&(z=r.get("color").data);let N=0;this._parameters.vvOpacity&&(N=r.get("opacityFeatureAttribute").data[0]);let P=new Float32Array(m.buffer),f=new Float16Array(m.buffer),k=new Uint8Array(m.buffer),p=V*(this.layout.stride/4),b=P.BYTES_PER_ELEMENT/f.BYTES_PER_ELEMENT,Z=4/b,x=(n,O,d,h)=>{P[p++]=n[0],P[p++]=n[1],P[p++]=n[2],Ce(O,n,f,p*b),p+=Z;let s=p*b;if(f[s++]=d[0],f[s++]=d[1],p=Math.ceil(s/b),this._parameters.vvColor)P[p++]=j;else{let W=Math.min(h*4,z.length-4),C=p++*4;k[C]=z[W]*255,k[C+1]=z[W+1]*255,k[C+2]=z[W+2]*255,k[C+3]=z[W+3]*255}this._parameters.vvOpacity&&(P[p++]=N),s=p*b,this._parameters.vvSize?(P[p++]=y,s+=2):f[s++]=c,this._parameters.worldSpace&&(f[s++]=l[0],f[s++]=l[1],f[s++]=l[2]),p=Math.ceil(s/b)},R=(n,O)=>{let d=E(Ke,u[n*3],u[n*3+1],u[n*3+2]),h=Je,s=n+O;do E(h,u[s*3],u[s*3+1],u[s*3+2]),s+=O;while(re(d,h)&&s>=0&&s<i);e&&(D(d,d,e),D(h,h,e)),x(d,h,[-1,-1],n),x(d,h,[1,-1],n),x(d,h,[1,1],n),x(d,h,[-1,-1],n),x(d,h,[1,1],n),x(d,h,[-1,1],n)},T=this._parameters.placement;(T==="begin"||T==="begin-end")&&R(0,1),(T==="end"||T==="begin-end")&&R(i-1,-1)}}const Ke=J(),Je=J(),Xe=Object.freeze(Object.defineProperty({__proto__:null,build:X},Symbol.toStringTag,{value:"Module"}));export{ct as h};
