import { T, random, ball, lit, group, hoop, bake, white, cyan } from './art.js'
import { dims, M } from '../config/gameData.js'
export function skybox(scene) {
  const rng = random(2321),
    orbital = group(scene)
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      horizon: { value: new T.Color() },
      zenith: { value: new T.Color() },
      night: { value: 0 },
      tm: { value: 0 },
      realm: { value: 0 },
    },
    vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 dir;uniform vec3 horizon,zenith;uniform float tm,night,realm;
 void main(){vec3 d=normalize(dir);float h=d.y;
 vec3 c=mix(horizon,zenith,smoothstep(-.22,.46,h));
 c=mix(c,vec3(.003,.01,.15),smoothstep(.27,1.,h)*.86);
 c+=vec3(1.,.88,.58)*pow(max(dot(d,normalize(vec3(-.73,.47,-.91))),0.),54.)*.88;
 c=mix(c,vec3(.031,.017,.24),smoothstep(.01,.59,night));c=mix(c,vec3(.001,.002,.014),smoothstep(.47,1.,night));
 float v=h-.26-.094*sin(8.*d.x+tm*.32)-.08*cos(14.*d.z-tm*.25);
 if(realm>1.5)c+=vec3(.08,.36,.32)*exp(-abs(v)*13.)*(.6+.4*cos(d.x*110.));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
  const sky = new T.Mesh(new T.SphereGeometry(1600, 32, 24), mat)
  orbital.add(sky)
  const star = new T.InstancedMesh(
      new T.OctahedronGeometry(1),
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }),
      2200,
    ),
    obj = new T.Object3D()
  for (let k = 0; k < star.count; k++) {
    obj.position
      .set(rng() - 0.5, rng() - 0.5, rng() - 0.5)
      .normalize()
      .multiplyScalar(1300)
    obj.scale.setScalar(0.52 + rng() * 1.86)
    obj.updateMatrix()
    star.setMatrixAt(k, obj.matrix)
  }
  orbital.add(star)
  const clouds = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshLambertMaterial({ flatShading: true }),
    380,
  )
  scene.add(clouds)
  for (let k = 0; k < 76; k++) {
    const a = k * 2.4,
      r = 126 + rng() * 153,
      y = rng() * 105 - 55
    for (let i = -2; i <= 2; i++) {
      obj.position.set(Math.sin(a) * r + 8 * i, y + rng() * 2, Math.cos(a) * r)
      obj.scale.set(10 + rng() * 6, 5.5 + rng() * 6 - 1.52 * Math.abs(i), 10)
      obj.updateMatrix()
      clouds.setMatrixAt(k * 5 + i + 2, obj.matrix)
    }
  }
  const planet = group(orbital, 146, 59, -280)
  ball(planet, 0xff8149, 0, 0, 0, 28, 1, 1, 2)
  for (let j = 0; j < 3; j++) hoop(planet, lit([0xffb550, white, 0xffd359][j]), 0, 0, 0, 36 + j * 4, 1.45)
  planet.rotation.set(0.3, 0.12, 0.32)
  bake(planet, false)
  planet.traverse((m) => {
    if (m.isMesh) {
      m.material = m.material.clone()
      m.material.fog = false
    }
  })
  // View-space rim light and layered procedural cloud bands above the blue planet.
  const earth = new T.Mesh(
    new T.SphereGeometry(315, 96, 64),
    new T.ShaderMaterial({
      vertexShader: `varying vec3 p,n,v;
   void main(){p=position/315.;n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}`,
      fragmentShader: `varying vec3 p,n,v;
   float field(vec2 q){return sin(q.x+sin(q.y*1.43))*cos(q.y-sin(q.x))+sin(2.7*q.y+q.x)*.31+sin(4.7*q.x-q.y*6.2)*.13;}
   void main(){
    float f=clamp(dot(normalize(n),normalize(v)),0.,1.);
    vec2 uv=p.xz*14.;
    vec3 ocean=mix(vec3(.006,.047,.31),vec3(.014,.26,.74),p.y);
    vec3 c=mix(ocean,vec3(.03,.39,.34),smoothstep(.35,.41,field(uv)));
    float cloud=field(uv*vec2(1.75,4.3)+field(uv*.81))+field(uv*10.)*.28;
    c=mix(c,vec3(.74,.89,1.),.84*smoothstep(.32,.72,cloud));
    c=mix(c,vec3(.08,.7,1.),pow(1.-f,4.));
    c+=vec3(.72,1.,1.)*pow(1.-f,19.);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
    }),
  )
  orbital.add(earth)

  const hemi = new T.HemisphereLight(0xfffcff, 0xffe0de, 1.8),
    sun = new T.DirectionalLight(0xfff9e8, 2.02)
  scene.add(hemi, sun, sun.target)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 0.1, far: 115 })
  sun.shadow.normalBias = 0.033
  sun.shadow.bias = -0.00015
  scene.fog = new T.FogExp2(0xc6f7ff, 0.0047)
  return (t, c, p, dim) => {
    const h = Math.max(0, p.y * M),
      night = T.MathUtils.clamp(h / 1200, 0, 1),
      u = mat.uniforms,
      d = dims[dim]
    orbital.position.copy(c.position)
    u.horizon.value.set(d.light)
    u.zenith.value.set(d.sky)
    u.night.value = night
    u.tm.value = t
    u.realm.value = dim
    star.material.opacity = Math.max(dim * 0.34, night) * (0.85 + 0.15 * Math.sin(3 * t))
    clouds.rotation.y = t * 0.002
    clouds.material.color.set([white, 0xb482fa, 0x7455a2][dim])
    clouds.visible = night < 0.85
    scene.fog.color.set(d.light)
    scene.fog.density = 0.0043 * (1 - night)
    earth.visible = h > 640
    earth.rotation.y = t * 0.009
    // Keep the planet behind the entire playable stack while descending.
    earth.scale.setScalar(2.8)
    earth.position.y = -1124 + night * 131
    earth.material.depthWrite = false
    earth.renderOrder = -1
    sky.renderOrder = -2
    planet.rotation.y = t * 0.027
    hemi.intensity = 1.73 - 0.65 * night - 0.24 * dim
    sun.target.position.set(p.x, p.y, p.z)
    sun.position.set(p.x - 23, p.y + 41, p.z + 18)
  }
}
