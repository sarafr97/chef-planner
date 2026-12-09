// Ventana modal propia para confirmar acciones que no se pueden deshacer (borrar, quitar...).
// Uso: if (!(await confirmAction("Vas a eliminar la receta."))) return;

function confirmAction(message, confirmText = "Borrar") {
    let modalEl = document.getElementById("confirm-modal");

    // El modal se crea una sola vez y se reutiliza en cada confirmación
    if (!modalEl) {
        document.body.insertAdjacentHTML("beforeend", `
      <div class="modal fade" id="confirm-modal" tabindex="-1" aria-labelledby="confirm-modal-title" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content modal-confirmacion">
            <div class="modal-body text-center p-4">
              <h2 class="h5 mb-3" id="confirm-modal-title">¿Quieres continuar?</h2>
              <p class="mb-4" id="confirm-modal-message"></p>
              <div class="d-flex justify-content-center gap-2">
                <button type="button" class="btn" data-bs-dismiss="modal">Cancelar</button>
                <button type="button" class="btn btn-peligro" id="confirm-modal-ok"></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
        modalEl = document.getElementById("confirm-modal");
    }

    // textContent (y no innerHTML) para que el título de una receta no se interprete como HTML
    modalEl.querySelector("#confirm-modal-message").textContent = message;
    const okBtn = modalEl.querySelector("#confirm-modal-ok");
    okBtn.textContent = confirmText;

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

    return new Promise((resolve) => {
        let confirmed = false;

        const onConfirm = () => {
            confirmed = true;
            modal.hide();
        };
        okBtn.addEventListener("click", onConfirm, { once: true });

        // Al cerrarse el modal (por el botón, Cancelar, Esc o clic fuera) se devuelve la respuesta
        modalEl.addEventListener("hidden.bs.modal", () => {
            okBtn.removeEventListener("click", onConfirm);
            resolve(confirmed);
        }, { once: true });

        modal.show();
    });
}