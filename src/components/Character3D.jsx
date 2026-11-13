import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/**
 * 真 3D 占位角色（Three.js 实时渲染）。
 * 目的：验证「真 3D + 眼睛/头部跟随鼠标」的手感与管线，
 * 之后把这里的程序化占位头，换成你自己的 GLB / VRM 模型即可。
 *
 * 交互：鼠标移动 → 眼球 look-at 目标点 + 头部轻微 yaw/pitch；自动眨眼、待机呼吸。
 */
export default function Character3D() {
  const mountRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch (e) {
      setFailed(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      31,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100,
    )
    camera.position.set(0, 0.12, 6.4)
    camera.lookAt(0, 0.05, 0)

    /* ── 灯光：柔光 + 补光 + 轮廓光 ── */
    scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb6b3, 0.95))
    const key = new THREE.DirectionalLight(0xfff2e6, 2.5)
    key.position.set(3, 5, 4)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xbfe9e6, 0.7)
    fill.position.set(-4, 1, 3)
    scene.add(fill)
    const rim = new THREE.DirectionalLight(0x9cd4ff, 1.8)
    rim.position.set(-2.5, 3.5, -4)
    scene.add(rim)

    /* ── 材质 ── */
    const skin = new THREE.MeshStandardMaterial({ color: 0xf3b28e, roughness: 0.62, metalness: 0 })
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x23262f, roughness: 0.45, metalness: 0.12 })
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.85 })
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 })
    const irisMat = new THREE.MeshStandardMaterial({ color: 0x5b463c, roughness: 0.3 })
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x17130f, roughness: 0.2 })
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.3, metalness: 0.4 })
    const mouthMat = new THREE.MeshStandardMaterial({ color: 0x8c3b34, roughness: 0.55 })
    const blushMat = new THREE.MeshStandardMaterial({
      color: 0xff8f86,
      roughness: 0.6,
      transparent: true,
      opacity: 0.5,
    })

    /* ── 身体（不随头转） ── */
    const body = new THREE.Group()
    scene.add(body)
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.37, 0.6, 32), skin)
    neck.position.y = -1.02
    body.add(neck)
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), shirtMat)
    shoulders.scale.set(2.15, 1.3, 1.18)
    shoulders.position.y = -1.98
    body.add(shoulders)

    /* ── 头（绕脖子转动） ── */
    const headPivot = new THREE.Group()
    headPivot.position.y = -1.0
    scene.add(headPivot)
    const head = new THREE.Group()
    head.position.y = 1.0
    headPivot.add(head)

    const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), skin)
    skull.scale.set(1.0, 1.08, 0.98)
    head.add(skull)

    // 耳朵
    const earGeo = new THREE.SphereGeometry(0.19, 24, 24)
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, skin)
      ear.position.set(s * 1.0, 0.0, 0.0)
      ear.scale.set(0.65, 1.0, 0.6)
      head.add(ear)
    }

    // 鼻子
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), skin)
    nose.position.set(0, -0.1, 0.97)
    nose.scale.set(1, 0.9, 0.9)
    head.add(nose)

    // 腮红
    for (const s of [-1, 1]) {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 20), blushMat)
      blush.position.set(s * 0.55, -0.16, 0.82)
      blush.scale.set(1.0, 0.62, 0.25)
      head.add(blush)
    }

    // 眉毛
    for (const s of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.055, 0.07), hairMat)
      brow.position.set(s * 0.34, 0.36, 0.9)
      brow.rotation.z = s * -0.12
      head.add(brow)
    }

    // 嘴（半圆环 = 微笑 ∪）
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 10, 28, Math.PI), mouthMat)
    mouth.position.set(0, -0.4, 0.92)
    mouth.rotation.z = Math.PI
    head.add(mouth)

    /* ── 眼睛（可独立转动） ── */
    const eyes = []
    function makeEye(side) {
      const g = new THREE.Group()
      g.position.set(side * 0.34, 0.07, 0.84)
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.205, 32, 32), whiteMat)
      g.add(ball)
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), irisMat)
      iris.position.z = 0.11
      g.add(iris)
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 20), pupilMat)
      pupil.position.z = 0.185
      g.add(pupil)
      const hi = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
      )
      hi.position.set(-0.045, 0.05, 0.2)
      g.add(hi)
      head.add(g)
      eyes.push(g)
      return g
    }
    makeEye(-1)
    makeEye(1)

    /* ── 头发：发帽 + 尖刺 ── */
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(1.045, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.43),
      hairMat,
    )
    cap.position.y = 0.03
    head.add(cap)

    const up = new THREE.Vector3(0, 1, 0)
    const spikes = [
      [0.28, 0.0, 0.66],
      [0.5, -0.5, 0.6],
      [0.5, 0.5, 0.6],
      [0.72, -0.9, 0.5],
      [0.72, 0.9, 0.5],
      [0.35, -1.5, 0.55],
      [0.35, 1.5, 0.55],
      [0.14, 0.35, 0.62],
      [0.14, -0.35, 0.62],
    ]
    spikes.forEach(([theta, phi, len]) => {
      const dir = new THREE.Vector3(
        Math.sin(theta) * Math.sin(phi),
        Math.cos(theta),
        Math.sin(theta) * Math.cos(phi),
      ).normalize()
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.15, len, 12), hairMat)
      spike.position.copy(dir.clone().multiplyScalar(1.0))
      spike.quaternion.setFromUnitVectors(up, dir)
      head.add(spike)
    })

    /* ── 眼镜 ── */
    const glassGroup = new THREE.Group()
    head.add(glassGroup)
    for (const s of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.028, 12, 40), glassMat)
      ring.position.set(s * 0.34, 0.07, 1.04)
      glassGroup.add(ring)
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), glassMat)
    bridge.position.set(0, 0.08, 1.04)
    glassGroup.add(bridge)

    /* ── 交互状态 ── */
    const ndc = { x: 0, y: 0 }
    const cur = { x: 0, y: 0 }
    let hasPointer = false
    let lastMove = 0

    // 便于截图/演示：?gx=0.8&gy=-0.4 直接设定注视方向
    const q = new URLSearchParams(window.location.search)
    if (q.get('gx') !== null && q.get('gy') !== null) {
      ndc.x = THREE.MathUtils.clamp(parseFloat(q.get('gx')) || 0, -1, 1)
      ndc.y = THREE.MathUtils.clamp(parseFloat(q.get('gy')) || 0, -1, 1)
      cur.x = ndc.x
      cur.y = ndc.y
      hasPointer = true
      lastMove = Number.POSITIVE_INFINITY
    }

    const onMove = (e) => {
      const r = mount.getBoundingClientRect()
      if (!r.width || !r.height) return
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1
      ndc.y = -(((e.clientY - r.top) / r.height) * 2 - 1)
      hasPointer = true
      lastMove = performance.now()
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const clock = new THREE.Clock()
    const targetWorld = new THREE.Vector3()
    const eyeW = new THREE.Vector3()
    const dir = new THREE.Vector3()
    const headQuat = new THREE.Quaternion()
    let raf = 0

    const tick = () => {
      const t = clock.getElapsedTime()
      const now = t * 1000

      // 空闲时自己东张西望
      let tx = ndc.x
      let ty = ndc.y
      if (!hasPointer || now - lastMove > 2500) {
        tx = Math.sin(t * 0.7) * 0.7
        ty = Math.sin(t * 1.05 + 1) * 0.4
      }
      cur.x += (tx - cur.x) * 0.08
      cur.y += (ty - cur.y) * 0.08

      // 头部跟随（绕脖子）
      headPivot.rotation.y = cur.x * 0.34
      headPivot.rotation.x = -cur.y * 0.2
      headPivot.rotation.z = Math.sin(t * 0.7) * 0.008
      head.position.y = 1.0 + Math.sin(t * 1.1) * 0.008

      // 目标点（放在远处，保证双眼近乎平行、不会「对眼」）
      targetWorld.set(cur.x * 14, cur.y * 11, 20)

      // 眨眼
      const cycle = (t % 4.6) / 4.6
      let blink = 1
      if (cycle > 0.94 && cycle < 0.965) blink = 0.12
      else if (cycle >= 0.965 && cycle < 0.985) blink = 0.65

      head.getWorldQuaternion(headQuat)
      headQuat.invert()

      eyes.forEach((eye) => {
        eye.getWorldPosition(eyeW)
        dir.copy(targetWorld).sub(eyeW).normalize().applyQuaternion(headQuat)
        const yaw = Math.atan2(dir.x, dir.z)
        const pitch = Math.atan2(-dir.y, Math.hypot(dir.x, dir.z))
        eye.rotation.y = THREE.MathUtils.clamp(yaw, -0.62, 0.62)
        eye.rotation.x = THREE.MathUtils.clamp(pitch, -0.45, 0.45)
        eye.scale.y = blink
      })

      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const onResize = () => {
      if (!mount) return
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
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      ro.disconnect()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div className="c3d">
      <div className="c3d__canvas" ref={mountRef}>
        {failed && <div className="c3d__fallback">当前浏览器不支持 WebGL，无法显示 3D</div>}
      </div>
      <p className="c3d__hint">移动鼠标：眼睛和头会一直跟着你 👀</p>
      <span className="c3d__badge">真 3D 占位模型 · 待你的角色资产替换</span>
    </div>
  )
}
