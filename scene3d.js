/* ==========================================================================
   MAISON CENDRÉ — Real-Time WebGL SDF Raymarched Flacon Engine (v2 Polished)
   Pure vanilla WebGL (zero external CDNs).
   Improvements from visual QA:
   - Wide cinematic 45mm editorial framing (full cap + wet slate + caustics visible)
   - Deep dark high-contrast optical flint crystal & rich cognac-mahogany liquid
   - Exact 3D->2D nozzle projection for pressurized atomizer mist burst
   - Safe pow() guards & IntersectionObserver offscreen pause/resume
   - Larger, razor-sharp embossed gold-foil typography for wide hero readability
   ========================================================================== */

(function (global) {
  'use strict';

  const MOODS = {
    chiaroscuro: {
      name: 'Chiaroscuro',
      keyColor: [1.0, 0.78, 0.44],
      keyDir: [-0.62, 0.70, 0.56],
      rimColor: [1.0, 0.70, 0.34],
      rimDir: [0.80, 0.42, -0.58],
      fillColor: [0.06, 0.05, 0.04],
      bgTop: [0.022, 0.017, 0.013],
      bgBottom: [0.005, 0.004, 0.004],
      glowColor: [0.28, 0.14, 0.04],
      fogColor: [0.40, 0.33, 0.25],
      absorption: [0.74, 2.35, 6.20],
      exposure: 1.06,
    },
    twilight: {
      name: 'Twilight Grasse',
      keyColor: [0.60, 0.74, 0.96],
      keyDir: [-0.72, 0.65, 0.48],
      rimColor: [1.0, 0.64, 0.28],
      rimDir: [0.82, 0.36, -0.54],
      fillColor: [0.07, 0.09, 0.14],
      bgTop: [0.028, 0.038, 0.062],
      bgBottom: [0.008, 0.011, 0.018],
      glowColor: [0.30, 0.18, 0.08],
      fogColor: [0.44, 0.50, 0.64],
      absorption: [0.58, 1.92, 4.95],
      exposure: 1.14,
    },
    golden: {
      name: 'Amber Hour',
      keyColor: [1.0, 0.72, 0.32],
      keyDir: [0.50, 0.34, -0.82],
      rimColor: [1.0, 0.85, 0.56],
      rimDir: [-0.66, 0.62, 0.54],
      fillColor: [0.16, 0.10, 0.05],
      bgTop: [0.092, 0.052, 0.022],
      bgBottom: [0.020, 0.012, 0.006],
      glowColor: [0.76, 0.38, 0.10],
      fogColor: [0.78, 0.52, 0.26],
      absorption: [0.48, 1.72, 4.85],
      exposure: 1.16,
    },
  };

  function createLabelCanvas(options) {
    const opts = options || {};
    const title = opts.title || "FUMÉE D'OR";
    const number = opts.number || 'NO. 04';
    const edition = opts.edition || 'EXTRAIT DE PARFUM';
    const engraving = (opts.engraving || '').trim().toUpperCase();

    const w = 1024;
    const h = 670;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0b0907';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 6000; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const a = 0.012 + Math.random() * 0.026;
      const light = Math.random() > 0.45 ? 255 : 185;
      ctx.fillStyle = `rgba(${light}, ${light - 12}, ${light - 28}, ${a})`;
      ctx.fillRect(x, y, 1 + Math.random() * 2.5, 1);
    }

    const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, 80, w * 0.5, h * 0.5, w * 0.62);
    vig.addColorStop(0, 'rgba(36, 28, 20, 0.30)');
    vig.addColorStop(1, 'rgba(2, 2, 1, 0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    const goldGrad = ctx.createLinearGradient(0, 0, w, h);
    goldGrad.addColorStop(0.0, '#cfa560');
    goldGrad.addColorStop(0.32, '#f5daa5');
    goldGrad.addColorStop(0.55, '#be8e48');
    goldGrad.addColorStop(0.80, '#ecc989');
    goldGrad.addColorStop(1.0, '#b38642');

    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 6;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    ctx.strokeStyle = 'rgba(226, 188, 120, 0.68)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(46, 46, w - 92, h - 92);

    const c = 26;
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 3.2;
    const corners = [
      [46, 46, 1, 1],
      [w - 46, 46, -1, 1],
      [46, h - 46, 1, -1],
      [w - 46, h - 46, -1, -1],
    ];
    corners.forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * c);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * c, cy);
      ctx.stroke();
    });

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

    drawTrackedText('MAISON CENDRÉ', w / 2, 132, 16, `600 36px ${sans}`, goldGrad);

    ctx.strokeStyle = 'rgba(232, 196, 130, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 160, 188);
    ctx.lineTo(w / 2 - 22, 188);
    ctx.moveTo(w / 2 + 22, 188);
    ctx.lineTo(w / 2 + 160, 188);
    ctx.stroke();
    ctx.fillStyle = goldGrad;
    ctx.beginPath();
    ctx.moveTo(w / 2, 178);
    ctx.lineTo(w / 2 + 10, 188);
    ctx.lineTo(w / 2, 198);
    ctx.lineTo(w / 2 - 10, 188);
    ctx.closePath();
    ctx.fill();

    drawTrackedText(number, w / 2, 244, 15, `600 34px ${sans}`, '#ebd09a');
    drawTrackedText(title, w / 2, 348, 8, `400 116px ${serif}`, goldGrad);
    drawTrackedText(edition, w / 2, 446, 11, `600 30px ${sans}`, '#f2e6cf');

    ctx.strokeStyle = 'rgba(226, 188, 120, 0.48)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 210, 502);
    ctx.lineTo(w / 2 + 210, 502);
    ctx.stroke();

    if (engraving) {
      drawTrackedText(`BESPOKE · ${engraving}`, w / 2, 548, 9, `600 29px ${sans}`, '#fae0aa');
      drawTrackedText('100 ML · 3.4 FL. OZ. · PARIS', w / 2, 596, 8, `500 24px ${sans}`, 'rgba(235, 214, 178, 0.94)');
    } else {
      drawTrackedText('100 ML · 3.4 FL. OZ. · 32% VOL.', w / 2, 546, 6, `500 26px ${sans}`, 'rgba(238, 218, 184, 0.95)');
      drawTrackedText('PARIS · GRASSE', w / 2, 596, 14, `600 27px ${sans}`, '#e0b974');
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
        p = rot * p * 2.04;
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

    float sdBottleGlass(vec3 p) {
      vec3 bp = p - vec3(0.0, -0.14, 0.0);
      float body = sdRoundBox(bp, vec3(0.815, 0.745, 0.40), 0.068);
      float shoulder = sdRoundBox(p - vec3(0.0, 0.625, 0.0), vec3(0.75, 0.055, 0.34), 0.03);
      return min(body, shoulder);
    }

    float sdLabelPlaque(vec3 p) {
      return sdRoundBox(p - vec3(0.0, -0.13, 0.464), vec3(0.545, 0.352, 0.014), 0.012);
    }

    float sdCollar(vec3 p) {
      return sdCappedCylinder(p - vec3(0.0, 0.785, 0.0), 0.115, 0.258);
    }

    float sdNozzle(vec3 p) {
      return sdCappedCylinder(p - vec3(0.0, 1.02, 0.0), 0.135, 0.148);
    }

    float sdCap(vec3 p) {
      float liftY = uCapLift * 0.62;
      vec3 cp = p - vec3(0.0, 1.255 + liftY, 0.0);
      float r = length(cp.xz);
      float ang = atan(cp.z, cp.x);
      float fluteZone = smoothstep(0.325, 0.285, abs(cp.y));
      float flute = cos(ang * 44.0) * 0.0135 * fluteZone;
      float botBevel = smoothstep(-0.37, -0.30, cp.y);
      float topBevel = smoothstep(0.37, 0.31, cp.y);
      float capR = mix(0.382, 0.416, botBevel * topBevel) - flute;
      vec2 d = vec2(r - capR, abs(cp.y) - 0.365);
      float mainCyl = (min(max(d.x, d.y), 0.0) + length(max(d, 0.0))) * 0.72;
      float ring = sdCappedCylinder(cp - vec3(0.0, -0.368, 0.0), 0.016, 0.355);
      return min(mainCyl, ring);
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
      const vec2 e = vec2(0.0018, -0.0018);
      return normalize(
        e.xyy * mapBottle(p + e.xyy).x +
        e.yyx * mapBottle(p + e.yyx).x +
        e.yxy * mapBottle(p + e.yxy).x +
        e.xxx * mapBottle(p + e.xxx).x
      );
    }

    // High-contrast dark studio environment with narrow softbox light strips
    vec3 sampleStudioEnv(vec3 d) {
      float up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 env = mix(uBgBottom * 0.55, uBgTop * 0.95, smoothstep(0.18, 0.92, up));

      // Warm central backlight flag behind the bottle (gives golden core translucency)
      float backGlow = safePow(max(dot(d, normalize(vec3(0.0, 0.04, -1.0))), 0.0), 4.5);
      env += uGlowColor * backGlow * 1.15;

      // Narrow vertical studio strip lights (crisp glass reflections, dark voids between!)
      float stripL = smoothstep(0.055, 0.006, abs(d.x + 0.72)) * smoothstep(-0.35, 0.15, d.y) * smoothstep(0.88, 0.52, d.y);
      env += uKeyColor * stripL * 1.85 * step(-0.25, d.z);

      float stripR = smoothstep(0.042, 0.005, abs(d.x - 0.80)) * smoothstep(-0.42, 0.12, d.y) * smoothstep(0.82, 0.42, d.y);
      env += uRimColor * stripR * 2.15;

      // Thin secondary shoulder accent glint
      float topBox = safePow(max(dot(d, normalize(vec3(-0.22, 0.95, 0.18))), 0.0), 26.0);
      env += uKeyColor * topBox * 1.45;

      // Subtle horizon reflection
      float horizon = exp(-abs(d.y + 0.08) * 18.0);
      env += uGlowColor * horizon * 0.25;

      env += uKeyColor * safePow(max(dot(d, normalize(uKeyDir)), 0.0), 48.0) * 1.8;
      env += uRimColor * safePow(max(dot(d, normalize(uRimDir)), 0.0), 42.0) * 1.5;

      return env;
    }

    float rayDipTube(vec3 ro, vec3 rd) {
      vec3 a = vec3(0.0, 0.65, 0.0);
      vec3 b = vec3(0.42, -0.68, -0.10);
      vec3 ba = b - a;
      vec3 oa = ro - a;
      float baba = dot(ba, ba);
      float bard = dot(ba, rd);
      float baoa = dot(ba, oa);
      float rdoa = dot(rd, oa);
      float denom = baba - bard * bard;
      if (abs(denom) < 1e-4) return -1.0;
      float t = (baba * rdoa - baoa * bard) / (-denom);
      if (t < 0.0) return -1.0;
      float s = (baoa + t * bard) / baba;
      if (s < 0.0 || s > 1.0) return -1.0;
      vec3 pLine = a + ba * s;
      vec3 pRay = ro + rd * t;
      float dist = length(pRay - pLine);
      return (dist < 0.017) ? dist : -1.0;
    }

    vec3 renderBackground(vec2 screenUv, vec3 rd) {
      float vig = length((screenUv - vec2(0.5, 0.46)) * vec2(1.05, 1.25));
      vec3 col = mix(uBgTop * 1.15, uBgBottom, smoothstep(0.0, 1.15, vig));

      // Diagonal studio spotlight shaft
      float shaftCoord = (screenUv.x - 0.40) * 0.80 + (screenUv.y - 0.66) * 0.60;
      float shaft = exp(-shaftCoord * shaftCoord * 16.0) * smoothstep(0.0, 0.9, screenUv.y);
      col += uKeyColor * shaft * (0.08 + uSprayFlash * 0.05);

      // Soft moody warm halo behind flacon silhouette
      float behind = exp(-dot(screenUv - vec2(0.5, 0.48), screenUv - vec2(0.5, 0.48)) * 9.5);
      col += uGlowColor * behind * 0.42;

      // Curling translucent incense smoke wisps
      float t = uTime * 0.095;
      vec2 sp = vec2((screenUv.x - 0.5) * 2.8, screenUv.y * 2.5 - t * 1.05);
      float warp = fbm(sp * 1.15 + vec2(0.0, -t * 0.65));
      float smokeA = fbm(sp * 1.85 + vec2(warp * 1.35, -t * 0.85));
      float smokeB = fbm(sp * 2.55 - vec2(warp * 1.1, t * 0.6));
      float ribbonX = (screenUv.x - 0.54) - sin(screenUv.y * 3.8 - uTime * 0.24) * 0.12;
      float plumeMask = exp(-ribbonX * ribbonX * 14.0) * smoothstep(0.14, 0.48, screenUv.y) * smoothstep(0.98, 0.58, screenUv.y);
      float smoke = smoothstep(0.45, 0.88, smokeA * 0.62 + smokeB * 0.38) * plumeMask;
      col += uFogColor * smoke * 0.22;

      // Subtle low horizon mist hugging slate
      float mist = fbm(vec2(screenUv.x * 3.2 + uTime * 0.035, screenUv.y * 5.2));
      float floorMist = smoothstep(0.32, 0.0, screenUv.y) * smoothstep(0.35, 0.85, mist);
      col += uFogColor * floorMist * 0.075;

      return col;
    }

    vec3 renderSlateFloor(vec3 ro, vec3 rd, float tFloor, vec3 keyDir, vec3 rimDir) {
      vec3 p = ro + rd * tFloor;
      float distFromOrigin = length(p.xz);
      float fade = exp(-distFromOrigin * 0.19);

      float roughNoise = fbm(p.xz * 2.5 + vec2(1.7, -3.1));
      float microNoise = noise2(p.xz * 24.0);
      float wetMask = smoothstep(0.44, 0.64, fbm(p.xz * 1.45 + vec2(-2.2, 4.0)));

      float hx = fbm((p.xz + vec2(0.015, 0.0)) * 2.5 + vec2(1.7, -3.1)) - roughNoise;
      float hz = fbm((p.xz + vec2(0.0, 0.015)) * 2.5 + vec2(1.7, -3.1)) - roughNoise;
      vec3 n = normalize(vec3(-hx * mix(2.4, 0.30, wetMask), 1.0, -hz * mix(2.4, 0.30, wetMask)));

      vec3 baseAlbedo = mix(vec3(0.022, 0.020, 0.019), vec3(0.044, 0.040, 0.036), roughNoise) * (0.9 + 0.2 * microNoise);
      baseAlbedo *= mix(1.0, 0.42, wetMask);

      // Contact AO right underneath crystal block
      vec2 foot = abs(p.xz) - vec2(0.84, 0.44);
      float footDist = length(max(foot, 0.0)) + min(max(foot.x, foot.y), 0.0);
      float ao = mix(0.14, 1.0, smoothstep(-0.08, 0.52, footDist));

      vec2 shadowOffset = keyDir.xz * -1.05;
      vec2 sFoot = abs(p.xz - shadowOffset * 0.44) - vec2(0.85, 0.48);
      float shadow = smoothstep(0.0, 1.0, length(max(sFoot, 0.0)));

      float diffK = max(dot(n, keyDir), 0.0);
      float diffR = max(dot(n, rimDir), 0.0);
      vec3 v = -rd;
      vec3 hK = normalize(keyDir + v);
      vec3 hR = normalize(rimDir + v);
      float specPow = mix(24.0, 140.0, wetMask);
      float specK = safePow(max(dot(n, hK), 0.0), specPow) * mix(0.12, 0.85, wetMask);
      float specR = safePow(max(dot(n, hR), 0.0), specPow * 0.7) * mix(0.08, 0.52, wetMask);

      // Golden refractive caustic bands projected across wet basalt
      vec2 causticDir = normalize(-keyDir.xz + vec2(0.0001));
      float causticProj = dot(p.xz, causticDir);
      float causticLat = abs(dot(p.xz, vec2(-causticDir.y, causticDir.x)));
      float cWave = fbm(p.xz * 4.5 + vec2(uTime * 0.08, -uTime * 0.05));
      float cRib = safePow(smoothstep(0.24, 0.88, sin(cWave * 16.0 + causticProj * 5.2) * 0.5 + 0.5), 2.4);
      float cEnvelope = smoothstep(0.28, 0.90, causticProj) * exp(-(causticProj - 1.15) * (causticProj - 1.15) * 1.15) * exp(-causticLat * causticLat * 1.65);
      vec3 caustic = vec3(1.0, 0.56, 0.16) * cEnvelope * (0.65 + 1.05 * cRib) * (0.55 + 0.45 * wetMask);

      float underGlow = exp(-max(footDist, 0.0) * 3.4) * smoothstep(-0.35, 0.15, footDist);
      caustic += vec3(0.95, 0.50, 0.14) * underGlow * 0.58;

      vec3 reflDir = reflect(rd, n);
      vec3 envRefl = sampleStudioEnv(reflDir) * mix(0.05, 0.44, wetMask) * safePow(1.0 - max(dot(n, v), 0.0), 2.4);

      vec3 col = baseAlbedo * (uFillColor * 0.8 + uKeyColor * diffK * (0.35 + 0.65 * shadow) + uRimColor * diffR * 0.25) * ao;
      col += (uKeyColor * specK + uRimColor * specR) * (0.45 + 0.55 * shadow) * ao;
      col += envRefl * ao;
      col += caustic * 0.92;

      return mix(renderBackground(vUv, rd), col, fade);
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

      float floorY = -0.96;
      float tFloor = (rd.y < -0.001) ? (floorY - ro.y) / rd.y : -1.0;
      if (tFloor > 0.0) {
        col = renderSlateFloor(ro, rd, tFloor, keyDir, rimDir);
      }

      float liftY = uCapLift * 0.62;
      vec2 bb = intersectAABB(
        ro,
        rd,
        vec3(-1.05, -1.00, -0.62),
        vec3(1.05, 1.72 + liftY, 0.62)
      );

      if (bb.y > max(bb.x, 0.0)) {
        float t = max(bb.x, 0.0);
        float tMax = bb.y;
        float hitMat = -1.0;
        vec3 hitPos = vec3(0.0);

        for (int i = 0; i < 68; i++) {
          vec3 pos = ro + rd * t;
          vec2 d = mapBottle(pos);
          if (d.x < 0.0017) {
            hitMat = d.y;
            hitPos = pos;
            break;
          }
          t += max(d.x * 0.90, 0.002);
          if (t > tMax) break;
        }

        if (hitMat > 0.0) {
          vec3 n = calcNormal(hitPos);
          vec3 v = -rd;
          float ndv = clamp(dot(n, v), 0.0, 1.0);

          if (hitMat == 1.0) {
            // HIGH-CONTRAST OPTICAL FLINT CRYSTAL + DEEP COGNAC-AMBER LIQUID
            float fresnel = 0.032 + 0.968 * safePow(1.0 - ndv, 4.8);
            vec3 reflDir = reflect(rd, n);
            vec3 reflCol = sampleStudioEnv(reflDir);

            vec3 refrR = refract(rd, n, 1.0 / 1.495);
            vec3 refrG = refract(rd, n, 1.0 / 1.520);
            vec3 refrB = refract(rd, n, 1.0 / 1.548);
            if (length(refrG) < 0.01) refrG = reflDir;

            vec2 outerSpan = intersectAABB(
              hitPos - n * 0.004,
              refrG,
              vec3(-0.88, -0.95, -0.465),
              vec3(0.88, 0.68, 0.465)
            );
            float glassLen = max(outerSpan.y, 0.02);

            vec2 cav = intersectAABB(
              hitPos - n * 0.004,
              refrG,
              vec3(-0.745, -0.695, -0.34),
              vec3(0.745, 0.56, 0.34)
            );

            float liquidLen = 0.0;
            float meniscusGlow = 0.0;
            if (cav.y > max(cav.x, 0.0)) {
              float tIn = max(cav.x, 0.0);
              float tOut = cav.y;
              vec3 pIn = hitPos + refrG * tIn;
              vec3 pOut = hitPos + refrG * tOut;

              float menAtIn = 0.43 + uTilt.x * pIn.x + uTilt.y * pIn.z + sin(pIn.x * 5.0 + uTime * 1.4) * 0.006;
              float menAtOut = 0.43 + uTilt.x * pOut.x + uTilt.y * pOut.z + sin(pOut.x * 5.0 + uTime * 1.4) * 0.006;
              float belowIn = menAtIn - pIn.y;
              float belowOut = menAtOut - pOut.y;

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
                float menDist = min(abs(belowIn), abs(belowOut));
                meniscusGlow = exp(-menDist * menDist * 2200.0) * 1.25;
              }
            }

            // Deep jewel-toned cognac Beer-Lambert absorption
            vec3 transmittance = exp(-uAbsorption * liquidLen * 1.48);

            vec3 behindCol;
            behindCol.r = sampleStudioEnv(refrR).r;
            behindCol.g = sampleStudioEnv(refrG).g;
            behindCol.b = sampleStudioEnv(refrB).b;

            // Internal backlit amber glow strongest near liquid edges & toward key/rim light
            float backScatter = safePow(max(dot(refrG, keyDir), 0.0), 3.0) * 0.75 +
                                safePow(max(dot(refrG, rimDir), 0.0), 2.4) * 0.65 + 0.09;
            float edgeTransmit = smoothstep(0.05, 0.45, liquidLen) * exp(-liquidLen * 0.92);
            vec3 juiceCore = vec3(0.32, 0.095, 0.012) * smoothstep(0.0, 0.6, liquidLen) * (0.35 + 0.65 * backScatter);
            vec3 juiceGlow = vec3(1.0, 0.46, 0.08) * edgeTransmit * backScatter * 0.95;

            // Heavy thick crystal bottom punt catches warm amber internal bounce
            float puntFactor = smoothstep(-0.56, -0.94, hitPos.y);
            vec3 puntGlow = vec3(0.76, 0.36, 0.08) * puntFactor * (0.16 + 0.40 * safePow(1.0 - ndv, 2.4));

            // Clear dark crystal wall shading (dramatic black edges!)
            vec3 glassTint = exp(-vec3(0.10, 0.08, 0.05) * glassLen * 0.72);
            vec3 transmitted = behindCol * transmittance * glassTint + juiceCore + juiceGlow + puntGlow;

            float tubeDist = rayDipTube(hitPos - n * 0.004, refrG);
            if (tubeDist >= 0.0 && liquidLen > 0.01) {
              float tubeEdge = smoothstep(0.016, 0.005, tubeDist);
              vec3 tubeCol = vec3(0.86, 0.56, 0.24) * (0.22 + 0.58 * safePow(1.0 - tubeDist / 0.016, 1.8));
              transmitted = mix(transmitted, tubeCol * (0.32 + 0.68 * transmittance), tubeEdge * 0.45);
            }

            // Sharp thin optical bevel glints (never milky broad fills)
            float edgeAngle = abs(n.x) * abs(n.z) + abs(n.y) * max(abs(n.x), abs(n.z));
            float chamferMask = smoothstep(0.28, 0.56, edgeAngle);
            vec3 bevelSpark = (uKeyColor * 0.45 + uRimColor * 0.45) * chamferMask * 0.35;

            vec3 hK = normalize(keyDir + v);
            vec3 hR = normalize(rimDir + v);
            float specK = safePow(max(dot(n, hK), 0.0), 220.0) * 2.8;
            float specR = safePow(max(dot(n, hR), 0.0), 180.0) * 2.2;

            col = mix(transmitted, reflCol, clamp(fresnel * 0.86, 0.0, 0.86));
            col += vec3(1.0, 0.78, 0.40) * meniscusGlow * 0.72;
            col += bevelSpark + uKeyColor * specK + uRimColor * specR;

          } else if (hitMat == 2.0) {
            vec2 luv = (hitPos.xy - vec2(0.0, -0.13)) / vec2(1.08, 0.70) + 0.5;
            bool isFront = hitPos.z > 0.480 && n.z > 0.65;
            if (isFront && luv.x >= 0.0 && luv.x <= 1.0 && luv.y >= 0.0 && luv.y <= 1.0) {
              vec3 tex = texture2D(uLabel, vec2(luv.x, 1.0 - luv.y)).rgb;
              float luma = dot(tex, vec3(0.299, 0.587, 0.114));
              float goldMask = smoothstep(0.20, 0.62, luma);

              float diff = max(dot(n, keyDir), 0.0) * 0.68 + max(dot(n, rimDir), 0.0) * 0.28 + 0.28;
              vec3 hK = normalize(keyDir + v);
              vec3 hR = normalize(rimDir + v);
              float specFoil = safePow(max(dot(n, hK), 0.0), 34.0) * 1.4 + safePow(max(dot(n, hR), 0.0), 28.0) * 0.85;
              float paperSpec = safePow(max(dot(n, hK), 0.0), 10.0) * 0.03;

              vec3 paperCol = tex * diff + uKeyColor * paperSpec;
              vec3 foilCol = tex * (0.95 + diff * 0.75) + (uKeyColor * specFoil * 0.6);
              col = mix(paperCol, foilCol, goldMask);
            } else {
              vec3 hK = normalize(keyDir + v);
              float spec = safePow(max(dot(n, hK), 0.0), 48.0);
              col = vec3(0.07, 0.055, 0.04) + vec3(0.88, 0.68, 0.36) * (0.28 + spec * 0.85) * smoothstep(0.0, 0.8, 1.0 - abs(n.z));
            }

          } else if (hitMat == 3.0 || hitMat == 5.0) {
            float brush = noise2(vec2(hitPos.y * 125.0, atan(hitPos.z, hitPos.x) * 4.0));
            vec3 goldBase = mix(vec3(0.54, 0.41, 0.22), vec3(0.86, 0.69, 0.39), brush * 0.55 + 0.25);
            vec3 envRefl = sampleStudioEnv(reflect(rd, n));
            vec3 hK = normalize(keyDir + v);
            vec3 hR = normalize(rimDir + v);
            float diff = max(dot(n, keyDir), 0.0) * 0.65 + max(dot(n, rimDir), 0.0) * 0.35 + 0.14;
            float specK = safePow(max(dot(n, hK), 0.0), 48.0) * 1.45;
            float specR = safePow(max(dot(n, hR), 0.0), 38.0) * 1.1;

            col = goldBase * diff * 0.82 + envRefl * goldBase * 0.88 + uKeyColor * specK * 0.65 + uRimColor * specR * 0.5;
            if (hitMat == 5.0) {
              vec3 np = hitPos - vec3(0.0, 1.06, 0.148);
              float orif = length(np.xy);
              if (hitPos.z > 0.10 && orif < 0.038) {
                col = mix(vec3(0.02, 0.015, 0.012), vec3(0.76, 0.58, 0.30), smoothstep(0.016, 0.038, orif));
              }
            }

          } else if (hitMat == 4.0) {
            float liftY = uCapLift * 0.62;
            vec3 cp = hitPos - vec3(0.0, 1.255 + liftY, 0.0);
            float ang = atan(cp.z, cp.x);
            float isBottomRing = step(cp.y, -0.352);

            vec3 bronzeBase = mix(vec3(0.045, 0.036, 0.028), vec3(0.13, 0.10, 0.068), 0.5 + 0.5 * cos(ang * 44.0));
            if (isBottomRing > 0.5) {
              bronzeBase = vec3(0.68, 0.52, 0.28);
            } else if (n.y > 0.75) {
              float radBrush = sin(length(cp.xz) * 190.0) * 0.5 + 0.5;
              bronzeBase = mix(vec3(0.05, 0.04, 0.032), vec3(0.13, 0.105, 0.075), radBrush * 0.5);
            }

            float fresnel = 0.10 + 0.90 * safePow(1.0 - ndv, 3.8);
            vec3 reflCol = sampleStudioEnv(reflect(rd, n));
            vec3 hK = normalize(keyDir + v);
            vec3 hR = normalize(rimDir + v);
            float diff = max(dot(n, keyDir), 0.0) * 0.72 + max(dot(n, rimDir), 0.0) * 0.45 + 0.10;
            float specK = safePow(max(dot(n, hK), 0.0), 60.0) * 1.5;
            float specR = safePow(max(dot(n, hR), 0.0), 46.0) * 1.3;

            float ridge = safePow(max(cos(ang * 44.0), 0.0), 3.0) * step(abs(cp.y), 0.32);
            col = bronzeBase * diff + reflCol * (0.16 + fresnel * 0.40) * mix(vec3(0.9, 0.72, 0.45), vec3(1.0), isBottomRing);
            col += (uKeyColor * specK + uRimColor * specR) * (0.35 + 0.65 * ridge);
          }
        }
      }

      col = clamp(col * uExposure, 0.0, 20.0);
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      col = safePow(col, 1.0 / 2.2);
      // Component-wise gamma fix (safePow above is scalar, handle properly)
      col = vec3(
        safePow(clamp(col.r, 0.0, 1.0), 1.0),
        safePow(clamp(col.g, 0.0, 1.0), 1.0),
        safePow(clamp(col.b, 0.0, 1.0), 1.0)
      );

      float grain = (hash21(gl_FragCoord.xy + fract(uTime * 0.37) * 100.0) - 0.5) * 0.016;
      col += grain;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  // Clean vector gamma patch before compile
  const FRAG_FIXED = FRAG_SRC.replace(
    `col = safePow(col, 1.0 / 2.2);
      // Component-wise gamma fix (safePow above is scalar, handle properly)
      col = vec3(
        safePow(clamp(col.r, 0.0, 1.0), 1.0),
        safePow(clamp(col.g, 0.0, 1.0), 1.0),
        safePow(clamp(col.b, 0.0, 1.0), 1.0)
      );`,
    `col = vec3(
        safePow(clamp(col.r, 0.0, 1.0), 1.0 / 2.2),
        safePow(clamp(col.g, 0.0, 1.0), 1.0 / 2.2),
        safePow(clamp(col.b, 0.0, 1.0), 1.0 / 2.2)
      );`
  );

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

      // Wide cinematic 45mm editorial framing (full cap, base, wet slate & caustics clear of UI)
      this.yaw = -0.32;
      this.pitch = 0.16;
      this.distance = 7.75;
      this.targetY = 0.28;
      this.fov = 1.72;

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
      for (let i = 0; i < 48; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.008,
          vy: -0.004 - Math.random() * 0.008,
          r: 0.7 + Math.random() * 1.9,
          a: 0.12 + Math.random() * 0.34,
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
              // Reset clock cleanly so resume never computes huge dt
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
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_FIXED);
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
        this.targetYaw = -0.32;
        this.targetPitch = 0.16;
        this.targetDistance = 7.75;
        this.targetTargetY = 0.28;
      } else if (preset === 'profile') {
        this.targetYaw = 1.24;
        this.targetPitch = 0.12;
        this.targetDistance = 7.35;
        this.targetTargetY = 0.28;
      } else if (preset === 'crown') {
        this.targetYaw = 0.44;
        this.targetPitch = 0.48;
        this.targetDistance = 5.45;
        this.targetTargetY = 0.62;
      } else if (preset === 'back') {
        this.targetYaw = 2.86;
        this.targetPitch = 0.14;
        this.targetDistance = 7.55;
        this.targetTargetY = 0.26;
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
      // right = normalize(cross(forward, up(0,1,0)))
      let rx = -forward[2];
      let ry = 0;
      let rz = forward[0];
      const rl = Math.hypot(rx, rz) || 1;
      rx /= rl;
      rz /= rl;
      const right = [rx, ry, rz];
      // up = cross(right, forward)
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
      const px = (x / z) * this.fov;
      const py = (y / z) * this.fov;
      return [0.5 * w + px * m, 0.5 * h - py * m];
    }

    triggerSpray() {
      if (this.sprayPhase !== 'idle') return;
      this.sprayPhase = 'lifting';
      this.sprayTimer = 0;
      this.targetCapLift = 1.0;
      this.targetYaw = -0.50;
      this.targetPitch = 0.15;
      this.targetDistance = 7.85;
      this.targetTargetY = 0.52;
      this.lastInteraction = performance.now();
    }

    spawnMistBurst() {
      if (!this.mistCanvas) return;
      const w = this.mistCanvas.width;
      const h = this.mistCanvas.height;
      const proj = this.projectPoint([0.0, 1.06, 0.16]) || [w * 0.51, h * 0.34];
      const originX = proj[0];
      const originY = proj[1];
      const scale = w / 1280;
      for (let i = 0; i < 190; i++) {
        const angle = -0.18 + (Math.random() - 0.5) * 0.62;
        const speed = (220 + Math.random() * 560) * scale;
        this.particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed * (0.65 + Math.random() * 0.55),
          vy: Math.sin(angle) * speed - (25 + Math.random() * 65) * scale,
          r: (7 + Math.random() * 30) * scale,
          alpha: 0.14 + Math.random() * 0.30,
          life: 0,
          maxLife: 1.25 + Math.random() * 1.55,
          gold: Math.random() > 0.28,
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
        this.targetPitch = Math.max(-0.04, Math.min(0.84, this.targetPitch + dy * 0.0055));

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
            ? `rgba(196, 214, 240, ${alpha})`
            : `rgba(238, 204, 142, ${alpha})`;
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
            grad.addColorStop(0, `rgba(252, 232, 186, ${a})`);
            grad.addColorStop(0.45, `rgba(220, 174, 102, ${a * 0.42})`);
            grad.addColorStop(1, 'rgba(214, 170, 102, 0)');
          } else {
            grad.addColorStop(0, `rgba(246, 242, 234, ${a * 0.90})`);
            grad.addColorStop(1, 'rgba(240, 236, 228, 0)');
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
      if (this.autoOrbit && !this.dragging && this.sprayPhase === 'idle' && idleSec > 2.8) {
        this.targetYaw += dt * 0.12;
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
          this.targetYaw = -0.32;
          this.targetDistance = 7.75;
          this.targetTargetY = 0.28;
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

        const breathPitch = Math.sin(elapsed * 0.42) * 0.008;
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
