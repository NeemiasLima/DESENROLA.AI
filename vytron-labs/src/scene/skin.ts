import { Color, MeshPhysicalMaterial, ShaderChunk, Vector2, type Texture } from 'three'

/**
 * Physically based skin on top of MeshPhysicalMaterial.
 * Two changes to the direct light, both standard practice for real-time skin:
 *  - red scatters furthest, so its shading uses the smooth surface normal and wraps past the terminator,
 *    while green and blue keep the pores and creases;
 *  - a second, tighter specular lobe for the oily layer.
 */
export function createSkin(maps: { map: Texture; normalMap: Texture; orm: Texture }) {
  const m = new MeshPhysicalMaterial({
    map: maps.map,
    color: new Color(0.92, 1.0, 1.14), // pulls the bake a touch away from orange
    normalMap: maps.normalMap,
    normalScale: new Vector2(1.45, 1.45),
    aoMap: maps.orm,
    aoMapIntensity: 1,
    roughnessMap: maps.orm,
    roughness: 1,
    metalness: 0,
    ior: 1.4,
    specularIntensity: 0.85,
    sheen: 0.10,
    sheenRoughness: 0.55,
    sheenColor: new Color('#ffb59a'),
    envMapIntensity: 1,
  })
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        vec3 gSmoothNormal;`,
      )
      .replace(
        '#include <lights_fragment_begin>',
        `gSmoothNormal = normalize(mix(normal, nonPerturbedNormal, 0.75));
        #include <lights_fragment_begin>`,
      )
      .replace('#include <lights_physical_pars_fragment>', SKIN_LIGHT)
  }
  m.customProgramCacheKey = () => 'vytron-skin'
  return m
}

const SKIN_LIGHT = ShaderChunk.lights_physical_pars_fragment.replace(
  'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',
  /* glsl */ `
  {
    float nS = dot(gSmoothNormal, directLight.direction);
    float nD = dot(geometryNormal, directLight.direction);
    vec3 wrap = vec3(0.20, 0.08, 0.045);
    vec3 nl = vec3(mix(nD, nS, 0.55), mix(nD, nS, 0.22), mix(nD, nS, 0.10));
    vec3 sss = clamp((nl + wrap) / ((1.0 + wrap) * (1.0 + wrap)), 0.0, 1.0);
    // warm bleed exactly at the terminator
    float edge = smoothstep(-0.30, 0.02, nS) * (1.0 - smoothstep(0.02, 0.42, nS));
    sss += vec3(0.034, 0.006, 0.002) * edge;
    reflectedLight.directDiffuse += sss * directLight.color * diffuseBRDF * (1.0 - F);
    PhysicalMaterial oil = material;
    oil.roughness = clamp(material.roughness * 0.62, 0.16, 1.0);
    reflectedLight.directSpecular += irradiance * 0.10 * BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, oil);
  }`,
)
