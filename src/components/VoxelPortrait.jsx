import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * 真 3D 体素半身像（纯体素，不叠加任何额外几何）。
 * 五官与眼镜的清晰度靠“体素颜色”表现（见 .tools/voxelize.py 中的上色）。
 */
export default function VoxelPortrait() {
  const mountRef = useRef(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch (e) {
      setStatus('error')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.01, 100)
    camera.position.set(0, 0.05, 5.6)

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9bec4, 0.7))
    const key = new THREE.DirectionalLight(0xfff1de, 1.6)
    key.position.set(3, 5, 5)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xbcd4ff, 0.5)
    fill.position.set(-4, 2, 3)
    scene.add(fill)
    const rim = new THREE.DirectionalLight(0x9ecbff, 0.9)
    rim.position.set(-3, 4, -4)
    scene.add(rim)

    const root = new THREE.Group()
    scene.add(root)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 0, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.rotateSpeed = 0.85
    controls.enablePan = false
    controls.zoomSpeed = 0.7
    controls.minDistance = 3.2
    controls.maxDistance = 10
    controls.minPolarAngle = Math.PI * 0.28
    controls.maxPolarAngle = Math.PI * 0.7
    controls.update()

    const azp = parseFloat(new URLSearchParams(window.location.search).get('az') || '0')
    if (azp) {
      const r = 5.6
      camera.position.set(Math.sin(azp) * r, 0.05, Math.cos(azp) * r)
      controls.update()
    }

    let raf = 0
    let disposed = false
    const clock = new THREE.Clock()
    const loop = () => {
      const t = clock.getElapsedTime()
      root.position.y = Math.sin(t * 1.0) * 0.008
      controls.update()
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const base = import.meta.env.BASE_URL
    Promise.all([
      fetch(`${base}voxel/bust.json`).then((r) => r.json()),
      fetch(`${base}voxel/bust.bin`).then((r) => r.arrayBuffer()),
    ])
      .then(([meta, buf]) => {
        if (disposed) return
        const n = meta.n
        const voxel = meta.voxel
        const min = meta.min
        const dv = new DataView(buf)
        const bytes = new Uint8Array(buf)
        const colOff = n * 6

        const groups = new Map()
        let mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity, mnz = Infinity, mxz = -Infinity
        for (let i = 0; i < n; i++) {
          const ix = dv.getInt16(i * 6, true)
          const iy = dv.getInt16(i * 6 + 2, true)
          const iz = dv.getInt16(i * 6 + 4, true)
          const x = min[0] + (ix + 0.5) * voxel
          const y = min[1] + (iy + 0.5) * voxel
          const z = min[2] + (iz + 0.5) * voxel
          if (x < mnx) mnx = x; if (x > mxx) mxx = x
          if (y < mny) mny = y; if (y > mxy) mxy = y
          if (z < mnz) mnz = z; if (z > mxz) mxz = z
          const r = bytes[colOff + i * 3], g = bytes[colOff + i * 3 + 1], b = bytes[colOff + i * 3 + 2]
          const qk = ((r >> 5) << 10) | ((g >> 5) << 5) | (b >> 5)
          let grp = groups.get(qk)
          if (!grp) { grp = { r: 0, g: 0, b: 0, c: 0, m: [] }; groups.set(qk, grp) }
          grp.r += r; grp.g += g; grp.b += b; grp.c++
          grp.m.push(new THREE.Matrix4().makeTranslation(x, y, z))
        }

        const geo = new THREE.BoxGeometry(voxel, voxel, voxel)
        const wrap = new THREE.Group()
        groups.forEach((grp) => {
          const color = new THREE.Color().setRGB(grp.r / grp.c / 255, grp.g / grp.c / 255, grp.b / grp.c / 255, THREE.SRGBColorSpace)
          const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.0 })
          const mesh = new THREE.InstancedMesh(geo, mat, grp.c)
          for (let k = 0; k < grp.c; k++) mesh.setMatrixAt(k, grp.m[k])
          mesh.instanceMatrix.needsUpdate = true
          wrap.add(mesh)
        })

        wrap.position.set(-(mnx + mxx) / 2, -(mny + mxy) / 2, -(mnz + mxz) / 2)
        const holder = new THREE.Group()
        holder.add(wrap)
        holder.scale.setScalar(2.3 / Math.max(0.0001, mxy - mny))
        root.add(holder)
        setStatus('ready')
      })
      .catch((e) => {
        console.error(e)
        setStatus('error')
      })

    const onResize = () => {
      const w = mount.clientWidth
      const h = mount.clientHeight
      if (!w || !h) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(mount)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      controls.dispose()
      pmrem.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div className="c3d">
      <div className="c3d__canvas is-draggable" ref={mountRef}>
        {status === 'error' && <div className="c3d__fallback">体素模型加载失败</div>}
      </div>
      <p className="c3d__hint">拖动旋转 · 滚轮缩放（360° 看立体厚度）</p>
      <span className="c3d__badge">真 3D 体素半身像 · 纯体素五官</span>
    </div>
  )
}
