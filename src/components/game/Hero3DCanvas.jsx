import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RotateCcw, Sparkles } from 'lucide-react'
import { resolveAppearancePalette } from '../../data/characterOptions'

function buildHeroRig(scene, { gender, appearance, muscleScale, waistScale, auraLevel, str }) {
  const custom = resolveAppearancePalette(appearance, gender)
  const palette = {
    skin: new THREE.Color(custom.skin),
    hair: new THREE.Color(custom.hair),
    shirt: new THREE.Color(custom.outfit.shirt),
    shirtDark: new THREE.Color(custom.outfit.shirtDark),
    shorts: new THREE.Color(custom.outfit.shorts),
    shoe: new THREE.Color(custom.outfit.shoe),
    accent: new THREE.Color(custom.outfit.accent),
    aura: auraLevel >= 3 ? 0xffc93c : auraLevel === 2 ? 0x2ecc95 : 0x60a5fa,
  }

  const mat = (color, opts = {}) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.45,
      metalness: opts.metalness ?? 0.08,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
    })

  // ===== Pedestal =====
  const pedestalGroup = new THREE.Group()
  const baseBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.75, 0.28, 32),
    mat(0xf2e3d5, { roughness: 0.6 }),
  )
  baseBottom.position.y = -0.14
  baseBottom.receiveShadow = true
  pedestalGroup.add(baseBottom)

  const baseTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.38, 0.16, 32),
    mat(gender === 'female' ? 0xffe8f0 : 0xe6f3ff, { roughness: 0.5 }),
  )
  baseTop.position.y = 0.06
  baseTop.receiveShadow = true
  pedestalGroup.add(baseTop)

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.045, 12, 48),
    mat(palette.aura, {
      emissive: palette.aura,
      emissiveIntensity: auraLevel > 0 ? 0.85 : 0.2,
    }),
  )
  ring.rotation.x = Math.PI / 2
  ring.position.y = 0.14
  pedestalGroup.add(ring)
  scene.add(pedestalGroup)

  // ===== Hero Root =====
  const hero = new THREE.Group()
  hero.position.y = 0.14
  scene.add(hero)

  // Legs
  const makeLeg = (x) => {
    const leg = new THREE.Group()
    leg.position.set(x, 0.68, 0)
    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.16, 0.34, 8, 16),
      mat(palette.skin),
    )
    thigh.position.y = -0.25
    thigh.castShadow = true
    leg.add(thigh)

    const shortLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.18, 0.28, 16),
      mat(palette.shorts),
    )
    shortLeg.position.y = -0.02
    shortLeg.castShadow = true
    leg.add(shortLeg)

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.18, 0.44),
      mat(palette.shoe, { roughness: 0.35 }),
    )
    shoe.position.set(0, -0.56, 0.08)
    shoe.castShadow = true
    leg.add(shoe)

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.33, 0.05, 0.45),
      mat(palette.accent),
    )
    stripe.position.set(0, -0.61, 0.08)
    leg.add(stripe)
    return leg
  }
  hero.add(makeLeg(-0.24))
  hero.add(makeLeg(0.24))

  // Torso
  const torsoGroup = new THREE.Group()
  torsoGroup.position.y = 1.18
  hero.add(torsoGroup)

  const waist = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42 * muscleScale * 0.92, 0.44 * waistScale, 0.44, 20),
    mat(palette.shirt),
  )
  waist.position.y = -0.2
  waist.castShadow = true
  torsoGroup.add(waist)

  const chest = new THREE.Mesh(
    new THREE.SphereGeometry(0.49, 24, 20),
    mat(palette.shirt),
  )
  chest.scale.set(1.06 * muscleScale, 0.88, 0.82 * (0.9 + muscleScale * 0.12))
  chest.position.y = 0.18
  chest.castShadow = true
  torsoGroup.add(chest)

  const emblem = new THREE.Mesh(
    new THREE.CircleGeometry(0.14, 16),
    mat(palette.accent, { emissive: palette.accent, emissiveIntensity: 0.25 }),
  )
  emblem.position.set(0, 0.19, 0.39 * (0.9 + muscleScale * 0.12))
  torsoGroup.add(emblem)

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44 * waistScale, 0.44 * waistScale, 0.1, 20),
    mat(palette.shorts),
  )
  belt.position.y = -0.39
  torsoGroup.add(belt)

  // Cape
  let cape = null
  if (auraLevel >= 1) {
    cape = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 1.05, 0.08),
      mat(auraLevel >= 3 ? 0xffc93c : palette.shirtDark, { roughness: 0.55 }),
    )
    cape.position.set(0, -0.05, -0.44)
    cape.rotation.x = 0.18
    cape.castShadow = true
    torsoGroup.add(cape)
  }

  // Head
  const headGroup = new THREE.Group()
  headGroup.position.set(0, 0.9, 0)
  torsoGroup.add(headGroup)

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 28, 24),
    mat(palette.skin, { roughness: 0.55 }),
  )
  head.castShadow = true
  headGroup.add(head)

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.59, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    mat(palette.hair, { roughness: 0.65 }),
  )
  hairCap.position.y = 0.04
  hairCap.castShadow = true
  headGroup.add(hairCap)

  // Hair styles
  if (custom.hairStyle === 'ponytail') {
    const ponytail = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 14),
      mat(palette.hair, { roughness: 0.65 }),
    )
    ponytail.scale.set(0.85, 1.35, 0.95)
    ponytail.position.set(0, 0.2, -0.58)
    headGroup.add(ponytail)

    const hairTie = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.045, 10, 20),
      mat(palette.accent),
    )
    hairTie.position.set(0, 0.28, -0.48)
    hairTie.rotation.x = Math.PI / 2.2
    headGroup.add(hairTie)
  } else if (custom.hairStyle === 'bun') {
    const bun = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 18, 16),
      mat(palette.hair, { roughness: 0.65 }),
    )
    bun.position.set(0, 0.58, -0.25)
    headGroup.add(bun)
  } else if (custom.hairStyle === 'spiky') {
    for (const [tx, ty, tz, rx] of [
      [-0.2, 0.55, 0.25, -0.4],
      [0.0, 0.6, 0.28, -0.5],
      [0.2, 0.54, 0.24, -0.4],
    ]) {
      const tuft = new THREE.Mesh(
        new THREE.ConeGeometry(0.15, 0.3, 10),
        mat(palette.hair, { roughness: 0.65 }),
      )
      tuft.position.set(tx, ty, tz)
      tuft.rotation.x = rx
      headGroup.add(tuft)
    }
  } else {
    // Classic smooth bangs
    const bang = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.14, 0.2),
      mat(palette.hair, { roughness: 0.65 }),
    )
    bang.position.set(0, 0.34, 0.44)
    headGroup.add(bang)
  }

  // Headband
  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.055, 10, 32),
    mat(palette.accent),
  )
  headband.rotation.x = Math.PI / 2
  headband.position.y = 0.2
  headGroup.add(headband)

  // Eyes
  const makeEye = (x) => {
    const eye = new THREE.Group()
    eye.position.set(x, 0.0, 0.5)
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 14, 14),
      mat(0x2d2233, { roughness: 0.2 }),
    )
    eye.add(pupil)
    const shine = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 10, 10),
      mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }),
    )
    shine.position.set(0.03, 0.035, 0.068)
    eye.add(shine)
    return eye
  }
  headGroup.add(makeEye(-0.2))
  headGroup.add(makeEye(0.2))

  // Cheeks
  for (const cx of [-0.31, 0.31]) {
    const cheek = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 12, 12),
      mat(0xff9eb5, { roughness: 0.8 }),
    )
    cheek.scale.set(1.25, 0.72, 0.5)
    cheek.position.set(cx, -0.1, 0.49)
    headGroup.add(cheek)
  }

  // Smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.02, 8, 16, Math.PI),
    mat(0xc96567),
  )
  smile.position.set(0, -0.12, 0.52)
  smile.rotation.z = Math.PI
  headGroup.add(smile)

  // Crown
  if (auraLevel >= 3) {
    const crown = new THREE.Group()
    crown.position.set(0, 0.62, 0)
    const crownBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.16, 12),
      mat(0xffc93c, { metalness: 0.6, roughness: 0.25, emissive: 0xffb703, emissiveIntensity: 0.2 }),
    )
    crown.add(crownBase)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.065, 0.18, 6),
        mat(0xffd966, { metalness: 0.6, roughness: 0.2 }),
      )
      spike.position.set(Math.cos(a) * 0.18, 0.14, Math.sin(a) * 0.18)
      crown.add(spike)
    }
    headGroup.add(crown)
  }

  // Dumbbell
  const makeDumbbell = () => {
    const db = new THREE.Group()
    const plateColor = str >= 180 ? 0xffc93c : str >= 70 ? 0x3d3142 : 0x8e9aab
    const plateSize = str >= 180 ? 0.19 : str >= 70 ? 0.16 : 0.12
    const metal = str >= 180 ? 0.7 : 0.35

    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.44, 12),
      mat(0xb8c0cc, { metalness: 0.6, roughness: 0.3 }),
    )
    bar.rotation.z = Math.PI / 2
    db.add(bar)

    for (const side of [-0.19, 0.19]) {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(plateSize, plateSize, 0.09, 16),
        mat(plateColor, { metalness: metal, roughness: 0.3 }),
      )
      plate.rotation.z = Math.PI / 2
      plate.position.x = side
      plate.castShadow = true
      db.add(plate)
    }
    return db
  }

  const makeArm = (side) => {
    const pivot = new THREE.Group()
    pivot.position.set(side * (0.58 * muscleScale), 0.32, 0)

    const shoulder = new THREE.Mesh(
      new THREE.SphereGeometry(0.18 * muscleScale, 16, 14),
      mat(palette.shirt),
    )
    shoulder.castShadow = true
    pivot.add(shoulder)

    const upperArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.135 * muscleScale, 0.34, 8, 14),
      mat(palette.skin),
    )
    upperArm.position.set(side * 0.06, -0.26, 0)
    upperArm.castShadow = true
    pivot.add(upperArm)

    const wristband = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135 * muscleScale, 0.135 * muscleScale, 0.1, 14),
      mat(palette.accent),
    )
    wristband.position.set(side * 0.06, -0.42, 0)
    pivot.add(wristband)

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.125, 14, 12),
      mat(palette.skin),
    )
    hand.position.set(side * 0.06, -0.52, 0)
    pivot.add(hand)

    if (side === 1) {
      const db = makeDumbbell()
      db.position.set(0.08, -0.54, 0.14)
      db.rotation.y = Math.PI / 2
      pivot.add(db)
    }
    return pivot
  }

  const leftArm = makeArm(-1)
  const rightArm = makeArm(1)
  torsoGroup.add(leftArm)
  torsoGroup.add(rightArm)

  // Floating orbs
  const floaters = []
  if (auraLevel >= 2) {
    const count = auraLevel >= 3 ? 6 : 3
    for (let i = 0; i < count; i++) {
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.12, 0),
        mat(palette.aura, {
          emissive: palette.aura,
          emissiveIntensity: 0.75,
          roughness: 0.15,
        }),
      )
      scene.add(orb)
      floaters.push({ mesh: orb, angleOffset: (i / count) * Math.PI * 2 })
    }
  }

  return { hero, torsoGroup, headGroup, leftArm, rightArm, cape, ring, floaters }
}

