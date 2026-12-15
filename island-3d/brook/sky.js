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
    void main(){
     vec3 v=normalize(ray);
     float u=smoothstep(0.,.42,v.y);
     vec3 c=mix(vec3(1.,.863,.68),vec3(.19,.685,.995),u);
     c=mix(c,mix(vec3(.034,.053,.195),vec3(.019,.021,.105),u),night);
     c=mix(c,mix(mix(vec3(.84,.86,.88),vec3(.51,.58,.65),u),vec3(.09,.12,.20),night),cloud);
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
    hills.material.color.set(night ? 0x404776 : 0xbee9ee)
    foothills.material.color.set(night ? 0x283868 : 0x73c8b4)
  }
}
