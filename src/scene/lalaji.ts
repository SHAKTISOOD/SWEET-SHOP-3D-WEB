import * as THREE from 'three';
import { LalajiKeyframeState } from '../utils/scrollChoreography';
import { ShopMaterialLibrary } from './materials';

export interface LalajiRig {
  root: THREE.Group;
  update: (state: LalajiKeyframeState, elapsed: number, delta: number) => void;
  dispose: () => void;
}

export function createLalajiRig(materials: ShopMaterialLibrary): LalajiRig {
  const root = new THREE.Group();
  root.name = 'Lalaji';

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  // Materials unique to Lalaji
  const skinMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xc98a5b, roughness: 0.65, metalness: 0.02 }),
  );
  const cheekMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xd47656, roughness: 0.72, metalness: 0.0 }),
  );
  const whiteKurtaMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xf7f3ea, roughness: 0.78, metalness: 0.02 }),
  );
  const nehruVestMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x4f1739, roughness: 0.62, metalness: 0.06 }),
  );
  const vestTrimMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x350e25, roughness: 0.68, metalness: 0.05 }),
  );
  const darkHairMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x1d1614, roughness: 0.82, metalness: 0.05 }),
  );
  const shoeMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x3a2010, roughness: 0.48, metalness: 0.1 }),
  );
  const eyeWhiteMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.0 }),
  );

  // Ground contact shadow disc (bottom-center grounded)
  const shadowDisc = new THREE.Mesh(
    regGeo(new THREE.CircleGeometry(0.42, 24)),
    materials.contactShadow,
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.014;
  root.add(shadowDisc);

  // Pelvis / Hips pivot (for subtle walk bob & bending down to lift shutter)
  const bodyRoot = new THREE.Group();
  bodyRoot.position.y = 0.68;
  root.add(bodyRoot);

  // Legs (left & right pajama legs + brown juttis)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0, 0);

    const upperLeg = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.11, 0.095, 0.36, 14)),
      whiteKurtaMat,
    );
    upperLeg.position.y = -0.18;
    upperLeg.castShadow = true;
    legPivot.add(upperLeg);

    const lowerLeg = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.09, 0.075, 0.28, 14)),
      whiteKurtaMat,
    );
    lowerLeg.position.y = -0.48;
    lowerLeg.castShadow = true;
    legPivot.add(lowerLeg);

    const shoe = new THREE.Mesh(
      regGeo(new THREE.BoxGeometry(0.13, 0.08, 0.23)),
      shoeMat,
    );
    shoe.position.set(0, -0.64, 0.04);
    shoe.castShadow = true;
    legPivot.add(shoe);

    return legPivot;
  };

  const leftLeg = makeLeg(-0.125);
  const rightLeg = makeLeg(0.125);
  bodyRoot.add(leftLeg, rightLeg);

  // Torso group (bends forward when lifting shutter or frying jalebi)
  const torso = new THREE.Group();
  torso.position.y = 0.02;
  bodyRoot.add(torso);

  // White Kurta lower skirt
  const kurtaSkirt = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.24, 0.27, 0.28, 18)),
    whiteKurtaMat,
  );
  kurtaSkirt.position.y = 0.08;
  kurtaSkirt.castShadow = true;
  torso.add(kurtaSkirt);

  // Deep maroon/purple Nehru Vest torso (slightly jovial halwai build)
  const vestBody = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.245, 0.275, 0.50, 20)),
    nehruVestMat,
  );
  vestBody.position.y = 0.42;
  vestBody.scale.set(1.06, 1, 0.96);
  vestBody.castShadow = true;
  torso.add(vestBody);

  // Mandarin Nehru collar
  const collar = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.13, 0.145, 0.08, 16)),
    vestTrimMat,
  );
  collar.position.y = 0.69;
  torso.add(collar);

  // White kurta placket peeking inside collar
  const innerCollar = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.115, 0.12, 0.09, 16)),
    whiteKurtaMat,
  );
  innerCollar.position.y = 0.70;
  torso.add(innerCollar);

  // Brass buttons down Nehru vest
  const buttonGeo = regGeo(new THREE.SphereGeometry(0.017, 10, 10));
  for (let i = 0; i < 4; i++) {
    const btn = new THREE.Mesh(buttonGeo, materials.brassGold);
    btn.position.set(0, 0.59 - i * 0.105, 0.258 - i * 0.005);
    torso.add(btn);
  }

  // Gold pocket square accent
  const pocketSquare = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.065, 0.032, 0.015)),
    materials.brassGold,
  );
  pocketSquare.position.set(0.11, 0.55, 0.238);
  pocketSquare.rotation.z = -0.14;
  torso.add(pocketSquare);

  // Arms (left & right articulated shoulders + forearms + hands)
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.29, 0.60, 0);

    const sleeveCap = new THREE.Mesh(
      regGeo(new THREE.SphereGeometry(0.088, 12, 12)),
      whiteKurtaMat,
    );
    shoulder.add(sleeveCap);

    const upperArm = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.075, 0.068, 0.28, 12)),
      whiteKurtaMat,
    );
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.065, 0.056, 0.24, 12)),
      whiteKurtaMat,
    );
    forearm.position.y = -0.12;
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Mesh(
      regGeo(new THREE.SphereGeometry(0.058, 12, 12)),
      skinMat,
    );
    hand.position.y = -0.26;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm.shoulder, rightArm.shoulder);

  // Jalebi skimmer ladle (jhara) held in right hand during frying chapter
  const jharaGroup = new THREE.Group();
  jharaGroup.position.set(0, -0.27, 0.08);
  jharaGroup.rotation.x = Math.PI / 2.2;
  const jharaHandle = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.52, 8)),
    materials.silverSteel,
  );
  jharaHandle.position.y = 0.22;
  const jharaDisc = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.014, 16)),
    materials.silverSteel,
  );
  jharaDisc.position.y = 0.48;
  jharaDisc.rotation.x = Math.PI / 2;
  jharaGroup.add(jharaHandle, jharaDisc);
  jharaGroup.visible = false;
  rightArm.elbow.add(jharaGroup);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.77;
  torso.add(headGroup);

  const neck = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.08, 0.095, 0.1, 12)),
    skinMat,
  );
  neck.position.y = 0.02;
  headGroup.add(neck);

  // Stylized warm expressive head
  const cranium = new THREE.Mesh(
    regGeo(new THREE.SphereGeometry(0.195, 22, 18)),
    skinMat,
  );
  cranium.position.y = 0.20;
  cranium.scale.set(0.98, 1.05, 0.96);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Ears
  const earGeo = regGeo(new THREE.SphereGeometry(0.044, 10, 10));
  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.position.set(-0.185, 0.19, 0.0);
  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.position.set(0.185, 0.19, 0.0);
  headGroup.add(leftEar, rightEar);

  // Nose
  const nose = new THREE.Mesh(
    regGeo(new THREE.SphereGeometry(0.036, 10, 10)),
    skinMat,
  );
  nose.scale.set(0.85, 1.05, 1.1);
  nose.position.set(0, 0.185, 0.185);
  headGroup.add(nose);

  // Warm rosy cheeks
  const cheekGeo = regGeo(new THREE.SphereGeometry(0.038, 10, 10));
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.position.set(-0.095, 0.16, 0.155);
  leftCheek.scale.set(1.1, 0.7, 0.5);
  const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
  rightCheek.position.set(0.095, 0.16, 0.155);
  rightCheek.scale.set(1.1, 0.7, 0.5);
  headGroup.add(leftCheek, rightCheek);

  // Eyes (white sclera + dark pupils + expressive brows)
  const scleraGeo = regGeo(new THREE.SphereGeometry(0.029, 10, 10));
  const pupilGeo = regGeo(new THREE.SphereGeometry(0.017, 10, 10));
  const browGeo = regGeo(new THREE.BoxGeometry(0.056, 0.016, 0.018));

  [-1, 1].forEach((side) => {
    const sclera = new THREE.Mesh(scleraGeo, eyeWhiteMat);
    sclera.position.set(side * 0.068, 0.23, 0.164);
    sclera.scale.set(1, 1.08, 0.6);
    headGroup.add(sclera);

    const pupil = new THREE.Mesh(pupilGeo, darkHairMat);
    pupil.position.set(side * 0.068, 0.23, 0.178);
    headGroup.add(pupil);

    const brow = new THREE.Mesh(browGeo, darkHairMat);
    brow.position.set(side * 0.068, 0.272, 0.168);
    brow.rotation.z = side * -0.1;
    headGroup.add(brow);
  });

  // Warm iconic handlebar mustache (curved tapered horns)
  const stacheCurveLeft = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.145, 0.185),
    new THREE.Vector3(-0.055, 0.142, 0.195),
    new THREE.Vector3(-0.11, 0.152, 0.175),
    new THREE.Vector3(-0.135, 0.172, 0.155),
  ]);
  const stacheCurveRight = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.145, 0.185),
    new THREE.Vector3(0.055, 0.142, 0.195),
    new THREE.Vector3(0.11, 0.152, 0.175),
    new THREE.Vector3(0.135, 0.172, 0.155),
  ]);
  const stacheLeft = new THREE.Mesh(
    regGeo(new THREE.TubeGeometry(stacheCurveLeft, 12, 0.017, 8, false)),
    darkHairMat,
  );
  const stacheRight = new THREE.Mesh(
    regGeo(new THREE.TubeGeometry(stacheCurveRight, 12, 0.017, 8, false)),
    darkHairMat,
  );
  headGroup.add(stacheLeft, stacheRight);

  // Friendly smile arc under mustache
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.045, 0.118, 0.176),
    new THREE.Vector3(0, 0.105, 0.185),
    new THREE.Vector3(0.045, 0.118, 0.176),
  ]);
  const smileMesh = new THREE.Mesh(
    regGeo(new THREE.TubeGeometry(smileCurve, 10, 0.009, 6, false)),
    eyeWhiteMat,
  );
  headGroup.add(smileMesh);

  // Side hair tufts beneath topi
  const hairBack = new THREE.Mesh(
    regGeo(new THREE.SphereGeometry(0.198, 16, 12, 0, Math.PI * 2, 0.25, 1.35)),
    darkHairMat,
  );
  hairBack.position.set(0, 0.21, -0.025);
  headGroup.add(hairBack);

  // Crisp White Nehru Cap (Gandhi Topi — folded boat cap silhouette)
  const topiShape = new THREE.Shape();
  topiShape.moveTo(-0.15, 0);
  topiShape.quadraticCurveTo(-0.17, 0.13, -0.09, 0.16);
  topiShape.lineTo(0.09, 0.16);
  topiShape.quadraticCurveTo(0.17, 0.13, 0.15, 0);
  topiShape.closePath();

  const topiGeo = regGeo(
    new THREE.ExtrudeGeometry(topiShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    }),
  );
  topiGeo.center();
  const topi = new THREE.Mesh(topiGeo, whiteKurtaMat);
  topi.position.set(0, 0.37, 0.01);
  topi.rotation.x = -0.12;
  topi.castShadow = true;
  headGroup.add(topi);

  // Subtle forehead tilak mark (warm vermilion)
  const tilak = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.014, 0.036, 0.01)),
    materials.marigoldOrange,
  );
  tilak.position.set(0, 0.265, 0.186);
  headGroup.add(tilak);

  // Smoothed state for pose damping
  const curPos = new THREE.Vector3(1.05, 0.02, 2.25);
  let curRotY = -0.18;

  const dampAngle = (current: number, target: number, lambda: number, dt: number) => {
    let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * (1 - Math.exp(-lambda * dt));
  };

  const update = (state: LalajiKeyframeState, elapsed: number, delta: number) => {
    const dt = Math.min(delta, 0.05);
    const dist = Math.hypot(
      state.position.x - curPos.x,
      state.position.z - curPos.z,
    );
    // If user jumped across chapters (e.g. clicking THAILA or rapid scroll), track tightly without lagging behind
    const k = dist > 1.8 ? 1 : 1 - Math.exp(-14 * dt);

    curPos.x += (state.position.x - curPos.x) * k;
    curPos.y += (state.position.y - curPos.y) * k;
    curPos.z += (state.position.z - curPos.z) * k;
    curRotY = dist > 1.8 ? state.rotationY : dampAngle(curRotY, state.rotationY, 12, dt);

    root.position.copy(curPos);
    root.rotation.y = curRotY;

    // Target joint angles
    // Note: arm hangs along -Y. Rotating around +Z swings -Y toward +X.
    // Therefore: Right arm (+X side) raises outward/upward with POSITIVE Z (+2.4);
    //            Left arm (-X side) raises outward/upward with NEGATIVE Z (-2.4).
    let bodyY = 0.68;
    let torsoPitch = 0;
    let headYaw = 0;
    let headPitch = 0;
    let lShoulderX = 0;
    let lShoulderZ = -0.14;
    let lElbowX = -0.2;
    let rShoulderX = 0;
    let rShoulderZ = 0.14;
    let rElbowX = -0.2;
    let lLegX = 0;
    let rLegX = 0;
    let showJhara = false;

    const breathe = Math.sin(elapsed * 2.2) * 0.012;
    bodyY += breathe;

    switch (state.action) {
      case 'wave': {
        // Warm welcome waving with right arm raised high outward
        rShoulderZ = 2.48 + Math.sin(elapsed * 5.2) * 0.24;
        rShoulderX = -0.22;
        rElbowX = -0.28 + Math.sin(elapsed * 5.2) * 0.22;
        lShoulderZ = -0.28 + Math.sin(elapsed * 2.1) * 0.06;
        lElbowX = -0.25;
        headYaw = Math.sin(elapsed * 1.4) * 0.12;
        headPitch = -0.05;
        break;
      }
      case 'walk-to-shutter':
      case 'walk-inside': {
        const stride = Math.sin(state.actionPhase * Math.PI * 6 + elapsed * 3.5);
        lLegX = stride * 0.45;
        rLegX = -stride * 0.45;
        lShoulderX = -stride * 0.35;
        rShoulderX = stride * 0.35;
        lShoulderZ = -0.12;
        rShoulderZ = 0.12;
        bodyY += Math.abs(stride) * 0.025;
        torsoPitch = 0.08;
        break;
      }
      case 'lift-shutter': {
        // Phase 0..0.35: crouch & reach down; Phase 0.35..1.0: stand & heave shutter overhead
        const p = state.actionPhase;
        const crouch = p < 0.35 ? p / 0.35 : 1 - (p - 0.35) / 0.65;
        const lift = Math.max(0, (p - 0.25) / 0.75);
        bodyY = 0.68 - crouch * 0.18;
        torsoPitch = crouch * 0.52 - lift * 0.1;
        lShoulderX = -0.8 - lift * 1.95;
        rShoulderX = -0.8 - lift * 1.95;
        lShoulderZ = -0.18;
        rShoulderZ = 0.18;
        lElbowX = -0.45 + lift * 0.3;
        rElbowX = -0.45 + lift * 0.3;
        lLegX = -crouch * 0.35;
        rLegX = crouch * 0.25;
        break;
      }
      case 'showcase-host': {
        // Welcoming gesture pointing toward the counter trays
        rShoulderX = -0.58;
        rShoulderZ = 0.36 + Math.sin(elapsed * 2.4) * 0.1;
        rElbowX = -0.45;
        lShoulderX = -0.28;
        lShoulderZ = -0.22;
        headYaw = Math.sin(elapsed * 1.5) * 0.16;
        break;
      }
      case 'fry-jalebi': {
        // Leaning over hot kadhai swirling jhara ladle
        showJhara = true;
        torsoPitch = 0.22;
        headPitch = 0.20;
        const swirl = elapsed * 3.6;
        rShoulderX = -1.05 + Math.sin(swirl) * 0.12;
        rShoulderZ = 0.22 + Math.cos(swirl) * 0.14;
        rElbowX = -0.42;
        lShoulderX = -0.42;
        lShoulderZ = -0.28;
        lElbowX = -0.55;
        break;
      }
      case 'pack-box': {
        // Both hands over gift box tying golden ribbon
        torsoPitch = 0.18;
        headPitch = 0.18;
        const tie = Math.sin(elapsed * 4.5) * 0.12;
        lShoulderX = -0.88 + tie;
        rShoulderX = -0.88 - tie;
        lShoulderZ = 0.16;
        rShoulderZ = -0.16;
        lElbowX = -0.55;
        rElbowX = -0.55;
        break;
      }
      case 'present-bill': {
        // Warm inviting smile behind counter presenting the wrapped gift box
        torsoPitch = 0.04;
        headYaw = Math.sin(elapsed * 1.3) * 0.1;
        headPitch = -0.04;
        lShoulderX = -0.52;
        lShoulderZ = -0.30;
        lElbowX = -0.48;
        rShoulderX = -0.55;
        rShoulderZ = 0.30;
        rElbowX = -0.48;
        break;
      }
      case 'celebrate': {
        // Celebratory joyful arms raised high in a welcoming V-shape!
        const bounce = Math.abs(Math.sin(elapsed * 6.0));
        bodyY = 0.68 + bounce * 0.07;
        torsoPitch = -0.05;
        headPitch = -0.10;
        headYaw = Math.sin(elapsed * 3.2) * 0.14;
        lShoulderX = -0.18;
        lShoulderZ = -2.55 - Math.sin(elapsed * 6.5) * 0.14;
        lElbowX = -0.25;
        rShoulderX = -0.18;
        rShoulderZ = 2.55 + Math.sin(elapsed * 6.5) * 0.14;
        rElbowX = -0.25;
        break;
      }
    }

    const j = dist > 1.8 ? 1 : 1 - Math.exp(-12 * dt);
    bodyRoot.position.y += (bodyY - bodyRoot.position.y) * j;
    torso.rotation.x += (torsoPitch - torso.rotation.x) * j;
    headGroup.rotation.y += (headYaw - headGroup.rotation.y) * j;
    headGroup.rotation.x += (headPitch - headGroup.rotation.x) * j;

    leftArm.shoulder.rotation.x += (lShoulderX - leftArm.shoulder.rotation.x) * j;
    leftArm.shoulder.rotation.z += (lShoulderZ - leftArm.shoulder.rotation.z) * j;
    leftArm.elbow.rotation.x += (lElbowX - leftArm.elbow.rotation.x) * j;

    rightArm.shoulder.rotation.x += (rShoulderX - rightArm.shoulder.rotation.x) * j;
    rightArm.shoulder.rotation.z += (rShoulderZ - rightArm.shoulder.rotation.z) * j;
    rightArm.elbow.rotation.x += (rElbowX - rightArm.elbow.rotation.x) * j;

    leftLeg.rotation.x += (lLegX - leftLeg.rotation.x) * j;
    rightLeg.rotation.x += (rLegX - rightLeg.rotation.x) * j;
    jharaGroup.visible = showJhara;
  };

  return {
    root,
    update,
    dispose: () => {
      ownedGeos.forEach((g) => g.dispose());
      ownedMats.forEach((m) => m.dispose());
    },
  };
}