export default function Hero3DCanvas({ stats, heightClass = 'h-[280px]', compact = false }) {
  const mountRef = useRef(null)
  const dragRef = useRef({ dragging: false, lastX: 0, rotY: 0.25 })
  const cheerRef = useRef(0)
  const [webglError, setWebglError] = useState(false)

  const appKey = JSON.stringify(stats.appearance || {})

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setWebglError(true)
      return
    }

    const width = container.clientWidth || 320
    const height = container.clientHeight || 260
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100)
    camera.position.set(0, 2.05, 5.8)
    camera.lookAt(0, 1.35, 0)

    scene.add(new THREE.HemisphereLight(0xfff9f0, 0xd8c8be, 1.15))

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25)
    keyLight.position.set(3.5, 6, 4.5)
    keyLight.castShadow = true
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xa7f3d0, 0.55)
    rimLight.position.set(-4, 3, -3)
    scene.add(rimLight)

    const rig = buildHeroRig(scene, {
      gender: stats.gender,
      appearance: stats.appearance,
      muscleScale: stats.muscleScale,
      waistScale: stats.waistScale,
      auraLevel: stats.auraLevel,
      str: stats.str,
    })

    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth || 320
      const h = container.clientHeight || 260
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    let rafId = 0
    const startMs = performance.now()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const t = (performance.now() - startMs) / 1000

      if (!dragRef.current.dragging) {
        dragRef.current.rotY += 0.0045
      }
      rig.hero.rotation.y = dragRef.current.rotY

      const cheer = cheerRef.current
      if (cheer > 0) cheerRef.current = Math.max(0, cheer - 0.028)
      const jumpY = cheer > 0 ? Math.sin(cheer * Math.PI) * 0.45 : 0
      rig.hero.position.y = 0.14 + Math.sin(t * 2.4) * 0.03 + jumpY
      rig.headGroup.rotation.z = Math.sin(t * 1.6) * 0.04

      const armBase = cheer > 0 ? -2.25 : -0.18 + Math.sin(t * 2.4) * 0.08
      rig.leftArm.rotation.x = armBase
      rig.leftArm.rotation.z = cheer > 0 ? -0.35 : -0.18
      rig.rightArm.rotation.x = cheer > 0 ? -2.35 : -0.55 + Math.sin(t * 2.4 + 1) * 0.12
      rig.rightArm.rotation.z = cheer > 0 ? 0.35 : 0.14

      if (rig.cape) {
        rig.cape.rotation.x = 0.18 + Math.sin(t * 3) * 0.08 + cheer * 0.25
      }

      rig.floaters.forEach(({ mesh, angleOffset }) => {
        const a = t * 1.2 + angleOffset
        mesh.position.set(Math.cos(a) * 1.42, 1.45 + Math.sin(a * 2) * 0.22, Math.sin(a) * 1.42)
        mesh.rotation.y = t * 2
      })

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      renderer.dispose()
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
          else obj.material.dispose()
        }
      })
    }
  }, [stats.gender, appKey, stats.muscleScale, stats.waistScale, stats.auraLevel, stats.str])

  const onPointerDown = (e) => {
    dragRef.current.dragging = true
    dragRef.current.lastX = e.clientX
  }

  const onPointerMove = (e) => {
    if (!dragRef.current.dragging) return
    const dx = e.clientX - dragRef.current.lastX
    dragRef.current.lastX = e.clientX
    dragRef.current.rotY += dx * 0.014
  }

  const onPointerUp = () => {
    dragRef.current.dragging = false
  }

  if (webglError) {
    return (
      <div className={`flex ${heightClass} items-center justify-center rounded-3xl bg-[#fff3e6] p-6 text-center text-xs font-semibold text-[#8a758e]`}>
        อุปกรณ์นี้ไม่รองรับ WebGL 3D — แต่ยังเล่นด่านและสะสมค่าพลังได้เต็มที่ครับ!
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-[#f2dfd0] bg-gradient-to-b from-[#e8f6ff] via-[#fff8f0] to-[#ffeede]">
      {!compact && (
        <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-[#3d3142] shadow-xs ring-1 ring-[#f0e3d6]">
          <span>ออร่า LV.{stats.auraLevel}</span>
          {stats.rankName && <span className="text-[#1f9f72]">• {stats.rankName}</span>}
        </div>
      )}

      <div
        ref={mountRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
        className={`${heightClass} w-full cursor-grab touch-none active:cursor-grabbing`}
      />

      <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
        <span className="rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-semibold text-[#7a687f]">
          ลากเพื่อหมุน 3D
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              cheerRef.current = 1
            }}
            className="btn-game btn-peach flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold"
          >
            <Sparkles size={12} />
            เบ่งพลัง!
          </button>
          <button
            type="button"
            onClick={() => {
              dragRef.current.rotY = 0.25
            }}
            className="btn-game btn-cream flex h-8 w-8 items-center justify-center rounded-full"
            aria-label="รีเซ็ตมุมกล้อง"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}
