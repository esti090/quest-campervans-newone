// ======================================
// ELEMENTOS DEL DOM
// ======================================

const btnExplorar = document.getElementById("btnExplorar");
const btnFiltrar = document.getElementById("btnFiltrar");
const btnCalcular = document.getElementById("btnCalcular");

const filtroPersonas = document.getElementById("filtroPersonas");
const filtroPrecio = document.getElementById("filtroPrecio");

const campersContainer = document.getElementById("campersContainer");
const carritoContainer = document.getElementById("carritoContainer");

const inputDias = document.getElementById("dias");
const precioFinal = document.getElementById("precioFinal");

const formularioReserva = document.getElementById("formReserva");
const extras = document.querySelectorAll(".extra");


// ======================================
// VARIABLES PRINCIPALES
// ======================================

// Aquí se guardarán las campers obtenidas del JSON.
let campers = [];

// Recuperamos la camper seleccionada previamente.
// Si no existe ninguna, el valor será null.
let camperSeleccionada =
    JSON.parse(localStorage.getItem("camperSeleccionada")) || null;


// ======================================
// CARGAR CAMPERS DESDE JSON
// ======================================

async function cargarCampers() {
    try {
        const respuesta = await fetch("./data/campers.json");

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar las campers");
        }

        campers = await respuesta.json();

        mostrarCampers(campers);
        mostrarCarrito();

    } catch (error) {
        campersContainer.innerHTML = `
            <p class="mensaje-error">
                No se pudieron cargar las campers. Inténtalo de nuevo más tarde.
            </p>
        `;
    }
}


// ======================================
// MOSTRAR CAMPERS EN LA WEB
// ======================================

function mostrarCampers(listaCampers) {
    campersContainer.innerHTML = "";

    if (listaCampers.length === 0) {
        campersContainer.innerHTML = `
            <p class="mensaje-vacio">
                No encontramos campers con esos filtros.
            </p>
        `;

        return;
    }

    listaCampers.forEach((camper) => {
        const tarjeta = document.createElement("article");

        tarjeta.classList.add("card");

        tarjeta.innerHTML = `
            <img
                src="${camper.imagen}"
                alt="${camper.nombre}"
                class="card__imagen"
            >

            <div class="card__contenido">
                <h3>${camper.nombre}</h3>

                <p>
                    <i class="fa-solid fa-user-group"></i>
                    Hasta ${camper.personas} personas
                </p>

                <p>
                    <strong>${camper.precioDia} €</strong> / día
                </p>

                <p>
                    Extras incluidos:
                    ${camper.extras.join(", ")}
                </p>

                <button
                    class="btn-seleccionar"
                    data-id="${camper.id}"
                >
                    Añadir a mi reserva
                </button>
            </div>
        `;

        campersContainer.appendChild(tarjeta);
    });

    activarBotonesSeleccionar();
}


// ======================================
// ACTIVAR BOTONES DE LAS TARJETAS
// ======================================

function activarBotonesSeleccionar() {
    const botonesSeleccionar =
        document.querySelectorAll(".btn-seleccionar");

    botonesSeleccionar.forEach((boton) => {
        boton.addEventListener("click", () => {
            const camperId = Number(boton.dataset.id);

            seleccionarCamper(camperId);
        });
    });
}


// ======================================
// SELECCIONAR CAMPER
// ======================================

function seleccionarCamper(camperId) {
    const camperEncontrada = campers.find(
        (camper) => camper.id === camperId
    );

    if (!camperEncontrada) {
        return;
    }

    camperSeleccionada = camperEncontrada;

    localStorage.setItem(
        "camperSeleccionada",
        JSON.stringify(camperSeleccionada)
    );

    mostrarCarrito();
    reiniciarCalculo();

    Swal.fire({
        title: "Camper seleccionada",
        text: `${camperSeleccionada.nombre} se ha añadido a tu reserva.`,
        icon: "success",
        confirmButtonText: "Continuar"
    });
}


