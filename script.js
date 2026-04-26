// ═══════════════════════════════════════════════════
//  CYBER CUBE  |  Anurag Rajput  |  Engine v3
// ═══════════════════════════════════════════════════

// cursor
var _cur = document.getElementById('cursor');
document.addEventListener('mousemove', function (e) { if (_cur) { _cur.style.left = e.clientX + 'px'; _cur.style.top = e.clientY + 'px'; } });

// ── GLSL ────────────────────────────────────────────
var VS = `attribute vec3 avp;attribute vec2 aTextureCoord;uniform mat4 uMVMatrix,uPMatrix;uniform vec3 cp;varying vec2 vtc;varying float vlw;varying vec3 vp,wp;void main(){gl_Position=uPMatrix*uMVMatrix*vec4(avp,1.);vp=normalize(avp);vtc=aTextureCoord;vlw=1.;wp=cp+avp;}`;

var FS = `precision mediump float;varying vec2 vtc;varying vec3 wp;uniform sampler2D uSampler;uniform vec4 lights[48];uniform int nbLights;uniform vec3 ac;uniform int cubeFace,isPlayer,isCurrentPlayer;uniform float it;varying vec3 vp;void main(){vec4 tc=texture2D(uSampler,vtc);vec3 tot=ac;for(int i=0;i<48;i++){if(i==nbLights)break;float d=distance(wp,lights[i].rgb);if(lights[i].a<=1.){vec3 lc=vec3(sin(it/100.)*.5+.5,sin(it/150.)*.5+.5,cos(it/100.)*.5+.5);lc*=max(0.,4.4-.8*d);tot+=lc*.15;}}float pr=wp.b/15.+wp.r/50.;if(cubeFace==6)pr*=.6;else if(cubeFace==5)pr*=.4;if(isPlayer==1){float dS=abs(vtc.r-.5)*2.,dT=abs(vtc.g-.5)*2.,dist=max(dS,dT),al=0.;if(dist<.8)tc.rgb=vec3(.15,.15,.15);else{al=1.-(1.-dist)*3.;tc.rgb=vec3(.15);}tc.rgb+=isCurrentPlayer==1?vec3(.2,1.,.4)*al:vec3(.3)*al;gl_FragColor=vec4(tc.rgb,1.);}else if(isCurrentPlayer==1){vec3 c=tc.rgb*pr;c*=vec3(.1058,.647,.827)+.7;gl_FragColor=vec4(c,tc.a)+vec4(tot,tc.a);}else gl_FragColor=vec4(tc.rgb*pr,tc.a)+vec4(tot,tc.a);}`;

// ── ORB shader: always-visible glowing green orb ──
var LAVA = `precision mediump float;
varying vec2 vtc;varying vec3 vp;
uniform sampler2D uSampler;uniform float it;
mat2 mm2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float n3(vec3 p){vec3 ip=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 uv=ip.rg+vec2(37.,17.)*ip.b+f.rg,rg=texture2D(uSampler,(uv+.5)/256.).gr;return mix(rg.r,rg.g,f.b);}
mat3 m3=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float flow(vec3 p,float t){float tm=it/100.,z=2.,rz=0.;vec3 bp=p;for(float i=1.;i<5.;i++){p+=tm*.1;rz+=(sin(n3(p+t*.8)*6.)*.5+.5)/z;p=mix(bp,p,.6);z*=2.;p*=2.01*m3;}return rz;}
vec2 iSph(vec3 ro,vec3 rd){float b=dot(ro,rd),c=dot(ro,ro)-1.,h=b*b-c;if(h<0.)return vec2(-1.);return vec2(-b-sqrt(h),-b+sqrt(h));}
void main(){
  float tm=it/100.;
  vec2 p=vp.rg;
  vec3 ro=vec3(0.,0.,5.),rd=normalize(vec3(p*.7,-1.5));
  mat2 mx=mm2(tm*.4),my=mm2(tm*.3);
  ro.rb*=mx;rd.rb*=mx;ro.rg*=my;rd.rg*=my;
  /* base green glow so orb is ALWAYS visible */
  float rr=length(p);
  vec3 baseGlow=vec3(0.,.28+.1*sin(tm*2.),0.12)*max(0.,1.-rr*1.2);
  vec3 col=baseGlow;
  vec2 s=iSph(ro,rd);
  if(s.r>0.){
    vec3 rf=reflect(rd,ro+rd*s.r),rf2=reflect(rd,ro+rd*s.g);
    float nz=-log(abs(flow(rf*1.2,tm)-.01)),nz2=-log(abs(flow(rf2*1.2,-tm)-.01));
    /* tint green instead of purple */
    col+=(.1*nz*nz*vec3(.05,.5,.15)+.05*nz2*nz2*vec3(.1,.45,.2))*.9;
    /* pulsing rim */
    col+=vec3(.0,.35+.15*sin(tm*3.),.1)*.3;
    gl_FragColor=vec4(col*7.,1.);
  } else {
    /* outer glow ring even when ray misses sphere */
    col+=vec3(0.,.18+.08*sin(tm*2.),.06)*max(0.,.5-rr*.9);
    gl_FragColor=vec4(col*6.,max(0.,.4-rr*.6));
  }
}`;

