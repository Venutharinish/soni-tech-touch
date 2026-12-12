import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type LabelPosition = { x: number; y: number; alpha: number }
export const partNames = ['Motherboard', 'Processor', 'Memory (RAM)', 'SSD storage', 'Cooling system', 'Battery'] as const

const LIME = 0xc1ef43
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const phase = (p: number, a: number, b: number) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t) }
const mix = THREE.MathUtils.lerp

export function createLaptopScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture
  scene.environmentIntensity = .5
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100)
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 6, 4)
  const rim = new THREE.DirectionalLight(LIME, 2.4); rim.position.set(-5, 2, -4)
  scene.add(key, rim)

  const metal = new THREE.MeshStandardMaterial({ color: 0xaab1b6, metalness: 1, roughness: .28 })
  const dark = new THREE.MeshStandardMaterial({ color: 0x0c0f0e, metalness: .4, roughness: .55 })
  const keycap = new THREE.MeshStandardMaterial({ color: 0x15191a, metalness: .2, roughness: .6 })
  const board = new THREE.MeshStandardMaterial({ color: 0x17402a, metalness: .35, roughness: .5 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xb79a55, metalness: 1, roughness: .35 })
  const glow = new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false })

  const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = .02) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, h / 2.2, w / 2.2, d / 2.2)), m)
    mesh.position.set(x, y, z)
    return mesh
  }
  const laptop = new THREE.Group()
  scene.add(laptop)

  // Bottom shell
  const bottom = new THREE.Group()
  bottom.add(box(4.4, .06, 3, metal, 0, -.1, 0, .03))
  for (const x of [-2.17, 2.17]) bottom.add(box(.06, .12, 3, metal, x, -.04, 0))
  for (const z of [-1.47, 1.47]) bottom.add(box(4.4, .12, .06, metal, 0, -.04, z))

  // Internals
  const mainboard = new THREE.Group()
  mainboard.add(box(3.9, .04, 1.55, board, 0, 0, -.55))
  for (let i = 0; i < 46; i++) {
    const x = -1.85 + ((i * 37) % 100) / 100 * 3.7, z = -1.27 + ((i * 61) % 100) / 100 * 1.4
    mainboard.add(box(.06 + (i % 4) * .03, .035, .05 + (i % 3) * .025, i % 7 ? dark : gold, x, .035, z, .005))
  }
  const processor = new THREE.Group()
  processor.add(box(.55, .06, .55, gold), box(.4, .07, .4, metal, 0, .03, 0))
  processor.position.set(-.35, .06, -.65)
  const memory = new THREE.Group()
  for (const z of [-.14, .14]) {
    memory.add(box(1.05, .035, .22, board, 0, 0, z))
    for (let i = 0; i < 4; i++) memory.add(box(.18, .04, .14, dark, -.36 + i * .24, .03, z, .008))
    memory.add(box(1.0, .012, .025, gold, 0, .02, z + .1, .004))
  }
  memory.position.set(.75, .08, -.62)
  const storage = new THREE.Group()
  storage.add(box(1.15, .035, .32, dark), box(.3, .04, .24, metal, -.28, .03, 0), box(.3, .04, .24, metal, .12, .03, 0), box(.05, .02, .3, gold, .55, .025, 0, .004))
  storage.position.set(.75, .08, -.05)
  const cooling = new THREE.Group()
  const fans: THREE.Group[] = []
  for (const x of [-1.45, 1.55]) {
    const fan = new THREE.Group()
    for (let i = 0; i < 11; i++) {
      const blade = box(.24, .025, .06, metal)
      blade.position.set(Math.cos(i / 11 * Math.PI * 2) * .2, 0, Math.sin(i / 11 * Math.PI * 2) * .2)
      blade.rotation.y = -i / 11 * Math.PI * 2 + .5
      fan.add(blade)
    }
    fan.add(new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .07, 24), dark))
    fan.position.set(x, .08, -.75)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.38, .035, 10, 40), dark)
    ring.rotation.x = Math.PI / 2; ring.position.copy(fan.position)
    cooling.add(fan, ring); fans.push(fan)
  }
  const copper = new THREE.MeshStandardMaterial({ color: 0xb5764a, metalness: 1, roughness: .3 })
  for (const dz of [-.08, .08]) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.2, .14, -.95 + dz), new THREE.Vector3(-.4, .14, -.65 + dz), new THREE.Vector3(.4, .14, -1.05 + dz), new THREE.Vector3(1.3, .14, -.9 + dz)])
    cooling.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .035, 8), copper))
  }
  const battery = new THREE.Group()
  for (let i = 0; i < 3; i++) battery.add(box(1.22, .09, 1.05, dark, -1.27 + i * 1.27, 0, .7, .05))
  battery.add(box(3.4, .012, .03, glow, 0, .055, .25, .004))

  // Light travelling through the components
  const trace = new THREE.CatmullRomCurve3([[-1.6, .5], [-.35, -.65], [.75, -.62], [.75, -.05], [.1, .6], [-1.2, .55]].map(([x, z]) => new THREE.Vector3(x, 0, z)), true)
  const pulses = Array.from({ length: 14 }, () => new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 10), glow))
  const pulseGroup = new THREE.Group(); pulseGroup.add(...pulses)

  // Keyboard deck
  const deck = new THREE.Group()
  deck.add(box(4.4, .07, 3, metal, 0, .06, 0, .03))
  deck.add(box(3.9, .012, 1.45, dark, 0, .097, -.45, .004))
  // A full keyboard: key widths are in units, with printed legends on top
  const rows: [string, number][][] = [
    'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 del'.split(' ').map(k => [k, k === 'esc' ? 2 : 1]),
    [...'` 1 2 3 4 5 6 7 8 9 0 - ='.split(' ').map(k => [k, 1] as [string, number]), ['backspace', 2]],
    [['tab', 1.5], ...'Q W E R T Y U I O P [ ]'.split(' ').map(k => [k, 1] as [string, number]), ['\\', 1.5]],
    [['caps', 1.8], ...'A S D F G H J K L ; \''.split(' ').map(k => [k, 1] as [string, number]), ['enter', 2.2]],
    [['shift', 2.3], ...'Z X C V B N M , . /'.split(' ').map(k => [k, 1] as [string, number]), ['shift', 2.7]],
    [['ctrl', 1.25], ['fn', 1.25], ['alt', 1.25], ['', 6], ['alt', 1.25], ['\u25C0', 1.33], ['\u25B2', 1.34], ['\u25B6', 1.33]],
  ]
  const unit = 3.8 / 15, pitch = .225
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(1, .035, 1, 3, .012), keycap, rows.flat().length)
  const legend = document.createElement('canvas'); legend.width = 1520; legend.height = 540
  const lg = legend.getContext('2d')!
  lg.fillStyle = '#cfe9a0'; lg.textAlign = 'center'; lg.textBaseline = 'middle'
  const spot = new THREE.Object3D()
  let n = 0
  rows.forEach((row, r) => {
    let x = 0
    row.forEach(([label, w]) => {
      spot.position.set(-1.9 + (x + w / 2) * unit, .115, -1.12 + (r + .5) * pitch)
      spot.scale.set(w * unit - .03, 1, pitch - .03)
      spot.updateMatrix(); keys.setMatrixAt(n++, spot.matrix)
      lg.font = `500 ${label.length > 1 ? 24 : 34}px system-ui, sans-serif`
      lg.fillText(label, (x + w / 2) * 1520 / 15, (r + .5) * 90)
      x += w
    })
  })
  const legendTexture = new THREE.CanvasTexture(legend); legendTexture.colorSpace = THREE.SRGBColorSpace; legendTexture.anisotropy = 8
  const legends = new THREE.Mesh(new THREE.PlaneGeometry(3.8, pitch * 6), new THREE.MeshBasicMaterial({ map: legendTexture, transparent: true, depthWrite: false }))
  legends.rotation.x = -Math.PI / 2; legends.position.set(0, .134, -1.12 + pitch * 3)
  const trackpad = new THREE.MeshStandardMaterial({ color: 0x858c92, metalness: .85, roughness: .2 })
  deck.add(keys, legends, box(1.6, .008, .95, trackpad, 0, .1, .83, .004))
  // Hinge barrel and side ports
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, 3.5, 24), dark)
  barrel.rotation.z = Math.PI / 2; barrel.position.set(0, .1, -1.49)
  deck.add(barrel)
  for (const side of [-2.205, 2.205]) for (const [z, len] of [[-.8, .22], [-.45, .14], [-.2, .14]]) deck.add(box(.012, .03, len, dark, side, .06, z, .003))

  // Lid with display, hinged at the back edge
  const hinge = new THREE.Group()
  const lid = new THREE.Group()
  lid.add(box(4.4, .07, 3, metal, 0, .035, 1.5, .03))
  const art = document.createElement('canvas'); art.width = 1024; art.height = 660
  const g = art.getContext('2d')!
  g.fillStyle = '#03150d'; g.fillRect(0, 0, 1024, 660)
  const haze = g.createRadialGradient(640, 330, 20, 640, 330, 620)
  haze.addColorStop(0, '#2f6b1c'); haze.addColorStop(1, '#03150d')
  g.fillStyle = haze; g.fillRect(0, 0, 1024, 660)
  g.globalCompositeOperation = 'lighter'
  for (const [y, lift, hue] of [[470, -250, 82], [250, 260, 96]]) {
    for (let i = 0; i < 110; i++) {
      g.strokeStyle = `hsla(${hue - i / 6},85%,${38 + i / 5}%,.07)`; g.lineWidth = 2 + (i % 5)
      g.beginPath(); g.moveTo(-40, y + i * .9)
      g.bezierCurveTo(260 + i, y + lift - i * 1.4, 660 - i, y - lift * .8 + i * 1.8, 1070, y + lift * .3 - i * .7)
      g.stroke()
    }
  }
  const texture = new THREE.CanvasTexture(art); texture.colorSpace = THREE.SRGBColorSpace
  const screenMaterial = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
  const bezel = box(4.3, .01, 2.9, dark, 0, -.002, 1.5, .003)
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.12, 2.66), screenMaterial)
  screen.rotation.x = Math.PI / 2; screen.position.set(0, -.012, 1.5)
  lid.add(bezel, screen, box(.05, .006, .05, keycap, 0, -.012, 2.89, .002))
  hinge.position.set(0, .12, -1.5); hinge.add(lid)

  mainboard.position.y = -.05; processor.position.y = -.01; memory.position.y = -.01; storage.position.y = -.02; cooling.position.y = -.15; battery.position.y = -.04
  laptop.add(bottom, battery, mainboard, processor, memory, storage, cooling, pulseGroup, deck, hinge)

  const parts: [THREE.Object3D, THREE.Vector3][] = [
    [mainboard, new THREE.Vector3(0, .42, 0)], [processor, new THREE.Vector3(-.2, 1.15, -.1)], [memory, new THREE.Vector3(.55, .95, -.15)],
    [storage, new THREE.Vector3(.85, .72, .35)], [cooling, new THREE.Vector3(-.95, .55, -.1)], [battery, new THREE.Vector3(0, .25, .8)],
  ]
  const home = parts.map(([part]) => part.position.clone())
  const anchors = [new THREE.Vector3(-1.5, 0, .05), new THREE.Vector3(0, .1, 0), new THREE.Vector3(.3, .08, 0), new THREE.Vector3(.5, .08, 0), new THREE.Vector3(-1.55, .15, -.75), new THREE.Vector3(1.6, .08, .9)]

  let width = 1, height = 1
  function resize() {
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  function render(p: number, time: number): LabelPosition[] {
    const emerge = phase(p, 0, .18), open = phase(p, .18, .36), explode = phase(p, .4, .55) - phase(p, .8, .92), shut = phase(p, .92, 1)
    hinge.rotation.x = -mix(.01, 1.87, open - shut * .25)
    screenMaterial.color.setScalar(phase(p, .24, .38) * (1 - explode))
    // The lid and deck lift away to show the inside
    deck.position.set(0, explode * 2.0, -explode * .25)
    hinge.position.set(0, .12 + explode * 2.25, -1.5 - explode * .8)
    bottom.position.y = -explode * .35
    parts.forEach(([part, offset], i) => part.position.copy(home[i]).addScaledVector(offset, explode))
    fans.forEach(fan => { fan.rotation.y = time * 5 })
    const power = phase(p, .6, .68) - phase(p, .8, .86)
    pulseGroup.visible = power > 0
    pulses.forEach((dot, i) => { trace.getPointAt((i / pulses.length + time * .12) % 1, dot.position); dot.position.y = .09 + explode * .6; dot.scale.setScalar(power) })
    laptop.rotation.y = mix(-.9, .45, phase(p, 0, .4)) - phase(p, .4, .6) * .75 - phase(p, .82, 1) * .2
    laptop.position.y = -explode * .95 - open * .35 * (1 - explode)
    const fit = Math.max(1, 1.45 / camera.aspect)
    const distance = (mix(13.5, 10.5, emerge) + explode * 4) * fit
    const tilt = mix(.22, .42, emerge) + explode * .12
    camera.position.set(0, Math.sin(tilt) * distance, Math.cos(tilt) * distance)
    camera.lookAt(0, .25, 0)
    renderer.toneMappingExposure = mix(.12, 1, emerge)
    renderer.render(scene, camera)

    const alpha = phase(p, .52, .58) - phase(p, .78, .82)
    return parts.map(([part], i) => {
      const v = part.localToWorld(anchors[i].clone().sub(i > 0 && i < 4 ? new THREE.Vector3() : home[i])).project(camera)
      return { x: (v.x + 1) / 2 * width, y: (1 - v.y) / 2 * height, alpha }
    })
  }

  function dispose() {
    scene.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose() } })
    texture.dispose(); legendTexture.dispose(); pmrem.dispose(); renderer.dispose()
  }
  resize()
  return { render, resize, dispose }
}
