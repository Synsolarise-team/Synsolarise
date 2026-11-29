import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

interface SolarHardware3DCanvasProps {
  activeStageIndex: number;
  onSelectStage?: (index: number) => void;
  stageLabels?: string[];
  className?: string;
}

const DEFAULT_STAGE_LABELS = [
  '01 PV Array',
  '02 iTel 4kW + 16kWh',
  '03 GoodWe · Solis IP66',
  '04 Lynx · Pylontech 16kWh',
];

const STAGE_MODEL_SUBTITLES = [
  'N-Type TOPCon Bifacial Twin Array · Anodized L2 Stand',
  'iTel 4 kW IP54 + iTel 16.07 kWh ESS + Power Go 320Wh',
  'GoodWe ES Uniq IP66 + Solis S6 LV IP66 Hybrid Duo',
  'GoodWe Lynx A G4 16.1 kWh + Pylontech Fidus Plus 16 kWh',
];

// Reusable module-level vectors to guarantee zero per-frame GC allocation
const _zoomVec = new THREE.Vector3();
const _instDummy = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') ||
      probeCanvas.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const softwareGl = /swiftshader|llvmpipe|softpipe|mesa|software/i.test(
      rendererStr
    );
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return softwareGl;
  } catch {
    return true;
  }
}

/* -------------------------------------------------------------------------- */
/* Procedural CAD Geometry Helpers                                            */
/* -------------------------------------------------------------------------- */

function createRoundedRectShape(
  width: number,
  height: number,
  radius: number
): THREE.Shape {
  const r = Math.min(radius, width * 0.45, height * 0.45);
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function createBeveledBoxGeometry(
  width: number,
  height: number,
  depth: number,
  cornerRadius: number,
  bevelSize = 0.012,
  bevelThickness = 0.012,
  bevelSegments = 4
): THREE.ExtrudeGeometry {
  const innerW = Math.max(width - bevelSize * 2, 0.02);
  const innerH = Math.max(height - bevelSize * 2, 0.02);
  const innerD = Math.max(depth - bevelThickness * 2, 0.01);
  const shape = createRoundedRectShape(innerW, innerH, cornerRadius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerD,
    bevelEnabled: true,
    bevelSize,
    bevelThickness,
    bevelSegments,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/* -------------------------------------------------------------------------- */
/* High-Resolution Procedural Product Textures (1024px+ / Anisotropic)        */
/* -------------------------------------------------------------------------- */

function finalizeColorTex(
  canvas: HTMLCanvasElement,
  anisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createPlinthDialTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = 512;
    const cy = 512;
    const radGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
    radGrad.addColorStop(0, '#122c4d');
    radGrad.addColorStop(0.68, '#0c203a');
    radGrad.addColorStop(1, '#071426');
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Precision architectural rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 2;
    for (const r of [180, 295, 410, 470]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 72 Radial degree tick marks
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      const rIn = major ? 434 : 448;
      const rOut = 468;
      ctx.strokeStyle = major
        ? 'rgba(52, 211, 153, 0.68)'
        : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = major ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * rIn, cy + Math.sin(angle) * rIn);
      ctx.lineTo(cx + Math.cos(angle) * rOut, cy + Math.sin(angle) * rOut);
      ctx.stroke();
    }
  }
  return finalizeColorTex(canvas, anisotropy);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 126);
    grad.addColorStop(0, 'rgba(2, 6, 18, 0.85)');
    grad.addColorStop(0.55, 'rgba(2, 6, 18, 0.42)');
    grad.addColorStop(1, 'rgba(2, 6, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createDualHalfCutSolarTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep navy N-Type TOPCon crystalline base
    const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
    grad.addColorStop(0, '#071734');
    grad.addColorStop(0.5, '#0c2758');
    grad.addColorStop(1, '#061229');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    // White backsheet visible behind chamfered wafer diamonds (matching solar-panel-hero.jpg)
    const cols = 6;
    const rows = 12;
    const cw = 1024 / cols;
    const ch = 1024 / rows;

    // Subtle specular sheen across glass
    const sheen = ctx.createLinearGradient(120, 0, 920, 1024);
    sheen.addColorStop(0, 'rgba(56, 189, 248, 0)');
    sheen.addColorStop(0.35, 'rgba(52, 211, 153, 0.14)');
    sheen.addColorStop(0.55, 'rgba(224, 242, 254, 0.16)');
    sheen.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 1024, 1024);

    // Micro multi-busbar silver fingers inside every wafer
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
    ctx.lineWidth = 1.2;
    for (let c = 0; c < cols; c++) {
      for (let f = 1; f <= 8; f++) {
        const fx = c * cw + (cw * f) / 9;
        ctx.beginPath();
        ctx.moveTo(fx, 0);
        ctx.lineTo(fx, 1024);
        ctx.stroke();
      }
    }

    // Crisp horizontal & vertical wafer cell seams
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.lineWidth = 2.6;
    for (let c = 1; c < cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cw, 0);
      ctx.lineTo(c * cw, 1024);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * ch);
      ctx.lineTo(1024, r * ch);
      ctx.stroke();
    }

    // Chamfered diamond intersections between monocrystalline cells
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    for (let c = 1; c < cols; c++) {
      for (let r = 1; r < rows; r++) {
        if (r === 6) continue;
        const ix = c * cw;
        const iy = r * ch;
        ctx.beginPath();
        ctx.moveTo(ix, iy - 7);
        ctx.lineTo(ix + 7, iy);
        ctx.lineTo(ix, iy + 7);
        ctx.lineTo(ix - 7, iy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Center white half-cut twin interconnect busbar split
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 506, 1024, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 511, 1024, 2);
  }
  return finalizeColorTex(canvas, anisotropy);
}

function createItelInverterFaceTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Matte pearl-white powder-coated enclosure
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 1024, 1280);

    // Subtle recessed seam separating lower DC/AC wiring bay (matches itel-4kw-pro.png)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 1004, 1024, 5);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 1009, 1024, 3);

    // Outer glossy rounded-square bezel + signature glowing electric blue LED halo ring
    ctx.save();
    const rx = 342;
    const ry = 356;
    const rw = 340;
    const rh = 340;
    const radius = 84;

    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 18;
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 14;
    ctx.fillStyle = '#0b1120';
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, radius);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Inner bright cyan highlight hairline
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(rx + 6, ry + 6, rw - 12, rh - 12, radius - 6);
    ctx.stroke();

    // 3 Top status LED indicator bars above LCD (green / green / amber-off)
    const ledColors = ['#22c55e', '#22c55e', '#334155'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ledColors[i];
      ctx.fillRect(422 + i * 74, 408, 32, 8);
    }

    // Crisp monochrome LCD display glass inside bezel
    ctx.fillStyle = '#141e33';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(408, 438, 208, 122, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('4.0 kW', 512, 488);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('IP54 · 230V MPPT', 512, 532);

    // 3 Circular touch icon rings with ESC / SCROLL / ENTER labels (exact itel-4kw-pro.png match)
    const btnLabels = ['ESC', 'SCROLL', 'ENTER'];
    for (let i = 0; i < 3; i++) {
      const bx = 420 + i * 92;
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(btnLabels[i], bx, 586);

      ctx.beginPath();
      ctx.arc(bx, 618, 20, 0, Math.PI * 2);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Authentic Red oval speech-bubble 'itel' logo centered below display
    ctx.save();
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.ellipse(512, 824, 62, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(470, 848);
    ctx.lineTo(454, 874);
    ctx.lineTo(494, 858);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('itel', 512, 824);
    ctx.restore();
  }
  return finalizeColorTex(canvas, anisotropy);
}

function createItelBatteryFaceTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 1120;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 880, 1120);

    // Subtle bevel hairline frame
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 860, 1100);

    // Top-left authentic red itel speech mark (matches itel-16kwh.jpg)
    ctx.save();
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.ellipse(142, 164, 52, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(106, 184);
    ctx.lineTo(94, 206);
    ctx.lineTo(126, 192);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('itel', 142, 164);
    ctx.restore();

    // Top-right rounded rectangular LiFePO4 badge + tiny SOC dots
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(616, 134, 178, 52, 8);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LiFePO4', 705, 161);

    // Micro indicator dots below LiFePO4 badge
    for (let d = 0; d < 5; d++) {
      ctx.fillStyle = d < 4 ? '#10b981' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(656 + d * 24, 204, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bottom architectural dotted stripe + 'ESS Battery 51.2V 314Ah' (exact itel-16kwh.jpg layout)
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ESS Battery 51.2V 314Ah', 440, 956);

    ctx.fillStyle = '#94a3b8';
    for (let x = 44; x < 194; x += 12) {
      ctx.fillRect(x, 944, 6, 22);
    }
    for (let x = 686; x < 836; x += 12) {
      ctx.fillRect(x, 944, 6, 22);
    }
  }
  return finalizeColorTex(canvas, anisotropy);
}

function createPowerGoFaceTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 512);

    // Center signature bright red-orange 'itel' speech badge (matches itel-power-go-320t.webp)
    ctx.save();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(256, 266, 48, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(222, 286);
    ctx.lineTo(212, 310);
    ctx.lineTo(242, 294);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('itel', 256, 266);
    ctx.restore();
  }
  return finalizeColorTex(canvas, anisotropy);
}

function createGoodWeFaceTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 1040;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Crisp matte pearl-white GoodWe front shield
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 1280, 1040);

    // Brushed chrome metallic GoodWe 'W' ribbon emblem top center (matches goodwe-6kw-es.png)
    const wGrad = ctx.createLinearGradient(590, 175, 690, 265);
    wGrad.addColorStop(0, '#94a3b8');
    wGrad.addColorStop(0.5, '#334155');
    wGrad.addColorStop(1, '#cbd5e1');
    ctx.strokeStyle = wGrad;
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(596, 182);
    ctx.lineTo(596, 250);
    ctx.lineTo(640, 212);
    ctx.lineTo(684, 250);
    ctx.lineTo(684, 182);
    ctx.stroke();

    // Signature bottom-center jet-black stadium pill HMI bezel
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.roundRect(356, 568, 568, 254, 127);
    ctx.fill();

    // Thin silver ring around stadium pill
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.stroke();

    // 3 Left status circular icons + LED slit bars (Power, Grid, Wi-Fi)
    const ledColors = ['#34d399', '#38bdf8', '#22c55e'];
    for (let i = 0; i < 3; i++) {
      const ly = 634 + i * 62;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(442, ly, 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = ledColors[i];
      ctx.fillRect(474, ly - 4, 24, 7);
    }

    // Center rectangular glossy LCD display glass
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(528, 616, 224, 158, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('GOODWE', 554, 672);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('ES UNIQ IP66', 548, 722);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('48V · 6.0 kW', 562, 754);

    // 4 Right tactile circular navigation buttons (Up / Enter / Down / ESC)
    const keyGlyphs = ['▲', '↵', '▼', 'ESC'];
    let kIdx = 0;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const kx = 804 + c * 62;
        const ky = 658 + r * 72;
        ctx.beginPath();
        ctx.arc(kx, ky, 20, 0, Math.PI * 2);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(keyGlyphs[kIdx++], kx, ky);
      }
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
  return finalizeColorTex(canvas, anisotropy);
}

function createSolisFaceTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 960, 1200);

    // Horizontal split seam separating upper power chassis & lower wiring cover (matches solis-6kw-s6.png)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 622, 960, 5);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 627, 960, 3);

    // 4 Recessed corner cover hex screws on lower door
    ctx.fillStyle = '#64748b';
    for (const [sx, sy] of [
      [56, 654],
      [904, 654],
      [56, 1146],
      [904, 1146],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Top-left signature Solis orange sunburst emblem + crisp 'solis' wordmark
    ctx.save();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 5;
    const sunX = 112;
    const sunY = 148;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
    ctx.stroke();
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(sunX + Math.cos(a) * 28, sunY + Math.sin(a) * 28);
      ctx.lineTo(sunX + Math.cos(a) * 40, sunY + Math.sin(a) * 40);
      ctx.stroke();
    }
    ctx.fillStyle = '#f97316';
    ctx.font = 'bold 68px sans-serif';
    ctx.fillText('solis', 166, 170);
    ctx.restore();

    // Vertical glossy black status display strip on upper right
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.roundRect(700, 80, 156, 488, 16);
    ctx.fill();

    // Small white 'solis' mark at top of black strip
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('solis', 778, 146);

    // Signature glowing cyan battery icon + 5 SOC bars + telemetry icons
    ctx.strokeStyle = '#22d3ee';
    ctx.fillStyle = '#22d3ee';
    ctx.lineWidth = 4;
    ctx.fillRect(764, 224, 28, 8);
    ctx.strokeRect(752, 232, 52, 86);
    for (let b = 0; b < 5; b++) {
      ctx.fillRect(760, 240 + b * 15, 36, 10);
    }

    // Circular status / Wi-Fi / Grid / Bluetooth telemetry icons below battery
    for (let idx = 0; idx < 4; idx++) {
      const iy = 362 + idx * 46;
      ctx.beginPath();
      ctx.arc(778, iy, 13, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.textAlign = 'left';
  }
  return finalizeColorTex(canvas, anisotropy);
}

function createGoodWeLynxFaceTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Sleek smooth pearl-white GoodWe Lynx A G4 monolith (matches goodwe-lynx-16kwh.png)
    const bg = ctx.createLinearGradient(0, 0, 880, 1280);
    bg.addColorStop(0, '#f8fafc');
    bg.addColorStop(1, '#f1f5f9');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 880, 1280);

    // Subtle crisp dark charcoal GOODWE wordmark near lower center
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOODWE', 440, 1110);

    // Subtle spec footer below logo
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('LYNX A G4 · 16.1 kWh IP65', 440, 1152);
  }
  return finalizeColorTex(canvas, anisotropy);
}

function createGoodWeLynxDialTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 512, 512);

    // Glowing green segmented power arc ring around GoodWe 'W' mark (matches goodwe-lynx-16kwh.png)
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(256, 232, 134, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

    // Inner bright 'W' mark
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(214, 198);
    ctx.lineTo(214, 252);
    ctx.lineTo(256, 222);
    ctx.lineTo(298, 252);
    ctx.lineTo(298, 198);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOODWE · 98%', 256, 314);

    // Power / Wi-Fi micro touch icons below gauge
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('51.2V 314Ah', 256, 392);
  }
  return finalizeColorTex(canvas, anisotropy);
}

function createPylontechFidusFaceTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Upper glossy jet-black fascia + lower matte pearl white chassis (matches pylontech-16kwh-fidus.jpg)
    ctx.fillStyle = '#0a0f1a';
    ctx.fillRect(0, 0, 880, 390);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 390, 880, 890);

    // Horizontal bezel lip shadow line
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 390, 880, 5);

    // Glowing cyan circular digital SOC gauge inside upper black panel ('92%')
    const cx = 440;
    const cy = 196;
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, -Math.PI * 0.65, Math.PI * 1.15);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('92%', cx, cy - 6);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('SOC · BMS', cx, cy + 28);

    // Lower subtle grey PYLONTECH typography + 16 kWh rating
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('PYLONTECH', 440, 1132);
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('FIDUS PLUS · 16 kWh IP65', 440, 1180);
  }
  return finalizeColorTex(canvas, anisotropy);
}

function disposeObjectTree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const anyChild = child as THREE.Mesh | THREE.InstancedMesh;
    if (anyChild.isMesh) {
      anyChild.geometry?.dispose();
      const materials = Array.isArray(anyChild.material)
        ? anyChild.material
        : [anyChild.material];
      for (const mat of materials) {
        if (!mat) continue;
        const m = mat as THREE.MeshStandardMaterial;
        m.map?.dispose();
        m.roughnessMap?.dispose();
        m.normalMap?.dispose();
        m.emissiveMap?.dispose();
        mat.dispose();
      }
    }
  });
}

/* -------------------------------------------------------------------------- */
/* Stage Camera Presets Calibrated to Exact Bounding Silhouettes              */
/* -------------------------------------------------------------------------- */

const STAGE_CAMERA_PRESETS = [
  // Stage 0: Twin Bifacial PV Array
  {
    cam: new THREE.Vector3(0.46, 1.34, 2.74),
    target: new THREE.Vector3(0, 0.56, 0),
  },
  // Stage 1: iTel 4 kW IP54 Hybrid + iTel 16 kWh ESS + Power Go 320Wh
  {
    cam: new THREE.Vector3(0.76, 1.06, 2.52),
    target: new THREE.Vector3(0, 0.68, 0),
  },
  // Stage 2: GoodWe ES Uniq IP66 + Solis S6 IP66 Hybrid Duo
  {
    cam: new THREE.Vector3(-0.62, 1.04, 2.5),
    target: new THREE.Vector3(0, 0.68, 0),
  },
  // Stage 3: GoodWe Lynx A G4 16.1 kWh + Pylontech Fidus Plus 16 kWh
  {
    cam: new THREE.Vector3(0.84, 1.06, 2.54),
    target: new THREE.Vector3(0, 0.66, 0),
  },
];