// ── Sound ───────────────────────────────────────────
function SfxrP() { this.set = function (e) { for (var t = 0; 24 > t; t++)this[String.fromCharCode(97 + t)] = e[t] || 0; this.c < 0.01 && (this.c = 0.01); var a = this.b + this.c + this.e; if (0.18 > a) { var r = 0.18 / a; this.b *= r; this.c *= r; this.e *= r; } }; }
function sy() { var _ = this; this._p = new SfxrP(); var e, t, a, r, o, i, n, l, s, g, d, h; this.reset = function () { var p = _._p; r = 100 / (p.f * p.f + .001); o = 100 / (p.g * p.g + .001); i = 1 - p.h * p.h * p.h * .01; n = -p.i * p.i * p.i * 1e-6; p.a || ((d = .5 - p.n / 2), (h = 5e-5 * -p.o)); l = 1 + p.l * p.l * (p.l > 0 ? -.9 : 10); s = 0; g = 1 == p.m ? 0 : (1 - p.m) * (1 - p.m) * 2e4 + 32; }; this.totalReset = function () { _.reset(); var p = _._p; e = p.b * p.b * 1e5; t = p.c * p.c * 1e5; a = p.e * p.e * 1e5 + 12; return 3 * (((e + t + a) / 3) | 0); }; this.sW = function (v, c) { var f = _._p, u = 1 != f.s || f.v, x = f.v * f.v * .1, m = 1 + 3e-4 * f.w, y = f.s * f.s * f.s * .1, p = 1 + 1e-4 * f.t, M = 1 != f.s, b = f.x * f.x, T = f.g, w = f.q || f.r, E = f.r * f.r * f.r * .2, R = f.q * f.q * (f.q < 0 ? -1020 : 1020), S = f.p ? (((1 - f.p) * (1 - f.p) * 2e4) | 0) + 32 : 0, U = f.d, A = f.j / 2, D = f.k * f.k * .01, z = f.a, C = e, L = 1 / e, I = 1 / t, F = 1 / a, _2 = (5 / (1 + f.u * f.u * 20)) * (.01 + y); _2 > .8 && (_2 = .8); _2 = 1 - _2; var B, P, N, H, k, Z, W = false, X = 0, Y = 0, G = 0, O = 0, V = 0, j = 0, q = 0, K = 0, J = 0, Q = 0, $ = new Array(1024), et = new Array(32), tt; for (tt = $.length; tt--;)$[tt] = 0; for (tt = et.length; tt--;)et[tt] = 2 * Math.random() - 1; for (tt = 0; c > tt; tt++) { if (W) return tt; if (S && ++J >= S && (J = 0, _.reset()), g && ++s >= g && (g = 0, r *= l), i += n, r *= i, r > o && (r = o, T > 0 && (W = true)), (P = r), A > 0 && (Q += D, P *= 1 + Math.sin(Q) * A), (P |= 0), 8 > P && (P = 8), z || ((d += h), 0 > d ? d = 0 : d > .5 && (d = .5)), ++Y > C) switch ((Y = 0, ++X)) { case 1: C = t; break; case 2: C = a; }switch (X) { case 0: G = Y * L; break; case 1: G = 1 + 2 * (1 - Y * I) * U; break; case 2: G = 1 - Y * F; break; case 3: G = 0; W = true; }w && (R += E, (N = 0 | R), 0 > N ? N = -N : N > 1023 && (N = 1023)); u && m && (x *= m, 1e-5 > x ? x = 1e-5 : x > .1 && (x = .1)); Z = 0; for (var at = 8; at--;) { if (q++, q >= P && (q %= P, 3 == z)) for (var rt = et.length; rt--;)et[rt] = 2 * Math.random() - 1; switch (z) { case 0: k = d > q / P ? .5 : -.5; break; case 1: k = 1 - (q / P) * 2; break; case 2: H = q / P; H = 6.28318531 * (H > .5 ? H - 1 : H); k = 1.27323954 * H + .405284735 * H * H * (0 > H ? 1 : -1); k = .225 * ((0 > k ? -1 : 1) * k * k - k) + k; break; case 3: k = et[Math.abs(((32 * q) / P) | 0)]; }u && ((B = j), (y *= p), 0 > y ? y = 0 : y > .1 && (y = .1), M ? ((V += (k - j) * y), (V *= _2)) : ((j = k), (V = 0)), (j += V), (O += j - B), (O *= 1 - x), (k = O)); w && (($[K % 1024] = k), (k += $[(K - N + 1024) % 1024]), K++); Z += k; } (Z *= .125 * G * b), (v[tt] = Z >= 1 ? 1 : -1 >= Z ? -1 : Z); } return c; }; }
var _syn = new sy();
window.jsfxr = function (e) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; window._ac = window._ac || new AC(); var t = window._ac; _syn._p.set(e); var a = _syn.totalReset(), r = ((a + 1) >> 1) << 1, o = t.createBuffer(1, r, t.sampleRate), i = o.getChannelData(0); _syn.sW(i, a); return o; };
window.playSound = function (e) { if (!sound) return; try { var t = window._ac || (window._ac = new (window.AudioContext || window.webkitAudioContext)()), a = t.createBufferSource(); a.buffer = jsfxr(e); if (!a.buffer) return; a.loop = false; a.connect(t.destination); a.start(t.currentTime); } catch (ex) { } };

// ── glMatrix ────────────────────────────────────────
var GA = typeof Float32Array != 'undefined' ? Float32Array : Array;
var mat4 = {};
mat4.create = function (e) { var t = new GA(16); if (e) for (var i = 0; i < 16; i++)t[i] = e[i]; return t; };
mat4.identity = function (e) { e[0] = 1; e[1] = 0; e[2] = 0; e[3] = 0; e[4] = 0; e[5] = 1; e[6] = 0; e[7] = 0; e[8] = 0; e[9] = 0; e[10] = 1; e[11] = 0; e[12] = 0; e[13] = 0; e[14] = 0; e[15] = 1; return e; };
mat4.translate = function (e, t, a) { var r = t[0], o = t[1], tz = t[2]; if (!a || e == a) { e[12] = e[0] * r + e[4] * o + e[8] * tz + e[12]; e[13] = e[1] * r + e[5] * o + e[9] * tz + e[13]; e[14] = e[2] * r + e[6] * o + e[10] * tz + e[14]; e[15] = e[3] * r + e[7] * o + e[11] * tz + e[15]; return e; } var i = e[0], n = e[1], l = e[2], s = e[3], g = e[4], d = e[5], h = e[6], v = e[7], c = e[8], f = e[9], u = e[10], x = e[11]; a[0] = i; a[1] = n; a[2] = l; a[3] = s; a[4] = g; a[5] = d; a[6] = h; a[7] = v; a[8] = c; a[9] = f; a[10] = u; a[11] = x; a[12] = i * r + g * o + c * tz + e[12]; a[13] = n * r + d * o + f * tz + e[13]; a[14] = l * r + h * o + u * tz + e[14]; a[15] = s * r + v * o + x * tz + e[15]; return a; };
mat4.rotate = function (e, t, a, r) { var o = a[0], i = a[1], az = a[2], nn = Math.sqrt(o * o + i * i + az * az); if (!nn) return null; if (1 != nn) { o /= nn; i /= nn; az /= nn; } var l = Math.sin(t), s = Math.cos(t), g = 1 - s, t0 = e[0], n0 = e[1], d = e[2], h = e[3], v = e[4], c = e[5], f = e[6], u = e[7], x = e[8], m = e[9], y = e[10], p2 = e[11], M = o * o * g + s, b = i * o * g + az * l, T = az * o * g - i * l, w = o * i * g - az * l, E = i * i * g + s, R = az * i * g + o * l, S = o * az * g + i * l, oo = i * az * g - o * l, ii = az * az * g + s; r ? e != r && (r[12] = e[12], r[13] = e[13], r[14] = e[14], r[15] = e[15]) : r = e; r[0] = t0 * M + v * b + x * T; r[1] = n0 * M + c * b + m * T; r[2] = d * M + f * b + y * T; r[3] = h * M + u * b + p2 * T; r[4] = t0 * w + v * E + x * R; r[5] = n0 * w + c * E + m * R; r[6] = d * w + f * E + y * R; r[7] = h * w + u * E + p2 * R; r[8] = t0 * S + v * oo + x * ii; r[9] = n0 * S + c * oo + m * ii; r[10] = d * S + f * oo + y * ii; r[11] = h * S + u * oo + p2 * ii; return r; };
mat4.frustum = function (e, t, a, r, o, i, n) { n || (n = mat4.create()); var l = t - e, s = r - a, g = i - o; n[0] = 2 * o / l; n[1] = 0; n[2] = 0; n[3] = 0; n[4] = 0; n[5] = 2 * o / s; n[6] = 0; n[7] = 0; n[8] = (t + e) / l; n[9] = (r + a) / s; n[10] = -(i + o) / g; n[11] = -1; n[12] = 0; n[13] = 0; n[14] = -i * o * 2 / g; n[15] = 0; return n; };
mat4.perspective = function (e, t, a, r, o) { e = a * Math.tan(e * Math.PI / 360); t *= e; return mat4.frustum(-t, t, -e, e, a, r, o); };
function dtr(e) { return e * Math.PI / 180; }

