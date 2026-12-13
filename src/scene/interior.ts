import * as THREE from 'three';
import { SHOWCASE_SWEETS, UPPER_SHELF_SWEETS } from '../data/sweets';
import { ShopMaterialLibrary } from './materials';
import { ShopTextureSet } from './textures';

export interface InteriorHandles {
  group: THREE.Group;
  giftBoxGroup: THREE.Group;
  updateIdle: (elapsed: number, activeTrayIndex: number, isBilling: boolean) => void;
  dispose: () => void;
}

export function createShopInterior(
  materials: ShopMaterialLibrary,
  textures: ShopTextureSet,
): InteriorHandles {
  const group = new THREE.Group();
  group.name = 'ShopInterior';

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

  // --- Room Shell (x: -4.2 to +4.2, z: -7.0 to +1.35, y: 0.02 to 3.95) ---
  const floor = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(8.5, 8.6)),
    materials.floorStone,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.02, -2.8);
  floor.receiveShadow = true;
  group.add(floor);

  const ceiling = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(8.5, 8.6)),
    regMat(new THREE.MeshStandardMaterial({ color: 0xefe6d4, roughness: 0.9 })),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 3.95, -2.8);
  group.add(ceiling);

  // Back wall (z = -6.85)
  const backWall = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(8.5, 4.0)),
    materials.plasterCream,
  );
  backWall.position.set(0, 1.98, -6.85);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Left wall (x = -4.2) & Right wall (x = +4.2)
  const leftWall = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(8.6, 4.0)),
    materials.plasterCream,
  );
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-4.2, 1.98, -2.8);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(8.6, 4.0)),
    materials.plasterCream,
  );
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(4.2, 1.98, -2.8);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  // Heritage green dado stripe along left wall (matches reference video)
  const dadoStripe = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.05, 0.14, 8.2)),
    materials.emeraldPaint,
  );
  dadoStripe.position.set(-4.16, 1.24, -2.7);
  group.add(dadoStripe);

  // Warm overhead brass pendant lamps
  [-2.2, 0.6, 2.4].forEach((lx) => {
    const cord = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 6)),
      materials.ironKadhai,
    );
    cord.position.set(lx, 3.58, -3.1);
    const dome = new THREE.Mesh(
      regGeo(new THREE.ConeGeometry(0.24, 0.18, 16, 1, true)),
      materials.brassGold,
    );
    dome.position.set(lx, 3.22, -3.1);
    const bulb = new THREE.Mesh(
      regGeo(new THREE.SphereGeometry(0.065, 10, 10)),
      materials.glowWarmBulb,
    );
    bulb.position.set(lx, 3.16, -3.1);
    group.add(cord, dome, bulb);
  });

  // --- Back Display Shelves (z = -6.35): Mithai Gift Boxes on Left, Glass Jars on Right ---
  const shelfCabinet = new THREE.Group();
  shelfCabinet.position.set(0.2, 0.02, -6.35);

  const cabinetBack = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(7.6, 3.35, 0.12)),
    materials.darkWood,
  );
  cabinetBack.position.set(0, 1.68, -0.32);
  shelfCabinet.add(cabinetBack);

  // Horizontal teakwood shelves (5 levels)
  const shelfLevels = [0.62, 1.26, 1.88, 2.48, 3.08];
  const shelfGeo = regGeo(new THREE.BoxGeometry(7.6, 0.07, 0.62));
  shelfLevels.forEach((sy) => {
    const plank = new THREE.Mesh(shelfGeo, materials.teakWood);
    plank.position.set(0, sy, 0);
    plank.receiveShadow = true;
    shelfCabinet.add(plank);
  });

  // Vertical dividers
  [-3.76, -0.38, 3.76].forEach((vx) => {
    const div = new THREE.Mesh(
      regGeo(new THREE.BoxGeometry(0.09, 3.35, 0.64)),
      materials.teakWood,
    );
    div.position.set(vx, 1.68, 0);
    shelfCabinet.add(div);
  });

  // Stacked Green-and-Gold "SWEET SHOP" Mithai Boxes (Left shelving bays)
  const boxSideMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.mithaiBoxSide, roughness: 0.44 }),
  );
  const boxTopMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.mithaiBoxTop, roughness: 0.42 }),
  );
  const boxMaterials = [
    materials.emeraldPaint,
    materials.emeraldPaint,
    boxTopMat,
    materials.emeraldDark,
    boxSideMat,
    materials.emeraldPaint,
  ];
  const stackBoxGeo = regGeo(new THREE.BoxGeometry(0.56, 0.14, 0.42));

  shelfLevels.slice(0, 4).forEach((sy, levelIdx) => {
    for (let col = 0; col < 5; col++) {
      const bx = -3.3 + col * 0.66;
      const stackHeight = levelIdx === 0 ? 3 : 2 + ((col + levelIdx) % 2);
      for (let s = 0; s < stackHeight; s++) {
        const box = new THREE.Mesh(stackBoxGeo, boxMaterials);
        box.position.set(bx, sy + 0.105 + s * 0.145, 0.02);
        shelfCabinet.add(box);
      }
    }
  });

  // Colorful Glass Namkeen / Spice / Dry-Fruit Jars (Right shelving bays)
  const jarColors = [
    0xe6911e, // Golden sev
    0xd64a1c, // Masala bhujia
    0xc9a04e, // Roasted cashews
    0x6a9934, // Pistachios
    0x9b3e1b, // Spiced peanuts
    0xe8be54, // Boondi
    0xbf3022, // Red chilli namkeen
    0xd6b078, // Badam
  ];
  const jarContentGeo = regGeo(new THREE.CylinderGeometry(0.145, 0.145, 0.34, 14));
  const jarOuterGeo = regGeo(new THREE.CylinderGeometry(0.165, 0.165, 0.40, 14));
  const jarLidGeo = regGeo(new THREE.CylinderGeometry(0.14, 0.15, 0.06, 14));

  const jarContentMats = jarColors.map((hex) =>
    regMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.72, metalness: 0.04 })),
  );

  shelfLevels.slice(0, 4).forEach((sy, levelIdx) => {
    for (let col = 0; col < 8; col++) {
      const jx = -0.02 + col * 0.48;
      const matIdx = (col + levelIdx * 3) % jarContentMats.length;
      const content = new THREE.Mesh(jarContentGeo, jarContentMats[matIdx]);
      content.position.set(jx, sy + 0.21, 0.04);
      const outer = new THREE.Mesh(jarOuterGeo, materials.jarGlass);
      outer.position.set(jx, sy + 0.23, 0.04);
      const lid = new THREE.Mesh(jarLidGeo, levelIdx % 2 === 0 ? materials.brassGold : materials.emeraldPaint);
      lid.position.set(jx, sy + 0.45, 0.04);
      shelfCabinet.add(content, outer, lid);
    }
  });

  group.add(shelfCabinet);

  // --- Main Glass & Teakwood Mithai Display Counter (x: -1.6 to +3.2, z: -3.2) ---
  const counterGroup = new THREE.Group();
  group.add(counterGroup);

  // Teakwood base (y: 0.02 to 0.85)
  const counterBase = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.8, 0.83, 1.06)),
    materials.teakWood,
  );
  counterBase.position.set(0.8, 0.435, -3.2);
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  counterGroup.add(counterBase);

  // Gold horizontal trim rails on counter base
  const railGeo = regGeo(new THREE.BoxGeometry(4.84, 0.04, 1.09));
  const topRail = new THREE.Mesh(railGeo, materials.brassGold);
  topRail.position.set(0.8, 0.85, -3.2);
  const botRail = new THREE.Mesh(railGeo, materials.brassGold);
  botRail.position.set(0.8, 0.05, -3.2);
  counterGroup.add(topRail, botRail);

  // Front Emerald & Gold "SWEET SHOP" Medallion Plaque on counter base
  const plaqueFrame = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(1.16, 0.44, 0.04)),
    materials.brassGold,
  );
  plaqueFrame.position.set(0.8, 0.46, -2.66);
  const plaqueFace = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(1.10, 0.38)),
    regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.counterPlaque, roughness: 0.38 })),
  );
  plaqueFace.position.set(0.8, 0.46, -2.635);
  counterGroup.add(plaqueFrame, plaqueFace);

  // Dark inner showcase deck
  const showcaseDeck = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.7, 0.03, 0.98)),
    materials.darkWood,
  );
  showcaseDeck.position.set(0.8, 0.875, -3.2);
  counterGroup.add(showcaseDeck);

  // Brass corner posts for glass display case (y: 0.86 to 1.46)
  const postGeo = regGeo(new THREE.BoxGeometry(0.04, 0.60, 0.04));
  [
    [-1.58, -2.69],
    [3.18, -2.69],
    [-1.58, -3.71],
    [3.18, -3.71],
    [0.8, -2.69],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, materials.brassGold);
    post.position.set(px, 1.16, pz);
    counterGroup.add(post);
  });

  // Glass enclosure panels (depthWrite: false, explicit renderOrder so interior mithai stays razor-sharp)
  const frontGlass = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(4.76, 0.60)),
    materials.showcaseGlass,
  );
  frontGlass.position.set(0.8, 1.16, -2.68);
  frontGlass.renderOrder = 10;

  const topGlass = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.82, 0.03, 1.06)),
    materials.showcaseGlass,
  );
  topGlass.position.set(0.8, 1.465, -3.2);
  topGlass.renderOrder = 11;

  const upperShelfGlass = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.64, 0.02, 0.42)),
    materials.showcaseGlass,
  );
  upperShelfGlass.position.set(0.8, 1.18, -3.44);
  upperShelfGlass.renderOrder = 9;

  // Warm interior showcase LED light strip along top front edge
  const ledStrip = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.66, 0.025, 0.04)),
    materials.glowWarmBulb,
  );
  ledStrip.position.set(0.8, 1.44, -2.74);

  counterGroup.add(frontGlass, topGlass, upperShelfGlass, ledStrip);

  // --- 5 Hero 3D Mithai Trays on Main Deck (y = 0.89, z = -3.08) ---
  const trayMetalGeo = regGeo(new THREE.BoxGeometry(0.74, 0.032, 0.50));
  const trayHighlightRings: THREE.Mesh[] = [];
  const trayHighlightMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4b41a,
      emissive: 0xf4b41a,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    }),
  );

  const buildPriceTag = (hindi: string, priceLabel: string, x: number, y: number, z: number) => {
    const tex = textures.createTrayTag(hindi, priceLabel);
    const mat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tex,
        roughness: 0.62,
        metalness: 0.02,
      }),
    );
    const card = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.30, 0.13)), mat);
    card.position.set(x, y, z);
    card.rotation.x = -0.45;
    counterGroup.add(card);
  };

  // Brushed slate-steel tray finish so white/silver/cream mithais stand out cleanly
  const trayDarkSteelMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x7c828a, roughness: 0.36, metalness: 0.72 }),
  );

  // Materials for each of the 5 hero sweets
  const laddooMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xf46910, roughness: 0.72, metalness: 0.04 }),
  );
  const kajuBodyMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xefe8d9, roughness: 0.42, metalness: 0.06 }),
  );
  const besanMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xd99220, roughness: 0.56, metalness: 0.05 }),
  );
  const pistaMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x5c9632, roughness: 0.65, metalness: 0.02 }),
  );
  const jamunMat = regMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x4b1a07,
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    }),
  );
  const kalakandMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xf7ecd3, roughness: 0.68, metalness: 0.02 }),
  );

  // Shared micro-geometries for sweets
  const laddooGeo = regGeo(new THREE.SphereGeometry(0.036, 12, 10));
  const diamondShape = new THREE.Shape();
  diamondShape.moveTo(0, 0.048);
  diamondShape.lineTo(0.036, 0);
  diamondShape.lineTo(0, -0.048);
  diamondShape.lineTo(-0.036, 0);
  diamondShape.closePath();
  const kajuGeo = regGeo(
    new THREE.ExtrudeGeometry(diamondShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelSize: 0.003,
      bevelThickness: 0.003,
      bevelSegments: 2,
    }),
  );
  kajuGeo.rotateX(Math.PI / 2);

  const barfiGeo = regGeo(new THREE.BoxGeometry(0.064, 0.034, 0.064));
  const pistaGeo = regGeo(new THREE.BoxGeometry(0.026, 0.008, 0.012));
  const jamunGeo = regGeo(new THREE.SphereGeometry(0.032, 12, 10));
  const kalakandGeo = regGeo(new THREE.BoxGeometry(0.072, 0.044, 0.072));

  SHOWCASE_SWEETS.forEach((sweet, idx) => {
    const tx = sweet.trayX;
    const ty = 0.905;
    const tz = -3.04;

    const tray = new THREE.Mesh(trayMetalGeo, trayDarkSteelMat);
    tray.position.set(tx, ty, tz);
    tray.receiveShadow = true;
    counterGroup.add(tray);

    // Subtle gold indicator strip under active tray front edge
    const highlight = new THREE.Mesh(
      regGeo(new THREE.BoxGeometry(0.72, 0.012, 0.018)),
      trayHighlightMat,
    );
    highlight.position.set(tx, ty + 0.015, tz + 0.255);
    counterGroup.add(highlight);
    trayHighlightRings.push(highlight);

    // Price placard in Hindi + ₹/kg
    buildPriceTag(
      sweet.hindiName,
      `₹${sweet.pricePerKg.toLocaleString('en-IN')} / kg`,
      tx,
      ty + 0.068,
      tz + 0.265,
    );

    // Populate tray with authentic 3D sweet geometry via InstancedMesh
    if (idx === 0) {
      // Motichoor Laddoo — 3-layer pyramid stack!
      const positions: THREE.Vector3[] = [];
      // Layer 0 (7x4)
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 7; c++) {
          positions.push(new THREE.Vector3(tx - 0.22 + c * 0.073, ty + 0.048, tz - 0.11 + r * 0.073));
        }
      }
      // Layer 1 (6x3)
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          positions.push(new THREE.Vector3(tx - 0.183 + c * 0.073, ty + 0.104, tz - 0.073 + r * 0.073));
        }
      }
      // Layer 2 (5x2)
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 5; c++) {
          positions.push(new THREE.Vector3(tx - 0.146 + c * 0.073, ty + 0.16, tz - 0.036 + r * 0.073));
        }
      }
      const inst = new THREE.InstancedMesh(laddooGeo, laddooMat, positions.length);
      const d = new THREE.Object3D();
      positions.forEach((p, i) => {
        d.position.copy(p);
        d.scale.setScalar(0.95 + (i % 3) * 0.04);
        d.updateMatrix();
        inst.setMatrixAt(i, d.matrix);
      });
      inst.computeBoundingSphere();
      counterGroup.add(inst);
    } else if (idx === 1) {
      // Kaju Katli — neat diamond-cut cashew fudge topped with gleaming silver varq
      const positions: THREE.Vector3[] = [];
      for (let layer = 0; layer < 2; layer++) {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 7; c++) {
            positions.push(
              new THREE.Vector3(
                tx - 0.24 + c * 0.08 + (r % 2) * 0.02,
                ty + 0.036 + layer * 0.024,
                tz - 0.13 + r * 0.086,
              ),
            );
          }
        }
      }
      const inst = new THREE.InstancedMesh(kajuGeo, kajuBodyMat, positions.length);
      const varqGeo = regGeo(new THREE.PlaneGeometry(0.046, 0.062));
      varqGeo.rotateX(-Math.PI / 2);
      const varqInst = new THREE.InstancedMesh(varqGeo, materials.silverVarq, positions.length);
      const d = new THREE.Object3D();
      positions.forEach((p, i) => {
        d.position.copy(p);
        d.rotation.set(0, 0.15, 0);
        d.updateMatrix();
        inst.setMatrixAt(i, d.matrix);

        d.position.set(p.x, p.y + 0.005, p.z);
        d.rotation.set(0, Math.PI / 4, 0);
        d.updateMatrix();
        varqInst.setMatrixAt(i, d.matrix);
      });
      inst.computeBoundingSphere();
      varqInst.computeBoundingSphere();
      counterGroup.add(inst, varqInst);
    } else if (idx === 2) {
      // Besan Barfi — golden square fudge garnished with green pistachio slivers
      const positions: THREE.Vector3[] = [];
      for (let layer = 0; layer < 2; layer++) {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 7; c++) {
            positions.push(
              new THREE.Vector3(tx - 0.23 + c * 0.076, ty + 0.036 + layer * 0.036, tz - 0.12 + r * 0.078),
            );
          }
        }
      }
      const inst = new THREE.InstancedMesh(barfiGeo, besanMat, positions.length);
      const pInst = new THREE.InstancedMesh(pistaGeo, pistaMat, positions.length);
      const d = new THREE.Object3D();
      positions.forEach((p, i) => {
        d.position.copy(p);
        d.rotation.set(0, 0, 0);
        d.updateMatrix();
        inst.setMatrixAt(i, d.matrix);

        d.position.set(p.x, p.y + 0.02, p.z);
        d.rotation.set(0, (i % 5) * 0.5, 0);
        d.updateMatrix();
        pInst.setMatrixAt(i, d.matrix);
      });
      inst.computeBoundingSphere();
      pInst.computeBoundingSphere();
      counterGroup.add(inst, pInst);
    } else if (idx === 3) {
      // Gulab Jamun — glossy dark-caramel spheres in golden-amber rose syrup!
      const syrupPool = new THREE.Mesh(
        regGeo(new THREE.BoxGeometry(0.68, 0.03, 0.44)),
        materials.syrupAmber,
      );
      syrupPool.position.set(tx, ty + 0.032, tz);
      counterGroup.add(syrupPool);

      const positions: THREE.Vector3[] = [];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 8; c++) {
          positions.push(new THREE.Vector3(tx - 0.25 + c * 0.072, ty + 0.056, tz - 0.15 + r * 0.074));
        }
      }
      const inst = new THREE.InstancedMesh(jamunGeo, jamunMat, positions.length);
      const d = new THREE.Object3D();
      positions.forEach((p, i) => {
        d.position.copy(p);
        d.scale.set(1, 0.94, 1);
        d.updateMatrix();
        inst.setMatrixAt(i, d.matrix);
      });
      inst.computeBoundingSphere();
      counterGroup.add(inst);
    } else {
      // Kalakand — creamy pale milk-cake squares with saffron/pistachio flecks
      const positions: THREE.Vector3[] = [];
      for (let layer = 0; layer < 2; layer++) {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 6; c++) {
            positions.push(
              new THREE.Vector3(tx - 0.21 + c * 0.084, ty + 0.04 + layer * 0.044, tz - 0.12 + r * 0.082),
            );
          }
        }
      }
      const inst = new THREE.InstancedMesh(kalakandGeo, kalakandMat, positions.length);
      const pInst = new THREE.InstancedMesh(pistaGeo, pistaMat, positions.length);
      const d = new THREE.Object3D();
      positions.forEach((p, i) => {
        d.position.copy(p);
        d.rotation.set(0, 0, 0);
        d.updateMatrix();
        inst.setMatrixAt(i, d.matrix);

        d.position.set(p.x, p.y + 0.025, p.z);
        d.rotation.set(0, i * 0.8, 0);
        d.updateMatrix();
        pInst.setMatrixAt(i, d.matrix);
      });
      inst.computeBoundingSphere();
      pInst.computeBoundingSphere();
      counterGroup.add(inst, pInst);
    }
  });

  // Upper glass shelf secondary trays (for authentic full-shop visual depth)
  const upperTrayGeo = regGeo(new THREE.BoxGeometry(0.68, 0.026, 0.34));
  const upperPieceGeo = regGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 10));
  UPPER_SHELF_SWEETS.forEach((us) => {
    const uy = 1.205;
    const uz = -3.44;
    const tray = new THREE.Mesh(upperTrayGeo, materials.silverSteel);
    tray.position.set(us.trayX, uy, uz);
    counterGroup.add(tray);

    const mat = regMat(new THREE.MeshStandardMaterial({ color: us.color, roughness: 0.58 }));
    const inst = new THREE.InstancedMesh(upperPieceGeo, mat, 18);
    const d = new THREE.Object3D();
    let k = 0;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        d.position.set(us.trayX - 0.21 + c * 0.084, uy + 0.028, uz - 0.09 + r * 0.09);
        d.updateMatrix();
        inst.setMatrixAt(k++, d.matrix);
      }
    }
    inst.computeBoundingSphere();
    counterGroup.add(inst);

    buildPriceTag(us.hindiName, us.priceLabel, us.trayX, uy + 0.06, uz + 0.18);
  });

  // --- Counter-Top Props (y = 1.48): Brass Weighing Scale (Tarazu), Ledger, Gift Box ---
  // 1. Traditional Brass Tarazu Weighing Scale (x = -0.92, z = -3.18)
  const tarazu = new THREE.Group();
  tarazu.position.set(-0.92, 1.48, -3.18);
  const tBase = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.05, 16)),
    materials.brassGold,
  );
  tBase.position.y = 0.025;
  const tPillar = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.018, 0.024, 0.56, 12)),
    materials.brassGold,
  );
  tPillar.position.y = 0.30;
  const tBeam = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.56, 0.022, 0.022)),
    materials.brassGold,
  );
  tBeam.position.y = 0.56;
  tarazu.add(tBase, tPillar, tBeam);

  [-0.25, 0.25].forEach((px) => {
    const pan = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.11, 0.08, 0.025, 16)),
      materials.brassGold,
    );
    pan.position.set(px, 0.26, 0);
    tarazu.add(pan);
    [-0.07, 0.07].forEach((cx) => {
      const chain = new THREE.Mesh(
        regGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.30, 6)),
        materials.brassGold,
      );
      chain.position.set(px + cx * 0.5, 0.41, 0);
      chain.rotation.z = cx > 0 ? -0.18 : 0.18;
      tarazu.add(chain);
    });
  });
  counterGroup.add(tarazu);

  // 2. Green-and-Gold "SWEET SHOP" Gift Box with Golden Ribbon Bow (x = 1.15, z = -3.02)
  const giftBoxGroup = new THREE.Group();
  giftBoxGroup.position.set(1.15, 1.48, -3.02);
  giftBoxGroup.rotation.y = -0.14;

  const giftBody = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.46, 0.13, 0.34)),
    boxMaterials,
  );
  giftBody.position.y = 0.065;
  giftBody.castShadow = true;
  giftBoxGroup.add(giftBody);

  // Crossing golden silk ribbon bands + bow
  const ribX = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.472, 0.138, 0.044)),
    materials.brassGold,
  );
  ribX.position.y = 0.068;
  const ribZ = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.044, 0.138, 0.352)),
    materials.brassGold,
  );
  ribZ.position.y = 0.068;
  const bowLoopGeo = regGeo(new THREE.TorusGeometry(0.048, 0.014, 8, 16));
  const bowL = new THREE.Mesh(bowLoopGeo, materials.brassGold);
  bowL.position.set(-0.045, 0.16, 0);
  bowL.rotation.set(0.3, 0.3, 0.4);
  const bowR = new THREE.Mesh(bowLoopGeo, materials.brassGold);
  bowR.position.set(0.045, 0.16, 0);
  bowR.rotation.set(0.3, -0.3, -0.4);
  giftBoxGroup.add(ribX, ribZ, bowL, bowR);
  counterGroup.add(giftBoxGroup);

  // --- Side Kitchen Area: Live Iron Kadhai Frying Swirling Jalebis (x = -3.55, z = -4.2) ---
  const kitchenGroup = new THREE.Group();
  group.add(kitchenGroup);

  // Tiled kitchen backsplash on left wall
  const backsplash = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(3.2, 2.3)),
    materials.kitchenTile,
  );
  backsplash.rotation.y = Math.PI / 2;
  backsplash.position.set(-4.16, 1.65, -4.15);
  kitchenGroup.add(backsplash);

  // Masonry hearth table
  const hearth = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(1.15, 0.80, 2.4)),
    regMat(new THREE.MeshStandardMaterial({ color: 0x87837a, roughness: 0.85 })),
  );
  hearth.position.set(-3.55, 0.42, -4.15);
  hearth.receiveShadow = true;
  kitchenGroup.add(hearth);

  // Glowing stove burner ring
  const burner = new THREE.Mesh(
    regGeo(new THREE.TorusGeometry(0.24, 0.036, 10, 20)),
    materials.glowBurnerFlame,
  );
  burner.rotation.x = Math.PI / 2;
  burner.position.set(-3.55, 0.86, -4.20);
  kitchenGroup.add(burner);

  // Large Black Seasoned Iron Kadhai (LatheGeometry bowl)
  const kadhaiPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.01),
    new THREE.Vector2(0.46, 0.12),
    new THREE.Vector2(0.54, 0.26),
    new THREE.Vector2(0.58, 0.28),
    new THREE.Vector2(0.53, 0.28),
    new THREE.Vector2(0.43, 0.14),
    new THREE.Vector2(0.26, 0.04),
    new THREE.Vector2(0.0, 0.03),
  ];
  const kadhai = new THREE.Mesh(
    regGeo(new THREE.LatheGeometry(kadhaiPts, 24)),
    materials.ironKadhai,
  );
  kadhai.position.set(-3.55, 0.86, -4.20);
  kadhai.castShadow = true;
  kitchenGroup.add(kadhai);

  // Kadhai side ring handles
  [-0.56, 0.56].forEach((hz) => {
    const hRing = new THREE.Mesh(
      regGeo(new THREE.TorusGeometry(0.065, 0.016, 8, 14)),
      materials.ironKadhai,
    );
    hRing.position.set(-3.55, 1.12, -4.20 + hz);
    hRing.rotation.y = Math.PI / 2;
    kitchenGroup.add(hRing);
  });

  // Shimmering hot desi ghee oil disc inside kadhai
  const oilDisc = new THREE.Mesh(
    regGeo(new THREE.CircleGeometry(0.46, 22)),
    regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd98c1e,
        emissive: 0x6b2f04,
        emissiveIntensity: 0.45,
        roughness: 0.12,
        clearcoat: 1.0,
      }),
    ),
  );
  oilDisc.rotation.x = -Math.PI / 2;
  oilDisc.position.set(-3.55, 1.04, -4.20);
  kitchenGroup.add(oilDisc);

  // Swirling Saffron-Orange 3D Jalebi Coils frying inside the Kadhai!
  const jalebiMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xff6d0a,
      emissive: 0x8f2c00,
      emissiveIntensity: 0.35,
      roughness: 0.28,
      metalness: 0.05,
    }),
  );
  const jalebiGroup = new THREE.Group();
  jalebiGroup.position.set(-3.55, 1.055, -4.20);

  const createJalebiSpiral = (cx: number, cz: number, scale: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI * 5.2;
      const r = (0.018 + (i / 36) * 0.088) * scale;
      pts.push(new THREE.Vector3(cx + Math.cos(a) * r, Math.sin(i * 0.6) * 0.004, cz + Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.Mesh(regGeo(new THREE.TubeGeometry(curve, 36, 0.011 * scale, 7, false)), jalebiMat);
  };

  jalebiGroup.add(
    createJalebiSpiral(-0.14, -0.10, 1.05),
    createJalebiSpiral(0.14, -0.06, 0.96),
    createJalebiSpiral(-0.02, 0.14, 1.08),
    createJalebiSpiral(0.18, 0.16, 0.85),
    createJalebiSpiral(-0.18, 0.12, 0.88),
  );
  kitchenGroup.add(jalebiGroup);

  // Rising warm kitchen steam puffs above kadhai
  const steamMat = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xfff5e4,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  );
  const steamGeo = regGeo(new THREE.SphereGeometry(0.14, 10, 10));
  const steamPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(steamGeo, steamMat);
    puff.position.set(-3.55 + Math.sin(i * 1.9) * 0.16, 1.25 + i * 0.22, -4.2 + Math.cos(i * 1.4) * 0.14);
    kitchenGroup.add(puff);
    steamPuffs.push(puff);
  }

  // Steel Chashni Syrup Pot beside kadhai + Red LPG Cylinder underneath
  const chashniPot = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.22, 0.20, 0.28, 16)),
    materials.silverSteel,
  );
  chashniPot.position.set(-3.55, 0.96, -3.28);
  kitchenGroup.add(chashniPot);

  const lpgMat = regMat(new THREE.MeshStandardMaterial({ color: 0xb9221a, roughness: 0.42, metalness: 0.28 }));
  const lpgBody = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.56, 16)), lpgMat);
  lpgBody.position.set(-2.98, 0.30, -3.20);
  const lpgNeck = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 12)), lpgMat);
  lpgNeck.position.set(-2.98, 0.62, -3.20);
  kitchenGroup.add(lpgBody, lpgNeck);

  // --- Heritage Wall Section (Left front wall x = -4.15, z = -2.3 to +0.5) ---
  const heritageGroup = new THREE.Group();
  group.add(heritageGroup);

  // 1. Green-and-Gold Rate Board ("आज के भाव")
  const rateFrame = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.06, 1.32, 0.90)),
    materials.darkWood,
  );
  rateFrame.position.set(-4.15, 2.22, -0.18);
  const rateFace = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(0.84, 1.26)),
    regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.rateBoard, roughness: 0.45 })),
  );
  rateFace.rotation.y = Math.PI / 2;
  rateFace.position.set(-4.115, 2.22, -0.18);
  heritageGroup.add(rateFrame, rateFace);

  // 2. Framed Founder Portrait with Marigold Garland
  const portraitFrame = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.06, 0.92, 0.74)),
    materials.darkWood,
  );
  portraitFrame.position.set(-4.15, 2.38, -1.16);
  const portraitFace = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(0.66, 0.84)),
    regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.heritagePortrait, roughness: 0.5 })),
  );
  portraitFace.rotation.y = Math.PI / 2;
  portraitFace.position.set(-4.115, 2.38, -1.16);
  heritageGroup.add(portraitFrame, portraitFace);

  // Miniature marigold garland draped over founder portrait
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const zPos = -1.44 + t * 0.56;
    const yPos = 2.78 - Math.sin(t * Math.PI) * 0.34;
    const f = new THREE.Mesh(
      regGeo(new THREE.SphereGeometry(0.032, 8, 8)),
      i % 2 === 0 ? materials.marigoldOrange : materials.marigoldYellow,
    );
    f.position.set(-4.09, yPos, zPos);
    heritageGroup.add(f);
  }

  // 3. Brushed Brass "स्थापित 1965" Plaque below portrait
  const plaque1965 = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.04, 0.24, 0.76)),
    regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures.brassPlaque1965,
        roughness: 0.28,
        metalness: 0.76,
      }),
    ),
  );
  plaque1965.position.set(-4.15, 1.66, -1.16);
  heritageGroup.add(plaque1965);

  // 4. Vintage Heritage Shop Frames
  const photoMatA = regMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.vintagePhotoA, roughness: 0.55 }),
  );
  const photoMatB = regMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.vintagePhotoB, roughness: 0.55 }),
  );
  [
    { y: 2.50, z: -1.86, mat: photoMatA },
    { y: 1.98, z: -1.86, mat: photoMatB },
  ].forEach((ph) => {
    const pf = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.04, 0.38, 0.48)), materials.darkWood);
    pf.position.set(-4.16, ph.y, ph.z);
    const pface = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.42, 0.32)), ph.mat);
    pface.rotation.y = Math.PI / 2;
    pface.position.set(-4.135, ph.y, ph.z);
    heritageGroup.add(pf, pface);
  });

  // 5. Small Carved Wooden Wall Temple (Mandir) with Warm Diya Glow
  const mandir = new THREE.Group();
  mandir.position.set(-4.02, 2.02, -2.42);
  const mandirBase = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.32, 0.06, 0.48)),
    materials.darkWood,
  );
  const mandirRoof = new THREE.Mesh(
    regGeo(new THREE.ConeGeometry(0.32, 0.26, 4)),
    regMat(new THREE.MeshStandardMaterial({ color: 0x8b1e16, roughness: 0.55 })),
  );
  mandirRoof.position.y = 0.46;
  mandirRoof.rotation.y = Math.PI / 4;
  const mandirBack = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.04, 0.40, 0.44)),
    materials.darkWood,
  );
  mandirBack.position.set(-0.14, 0.20, 0);
  const idolGlow = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.05, 0.065, 0.18, 12)),
    materials.brassGold,
  );
  idolGlow.position.set(-0.02, 0.12, 0);
  const diyaFlame = new THREE.Mesh(
    regGeo(new THREE.SphereGeometry(0.026, 8, 8)),
    materials.glowBurnerFlame,
  );
  diyaFlame.position.set(0.08, 0.075, 0);
  mandir.add(mandirBase, mandirRoof, mandirBack, idolGlow, diyaFlame);
  heritageGroup.add(mandir);

  const updateIdle = (elapsed: number, activeTrayIndex: number, isBilling: boolean) => {
    // Rotate sizzling jalebis gently in the hot oil
    jalebiGroup.rotation.y = elapsed * 0.45;

    // Rising kitchen steam puffs
    steamPuffs.forEach((puff, idx) => {
      const cycle = (elapsed * 0.32 + idx / steamPuffs.length) % 1;
      puff.position.y = 1.18 + cycle * 1.15;
      const s = 0.65 + cycle * 0.95;
      puff.scale.setScalar(s);
    });

    // Subtle brass tarazu balance sway
    tBeam.rotation.z = Math.sin(elapsed * 1.4) * 0.035;

    // Highlight active mithai tray strip
    trayHighlightRings.forEach((mesh, idx) => {
      mesh.visible = idx === activeTrayIndex;
    });

    // Subtle gift box presentation glow/lift during billing
    giftBoxGroup.position.y = isBilling ? 1.485 + Math.sin(elapsed * 2.5) * 0.008 : 1.48;
  };

  return {
    group,
    giftBoxGroup,
    updateIdle,
    dispose: () => {
      ownedGeos.forEach((g) => g.dispose());
      ownedMats.forEach((m) => m.dispose());
    },
  };
}
