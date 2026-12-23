// Global shader patches: the horizon curves away, the trail winds, and scenery instances wrap around in an endless loop.
import * as THREE from 'three';
export const G = { uBend: { value: new THREE.Vector2(0, 0) }, uScroll: { value: 0 }, uOff: { value: 14 }, uTime: { value: 0 }, uFogSun: { value: new THREE.Color('#ffd489') }, uSunV: { value: new THREE.Vector3(0, .3, -1) }, uN: { value: null }, uPrev: { value: null }, uPM: { value: new THREE.Matrix4() }, uSSR: { value: 0 }, uSkT: { value: new THREE.Color() }, uSkM: { value: new THREE.Color() }, uSkL: { value: new THREE.Color() }, uSkS: { value: new THREE.Color() } };
const C = THREE.ShaderChunk;
C.common += `
#ifdef VERTEX_UNI
#endif
`;
// Bend is applied in view space so lighting and shadows stay untouched.
C.project_vertex = `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mat4 iM = instanceMatrix;
  #ifdef WRAP
    iM[3].z = mod( iM[3].z + uScroll - uOff, WRAP ) - WRAP + uOff;
  #endif
  mvPosition = iM * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
#ifdef BEND
  float bz = max( 0.0, -mvPosition.z - 4.0 );
  mvPosition.y -= bz * bz * uBend.y; mvPosition.x += bz * bz * uBend.x;
#endif
gl_Position = projectionMatrix * mvPosition;`;
C.worldpos_vertex = `
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
  vec4 worldPosition = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    mat4 wM = instanceMatrix;
    #ifdef WRAP
      wM[3].z = mod( wM[3].z + uScroll - uOff, WRAP ) - WRAP + uOff;
    #endif
    worldPosition = wM * worldPosition;
  #endif
  worldPosition = modelMatrix * worldPosition;
#endif`;
// Fog that glows warm toward the sun and turns blue-green away from it.
C.fog_pars_vertex = `#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogV;\n#endif`;
C.fog_vertex = `#ifdef USE_FOG\n vFogDepth = - mvPosition.z; vFogV = mvPosition.xyz;\n#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogV; uniform vec3 uFogSun;\n#ifndef FOGSUN_DONE\n uniform vec3 uSunV;\n#endif\n uniform float fogNear; uniform float fogFar;\n#endif`;
C.fog_fragment = `#ifdef USE_FOG
 float ff = smoothstep( fogNear, fogFar, vFogDepth ); ff = 1.0 - (1.0-ff)*(1.0-ff*.35);
 float sg = pow( max( dot( normalize( vFogV ), uSunV ), 0.0 ), 9.0 );
 gl_FragColor.rgb = mix( gl_FragColor.rgb, mix( fogColor, uFogSun, sg ), ff );
#endif`;

/** Prepare a material for this world. opts: wrap (loop length), bend, vert/frag snippets, uniforms, key */
export function patch(mat, o = {}) {
  mat.defines = Object.assign({}, mat.defines, o.bend === false ? {} : { BEND: 1 }, o.wrap ? { WRAP: o.wrap.toFixed(1) } : {});
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, G, o.uniforms || {});
    sh.vertexShader = 'uniform vec2 uBend; uniform float uScroll; uniform float uOff; uniform float uTime;\n' + (o.vpars || '') + '\n' + sh.vertexShader;
    sh.fragmentShader = 'uniform float uTime;\n' + (o.fpars || '') + '\n' + sh.fragmentShader;
    if (o.vert) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vert);
    if (o.vertSkinned) sh.vertexShader = sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n' + o.vertSkinned);
    if (o.clip) sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + o.clip);
    if (o.color) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + o.color);
    if (o.rough) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.rough);
    if (o.norm) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.norm);
    if (o.light) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', o.light + '\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => (o.key || '') + JSON.stringify([o.wrap, o.bend, o.vert, o.vertSkinned, o.color, o.light, o.rough, o.norm, o.clip]);
  return mat;
}
