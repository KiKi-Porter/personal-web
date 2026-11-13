import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * 可交互的 3D 角色（public/models/kiki.glb）。
 * 交互：鼠标左键拖动旋转、滚轮缩放（OrbitControls，带阻尼）。不再自动跟随鼠标。
 */
export default function CharacterModel() {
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
    renderer.toneMappingExposure = 1.02
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.01, 100)
    camera.position.set(0, 0.15, 5.4)

    scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb0ae, 0.45))
    const key = new THREE.DirectionalLight(0xfff2e6, 1.9)
    key.position.set(2.4, 4, 3.4)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xbfe9e6, 0.5)
    fill.position.set(-3.4, 1, 3)
    scene.add(fill)
    const rim = new THREE.DirectionalLight(0x9cd4ff, 1.6)
    rim.position.set(-2.6, 2.6, -3.4)
    scene.add(rim)

    const holder = new THREE.Group()
    scene.add(holder)

    // 轨道控制：拖动旋转 + 滚轮缩放
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 0, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.rotateSpeed = 0.85
    controls.enablePan = false
    controls.zoomSpeed = 0.7
    controls.minDistance = 3.6
    controls.maxDistance = 8.5
    controls.minPolarAngle = Math.PI * 0.32
    controls.maxPolarAngle = Math.PI * 0.62
    controls.autoRotate = false
    controls.update()

    let raf = 0
    let disposed = false

    const clock = new THREE.Clock()
    const tick = () => {
      const t = clock.getElapsedTime()
      // 极轻微的待机浮动（不影响拖动）
      holder.position.y = Math.sin(t * 1.0) * 0.008
      controls.update()
      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const loader = new GLTFLoader()
    const url = `${import.meta.env.BASE_URL}models/kiki.glb`
    loader.load(
      url,
      (gltf) => {
        if (disposed) return
        const model = gltf.scene
        const box = new THREE.Box3().setFromObject(model)
        const size = box.getSize(new THREE.Vector3())
        const center = box.getCenter(new THREE.Vector3())
        model.position.sub(center) // 居中到原点
        const inner = new THREE.Group()
        inner.add(model)
        const targetH = 2.35
        inner.scale.setScalar(targetH / (size.y || 1))
        holder.add(inner)
        setStatus('ready')
      },
      undefined,
      (err) => {
        console.error('GLB load failed', err)
        setStatus('error')
      },
    )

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
        {status === 'loading' && <div className="c3d__loading" role="status">正在加载 3D 角色…</div>}
        {status === 'error' && <div className="c3d__fallback">3D 模型加载失败（可刷新重试）</div>}
      </div>
      <span className="c3d__tag" aria-label="3D 模型">
        <span className="c3d__tag-cube" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M12 2.6 20.5 7v10L12 21.4 3.5 17V7L12 2.6Z" />
            <path d="M3.5 7 12 11.5 20.5 7" />
            <path d="M12 11.5V21.4" />
          </svg>
        </span>
        3D
      </span>
    </div>
  )
}
