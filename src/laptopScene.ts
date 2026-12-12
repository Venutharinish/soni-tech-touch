import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'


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

  bottom.add(box(4.3, .1, 2.9, dark, 0, -.02, 0))
  laptop.add(bottom, deck, hinge)

  let width = 1, height = 1
  function resize() {
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  function render(p: number) {
    const emerge = phase(p, 0, .3), open = phase(p, .2, .65), turn = phase(p, .65, 1)
    hinge.rotation.x = -mix(.01, 1.87, open)
    screenMaterial.color.setScalar(phase(p, .35, .65))
    laptop.rotation.y = mix(-.8, .45, phase(p, 0, .7)) - turn * .8
    laptop.position.y = -open * .35
    const distance = mix(13, 10.5, emerge) * Math.max(1, 1.45 / camera.aspect)
    const tilt = mix(.22, .42, emerge)
    camera.position.set(0, Math.sin(tilt) * distance, Math.cos(tilt) * distance)
    camera.lookAt(0, .25, 0)
    renderer.toneMappingExposure = mix(.12, 1, emerge)
    renderer.render(scene, camera)
  }

  function dispose() {
    scene.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose() } })
    texture.dispose(); legendTexture.dispose(); pmrem.dispose(); renderer.dispose()
  }
  resize()
  return { render, resize, dispose }
}
