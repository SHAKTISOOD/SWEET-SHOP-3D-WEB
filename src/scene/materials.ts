import * as THREE from 'three';
import { ShopTextureSet } from './textures';

export interface ShopMaterialLibrary {
  emeraldPaint: THREE.MeshStandardMaterial;
  emeraldDark: THREE.MeshStandardMaterial;
  brassGold: THREE.MeshStandardMaterial;
  silverSteel: THREE.MeshStandardMaterial;
  silverVarq: THREE.MeshStandardMaterial;
  teakWood: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  plasterCream: THREE.MeshStandardMaterial;
  neighborBlue: THREE.MeshStandardMaterial;
  neighborTerracotta: THREE.MeshStandardMaterial;
  turquoiseShutter: THREE.MeshStandardMaterial;
  floorStone: THREE.MeshStandardMaterial;
  kitchenTile: THREE.MeshStandardMaterial;
  roadAsphalt: THREE.MeshStandardMaterial;
  sidewalkStone: THREE.MeshStandardMaterial;
  showcaseGlass: THREE.MeshPhysicalMaterial;
  jarGlass: THREE.MeshPhysicalMaterial;
  ironKadhai: THREE.MeshStandardMaterial;
  marigoldOrange: THREE.MeshStandardMaterial;
  marigoldYellow: THREE.MeshStandardMaterial;
  leafGreen: THREE.MeshStandardMaterial;
  syrupAmber: THREE.MeshPhysicalMaterial;
  glowWarmBulb: THREE.MeshStandardMaterial;
  glowBurnerFlame: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createShopMaterials(
  textures: ShopTextureSet,
  isSoftwareGl: boolean,
): ShopMaterialLibrary {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(mat: T): T => {
    all.push(mat);
    return mat;
  };

  const emeraldPaint = reg(
    new THREE.MeshStandardMaterial({
      color: 0x0b3b2b,
      roughness: 0.52,
      metalness: 0.14,
    }),
  );

  const emeraldDark = reg(
    new THREE.MeshStandardMaterial({
      color: 0x07261c,
      roughness: 0.62,
      metalness: 0.1,
    }),
  );

  const brassGold = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe5a93c,
      roughness: 0.22,
      metalness: 0.88,
    }),
  );

  const silverSteel = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd9dde2,
      roughness: 0.24,
      metalness: 0.86,
    }),
  );

  const silverVarq = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf4f6f8,
      roughness: 0.14,
      metalness: 0.94,
    }),
  );

  const teakWood = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.teakWood,
      roughness: 0.54,
      metalness: 0.06,
    }),
  );

  const darkWood = reg(
    new THREE.MeshStandardMaterial({
      color: 0x3b2112,
      roughness: 0.6,
      metalness: 0.08,
    }),
  );

  const plasterCream = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.plasterWall,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const neighborBlue = reg(
    new THREE.MeshStandardMaterial({
      color: 0x99b9c4,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );

  const neighborTerracotta = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc98b63,
      roughness: 0.85,
      metalness: 0.02,
    }),
  );

  const turquoiseShutter = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e5c52,
      roughness: 0.62,
      metalness: 0.08,
    }),
  );

  const floorStone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.woodFloor,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );

  const kitchenTile = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.kitchenTile,
      roughness: 0.34,
      metalness: 0.05,
    }),
  );

  const roadAsphalt = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.roadAsphalt,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );

  const sidewalkStone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc8bca8,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );

  const showcaseGlass = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xf7fbff,
      roughness: 0.06,
      metalness: 0.02,
      transparent: true,
      opacity: isSoftwareGl ? 0.16 : 0.22,
      transmission: 0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    }),
  );

  const jarGlass = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.04,
      transparent: true,
      opacity: 0.34,
      clearcoat: 0.9,
      depthWrite: false,
    }),
  );

  const ironKadhai = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1d1d20,
      roughness: 0.44,
      metalness: 0.78,
    }),
  );

  const marigoldOrange = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf26b14,
      roughness: 0.72,
      metalness: 0.02,
    }),
  );

  const marigoldYellow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf7b91e,
      roughness: 0.7,
      metalness: 0.02,
    }),
  );

  const leafGreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0x266c36,
      roughness: 0.68,
      metalness: 0.04,
    }),
  );

  const syrupAmber = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x9b4509,
      roughness: 0.1,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.84,
    }),
  );

  const glowWarmBulb = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfff2cc,
      emissive: 0xffc864,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    }),
  );

  const glowBurnerFlame = reg(
    new THREE.MeshStandardMaterial({
      color: 0xff8d24,
      emissive: 0xff5a12,
      emissiveIntensity: 2.8,
      roughness: 0.3,
    }),
  );

  const contactShadow = reg(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    }),
  );

  return {
    emeraldPaint,
    emeraldDark,
    brassGold,
    silverSteel,
    silverVarq,
    teakWood,
    darkWood,
    plasterCream,
    neighborBlue,
    neighborTerracotta,
    turquoiseShutter,
    floorStone,
    kitchenTile,
    roadAsphalt,
    sidewalkStone,
    showcaseGlass,
    jarGlass,
    ironKadhai,
    marigoldOrange,
    marigoldYellow,
    leafGreen,
    syrupAmber,
    glowWarmBulb,
    glowBurnerFlame,
    contactShadow,
    dispose: () => {
      for (const mat of all) {
        mat.dispose();
      }
    },
  };
}
