
import "./style.css";

const filas = 8;
const columnas = 10;

type PosicionAsiento = { fila: number; columna: number };

function crearSala(filasSala: number, columnasSala: number): number[][] {
  const sala: number[][] = [];

  for (let fila = 0; fila < filasSala; fila += 1) {
    const filaAsientos: number[] = [];

    for (let columna = 0; columna < columnasSala; columna += 1) {
      filaAsientos.push(0);
    }

    sala.push(filaAsientos);
  }

  return sala;
}

const salaCine: number[][] = crearSala(filas, columnas);

function cambiarEstadoAsiento(sala: number[][], fila: number, columna: number): string {
  const indiceFila = fila - 1;
  const indiceColumna = columna - 1;

  if (indiceFila < 0 || indiceFila >= sala.length || indiceColumna < 0 || indiceColumna >= sala[indiceFila].length) {
    return "Error: asiento fuera de rango. Usa fila 1-8 y columna 1-10.";
  }

  sala[indiceFila][indiceColumna] = sala[indiceFila][indiceColumna] === 0 ? 1 : 0;
  const estado = sala[indiceFila][indiceColumna] === 1 ? "ocupado" : "libre";
  return `Asiento F${fila}-C${columna} ahora esta ${estado}.`;
}

function validarReservaAsiento(sala: number[][], fila: number, columna: number): string | null {
  const indiceFila = fila - 1;
  const indiceColumna = columna - 1;

  if (indiceFila < 0 || indiceFila >= sala.length || indiceColumna < 0 || indiceColumna >= sala[indiceFila].length) {
    return "Error: asiento fuera de rango. Usa fila 1-8 y columna 1-10.";
  }

  if (sala[indiceFila][indiceColumna] === 1) {
    return `Error: el asiento F${fila}-C${columna} ya esta ocupado.`;
  }

  return null;
}

function reservarAsiento(sala: number[][], fila: number, columna: number): string {
  const error = validarReservaAsiento(sala, fila, columna);

  if (error) {
    return error;
  }

  sala[fila - 1][columna - 1] = 1;
  return `Reserva exitosa: asiento F${fila}-C${columna} marcado como ocupado.`;
}

function contarAsientos(sala: number[][]): { ocupados: number; disponibles: number } {
  let ocupados = 0;

  for (let fila = 0; fila < sala.length; fila += 1) {
    for (let columna = 0; columna < sala[fila].length; columna += 1) {
      if (sala[fila][columna] === 1) {
        ocupados += 1;
      }
    }
  }

  const totalAsientos = sala.length * sala[0].length;
  const disponibles = totalAsientos - ocupados;
  return { ocupados, disponibles };
}

function buscarDosAsientosContiguos(sala: number[][]): PosicionAsiento[] | null {
  for (let fila = 0; fila < sala.length; fila += 1) {
    for (let columna = 0; columna < sala[fila].length - 1; columna += 1) {
      if (sala[fila][columna] === 0 && sala[fila][columna + 1] === 0) {
        const primerPar: PosicionAsiento[] = [
          { fila: fila + 1, columna: columna + 1 },
          { fila: fila + 1, columna: columna + 2 },
        ];
        return primerPar;
      }
    }
  }

  return null;
}

function mostrarEstadoSalaConsola(sala: number[][]): void {
  let encabezado = "   ";
  for (let columna = 1; columna <= columnas; columna += 1) {
    encabezado += `${String(columna).padStart(2, " ")} `;
  }

  console.log(encabezado);

  for (let fila = 0; fila < sala.length; fila += 1) {
    let estadoFila = `${String(fila + 1).padStart(2, " ")} `;
    for (let columna = 0; columna < sala[fila].length; columna += 1) {
      estadoFila += ` ${sala[fila][columna] === 1 ? "X" : "L"} `;
    }
    console.log(estadoFila);
  }
}

