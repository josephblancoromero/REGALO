(() => {
  'use strict';
  const lienzo = document.getElementById('magia');
  const ctx = lienzo.getContext('2d');
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const vueltas = 2 * Math.PI;
  const azar = (min, max) => min + Math.random() * (max - min);
  const lista = (n, crear) => Array.from({length: Math.min(n, 64)}, (_, i) => crear(i));
  const activos = [];
  let ancho, alto, cuadro = 0;

  // Los brillos se pintan una vez y se reutilizan incluso en la explosión final.
  function miniatura(pintar) {
    const imagen = document.createElement('canvas');
    imagen.width = imagen.height = 96;
    const pincel = imagen.getContext('2d');
    pincel.translate(48, 48);
    pintar(pincel);
    return imagen;
  }

  const colores = ['#ffb530', '#ff5476', '#ffefad'];
  const luces = colores.map(color => miniatura(p => {
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 48);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(.12, '#fff9e7');
    g.addColorStop(.22, color);
    g.addColorStop(.46, color + '61');
    g.addColorStop(1, color + '00');
    p.fillStyle = g;
    p.fillRect(-48, -48, 96, 96);
  }));
  const estrella = miniatura(p => {
    p.fillStyle = '#fff7cc';
    p.shadowColor = '#ffb53d';
    p.shadowBlur = 12;
    p.fill(new Path2D('M0-41 Q3-4 30 0 Q3 4 0 41 Q-3 4-30 0 Q-3-4 0-41'));
  });
  const corazones = ['#b50a3a', '#e33743'].map(color => miniatura(p => {
    const g = p.createLinearGradient(-8, -32, 12, 36);
    g.addColorStop(0, '#ff9b8c');
    g.addColorStop(.33, '#ff4d59');
    g.addColorStop(1, color);
    p.fillStyle = g;
    p.strokeStyle = '#ffdfae';
    p.lineWidth = 2;
    const perfil = new Path2D('M0 35 C-66-8-24-54 0-23 C24-54 66-8 0 35Z');
    p.fill(perfil);
    p.stroke(perfil);
    p.fillStyle = '#fff6d9';
    p.fill(new Path2D('M-30-11 Q-30-27-16-26 Q-25-22-30-11'));
  }));

  function punto(imagen, x, y, d, opacidad) {
    ctx.globalAlpha = Math.min(1, Math.max(0, opacidad));
    ctx.drawImage(imagen, x - d / 2, y - d / 2, d, d);
  }

  function ajustar() {
    ancho = lienzo.clientWidth || innerWidth;
    alto = lienzo.clientHeight || innerHeight;
    const escala = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(2100000 / (ancho * alto)));
    lienzo.width = Math.round(ancho * escala);
    lienzo.height = Math.round(alto * escala);
    ctx.setTransform(lienzo.width / ancho, 0, 0, lienzo.height / alto, 0, 0);
    ctx.lineCap = 'round';
  }

  function limpiar() {
    cancelAnimationFrame(cuadro);
    cuadro = activos.length = 0;
    ctx.clearRect(0, 0, ancho, alto);
  }

  function dibujar(ahora) {
    ctx.clearRect(0, 0, ancho, alto);
    for (let i = activos.length - 1; i >= 0; i--) {
      const efecto = activos[i];
      const t = (ahora - efecto.inicio) / 1000;
      if (t >= efecto.duracion) activos.splice(i, 1);
      else if (t >= 0) efecto.pintar(t);
    }
    cuadro = activos.length ? requestAnimationFrame(dibujar) : 0;
  }

  function animar(duracion, pintar) {
    if (reducir.matches || document.hidden) return;
    if (activos.length >= 9) activos.shift();
    activos.push({inicio: performance.now(), duracion, pintar});
    if (!cuadro) {
      ajustar();
      cuadro = requestAnimationFrame(dibujar);
    }
  }

  function oro(x, y, cantidad = 24) {
    const chispas = lista(cantidad, i => {
      const a = vueltas * (i + Math.random()) / cantidad;
      const velocidad = azar(65, 175);
      return {dx: Math.cos(a) * velocidad, dy: Math.sin(a) * velocidad - 48,
        vida: azar(.55, 1.15), tam: azar(7, 21), luz: i % 3 ? luces[0] : estrella};
    });
    animar(1.2, t => {
      for (const c of chispas) {
        const u = t / c.vida;
        if (u >= 1) continue;
        const avance = 1 - (1 - u) ** 2;
        punto(c.luz, x + c.dx * avance, y + c.dy * avance + 100 * t * t,
          c.tam * (1 - u * .5), (1 - u * u) * (.8 + .2 * Math.sin(22 * t + c.dx)));
      }
    });
  }

  function besos(x, y, cantidad = 9) {
    oro(x, y, cantidad * 2);
    const besitos = lista(cantidad, i => ({
      demora: azar(0, .24), vida: azar(1.05, 1.58), alto: azar(110, 230),
      lado: 220 * ((i + Math.random()) / cantidad - .5), tam: azar(18, 39),
      imagen: corazones[i % 2], fase: azar(0, vueltas)
    }));
    animar(1.85, t => {
      for (const b of besitos) {
        const u = (t - b.demora) / b.vida;
        if (u < 0 || u >= 1) continue;
        const giro = Math.sin(b.fase + u * 6);
        ctx.save();
        ctx.translate(x + b.lado * (1 - (1 - u) ** 3) + 14 * giro * u, y - b.alto * u * (1.6 - .6 * u));
        ctx.rotate(giro * .38);
        punto(b.imagen, 0, 0, b.tam * Math.min(1, u * 7), 4 * (1 - u));
        ctx.restore();
      }
    });
  }

  function cohete(inicio, px, py, radio, color, corazon = false) {
    const brasas = lista(64, i => {
      const a = vueltas * i / 64;
      const r = corazon ? azar(.97, 1.03) : (i % 3 ? azar(.83, 1.06) : azar(.16, .76));
      // La curva paramétrica conserva la silueta al expandirse.
      const dx = corazon ? Math.sin(a) ** 3 : Math.sin(a);
      const dy = corazon
        ? (-13 * Math.cos(a) + 5 * Math.cos(2*a) + 2 * Math.cos(3*a) + Math.cos(4*a) - 2.4) / 16
        : Math.cos(a);
      return {dx: r * dx, dy: r * dy, vida: azar(1.15, 1.59), fase: azar(0, vueltas),
        tono: i % 5 ? color : 2, tam: azar(.8, 1.25)};
    });
    return tiempo => {
      const t = tiempo - inicio - .68;
      if (t < -.68 || t > 1.6) return;
      const x = px * ancho, y = py * alto;
      const R = Math.min(ancho * (px === .5 ? 1.46 : 1.1), alto) * radio;
      const tam = Math.max(9, Math.min(16, R / 6));
      if (t < 0) {
        for (let i = 0; i < 22; i++) {
          const u = -t / .68 + i * .013;
          if (u > 1) break;
          const dx = R * u * (px < .5 ? -.46 : .46) + Math.sin(i * 24) * i * .14;
          punto(luces[0], x + dx, y + alto * (.49 - py) * u ** 1.6,
            i ? tam * .65 : tam * 1.7, 1 - i / 22);
        }
        return;
      }
      if (t < .36) punto(luces[color], x, y, R * (1 + t * 2), .75 * (1 - t / .36) ** 2);
      const avance = R * (1 - Math.exp(-3.6 * t));
      const cola = R * (1 - Math.exp(-3.6 * Math.max(0, t - (corazon ? .08 : .20))));
      const caida = R * .21 * t * t;
      for (const b of brasas) {
        if (t >= b.vida) continue;
        const u = t / b.vida;
        const brillo = (1 - u ** 2) * (.79 + .21 * Math.sin(t * 22 + b.fase));
        const X = x + b.dx * avance, Y = y + b.dy * avance + caida;
        ctx.globalAlpha = brillo * (corazon ? .34 : .7);
        ctx.strokeStyle = colores[b.tono];
        ctx.lineWidth = 1.26 * b.tam;
        ctx.beginPath();
        ctx.moveTo(x + b.dx * cola, y + b.dy * cola + caida - R * .055 * t);
        ctx.lineTo(X, Y);
        ctx.stroke();
        if (!corazon && b.fase < 3.5) {
          punto(luces[b.tono], x + b.dx * cola, y + b.dy * cola + caida - R * .055 * t,
            tam * .86, brillo * .55);
        }
        punto(luces[b.tono], X, Y, tam * b.tam, brillo);
        if (b.fase < .88) punto(estrella, X, Y, tam * 1.55, brillo ** 3);
      }
    };
  }

  function final() {
    limpiar();
    const secuencia = [
      cohete(0, .20, .19, .16, 0),
      cohete(.47, .80, .21, .15, 1),
      cohete(1.38, .5, .135, .105, 1, true),
      cohete(2.20, .14, .34, .12, 0),
      cohete(2.56, .85, .33, .13, 0),
      cohete(3.42, .73, .16, .14, 1, true),
      cohete(3.88, .27, .16, .14, 1, true),
      cohete(4.96, .16, .24, .145, 0),
      cohete(5.12, .84, .24, .145, 0),
      cohete(5.7, .5, .16, .142, 1, true)
    ];
    animar(8, t => { for (const pintar of secuencia) pintar(t); });
  }

  window.addEventListener('resize', () => { if (cuadro) ajustar(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) limpiar(); });
  reducir.addEventListener('change', limpiar);
  window.magia = {besos, oro, final, limpiar};
})();
