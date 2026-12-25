(() => {
  'use strict';
  const buscar = selector => document.querySelector(selector);
  const capa = buscar('.nieve');
  const copos = buscar('#copos');
  const sonido = buscar('#melodia');
  const musica = buscar('#musica');
  const aviso = buscar('.aviso');
  const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const raiz = document.documentElement;
  const magia = window.magia;
  const todos = selector => Array.from(document.querySelectorAll(selector));
  const centro = elemento => {
    const {left,top,width,height} = elemento.getBoundingClientRect();
    return [left + width / 2, top + height / 2];
  };
  const animar = (nodo, pasos, tiempo) => {
    if (!menosMovimiento.matches) nodo.animate(pasos, {duration: tiempo,easing: 'ease-out'});
  };

  // Los tamaños y las velocidades distintos simulan la profundidad de la nieve.
  function nevar(activa) {
    raiz.classList.toggle('sin-nieve', !activa);
    copos.setAttribute('aria-pressed', String(activa));
    copos.title = activa ? 'Pausar la nieve' : 'Activar la nieve';
    capa.replaceChildren();
    if (!activa) return;
    const total = Math.min(62, Math.floor(innerWidth / 24) + 16);
    const fragmento = document.createDocumentFragment();
    for (let i = 0; i < total; i++) {
      const copo = document.createElement('i');
      const plano = Math.random();
      const tam = (1.6 + plano ** 2 * 3.6) + 'px';
      const tiempo = 19 - 9 * plano + Math.random() * 5;
      copo.style.width = copo.style.height = tam;
      copo.style.left = Math.random() * 100 + '%';
      copo.style.setProperty('--duracion', tiempo + 's');
      copo.style.setProperty('--retraso', -Math.random() * tiempo + 's');
      copo.style.setProperty('--luz', .3 + plano * .52);
      copo.style.setProperty('--viento', Math.random() * 86 - 43 + 'px');
      fragmento.append(copo);
    }
    capa.append(fragmento);
  }
  copos.hidden = false;
  nevar(!menosMovimiento.matches);
  copos.addEventListener('click', () => nevar(!capa.childElementCount));
  menosMovimiento.addEventListener('change', e => nevar(!e.matches));

  function actualizarMusica() {
    musica.setAttribute('aria-pressed', String(!sonido.paused));
    musica.title = sonido.paused ? 'Activar la música' : 'Pausar la música';
  }
  sonido.addEventListener('playing', actualizarMusica);
  sonido.addEventListener('pause', actualizarMusica);
  musica.hidden = false;
  musica.addEventListener('click', async () => {
    if (!sonido.paused) {
      sonido.pause();
      return;
    }
    try {
      await sonido.play();
    } catch (e) {
      if (e.name === 'AbortError') return;
      aviso.textContent = 'Abre la postal en Chrome para escuchar la música.';
      setTimeout(() => { aviso.textContent = ''; }, 4500);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sonido.pause();
  });

  // Cada sorpresa puede volver a abrirse. No se guarda nada fuera de la postal.
  const cajas = todos('.caja');
  const vistos = new Set();
  const frasco = buscar('.frasco');
  const correo = buscar('#correo');
  const carta = buscar('#carta');
  const cielo = buscar('.constelacion');
  const repetir = buscar('#repetir');
  const ositos = buscar('.ositos');
  const pendientes = new Set();
  const despues = (tiempo, accion) => {
    const id = setTimeout(() => { pendientes.delete(id); accion(); }, tiempo);
    pendientes.add(id);
  };
  let desenvolviendo = false;
  let anterior = '';
  function completar(regalo) {
    vistos.add(regalo);
    const todosAbiertos = vistos.size === cajas.length;
    cajas.forEach(caja => {
      const abierto = vistos.has(caja.hash);
      caja.classList.toggle('visto', abierto);
      if (abierto) caja.setAttribute('aria-label', {
        '#besos':'Volver a los besitos', '#vales':'Volver al vale de Roblox', '#cielo':'Volver a nuestro cielo'
      }[caja.hash]);
    });
    buscar('#pista').textContent = [
      'Toca un regalo para abrirlo', 'Te quedan dos regalitos', 'Queda un regalo por abrir', 'Aún tengo algo para ti'
    ][vistos.size];
    buscar('.pie-arbol .volver').hidden = todosAbiertos;
    buscar('.despedida').hidden = !todosAbiertos;
    todos('.siguiente').forEach(enlace => {
      enlace.href = todosAbiertos ? '#final' : '#regalo';
      enlace.textContent = todosAbiertos ? 'Una última sorpresa' : 'Volver al árbol';
    });
  }

  cajas.forEach(caja => caja.addEventListener('click', event => {
    if (menosMovimiento.matches) return;
    event.preventDefault();
    if (desenvolviendo) return;
    desenvolviendo = true;
    caja.classList.add('abriendo');
    const [x,y] = centro(caja);
    despues(130, () => magia.oro(x,y-25,46));
    despues(425, () => { location.hash = caja.hash; });
  }));

  // Las luces se alinean con los adornos de cada ilustración.
  const pan = matchMedia('(min-aspect-ratio:59/100)');
  function iluminar() {
    const puntos = pan.matches
      ? [[50,25],[48.4,34],[51.1,33],[53,39],[46.8,42],[48.7,48],[54.8,45],[44.4,50],
         [50.8,53],[53.8,54],[56.4,51],[42,58],[46.2,61],[51.8,61],[58.5,62],[40.3,68],
         [45,70.5],[53,70.2],[58,69.2],[60.9,70.3]]
      : [[50,24],[46,32],[55,31.5],[59,37],[37,39],[47,44],[63,44],[29,44],
         [36,48],[56,49],[66,48],[79,50],[21,54],[32,58],[43,61],[58,57],[71,59],
         [84,61.4],[16,63],[25,71],[43,68],[58,72],[70,71],[87,67]];
    buscar('.luces').replaceChildren(...puntos.map(([x,y]) => {
      const luz = document.createElement('i');
      luz.style.cssText = 'left:'+x+'%;top:'+y+'%;animation-delay:-'+Math.random()*3.5+'s';
      return luz;
    }));
  }
  iluminar();
  pan.addEventListener('change', iluminar);
  for (const seccion of todos('.sorpresa')) {
    const polvo = document.createElement('div');
    polvo.className = 'polvo';
    polvo.ariaHidden = 'true';
    for (let n=0; n<52; n++) {
      const luz = document.createElement('i');
      const r = 1+Math.random()*2;
      luz.style.cssText = 'width:'+r+'px;height:'+r+'px;top:'+Math.random()*100+'%;left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*5+'s';
      polvo.append(luz);
    }
    seccion.before(polvo);
  }

  // Besos. La etiqueta del frasco lleva la cuenta.
  const mensajes = [
    buscar('#dedica').textContent,
    'Otro en la puntita de la nariz, solo para verte sonreír.',
    'Este va en tu mejilla. Bueno, en las dos, para que no se pongan celosas.',
    'Uno en la mano, y me la quedo un ratito entre las mías.',
    'Uno de esos que empiezan con una sonrisa y terminan en un abrazo.',
    'Este te lo doy despacito, que no tengo ninguna prisa cuando estoy contigo.',
    'Uno por cada vez que miro el celular y sonrío porque eres tú.',
    '¿Otro más? Menos mal que este frasquito nunca se acaba, mi vidita.'
  ];
  let besos = 0;
  function darBeso() {
    const nota = buscar('#dedica');
    nota.textContent = mensajes[besos % mensajes.length];
    buscar('#cuenta').textContent = ++besos < 100 ? besos : '∞';
    const [x,y] = centro(frasco);
    magia.besos(x,y-frasco.offsetHeight*.28);
    animar(buscar('.contenido-frasco'),[{rotate:'0deg'},{rotate:'-7deg',scale:1.07},{rotate:'6deg'},{rotate:'0deg',scale:1}],420);
    animar(nota,[{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'none'}],340);
  }
  frasco.addEventListener('click',darBeso);
  buscar('#besito').hidden = false;
  buscar('#besito').addEventListener('click',darBeso);

  // Tocar o deslizar por los luceros, en cualquier orden, dibuja un corazón.
  const puntos = [[150,69],[78,33],[29,95],[76,178],[150,238],[224,178],[271,95],[222,33]];
  const curvas = [[117,20],[21,39],[29,136],[108,208],[192,208],[271,136],[279,39],[183,20]];
  const encendidas = new Set();
  const mensaje = buscar('#mensaje-cielo');
  const estrellas = puntos.map(([x,y],i) => {
    const boton = document.createElement('button');
    boton.className = 'lucero';
    boton.style.cssText = 'left:'+x/3+'%;top:'+y/2.66+'%';
    boton.setAttribute('aria-label','Estrella '+(i+1));
    boton.setAttribute('aria-pressed','false');
    boton.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1L25.4 13.2L39 14.7L28.8 23.8L31.6 37L20 30L8.4 37L11.2 23.8L1 14.7L14.6 13.2Z" stroke="#fff0b0" stroke-linejoin="round" stroke-width="1.3" fill="currentColor"/><path fill="#ffa326" opacity=".45" d="M20 1V21L25.4 13.2ZM39 14.7L20 21L28.8 23.8ZM31.6 37L20 21V30ZM8.4 37L20 21L11.2 23.8ZM1 14.7L20 21L14.6 13.2Z"/></svg>';
    boton.firstElementChild.style.animationDelay = (-i*.37)+'s';
    boton.addEventListener('click', () => encender(i));
    cielo.append(boton);
    return boton;
  });
  function encender(i) {
    if (encendidas.has(i)) return;
    encendidas.add(i);
    const estrella = estrellas[i];
    estrella.setAttribute('aria-pressed','true');
    magia.oro(...centro(estrella),14);
    for (const j of [(i+7)%8,i]) {
      const k = (j+1)%8;
      if (!encendidas.has(j) || !encendidas.has(k)) continue;
      const arco = document.createElementNS('http://www.w3.org/2000/svg','path');
      arco.setAttribute('d','M'+puntos[j]+' Q'+curvas[j]+' '+puntos[k]);
      arco.setAttribute('pathLength','1');
      buscar('#lineas').append(arco);
    }
    const quedan = puntos.length-encendidas.size;
    if (quedan) {
      mensaje.textContent = quedan===1 ? '¡Solo falta una!' : 'Te quedan '+quedan+' estrellas.';
      return;
    }
    cielo.classList.add('completa');
    buscar('#ayuda-cielo').textContent = 'Mira lo que hicimos juntos, amor.';
    mensaje.textContent = 'Entre tantas estrellas, qué suerte la mía haberte encontrado a ti.';
    completar('#cielo');
    despues(220, () => magia.besos(...centro(cielo),12));
  }
  let trazo;
  function recorrer(e) {
    if (trazo !== e.pointerId) return;
    const rect = cielo.getBoundingClientRect();
    puntos.forEach(([x,y],i) => {
      const distancia = Math.hypot(e.clientX-rect.x-x*rect.width/300, e.clientY-rect.y-y*rect.height/266);
      if (distancia < Math.max(26,rect.width*.10)) encender(i);
    });
  }
  cielo.addEventListener('pointerdown',e => {
    trazo = e.pointerId;
    e.target.setPointerCapture(e.pointerId);
    recorrer(e);
  });
  cielo.addEventListener('pointermove',recorrer);
  cielo.addEventListener('lostpointercapture', () => { trazo = null; });

  ositos.hidden = false;
  ositos.addEventListener('click', () => {
    const [x,y] = centro(ositos);
    magia.besos(x,y-ositos.offsetHeight*.25,12);
  });
  buscar('#inicio').addEventListener('click',e => {
    if (e.target.id==='inicio') magia.oro(e.clientX,e.clientY,13);
  });
  repetir.hidden = menosMovimiento.matches;
  repetir.addEventListener('click', () => magia.final());
  menosMovimiento.addEventListener('change', () => { repetir.hidden = menosMovimiento.matches; });
  buscar('#final').addEventListener('click',e => {
    if (e.target.id==='final') magia.besos(e.clientX,e.clientY,8);
  });

  function cambiarVista() {
    pendientes.forEach(clearTimeout);
    pendientes.clear();
    desenvolviendo = false;
    cajas.forEach(caja => caja.classList.remove('abriendo'));
    magia.limpiar();
    correo.hidden = true;
    carta.classList.remove('enviando','legible');
    const vista = buscar('.vista:target');
    const id = vista?.id || 'inicio';
    raiz.classList.toggle('en-final', id === 'final');
    capa.hidden = !['inicio','regalo','final'].includes(id);
    if (vista) {
      vista.scrollTop = 0;
      vista.querySelector('h2').focus({preventScroll: true});
    } else {
      buscar('.abrir').focus({preventScroll: true});
    }
    if (id === 'carta' && anterior === 'inicio' && !menosMovimiento.matches) {
      correo.hidden = false;
      carta.classList.add('enviando');
      despues(460, () => magia.oro(innerWidth/2,innerHeight*.51,32));
      despues(1630, () => { correo.hidden = true; });
      despues(1550, () => { carta.classList.add('legible'); });
    }
    if (id === 'besos') {
      completar('#besos');
      despues(menosMovimiento.matches ? 0 : 390,darBeso);
    }
    if (id === 'vales') {
      completar('#vales');
      despues(540, () => {
        const foto = buscar('.vale .vineta');
        const [x,y] = centro(foto);
        magia.oro(x, y - foto.offsetHeight * .36, 19);
      });
    }
    if (id === 'final') magia.final();
    anterior = id;
  }
  if (location.hash) cambiarVista(); else anterior = 'inicio';
  window.addEventListener('hashchange', cambiarVista);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') buscar('.vista:target .cerrar')?.click();
  });
})();
