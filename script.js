/**
 * prototipo-tienda-b/script.js — Variante B (A/B)
 * Igual que la tienda base + barra inferior de carrito y copy alternativo.
 */

(function () {
  'use strict';

  /** Catálogo estático embebido (imágenes locales en ./assets/) */
  var PRODUCTOS = [
    { id: 'p1', nombre: 'Libreta A5', precio: 6.5, img: './assets/prod-p1.svg' },
    { id: 'p2', nombre: 'Taza cerámica', precio: 12.0, img: './assets/prod-p2.svg' },
    { id: 'p3', nombre: 'Bolígrafo azul', precio: 2.2, img: './assets/prod-p3.svg' },
    { id: 'p4', nombre: 'Mochila urbana', precio: 45.9, img: './assets/prod-p4.svg' },
    { id: 'p5', nombre: 'Auriculares cable', precio: 19.0, img: './assets/prod-p5.svg' }
  ];

  /** Carrito: { idProducto, cantidad } */
  var carrito = [];

  var elListaProductos = document.getElementById('lista-productos');
  var elItemsCarrito = document.getElementById('items-carrito');
  var elCarritoVacio = document.getElementById('carrito-vacio');
  var elTotal = document.getElementById('total-precio');
  var elForm = document.getElementById('form-checkout');
  var elFormError = document.getElementById('form-error');
  var elConfirmTexto = document.getElementById('confirm-texto');
  var elStickyCart = document.getElementById('ab-sticky-cart');
  var elStickyCount = document.getElementById('ab-sticky-count');
  var elStickyTotal = document.getElementById('ab-sticky-total');
  var elStickyBtn = document.getElementById('btn-sticky-carrito');

  /**
   * Cambia la vista visible por nombre interno
   * @param {string} nombre - catalogo | carrito | checkout | confirmacion
   */
  function mostrarVista(nombre) {
    var map = {
      catalogo: 'view-catalogo',
      carrito: 'view-carrito',
      checkout: 'view-checkout',
      confirmacion: 'view-confirmacion'
    };
    var id = map[nombre];
    if (!id) return;

    var views = document.querySelectorAll('.view');
    for (var i = 0; i < views.length; i++) {
      var v = views[i];
      var isActive = v.id === id;
      v.classList.toggle('active', isActive);
      if (v.hasAttribute('hidden')) {
        v.hidden = !isActive;
      }
    }

    // Sincronizar estados “hidden” para accesibilidad básica
    document.getElementById('view-catalogo').hidden = nombre !== 'catalogo';
    document.getElementById('view-carrito').hidden = nombre !== 'carrito';
    document.getElementById('view-checkout').hidden = nombre !== 'checkout';
    document.getElementById('view-confirmacion').hidden = nombre !== 'confirmacion';
  }

  function buscarProducto(id) {
    for (var i = 0; i < PRODUCTOS.length; i++) {
      if (PRODUCTOS[i].id === id) return PRODUCTOS[i];
    }
    return null;
  }

  function lineaCarrito(idProducto) {
    for (var i = 0; i < carrito.length; i++) {
      if (carrito[i].idProducto === idProducto) return carrito[i];
    }
    return null;
  }

  function agregarAlCarrito(idProducto) {
    var linea = lineaCarrito(idProducto);
    if (linea) {
      linea.cantidad += 1;
    } else {
      carrito.push({ idProducto: idProducto, cantidad: 1 });
    }
    renderCarrito();
  }

  function eliminarLinea(idProducto) {
    var nuevo = [];
    for (var i = 0; i < carrito.length; i++) {
      if (carrito[i].idProducto !== idProducto) nuevo.push(carrito[i]);
    }
    carrito = nuevo;
    renderCarrito();
  }

  function calcularTotal() {
    var total = 0;
    for (var i = 0; i < carrito.length; i++) {
      var p = buscarProducto(carrito[i].idProducto);
      if (p) total += p.precio * carrito[i].cantidad;
    }
    return total;
  }

  function formatEuros(n) {
    return n.toFixed(2).replace('.', ',') + ' €';
  }

  /** Pinta la lista de productos en el DOM */
  function renderCatalogo() {
    elListaProductos.innerHTML = '';
    for (var i = 0; i < PRODUCTOS.length; i++) {
      var p = PRODUCTOS[i];
      var li = document.createElement('li');
      li.className = 'card-producto';
      li.innerHTML =
        '<figure class="card-thumb">' +
        '<img src="' +
        p.img +
        '" width="120" height="120" alt="' +
        escapeAttr(p.nombre) +
        '" loading="lazy">' +
        '</figure>' +
        '<h3>' +
        escapeHtml(p.nombre) +
        '</h3>' +
        '<span class="precio">' +
        formatEuros(p.precio) +
        '</span>' +
        '<button type="button" class="btn-add" data-add="' +
        p.id +
        '">Añadir</button>';
      elListaProductos.appendChild(li);
    }
  }

  function escapeHtml(text) {
    var d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
  }

  function escapeAttr(s) {
    return String(s).replace(/"/g, '&quot;');
  }

  /** Actualiza lista del carrito y total */
  function renderCarrito() {
    elItemsCarrito.innerHTML = '';
    var total = calcularTotal();

    if (carrito.length === 0) {
      elCarritoVacio.hidden = false;
    } else {
      elCarritoVacio.hidden = true;
    }

    for (var i = 0; i < carrito.length; i++) {
      var linea = carrito[i];
      var p = buscarProducto(linea.idProducto);
      if (!p) continue;
      var li = document.createElement('li');
      li.className = 'item-carrito';
      li.innerHTML =
        '<img class="item-carrito__thumb" src="' +
        p.img +
        '" width="48" height="48" alt="' +
        escapeAttr(p.nombre) +
        '">' +
        '<span class="item-carrito__name">' +
        escapeHtml(p.nombre) +
        ' × ' +
        linea.cantidad +
        '</span>' +
        '<span class="item-carrito__price">' +
        formatEuros(p.precio * linea.cantidad) +
        '</span>' +
        '<button type="button" class="remove" data-remove="' +
        p.id +
        '">Quitar</button>';
      elItemsCarrito.appendChild(li);
    }

    elTotal.textContent = formatEuros(total);
    actualizarBarraSticky(total);
  }

  /** Suma unidades en carrito (variante B) */
  function cantidadItemsCarrito() {
    var n = 0;
    for (var i = 0; i < carrito.length; i++) {
      n += carrito[i].cantidad;
    }
    return n;
  }

  function actualizarBarraSticky(total) {
    if (!elStickyCart || !elStickyCount || !elStickyTotal) return;
    var n = cantidadItemsCarrito();
    if (n === 0) {
      elStickyCart.hidden = true;
      return;
    }
    elStickyCart.hidden = false;
    elStickyCount.textContent = String(n);
    elStickyTotal.textContent = formatEuros(total);
  }

  /** Delegación de clics en catálogo */
  elListaProductos.addEventListener('click', function (e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute('data-add')) {
      agregarAlCarrito(t.getAttribute('data-add'));
    }
  });

  /** Quitar ítem del carrito */
  elItemsCarrito.addEventListener('click', function (e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute('data-remove')) {
      eliminarLinea(t.getAttribute('data-remove'));
    }
  });

  /** Navegación superior y footer */
  document.querySelector('.nav-main').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-view]');
    if (!btn) return;
    var v = btn.getAttribute('data-view');
    if (v === 'carrito') mostrarVista('carrito');
    if (v === 'checkout') {
      if (carrito.length === 0) {
        alert('El carrito está vacío. Añada productos desde el catálogo.');
        return;
      }
      mostrarVista('checkout');
    }
    if (v === 'catalogo') mostrarVista('catalogo');
  });

  document.getElementById('btn-footer-carrito').addEventListener('click', function () {
    mostrarVista('carrito');
  });

  if (elStickyBtn) {
    elStickyBtn.addEventListener('click', function () {
      mostrarVista('carrito');
    });
  }

  /** Desde carrito ghost a checkout */
  document.querySelector('[data-go-checkout]').addEventListener('click', function () {
    if (carrito.length === 0) {
      alert('No hay artículos en el carrito.');
      return;
    }
    mostrarVista('checkout');
  });

  document.querySelector('[data-back-carrito]').addEventListener('click', function () {
    mostrarVista('carrito');
  });

  /** Envío del formulario = “finalizar compra” */
  elForm.addEventListener('submit', function (e) {
    e.preventDefault();
    elFormError.hidden = true;
    elFormError.textContent = '';

    var nombre = elForm.elements.nombre.value.trim();
    var email = elForm.elements.email.value.trim();
    var direccion = elForm.elements.direccion.value.trim();

    if (!nombre || nombre.length < 3) {
      elFormError.textContent = 'Indique un nombre de al menos 3 caracteres.';
      elFormError.hidden = false;
      return;
    }
    if (!email || email.indexOf('@') === -1) {
      elFormError.textContent = 'Email no válido.';
      elFormError.hidden = false;
      return;
    }
    if (!direccion) {
      elFormError.textContent = 'La dirección es obligatoria.';
      elFormError.hidden = false;
      return;
    }

    var total = calcularTotal();
    elConfirmTexto.textContent =
      'Pedido para ' +
      nombre +
      ' por un total de ' +
      formatEuros(total) +
      '. Recibirá confirmación en ' +
      email +
      '.';

    carrito = [];
    renderCarrito();
    elForm.reset();
    mostrarVista('confirmacion');
  });

  document.querySelector('[data-reset]').addEventListener('click', function () {
    mostrarVista('catalogo');
  });

  // Inicio
  renderCatalogo();
  renderCarrito();
  mostrarVista('catalogo');
})();
