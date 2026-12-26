/**
 * Draw crisp white vector marketplace icons onto a 256×256 CanvasRenderingContext2D.
 * Zero external font/CDN dependencies — renders instantly on frame 1.
 */
export function drawMarketplaceIcon(ctx, name) {
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (name) {
    case 'shopping-cart': {
      ctx.beginPath();
      ctx.moveTo(46, 66);
      ctx.lineTo(74, 66);
      ctx.lineTo(96, 158);
      ctx.lineTo(192, 158);
      ctx.lineTo(210, 92);
      ctx.lineTo(80, 92);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(106, 192, 14, 0, Math.PI * 2);
      ctx.arc(182, 192, 14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'device-mobile': {
      ctx.beginPath();
      ctx.roundRect(78, 42, 100, 172, 20);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(114, 64);
      ctx.lineTo(142, 64);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 186, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'mail': {
      ctx.beginPath();
      ctx.roundRect(44, 66, 168, 124, 18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(50, 74);
      ctx.lineTo(128, 136);
      ctx.lineTo(206, 74);
      ctx.stroke();
      break;
    }

    case 'truck-delivery': {
      ctx.beginPath();
      ctx.roundRect(40, 74, 112, 92, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(152, 98);
      ctx.lineTo(190, 98);
      ctx.lineTo(216, 132);
      ctx.lineTo(216, 166);
      ctx.lineTo(152, 166);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#0fa36b';
      ctx.beginPath();
      ctx.arc(84, 174, 20, 0, Math.PI * 2);
      ctx.arc(182, 174, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(84, 174, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(182, 174, 16, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'credit-card': {
      ctx.beginPath();
      ctx.roundRect(42, 68, 172, 120, 18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(44, 112);
      ctx.lineTo(212, 112);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(76, 152);
      ctx.lineTo(116, 152);
      ctx.moveTo(140, 152);
      ctx.lineTo(164, 152);
      ctx.stroke();
      break;
    }

    case 'package': {
      ctx.beginPath();
      ctx.moveTo(128, 44);
      ctx.lineTo(206, 86);
      ctx.lineTo(206, 170);
      ctx.lineTo(128, 212);
      ctx.lineTo(50, 170);
      ctx.lineTo(50, 86);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(50, 86);
      ctx.lineTo(128, 128);
      ctx.lineTo(206, 86);
      ctx.moveTo(128, 128);
      ctx.lineTo(128, 212);
      ctx.moveTo(89, 65);
      ctx.lineTo(167, 107);
      ctx.stroke();
      break;
    }

    case 'tag': {
      ctx.beginPath();
      ctx.moveTo(60, 56);
      ctx.lineTo(126, 56);
      ctx.lineTo(202, 132);
      ctx.lineTo(132, 202);
      ctx.lineTo(56, 126);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(98, 98, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'device-laptop': {
      ctx.beginPath();
      ctx.roundRect(56, 66, 144, 96, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(36, 184);
      ctx.lineTo(220, 184);
      ctx.stroke();
      break;
    }

    default:
      break;
  }
}
