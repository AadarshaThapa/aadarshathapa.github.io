"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[174],{1174:(e,t,r)=>{r.r(t),r.d(t,{attach:()=>h});var i=r(5911);let o=`
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;class a{constructor(e){this.gl=e,this.resources=new Set,e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.clearColor(0,0,0,0)}own(e){return this.resources.add(e),()=>{this.resources.delete(e)&&e()}}clear(){this.gl.bindFramebuffer(this.gl.FRAMEBUFFER,null),this.gl.clear(this.gl.COLOR_BUFFER_BIT)}dispose(){for(let e of(this.gl.useProgram(null),this.clear(),this.resources))e();this.resources.clear()}program(e,t=o){let{gl:r}=this,i=r.createProgram();this.own(()=>r.deleteProgram(i));let a=(e,t)=>{let o=r.createShader(e);if(!o)throw Error("WebGL shader unavailable");r.shaderSource(o,"#version 300 es\nprecision highp float;\n"+t),r.compileShader(o),r.attachShader(i,o),r.deleteShader(o)};if(a(r.VERTEX_SHADER,t),a(r.FRAGMENT_SHADER,e),r.linkProgram(i),!r.getProgramParameter(i,r.LINK_STATUS))throw Error(r.getProgramInfoLog(i)??"Could not link effect");let n=new Map,l=e=>{let t=n.get(e)??r.getUniformLocation(i,e);return t&&n.set(e,t),t};return{use:()=>r.useProgram(i),uniform:l,sample(e,t,i=0){r.activeTexture(r.TEXTURE0+i),r.bindTexture(r.TEXTURE_2D,t),r.uniform1i(l(e),i)},draw(e){r.bindFramebuffer(r.FRAMEBUFFER,e?.framebuffer??null),r.viewport(0,0,e?.width??r.drawingBufferWidth,e?.height??r.drawingBufferHeight),r.drawArrays(r.TRIANGLES,0,3)}}}texture(){let{gl:e}=this,t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),t}target(e,t,r){let{gl:i}=this,o=this.texture(),a=i.createFramebuffer(),n=this.own(()=>{i.deleteFramebuffer(a),i.deleteTexture(o)});if(i.texStorage2D(i.TEXTURE_2D,1,1===r?i.R16F:i.RG16F,e,t),i.bindFramebuffer(i.FRAMEBUFFER,a),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,o,0),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw Error("Floating point framebuffer unavailable");return i.clear(i.COLOR_BUFFER_BIT),{texture:o,framebuffer:a,width:e,height:t,dispose:n}}pair(e,t,r){let i=this.target(e,t,r),o=this.target(e,t,r);return{get texture(){return i.texture},get destination(){return o},swap(){[i,o]=[o,i]},dispose(){i.dispose(),o.dispose()}}}}let n=`
in vec2 uv;
out vec2 result;
uniform sampler2D flow;
uniform vec2 size;
uniform float dt;
uniform vec4 stroke;
uniform vec2 impulse;
uniform float radius;

// Project a fragment onto the entire pointer segment, including fast swipes.
vec2 relative(vec2 p) {
  vec2 delta = stroke.zw - stroke.xy;
  float t = clamp(dot(p - stroke.xy, delta) / max(0.001, dot(delta, delta)), 0., 1.);
  return p - (stroke.xy + delta * t);
}
vec2 backtrace() {
  vec2 velocity = texture(flow, uv).xy;
  vec2 middle = uv - velocity * (0.5 * dt) / size;
  return uv - texture(flow, middle).xy * dt / size;
}
`,l=n+`
void main() {
  vec2 velocity = texture(flow, backtrace()).xy * exp(-dt * 0.78);
  if (radius > 0.) {
    vec2 p = relative(uv * size) / (radius * 1.24);
    float weight = exp(-dot(p, p) * 0.8);
    vec2 spin = vec2(p.y, -p.x) * length(impulse) * 0.56;
    velocity += (impulse + spin) * weight;
  }
  result = clamp(velocity, vec2(-540.), vec2(540.));
}`,s=n+`
void main() {
  vec2 dx = textureOffset(flow, uv, ivec2(1,0)).xy -
            textureOffset(flow, uv, ivec2(-1,0)).xy;
  vec2 dy = textureOffset(flow, uv, ivec2(0,1)).xy -
            textureOffset(flow, uv, ivec2(0,-1)).xy;
  result = vec2(dx.x + dy.y, dx.y - dy.x) * 0.5;
}`,u=`
in vec2 uv;
out float pressure;
uniform sampler2D divergence;
uniform sampler2D p;
uniform float decay;
void main() {
  float sum = textureOffset(p, uv, ivec2(1,0)).x + textureOffset(p, uv, ivec2(-1,0)).x
            + textureOffset(p, uv, ivec2(0,1)).x + textureOffset(p, uv, ivec2(0,-1)).x;
  pressure = (sum * decay - texture(divergence, uv).x) * 0.25;
}`,f=n+`
uniform sampler2D p;
uniform sampler2D curl;
void main() {
  vec2 gradient = 0.5 * vec2(
    textureOffset(p, uv, ivec2(1,0)).x - textureOffset(p, uv, ivec2(-1,0)).x,
    textureOffset(p, uv, ivec2(0,1)).x - textureOffset(p, uv, ivec2(0,-1)).x);
  vec2 spin = vec2(
    abs(textureOffset(curl, uv, ivec2(0,1)).y) - abs(textureOffset(curl, uv, ivec2(0,-1)).y),
    abs(textureOffset(curl, uv, ivec2(-1,0)).y) - abs(textureOffset(curl, uv, ivec2(1,0)).y));
  spin *= texture(curl, uv).y / (length(spin) + 0.02);
  result = texture(flow, uv).xy - gradient + spin * (dt * 4.5);
}`,d=n+`
uniform sampler2D dye;
uniform vec4 bloom;
uniform float life;
uniform float density;
uniform float phase;
void main() {
  // A fresh drop expands through its own pigment. Slow the current briefly
  // at impact so a fast flick cannot sweep the entire drop away in one step.
  vec2 offset = (uv * size - bloom.xy) / bloom.z;
  float dilution = exp(-dot(offset, offset));
  vec2 q = mix(backtrace(), uv, dilution * clamp(0.27 * bloom.w, 0., 0.92));
  q -= offset * bloom.z / size * dilution * (1. - exp(-bloom.w * dt));
  vec2 color = texture(dye, q).xy;
  color.y = max(-8. * color.x, color.y - dt * color.x);
  color *= 1.0 - smoothstep(0., 0.75, -color.y) * dt * 0.26;

  if (radius > 0.) {
    vec2 p = relative(uv * size) / radius;
    float angle = atan(p.y, p.x) + phase;
    float edge = 1.0 + 0.18 * sin(3. * angle) + 0.12 * cos(5. * angle + phase)
                      + 0.07 * sin(8. * angle);
    float d = length(p) / edge;
    float drop = density * (1.0 - smoothstep(0.29, 1.15, d));
    color = vec2(drop, drop * life) + color * (1.0 - drop);
  }
  result = color;
}`,c=`
in vec2 uv;
out vec4 outputColor;
uniform sampler2D dye;
void main() {
  vec2 ink = texture(dye, uv).xy;
  float life = ink.y / max(0.0001, ink.x);
  float opacity = smoothstep(0.14, 1.67, life) * 0.974 + smoothstep(-8., -3., life) * 0.026;
  float alpha = smoothstep(0.005, 0.96, ink.x) * opacity;
  outputColor = vec4(vec3(0.074, 0.074, 0.083) * alpha, alpha);
}`,m=`
layout(location=0) in vec4 point;
uniform vec2 size;
uniform float ratio;
out float opacity;
void main() {
  gl_Position = vec4(point.xy / size * 2.0 - 1.0, 0., 1.);
  gl_PointSize = point.z * ratio;
  opacity = point.w;
}`,v=`
in float opacity;
out vec4 outputColor;
void main() {
  float d = 2.0 * length(gl_PointCoord - 0.5);
  float a = (1.0 - smoothstep(0.08, 1.0, d)) * opacity;
  outputColor = vec4(vec3(1.0, 0.86, 0.62) * a, a);
}`,p=`
in vec2 uv;
out vec4 outputColor;
uniform sampler2D photo;
uniform vec2 size;
uniform vec2 cover;
uniform vec4 waves[9];
void main() {
  vec2 offset = vec2(0.0);
  float strength = 0.;
  for (int i = 0; i < 9; i++) {
    vec4 wave = waves[i];
    if (wave.w <= 0.) continue;
    vec2 q = uv * size - wave.xy;
    float d = length(q);
    float r = d - 159. * wave.z;
    if (abs(r) > 92.) continue;
    float envelope = exp(-r * r * 0.00065) * wave.w;
    float slope = sin(r * 0.145) * envelope;
    offset += q / max(1., d) * slope;
    strength += envelope;
  }
  vec2 coord = (uv - 0.5 + offset * 9. / size) * cover + 0.5;
  vec4 pixel = texture(photo, coord);
  pixel.rgb += dot(offset, vec2(0.035, -0.047));
  float alpha = pixel.a * smoothstep(0.0, 0.085, strength);
  outputColor = vec4(pixel.rgb * alpha, alpha);
}`;function h(e,t,r){let o,n,h,x=e.parentElement,g=e.getContext("webgl2",{alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,powerPreference:"low-power"});if(!x||!g)return;i.os.ticker.lagSmoothing(0);let y=!1,E=!1,w=0,b=0;function M(){i.os.ticker.remove(R),E=!1}function R(e){if(!n)return M();let t=e-w;!(t<1/75)&&(w=e,n.frame(Math.min(t,.1))||M())}function T(){n&&!E&&y&&!document.hidden&&(E=!0,w=i.os.ticker.time-1/60,i.os.ticker.add(R))}function _(){y&&!document.hidden?T():(h=void 0,M())}function A(){M(),o?.dispose(),o=void 0,n=void 0}function F(){let r=e.clientWidth,i=e.clientHeight;if(!r||!i||!n)return;let o="ink"===t?Math.sqrt(11e5/(r*i)):1.5,a=Math.min(window.devicePixelRatio,1.5,o,1920/Math.max(r,i)),l=Math.round(r*a),s=Math.round(i*a);if(e.width!==l||e.height!==s){e.width=l,e.height=s;try{n.resize(r,i),T()}catch{A()}}}function L(){if(!(!g||g.isContextLost())){o=new a(g);try{n="ink"===t?function(e){let t,r,i,o,a,{gl:n}=e;if(!n.getExtension("EXT_color_buffer_float"))throw Error("Ink unavailable");let m=e.program(l),v=e.program(s),p=e.program(u),h=e.program(f),x=e.program(d),g=e.program(c),y=0,E=0,w=0,b=0;function M(e,t){a=e;let n="idle"===t,l="load"===t,s=r<600,u=Math.min(1.2,Math.max(.78,i/936))*(l&&s?.75:1);y=(n?128:l?220:372)*u,E=n?2.85:l?3.05:4.95,w=l?s?.94:2.54:Math.random()*Math.PI*2,o={start:e,end:e,radius:(n?29:l?38:56)*u,life:n?2.4:l?3.8:3.15,density:"click"===t?1:s?.26:.32,force:{x:-18*Math.sin(w),y:14*Math.cos(w)}},b=l?4.45:n?2.15:2.75}function R(e,t){if(n.uniform2f(e.uniform("size"),r,i),n.uniform1f(e.uniform("dt"),t),n.uniform1f(e.uniform("radius"),o?.radius??0),o){let{start:t,end:r,force:i}=o;n.uniform4f(e.uniform("stroke"),t.x,t.y,r.x,r.y),n.uniform2f(e.uniform("impulse"),i.x,i.y)}}return{resize(o,a){var n,l;let s,u,f,d,c,m,v;r=o,i=a,t?.dispose(),s=Math.min(.24,208/Math.max(n=r,l=i)),u=Math.max(2,Math.round(n*s)),f=Math.max(2,Math.round(l*s)),d=e.pair(u,f,2),c=e.pair(u,f,1),m=e.target(u,f,2),v=e.pair(3*u,3*f,2),t={flow:d,pressure:c,derivatives:m,dye:v,dispose(){d.dispose(),c.dispose(),m.dispose(),v.dispose()}},M({x:.65*r,y:i*(r<1100?.63:.55)},"load")},stir(e,t,r){if(b=2.75,r)return M(e,"click");if(o&&o.life>2.5)return;let i=o?.start??t,a=e.x-i.x,n=e.y-i.y,l=Math.hypot(a,n);if(l<.5)return;let s=Math.min(3.55,115/l);o={start:i,end:e,radius:28+.58*Math.min(l,35),life:2.15,density:1,force:{x:a*s,y:n*s}}},frame(e){let{flow:l,pressure:s,derivatives:u,dye:f}=t;(b-=e)<=0&&M({x:r*(.27+.46*Math.random()),y:i*(.35+.3*Math.random())},"idle"),m.use(),R(m,e),m.sample("flow",l.texture),m.draw(l.destination),l.swap(),v.use(),v.sample("flow",l.texture),v.draw(u),p.use(),p.sample("divergence",u.texture,1);for(let e=0;e<8;e++)p.sample("p",s.texture),n.uniform1f(p.uniform("decay"),0===e?.74:1),p.draw(s.destination),s.swap();return h.use(),h.sample("flow",l.texture),h.sample("p",s.texture,1),h.sample("curl",u.texture,2),n.uniform1f(h.uniform("dt"),e),h.draw(l.destination),l.swap(),x.use(),R(x,e),x.sample("flow",l.texture),x.sample("dye",f.texture,1),n.uniform1f(x.uniform("life"),o?.life??0),n.uniform1f(x.uniform("density"),o?.density??0),n.uniform1f(x.uniform("phase"),w),n.uniform4f(x.uniform("bloom"),a.x,a.y,y,E),x.draw(f.destination),f.swap(),E*=Math.exp(-2.5*e),o=void 0,g.use(),g.sample("dye",f.texture),g.draw(),!0}}}(o):"champagne"===t?function(e){let{gl:t}=e,r=e.program(v,m),i=t.createBuffer(),o=t.createVertexArray();e.own(()=>{t.bindVertexArray(null),t.deleteVertexArray(o),t.deleteBuffer(i)});let a=new Float32Array(2600),n=[],l,s,u=0;function f(e,t,r){let i=Math.random()*Math.PI*2;n.push({x:e,y:t,phase:i,size:2+6*Math.random(),dx:Math.cos(i)*r,dy:Math.sin(i)*r,life:r>0?.6+Math.random():1/0})}return t.bindVertexArray(o),t.bindBuffer(t.ARRAY_BUFFER,i),t.bufferData(t.ARRAY_BUFFER,a.byteLength,t.DYNAMIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,0,0),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),{resize(e,t){l=e,s=t,n.length=0;let r=Math.min(325,e*t/5300);for(let i=0;i<r;i++)f(Math.random()*e,Math.random()*t,0)},stir({x:e,y:t},r,i){for(let o of n){let a=o.x-e,n=o.y-t,l=Math.exp(-(a*a+n*n)/7500)*(i?4:.13);o.dx+=(a+e-r.x)*l,o.dy+=(n+t-r.y)*l}let o=i?65:Math.min(4,Math.hypot(e-r.x,t-r.y)/18);for(let r=0;r<o&&n.length<650;r++)f(e,t,(i?390:112)*(.15+Math.random()))},frame(i){u+=i;let o=0,f=Math.exp(-1.8*i);for(let e=n.length-1;e>=0;e--){let t=n[e];if(t.life-=i,t.life<=0){n.splice(e,1);continue}t.dx*=f,t.dy*=f,t.x=(t.x+i*(t.dx+4*Math.sin(t.phase+u))+l)%l,t.y=(t.y+i*(t.dy+1.65*t.size)+s)%s;let r=Math.sin(t.phase+1.9*u),d=Number.isFinite(t.life)?Math.min(t.life,.86):.28+.21*r;a[o++]=t.x,a[o++]=t.y,a[o++]=t.size,a[o++]=d}return e.clear(),r.use(),t.uniform2f(r.uniform("size"),l,s),t.uniform1f(r.uniform("ratio"),t.drawingBufferWidth/l),t.viewport(0,0,t.drawingBufferWidth,t.drawingBufferHeight),t.bufferSubData(t.ARRAY_BUFFER,0,a,0,o),t.drawArrays(t.POINTS,0,o/4),!0}}}(o):function(e,t,r,i){let o,a,n,{gl:l}=e,s=e.program(p),u=e.texture(),f=t.parentElement?.querySelector('img[data-active="true"]'),d=f??new Image,c=new Float32Array(36),m=0,v=0,h=!1;function x(){!d.naturalWidth||l.isContextLost()||(l.bindTexture(l.TEXTURE_2D,u),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!0),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,d),h=!0,i())}return d.addEventListener("load",x),f||(d.src=r),d.complete&&x(),e.own(()=>{d.removeEventListener("load",x),l.deleteTexture(u)}),{resize(e,t){o=e,a=t,c.fill(0),n=void 0},stir(e,t,r){let i=n?Math.hypot(e.x-n.x,e.y-n.y):1/0;if(!r&&(v>0||i<10))return;n=e;let o=Math.hypot(e.x-t.x,e.y-t.y);c.set([e.x,e.y,0,r?1.5:Math.min(1.1,.72+o/90)],m),m=(m+4)%c.length,v=.074},frame(t){if(!h)return!1;v-=t;let r=!1;for(let e=0;e<c.length;e+=4)c[e+3]<=0||(c[e+2]+=t,c[e+3]*=Math.exp(-3.25*t),c[e+2]>1.36?c[e+3]=0:r=!0);if(!r)return n=void 0,e.clear(),!1;let i=o/a/(d.naturalWidth/d.naturalHeight);return s.use(),s.sample("photo",u),l.uniform2f(s.uniform("size"),o,a),l.uniform2f(s.uniform("cover"),Math.min(i,1),Math.min(1/i,1)),l.uniform4fv(s.uniform("waves[0]"),c),s.draw(),!0}}}(o,e,r,T),e.width=1,F()}catch{A()}}}function D(e){e.preventDefault(),A()}function P(r){if(!n||!y||!r.isPrimary)return;if("ripple"!==t&&r.target.closest("a, button")){h=void 0;return}let i=e.getBoundingClientRect(),o={x:(r.clientX-i.left)*e.clientWidth/i.width,y:(i.bottom-r.clientY)*e.clientHeight/i.height},a="pointerdown"===r.type,l=!a&&r.timeStamp-b<120?h:void 0;n.stir(o,l??o,a),b=r.timeStamp,h=o,T()}let O=()=>{h=void 0},U=new IntersectionObserver(([e])=>{y=e.isIntersecting,_()}),k=new ResizeObserver(F);return U.observe(e),k.observe(e),document.addEventListener("visibilitychange",_),x.addEventListener("pointermove",P,{passive:!0}),x.addEventListener("pointerdown",P,{passive:!0}),x.addEventListener("pointerleave",O),e.addEventListener("webglcontextlost",D),e.addEventListener("webglcontextrestored",L),L(),()=>{A(),k.disconnect(),U.disconnect(),document.removeEventListener("visibilitychange",_),x.removeEventListener("pointermove",P),x.removeEventListener("pointerdown",P),x.removeEventListener("pointerleave",O),e.removeEventListener("webglcontextlost",D),e.removeEventListener("webglcontextrestored",L)}}}}]);