// ── Font ────────────────────────────────────────────
var font = {};
font[0] = '01110100011001110101110011000101110'; font[1] = '00100011000010000100001000010001110'; font[2] = '01110100010000100110010001000011111'; font[3] = '01110100010000100110000011000101110'; font[4] = '00010001100101010010111110001000010'; font[5] = '11111100001111000001000011000101110'; font[6] = '00110010001000011110100011000101110'; font[7] = '11111000010001000100010000100001000'; font[8] = '01110100011000101110100011000101110'; font[9] = '01110100011000101111000010001001100';
font.A = '00100010101000110001111111000110001'; font.B = '11110010010100101110010010100111110'; font.C = '01110100011000010000100001000101110'; font.D = '11110010010100101001010010100111110'; font.E = '11111100001000011110100001000011111'; font.F = '11111100001000011110100001000010000'; font.G = '01110100011000010011100011000101111'; font.H = '10001100011000111111100011000110001'; font.I = '01110001000010000100001000010001110'; font.J = '00111000100010000100001001001001100'; font.K = '10001100101010011000101001001010001'; font.L = '10000100001000010000100001000011111'; font.M = '10001110111010110101100011000110001'; font.N = '10001100011100110101100111000110001'; font.O = '01110100011000110001100011000101110'; font.P = '11110100011000111110100001000010000'; font.Q = '01110100011000110001101011001001101'; font.R = '11110100011000111110101001001010001'; font.S = '01110100011000001110000011000101110'; font.T = '11111001000010000100001000010000100'; font.U = '10001100011000110001100011000101110'; font.V = '10001100011000110001100010101000100'; font.W = '10001100011000110101101011010101010'; font.X = '10001100010101000100010101000110001'; font.Y = '10001100011000101010001000010000100'; font.Z = '11111000010001000100010001000011111';
font['-'] = '00000000000000011111000000000000000'; font[' '] = '00000000000000000000000000000000000'; font['!'] = '00100001000010000100001000000000100';

// ── Engine globals ───────────────────────────────────
var sound = 1, frame = 0, gl, spMain, spLava, ctx2d, canvasHUD;
var texMur, texRed, texBlue, texSphere, texTiles = [];
var idxBuf, coordCache = {}, uvBufCache = {};
var mvM = mat4.create(), pM = mat4.create();
var lights = new Float32Array([0, 0, 0, 0, 5, -5, 2, 2]), lightsD = [];
var nbMoves = 0, nbMovesAtStart = 0;
var moveF = false, moveB = false, moveL = false, moveR = false;
var players = [], selP = 0, vRot = 10;
var camera, level, levels;
var fov = 45, lvl = 1, lvlDraw = false, lvlExplode = false, lvlExpSince = 0;
var zoomOn = false, blocksMove = false, raf = null, glOK = false;
var tutoN = false, tutoT = false;

// ── Shaders ──────────────────────────────────────────
function mkShader(src, type) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; }
function mkProg(vs, fs) { var p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); return null; } return p; }
function bindProg(p) { gl.useProgram(p); p.aV = gl.getAttribLocation(p, 'avp'); gl.enableVertexAttribArray(p.aV); p.aT = gl.getAttribLocation(p, 'aTextureCoord'); gl.enableVertexAttribArray(p.aT); function u(n) { return gl.getUniformLocation(p, n); } p.it = u('it'); p.pM = u('uPMatrix'); p.mvM = u('uMVMatrix'); p.samp = u('uSampler'); p.cp = u('cp'); p.lights = u('lights'); p.nbL = u('nbLights'); p.face = u('cubeFace'); p.isP = u('isPlayer'); p.isCp = u('isCurrentPlayer'); p.ac = u('ac'); }
function initShaders() { var vs = mkShader(VS, gl.VERTEX_SHADER), fs = mkShader(FS, gl.FRAGMENT_SHADER), lfs = mkShader(LAVA, gl.FRAGMENT_SHADER); if (!vs || !fs || !lfs) return false; spMain = mkProg(vs, fs); spLava = mkProg(vs, lfs); if (!spMain || !spLava) return false; bindProg(spMain); bindProg(spLava); return true; }

// ── Buffers ──────────────────────────────────────────
function initBuffers() { idxBuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf); var idx = [0, 1, 2, 0, 2, 3]; for (var i = 6; i < 36; i++)idx.push(idx[i - 6] + 4); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); idxBuf.n = idx.length; }

// ── Textures ─────────────────────────────────────────
function mkTex(cv) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.generateMipmap(gl.TEXTURE_2D); return t; }
function initTextures() {
    var cv = document.createElement('canvas'); cv.width = cv.height = 512;
    var cx = cv.getContext('2d'), id = cx.createImageData(512, 512), i, n, l, g;
    // wall texture
    for (i = 0; i < id.data.length; i += 4) { var o2 = Math.floor(255 * Math.random()); id.data[i] = (193 * (255 - (255 - o2) / 1200)) / 255; id.data[i + 1] = (171 * (255 - (255 - o2) / 1200)) / 255; id.data[i + 2] = (146 * (255 - (255 - o2) / 1200)) / 255; id.data[i + 3] = 255; }
    cx.putImageData(id, 0, 0); texMur = mkTex(cv);
    // switch red
    var bi = 50; for (i = 0; i < id.data.length; i += 4) { n = (i / 4) % 512; l = Math.floor(i / 2048); g = bi > l || l > 512 - bi || bi > n || n > 512 - bi || Math.hypot(256 - n, 256 - l) < 150; id.data[i] = g ? 196 : 54; id.data[i + 1] = g ? 221 : 64; id.data[i + 2] = g ? 55 : 216; id.data[i + 3] = 255; }
    cx.putImageData(id, 0, 0); texRed = mkTex(cv);
    // crate/block blue
    for (i = 0; i < id.data.length; i += 4) { n = (i / 4) % 512; l = Math.floor(i / 2048); g = bi > l || l > 512 - bi || bi > n || n > 512 - bi || (n >= 206 && n <= 306 && l >= 206 && l <= 306); id.data[i] = g ? 255 : 54; id.data[i + 1] = g ? 121 : 64; id.data[i + 2] = g ? 0 : 216; id.data[i + 3] = 255; }
    cx.putImageData(id, 0, 0); texBlue = mkTex(cv);
    // 23 floor tiles — green-tinted palette for Anurag theme
    for (var d = 0; d < 23; d++) {
        var oo = Math.random(), h2 = 10 + 3 * Math.random();
        // shift palette toward green-cyan
        var vr = 20 - 40 * oo, vg = 180 - 20 * oo, vb = 100 - 30 * oo;
        for (i = 0; i < id.data.length; i += 4) {
            n = (i / 4) % 512; l = Math.floor(i / 2048); var ii2 = d == 21 ? 30 : h2; g = ii2 > l || l > 512 - ii2 || ii2 > n || n > 512 - ii2;
            var dr = 0, dg2 = 0, db = 0;
            if (d == 22) { ii2 = 30; g = ii2 > l || l > 512 - ii2 || ii2 > n || n > 512 - ii2; var x2 = Math.abs(n - 256), y2 = Math.abs(l - 256); if (Math.hypot(x2, y2) < 128 || Math.hypot(128 - x2, 128 - y2) < 64 || Math.hypot(192 - x2, 192 - y2) < 32) g = true; dr = dg2 = db = g ? (Math.hypot(256 - n, 256 - l) > 32 ? Math.hypot(256 - n, 256 - l) : 255) : 0; }
            id.data[i] = g ? vr / 2 + dr : vr; id.data[i + 1] = g ? vg / 2 + dg2 : vg; id.data[i + 2] = g ? vb / 2 + db : vb; id.data[i + 3] = 255;
        }
        cx.putImageData(id, 0, 0); texTiles[d] = mkTex(cv);
    }
    // sphere noise texture
    cv.width = cv.height = 256; cx = cv.getContext('2d'); var id2 = cx.createImageData(256, 256);
    for (i = 0; i < id2.data.length; i += 4) { id2.data[i] = Math.random() * 255; id2.data[i + 1] = Math.random() * 255; id2.data[i + 2] = Math.random() * 255; id2.data[i + 3] = Math.random() * 255; }
    cx.putImageData(id2, 0, 0); texSphere = mkTex(cv);
}