export function SolarHardware3DCanvas({
  activeStageIndex,
  onSelectStage,
  stageLabels = DEFAULT_STAGE_LABELS,
  className = '',
}: SolarHardware3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeStageRef = useRef<number>(activeStageIndex);
  const autoSpinRef = useRef<boolean>(true);
  const resetTriggerRef = useRef<number>(0);
  const zoomDeltaRef = useRef<number>(0);

  const [autoSpin, setAutoSpin] = useState(true);
  const [showHudInfo, setShowHudInfo] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  useEffect(() => {
    activeStageRef.current = activeStageIndex;
  }, [activeStageIndex]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const softwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth || 460, 240);
    const height = Math.max(container.clientHeight || 310, 220);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x061326);
    scene.fog = new THREE.FogExp2(0x061326, 0.055);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);

    const renderer = new THREE.WebGLRenderer({
      antialias: !softwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setPixelRatio(
      softwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !softwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const maxAnisotropy = Math.min(
      renderer.capabilities.getMaxAnisotropy() || 1,
      8
    );

    const handleContextLost = (event: Event) => {
      event.preventDefault();
    };
    renderer.domElement.addEventListener(
      'webglcontextlost',
      handleContextLost,
      false
    );

    container.appendChild(renderer.domElement);

    // Studio IBL environment reflection map (required for brushed aluminum & clearcoat glass)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // 3-Point Studio Lighting Rig + Softbox RectAreaLights on GPU
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x081b2e, 0.78);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.5);
    keyLight.position.set(3.4, 5.2, 4.2);
    if (!softwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 15;
      keyLight.shadow.camera.left = -2.6;
      keyLight.shadow.camera.right = 2.6;
      keyLight.shadow.camera.top = 2.6;
      keyLight.shadow.camera.bottom = -2.6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 0.9);
    rimLight.position.set(-3.6, 2.6, -3.2);
    scene.add(rimLight);

    if (!softwareGl) {
      RectAreaLightUniformsLib.init();
      const leftSoftbox = new THREE.RectAreaLight(0xe0f2fe, 2.4, 2.8, 1.8);
      leftSoftbox.position.set(-2.6, 2.2, 2.4);
      leftSoftbox.lookAt(0, 0.65, 0);
      scene.add(leftSoftbox);

      const topSoftbox = new THREE.RectAreaLight(0xffffff, 1.8, 3.2, 1.4);
      topSoftbox.position.set(0.4, 3.2, 1.2);
      topSoftbox.lookAt(0, 0.5, 0);
      scene.add(topSoftbox);
    }

    // Centered Hero Turntable Pedestal at [0, 0, 0]
    const turntableGroup = new THREE.Group();
    scene.add(turntableGroup);

    const plinthDialTex = createPlinthDialTexture(maxAnisotropy);
    const plinthTopMat = new THREE.MeshStandardMaterial({
      map: plinthDialTex,
      roughness: 0.44,
      metalness: 0.45,
    });
    const plinthRimMat = new THREE.MeshStandardMaterial({
      color: 0x0b1c34,
      roughness: 0.35,
      metalness: 0.72,
    });

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.56, 1.66, 0.09, 64),
      [plinthRimMat, plinthTopMat, plinthRimMat]
    );
    plinth.position.y = -0.045;
    plinth.receiveShadow = !softwareGl;
    turntableGroup.add(plinth);

    const plinthRingMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.52,
      metalness: 0.88,
      roughness: 0.18,
    });
    const plinthRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.57, 0.015, 14, 72),
      plinthRingMat
    );
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.004;
    turntableGroup.add(plinthRing);

    // Ground contact shadow plane directly atop plinth (prevents floating appearance)
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.6,
    });
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 2.1),
      contactShadowMat
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.006;
    turntableGroup.add(contactShadow);

    // High-contrast PBR Material Palette (varying roughness >= 0.25 between adjacent parts)
    const brushedAlumMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe2ea,
      metalness: 0.9,
      roughness: 0.2,
      anisotropy: 0.75,
    });
    const darkAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.78,
      roughness: 0.32,
    });
    const powderWhiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      metalness: 0.06,
      roughness: 0.38,
      clearcoat: 0.14,
      clearcoatRoughness: 0.28,
    });
    const slateMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.62,
      roughness: 0.38,
    });
    const blackGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x090d16,
      metalness: 0.12,
      roughness: 0.08,
      clearcoat: 0.95,
      clearcoatRoughness: 0.06,
    });
    const clearDisplayGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      metalness: 0.05,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const essCyanLedMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.3,
      roughness: 0.15,
    });
    const lynxHaloMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.35,
      roughness: 0.15,
    });
    const leatherStrapMat = new THREE.MeshStandardMaterial({
      color: 0x854d0e,
      roughness: 0.85,
      metalness: 0.02,
    });

    /* ====================================================================== */
    /* STAGE 0: Twin N-Type TOPCon Bifacial PV Array on H-Frame Ground Stand  */
    /* Matched to /assets/products/solar-panel-hero.jpg                       */
    /* ====================================================================== */
    const stage0 = new THREE.Group();
    turntableGroup.add(stage0);

    // Lathe profile rubberized adjustable leveling pad feet
    const footProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.036, 0),
      new THREE.Vector2(0.036, 0.012),
      new THREE.Vector2(0.018, 0.018),
      new THREE.Vector2(0.018, 0.032),
      new THREE.Vector2(0, 0.032),
    ];
    const footGeo = new THREE.LatheGeometry(footProfile, 20);

    for (const lx of [-0.74, 0.74]) {
      const skid = new THREE.Mesh(
        createBeveledBoxGeometry(0.064, 0.048, 0.96, 0.01, 0.005, 0.005, 2),
        darkAnodizedMat
      );
      skid.position.set(lx, 0.042, 0);
      skid.castShadow = !softwareGl;
      stage0.add(skid);

      for (const fz of [-0.42, 0.42]) {
        const foot = new THREE.Mesh(footGeo, slateMat);
        foot.position.set(lx, 0.006, fz);
        stage0.add(foot);
      }

      const postFront = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.25, 16),
        brushedAlumMat
      );
      postFront.position.set(lx, 0.17, 0.32);
      stage0.add(postFront);

      const postRear = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.76, 16),
        brushedAlumMat
      );
      postRear.position.set(lx, 0.42, -0.34);
      stage0.add(postRear);
    }

    const baseTieBar = new THREE.Mesh(
      createBeveledBoxGeometry(1.52, 0.038, 0.048, 0.008, 0.004, 0.004, 2),
      darkAnodizedMat
    );
    baseTieBar.position.set(0, 0.042, 0);
    stage0.add(baseTieBar);

    const pvTex = createDualHalfCutSolarTexture(maxAnisotropy);
    const pvTiltPivot = new THREE.Group();
    pvTiltPivot.position.set(0, 0.56, -0.02);
    pvTiltPivot.rotation.x = 0.62;
    stage0.add(pvTiltPivot);

    const clampGeo = createBeveledBoxGeometry(0.038, 0.022, 0.05, 0.006, 0.003, 0.003, 2);

    for (const px of [-0.46, 0.46]) {
      const moduleGroup = new THREE.Group();
      moduleGroup.position.set(px, 0, 0);
      pvTiltPivot.add(moduleGroup);

      // Black anodized extruded outer frame backing + raised metallic edge perimeter
      const panelBack = new THREE.Mesh(
        createBeveledBoxGeometry(0.88, 0.042, 1.18, 0.012, 0.004, 0.004, 3),
        darkAnodizedMat
      );
      panelBack.castShadow = !softwareGl;
      moduleGroup.add(panelBack);

      // Clearcoated anti-reflective TOPCon wafer surface
      const waferSurface = new THREE.Mesh(
        new THREE.BoxGeometry(0.828, 0.012, 1.128),
        new THREE.MeshPhysicalMaterial({
          map: pvTex,
          roughness: 0.1,
          metalness: 0.15,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          iridescence: softwareGl ? 0 : 0.25,
          iridescenceIOR: 1.32,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      waferSurface.position.set(0, 0.022, 0);
      moduleGroup.add(waferSurface);

      // Rear IP68 split junction box + looped black MC4 conduit cable
      const jbox = new THREE.Mesh(
        createBeveledBoxGeometry(0.14, 0.028, 0.09, 0.008, 0.003, 0.003, 2),
        darkAnodizedMat
      );
      jbox.position.set(0, -0.032, -0.22);
      moduleGroup.add(jbox);

      const cableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, -0.04, -0.22),
        new THREE.Vector3(-0.14, -0.09, -0.06),
        new THREE.Vector3(0.06, -0.1, 0.08),
        new THREE.Vector3(0.04, -0.04, -0.22),
      ]);
      const cableMesh = new THREE.Mesh(
        new THREE.TubeGeometry(cableCurve, 24, 0.009, 8, false),
        darkAnodizedMat
      );
      moduleGroup.add(cableMesh);

      // 4 Stainless side clamping brackets matching real photo
      for (const cz of [-0.38, 0.38]) {
        const edgeSign = px < 0 ? -0.455 : 0.455;
        const clamp = new THREE.Mesh(clampGeo, brushedAlumMat);
        clamp.position.set(edgeSign, 0.008, cz);
        moduleGroup.add(clamp);
      }
    }

    // Center anodized mid-clamps connecting twin modules
    for (const mz of [-0.36, 0.36]) {
      const midClamp = new THREE.Mesh(clampGeo, brushedAlumMat);
      midClamp.position.set(0, 0.022, mz);
      pvTiltPivot.add(midClamp);
    }

    /* ====================================================================== */
    /* STAGE 1: iTel 4 kW IP54 Hybrid + iTel 16.07 kWh ESS + Power Go 320Wh   */
    /* Matched to itel-4kw-pro.png, itel-16kwh.jpg & itel-power-go-320t.webp  */
    /* ====================================================================== */
    const stage1 = new THREE.Group();
    turntableGroup.add(stage1);

    // Wall mount backboard spine behind iTel inverter
    const itelWallSpine = new THREE.Mesh(
      createBeveledBoxGeometry(0.76, 1.18, 0.046, 0.02, 0.005, 0.005, 2),
      darkAnodizedMat
    );
    itelWallSpine.position.set(-0.34, 0.59, -0.09);
    stage1.add(itelWallSpine);

    // iTel 4 kW Pro IP54 beveled rounded enclosure (matches itel-4kw-pro.png)
    const itelInvChassis = new THREE.Mesh(
      createBeveledBoxGeometry(0.68, 0.88, 0.21, 0.036, 0.012, 0.012, 4),
      powderWhiteMat
    );
    itelInvChassis.position.set(-0.34, 0.73, 0.04);
    itelInvChassis.castShadow = !softwareGl;
    stage1.add(itelInvChassis);

    const itelInvFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64, 0.84),
      new THREE.MeshStandardMaterial({
        map: createItelInverterFaceTexture(maxAnisotropy),
        roughness: 0.32,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    itelInvFace.position.set(-0.34, 0.73, 0.147);
    stage1.add(itelInvFace);

    // Proud glossy optical glass lens over iTel rounded HMI ring
    const itelHmiRim = new THREE.Mesh(
      createBeveledBoxGeometry(0.215, 0.215, 0.008, 0.052, 0.003, 0.003, 3),
      clearDisplayGlassMat
    );
    itelHmiRim.position.set(-0.34, 0.785, 0.151);
    stage1.add(itelHmiRim);

    // InstancedMesh side ventilation punch slots (left & right faces of itel-4kw-pro.png)
    const slotGeo = new THREE.BoxGeometry(0.006, 0.01, 0.016);
    const totalSlots = 2 * 14 * 5;
    const itelVentInst = new THREE.InstancedMesh(slotGeo, darkAnodizedMat, totalSlots);
    let slotIdx = 0;
    for (const sideX of [-0.681, 0.001]) {
      for (let row = 0; row < 14; row++) {
        for (let col = 0; col < 5; col++) {
          _instDummy.position.set(
            sideX,
            0.55 + row * 0.034,
            -0.01 + col * 0.025
          );
          _instDummy.rotation.set(0, 0, 0);
          _instDummy.scale.set(1, 1, 1);
          _instDummy.updateMatrix();
          itelVentInst.setMatrixAt(slotIdx++, _instDummy.matrix);
        }
      }
    }
    itelVentInst.instanceMatrix.needsUpdate = true;
    itelVentInst.computeBoundingSphere();
    stage1.add(itelVentInst);

    // Bottom AC/DC MC4 cable glands & Wi-Fi dongle on iTel 4 kW
    for (const gx of [-0.52, -0.4, -0.28, -0.18]) {
      const gland = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.02, 0.055, 14),
        darkAnodizedMat
      );
      gland.position.set(gx, 0.27, 0.04);
      stage1.add(gland);
    }

    // Companion iTel 16.07 kWh LiFePO4 Wheeled Cabinet (matches itel-16kwh.jpg)
    const itelBatChassis = new THREE.Mesh(
      createBeveledBoxGeometry(0.58, 0.78, 0.23, 0.024, 0.01, 0.01, 3),
      powderWhiteMat
    );
    itelBatChassis.position.set(0.44, 0.47, 0.02);
    itelBatChassis.castShadow = !softwareGl;
    stage1.add(itelBatChassis);

    const itelBatFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.74),
      new THREE.MeshStandardMaterial({
        map: createItelBatteryFaceTexture(maxAnisotropy),
        roughness: 0.34,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    itelBatFace.position.set(0.44, 0.47, 0.137);
    stage1.add(itelBatFace);

    // Side control panel recess + blue DC breaker switch + carry pocket on iTel 16 kWh
    const itelSideBay = new THREE.Mesh(
      createBeveledBoxGeometry(0.018, 0.22, 0.12, 0.008, 0.003, 0.003, 2),
      brushedAlumMat
    );
    itelSideBay.position.set(0.73, 0.7, 0.02);
    stage1.add(itelSideBay);

    const itelBlueBreaker = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.048, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 })
    );
    itelBlueBreaker.position.set(0.742, 0.72, 0.04);
    stage1.add(itelBlueBreaker);

    const itelCarryPocket = new THREE.Mesh(
      createBeveledBoxGeometry(0.018, 0.06, 0.09, 0.006, 0.002, 0.002, 2),
      slateMat
    );
    itelCarryPocket.position.set(0.73, 0.46, 0.02);
    stage1.add(itelCarryPocket);

    // 4 Swiveling dual-wheel caster assemblies on iTel 16 kWh
    for (const [wx, wz] of [
      [0.22, -0.05],
      [0.66, -0.05],
      [0.22, 0.09],
      [0.66, 0.09],
    ]) {
      const wheelMount = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.026, 0.026, 14),
        brushedAlumMat
      );
      wheelMount.position.set(wx, 0.065, wz);
      stage1.add(wheelMount);

      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.036, 18),
        darkAnodizedMat
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.034, wz);
      stage1.add(wheel);
    }

    // Foreground Left: iTel Power Go 320Wh Portable Solar Bank (matches itel-power-go-320t.webp)
    const powerGoBody = new THREE.Mesh(
      createBeveledBoxGeometry(0.28, 0.27, 0.11, 0.04, 0.012, 0.012, 4),
      powderWhiteMat
    );
    powerGoBody.position.set(-0.34, 0.145, 0.38);
    powerGoBody.castShadow = !softwareGl;
    stage1.add(powerGoBody);

    const powerGoFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.22),
      new THREE.MeshStandardMaterial({
        map: createPowerGoFaceTexture(maxAnisotropy),
        roughness: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    powerGoFace.position.set(-0.34, 0.145, 0.437);
    stage1.add(powerGoFace);

    // Curved saddle-leather carry strap + brushed metal side rivets
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, 0.23, 0.38),
      new THREE.Vector3(-0.44, 0.37, 0.38),
      new THREE.Vector3(-0.34, 0.41, 0.38),
      new THREE.Vector3(-0.24, 0.37, 0.38),
      new THREE.Vector3(-0.22, 0.23, 0.38),
    ]);
    const powerGoStrap = new THREE.Mesh(
      new THREE.TubeGeometry(strapCurve, 28, 0.014, 10, false),
      leatherStrapMat
    );
    stage1.add(powerGoStrap);

    for (const rx of [-0.46, -0.22]) {
      const rivet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12),
        brushedAlumMat
      );
      rivet.rotation.z = Math.PI / 2;
      rivet.position.set(rx, 0.24, 0.38);
      stage1.add(rivet);
    }

    /* ====================================================================== */
    /* STAGE 2: GoodWe ES Uniq IP66 + Solis S6 LV IP66 Hybrid Duo            */
    /* Matched to /assets/products/goodwe-6kw-es.png & solis-6kw-s6.png       */
    /* ====================================================================== */
    const stage2 = new THREE.Group();
    turntableGroup.add(stage2);

    const stage2Rack = new THREE.Mesh(
      createBeveledBoxGeometry(1.76, 1.18, 0.056, 0.02, 0.005, 0.005, 2),
      darkAnodizedMat
    );
    stage2Rack.position.set(0, 0.61, -0.14);
    stage2.add(stage2Rack);

    // Unit A (Left): GoodWe ES Uniq IP66 Wide Landscape Shield + Die-Cast Heatsink Rear
    const goodWeRearBody = new THREE.Mesh(
      createBeveledBoxGeometry(0.75, 0.63, 0.14, 0.04, 0.01, 0.01, 3),
      brushedAlumMat
    );
    goodWeRearBody.position.set(-0.43, 0.72, -0.04);
    goodWeRearBody.castShadow = !softwareGl;
    stage2.add(goodWeRearBody);

    // Instanced vertical brushed aluminum cooling fins on GoodWe rear chassis
    const finGeo = new THREE.BoxGeometry(0.014, 0.56, 0.045);
    const finInst = new THREE.InstancedMesh(finGeo, brushedAlumMat, 15);
    for (let f = 0; f < 15; f++) {
      _instDummy.position.set(-0.74 + f * 0.044, 0.72, -0.1);
      _instDummy.rotation.set(0, 0, 0);
      _instDummy.scale.set(1, 1, 1);
      _instDummy.updateMatrix();
      finInst.setMatrixAt(f, _instDummy.matrix);
    }
    finInst.instanceMatrix.needsUpdate = true;
    finInst.computeBoundingSphere();
    stage2.add(finInst);

    // Iconic GoodWe generous corner-radius wide shield proud of rear housing
    const goodWeShield = new THREE.Mesh(
      createBeveledBoxGeometry(0.86, 0.72, 0.052, 0.075, 0.012, 0.012, 5),
      powderWhiteMat
    );
    goodWeShield.position.set(-0.43, 0.72, 0.065);
    goodWeShield.castShadow = !softwareGl;
    stage2.add(goodWeShield);

    const goodWeFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.81, 0.67),
      new THREE.MeshStandardMaterial({
        map: createGoodWeFaceTexture(maxAnisotropy),
        roughness: 0.28,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    goodWeFace.position.set(-0.43, 0.72, 0.093);
    stage2.add(goodWeFace);

    // Twin aluminum bottom conduit boxes + central rotary AC connector (goodwe-6kw-es.png)
    for (const gx of [-0.63, -0.23]) {
      const conduitBox = new THREE.Mesh(
        createBeveledBoxGeometry(0.11, 0.09, 0.09, 0.01, 0.004, 0.004, 2),
        slateMat
      );
      conduitBox.position.set(gx, 0.32, 0.02);
      stage2.add(conduitBox);
    }
    const gwCenterPlug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.026, 0.08, 16),
      darkAnodizedMat
    );
    gwCenterPlug.position.set(-0.43, 0.32, 0.03);
    stage2.add(gwCenterPlug);

    // Unit B (Right): Solis S6 LV IP66 Hybrid (matches solis-6kw-s6.png)
    const solisBracket = new THREE.Mesh(
      createBeveledBoxGeometry(0.56, 0.88, 0.024, 0.012, 0.003, 0.003, 2),
      brushedAlumMat
    );
    solisBracket.position.set(0.47, 0.72, -0.095);
    stage2.add(solisBracket);

    const solisBody = new THREE.Mesh(
      createBeveledBoxGeometry(0.62, 0.86, 0.2, 0.03, 0.012, 0.012, 4),
      powderWhiteMat
    );
    solisBody.position.set(0.47, 0.72, 0.01);
    solisBody.castShadow = !softwareGl;
    stage2.add(solisBody);

    const solisFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.59, 0.83),
      new THREE.MeshStandardMaterial({
        map: createSolisFaceTexture(maxAnisotropy),
        roughness: 0.28,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    solisFace.position.set(0.47, 0.72, 0.112);
    stage2.add(solisFace);

    // Raised glossy optical lens over Solis right status bar
    const solisDisplayGlass = new THREE.Mesh(
      createBeveledBoxGeometry(0.105, 0.345, 0.008, 0.014, 0.003, 0.003, 2),
      clearDisplayGlassMat
    );
    solisDisplayGlass.position.set(0.628, 0.86, 0.116);
    stage2.add(solisDisplayGlass);

    // Right-side Rotary DC Isolator Handle + Lathe Mushroom Rapid-Shutdown Stop (solis-6kw-s6.png)
    const isolatorPlate = new THREE.Mesh(
      createBeveledBoxGeometry(0.02, 0.09, 0.09, 0.006, 0.002, 0.002, 2),
      brushedAlumMat
    );
    isolatorPlate.position.set(0.785, 0.65, 0.02);
    stage2.add(isolatorPlate);

    const isolatorKnob = new THREE.Mesh(
      createBeveledBoxGeometry(0.035, 0.055, 0.026, 0.005, 0.002, 0.002, 2),
      darkAnodizedMat
    );
    isolatorKnob.position.set(0.805, 0.65, 0.02);
    stage2.add(isolatorKnob);

    const mushroomProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.016, 0),
      new THREE.Vector2(0.016, 0.024),
      new THREE.Vector2(0.038, 0.028),
      new THREE.Vector2(0.04, 0.044),
      new THREE.Vector2(0.032, 0.052),
      new THREE.Vector2(0, 0.054),
    ];
    const rapidStopRed = new THREE.Mesh(
      new THREE.LatheGeometry(mushroomProfile, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0xdc2626,
        roughness: 0.24,
        metalness: 0.05,
        clearcoat: 0.4,
      })
    );
    rapidStopRed.rotation.z = -Math.PI / 2;
    rapidStopRed.position.set(0.78, 0.52, 0.02);
    stage2.add(rapidStopRed);

    // Bottom cellular/Wi-Fi data logger stick on Solis
    const solisLogger = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.024, 0.13, 8, 16),
      darkAnodizedMat
    );
    solisLogger.position.set(0.4, 0.21, 0.04);
    stage2.add(solisLogger);

    /* ====================================================================== */
    /* STAGE 3: GoodWe Lynx A G4 16.1 kWh + Pylontech Fidus Plus 16 kWh ESS   */
    /* Matched to goodwe-lynx-16kwh.png & pylontech-16kwh-fidus.jpg           */
    /* ====================================================================== */
    const stage3 = new THREE.Group();
    turntableGroup.add(stage3);

    // Subtle dark architectural backing display rail behind storage monoliths
    const stage3Rail = new THREE.Mesh(
      createBeveledBoxGeometry(1.56, 0.08, 0.04, 0.012, 0.004, 0.004, 2),
      darkAnodizedMat
    );
    stage3Rail.position.set(0, 0.62, -0.2);
    stage3.add(stage3Rail);

    // Left: GoodWe Lynx A G4 16.1 kWh LV Monolith (matches goodwe-lynx-16kwh.png)
    const lynxBody = new THREE.Mesh(
      createBeveledBoxGeometry(0.66, 0.98, 0.24, 0.028, 0.012, 0.012, 4),
      powderWhiteMat
    );
    lynxBody.position.set(-0.4, 0.54, 0);
    lynxBody.castShadow = !softwareGl;
    stage3.add(lynxBody);

    const lynxFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.94),
      new THREE.MeshStandardMaterial({
        map: createGoodWeLynxFaceTexture(maxAnisotropy),
        roughness: 0.34,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    lynxFace.position.set(-0.4, 0.54, 0.122);
    stage3.add(lynxFace);

    // Signature GoodWe Lynx top-center glowing RGB halo + circular OLED dial
    const lynxHaloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.011, 14, 36),
      lynxHaloMat
    );
    lynxHaloRing.position.set(-0.4, 0.85, 0.123);
    stage3.add(lynxHaloRing);

    const lynxDialTex = createGoodWeLynxDialTexture(maxAnisotropy);
    const lynxDialMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.075, 32),
      new THREE.MeshStandardMaterial({
        map: lynxDialTex,
        emissiveMap: lynxDialTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.52,
        roughness: 0.12,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    lynxDialMesh.position.set(-0.4, 0.85, 0.126);
    stage3.add(lynxDialMesh);

    // 4 Conical machined aluminum leveling feet under GoodWe Lynx (matching real photo)
    const lynxFootProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.032, 0),
      new THREE.Vector2(0.022, 0.022),
      new THREE.Vector2(0.016, 0.05),
      new THREE.Vector2(0, 0.05),
    ];
    const lynxFootGeo = new THREE.LatheGeometry(lynxFootProfile, 20);
    for (const [fx, fz] of [
      [-0.64, -0.07],
      [-0.16, -0.07],
      [-0.64, 0.07],
      [-0.16, 0.07],
    ]) {
      const foot = new THREE.Mesh(lynxFootGeo, brushedAlumMat);
      foot.position.set(fx, 0.006, fz);
      stage3.add(foot);
    }

    // Right: Pylontech Fidus Plus 16 kWh IP65 Cabinet (matches pylontech-16kwh-fidus.jpg)
    const fidusBody = new THREE.Mesh(
      createBeveledBoxGeometry(0.64, 0.96, 0.28, 0.026, 0.01, 0.01, 4),
      powderWhiteMat
    );
    fidusBody.position.set(0.42, 0.56, 0);
    fidusBody.castShadow = !softwareGl;
    stage3.add(fidusBody);

    // Recessed glossy black upper bezel hood matching Pylontech Fidus silhouette
    const fidusUpperHood = new THREE.Mesh(
      createBeveledBoxGeometry(0.61, 0.29, 0.024, 0.022, 0.004, 0.004, 3),
      blackGlassMat
    );
    fidusUpperHood.position.set(0.42, 0.875, 0.132);
    stage3.add(fidusUpperHood);

    const fidusFaceTex = createPylontechFidusFaceTexture(maxAnisotropy);
    const fidusFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.6, 0.92),
      new THREE.MeshStandardMaterial({
        map: fidusFaceTex,
        emissiveMap: fidusFaceTex,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.16,
        roughness: 0.22,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    fidusFace.position.set(0.42, 0.56, 0.146);
    stage3.add(fidusFace);

    // Top-right/left side recessed carry handles + cyan status LED bar on Fidus cabinet
    for (const hx of [0.101, 0.739]) {
      const handleCutout = new THREE.Mesh(
        createBeveledBoxGeometry(0.016, 0.065, 0.11, 0.006, 0.002, 0.002, 2),
        darkAnodizedMat
      );
      handleCutout.position.set(hx, 0.94, 0.02);
      stage3.add(handleCutout);
    }

    const fidusLedAccent = new THREE.Mesh(
      new THREE.TorusGeometry(0.052, 0.006, 10, 28),
      essCyanLedMat
    );
    fidusLedAccent.position.set(0.42, 0.895, 0.148);
    stage3.add(fidusLedAccent);

    // 4 Dual-wheel caster rollers under Pylontech Fidus Plus (matching real photo)
    for (const [cx, cz] of [
      [0.2, -0.07],
      [0.64, -0.07],
      [0.2, 0.07],
      [0.64, 0.07],
    ]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.046, 20),
        darkAnodizedMat
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(cx, 0.042, cz);
      stage3.add(wheel);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.05, 14),
        slateMat
      );
      hub.rotation.z = Math.PI / 2;
      hub.position.set(cx, 0.042, cz);
      stage3.add(hub);
    }

    const stageGroups = [stage0, stage1, stage2, stage3];
    stageGroups.forEach((grp, idx) => {
      grp.visible = idx === activeStageRef.current % stageGroups.length;
    });

    // Pre-compile WebGL shaders once on GPU to avoid first-interaction frame hitch
    if (!softwareGl) {
      renderer.compile(scene, camera);
    }

    // OrbitControls locked cleanly onto centered turntable origin
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !softwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 4.6;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI * 0.48;

    let userInteracting = false;
    let lastFocusedStage = activeStageRef.current % stageGroups.length;
    let lastResetCount = resetTriggerRef.current;
    let lerpActive = false;

    const initialPreset = STAGE_CAMERA_PRESETS[lastFocusedStage];
    const desiredTarget = new THREE.Vector3().copy(initialPreset.target);
    const desiredCamPos = new THREE.Vector3().copy(initialPreset.cam);

    controls.addEventListener('start', () => {
      userInteracting = true;
      lerpActive = false; // Never fight manual drag/wheel control
    });
    controls.addEventListener('end', () => {
      userInteracting = false;
    });

    camera.position.copy(desiredCamPos);
    controls.target.copy(desiredTarget);
    controls.update();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 200);
      const h = Math.max(entry.contentRect.height, 180);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const rawGl = renderer.getContext();
    const isWebGL2 =
      typeof WebGL2RenderingContext !== 'undefined' &&
      rawGl instanceof WebGL2RenderingContext;

    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let disposed = false;
    let isViewportVisible = true;
    let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;

    const resumeRenderLoop = () => {
      if (disposed || !isViewportVisible || !isTabVisible) return;
      if (!rafId && !timerId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const viewportObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isViewportVisible = entry.isIntersecting;
              if (isViewportVisible) {
                resumeRenderLoop();
              } else {
                if (rafId) {
                  cancelAnimationFrame(rafId);
                  rafId = 0;
                }
                if (timerId) {
                  window.clearTimeout(timerId);
                  timerId = 0;
                }
              }
            },
            { rootMargin: '100px 0px 100px 0px' }
          )
        : null;
    viewportObserver?.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        resumeRenderLoop();
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (timerId) {
          window.clearTimeout(timerId);
          timerId = 0;
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const scheduleNextFrame = () => {
      if (disposed || !isViewportVisible || !isTabVisible) return;
      if (softwareGl && isWebGL2) {
        const gl2 = rawGl as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl2.flush();
          const pollSync = () => {
            if (disposed) {
              gl2.deleteSync(sync);
              return;
            }
            const state = gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
            if (state === gl2.UNSIGNALED) {
              timerId = window.setTimeout(pollSync, 6);
            } else {
              gl2.deleteSync(sync);
              timerId = window.setTimeout(() => {
                if (!disposed) rafId = requestAnimationFrame(renderFrame);
              }, 60);
            }
          };
          timerId = window.setTimeout(pollSync, 6);
          return;
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    const renderFrame = () => {
      rafId = 0;
      if (disposed || !isViewportVisible || !isTabVisible) return;

      const stageIdx = activeStageRef.current % stageGroups.length;
      if (stageIdx !== lastFocusedStage) {
        lastFocusedStage = stageIdx;
        stageGroups.forEach((grp, idx) => {
          grp.visible = idx === stageIdx;
        });
        turntableGroup.rotation.y = 0;
        desiredTarget.copy(STAGE_CAMERA_PRESETS[stageIdx].target);
        desiredCamPos.copy(STAGE_CAMERA_PRESETS[stageIdx].cam);
        lerpActive = true;
      }

      if (resetTriggerRef.current !== lastResetCount) {
        lastResetCount = resetTriggerRef.current;
        turntableGroup.rotation.y = 0;
        desiredTarget.copy(STAGE_CAMERA_PRESETS[stageIdx].target);
        desiredCamPos.copy(STAGE_CAMERA_PRESETS[stageIdx].cam);
        lerpActive = true;
      }

      if (zoomDeltaRef.current !== 0) {
        _zoomVec.subVectors(camera.position, controls.target);
        const currentDist = _zoomVec.length();
        const nextDist = THREE.MathUtils.clamp(
          currentDist + zoomDeltaRef.current,
          controls.minDistance,
          controls.maxDistance
        );
        _zoomVec.setLength(nextDist);
        desiredCamPos.copy(controls.target).add(_zoomVec);
        desiredTarget.copy(controls.target);
        zoomDeltaRef.current = 0;
        lerpActive = true;
      }

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (autoSpinRef.current && !userInteracting) {
        turntableGroup.rotation.y = Math.sin(now * 0.0005) * 0.44;
      }

      if (lerpActive && !userInteracting) {
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          desiredTarget.x,
          5.5,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          desiredTarget.y,
          5.5,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          desiredTarget.z,
          5.5,
          dt
        );

        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          desiredCamPos.x,
          5.5,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          desiredCamPos.y,
          5.5,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          desiredCamPos.z,
          5.5,
          dt
        );

        if (camera.position.distanceTo(desiredCamPos) < 0.025) {
          lerpActive = false;
        }
      }

      essCyanLedMat.emissiveIntensity = 1.15 + 0.35 * Math.sin(now * 0.003);
      lynxHaloMat.emissiveIntensity = 1.15 + 0.35 * Math.cos(now * 0.0025);
      controls.update();
      renderer.render(scene, camera);

      scheduleNextFrame();
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      viewportObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost,
        false
      );
      controls.dispose();
      envTarget.dispose();
      disposeObjectTree(turntableGroup);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentStageName =
    STAGE_MODEL_SUBTITLES[activeStageIndex % STAGE_MODEL_SUBTITLES.length];

  return (
    <div
      className={`relative rounded-xl overflow-hidden border border-sky-400/40 bg-[#061326] select-none ${className}`}
    >
      {/* Isolated WebGL Canvas Container */}
      <div
        ref={containerRef}
        className="w-full h-full min-h-[265px] cursor-grab active:cursor-grabbing"
        aria-label="Interactive high-resolution 3D hardware showcase matching Synsolarise catalog products"
      />

      {/* Minimal Top-Left Hardware Spec Tag (semi-transparent frosted glass) */}
      <div className="absolute top-2.5 left-2.5 z-10 max-w-[74%] pointer-events-none">
        <div className="inline-flex items-center gap-1.5 rounded-md bg-[#061121]/40 backdrop-blur-md border border-white/20 px-2.5 py-1 text-[10px] font-mono text-emerald-200 drop-shadow-sm truncate">
          <span className="font-bold text-white shrink-0">
            0{(activeStageIndex % 4) + 1}
          </span>
          <span className="text-white/50" aria-hidden="true">
            |
          </span>
          <span className="truncate">{currentStageName}</span>
        </div>
      </div>

      {/* Collapsible Top-Right Utility Note */}
      {showHudInfo && (
        <div className="absolute top-11 left-2.5 z-10 w-60 rounded-lg bg-[#061121]/55 backdrop-blur-md border border-emerald-400/35 p-2.5 text-[10px] font-mono text-slate-100 space-y-1 shadow-lg">
          <p className="text-emerald-300 font-bold">HIGH-RES PBR HARDWARE STUDIO</p>
          <p>· Drag 360° to inspect side isolators, louvers &amp; rear heatsinks</p>
          <p>· Scroll or +/- to zoom in on OLED telemetry &amp; breakers</p>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (semi-transparent glass overlay over 3D plinth) */}
      <div className="absolute inset-x-0 bottom-2 z-10 px-2.5 flex flex-col items-center gap-1 pointer-events-none">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          className="pointer-events-auto inline-flex items-center justify-center gap-1.5 px-3 min-h-[28px] rounded-t-md bg-[#061121]/45 hover:bg-[#061121]/65 backdrop-blur-md border border-b-0 border-white/20 text-[10px] font-mono font-medium text-sky-100 hover:text-white transition-colors cursor-pointer drop-shadow-sm"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              Show 3D Controls
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              Hide Controls
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full flex flex-wrap items-center justify-between gap-1.5 rounded-xl bg-[#061121]/40 backdrop-blur-md border border-white/20 p-1.5 shadow-lg">
            <div className="inline-flex flex-wrap items-center gap-1">
              {stageLabels.map((lbl, idx) => {
                const active = idx === activeStageIndex;
                return (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => onSelectStage?.(idx)}
                    className={`px-2.5 min-h-[32px] rounded-lg text-[10px] font-mono font-semibold transition-colors cursor-pointer drop-shadow-sm ${
                      active
                        ? 'bg-emerald-600/85 hover:bg-emerald-500/90 text-white border border-emerald-300/40'
                        : 'bg-[#091E42]/40 text-slate-100 hover:text-white hover:bg-[#091E42]/65 border border-transparent hover:border-white/20'
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  zoomDeltaRef.current = -0.45;
                }}
                title="Zoom in closer"
                aria-label="Zoom in 3D product model"
                className="inline-flex items-center justify-center min-w-[34px] min-h-[32px] rounded-lg bg-[#091E42]/50 hover:bg-[#091E42]/75 backdrop-blur-sm border border-white/20 text-emerald-200 hover:text-white hover:border-emerald-400/60 transition-colors cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  zoomDeltaRef.current = 0.45;
                }}
                title="Zoom out"
                aria-label="Zoom out 3D product model"
                className="inline-flex items-center justify-center min-w-[34px] min-h-[32px] rounded-lg bg-[#091E42]/50 hover:bg-[#091E42]/75 backdrop-blur-sm border border-white/20 text-sky-200 hover:text-white hover:border-sky-400/60 transition-colors cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setAutoSpin((prev) => !prev)}
                title={autoSpin ? 'Pause turntable sway' : 'Resume turntable sway'}
                className="inline-flex items-center justify-center gap-1 px-2.5 min-h-[32px] rounded-lg bg-[#091E42]/50 hover:bg-[#091E42]/75 backdrop-blur-sm border border-white/20 text-[10px] font-mono font-medium text-emerald-200 hover:text-white hover:border-emerald-400/60 transition-colors cursor-pointer"
              >
                {autoSpin ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {autoSpin ? 'Spin' : 'Paused'}
              </button>

              <button
                type="button"
                onClick={() => {
                  resetTriggerRef.current += 1;
                }}
                title="Reset to optimal front angle"
                className="inline-flex items-center justify-center gap-1 px-2.5 min-h-[32px] rounded-lg bg-[#091E42]/50 hover:bg-[#091E42]/75 backdrop-blur-sm border border-white/20 text-[10px] font-mono font-medium text-sky-200 hover:text-white hover:border-sky-400/60 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>

              <button
                type="button"
                onClick={() => setShowHudInfo((prev) => !prev)}
                aria-expanded={showHudInfo}
                aria-label="Toggle 3D inspection guide"
                title="3D inspection guide"
                className="inline-flex items-center justify-center min-w-[34px] min-h-[32px] rounded-lg bg-[#091E42]/50 hover:bg-[#091E42]/75 backdrop-blur-sm border border-white/20 text-white hover:border-emerald-400/60 transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