if (typeof document === "undefined") {
  mostrarEstadoSalaConsola(salaCine);
} else {
  const seatGrid = document.querySelector<HTMLDivElement>("#seat-grid");
  const ocupadosCount = document.querySelector<HTMLParagraphElement>("#ocupados-count");
  const disponiblesCount = document.querySelector<HTMLParagraphElement>("#disponibles-count");
  const mensaje = document.querySelector<HTMLParagraphElement>("#mensaje");
  const formReserva = document.querySelector<HTMLFormElement>("#form-reserva");
  const inputFila = document.querySelector<HTMLInputElement>("#input-fila");
  const inputColumna = document.querySelector<HTMLInputElement>("#input-columna");
  const btnPareja = document.querySelector<HTMLButtonElement>("#btn-pareja");

  function actualizarResumenUI(): void {
    if (!ocupadosCount || !disponiblesCount) {
      return;
    }

    const resumen = contarAsientos(salaCine);
    ocupadosCount.textContent = String(resumen.ocupados);
    disponiblesCount.textContent = String(resumen.disponibles);
  }

  function actualizarMensaje(texto: string, esError = false): void {
    if (!mensaje) {
      return;
    }

    mensaje.textContent = texto;
    mensaje.className = esError
      ? "mt-4 rounded-xl bg-rose-100 px-3 py-2 text-sm font-semibold text-rose-700"
      : "mt-4 rounded-xl bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-700";
  }

  function renderizarSala(): void {
    if (!seatGrid) {
      return;
    }

    seatGrid.innerHTML = "";

    const tabla = document.createElement("div");
    tabla.className = "grid gap-1";

    const encabezado = document.createElement("div");
    encabezado.className = "grid gap-1";
    encabezado.style.gridTemplateColumns = `3rem repeat(${columnas}, minmax(2rem, 1fr))`;

    const celdaEsquina = document.createElement("span");
    celdaEsquina.className = "flex h-8 items-center justify-center text-xs font-bold text-stone-500";
    celdaEsquina.textContent = "Fila";
    encabezado.appendChild(celdaEsquina);

    for (let columna = 1; columna <= columnas; columna += 1) {
      const etiqueta = document.createElement("span");
      etiqueta.className = "flex h-8 items-center justify-center rounded-lg bg-stone-200 text-xs font-bold text-stone-700";
      etiqueta.textContent = String(columna);
      encabezado.appendChild(etiqueta);
    }

    tabla.appendChild(encabezado);

    for (let fila = 0; fila < salaCine.length; fila += 1) {
      const filaHTML = document.createElement("div");
      filaHTML.className = "grid gap-1";
      filaHTML.style.gridTemplateColumns = `3rem repeat(${columnas}, minmax(2rem, 1fr))`;

      const etiquetaFila = document.createElement("span");
      etiquetaFila.className = "flex h-10 items-center justify-center text-sm font-bold text-stone-700";
      etiquetaFila.textContent = String(fila + 1);
      filaHTML.appendChild(etiquetaFila);

      for (let columna = 0; columna < salaCine[fila].length; columna += 1) {
        const ocupado = salaCine[fila][columna] === 1;
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = ocupado
          ? "h-10 rounded-lg border border-rose-300 bg-rose-500 text-xs font-extrabold text-white transition hover:bg-rose-600"
          : "h-10 rounded-lg border border-emerald-300 bg-emerald-500 text-xs font-extrabold text-white transition hover:bg-emerald-600";
        boton.textContent = ocupado ? "X" : "L";
        boton.setAttribute("aria-label", `Fila ${fila + 1} columna ${columna + 1}`);
        boton.addEventListener("click", () => {
          const texto = cambiarEstadoAsiento(salaCine, fila + 1, columna + 1);
          actualizarMensaje(texto, texto.startsWith("Error"));
          actualizarResumenUI();
          renderizarSala();
        });
        filaHTML.appendChild(boton);
      }

      tabla.appendChild(filaHTML);
    }

    seatGrid.appendChild(tabla);
  }

  if (formReserva && inputFila && inputColumna) {
    formReserva.addEventListener("submit", (evento) => {
      evento.preventDefault();

      const fila = Number(inputFila.value);
      const columna = Number(inputColumna.value);

      const respuesta = reservarAsiento(salaCine, fila, columna);
      actualizarMensaje(respuesta, respuesta.startsWith("Error"));
      actualizarResumenUI();
      renderizarSala();
    });
  }

  if (btnPareja) {
    btnPareja.addEventListener("click", () => {
      const par = buscarDosAsientosContiguos(salaCine);

      if (!par) {
        actualizarMensaje("Error: no hay dos asientos libres contiguos en la misma fila.", true);
        return;
      }

      actualizarMensaje(
        `Primer par libre: F${par[0].fila}-C${par[0].columna} y F${par[1].fila}-C${par[1].columna}.`,
      );
    });
  }

  actualizarResumenUI();
  renderizarSala();
}

export {};
