import{kj as Si,Ih as Ie,gJ as pt,je as Ci,hX as Ti,hY as Pi,jf as Ri,hw as Ut,bs as H,h9 as Je,kx as ie,eX as Nt,bi as Ct,nu as Di,I1 as ut,bT as Ne,nt as Fi,eU as Xt,B7 as Tt,bH as Mi,gp as Gi,an as g,e7 as $i,ca as Ai,nh as zi,lq as Ii,ee as Yt,e9 as Bi,en as dt,qs as Ei,bB as Oi,bE as ki,I0 as Vi,nj as Pt,uN as qi,oJ as Hi,IJ as Li,I2 as je,eb as ht,_ as Be,av as me,e0 as ji,r0 as ft,ao as N,xd as Rt,aW as _e,Hj as ze,sY as Dt,jo as Ft,by as Wi,bx as Ui,gl as Ni,bj as Mt,ny as Xi,h6 as qe,l8 as Gt,gj as Yi,m$ as Zi,yb as Qi,gb as Ki,eV as Ji,gh as He,s7 as ea,aH as ta,aC as ia,aG as aa,y7 as sa,rt as $t,kV as ra,y8 as na,ff as oa,sA as la,al as ua}from"./index-bsOGDsUk.js";import{T as da,E as At,S as ha}from"./tiles3DUtils-DTc5iemA.js";import{e as ca,z as pa}from"./LineCallout.glsl-Cvjd_664.js";import{c as fa}from"./LayerView3D-VC2vy65I.js";import{T as ma,U as Zt,f as ga,V as We,v as _a,x as va,w as ya}from"./NavigationDepth.glsl-CavO2lsQ.js";import{D as xa}from"./LayerElevationProvider-Bul1PxpS.js";import{e as ct}from"./ElevationRange-B3_Cdipa.js";import{F as ba}from"./orientedBoundingBox-CBAvgCqo.js";import{a as Qt,o as Ge,c as wa,t as Sa,l as Ca,e as Q,r as zt,n as It,i as xe,b as Ta,s as Bt}from"./GaussianSplatSortWorker-lWKj1IbG.js";import{i as mt}from"./TextureBackedBufferLayout-DnWiCukQ.js";import{h as Et}from"./baUtils-DDLjyxtG.js";import{g as Pa}from"./VertexArrayObject-BaZz6bLj.js";import{bl as Ra,bx as Da,Z as Fa,a0 as Ma,R as Ga,by as $a,r as Aa,F as za,u as Kt,bz as Ot,a6 as Ee,a7 as Oe,l as gt,f as $e,aK as Jt,bA as Ia,C as kt}from"./VertexColor.glsl-DoZj6M9e.js";import{b as Ba}from"./intersectorUtilsConversions-D7wQhhfX.js";import{y as Ea}from"./Tiles3DBVH-CTc-zi8d.js";import{h as Oa}from"./HUDIntersectorResult-B_LDITEO.js";import{T as ke,h as et,g as _t,s as ka}from"./RenderingContext-ByvhwEcR.js";import{q as Vt}from"./I3SUtil-CuPbSfKg.js";import{i as oe,e as l,d as Me,l as ei,t as X,j as Ue,B as Va}from"./getEmissions.glsl-nbx5la3C.js";import{b as qa}from"./LayerView-DYDv7QJc.js";import{i as Ve}from"./doublePrecisionUtils-DYDlfaOK.js";import{t as vt}from"./NoParameters-B8kJavcx.js";import{v as Ha,j as La,d as ja,_ as Wa,u as Ua,x as Na,y as Xa,p as Ya}from"./SSAO.glsl-CyCZVOdr.js";import{n as Za}from"./HUDMaterial.glsl-BILdAm2M.js";import"./computeTranslationToOriginAndRotation-D_Mn0zJc.js";import"./elevationAlignmentUtils-DkXIhVuT.js";import"./ElevationProvider-KB-FooI8.js";import"./Indices-DP8SB6y9.js";import"./RibbonLine.glsl-415BSJ6j.js";import"./lineSegment-Can66Auw.js";import"./BufferView-BwHbZnfa.js";import"./InterleavedLayout-DfLz-4vV.js";import"./types-DfUoEbzw.js";import"./VertexElementDescriptor-CBVWHxfT.js";import"./VertexAttributeLocations-HF8WBWhF.js";import"./frustumPlanes-97EwCgYC.js";import"./RayIntersections-CwFOoL4k.js";import"./ManagedTexture-UT4dIBao.js";import"./videoUtils-BApCQpX1.js";import"./image-Be66402V.js";import"./LocalOriginFactory-DzAMgkjm.js";import"./meshVertexSpaceUtils-BdwBHAxa.js";import"./MeshLocalVertexSpace-DM0vz8nA.js";import"./hydratedFeatures-Dnr8vF85.js";import"./hydrateGeometryJSON-DybpkU5E.js";import"./symbolColorUtils-DBluZ2pS.js";import"./layerUtils-CS7NdLpJ.js";import"./projectPointToVector-CT8f0wtG.js";import"./projectBoundingRect-BH2v7l0v.js";import"./dehydratedFeatures-CUYRHL6P.js";import"./densificationConstants-D5yFlWph.js";import"./featureConversionUtils-Cr9e3V7S.js";import"./Intersector-CpXNGXga.js";import"./RealisticTree.glsl-BhzdrisI.js";import"./DefaultBufferWriter-kZ-eV7xt.js";import"./VertexBuffer-C_MtDP2g.js";import"./pbrUtils-BYEyohbR.js";import"./PooledRBush-DunrG37G.js";import"./coordinateSystem-BTqECCoE.js";import"./boundedPlane-NuhTMI3Y.js";import"./tagSymbols-BPcGfZon.js";import"./IManagedTexture-CqcUnVbw.js";import"./projectVectorToVector-C3R3P4Bd.js";import"./TileElevationSampler-mkUE2dnL.js";import"./WaterColor.glsl-CeEqFwIW.js";import"./fontUtils-D8_TAKlA.js";import"./quat-B_pTyB5R.js";import"./ray-O68qCebY.js";import"./unitFormatUtils-BrDQZz3w.js";import"./quantity-o2kLtLAS.js";import"./ZoomMomentumEstimator-D00RIjsj.js";import"./RenderGeometry-eCucZ_aq.js";import"./labelFormatUtils-BuCMwuK-.js";import"./DefaultLoadingContext-EVMfBk9M.js";import"./wosrLoader-DFiiAsm7.js";import"./ElevationTileData-DkbPHco6.js";import"./ElevationQueryTileCache-BPjL6AtC.js";import"./axisAngleDegrees-CJtFbboq.js";import"./ElevationAgnosticVisibility-D_y-lwdb.js";import"./Normals-BT7feT_g.js";import"./constants-xW-uW5Tx.js";import"./SymbolRepository-Cax6NTd5.js";import"./DisplayObject-UEImQS4q.js";import"./TileInfo-BLPfRmt2.js";import"./GeometryUtils-B4irkYUF.js";import"./TileClipper-BA1jHA_h.js";import"./RenderableTile-C_FVc2yt.js";import"./floatRGBA-CAY_6eF9.js";import"./vec3-D5kxZgOG.js";import"./vec32-CMQnoxn6.js";import"./vec3f32-CTt429Kd.js";import"./DefaultLayouts-CGx2absW.js";import"./Compositing.glsl-CImgu5LF.js";import"./resources-Boq4oyQe.js";import"./edgePreprocessing-oaD29Y89.js";import"./drapedUtils-Ds7sRA3k.js";import"./originUtils-Dqe8dpb-.js";import"./resourceUtils-BsS07WGN.js";import"./resourceUtils-CUXInakI.js";import"./webdocSaveUtils-ChQS02eU.js";import"./AnalysisOriginWebScene-DFr5Jmyg.js";import"./projectBoundingSphere-DmuEjVlE.js";import"./DrapedZ-DzLtR0NK.js";import"./ProgramCache-BquHGS2_.js";import"./featurePopupQueryUtils-p1z1dyKj.js";import"./I3SBinaryReader-Ba0SPsC9.js";import"./Octree-DDX6A_2m.js";let Qa=class extends ca{constructor(e,i,a,s,r,n,o,u,d,p){super(e,0,0,0,i),this.usedMemory=e,this.nodes=i,this.usedTileMemory=a,this.cachedNodes=s,this.cacheTileMemory=r,this.textureAtlasMemory=n,this.headerTextureMemory=o,this.orderTextureMemory=u,this.fadingTextureMemory=d,this.sortBufferMemory=p}},Ka=class extends Si{constructor(e){super("GaussianSplatSortWorker","sort",{sort:i=>[i.sortedAtlasIndices.buffer]},e,{strategy:"dedicated"})}sort(e,i){return this.invokeMethod("sort",e,i)}clear(){return this.broadcast({},"clear")}async destroyWorkerAndSelf(){await this.broadcast({},"destroy"),this.destroy()}};const Ja=new mt([{name:"gaussianSplatFading",type:"unorm8"}]);let es=class{constructor(e){this._textureBackedBuffer=null,this._fadingField=null,this._rctx=e,this._createTextureBackedBuffer()}get usedMemory(){return this._textureBackedBuffer.usedMemory}ensureCapacity(e){if(this._textureBackedBuffer.itemCount>=e)return;let i=Math.max(Math.ceil(e*Ie),Qt);this._textureBackedBuffer.resizeToFit(i-1)}updateTexture(e){this.ensureCapacity(e),this._textureBackedBuffer.updateTexture()}updateBuffer(e,i){this.ensureCapacity(i+1),this._fadingField.set(i,e)}clear(){this._textureBackedBuffer.dispose(),this._createTextureBackedBuffer()}destroy(){this.clear()}get texture(){return this._textureBackedBuffer.texture}_createTextureBackedBuffer(){this._textureBackedBuffer=new ma(this._rctx,Ja),this._fadingField=this._textureBackedBuffer.getScalarField("gaussianSplatFading")}};const ts=new mt([{name:"gaussianSplatHeader",type:"vec4u32"}]);let is=class{constructor(e){this._headerTextureCapacity=0,this._textureBuffer=null,this._rctx=e}get usedMemory(){return(this._textureBuffer?.usedMemory??0)+pt(this._headerBuffer)}ensureCapacity(e){let i=this._textureBuffer;if(this._headerTextureCapacity>=e&&i?.texture.hasWebGLTextureObject)return;let a=Math.max(Math.ceil(e*Ie),Qt,this._headerTextureCapacity);i?.dispose();let s=new Zt(this._rctx,ts,a);this._textureBuffer=s;let r=this._headerBuffer,n=new Uint32Array(s.itemCount*Ge);r&&n.set(r.subarray(0,Math.min(r.length,n.length))),this._headerBuffer=n,this._headerTextureCapacity=s.itemCount,s.setSubData(n.buffer)}update(e,i,a=1){this.ensureCapacity(e+a);let s=e*Ge;for(let r=0;r<a;r++)this._headerBuffer.set(i,s+r*Ge);this._textureBuffer.setSubData(this._headerBuffer.buffer,e,s*Uint32Array.BYTES_PER_ELEMENT,a)}clear(){this._textureBuffer?.dispose(),this._textureBuffer=null}destroy(){this._headerBuffer=void 0,this._headerTextureCapacity=0,this.clear()}get texture(){return this._textureBuffer?.texture??null}};const as=new mt([{name:"gaussianSplatOrder",type:"u32"}]);let ss=class{constructor(e){this._textureBuffer=null,this._rctx=e}get usedMemory(){return this._textureBuffer?.usedMemory??0}ensureCapacity(e){if(e<=0)return;let i=this._textureBuffer;if(i!=null&&i.itemCount>=e&&i.texture.hasWebGLTextureObject)return;let a=Math.max(Math.ceil(e*Ie),wa);i?.dispose(),this._textureBuffer=new Zt(this._rctx,as,a)}setData(e,i){this.ensureCapacity(i),this._textureBuffer.setSubData(e.buffer,0,e.byteOffset,i)}clear(){this._textureBuffer?.dispose(),this._textureBuffer=null}destroy(){this.clear()}get texture(){return this._textureBuffer?.texture??null}};class rs{constructor(e,i,a,s){this._splatAtlasTextureHeight=Sa,this.texture=null,this._rctx=e,this._fboCache=a,this._onCachedTextureEvicted=s,this.pageAllocator=new Ca,this._cache=i.newCache("gaussian texture cache",r=>{r.dispose(),this._onCachedTextureEvicted()})}get usedMemory(){return this.texture?.usedMemory??0}get maximumSupportedVisibleGaussians(){let e=Et("esri-mobile")?Q*zt:Q*It;return Math.floor(e*.6666666666666666)}ensureTextureAtlas(){if(this.texture?.hasWebGLTextureObject)return;this.texture=null;let e=this._cache.pop("splatTextureAtlas");if(e){this.texture=e;return}let i=new Ci;i.height=this._splatAtlasTextureHeight,i.width=Q,i.pixelFormat=36249,i.dataType=Ti.UNSIGNED_INT,i.internalFormat=Pi.RGBA32UI,i.samplingMode=9728,i.wrapMode=33071,i.isImmutable=!0,this.texture=new Ri(this._rctx,i),this._updatePageAllocator()}grow(){if(!this.texture)return this.ensureTextureAtlas(),!1;let e=Math.floor(this._splatAtlasTextureHeight*Ie);if(e>Math.min(Et("esri-mobile")?zt:It,this._rctx.parameters.maxTextureSize))return!1;let i=new Pa(this._rctx,this.texture),a=this._fboCache.acquire(Q,e,"gaussian splat atlas resize",12);return this._rctx.blitFramebuffer(i,a.fbo,16384,9728,0,0,Q,this._splatAtlasTextureHeight,0,0,Q,this._splatAtlasTextureHeight),this.texture=a.fbo?.detachColorTexture(),i.dispose(),a.dispose(),this._splatAtlasTextureHeight=e,this._updatePageAllocator(),!0}allocatePage(){let e=this.pageAllocator.findFirstFreePage();return e===null&&this.grow()&&(e=this.pageAllocator.findFirstFreePage()),e!==null&&this.pageAllocator.allocate(e),e}freePage(e){this.pageAllocator.free(e)}freePages(e){for(let i of e)this.freePage(i)}update(e,i,a,s=1){this.ensureTextureAtlas();let r=s*xe,n=0;for(;r>0;){let o=Math.min(Q-e,r),u=e===0&&o===Q?Math.floor(r/Q):1;this.texture.updateData(0,e,i,o,u,a.subarray(n));let d=o*u;n+=d*Ge,r-=d,e=0,i+=u}}_updatePageAllocator(){let e=Q*this._splatAtlasTextureHeight/xe;this.pageAllocator.pageCount!==e&&this.pageAllocator.resize(e)}clear(){this.texture&&=(this._cache.put("splatTextureAtlas",this.texture),null)}destroy(){this._onCachedTextureEvicted=()=>{},this._cache.destroy(),this.texture?.dispose(),this.texture=null}}let ns=class{constructor(e,i,a){this._updating=Ut(!1),this._useDeterministicSort=!1,this._sortBufferMemory=0,this._sortWorkerMemory=0,this.visibleGaussians=0,this._visibleTileDepthRange=new Ra,this._previousVisibleTileDepthRangeEye=H(),this._previousVisibleTileDepthRangeViewForward=H(),this._previousVisibleTileDepthRangeClippingBox=Je(),this._latestSortedGaussianTilesVersion=0,this._previousVisibleTileDepthRangeTilesVersion=-1,this._previousVisibleTileDepthRangeHasClippingBox=!1,this._sortBufferCapacity=0,this._requestedLyr3dVisibilityChange=0,this._latestCompletedLyr3dVisibilityChange=0,this._latestUpdatedGaussianTiles=[],this._latestSortedGaussianTiles=[],this._nextCommittedVisibleGaussianTiles=[],this._workerResidentTiles=new Map,this._cameraDirectionNormalized=H(),this._frameTask=null,this._workerHandle=null,this._sortAbortController=null,this._isSorting=!1,this._pendingSortReason=null,this._scheduledSortStartTimeout=null,this._lastSortStartTime=ie(-1/0),this._viewSortInterval=ie(80),this._dataSortInterval=ie(160),this._renderer=e,this._onSortComplete=i,this._orderTexture=new ss(this._renderer.renderingContext),this._fadingTexture=new es(this._renderer.renderingContext),this._headerTexture=new is(this._renderer.renderingContext),this._textureAtlas=new rs(this._renderer.renderingContext,this._renderer.view.resourceController.memoryController,this._renderer.fboCache,a);let{resourceController:s}=this._renderer.view;this._workerHandle=new Ka(ga(s)),this._frameTask=s.scheduler.registerTask(Nt.GAUSSIAN_SPLAT_SORTING)}get textureAtlas(){return this._textureAtlas}get orderTexture(){return this._orderTexture}get fadingTexture(){return this._fadingTexture}get headerTexture(){return this._headerTexture}get textureAtlasMemory(){return this._textureAtlas.usedMemory}get orderTextureMemory(){return this._orderTexture.usedMemory}get fadingTextureMemory(){return this._fadingTexture.usedMemory}get headerTextureMemory(){return this._headerTexture.usedMemory}get sortBufferMemory(){return this._sortBufferMemory}get sortWorkerMemory(){return this._sortWorkerMemory}get usedMemory(){return this.textureAtlasMemory+this.headerTextureMemory+this.orderTextureMemory+this.fadingTextureMemory+this.sortBufferMemory+this.sortWorkerMemory}queryVisibleTileDepthRange(e,i){if(this.visibleGaussians===0)return null;let{eye:a,viewForward:s}=e,r=a[0],n=a[1],o=a[2],u=s[0],d=s[1],p=s[2],_=this._visibleTileDepthRange;if(this._previousVisibleTileDepthRangeTilesVersion===this._latestSortedGaussianTilesVersion&&Ct(this._previousVisibleTileDepthRangeEye,a)&&Ct(this._previousVisibleTileDepthRangeViewForward,s)&&(i==null?!this._previousVisibleTileDepthRangeHasClippingBox:this._previousVisibleTileDepthRangeHasClippingBox&&Di(this._previousVisibleTileDepthRangeClippingBox,i)))return _.near<=_.far?_:null;let m=1/0,h=-1/0,f=this._latestSortedGaussianTiles;for(let R=0;R<f.length;R++){let b=f[R];if(i!=null){let M=b.boundingBox;if(!ut(M,i))continue}let S=u*(b.obbCenterX-r)+d*(b.obbCenterY-n)+p*(b.obbCenterZ-o),F=b.paddedMbsRadius,E=S-F;E<m&&(m=E);let T=S+F;T>h&&(h=T)}let w=m<=h;return w?_.set(m,h):_.set(1/0,-1/0),this._previousVisibleTileDepthRangeTilesVersion=this._latestSortedGaussianTilesVersion,this._previousVisibleTileDepthRangeHasClippingBox=i!=null,Ne(this._previousVisibleTileDepthRangeEye,a),Ne(this._previousVisibleTileDepthRangeViewForward,s),i!=null&&Fi(this._previousVisibleTileDepthRangeClippingBox,i),w?_:null}updateGaussianVisibility(e,i){this._latestUpdatedGaussianTiles=e,this._requestedLyr3dVisibilityChange=i,this.requestSort("data")}get updating(){return this._updating.value}destroy(){this._sortAbortController=Xt(this._sortAbortController),this._pendingSortReason=null,this._updating.value=!1,this._scheduledSortStartTimeout!=null&&(clearTimeout(this._scheduledSortStartTimeout),this._scheduledSortStartTimeout=null),this._frameTask.remove(),this._workerHandle?.destroyWorkerAndSelf(),this._sortWorkerMemory=0,this._textureAtlas.destroy(),this._headerTexture.destroy(),this._orderTexture.destroy(),this._fadingTexture.destroy()}requestSort(e="view"){this._updating.value=!0,this._pendingSortReason!=="view"&&this._pendingSortReason!==e&&(this._pendingSortReason=e,this._scheduledSortStartTimeout!=null&&(clearTimeout(this._scheduledSortStartTimeout),this._scheduledSortStartTimeout=null),this._scheduleSortStart())}_scheduleSortStart(){if(this._isSorting)return;let e=Tt()-this._lastSortStartTime,i=(this._pendingSortReason==="view"?this._viewSortInterval:this._dataSortInterval)-e;if(i<=0){this._startSortIfRequired();return}this._scheduledSortStartTimeout??=setTimeout(()=>{this._scheduledSortStartTimeout=null,this._pendingSortReason!=null&&!this._isSorting&&this._scheduleSortStart()},i)}_startSortIfRequired(){if(this._isSorting||this._pendingSortReason==null)return;let e=new AbortController;this._sortAbortController=e,this._isSorting=!0,this._pendingSortReason=null,this._lastSortStartTime=Tt(),this._sortOnWorker(e.signal).finally(()=>{this._sortAbortController===e&&(this._sortAbortController=null),this._handleSortComplete()})}_handleSortComplete(){this._isSorting=!1,this._pendingSortReason==null?this._updating.value=!1:this._scheduleSortStart()}_clearBuffersAndTextures(){this._sortedAtlasIndicesBuffer=void 0,this._sortBufferCapacity=0,this._sortBufferMemory=0,this._orderTexture.clear(),this._textureAtlas.clear(),this._headerTexture.clear()}_computeExpandedCapacity(e,i){let a=Math.max(1,e);for(;a<i;)a=Math.ceil(a*Ie);return a}_ensureSortBufferCapacity(e){if(this._sortBufferCapacity<e){let i=this._computeExpandedCapacity(this._sortBufferCapacity,e);this._sortedAtlasIndicesBuffer=new Uint32Array(i),this._sortBufferMemory=pt(this._sortedAtlasIndicesBuffer),this._sortBufferCapacity=i}}_clearAllBuffersAndTextures(){this._clearBuffersAndTextures(),this._latestSortedGaussianTiles.length=0,this._nextCommittedVisibleGaussianTiles.length=0,this._workerResidentTiles.clear(),this._sortWorkerMemory=0,this._previousVisibleTileDepthRangeTilesVersion=-1,this._workerHandle?.clear()}async _sortOnWorker(e){try{if(this._latestUpdatedGaussianTiles.length===0){this.visibleGaussians=0,this._clearAllBuffersAndTextures(),this._latestCompletedLyr3dVisibilityChange=this._requestedLyr3dVisibilityChange,this._onSortComplete(this._latestSortedGaussianTiles,this._latestCompletedLyr3dVisibilityChange),this._renderer.requestRender(1);return}this._useDeterministicSort&&this._latestUpdatedGaussianTiles.sort((x,v)=>x.obb.centerX-v.obb.centerX||x.obb.centerY-v.obb.centerY||x.obb.centerZ-v.obb.centerZ);let i=this._latestUpdatedGaussianTiles,a=i.length,s=this._requestedLyr3dVisibilityChange,r=0;for(let x=0;x<a;x++)r+=i[x].gaussianCount;this._ensureSortBufferCapacity(r),this._textureAtlas.ensureTextureAtlas(),this._headerTexture.ensureCapacity(this._textureAtlas.pageAllocator.pageCount);let n=this._renderer.camera;Mi(this._cameraDirectionNormalized,n.ray.direction);let o=this._cameraDirectionNormalized[0],u=this._cameraDirectionNormalized[1],d=this._cameraDirectionNormalized[2],p=0,_=this._renderer.clippingBox,m=this._nextCommittedVisibleGaussianTiles;m.length=0;let h=0,{frustum:f}=n,w=this._renderer.tileCullingRevision,R=f[0],b=f[1],S=f[2],F=f[3],E=f[4],T=f[5];for(let x=0;x<a;x++){let v=i[x],{obbCenterX:$,obbCenterY:j,obbCenterZ:c,paddedMbsRadius:y}=v,k=v.gaussianCount;if(v.cullingRevision!==w){let z=_==null||ut(v.boundingBox,_);if(z){let P=y*1.5;z=R[0]*$+R[1]*j+R[2]*c+R[3]<P&&b[0]*$+b[1]*j+b[2]*c+b[3]<P&&S[0]*$+S[1]*j+S[2]*c+S[3]<P&&F[0]*$+F[1]*j+F[2]*c+F[3]<P&&E[0]*$+E[1]*j+E[2]*c+E[3]<P&&T[0]*$+T[1]*j+T[2]*c+T[3]<P}v.cullingRevision=w,v.cullingVisible=z}v.cullingVisible&&(m[h++]=v,p+=k)}if(m.length=h,p===0){this.visibleGaussians=0,this._clearAllBuffersAndTextures(),this._latestCompletedLyr3dVisibilityChange=s,this._onSortComplete(this._latestSortedGaussianTiles,this._latestCompletedLyr3dVisibilityChange),this._renderer.requestRender(1);return}let M=new Map,D=[],O=new Uint32Array(h);for(let x=0;x<h;x++){let v=m[x],$=v.handle;M.set($,v),O[x]=$,this._workerResidentTiles.get($)!==v&&D.push({handle:$,relativePositions:v.relativePositions,pageIds:v.pageIds,gaussianCount:v.gaussianCount,originX:v.obbCenterX,originY:v.obbCenterY,originZ:v.obbCenterZ})}let L=[];for(let x of this._workerResidentTiles.keys())M.has(x)||L.push(x);let W=new Ta(D,Uint32Array.from(L),O,this._sortedAtlasIndicesBuffer,p,o,u,d,this._useDeterministicSort),G=await this._workerHandle?.sort(W,e);if(e.aborted)return;G&&(this._sortedAtlasIndicesBuffer=G.sortedAtlasIndices,this._sortWorkerMemory=G.usedMemory,this._workerResidentTiles=M),await this._frameTask.schedule(async x=>{this._orderTexture.setData(this._sortedAtlasIndicesBuffer,p);let v=this._latestSortedGaussianTiles;this._latestSortedGaussianTiles=m,this._nextCommittedVisibleGaussianTiles=v,this._latestSortedGaussianTilesVersion++,this._latestCompletedLyr3dVisibilityChange=s,this.visibleGaussians=p,this._onSortComplete(this._latestSortedGaussianTiles,this._latestCompletedLyr3dVisibilityChange),this._renderer.requestRender(1),x.madeProgress()},e)}catch(i){if(Gi(i))return}}set useDeterministicSort(e){this._useDeterministicSort=e}},Z=class extends Da{constructor(e){super(),this.spherical=e,this.alphaCutoff=1,this.fadingEnabled=!1,this.clippingEnabled=!1,this.writeNormals=!1,this.preciseDepth=!1,this.receiveShadows=!1,this.fragmentShading=!0,this.hasShadowHighlights=!1,this.output=0,this.hasEmission=!1,this.receiveAmbientOcclusion=!1,this.receiveGlobalIllumination=!1,this.pbrMode=0,this.useCustomDTRExponentForWater=!1,this.useFillLights=!1,this.draped=!1,this.hasColorTexture=!0}};g([oe({count:3})],Z.prototype,"alphaCutoff",void 0),g([oe()],Z.prototype,"fadingEnabled",void 0),g([oe()],Z.prototype,"clippingEnabled",void 0),g([oe()],Z.prototype,"writeNormals",void 0),g([oe()],Z.prototype,"preciseDepth",void 0),g([oe()],Z.prototype,"receiveShadows",void 0),g([oe()],Z.prototype,"fragmentShading",void 0),g([oe()],Z.prototype,"hasShadowHighlights",void 0),g([oe({count:12})],Z.prototype,"output",void 0),g([oe()],Z.prototype,"receiveAmbientOcclusion",void 0),g([oe()],Z.prototype,"receiveGlobalIllumination",void 0);function ti(t){switch(t){case 2:return .005;case 0:return .05;default:return .01}}let os=class ye{static{this.fadeInEase=e=>e*(2-e)}static{this.fadeOutEase=e=>e*e}static{this.inverseFadeInEase=e=>1-Math.sqrt(1-e)}static{this.inverseFadeOutEase=e=>Math.sqrt(1-e)}static{this.minimumFadeDuration=ie(80)}static{this.resetFadeDurationInterval=ie(1e3)}constructor(e){this._view=e,this._numFadingTiles=Ut(0),this._tmpFullyFadedOutTiles=[],this._visibilityUpdatePending=!1,this._previousNumFadingTiles=0,this._lastStoppedFading=ie(0),this._currentFadeDuration=this.baseFadeDuration}get numFadingTiles(){return this._numFadingTiles.value}updateForFrame(e){if(e!==this._lastUpdatedFrameStart){if(this._lastUpdatedFrameStart=e,this.numFadingTiles===0)this._previousFrameStart=null;else{let i=ie(this._previousFrameStart==null?0:e-this._previousFrameStart);this.updateAllTileFading(i),this._previousFrameStart=e}this._view.updateFadingTexture()}}fadeTile(e,i,a){let s=this._getTargetOpacity(i);if(e.fadeDirection=i,!this.fadingEnabled){this._instantTileFading(e,s);return}let r=e.opacityModifier;if(r!==s){let n=this._getFadeProgressFromOpacity(r,i);this._startTileFading(e,n,a)}else this._stopTileFading(e)}updateAllTileFading(e){let i=this._tmpFullyFadedOutTiles;i.length=0,this._view.tileHandles.forEach(a=>{this._updateTileFading(a,e)&&i.push(a)}),i.length>0&&(this._view.notifyTileObbsChanged(i),this._visibilityUpdatePending=!0),this._numFadingTiles.value===0&&this._visibilityUpdatePending&&(this._visibilityUpdatePending=!1,this._view.updateGaussians()),this._numFadingTiles.value>0&&this._view.view.stage?.renderView.requestRender(2)}onFadeDurationChanged(e){e===0&&this.numFadingTiles>0&&this._instantlyFullyFadeAllTiles()}isTileFadingOut(e){return e.fadeProgress!=null&&e.fadeDirection===1}onTileDiscarded(e){e.fadeProgress!=null&&(this._numFadingTiles.value--,this._numFadingTiles.value===0&&(this._lastStoppedFading=ie(performance.now())))}updateFadeDuration(){if(this.numFadingTiles&&this.numFadingTiles>=this._previousNumFadingTiles){let e=this._currentFadeDuration*.95;this._currentFadeDuration=ie(Math.max(e,ye.minimumFadeDuration))}else this.numFadingTiles===0&&performance.now()-this._lastStoppedFading>ye.resetFadeDurationInterval&&(this._currentFadeDuration=this.baseFadeDuration);return this._previousNumFadingTiles=this.numFadingTiles,this._currentFadeDuration}get updating(){return this._numFadingTiles.value>0}get baseFadeDuration(){return this._view.view.qualitySettings.fadeDuration}get fadingEnabled(){return this.baseFadeDuration!==0}_startTileFading(e,i,a){e.fadeProgress??this._numFadingTiles.value++,e.fadeDuration=a,e.fadeProgress=i}_stopTileFading(e){e.fadeProgress!=null&&(e.fadeDirection===1&&this._onTileFullyFadedOut(e),this._numFadingTiles.value--,this._numFadingTiles.value===0&&(this._lastStoppedFading=ie(performance.now())),e.fadeDuration=null,e.fadeProgress=null)}_updateTileFading(e,i){let{fadeProgress:a,fadeDirection:s}=e;if(a==null)return!1;let r=this._fadeDirectionToSign(s),n=e.fadeDuration,o=this._getTargetOpacity(s),u=i/Math.abs(n||1),d=Math.min(a+u,1),p=o-r*(1-(s===0?ye.fadeInEase:ye.fadeOutEase)(d)),_=d===1||this._tileReachedFadeOutCutoff(e,p);if(e.opacityModifier=_?o:p,_){let m=s===1;return this._stopTileFading(e),this._updateOpacityModifier(e),m}return e.fadeProgress=d,this._updateOpacityModifier(e),!1}_updateOpacityModifier(e){for(let i=0;i<e.pageIds.length;i++){let a=e.pageIds[i];this._view.data.fadingTexture.updateBuffer(e.opacityModifier,a)}}_tileReachedFadeOutCutoff(e,i){if(e.fadeDirection!==1)return!1;let a=ti(this._view.view.qualitySettings.gaussianSplat.minimumOpacity);return i*e.maxGaussianOpacity<=a}_instantTileFading(e,i){e.fadeDuration=null,e.fadeProgress=null,e.opacityModifier=i,this._updateOpacityModifier(e),e.fadeDirection===1&&this._onTileFullyFadedOut(e)}_instantlyFullyFadeAllTiles(){let e=this._tmpFullyFadedOutTiles;e.length=0,this._view.tileHandles.forEach(a=>{if(a.fadeProgress!=null){let s=a.fadeDirection===1;this._instantTileFading(a,this._getTargetOpacity(a.fadeDirection)),s&&e.push(a)}});let i=e.length>0;i&&(this._visibilityUpdatePending=!0),this._numFadingTiles.value=0,this._visibilityUpdatePending&&(this._visibilityUpdatePending=!1,this._view.updateGaussians()),i&&this._view.notifyTileObbsChanged(e)}_onTileFullyFadedOut(e){e.lifecycleState=0,this._view.moveTileToCache(e)}_fadeDirectionToSign(e){return e===0?1:-1}_getTargetOpacity(e){return+(e===0)}_getFadeProgressFromOpacity(e,i){let a=Math.max(0,Math.min(e,1));return i===0?ye.inverseFadeInEase(a):ye.inverseFadeOutEase(a)}},ls=class{constructor(e){this.layerView=e,this.type=0,this.slicePlaneEnabled=!1,this.isGround=!1,this._ellipsoidLocalRayOrigin=H(),this._ellipsoidLocalRayDir=H(),this.intersectionNormal=H(),this.intersectionRayDir=H(),this.intersectionPlane=$i(),this.layerViewUid=e.uid;let i=e.view.viewingMode,a=(e.useEsriCrs?e.fullExtentInLocalViewSpatialReference:e.layer.fullExtent?Ai(e.layer.fullExtent,e.view.renderSpatialReference):void 0)??e.view.extent,s=zi(a);this._bvh=Ea(i,s)}destroy(){this._bvh.destroy()}addTile(e){this._bvh.addTile(e)}removeTile(e){this._bvh.removeTile(e)}intersectRay(e,i,a,s,r,n){let{intersectionRayDir:o,intersectionPlane:u,layerViewUid:d,intersectionNormal:p}=this,_=Ii(a,s);Yt(o,s,a);let m=1/Bi(o);dt(o,o,m),Ei(p,o),Oi(u,o[0],o[1],o[2],-ki(o,a));let h=new Le,f=new Le,w=e.options.store,R=w===0,b=w===2,S=w===1||b,F=b?[]:null,E=(c,y,k,z,P,C,I,B)=>{let V=c.point??=H();V[0]=k,V[1]=z,V[2]=P,c.dist=y,c.normal=p;let A=c.outwardDirection??=H(),q=C*C+I*I+B*B;if(q>0){let le=1/Math.sqrt(q);A[0]=C*le,A[1]=I*le,A[2]=B*le}else A[0]=p[0],A[1]=p[1],A[2]=p[2];return c.layerViewUid=d,c},T=a[0],M=a[1],D=a[2],O=o[0],L=o[1],W=o[2],G=this.layerView.clippingBox,x=c=>{let{relativePositions:y,packedRotations:k,packedOpacityScaledScales:z,gaussianCount:P,obb:C,maxSplatMbsRadiusSquared:I}=c,B=C.centerX,V=C.centerY,A=C.centerZ,q=-1,le=G[0],ve=G[1],ge=G[2],ae=G[3],K=G[4],se=G[5];for(let U=0,J=0;U<P;U++,J+=3){let ee=y[J]+B,pe=y[J+1]+V,re=y[J+2]+A;if(ee<le||pe<ve||re<ge||ee>ae||pe>K||re>se)continue;let Y=ee-T,ue=pe-M,ne=re-D,te=Y*O+ue*L+ne*W;if(te<0&&te*te>I)continue;let de=te<0?0:te;if(Y*Y+ue*ue+ne*ne-de*de>I||R&&h.dist!=null&&(q<0&&(q=Math.sqrt(I)),Math.max(te-q,0)*m>=h.dist))continue;let he=this._intersectGaussianEllipsoid(Y,ue,ne,O,L,W,k[U],z[U]);if(he<0)continue;let ce=he*m;if(i!=null&&!i(a,s,ce))continue;let be=h.dist==null||ce<h.dist,we=S&&(f.dist==null||ce>f.dist);if(!be&&!we&&!b)continue;let Se=O*he,Ce=L*he,Te=W*he,Ae=T+Se,tt=M+Ce,it=D+Te,at=Se-Y,st=Ce-ue,rt=Te-ne;if(be&&E(h,ce,Ae,tt,it,at,st,rt),we&&E(f,ce,Ae,tt,it,at,st,rt),b){let wi=new Le;F.push(E(wi,ce,Ae,tt,it,at,st,rt))}}},v=c=>{let{relativePositions:y,packedRotations:k,packedOpacityScaledScales:z,gaussianCount:P,obb:C,maxSplatMbsRadiusSquared:I}=c,B=C.centerX,V=C.centerY,A=C.centerZ,q=-1,le=T-B,ve=M-V,ge=D-A;for(let ae=0,K=0;ae<P;ae++,K+=3){let se=y[K]-le,U=y[K+1]-ve,J=y[K+2]-ge,ee=se*O+U*L+J*W;if(ee<0&&ee*ee>I)continue;let pe=ee<0?0:ee;if(se*se+U*U+J*J-pe*pe>I||R&&h.dist!=null&&(q<0&&(q=Math.sqrt(I)),Math.max(ee-q,0)*m>=h.dist))continue;let re=this._intersectGaussianEllipsoid(se,U,J,O,L,W,k[ae],z[ae]);if(re<0)continue;let Y=re*m;if(i!=null&&!i(a,s,Y))continue;let ue=h.dist==null||Y<h.dist,ne=S&&(f.dist==null||Y>f.dist);if(!ue&&!ne&&!b)continue;let te=O*re,de=L*re,he=W*re,ce=T+te,be=M+de,we=D+he,Se=te-se,Ce=de-U,Te=he-J;if(ue&&E(h,Y,ce,be,we,Se,Ce,Te),ne&&E(f,Y,ce,be,we,Se,Ce,Te),b){let Ae=new Le;F.push(E(Ae,Y,ce,be,we,Se,Ce,Te))}}},$=(c,y)=>{let{min:k,max:z}=c.obb.signedDistanceRangePlane(u);if(z<0)return;let P=k*m;if(!(R&&h.dist!=null&&h.dist<P)){if(h.dist!=null&&f.dist!=null){let C=z*m;if(h.dist<P&&f.dist>C)return}if(y){x(c);return}v(c)}};this._bvh.forEachTileIntersectingRay(a,s,G==null?c=>{$(c,!1)}:c=>{let y=c.boundingBox;ut(y,G)&&$(c,!Vi(G,y))},n);let j=(c,y)=>{let{layerViewUid:k}=y,z=new Ba(y.point,y.outwardDirection,k);c.set(0,z,y.dist,y.dist,y.normal)};if(qt(h)){let c=e.results.min;(c.distance==null||h.dist<c.distance)&&j(c,h)}if(qt(f)&&S){let c=e.results.max;(c.distance==null||f.dist>c.distance)&&j(c,f)}if(b&&F?.length)for(let c of F){let y=new Oa(_);j(y,c),e.results.all.push(y)}}_intersectGaussianEllipsoid(e,i,a,s,r,n,o,u){let d=o>>>30,p=o&1023,_=o>>>10&1023,m=o>>>20&1023,h=(p&nt)*ot*(1-(p>>>9&1)*2),f=(_&nt)*ot*(1-(_>>>9&1)*2),w=(m&nt)*ot*(1-(m>>>9&1)*2),R,b,S,F,E=h*h+f*f+w*w,T=Math.sqrt(Math.max(0,1-E));switch(d){case 0:R=T,b=w,S=f,F=h;break;case 1:R=w,b=T,S=f,F=h;break;case 2:R=w,b=f,S=T,F=h;break;default:R=w,b=f,S=h,F=T}let M=this._ellipsoidLocalRayOrigin;M[0]=-e,M[1]=-i,M[2]=-a,Pt(M,M,-R,-b,-S,F);let D=this._ellipsoidLocalRayDir;D[0]=s,D[1]=r,D[2]=n,Pt(D,D,-R,-b,-S,F);let O=lt[u&255],L=lt[u>>>8&255],W=lt[u>>>16],G=M[0]*O,x=M[1]*L,v=M[2]*W,$=G*G+x*x+v*v;if($<=1)return 0;let j=D[0]*O,c=D[1]*L,y=D[2]*W,k=j*j+c*c+y*y,z=G*j+x*c+v*y;if(z>0)return Ht;let P=z*z-k*($-1);return P<0?Ht:(-z-Math.sqrt(P))/k}getElevationRange(e){return this._bvh.getElevationRangeIntersectingSphere(e)??new ct(0,0)}};function qt(t){return t.dist!=null&&t.point!=null}let Le=class{constructor(){this.point=null,this.dist=null,this.normal=null,this.outwardDirection=null,this.layerViewUid=""}};const nt=511,ot=Math.SQRT1_2/511,Ht=-1,lt=(()=>{let t=new Float64Array(256);for(let e=0;e<t.length;e++)t[e]=Math.exp(10-e/16)/3;return t})();let us=class{constructor(e,i,a,s,r,n,o,u,d,p){this.handle=e,this.obb=i,this.pageIds=a,this.relativePositions=s,this.packedRotations=r,this.packedOpacityScaledScales=n,this.gaussianCount=o,this.maxSplatMbsRadiusSquared=u,this.maxGaussianOpacity=d,this.elevationRange=p,this.bvhIntersectionGeneration=0,this.lifecycleState=0,this.cullingRevision=-1,this.cullingVisible=!1,this.fadeDirection=0,this.opacityModifier=0,this.usedMemory=pt(this.pageIds,this.relativePositions,this.packedRotations,this.packedOpacityScaledScales);let _=H();i.getCenter(_),this.obbCenterX=_[0],this.obbCenterY=_[1],this.obbCenterZ=_[2];let m=i.radius??-1;this._mbsRadius=m;let h=m<0?-1:m*m;this._mbsRadiusSquared=h,this._obbShortestHalfsize=Math.min(i.halfSizeX,i.halfSizeY,i.halfSizeZ);let f=Je();i.toAaBoundingBox(f),this.boundingBox=f;let w=m>=0?m:qi(f)*.5;this.paddedMbsRadius=w+Math.sqrt(Math.max(0,u))}boundingVolumeIntersectsRay(e,i){if(!this.obb)return!0;let{obbCenterX:a,obbCenterY:s,obbCenterZ:r}=this,n=a-e[0],o=s-e[1],u=r-e[2],d=n*i[0]+o*i[1]+u*i[2],p=n*n+o*o+u*u-d*d;return(this._mbsRadiusSquared<0||p<=this._mbsRadiusSquared)&&this.obb.intersectRay(e,i)}boundingVolumeIntersectsSphere(e){let i=this._mbsRadius;if(i<0)return!0;let a=e.center,s=e.radius,r=i+s,n=this.obbCenterX-a[0];if(n>r)return!1;let o=this.obbCenterY-a[1];if(o>r)return!1;let u=this.obbCenterZ-a[2];if(u>r)return!1;let d=n*n+o*o+u*u;return d>r*r?!1:d<=(this._obbShortestHalfsize+s)**2||Math.sqrt(d)+i<=s?!0:this.obb?.intersectSphere(e)??!0}};function yt(t){return t.visibleGaussians>0&&t.orderTexture.texture!=null&&t.textureAtlas.texture!=null&&t.headerTexture.texture!=null}function ds(t){return t.laserlinesEnabled||t.viewshedEnabled}function hs(t){return t.viewshedEnabled}function ii(t,e,i){ai(t,e,i,i.eye),t.splatFading=e.data.fadingTexture.texture;let{fullHeight:a,fullWidth:s}=i,r=Math.tan(i.fovY*.5),n=r/a*s;Hi(t.tanFov,n,r),t.focalLength=a/(2*r),Ne(t.origin,i.eye)}function ai(t,e,i,a){let s=e.data;t.splatOrder=s.orderTexture.texture,t.splatAtlas=s.textureAtlas.texture,t.splatHeader=s.headerTexture.texture;let{fullHeight:r,fullWidth:n}=i;t.minSplatRadius=e.view.qualitySettings.gaussianSplat.minimumPixelRadius*Math.sqrt(n*r)/1440,dt(t.tileCameraPosition,a,1/Lt),Li(t.tileCameraPosition,t.tileCameraPosition),dt(t.cameraDelta,t.tileCameraPosition,Lt),Yt(t.cameraDelta,a,t.cameraDelta),t.slicePlaneLocalOrigin=a;let[o,u,d,p,_,m]=e.clippingBox||je,[h,f,w]=a;ht(t.clipMinCameraRelative,o-h,u-f,d-w),ht(t.clipMaxCameraRelative,p-h,_-f,m-w)}const Lt=2.048,xt=.25,jt=.00122072;function cs(t){t.code.add(l`vec3 computeProjectedGaussianCovariance2D(
vec3 pixelXGradient,
vec3 pixelYGradient,
vec3 scale,
mat3 rotation,
mat4 view
) {
mat3 viewToWorld = transpose(mat3(view));
vec3 scaledAxisX = scale * (rotation * (viewToWorld * pixelXGradient));
vec3 scaledAxisY = scale * (rotation * (viewToWorld * pixelYGradient));
return vec3(dot(scaledAxisX, scaledAxisX), dot(scaledAxisX, scaledAxisY), dot(scaledAxisY, scaledAxisY));
}
float regularizeGaussianCovariance(inout vec3 covariance2D) {
float originalDeterminant = covariance2D.x * covariance2D.z - covariance2D.y * covariance2D.y;
const float covarianceRegularization = 0.3;
covariance2D.x += covarianceRegularization;
covariance2D.z += covarianceRegularization;
float regularizedDeterminant = covariance2D.x * covariance2D.z - covariance2D.y * covariance2D.y;
return sqrt(max(0.0, originalDeterminant / regularizedDeterminant));
}
vec3 computeGaussianCovariance2D(
vec3 viewSpaceCenter,
float focalLength,
vec2 tanFov,
vec3 scale,
mat3 rotation,
mat4 view
) {
vec4 viewSpacePoint = vec4(viewSpaceCenter, 1);
vec2 clampLimit = 1.3 * tanFov;
vec2 normalized = viewSpacePoint.xy / viewSpacePoint.z;
viewSpacePoint.xy = clamp(normalized, -clampLimit, clampLimit) * viewSpacePoint.z;
float invZ = 1.0 / viewSpacePoint.z;
float invZSquared = invZ * invZ;
vec3 pixelXGradient = vec3(focalLength * invZ, 0.0, -(focalLength * viewSpacePoint.x) * invZSquared);
vec3 pixelYGradient = vec3(0.0, focalLength * invZ, -(focalLength * viewSpacePoint.y) * invZSquared);
return computeProjectedGaussianCovariance2D(pixelXGradient, pixelYGradient, scale, rotation, view);
}`)}function Wt(t){t.code.add(l`float computeGaussianCovarianceDeterminant(vec3 covariance2D) {
return covariance2D.x * covariance2D.z - covariance2D.y * covariance2D.y;
}
vec2 computeGaussianCovarianceEigenvalues(vec3 covariance2D) {
float mid = 0.5 * (covariance2D.x + covariance2D.z);
float radius = length(vec2((covariance2D.x - covariance2D.z) * 0.5, covariance2D.y));
return vec2(mid + radius, mid - radius);
}
float computeGaussianEllipseThreshold(float gaussianLogAlphaCutoff) {
return max(0.0, -2.0 * gaussianLogAlphaCutoff);
}
bool rejectGaussianByMinimumRadius(float maxRadius, float opacity, float minSplatRadius) {
return minSplatRadius > 0.0 && maxRadius * opacity < minSplatRadius;
}
vec2 computeGaussianScreenRadii(vec3 covariance2D, float gaussianEllipseThreshold) {
return ceil(sqrt(covariance2D.xz * gaussianEllipseThreshold));
}
bool rejectGaussianByScreenBounds(vec2 ndcPosition, vec2 screenRadii, vec2 clipSpacePixelScale) {
vec2 radiusNDC = screenRadii * clipSpacePixelScale;
return any(greaterThan(abs(ndcPosition) - radiusNDC, vec2(1.0)));
}
vec2 computeGaussianUnitQuadCorner(int vertexID) {
return vec2((vertexID << 1) & 2, vertexID & 2) - 1.0;
}
float evaluateGaussianExponent(vec2 canonicalCoordinates) {
return -0.5 * dot(canonicalCoordinates, canonicalCoordinates);
}`)}function ps(t){t.code.add(l`
    uint fetchOrderedGaussianIndex(uint instanceID) {
      uint orderTextureWidth = uint(textureSize(splatOrderTexture, 0).x);
      uint x = instanceID % orderTextureWidth;
      uint y = instanceID / orderTextureWidth;

      return texelFetch(splatOrderTexture, ivec2(x, y), 0).r;
    }

    uvec4 fetchPackedGaussian(uint gaussianIndex) {
      uint gaussianIndexX = gaussianIndex & ${l.uint(fs)};
      uint gaussianIndexY = gaussianIndex >> ${l.uint(ms)};

      return texelFetch(splatAtlasTexture, ivec2(gaussianIndexX, gaussianIndexY), 0);
    }

    uint fetchGaussianPageIndex(uint gaussianIndex) {
      return gaussianIndex >> ${l.uint(gs)};
    }

    uvec4 fetchPackedGaussianHeader(uint gaussianIndex) {
      uint pageIndex = fetchGaussianPageIndex(gaussianIndex);
      uint headerTextureWidth = uint(textureSize(splatHeaderTexture, 0).x);
      uint headerIndexX = pageIndex % headerTextureWidth;
      uint headerIndexY = pageIndex / headerTextureWidth;

      return texelFetch(splatHeaderTexture, ivec2(headerIndexX, headerIndexY), 0);
    }

    vec3 fetchGaussianCameraRelativePosition(uint gaussianIndex, uvec4 packedGaussian) {
      uvec4 packedHeader = fetchPackedGaussianHeader(gaussianIndex);
      vec3 tileOriginRelativePosition = unpackTileOriginRelativePosition(packedGaussian);

      return unpackCameraRelativeGaussianPosition(packedHeader, tileOriginRelativePosition);
    }
  `)}const fs=Q-1,ms=Math.log2(Q),gs=Math.log2(xe);let _s=class extends vt{constructor(){super(...arguments),this.tileCameraPosition=H(),this.cameraDelta=H()}};function vs(t){t.code.add(l`float unpackOpacity(uvec4 packedGaussian) {
return float((packedGaussian.w >> 24u) & 0xffu) / 255.0;
}
vec4 unpackColor(uvec4 packedGaussian) {
vec4 color;
color.r = float((packedGaussian.w >> 1u) & 0xfeu);
color.g = float((packedGaussian.w >> 9u) & 0xffu);
color.b = float((packedGaussian.w >> 16u) & 0xfeu);
color.a = float((packedGaussian.w >> 24u) & 0xffu);
return color / 255.0;
}`),t.code.add(l`vec3 unpackScale(uvec4 packedGaussian) {
uint sx = (packedGaussian.z >> 10u) & 0xffu;
uint sy = (packedGaussian.z >> 18u) & 0xffu;
uint szLow = (packedGaussian.z >> 26u) & 0x3fu;
uint szHigh = packedGaussian.a & 0x3u;
uint sz = szLow | (szHigh << 6u);
return exp(vec3(sx, sy, sz) / 16.0 - 10.0);
}`),t.code.add(l`const uint MASK_9_BITS = 0x1FFu;
const float SQRT_HALF = 0.7071067811865476;
vec4 unpackQuaternion(uvec4 packedGaussian) {
uint packedRotation = packedGaussian.x;
uint largestComponent = packedRotation >> 30u;
uvec3 bitfields = uvec3(packedRotation) >> uvec3(0u, 10u, 20u);
vec3 components = SQRT_HALF * vec3(bitfields & uvec3(MASK_9_BITS)) / float(MASK_9_BITS);
components = mix(components, -components, notEqual((bitfields >> 9u) & uvec3(1u), uvec3(0u)));
vec4 quaternion = vec4(components, sqrt(1.0 - dot(components, components)));
return largestComponent == 0u ? quaternion.wzyx :
largestComponent == 1u ? quaternion.zwyx :
largestComponent == 2u ? quaternion.zywx : quaternion.zyxw;
}`),t.code.add(l`vec3 unpackTileOriginRelativePosition(uvec4 packedGaussian) {
uint packedPositionLow = packedGaussian.y;
uint packedPositionHigh = packedGaussian.z;
uint x = packedPositionLow & 0x3FFFu;
uint y = (packedPositionLow >> 14u) & 0x3FFFu;
uint zLow = (packedPositionLow >> 28u) & 0xFu;
uint zHigh = packedPositionHigh & 0x3FFu;
uint z = zLow | (zHigh << 4u);
return vec3(float(x), float(y), float(z));
}`),t.uniforms.add(new Me("tileCameraPosition",e=>e.tileCameraPosition),new Me("cameraDelta",e=>e.cameraDelta)).code.add(l`vec3 unpackCameraRelativeGaussianPosition(uvec4 packedHeader, highp vec3 position) {
vec3 tileOrigin = uintBitsToFloat(packedHeader.xyz);
float invPosScale = 1.0 / exp2(float(packedHeader.w & 0xfu));
vec3 delta = tileOrigin.xyz - tileCameraPosition;
vec3 cameraRelativePosition = position * invPosScale + delta * 2.048 - cameraDelta;
return cameraRelativePosition;
}`)}function ys(t){t.code.add(l`mat3 quaternionToRotationMatrix(vec4 q) {
float x2 = q.x + q.x;
float y2 = q.y + q.y;
float z2 = q.z + q.z;
float xx = x2 * q.x;
float yy = y2 * q.y;
float zz = z2 * q.z;
float xy = x2 * q.y;
float xz = x2 * q.z;
float yz = y2 * q.z;
float wx = x2 * q.w;
float wy = y2 * q.w;
float wz = z2 * q.w;
return mat3(
1.0 - (yy + zz), xy - wz, xz + wy,
xy + wz, 1.0 - (xx + zz), yz - wx,
xz - wy, yz + wx, 1.0 - (xx + yy)
);
}`)}function si(t,e){let{clippingEnabled:i}=e,{fragment:a,varyings:s,vertex:r}=t;s.add("gaussianCoordinates","vec2"),s.add("gaussianLogAlphaCutoff","float"),s.add("fragmentPositionCameraRelative","vec3"),r.uniforms.add(new We("splatOrderTexture",n=>n.splatOrder),new We("splatAtlasTexture",n=>n.splatAtlas),new We("splatHeaderTexture",n=>n.splatHeader),new ei("minSplatRadius",n=>n.minSplatRadius),$a,Aa,za,Kt),i&&(r.uniforms.add(new Me("clipMin",n=>n.clipMinCameraRelative),new Me("clipMax",n=>n.clipMaxCameraRelative)),a.uniforms.add(new Me("clipMin",n=>n.clipMinCameraRelative),new Me("clipMax",n=>n.clipMaxCameraRelative))),r.include(vs),r.include(ps),r.include(ys),r.include(cs),r.include(Wt),r.include(Ot,e),a.include(Wt),a.include(Ot,e),a.main.add(l`
    ${bs(e)}
  `)}function ri(t,e){if(t.include(si,e),t.vertex.uniforms.add(new ei("focalLength",i=>i.focalLength),new Fa("tanFov",i=>i.tanFov)),!e.preciseDepth){t.fragment.code.add(l`float gaussianSplatDepth() {
return gl_FragCoord.z;
}`);return}t.include(ni),t.vertex.uniforms.add(Ma),t.fragment.include(Ga),t.fragment.code.add(l`float gaussianSplatDepth() {
float rayDepth = gaussianSplatRayDepth();
return delinearizeDepth(-rayDepth);
}`)}function ni(t){t.varyings.add("rayGaussianFactor","vec4"),t.vertex.code.add(l`vec3 reconstructViewRay(vec2 clipPosition, mat4 inverseProjection) {
vec3 rayViewPoint = (inverseProjection * vec4(clipPosition, -1.0, 1.0)).xyz;
return vec3(-rayViewPoint.xy / rayViewPoint.z, -1.0);
}
vec4 computeGaussianRayFactor(
vec3 rayView,
vec3 cameraRelativePosition,
vec3 gaussianScale,
mat3 gaussianRotation,
mat3 viewRotation
) {
vec3 inverseGaussianScale = 1.0 / gaussianScale;
vec3 rayGaussianFactorCenter = (gaussianRotation * cameraRelativePosition) * inverseGaussianScale;
vec3 rayGaussianFactorRay = (gaussianRotation * (transpose(viewRotation) * rayView)) * inverseGaussianScale;
return vec4(rayGaussianFactorRay, dot(rayGaussianFactorCenter, rayGaussianFactorRay));
}`);let e=l`float gaussianSplatRayDepth() {
return rayGaussianFactor.w / dot(rayGaussianFactor.xyz, rayGaussianFactor.xyz);
}`;t.vertex.code.add(e),t.fragment.code.add(e)}function oi(t){t.uniforms.add(new We("splatFadingTexture",e=>e.splatFading)),t.code.add(l`float applyGaussianSplatFading(float opacity, uint gaussianIndex) {
uint pageIndex = fetchGaussianPageIndex(gaussianIndex);
uint fadingTextureWidth = uint(textureSize(splatFadingTexture, 0).x);
uint fadeX = pageIndex % fadingTextureWidth;
uint fadeY = pageIndex / fadingTextureWidth;
uint opacityModifier = texelFetch(splatFadingTexture, ivec2(fadeX, fadeY), 0).r;
return opacity * float(opacityModifier) / 255.0;
}`)}function li(t,e){let{clippingEnabled:i,hasSlicePlane:a}=t;return l`
    gl_Position = ${Za};

    if (opacity < ${e}) {
      return;
    }

    vec3 cameraRelativePosition = fetchGaussianCameraRelativePosition(gaussianIndex, packedGaussian);

    ${X(i,l`
        if (cameraRelativePosition.x < clipMin.x || cameraRelativePosition.y < clipMin.y || cameraRelativePosition.z < clipMin.z ||
          cameraRelativePosition.x > clipMax.x || cameraRelativePosition.y > clipMax.y || cameraRelativePosition.z > clipMax.z) {
          return;
        }
      `)}

    ${X(a,l`
        if (rejectBySlice(cameraRelativePosition)) {
          return;
        }
      `)}

    vec4 viewPos = vec4(mat3(view) * cameraRelativePosition, 1.0);

    if (viewPos.z > -nearFar.x || viewPos.z < -nearFar.y) {
      return;
    }
  `}const ui=l`vec3 gaussianScale = unpackScale(packedGaussian);
mat3 gaussianRotation = quaternionToRotationMatrix(unpackQuaternion(packedGaussian));`;function di(t,e){return l`
    float determinant = computeGaussianCovarianceDeterminant(covariance2D);
    if (determinant <= 0.0) {
      return;
    }

    vec2 eigenvalues = computeGaussianCovarianceEigenvalues(covariance2D);
    gaussianLogAlphaCutoff = ${t};
    float gaussianEllipseThreshold = computeGaussianEllipseThreshold(gaussianLogAlphaCutoff);
    vec2 screenRadii = computeGaussianScreenRadii(covariance2D, gaussianEllipseThreshold);
    float maxRadius = ceil(sqrt(eigenvalues.x * gaussianEllipseThreshold));

    if (rejectGaussianByMinimumRadius(maxRadius, ${e}, minSplatRadius)) {
      return;
    }
  `}const hi=l`vec2 clipSpacePixelScale = 2.0 * inverseScreenSize;
if (rejectGaussianByScreenBounds(ndcPos.xy, screenRadii, clipSpacePixelScale)) {
return;
}
vec2 quadCorner = computeGaussianUnitQuadCorner(gl_VertexID);
gaussianCoordinates = quadCorner * sqrt(gaussianEllipseThreshold);
float inverseRadiusX = inversesqrt(covariance2D.x);
vec2 choleskyAxisX = covariance2D.xy * inverseRadiusX;
vec2 choleskyAxisY = vec2(0.0, sqrt(determinant) * inverseRadiusX);
vec2 offsetFromCenter = gaussianCoordinates.x * choleskyAxisX + gaussianCoordinates.y * choleskyAxisY;`;function ci(t,e){return l`
    ${li(t,l.float(e))}

    ${ui}
    vec3 covariance2D = computeGaussianCovariance2D(viewPos.xyz, focalLength, tanFov, gaussianScale, gaussianRotation, view);
    float minimumRadiusOpacity = opacity;
    float opacityScale = regularizeGaussianCovariance(covariance2D);
    opacity *= opacityScale;
    if (opacity < ${l.float(e)}) {
      return;
    }

    ${di(`${l.float(Math.log(e))} - log(opacity)`,"minimumRadiusOpacity")}
    ${xs(t)}
  `}function xs(t){return l`
    vec4 projPos = proj * viewPos;
    float invW = 1.0 / (projPos.w + 1e-7);
    vec3 ndcPos = projPos.xyz * invW;
    ${hi}

    float viewSpacePixelScale = -viewPos.z / focalLength;
    vec3 fragmentViewOffset = vec3(offsetFromCenter * viewSpacePixelScale, 0.0);
    fragmentPositionCameraRelative = cameraRelativePosition + transpose(mat3(view)) * fragmentViewOffset;

    vec2 quadClipPosition = ndcPos.xy + offsetFromCenter * clipSpacePixelScale - inverseScreenSize;
    ${X(t.preciseDepth,l`
        vec3 rayView = reconstructViewRay(quadClipPosition, inverseProjectionMatrix);
        rayGaussianFactor = computeGaussianRayFactor(
          rayView, cameraRelativePosition, gaussianScale, gaussianRotation, mat3(view)
        );
      `)}
    gl_Position = vec4(quadClipPosition, ndcPos.z, 1.0);
  `}function bs(t){let{clippingEnabled:e,hasSlicePlane:i}=t;return l`
    ${X(e,l`
        if (fragmentPositionCameraRelative.x < clipMin.x || fragmentPositionCameraRelative.y < clipMin.y || fragmentPositionCameraRelative.z < clipMin.z ||
          fragmentPositionCameraRelative.x > clipMax.x || fragmentPositionCameraRelative.y > clipMax.y || fragmentPositionCameraRelative.z > clipMax.z) {
          discard;
        }
      `)}
    ${X(i,l`if (rejectBySlice(fragmentPositionCameraRelative)) { discard; }`)}

    float gaussianExponent = evaluateGaussianExponent(gaussianCoordinates);
    if (gaussianExponent > 0.0 || gaussianExponent < gaussianLogAlphaCutoff) {
      discard;
    }
  `}function pi(t){let{fadingEnabled:e}=t,i=new Ve,{fragment:a,vertex:s}=i;return i.include(ri,t),t.fadingEnabled&&i.vertex.include(oi),t.writeNormals&&i.outputs.add("fragNormal","vec4",0),s.main.add(l`
    uint gaussianIndex = fetchOrderedGaussianIndex(uint(gl_InstanceID));
    uvec4 packedGaussian = fetchPackedGaussian(gaussianIndex);

    float opacity = unpackOpacity(packedGaussian);

    ${X(e,l`opacity = applyGaussianSplatFading(opacity, gaussianIndex);`)}

    ${ci(t,xt)}
  `),t.preciseDepth&&a.main.add("gl_FragDepth = gaussianSplatDepth();"),t.writeNormals&&a.main.add("fragNormal = vec4(0.0);"),i}const ws=Object.freeze(Object.defineProperty({__proto__:null,build:pi},Symbol.toStringTag,{value:"Module"}));let Xe=class extends Ee{constructor(){super(...arguments),this.shader=new Oe(ws,()=>Be(()=>Promise.resolve().then(()=>Ms),void 0,import.meta.url))}initializePipeline(e){return ke({colorWrite:e.writeNormals?_t:null,depthTest:{func:515},depthWrite:et})}};Xe=g([me("esri.views.3d.webgl-engine.shaders.GaussianSplatDepthTechnique")],Xe);let fi=class extends _s{constructor(){super(...arguments),this.clipMinCameraRelative=H(),this.clipMaxCameraRelative=H(),this.minSplatRadius=-1}};class mi extends fi{constructor(){super(...arguments),this.focalLength=-1,this.tanFov=ji(),this.origin=H()}}let Pe=class extends gt{constructor(t){super(t),this.consumes={required:[$e.GAUSSIAN_SPLAT_DEPTH]},this.produces=$e.GAUSSIAN_SPLAT_DEPTH,this.layerView=null,this._passParameters=new mi,this._configuration=new Z(t.view.state.isGlobal)}precompile(){this._canRender&&(this._updateConfiguration(),this.techniques.precompile(Xe,this._configuration))}render(){let t=this.bindRenderTarget();if(this.layerView.fadeHelper.updateForFrame(this.view.stage.renderView.renderer.renderContext.time),!this._canRender)return t;this._updateConfiguration(),ii(this._passParameters,this.layerView,this.bindParameters.camera);let e=this.techniques.get(Xe,this._configuration);return this.renderingContext.bindTechnique(e,this.bindParameters,this._passParameters),this.renderingContext.drawArraysInstanced(ft.TRIANGLE_STRIP,0,4,this.layerView.data.visibleGaussians),t}get _canRender(){return yt(this.layerView.data)}_updateConfiguration(){this._configuration.preciseDepth=ds(this.bindParameters),this._configuration.fadingEnabled=this.layerView.fadeHelper.fadingEnabled,this._configuration.clippingEnabled=this.layerView.clippingBox!=null,this._configuration.hasSlicePlane=this.layerView.slicePlaneEnabled&&this.bindParameters.slicePlane!=null,this._configuration.writeNormals=this.bindParameters.output===4}};g([N()],Pe.prototype,"consumes",void 0),g([N()],Pe.prototype,"produces",void 0),g([N({constructOnly:!0})],Pe.prototype,"layerView",void 0),Pe=g([me("esri.views.3d.webgl-engine.lib.GaussianSplatDepthRenderer")],Pe);let bt=class extends vt{};function gi(t){let e=new Ve;e.include(Jt);let{hasEmission:i}=t,a=e.fragment;return i&&a.include(Ia,t),a.uniforms.add(new Ue("colorTexture",s=>s.color),new Ue("splatOutputColor",s=>s.splatColor)),i&&a.uniforms.add(new Ue("emissionTexture",s=>s.emission)),e.outputs.add("fragColor","vec4",0),i&&e.outputs.add("fragEmission","vec4",1),e.fragment.main.add(l`
      vec4 color = texture(colorTexture, uv);
      vec4 splatColor = texture(splatOutputColor, uv);

      fragColor = splatColor + color * (1.0 - splatColor.a);
      ${X(i,l`
          vec4 emission = texture(emissionTexture, uv);
          float srcAlpha = splatColor.a;

          if (srcAlpha == 0.0) {
            fragEmission = emission;
            return;
          }

          vec3 oitFilter = emissionFilter(splatColor.rgb, 1.0 - srcAlpha);
          float opaqueSuppression = smoothstep(0.95, 1.0, srcAlpha);
          vec3 dimming = mix(oitFilter, vec3(0.0), opaqueSuppression);

          fragEmission = vec4(emission.rgb * dimming, emission.a);
        `)}
    `),e}const Ss=Object.freeze(Object.defineProperty({__proto__:null,GaussianSplatCompositionPassParameters:bt,build:gi},Symbol.toStringTag,{value:"Module"}));let Ye=class extends Ee{constructor(){super(...arguments),this.shader=new Oe(Ss,()=>Be(()=>Promise.resolve().then(()=>Gs),void 0,import.meta.url))}initializePipeline(){return ke({colorWrite:_t,depthTest:null,depthWrite:et})}};Ye=g([me("esri.views.3d.webgl-engine.shaders.GaussianSplatCompositionTechnique")],Ye);class _i extends Va{constructor(){super(...arguments),this.hasEmission=!1}}g([oe()],_i.prototype,"hasEmission",void 0);function vi(t){t.code.add(l`vec3 encodeNormalizedDepthToRGB(float normalizedDepth) {
float depth24 = normalizedDepth * 16777215.0;
float high = floor(depth24 / 65536.0);
depth24 -= high * 65536.0;
float mid = floor(depth24 / 256.0);
float low = depth24 - mid * 256.0;
return vec3(high, mid, low) / 255.0;
}`),t.code.add(l`float decodeRGBToNormalizedDepth(vec3 rgb) {
rgb *= 255.0;
float depth = rgb.r * 65536.0 + rgb.g * 256.0 + rgb.b;
depth /= 16777215.0;
return depth;
}`)}class wt extends vt{}function yi(){let t=new Ve;t.include(Jt);let e=t.fragment;return e.uniforms.add(new Ue("splatOutputDepth",i=>i.splatDepth)),e.include(vi),e.main.add(l`vec4 splatDepth = texture(splatOutputDepth, uv);
float depth = decodeRGBToNormalizedDepth(splatDepth.xyz);
if(splatDepth.a < 1.0) {
discard;
}
gl_FragDepth = depth;`),t}const Cs=Object.freeze(Object.defineProperty({__proto__:null,GaussianSplatDepthCompositionPassParameters:wt,build:yi},Symbol.toStringTag,{value:"Module"}));let Ze=class extends Ee{constructor(){super(...arguments),this.shader=new Oe(Cs,()=>Be(()=>Promise.resolve().then(()=>$s),void 0,import.meta.url))}initializePipeline(){return ke({colorWrite:null,depthTest:{func:515},depthWrite:et})}};Ze=g([me("esri.views.3d.webgl-engine.shaders.GaussianSplatDepthCompositionTechnique")],Ze);function xi(t){let{receiveShadows:e,spherical:i}=t,a=e&&t.fragmentShading,s=a&&t.preciseDepth,r=new Ve,{varyings:n,vertex:o,fragment:u,outputs:d}=r;n.add("vColor","vec4"),s&&n.add("shadowReceiverRay","vec3"),r.include(ri,t),t.fadingEnabled&&o.include(oi),o.uniforms.add(new kt("cameraPosition",w=>w.camera.eye));let p=a?u:o;p.uniforms.add(new kt("cameraPosition",w=>w.camera.eye)),p.include(Ha,t),p.include(La,t),ja(p),p.uniforms.add(Wa),a?r.include(Ua,t):e&&(o.include(Na),t.hasShadowHighlights&&o.code.add(l`ivec2 getShadowHighlightCoordinates() {
vec2 screenUV = gl_Position.xy / gl_Position.w * 0.5 + 0.5;
ivec2 screenPixel = ivec2(screenUV / inverseScreenSize);
return clamp(screenPixel, ivec2(0), textureSize(shadowHighlight, 0) - 1);
}`),Xa(o,t.hasShadowHighlights,"getShadowHighlightCoordinates()")),d.add("fragColor","vec4",0),d.add("fragDepthColor","vec4",1);let _=ti(t.alphaCutoff),m=l`float groundLightAlignment = dot(upNormal, mainLightDirection);
float additionalAmbientScale = additionalDirectedAmbientLight(groundLightAlignment);
vec3 additionalLight = mainLightIntensity * additionalAmbientScale * ambientBoostFactor * lightingGlobalFactor;`,h=l`
    vec3 viewDirection = normalize(fragmentPositionCameraRelative - cameraPosition);
    vec3 upNormal = getLocalUp(fragmentPositionCameraRelative, cameraPosition);
    ${m}
    float shadow = ${i?l`lightingGlobalFactor * (1.0 - additionalAmbientScale)`:l`0.0`};
    ${X(e,l`
        ${t.preciseDepth?l`
                float receiverDepth = gaussianSplatRayDepth();
                vec3 receiverPosition = transpose(mat3(view)) * rayView * receiverDepth;
              `:l`
                float receiverDepth = -viewPos.z;
                vec3 receiverPosition = fragmentPositionCameraRelative;
              `}
        vec3 uvzShadow = calculateUVZShadow(receiverPosition, receiverDepth, textureSize(shadowMap, 0));
        shadow = max(shadow, readShadowMaps(uvzShadow));
      `)}
    vColor.rgb = evaluateSceneLighting(upNormal, vColor.rgb, shadow, 0.0, additionalLight, viewDirection, upNormal);
  `,f=l`
    vec3 viewDirection = normalize(fragmentPositionCameraRelative - cameraPosition);
    vec3 upNormal = getLocalUp(fragmentPositionCameraRelative, cameraPosition);
    ${m}
    ${s?l`
            float shadow = max(
              lightingGlobalFactor * (1.0 - additionalAmbientScale),
              readShadowMap(shadowReceiverRay * receiverDepth, receiverDepth)
            );
          `:"float shadow = readShadow(additionalAmbientScale, fragmentPositionCameraRelative);"}
    shadedColor = evaluateSceneLighting(upNormal, vColor.rgb, shadow, 0.0, additionalLight, viewDirection, upNormal);
  `;return o.main.add(`
    uint gaussianIndex = fetchOrderedGaussianIndex(uint(gl_InstanceID));
    uvec4 packedGaussian = fetchPackedGaussian(gaussianIndex);

    // Unpack color first so very transparent splats can discard before fetching the page header.
    vColor = unpackColor(packedGaussian);
    float opacity = vColor.a;

    // Apply per-page fading before the early alpha rejection.
    ${X(t.fadingEnabled,l`opacity = applyGaussianSplatFading(opacity, gaussianIndex);
vColor.a = opacity;`)}

    ${ci(t,_)}
    vColor.a = opacity;
    ${X(s,"shadowReceiverRay = transpose(mat3(view)) * rayView;")}

    // Per-fragment lighting preserves crisp shadow borders; vertex lighting reduces overdraw cost.
    ${X(a,"forwardLinearDepth(-viewPos.z);",h)}
  `),u.include(vi),u.main.add(`
    float gaussianFalloff = exp(gaussianExponent);

    // Cap at 0.99 to avoid blending issues, such as seams between overlapping Gaussians.
    float alpha = min(.99f, vColor.a * gaussianFalloff);

    ${X(s,l`float receiverDepth = gaussianSplatRayDepth();`)}
    vec3 shadedColor = vColor.rgb;
    ${X(a,f)}
    fragColor = vec4(shadedColor * alpha, alpha);

    // We simulate first hit based depth using the shared opacity threshold.
    // This works because we render in front-to-back order,
    // i.e. the first hit that counts completely saturates the alpha channel
    // and further splats do not contribute.
    float depthHit = step(${l.float(xt)}, alpha);
    vec3 encodedDepth = vec3(0.0);
    if (depthHit > 0.0) {
      encodedDepth = encodeNormalizedDepthToRGB(${s?"delinearizeDepth(-receiverDepth)":"gaussianSplatDepth()"});
    }
    fragDepthColor = vec4(encodedDepth, depthHit);
  `),r}const Ts=Object.freeze(Object.defineProperty({__proto__:null,build:xi},Symbol.toStringTag,{value:"Module"}));let Qe=class extends Ee{constructor(){super(...arguments),this.shader=new Oe(Ts,()=>Be(()=>Promise.resolve().then(()=>As),void 0,import.meta.url))}initializePipeline(){return ke({blending:ka,depthTest:{func:515},colorWrite:_t})}};Qe=g([me("esri.views.3d.webgl-engine.shaders.GaussianSplatTechnique")],Qe);let Re=class extends gt{constructor(t){super(t),this.consumes={required:[$e.GAUSSIAN_SPLAT]},this.produces=$e.GAUSSIAN_SPLAT,this._slicePlaneEnabled=!1,this.layerView=null,this._passParameters=new mi,this._compositionPassParameters=new bt,this._depthCompositionPassParameters=new wt,this._compositionConfiguration=new _i,this._clipBox=Je(),this._previousSortRequestCameraDirection=H(),this._cameraSortDirty=!1,this._tileCullingRevision=0,this._sortRequestDirectionEpsilon=.01,this._configuration=new Z(t.view.state.isGlobal),Rt(this._clipBox,je)}async initialize(){this.addHandles([_e(()=>this.view.state.camera,()=>this._onCameraChange()),_e(()=>this.view.state.mode===2,t=>{t&&this._cameraSortDirty&&this._requestCameraSort(this.view.state.camera.ray.direction),this.requestRender(1)})])}precompile(){this._canRender&&(this._updateConfigurations(),this._compositionConfiguration.useFloatBlend=this.bindParameters.useFloatBlend.value,this._compositionConfiguration.hasEmission=this.bindParameters.hasOpaqueEmission,this.techniques.precompile(Qe,this._configuration),this.techniques.precompile(Ye,this._compositionConfiguration),this.techniques.precompile(Ze))}render(){let t=this.input;if(this._updateConfigurations(),this._fadeHelper.updateForFrame(this.view.stage.renderView.renderer.renderContext.time),!this._canRender)return t;let e=t.getAttachment(ze);this._compositionConfiguration.useFloatBlend=this.bindParameters.useFloatBlend.value,this._compositionConfiguration.hasEmission=e!=null;let{fullWidth:i,fullHeight:a}=this.bindParameters.camera;this._prepareParameters();let s=this.renderingContext,r=this.fboCache,n=r.acquire(i,a,"gaussian color output"),o=t.getAttachment(Dt);n.attachDepth(o);let u=this.techniques.get(Qe,this._configuration);this._renderGaussianColorAndDepth(n,u);let d=r.acquire(i,a,this.produces);this._depthCompositionPassParameters.splatDepth=n.getTexture(ze),d.attachDepth(t.getAttachment(Dt)),s.bindFramebuffer(d.fbo);let p=this.techniques.get(Ze);s.bindTechnique(p,this.bindParameters,this._depthCompositionPassParameters),s.screen.draw(),this._compositionPassParameters.color=t.getTexture(),this._compositionPassParameters.splatColor=n.getTexture(),e?(d.acquireColor(ze,8,"emissive"),this._compositionPassParameters.emission=t.getTexture(ze)):this._compositionPassParameters.emission=null,s.bindFramebuffer(d.fbo);let _=this.techniques.get(Ye,this._compositionConfiguration);return s.bindTechnique(_,this.bindParameters,this._compositionPassParameters),s.screen.draw(),n.release(),d}get slicePlaneEnabled(){return this._slicePlaneEnabled}set slicePlaneEnabled(t){this._slicePlaneEnabled!==t&&(this._slicePlaneEnabled=t,this.requestRender(1))}set clippingBox(t){let e=t||je;this._hasSameClipBox(e)||(Rt(this._clipBox,e),this._tileCullingRevision=Vt(this._tileCullingRevision,1),this._data.requestSort(),this.requestRender(1))}get clippingBox(){return this._clippingEnabled?this._clipBox:null}get tileCullingRevision(){return this._tileCullingRevision}get _clippingEnabled(){return!Ft(this._clipBox,je,(t,e)=>t===e)}get _isIdle(){return this.view.state.mode===2}get _data(){return this.layerView.data}get _canRender(){return yt(this._data)}get _fadeHelper(){return this.layerView.fadeHelper}_updateConfigurations(){this._configuration.alphaCutoff=this.view.qualitySettings.gaussianSplat.minimumOpacity,this._configuration.fadingEnabled=this._fadeHelper.fadingEnabled,this._configuration.receiveShadows=this.bindParameters.shadowMap.ready,this._configuration.fragmentShading=this._configuration.receiveShadows&&this.view.stage.renderer.isFeatureEnabled(12),this._configuration.preciseDepth=hs(this.bindParameters),this._configuration.hasShadowHighlights=this._configuration.receiveShadows&&this.bindParameters.hasShadowHighlights,this._configuration.clippingEnabled=this._clippingEnabled,this._configuration.hasSlicePlane=this._slicePlaneEnabled&&this.bindParameters.slicePlane!=null}_onCameraChange(){this._tileCullingRevision=Vt(this._tileCullingRevision,1);let t=this.view.state.camera.ray.direction;this._cameraSortDirty=!0,(this._isIdle||this._shouldRequestSort(t))&&this._requestCameraSort(t)}_shouldRequestSort(t){return Math.abs(t[0]-this._previousSortRequestCameraDirection[0])>this._sortRequestDirectionEpsilon||Math.abs(t[1]-this._previousSortRequestCameraDirection[1])>this._sortRequestDirectionEpsilon||Math.abs(t[2]-this._previousSortRequestCameraDirection[2])>this._sortRequestDirectionEpsilon}_requestCameraSort(t){this._data.requestSort(),Ne(this._previousSortRequestCameraDirection,t),this._cameraSortDirty=!1}_prepareParameters(){ii(this._passParameters,this.layerView,this.bindParameters.camera)}_hasSameClipBox(t){return Ft(this._clipBox,t,(e,i)=>e===i)}_renderGaussianColorAndDepth(t,e){let i=this.renderingContext;t.acquireColor(ze,5,"gaussian depth output"),i.bindFramebuffer(t.fbo),i.setClearColor(0,0,0,0),i.clear(16384),this.renderingContext.bindTechnique(e,this.bindParameters,this._passParameters),this.renderingContext.drawArraysInstanced(ft.TRIANGLE_STRIP,0,4,this._data.visibleGaussians)}};g([N()],Re.prototype,"consumes",void 0),g([N()],Re.prototype,"produces",void 0),g([N({constructOnly:!0})],Re.prototype,"layerView",void 0),Re=g([me("esri.views.3d.webgl-engine.lib.GaussianSplatRenderer")],Re);class St extends fi{constructor(){super(...arguments),this.inverseProjectionMatrix=Wi()}}function bi(t){let e=new Ve,{vertex:i,fragment:a}=e,s=t.output===8;return t.preciseDepth&&(s?e.include(ni):(e.varyings.add("shadowRayDepth","vec2"),i.code.add(l`vec2 gaussianSplatPrepareParallelRayDepth(
vec2 clipPosition,
vec3 viewPosition,
vec3 gaussianScale,
mat3 gaussianRotation,
mat4 inverseProjection,
mat3 viewRotation
) {
vec4 homogeneousOrigin = inverseProjection * vec4(clipPosition, 0.0, 1.0);
mat3 viewToGaussian = gaussianRotation * transpose(viewRotation);
vec3 factorSpaceDirection = (viewToGaussian * vec3(0.0, 0.0, -1.0)) / gaussianScale;
vec3 homogeneousCenterOffset = vec3(viewPosition.xy * homogeneousOrigin.w - homogeneousOrigin.xy, 0.0);
vec3 factorSpaceOffset = (viewToGaussian * homogeneousCenterOffset) / gaussianScale;
float homogeneousPeakOffset = dot(factorSpaceDirection, factorSpaceOffset) / dot(factorSpaceDirection, factorSpaceDirection);
return vec2(-viewPosition.z * homogeneousOrigin.w + homogeneousPeakOffset, homogeneousOrigin.w);
}`)),i.uniforms.add(new Ya("inverseProjectionMatrix",r=>r.inverseProjectionMatrix)),a.uniforms.add(Kt),a.constants.add("depthBias","float",jt),a.main.add(l`
      float rayDepth = ${s?"gaussianSplatRayDepth()":"shadowRayDepth.x / (shadowRayDepth.y == 0.0 ? 1.0 : shadowRayDepth.y)"};
      float linearDepth = (rayDepth - nearFar.x) / (nearFar.y - nearFar.x);
      float slopeBias = 2.0 * max(abs(dFdx(linearDepth)), abs(dFdy(linearDepth)));
      ${X(!s,l`if (shadowRayDepth.y == 0.0) { discard; }`)}
      if (rayDepth < nearFar.x || rayDepth > nearFar.y) {
        discard;
      }
      gl_FragDepth = min(linearDepth + depthBias + slopeBias, 1.0);
    `)),e.include(si,t),i.constants.add("alphaCutoff","float",xt),i.constants.add("depthBias","float",jt),i.code.add(l`float safeClipW(float clipW) {
return abs(clipW) < 1e-7 ? (clipW < 0.0 ? -1e-7 : 1e-7) : clipW;
}`),i.code.add(l`vec3 computeProjectivePixelGradient(
vec3 clipGradient,
vec3 clipWGradient,
float clipValue,
float safeW,
float invWSquared,
float halfScreenSize
) {
return (clipGradient * safeW - clipValue * clipWGradient) * invWSquared * halfScreenSize;
}`),i.code.add(l`float biasDepth(float linearDepth) {
return min(linearDepth + depthBias, 1.0);
}`),i.main.add(`
    uint gaussianIndex = fetchOrderedGaussianIndex(uint(gl_InstanceID));
    uvec4 packedGaussian = fetchPackedGaussian(gaussianIndex);

    float opacity = unpackOpacity(packedGaussian);

    ${li(t,"alphaCutoff")}

    ${ui}

    vec4 projPos = proj * viewPos;
    float safeW = safeClipW(projPos.w);
    float invWSquared = 1.0 / (safeW * safeW);
    vec2 halfScreenSize = 0.5 / inverseScreenSize;
    float maxShadowSplatRadius = max(halfScreenSize.x, halfScreenSize.y);

    // Projection matrix columns are the clip-space derivatives with respect to view-space xyz.
    vec3 clipWGradient = vec3(proj[0][3], proj[1][3], proj[2][3]);
    vec3 pixelXGradient = computeProjectivePixelGradient(
      vec3(proj[0][0], proj[1][0], proj[2][0]),
      clipWGradient,
      projPos.x,
      safeW,
      invWSquared,
      halfScreenSize.x
    );
    vec3 pixelYGradient = computeProjectivePixelGradient(
      vec3(proj[0][1], proj[1][1], proj[2][1]),
      clipWGradient,
      projPos.y,
      safeW,
      invWSquared,
      halfScreenSize.y
    );
    vec3 covariance2D = computeProjectedGaussianCovariance2D(pixelXGradient, pixelYGradient, gaussianScale, gaussianRotation, view);
    float minimumRadiusOpacity = opacity;
    float opacityScale = regularizeGaussianCovariance(covariance2D);
    opacity *= opacityScale;
    if (opacity < alphaCutoff) {
      return;
    }

    ${di("log(alphaCutoff) - log(opacity)","minimumRadiusOpacity")}

    // Avoid invalid/extremely large footprints.
    if (maxRadius < 0.0 || maxRadius > maxShadowSplatRadius) {
      return;
    }

    vec3 ndcPos = projPos.xyz / safeW;
    ${hi}
    float linearDepth = (-viewPos.z - nearFar.x) / (nearFar.y - nearFar.x);
    float biasedDepth = biasDepth(linearDepth);

    vec2 clipPos = ndcPos.xy + offsetFromCenter * clipSpacePixelScale - inverseScreenSize;
    ${X(t.preciseDepth,s?l`vec3 rayView = reconstructViewRay(clipPos, inverseProjectionMatrix);
rayGaussianFactor = computeGaussianRayFactor(
rayView, cameraRelativePosition, gaussianScale, gaussianRotation, mat3(view)
);`:l`shadowRayDepth = gaussianSplatPrepareParallelRayDepth(
clipPos, viewPos.xyz, gaussianScale, gaussianRotation, inverseProjectionMatrix, mat3(view)
);`)}
    gl_Position = vec4(clipPos, biasedDepth * 2.0 - 1.0, 1.0);
  `),e}const Ps=Object.freeze(Object.defineProperty({__proto__:null,GaussianSplatShadowPassParameters:St,build:bi},Symbol.toStringTag,{value:"Module"}));let Ke=class extends Ee{constructor(){super(...arguments),this.shader=new Oe(Ps,()=>Be(()=>Promise.resolve().then(()=>zs),void 0,import.meta.url))}initializePipeline(){return ke({colorWrite:null,depthTest:{func:515},depthWrite:et})}};Ke=g([me("esri.views.3d.webgl-engine.shaders.GaussianSplatShadowTechnique")],Ke);let De=class extends gt{constructor(t){super(t),this.consumes={required:[$e.SHADOWMAP]},this.produces=$e.SHADOWMAP,this.layerView=null,this._passParameters=new St,this._cameraPosition=H(),this._configuration=new Z(t.view.state.isGlobal)}precompile(){this._canRender&&(this._updateConfiguration(),this.techniques.precompile(Ke,this._configuration))}render(){let t=this.bindRenderTarget();return this._canRender&&this._render(),t}queryDepthRange(t){return this.layerView.suspended?null:this._data.queryVisibleTileDepthRange(t,this.layerView.clippingBox)}get _data(){return this.layerView.data}get _clippingEnabled(){return this.layerView.clippingBox!=null}get _canRender(){return!this.layerView.suspended&&yt(this._data)}_render(){this._updateConfiguration();let t=this.techniques.get(Ke,this._configuration);this._prepareShadowParameters(this.bindParameters.camera),this.renderingContext.bindTechnique(t,this.bindParameters,this._passParameters),this.renderingContext.drawArraysInstanced(ft.TRIANGLE_STRIP,0,4,this._data.visibleGaussians)}_updateConfiguration(){this._configuration.preciseDepth=this.bindParameters.output===8,this._configuration.clippingEnabled=this._clippingEnabled,this._configuration.hasSlicePlane=this.layerView.slicePlaneEnabled&&this.bindParameters.slicePlane!=null,this._configuration.output=this.bindParameters.output===8?8:5}_prepareShadowParameters(t){Ui(this._passParameters.inverseProjectionMatrix,t.projectionMatrix),this._updateShadowCameraPosition(t),ai(this._passParameters,this.layerView,t,this._cameraPosition)}_updateShadowCameraPosition(t){let e=t.viewInverseTransposeMatrix;ht(this._cameraPosition,e[3],e[7],e[11])}};g([N()],De.prototype,"consumes",void 0),g([N()],De.prototype,"produces",void 0),g([N({constructOnly:!0})],De.prototype,"layerView",void 0),De=g([me("esri.views.3d.webgl-engine.lib.GaussianSplatShadows")],De);var Fe;const Rs=()=>ua.getLogger("esri.views.3d.layers.GaussianSplatLayerView3D"),Ds=(()=>{let t=new Int16Array(256);t[0]=-255;for(let e=1;e<t.length;e++)t[e]=Math.round(16*Math.log(e/255));return t})();let fe=class extends fa(qa){static{Fe=this}static{this.createRenderableBatchSize=64}static{this.uploadBatchPageCount=16}constructor(t){super(t),this.type="gaussian-splat-3d",this.ignoresMemoryFactor=!1,this._tileHandles=new Map,this._pageBuffer=new Uint32Array(Bt*Fe.uploadBatchPageCount),this._tmpTilesWithChangedVisibility=[],this._renderablesBeingCreated=new Set,this._currentLyr3dVisibilityChange=0,this._tileFadeInsAwaitingInitialSort=new Set,this._pendingTileFadeOuts=new Map,this._pendingFadeDuration=ie(0),this._createRenderableAbortController=new AbortController,this.skipHeightModelInfoValidation=!0,this._initializationController=null,this._wasmLayerId=-1,this._metersPerVCSUnit=1,this._usedTileMemory=0,this._cacheTileMemory=0,this._useEsriCrs=!1,this.fullExtentInLocalViewSpatialReference=null,this._suspendedHandle=null,this._conversionBuffer=new ArrayBuffer(4),this._u32View=new Uint32Array(this._conversionBuffer),this._f32View=new Float32Array(this._conversionBuffer);let e=t.view.resourceController;this._memCache=e.memoryController.newCache(`GaussianSplat-${this.uid}`,i=>this._deleteTile(i)),this._frameTask=e.scheduler.registerTask(Nt.GAUSSIAN_SPLAT_TEXTURE_ATLAS)}get _clippingBox(){if(!this.view?.clippingArea)return null;let t=Je();return pa(this.view.clippingArea,t,this.view.renderSpatialReference)?t:null}get clippingBox(){return this._renderer?.clippingBox??null}initialize(){let{view:t}=this;this.addHandles([_e(()=>t.qualitySettings.fadeDuration,e=>{this.data&&(this.fadeHelper.onFadeDurationChanged(e),this.updateFadingTexture())})]),this.addResolvingPromise(this._initializeAsync(t))}async _initializeAsync(t){this._initializationController=new AbortController;let{signal:e}=this._initializationController;if(await Ni(()=>t?.defaultsFromMap.heightModelInfoReady,e),Mt(e),!this._canProjectWithoutEngine())throw Xi("layer",this.layer.spatialReference.wkid,t.renderSpatialReference?.wkid);this._wasmLayerId=await _a(this,e),Mt(e),this._renderer=new Re({view:t,layerView:this}),this.data=new ns(this._renderer,(a,s)=>this._onSortComplete(a,s),()=>this._freeInvisibleTiles()),this._shadows=new De({view:t,layerView:this}),this.fadeHelper=new os(this),this._prepassDepthRenderer=new Pe({view:t,layerView:this});let i=new ls(this);this._intersectionHandler=i,t.sceneIntersectionHelper.addIntersectionHandler(i),this._elevationProvider=new xa({view:t,layerElevationSource:this,intersectionHandler:i}),t.elevationProvider.register(2,this._elevationProvider),this.addHandles([_e(()=>this.layer.elevationInfo,a=>this._elevationInfoChanged(a)),_e(()=>this.slicePlaneEnabled,a=>this._slicePlaneEnabledChanged(a),qe)]),this._suspendedHandle=_e(()=>this.suspended,a=>this._wasm?.setEnabled(this,!a),qe),this.addHandles([_e(()=>this._clippingBox,a=>{this._renderer&&(this._renderer.clippingBox=a)},qe),_e(()=>this.maximumGaussianCount,a=>this._wasm?.setMaximumGaussianSplatCount(Math.min(a,this.data.textureAtlas.maximumSupportedVisibleGaussians)),qe)]),this._initializationController=null}get wasmLayerId(){return this._wasmLayerId}get metersPerVCSUnit(){return this._metersPerVCSUnit}get tileHandles(){return this._tileHandles}updateFadingTexture(){this.data.fadingTexture.updateTexture(this.data.textureAtlas.pageAllocator.pageCount)}get _wasm(){return va(this.view)}get usedMemory(){return this._usedTileMemory+(this.data?.usedMemory??0)}get cachedMemory(){return this._cacheTileMemory}get unloadedMemory(){return 0}get useEsriCrs(){return this._useEsriCrs}get elevationProvider(){return this._elevationProvider}get elevationOffset(){return Gt(this.layer.elevationInfo)}get elevationRange(){let t=this.fullExtent;return t?.zmin&&t?.zmax?new ct(t.zmin,t.zmax):null}getElevationRange(t){return this._intersectionHandler.getElevationRange(t)}get fullExtent(){return this.layer.fullExtent}get visibleAtCurrentScale(){return Yi(this.layer.effectiveScaleRange,this.view.scale)}isUpdating(){let t=this._wasm;return this._wasmLayerId<0||t==null?!1:t.isUpdating(this._wasmLayerId)||this.data.updating||this.fadeHelper.updating}updatingFlagChanged(){this.notifyChange("updating")}async createRenderable(t){if(this.destroyed||this.destroying)throw Error("IntegratedMesh3DTilesLayerView3D: createRenderable called after destroy");let{entity3d:e}=t;if(!da(e))throw Error("entity3D not valid");let i=e.desc.geometry.prims[e.validPrimitiveIndices[0]].atrbs[0],a=e.assets[i.assetId];if(!a)throw Error("entity3D not valid");let s=a.count;if(s===0)return Rs().warnOnce("encountered tile with zero Gaussians"),()=>({memUsageBytes:0,numGaussians:0});let r=null;if(a.dataType==="U32"&&Zi(a.data))r=a.data;else throw Error("unexpected GaussianSplat Entity3D asset.data format");let n=this.extractHeader(r),o=2.048,u=n.tileOrigin.x*o,d=n.tileOrigin.y*o,p=n.tileOrigin.z*o,_=e.desc,m=_.obb.quaternion,h=new ba(_.obb.center,_.obb.halfSize,Qi(...m)),f=this.view.state.isGlobal,w=f?Ki(this.view.spatialReference).radius:0,R={handle:t.handle,bufferView:r,totalGaussians:s,packedHeader:n.packedHeader,tileOrigin:{x:u,y:d,z:p},invPosScale:n.invPosScale,obb:h,origin:{x:h.centerX,y:h.centerY,z:h.centerZ},isGlobal:f,ellipsoidRadius:w};this._renderablesBeingCreated.add(t.handle);let b;try{b=await this._frameTask.scheduleGenerator(S=>this._createRenderableTask(R,S),this._createRenderableAbortController.signal)}catch(S){throw this._renderablesBeingCreated.delete(t.handle),S}return this._renderablesBeingCreated.delete(t.handle),()=>b}*_createRenderableTask(t,e){let{handle:i,bufferView:a,totalGaussians:s,packedHeader:r,tileOrigin:n,invPosScale:o,obb:u,origin:d,isGlobal:p,ellipsoidRadius:_}=t,m=n.x,h=n.y,f=n.z,w=d.x,R=d.y,b=d.z,S=new Float32Array(s*3),F=new Uint32Array(s),E=new Uint32Array(s),T=[],M=Math.ceil(s/xe),D=1/0,O=-1/0,L=1/0,W=-1/0,G=0,x=-1,v=0,$=0;for(let C=0;C<s;C++){let I=C*Ge,B=a[I],V=a[I+1],A=a[I+2],q=a[I+3],le=V&16383,ve=V>>>14&16383,ge=V>>>28&15|(A&1023)<<4,ae=q>>>24,K=Ds[ae],se=(A>>>10&255)+K,U=(A>>>18&255)+K,J=(A>>>26&63|(q&3)<<6)+K,ee=se>0?se:0,pe=U>0?U:0,re=J>0?J:0,Y=ee|pe<<8|re<<16,ue=Math.max(ee,pe,re),ne=le*o+m,te=ve*o+h,de=ge*o+f;if(S[G]=ne-w,S[G+1]=te-R,S[G+2]=de-b,p){let he=ne*ne+te*te+de*de;L=Math.min(L,he),W=Math.max(W,he)}else D=Math.min(D,de),O=Math.max(O,de);F[C]=B,E[C]=Y,ue>x&&(x=ue),ae>v&&(v=ae),G+=3,$++,$===Fe.createRenderableBatchSize&&($=0,e.madeProgress()&&(e=yield))}$>0&&e.madeProgress()&&(e=yield),p&&(D=Math.sqrt(L)-_,O=Math.sqrt(W)-_);let j=this._extractGaussianSplatMbsRadiusSquared(x),{fullExtent:c}=this.layer;c?.hasZ&&c.zmax&&c.zmin&&(D=Math.max(D,c.zmin),O=Math.min(O,c.zmax));let y=new ct(D,O),k=this.data.textureAtlas,z=this.data.headerTexture;try{for(let C=0;C<M;C+=Fe.uploadBatchPageCount){let I=Math.min(M,C+Fe.uploadBatchPageCount);for(let B=C;B<I;B++){let V=k.allocatePage();if(V===null&&(this._freeInvisibleTiles(),V=k.allocatePage()),V===null)throw Error("ran out of gaussian splat memory");T.push(V)}for(let B=C;B<I;){let V=T[B],A=B+1;for(;A<I&&T[A]===T[A-1]+1;)A++;let q=A-B,le=s-B*xe,ve=Math.min(le,q*xe),ge=B*Bt,ae=ve*Ge;this._pageBuffer.set(a.subarray(ge,ge+ae));let K=V*xe,se=K%Q,U=Math.floor(K/Q);k.update(se,U,this._pageBuffer,q),z.update(V,r,q),B=A}e.madeProgress()&&(e=yield)}}catch(C){throw k.freePages(T),C}let P=new us(i,u,T,S,F,E,s,j,v/255,y);return this._tileHandles.set(i,P),this._cacheTileMemory+=P.usedMemory,this._memCache.put(`${P.handle}`,P),{memUsageBytes:P.usedMemory,numGaussians:s}}_extractGaussianSplatMbsRadiusSquared(t){return Math.exp(t/8-20)*9}freeRenderable(t){this._tileFadeInsAwaitingInitialSort.delete(t),this._pendingTileFadeOuts.delete(t);let e=this.data?.textureAtlas,i=!1,a=this._tileHandles.get(t);if(a){let s=!1;for(let r of this._pendingTileFadeOuts.values())r.incomingTileHandles.has(t)&&(r.visibilityChange=this._currentLyr3dVisibilityChange+1,s=!0);s&&(this._currentLyr3dVisibilityChange++,i=!0),a.lifecycleState===0?this._cacheTileMemory-=a.usedMemory:(i=!0,this.fadeHelper.onTileDiscarded(a),this._usedTileMemory-=a.usedMemory,this._intersectionHandler.removeTile(a)),e&&a.pageIds.forEach(r=>e.freePage(r)),this.freeObject(a),this._tileHandles.delete(t)}i&&this.updateGaussians()}freeObject(t){this._memCache.pop(`${t.handle}`)}notifyTileObbsChanged(t){this._elevationProvider&&this._elevationProvider.notifyObjectsChangedFunctional(t.length,e=>{for(let{obb:i}of t)if(!e(i))break})}setRenderableVisibility(t,e,i){let a=this.fadeHelper.updateFadeDuration(),s=new Fs(this._currentLyr3dVisibilityChange+1),r=new Set,n=!1;for(let o=0;o<i;o++){let u=this._tileHandles.get(t[o]);if(!u)continue;let d=e[o]?this._prepareTileFadeIn(u,a):this._prepareTileFadeOut(u,s);e[o]&&s.incomingTileHandles.add(u.handle),d&&r.add(u.handle),n||=d}if(n){if(this._currentLyr3dVisibilityChange++,this._pendingFadeDuration=a,this._updatePendingTileHandoffs(r,s),s.incomingTileHandles.size===0)for(let o of this._tileFadeInsAwaitingInitialSort)s.incomingTileHandles.add(o);this.updateGaussians()}}_updatePendingTileHandoffs(t,e){for(let i of new Set(this._pendingTileFadeOuts.values())){if(i===e)continue;let a=!1;for(let s of t)i.incomingTileHandles.has(s)&&(a=!0,e.incomingTileHandles.size>0&&i.incomingTileHandles.delete(s));if(a){i.visibilityChange=e.visibilityChange;for(let s of e.incomingTileHandles)i.incomingTileHandles.add(s)}}}_prepareTileFadeIn(t,e){let i=this._pendingTileFadeOuts.delete(t.handle);return t.lifecycleState===2?(this.fadeHelper.fadeTile(t,0,e),!1):this._tileFadeInsAwaitingInitialSort.has(t.handle)?i:(t.lifecycleState===0&&this._popTileFromCache(t),t.lifecycleState=1,this._tileFadeInsAwaitingInitialSort.add(t.handle),!0)}_prepareTileFadeOut(t,e){let i=this._tileFadeInsAwaitingInitialSort.delete(t.handle);return i&&t.lifecycleState===1&&(this.moveTileToCache(t),t.lifecycleState=0),t.lifecycleState===2?this._pendingTileFadeOuts.has(t.handle)?i:(this._pendingTileFadeOuts.set(t.handle,e),!0):i}_onSortComplete(t,e){let i=this._tmpTilesWithChangedVisibility;i.length=0,this._triggerFadeIns(t,i);let a=this._triggerFadeOuts(e,i);i.length>0&&this.notifyTileObbsChanged(i),a&&this.updateGaussians()}_triggerFadeIns(t,e){for(let i of t)this._tileHandles.get(i.handle)===i&&this._tileFadeInsAwaitingInitialSort.delete(i.handle)&&(i.lifecycleState=2,e.push(i),this.fadeHelper.fadeTile(i,0,this._pendingFadeDuration))}_triggerFadeOuts(t,e){let i=!1;for(let n of this._pendingTileFadeOuts.values())if(t>=n.visibilityChange){i=!0;break}if(!i)return!1;let a=this._pendingFadeDuration,s=this._pendingFadeDuration;for(let n of this._tileHandles.values()){let{fadeDirection:o,fadeDuration:u,fadeProgress:d}=n;if(o!==0||u==null||d==null)continue;let p=u*(1-d);a=ie(Math.max(a,p)),s=ie(Math.max(s,u))}let r=!1;for(let[n,o]of this._pendingTileFadeOuts){if(t<o.visibilityChange)continue;this._pendingTileFadeOuts.delete(n);let u=this._tileHandles.get(n);if(u){let d=u.lifecycleState===2,p=u.opacityModifier===1?a:s;this.fadeHelper.fadeTile(u,1,p),d&&u.lifecycleState===0&&(e.push(u),r=!0)}}return r}_popTileFromCache(t){this._usedTileMemory+=t.usedMemory,this._cacheTileMemory-=t.usedMemory,this._intersectionHandler.addTile(t),this._memCache.pop(At(t.handle))}moveTileToCache(t){this._usedTileMemory-=t.usedMemory,this._cacheTileMemory+=t.usedMemory,this._intersectionHandler.removeTile(t),this._memCache.put(At(t.handle),t)}destroy(){this._initializationController=Xt(this._initializationController),this._createRenderableAbortController.abort(),ya(this),this._suspendedHandle&&=Ji(this._suspendedHandle),this._intersectionHandler&&=(this.view.sceneIntersectionHelper.removeIntersectionHandler(this._intersectionHandler),null),this._elevationProvider&&this.view.elevationProvider&&(this._elevationProvider.notifyObjectsChangedFunctional(this._tileHandles.size,t=>{for(let{obb:e}of this._tileHandles.values())if(!t(e))break}),this.view.elevationProvider.unregister(this._elevationProvider),this._elevationProvider=null),this._frameTask.remove(),this._shadows=He(this._shadows),this._prepassDepthRenderer=He(this._prepassDepthRenderer),this._renderer=He(this._renderer),this._memCache.destroy(),this.data=He(this.data)}_canProjectWithoutEngine(){if(this.view.state.viewingMode===1||ea(this.view.renderSpatialReference)||ta(this.view.renderSpatialReference))return!0;if(this.layer.esriCrsSpatialReference&&ia(this.layer.esriCrsSpatialReference,this.view.renderSpatialReference)){if(this.layer.esriCrsSpatialReference.vcsWkid===115700)return!1;let t=ha(this.layer.esriCrsSpatialReference);if(!t){let i=this.layer.esriCrsSpatialReference,a=aa(i),s="meters";!a&&i.wkid&&i.wkid!==-1&&(s=sa($t.units[$t[i.wkid]])),s&&(t=new ra({heightModel:"gravity-related-height",heightUnit:s}))}let e=this.view.heightModelInfo;return this._useEsriCrs=na(t,e,!1)===0,this._useEsriCrs&&(t&&(this._metersPerVCSUnit=oa(1,t.heightUnit,"meters")),this.fullExtentInLocalViewSpatialReference=this.layer.esriCrsFullExtent),this._useEsriCrs}return!1}_elevationInfoChanged(t){if(!t?.offset)this._wasm?.setLayerOffset(this,0);else if(!this._useEsriCrs)this._wasm?.setLayerOffset(this,Gt(t));else{let e=la(t?.unit)/this._metersPerVCSUnit,i=t?.offset??0;this._wasm?.setLayerOffset(this,i*e)}}_slicePlaneEnabledChanged(t){this._renderer&&(this._renderer.slicePlaneEnabled=t),this._intersectionHandler&&(this._intersectionHandler.slicePlaneEnabled=t)}updateGaussians(){let t=[];for(let e of this._tileHandles.values())e.lifecycleState!==0&&t.push(e);this.data.updateGaussianVisibility(t,this._currentLyr3dVisibilityChange),this.notifyChange("updating")}get maximumGaussianCount(){return this.view.qualitySettings.gaussianSplat.maximumNumberOfGaussians*this.view.quality}set maximumGaussianCount(t){this._set("maximumGaussianCount",t)}_freeInvisibleTiles(){for(let t of this._tileHandles.values())t.lifecycleState===0&&!this._renderablesBeingCreated.has(t.handle)&&this._deleteTile(t)}extractHeader(t){let e=t.length-4,i=this.reinterpretU32AsFloat(t[e]),a=this.reinterpretU32AsFloat(t[e+1]),s=this.reinterpretU32AsFloat(t[e+2]),r=1/(1<<(t[e+3]&255));return{packedHeader:t.subarray(e,e+4),tileOrigin:{x:i,y:a,z:s},invPosScale:r}}_deleteTile(t){this._renderablesBeingCreated.has(t.handle)||this._wasm?.onRenderableEvicted(this,t.handle,t.usedMemory),this.freeRenderable(t.handle)}reinterpretU32AsFloat(t){return this._u32View[0]=t,this._f32View[0]}get performanceInfo(){let t=0,e=0;this._tileHandles.forEach(o=>{o.lifecycleState===0?e++:t++});let i=this.data?.textureAtlasMemory??0,a=this.data?.headerTextureMemory??0,s=this.data?.orderTextureMemory??0,r=this.data?.fadingTextureMemory??0,n=this.data?.sortBufferMemory??0;return new Qa(this.usedMemory,t,this._usedTileMemory,e,this._cacheTileMemory,i,a,s,r,n)}get test(){}};g([N()],fe.prototype,"layer",void 0),g([N({readOnly:!0})],fe.prototype,"_clippingBox",null),g([N()],fe.prototype,"elevationOffset",null),g([N({readOnly:!0})],fe.prototype,"visibleAtCurrentScale",null),g([N()],fe.prototype,"fullExtentInLocalViewSpatialReference",void 0),g([N()],fe.prototype,"maximumGaussianCount",null),fe=Fe=g([me("esri.views.3d.layers.GaussianSplatLayerView3D")],fe);class Fs{constructor(e){this.visibilityChange=e,this.incomingTileHandles=new Set}}const Qn=fe,Ms=Object.freeze(Object.defineProperty({__proto__:null,build:pi},Symbol.toStringTag,{value:"Module"})),Gs=Object.freeze(Object.defineProperty({__proto__:null,GaussianSplatCompositionPassParameters:bt,build:gi},Symbol.toStringTag,{value:"Module"})),$s=Object.freeze(Object.defineProperty({__proto__:null,GaussianSplatDepthCompositionPassParameters:wt,build:yi},Symbol.toStringTag,{value:"Module"})),As=Object.freeze(Object.defineProperty({__proto__:null,build:xi},Symbol.toStringTag,{value:"Module"})),zs=Object.freeze(Object.defineProperty({__proto__:null,GaussianSplatShadowPassParameters:St,build:bi},Symbol.toStringTag,{value:"Module"}));export{Qn as default};