// ======================================
// MOSTRAR CARRITO / RESERVA
// ======================================

function mostrarCarrito() {
    carritoContainer.innerHTML = "";

    if (!camperSeleccionada) {
        carritoContainer.innerHTML = `
            <p>
                Todavía no has añadido ninguna camper.
            </p>
        `;

        return;
    }

    carritoContainer.innerHTML = `
        <article class="reserva-card">
            <img
                src="${camperSeleccionada.imagen}"
                alt="${camperSeleccionada.nombre}"
                class="reserva-card__imagen"
            >

            <div class="reserva-card__contenido">
                <h3>${camperSeleccionada.nombre}</h3>

                <p>
                    Capacidad:
                    ${camperSeleccionada.personas} personas
                </p>

                <p>
                    Precio:
                    ${camperSeleccionada.precioDia} € / día
                </p>

                <button id="btnEliminarCamper" class="btn-eliminar">
                    Eliminar selección
                </button>
            </div>
        </article>
    `;

    const btnEliminarCamper =
        document.getElementById("btnEliminarCamper");

    btnEliminarCamper.addEventListener("click", eliminarCamper);
}


// ======================================
// ELIMINAR CAMPER SELECCIONADA
// ======================================

function eliminarCamper() {
    camperSeleccionada = null;

    localStorage.removeItem("camperSeleccionada");

    mostrarCarrito();
    reiniciarCalculo();

    Swal.fire({
        title: "Selección eliminada",
        text: "La camper se ha eliminado de tu reserva.",
        icon: "info",
        confirmButtonText: "Aceptar"
    });
}


// ======================================
// FILTRAR CAMPERS
// ======================================

function filtrarCampers() {
    const personasSeleccionadas =
        Number(filtroPersonas.value);

    const precioSeleccionado =
        Number(filtroPrecio.value);

    const campersFiltradas = campers.filter((camper) => {
        const cumplePersonas =
            personasSeleccionadas === 0 ||
            camper.personas >= personasSeleccionadas;

        const cumplePrecio =
            precioSeleccionado === 0 ||
            camper.precioDia <= precioSeleccionado;

        return cumplePersonas && cumplePrecio;
    });

    mostrarCampers(campersFiltradas);
}


// ======================================
// CALCULAR PRECIO DE LOS EXTRAS
// ======================================

function calcularPrecioExtras() {
    let totalExtras = 0;

    extras.forEach((extra) => {
        if (extra.checked) {
            totalExtras += Number(extra.value);
        }
    });

    return totalExtras;
}


// ======================================
// CALCULAR PRECIO FINAL
// ======================================

function calcularPrecioFinal() {
    if (!camperSeleccionada) {
        Swal.fire({
            title: "Selecciona una camper",
            text: "Primero debes añadir una camper a tu reserva.",
            icon: "warning",
            confirmButtonText: "Ver campers"
        });

        return;
    }

    const dias = Number(inputDias.value);

    if (dias < 1) {
        Swal.fire({
            title: "Número de días incorrecto",
            text: "Introduce al menos un día de alquiler.",
            icon: "error",
            confirmButtonText: "Corregir"
        });

        return;
    }

    const precioAlquiler =
        camperSeleccionada.precioDia * dias;

    const precioExtras = calcularPrecioExtras();

    const total = precioAlquiler + precioExtras;

    precioFinal.textContent = `Total: ${total.toFixed(2)} €`;

    guardarResumenReserva(dias, precioExtras, total);
}


// ======================================
// GUARDAR RESUMEN EN LOCALSTORAGE
// ======================================

function guardarResumenReserva(dias, precioExtras, total) {
    const resumenReserva = {
        camper: camperSeleccionada,
        dias: dias,
        precioExtras: precioExtras,
        total: total
    };

    localStorage.setItem(
        "resumenReserva",
        JSON.stringify(resumenReserva)
    );
}


// ======================================
// REINICIAR CÁLCULO
// ======================================