// ── Geometry ─────────────────────────────────────────
function getP(W, H, dep) { W /= 2; H /= 2; return [-W, -H, 2 * dep, W, -H, 2 * dep, W, H, 2 * dep, -W, H, 2 * dep, -W, -H, 0, -W, H, 0, W, H, 0, W, -H, 0, -W, H, 0, -W, H, 2 * dep, W, H, 2 * dep, W, H, 0, -W, -H, 0, W, -H, 0, W, -H, 2 * dep, -W, -H, 2 * dep, W, -H, 0, W, H, 0, W, H, 2 * dep, W, -H, 2 * dep, -W, -H, 0, -W, -H, 2 * dep, -W, H, 2 * dep, -W, H, 0]; }
function getCube(h) { return getP(2, 2, h); }
function getUVBuf(key, t) { var k = key + '|' + t; if (uvBufCache[k]) return uvBufCache[k]; var uvw = [0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, t, 0, 0, 1, 0, 1, t, 0, 0, 1, 0, 1, t, 0, t, 0, 0, 1, 0, 1, t, 0, t, 1, 0, 1, t, 0, t, 0, 0]; var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvw), gl.STATIC_DRAW); b.sz = 2; b.n = uvw.length / 2; uvBufCache[k] = b; return b; }
function getCoordBuf(key, t, data) { var k = key + '|' + t; if (coordCache[k]) return coordCache[k]; var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); b.sz = 3; b.n = data.length / 3; coordCache[k] = b; return b; }

// ── drawCube ─────────────────────────────────────────
function drawCube(e) {
    var px = e.x, py = e.y, pz = e.z, h = e.h, type = e.type, trig = e.trigger, dec = e.decal || { x: 0, y: 0, z: 0 }, rot = e.rotation, plr = e.player, isSel = e.selectedPlayer, triggered = e.triggered;
    var verts;
    if (type === 'trigger') { h = 0.2; verts = getCube(h); for (var c = 0; c < verts.length; c++)verts[c] /= 2; }
    else if (type === 'player') { verts = getCube(h); for (var c2 = 0; c2 < verts.length; c2 += 3)verts[c2 + 2]--; }
    else verts = getCube(h);

    var cam = { x: px + camera.x + dec.x, y: py + camera.y + dec.y, z: pz - 1.2 - camera.z + dec.z };
    mat4.identity(mvM);
    mat4.rotate(mvM, dtr(camera.rotation.z), [1, 0, 0]);
    mat4.rotate(mvM, dtr(camera.rotation.y), [0, 1, 0]);
    mat4.rotate(mvM, dtr(-90), [1, 0, 0]);
    mat4.translate(mvM, [cam.x, cam.y, cam.z]);

    if (type === 'ball') {
        mat4.rotate(mvM, -Math.atan2(cam.x, cam.y), [0, 0, 1]);
        mat4.rotate(mvM, Math.atan2(py - cam.y, cam.z - pz), [1, 0, 0]);
        mat4.translate(mvM, [0, 0.5, Math.sin(frame / 50) / 4 + 0.8]);
        lights[0] = px; lights[1] = py; lights[2] = pz + dec.z;
    }
    if (type === 'player') {
        mat4.translate(mvM, [0, 0, 1]);
        if (plr.inMoveY > 0) plr.rotation.x += dtr(90 / vRot); else if (plr.inMoveY < 0) plr.rotation.x -= dtr(90 / vRot);
        if (plr.inMoveX > 0) plr.rotation.y += dtr(90 / vRot); else if (plr.inMoveX < 0) plr.rotation.y -= dtr(90 / vRot);
        mat4.rotate(mvM, plr.rotation.x, [1, 0, 0]);
        switch (plr.rotation.xD) { case 0: mat4.rotate(mvM, plr.rotation.y, [0, 1, 0]); break; case 1: mat4.rotate(mvM, -plr.rotation.y, [0, 0, 1]); break; case 2: mat4.rotate(mvM, -plr.rotation.y, [0, 1, 0]); break; case 3: mat4.rotate(mvM, plr.rotation.y, [0, 0, 1]); break; }
    }
    if (rot) { mat4.rotate(mvM, rot.x, [1, 0, 0]); mat4.rotate(mvM, rot.y, [0, 1, 0]); mat4.rotate(mvM, rot.z, [0, 0, 1]); }

    var prog = type === 'ball' ? spLava : spMain;
    gl.useProgram(prog);
    gl.uniform3f(prog.cp, px, py, pz);
    var ub = getUVBuf(type, h); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.vertexAttribPointer(prog.aT, ub.sz, gl.FLOAT, false, 0, 0);
    var cb = getCoordBuf(type, h, verts); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.vertexAttribPointer(prog.aV, cb.sz, gl.FLOAT, false, 0, 0);
    if (lightsD.length) gl.uniform4fv(prog.lights, lightsD);
    gl.uniform1i(prog.nbL, lightsD.length / 4);
    gl.uniform3f(prog.ac, 0.08, 0.08, 0.08);
    gl.uniform1i(prog.samp, 0);
    gl.uniform1f(prog.it, frame);
    gl.uniformMatrix4fv(prog.pM, false, pM);
    gl.uniformMatrix4fv(prog.mvM, false, mvM);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(prog.isP, 0); gl.uniform1i(prog.face, 1); gl.uniform1i(prog.isCp, 0);

    if (type === 'ball') {
        gl.bindTexture(gl.TEXTURE_2D, texSphere);
        // draw all 6 faces so orb is visible from all angles
        gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
    } else if (type === 'block' || type === 'block2') {
        gl.bindTexture(gl.TEXTURE_2D, type === 'block2' ? texTiles[22] : texBlue);
        gl.uniform1i(prog.isCp, type === 'block2' ? 1 : 0);
        gl.uniform1i(prog.face, 1); gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
        gl.uniform1i(prog.face, 5); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 36);
        gl.uniform1i(prog.face, 6); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 48);
        gl.uniform1i(prog.isCp, 0);
    } else if (type === 'player') {
        gl.uniform1i(prog.isP, 1); gl.uniform1i(prog.isCp, isSel ? 1 : 0);
        gl.uniform1i(prog.face, 1); gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
        gl.uniform1i(prog.face, 5); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 36);
        gl.uniform1i(prog.face, 6); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 48);
    } else {
        var tileIdx = ((px / 2) + (-py / 2) * 10 + 630) % 21;
        gl.bindTexture(gl.TEXTURE_2D, type === 'trigger' ? trig.color : (triggered ? texTiles[21] : texTiles[Math.abs(tileIdx)]));
        gl.uniform1i(prog.face, 0); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        if (type !== 'normal2') gl.bindTexture(gl.TEXTURE_2D, texMur);
        gl.drawElements(gl.TRIANGLES, 30, gl.UNSIGNED_SHORT, 12);
        gl.uniform1i(prog.face, 5); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 36);
        gl.uniform1i(prog.face, 6); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 48);
    }
}

