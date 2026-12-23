// Cinematic image pipeline: HDR + MSAA scene -> bloom pyramid -> sun shafts, speed blur, filmic grade.
import * as THREE from 'three';
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4( position.xy, 0., 1. ); }';
export function makePost(R) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); quad.frustumCulled = false; sc.add(quad);
  const rt = (s = 0) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: s, depthBuffer: s >= 0 && s !== 0 }), LV = 5;
  let main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); const dn = [...Array(LV)].map(() => rt()), up = [...Array(LV)].map(() => rt());
  const m = (fs, un) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false });
  const T = () => ({ value: null }), px = () => ({ value: new THREE.Vector2() });
  const down = m(`varying vec2 u; uniform sampler2D t; uniform vec2 p; uniform float first; vec3 s( vec2 o ){ vec3 c = texture2D( t, u + o * p ).rgb; c = min( c, vec3( 12. ) ); if ( first > .5 ) { float l = max( c.r, max( c.g, c.b ) ); c *= smoothstep( .85, 1.9, l ); } return c; } void main(){ gl_FragColor = vec4( ( s( vec2(0.) ) * 4. + s( vec2(-1.,-1.) ) + s( vec2(1.,-1.) ) + s( vec2(-1.,1.) ) + s( vec2(1.,1.) ) ) / 8., 1. ); }`, { t: T(), p: px(), first: { value: 0 } });
  const upm = m(`varying vec2 u; uniform sampler2D t, b; uniform vec2 p; void main(){ vec3 c = vec3( 0. ); c += texture2D( t, u + vec2(-2.,0.)*p ).rgb + texture2D( t, u + vec2(2.,0.)*p ).rgb + texture2D( t, u + vec2(0.,2.)*p ).rgb + texture2D( t, u + vec2(0.,-2.)*p ).rgb; c += 2. * ( texture2D( t, u + vec2(-1.,1.)*p ).rgb + texture2D( t, u + vec2(1.,1.)*p ).rgb + texture2D( t, u + vec2(1.,-1.)*p ).rgb + texture2D( t, u + vec2(-1.,-1.)*p ).rgb ); gl_FragColor = vec4( texture2D( b, u ).rgb + c / 12. * .85, 1. ); }`, { t: T(), b: T(), p: px() });
  const U = { t: T(), bl: T(), sh: T(), sun: { value: new THREE.Vector3(.5, .7, 1) }, sunC: { value: new THREE.Color('#ffe2a0') }, bloom: { value: .5 }, speed: { value: 0 }, danger: { value: 0 }, flash: { value: 0 }, flashC: { value: new THREE.Color('#fff') }, exp: { value: 1 }, time: { value: 0 }, fade: { value: 0 }, asp: { value: 1.6 }, night: { value: 0 } };
  const fin = m(`varying vec2 u; uniform sampler2D t, bl, sh; uniform vec3 sun, sunC, flashC; uniform float bloom, speed, danger, flash, exp, time, fade, asp, night;
    vec3 aces( vec3 v ){ v = mat3( .59719,.07600,.02840, .35458,.90834,.13383, .04823,.01566,.83777 ) * v; vec3 a = v * ( v + .0245786 ) - .000090537, b = v * ( .983729 * v + .4329510 ) + .238081; v = a / b; return clamp( mat3( 1.60475,-.10208,-.00327, -.53108,1.10813,-.07276, -.07367,-.00605,1.07602 ) * v, 0., 1. ); }
    float h( vec2 p ){ return fract( sin( dot( p, vec2( 12.98, 78.23 ) ) ) * 43758.5 ); }
    void main(){ vec2 c = u - vec2( .5, .52 ); float r2 = dot( c, c ); vec3 col = texture2D( t, u ).rgb;
      if ( speed > .01 ) { float k = speed * smoothstep( .05, .4, r2 ) * .055, w = 1.; for ( int i = 1; i < 7; i++ ) { col += texture2D( t, u - c * k * float( i ) / 3. ).rgb; w += 1.; } col /= w; }
      col += texture2D( bl, u ).rgb * bloom;
      if ( sun.z > 0. ) { vec2 d = ( sun.xy - u ) / 22.; vec2 q = u + d * h( u + time ); float g = 0., w = 1.; for ( int i = 0; i < 22; i++ ) { vec3 s = texture2D( sh, q ).rgb; g += min( 2.2, max( s.r, s.b ) ) * w; w *= .945; q += d; } vec2 sd = ( sun.xy - u ) * vec2( asp, 1. ); col += sunC * g / 22. * .42 * sun.z * smoothstep( 1.25, .1, length( sd ) ); }
      col *= exp; col = aces( col * 1.28 ); col = pow( col, vec3( 1. / 2.2 ) );
      float l = dot( col, vec3( .3, .59, .11 ) ); col = mix( vec3( l ), col, 1.16 ); col = mix( col, col * col * ( 3. - 2. * col ), .32 ); col = mix( col * mix( vec3( .93, 1.0, 1.05 ), vec3( .9, .98, 1.1 ), night ), col * vec3( 1.04, 1.01, .95 ), smoothstep( .2, .8, l ) );
      float vg = smoothstep( .14, .62, r2 * 1.15 ); col *= 1. - vg * .5; float pulse = .75 + .25 * sin( time * 9. ); col = mix( col, vec3( .72, .05, .04 ), smoothstep( .1, .52, r2 ) * danger * pulse * .75 );
      col = mix( col, flashC, flash ); col *= 1. - fade; col += ( h( u * 700. + time ) - .5 ) / 160.; gl_FragColor = vec4( col, 1. ); }`, U);
  let W = 1, H = 1;
  const go = (mat, to) => { quad.material = mat; R.setRenderTarget(to); R.render(sc, cam); };
  return { U, size(w, h, msaa) { W = w; H = h; if (main.samples !== msaa) { main.dispose(); main = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: msaa }); } main.setSize(w, h); for (let i = 0; i < LV; i++) { const a = Math.max(2, w >> (i + 1)), b = Math.max(2, h >> (i + 1)); dn[i].setSize(a, b); up[i].setSize(a, b); } U.asp.value = w / h; },
    render(scene, camera) { R.setRenderTarget(main); R.clear(); R.render(scene, camera); let src = main.texture, sw = W, sh = H; for (let i = 0; i < LV; i++) { down.uniforms.t.value = src; down.uniforms.p.value.set(1 / sw, 1 / sh); down.uniforms.first.value = i ? 0 : 1; go(down, dn[i]); src = dn[i].texture; sw = dn[i].width; sh = dn[i].height; }
      let s = dn[LV - 1]; for (let i = LV - 2; i >= 0; i--) { upm.uniforms.t.value = s.texture; upm.uniforms.b.value = dn[i].texture; upm.uniforms.p.value.set(1 / s.width, 1 / s.height); go(upm, up[i]); s = up[i]; }
      U.t.value = main.texture; U.bl.value = up[0].texture; U.sh.value = up[1].texture; go(fin, null); } };
}
