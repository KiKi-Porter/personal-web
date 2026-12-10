import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createDesk } from './deskScene.js'
import './HobbyDesk.css'

export default function HobbyDesk({ hobbies, onOpen }) {
  const stageRef = useRef(null)
  const buttonsRef = useRef(null)
  const selectRef = useRef(onOpen)
  const [ready, setReady] = useState(false)
  selectRef.current = onOpen

  useEffect(() => {
    const stage = stageRef.current
    const buttons = buttonsRef.current
    if (!stage || !buttons) return undefined

    let teardown = () => {}
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      teardown = mountDesk(stage, buttons, (id) => {
        const button = buttons.querySelector(`[data-hobby="${id}"]`)
        button?.focus({ preventScroll: true })
        selectRef.current(id, button)
      }, setReady)
    }, { rootMargin: '240px' })
    observer.observe(stage.parentElement)
    return () => {
      observer.disconnect()
      teardown()
    }
  }, [])

  return (
    <div className={`hobby-desk${ready ? ' is-ready' : ''}`}>
      <div className="hobby-desk__stage" ref={stageRef} aria-label="可交互的 3D 兴趣桌面" />
      <div className={`hobby-desk__links${ready ? ' is-scene-ready' : ''}`} ref={buttonsRef} aria-label="兴趣爱好分类">
        {hobbies.map((hobby) => (
          <button
            key={hobby.id}
            type="button"
            data-hobby={hobby.id}
            aria-label={hobby.title}
            onClick={(event) => onOpen(hobby.id, event.currentTarget)}
          >
            <span aria-hidden="true">{hobby.icon}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function mountDesk(stage, buttons, select, setReady) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  } catch {
    return () => {}
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  stage.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-7, 7, 4, -4, 0.1, 55)
  camera.position.set(1.1, 10.8, 12.7)
  camera.lookAt(0, 0.39, 0)
  camera.updateMatrixWorld()
  scene.add(new THREE.HemisphereLight(0xe3f3ef, 0xb18a6d, 1.55))
  const lamp = new THREE.DirectionalLight(0xffe2be, 2.75)
  lamp.position.set(-4, 8.5, 2.5)
  lamp.castShadow = true
  Object.assign(lamp.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 0.1, far: 24 })
  lamp.shadow.camera.updateProjectionMatrix()
  lamp.shadow.mapSize.set(2048, 2048)
  lamp.shadow.normalBias = 0.035
  scene.add(lamp)
  const fill = new THREE.DirectionalLight(0xa8d6df, 0.85)
  fill.position.set(4, 4, -4)
  scene.add(fill)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.ShadowMaterial({ opacity: 0.31 }))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.48
  floor.receiveShadow = true
  scene.add(floor)

  let frame = 0
  let disposed = false
  const requestRender = () => {
    if (disposed || frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (!renderer.getContext().isContextLost()) renderer.render(scene, camera)
    })
  }
  const { entries } = createDesk(scene, requestRender)
  const pickables = entries.map(({ object }) => object)
  scene.updateMatrixWorld(true)
  const projection = new THREE.Vector3()
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = stage
    if (!width || !height) return
    const aspect = width / height
    const halfWidth = Math.max(6.89, 3.58 * aspect)
    camera.left = -halfWidth
    camera.right = halfWidth
    camera.top = halfWidth / aspect
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
    for (const { id, anchor } of entries) {
      projection.set(...anchor).project(camera)
      const button = buttons.querySelector(`[data-hobby="${id}"]`)
      button?.style.setProperty('--object-x', `${(projection.x * 0.5 + 0.5) * 100}%`)
      button?.style.setProperty('--object-y', `${(0.5 - projection.y * 0.5) * 100}%`)
    }
    requestRender()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(stage)

  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  function hobbyAt(event) {
    const bounds = stage.getBoundingClientRect()
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2)
    ray.setFromCamera(pointer, camera)
    let object = ray.intersectObjects(pickables, true)[0]?.object
    while (object && !object.userData.hobby) object = object.parent
    return object?.userData.hobby
  }
  let hovered
  function highlight(id) {
    if (id === hovered) return
    buttons.querySelector('.is-hovered')?.classList.remove('is-hovered')
    if (id) buttons.querySelector(`[data-hobby="${id}"]`)?.classList.add('is-hovered')
    stage.style.cursor = id ? 'pointer' : ''
    hovered = id
  }
  const move = (event) => highlight(hobbyAt(event))
  const leave = () => highlight()
  const click = (event) => {
    const id = hobbyAt(event)
    if (id) select(id)
  }
  const loseContext = (event) => {
    event.preventDefault()
    setReady(false)
  }
  const restoreContext = () => {
    resize()
    setReady(true)
  }
  stage.addEventListener('pointermove', move)
  stage.addEventListener('pointerleave', leave)
  stage.addEventListener('click', click)
  renderer.domElement.addEventListener('webglcontextlost', loseContext)
  renderer.domElement.addEventListener('webglcontextrestored', restoreContext)
  resize()
  setReady(true)

  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    stage.removeEventListener('pointermove', move)
    stage.removeEventListener('pointerleave', leave)
    stage.removeEventListener('click', click)
    renderer.domElement.removeEventListener('webglcontextlost', loseContext)
    renderer.domElement.removeEventListener('webglcontextrestored', restoreContext)
    const geometries = new Set()
    const materials = new Set()
    scene.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry)
      if (object.material) materials.add(object.material)
    })
    geometries.forEach((geometry) => geometry.dispose())
    materials.forEach((material) => {
      material.map?.dispose()
      material.dispose()
    })
    lamp.shadow.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
