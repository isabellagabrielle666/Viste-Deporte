// Configuración del contacto: código de país y número, sin el signo +.
const numeroWhatsApp = '51943998442';
let carrito = {};
let indice = 0;
let temporizador = null;
let conectado = false;
const soles = n => `S/ ${n.toFixed(2)}`;

$(function () {
    // Los productos y las imágenes se leen directamente del HTML.
    const diapositivas = $('.diapositiva');
    const productos = $('.producto').map(function () {
        return {
            id: $(this).data('id'),
            nombre: $(this).find('h3').text().trim(),
            grupo: $(this).data('grupo-producto'),
            tipo: $(this).data('tipo'),
            uso: $(this).data('uso'),
            precio: Number($(this).data('precio')),
            tarjeta: $(this)
        };
    }).get();

    // Carrusel automático y navegación manual.
    function mostrarDiapositiva(n) {
        indice = (n + diapositivas.length) % diapositivas.length;
        diapositivas.stop(true, true).hide().prop('hidden', true);
        const actual = diapositivas.eq(indice);
        actual.prop('hidden', false).fadeIn(450);
        $('#titulo').text(actual.data('titulo'));
        $('#puntos button').removeClass('activo').attr('aria-pressed', 'false')
            .eq(indice).addClass('activo').attr('aria-pressed', 'true');
    }

    function iniciarCarrusel() {
        clearInterval(temporizador);
        temporizador = setInterval(() => mostrarDiapositiva(indice + 1), 5000);
        $('#pausa').text('Pausar carrusel');
    }

    // Filtros del catálogo sin reconstruir las tarjetas HTML.
    function mostrarProductos() {
        const grupo = $('#grupo').val();
        const tipo = $('#tipo').val();
        const uso = $('#uso').val();
        const buscar = $('#buscar').val().toLowerCase().trim();
        let cantidad = 0;
        productos.forEach(p => {
            const visible = (grupo === 'Todos' || p.grupo === grupo) &&
                (tipo === 'Todos' || p.tipo === tipo) &&
                (uso === 'Todos' || p.uso === uso) &&
                p.nombre.toLowerCase().includes(buscar);
            p.tarjeta.toggle(visible);
            if (visible) cantidad++;
        });
        $('#resultados').text(cantidad ? `${cantidad} prendas encontradas` : 'No se encontraron prendas.');
    }

    function avisar(texto) {
        $('#notificacion').stop(true, true).text(texto).fadeIn(200).delay(1800).fadeOut(300);
    }

    // Actualización de cantidades y total del carrito.
    function actualizarCarrito() {
        let total = 0;
        let cantidad = 0;
        $('#lista-carrito').empty();
        productos.forEach(p => {
            const n = carrito[p.id] || 0;
            if (n) {
                total += n * p.precio;
                cantidad += n;
                const fila = $('<div>').addClass('fila-carrito');
                fila.append($('<span>').text(`${p.nombre} × ${n} — ${soles(p.precio * n)}`));
                fila.append($('<button>').attr({'data-quitar': p.id, 'aria-label': 'Quitar una unidad'}).text('−'));
                $('#lista-carrito').append(fila);
            }
        });
        $('#cantidad').text(cantidad);
        $('#total').text('Total: ' + soles(total));
        if (!cantidad) $('#lista-carrito').text('Tu carrito está vacío.');
    }

    function abrirWhatsApp(mensaje) {
        if (!/^\d{8,15}$/.test(numeroWhatsApp)) {
            avisar('Configura el número de WhatsApp en script.js.');
            return;
        }
        window.open('https://wa.me/' + numeroWhatsApp + '?text=' + encodeURIComponent(mensaje), '_blank', 'noopener,noreferrer');
    }

    // Eventos de navegación y animaciones con jQuery.
    diapositivas.each(function (i) {
        $('#puntos').append($('<button>').attr({'data-indice': i, 'aria-label': `Imagen ${i + 1}`}));
    });
    mostrarDiapositiva(0);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) iniciarCarrusel();
    else $('#pausa').text('Reproducir carrusel');
    mostrarProductos();
    actualizarCarrito();

    $('#anterior').on('click', () => mostrarDiapositiva(indice - 1));
    $('#siguiente').on('click', () => mostrarDiapositiva(indice + 1));
    $('#puntos').on('click', 'button', function () {
        mostrarDiapositiva(Number($(this).data('indice')));
    });
    $('#pausa').on('click', function () {
        if (temporizador) {
            clearInterval(temporizador);
            temporizador = null;
            $(this).text('Reproducir carrusel');
        } else iniciarCarrusel();
    });
    $('#grupo,#tipo,#uso').on('change', mostrarProductos);
    $('#buscar').on('input', mostrarProductos);
    $('[data-grupo]').on('click', function () {
        $('#grupo').val($(this).data('grupo'));
        $('#tipo,#uso').val('Todos');
        $('#buscar').val('');
        mostrarProductos();
    });
    $('#menu').on('click', function () {
        $('#navegacion').slideToggle(200);
        $(this).attr('aria-expanded', $(this).attr('aria-expanded') !== 'true');
    });
    $('nav a').on('click', function () {
        if (window.innerWidth <= 700) {
            $('#navegacion').slideUp();
            $('#menu').attr('aria-expanded', 'false');
        }
    });
    $(window).on('resize', () => {
        if (window.innerWidth > 700) $('#navegacion').css('display', '');
    });
    $('#productos').on('click', '[data-agregar]', function () {
        const id = $(this).data('agregar');
        carrito[id] = (carrito[id] || 0) + 1;
        actualizarCarrito();
        avisar('Prenda agregada al carrito');
    });
    $('#lista-carrito').on('click', '[data-quitar]', function () {
        const id = $(this).data('quitar');
        if (carrito[id] > 0) carrito[id]--;
        actualizarCarrito();
    });
    $('#ver-carrito').on('click', () => document.getElementById('modal-carrito').showModal());
    $('.cerrar').on('click', function () {
        this.closest('dialog').close();
    });

    // Inicio de sesión demostrativo para el examen.
    $('#sesion').on('click', function () {
        if (conectado) {
            conectado = false;
            $(this).text('Iniciar sesión');
            avisar('Sesión cerrada');
        } else document.getElementById('modal-sesion').showModal();
    });
    $('#form-sesion').on('submit', function (e) {
        e.preventDefault();
        if ($('#usuario').val() === 'admin' && $('#clave').val() === '123456') {
            conectado = true;
            $('#sesion').text('Cerrar sesión');
            $('#error').text('');
            this.reset();
            document.getElementById('modal-sesion').close();
            avisar('Bienvenido, administrador');
        } else $('#error').text('Usuario o clave incorrectos.');
    });
    $('#whatsapp').on('click', function (e) {
        e.preventDefault();
        abrirWhatsApp('Hola, quisiera información de Viste Deporte.');
    });
    $('#pedido').on('click', function () {
        const lista = productos.filter(p => carrito[p.id] > 0);
        if (!lista.length) {
            avisar('Agrega prendas antes de solicitar un pedido.');
            return;
        }
        const detalle = lista.map(p => p.nombre + ' x ' + carrito[p.id]).join(', ');
        const total = lista.reduce((s, p) => s + p.precio * carrito[p.id], 0);
        abrirWhatsApp('Hola, quisiera solicitar: ' + detalle + '. Total: ' + soles(total));
    });
});