// ── Move logic ───────────────────────────────────────
function doMove(e, t, a) {
    if (a.inMoveX || a.inMoveY || a.inMoveZ || !a.haveControl) return false;
    var r = level[a.tile.x][a.tile.y], nx = a.tile.x + e, ny = a.tile.y + t;
    if (!level[nx] || !level[nx][ny]) return false;
    var o = level[nx][ny], pushed = false, n = 0;
    var lh = 2 * o.h;
    for (var s = 0; s < players.length; s++)if (players[s].tile.x == nx && players[s].tile.y == ny) lh++;
    if (lh <= a.z) {
        if (r.p.length > 1 && r.p[r.p.length - 1].z > players[selP].z) return 0;
        lh += 2 * o.o.length;
        if (lh - a.z <= 2) {
            if (lh > a.z) {
                if (lh == a.z + 2 && o.o.length == 1 && o.o[0].type == 2) n = 1;
                if (!n) {
                    var nx2 = nx + e, ny2 = ny + t;
                    if (!level[nx2] || !level[nx2][ny2]) return false;
                    var ii = level[nx2][ny2];
                    if (2 * ii.h + 2 * ii.o.length <= a.z) { n = 1; pushed = true; ii.o.push(o.o[o.o.length - 1]); o.o.pop(); ii.o[ii.o.length - 1].inMoveX = e * vRot; ii.o[ii.o.length - 1].inMoveY = t * vRot; }
                }
            } else n = 1;
        }
    }
    if (n) {
        r.p.pop();
        a.inMoveX = e * vRot + (e ? (e > 0 ? 1 : -1) : 0);
        a.inMoveY = t * vRot + (t ? (t > 0 ? 1 : -1) : 0);
        a.tile.x = nx; a.tile.y = ny;
        level[nx][ny].p.push(a);
    }
    if (n && pushed && level[nx + e] && level[nx + e][ny + t] && level[nx + e][ny + t].t) actTrig(level[nx + e][ny + t].t, true);
    if (n && r.t && !r.o.length) actTrig(r.t, false);
    if (n && o.t && !o.o.length) actTrig(o.t, true);
    nbMoves += n;
    document.getElementById('moveCounter').textContent = nbMoves;
    if (n) playSound([0, , 0.047, 0.5711, 0.1329, 0.8391, , , , , , , , , , , , , 1, , , , , 0.5]);
    return n;
}
function actTrig(e, t) {
    if (e.state == t) return; e.state = t; if (e.action) e.action();
    switch (e.type) {
        case 1: if (!t) return;
        case 2: for (var a = 0; a < e.on.length; a++) { var r = e.on[a]; level[r[0]][r[1]].nb += (t ? 1 : -1); if (!(t === false && level[r[0]][r[1]].nb > 0)) switchH(r[0], r[1], r[2], r[3], t); } break;
        case 3: for (var a2 = 0; a2 < e.on.length; a2++) { var r2 = e.on[a2]; switchH(r2[0], r2[1], t ? r2[2] : -r2[2], null, t); } break;
    }
}
function switchH(x, y, a, r, o) {
    if (r == null) { r = o ? level[x][y].h + a : level[x][y].h; a = o ? level[x][y].h : level[x][y].h + a; }
    if (o) { if (level[x][y].h == a) { level[x][y].inMoveZ = vRot * (a > r ? 2 : -2); playSound([2, 0.1, 0.209, 0.4, 0.4, 0.6, 0.208, -0.15, 0, 0, 0, 0, 0, 0.9, -0.193, 0, 0, 0, 1, 0, 0, 0.058, 0, 0.55]); } }
    else { if (level[x][y].h == r) { level[x][y].inMoveZ = vRot * (a > r ? -2 : 2); playSound([2, 0.1, 0.209, 0.4, 0.4, 0.6, 0.208, 0.15, 0, 0, 0, 0, 0, 0.9, -0.193, 0, 0, 0, 1, 0, 0, 0.058, 0, 0.6]); } }
    level[x][y].h = o ? r : a;
}
function gameOver() { initGame(); }
function nextLevel() {
    lvlExplode = false; nbMovesAtStart = nbMoves; lvl++;
    if (!levels[lvl]) {
        document.getElementById('winMoves').textContent = 'TOTAL MOVES: ' + nbMoves;
        document.getElementById('winOverlay').classList.add('show');
        if (raf) { cancelAnimationFrame(raf); raf = null; } return;
    }
    initGame();
}
function explodeLevel() {
    players = []; vRot = 10; lvlExplode = true; lvlExpSince = 200;
    var e = levels[lvl];
    for (var x = 0; x < e.width; x++)for (var y = 0; y < e.height; y++) {
        var tile = level[x][y]; tile.speedZ = 3 * Math.random(); tile.o = [];
        tile.speedX = Math.random() * (x > e.width / 2 ? 1 : x < e.width / 2 ? -1 : 0);
        tile.speedY = Math.random() * (y > e.height / 2 ? -1 : y < e.height / 2 ? 1 : 0);
        tile.decalX = tile.decalY = 0; tile.rotation = { x: 0, y: 0, z: 0 };
        tile.rotationSpeed = { x: 0.1 * Math.random(), y: 0.1 * Math.random(), z: 0.1 * Math.random() };
    }
}

// ── initGame ─────────────────────────────────────────
function initGame() {
    nbMoves = nbMovesAtStart; camera = { x: -8, y: 16, z: 23, rotation: { x: -1.3, y: 0, z: 63 } };
    var e = levels[lvl];
    if (!e.triggers.some(function (t) { return t.action; })) e.triggers.push({ x: e.end.x, y: e.end.y, action: explodeLevel, type: 'finish' });
    selP = 0; level = []; vRot = 1; lvlDraw = true;
    var flat = e.data.join('');
    for (var x = 0; x < e.width; x++) { level[x] = []; for (var y = 0; y < e.height; y++)level[x][y] = { h: flat[x + y * e.width] ? parseInt(flat[x + y * e.width]) : false, o: [], p: [], t: false, inMoveZ: -Math.round(50 * Math.random()), nb: 0, triggered: false, decalX: 0, decalY: 0, speedX: 0, speedY: 0, speedZ: 0, rotation: { x: 0, y: 0, z: 0 }, rotationSpeed: { x: 0, y: 0, z: 0 } }; }
    players = [];
    for (var r = 0; r < e.starts.length; r++) { players[r] = { x: 2 * e.starts[r].x, y: -2 * e.starts[r].y, z: 22, rotation: { x: 0, y: 0, z: 0, xD: 0 }, tile: { x: e.starts[r].x, y: e.starts[r].y }, inMoveY: 0, inMoveX: 0, inMoveZ: 0, haveControl: false }; level[e.starts[r].x][e.starts[r].y].p = [players[r]]; }
    for (var r2 = 0; r2 < e.objects.length; r2++) { var ox = e.objects[r2][0], oy = e.objects[r2][1], ot = e.objects[r2][2] || 0; level[ox][oy].o = [{ x: ox, y: oy, z: level[ox][oy].h, type: ot, inMoveX: 0, inMoveY: 0, inMoveZ: 0, speedZ: 0 }]; }
    for (var r3 = 0; r3 < e.triggers.length; r3++) { var tx = e.triggers[r3].x, ty = e.triggers[r3].y; if (tx !== undefined && ty !== undefined) { level[tx][ty].t = { type: e.triggers[r3].type, on: e.triggers[r3].on, action: e.triggers[r3].action, color: e.triggers[r3].type == 2 ? texRed : texBlue, state: false }; if (e.triggers[r3].on) for (var oo = 0; oo < e.triggers[r3].on.length; oo++) { var ref = e.triggers[r3].on[oo]; if (level[ref[0]] && level[ref[0]][ref[1]]) level[ref[0]][ref[1]].triggered = true; } } }
    level[e.end.x][e.end.y].finish = true;
    document.getElementById('stageBadge').textContent = 'STAGE ' + lvl;
    document.getElementById('moveCounter').textContent = nbMoves;
    // show orb marker on mobile
    var orbEl = document.getElementById('orbMarker');
    if (orbEl) orbEl.style.display = 'block';
    setTimeout(function () { if (orbEl) orbEl.style.display = 'none'; }, 4000);
}
function addCtrl() { if (tutoN === false) for (var i = 0; i < players.length; i++)players[i].haveControl = true; }

