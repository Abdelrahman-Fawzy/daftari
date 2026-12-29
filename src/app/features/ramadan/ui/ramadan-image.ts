import { arNum } from '../../../core/utils/number.utils';
import { RamadanStats } from '../domain/ramadan-progress';

/**
 * Draws the "رمضاني" summary picture (1080×1350) on a canvas. Old: rmImage
 * Browser-only (canvas + fonts), so it lives in ui/.
 */
export async function drawRamadanImage(year: number | 'T', S: RamadanStats): Promise<HTMLCanvasElement> {
  const W = 1080, H = 1350, c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  try {
    await document.fonts.load('700 80px "Readex Pro"', 'رمضان');
    await document.fonts.load('500 30px "IBM Plex Sans Arabic"', 'صيام');
  } catch { /* draw with fallback fonts */ }

  // Background and the faint star pattern.
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0b3d2c');
  g.addColorStop(1, '#04170f');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(226,182,92,.08)';
  x.lineWidth = 2;
  for (let i = 0; i < 14; i++) for (let j = 0; j < 17; j++) {
    x.save(); x.translate(i * 84 + 42, j * 84 + 42); x.strokeRect(-16, -16, 32, 32); x.rotate(Math.PI / 4); x.strokeRect(-16, -16, 32, 32); x.restore();
  }

  // Lanterns and the crescent.
  const lantern = (cx: number, len: number, s: number) => {
    x.strokeStyle = '#c3922f'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, len); x.stroke();
    x.save(); x.translate(cx, len); x.scale(s, s);
    x.fillStyle = '#e2b65c'; x.beginPath(); x.moveTo(-14, 8); x.lineTo(14, 8); x.lineTo(20, 40); x.lineTo(0, 70); x.lineTo(-20, 40); x.closePath(); x.fill();
    x.fillStyle = '#fff3c4'; x.globalAlpha = 0.85; x.beginPath(); x.ellipse(0, 40, 8, 14, 0, 0, 7); x.fill(); x.globalAlpha = 1;
    x.fillStyle = '#c3922f'; x.fillRect(-8, 0, 16, 9); x.restore();
  };
  lantern(120, 90, 1.3);
  lantern(220, 160, 1);
  lantern(W - 140, 120, 1.2);
  x.fillStyle = '#e2b65c'; x.beginPath(); x.arc(W - 260, 110, 46, 0, 7); x.fill();
  x.fillStyle = '#08301f'; x.beginPath(); x.arc(W - 240, 96, 42, 0, 7); x.fill();

  // Title.
  x.direction = 'rtl';
  x.textAlign = 'center';
  x.fillStyle = '#e2b65c'; x.font = '700 96px "Readex Pro"'; x.fillText('رمضاني', W / 2, 330);
  x.fillStyle = '#eef6f2'; x.font = '500 38px "IBM Plex Sans Arabic"'; x.fillText(year === 'T' ? 'تجربة' : 'رمضان ' + arNum(year) + ' هـ', W / 2, 395);

  // Eight tiles, two per row.
  const khatmas = S.kh ? ' · ' + (S.kh === 1 ? 'ختمة' : arNum(S.kh) + ' ختمات') : '';
  const tenText = S.ten === 1 ? 'ليلة' : S.ten === 2 ? 'ليلتين' : arNum(S.ten) + (S.ten <= 10 ? ' ليالي' : ' ليلة');
  const habitText = S.hbBest === 2 ? 'يومين' : arNum(S.hbBest) + (S.hbBest >= 3 && S.hbBest <= 10 ? ' أيام' : ' يوم');
  const tiles: Array<[string, string]> = [
    ['أيام الصيام', arNum(S.fast) + ' / ' + arNum(S.len)],
    ['صفحات القرآن', arNum(S.pg) + khatmas],
    ['ليالي القيام', arNum(S.qn)],
    ['آيات القيام', arNum(S.qa)],
    ['العشر الأواخر', tenText],
    ['الصدقة', arNum(S.sd) + ' جنيه'],
    ['فطّرت', arNum(S.tf) + ' صائم'],
    [S.hb ? 'من غير ' + S.hb : 'عمرة', S.hb ? habitText : S.um ? '✓ اعتمرت' : '—'],
  ];
  tiles.forEach(([label, value], i) => {
    const col = i % 2, row = Math.floor(i / 2), bx = col ? 90 : W / 2 + 15, by = 460 + row * 190, bw = W / 2 - 105, bh = 165;
    x.fillStyle = 'rgba(255,255,255,.06)'; x.strokeStyle = 'rgba(226,182,92,.35)'; x.lineWidth = 2;
    x.beginPath(); x.roundRect(bx, by, bw, bh, 24); x.fill(); x.stroke();
    x.fillStyle = '#b6c8bf'; x.font = '500 30px "IBM Plex Sans Arabic"'; x.fillText(label, bx + bw / 2, by + 55);
    x.fillStyle = '#fff'; x.font = '700 52px "Readex Pro"'; x.fillText(value, bx + bw / 2, by + 125);
  });

  x.fillStyle = '#e2b65c'; x.font = '500 34px "IBM Plex Sans Arabic"'; x.fillText('تقبّل الله منا ومنكم', W / 2, 1250);
  x.fillStyle = 'rgba(238,246,242,.55)'; x.font = '500 24px "IBM Plex Sans Arabic"'; x.fillText('دفتري اليومي', W / 2, 1300);
  return c;
}

/** Share the picture on phones, download it elsewhere. Old: rmimg handler */
export async function shareOrDownload(canvas: HTMLCanvasElement, name: string): Promise<void> {
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/png'));
  if (!blob) throw new Error('no image');
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer:coarse)').matches) {
    await navigator.share({ files: [file], title: 'رمضاني' });
  } else {
    const u = URL.createObjectURL(blob), l = document.createElement('a');
    l.href = u;
    l.download = name;
    document.body.append(l);
    l.click();
    l.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
}
