import{Y as e,dt as t,ut as n}from"./map-jr-gl-map-B54UGYAw.js";var r=4096/8192,i=`const float PI = 3.141592653589793;
uniform mat4 u_projection_matrix;
float projectLineThickness(float tileY) { return 1.0; }
float projectCircleRadius(float tileY) { return 1.0; }
vec4 projectTileWithElevation(vec2 p, float elevation) { return u_projection_matrix * vec4(p, elevation, 1.0); }
vec4 projectTileFor3D(vec2 p, float elevation) { return projectTileWithElevation(p, elevation); }
vec4 projectTile(vec2 p) { return projectTileWithElevation(p, 0.0); }
vec4 projectTile(vec2 p, vec2 rawPos) { return projectTileWithElevation(p, 0.0); }
`,a=`const float PI = 3.141592653589793;
uniform mat4 u_projection_matrix;
#define GLOBE_RADIUS 6371008.8
uniform highp vec4 u_projection_tile_mercator_coords;
uniform highp vec4 u_projection_clipping_plane;
uniform highp float u_projection_transition;
uniform mat4 u_projection_fallback_matrix;
float circumferenceRatioAtTileY(float tileY) { float e = exp(PI - (u_projection_tile_mercator_coords.y + u_projection_tile_mercator_coords.w * tileY) * 2.0 * PI); return 2.0 * e / (e * e + 1.0); }
float projectLineThickness(float tileY) { return mix(1.0, 1.0 / circumferenceRatioAtTileY(tileY), min(u_projection_transition, 1.0)); }
vec3 projectToSphere(vec2 p, vec2 rawPos) {
  vec2 m = u_projection_tile_mercator_coords.xy + u_projection_tile_mercator_coords.zw * p;
  float a = m.x * 2.0 * PI + PI, e = exp(PI - m.y * 2.0 * PI), c = 2.0 * e / (e * e + 1.0);
  if (rawPos.y < -32767.5) return vec3(0.0, 1.0, 0.0);
  if (rawPos.y > 32766.5) return vec3(0.0, -1.0, 0.0);
  return vec3(sin(a) * c, (e * e - 1.0) / (e * e + 1.0), cos(a) * c);
}
vec3 projectToSphere(vec2 p) { return projectToSphere(p, vec2(0.0)); }
float globeComputeClippingZ(vec3 s) { return 1.0 - (dot(s, u_projection_clipping_plane.xyz) + u_projection_clipping_plane.w); }
vec4 interpolateProjection(vec2 p, vec3 s, float elevation) {
  vec3 e = s * (1.0 + elevation / GLOBE_RADIUS);
  vec4 g = u_projection_matrix * vec4(e, 1.0);
  g.z = globeComputeClippingZ(e) * g.w;
  if (u_projection_transition > 0.999) return g;
  vec4 f = u_projection_fallback_matrix * vec4(p, elevation, 1.0), r = g;
  r.z = g.z * clamp((u_projection_transition - 0.2) / 0.8, 0.0, 1.0);
  r.xyw = mix(f.xyw, g.xyw, u_projection_transition);
  return r;
}
vec4 interpolateProjectionFor3D(vec2 p, vec3 s, float elevation) {
  vec4 g = u_projection_matrix * vec4(s * (1.0 + elevation / GLOBE_RADIUS), 1.0);
  if (u_projection_transition > 0.999) return g;
  return mix(u_projection_fallback_matrix * vec4(p, elevation, 1.0), g, u_projection_transition);
}
vec4 projectTile(vec2 p) { return interpolateProjection(p, projectToSphere(p), 0.0); }
vec4 projectTile(vec2 p, vec2 rawPos) { return interpolateProjection(p, projectToSphere(p, rawPos), 0.0); }
vec4 projectTileWithElevation(vec2 p, float elevation) { return interpolateProjection(p, projectToSphere(p), elevation); }
vec4 projectTileFor3D(vec2 p, float elevation) { return interpolateProjectionFor3D(p, projectToSphere(p, p), elevation); }
`;function o(e,t){let n=new Float64Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=e[a*4+i]*t[r*4+a];return n}var s=(e,t,n)=>[e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1],c=(e,t)=>({mainMatrix:e,fallbackMatrix:e,tileMercatorCoords:t,clippingPlane:[0,0,0,0],projectionTransition:0,clipAntimeridian:!1});function l(l,u){let d=Math.max(0,Math.floor(l.zoom)),f=2**d,p=l._e,m=e*Math.cos(l.lat*Math.PI/180),h=Math.min(f-1,Math.floor(n(l.lng)*f)),g=Math.min(f-1,Math.floor(t(l.lat)*f)),_=f*4096,v=l._aW({z:d,x:h,y:g,w:0,key:``}),y=o(v,[_,0,0,0,0,_,0,0,0,0,m,0,-h*4096,-g*4096,0,1]),b=v[10]/v[11],x=v[14]-b*v[15],S=-x/(1+b),C=x/(1-b),w=1/Math.tan(l.fov/2),T=(e,t)=>Float64Array.from([w*l.height/l.width,0,0,0,0,w,0,0,(l.width-2*l.cx)/l.width,(2*l.cy-l.height)/l.height,t===1/0?-1:(t+e)/(e-t),-1,0,0,t===1/0?-2*e:2*t*e/(e-t),0]),E=(e,t)=>Float32Array.from(o(l._aW({z:e.z,x:e.x,y:e.y,w:t??0,key:``}),s(r,r,1))),D=e=>{let t=2**e.z;return[e.x/t,e.y/t,1/t/8192,1/t/8192]};if(u>0&&l.globe){let e=l.globe.frame(l),t=Float64Array.from(e.m),n=5e-4*e.m[15],r=n/2,i=1/0;for(let e=0;e<4;e++)t[e*4+2]=t[e*4+3]-(e===3?n:0);let o=Float32Array.from(t),s=[...e.horizon],c=(e,t,n,r)=>({mainMatrix:o,fallbackMatrix:e,tileMercatorCoords:t,clippingPlane:s,projectionTransition:n,clipAntimeridian:r});return{nearZ:r,farZ:i,fov:l.fov,modelViewProjectionMatrix:t,projectionMatrix:T(r,i),shaderData:{variantName:`globe`,vertexShaderPrelude:a,define:`#define GLOBE`},defaultProjectionData:c(y,[0,0,1,1],u,!0),getProjectionData:({tileID:{canonical:e,wrap:t},applyGlobeMatrix:n})=>c(E(e,t),D(e),n?u:0,e.z===0)}}return{nearZ:S,farZ:C,fov:l.fov,modelViewProjectionMatrix:o(y,s(1/p,1/p,1/m)),projectionMatrix:T(S,C),shaderData:{variantName:`mercator`,vertexShaderPrelude:i,define:`#define PROJECTION_MERCATOR`},defaultProjectionData:c(y,[0,0,1,1]),getProjectionData:({tileID:{canonical:e,wrap:t}})=>c(E(e,t),D(e))}}function u(e,t){e.bindFramebuffer(36160,null),e.viewport(0,0,e.canvas.width,e.canvas.height),e.bindVertexArray(null),e.useProgram(null);for(let t of[2929,2960,2884,3089,32823,32926,32928,35977])e.disable(t);e.enable(3042),e.blendEquation(32774),e.blendFunc(1,771),e.colorMask(!0,!0,!0,!0),e.depthMask(!0),e.depthFunc(515),e.depthRange(0,1),e.stencilMask(255),e.frontFace(2305),e.cullFace(1029),e.clearDepth(1),e.clearStencil(0);for(let t=0;t<4;t++)e.bindSampler(t,null);e.activeTexture(33984),e.bindBuffer(35052,null),e.bindBuffer(35051,null),e.pixelStorei(3317,t),e.pixelStorei(3333,4),e.pixelStorei(37440,!1),e.pixelStorei(37441,!1),e.pixelStorei(37443,37444);for(let t of[3314,32878,3315,3316,32877,3330,3331,3332])e.pixelStorei(t,0)}function d(e,t){let n,r=!1,i=new globalThis.Map,a,o,s=!1,c=t=>e.fire(`error`,{error:t}),d=()=>{if(!n)return;let t=new globalThis.Map;if(!r)for(let n of e.getLayersOrder()){let r=e.getLayer(n)?.implementation;r&&t.set(n,r)}for(let[r,a]of i)if(t.get(r)!==a)try{a.onRemove?.(e,n)}catch(e){c(e)}let a=i;i=t;for(let[r,i]of t)if(a.get(r)!==i)try{i.onAdd?.(e,n)}catch(e){c(e)}},f=(e,t,r,d)=>{let f=i.get(e),p=!!t.terrain&&!!f?.renderToTerrainTile;if(f&&n&&(!r||p)){if(r){let e=n.getParameter(36006);try{u(n,4),n.bindFramebuffer(36160,e),n.viewport(0,0,d,d),f.renderToTerrainTile(n,{tileID:{canonical:{x:r.x,y:r.y,z:r.z},wrap:r.w},width:d,height:d})}catch(e){c(e)}finally{u(n,1),n.bindFramebuffer(36160,e),n.viewport(0,0,d,d)}}else{t!==a&&(a=t,o=l(t.tr,t.globe?.t??0),s=!1);try{if(u(n,4),f.prerender&&(f.prerender(n,o),u(n,4)),p)return;if(f.renderingMode===`3d`){n.enable(2929);let r=t.layers.slice(0,t.layers.findIndex(t=>t.id===e));s||t.terrain||r.some(e=>e.type===`fill-extrusion`&&e.visible&&t.tr.zoom>=e.minzoom&&t.tr.zoom<e.maxzoom)||n.clear(256),s=!0}f.render(n,o)}catch(e){c(e)}finally{u(n,1)}}}};f.revision=()=>{let e=``;for(let[t,n]of i)n.renderToTerrainTile&&(e+=`|${t}:${n.terrainTileRevision??0}`);return e};let p=r=>t(f).then(t=>{if(n=t,r)for(let n of i.values())try{n.onAdd?.(e,t)}catch(e){c(e)}d()},()=>{});return e.on(`styledataloading`,d),e.on(`remove`,()=>{r=!0,d()}),e.on(`webglcontextrestored`,p),p(),{forget(){i=new globalThis.Map}}}function f(e,t,n){let r,i=new WeakMap,a=t=>e.fire(`error`,{error:t}),o=e=>{for(let[n,r]of t)if(typeof r.data.renderWithWebGL==`function`)try{e(r,n)}catch(e){a(e)}},s=()=>n().then(t=>{r=t,e.triggerRepaint()},()=>{});return e.on(`webglcontextlost`,()=>{r=void 0,o(e=>e.onRemove?.())}),e.on(`webglcontextrestored`,()=>{o((t,n)=>t.onAdd?.(e,n)),s()}),s(),e=>o((t,n)=>{let a=r?.(n),o=e.includes(n)&&t.render?.();if(!a)return;let[s,c,l,d,f,p,m]=a,h=i.get(m);if(o||h?.[0]!==c||h[1]!==l||h[2]!==d){i.set(m,[c,l,d]);try{u(s,4),t.data.renderWithWebGL({gl:s,texture:c,x:l,y:d,width:f,height:p})}finally{u(s,1)}}})}export{d as customLayers,f as webglImages};
//# sourceMappingURL=map-jr-gl-custom-layers-1AiGtOwJ.js.map