// ── Tutorials ────────────────────────────────────────
var tuto = {
    1: [[{ x: 2, y: 2, z: -8 }, 'THIS IS YOU — MOVE WITH ARROW KEYS', 4000], [{ x: 14, y: 2, z: -8 }, 'WATCH OUT FOR HOLES', 3000], [{ x: 22, y: 2, z: -8 }, 'THE GREEN ORB IS YOUR GOAL', 4000]],
    2: [[{ x: 12, y: 2, z: 0 }, 'YOU CAN PUSH THE CRATES', 3000]],
    5: [[{ x: 2, y: -2, z: -6 }, 'THIS IS A SWITCH — STEP ON IT', 3000]],
    6: [[{ x: 2, y: -2, z: -6 }, 'STAY ON THIS SWITCH TO KEEP PATH OPEN', 3000]],
    7: [[{ x: 8, y: 6, z: 0 }, 'ANOTHER PLAYER — SWAP WITH SPACE KEY', 4000]],
    12: [[{ x: 8, y: -2, z: -8 }, 'THIS BLOCK CANNOT BE MOVED BUT IS CLIMBABLE', 4000]]
};
function startTuto() { tuto[lvl] ? (tutoN = -1, nextTuto()) : addCtrl(); }
function nextTuto() {
    tutoN++;
    if (tuto[lvl] && tuto[lvl][tutoN]) {
        var e = tuto[lvl][tutoN]; zoomOn = e[0]; tutoT = e[1];
        var el = document.getElementById('tutoOverlay'); if (el) { el.textContent = e[1]; el.style.display = 'block'; }
        setTimeout(nextTuto, e[2]);
    } else {
        zoomOn = false; tutoN = false; tutoT = false;
        var el = document.getElementById('tutoOverlay'); if (el) el.style.display = 'none';
        addCtrl();
    }
}

// ── Draw scene ───────────────────────────────────────
function drawScene() {
    gl.viewport(0, 0, gl.vW, gl.vH);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    mat4.perspective(fov, gl.vW / gl.vH, 0.001, 100, pM);
    blocksMove = false;
    if (lvlExplode) lvlExpSince--;

    var ep = players[selP];
    if (ep) {
        if (Math.abs(ep.inMoveX) === 1) ep.inMoveX = 0;
        if (Math.abs(ep.inMoveY) === 1) ep.inMoveY = 0;
        if (moveF && doMove(0, 1, ep)) ep.rotation.xD = (ep.rotation.xD + 1) % 4;
        if (moveB && doMove(0, -1, ep)) { ep.rotation.xD--; if (ep.rotation.xD < 0) ep.rotation.xD = 3; }
        if (moveR) doMove(1, 0, ep);
        if (moveL) doMove(-1, 0, ep);
        var step = 1 / (vRot / 2);
        if (ep.inMoveY > 0) { ep.y -= step; ep.inMoveY--; } else if (ep.inMoveY < 0) { ep.y += step; ep.inMoveY++; }
        if (ep.inMoveX > 0) { ep.x += step; ep.inMoveX--; } else if (ep.inMoveX < 0) { ep.x -= step; ep.inMoveX++; }
    }
    if (zoomOn) { camera.x -= (camera.x - (-zoomOn.x)) / 10; camera.y -= (camera.y - (zoomOn.y + 10)) / 10; camera.z -= (camera.z - (zoomOn.z + 20)) / 10; }
    else if (ep) { camera.x -= (camera.x - (-ep.x)) / 10; camera.y -= (camera.y - (-ep.y + 10)) / 10; camera.z -= (camera.z - (ep.z + 20)) / 10; }

    for (var pi = 0; pi < players.length; pi++) {
        var pl = players[pi], at = level[pl.tile.x][pl.tile.y];
        var rz = 2 * (at.h + at.o.length); for (var pp = 0; pp < at.p.length && at.p[pp] != players[pi]; pp++)rz += 2;
        if (!at.h) rz = -1000;
        if (pl.z > rz) { if (!pl.inMoveZ) pl.inMoveZ = 0.1; pl.z -= pl.inMoveZ; pl.inMoveZ *= 1.1; if (pl.z <= 0) { gameOver(); return; } if (pl.z <= rz) { pl.z = rz; pl.inMoveZ = 0; } }
        else { if (rz === -1000) { gameOver(); return; } if (rz > pl.z) pl.z = rz + at.inMoveZ / vRot; else { pl.inMoveZ = 0; pl.z = rz; } }
        drawCube({ x: pl.x, y: pl.y, z: pl.z, h: 1, type: 'player', player: pl, selectedPlayer: pi == selP });
    }

    var lv = levels[lvl];
    for (var xi = 0; xi < lv.width; xi++)for (var yi = 0; yi < lv.height; yi++) {
        var at = level[xi][yi], lh = at.h + at.o.length; if (!at.h) lh = -10;
        for (var oi = 0; oi < at.o.length; oi++) {
            var so = at.o[oi], dg = { x: 0, y: 0, z: 0 };
            if (so.inMoveX > 0) dg.x = (-(--so.inMoveX) / vRot) * 2; if (so.inMoveX < 0) dg.x = (-++so.inMoveX / vRot) * 2;
            if (so.inMoveY > 0) dg.y = (--so.inMoveY / vRot) * 2; if (so.inMoveY < 0) dg.y = (++so.inMoveY / vRot) * 2;
            if (lh < so.z + so.inMoveZ) { if (!so.speedZ) { so.speedZ = 0.1; so.inMoveZ = 2 * (so.z - lh); } so.speedZ = so.speedZ > 0 ? so.speedZ * 1.1 : (so.speedZ < -0.04 ? so.speedZ * 0.9 : 0.05); so.inMoveZ -= so.speedZ; dg.z = so.inMoveZ; if (lh > so.z + so.inMoveZ) { if (so.inMoveZ > -0.1) dg.z = 0; else { if (!at.h) continue; so.speedZ = 0.2 * so.inMoveZ; so.inMoveZ = -so.inMoveZ; dg.z = so.inMoveZ; } } so.z = at.h + oi + 1; }
            else { if (lh > so.z && at.inMoveZ < 0) { dg.z = at.inMoveZ / vRot; so.z = at.h + oi; } else so.z = at.h + oi + 1; so.inMoveZ = 0; so.speedZ = 0; }
            drawCube({ x: 2 * xi, y: -2 * yi, z: 2 * (lh - at.o.length + oi), h: 1, type: 'block' + (at.o[oi].type == 2 ? '2' : ''), decal: dg });
        }
        if (at.h) {
            var dg2 = { x: 0, y: 0, z: 0 }, dr = { x: 0, y: 0, z: 0 };
            if (lvlExplode) { if (lvlExpSince === 0) { nextLevel(); return; } blocksMove = true; at.inMoveZ += at.speedZ; dg2.z = at.inMoveZ / vRot; at.speedZ -= 0.2; at.decalX += at.speedX; at.decalY += at.speedY; dg2.x = at.decalX; dg2.y = at.decalY; at.speedX *= 0.9999; at.speedY *= 0.9999; at.rotation.x += at.rotationSpeed.x; at.rotation.y += at.rotationSpeed.y; at.rotation.z += at.rotationSpeed.z; dr = at.rotation; }
            else if (at.inMoveZ) { blocksMove = true; if (at.inMoveZ > 0) dg2.z = --at.inMoveZ / vRot; if (at.inMoveZ < 0) dg2.z = ++at.inMoveZ / vRot; }
            drawCube({ x: 2 * xi, y: -2 * yi, z: 0, h: at.h - 0.2, type: 'normal', trigger: at.t, decal: dg2, rotation: dr, triggered: at.triggered });
            drawCube({ x: 2 * xi, y: -2 * yi, z: 2 * at.h - 0.4, h: 0.2, type: 'normal2', trigger: at.t, decal: dg2, rotation: dr });
            if (at.t && !at.finish) drawCube({ x: 2 * xi, y: -2 * yi, z: 2 * at.h, h: 1, type: 'trigger', trigger: at.t, decal: dg2 });
        }
    }
    if (lvlDraw && !blocksMove) { lvlDraw = false; startTuto(); vRot = 10; }
    lightsD = []; for (var li = 0; li < lights.length; li += 4) { var hd = Math.abs(camera.x - lights[li] / 2) + Math.abs(camera.y + lights[li + 1] / 2); if (hd < 100) lightsD.push(lights[li], lights[li + 1], lights[li + 2], lights[li + 3]); }
    // ── draw orb with larger h so it's visible ──
    drawCube({ x: 2 * lv.end.x, y: -2 * lv.end.y, z: 2 * level[lv.end.x][lv.end.y].h, h: 0.6, type: 'ball', decal: { x: 0, y: 0, z: level[lv.end.x][lv.end.y].inMoveZ / vRot } });
}

