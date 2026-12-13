import * as THREE from 'three';
import { RATE_BOARD_ITEMS } from '../data/sweets';

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy: number,
  options?: { repeatX?: number; repeatY?: number; isData?: boolean },
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  if (!options?.isData) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  texture.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  if (options?.repeatX || options?.repeatY) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  }
  texture.needsUpdate = true;
  return texture;
}

function drawGoldCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(
    cx - radius * 0.25,
    cy - radius * 0.25,
    radius * 0.1,
    cx,
    cy,
    radius,
  );
  grad.addColorStop(0, '#F7D272');
  grad.addColorStop(0.65, '#E5A93C');
  grad.addColorStop(1, '#B37817');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = Math.max(2, radius * 0.08);
  ctx.strokeStyle = '#FFF1C2';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.82, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(1.5, radius * 0.04);
  ctx.strokeStyle = '#0B3B2B';
  ctx.stroke();

  ctx.fillStyle = '#0B3B2B';
  ctx.font = `700 ${Math.round(radius * 0.88)}px "Playfair Display", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SS', cx, cy + radius * 0.04);
  ctx.restore();
}

export interface ShopTextureSet {
  fasciaSign: THREE.CanvasTexture;
  shutterFront: THREE.CanvasTexture;
  neighborSign: THREE.CanvasTexture;
  chalkboard: THREE.CanvasTexture;
  counterPlaque: THREE.CanvasTexture;
  mithaiBoxTop: THREE.CanvasTexture;
  mithaiBoxSide: THREE.CanvasTexture;
  rateBoard: THREE.CanvasTexture;
  heritagePortrait: THREE.CanvasTexture;
  brassPlaque1965: THREE.CanvasTexture;
  vintagePhotoA: THREE.CanvasTexture;
  vintagePhotoB: THREE.CanvasTexture;
  plasterWall: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  teakWood: THREE.CanvasTexture;
  kitchenTile: THREE.CanvasTexture;
  roadAsphalt: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  createTrayTag: (hindi: string, priceLabel: string) => THREE.CanvasTexture;
  dispose: () => void;
}

export function createShopTextures(maxAnisotropy: number): ShopTextureSet {
  const disposable: THREE.Texture[] = [];
  const track = (tex: THREE.CanvasTexture) => {
    disposable.push(tex);
    return tex;
  };

  // 1. Main Exterior Fascia Signboard ("SWEET SHOP · मिठाई एवं नमकीन · 1965")
  const fasciaSign = track(
    makeCanvasTexture(
      1024,
      256,
      (ctx, w, h) => {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0D4331');
        bg.addColorStop(0.5, '#0B3B2B');
        bg.addColorStop(1, '#07281D');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Ornate double gold border
        ctx.strokeStyle = '#E5A93C';
        ctx.lineWidth = 8;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#F7D272';
        ctx.strokeRect(26, 26, w - 52, h - 52);

        // Corner motifs
        const corners = [
          [42, 42],
          [w - 42, 42],
          [42, h - 42],
          [w - 42, h - 42],
        ];
        ctx.fillStyle = '#E5A93C';
        for (const [cx, cy] of corners) {
          ctx.beginPath();
          ctx.arc(cx, cy, 7, 0, Math.PI * 2);
          ctx.fill();
        }

        // Left SS Crest
        drawGoldCrest(ctx, 130, h / 2, 68);

        // Brand Name
        ctx.fillStyle = '#F6C453';
        ctx.font = '700 80px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SWEET SHOP', w * 0.51, h * 0.42);

        // Hindi + English Subtitle
        ctx.fillStyle = '#FAF6EE';
        ctx.font = '600 30px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
        ctx.fillText('मिठाई एवं नमकीन  ·  MITHAI & NAMKEEN', w * 0.51, h * 0.74);

        // Right 1965 heritage stamp
        ctx.fillStyle = '#E5A93C';
        ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('EST.', w - 115, h * 0.36);
        ctx.font = '700 44px "Playfair Display", Georgia, serif';
        ctx.fillText('1965', w - 115, h * 0.62);
      },
      maxAnisotropy,
    ),
  );

  // 2. Corrugated Green Roll-Up Shutter ("SS" Crest + "SWEET SHOP · मिठाई एवं नमकीन · SINCE 1965")
  const shutterFront = track(
    makeCanvasTexture(
      1024,
      768,
      (ctx, w, h) => {
        ctx.fillStyle = '#0B3B2B';
        ctx.fillRect(0, 0, w, h);

        // Horizontal corrugated metal slats
        const slatCount = 30;
        const slatH = h / slatCount;
        for (let i = 0; i < slatCount; i++) {
          const y = i * slatH;
          const grad = ctx.createLinearGradient(0, y, 0, y + slatH);
          grad.addColorStop(0, '#07271C');
          grad.addColorStop(0.28, '#13513C');
          grad.addColorStop(0.65, '#0B3B2B');
          grad.addColorStop(1, '#051F16');
          ctx.fillStyle = grad;
          ctx.fillRect(0, y, w, slatH);
        }

        // Subtle gold framing lines
        ctx.strokeStyle = 'rgba(229, 169, 60, 0.55)';
        ctx.lineWidth = 5;
        ctx.strokeRect(48, 36, w - 96, h - 72);

        // Center circular gold SS crest
        drawGoldCrest(ctx, w / 2, h * 0.30, 92);

        // SWEET SHOP painted lettering
        ctx.fillStyle = '#F4C152';
        ctx.font = '700 94px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SWEET SHOP', w / 2, h * 0.54);

        // Hindi subtitle
        ctx.fillStyle = '#F7E7C4';
        ctx.font = '600 42px "Noto Sans Devanagari", sans-serif';
        ctx.fillText('मिठाई एवं नमकीन', w / 2, h * 0.68);

        // Decorative rule
        ctx.strokeStyle = '#E5A93C';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w * 0.34, h * 0.76);
        ctx.lineTo(w * 0.66, h * 0.76);
        ctx.stroke();

        // SINCE 1965
        ctx.fillStyle = '#E5A93C';
        ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('SINCE 1965', w / 2, h * 0.83);
      },
      maxAnisotropy,
    ),
  );

  // 3. Neighboring Pale-Blue Shop Signboard (left facade authenticity)
  const neighborSign = track(
    makeCanvasTexture(
      512,
      160,
      (ctx, w, h) => {
        ctx.fillStyle = '#1B4B6B';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#E5BE67';
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = '#F6D377';
        ctx.font = '700 44px "Noto Sans Devanagari", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('जौहरी किराना स्टोर', w / 2, h * 0.44);
        ctx.fillStyle = '#DCE9F2';
        ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('SPICES · DRY FRUITS · PROVISIONS', w / 2, h * 0.76);
      },
      maxAnisotropy,
    ),
  );

  // 4. Exterior Chalkboard Easel
  const chalkboard = track(
    makeCanvasTexture(
      384,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#192420';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#D9C7A1';
        ctx.lineWidth = 4;
        ctx.strokeRect(18, 18, w - 36, h - 36);

        ctx.fillStyle = '#F4C152';
        ctx.font = '700 34px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('SWEET SHOP', w / 2, 76);

        ctx.fillStyle = '#FAF6EE';
        ctx.font = '600 26px "Noto Sans Devanagari", sans-serif';
        ctx.fillText('आज की ताज़ा मिठाई', w / 2, 128);

        ctx.strokeStyle = 'rgba(250, 246, 238, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(56, 152);
        ctx.lineTo(w - 56, 152);
        ctx.stroke();

        const items = [
          '• गरम केसर जलेबी',
          '• मोतीचूर लड्डू',
          '• चाँदी काजू कतली',
          '• देसी घी बेसन बर्फी',
          '• ताज़ा कलाकंद',
        ];
        ctx.font = '500 24px "Noto Sans Devanagari", sans-serif';
        ctx.textAlign = 'left';
        items.forEach((line, idx) => {
          ctx.fillStyle = idx === 0 ? '#F4B41A' : '#EFE8DA';
          ctx.fillText(line, 44, 210 + idx * 50);
        });

        ctx.textAlign = 'center';
        ctx.fillStyle = '#E5A93C';
        ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('OPEN 7 AM – 10:30 PM', w / 2, 466);
      },
      maxAnisotropy,
    ),
  );

  // 5. Front Counter Wood Medallion Plaque ("SWEET SHOP")
  const counterPlaque = track(
    makeCanvasTexture(
      512,
      192,
      (ctx, w, h) => {
        ctx.fillStyle = '#0B3B2B';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#E5A93C';
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        drawGoldCrest(ctx, 84, h / 2, 50);
        ctx.fillStyle = '#F5C451';
        ctx.font = '700 44px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('SWEET SHOP', 154, h * 0.42);
        ctx.fillStyle = '#FAF6EE';
        ctx.font = '600 22px "Noto Sans Devanagari", sans-serif';
        ctx.fillText('शुद्ध देसी घी मिठाई · 1965', 154, h * 0.72);
      },
      maxAnisotropy,
    ),
  );

  // 6. Green-and-Gold Mithai Gift Box Top & Side ("SWEET SHOP" + "SS")
  const mithaiBoxTop = track(
    makeCanvasTexture(
      512,
      384,
      (ctx, w, h) => {
        ctx.fillStyle = '#0C4130';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#E5A93C';
        ctx.lineWidth = 10;
        ctx.strokeRect(16, 16, w - 32, h - 32);
        ctx.lineWidth = 2;
        ctx.strokeRect(30, 30, w - 60, h - 60);

        drawGoldCrest(ctx, w / 2, h * 0.36, 56);
        ctx.fillStyle = '#F5C656';
        ctx.font = '700 44px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('SWEET SHOP', w / 2, h * 0.68);
        ctx.fillStyle = '#EFE6D2';
        ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('MITHAI & NAMKEEN · EST. 1965', w / 2, h * 0.82);
      },
      maxAnisotropy,
    ),
  );

  const mithaiBoxSide = track(
    makeCanvasTexture(
      512,
      128,
      (ctx, w, h) => {
        ctx.fillStyle = '#0B3B2B';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#E5A93C';
        ctx.fillRect(0, 10, w, 6);
        ctx.fillRect(0, h - 16, w, 6);
        drawGoldCrest(ctx, 64, h / 2, 34);
        ctx.fillStyle = '#F5C656';
        ctx.font = '700 34px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SWEET SHOP · 1965', w * 0.56, h / 2);
      },
      maxAnisotropy,
    ),
  );

  // 7. Heritage Wall Rate Board ("आज के भाव")
  const rateBoard = track(
    makeCanvasTexture(
      512,
      768,
      (ctx, w, h) => {
        ctx.fillStyle = '#0B3325';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#E5A93C';
        ctx.lineWidth = 10;
        ctx.strokeRect(14, 14, w - 28, h - 28);

        ctx.fillStyle = '#F5C451';
        ctx.font = '700 44px "Noto Sans Devanagari", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('आज के भाव', w / 2, 74);

        ctx.fillStyle = '#DFD4BC';
        ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('SWEET SHOP · PER KG RATES', w / 2, 114);

        ctx.strokeStyle = '#E5A93C';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(40, 136);
        ctx.lineTo(w - 40, 136);
        ctx.stroke();

        RATE_BOARD_ITEMS.forEach((item, idx) => {
          const y = 194 + idx * 66;
          ctx.fillStyle = '#FAF6EE';
          ctx.font = '500 29px "Noto Sans Devanagari", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(item.hindi, 46, y);

          ctx.fillStyle = '#F4B41A';
          ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(item.price, w - 46, y);

          if (idx < RATE_BOARD_ITEMS.length - 1) {
            ctx.strokeStyle = 'rgba(229, 169, 60, 0.2)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(46, y + 22);
            ctx.lineTo(w - 46, y + 22);
            ctx.stroke();
          }
        });
      },
      maxAnisotropy,
    ),
  );

  // 8. Heritage Framed Founder Portrait (Warm Sepia Illustration with Marigold Garland)
  const heritagePortrait = track(
    makeCanvasTexture(
      512,
      640,
      (ctx, w, h) => {
        const bg = ctx.createRadialGradient(w / 2, h * 0.4, 30, w / 2, h / 2, w * 0.7);
        bg.addColorStop(0, '#E8D8BC');
        bg.addColorStop(1, '#B39871');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Stylized warm sepia bust silhouette of founder
        ctx.fillStyle = '#4B3726';
        ctx.beginPath();
        ctx.ellipse(w / 2, h * 0.72, 150, 130, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        // Kurta collar
        ctx.fillStyle = '#EADAC0';
        ctx.beginPath();
        ctx.moveTo(w / 2 - 42, h * 0.56);
        ctx.lineTo(w / 2, h * 0.67);
        ctx.lineTo(w / 2 + 42, h * 0.56);
        ctx.closePath();
        ctx.fill();

        // Head
        ctx.fillStyle = '#C9A178';
        ctx.beginPath();
        ctx.ellipse(w / 2, h * 0.39, 72, 84, 0, 0, Math.PI * 2);
        ctx.fill();

        // Traditional white topi
        ctx.fillStyle = '#F3ECE0';
        ctx.beginPath();
        ctx.roundRect(w / 2 - 64, h * 0.22, 128, 56, 22);
        ctx.fill();

        // Glasses & mustache
        ctx.strokeStyle = '#3B2818';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(w / 2 - 26, h * 0.39, 16, 0, Math.PI * 2);
        ctx.arc(w / 2 + 26, h * 0.39, 16, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#3B2818';
        ctx.beginPath();
        ctx.ellipse(w / 2 - 18, h * 0.44, 24, 9, -0.15, 0, Math.PI * 2);
        ctx.ellipse(w / 2 + 18, h * 0.44, 24, 9, 0.15, 0, Math.PI * 2);
        ctx.fill();

        // Caption strip
        ctx.fillStyle = 'rgba(43, 28, 17, 0.85)';
        ctx.fillRect(46, h - 86, w - 92, 48);
        ctx.fillStyle = '#F5D384';
        ctx.font = '600 22px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FOUNDER · SWEET SHOP · 1965', w / 2, h - 62);
      },
      maxAnisotropy,
    ),
  );

  // 9. Brushed Brass Plaque ("स्थापित 1965")
  const brassPlaque1965 = track(
    makeCanvasTexture(
      512,
      160,
      (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#C99738');
        grad.addColorStop(0.5, '#F3CE71');
        grad.addColorStop(1, '#A87822');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#4A310B';
        ctx.lineWidth = 6;
        ctx.strokeRect(12, 12, w - 24, h - 24);

        ctx.fillStyle = '#2B1B05';
        ctx.font = '700 54px "Noto Sans Devanagari", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('स्थापित 1965', w / 2, h * 0.48);

        ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('SWEET SHOP · JOHARI BAZAAR', w / 2, h * 0.80);
      },
      maxAnisotropy,
    ),
  );

  // 10. Vintage B&W Heritage Photos
  const makeSepiaPhoto = (title: string, subtitle: string) =>
    track(
      makeCanvasTexture(
        384,
        288,
        (ctx, w, h) => {
          ctx.fillStyle = '#D9CBB2';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#6A5B47';
          ctx.fillRect(24, 24, w - 48, h - 82);
          ctx.fillStyle = '#A89477';
          ctx.fillRect(42, 72, w - 84, 96);
          ctx.fillStyle = '#3B2F21';
          ctx.fillRect(72, 92, 64, 76);
          ctx.fillRect(160, 92, 64, 76);
          ctx.fillRect(248, 92, 64, 76);
          ctx.fillStyle = '#322417';
          ctx.font = '700 22px "Playfair Display", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(title, w / 2, h - 34);
          ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(subtitle, w / 2, h - 14);
        },
        maxAnisotropy,
      ),
    );

  const vintagePhotoA = makeSepiaPhoto('SWEET SHOP · 1968', 'Original Kadhai Bhatti');
  const vintagePhotoB = makeSepiaPhoto('DIWALI RUSH · 1979', 'Johari Bazaar Counter');

  // 11. Warm Stucco Plaster Wall Texture
  const plasterWall = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#EADCC3';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 4200; i++) {
          const x = (i * 197) % w;
          const y = (i * 353) % h;
          const r = 1 + (i % 5);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 152, 114, 0.09)' : 'rgba(255, 250, 240, 0.12)';
          ctx.fillRect(x, y, r * 2, r);
        }
        // Subtle weathered plaster streaks
        for (let i = 0; i < 18; i++) {
          ctx.fillStyle = 'rgba(148, 120, 86, 0.06)';
          ctx.fillRect(0, (i * 31) % h, w, 3);
        }
      },
      maxAnisotropy,
      { repeatX: 2, repeatY: 2 },
    ),
  );

  // 12. Warm Heritage Floor Texture (Terrazzo / Stone Floor)
  const woodFloor = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#C9B393';
        ctx.fillRect(0, 0, w, h);
        const tile = 128;
        ctx.strokeStyle = 'rgba(92, 68, 44, 0.25)';
        ctx.lineWidth = 3;
        for (let x = 0; x <= w; x += tile) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y <= h; y += tile) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        for (let i = 0; i < 2400; i++) {
          const x = (i * 131) % w;
          const y = (i * 257) % h;
          ctx.fillStyle =
            i % 3 === 0
              ? 'rgba(130, 96, 62, 0.16)'
              : i % 3 === 1
                ? 'rgba(246, 236, 214, 0.2)'
                : 'rgba(90, 74, 58, 0.12)';
          ctx.fillRect(x, y, 3, 3);
        }
      },
      maxAnisotropy,
      { repeatX: 5, repeatY: 5 },
    ),
  );

  // 13. Rich Teak Wood Grain Texture
  const teakWood = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#6B3E22';
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 2) {
          const wave = Math.sin(y * 0.06) * 14 + Math.cos(y * 0.17) * 6;
          ctx.fillStyle =
            y % 6 === 0
              ? 'rgba(42, 22, 10, 0.28)'
              : y % 4 === 0
                ? 'rgba(148, 92, 48, 0.20)'
                : 'rgba(84, 48, 24, 0.14)';
          ctx.fillRect(0, y, w, 2);
          ctx.fillStyle = 'rgba(30, 14, 6, 0.08)';
          ctx.fillRect((y * 13 + wave) % w, y, 80, 1);
        }
      },
      maxAnisotropy,
      { repeatX: 2, repeatY: 2 },
    ),
  );

  // 14. Kitchen Cream Tile Backsplash
  const kitchenTile = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#EAE4D7';
        ctx.fillRect(0, 0, w, h);
        const step = 64;
        ctx.strokeStyle = 'rgba(110, 102, 88, 0.35)';
        ctx.lineWidth = 2;
        for (let x = 0; x <= w; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y <= h; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        // Subtle green dado stripe along top
        ctx.fillStyle = '#0F4A36';
        ctx.fillRect(0, 0, w, 28);
      },
      maxAnisotropy,
      { repeatX: 3, repeatY: 2 },
    ),
  );

  // 15. Old-Delhi Street Pavement & Road (organic non-repeating asphalt grain)
  const roadAsphalt = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#4E4D48';
        ctx.fillRect(0, 0, w, h);
        let seed = 48271;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        for (let i = 0; i < 6000; i++) {
          const x = rand() * w;
          const y = rand() * h;
          const sz = 1 + rand() * 2.4;
          ctx.fillStyle =
            i % 3 === 0
              ? 'rgba(185, 176, 160, 0.07)'
              : 'rgba(20, 19, 17, 0.12)';
          ctx.fillRect(x, y, sz, sz);
        }
      },
      maxAnisotropy,
      { repeatX: 6, repeatY: 3 },
    ),
  );

  // 16. Soft Radial Contact Shadow Disc
  const contactShadow = track(
    makeCanvasTexture(
      128,
      128,
      (ctx, w, h) => {
        const grad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
        grad.addColorStop(0, 'rgba(8, 6, 4, 0.55)');
        grad.addColorStop(0.55, 'rgba(8, 6, 4, 0.24)');
        grad.addColorStop(1, 'rgba(8, 6, 4, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      },
      1,
    ),
  );

  const createTrayTag = (hindi: string, priceLabel: string) =>
    track(
      makeCanvasTexture(
        256,
        112,
        (ctx, w, h) => {
          ctx.fillStyle = '#FAF3E0';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#C9922B';
          ctx.lineWidth = 6;
          ctx.strokeRect(5, 5, w - 10, h - 10);

          ctx.fillStyle = '#0B3B2B';
          ctx.font = '700 32px "Noto Sans Devanagari", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(hindi, w / 2, h * 0.36);

          ctx.fillStyle = '#9E4B0C';
          ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(priceLabel, w / 2, h * 0.74);
        },
        maxAnisotropy,
      ),
    );

  return {
    fasciaSign,
    shutterFront,
    neighborSign,
    chalkboard,
    counterPlaque,
    mithaiBoxTop,
    mithaiBoxSide,
    rateBoard,
    heritagePortrait,
    brassPlaque1965,
    vintagePhotoA,
    vintagePhotoB,
    plasterWall,
    woodFloor,
    teakWood,
    kitchenTile,
    roadAsphalt,
    contactShadow,
    createTrayTag,
    dispose: () => {
      for (const tex of disposable) {
        tex.dispose();
      }
    },
  };
}
