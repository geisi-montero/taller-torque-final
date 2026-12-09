(() => {
  'use strict';

  const USUARIO = 'admin';
  const CLAVE = 'taller2026';
  const KEY_ORDENES = 'taller_ordenes';
  const KEY_SESION = 'taller_sesion';

  const LIMITES = {
    usuario: 30,
    cliente: 60,
    descripcion: 200,
    costoMin: 100,
    costoMax: 500000,
  };

  const $ = (id) => document.getElementById(id);

  let ordenes = cargarOrdenes();
  let editandoId = null;
  let eliminandoId = null;
  let temporizadorMensaje = null;

  function cargarOrdenes() {
    try {
      const datos = JSON.parse(localStorage.getItem(KEY_ORDENES));
      return Array.isArray(datos) ? datos : [];
    } catch (e) {
      return [];
    }
  }

  function guardarOrdenes() {
    try {
      localStorage.setItem(KEY_ORDENES, JSON.stringify(ordenes));
    } catch (e) {
    }
  }

  function siguienteId() {
    return ordenes.reduce((max, o) => Math.max(max, o.id), 0) + 1;
  }

  function mostrarLogin() {
    $('app-view').hidden = true;
    $('login-view').hidden = false;
    $('username').focus();
  }

  function mostrarApp() {
    $('login-view').hidden = true;
    $('app-view').hidden = false;
    $('usuario-activo').textContent = 'Sesión: ' + USUARIO;
    render();
  }

  function mostrarErrorLogin(texto) {
    const caja = $('login-error');
    caja.textContent = texto;
    caja.hidden = false;
  }

  $('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const usuario = $('username').value.trim();
    const clave = $('password').value;

    if (!usuario || !clave) {
      mostrarErrorLogin('Ingresa usuario y contraseña.');
      return;
    }
    if (usuario.length > LIMITES.usuario) {
      mostrarErrorLogin('El usuario no puede tener más de ' + LIMITES.usuario + ' caracteres.');
      return;
    }
    if (usuario !== USUARIO || clave !== CLAVE) {
      mostrarErrorLogin('Usuario o contraseña incorrectos.');
      return;
    }

    $('login-error').hidden = true;
    sessionStorage.setItem(KEY_SESION, USUARIO);
    mostrarApp();
  });

  $('logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem(KEY_SESION);
    $('login-form').reset();
    $('login-error').hidden = true;
    salirDeEdicion();
    mostrarLogin();
  });

  const CAMPOS = ['cliente', 'placa', 'telefono', 'descripcion', 'costo', 'estado'];
  const ESTADOS = ['Pendiente', 'En reparación', 'Entregado'];

  function validar(d) {
    const errores = {};

    if (!d.cliente) errores.cliente = 'El cliente es obligatorio.';
    else if (d.cliente.length > LIMITES.cliente)
      errores.cliente = 'El cliente no puede tener más de ' + LIMITES.cliente + ' caracteres.';

    if (!d.placa) errores.placa = 'La placa es obligatoria.';
    else if (!/^[A-Z][0-9]{6}$/.test(d.placa))
      errores.placa = 'La placa debe tener una letra y 6 números (ejemplo: A123456).';

    if (!d.telefono) errores.telefono = 'El teléfono es obligatorio.';
    else if (!/^[0-9]{10}$/.test(d.telefono))
      errores.telefono = 'El teléfono debe tener exactamente 10 dígitos.';

    if (!d.descripcion) errores.descripcion = 'La descripción del problema es obligatoria.';
    else if (d.descripcion.length > LIMITES.descripcion)
      errores.descripcion = 'La descripción no puede tener más de ' + LIMITES.descripcion + ' caracteres.';

    const costoRango = 'El costo debe estar entre RD$ 100 y RD$ 500,000.';
    if (d.costo === '') errores.costo = 'El costo estimado es obligatorio.';
    else if (Number.isNaN(Number(d.costo))) errores.costo = 'El costo debe ser un número.';
    else if (Number(d.costo) < LIMITES.costoMin || Number(d.costo) > LIMITES.costoMax)
      errores.costo = costoRango;

    if (!ESTADOS.includes(d.estado)) errores.estado = 'Selecciona un estado válido.';

    return errores;
  }

  function mostrarErrores(errores) {
    CAMPOS.forEach((campo) => {
      const msg = errores[campo] || '';
      $('error-' + campo).textContent = msg;
      $(campo).classList.toggle('invalid', Boolean(msg));
      $(campo).setAttribute('aria-invalid', msg ? 'true' : 'false');
    });
  }

  function leerFormulario() {
    return {
      cliente: $('cliente').value.trim(),
      placa: $('placa').value.trim().toUpperCase(),
      telefono: $('telefono').value.trim(),
      descripcion: $('descripcion').value.trim(),
      costo: $('costo').value.trim(),
      estado: $('estado').value,
    };
  }

  $('orden-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const datos = leerFormulario();
    const errores = validar(datos);
    mostrarErrores(errores);
    if (Object.keys(errores).length > 0) return;

    const registro = {
      cliente: datos.cliente,
      placa: datos.placa,
      telefono: datos.telefono,
      descripcion: datos.descripcion,
      costo: Number(datos.costo),
      estado: datos.estado,
    };

    if (editandoId === null) {
      const id = siguienteId();
      ordenes.push({ id, ...registro });
      mostrarMensaje('Orden #' + id + ' registrada correctamente.');
    } else {
      const orden = ordenes.find((o) => o.id === editandoId);
      if (orden) Object.assign(orden, registro);
      mostrarMensaje('Orden #' + editandoId + ' actualizada correctamente.');
    }

    guardarOrdenes();
    salirDeEdicion();
    render();
  });

  function limpiarFormulario() {
    $('orden-form').reset();
    mostrarErrores({});
    actualizarContadorDescripcion();
  }

  function entrarEnEdicion(id) {
    const orden = ordenes.find((o) => o.id === id);
    if (!orden) return;
    editandoId = id;
    $('cliente').value = orden.cliente;
    $('placa').value = orden.placa;
    $('telefono').value = orden.telefono;
    $('descripcion').value = orden.descripcion;
    $('costo').value = orden.costo;
    $('estado').value = orden.estado;
    mostrarErrores({});
    actualizarContadorDescripcion();

    $('form-titulo').textContent = 'Editar orden #' + id;
    $('guardar-btn').textContent = 'Guardar cambios';
    $('cancelar-edicion-btn').hidden = false;
    $('orden-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('cliente').focus();
  }

  function salirDeEdicion() {
    editandoId = null;
    limpiarFormulario();
    $('form-titulo').textContent = 'Nueva orden de servicio';
    $('guardar-btn').textContent = 'Registrar orden';
    $('cancelar-edicion-btn').hidden = true;
  }

  $('cancelar-edicion-btn').addEventListener('click', salirDeEdicion);

  function pedirConfirmacion(id) {
    const orden = ordenes.find((o) => o.id === id);
    if (!orden) return;
    eliminandoId = id;
    $('modal-texto').textContent =
      'Se eliminará la orden #' + id + ' de ' + orden.cliente + ' (placa ' + orden.placa + '). Esta acción no se puede deshacer.';
    $('modal-eliminar').hidden = false;
    $('cancelar-eliminar-btn').focus();
  }

  function cerrarModal() {
    $('modal-eliminar').hidden = true;
    eliminandoId = null;
  }

  $('confirmar-eliminar-btn').addEventListener('click', () => {
    if (eliminandoId === null) return;
    const id = eliminandoId;
    ordenes = ordenes.filter((o) => o.id !== id);
    guardarOrdenes();
    if (editandoId === id) salirDeEdicion();
    cerrarModal();
    render();
    mostrarMensaje('Orden #' + id + ' eliminada correctamente.');
  });

  $('cancelar-eliminar-btn').addEventListener('click', cerrarModal);

  $('modal-eliminar').addEventListener('click', (e) => {
    if (e.target === $('modal-eliminar')) cerrarModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('modal-eliminar').hidden) cerrarModal();
  });

  function mostrarMensaje(texto) {
    const caja = $('mensaje');
    caja.textContent = texto;
    caja.hidden = false;
    clearTimeout(temporizadorMensaje);
    temporizadorMensaje = setTimeout(() => { caja.hidden = true; }, 6000);
  }

  function formatearCosto(n) {
    return 'RD$ ' + Number(n).toLocaleString('en-US');
  }

  function claseEstado(estado) {
    if (estado === 'Pendiente') return 'badge-pendiente';
    if (estado === 'En reparación') return 'badge-reparacion';
    return 'badge-entregado';
  }

  function celda(clase, texto) {
    const td = document.createElement('td');
    td.className = clase;
    td.textContent = texto;
    return td;
  }

  function crearFila(o) {
    const tr = document.createElement('tr');
    tr.id = 'fila-' + o.id;

    tr.appendChild(celda('col-numero', '#' + o.id));
    tr.appendChild(celda('col-cliente', o.cliente));
    tr.appendChild(celda('col-placa', o.placa));
    tr.appendChild(celda('col-telefono', o.telefono));
    tr.appendChild(celda('col-problema', o.descripcion));
    tr.appendChild(celda('col-costo', formatearCosto(o.costo)));

    const tdEstado = document.createElement('td');
    tdEstado.className = 'col-estado';
    const badge = document.createElement('span');
    badge.className = 'badge ' + claseEstado(o.estado);
    badge.textContent = o.estado;
    tdEstado.appendChild(badge);
    tr.appendChild(tdEstado);

    const tdAcc = document.createElement('td');
    tdAcc.className = 'col-acciones';

    const btnEditar = document.createElement('button');
    btnEditar.type = 'button';
    btnEditar.id = 'editar-' + o.id;
    btnEditar.className = 'btn btn-secondary btn-sm btn-editar';
    btnEditar.textContent = 'Editar';
    btnEditar.addEventListener('click', () => entrarEnEdicion(o.id));

    const btnEliminar = document.createElement('button');
    btnEliminar.type = 'button';
    btnEliminar.id = 'eliminar-' + o.id;
    btnEliminar.className = 'btn btn-danger btn-sm btn-eliminar';
    btnEliminar.textContent = 'Eliminar';
    btnEliminar.addEventListener('click', () => pedirConfirmacion(o.id));

    tdAcc.append(btnEditar, btnEliminar);
    tr.appendChild(tdAcc);
    return tr;
  }

  function render() {
    const q = $('buscador').value.trim().toLowerCase();
    const lista = ordenes.filter(
      (o) =>
        !q ||
        [o.cliente, o.placa, o.descripcion, o.estado].some((v) => v.toLowerCase().includes(q))
    );

    const cuerpo = $('ordenes-body');
    cuerpo.replaceChildren();
    lista.forEach((o) => cuerpo.appendChild(crearFila(o)));

    $('tabla-wrap').hidden = lista.length === 0;
    $('sin-resultados').hidden = lista.length > 0;
    $('sin-resultados-texto').textContent =
      ordenes.length === 0
        ? 'Todavía no hay órdenes. Registra la primera con el formulario.'
        : 'Ninguna orden coincide con la búsqueda.';

    $('contador').textContent = lista.length + ' de ' + ordenes.length + ' órdenes';
  }

  $('buscador').addEventListener('input', render);

  function actualizarContadorDescripcion() {
    const largo = $('descripcion').value.length;
    const contador = $('contador-descripcion');
    contador.textContent = largo + ' / ' + LIMITES.descripcion;
    contador.style.color = largo > LIMITES.descripcion ? 'var(--red)' : '';
  }

  $('descripcion').addEventListener('input', actualizarContadorDescripcion);

  if (sessionStorage.getItem(KEY_SESION) === USUARIO) {
    mostrarApp();
  } else {
    mostrarLogin();
  }
})();
