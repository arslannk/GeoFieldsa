import{e as n,a as x,i as q,m as Be,r as D,j,l as Y,A as Ce,t as d,u as Pe}from"./getEmissions.glsl-DP1POPHa.js";import{bu as ae,oC as b,s2 as Oe,dV as X,ag as u,ah as ne,ao as $,_ as ge,kq as L,j7 as Te,j8 as Ne,aP as Ae,gl as qe,np as Ye,sR as Je,cM as Ze,BB as k,bn as K,e4 as We,bM as f,ql as Ue,bl as S,eg as oe,eh as Ve,eF as Xe,mL as m,lb as g,jE as ke}from"./index-B_8_kMRm.js";import{b5 as fe,aO as pe,l as Ke,f as J,aK as ve,q as be,y as _,Z as Qe,a6 as xe,a7 as Se,x as Q,C as we,A as Ie,E as et,b6 as tt,b7 as it,b8 as at,a3 as nt,ar as ot}from"./VertexColor.glsl-CyarQcmL.js";import{T as ze,g as ye}from"./RenderingContext-Hy0NpjOt.js";import{t as B}from"./NoParameters-B8kJavcx.js";import{i as _e}from"./doublePrecisionUtils-u2vRxgNU.js";function rt(e){e.fragment.uniforms.add(new fe("projInfo",t=>lt(t.camera))),e.fragment.uniforms.add(new pe("zScale",t=>st(t.camera))),e.fragment.code.add(n`vec3 reconstructPosition(vec2 fragCoord, float depth) {
return vec3((fragCoord * projInfo.xy + projInfo.zw) * (zScale.x * depth + zScale.y), depth);
}`)}function lt(e){let t=e.projectionMatrix;return t[11]===0?ae(re,2/(e.fullWidth*t[0]),2/(e.fullHeight*t[5]),(1+t[12])/t[0],(1+t[13])/t[5]):ae(re,-2/(e.fullWidth*t[0]),-2/(e.fullHeight*t[5]),(1-t[8])/t[0],(1-t[9])/t[5])}const re=Oe();function st(e){return e.projectionMatrix[11]===0?b(le,0,1):b(le,1,0)}const le=X();let ai=class extends x{constructor(t,i,a){super(t,"mat4",1,(o,r,l)=>o.setUniformMatrix4fv(t,i(r,l),a))}},ct=class extends Be{constructor(){super(...arguments),this.receiveShadows=!0}};u([q()],ct.prototype,"receiveShadows",void 0);function ri(e,t){return e.receiveShadows&&t.shadowHighlight?.getTexture()!=null}const dt=3e5,Z=5e5;let y=class extends Ke{constructor(){super(...arguments),this.consumes={required:["normals"]},this.produces="disabled"}get enabled(){return!this.destroying&&!this.destroyed&&this.produces===J.AMBIENT_ILLUMINATION}get _belowMaxElevation(){return(this.view.state.camera.relativeElevation??1/0)<Z}get _useGlobalIllumination(){return this._belowMaxElevation&&this.view.stage.renderer.isFeatureEnabled(11)}get _useSSAO(){return this._belowMaxElevation&&this.view.stage.renderer.isFeatureEnabled(3)}_enable(){this.produces=J.AMBIENT_ILLUMINATION,this.requestRender(1)}_disable(){this.produces="disabled",this.requestRender(1)}};u([ne()],y.prototype,"consumes",void 0),u([ne()],y.prototype,"produces",void 0),y=u([$("esri.views.3d.webgl-engine.effects.AmbientIllumination")],y);function Me(){let e=new _e,t=e.fragment;return e.include(ve),e.include(rt),t.include(be),t.include(D),t.uniforms.add(new _("radius",i=>C(i.camera))).code.add(n`vec3 sphere[16] = vec3[16](
vec3(0.186937, 0.0, 0.0),
vec3(0.700542, 0.0, 0.0),
vec3(-0.864858, -0.481795, -0.111713),
vec3(-0.624773, 0.102853, -0.730153),
vec3(-0.387172, 0.260319, 0.007229),
vec3(-0.222367, -0.642631, -0.707697),
vec3(-0.01336, -0.014956, 0.169662),
vec3(0.122575, 0.1544, -0.456944),
vec3(-0.177141, 0.85997, -0.42346),
vec3(-0.131631, 0.814545, 0.524355),
vec3(-0.779469, 0.007991, 0.624833),
vec3(0.308092, 0.209288,0.35969),
vec3(0.359331, -0.184533, -0.377458),
vec3(0.192633, -0.482999, -0.065284),
vec3(0.233538, 0.293706, -0.055139),
vec3(0.417709, -0.386701, 0.442449)
);
float fallOffFunction(float vv, float vn, float bias) {
float f = max(radius * radius - vv, 0.0);
return f * f * f * max(vn - bias, 0.0);
}`),t.code.add(n`float aoValueFromPositionsAndNormal(vec3 C, vec3 n_C, vec3 Q) {
vec3 v = Q - C;
float vv = dot(v, v);
float vn = dot(normalize(v), n_C);
return fallOffFunction(vv, vn, 0.1);
}`),e.outputs.add("fragOcclusion","float"),t.uniforms.add(new j("normalMap",i=>i.normalTexture),new j("depthMap",i=>i.depthTexture),new Y("projScale",i=>i.projScale),new j("rnm",i=>i.noiseTexture),new Qe("rnmScale",(i,a)=>b(se,a.camera.fullWidth/i.noiseTexture.descriptor.width,a.camera.fullHeight/i.noiseTexture.descriptor.height)),new Y("intensity",i=>i.intensity),new pe("screenSize",i=>b(se,i.camera.fullWidth,i.camera.fullHeight))).main.add(n`
    float depth = depthFromTexture(depthMap, uv);

    // Early out if depth is out of range, such as in the sky
    if (depth >= 1.0 || depth <= 0.0) {
      fragOcclusion = 1.0;
      return;
    }

    // get the normal of current fragment
    ivec2 iuv = ivec2(uv * vec2(textureSize(normalMap, 0)));
    vec4 norm4 = texelFetch(normalMap, iuv, 0);
    if (norm4.a == 0.0) {
      fragOcclusion = 1.0;
      return;
    }
    vec3 norm = normalize(norm4.xyz * 2.0 - 1.0);

    float currentPixelDepth = linearizeDepth(depth);
    vec3 currentPixelPos = reconstructPosition(gl_FragCoord.xy, currentPixelDepth);

    float sum = 0.0;
    vec3 tapPixelPos;

    vec3 fres = normalize(2.0 * texture(rnm, uv * rnmScale).xyz - 1.0);

    // note: the factor 2.0 should not be necessary, but makes ssao much nicer.
    // bug or deviation from CE somewhere else?
    float ps = projScale / (2.0 * currentPixelPos.z * zScale.x + zScale.y);

    for(int i = 0; i < ${n.int(16)}; ++i) {
      vec2 unitOffset = reflect(sphere[i], fres).xy;
      vec2 offset = vec2(-unitOffset * radius * ps);

      // don't use current or very nearby samples
      if( abs(offset.x) < 2.0 || abs(offset.y) < 2.0){
        continue;
      }

      vec2 tc = vec2(gl_FragCoord.xy + offset);
      if (tc.x < 0.0 || tc.y < 0.0 || tc.x > screenSize.x || tc.y > screenSize.y) continue;
      vec2 tcTap = tc / screenSize;
      float occluderFragmentDepth = linearDepthFromTexture(depthMap, tcTap);

      tapPixelPos = reconstructPosition(tc, occluderFragmentDepth);

      sum += aoValueFromPositionsAndNormal(currentPixelPos, norm, tapPixelPos);
    }

    // output the result
    float A = max(1.0 - sum * intensity / float(${n.int(16)}), 0.0);

    // Anti-tone map to reduce contrast and drag dark region farther: (x^0.2 + 1.2 * x^4) / 2.2
    A = (pow(A, 0.2) + 1.2 * pow(A, 4.0)) * INV_GAMMA;

    fragOcclusion = A;
  `),e}function C(e){return Math.max(10,e.computeScreenPixelSizeAtDistance(Math.abs(e.relativeElevation*4))*20)}const se=X(),ut=Object.freeze(Object.defineProperty({__proto__:null,build:Me,getRadius:C},Symbol.toStringTag,{value:"Module"}));let ht=class extends x{constructor(t,i,a){super(t,"vec2",2,(o,r,l,s)=>o.setUniform2fv(t,i(r,l,s),a))}};function Ee(){let e=new _e,t=e.fragment;return e.include(ve),t.include(be),t.uniforms.add(new j("depthMap",i=>i.depthTexture),new Ce("tex",i=>i.colorTexture),new ht("blurSize",i=>i.blurSize),new Y("projScale",(i,a)=>{let o=a.camera.distance;return o>5e4?Math.max(0,i.projScale-(o-5e4)):i.projScale})),t.code.add(n`
    void blurFunction(vec2 uv, float r, float center_d, float sharpness, inout float wTotal, inout float bTotal) {
      float c = texture(tex, uv).r;
      float d = linearDepthFromTexture(depthMap, uv);

      float ddiff = d - center_d;

      float w = exp(-r * r * ${n.float(.08)} - ddiff * ddiff * sharpness);
      wTotal += w;
      bTotal += w * c;
    }
  `),e.outputs.add("fragBlur","float"),t.main.add(n`
    float b = 0.0;
    float w_total = 0.0;

    float center_d = linearDepthFromTexture(depthMap, uv);

    float sharpness = -0.05 * projScale / center_d;
    for (int r = -${n.int(4)}; r <= ${n.int(4)}; ++r) {
      float rf = float(r);
      vec2 uvOffset = uv + rf * blurSize;
      blurFunction(uvOffset, rf, center_d, sharpness, w_total, b);
    }
    fragBlur = b / w_total;`),e}const mt=Object.freeze(Object.defineProperty({__proto__:null,build:Ee},Symbol.toStringTag,{value:"Module"}));let W=class extends xe{constructor(){super(...arguments),this.shader=new Se(mt,()=>ge(()=>Promise.resolve().then(()=>Vt),void 0,import.meta.url))}initializePipeline(){return ze({colorWrite:ye})}};W=u([$("esri.views.3d.webgl-engine.effects.ssao.SSAOBlurTechnique")],W);const gt="eXKEvZaUc66cjIKElE1jlJ6MjJ6Ufkl+jn2fcXp5jBx7c6KEflSGiXuXeW6OWs+tfqZ2Yot2Y7Zzfo2BhniEj3xoiXuXj4eGZpqEaHKDWjSMe7palFlzc3BziYOGlFVzg6Zzg7CUY5JrjFF7eYJ4jIKEcyyEonSXe7qUfqZ7j3xofqZ2c4R5lFZ5Y0WUbppoe1l2cIh2ezyUho+BcHN2cG6DbpqJhqp2e1GcezhrdldzjFGUcyxjc3aRjDyEc1h7Sl17c6aMjH92pb6Mjpd4dnqBjMOEhqZleIOBYzB7gYx+fnqGjJuEkWlwnCx7fGl+c4hjfGyRe5qMlNOMfnqGhIWHc6OMi4GDc6aMfqZuc6aMzqJzlKZ+lJ6Me3qRfoFue0WUhoR5UraEa6qMkXiPjMOMlJOGe7JrUqKMjK6MeYRzdod+Sl17boiPc6qEeYBlcIh2c1WEe7GDiWCDa0WMjEmMdod+Y0WcdntzhmN8WjyMjKJjiXtzgYxYaGd+a89zlEV7e2GJfnd+lF1rcK5zc4p5cHuBhL6EcXp5eYB7fnh8iX6HjIKEeaxuiYOGc66RfG2Ja5hzjlGMjEmMe9OEgXuPfHyGhPeEdl6JY02McGuMfnqGhFiMa3WJfnx2l4hwcG1uhmN8c0WMc39og1GBbrCEjE2EZY+JcIh2cIuGhIWHe0mEhIVrc09+gY5+eYBlnCyMhGCDl3drfmmMgX15aGd+gYx+fnuRfnhzY1SMsluJfnd+hm98WtNrcIuGh4SEj0qPdkqOjFF7jNNjdnqBgaqUjMt7boeBhnZ4jDR7c5pze4GGjEFrhLqMjHyMc0mUhKZze4WEa117kWlwbpqJjHZ2eX2Bc09zeId+e0V7WlF7jHJ2l72BfId8l3eBgXyBe897jGl7c66cgW+Xc76EjKNbgaSEjGx4fId8jFFjgZB8cG6DhlFziZhrcIh2fH6HgUqBgXiPY8dahGFzjEmMhEFre2dxhoBzc5SGfleGe6alc7aUeYBlhKqUdlp+cH5za4OEczxza0Gcc4J2jHZ5iXuXjH2Jh5yRjH2JcFx+hImBjH+MpddCl3dreZeJjIt8ZW18bm1zjoSEeIOBlF9oh3N7hlqBY4+UeYFwhLJjeYFwaGd+gUqBYxiEYot2fqZ2ondzhL6EYyiEY02Ea0VjgZB8doaGjHxoc66cjEGEiXuXiXWMiZhreHx8frGMe75rY02Ec5pzfnhzlEp4a3VzjM+EhFFza3mUY7Zza1V5e2iMfGyRcziEhDyEkXZ2Y4OBnCx7g5t2eyBjgV6EhEFrcIh2dod+c4Z+nJ5zjm15jEmUeYxijJp7nL6clIpjhoR5WrZraGd+fnuRa6pzlIiMg6ZzfHx5foh+eX1ufnB5eX1ufnB5aJt7UqKMjIh+e3aBfm5lbYSBhGFze6J4c39oc0mUc4Z+e0V7fKFVe0WEdoaGY02Ec4Z+Y02EZYWBfH6HgU1+gY5+hIWUgW+XjJ57ebWRhFVScHuBfJ6PhBx7WqJzlM+Ujpd4gHZziX6HjHmEgZN+lJt5boiPe2GJgX+GjIGJgHZzeaxufnB5hF2JtdN7jJ57hp57hK6ElFVzg6ZzbmiEbndzhIWHe3uJfoFue3qRhJd2j3xoc65zlE1jc3p8lE1jhniEgXJ7e657vZaUc3qBh52BhIF4aHKDa9drgY5+c52GWqZzbpqJe8tjnM+UhIeMfo2BfGl+hG1zSmmMjKJjZVaGgX15c1lze0mEp4OHa3mUhIWHhDyclJ6MeYOJkXiPc0VzhFiMlKaEboSJa5Jze41re3qRhn+HZYWBe0mEc4p5fnORbox5lEp4hGFjhGGEjJuEc1WEhLZjeHeGa7KlfHx2hLaMeX1ugY5+hIWHhKGPjMN7c1WEho1zhoBzZYx7fnhzlJt5exyUhFFziXtzfmmMa6qMYyiEiXxweV12kZSMeWqXSl17fnhzxmmMrVGEe1mcc4p5eHeGjK6MgY5+doaGa6pzlGV7g1qBh4KHkXiPeW6OaKqafqZ2eXZ5e1V7jGd7boSJc3BzhJd2e0mcYot2h1RoY8dahK6EQmWEWjx7e1l2lL6UgXyBdnR4eU9zc0VreX1umqaBhld7fo2Bc6KEc5Z+hDyEcIeBWtNrfHyGe5qMhMuMe5qMhEGEbVVupcNzg3aHhIF4boeBe0mEdlptc39ofFl5Y8uUlJOGiYt2UmGEcyxjjGx4jFF7a657ZYWBnElzhp57iXtrgZN+tfOEhIOBjE2HgU1+e8tjjKNbiWCDhE15gUqBgYN7fnqGc66ce9d7iYSBj0qPcG6DnGGcT3eGa6qMZY+JlIiMl4hwc3aRdnqBlGV7eHJ2hLZjfnuRhDyEeX6MSk17g6Z+c6aUjHmEhIF4gXyBc76EZW18fGl+fkl+jCxrhoVwhDyUhIqGlL2DlI6EhJd2tdN7eYORhEGMa2Faa6pzc3Bzc4R5lIRznM+UY9eMhDycc5Z+c4p5c4iGY117pb6MgXuPrbJafnx2eYOJeXZ5e657hDyEcziElKZjfoB5eHeGj4WRhGGEe6KGeX1utTStc76EhFGJnCyMa5hzfH6HnNeceYB7hmN8gYuMhIVrczSMgYF8h3N7c5pza5hzjJqEYIRdgYuMlL2DeYRzhGGEeX1uhLaEc4iGeZ1zdl6JhrVteX6Me2iMfm5lWqJzSpqEa6pzdnmchHx2c6OMhNdrhoR5g3aHczxzeW52gV6Ejm15frGMc0Vzc4Z+l3drfniJe+9rWq5rlF1rhGGEhoVwe9OEfoh+e7pac09+c3qBY0lrhDycdnp2lJ6MiYOGhGCDc3aRlL2DlJt5doaGdnp2gYF8gWeOjF2Uc4R5c5Z+jEmMe7KEc4mEeYJ4dmyBe0mcgXiPbqJ7eYB7fmGGiYSJjICGlF1reZ2PnElzbpqJfH6Hc39oe4WEc5eJhK6EhqyJc3qBgZB8c09+hEmEaHKDhFGJc5SGiXWMUpaEa89zc6OMnCyMiXtrho+Be5qMc7KEjJ57dmN+hKGPjICGbmiEe7prdod+hGCDdnmchBx7eX6MkXZ2hGGEa657hm98jFFjY5JreYOJgY2EjHZ2a295Y3FajJ6Mc1J+YzB7e4WBjF2Uc4R5eV12gYxzg1qBeId+c9OUc5pzjFFjgY5+hFiMlIaPhoR5lIpjjIKBlNdSe7KEeX2BfrGMhIqGc65zjE2UhK6EklZ+QmWEeziMWqZza3VzdnR4foh+gYF8n3iJiZhrnKp7gYF8eId+lJ6Me1lrcIuGjKJjhmN8c66MjFF7a6prjJ6UnJ5zezyUfruRWlF7nI5zfHyGe657h4SEe8tjhBx7jFFjc09+c39ojICMeZeJeXt+YzRzjHZ2c0WEcIeBeXZ5onSXkVR+gYJ+eYFwdldzgYF7eX2BjJ6UiXuXlE1jh4SEe1mchLJjc4Z+hqZ7eXZ5bm1zlL6Ue5p7iWeGhKqUY5pzjKJjcIeBe8t7gXyBYIRdlEp4a3mGnK6EfmmMZpqEfFl5gYxzjKZuhGFjhoKGhHx2fnx2eXuMe3aBiWeGvbKMe6KGa5hzYzB7gZOBlGV7hmN8hqZlYot2Y117a6pzc6KEfId8foB5rctrfneJfJ6PcHN2hFiMc5pzjH92c0VzgY2EcElzdmCBlFVzg1GBc65zY4OBboeBcHiBeYJ4ewxzfHx5lIRzlEmEnLKEbk1zfJ6PhmN8eYBljBiEnMOEiXxwezyUcIeBe76EdsKEeX2BdnR4jGWUrXWMjGd7fkl+j4WRlEGMa5Jzho+BhDyEfnqMeXt+g3aHlE1jczClhNN7ZW18eHx8hGFjZW18iXWMjKJjhH57gYuMcIuGWjyMe4ZtjJuExmmMj4WRdntzi4GDhFFzYIRdnGGcjJp7Y0F7e4WEkbCGiX57fnSHa657a6prhBCMe3Z+SmmMjH92eHJ2hK6EY1FzexhrvbKMnI5za4OEfnd+eXuMhImBe897hLaMjN+EfG+BeIOBhF1+eZeJi4GDkXZ2eXKEgZ6Ejpd4c2GHa1V5e5KUfqZuhCx7jKp7lLZrg11+hHx2hFWUoot2nI5zgbh5mo9zvZaUe3qRbqKMfqZ2kbCGhFiM";let ft=class extends B{constructor(){super(...arguments),this.projScale=1}},pt=class extends ft{constructor(){super(...arguments),this.intensity=1}},vt=class extends B{},bt=class extends vt{constructor(){super(...arguments),this.blurSize=X()}},U=class extends xe{constructor(){super(...arguments),this.shader=new Se(ut,()=>ge(()=>Promise.resolve().then(()=>Xt),void 0,import.meta.url))}initializePipeline(){return ze({colorWrite:ye})}};U=u([$("esri.views.3d.webgl-engine.effects.ssao.SSAOTechnique")],U);const xt=2;let ce=class extends y{constructor(e){super(e),this._enableTime=L(0),this._passParameters=new pt,this._drawParameters=new bt}initialize(){let e=Uint8Array.from(atob(gt),i=>i.charCodeAt(0)),t=new Te(32);t.wrapMode=33071,t.pixelFormat=6407,t.wrapMode=10497,t.hasMipmap=!0,this._passParameters.noiseTexture=new Ne(this.renderingContext,t,e),this.addHandles(Ae(()=>this._useSSAO,i=>{this._enableTime=L(0),i?this._enable():this._disable()},qe))}destroy(){this._passParameters.noiseTexture=Ye(this._passParameters.noiseTexture)}render(e){let t=e.find(({name:$e})=>$e==="normals"),i=t?.getTexture(),a=t?.getTexture(Je);if(!i||!a)return;let o=this.techniques.getCompiled(U),r=this.techniques.getCompiled(W);if(!o||!r){this._enableTime=L(performance.now()),this.requestRender(1);return}this._enableTime===0&&(this._enableTime=L(performance.now()));let l=this.renderingContext,s=this.view.qualitySettings.fadeDuration,c=this.bindParameters,p=c.camera,He=p.relativeElevation,Re=Ze((Z-He)/(Z-dt),0,1),te=s>0?Math.min(s,performance.now()-this._enableTime)/s:1,De=te*Re;this._passParameters.normalTexture=i,this._passParameters.depthTexture=a,this._passParameters.projScale=1/p.computeScreenPixelSizeAtDistance(1),this._passParameters.intensity=4*St/C(p)**6*De;let w=p.fullViewport[2],I=p.fullViewport[3],P=this.fboCache.acquire(w,I,"ssao input",2);l.bindFramebuffer(P.fbo),l.setViewport(0,0,w,I),l.bindTechnique(o,c,this._passParameters,this._drawParameters),l.screen.draw();let M=Math.round(w/2),E=Math.round(I/2),O=this.fboCache.acquire(M,E,"ssao blur",0);l.bindFramebuffer(O.fbo),this._drawParameters.colorTexture=P.getTexture(),b(this._drawParameters.blurSize,0,2/I),l.bindTechnique(r,c,this._passParameters,this._drawParameters),l.setViewport(0,0,M,E),l.screen.draw(),P.release();let ie=this.fboCache.acquire(M,E,J.AMBIENT_ILLUMINATION,0);return l.bindFramebuffer(ie.fbo),l.setViewport(0,0,w,I),l.setClearColor(1,1,1,0),l.clear(16384),this._drawParameters.colorTexture=O.getTexture(),b(this._drawParameters.blurSize,2/w,0),l.bindTechnique(r,c,this._passParameters,this._drawParameters),l.setViewport(0,0,M,E),l.screen.draw(),l.setViewport4fv(p.fullViewport),O.release(),te<1&&this.requestRender(2),ie}};ce=u([$("esri.views.3d.webgl-engine.effects.ssao.SSAO")],ce);const St=.5;function wt(e,t){t.receiveAmbientOcclusion?(e.uniforms.add(new Q("ssaoTex",i=>i.ssao?.getTexture())),e.constants.add("blurSizePixelsInverse","float",1/xt),e.code.add(n`float evaluateAmbientOcclusionInverse() {
vec2 ssaoTextureSizeInverse = 1.0 / vec2(textureSize(ssaoTex, 0));
return texture(ssaoTex, gl_FragCoord.xy * blurSizePixelsInverse * ssaoTextureSizeInverse).r;
}
float evaluateAmbientOcclusion() {
return 1.0 - evaluateAmbientOcclusionInverse();
}`)):e.code.add(n`float evaluateAmbientOcclusionInverse() { return 1.0; }
float evaluateAmbientOcclusion() { return 0.0; }`)}let T=class extends x{constructor(t,i,a,o){super(t,"float",0,(r,l)=>r.setUniform1fv(t,a(l),o),i)}};function It(e,t){e.uniforms.add(new T("shR",9,({lighting:i})=>i.sh.r),new T("shG",9,({lighting:i})=>i.sh.g),new T("shB",9,({lighting:i})=>i.sh.b)),e.code.add(n`vec3 calculateAmbientIrradiance(vec3 normal) {
vec3 ambientLight = 0.282095 * vec3(shR[0], shG[0], shB[0]);
vec4 sh1 = vec4(
0.488603 * normal.x,
0.488603 * normal.z,
0.488603 * normal.y,
1.092548 * normal.x * normal.y
);
vec4 sh2 = vec4(
1.092548 * normal.y * normal.z,
0.315392 * (3.0 * normal.z * normal.z - 1.0),
1.092548 * normal.x * normal.z,
0.546274 * (normal.x * normal.x - normal.y * normal.y)
);
vec4 lightingAmbientSH_R1 = vec4(shR[1], shR[2], shR[3], shR[4]);
vec4 lightingAmbientSH_G1 = vec4(shG[1], shG[2], shG[3], shG[4]);
vec4 lightingAmbientSH_B1 = vec4(shB[1], shB[2], shB[3], shB[4]);
ambientLight += vec3(
dot(lightingAmbientSH_R1, sh1),
dot(lightingAmbientSH_G1, sh1),
dot(lightingAmbientSH_B1, sh1)
);
vec4 lightingAmbientSH_R2 = vec4(shR[5], shR[6], shR[7], shR[8]);
vec4 lightingAmbientSH_G2 = vec4(shG[5], shG[6], shG[7], shG[8]);
vec4 lightingAmbientSH_B2 = vec4(shB[5], shB[6], shB[7], shB[8]);
ambientLight += vec3(
dot(lightingAmbientSH_R2, sh2),
dot(lightingAmbientSH_G2, sh2),
dot(lightingAmbientSH_B2, sh2)
);
return ambientLight;
}`),(t.pbrMode===1||t.pbrMode===2)&&e.code.add(n`const vec3 skyTransmittance = vec3(0.9, 0.9, 1.0);
vec3 calculateAmbientRadiance()
{
vec3 ambientLight = 1.2 * (0.282095 * vec3(shR[0], shG[0], shB[0])) - 0.2;
return ambientLight *= skyTransmittance;
}`)}const R=new we("mainLightDirection",e=>e.lighting.mainLight.direction),V=new we("mainLightIntensity",e=>e.lighting.mainLight.intensity);function zt(e){e.uniforms.add(R,V),e.code.add(n`vec3 applyShading(vec3 shadingNormal, float shadow) {
float dotVal = clamp(dot(shadingNormal, mainLightDirection), 0.0, 1.0);
return mainLightIntensity * ((1.0 - shadow) * dotVal);
}`)}function yt(e){e.code.add(n`vec3 evaluateDiffuseIlluminationHemisphere(vec3 ambientGround, vec3 ambientSky, float NdotNG) {
return ((1.0 - NdotNG) * ambientGround + (1.0 + NdotNG) * ambientSky) * 0.5;
}`),e.code.add(n`float integratedRadiance(float cosTheta2, float roughness) {
return (cosTheta2 - 1.0) / (cosTheta2 * (1.0 - roughness * roughness) - 1.0);
}`),e.code.add(n`vec3 evaluateSpecularIlluminationHemisphere(vec3 ambientGround, vec3 ambientSky, float RdotNG, float roughness) {
float cosTheta2 = 1.0 - RdotNG * RdotNG;
float intRadTheta = integratedRadiance(cosTheta2, roughness);
float ground = RdotNG < 0.0 ? 1.0 - intRadTheta : 1.0 + intRadTheta;
float sky = 2.0 - ground;
return (ground * ambientGround + sky * ambientSky) * 0.5;
}`)}function Le(e){e.code.add(n`struct PBRShadingInfo
{
float NdotV;
float NdotL;
float LdotH;
float NdotUP;
float RdotUP;
float NdotAmbDir;
float NdotH_Horizon;
float NdotH;
vec3 skyRadianceToSurface;
vec3 groundRadianceToSurface;
vec3 skyIrradianceToSurface;
vec3 groundIrradianceToSurface;
vec3 reflectedView;
float averageAmbientRadiance;
vec3 albedoLinear;
vec3 f0;
vec3 f90;
vec3 diffuseColor;
float metalness;
float roughness;
};`)}function _t(e){e.include(Le),e.include(D),e.uniforms.add(R).code.add(n`void calculateCommonInputs(out PBRShadingInfo inputs, vec3 normal, vec3 viewDirection, vec3 upDirection, vec3 albedo) {
vec3 h = normalize(mainLightDirection - viewDirection);
inputs.NdotV = clamp(abs(dot(normal, -viewDirection)), 0.001, 1.0);
inputs.NdotUP = clamp(dot(normal, upDirection), -1.0, 1.0);
inputs.reflectedView = normalize(reflect(-viewDirection, normal));
inputs.RdotUP = clamp(dot(inputs.reflectedView, upDirection), -1.0, 1.0);
inputs.albedoLinear = linearizeGamma(albedo);
inputs.NdotH = clamp(dot(normal, h), 0.0, 1.0);
inputs.NdotL = clamp(dot(normal, mainLightDirection), 0.001, 1.0);
}`),e.code.add(n`vec3 mrr = vec3(0.0, 0.6, 0.2);
void calculatePBRInputs(out PBRShadingInfo inputs, vec3 normal, vec3 viewDirection, vec3 upDirection, vec3 albedo) {
calculateCommonInputs(inputs, normal, viewDirection, upDirection, albedo);
inputs.metalness = mrr[0];
inputs.roughness = clamp(mrr[1] * mrr[1], 0.001, 0.99);
inputs.f0 = (0.16 * mrr[2] * mrr[2]) * (1.0 - inputs.metalness) + inputs.albedoLinear * inputs.metalness;
inputs.f90 = vec3(clamp(dot(inputs.f0, vec3(50.0 * 0.33)), 0.0, 1.0));
inputs.diffuseColor = inputs.albedoLinear * (vec3(1.0) - inputs.f0) * (1.0 - inputs.metalness);
}`)}function ee(e){let t=.3183098861837907;e.constants.add("PI","float",3.141592653589793),e.constants.add("LIGHT_NORMALIZATION","float",t),e.constants.add("INV_PI","float",t),e.constants.add("ONE_QUATER_PI","float",.78539816339745),e.constants.add("HALF_PI","float",1.570796326794897),e.constants.add("THREE_QUATER_PI","float",2.35619449019234),e.constants.add("TWO_PI","float",6.28318530717958),e.constants.add("PI_SQUARED","float",9.86960440108936)}function Mt(e,t){e.include(D),e.include(ee),e.include(Le),e.include(_t),(t.pbrMode===1||t.pbrMode===2||t.pbrMode===5||t.pbrMode===6)&&(e.code.add(n`float normalDistribution(float NdotH, float roughness)
{
float a = NdotH * roughness;
float b = roughness / (1.0 - NdotH * NdotH + a * a);
return b * b * INV_PI;
}`),e.code.add(n`const vec4 c0 = vec4(-1.0, -0.0275, -0.572,  0.022);
const vec4 c1 = vec4( 1.0,  0.0425,  1.040, -0.040);
const vec2 c2 = vec2(-1.04, 1.04);
vec2 prefilteredDFGAnalytical(float roughness, float NdotV) {
vec4 r = roughness * c0 + c1;
float a004 = min(r.x * r.x, exp2(-9.28 * NdotV)) * r.x + r.y;
return c2 * a004 + r.zw;
}`)),(t.pbrMode===1||t.pbrMode===2)&&(e.include(yt),e.code.add(n`vec3 evaluateEnvironmentIllumination(PBRShadingInfo inputs) {
vec3 indirectDiffuse = evaluateDiffuseIlluminationHemisphere(inputs.groundIrradianceToSurface, inputs.skyIrradianceToSurface, inputs.NdotUP);
vec3 indirectSpecular = evaluateSpecularIlluminationHemisphere(inputs.groundRadianceToSurface, inputs.skyRadianceToSurface, inputs.RdotUP, inputs.roughness);
vec3 diffuseComponent = inputs.diffuseColor * indirectDiffuse * INV_PI;
vec2 dfg = prefilteredDFGAnalytical(inputs.roughness, inputs.NdotV);
vec3 specularColor = inputs.f0 * dfg.x + inputs.f90 * dfg.y;
vec3 specularComponent = specularColor * indirectSpecular;
return (diffuseComponent + specularComponent);
}`)),(t.pbrMode===5||t.pbrMode===6)&&e.code.add(n`const vec3 fresnelReflectionSimplified = vec3(0.04);
void calculateSimplifiedInputs(out PBRShadingInfo inputs, vec3 normal, vec3 viewDirection, vec3 upDirection, vec3 albedo) {
calculateCommonInputs(inputs, normal, viewDirection, upDirection, albedo);
float lightness = 0.3 * inputs.albedoLinear[0] + 0.5 * inputs.albedoLinear[1] + 0.2 * inputs.albedoLinear[2];
inputs.f0 = (0.85 * lightness + 0.15) * fresnelReflectionSimplified;
inputs.f90 =  vec3(clamp(dot(inputs.f0, vec3(50.0 * 0.33)), 0.0, 1.0));
}`)}function pi(e,t){e.include(ee),e.code.add(n`
    struct PBRShadingWater {
      float NdotL;   // cos angle between normal and light direction
      float NdotV;   // cos angle between normal and view direction
      float NdotH;   // cos angle between normal and half vector
      float VdotH;   // cos angle between view direction and half vector
      float LdotH;   // cos angle between light direction and half vector
      float VdotN;   // cos angle between view direction and normal vector
    };

    float dtrExponent = ${t.useCustomDTRExponentForWater?"2.2":"2.0"};
  `),e.code.add(n`vec3 fresnelReflection(float angle, vec3 f0, float f90) {
return f0 + (f90 - f0) * pow(1.0 - angle, 5.0);
}`),e.code.add(n`float normalDistributionWater(float NdotH, float roughness) {
float r2 = roughness * roughness;
float NdotH2 = NdotH * NdotH;
float denom = pow((NdotH2 * (r2 - 1.0) + 1.0), dtrExponent) * PI;
return r2 / denom;
}`),e.code.add(n`float geometricOcclusionKelemen(float LoH) {
return 0.25 / (LoH * LoH);
}`),e.code.add(n`vec3 brdfSpecularWater(in PBRShadingWater props, float roughness, vec3 F0, float F0Max) {
vec3  F = fresnelReflection(props.VdotH, F0, F0Max);
float dSun = normalDistributionWater(props.NdotH, roughness);
float V = geometricOcclusionKelemen(props.LdotH);
float diffusionSunHaze = mix(roughness + 0.045, roughness + 0.385, 1.0 - props.VdotH);
float strengthSunHaze  = 1.2;
float dSunHaze = normalDistributionWater(props.NdotH, diffusionSunHaze) * strengthSunHaze;
return ((dSun + dSunHaze) * V) * F;
}`)}function Et(e,t){t.receiveGlobalIllumination?(e.uniforms.add(new Ie("hasGlobalIlluminationTexture",i=>i.globalIllumination!=null),new Q("globalIlluminationTexture",i=>i.globalIllumination?.getTexture())),e.constants.add("globalIlluminationEmissionNoiseThreshold","float",.01),e.code.add(n`vec3 readGlobalIlluminationOcclusionInverse() {
if (!hasGlobalIlluminationTexture) {
return vec3(1.0);
}
ivec2 texel = ivec2(gl_FragCoord.xy);
return vec3(texelFetch(globalIlluminationTexture, texel, 0).a);
}
vec3 readGlobalIlluminationOcclusion() {
return 1.0 - readGlobalIlluminationOcclusionInverse();
}
vec3 suppressBlackNoise(vec3 color) {
float peak = max(color.r, max(color.g, color.b));
if (peak <= globalIlluminationEmissionNoiseThreshold) {
return vec3(0.0);
}
float correctedPeak = (peak - globalIlluminationEmissionNoiseThreshold) / (1.0 - globalIlluminationEmissionNoiseThreshold);
return color * (correctedPeak / peak);
}
vec4 readGlobalIlluminationEmission() {
if (!hasGlobalIlluminationTexture) {
return vec4(0.0);
}
ivec2 texel = ivec2(gl_FragCoord.xy);
vec3 color = texelFetch(globalIlluminationTexture, texel, 0).rgb;
return vec4(suppressBlackNoise(color), 0.0);
}`)):e.code.add(n`vec3 readGlobalIlluminationOcclusionInverse() { return vec3(1.0); }
vec3 readGlobalIlluminationOcclusion() { return vec3(0.0); }
vec4 readGlobalIlluminationEmission() { return vec4(0.0); }`)}const h={create(){return[0,0,0,0,0,0,0,0,0]},copy(e,t){e[0]=t[0],e[1]=t[1],e[2]=t[2],e[3]=t[3],e[4]=t[4],e[5]=t[5],e[6]=t[6],e[7]=t[7],e[8]=t[8]}};let vi=class{constructor(t=k()){this.intensity=t}},xi=class{constructor(t=k(),i=K(.57735,.57735,.57735)){this.intensity=t,this.direction=i}},Lt=class{constructor(t=k(),i=K(.57735,.57735,.57735),a=!0,o=1,r=1){this.intensity=t,this.direction=i,this.castShadows=a,this.specularStrength=o,this.environmentStrength=r}},Gt=class{constructor(){this.r=h.create(),this.g=h.create(),this.b=h.create()}clear(){this.r.fill(0),this.g.fill(0),this.b.fill(0)}};function jt(e,t,i){i||=e,i.length=e.length;for(let a=0;a<e.length;a++)i[a]=e[a]*t[a];return i}function N(e,t,i){i.length=e.length;for(let a=0;a<e.length;a++)i[a]=e[a]*t;return i}function A(e,t,i){i||=e,i.length=e.length;for(let a=0;a<e.length;a++)i[a]=e[a]+t[a];return i}function Ft(e,t){let i=e[0],a=e[1],o=e[2],r=t||h.create();return r[0]=F,r[1]=.4886025119*i,r[2]=.4886025119*o,r[3]=.4886025119*a,r[4]=1.09254843059*i*a,r[5]=1.09254843059*a*o,r[6]=.31539156525*(3*o*o-1),r[7]=1.09254843059*i*o,r[8]=.54627421529*(i*i-a*a),r}const F=.28209479177;function Ht(e,t){Ue(ue,e.direction),Ft(ue,z),jt(z,H),N(z,e.intensity[0],v),A(t.r,v),N(z,e.intensity[1],v),A(t.g,v),N(z,e.intensity[2],v),A(t.b,v)}function de(e,t){t.r[0]+=F*H[0]*e.intensity[0]*4*Math.PI,t.g[0]+=F*H[0]*e.intensity[1]*4*Math.PI,t.b[0]+=F*H[0]*e.intensity[2]*4*Math.PI}function Rt(e,t,i){i.clear(),We(t.intensity,0,0,0),Dt(e)?de(e,i):Array.isArray(e)&&(f(t.direction,e[0].direction),f(t.intensity,e[0].intensity),t.specularStrength=e[0].specularStrength,t.environmentStrength=e[0].environmentStrength,t.castShadows=e[0].castShadows,Ht(e[2],i),de(e[1],i))}function Dt(e){return!Array.isArray(e)}const z=h.create(),v=h.create(),ue=S(),H=[3.141593,2.094395,2.094395,2.094395,.785398,.785398,.785398,.785398,.785398];class he{constructor(){this.color=S(),this.intensity=1}}class $t{constructor(){this.direction=S(),this.ambient=new he,this.diffuse=new he}}const Ge=.4;let zi=class{constructor(){this._legacy=new $t,this.globalFactor=.5,this.noonFactor=.5,this._sphericalHarmonics=new Gt,this._mainLight=new Lt(S(),K(1,0,0),!1)}get legacy(){return this._legacy}get sh(){return this._sphericalHarmonics}get mainLight(){return this._mainLight}set(t){Rt(t,this._mainLight,this._sphericalHarmonics),this.updateLegacy()}updateLegacy(){f(this._legacy.direction,this._mainLight.direction);let t=1/Math.PI;this._legacy.ambient.color[0]=.282095*this._sphericalHarmonics.r[0]*t,this._legacy.ambient.color[1]=.282095*this._sphericalHarmonics.g[0]*t,this._legacy.ambient.color[2]=.282095*this._sphericalHarmonics.b[0]*t,oe(this._legacy.diffuse.color,this._mainLight.intensity,t),f(G,this._legacy.diffuse.color),oe(G,G,Ge*this.globalFactor),Ve(this._legacy.ambient.color,this._legacy.ambient.color,G)}copyFrom(t){h.copy(this._sphericalHarmonics.r,t.sh.r),h.copy(this._sphericalHarmonics.g,t.sh.g),h.copy(this._sphericalHarmonics.b,t.sh.b),f(this._mainLight.direction,t.mainLight.direction),f(this._mainLight.intensity,t.mainLight.intensity),this._mainLight.castShadows=t.mainLight.castShadows,this._mainLight.specularStrength=t.mainLight.specularStrength,this._mainLight.environmentStrength=t.mainLight.environmentStrength,this.globalFactor=t.globalFactor,this.noonFactor=t.noonFactor}lerpLighting(t,i,a){if(Xe(this._mainLight.intensity,t.mainLight.intensity,i.mainLight.intensity,a),this._mainLight.environmentStrength=m(t.mainLight.environmentStrength,i.mainLight.environmentStrength,a),this._mainLight.specularStrength=m(t.mainLight.specularStrength,i.mainLight.specularStrength,a),f(this._mainLight.direction,i.mainLight.direction),this._mainLight.castShadows=i.mainLight.castShadows,this.globalFactor=m(t.globalFactor,i.globalFactor,a),this.noonFactor=m(t.noonFactor,i.noonFactor,a),t.sh.r.length===i.sh.r.length)for(let o=0;o<i.sh.r.length;o++)this._sphericalHarmonics.r[o]=m(t.sh.r[o],i.sh.r[o],a),this._sphericalHarmonics.g[o]=m(t.sh.g[o],i.sh.g[o],a),this._sphericalHarmonics.b[o]=m(t.sh.b[o],i.sh.b[o],a);else for(let o=0;o<i.sh.r.length;o++)this._sphericalHarmonics.r[o]=i.sh.r[o],this._sphericalHarmonics.g[o]=i.sh.g[o],this._sphericalHarmonics.b[o]=i.sh.b[o];this.updateLegacy()}};const G=S();function Bt(e){e.code.add(n`float mapChannel(float x, vec2 p) {
if((x < p.x) && (p.x == 0.0) || !(x < p.x) && (p.x == 1.0)) {
return 0.0;
}
float result = (x < p.x) ? mix(0.0, p.y, x/p.x) : mix(p.y, 1.0, (x - p.x) / (1.0 - p.x) );
return max(result, 0.0);
}`),e.code.add(n`vec3 blackLevelSoftCompression(vec3 color, float averageAmbientRadiance) {
vec2 p = vec2(0.02, 0.0075) * averageAmbientRadiance;
return vec3(mapChannel(color.x, p), mapChannel(color.y, p), mapChannel(color.z, p));
}`)}function Ct(e){e.constants.add("ambientBoostFactor","float",Ge)}const Pt=new _("lightingGlobalFactor",e=>e.lighting.globalFactor);function _i(e,t){let{pbrMode:i,spherical:a,hasColorTexture:o,receiveGlobalIllumination:r}=t;e.include(D),e.include(Et,t),e.include(wt,t),i!==0&&e.include(Mt,t),e.include(It,t),e.include(ee),e.include(et,t);let l=!(i===2&&!o);l&&e.include(Bt),Ct(e),e.uniforms.add(R,Pt).code.add(n`
    float additionalDirectedAmbientLight(float lightAlignment) {
      return smoothstep(0.0, 1.0, clamp(lightAlignment * 2.5, 0.0, 1.0));
    }

    float additionalDirectedAmbientLight(vec3 vPosWorld) {
      float lightAlignment = dot(${a?n`normalize(vPosWorld)`:n`vec3(0.0, 0.0, 1.0)`}, mainLightDirection);
      return smoothstep(0.0, 1.0, clamp(lightAlignment * 2.5, 0.0, 1.0));
    }
  `),e.uniforms.add(V).code.add(n`vec3 evaluateAdditionalLighting(float ambientOcclusion, vec3 vPosWorld) {
float additionalAmbientScale = additionalDirectedAmbientLight(vPosWorld);
return (1.0 - ambientOcclusion) * additionalAmbientScale * ambientBoostFactor * lightingGlobalFactor * mainLightIntensity;
}`);let s=r?"globalIlluminationOcclusion":"ssao";switch(e.constants.add("globalIlluminationDirectFactor","float",r?.55:0),e.constants.add("globalIlluminationAmbientFactor","float",r?.85:1),e.constants.add("mainLightIrradianceScale","float",r?.75:1),e.constants.add("ambientIrradianceScale","float",r?1.5:1),r&&(e.constants.add("globalIlluminationOcclusionBoost","float",1.2),e.constants.add("globalIlluminationEmissionBoost","float",2.25),e.constants.add("globalIlluminationEmissionCompressionWeight","float",.75),e.code.add(n`vec3 evaluateGlobalIlluminationOcclusion() {
return min(globalIlluminationOcclusionBoost * readGlobalIlluminationOcclusion(), 1.0);
}
vec3 evaluateGlobalIlluminationEmission(vec3 albedoLinear) {
vec3 emission = globalIlluminationEmissionBoost * (0.75 * albedoLinear + 0.25) * readGlobalIlluminationEmission().rgb;
vec3 compressedEmission = emission / (emission + 1.0);
return mix(emission, compressedEmission, globalIlluminationEmissionCompressionWeight);
}`)),i){case 0:case 4:case 3:e.include(zt),e.code.add(n`
        vec3 evaluateSceneLighting(vec3 normal, vec3 albedo, float shadow, float ssao, vec3 additionalLight,
                                   vec3 viewDirection, vec3 upDirection) {
          ${d(r,n`vec3 globalIlluminationOcclusion = evaluateGlobalIlluminationOcclusion();`)}

          vec3 mainLighting = mainLightIrradianceScale * applyShading(normal, shadow);
          vec3 ambientLighting = ambientIrradianceScale * calculateAmbientIrradiance(normal) * (1.0 - ${s});
          vec3 albedoLinear = linearizeGamma(albedo);

          vec3 totalLight = mainLighting + ambientLighting + additionalLight;
          totalLight = min(totalLight, vec3(PI));
          vec3 linearColor = vec3((albedoLinear / PI) * totalLight);
          ${d(r,"linearColor += evaluateGlobalIlluminationEmission(albedoLinear);")}
          return delinearizeGamma(linearColor);
        }
      `);break;case 1:case 2:e.constants.add("groundReflectance","float",r?.35:.2),e.code.add(n`
        const float fillLightIntensity = 0.25;
        const float horizonLightDiffusion = 0.4;

        vec3 evaluateSceneLighting(vec3 normal, vec3 albedo, float shadow, float ssao, vec3 additionalLight,
                                   vec3 viewDirection, vec3 upDirection) {
          PBRShadingInfo inputs;
          calculatePBRInputs(inputs, normal, viewDirection, upDirection, albedo);
          ${d(r,"vec3 globalIlluminationOcclusion = evaluateGlobalIlluminationOcclusion();")}
      `),t.useFillLights?e.uniforms.add(new Ie("hasFillLights",c=>c.enableFillLights)):e.constants.add("hasFillLights","bool",!1),e.code.add(n`
        vec3 ambientDir = vec3(5.0 * upDirection[1] - upDirection[0] * upDirection[2], - 5.0 * upDirection[0] - upDirection[2] * upDirection[1], upDirection[1] * upDirection[1] + upDirection[0] * upDirection[0]);
        ambientDir = ambientDir != vec3(0.0) ? normalize(ambientDir) : normalize(vec3(5.0, -1.0, 0.0));

        inputs.NdotAmbDir = hasFillLights ? abs(dot(normal, ambientDir)) : 1.0;

        // Calculate the irradiance components: sun, fill lights and the sky.
        // Applying AO to both direct and ambient lighting enhances depth perception.
        // This is an artistic choice; physically, AO should only attenuate ambient lighting.
        vec3 directOcclusionFactor = mix(vec3(1.0), vec3(1.0 - ${s}), globalIlluminationDirectFactor);
        vec3 ambientOcclusionFactor = mix(vec3(1.0), vec3(1.0 - ${s}), globalIlluminationAmbientFactor);
        vec3 mainLightIrradianceComponent = mainLightIrradianceScale * inputs.NdotL * (1.0 - shadow) * mainLightIntensity * directOcclusionFactor;
        vec3 fillLightsIrradianceComponent = inputs.NdotAmbDir * mainLightIntensity * fillLightIntensity * directOcclusionFactor;
        // calculate ambient irradiance for localView and additionalLight for globalView
        vec3 ambientLightIrradianceComponent = ambientIrradianceScale * calculateAmbientIrradiance(normal) * ambientOcclusionFactor + additionalLight;

        // Assemble the overall irradiance of the sky that illuminates the surface
        inputs.skyIrradianceToSurface = ambientLightIrradianceComponent + mainLightIrradianceComponent + fillLightsIrradianceComponent ;
        // Assemble the overall irradiance of the ground that illuminates the surface. for this we use the simple model that changes only the sky irradiance by the groundReflectance
        inputs.groundIrradianceToSurface = groundReflectance * ambientLightIrradianceComponent + mainLightIrradianceComponent + fillLightsIrradianceComponent ;
      `),e.uniforms.add(new _("lightingSpecularStrength",c=>c.lighting.mainLight.specularStrength),new _("lightingEnvironmentStrength",c=>c.lighting.mainLight.environmentStrength)).code.add(n`
        vec3 horizonRingDir = inputs.RdotUP * upDirection - inputs.reflectedView;
        vec3 horizonRingH = normalize(horizonRingDir - viewDirection);
        inputs.NdotH_Horizon = dot(normal, horizonRingH);

        vec3 mainLightRadianceComponent = lightingSpecularStrength * normalDistribution(inputs.NdotH, inputs.roughness) * mainLightIntensity * (1.0 - shadow);
        vec3 horizonLightRadianceComponent = lightingEnvironmentStrength * normalDistribution(inputs.NdotH_Horizon, min(inputs.roughness + horizonLightDiffusion, 1.0)) * mainLightIntensity * fillLightIntensity;

        // calculateAmbientRadiance for localView and additionalLight for global view
        vec3 ambientLightRadianceComponent = lightingEnvironmentStrength * calculateAmbientRadiance() * (1.0 - ${s}) + additionalLight;
        float normalDirectionModifier = mix(1., min(mix(0.1, 2.0, (inputs.NdotUP + 1.) * 0.5), 1.0), clamp(inputs.roughness * 5.0, 0.0 , 1.0));

        // Assemble the overall radiance of the sky that illuminates the surface
        inputs.skyRadianceToSurface = (ambientLightRadianceComponent + horizonLightRadianceComponent) * normalDirectionModifier + mainLightRadianceComponent;

        // Assemble the overall radiance of the ground that illuminates the surface. for this we use the simple model that changes only the sky radiance by the groundReflectance
        inputs.groundRadianceToSurface = 0.5 * groundReflectance * (ambientLightRadianceComponent + horizonLightRadianceComponent) * normalDirectionModifier + mainLightRadianceComponent;

        // Calculate average ambient radiance - This is used in the gamut mapping process to determine the black level for compression
        inputs.averageAmbientRadiance = ambientLightIrradianceComponent[1] * (1.0 + groundReflectance);
      `),e.constants.add("additionalAmbientIrradianceFactor","float",.02),e.code.add(n`
        vec3 reflectedColorComponent = evaluateEnvironmentIllumination(inputs);
        float additionalAmbientIrradiance = additionalAmbientIrradianceFactor * mainLightIntensity[2];
        vec3 additionalMaterialReflectanceComponent = inputs.albedoLinear * additionalAmbientIrradiance;
        vec3 linearColor = reflectedColorComponent + additionalMaterialReflectanceComponent;

        ${d(r,"linearColor += evaluateGlobalIlluminationEmission(inputs.albedoLinear);")}

      ${l?"linearColor = blackLevelSoftCompression(linearColor, inputs.averageAmbientRadiance);":"linearColor = max(vec3(0.0), linearColor - 0.005 * inputs.averageAmbientRadiance);"}

        return delinearizeGamma(linearColor);
      }
    `);break;case 5:case 6:e.constants.add("terrainSpecularity","float",r?.35:.5),e.uniforms.add(R,V).code.add(n`
        const float roughnessTerrain = 0.5;

        vec3 evaluateSceneLighting(vec3 normal, vec3 albedo, float shadow, float ssao, vec3 additionalLight,
                                   vec3 viewDirection, vec3 upDirection) {
          PBRShadingInfo inputs;
          calculateSimplifiedInputs(inputs, normal, viewDirection, upDirection, albedo);

          ${d(r,"vec3 globalIlluminationOcclusion = evaluateGlobalIlluminationOcclusion();")}

          // Applying AO to both direct and ambient lighting enhances depth perception.
          // This is an artistic choice; physically, AO should only attenuate ambient lighting.
          vec3 directOcclusionFactor = mix(vec3(1.0), vec3(1.0 - ${s}), globalIlluminationDirectFactor);
          vec3 ambientOcclusionFactor = mix(vec3(1.0), vec3(1.0 - ${s}), globalIlluminationAmbientFactor);
          vec3 mainLightIrradianceComponent = mainLightIrradianceScale * (1.0 - shadow) * inputs.NdotL * mainLightIntensity * directOcclusionFactor;
          vec3 ambientLightIrradianceComponent = ambientIrradianceScale * calculateAmbientIrradiance(normal) * ambientOcclusionFactor + additionalLight;
          vec3 ambientSky = ambientLightIrradianceComponent + mainLightIrradianceComponent;

          vec3 indirectDiffuse = ((1.0 - inputs.NdotUP) * mainLightIrradianceComponent + (1.0 + inputs.NdotUP ) * ambientSky) * 0.5;
          vec3 diffuseColor = inputs.albedoLinear * (1.0 - inputs.f0) * indirectDiffuse / PI;

          vec3 mainLightRadianceComponent = normalDistribution(inputs.NdotH, roughnessTerrain) * mainLightIntensity;
          vec2 dfg = prefilteredDFGAnalytical(roughnessTerrain, inputs.NdotV);
          vec3 specularColor = inputs.f0 * dfg.x + inputs.f90 * dfg.y;
          vec3 specularComponent = terrainSpecularity * specularColor * mainLightRadianceComponent;

          vec3 linearColor = diffuseColor + specularComponent;

          ${d(r,"linearColor += evaluateGlobalIlluminationEmission(inputs.albedoLinear);")}

          return delinearizeGamma(linearColor);
        }
      `);break;case 7:e.code.add(n`vec3 evaluateSceneLighting(vec3 normal, vec3 albedo, float shadow, float ssao, vec3 additionalLight,
vec3 viewDirection, vec3 upDirection) {
return albedo;
}`)}}function Ot(e,t){let i=Pe(t.output)&&t.receiveShadows;i&&tt(e),e.vertex.code.add(n`
    void forwardLinearDepthToReadShadow() { ${d(i,"forwardLinearDepth(gl_Position.w);")} }
  `)}let Tt=class extends x{constructor(t,i,a,o){super(t,"mat4",2,(r,l,s,c)=>r.setUniformMatrices4fv(t,i(l,s,c),o),a)}},Nt=class extends x{constructor(t,i,a,o){super(t,"mat4",1,(r,l,s)=>r.setUniformMatrices4fv(t,i(l,s),o),a)}};class At extends B{constructor(){super(...arguments),this.origin=S()}}function qt(e){e.uniforms.add(new Nt("shadowMapMatrix",({origin:t},i)=>i.shadowMap.getShadowMapMatrices(t),4)),e.include(je)}function Yt(e){e.uniforms.add(new Tt("shadowMapMatrix",({origin:t},i)=>i.shadowMap.getShadowMapMatrices(t),4)),e.include(je)}function je(e){e.uniforms.add(new fe("cascadeDistances",t=>t.shadowMap.cascadeDistances),new it("numCascades",t=>t.shadowMap.numCascades)).code.add(n`const vec3 invalidShadowmapUVZ = vec3(0.0, 0.0, -1.0);
vec3 lightSpacePosition(vec3 _vpos, mat4 mat) {
vec4 lv = mat * vec4(_vpos, 1.0);
lv.xy /= lv.w;
return 0.5 * lv.xyz + vec3(0.5);
}
vec2 cascadeCoordinates(int i, ivec2 textureSize, vec3 lvpos) {
float xScale = float(textureSize.y) / float(textureSize.x);
return vec2((float(i) + lvpos.x) * xScale, lvpos.y);
}
vec3 calculateUVZShadow(in vec3 _worldPos, in float _linearDepth, in ivec2 shadowMapSize) {
int i = _linearDepth < cascadeDistances[1] ? 0 :
_linearDepth < cascadeDistances[2] ? 1 :
_linearDepth < cascadeDistances[3] ? 2 : 3;
if (i >= numCascades) {
return invalidShadowmapUVZ;
}
vec3 lvpos = lightSpacePosition(_worldPos, shadowMapMatrix[i]);
if (lvpos.z >= 1.0 || lvpos.x < 0.0 || lvpos.x > 1.0 || lvpos.y < 0.0 || lvpos.y > 1.0) {
return invalidShadowmapUVZ;
}
vec2 uvShadow = cascadeCoordinates(i, shadowMapSize, lvpos);
return vec3(uvShadow, lvpos.z);
}`)}let Jt=class extends x{constructor(t,i){super(t,"sampler2DShadow",0,(a,o)=>a.bindTexture(t,i(o)))}};class Gi extends At{}class me extends at{constructor(){super(...arguments),this.hasShadowHighlights=!1,this.receiveShadows=!0}}u([q()],me.prototype,"hasShadowHighlights",void 0),u([q()],me.prototype,"receiveShadows",void 0);function ji(e,t){t.receiveShadows&&e.fragment.include(qt),Fe(e,t)}function Fi(e,t){t.receiveShadows&&e.fragment.include(Yt),Fe(e,t)}function Fe(e,t){e.include(Ot,t);let{hasShadowHighlights:i,receiveShadows:a,spherical:o}=t;a&&(Zt(e.fragment,i),e.fragment.code.add(n`float readShadowMap(const in vec3 _worldPos, float _linearDepth) {
vec3 uvzShadow = calculateUVZShadow(_worldPos, _linearDepth, textureSize(shadowMap, 0));
return readShadowMaps(uvzShadow);
}
float readShadowMap(const in vec3 _worldPos ) { return readShadowMap(_worldPos, linearDepth); }`)),e.fragment.uniforms.add(new _("lightingGlobalFactor",({lighting:r})=>r.globalFactor)).code.add(n`
      float getShadow(float additionalAmbientScale, float shadow) {
        float ambient = ${d(o,"lightingGlobalFactor * (1.0 - additionalAmbientScale)","0.0")};
        return max(ambient, shadow);
      }

      float readShadow(float additionalAmbientScale, vec3 vpos) {
        return getShadow(additionalAmbientScale, ${d(a,"readShadowMap(vpos)","0.0")});
      }
    `)}function Zt(e,t,i="gl_FragCoord.xy"){t&&e.uniforms.add(new Q("shadowHighlight",({shadowHighlight:a})=>a?.getTexture())),e.uniforms.add(new Jt("shadowMap",({shadowMap:a})=>a.getOutput(5)??a.getOutput(7))).code.add(n`
    float readShadowMaps(const in vec3 uvzShadow) {
      if (uvzShadow.z < 0.0) {
        return 0.0;
      }

      float shadow1 = texture(shadowMap, uvzShadow);
      ${d(t,`float shadow2 = texelFetch(shadowHighlight, ivec2(${i}), 0).r;
         return shadow1 > shadow2 ? shadow1 : shadow2;`,"return shadow1;")}
    }
  `)}function Hi(e){e.include(nt),e.code.add(n`
    vec3 mixExternalColor(vec3 internalColor, vec3 textureColor, vec3 externalColor, int mode) {
      if (mode == ${n.int(3)}) {
        return externalColor;
      }

      vec3 internalMixed = internalColor * textureColor;
      if (mode == ${n.int(2)}) {
        return internalMixed;
      }

      if (mode == ${n.int(1)}) {
        return internalMixed * externalColor;
      }

      // tint (or something invalid)
      float vIn = rgb2v(internalMixed);
      vec3 hsvTint = rgb2hsv(externalColor);
      vec3 hsvOut = vec3(hsvTint.x, hsvTint.y, vIn * hsvTint.z);
      return hsv2rgb(hsvOut);
    }

    float mixExternalOpacity(float internalOpacity, float textureOpacity, float externalOpacity, int mode) {
      if (mode == ${n.int(3)}) {
        return externalOpacity;
      }

      float internalMixed = internalOpacity * textureOpacity;
      if (mode == ${n.int(2)}) {
        return internalMixed;
      }

      // multiply or tint (or something invalid)
      return internalMixed * externalOpacity;
    }
  `)}function Ri(e,{spherical:t}){e.code.add("vec3 normalize4(vec4 vector){ return normalize(vector.xyz / vector.w); }"),e.code.add(t?`vec3 getLocalUp(in vec3 pos, in vec3 origin) { return normalize(pos + origin); }
         vec3 getLocalUp(in vec3 pos) { return normalize(pos); }`:`vec3 getLocalUp(in vec3 pos, in vec3 origin) { return vec3(0.0, 0.0, 1.0); }
         vec3 getLocalUp(in vec3 pos) { return vec3(0.0, 0.0, 1.0); }`),t?e.code.add(n`mat3 getTBNMatrix(in vec3 n) {
vec3 t = normalize(cross(vec3(0.0, 0.0, 1.0), n));
vec3 b = normalize(cross(n, t));
return mat3(t, b, n);
}`):e.code.add(n`mat3 getTBNMatrix(in vec3 n) {
vec3 t = vec3(1.0, 0.0, 0.0);
vec3 b = normalize(cross(n, t));
return mat3(t, b, n);
}`)}class Di extends ot{constructor(t){super(t),this._numLoading=0,this._disposed=!1,this._textures=t.textures,this.updateTexture(t.textureId),this._acquire(t.normalTextureId,i=>this._textureNormal=i),this._acquire(t.emissiveTextureId,i=>this._textureEmissive=i),this._acquire(t.occlusionTextureId,i=>this._textureOcclusion=i),this._acquire(t.metallicRoughnessTextureId,i=>this._textureMetallicRoughness=i)}dispose(){super.dispose(),this._texture=g(this._texture),this._textureNormal=g(this._textureNormal),this._textureEmissive=g(this._textureEmissive),this._textureOcclusion=g(this._textureOcclusion),this._textureMetallicRoughness=g(this._textureMetallicRoughness),this._disposed=!0}ensureResources(t){return this._numLoading===0?2:1}get textureBindParameters(){return new Ut(this._texture?.texture??null,this._textureNormal?.texture??null,this._textureEmissive?.texture??null,this._textureOcclusion?.texture??null,this._textureMetallicRoughness?.texture??null)}updateTexture(t){(this._texture==null||t!==this._texture.id)&&(this._texture=g(this._texture),this._acquire(t,i=>this._texture=i))}_acquire(t,i){if(t==null){i(null);return}let a=this._textures.acquire(t);if(ke(a)){++this._numLoading,a.then(o=>{if(this._disposed){g(o),i(null);return}i(o)}).finally(()=>--this._numLoading);return}i(a)}}class Wt extends B{constructor(t=null){super(),this.textureEmissive=t}}class Ut extends Wt{constructor(t,i,a,o,r,l,s){super(a),this.texture=t,this.textureNormal=i,this.textureOcclusion=o,this.textureMetallicRoughness=r,this.scale=l,this.normalTextureTransformMatrix=s}}const Vt=Object.freeze(Object.defineProperty({__proto__:null,build:Ee},Symbol.toStringTag,{value:"Module"})),Xt=Object.freeze(Object.defineProperty({__proto__:null,build:Me,getRadius:C},Symbol.toStringTag,{value:"Module"}));export{vi as A,xi as B,zi as C,Gi as D,y as E,Jt as F,At as G,ce as S,Pt as _,R as a,rt as b,wt as c,Ct as d,dt as e,Hi as f,Fi as g,ee as h,ri as i,Ri as j,Di as k,ht as l,Tt as m,It as n,Ut as o,ai as p,_t as q,V as r,pi as s,Z as t,ji as u,_i as v,Mt as w,qt as x,Zt as y,Lt as z};
