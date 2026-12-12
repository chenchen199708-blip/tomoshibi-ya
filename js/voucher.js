/* ==========================================================================
   燈下屋 Tomoshibi-ya | Gold-Foil Japanese Voucher / Receipt PNG Generator
   Renders an authentic dark charcoal + amber gold card via HTML5 Canvas.
   ========================================================================== */

window.TomoshibiVoucher = (function () {
  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const chars = Array.from(String(text || ''));
    let line = '';
    let currentY = y;
    for (let i = 0; i < chars.length; i++) {
      const testLine = line + chars[i];
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line, x, currentY);
        line = chars[i];
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, currentY);
      currentY += lineHeight;
    }
    return currentY;
  }

  function drawFrame(ctx, w, h) {
    // Rich charcoal walnut background
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#18130f');
    bg.addColorStop(0.5, '#120e0b');
    bg.addColorStop(1, '#1c1510');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm lantern glow top-right
    const glow = ctx.createRadialGradient(w * 0.85, h * 0.1, 10, w * 0.85, h * 0.1, 360);
    glow.addColorStop(0, 'rgba(226, 164, 79, 0.22)');
    glow.addColorStop(1, 'rgba(226, 164, 79, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Outer & Inner Gold Foil Borders
    ctx.strokeStyle = 'rgba(226, 164, 79, 0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.strokeStyle = 'rgba(226, 164, 79, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(34, 34, w - 68, h - 68);

    // Vermilion Hanko Seal (燈)
    ctx.fillStyle = '#a82a20';
    ctx.fillRect(w - 116, 56, 56, 56);
    ctx.strokeStyle = '#f5ecdc';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w - 112, 60, 48, 48);
    ctx.fillStyle = '#fbf3e4';
    ctx.font = 'bold 28px "Noto Serif TC", "Noto Serif JP", serif';
    ctx.textAlign = 'center';
    ctx.fillText('燈', w - 88, 94);
    ctx.textAlign = 'left';

    // Brand Title
    ctx.fillStyle = '#e2a44f';
    ctx.font = '600 15px "Noto Sans TC", sans-serif';
    ctx.fillText('TOMOSHIBI-YA  •  TAIPEI DA\'AN', 60, 74);

    ctx.fillStyle = '#f5ecdc';
    ctx.font = 'bold 34px "Noto Serif TC", "Noto Serif JP", serif';
    ctx.fillText('燈下屋 炭火深夜居酒屋', 60, 114);
  }

  function downloadCanvas(canvas, filename) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function downloadOrderPNG(order, lang) {
    const t = window.TomoshibiI18n.get(lang);
    const items = order.items || [];
    const w = 820;
    const h = Math.max(760, 470 + items.length * 58);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    drawFrame(ctx, w, h);

    // Subtitle & Order ID
    ctx.fillStyle = '#f5ca82';
    ctx.font = '600 20px "Noto Serif TC", serif';
    ctx.fillText(t.voucher.orderTitle, 60, 162);

    ctx.fillStyle = '#a99884';
    ctx.font = '16px monospace';
    ctx.fillText(`NO. ${order.id}   |   ${order.createdAt}`, 60, 192);

    // Divider
    ctx.strokeStyle = 'rgba(226, 164, 79, 0.35)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(60, 214);
    ctx.lineTo(w - 60, 214);
    ctx.stroke();
    ctx.setLineDash([]);

    // Mode info
    ctx.fillStyle = '#dfd2be';
    ctx.font = '17px "Noto Sans TC", sans-serif';
    const modeLabel = order.mode === 'dinein'
      ? `${t.cart.dineIn}  •  ${t.cart.tableLabel}: ${order.tableNo || '-'}  •  ${order.guests || 2} ${t.common.guestsUnit}`
      : `${t.cart.takeout}  •  ${t.cart.pickupLabel}: ${order.pickupTime || '-'}  •  ${order.customerName || ''}`;
    ctx.fillText(modeLabel, 60, 248);

    // Items list
    let y = 294;
    items.forEach((it) => {
      ctx.fillStyle = '#f5ecdc';
      ctx.font = '600 18px "Noto Serif TC", serif';
      const title = `${it.name[lang] || it.name['zh-TW']}  × ${it.qty}`;
      ctx.fillText(title, 60, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#f5ca82';
      ctx.font = '600 18px "Noto Serif TC", serif';
      ctx.fillText(`NT$ ${(it.price * it.qty).toLocaleString()}`, w - 60, y);
      ctx.textAlign = 'left';

      if (it.optionsSummary) {
        ctx.fillStyle = '#9a8a78';
        ctx.font = '14px "Noto Sans TC", sans-serif';
        ctx.fillText(it.optionsSummary, 60, y + 22);
        y += 54;
      } else {
        y += 38;
      }
    });

    // Totals Divider
    y += 8;
    ctx.strokeStyle = 'rgba(226, 164, 79, 0.35)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(w - 60, y);
    ctx.stroke();
    ctx.setLineDash([]);

    y += 34;
    ctx.fillStyle = '#b6a692';
    ctx.font = '16px "Noto Sans TC", sans-serif';
    ctx.fillText(t.cart.subtotal, 60, y);
    ctx.textAlign = 'right';
    ctx.fillText(`NT$ ${order.subtotal.toLocaleString()}`, w - 60, y);
    ctx.textAlign = 'left';

    y += 28;
    ctx.fillText(order.mode === 'dinein' ? t.cart.serviceFee : t.cart.serviceFree, 60, y);
    ctx.textAlign = 'right';
    ctx.fillText(`NT$ ${order.serviceFee.toLocaleString()}`, w - 60, y);
    ctx.textAlign = 'left';

    y += 42;
    ctx.fillStyle = '#f5ca82';
    ctx.font = 'bold 26px "Noto Serif TC", serif';
    ctx.fillText(t.cart.total, 60, y);
    ctx.textAlign = 'right';
    ctx.fillText(`NT$ ${order.total.toLocaleString()}`, w - 60, y);
    ctx.textAlign = 'left';

    if (order.splitCount && order.splitCount > 1) {
      y += 34;
      ctx.fillStyle = '#dfd2be';
      ctx.font = '17px "Noto Sans TC", sans-serif';
      const perPerson = Math.ceil(order.total / order.splitCount);
      ctx.fillText(`${t.cart.splitPerPerson} (${order.splitCount} ${t.common.guestsUnit})`, 60, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#e2a44f';
      ctx.fillText(`≈ NT$ ${perPerson.toLocaleString()}`, w - 60, y);
      ctx.textAlign = 'left';
    }

    // Footer note & alcohol warning
    ctx.fillStyle = '#827363';
    ctx.font = '13px "Noto Sans TC", sans-serif';
    ctx.fillText('台北市大安區仁愛路四段巷弄 18 號  •  17:30 – 01:00 (L.O. 00:15)', 60, h - 78);
    ctx.fillStyle = '#b99b7a';
    ctx.fillText(t.legal.short, 60, h - 54);

    downloadCanvas(canvas, `Tomoshibi-Order-${order.id}.png`);
  }

  function downloadReservationPNG(res, lang) {
    const t = window.TomoshibiI18n.get(lang);
    const w = 820;
    const h = 640;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    drawFrame(ctx, w, h);

    ctx.fillStyle = '#f5ca82';
    ctx.font = '600 22px "Noto Serif TC", serif';
    ctx.fillText(t.voucher.resTitle, 60, 166);

    ctx.fillStyle = '#a99884';
    ctx.font = '17px monospace';
    ctx.fillText(`CONFIRMATION NO.  ${res.id}`, 60, 198);

    ctx.strokeStyle = 'rgba(226, 164, 79, 0.35)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(60, 224);
    ctx.lineTo(w - 60, 224);
    ctx.stroke();
    ctx.setLineDash([]);

    const rows = [
      [t.res.guestName, `${res.name} (${res.phone})`],
      [t.res.dateLabel, `${res.date}   ${res.time}`],
      [t.res.partySize, `${res.guests} ${t.common.guestsUnit}`],
      [t.res.seatZone, res.zoneName[lang] || res.zoneName['zh-TW']],
      [t.res.notes, res.notes || '-']
    ];

    let y = 272;
    rows.forEach(([label, val]) => {
      ctx.fillStyle = '#e2a44f';
      ctx.font = '500 17px "Noto Sans TC", sans-serif';
      ctx.fillText(label, 60, y);

      ctx.fillStyle = '#f5ecdc';
      ctx.font = '600 19px "Noto Serif TC", serif';
      y = wrapText(ctx, val, 230, y, w - 290, 28) + 16;
    });

    // Polite reminder
    ctx.strokeStyle = 'rgba(226, 164, 79, 0.25)';
    ctx.beginPath();
    ctx.moveTo(60, h - 124);
    ctx.lineTo(w - 60, h - 124);
    ctx.stroke();

    ctx.fillStyle = '#a99884';
    ctx.font = '14px "Noto Sans TC", sans-serif';
    ctx.fillText('台北市大安區仁愛路四段巷弄 18 號  •  TEL: 02-2778-5210', 60, h - 86);
    ctx.fillStyle = '#b99b7a';
    ctx.fillText(t.legal.short, 60, h - 58);

    downloadCanvas(canvas, `Tomoshibi-Reservation-${res.id}.png`);
  }

  return {
    downloadOrderPNG,
    downloadReservationPNG
  };
})();
