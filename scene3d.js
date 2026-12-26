/* ==========================================================================
   MAISON CENDRÉ — Real-Time WebGL Photorealistic Flacon Engine (v3)
   Matched to Campaign Study 01 (hero_flacon.jpg) optical physics & studio art.
   Pure vanilla WebGL (zero external CDNs).
   Upgrades in v3:
   - True multi-bounce flint crystal glass (colorless clear walls, crisp
     white/silver Fresnel edges, dark optical contrast, heavy 19mm punt)
   - Deep espresso-cognac Beer-Lambert liquid with fiery honey-gold inner
     corner reflections & razor-thin realistic meniscus (no opaque white bar)
   - Curved internal translucent glass dip-tube emerging from pump stem
   - Sculpted 3D wet volcanic basalt slate slab with fractured edge, mirror
     puddles, glistening water droplets, tight contact AO & focused amber caustics
   - Mottled dark obsidian studio canvas & delicate curling silver incense smoke
   - Refined 48-flute aged satin blackened-bronze cap & low antique brass collar
   - Tactile pebbled matte-black cotton plaque with thin gold-foil double border
   ========================================================================== */

(function (global) {
  'use strict';

  const MOODS = {
    chiaroscuro: {
      name: 'Chiaroscuro',
      keyColor: [1.0, 0.87, 0.68],
      keyDir: [-0.62, 0.66, 0.56],
      rimColor: [1.0, 0.82, 0.58],
      rimDir: [0.84, 0.42, -0.46],
      fillColor: [0.055, 0.048, 0.042],
      bgTop: [0.032, 0.026, 0.021],
      bgBottom: [0.006, 0.005, 0.004],
      glowColor: [0.22, 0.12, 0.04],
      fogColor: [0.70, 0.72, 0.75],
      absorption: [0.78, 2.55, 7.60],
      exposure: 1.12,
    },
    twilight: {
      name: 'Twilight Grasse',
      keyColor: [0.74, 0.84, 1.0],
      keyDir: [-0.70, 0.64, 0.50],
      rimColor: [1.0, 0.72, 0.38],
      rimDir: [0.84, 0.38, -0.48],
      fillColor: [0.055, 0.072, 0.11],
      bgTop: [0.024, 0.032, 0.052],
      bgBottom: [0.005, 0.007, 0.012],
      glowColor: [0.20, 0.13, 0.07],
      fogColor: [0.64, 0.70, 0.82],
      absorption: [0.68, 2.25, 6.40],
      exposure: 1.15,
    },
    golden: {
      name: 'Amber Hour',
      keyColor: [1.0, 0.76, 0.40],
      keyDir: [0.54, 0.38, -0.78],
      rimColor: [1.0, 0.90, 0.68],
      rimDir: [-0.66, 0.60, 0.54],
      fillColor: [0.12, 0.075, 0.036],
      bgTop: [0.068, 0.038, 0.018],
      bgBottom: [0.012, 0.008, 0.004],
      glowColor: [0.52, 0.25, 0.06],
      fogColor: [0.82, 0.68, 0.48],
      absorption: [0.62, 2.05, 6.20],
      exposure: 1.18,
    },
  };

  function createLabelCanvas(options) {
    const opts = options || {};
    const title = opts.title || "FUMÉE D'OR";
    const number = opts.number || 'NO. 04';
    const edition = opts.edition || 'EXTRAIT DE PARFUM';
    const engraving = (opts.engraving || '').trim().toUpperCase();

    const w = 1024;
    const h = 680;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Deep obsidian tactile cotton paper stock
    ctx.fillStyle = '#090807';
    ctx.fillRect(0, 0, w, h);

    // Subtle organic matte paper grain
    for (let i = 0; i < 8500; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const a = 0.010 + Math.random() * 0.025;
      const tone = Math.random() > 0.5 ? 240 : 120;
      ctx.fillStyle = `rgba(${tone}, ${tone - 8}, ${tone - 18}, ${a})`;
      ctx.fillRect(x, y, 1 + Math.random() * 1.8, 1 + Math.random() * 1.4);
    }

    const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, 70, w * 0.5, h * 0.5, w * 0.64);
    vig.addColorStop(0, 'rgba(26, 22, 18, 0.22)');
    vig.addColorStop(1, 'rgba(2, 2, 1, 0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Delicate brushed warm-gold foil border (matching Campaign Study 1)
    const goldGrad = ctx.createLinearGradient(0, 0, w, h);
    goldGrad.addColorStop(0.0, '#c29752');
    goldGrad.addColorStop(0.32, '#f0d297');
    goldGrad.addColorStop(0.56, '#b1813c');
    goldGrad.addColorStop(0.82, '#e6c17d');
    goldGrad.addColorStop(1.0, '#a67b3a');

    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 4.5;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    ctx.strokeStyle = 'rgba(220, 180, 108, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(42, 42, w - 84, h - 84);

    function drawTrackedText(text, x, y, tracking, font, color) {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textBaseline = 'middle';
      const chars = Array.from(text);
      let total = 0;
      const widths = chars.map((ch) => {
        const mw = ctx.measureText(ch).width;
        total += mw;
        return mw;
      });
      total += tracking * (chars.length - 1);
      let cursor = x - total / 2;
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, cursor, y);
        cursor += widths[idx] + tracking;
      });
    }

    const serif = "'Didot', 'Bodoni MT', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif";
    const sans = "'Helvetica Neue', Arial, sans-serif";

    drawTrackedText('MAISON CENDRÉ', w / 2, 134, 16, `600 36px ${sans}`, goldGrad);

    ctx.strokeStyle = 'rgba(226, 188, 118, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 150, 188);
    ctx.lineTo(w / 2 - 20, 188);
    ctx.moveTo(w / 2 + 20, 188);
    ctx.lineTo(w / 2 + 150, 188);
    ctx.stroke();
    ctx.fillStyle = goldGrad;
    ctx.beginPath();
    ctx.moveTo(w / 2, 179);
    ctx.lineTo(w / 2 + 9, 188);
    ctx.lineTo(w / 2, 197);
    ctx.lineTo(w / 2 - 9, 188);
    ctx.closePath();
    ctx.fill();

    drawTrackedText(number, w / 2, 246, 15, `600 34px ${sans}`, '#e8ca90');
    drawTrackedText(title, w / 2, 354, 8, `400 116px ${serif}`, goldGrad);
    drawTrackedText(edition, w / 2, 452, 12, `600 29px ${sans}`, '#f0e3cb');

    ctx.strokeStyle = 'rgba(220, 180, 108, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 200, 508);
    ctx.lineTo(w / 2 + 200, 508);
    ctx.stroke();

    if (engraving) {
      drawTrackedText(`BESPOKE · ${engraving}`, w / 2, 554, 9, `600 28px ${sans}`, '#f8dda5');
      drawTrackedText('100 ML · 3.4 FL. OZ. · PARIS', w / 2, 604, 8, `500 24px ${sans}`, 'rgba(232, 210, 172, 0.94)');
    } else {
      drawTrackedText('100 ML · 3.4 FL. OZ. · 32% VOL.', w / 2, 552, 6, `500 25px ${sans}`, 'rgba(234, 212, 174, 0.95)');
      drawTrackedText('PARIS · GRASSE', w / 2, 604, 14, `600 26px ${sans}`, '#dcb36c');
    }

    return canvas;
  }

  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;

    varying vec2 vUv;

    uniform vec2 uRes;
    uniform float uTime;
    uniform vec3 uCamPos;
    uniform vec3 uCamTarget;
    uniform float uFov;
    uniform float uCapLift;
    uniform vec2 uTilt;
    uniform float uSprayFlash;

    uniform vec3 uKeyColor;
    uniform vec3 uKeyDir;
    uniform vec3 uRimColor;
    uniform vec3 uRimDir;
    uniform vec3 uFillColor;
    uniform vec3 uBgTop;
    uniform vec3 uBgBottom;
    uniform vec3 uGlowColor;
    uniform vec3 uFogColor;
    uniform vec3 uAbsorption;
    uniform float uExposure;

    uniform sampler2D uLabel;

    float safePow(float x, float e) {
      return pow(max(x, 0.0001), e);
    }

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise2(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
        mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += a * noise2(p);
        p = rot * p * 2.05;
        a *= 0.5;
      }
      return v;
    }

    float fbm5(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 5; i++) {
        v += a * noise2(p);
        p = rot * p * 2.07;
        a *= 0.5;
      }
      return v;
    }

    float sdRoundBox(vec3 p, vec3 b, float r) {
      vec3 q = abs(p) - b;
      return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
    }

    float sdCappedCylinder(vec3 p, float h, float r) {
      vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
      return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
    }

    vec2 intersectAABB(vec3 ro, vec3 rd, vec3 boxMin, vec3 boxMax) {
      vec3 safeRd = mix(rd, sign(rd + 1e-6) * 1e-5, step(abs(rd), vec3(1e-5)));
      vec3 inv = 1.0 / safeRd;
      vec3 t0 = (boxMin - ro) * inv;
      vec3 t1 = (boxMax - ro) * inv;
      vec3 tmin = min(t0, t1);
      vec3 tmax = max(t0, t1);
      return vec2(max(max(tmin.x, tmin.y), tmin.z), min(min(tmax.x, tmax.y), tmax.z));
    }

    // Architectural flint crystal monolith matching hero_flacon.jpg proportions
    float sdBottleGlass(vec3 p) {
      vec3 bp = p - vec3(0.0, -0.10, 0.0);
      // Outer glass body with crisp chamfered beveled edges
      float body = sdRoundBox(bp, vec3(0.84, 0.80, 0.425), 0.056);
      // Subtle top optical shoulder terrace
      float shoulder = sdRoundBox(p - vec3(0.0, 0.695, 0.0), vec3(0.76, 0.052, 0.355), 0.026);
      // Subtle recessed glass neck base beneath bronze collar
      float neck = sdCappedCylinder(p - vec3(0.0, 0.74, 0.0), 0.045, 0.32);
      return min(min(body, shoulder), neck);
    }

    // Recessed matte-black label plaque with thin bezel
    float sdLabelPlaque(vec3 p) {
      return sdRoundBox(p - vec3(0.0, -0.06, 0.476), vec3(0.585, 0.39, 0.013), 0.010);
    }

    // Low-profile aged bronze collar matching hero_flacon.jpg
    float sdCollar(vec3 p) {
      float mainC = sdCappedCylinder(p - vec3(0.0, 0.825, 0.0), 0.088, 0.292);
      float lip = sdCappedCylinder(p - vec3(0.0, 0.745, 0.0), 0.018, 0.312);
      return min(mainC, lip);
    }

    // Brushed champagne-gold atomizer nozzle revealed when cap lifts
    float sdNozzle(vec3 p) {
      return sdCappedCylinder(p - vec3(0.0, 1.045, 0.0), 0.145, 0.155);
    }

    // Heavy satin-patinated 48-flute blackened-bronze magnetic cap
    float sdCap(vec3 p) {
      float liftY = uCapLift * 0.64;
      vec3 cp = p - vec3(0.0, 1.29 + liftY, 0.0);
      float r = length(cp.xz);
      float ang = atan(cp.z, cp.x);
      float fluteZone = smoothstep(0.355, 0.315, abs(cp.y));
      float flute = cos(ang * 48.0) * 0.0135 * fluteZone;
      float botBevel = smoothstep(-0.405, -0.34, cp.y);
      float topBevel = smoothstep(0.405, 0.345, cp.y);
      float capR = mix(0.402, 0.432, botBevel * topBevel) - flute;
      vec2 d = vec2(r - capR, abs(cp.y) - 0.395);
      float mainCyl = (min(max(d.x, d.y), 0.0) + length(max(d, 0.0))) * 0.72;
      float ring = sdCappedCylinder(cp - vec3(0.0, -0.398, 0.0), 0.016, 0.382);
      return min(mainCyl, ring);
    }

    // Sculpted volcanic basalt slate slab resting beneath the bottle
    float sdSlateSlab(vec3 p) {
      float edgeWarp = (fbm(p.xz * 1.15 + vec2(3.1, -1.7)) - 0.5) * 0.18;
      float surfRelief = (fbm(p.xz * 1.9 + vec2(-0.8, 2.4)) - 0.5) * 0.032;
      float baseBox = sdRoundBox(p - vec3(0.0, -1.16 + surfRelief, 0.05), vec3(2.85 + edgeWarp, 0.21, 1.55 + edgeWarp * 0.7), 0.055);
      // Slight layered sedimentary edge chipping along front face
      float layerCut = sin(p.y * 42.0 + fbm(p.xz * 4.0) * 3.0) * 0.008;
      return baseBox + layerCut * smoothstep(0.0, 0.2, abs(p.z) - 1.32);
    }

    vec2 mapBottle(vec3 p) {
      vec2 res = vec2(sdBottleGlass(p), 1.0);
      float dLabel = sdLabelPlaque(p);
      if (dLabel < res.x) res = vec2(dLabel, 2.0);
      float dCollar = sdCollar(p);
      if (dCollar < res.x) res = vec2(dCollar, 3.0);
      float dCap = sdCap(p);
      if (dCap < res.x) res = vec2(dCap, 4.0);
      if (uCapLift > 0.015) {
        float dNoz = sdNozzle(p);
        if (dNoz < res.x) res = vec2(dNoz, 5.0);
      }
      return res;
    }

    vec3 calcNormal(vec3 p) {
      const vec2 e = vec2(0.0016, -0.0016);
      return normalize(
        e.xyy * mapBottle(p + e.xyy).x +
        e.yyx * mapBottle(p + e.yyx).x +
        e.yxy * mapBottle(p + e.yxy).x +
        e.xxx * mapBottle(p + e.xxx).x
      );
    }

    // Distance to smooth curved inner optical glass dip-tube
    float distToDipTube(vec3 p) {
      float t = clamp((0.68 - p.y) / 1.38, 0.0, 1.0);
      vec3 curvePos = vec3(
        mix(0.0, 0.44, t * t * 0.92 + t * 0.08),
        mix(0.68, -0.70, t),
        mix(0.0, -0.07, t)
      );
      return length(p - curvePos) - 0.017;
    }

    // High-contrast Hasselblad softbox studio environment
    // Dark voids between crisp narrow bright neutral-white softbox strips!
    vec3 sampleStudioEnv(vec3 d) {
      float up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 env = mix(uBgBottom * 0.5, uBgTop * 0.72, smoothstep(0.18, 0.90, up));

      // Crisp left overhead key strip (gives white optical crystal rim!)
      float stripL = smoothstep(0.07, 0.008, abs(d.x + 0.78)) * smoothstep(-0.35, 0.12, d.y) * smoothstep(0.90, 0.45, d.y);
      env += mix(vec3(1.0), uKeyColor, 0.35) * stripL * 2.55 * step(-0.3, d.z);

      // Razor-thin right vertical edge reflector (iconic white right crystal line in hero_flacon.jpg)
      float stripR = smoothstep(0.036, 0.004, abs(d.x - 0.86)) * smoothstep(-0.55, 0.08, d.y) * smoothstep(0.84, 0.38, d.y);
      env += mix(vec3(1.0), uRimColor, 0.25) * stripR * 2.85;

      // Overhead crisp narrow softbox bar
      float topBar = smoothstep(0.14, 0.02, abs(d.z - 0.12)) * smoothstep(0.68, 0.94, d.y);
      env += mix(vec3(1.0), uKeyColor, 0.25) * topBar * 1.95;

      // Small warm backlight spot right behind liquid core
      float backGlow = safePow(max(dot(d, normalize(vec3(-0.08, 0.06, -1.0))), 0.0), 5.5);
      env += vec3(1.0, 0.52, 0.14) * backGlow * 0.88;

      // Sharp directional key & rim pinpoints
      env += mix(vec3(1.0), uKeyColor, 0.30) * safePow(max(dot(d, normalize(uKeyDir)), 0.0), 64.0) * 2.2;
      env += mix(vec3(1.0), uRimColor, 0.28) * safePow(max(dot(d, normalize(uRimDir)), 0.0), 52.0) * 1.9;

      return env;
    }

    // Mottled obsidian studio canvas + delicate curling silver incense smoke ribbons
    vec3 renderBackground(vec2 screenUv, vec3 rd) {
      float vig = length((screenUv - vec2(0.50, 0.48)) * vec2(0.95, 1.25));
      float canvasTex = fbm5(screenUv * vec2(3.8, 2.6) + vec2(1.4, -0.7));
      vec3 darkBase = mix(uBgTop * (0.72 + 0.72 * canvasTex), uBgBottom, smoothstep(0.0, 1.12, vig));
      vec3 col = darkBase;

      // Subtle warm atmospheric falloff directly behind the flacon
      float behind = exp(-dot((screenUv - vec2(0.50, 0.48)) * vec2(1.2, 1.0), (screenUv - vec2(0.50, 0.48)) * vec2(1.2, 1.0)) * 7.8);
      col += uGlowColor * behind * (0.58 + uSprayFlash * 0.16);

      // Delicate curling silver-grey incense smoke ribbons rising behind the right shoulder
      float t = uTime * 0.085;
      vec2 sp = vec2((screenUv.x - 0.585) * 4.2, (screenUv.y - 0.18) * 3.1);
      float sway1 = sin(sp.y * 2.3 - t * 2.2) * 0.18 + sin(sp.y * 4.1 + t * 1.4) * 0.06;
      float warp = fbm(vec2(sp.x * 1.4 + sway1, sp.y * 1.3 - t * 1.6));

      float ribbon1 = exp(-pow(abs(sp.x - sway1 - (warp - 0.5) * 0.55), 2.0) * 28.0);
      float ribbon2 = exp(-pow(abs(sp.x - 0.24 + sway1 * 0.7 - (warp - 0.5) * 0.72), 2.0) * 14.0) * 0.58;
      float wispDetail = smoothstep(0.28, 0.86, fbm(vec2(sp.x * 2.8 + warp * 1.2, sp.y * 2.4 - t * 2.0)));

      float heightFade = smoothstep(0.06, 0.34, screenUv.y) * smoothstep(1.02, 0.62, screenUv.y);
      float plume1 = (ribbon1 + ribbon2 * wispDetail) * heightFade;

      // Secondary airy curl drifting softly across the cap silhouette
      vec2 sp2 = vec2((screenUv.x - 0.54) * 3.2, (screenUv.y - 0.52) * 2.8 - t * 0.9);
      float curl = smoothstep(0.50, 0.90, fbm(sp2 * 1.9 + vec2(warp * 1.3, -t))) * exp(-dot(sp2 * vec2(1.4, 0.9), sp2 * vec2(1.4, 0.9)) * 2.2);

      col += uFogColor * (plume1 * 0.24 + curl * 0.14);

      return col;
    }

    // Photorealistic wet volcanic basalt slate slab with puddles, droplets & amber caustics
    vec3 renderSlateSlab(vec3 p, vec3 rd, vec3 keyDir, vec3 rimDir) {
      vec3 v = -rd;
      float rockCoarse = fbm5(p.xz * 2.8 + vec2(1.2, -2.4));
      float rockFine = fbm(p.xz * 12.5 + vec2(-3.1, 1.8));
      float micro = noise2(p.xz * 48.0);

      // Irregular glossy wet water puddles across the stone
      float puddleRaw = fbm(p.xz * 1.65 + vec2(-1.6, 2.2));
      float wetMask = smoothstep(0.47, 0.54, puddleRaw);

      // Tiny crisp glistening water droplets clustered on dry slate margins
      vec2 dropGrid = p.xz * 9.5;
      vec2 dropCell = floor(dropGrid);
      vec2 dropF = fract(dropGrid) - 0.5;
      float dropRand = hash21(dropCell);
      vec2 dropOffset = (vec2(hash21(dropCell + 1.3), hash21(dropCell + 7.1)) - 0.5) * 0.45;
      float dropDist = length(dropF - dropOffset);
      float dropMask = smoothstep(0.14, 0.04, dropDist) * step(0.84, dropRand) * (1.0 - wetMask * 0.65);

      // Multi-scale stone surface normal perturbation (smooth inside wet puddles!)
      float eps = 0.012;
      float hx = fbm5((p.xz + vec2(eps, 0.0)) * 2.8 + vec2(1.2, -2.4)) - rockCoarse;
      float hz = fbm5((p.xz + vec2(0.0, eps)) * 2.8 + vec2(1.2, -2.4)) - rockCoarse;
      float fx = fbm((p.xz + vec2(0.004, 0.0)) * 12.5 + vec2(-3.1, 1.8)) - rockFine;
      float fz = fbm((p.xz + vec2(0.0, 0.004)) * 12.5 + vec2(-3.1, 1.8)) - rockFine;

      // Determine whether shading top surface vs fractured front/side cliff edge
      bool isTop = (p.y > -1.03);
      vec3 n = isTop
        ? normalize(vec3(
            -(hx * 3.8 + fx * 1.8) * mix(1.0, 0.08, wetMask),
            1.0,
            -(hz * 3.8 + fz * 1.8) * mix(1.0, 0.08, wetMask)
          ))
        : normalize(vec3(p.x * 0.15, 0.25 + (rockFine - 0.5) * 0.8, sign(p.z) + (rockCoarse - 0.5) * 0.9));

      // Droplet dome normal for crisp glistening white specular highlights
      if (isTop && dropMask > 0.01) {
        vec2 dn = (dropF - dropOffset) / 0.12;
        n = normalize(mix(n, normalize(vec3(dn.x, 1.2, dn.y)), dropMask * 0.9));
      }

      // Authentic charcoal volcanic basalt albedo
      vec3 dryAlbedo = mix(vec3(0.022, 0.022, 0.023), vec3(0.064, 0.062, 0.060), rockCoarse * 0.65 + rockFine * 0.35) * (0.85 + 0.30 * micro);
      vec3 baseAlbedo = mix(dryAlbedo, dryAlbedo * 0.32, wetMask);

      // Razor-tight dark contact ambient occlusion directly beneath the heavy glass punt
      vec2 foot = abs(p.xz) - vec2(0.84, 0.43);
      float footDist = length(max(foot, 0.0)) + min(max(foot.x, foot.y), 0.0);
      float ao = isTop ? mix(0.09, 1.0, smoothstep(-0.08, 0.34, footDist)) : 0.72;

      // Soft cast shadow directed right-rear away from key light
      vec2 sFoot = abs(p.xz - vec2(0.32, -0.06)) - vec2(0.84, 0.42);
      float shadow = isTop ? smoothstep(-0.05, 0.72, length(max(sFoot, 0.0))) : 1.0;

      // Crisp stone & wet mirror puddle lighting
      float diffK = max(dot(n, keyDir), 0.0);
      float diffR = max(dot(n, rimDir), 0.0);
      vec3 hK = normalize(keyDir + v);
      vec3 hR = normalize(rimDir + v);
      float specPow = mix(22.0, 220.0, max(wetMask, dropMask));
      float specK = safePow(max(dot(n, hK), 0.0), specPow) * mix(0.16, 1.35, max(wetMask, dropMask));
      float specR = safePow(max(dot(n, hR), 0.0), specPow * 0.8) * mix(0.10, 0.95, max(wetMask, dropMask));

      // Mirror-like dark reflection on wet basalt puddles
      vec3 envRefl = sampleStudioEnv(reflect(rd, n)) * mix(0.025, 0.56, max(wetMask, dropMask)) * safePow(1.0 - max(dot(n, v), 0.0), 2.2);

      // Focused warm cognac-amber caustic refraction right beside lower-right bottle corner
      vec3 caustic = vec3(0.0);
      if (isTop) {
        vec2 cOffset = p.xz - vec2(0.68, 0.24);
        float cEnv = exp(-dot(cOffset * vec2(1.05, 1.95), cOffset * vec2(1.05, 1.95)) * 2.1);
        float cRipple = smoothstep(0.22, 0.92, fbm(p.xz * 7.5 + vec2(uTime * 0.05, -uTime * 0.04)));
        caustic += vec3(1.0, 0.52, 0.14) * cEnv * (0.45 + 0.95 * cRipple) * (0.45 + 0.55 * wetMask) * 0.92;

        // Subtle warm bounce tight under left-front glass wall
        vec2 cL = p.xz - vec2(-0.56, 0.42);
        caustic += vec3(0.95, 0.58, 0.22) * exp(-dot(cL * vec2(1.5, 2.8), cL * vec2(1.5, 2.8)) * 5.2) * 0.36;

        // Razor-fine bright golden rim line hugging contact base of front glass
        float edgeGlow = exp(-pow(max(footDist, 0.0), 2.0) * 140.0) * step(-0.02, footDist);
        caustic += vec3(1.0, 0.72, 0.32) * edgeGlow * 0.42;
      }

      // Cool subtle white water-droplet sparkle pinpoints
      vec3 dropSpec = vec3(1.0, 0.96, 0.90) * dropMask * safePow(max(dot(n, hK), 0.0), 96.0) * 1.9;

      vec3 col = baseAlbedo * (uFillColor * 0.85 + mix(vec3(1.0), uKeyColor, 0.22) * diffK * (0.28 + 0.72 * shadow) + uRimColor * diffR * 0.22) * ao;
      col += (mix(vec3(1.0), uKeyColor, 0.22) * specK + uRimColor * specR) * (0.35 + 0.65 * shadow) * ao;
      col += envRefl * ao + caustic + dropSpec;

      return col;
    }

    // Internal multi-bounce amber liquid ray integration matching hero_flacon.jpg
    vec3 traceLiquidAndBackWall(vec3 entryPos, vec3 refrDir, vec3 keyDir, vec3 rimDir) {
      vec3 cavMin = vec3(-0.745, -0.68, -0.34);
      vec3 cavMax = vec3(0.745, 0.60, 0.34);
      vec2 cav = intersectAABB(entryPos, refrDir, cavMin, cavMax);

      // Default deep dark clear crystal reflection if ray misses liquid cavity (inside thick outer walls!)
      vec3 backRef = sampleStudioEnv(refrDir);

      if (cav.y <= max(cav.x, 0.0)) {
        // Thick solid crystal wall: crisp colorless optical edge + faint amber internal bounce!
        float baseEdge = smoothstep(-0.62, -0.92, entryPos.y);
        vec3 puntAmber = vec3(0.78, 0.38, 0.08) * baseEdge * 0.34;
        float wallEdge = exp(-pow(abs(entryPos.x) - 0.74, 2.0) * 38.0);
        return backRef * 0.68 + puntAmber + vec3(0.95, 0.62, 0.22) * wallEdge * 0.22 * smoothstep(-0.85, 0.45, entryPos.y);
      }

      float tIn = max(cav.x, 0.0);
      float tOut = cav.y;
      vec3 pIn = entryPos + refrDir * tIn;
      vec3 pOut = entryPos + refrDir * tOut;

      // Dynamic sloshing meniscus surface
      float menIn = 0.50 + uTilt.x * pIn.x + uTilt.y * pIn.z + sin(pIn.x * 5.2 + uTime * 1.2) * 0.004;
      float menOut = 0.50 + uTilt.x * pOut.x + uTilt.y * pOut.z + sin(pOut.x * 5.2 + uTime * 1.2) * 0.004;
      float belowIn = menIn - pIn.y;
      float belowOut = menOut - pOut.y;

      float liquidLen = 0.0;
      float meniscusSpec = 0.0;
      if (belowIn > 0.0 || belowOut > 0.0) {
        float frac = clamp(
          (belowIn > 0.0 && belowOut > 0.0)
            ? 1.0
            : (belowIn > 0.0
                ? belowIn / max(belowIn - belowOut, 0.001)
                : belowOut / max(belowOut - belowIn, 0.001)),
          0.0,
          1.0
        );
        liquidLen = (tOut - tIn) * frac;

        // Razor-thin glossy golden-amber meniscus rim line (never a chunky white bar!)
        float mEdge = min(abs(belowIn), abs(belowOut));
        meniscusSpec = exp(-mEdge * mEdge * 18000.0) * 1.45;
      }

      // Rich deep espresso-cognac Beer-Lambert absorption
      vec3 transmittance = exp(-uAbsorption * liquidLen * 1.38);

      // Fiery cognac-honey internal side reflections along the rounded liquid walls!
      float leftGlow = smoothstep(-0.35, -0.74, pOut.x) + smoothstep(-0.42, -0.75, pIn.x) * 0.85;
      float rightGlow = smoothstep(0.38, 0.74, pOut.x) * 0.85 + smoothstep(0.46, 0.75, pIn.x) * 0.75;
      float botGlow = smoothstep(-0.36, -0.68, pOut.y) * 0.9;
      float cornerFire = clamp(leftGlow * 0.92 + rightGlow * 0.78 + botGlow * 0.55, 0.0, 1.5);

      // Subtle dark espresso-mahogany heart contrasting brightly with fiery golden corners
      vec3 centerRich = vec3(0.16, 0.045, 0.004) * smoothstep(0.0, 0.65, liquidLen);
      vec3 honeyScatter = vec3(1.0, 0.48, 0.07) * cornerFire * smoothstep(0.02, 0.35, liquidLen) * (0.48 + 0.52 * safePow(max(dot(refrDir, -keyDir), 0.0), 1.6));

      // Backlit vertical glass wall strip reflected through the liquid
      vec3 transmitted = backRef * transmittance * 0.95 + centerRich + honeyScatter;

      // Internal clear glass bottom reflection right above the 19mm thick crystal punt
      float bottomBounce = exp(-pow(pOut.y + 0.68, 2.0) * 120.0) * smoothstep(0.0, 0.5, liquidLen);
      transmitted += vec3(1.0, 0.64, 0.20) * bottomBounce * 0.72;

      // Subtle optical curved glass dip-tube emerging through the cognac liquid
      if (liquidLen > 0.01) {
        float minTube = 1.0;
        for (int s = 0; s < 10; s++) {
          float tt = mix(tIn, tOut, float(s) / 9.0);
          minTube = min(minTube, distToDipTube(entryPos + refrDir * tt));
        }
        if (minTube < 0.006) {
          float tubeMask = smoothstep(0.006, -0.004, minTube);
          vec3 tubeCol = vec3(0.92, 0.66, 0.34) * (0.28 + 0.52 * transmittance);
          transmitted = mix(transmitted, tubeCol, tubeMask * 0.44);
        }
      }

      // Razor-thin amber-gold meniscus glint
      transmitted += vec3(1.0, 0.78, 0.38) * meniscusSpec * 0.72;

      return transmitted;
    }

    void main() {
      vec2 uv = vUv;
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);

      vec3 ro = uCamPos;
      vec3 forward = normalize(uCamTarget - ro);
      vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
      vec3 up = cross(right, forward);
      vec3 rd = normalize(forward * uFov + right * p.x + up * p.y);

      vec3 keyDir = normalize(uKeyDir);
      vec3 rimDir = normalize(uRimDir);

      vec3 col = renderBackground(uv, rd);

      // March sculpted 3D volcanic basalt slate slab first
      vec2 slabBB = intersectAABB(ro, rd, vec3(-3.3, -1.48, -1.9), vec3(3.3, -0.88, 1.9));
      float tSlabHit = 999.0;
      if (slabBB.y > max(slabBB.x, 0.0)) {
        float ts = max(slabBB.x, 0.0);
        for (int i = 0; i < 42; i++) {
          vec3 sp = ro + rd * ts;
          float ds = sdSlateSlab(sp);
          if (ds < 0.004) {
            tSlabHit = ts;
            col = renderSlateSlab(sp, rd, keyDir, rimDir);
            break;
          }
          ts += max(ds * 0.85, 0.01);
          if (ts > slabBB.y) break;
        }
      }

      // March architectural perfume flacon + cap
      float liftY = uCapLift * 0.64;
      vec2 bb = intersectAABB(
        ro,
        rd,
        vec3(-1.05, -0.98, -0.62),
        vec3(1.05, 1.80 + liftY, 0.62)
      );

      if (bb.y > max(bb.x, 0.0)) {
        float t = max(bb.x, 0.0);
        float tMax = min(bb.y, tSlabHit);
        float hitMat = -1.0;
        vec3 hitPos = vec3(0.0);

        for (int i = 0; i < 72; i++) {
          vec3 pos = ro + rd * t;
          vec2 d = mapBottle(pos);
          if (d.x < 0.0014) {
            hitMat = d.y;
            hitPos = pos;
            break;
          }
          t += max(d.x * 0.88, 0.0018);
          if (t > tMax) break;
        }

        if (hitMat > 0.0) {
          vec3 n = calcNormal(hitPos);
          vec3 v = -rd;
          float ndv = clamp(dot(n, v), 0.0, 1.0);

          if (hitMat == 1.0) {
            // CLEAR OPTICAL FLINT CRYSTAL + MULTI-BOUNCE COGNAC LIQUID
            float fresnel = 0.042 + 0.958 * safePow(1.0 - ndv, 4.4);
            vec3 reflDir = reflect(rd, n);
            vec3 reflCol = sampleStudioEnv(reflDir);

            // Chromatic RGB dispersion through optical flint glass
            vec3 refrR = refract(rd, n, 1.0 / 1.500);
            vec3 refrG = refract(rd, n, 1.0 / 1.520);
            vec3 refrB = refract(rd, n, 1.0 / 1.545);
            if (length(refrG) < 0.01) refrG = reflDir;

            vec3 transmitted;
            transmitted.r = traceLiquidAndBackWall(hitPos - n * 0.004, refrR, keyDir, rimDir).r;
            transmitted.g = traceLiquidAndBackWall(hitPos - n * 0.004, refrG, keyDir, rimDir).g;
            transmitted.b = traceLiquidAndBackWall(hitPos - n * 0.004, refrB, keyDir, rimDir).b;

            // Clear thick outer bevel crisp white optical highlights (signature of hero_flacon.jpg!)
            float cornerCrisp = smoothstep(0.18, 0.56, abs(n.x) * abs(n.z) + abs(n.y) * max(abs(n.x), abs(n.z)));
            float outerRim = safePow(1.0 - ndv, 3.6);
            vec3 crystalEdge = mix(vec3(0.95, 0.92, 0.86), uKeyColor, 0.18) * (cornerCrisp * 0.42 + outerRim * 0.34);

            // Heavy 19mm optical crystal punt base catches cool white edge + warm amber pool
            float puntBand = smoothstep(-0.68, -0.94, hitPos.y);
            vec3 puntGlass = mix(vec3(0.92, 0.88, 0.82) * outerRim * 0.38, vec3(0.96, 0.58, 0.18) * 0.35, smoothstep(0.0, 0.7, abs(hitPos.x) * 0.8));

            // Razor-sharp white studio specular glints on glass chamfers
            vec3 hK = normalize(keyDir + v);
            vec3 hR = normalize(rimDir + v);
            float specK = safePow(max(dot(n, hK), 0.0), 260.0) * 3.1;
            float specR = safePow(max(dot(n, hR), 0.0), 220.0) * 2.5;

            col = mix(transmitted, reflCol, clamp(fresnel * 0.88, 0.0, 0.88));
            col += crystalEdge + puntGlass * puntBand;
            col += mix(vec3(1.0), uKeyColor, 0.20) * specK + mix(vec3(1.0), uRimColor, 0.20) * specR;

          } else if (hitMat == 2.0) {
            // TACTILE MATTE-BLACK COTTON PLAQUE + THIN GOLD FOIL BORDER
            vec2 luv = (hitPos.xy - vec2(0.0, -0.06)) / vec2(1.16, 0.77) + 0.5;
            bool isFront = hitPos.z > 0.486 && n.z > 0.65;
            if (isFront && luv.x >= 0.0 && luv.x <= 1.0 && luv.y >= 0.0 && luv.y <= 1.0) {
              vec3 tex = texture2D(uLabel, vec2(luv.x, 1.0 - luv.y)).rgb;
              float luma = dot(tex, vec3(0.299, 0.587, 0.114));
              float goldMask = smoothstep(0.22, 0.60, luma);

              float diff = max(dot(n, keyDir), 0.0) * 0.58 + max(dot(n, rimDir), 0.0) * 0.22 + 0.26;
              vec3 hK = normalize(keyDir + v);
              vec3 hR = normalize(rimDir + v);
              float specFoil = safePow(max(dot(n, hK), 0.0), 36.0) * 1.45 + safePow(max(dot(n, hR), 0.0), 28.0) * 0.90;
              float paperMicro = (noise2(hitPos.xy * 180.0) - 0.5) * 0.025;

              vec3 paperCol = max(tex + paperMicro, vec3(0.0)) * diff * 0.88;
              vec3 foilCol = tex * (0.98 + diff * 0.72) + uKeyColor * specFoil * 0.55;
              col = mix(paperCol, foilCol, goldMask);
            } else {
              // Crisp thin beveled antique-gold bezel rim
              vec3 hK = normalize(keyDir + v);
              float spec = safePow(max(dot(n, hK), 0.0), 64.0);
              col = vec3(0.055, 0.045, 0.036) + vec3(0.84, 0.64, 0.34) * (0.24 + spec * 0.75) * smoothstep(0.0, 0.75, 1.0 - abs(n.z));
            }

          } else if (hitMat == 3.0 || hitMat == 5.0) {
            // AGED SATIN ANTIQUE-BRONZE COLLAR & CHAMPAGNE NOZZLE
            float brush = noise2(vec2(hitPos.y * 150.0, atan(hitPos.z, hitPos.x) * 4.5));
            vec3 brassBase = (hitMat == 3.0)
              ? mix(vec3(0.24, 0.18, 0.105), vec3(0.46, 0.35, 0.20), brush * 0.55 + 0.25)
              : mix(vec3(0.56, 0.43, 0.24), vec3(0.86, 0.70, 0.40), brush * 0.55 + 0.25);

            vec3 envRefl = sampleStudioEnv(reflect(rd, n));
            vec3 hK = normalize(keyDir + v);
            vec3 hR = normalize(rimDir + v);
            float diff = max(dot(n, keyDir), 0.0) * 0.68 + max(dot(n, rimDir), 0.0) * 0.34 + 0.14;
            float specK = safePow(max(dot(n, hK), 0.0), 54.0) * 1.45;
            float specR = safePow(max(dot(n, hR), 0.0), 42.0) * 1.1;

            col = brassBase * diff * 0.90 + envRefl * brassBase * 0.65 + uKeyColor * specK * 0.58 + uRimColor * specR * 0.45;
            if (hitMat == 5.0) {
              vec3 np = hitPos - vec3(0.0, 1.08, 0.155);
              float orif = length(np.xy);
              if (hitPos.z > 0.11 && orif < 0.038) {
                col = mix(vec3(0.02, 0.015, 0.012), vec3(0.76, 0.58, 0.30), smoothstep(0.016, 0.038, orif));
              }
            }

          } else if (hitMat == 4.0) {
            // 48-FLUTE SATIN PATINATED BLACKENED-BRONZE MAGNETIC CAP
            float liftY = uCapLift * 0.64;
            vec3 cp = hitPos - vec3(0.0, 1.29 + liftY, 0.0);
            float ang = atan(cp.z, cp.x);
            float isBottomRing = step(cp.y, -0.382);
            float grain = noise2(vec2(ang * 24.0, cp.y * 90.0));

            float fluteWave = 0.5 + 0.5 * cos(ang * 48.0);
            vec3 bronzeBase = mix(vec3(0.028, 0.023, 0.018), vec3(0.115, 0.092, 0.058), fluteWave) * (0.90 + 0.20 * grain);
            if (isBottomRing > 0.5) {
              bronzeBase = vec3(0.56, 0.42, 0.23);
            } else if (n.y > 0.72) {
              float radBrush = sin(length(cp.xz) * 210.0) * 0.5 + 0.5;
              bronzeBase = mix(vec3(0.065, 0.052, 0.038), vec3(0.145, 0.118, 0.080), radBrush * 0.45 + grain * 0.35);
            }

            float fresnel = 0.08 + 0.92 * safePow(1.0 - ndv, 3.8);
            vec3 reflCol = sampleStudioEnv(reflect(rd, n));
            vec3 hK = normalize(keyDir + v);
            vec3 hR = normalize(rimDir + v);
            float diff = max(dot(n, keyDir), 0.0) * 0.72 + max(dot(n, rimDir), 0.0) * 0.45 + 0.10;
            float specK = safePow(max(dot(n, hK), 0.0), 42.0) * 1.15;
            float specR = safePow(max(dot(n, hR), 0.0), 34.0) * 0.95;

            float ridge = safePow(max(cos(ang * 48.0), 0.0), 2.5) * step(abs(cp.y), 0.35);
            col = bronzeBase * diff + reflCol * (0.12 + fresnel * 0.32) * mix(vec3(0.86, 0.70, 0.44), vec3(1.0), isBottomRing);
            col += (uKeyColor * specK + uRimColor * specR) * (0.28 + 0.72 * ridge);
          }
        }
      }

      // Film-style soft shoulder ACES tonemapping
      col = clamp(col * uExposure, 0.0, 20.0);
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      col = vec3(
        safePow(clamp(col.r, 0.0, 1.0), 1.0 / 2.2),
        safePow(clamp(col.g, 0.0, 1.0), 1.0 / 2.2),
        safePow(clamp(col.b, 0.0, 1.0), 1.0 / 2.2)
      );

      // Subtle Hasselblad medium-format organic grain
      float grain = (hash21(gl_FragCoord.xy + fract(uTime * 0.37) * 100.0) - 0.5) * 0.017;
      col += grain;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function compileShader(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  class PerfumeScene3D {
    constructor(canvas, mistCanvas) {
      this.canvas = canvas;
      this.mistCanvas = mistCanvas || null;
      this.mistCtx = this.mistCanvas ? this.mistCanvas.getContext('2d') : null;
      this.particles = [];
      this.motes = [];

      // Cinematic 50mm Hasselblad portrait framing matching Campaign Study 1
      this.yaw = -0.34;
      this.pitch = 0.14;
      this.distance = 7.45;
      this.targetY = 0.20;
      this.fov = 1.78;

      this.targetYaw = this.yaw;
      this.targetPitch = this.pitch;
      this.targetDistance = this.distance;
      this.targetTargetY = this.targetY;

      this.tilt = [0, 0];
      this.tiltVel = [0, 0];

      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.lastInteraction = performance.now();

      this.capLift = 0;
      this.targetCapLift = 0;
      this.sprayFlash = 0;
      this.sprayPhase = 'idle';
      this.sprayTimer = 0;

      this.moodKey = 'chiaroscuro';
      this.moodState = this._cloneMood(MOODS.chiaroscuro);
      this.moodTarget = MOODS.chiaroscuro;

      this.autoOrbit = true;
      this.visible = true;
      this.destroyed = false;
      this.webglOk = false;

      this.initMotes();
      this.initWebGL();
      this.bindEvents();
      this.observeVisibility();
      this.resize();
      this.lastTime = performance.now();
      this.startTime = this.lastTime;
      this.loop = this.loop.bind(this);
      this.rafId = requestAnimationFrame(this.loop);
    }

    _cloneMood(m) {
      return {
        keyColor: m.keyColor.slice(),
        keyDir: m.keyDir.slice(),
        rimColor: m.rimColor.slice(),
        rimDir: m.rimDir.slice(),
        fillColor: m.fillColor.slice(),
        bgTop: m.bgTop.slice(),
        bgBottom: m.bgBottom.slice(),
        glowColor: m.glowColor.slice(),
        fogColor: m.fogColor.slice(),
        absorption: m.absorption.slice(),
        exposure: m.exposure,
      };
    }

    initMotes() {
      this.motes = [];
      for (let i = 0; i < 40; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.007,
          vy: -0.003 - Math.random() * 0.007,
          r: 0.6 + Math.random() * 1.6,
          a: 0.08 + Math.random() * 0.24,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    observeVisibility() {
      if (!('IntersectionObserver' in window)) return;
      const target = this.canvas.closest('section') || this.canvas;
      this.io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const wasVisible = this.visible;
            this.visible = entry.isIntersecting;
            if (this.visible && !wasVisible) {
              this.lastTime = performance.now();
              this.resize();
              if (!this.rafId && !this.destroyed) {
                this.rafId = requestAnimationFrame(this.loop);
              }
            }
          });
        },
        { threshold: 0.02 }
      );
      this.io.observe(target);
    }

    initWebGL() {
      const gl =
        this.canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true }) ||
        this.canvas.getContext('experimental-webgl');

      if (!gl) {
        this.webglOk = false;
        this.canvas.dataset.fallback = 'true';
        return;
      }

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) {
        this.webglOk = false;
        return;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('Program link error:', gl.getProgramInfoLog(prog));
        this.webglOk = false;
        return;
      }

      this.gl = gl;
      this.prog = prog;
      this.webglOk = true;

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      const aPos = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const names = [
        'uRes', 'uTime', 'uCamPos', 'uCamTarget', 'uFov', 'uCapLift', 'uTilt', 'uSprayFlash',
        'uKeyColor', 'uKeyDir', 'uRimColor', 'uRimDir', 'uFillColor',
        'uBgTop', 'uBgBottom', 'uGlowColor', 'uFogColor', 'uAbsorption', 'uExposure', 'uLabel',
      ];
      this.u = {};
      names.forEach((n) => (this.u[n] = gl.getUniformLocation(prog, n)));

      this.labelTex = gl.createTexture();
      this.updateLabelTexture({});
    }

    updateLabelTexture(opts) {
      if (!this.webglOk) return;
      const gl = this.gl;
      const labelCanvas = createLabelCanvas(opts);
      gl.bindTexture(gl.TEXTURE_2D, this.labelTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, labelCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }

    setMood(moodKey) {
      if (!MOODS[moodKey]) return;
      this.moodKey = moodKey;
      this.moodTarget = MOODS[moodKey];
    }

    setCameraPreset(preset) {
      this.lastInteraction = performance.now();
      if (preset === 'hero') {
        this.targetYaw = -0.34;
        this.targetPitch = 0.14;
        this.targetDistance = 7.45;
        this.targetTargetY = 0.20;
      } else if (preset === 'profile') {
        this.targetYaw = 1.24;
        this.targetPitch = 0.12;
        this.targetDistance = 7.15;
        this.targetTargetY = 0.22;
      } else if (preset === 'crown') {
        this.targetYaw = 0.44;
        this.targetPitch = 0.44;
        this.targetDistance = 5.25;
        this.targetTargetY = 0.68;
      } else if (preset === 'back') {
        this.targetYaw = 2.86;
        this.targetPitch = 0.14;
        this.targetDistance = 7.35;
        this.targetTargetY = 0.20;
      }
    }

    getCameraBasis() {
      const pAngle = this.pitch;
      const camX = Math.sin(this.yaw) * Math.cos(pAngle) * this.distance;
      const camY = Math.sin(pAngle) * this.distance + this.targetY;
      const camZ = Math.cos(this.yaw) * Math.cos(pAngle) * this.distance;
      const ro = [camX, camY, camZ];
      const fx = -camX;
      const fy = this.targetY - camY;
      const fz = -camZ;
      const fl = Math.hypot(fx, fy, fz) || 1;
      const forward = [fx / fl, fy / fl, fz / fl];
      let rx = -forward[2];
      let rz = forward[0];
      const rl = Math.hypot(rx, rz) || 1;
      rx /= rl;
      rz /= rl;
      const right = [rx, 0, rz];
      const up = [
        right[1] * forward[2] - right[2] * forward[1],
        right[2] * forward[0] - right[0] * forward[2],
        right[0] * forward[1] - right[1] * forward[0],
      ];
      return { ro, forward, right, up };
    }

    projectPoint(pt) {
      if (!this.mistCanvas) return null;
      const { ro, forward, right, up } = this.getCameraBasis();
      const vx = pt[0] - ro[0];
      const vy = pt[1] - ro[1];
      const vz = pt[2] - ro[2];
      const z = vx * forward[0] + vy * forward[1] + vz * forward[2];
      if (z <= 0.1) return null;
      const x = vx * right[0] + vy * right[1] + vz * right[2];
      const y = vx * up[0] + vy * up[1] + vz * up[2];
      const w = this.mistCanvas.width;
      const h = this.mistCanvas.height;
      const m = Math.min(w, h);
      return [0.5 * w + (x / z) * this.fov * m, 0.5 * h - (y / z) * this.fov * m];
    }

    triggerSpray() {
      if (this.sprayPhase !== 'idle') return;
      this.sprayPhase = 'lifting';
      this.sprayTimer = 0;
      this.targetCapLift = 1.0;
      this.targetYaw = -0.50;
      this.targetPitch = 0.15;
      this.targetDistance = 7.65;
      this.targetTargetY = 0.48;
      this.lastInteraction = performance.now();
    }

    spawnMistBurst() {
      if (!this.mistCanvas) return;
      const w = this.mistCanvas.width;
      const h = this.mistCanvas.height;
      const proj = this.projectPoint([0.0, 1.08, 0.16]) || [w * 0.51, h * 0.34];
      const originX = proj[0];
      const originY = proj[1];
      const scale = w / 1280;
      for (let i = 0; i < 190; i++) {
        const angle = -0.18 + (Math.random() - 0.5) * 0.62;
        const speed = (220 + Math.random() * 540) * scale;
        this.particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed * (0.65 + Math.random() * 0.55),
          vy: Math.sin(angle) * speed - (25 + Math.random() * 65) * scale,
          r: (7 + Math.random() * 30) * scale,
          alpha: 0.14 + Math.random() * 0.28,
          life: 0,
          maxLife: 1.25 + Math.random() * 1.55,
          gold: Math.random() > 0.38,
        });
      }
    }

    bindEvents() {
      this._onPointerDown = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.lastInteraction = performance.now();
        this.canvas.style.cursor = 'grabbing';
      };

      this._onPointerMove = (e) => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.lastInteraction = performance.now();

        this.targetYaw -= dx * 0.0085;
        this.targetPitch = Math.max(-0.02, Math.min(0.84, this.targetPitch + dy * 0.0055));

        this.tiltVel[0] += Math.max(-0.8, Math.min(0.8, dx * 0.015));
        this.tiltVel[1] += Math.max(-0.6, Math.min(0.6, dy * 0.01));
      };

      this._onPointerUp = () => {
        this.dragging = false;
        this.canvas.style.cursor = 'grab';
      };

      this._onResize = () => this.resize();

      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      window.addEventListener('pointermove', this._onPointerMove);
      window.addEventListener('pointerup', this._onPointerUp);
      window.addEventListener('resize', this._onResize);
      this.canvas.style.cursor = 'grab';
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      const cw = Math.max(2, Math.floor(rect.width * dpr));
      const ch = Math.max(2, Math.floor(rect.height * dpr));
      if (this.canvas.width !== cw || this.canvas.height !== ch) {
        this.canvas.width = cw;
        this.canvas.height = ch;
      }
      if (this.mistCanvas) {
        const mdpr = Math.min(window.devicePixelRatio || 1, 1.5);
        this.mistCanvas.width = Math.max(2, Math.floor(rect.width * mdpr));
        this.mistCanvas.height = Math.max(2, Math.floor(rect.height * mdpr));
      }
    }

    _lerpArr(a, b, k) {
      for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k;
    }

    drawOverlay(dt) {
      if (!this.mistCtx || !this.mistCanvas) return;
      const ctx = this.mistCtx;
      const w = this.mistCanvas.width;
      const h = this.mistCanvas.height;
      ctx.clearRect(0, 0, w, h);

      const t = (performance.now() - this.startTime) * 0.001;
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        m.x += (m.vx + Math.sin(t * 0.6 + m.phase) * 0.004) * dt;
        m.y += m.vy * dt;
        if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;

        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.4 + m.phase);
        const alpha = m.a * twinkle;
        ctx.fillStyle =
          this.moodKey === 'twilight'
            ? `rgba(206, 222, 244, ${alpha})`
            : `rgba(242, 214, 162, ${alpha})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.particles.length) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            this.particles.splice(i, 1);
            continue;
          }
          const k = p.life / p.maxLife;
          p.vx *= Math.pow(0.20, dt);
          p.vy = p.vy * Math.pow(0.24, dt) - 18 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.r += 32 * dt;

          const env = Math.sin(Math.min(k * 5.0, 1.0) * Math.PI * 0.5) * Math.pow(1.0 - k, 1.55);
          const a = p.alpha * env;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          if (p.gold) {
            grad.addColorStop(0, `rgba(252, 236, 198, ${a})`);
            grad.addColorStop(0.45, `rgba(220, 178, 112, ${a * 0.40})`);
            grad.addColorStop(1, 'rgba(214, 170, 102, 0)');
          } else {
            grad.addColorStop(0, `rgba(246, 244, 240, ${a * 0.90})`);
            grad.addColorStop(1, 'rgba(240, 238, 234, 0)');
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    drawFallback2D() {
      const ctx = this.canvas.getContext('2d');
      if (!ctx) return;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
      grad.addColorStop(0, '#2a1a0d');
      grad.addColorStop(1, '#080706');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    loop(now) {
      if (this.destroyed) return;
      if (!this.visible) {
        this.rafId = null;
        return;
      }

      const dt = Math.min(Math.max((now - this.lastTime) * 0.001, 0.0), 0.05);
      this.lastTime = now;
      const elapsed = (now - this.startTime) * 0.001;

      const idleSec = (now - this.lastInteraction) * 0.001;
      if (this.autoOrbit && !this.dragging && this.sprayPhase === 'idle' && idleSec > 3.2) {
        this.targetYaw += dt * 0.11;
      }

      if (this.sprayPhase === 'lifting') {
        this.sprayTimer += dt;
        if (this.sprayTimer > 0.68) {
          this.sprayPhase = 'spraying';
          this.sprayTimer = 0;
          this.sprayFlash = 1.0;
          this.spawnMistBurst();
        }
      } else if (this.sprayPhase === 'spraying') {
        this.sprayTimer += dt;
        if (this.sprayTimer > 1.45) {
          this.sprayPhase = 'settling';
          this.sprayTimer = 0;
          this.targetCapLift = 0.0;
        }
      } else if (this.sprayPhase === 'settling') {
        this.sprayTimer += dt;
        if (this.sprayTimer > 0.85) {
          this.sprayPhase = 'idle';
          this.targetYaw = -0.34;
          this.targetDistance = 7.45;
          this.targetTargetY = 0.20;
        }
      }

      const damp = 1.0 - Math.exp(-5.4 * dt);
      this.yaw += (this.targetYaw - this.yaw) * damp;
      this.pitch += (this.targetPitch - this.pitch) * damp;
      this.distance += (this.targetDistance - this.distance) * damp;
      this.targetY += (this.targetTargetY - this.targetY) * damp;
      this.capLift += (this.targetCapLift - this.capLift) * (1.0 - Math.exp(-6.2 * dt));
      this.sprayFlash *= Math.exp(-3.0 * dt);

      this.tiltVel[0] += (-16.0 * this.tilt[0] - 4.2 * this.tiltVel[0]) * dt;
      this.tiltVel[1] += (-16.0 * this.tilt[1] - 4.2 * this.tiltVel[1]) * dt;
      this.tilt[0] = Math.max(-0.18, Math.min(0.18, this.tilt[0] + this.tiltVel[0] * dt));
      this.tilt[1] = Math.max(-0.14, Math.min(0.14, this.tilt[1] + this.tiltVel[1] * dt));

      const mk = 1.0 - Math.exp(-4.0 * dt);
      this._lerpArr(this.moodState.keyColor, this.moodTarget.keyColor, mk);
      this._lerpArr(this.moodState.keyDir, this.moodTarget.keyDir, mk);
      this._lerpArr(this.moodState.rimColor, this.moodTarget.rimColor, mk);
      this._lerpArr(this.moodState.rimDir, this.moodTarget.rimDir, mk);
      this._lerpArr(this.moodState.fillColor, this.moodTarget.fillColor, mk);
      this._lerpArr(this.moodState.bgTop, this.moodTarget.bgTop, mk);
      this._lerpArr(this.moodState.bgBottom, this.moodTarget.bgBottom, mk);
      this._lerpArr(this.moodState.glowColor, this.moodTarget.glowColor, mk);
      this._lerpArr(this.moodState.fogColor, this.moodTarget.fogColor, mk);
      this._lerpArr(this.moodState.absorption, this.moodTarget.absorption, mk);
      this.moodState.exposure += (this.moodTarget.exposure - this.moodState.exposure) * mk;

      if (this.webglOk) {
        const gl = this.gl;
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        gl.useProgram(this.prog);

        const breathPitch = Math.sin(elapsed * 0.42) * 0.006;
        const pAngle = this.pitch + breathPitch;
        const camX = Math.sin(this.yaw) * Math.cos(pAngle) * this.distance;
        const camY = Math.sin(pAngle) * this.distance + this.targetY;
        const camZ = Math.cos(this.yaw) * Math.cos(pAngle) * this.distance;

        gl.uniform2f(this.u.uRes, this.canvas.width, this.canvas.height);
        gl.uniform1f(this.u.uTime, elapsed);
        gl.uniform3f(this.u.uCamPos, camX, camY, camZ);
        gl.uniform3f(this.u.uCamTarget, 0.0, this.targetY, 0.0);
        gl.uniform1f(this.u.uFov, this.fov);
        gl.uniform1f(this.u.uCapLift, this.capLift);
        gl.uniform2f(this.u.uTilt, this.tilt[0], this.tilt[1]);
        gl.uniform1f(this.u.uSprayFlash, this.sprayFlash);

        gl.uniform3fv(this.u.uKeyColor, this.moodState.keyColor);
        gl.uniform3fv(this.u.uKeyDir, this.moodState.keyDir);
        gl.uniform3fv(this.u.uRimColor, this.moodState.rimColor);
        gl.uniform3fv(this.u.uRimDir, this.moodState.rimDir);
        gl.uniform3fv(this.u.uFillColor, this.moodState.fillColor);
        gl.uniform3fv(this.u.uBgTop, this.moodState.bgTop);
        gl.uniform3fv(this.u.uBgBottom, this.moodState.bgBottom);
        gl.uniform3fv(this.u.uGlowColor, this.moodState.glowColor);
        gl.uniform3fv(this.u.uFogColor, this.moodState.fogColor);
        gl.uniform3fv(this.u.uAbsorption, this.moodState.absorption);
        gl.uniform1f(this.u.uExposure, this.moodState.exposure);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.labelTex);
        gl.uniform1i(this.u.uLabel, 0);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else {
        this.drawFallback2D();
      }

      this.drawOverlay(dt);
      this.rafId = requestAnimationFrame(this.loop);
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this.io) this.io.disconnect();
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      window.removeEventListener('pointermove', this._onPointerMove);
      window.removeEventListener('pointerup', this._onPointerUp);
      window.removeEventListener('resize', this._onResize);
    }
  }

  global.PerfumeScene3D = PerfumeScene3D;
  global.PERFUME_MOODS = MOODS;
})(window);
