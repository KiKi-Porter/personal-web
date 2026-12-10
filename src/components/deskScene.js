import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const matte = (color, roughness = 0.69, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })

function mesh(parent, geometry, material, x, y, z) {
  const part = new THREE.Mesh(geometry, material)
  part.position.set(x, y, z)
  part.castShadow = true
  part.receiveShadow = true
  parent.add(part)
  return part
}

function box(parent, material, width, height, depth, x, y, z, radius = 0.055) {
  return mesh(parent, new RoundedBoxGeometry(width, height, depth, 2, radius), material, x, y, z)
}

function cylinder(parent, material, radius, height, x, y, z, top = radius) {
  return mesh(parent, new THREE.CylinderGeometry(top, radius, height, 32), material, x, y, z)
}

function tube(parent, material, points, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)))
  return mesh(parent, new THREE.TubeGeometry(curve, 30, radius, 8, false), material, 0, 0, 0)
}

function ellipsoid(parent, material, x, y, z, width, height, depth) {
  const part = mesh(parent, new THREE.SphereGeometry(1, 24, 14), material, x, y, z)
  part.scale.set(width, height, depth)
  return part
}

function group(parent, x, y, z, angle = 0) {
  const object = new THREE.Group()
  object.position.set(x, y, z)
  object.rotation.y = angle
  parent.add(object)
  return object
}

function codeEditorTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 650
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#111923'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#202b38'
  ctx.fillRect(0, 0, canvas.width, 46)
  ctx.fillStyle = '#e16d66'
  ctx.beginPath(); ctx.arc(20, 23, 7, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#e3ba67'
  ctx.beginPath(); ctx.arc(44, 23, 7, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#70bd8c'
  ctx.beginPath(); ctx.arc(68, 23, 7, 0, Math.PI * 2); ctx.fill()
  ctx.font = '17px system-ui, sans-serif'
  ctx.fillStyle = '#a7b3c2'
  ctx.fillText('hobby-desk.jsx', 104, 29)
  ctx.fillStyle = '#2a3746'
  ctx.fillRect(0, 46, 52, 604)
  ctx.fillStyle = '#8290a0'
  ctx.font = '23px ui-monospace, monospace'
  const code = [
    ['import { Canvas } from "@react-three/fiber"', '#c792ea'],
    ['import { DeskObject } from "./DeskObject"', '#c792ea'],
    ['', '#d6deeb'],
    ['const material = {', '#82aaff'],
    ['  color: "#876045",', '#ecc48d'],
    ['  roughness: 0.68,', '#addb67'],
    ['}', '#d6deeb'],
    ['', '#d6deeb'],
    ['export default function Workbench({ objects }) {', '#82aaff'],
    ['  return (', '#c792ea'],
    ['    <Canvas shadows camera={{ position: [1, 10, 12] }}>', '#addb67'],
    ['      <ambientLight intensity={0.6} />', '#addb67'],
    ['      <directionalLight position={[-4, 8, 2]} castShadow />', '#addb67'],
    ['      {objects.map((item) => (', '#d6deeb'],
    ['        <DeskObject key={item.id} item={item} material={material} />', '#ecc48d'],
    ['      ))}', '#d6deeb'],
    ['    </Canvas>', '#addb67'],
    ['  )', '#c792ea'],
    ['}', '#d6deeb'],
  ]
  let lineY = 89
  code.forEach(([text, color], index) => {
    ctx.fillStyle = '#627080'
    ctx.textAlign = 'right'
    ctx.fillText(String(index + 1).padStart(2, '0'), 42, lineY)
    ctx.textAlign = 'left'
    ctx.fillStyle = color
    ctx.fillText(text, 72, lineY)
    lineY += 28
  })
  ctx.fillStyle = 'rgba(111, 151, 176, .2)'
  ctx.fillRect(67, 292, 706, 25)
  ctx.fillStyle = '#52d6ae'
  ctx.fillRect(74, 610, 7, 18)
  ctx.fillStyle = '#202b38'
  ctx.fillRect(0, 628, 1200, 22)
  ctx.fillStyle = '#91a0b1'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText('Ln 14, Col 1     Spaces: 2     UTF-8     JavaScript JSX', 70, 644)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function woodMaterial() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  let seed = 29
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  ctx.fillStyle = '#876045'
  ctx.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 790; i++) {
    const y = random() * 512
    const start = random() * 1170 - 150
    const length = 45 + random() * 900
    const bend = (random() - 0.5) * 12
    ctx.strokeStyle = random() < 0.48 ? `rgba(49,26,17,${random() * 0.19})` : `rgba(235,180,128,${random() * 0.21})`
    ctx.lineWidth = 0.3 + random() * 2
    ctx.beginPath()
    ctx.moveTo(start, y)
    ctx.bezierCurveTo(start + length * 0.36, y + bend, start + length * 0.66, y - bend, start + length, y)
    ctx.stroke()
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return new THREE.MeshStandardMaterial({ map, roughness: 0.66 })
}

export function createDesk(scene, requestRender) {
  const ink = matte(0x212a2b)
  const graphite = matte(0x323e3d)
  const silver = matte(0xaab6ae, 0.33, 0.6)
  const paper = matte(0xf0dcb8)
  const ivory = matte(0xf0e2ca)
  const green = matte(0x435b4b)
  const blue = matte(0x395664)
  const orange = matte(0xbb5339)
  const darkGreen = matte(0x304139)
  const wood = woodMaterial()
  const textureLoader = new THREE.TextureLoader()
  const photo = (path) => {
    const map = textureLoader.load(`${import.meta.env.BASE_URL}hobbies/${path}`, requestRender, undefined, requestRender)
    map.colorSpace = THREE.SRGBColorSpace
    return map
  }

  const desk = group(scene, 0, 0, 0)
  box(desk, wood, 12.5, 0.34, 7.35, 0, -0.17, 0, 0.14)
  box(desk, matte(0x503c32), 12.1, 0.14, 6.95, 0, -0.39, 0, 0.1)
  box(desk, matte(0x364640), 6.15, 0.045, 3.85, 0.15, 0.025, 0.46, 0.17)

  const books = group(desk, -4.47, 0, -1.4, 0.17)
  ;[green, orange, blue].forEach((cover, i) => {
    const book = group(books, i * 0.09, 0.09 + i * 0.23, 0, i * -0.12)
    box(book, paper, 1.49, 0.19, 1.98, 0, 0, 0)
    box(book, cover, 1.62, 0.045, 2.09, 0, 0.1, 0)
    box(book, cover, 1.62, 0.045, 2.09, 0, -0.09, 0)
    box(book, cover, 0.14, 0.21, 2.08, -0.77, 0, 0)
    for (const z of [-0.65, 0.73]) box(book, silver, 0.11, 0.22, 0.026, -0.78, 0, z, 0.012)
    if (i === 2) {
      const coverArt = mesh(book, new THREE.PlaneGeometry(1.19, 1.73), new THREE.MeshStandardMaterial({ map: photo('reading/dune.webp'), roughness: 0.9 }), 0.06, 0.126, 0)
      coverArt.rotation.x = -Math.PI / 2
      coverArt.castShadow = false
    }
  })

  const headphones = group(desk, -4.02, 0.22, 2.15)
  headphones.rotation.set(-Math.PI / 2, -0.24, 0, 'YXZ')
  const cushion = matte(0x6d7774, 0.92)
  const cupMetal = matte(0x64716d, 0.34, 0.58)
  // Upholstered over-ear cups with visible pad, outer shell, hinge, and a padded arch.
  tube(headphones, ink, [[-0.79, 0.37, -0.04], [-0.8, 0.72, -0.02], [-0.62, 1.04, -0.02], [-0.32, 1.22, -0.02], [0, 1.27, -0.02], [0.32, 1.22, -0.02], [0.62, 1.04, -0.02], [0.8, 0.72, -0.02], [0.79, 0.37, -0.02]], 0.11)
  tube(headphones, cushion, [[-0.67, 0.48, 0.08], [-0.66, 0.79, 0.08], [-0.47, 1.02, 0.08], [0, 1.14, 0.08], [0.47, 1.02, 0.08], [0.66, 0.79, 0.08], [0.67, 0.48, 0.08]], 0.052)
  for (const side of [-1, 1]) {
    const cup = group(headphones, side * 0.79, 0.35, 0.02, side * -0.12)
    ellipsoid(cup, ink, 0, 0, 0, 0.32, 0.45, 0.23)
    ellipsoid(cup, cupMetal, 0, 0, 0.13, 0.272, 0.382, 0.137)
    ellipsoid(cup, ink, 0, 0, 0.256, 0.2, 0.29, 0.039)
    const pad = mesh(cup, new THREE.TorusGeometry(0.175, 0.062, 16, 48), cushion, 0, 0, 0.28)
    pad.scale.set(1, 1.42, 1.18)
    cylinder(cup, silver, 0.105, 0.06, 0, 0.39, -0.01, 0.105).rotation.z = Math.PI / 2
    const cable = tube(cup, graphite, [[side * -0.06, -0.32, 0.14], [side * -0.08, -0.48, 0.12], [side * -0.1, -0.64, 0.16]], 0.022)
    cable.castShadow = false
  }

  const monitor = group(desk, 0.04, 0, -1.86, 0.02)
  box(monitor, graphite, 1.66, 0.10, 0.91, 0, 0.07, 0.17, 0.1)
  box(monitor, silver, 0.28, 0.79, 0.2, 0, 0.47, 0.02)
  box(monitor, ink, 4.54, 2.59, 0.2, 0, 1.76, 0, 0.1)
  const screen = mesh(monitor, new THREE.PlaneGeometry(4.26, 2.31), new THREE.MeshBasicMaterial({ map: codeEditorTexture() }), 0, 1.8, 0.112)
  screen.castShadow = false
  screen.receiveShadow = false
  box(monitor, matte(0x77c8a5), 0.09, 0.02, 0.018, 2.03, 0.55, 0.105, 0.007)

  const moviePoster = group(desk, 3.78, 0, -2.97, -0.12)
  moviePoster.scale.setScalar(1.22)
  box(moviePoster, matte(0x493e35), 1.12, 1.56, 0.13, 0, 0.82, 0, 0.065)
  box(moviePoster, matte(0xf1e6d4), 1.02, 1.46, 0.035, 0, 0.82, 0.087, 0.025)
  const posterArt = mesh(moviePoster, new THREE.PlaneGeometry(0.92, 1.34), new THREE.MeshBasicMaterial({ map: photo('movie/project.webp') }), 0, 0.84, 0.11)
  posterArt.castShadow = false
  posterArt.receiveShadow = false
  box(moviePoster, graphite, 0.42, 0.1, 0.31, 0, 0.08, -0.02, 0.04)
  for (const side of [-1, 1]) box(moviePoster, silver, 0.055, 0.49, 0.055, side * 0.39, 0.27, -0.015, 0.022)

  const keyboard = group(desk, -0.13, 0.05, 0.29, 0.06)
  box(keyboard, graphite, 3.22, 0.13, 1.02, 0, 0.068, 0, 0.08)
  const keyGeometry = new RoundedBoxGeometry(0.176, 0.065, 0.16, 1, 0.018)
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 15; column++) {
      if (row === 3 && column >= 4 && column <= 9) continue
      mesh(keyboard, keyGeometry, column === 0 || column > 12 ? silver : ivory, -1.44 + column * 0.205, 0.15, -0.315 + row * 0.205)
    }
  }
  box(keyboard, ivory, 1.21, 0.065, 0.16, -0.108, 0.15, 0.3, 0.018)
  const mouse = group(desk, 2.16, 0.03, 0.26, -0.16)
  ellipsoid(mouse, graphite, 0, 0.11, 0, 0.31, 0.18, 0.48)
  box(mouse, silver, 0.055, 0.04, 0.13, 0, 0.263, -0.14, 0.025)

  const dumbbells = group(desk, 4.25, 0, 2.03, -0.15)
  const iron = matte(0x394442, 0.31, 0.74)
  const rubber = matte(0x344b43, 0.77)
  for (const side of [-1, 1]) {
    const weight = group(dumbbells, side * 0.49, 0, side * 0.11, side * 0.13)
    const shaft = cylinder(weight, silver, 0.076, 0.91, 0, 0.3, 0)
    shaft.rotation.x = Math.PI / 2
    for (const z of [-0.48, 0.48]) {
      for (const [radius, depth, offset] of [[0.31, 0.22, 0], [0.255, 0.11, Math.sign(z) * 0.16]]) {
        const plate = cylinder(weight, rubber, radius, depth, 0, 0.3, z + offset)
        plate.rotation.x = Math.PI / 2
        const collar = cylinder(weight, iron, radius * 0.43, 0.045, 0, 0.3, z + offset + Math.sign(z) * depth * 0.52)
        collar.rotation.x = Math.PI / 2
      }
      for (let ridge = 0; ridge < 7; ridge++) {
        const ring = cylinder(weight, iron, 0.082, 0.018, 0, 0.3, -0.31 + ridge * 0.103)
        ring.rotation.x = Math.PI / 2
      }
    }
    cylinder(weight, paper, 0.038, 0.014, 0, 0.3, 0.74).rotation.x = Math.PI / 2
  }

  const controller = group(desk, 0.11, 0.035, 2.02, 0.11)
  const shell = new THREE.Shape()
  shell.moveTo(-0.64, 0.43)
  shell.bezierCurveTo(-1.02, 0.48, -1.27, 0.3, -1.3, 0.02)
  shell.bezierCurveTo(-1.33, -0.25, -1.15, -0.62, -0.98, -0.91)
  shell.bezierCurveTo(-0.77, -1.19, -0.52, -1.05, -0.34, -0.69)
  shell.quadraticCurveTo(0, -0.55, 0.34, -0.69)
  shell.bezierCurveTo(0.52, -1.05, 0.77, -1.19, 0.98, -0.91)
  shell.bezierCurveTo(1.15, -0.62, 1.33, -0.25, 1.3, 0.02)
  shell.bezierCurveTo(1.27, 0.3, 1.02, 0.48, 0.64, 0.43)
  shell.quadraticCurveTo(0, 0.38, -0.64, 0.43)
  const shellMesh = mesh(controller, new THREE.ExtrudeGeometry(shell, {
    depth: 0.17, bevelEnabled: true, bevelSegments: 3, steps: 1,
    bevelSize: 0.045, bevelThickness: 0.04, curveSegments: 16,
  }), ivory, 0, 0.13, 0)
  shellMesh.rotation.x = -Math.PI / 2
  box(controller, graphite, 0.56, 0.028, 0.21, 0, 0.33, -0.285, 0.035)
  for (const side of [-1, 1]) {
    cylinder(controller, graphite, 0.2, 0.035, side * 0.36, 0.33, 0.26)
    cylinder(controller, ink, 0.123, 0.11, side * 0.36, 0.402, 0.26)
    cylinder(controller, graphite, 0.084, 0.045, side * 0.36, 0.477, 0.26)
  }
  const dpad = group(controller, -0.77, 0.364, 0.19)
  box(dpad, graphite, 0.41, 0.09, 0.145, 0, 0, 0, 0.03)
  box(dpad, graphite, 0.145, 0.09, 0.41, 0, 0, 0, 0.03)
  ;[[0.76, 0.19, orange], [0.91, 0.02, blue], [0.76, -0.15, matte(0x7fa77d)], [0.61, 0.02, silver]].forEach(([x, z, material]) => {
    cylinder(controller, graphite, 0.106, 0.075, x, 0.35, z)
    cylinder(controller, material, 0.067, 0.043, x, 0.405, z)
  })
  box(controller, silver, 0.22, 0.035, 0.12, -0.17, 0.338, -0.24, 0.035)
  box(controller, silver, 0.22, 0.035, 0.12, 0.17, 0.338, -0.24, 0.035)
  for (const side of [-1, 1]) {
    const bumper = box(controller, graphite, 0.48, 0.07, 0.13, side * 0.81, 0.27, -0.49, 0.05)
    bumper.rotation.y = side * -0.12
  }

  const camera = group(desk, 4.96, 0, -0.60, -0.30)
  box(camera, ink, 1.66, 0.85, 0.61, 0, 0.45, 0, 0.11)
  box(camera, silver, 1.68, 0.2, 0.63, 0, 0.83, 0, 0.06)
  box(camera, graphite, 0.43, 0.18, 0.34, 0, 0.94, -0.055)
  cylinder(camera, graphite, 0.137, 0.08, 0.51, 0.965, 0.025)
  box(camera, graphite, 0.31, 0.65, 0.24, 0.67, 0.44, 0.28, 0.09)
  for (const [radius, depth, z, material] of [[0.41, 0.18, 0.37, silver], [0.39, 0.36, 0.59, ink], [0.36, 0.045, 0.785, graphite], [0.289, 0.049, 0.809, ink], [0.229, 0.036, 0.84, matte(0x3a737b, 0.14, 0.65)]]) {
    cylinder(camera, material, radius, depth, -0.09, 0.44, z).rotation.x = Math.PI / 2
  }
  ellipsoid(camera, matte(0x7294a3, 0.25), -0.17, 0.51, 0.86, 0.065, 0.034, 0.009)

  const plant = group(desk, -5.18, 0, -2.87, -0.2)
  cylinder(plant, matte(0xa9654c), 0.29, 0.47, 0, 0.24, 0, 0.38)
  cylinder(plant, matte(0x514033), 0.34, 0.06, 0, 0.465, 0)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.399
    const x = Math.cos(a)
    const z = Math.sin(a)
    const height = 0.73 + (i % 4) * 0.095
    tube(plant, darkGreen, [[0, 0.48, 0], [x * 0.11, 0.64, z * 0.11], [x * 0.25, height, z * 0.25]], 0.019)
    const leaf = ellipsoid(plant, i % 2 ? green : matte(0x728352), x * 0.30, height + 0.045, z * 0.30, 0.12, 0.065, 0.28)
    leaf.rotation.set(-0.45, Math.PI / 2 - a, 0, 'YXZ')
  }

  const notebook = group(desk, -1.66, 0, 2.24, 0.28)
  box(notebook, ivory, 1.34, 0.065, 0.88, 0, 0.047, 0)
  for (let i = 0; i < 6; i++) box(notebook, silver, 0.019, 0.006, 0.68, -0.42 + 0.16 * i, 0.084, 0)
  const pen = box(notebook, orange, 0.061, 0.054, 1.03, 0.32, 0.14, 0.03, 0.026)
  pen.rotation.y = 0.87

  const entries = [
    { id: 'reading', object: books, anchor: [-4.74, 0.52, -0.26] },
    { id: 'music', object: headphones, anchor: [-4.79, 0.48, 1.68] },
    { id: 'movie', object: moviePoster, anchor: [3.78, 1.04, -2.84] },
    { id: 'sport', object: dumbbells, anchor: [4.25, 0.33, 2.44] },
    { id: 'esports', object: controller, anchor: [0.16, 0.26, 2.96] },
    { id: 'album', object: camera, anchor: [4.89, 0.54, -0.10] },
  ]
  entries.forEach(({ id, object }) => { object.userData.hobby = id })
  return { desk, entries }
}
