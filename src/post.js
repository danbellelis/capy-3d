// Cinematic image pipeline: HDR + MSAA scene -> half-size colour+depth -> contact shadows, sun shafts, bloom, depth of field -> filmic grade.
import * as THREE from 'three';
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4( position.xy, 0., 1. ); }';
export function makePost(R) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); quad.frustumCulled = false; sc.add(quad);
  const rt = (type = THREE.HalfFloatType) => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false }), LV = 5;
  const mkMain = (w, h, s) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: s }); t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); return t; };
  let main = mkMain(4, 4, 4), fx = 2; const dn = [...Array(LV)].map(() => rt()), up = [...Array(LV)].map(() => rt()), half = rt(), ao = [rt(THREE.UnsignedByteType), rt(THREE.UnsignedByteType)], ray = rt(), soft = [rt(), rt()];
  const m = (fs, un, def) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: un, defines: def || {}, depthTest: false, depthWrite: false });
  const T = () => ({ value: null }), px = () => ({ value: new THREE.Vector2() });
  const down = m(`varying vec2 u; uniform sampler2D t; uniform vec2 p; uniform float first; vec3 s( vec2 o ){ vec3 c = texture2D( t, u + o * p ).rgb; c = min( c, vec3( 12. ) ); if ( first > .5 ) { float l = max( c.r, max( c.g, c.b ) ); c *= smoothstep( .95, 2.1, l ); } return c; } void main(){ gl_FragColor = vec4( ( s( vec2(0.) ) * 4. + s( vec2(-1.,-1.) ) + s( vec2(1.,-1.) ) + s( vec2(-1.,1.) ) + s( vec2(1.,1.) ) ) / 8., 1. ); }`, { t: T(), p: px(), first: { value: 0 } });
  const upm = m(`varying vec2 u; uniform sampler2D t, b; uniform vec2 p; void main(){ vec3 c = vec3( 0. ); c += texture2D( t, u + vec2(-2.,0.)*p ).rgb + texture2D( t, u + vec2(2.,0.)*p ).rgb + texture2D( t, u + vec2(0.,2.)*p ).rgb + texture2D( t, u + vec2(0.,-2.)*p ).rgb; c += 2. * ( texture2D( t, u + vec2(-1.,1.)*p ).rgb + texture2D( t, u + vec2(1.,1.)*p ).rgb + texture2D( t, u + vec2(1.,-1.)*p ).rgb + texture2D( t, u + vec2(-1.,-1.)*p ).rgb ); gl_FragColor = vec4( texture2D( b, u ).rgb + c / 12. * .85, 1. ); }`, { t: T(), b: T(), p: px() });
  // colour + linear depth, half size: feeds contact shadows, reflections, shafts and depth of field
  const halfM = m(`varying vec2 u; uniform sampler2D t, d; uniform vec2 nf; void main(){ float z = texture2D( d, u ).r; gl_FragColor = vec4( min( texture2D( t, u ).rgb, vec3( 40. ) ), nf.x * nf.y / ( nf.y - z * ( nf.y - nf.x ) ) ); }`, { t: T(), d: T(), nf: px() });
  const aoM = m(`varying vec2 u; uniform sampler2D t; uniform vec2 p, k; uniform float maxR;
    vec3 P( vec2 q ){ float d = texture2D( t, q ).a; return vec3( ( q * 2. - 1. ) * k * d, -d ); }
    void main(){ vec3 c = P( u ); float d = -c.z; if ( d > 85. ) { gl_FragColor = vec4( 1. ); return; }
      vec3 r = P( u + vec2( p.x, 0. ) ) - c, l = c - P( u - vec2( p.x, 0. ) ), a = P( u + vec2( 0., p.y ) ) - c, b = c - P( u - vec2( 0., p.y ) ); vec3 dx = abs( r.z ) < abs( l.z ) ? r : l, dy = abs( a.z ) < abs( b.z ) ? a : b; vec3 n = normalize( cross( dx, dy ) );
      float ph = fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( .06711056, .00583715 ) ) ) ) * 6.2832, s = 0.; float rad = min( maxR, .95 / ( d * k.y * 2. ) );
      for ( int i = 0; i < TAPS; i++ ) { float f = ( float( i ) + .5 ) / float( TAPS ), an = ph + float( i ) * 2.39996; vec2 o = vec2( cos( an ), sin( an ) ) * rad * f * vec2( k.y / k.x, 1. ); vec3 v = P( u + o ) - c; float q = dot( v, v ); s += max( 0., dot( v, n ) - .012 * d - .02 ) / ( q + .08 ) * smoothstep( 3.2, .4, q ); }
      float o = clamp( 1. - s * 1.75 / float( TAPS ), 0., 1. ); gl_FragColor = vec4( mix( o, 1., smoothstep( 45., 85., d ) ), min( d / 90., 1. ), 0., 1. ); }`, { t: T(), p: px(), k: px(), maxR: { value: .09 } }, { TAPS: 9 });
  const aoB = m(`varying vec2 u; uniform sampler2D t; uniform vec2 p; void main(){ vec2 c = texture2D( t, u ).rg; float s = c.r, w = 1.; for ( int i = 0; i < 12; i++ ) { float a = float( i ) * 2.39996, r = .7 + sqrt( float( i ) ) * .82; vec2 q = textureLod( t, u + vec2( cos( a ), sin( a ) ) * r * p, 0. ).rg; float k = max( 0., 1. - abs( q.g - c.g ) / ( c.g * .06 + .004 ) ); s += q.r * k; w += k; } gl_FragColor = vec4( s / w, c.g, 0., 1. ); }`, { t: T(), p: px() });
  const rayM = m(`varying vec2 u; uniform sampler2D t; uniform vec3 sun; uniform float asp, time; void main(){ float g = 0.; if ( sun.z > 0. ) { vec2 d = ( sun.xy - u ) / 26.; vec2 q = u + d * fract( 52.9829 * fract( dot( gl_FragCoord.xy, vec2( .0671, .00584 ) ) ) ); float w = 1.; for ( int i = 0; i < 26; i++ ) { vec4 s = textureLod( t, clamp( q, .002, .998 ), 0. ); float o = length( ( sun.xy - q ) * vec2( asp, 1. ) ); g += step( 380., s.a ) * smoothstep( .75, .0, o ) * w; w *= .955; q += d; } } gl_FragColor = vec4( g / 15. * smoothstep( 1.5, .15, length( ( sun.xy - u ) * vec2( asp, 1. ) ) ) ); }`, { t: T(), sun: { value: null }, asp: { value: 1 }, time: { value: 0 } });
  const softM = m(`varying vec2 u; uniform sampler2D t; uniform vec2 p; void main(){ vec4 c = vec4( 0. ); float w = 0.; for ( int i = 0; i < 16; i++ ) { float a = float( i ) * 2.39996, r = sqrt( float( i ) + .5 ) * 1.25; vec4 s = textureLod( t, u + vec2( cos( a ), sin( a ) ) * r * p, 0. ); float k = 1. + 1.5 * smoothstep( .8, 2.5, max( s.r, s.g ) ); c += vec4( min( s.rgb, vec3( 6. ) ), s.a ) * k; w += k; } gl_FragColor = c / w; }`, { t: T(), p: px() });
  const U = { t: T(), bl: T(), hf: T(), aoT: T(), rayT: T(), sf: T(), sun: { value: new THREE.Vector3(.5, .7, 1) }, sunC: { value: new THREE.Color('#ffe2a0') }, bloom: { value: .42 }, speed: { value: 0 }, danger: { value: 0 }, flash: { value: 0 }, flashC: { value: new THREE.Color('#fff') }, exp: { value: 1 }, time: { value: 0 }, fade: { value: 0 }, asp: { value: 1.6 }, night: { value: 0 }, dof: { value: new THREE.Vector3(0, 6, 1) }, shaft: { value: .5 } };
  rayM.uniforms.sun = U.sun;
  const FS = `varying vec2 u; uniform sampler2D t, bl, hf, aoT, rayT, sf; uniform vec3 sun, sunC, flashC, dof; uniform float bloom, speed, danger, flash, exp, time, fade, asp, night, shaft;
    vec3 aces( vec3 v ){ v = mat3( .59719,.07600,.02840, .35458,.90834,.13383, .04823,.01566,.83777 ) * v; vec3 a = v * ( v + .0245786 ) - .000090537, b = v * ( .983729 * v + .4329510 ) + .238081; v = a / b; return clamp( mat3( 1.60475,-.10208,-.00327, -.53108,1.10813,-.07276, -.07367,-.00605,1.07602 ) * v, 0., 1. ); }
    float h( vec2 p ){ return fract( sin( dot( p, vec2( 12.98, 78.23 ) ) ) * 43758.5 ); }
    void main(){ vec2 c = u - vec2( .5, .52 ); float r2 = dot( c, c ); vec3 col = texture2D( t, u ).rgb;
      #if FX > 0
        vec4 H = texture2D( hf, u ); vec3 d0 = col - H.rgb; col = max( col + clamp( d0, -.22 * col, .22 * col + .02 ) * .75, 0. );
        float ao = texture2D( aoT, u ).r; float lm = max( col.r, max( col.g, col.b ) ); ao = mix( ao, 1., smoothstep( 1., 2.6, lm ) ); col *= pow( vec3( ao ), vec3( 1.12, 1.02, .9 ) );
        vec4 Q = texture2D( sf, u ); float dz = H.a, co = 0.;
        if ( dof.x > .5 ) { co = smoothstep( .18, 1.1, ( dz - dof.y ) / dof.y ) * .95; co = max( co, smoothstep( .3, .75, 1. - dz / dof.y ) ); }
        else { co = max( smoothstep( 3.1, 1.3, dz ), smoothstep( 2.6, 1.3, Q.a ) * .85 ); co = max( co, smoothstep( 45., 190., dz ) * .5 * step( dz, 380. ) ); }
        col = mix( col, Q.rgb, co * dof.z );
      #endif
      if ( speed > .01 ) { float k = speed * smoothstep( .1, .5, r2 ) * .042, w = 1.; for ( int i = 1; i < 7; i++ ) { col += textureLod( t, u - c * k * float( i ) / 3., 0. ).rgb; w += 1.; } col /= w; }
      col += texture2D( bl, u ).rgb * bloom;
      #if FX > 0
        col += sunC * texture2D( rayT, u ).r * shaft;
      #endif
      col *= exp; col = aces( col * 1.22 ); col = pow( col, vec3( 1. / 2.2 ) );
      float l = dot( col, vec3( .3, .59, .11 ) ); col = mix( vec3( l ), col, 1.13 - .08 * smoothstep( .5, .9, l ) ); col = mix( col, col * col * ( 3. - 2. * col ), .42 ); col = mix( col * mix( vec3( .95, 1.0, 1.06 ), vec3( .9, .98, 1.12 ), night ), col * vec3( 1.035, 1.01, .965 ), smoothstep( .2, .8, l ) );
      float gm = smoothstep( .02, .34, col.g - max( col.r * .94, col.b ) ); col = mix( col, mix( vec3( dot( col, vec3( .3, .59, .11 ) ) ), col, .8 ) * vec3( .97, .93, 1.12 ), gm * .8 ); // calms neon greens only
      float vg = smoothstep( .2, .72, r2 * 1.15 ); col *= 1. - vg * .34; float pulse = .75 + .25 * sin( time * 9. ); col = mix( col, vec3( .72, .05, .04 ), smoothstep( .1, .52, r2 ) * danger * pulse * .75 );
      col = mix( col, flashC, flash ); col *= 1. - fade; col += ( h( u * 700. + time ) - .5 ) / 170.; gl_FragColor = vec4( col, 1. ); }`;
  const fin = [0, 1].map(k => m(FS, U, { FX: k }));
  let W = 1, H = 1;
  const go = (mat, to) => { quad.material = mat; R.setRenderTarget(to); R.render(sc, cam); };
  return { U, half, set fx(v) { fx = v; }, get fx() { return fx; },
    size(w, h, msaa) { W = w; H = h; if (main.samples !== msaa) { main.depthTexture.dispose(); main.dispose(); main = mkMain(w, h, msaa); } main.setSize(w, h); for (let i = 0; i < LV; i++) { const a = Math.max(2, w >> (i + 1)), b = Math.max(2, h >> (i + 1)); dn[i].setSize(a, b); up[i].setSize(a, b); } const a = Math.max(2, w >> 1), b = Math.max(2, h >> 1); half.setSize(a, b); ao.forEach(t => t.setSize(a, b)); ray.setSize(a >> 1 || 2, b >> 1 || 2); soft.forEach(t => t.setSize(a >> 1 || 2, b >> 1 || 2)); U.asp.value = rayM.uniforms.asp.value = w / h; },
    render(scene, camera) { R.setRenderTarget(main); R.clear(); R.render(scene, camera); let src = main.texture, sw = W, sh = H;
      if (fx) { halfM.uniforms.t.value = main.texture; halfM.uniforms.d.value = main.depthTexture; halfM.uniforms.nf.value.set(camera.near, camera.far); go(halfM, half); const ty = Math.tan(camera.fov * Math.PI / 360);
        aoM.uniforms.t.value = half.texture; aoM.uniforms.p.value.set(1 / half.width, 1 / half.height); aoM.uniforms.k.value.set(ty * camera.aspect, ty); go(aoM, ao[0]); aoB.uniforms.t.value = ao[0].texture; aoB.uniforms.p.value.set(1.35 / half.width, 1.35 / half.height); go(aoB, ao[1]);
        rayM.uniforms.t.value = half.texture; go(rayM, ray); softM.uniforms.t.value = half.texture; softM.uniforms.p.value.set(1.5 / half.width, 1.5 / half.height); go(softM, soft[0]); softM.uniforms.t.value = soft[0].texture; softM.uniforms.p.value.set(1 / soft[0].width, 1 / soft[0].height); go(softM, soft[1]); src = half.texture; sw = half.width; sh = half.height; }
      for (let i = 0; i < LV; i++) { down.uniforms.t.value = src; down.uniforms.p.value.set(1 / sw, 1 / sh); down.uniforms.first.value = i ? 0 : 1; go(down, dn[i]); src = dn[i].texture; sw = dn[i].width; sh = dn[i].height; }
      let s = dn[LV - 1]; for (let i = LV - 2; i >= 0; i--) { upm.uniforms.t.value = s.texture; upm.uniforms.b.value = dn[i].texture; upm.uniforms.p.value.set(1 / s.width, 1 / s.height); go(upm, up[i]); s = up[i]; }
      U.t.value = main.texture; U.bl.value = up[0].texture; U.hf.value = half.texture; U.aoT.value = ao[1].texture; U.rayT.value = ray.texture; U.sf.value = soft[1].texture; go(fin[fx ? 1 : 0], null); } };
}
