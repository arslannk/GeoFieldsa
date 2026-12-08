import{cX as Se,g5 as Ce,jj as De,oM as Q,wd as y,bq as pe,e4 as me,by as ge,bw as be,f2 as H,ys as C,aq as Re,gY as Pe,fV as Me,nz as ee,eZ as te,jh as ze,ji as je,e$ as $e,ru as ke,bH as Te,sc as Le,bF as We,as as u,at as p,aA as $,ao as I,mV as Y,au as F,lk as Oe}from"./index-B-PvzHK8.js";import{i as ie,q as Ae,r as Ie,u as Fe,x as ye,y as g,z as B,A as re,C as oe,E as Ee,F as He}from"./VertexColor.glsl-Dh5iaP4d.js";import{c as Ne,o as Ue}from"./fontUtils-Cx4DNmwy.js";import{n as N}from"./ManagedTexture-B_u4tfNG.js";import{e as h,t as ae,a as Be,r as Ve}from"./getEmissions.glsl-C30u1oPN.js";import{n as Ze,a as Ge,r as qe,s as Ye,e as Xe,t as Je}from"./SSAO.glsl-DrfBUcD1.js";import{m as Ke}from"./HUDMaterial.glsl-BUrvXMbS.js";function V(i,e,t){return i.canvas||=document.createElement("canvas"),i.canvas.width=e,i.canvas.height=t,i.canvas}function Qe(i){let{size:e}=i.definition,t=i.fontString(e),r=se.get(t);if(!r){let o=V(tt,0,0).getContext("2d");i.setFontProperties(o,e);let a=o.measureText(it);r=new et(a.actualBoundingBoxAscent,a.actualBoundingBoxDescent),se.set(t,r)}return r}const se=new Map;let et=class{get maxHeight(){return this.maxAscent+this.maxDescent}constructor(e,t){this.maxAscent=e,this.maxDescent=t}};const tt={canvas:null},it=(()=>{let i="";for(let e=32;e<127;e++)i+=String.fromCharCode(e);return i})(),ne=1;let jt=class{constructor(e,t,r,o){this.text=e,this._alignment=t,this._parameters=r,this._maxSize=o,this._textWidths=[],this._lineWidths=[],this._renderPixelRatio=null,this._metricsCached=null,this.key=`${e}--${this._parameters.key}-${this._alignment}`,this._lines=e.replaceAll(" "," ").split(/\r?\n/)}get displayWidth(){return Math.ceil(this._displayWidth+this._horizontalPadding*2)}get displayHeight(){let e=this._metrics.firstLineAscent;for(let t=0;t<this._lines.length-1;t++)e+=this._lineSpacing;return e+=this._metrics.lastLineDescent,Math.ceil(e+2*this._haloSize+2*this._verticalPadding)}get renderedWidth(){return this._toRoundedRenderUnit(this.displayWidth)}get renderedHeight(){return this._toRoundedRenderUnit(this.displayHeight)}get firstRenderedBaselinePosition(){return this._toRenderUnit(this._firstLineYOffset+this._metrics.firstLineAscent)}get _firstLineYOffset(){return this._verticalPadding+this._haloSize}get _metrics(){if(this._metricsCached==null){let e=V(ce,W,W).getContext("2d"),t=this._parameters.definition.pixelRatio,r=this._fontSize*t;this._parameters.setFontProperties(e,r);let o=2*this._haloSize,a=this._parameters.definition.font;(a.style==="italic"||a.style==="oblique"||a.weight==="bold"||a.weight==="bolder")&&(o+=e.measureText("A").width*.3),this._textWidths.length=0,this._lineWidths.length=0;let n=0,s=0,l=0,c=0,d=0;this._lines.forEach((E,X)=>{let b=e.measureText(E),J=b.width/t,K=J+o;this._textWidths.push(J),this._lineWidths.push(K),n=Math.max(n,K),c=Math.max(c,b.actualBoundingBoxAscent/t),d=Math.max(d,b.actualBoundingBoxDescent/t),X===0&&(s=b.actualBoundingBoxAscent/t),X===this._lines.length-1&&(l=b.actualBoundingBoxDescent/t)});let f=Qe(this._parameters),m=Math.max(c,f.maxAscent),w=Math.max(d,f.maxDescent),k=s,T=this._parameters.definition.font.decoration==="underline"?w:l,L=n;this._metricsCached=new ot(k,T,m,w,L)}return this._metricsCached}get _lineSpacing(){return(this._midLineHeight+this._linePadding)*this._parameters.definition.lineSpacingFactor}get _midLineHeight(){return this._metrics.midLineHeight}get _linePadding(){return this._midLineHeight*rt}get _midLineAscent(){return this._metrics.maxLineAscent}get _renderedFontSize(){return this._toRenderUnit(this._fontSize)}get _fontSize(){return this._parameters.definition.size}get _renderedHaloSize(){return this._toRenderUnit(this._haloSize)}get _haloSize(){return this._parameters.haloSize}get _horizontalPadding(){return this._hasBackgroundOrBorder?this._parameters.definition.background.padding[0]+this._borderSize:0}get _verticalPadding(){return Math.max(this._hasBackgroundOrBorder?this._parameters.definition.background.padding[1]:0,1)+this._borderSize}get _hasBackground(){return this._parameters.backgroundStyle!=null}get _hasBackgroundOrBorder(){return this._hasBackground||this._hasBorder}get _hasBorder(){return this._parameters.borderStyle!=null&&this._parameters.borderSize>0}get _borderSize(){return this._hasBorder?this._parameters.borderSize:0}get _rendererBorderSize(){return this._toRenderUnit(this._borderSize)}get renderPixelRatio(){if(this._renderPixelRatio==null){let e=this._parameters.definition.pixelRatio;this._renderPixelRatio=Math.min(e,Math.min(this._maxSize[0]/this.displayWidth,this._maxSize[1]/this.displayHeight))}return this._renderPixelRatio}_getLineXOffset(e){switch(this._alignment){case 0:return this._horizontalPadding;case 1:return(this.displayWidth-this._lineWidths[e])/2;case 2:return this.displayWidth-this._horizontalPadding-this._lineWidths[e]}}render(e,t,r){e.save(),t/=this.renderPixelRatio,r/=this.renderPixelRatio;let o=t,a=r,n=this._haloSize,s=this._firstLineYOffset+this._metrics.firstLineAscent;t+=n,r+=s;let l=this._haloSize>0;l&&this._renderHalo(e,o,a,n,s),this._parameters.setFontProperties(e,this._renderedFontSize);for(let c=0;c<this._lines.length;++c){let d=this._lines[c],f=this._getLineXOffset(c);l&&(e.globalCompositeOperation="destination-out",e.fillStyle="rgb(0, 0, 0)",this._fillText(e,d,t+f,r),this._renderLineDecoration(e,t+f,r,this._textWidths[c])),e.globalCompositeOperation="source-over",e.fillStyle=this._parameters.textStyle,this._fillText(e,d,t+this._getLineXOffset(c),r),this._renderLineDecoration(e,t+f,r,this._textWidths[c]),r+=this._lineSpacing}if(ie.TEXT_SHOW_BASELINE){e.strokeStyle=le,e.setLineDash([2,2]),e.lineWidth=1;let c=a+s;for(let d=0;d<this._lines.length;++d)this._drawLine(e,[o,c],[o+this.displayWidth,c]),c+=this._lineSpacing}if(ie.TEXT_SHOW_BORDER&&(e.strokeStyle=le,e.setLineDash([]),e.lineWidth=1,this._drawBox(e,[o,a],[this.displayWidth,this.displayHeight])),this._hasBackgroundOrBorder){let c=this._rendererBorderSize,d=Se(this._parameters.definition.background.borderRadius*this.renderPixelRatio,0,Math.floor(Math.min(this.renderedWidth-c,this.renderedHeight-c)/2)),f=Math.max(d-c/2,0);e.globalCompositeOperation="destination-over",this._hasBackground&&(this._roundedRect(e,o,a,f,c),e.fillStyle=this._parameters.backgroundStyle,e.fill()),this._hasBorder&&(this._roundedRect(e,o,a,d,c/2),e.strokeStyle=this._parameters.borderStyle,e.lineWidth=c,e.lineJoin="round",e.stroke())}e.restore()}_renderLineDecoration(e,t,r,o,a=!1){if(this._parameters.definition.font.decoration==="none"||o===0)return;let n=Math.max(this._parameters.definition.size/16,1);switch(this._parameters.definition.font.decoration){case"underline":r+=2*n;break;case"line-through":r-=this._midLineAscent*.33}let s=a?this._haloSize:0;e.strokeStyle=a?this._parameters.haloStyle:this._parameters.textStyle,e.lineWidth=this._toRenderUnit(n+s*2),e.beginPath(),e.moveTo(this._toRenderUnit(t-s),this._toRenderUnit(r)),e.lineTo(this._toRenderUnit(t+o+s),this._toRenderUnit(r)),e.stroke()}_roundedRect(e,t,r,o,a){t=this._toRenderUnit(t)+a,r=this._toRenderUnit(r)+a;let n=this.renderedWidth-2*a,s=this.renderedHeight-2*a;if(!(n<=0||s<=0)){if(e.beginPath(),o===0){e.moveTo(t,r),e.lineTo(t+n,r),e.lineTo(t+n,r+s),e.lineTo(t,r+s),e.closePath();return}e.moveTo(t,r+o),e.arcTo(t,r,t+o,r,o),e.lineTo(t+n-o,r),e.arcTo(t+n,r,t+n,r+o,o),e.lineTo(t+n,r+s-o),e.arcTo(t+n,r+s,t+n-o,r+s,o),e.lineTo(t+o,r+s),e.arcTo(t,r+s,t,r+s-o,o),e.closePath()}}_renderHalo(e,t,r,o,a){let n=this.renderedWidth,s=this.renderedHeight,l=V(ce,Math.max(n,W),Math.max(s,W)),c=l.getContext("2d");c.clearRect(0,0,n,s),this._parameters.setFontProperties(c,this._renderedFontSize),c.fillStyle=this._parameters.haloStyle,c.strokeStyle=this._parameters.haloStyle;let d=this._renderedHaloSize<3;c.lineJoin=d?"miter":"round",d?this._renderHaloEmulated(c,o,a):this._renderHaloNative(c,o,a);let f=a;for(let m=0;m<this._lines.length;++m){let w=this._getLineXOffset(m);this._renderLineDecoration(c,o+w,f,this._textWidths[m],!0),f+=this._lineSpacing}e.globalAlpha=this._parameters.definition.halo.color[3],e.drawImage(l,0,0,n,s,this._toRenderUnit(t),this._toRenderUnit(r),n,s),e.globalAlpha=1}_renderHaloEmulated(e,t,r){for(let o=0;o<this._lines.length;++o){let a=this._lines[o],n=this._getLineXOffset(o);for(let[s,l]of ve)this._fillText(e,a,t+n+this._haloSize*s,r+this._haloSize*l);r+=this._lineSpacing}}_renderHaloNative(e,t,r){let o=2*this._haloSize;for(let a=0;a<this._lines.length;++a){let n=this._lines[a],s=this._getLineXOffset(a);for(let l=0;l<5;l++){let c=.6+l*.1;e.lineWidth=this._toRenderUnit(c*o),this._strokeText(e,n,t+s,r)}r+=this._lineSpacing}}get _displayWidth(){return this._metrics.displayWidth}_toRenderUnit(e){return e*this.renderPixelRatio}_toRoundedRenderUnit(e){return Math.round(e*this.renderPixelRatio)}_fillText(e,t,r,o){e.fillText(t,this._toRenderUnit(r),this._toRenderUnit(o))}_strokeText(e,t,r,o){e.strokeText(t,this._toRenderUnit(r),this._toRenderUnit(o))}_drawLine(e,t,r){e.beginPath(),e.moveTo(this._toRoundedRenderUnit(t[0])+.5,this._toRoundedRenderUnit(t[1])+.5),e.lineTo(this._toRoundedRenderUnit(r[0])+.5,this._toRoundedRenderUnit(r[1])+.5),e.stroke()}_drawBox(e,t,r){let o=this._toRenderUnit(t[0]),a=this._toRenderUnit(t[1]),n=this._toRenderUnit(r[0]),s=this._toRenderUnit(r[1]),l=Math.floor(o)+.5,c=Math.ceil(o+n)-.5,d=Math.floor(a)+.5,f=Math.ceil(a+s)-.5;e.beginPath(),e.moveTo(l,d),e.lineTo(c,d),e.lineTo(c,f),e.lineTo(l,f),e.lineTo(l,d),e.stroke()}};const ve=[];for(let i=0;i<360;i+=360/16)ve.push([Math.cos(Math.PI*i/180),Math.sin(Math.PI*i/180)]);const ce={canvas:null},rt=.2,W=512,le="rgb(255, 0, 255, 0.5)";let ot=class{get firstLineHeight(){return this.firstLineAscent+this.maxLineDescent}get midLineHeight(){return this.maxLineAscent+this.maxLineDescent}get lastLineHeight(){return this.maxLineAscent+this.lastLineDescent}constructor(e,t,r,o,a){this.firstLineAscent=e,this.lastLineDescent=t,this.maxLineAscent=r,this.maxLineDescent=o,this.displayWidth=a}};const Tt=Object.freeze({left:0,center:.5,right:1}),Lt=Object.freeze({"bottom-left":y(0,0),bottom:y(.5,0),"bottom-right":y(1,0),left:y(0,.5),center:y(.5,.5),right:y(1,.5),"top-left":y(0,1),top:y(.5,1),"top-right":y(1,1)});function Wt(i){switch(i){case"left":return 0;case"right":return 2;default:return 1}}function Ot(i){switch(i){case"bottom-left":case"left":case"top-left":return"left";case"bottom":case"center":case"top":return"center";case"bottom-right":case"right":case"top-right":return"right"}}function At(i){switch(i){case"bottom-left":case"bottom":case"bottom-right":return"bottom";case"left":case"center":case"right":return"center";case"top-left":case"top":case"top-right":return"top"}}function It(i,e){switch(e){case"bottom":return i==="left"?"bottom-left":i==="right"?"bottom-right":"bottom";case"center":return i;case"top":return i==="left"?"top-left":i==="right"?"top-right":"top"}}function Ft(i){return i==="middle"?"center":i}function Et(i,e){switch(i){case"top":return Q(e,0,ne);case"bottom":return Q(e,0,-ne);default:return Ce(e,De)}}const at=Symbol("hasTransparencyModeSymbol");function Ht(i){return at in i}let _e=class extends pe{precompile(e){return!!this.acquireTechniques(e)}get usedMemory(){return 0}get renderOccludedFlags(){return 1}get testsTransparentRenderOrder(){return 0}get isDecoration(){return!1}get readyToRun(){return!1}get numGeometries(){return 0}get hasOccludees(){return!1}get emissions(){return 0}forEachGeometry(e){}},Ut=class extends _e{},Vt=class extends _e{};function Gt(i){let e=0;return i.some(({emissions:t})=>t===3||t===2&&e===1||t===1&&e===2?(e=3,!0):(t!==0&&e===0&&(e=t),!1)),e}let qt=class{constructor(e,t){this._material=e,this._repository=t}dispose(){this._glMaterial!=null&&this._repository.release(this._material)}load(e,t,r){if(!this._material.produces.get(t)?.(r))return null;if(this._glMaterial??=this._repository.acquire(this._material,t,r),this._glMaterial){if(this._glMaterial.ensureResources(e)===2)return this._glMaterial;this._repository.requestRender()}return null}};class Xt{constructor(e,t="center",r=!1,o=me(),a=ge(0,0,0),n=-1,s="world",l=be(),c=0){this.verticalOffset=e,this.anchor=t,this.hasLabelVerticalOffset=r,this.screenOffset=o,this.centerOffset=a,this.groundDistance=n,this.centerOffsetUnits=s,this.translation=l,this.elevationOffset=c}}class Jt{constructor(e,t="center",r="center",o=null,a=me()){this.placement=e,this.horizontalPlacement=t,this.verticalPlacement=r,this.text=o,this.displaySize=a}}let Kt=class xe{constructor(e){this.definition=e,this.key=JSON.stringify(e),this.haloSize=Math.round(e.halo.size),this.textStyle=we(e.color),this.haloStyle=st(e.halo.color),this.backgroundStyle=de(e.background.color),this.borderSize=e.background.border.size,this.borderStyle=de(e.background.border.color)}fontString(e){let t=this.definition.font;return`${t.style} ${t.weight} ${e}px ${t.family}, sans-serif, Apple Color Emoji, Segoe UI Emoji, Segoe UI Symbol, Noto Color Emoji`}setFontProperties(e,t){e.font=this.fontString(t),e.textAlign="left",e.textBaseline="alphabetic"}static async fromSymbol(e,t){let r=U(e?.material?.color),o=e.size==null?12:H(e.size),a=e.lineHeight,n=U(e.background?.color),s=e.border,l=U(s?.color),c=s!=null&&s.size>0&&l!==C?{size:H(s.size),color:l}:{size:0,color:C},d=e.background!=null||c.size>0,f={family:e.font?.family??"sans-serif",decoration:e.font?.decoration??"none",weight:e.font?.weight??"normal",style:e.font?.style??"normal"},m=e.halo,w=m?.color!=null&&m.size>0?{size:H(m.size),color:m.color.toUnitRGBA()}:{size:0,color:C},k=new xe({color:r,size:o,background:{color:n,border:c,padding:d?[o*.65,o*.5]:[0,0],borderRadius:d?6/16*o:0},lineSpacingFactor:a,font:f,halo:w,pixelRatio:t});if(e.font){let T=!1,L=k.fontString(o);try{T=(await document.fonts.load(L)).some(E=>!Ne(E))}catch{Re.getLogger("esri.views.3d.webgl-engine.lib.TextRenderParameters").warnOnce(`Failed to preload font '${L}'. Some text symbology may be rendered using the default browser font.`)}if(!T&&!nt.has(e.font.family))try{await Ue(e.font)}catch{}}return k}};function st(i){return`rgb(${i.slice(0,3).map(e=>Math.floor(e*255)).toString()})`}function we(i){return`rgba(${i.slice(0,3).map(e=>Math.floor(e*255)).toString()},${i[3]})`}function de(i){return i[3]===0?null:we(i)}const nt=new Set(["Arial","Times New Roman","Courier New","serif","sans-serif","monospace","cursive","fantasy","system-ui","ui-serif","ui-sans-serif","ui-monospace","ui-rounded","math","emoji","fangsong"]);function U(i){return i!=null&&i.a!==0?i.toUnitRGBA():C}const v=4096;let O=class extends pe{constructor(i){super(i),this.id=Pe(),this.events=new Me,this._texture=null,this._atlas=new lt(256,256),this._needsRepack=!1,this._canRepack=!0,this._elementsToRender=new Map,this._elements=new Map,this._uvCallbacks=new Map,this.updating=!1}initialize(){this._canvas=document.createElement("canvas"),this._canvas.setAttribute("id","textAtlasCanvas"),this._canvas.setAttribute("style","display:none"),this._ctx=this._canvas.getContext("2d"),this._stage=this.view.stage,this._stage.addTexture(this),this._updateCanvasElementSize(this._atlas),this._reset()}unload(){this._texture=ee(this._texture),this._frameWorker=te(this._frameWorker),this.updating=!1,this.events.emit("unloaded")}get loaded(){return this._texture!=null}get texture(){return this._texture}static get maxSize(){return j=0,[v-_-j,v-_-j-he]}load(i){if(this._texture)return this._texture;let e=new ze;return e.wrapMode=33071,e.samplingMode=9987,e.hasMipmap=!0,e.preMultiplyAlpha=!0,e.maxAnisotropy=i.parameters.maxMaxAnisotropy,this._texture=new je(i,e,this._canvas),this._frameWorker=this.view.resourceController.scheduler.registerTask($e.TEXT_TEXTURE_ATLAS,this),this.setDirty(),this._texture}dispose(){this._elements.clear(),this._elementsToRender.clear(),this._frameWorker=te(this._frameWorker),this._texture&&=(this._stage.removeTexture(this),ee(this._texture)),this._canvas.width=0,this._canvas.height=0,this._canvas=null,this._ctx=null}_updateCanvasElementSize(i){this._canvas.width=i.width,this._canvas.height=i.height}_resizeAtlas(i,e){let{width:t,height:r}=this._atlas;(t!==i||r!==e)&&(this._atlas.width=i,this._atlas.height=e,this._texture?.resize(i,e),this._texture?.updateData(0,0,0,t,r,this._canvas),this._updateCanvasElementSize(this._atlas),this._elements.forEach(o=>this._uvCallbacks.get(o.textRenderer.key)?.forEach(a=>a(o.uv))),this._reset())}_reset(){this._elementsToRender.clear(),this._atlas.reset(),this._needsRepack=!0,this.setDirty()}_addAtlasElement(i,e,t,r){let o=this._atlas;if(o.width<t||o.height<r)return!1;let a=o.cursors.get(r);if(!a){if(o.height<o.nextY+r)return!1;a=[new ue(o.nextY)],o.cursors.set(r,a),o.nextY+=r}let n=a.find(s=>o.width>=s.x+t);if(n==null){if(o.height<o.nextY+r)return!1;n=new ue(o.nextY),o.nextY+=r,a.push(n)}return i.setNewPosition(n),this._elements.set(e,i),this._elementsToRender.set(e,i),n.x+=t,!0}_ensureCallbacks(i){let e=this._uvCallbacks.get(i);if(e)return e;let t=new Set;return this._uvCallbacks.set(i,t),t}_addCallback(i,e){this._ensureCallbacks(i).add(e)}_removeCallback(i,e){let t=this._uvCallbacks.get(i);return t?.delete(e)&&t.size===0?(this._uvCallbacks.delete(i),!0):!1}_processAddition(i){let e=i.textRenderer.key;if(this._needsRepack){this._elements.set(e,i);return}let t=this._atlas,r=i.textRenderer.renderedWidth,o=i.textRenderer.renderedHeight,a=r+_,n=o+_+he;if(!this._addAtlasElement(i,e,a,n)){if(this._canRepack)this._reset();else if(t.width<a){let s=N(Math.max(a,t.width*1.5),v);this._resizeAtlas(s,t.height)}else{let s=t.nextY+n,l=N(Math.max(s,t.height*1.5),v);if(l>t.height)this._resizeAtlas(t.width,l);else if(t.width<v){let c=N(t.width*1.5,v);this._resizeAtlas(c,t.height)}}this._elements.set(e,i)}}_renderElement(i){let e=i.commitNewPosition(),t=i.textRenderer;this._ctx.clearRect(e[0]-_,e[1]-_,t.renderedWidth+2*_,t.renderedHeight+2*_),t.render(this._ctx,e[0],e[1]),this._uvCallbacks.get(t.key)?.forEach(r=>r(i.uv))}get readyToRun(){return this.updating}runTask(i){if(this._texture==null)return ke;for(;this._needsRepack&&(this._canRepack||this._atlas.height<v&&this._atlas.height<v);){this._canRepack=this._needsRepack=!1;let e=this._elements;this._elements=new Map,e.forEach(t=>this._processAddition(t)),i.madeProgress()}if(this._elementsToRender.size>0){for(let[e,t]of this._elementsToRender){if(i.done)break;this._renderElement(t),this._elementsToRender.delete(e),i.madeProgress()}this._texture.setData(this._canvas)}this.updating=this._elementsToRender.size>0}addText(i,e){let t=i.key;this._addCallback(t,e);let r=this._elements.get(t);return r?Te(r.uv,C)||e(r.uv):(r=new ct(i),this._processAddition(r),this.setDirty()),{remove:()=>this._removeText(i,e)}}_removeText(i,e){let t=i.key;this._elements.get(t)&&this._removeCallback(t,e)&&(this._elements.delete(t),this._elementsToRender.delete(t),this._canRepack=!0)}setDirty(){this._texture&&(this.updating=!0)}get test(){}get usedMemory(){return(this._texture?.usedMemory??0)+(this._canvas?.width??0)*(this._canvas?.height??0)*4}};u([p({constructOnly:!0})],O.prototype,"view",void 0),u([p({type:Boolean})],O.prototype,"updating",void 0),O=u([$("esri.views.3d.webgl-engine.lib.TextTextureAtlas")],O);const _=2,he=2;class ct{constructor(e){this.textRenderer=e,this._uv=Le(),this._newPosition=[0,0]}get uv(){if(this._xOffset==null||this._yOffset==null)return C;let{renderedWidth:e,renderedHeight:t}=this.textRenderer;return We(this._uv,this._xOffset,this._yOffset+t,this._xOffset+e,this._yOffset)}setNewPosition(e){this._newPosition[0]=e.x,this._newPosition[1]=e.y}commitNewPosition(){return this._xOffset=this._newPosition[0],this._yOffset=this._newPosition[1],this._newPosition}get xOffset(){return this._xOffset}get yOffset(){return this._yOffset}}class lt{constructor(e,t){this.width=e,this.height=t,this.cursors=new Map,this.nextY=0}reset(){this.cursors.clear(),this.nextY=j}}class ue{constructor(e){this.y=e,this.x=j}}let j=0;function Qt(i){i.code.add(h`float normals2FoamIntensity(vec3 n, float waveStrength){
float normalizationFactor =  max(0.015, waveStrength);
return max((n.x + n.y)*0.3303545/normalizationFactor + 0.3303545, 0.0);
}`)}function dt(i){i.code.add(h`vec3 foamIntensity2FoamColor(float foamIntensityExternal, float foamPixelIntensity, vec3 skyZenitColor, float dayMod){
return foamIntensityExternal * (0.075 * skyZenitColor * pow(foamPixelIntensity, 4.) +  50.* pow(foamPixelIntensity, 23.0)) * dayMod;
}`)}function ht(i,e){let t=i.fragment;t.include(Ae),t.uniforms.add(Ie,Fe,new ye("depthMap",r=>r.depth?.attachment),new g("invResolutionHeight",r=>1/r.camera.height),new B("reprojectionMatrix",r=>r.reprojection.matrix)).code.add(h`
  vec2 reprojectionCoordinate(vec3 projectionCoordinate) {
    vec4 clipDepthCoordinate = proj * vec4(0.0, 0.0, -projectionCoordinate.z, 1.0);
    vec4 reprojectedCoordinate = reprojectionMatrix * vec4(
      clipDepthCoordinate.w * (projectionCoordinate.xy * 2.0 - 1.0),
      clipDepthCoordinate.z,
      clipDepthCoordinate.w
    );
    reprojectedCoordinate.xy /= reprojectedCoordinate.w;
    return reprojectedCoordinate.xy * 0.5 + 0.5;
  }

  vec4 applyProjectionMat(mat4 projectionMat, vec3 viewPosition) {
    vec4 projectedCoordinate =  projectionMat * vec4(viewPosition, 1.0);
    projectedCoordinate.xy /= projectedCoordinate.w;
    projectedCoordinate.xy = projectedCoordinate.xy*0.5 + 0.5;
    return projectedCoordinate;
  }

  float rayMarchScreenReachFromWorldReach(vec3 startPosition, vec3 rayDirection, float rayMarchWorldReach) {
    float rayDistanceWorld = max(0.0, rayMarchWorldReach);

    // Stop rays towards camera at near plane
    if (rayDirection.z > 0.0) {
      float distanceToNearPlane = (-nearFar[0] - startPosition.z) / rayDirection.z;
      rayDistanceWorld = min(rayDistanceWorld, max(0.0, distanceToNearPlane));
    }

    vec2 projectedCoordStart = applyProjectionMat(proj, startPosition).xy;
    vec2 projectedCoordEnd = applyProjectionMat(proj, startPosition + rayDirection * rayDistanceWorld).xy;
    vec2 projectedCoordOffset = projectedCoordEnd - projectedCoordStart;

    return ${e.useProjectedRayLength?"length(projectedCoordOffset)":"abs(projectedCoordOffset.y)"};
  }

  vec3 screenSpaceIntersectionWithLimits(
    vec3 rayDirection,
    vec3 startPosition,
    vec3 viewDirection,
    vec3 normal,
    float rayStepOffset,
    float rayMarchMaxReach,
    float rayMarchMaxSteps
  ) {
    vec3 viewPosition = startPosition;

    // Project the start position to the screen
    vec4 projectedCoordStart = applyProjectionMat(proj, viewPosition);
    vec3 homogeneousStart = viewPosition / projectedCoordStart.w;
    float inverseWStart = 1.0 / projectedCoordStart.w;

    // Advance the position in the ray direction
    viewPosition += rayDirection;

    vec4 projectedCoordVanishingPoint = applyProjectionMat(proj, rayDirection);

    // Project the advanced position to the screen
    vec4 projectedCoordEnd = applyProjectionMat(proj, viewPosition);
    vec3  homogeneousEnd = viewPosition / projectedCoordEnd.w;
    float inverseWEnd = 1.0 / projectedCoordEnd.w;

    // Calculate the ray direction in screen space
    vec2 projectedCoordDirection = (projectedCoordEnd.xy - projectedCoordStart.xy);
    vec2 vanishingPointScreenOffset = (projectedCoordVanishingPoint.xy - projectedCoordStart.xy);

    float rayMarchDistance = ${e.useProjectedRayLength?"length(vanishingPointScreenOffset.xy)":"abs(vanishingPointScreenOffset.y)"};
    float clampedRayMarchDistance = min(rayMarchDistance, rayMarchMaxReach);

    float projectedCoordDirectionLength = length(projectedCoordDirection);

    // normalize the projection direction depending on maximum steps
    // this determines how blocky the ray march looks
    vec2 projectedStep = clampedRayMarchDistance * projectedCoordDirection / (rayMarchMaxSteps * projectedCoordDirectionLength);

    // Normalize the homogeneous camera space coordinates
    vec3 homogeneousStep = clampedRayMarchDistance * (homogeneousEnd - homogeneousStart) / (rayMarchMaxSteps * projectedCoordDirectionLength);
    float inverseWStep = clampedRayMarchDistance * (inverseWEnd - inverseWStart) / (rayMarchMaxSteps * projectedCoordDirectionLength);

    // initialize the variables for ray marching
    vec2 projectedPosition = projectedCoordStart.xy;
    vec3 homogeneousPosition = homogeneousStart;
    float inverseW = inverseWStart;
    float rayStartZ = -startPosition.z; // estimated ray start depth value
    float rayEndZ = -startPosition.z;   // estimated ray end depth value
    float previousEstimatedZ = -startPosition.z;
    float rayDepthDelta = 0.0;
    float estimatedDepthDifference;
    float sampledDepth;
    vec3 firstSegmentHit = vec3(projectedPosition, 0.0);

    if (dot(normal, rayDirection) < 0.0 || dot(-viewDirection, normal) < 0.0) {
      return vec3(projectedPosition, 0.0);
    }

    float previousEstimatedDepthDifference = 0.0;

    vec2 offsetProjectedPosition = projectedPosition + rayStepOffset * projectedStep;
    projectedPosition = clamp(
      offsetProjectedPosition,
      vec2(0.0),
      vec2(0.999)
    );
    homogeneousPosition.z += rayStepOffset * homogeneousStep.z;
    inverseW += rayStepOffset * inverseWStep;

    int rayMarchMaxStepsInt = int(rayMarchMaxSteps);
    for(int stepIndex = 0; stepIndex < rayMarchMaxStepsInt - 1; ++stepIndex) {
      sampledDepth = -linearDepthFromTexture(depthMap, projectedPosition); // get linear depth from the depth buffer

      // Estimate depth of the marching ray
      rayStartZ = previousEstimatedZ;
      estimatedDepthDifference = -rayStartZ - sampledDepth;
      rayEndZ = (homogeneousStep.z * 0.5 + homogeneousPosition.z) / (inverseWStep * 0.5 + inverseW);
      rayDepthDelta = rayEndZ - rayStartZ;
      previousEstimatedZ = rayEndZ;

      if(-rayEndZ > nearFar[1] || -rayEndZ < nearFar[0] || projectedPosition.y < 0.0  || projectedPosition.y > 1.0 ) {
        return firstSegmentHit;
      }

      // Preserve the original march result, but remember a first sample within the surface thickness.
      // A clamped sample no longer matches the UV of the reconstructed ray depth.
      if (stepIndex == 0 && rayStepOffset > 0.0 && all(equal(projectedPosition, offsetProjectedPosition))) {
        float firstSegmentDepthDifference = -homogeneousPosition.z / inverseW - sampledDepth;
        vec2 firstSegmentPixelOffset = (projectedPosition - projectedCoordStart.xy) * vec2(textureSize(depthMap, 0));
        if (firstSegmentDepthDifference < 0.025 / abs(inverseW) &&
          firstSegmentDepthDifference > 0.0 &&
          sampledDepth > nearFar[0] &&
          sampledDepth < nearFar[1] &&
          length(firstSegmentPixelOffset) > 1.0) {
          firstSegmentHit = vec3(projectedPosition, sampledDepth);
        }
      }

      // If we detect a hit - return the intersection point, two conditions:
      //  - estimatedDepthDifference > 0.0 - sampled point depth is in front of estimated depth
      //  - if difference between estimatedDepthDifference and rayDepthDelta is not too large
      //  - if difference between estimatedDepthDifference and 0.025/abs(inverseW) is not too large
      //  - if the sampled depth is not behind far plane or in front of near plane

      if(estimatedDepthDifference < 0.025 / abs(inverseW) + abs(rayDepthDelta) &&
        estimatedDepthDifference > 0.0 &&
        sampledDepth > nearFar[0] &&
        sampledDepth < nearFar[1] &&
        abs(projectedPosition.y - projectedCoordStart.y) > invResolutionHeight) {
        float hitInterpolationWeight = estimatedDepthDifference / (estimatedDepthDifference - previousEstimatedDepthDifference);
        vec2 refinedProjectedPosition = mix(projectedPosition - projectedStep, projectedPosition, 1.0 - hitInterpolationWeight);
        if (abs(refinedProjectedPosition.y - projectedCoordStart.y) > invResolutionHeight) {
          return vec3(refinedProjectedPosition, sampledDepth);
        }
        else {
          return vec3(projectedPosition, sampledDepth);
        }
      }

      ${ae(!e.clampRayToScreen,`if (projectedPosition.x <= 0.0  || projectedPosition.x >= 1.0) {
        return firstSegmentHit;
      }`)}

      // Continue with ray marching
      projectedPosition = projectedPosition + projectedStep;
      homogeneousPosition.z += homogeneousStep.z;
      inverseW += inverseWStep;
      previousEstimatedDepthDifference = estimatedDepthDifference;

      ${ae(e.clampRayToScreen,"projectedPosition = clamp(projectedPosition, vec2(0.0), vec2(0.999));")}
    }
    return firstSegmentHit;
  }

  vec3 screenSpaceIntersection(vec3 rayDirection, vec3 startPosition, vec3 viewDirection, vec3 normal, float rayStepOffset) {
    return screenSpaceIntersectionWithLimits(
      rayDirection,
      startPosition,
      viewDirection,
      normal,
      rayStepOffset,
      ${h.float(e.rayMarchMaxReach)},
      ${h.float(e.rayMarchMaxSteps)}
    );
  }
  `)}var P;let S=class extends I{static{P=this}constructor(e){super(e),this.type="rainy",this.cloudCover=.5,this.precipitation=.5}clone(){return new P({cloudCover:this.cloudCover,precipitation:this.precipitation})}get scattering(){return Y(P.minScattering,P.maxScattering,this.precipitation**3)}static{this.minScattering=4e-6}static{this.maxScattering=2e-4}};u([F({rainy:"rainy"}),p({json:{write:{isRequired:!0}}})],S.prototype,"type",void 0),u([p({type:Number,nonNullable:!0,range:{min:0,max:1},json:{write:!0}})],S.prototype,"cloudCover",void 0),u([p({type:Number,nonNullable:!0,range:{min:0,max:1},json:{write:!0}})],S.prototype,"precipitation",void 0),S=P=u([$("esri.views.3d.environment.RainyWeather")],S);const D=S;class R{constructor(e,t,r,o,a,n,s,l,c=.5){this.coverage=e,this.density=t,this.absorption=r,this.cloudSize=o,this.detailSize=a,this.smoothness=n,this.cloudHeight=s,this.raymarchingSteps=l,this.median=c}}const A={sunny:new R([0,.6],[.03,.03],[0,0],[.9,.9],[.8,.8],[.7,.7],[.05,.05],0),cloudy:new R([.3,.65],[.2,.4],[0,0],[.85,.85],[.75,.75],[.3,.4],[1,1],2,.6),rainy:new R([.6,.8],[.5,.8],[.1,.5],[.9,.9],[.75,.75],[.5,.5],[1,1],2,.4),snowy:new R([.25,.75],[.3,.3],[0,0],[.95,.95],[.7,.7],[.69,.75],[.3,1],1,.65),foggy:new R([.8,.8],[.5,.5],[0,0],[.95,.95],[.9,.9],[.55,.55],[.3,.3],0)};A.default=A.sunny;const ut=A.cloudy.coverage[0]/A.rainy.coverage[0];var Z;let M=Z=class extends I{constructor(i){super(i),this.type="cloudy",this.cloudCover=.5}clone(){return new Z({cloudCover:this.cloudCover})}get scattering(){return Y(D.minScattering,D.maxScattering,this.cloudCover)*ut}};u([F({cloudy:"cloudy"}),p({json:{write:{isRequired:!0}}})],M.prototype,"type",void 0),u([p({type:Number,nonNullable:!0,range:{min:0,max:1},json:{write:!0}})],M.prototype,"cloudCover",void 0),M=Z=u([$("esri.views.3d.environment.CloudyWeather")],M);const ft=M;var G;let x=G=class extends I{constructor(i){super(i),this.type="snowy",this.cloudCover=.5,this.precipitation=.5,this.snowCover="disabled"}clone(){return new G({cloudCover:this.cloudCover,precipitation:this.precipitation,snowCover:this.snowCover})}get scattering(){return Y(D.minScattering,D.maxScattering,this.precipitation**3)}};u([F({snowy:"snowy"}),p({json:{write:{isRequired:!0}}})],x.prototype,"type",void 0),u([p({type:Number,nonNullable:!0,range:{min:0,max:1},json:{write:!0}})],x.prototype,"cloudCover",void 0),u([p({type:Number,nonNullable:!0,range:{min:0,max:1},json:{write:!0}})],x.prototype,"precipitation",void 0),u([p({type:["enabled","disabled"],nonNullable:!0,json:{write:!0}})],x.prototype,"snowCover",void 0),x=G=u([$("esri.views.3d.environment.SnowyWeather")],x);const pt=x;var q;let z=q=class extends I{constructor(i){super(i),this.type="sunny",this.cloudCover=.5}clone(){return new q({cloudCover:this.cloudCover})}get scattering(){return D.minScattering*(this.cloudCover+.5)}};u([F({sunny:"sunny"}),p({json:{write:{isRequired:!0}}})],z.prototype,"type",void 0),u([p({type:Number,nonNullable:!0,range:{min:0,max:1},json:{write:!0}})],z.prototype,"cloudCover",void 0),z=q=u([$("esri.views.3d.environment.SunnyWeather")],z);const fe=z,mt={key:"type",base:fe,typeMap:{sunny:fe,cloudy:ft,rainy:D,snowy:pt,foggy:Ke}},gt=Object.keys(mt.typeMap);function ti(i,e){return gt.includes(i)?!0:(e.error(`"${i}" is not a valid weather type`),!1)}const ii=1e4,yt=1e5;function vt(i){i.fragment.uniforms.add(new g("cloudAbsorption",e=>e.clouds.absorption),new g("cloudCoverage",e=>e.clouds.coverage)).code.add(h`vec4 lookupCloudsFromTextureArray(sampler2DArray cubeMap, vec3 rayDir) {
int faceIndex;
vec2 uv;
if(rayDir.z <= 0.0) {
float hazeFactor = smoothstep(-0.01, mix(0.0, 0.075, cloudCoverage), abs(dot(rayDir, vec3(0, 0, 1))));
float shading = clamp(1.0 - cloudAbsorption, 0.6, 1.0) * (1.0 - hazeFactor);
float totalTransmittance = hazeFactor;
return vec4(shading, totalTransmittance, shading, totalTransmittance);
}
if (abs(rayDir.x) >= abs(rayDir.y) && abs(rayDir.x) >= abs(rayDir.z)) {
if(rayDir.x > 0.0) {
faceIndex = 0;
uv = rayDir.yz / rayDir.x;
uv = vec2(-uv.x, uv.y);
} else {
faceIndex = 1;
uv = rayDir.yz / rayDir.x;
uv = vec2(-uv.x, -uv.y);
}
} else if (abs(rayDir.y) >= abs(rayDir.x) && abs(rayDir.y) >= abs(rayDir.z)) {
if(rayDir.y > 0.0) {
faceIndex = 2;
uv = rayDir.xz / rayDir.y;
} else {
faceIndex = 3;
uv = rayDir.xz / rayDir.y;
uv = vec2(uv.x, -uv.y);
}
} else {
if(rayDir.y < 0.0) {
faceIndex = 4;
uv = rayDir.xy / rayDir.z;
uv = vec2(uv.x, -uv.y);
} else {
faceIndex = 5;
uv = rayDir.xy / rayDir.z;
uv = vec2(uv.x, -uv.y);
}
}
uv = 0.5 * (uv + 1.0);
if(faceIndex != 5) {
uv.y = uv.y - 0.5;
}
uv.y = uv.y * 2.0;
vec4 s = texture(cubeMap, vec3(uv, float(faceIndex)));
return s;
}`)}class _t extends Be{constructor(e,t){super(e,"sampler2DArray",0,(r,o)=>r.bindTexture(e,t(o)))}}function xt(i,e){let t=i.fragment;t.constants.add("radiusCloudsSquared","float",wt).code.add(h`vec3 intersectWithCloudLayer(vec3 dir, vec3 cameraPosition, vec3 spherePos) {
float B = 2.0 * dot(cameraPosition, dir);
float C = dot(cameraPosition, cameraPosition) - radiusCloudsSquared;
float det = B * B - 4.0 * C;
float pointIntDist = max(0.0, 0.5 *(-B + sqrt(det)));
return (cameraPosition + dir * pointIntDist) - spherePos;
}`),t.uniforms.add(new g("radiusCurvatureCorrection",({clouds:r})=>r.parallax.radiusCurvatureCorrection)).code.add(h`vec3 correctForPlanetCurvature(vec3 dir) {
dir.z = dir.z * (1.0 - radiusCurvatureCorrection) + radiusCurvatureCorrection;
return dir;
}`),t.code.add(h`vec3 rotateDirectionToAnchorPoint(mat4 rotMat, vec3 inVec) {
return (rotMat * vec4(inVec, 0.0)).xyz;
}`),t.include(Ze,e),t.constants.add("RIM_COLOR","vec3",ge(.28,.175,.035)),t.constants.add("sunsetTransitionFactor","float",.3),t.constants.add("rimScattering","float",140),t.constants.add("backlightFactor","float",.2),t.constants.add("backlightScattering","float",10),t.constants.add("backlightTransition","float",.3),t.uniforms.add(Ge,qe).code.add(h`vec3 calculateCloudColor(vec3 cameraPosition, vec3 worldSpaceRay, vec4 clouds) {
float upDotLight = dot(cameraPosition, mainLightDirection);
float dirDotLight = max(dot(worldSpaceRay, mainLightDirection), 0.0);
float sunsetTransition = clamp(pow(max(upDotLight, 0.0), sunsetTransitionFactor), 0.0, 1.0);
vec3 ambientLight = calculateAmbientIrradiance(cameraPosition);
vec3 combinedLight = clamp((mainLightIntensity + ambientLight )/PI, vec3(0.0), vec3(1.0));
vec3 baseCloudColor = pow(combinedLight * pow(clouds.xyz, vec3(GAMMA)), vec3(INV_GAMMA));
float scatteringMod = max(clouds.a < 0.5 ? clouds.a / 0.5 : - clouds.a / 0.5 + 2.0, 0.0);
float rimLightIntensity = 0.5 + 0.5 * pow(max(upDotLight, 0.0), 0.35);
vec3 directSunScattering = RIM_COLOR * rimLightIntensity * (pow(dirDotLight, rimScattering)) * scatteringMod;
float additionalLight = backlightFactor * pow(dirDotLight, backlightScattering) * (1. - pow(sunsetTransition, backlightTransition)) ;
return vec3(baseCloudColor * (1.0 + additionalLight) + directSunScattering);
}`),i.include(vt),t.uniforms.add(new re("readChannelsRG",r=>r.clouds.readChannels===0),new _t("cubeMap",r=>r.clouds.data?.cubeMap?.colorTexture)).code.add(h`vec4 sampleCloud(vec3 rayDir, bool readOtherChannel) {
vec4 s = lookupCloudsFromTextureArray(cubeMap, rayDir);
bool readRG = readChannelsRG ^^ readOtherChannel;
s = readRG ? vec4(vec3(s.r), s.g) : vec4(vec3(s.b), s.a);
return length(s) == 0.0 ? vec4(s.rgb, 1.0) : s;
}`),t.uniforms.add(new oe("anchorPoint",r=>r.clouds.parallax.anchorPoint),new oe("anchorPointNew",r=>r.clouds.parallaxNew.anchorPoint),new B("rotationClouds",r=>r.clouds.parallax.transform),new B("rotationCloudsNew",r=>r.clouds.parallaxNew.transform),new g("cloudsOpacity",r=>r.clouds.opacity),new g("fadeFactor",r=>r.clouds.fadeFactor),new re("crossFade",r=>r.clouds.fadeState===3)).code.add(h`vec4 renderClouds(vec3 worldRay, vec3 cameraPosition) {
vec3 intersectionPoint = intersectWithCloudLayer(worldRay, cameraPosition, anchorPoint);
vec3 worldRayRotated = rotateDirectionToAnchorPoint(rotationClouds, normalize(intersectionPoint));
vec3 worldRayRotatedCorrected = correctForPlanetCurvature(worldRayRotated);
vec4 cloudData = sampleCloud(worldRayRotatedCorrected, crossFade);
vec3 cameraPositionN = normalize(cameraPosition);
vec4 cloudColor = vec4(calculateCloudColor(cameraPositionN, worldRay, cloudData), cloudData.a);
if(crossFade) {
intersectionPoint = intersectWithCloudLayer(worldRay, cameraPosition, anchorPointNew);
worldRayRotated = rotateDirectionToAnchorPoint(rotationCloudsNew, normalize(intersectionPoint));
worldRayRotatedCorrected = correctForPlanetCurvature(worldRayRotated);
cloudData = sampleCloud(worldRayRotatedCorrected, false);
vec4 cloudColorNew = vec4(calculateCloudColor(cameraPositionN, worldRay, cloudData), cloudData.a);
cloudColor = mix(cloudColor, cloudColorNew, fadeFactor);
}
float totalTransmittance = length(cloudColor.rgb) == 0.0 ?
1.0 :
clamp(cloudColor.a * cloudsOpacity + (1.0 - cloudsOpacity), 0.0 , 1.0);
return vec4(cloudColor.rgb, totalTransmittance);
}`)}const wt=(Oe.radius+yt)**2;function ri(i,e){let t=i.fragment;t.include(Ye,e),t.include(Ve),t.include(dt),e.cloudReflections&&i.include(xt,e),e.screenSpaceReflections&&i.include(ht,e),t.include(Ee,e),t.constants.add("fresnelSky","vec3",[.02,1,15]),t.constants.add("fresnelMaterial","vec2",[.02,.1]),t.constants.add("roughness","float",.015),t.constants.add("foamIntensityExternal","float",1.7),t.constants.add("ssrIntensity","float",.65),t.constants.add("ssrHeightFadeStart","float",Xe),t.constants.add("ssrHeightFadeEnd","float",Je),t.constants.add("waterDiffusion","float",.92),t.constants.add("waterSeaColorMod","float",.8),t.constants.add("correctionViewingPowerFactor","float",.4),t.constants.add("skyZenitColor","vec3",[.52,.68,.9]),t.constants.add("skyColor","vec3",[.67,.79,.9]),t.constants.add("cloudFresnelModifier","vec2",[1.2,.01]),t.code.add(h`PBRShadingWater shadingInfo;
vec3 getSkyGradientColor(in float cosTheta, in vec3 horizon, in vec3 zenit) {
float exponent = pow((1.0 - cosTheta), fresnelSky[2]);
return mix(zenit, horizon, exponent);
}`),t.uniforms.add(new g("lightingSpecularStrength",r=>r.lighting.mainLight.specularStrength),new g("lightingEnvironmentStrength",r=>r.lighting.mainLight.environmentStrength)),t.code.add(h`vec3 getWaterColor(in vec3 n, in vec3 v, in vec3 l, vec3 color, in vec3 lightIntensity, in vec3 localUp, in float shadow, float foamIntensity, vec3 viewPosition, vec3 position) {
float reflectionHit = 0.0;
float reflectionHitDiffused = 0.0;
vec3 seaWaterColor = linearizeGamma(color);
vec3 h = normalize(l + v);
shadingInfo.NdotV = clamp(dot(n, v), 0.001, 1.0);
shadingInfo.VdotN = clamp(dot(v, n), 0.001, 1.0);
shadingInfo.NdotH = clamp(dot(n, h), 0.0, 1.0);
shadingInfo.VdotH = clamp(dot(v, h), 0.0, 1.0);
shadingInfo.LdotH = clamp(dot(l, h), 0.0, 1.0);
float upDotV = max(dot(localUp,v), 0.0);
vec3 skyHorizon = linearizeGamma(skyColor);
vec3 skyZenit = linearizeGamma(skyZenitColor);
vec3 skyColor = getSkyGradientColor(upDotV, skyHorizon, skyZenit );
float upDotL = max(dot(localUp,l),0.0);
float daytimeMod = 0.1 + upDotL * 0.9;
skyColor *= daytimeMod;
float shadowModifier = clamp(shadow, 0.8, 1.0);
vec3 fresnelModifier = fresnelReflection(shadingInfo.VdotN, vec3(fresnelSky[0]), fresnelSky[1]);
vec3 reflSky = lightingEnvironmentStrength * fresnelModifier * skyColor * shadowModifier;
vec3 reflSea = seaWaterColor * mix(skyColor, upDotL * lightIntensity * LIGHT_NORMALIZATION, 2.0 / 3.0) * shadowModifier;
vec3 specular = vec3(0.0);
if(upDotV > 0.0 && upDotL > 0.0) {
vec3 specularSun = brdfSpecularWater(shadingInfo, roughness, vec3(fresnelMaterial[0]), fresnelMaterial[1]);
vec3 incidentLight = lightIntensity * LIGHT_NORMALIZATION * shadow;
float NdotL = clamp(dot(n, l), 0.0, 1.0);
specular = lightingSpecularStrength * NdotL * incidentLight * specularSun;
}
vec3 foam = vec3(0.0);
if(upDotV > 0.0) {
foam = foamIntensity2FoamColor(foamIntensityExternal, foamIntensity, skyZenitColor, daytimeMod);
}
float correctionViewingFactor = pow(max(dot(v, localUp), 0.0), correctionViewingPowerFactor);
vec3 normalCorrectedClouds = mix(localUp, n, correctionViewingFactor);
vec3 reflectedWorld = normalize(reflect(-v, normalCorrectedClouds));`),e.cloudReflections&&t.uniforms.add(new g("cloudsOpacity",r=>r.clouds.opacity)).code.add(h`vec4 cloudsColor = renderClouds(reflectedWorld, position);
cloudsColor.a = 1.0 - cloudsColor.a;
cloudsColor = pow(cloudsColor, vec4(GAMMA));
cloudsColor *= clamp(fresnelModifier.y * cloudFresnelModifier[0] - cloudFresnelModifier[1], 0.0, 1.0) * cloudsOpacity;`),e.screenSpaceReflections?t.uniforms.add(He,new ye("lastFrameColorTexture",r=>r.reprojection.lastFrameColor?.getTexture()),new g("fadeFactorSSR",r=>r.screenSpaceReflections.fadeFactor)).code.add(h`vec3 viewDir = normalize(viewPosition);
vec4 viewNormalVectorCoordinate = view * vec4(n, 0.0);
vec3 viewNormal = normalize(viewNormalVectorCoordinate.xyz);
vec4 viewUp = view * vec4(localUp, 0.0);
vec3 viewNormalCorrectedSSR = mix(viewUp.xyz, viewNormal, correctionViewingFactor);
vec3 reflected = normalize(reflect(viewDir, viewNormalCorrectedSSR));
vec3 hitCoordinate = screenSpaceIntersection(reflected, viewPosition, viewDir, viewUp.xyz, 0.0);
vec3 reflectedColor = vec3(0.0);
if (hitCoordinate.z > 0.0)
{
vec2 reprojectedCoordinate = reprojectionCoordinate(hitCoordinate);
vec2 dCoords = smoothstep(0.3, 0.6, abs(vec2(0.5, 0.5) - hitCoordinate.xy));
float heightMod = smoothstep(ssrHeightFadeEnd, ssrHeightFadeStart, -viewPosition.z);
reflectionHit = clamp(1.0 - (1.3 * dCoords.y), 0.0, 1.0) * heightMod * fadeFactorSSR;
reflectionHitDiffused = waterDiffusion * reflectionHit;
reflectedColor = linearizeGamma(texture(lastFrameColorTexture, reprojectedCoordinate).xyz) *
reflectionHitDiffused * fresnelModifier.y * ssrIntensity;
}
float seaColorMod =  mix(waterSeaColorMod, waterSeaColorMod * 0.5, reflectionHitDiffused);
vec3 waterRenderedColor = tonemapACES((1.0 - reflectionHitDiffused) * reflSky + reflectedColor +
reflSea * seaColorMod + specular + foam);`):t.code.add(h`vec3 waterRenderedColor = tonemapACES(reflSky + reflSea * waterSeaColorMod + specular + foam);`),e.cloudReflections?e.screenSpaceReflections?t.code.add(h`return waterRenderedColor * (1.0 - (1.0 - reflectionHit) * cloudsColor.a) + (1.0 - reflectionHit) * cloudsColor.xyz;
}`):t.code.add(h`return waterRenderedColor * (1.0 - cloudsColor.a) + cloudsColor.xyz;
}`):t.code.add(h`return waterRenderedColor;
}`)}export{Ot as A,At as B,xt as C,ht as D,A as E,qt as a,Gt as b,jt as c,V as d,at as e,Kt as f,Et as g,Xt as h,Jt as i,Ft as j,Tt as k,Qt as l,ri as m,Ut as n,Lt as o,ti as p,fe as q,Vt as r,Wt as s,Qe as t,It as u,mt as v,ii as w,Ht as x,O as y,ne as z};
