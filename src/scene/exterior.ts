import * as THREE from 'three';
import { ShopMaterialLibrary } from './materials';
import { ShopTextureSet } from './textures';

export interface ExteriorHandles {
  group: THREE.Group;
  setShutterOpen: (openAmount: number) => void;
  updateIdle: (elapsed: number) => void;
  dispose: () => void;
}

export function createExteriorStreet(
  materials: ShopMaterialLibrary,
  textures: ShopTextureSet,
): ExteriorHandles {
  const group = new THREE.Group();
  group.name = 'StreetExterior';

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

  // --- Street Road & Sidewalk (extending wide so no empty void) ---
  const road = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(54, 24)),
    materials.roadAsphalt,
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.06, 11.5);
  road.receiveShadow = true;
  group.add(road);

  const sidewalk = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(36, 0.08, 2.7)),
    materials.sidewalkStone,
  );
  sidewalk.position.set(0, -0.04, 2.65);
  sidewalk.receiveShadow = true;
  group.add(sidewalk);

  // Stone threshold step into shop
  const threshold = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.8, 0.06, 0.65)),
    materials.sidewalkStone,
  );
  threshold.position.set(0, 0.0, 1.55);
  threshold.receiveShadow = true;
  group.add(threshold);

  // --- Main SWEET SHOP Heritage 2-Story Facade (x: -3.6 to +3.6, z: 1.35) ---
  // Left & Right front piers framing doorway opening (x: -2.2 to +2.2, y: 0 to 3.05)
  const leftPier = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(1.4, 3.25, 0.45)),
    materials.plasterCream,
  );
  leftPier.position.set(-2.9, 1.625, 1.35);
  leftPier.castShadow = true;
  leftPier.receiveShadow = true;
  group.add(leftPier);

  const rightPier = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(1.4, 3.25, 0.45)),
    materials.plasterCream,
  );
  rightPier.position.set(2.9, 1.625, 1.35);
  rightPier.castShadow = true;
  rightPier.receiveShadow = true;
  group.add(rightPier);

  // Emerald-trimmed doorway jambs
  const jambGeo = regGeo(new THREE.BoxGeometry(0.18, 3.12, 0.52));
  const leftJamb = new THREE.Mesh(jambGeo, materials.emeraldPaint);
  leftJamb.position.set(-2.24, 1.56, 1.36);
  const rightJamb = new THREE.Mesh(jambGeo, materials.emeraldPaint);
  rightJamb.position.set(2.24, 1.56, 1.36);
  group.add(leftJamb, rightJamb);

  // Upper facade wall (y: 3.15 to 7.6)
  const upperWall = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(7.2, 4.45, 0.45)),
    materials.plasterCream,
  );
  upperWall.position.set(0, 5.38, 1.35);
  upperWall.castShadow = true;
  upperWall.receiveShadow = true;
  group.add(upperWall);

  // Architectural cornice & parapet moldings
  const midLedge = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(7.45, 0.16, 0.72)),
    materials.plasterCream,
  );
  midLedge.position.set(0, 4.42, 1.46);
  const roofCornice = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(7.55, 0.24, 0.82)),
    materials.plasterCream,
  );
  roofCornice.position.set(0, 7.62, 1.48);
  const parapetBand = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(7.2, 0.14, 0.5)),
    materials.emeraldPaint,
  );
  parapetBand.position.set(0, 7.34, 1.38);
  group.add(midLedge, roofCornice, parapetBand);

  // 3 Upper Floor Arched Turquoise Louvered Windows
  const windowFrameGeo = regGeo(new THREE.BoxGeometry(1.18, 1.85, 0.14));
  const shutterLeafGeo = regGeo(new THREE.BoxGeometry(0.46, 1.52, 0.08));
  const sillGeo = regGeo(new THREE.BoxGeometry(1.32, 0.12, 0.28));
  const archGeo = regGeo(new THREE.CylinderGeometry(0.56, 0.56, 0.16, 18, 1, false, 0, Math.PI));

  [-2.05, 0, 2.05].forEach((wx) => {
    const winGroup = new THREE.Group();
    winGroup.position.set(wx, 5.72, 1.58);

    const frame = new THREE.Mesh(windowFrameGeo, materials.darkWood);
    winGroup.add(frame);

    const arch = new THREE.Mesh(archGeo, materials.turquoiseShutter);
    arch.rotation.z = Math.PI / 2;
    arch.rotation.y = Math.PI / 2;
    arch.position.set(0, 0.78, 0.02);
    winGroup.add(arch);

    const leftLeaf = new THREE.Mesh(shutterLeafGeo, materials.turquoiseShutter);
    leftLeaf.position.set(-0.26, -0.06, 0.06);
    const rightLeaf = new THREE.Mesh(shutterLeafGeo, materials.turquoiseShutter);
    rightLeaf.position.set(0.26, -0.06, 0.06);
    winGroup.add(leftLeaf, rightLeaf);

    const sill = new THREE.Mesh(sillGeo, materials.plasterCream);
    sill.position.set(0, -0.96, 0.08);
    winGroup.add(sill);

    group.add(winGroup);
  });

  // Subtle heritage AC box mounted below right upper window
  const acBox = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.76, 0.48, 0.34)),
    regMat(new THREE.MeshStandardMaterial({ color: 0xd9d5ca, roughness: 0.62, metalness: 0.18 })),
  );
  acBox.position.set(1.32, 4.78, 1.68);
  const acGrill = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 14)),
    materials.ironKadhai,
  );
  acGrill.rotation.x = Math.PI / 2;
  acGrill.position.set(1.16, 4.78, 1.85);
  group.add(acBox, acGrill);

  // --- Main Emerald & Gold Fascia Signboard ("SWEET SHOP · मिठाई एवं नमकीन · 1965") ---
  const signHousing = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(5.16, 1.18, 0.24)),
    materials.emeraldDark,
  );
  signHousing.position.set(0, 3.74, 1.60);
  signHousing.castShadow = true;
  group.add(signHousing);

  const signFaceMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.fasciaSign,
      roughness: 0.38,
      metalness: 0.12,
      emissive: 0x261a06,
      emissiveIntensity: 0.32,
    }),
  );
  const signFace = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(5.02, 1.06)), signFaceMat);
  signFace.position.set(0, 3.74, 1.73);
  group.add(signFace);

  // Brass overhang gooseneck lamps illuminating the signboard
  [-1.65, 0, 1.65].forEach((lx) => {
    const stem = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8)),
      materials.brassGold,
    );
    stem.rotation.x = Math.PI / 2.6;
    stem.position.set(lx, 4.35, 1.82);
    const shade = new THREE.Mesh(
      regGeo(new THREE.ConeGeometry(0.12, 0.11, 14, 1, true)),
      materials.emeraldDark,
    );
    shade.position.set(lx, 4.28, 1.96);
    const bulb = new THREE.Mesh(
      regGeo(new THREE.SphereGeometry(0.045, 10, 10)),
      materials.glowWarmBulb,
    );
    bulb.position.set(lx, 4.24, 1.96);
    group.add(stem, shade, bulb);
  });

  // --- Animated Corrugated Green Roll-Up Shutter ("SS" Crest + "SWEET SHOP") ---
  const shutterBox = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.56, 0.28, 0.38)),
    materials.emeraldDark,
  );
  shutterBox.position.set(0, 3.09, 1.38);
  group.add(shutterBox);

  // Pivot shutter at top edge (y = 3.04) so scaling Y smoothly rolls it upward into the box!
  const shutterPivot = new THREE.Group();
  shutterPivot.position.set(0, 3.04, 1.35);
  group.add(shutterPivot);

  const shutterMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.shutterFront,
      roughness: 0.45,
      metalness: 0.35,
    }),
  );
  const shutterHeight = 3.02;
  const shutterMesh = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.42, shutterHeight, 0.08)),
    [
      materials.emeraldDark,
      materials.emeraldDark,
      materials.emeraldDark,
      materials.emeraldDark,
      shutterMat,
      materials.emeraldDark,
    ],
  );
  shutterMesh.position.y = -shutterHeight / 2;
  shutterMesh.castShadow = true;
  shutterMesh.receiveShadow = true;
  shutterPivot.add(shutterMesh);

  // Bottom metal handle bar on shutter
  const shutterHandleBar = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.44, 0.08, 0.14)),
    materials.brassGold,
  );
  shutterHandleBar.position.set(0, 0.06, 1.38);
  group.add(shutterHandleBar);

  // --- Festive Marigold Flower Garlands (Genda Phool) via InstancedMesh ---
  const flowerPoints: { pos: THREE.Vector3; isOrange: boolean; scale: number }[] = [];
  // Top festoon swags across doorway lintel
  const swagCount = 4;
  const swagSpan = 4.5 / swagCount;
  for (let s = 0; s < swagCount; s++) {
    const startX = -2.25 + s * swagSpan;
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = startX + t * swagSpan;
      const sag = Math.sin(t * Math.PI) * 0.28;
      const y = 3.06 - sag;
      flowerPoints.push({
        pos: new THREE.Vector3(x, y, 1.66 + Math.sin(t * Math.PI) * 0.04),
        isOrange: (i + s) % 3 !== 0,
        scale: 0.88 + ((i * 19 + s * 7) % 5) * 0.06,
      });
    }
  }
  // Vertical hanging side garlands on both doorway jambs
  [-2.28, 2.28].forEach((gx) => {
    for (let i = 0; i < 16; i++) {
      const y = 2.96 - i * 0.14;
      flowerPoints.push({
        pos: new THREE.Vector3(gx, y, 1.68),
        isOrange: i % 3 !== 1,
        scale: 0.9 + (i % 3) * 0.07,
      });
    }
  });

  const flowerGeo = regGeo(new THREE.IcosahedronGeometry(0.068, 1));
  const orangeFlowers = flowerPoints.filter((f) => f.isOrange);
  const yellowFlowers = flowerPoints.filter((f) => !f.isOrange);

  const orangeInst = new THREE.InstancedMesh(flowerGeo, materials.marigoldOrange, orangeFlowers.length);
  const yellowInst = new THREE.InstancedMesh(flowerGeo, materials.marigoldYellow, yellowFlowers.length);
  const dummy = new THREE.Object3D();

  orangeFlowers.forEach((f, idx) => {
    dummy.position.copy(f.pos);
    dummy.scale.setScalar(f.scale);
    dummy.rotation.set(idx * 0.5, idx * 0.7, 0);
    dummy.updateMatrix();
    orangeInst.setMatrixAt(idx, dummy.matrix);
  });
  yellowFlowers.forEach((f, idx) => {
    dummy.position.copy(f.pos);
    dummy.scale.setScalar(f.scale);
    dummy.rotation.set(idx * 0.6, idx * 0.4, 0);
    dummy.updateMatrix();
    yellowInst.setMatrixAt(idx, dummy.matrix);
  });
  orangeInst.computeBoundingSphere();
  yellowInst.computeBoundingSphere();

  const garlandGroup = new THREE.Group();
  garlandGroup.add(orangeInst, yellowInst);
  group.add(garlandGroup);

  // --- Exterior Props: Chalkboard Easel, Brass Milk Can, Potted Plants, Vintage Bicycle ---
  // 1. Chalkboard Easel (x = -2.75, z = 2.15)
  const easelGroup = new THREE.Group();
  easelGroup.position.set(-2.75, 0, 2.15);
  easelGroup.rotation.y = 0.28;

  const boardFrame = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.68, 0.92, 0.05)),
    materials.darkWood,
  );
  boardFrame.position.set(0, 0.64, 0);
  boardFrame.rotation.x = -0.14;
  boardFrame.castShadow = true;
  easelGroup.add(boardFrame);

  const chalkFace = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(0.60, 0.84)),
    regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.chalkboard, roughness: 0.85 })),
  );
  chalkFace.position.set(0, 0.64, 0.028);
  chalkFace.rotation.x = -0.14;
  easelGroup.add(chalkFace);

  const legGeo = regGeo(new THREE.BoxGeometry(0.045, 0.34, 0.045));
  [-0.26, 0.26].forEach((lx) => {
    const fl = new THREE.Mesh(legGeo, materials.darkWood);
    fl.position.set(lx, 0.16, 0.06);
    const bl = new THREE.Mesh(legGeo, materials.darkWood);
    bl.position.set(lx, 0.16, -0.20);
    bl.rotation.x = 0.25;
    easelGroup.add(fl, bl);
  });
  group.add(easelGroup);

  // 2. Brass/Steel Milk Can (Doodh ka Dabba) via LatheGeometry
  const canPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.0),
    new THREE.Vector2(0.165, 0.42),
    new THREE.Vector2(0.11, 0.56),
    new THREE.Vector2(0.105, 0.66),
    new THREE.Vector2(0.125, 0.68),
    new THREE.Vector2(0.09, 0.71),
    new THREE.Vector2(0.0, 0.72),
  ];
  const milkCan = new THREE.Mesh(
    regGeo(new THREE.LatheGeometry(canPoints, 18)),
    materials.silverSteel,
  );
  milkCan.position.set(-2.05, 0.0, 2.20);
  milkCan.castShadow = true;
  group.add(milkCan);

  // 3. Terracotta Potted Plants
  const potMat = regMat(new THREE.MeshStandardMaterial({ color: 0xb65834, roughness: 0.82 }));
  [-3.25, 2.48].forEach((px) => {
    const potGroup = new THREE.Group();
    potGroup.position.set(px, 0, 1.85);
    const pot = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.17, 0.12, 0.32, 14)), potMat);
    pot.position.y = 0.16;
    pot.castShadow = true;
    potGroup.add(pot);

    for (let b = 0; b < 5; b++) {
      const bush = new THREE.Mesh(
        regGeo(new THREE.DodecahedronGeometry(0.14 - b * 0.012, 1)),
        materials.leafGreen,
      );
      const angle = (b / 5) * Math.PI * 2;
      bush.position.set(Math.cos(angle) * 0.08, 0.42 + (b % 2) * 0.08, Math.sin(angle) * 0.08);
      potGroup.add(bush);
    }
    group.add(potGroup);
  });

  // 4. Vintage Black Bicycle parked on the right (x = 3.15, z = 2.35)
  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(3.15, 0.0, 2.38);
  bikeGroup.rotation.y = -0.24;

  const bikeFrameMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.35, metalness: 0.75 }),
  );
  const tireMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.88, metalness: 0.05 }),
  );

  const wheelRadius = 0.33;
  const tireGeo = regGeo(new THREE.TorusGeometry(wheelRadius, 0.032, 10, 24));
  const rimGeo = regGeo(new THREE.TorusGeometry(wheelRadius - 0.025, 0.014, 8, 24));
  const spokeGeo = regGeo(new THREE.CylinderGeometry(0.004, 0.004, wheelRadius * 1.9, 6));

  [-0.54, 0.54].forEach((wx) => {
    const wheel = new THREE.Group();
    wheel.position.set(wx, wheelRadius, 0);
    wheel.add(new THREE.Mesh(tireGeo, tireMat));
    wheel.add(new THREE.Mesh(rimGeo, materials.silverSteel));
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(spokeGeo, materials.silverSteel);
      spoke.rotation.z = (s / 4) * Math.PI;
      wheel.add(spoke);
    }
    bikeGroup.add(wheel);
  });

  const makeTube = (a: THREE.Vector3, b: THREE.Vector3, r = 0.018) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const tube = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(r, r, len, 8)), bikeFrameMat);
    tube.position.copy(a).addScaledVector(dir, 0.5);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    tube.castShadow = true;
    return tube;
  };

  const rearAxle = new THREE.Vector3(-0.54, wheelRadius, 0);
  const frontAxle = new THREE.Vector3(0.54, wheelRadius, 0);
  const bb = new THREE.Vector3(-0.08, 0.32, 0);
  const seatCluster = new THREE.Vector3(-0.22, 0.82, 0);
  const headTop = new THREE.Vector3(0.38, 0.84, 0);
  const headBot = new THREE.Vector3(0.42, 0.68, 0);

  bikeGroup.add(
    makeTube(rearAxle, bb),
    makeTube(rearAxle, seatCluster),
    makeTube(bb, seatCluster),
    makeTube(seatCluster, headTop),
    makeTube(bb, headBot),
    makeTube(headTop, frontAxle),
  );

  // Saddle & Handlebars
  const saddle = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.22, 0.06, 0.11)),
    materials.darkWood,
  );
  saddle.position.set(-0.24, 0.88, 0);
  bikeGroup.add(saddle);

  const handlebar = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 8)),
    materials.silverSteel,
  );
  handlebar.rotation.x = Math.PI / 2;
  handlebar.position.set(0.36, 0.94, 0);
  bikeGroup.add(handlebar);

  group.add(bikeGroup);

  // --- Neighboring Heritage Buildings (Left Pale-Blue Kirana + Right Terracotta Haveli) ---
  // Left Neighbor (x: -11.6 to -3.6)
  const leftBldg = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(8.0, 7.2, 4.0)),
    materials.neighborBlue,
  );
  leftBldg.position.set(-7.6, 3.6, -0.45);
  leftBldg.receiveShadow = true;
  group.add(leftBldg);

  const leftSign = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(4.2, 1.0)),
    regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.neighborSign, roughness: 0.55 })),
  );
  leftSign.position.set(-6.4, 3.55, 1.58);
  group.add(leftSign);

  const leftClosedShutter = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(3.8, 2.85, 0.12)),
    regMat(new THREE.MeshStandardMaterial({ color: 0x5c6d75, roughness: 0.62, metalness: 0.25 })),
  );
  leftClosedShutter.position.set(-6.4, 1.44, 1.56);
  group.add(leftClosedShutter);

  // Upper windows on left neighbor
  [-5.2, -7.8].forEach((nx) => {
    const nw = new THREE.Mesh(regGeo(new THREE.BoxGeometry(1.1, 1.6, 0.14)), materials.darkWood);
    nw.position.set(nx, 5.55, 1.56);
    group.add(nw);
  });

  // Right Neighbor (x: +3.6 to +11.6)
  const rightBldg = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(8.0, 7.4, 4.0)),
    materials.neighborTerracotta,
  );
  rightBldg.position.set(7.6, 3.7, -0.45);
  rightBldg.receiveShadow = true;
  group.add(rightBldg);

  const rightDoor = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(3.2, 2.9, 0.14)),
    materials.darkWood,
  );
  rightDoor.position.set(6.2, 1.45, 1.56);
  group.add(rightDoor);

  [5.4, 7.9].forEach((rx) => {
    const rw = new THREE.Mesh(regGeo(new THREE.BoxGeometry(1.15, 1.65, 0.14)), materials.turquoiseShutter);
    rw.position.set(rx, 5.55, 1.56);
    group.add(rw);
  });

  const setShutterOpen = (openAmount: number) => {
    const clamped = Math.max(0, Math.min(1, openAmount));
    // Roll shutter up smoothly into top housing
    const scaleY = Math.max(0.03, 1 - clamped * 0.97);
    shutterPivot.scale.y = scaleY;
    shutterHandleBar.position.y = 0.06 + clamped * 2.92;
  };

  const updateIdle = (elapsed: number) => {
    // Gentle breeze sway on marigold garlands
    garlandGroup.rotation.z = Math.sin(elapsed * 1.6) * 0.006;
  };

  return {
    group,
    setShutterOpen,
    updateIdle,
    dispose: () => {
      ownedGeos.forEach((g) => g.dispose());
      ownedMats.forEach((m) => m.dispose());
    },
  };
}