// ── HUD (canvas) — NO duplicate stage text ───────────
function drawTxt(x, y, str, sz) {
    sz /= 2; var cols = ['#050508', '#33FF57'];
    for (var ci = 0; ci < 2; ci++) {
        ctx2d.fillStyle = cols[ci]; var ox = ci ? x - 2 : x, oy = ci ? y - 2 : y, nx2 = ox, ny2 = oy;
        for (var si = 0; si < str.length; si++) {
            var ch = str[si]; if (ch === '&') { nx2 = ox; ny2 += 2 * sz * 12; continue; } if (ch === ' ') { nx2 += 12 * sz; continue; } var fd = font[ch]; if (!fd) { nx2 += 12 * sz; continue; }
            var g2 = 0; for (var fy = 0; fy < 7; fy++)for (var fx = 0; fx < 5; fx++) { if (fd[g2] === '1') ctx2d.fillRect(nx2 + 2 * fx * sz, ny2 + 2 * fy * sz, 3 * sz, 3 * sz); g2++; } nx2 += 12 * sz;
        }
    }
}
function drawHUD() {
    ctx2d.clearRect(0, 0, canvasHUD.width, canvasHUD.height);
    // ── REMOVED: stage text on canvas (already in HTML #stageBadge) ──
    // Only draw tuto text on canvas if no HTML overlay
    // The tutoOverlay HTML div handles tuto text now
    // Just draw small hint at bottom (desktop)
    if (!tutoT) {
        // nothing — controls shown in ctrl-bar HTML
    }
}

// ── Resize ───────────────────────────────────────────
function doResize() {
    var gc = document.getElementById('game');
    gc.width = window.innerWidth; gc.height = window.innerHeight;
    if (glOK) { gl.vW = gc.width; gl.vH = gc.height; }
    if (canvasHUD) { canvasHUD.width = gc.width; canvasHUD.height = gc.height; }
}
window.addEventListener('resize', doResize);

function tick() { frame++; drawScene(); drawHUD(); raf = requestAnimationFrame(tick); }

// ── Keyboard ─────────────────────────────────────────
document.addEventListener('keydown', function (e) {
    if (e.keyCode == 87 || e.keyCode == 38 || e.keyCode == 90) moveB = true;
    if (e.keyCode == 65 || e.keyCode == 37 || e.keyCode == 81) moveL = true;
    if (e.keyCode == 83 || e.keyCode == 40) moveF = true;
    if (e.keyCode == 68 || e.keyCode == 39) moveR = true;
});
document.addEventListener('keyup', function (e) {
    if (e.keyCode == 87 || e.keyCode == 38 || e.keyCode == 90) moveB = false;
    if (e.keyCode == 65 || e.keyCode == 37 || e.keyCode == 81) moveL = false;
    if (e.keyCode == 83 || e.keyCode == 40) moveF = false;
    if (e.keyCode == 68 || e.keyCode == 39) moveR = false;
    if (e.keyCode == 82) gameOver();
    if (e.keyCode == 77) sound = 1 - sound;
    if (e.keyCode == 32) selP = (selP + 1) % levels[lvl].starts.length;
});

// ── Mobile touch D-pad ───────────────────────────────
function holdBtn(flag, setOn) {
    // toggle the flag
    if (flag === 'F') moveF = setOn;
    if (flag === 'B') moveB = setOn;
    if (flag === 'L') moveL = setOn;
    if (flag === 'R') moveR = setOn;
}
function bindDpad(id, flag) {
    var el = document.getElementById(id); if (!el) return;
    el.addEventListener('touchstart', function (e) { e.preventDefault(); holdBtn(flag, true); }, { passive: false });
    el.addEventListener('touchend', function (e) { e.preventDefault(); holdBtn(flag, false); }, { passive: false });
    el.addEventListener('touchcancel', function (e) { holdBtn(flag, false); }, { passive: false });
}
bindDpad('dp-up', 'B');
bindDpad('dp-down', 'F');
bindDpad('dp-left', 'L');
bindDpad('dp-right', 'R');
var dpSwap = document.getElementById('dp-swap');
if (dpSwap) dpSwap.addEventListener('touchstart', function (e) { e.preventDefault(); selP = (selP + 1) % levels[lvl].starts.length; }, { passive: false });
var maRetry = document.getElementById('ma-retry');
if (maRetry) maRetry.addEventListener('touchstart', function (e) { e.preventDefault(); gameOver(); }, { passive: false });
var maMute = document.getElementById('ma-mute');
if (maMute) maMute.addEventListener('touchstart', function (e) { e.preventDefault(); sound = 1 - sound; }, { passive: false });