function reiniciarCalculo() {
    inputDias.value = 1;
    precioFinal.textContent = "Total: 0 €";

    extras.forEach((extra) => {
        extra.checked = false;
    });

    localStorage.removeItem("resumenReserva");
}


// ======================================
// VALIDAR FORMULARIO DE RESERVA
// ======================================

function validarFormulario(evento) {
    evento.preventDefault();

    const inputNombre =
        formularioReserva.querySelector('input[type="text"]');

    const inputEmail =
        formularioReserva.querySelector('input[type="email"]');

    const inputTelefono =
        formularioReserva.querySelector('input[type="tel"]');

    const nombre = inputNombre.value.trim();
    const email = inputEmail.value.trim();
    const telefono = inputTelefono.value.trim();

    const resumenReserva =
        JSON.parse(localStorage.getItem("resumenReserva"));

    if (!camperSeleccionada) {
        Swal.fire({
            title: "Falta la camper",
            text: "Selecciona una camper antes de confirmar.",
            icon: "warning",
            confirmButtonText: "Aceptar"
        });

        return;
    }

    if (!resumenReserva) {
        Swal.fire({
            title: "Calcula el precio",
            text: "Debes calcular el precio antes de confirmar la reserva.",
            icon: "warning",
            confirmButtonText: "Aceptar"
        });

        return;
    }

    if (nombre === "" || email === "" || telefono === "") {
        Swal.fire({
            title: "Campos incompletos",
            text: "Completa todos tus datos personales.",
            icon: "error",
            confirmButtonText: "Corregir"
        });

        return;
    }

    confirmarReserva(nombre, email, telefono, resumenReserva);
}


// ======================================
// CONFIRMAR RESERVA
// ======================================

function confirmarReserva(
    nombre,
    email,
    telefono,
    resumenReserva
) {
    const reservaFinal = {
        cliente: {
            nombre: nombre,
            email: email,
            telefono: telefono
        },
        camper: resumenReserva.camper,
        dias: resumenReserva.dias,
        precioExtras: resumenReserva.precioExtras,
        total: resumenReserva.total,
        fechaReserva: new Date().toLocaleDateString("es-ES")
    };

    localStorage.setItem(
        "ultimaReserva",
        JSON.stringify(reservaFinal)
    );

    Swal.fire({
        title: "¡Reserva simulada!",
        html: `
            <p>
                Gracias, <strong>${nombre}</strong>.
            </p>

            <p>
                Has seleccionado
                <strong>${resumenReserva.camper.nombre}</strong>
                durante
                <strong>${resumenReserva.dias} días</strong>.
            </p>

            <p>
                Total:
                <strong>${resumenReserva.total.toFixed(2)} €</strong>
            </p>

            <p class="aviso-simulacion">
                Esta es una simulación y no se realizará ningún cobro real.
            </p>
        `,
        icon: "success",
        confirmButtonText: "Finalizar"
    }).then(() => {
        limpiarAplicacion();
    });
}


// ======================================
// LIMPIAR APLICACIÓN TRAS RESERVAR
// ======================================

function limpiarAplicacion() {
    camperSeleccionada = null;

    formularioReserva.reset();

    localStorage.removeItem("camperSeleccionada");
    localStorage.removeItem("resumenReserva");

    mostrarCarrito();
    reiniciarCalculo();
}


// ======================================
// DESPLAZAMIENTO HACIA EL CATÁLOGO
// ======================================

function irAlCatalogo() {
    const catalogo = document.getElementById("catalogo");

    catalogo.scrollIntoView({
        behavior: "smooth"
    });
}


// ======================================
// EVENTOS
// ======================================

btnExplorar.addEventListener("click", irAlCatalogo);

btnFiltrar.addEventListener("click", filtrarCampers);

btnCalcular.addEventListener("click", calcularPrecioFinal);

formularioReserva.addEventListener(
    "submit",
    validarFormulario
);


// ======================================
// INICIAR APLICACIÓN
// ======================================

cargarCampers();