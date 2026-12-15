import * as T from 'three'
import { sin, cos, abs, tau, blend, reset, dusk, obj, grid } from './studio.js'

// A soft band of distant wooded headlands hides the finite edge of the playable sea.
export function horizon(out, cloud = { value: 0 }, warm = { value: 0 }, side = { value: 0 }) {
  reset(772)
  let geo = grid(684, 8, (u, t) => {
    let a = u * tau,
      r = 33 - 6 * t
    let h =
      3.5 +
      0.7 * cos(9 * a) +
      1.14 * cos(15 * a) +
      0.47 * sin(19 * a) +
      0.45 * sin(41 * a) +
      0.083 * sin(112 * a) +
      0.14 * abs(sin(143 * a))
    return [r * cos(a), h * cos(t * 1.58) - 0.03, r * sin(a), blend(0x69baa4, 0xc8e299, t)]
  })
  let hills = obj(
    out,
    geo,
    0xffffff,
    0,
    0,
    0,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  let foothills = new T.Mesh(geo, hills.material.clone())
  foothills.rotation.y = 1.46
  foothills.scale.set(0.813, 0.448, 0.813)
  out.add(foothills)
  const sky = new T.Mesh(
    new T.SphereGeometry(79, 44, 26),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { night: dusk, cloud, warm, side },
      vertexShader: `varying vec3 ray;
    void main(){ray=position;gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;}`,
      fragmentShader: `varying vec3 ray;uniform float night;uniform float cloud;uniform float warm;uniform float side;
    float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float layer(vec2 p){
      vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);
    }
    void main(){
     vec3 v=normalize(ray);
     float u=smoothstep(0.,.42,v.y);
     vec3 c=mix(vec3(1.,.863,.68),vec3(.19,.685,.995),u);
     c=mix(c,mix(vec3(.034,.053,.195),vec3(.019,.021,.105),u),night);
     vec2 p=v.xz/(max(.04,v.y)+.34);
     float pattern=.65*layer(p*1.9)+.24*layer(p*4.7)+.11*layer(p*9.5);
     vec3 sheet=mix(vec3(.57,.62,.66),vec3(.31,.37,.44),u);
     sheet*=.78+pattern*.48;
     c=mix(c,mix(sheet,vec3(.042,.062,.10)*(pattern+.50),night),smoothstep(.10,.94,cloud));
     float rim=1.-smoothstep(.03,.55,abs(v.y));
     float glow=clamp(.67+.33*v.x*side,0.,1.);
     c=mix(c,vec3(1.,.46,.30),warm*rim*glow*(1.-.65*cloud));
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`,
    }),
  )
  sky.renderOrder = 100
  out.add(sky)
  return (camera, night, overview) => {
    hills.visible = foothills.visible =
      !overview && camera.position.y < 16 && Math.hypot(camera.position.x, camera.position.z) < 22
    sky.position.copy(camera.position)
    hills.material.color.set(night ? 0x404776 : 0xbee9ee).lerp(new T.Color(night?0x303a4b:0x8fa2aa),cloud.value*.86)
    foothills.material.color.set(night ? 0x283868 : 0x73c8b4).lerp(new T.Color(night?0x303947:0x96a6ab),cloud.value*.9)
  }
}