// ── Levels ───────────────────────────────────────────
function initLevels() {
    levels = {
        1: { width: 14, height: 8, starts: [{ x: 1, y: 4 }], end: { x: 11, y: 4 }, data: ['00000000000000', '33333333333300', '32222222222300', '32222220222300', '32222200222200', '32222220222300', '32222222222300', '33333333333300'], objects: [], triggers: [] },
        2: { width: 9, height: 6, starts: [{ x: 1, y: 1 }], end: { x: 6, y: 5 }, data: ['333333333', '322222223', '333333233', '000003230', '000003230', '000003230'], objects: [[6, 1]], triggers: [] },
        3: { width: 14, height: 8, starts: [{ x: 1, y: 4 }], end: { x: 11, y: 4 }, data: ['00000000000000', '33333333333300', '33333333333300', '33322222333300', '32223322221200', '33322222333300', '33333333333300', '33333333333300'], objects: [[7, 4]], triggers: [] },
        4: { width: 14, height: 8, starts: [{ x: 1, y: 4 }], end: { x: 11, y: 4 }, data: ['00000000000000', '33333333333300', '33333333333300', '33322222333300', '32222222211200', '33322232333300', '33333333333300', '33333333333300'], objects: [[4, 4], [6, 4], [7, 4]], triggers: [] },
        5: { width: 14, height: 8, starts: [{ x: 1, y: 4 }], end: { x: 11, y: 4 }, data: ['00000000000000', '33333333333300', '32222233333300', '33333222333300', '32223222221200', '32223333233300', '33322222233300', '33333333333300'], objects: [], triggers: [{ x: 1, y: 2, type: 1, on: [[10, 4, 1, 2]] }] },
        6: { width: 14, height: 8, starts: [{ x: 1, y: 4 }], end: { x: 11, y: 4 }, data: ['00000000000000', '33333333333300', '32222222233300', '33323232333300', '32222232322200', '32223232333300', '33322233333300', '33333333333300'], objects: [[2, 5], [5, 5]], triggers: [{ x: 1, y: 2, type: 2, on: [[8, 4, 3, 2]] }] },
        7: { width: 9, height: 7, starts: [{ x: 1, y: 1 }, { x: 4, y: 3 }], end: { x: 1, y: 5 }, data: ['222222222', '211111122', '222222122', '211112122', '222222122', '211111112', '222222222'], objects: [[6, 1]], triggers: [{ x: 1, y: 3, type: 2, on: [[7, 1, 2, 1]] }] },
        8: { width: 14, height: 8, starts: [{ x: 1, y: 3 }], end: { x: 9, y: 4 }, data: ['00000000000000', '55544044433300', '55504043333300', '55504043333300', '54444133333300', '54444043333300', '55544043333300', '55554044433300'], objects: [[4, 2], [1, 6]], triggers: [] },
        9: { width: 14, height: 8, starts: [{ x: 1, y: 1 }, { x: 1, y: 3 }], end: { x: 8, y: 2 }, data: ['33333333333300', '33333333333300', '33333435533300', '33333333333300', '33333333333300', '00000000000000', '00000000000000', '00000000000000'], objects: [[1, 2]], triggers: [{ x: 4, y: 2, type: 2, on: [[6, 2, 3, 4]] }] },
        10: { width: 14, height: 8, starts: [{ x: 2, y: 6 }, { x: 10, y: 2 }], end: { x: 5, y: 4 }, data: ['00000000000000', '33323332333000', '33323332333000', '33323332333000', '33323532333000', '33323332333000', '33323332333000', '33323332333000'], objects: [[1, 4], [9, 4]], triggers: [{ x: 1, y: 6, type: 2, on: [[3, 4, 2, 3], [7, 4, 2, 3]] }, { x: 9, y: 6, type: 2, on: [[3, 4, 2, 3], [7, 4, 2, 3]] }, { x: 4, y: 6, type: 3, on: [[5, 3, 1]] }, { x: 6, y: 6, type: 3, on: [[5, 3, 1]] }] },
        11: { width: 17, height: 12, starts: [{ x: 4, y: 6 }], end: { x: 16, y: 6 }, data: ['41111111111133333', '33333333333332223', '22222222222222323', '22222333333322223', '33333344444322233', '00000345554332220', '55555555554332225', '00000055554322220', '33333344444323233', '32222333333322223', '32322222222222223', '33333333333333333'], objects: [[9, 5], [9, 6], [9, 7]], triggers: [{ x: 15, y: 10, type: 3, on: [[16, 6, -1]] }, { x: 15, y: 9, type: 3, on: [[16, 6, -1]] }, { x: 14, y: 9, type: 3, on: [[16, 6, -1]] }] },
        12: { width: 9, height: 7, starts: [{ x: 5, y: 3 }], end: { x: 7, y: 3 }, data: ['111111111', '111111112', '111111012', '111111020', '111111012', '111111112', '111111111'], objects: [[4, 1, 2], [1, 2], [1, 3], [1, 4], [4, 5, 2]], triggers: [{ x: 5, y: 5, type: 2, on: [[5, 5, 1, 2]] }, { x: 5, y: 1, type: 2, on: [[5, 1, 1, 2]] }] },
        13: { width: 8, height: 7, starts: [{ x: 3, y: 4 }], end: { x: 7, y: 2 }, data: ['12222200', '22221100', '21111102', '12222101', '21111101', '22222122', '12222222'], objects: [[2, 2], [2, 4]], triggers: [{ x: 5, y: 5, type: 2, on: [[5, 5, 1, 2]] }, { x: 4, y: 1, type: 2, on: [[4, 1, 1, 2]] }, { x: 1, y: 4, type: 2, on: [[1, 4, 1, 2]] }] },
        14: { width: 16, height: 7, starts: [{ x: 1, y: 3 }], end: { x: 13, y: 3 }, data: ['0222222200002000', '0021111122202220', '0221222111222222', '0211111111222212', '0211121112222222', '0221121112002220', '0022222222000200'], objects: [[2, 2], [4, 3], [7, 3], [6, 4]], triggers: [{ x: 2, y: 5, type: 2, on: [[9, 3, 2, 1]] }, { x: 3, y: 5, type: 2, on: [[10, 3, 2, 1]] }, { x: 2, y: 4, type: 2, on: [[11, 3, 2, 1]] }, { x: 3, y: 4, type: 2, on: [[12, 3, 2, 1]] }] },
        15: { width: 15, height: 15, starts: [{ x: 0, y: 3 }], end: { x: 7, y: 10 }, data: ['222222000000000', '222222222022230', '332333222322230', '222222222022230', '333333222000100', '222222223000200', '333332223000200', '000000000002200', '000000333302200', '000000322333230', '000000322222230', '000000322333330', '000000333300000', '000000000000000', '000000000000000'], objects: [[2, 2, 2], [5, 3, 2], [6, 3], [7, 3], [12, 6]], triggers: [{ x: 2, y: 5, type: 2, on: [[2, 2, 2, 1]] }, { x: 0, y: 2, type: 2, on: [[9, 2, 3, 2]] }] },
        16: { width: 16, height: 16, starts: [{ x: 8, y: 7 }], end: { x: 7, y: 10 }, data: ['0000000000000000', '0004444444000000', '0004323334444400', '0004222223333400', '0004222222223400', '0004222222223400', '0004222333222400', '0004222323323400', '0004222322333400', '0004222222444400', '0004444344400000', '0000000000000000', '0000000000000000', '0000000000000000', '2222222222222222', '2222222222222222'], objects: [[5, 3, 2], [5, 4], [6, 4], [7, 3], [8, 4]], triggers: [] },
        17: { width: 10, height: 10, starts: [{ x: 1, y: 5 }, { x: 1, y: 6 }, { x: 1, y: 7 }], end: { x: 7, y: 8 }, data: ['0000000000', '0000000000', '0000000000', '3333233300', '2111111300', '2111111100', '2111111300', '2111133330', '2111113330', '2222133330'], objects: [[4, 8]], triggers: [{ x: 6, y: 5, type: 2, on: [[6, 5, 1, 2]] }, { x: 4, y: 3, type: 2, on: [[4, 3, 2, 3]] }] }
    };
}

// ── Boot ─────────────────────────────────────────────
function boot() {
    var gc = document.getElementById('game');
    canvasHUD = document.getElementById('HUD');
    ctx2d = canvasHUD.getContext('2d');
    doResize();
    gl = gc.getContext('webgl') || gc.getContext('experimental-webgl');
    if (!gl) { alert('WebGL not supported. Use Chrome or Firefox.'); return false; }
    gl.vW = gc.width; gl.vH = gc.height;
    if (!initShaders()) return false;
    initBuffers(); initTextures(); initLevels(); initGame();
    gl.clearColor(0.02, 0.02, 0.03, 1);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    glOK = true; return true;
}

var started = false;
function startGame() {
    if (started) return; started = true;
    if (!glOK && !boot()) { started = false; return; }
    document.getElementById('overlay').classList.add('hidden');
    if (raf) cancelAnimationFrame(raf);
    tick();
}
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('startBtn').addEventListener('touchstart', function (e) { e.preventDefault(); startGame(); }, { passive: false });
document.addEventListener('keydown', function () { if (!started) startGame(); }, { once: true });
window.addEventListener('load', function () { boot(); });
