//JS que gestiona formulario de login y de register

document.addEventListener("DOMContentLoaded", () => {
    if (isAuthenticated()) {
        window.location.href = "index.html";
        return;
    }

    const alertBox = document.getElementById("auth-alert");

    function showError(msg) {
        if (!alertBox) return;
        alertBox.innerHTML = `<div class="mensaje-error mb-3" role="alert">${escapeHtml(msg)}</div>`;
    }

    function showSuccess(msg) {
        if (!alertBox) return;
        alertBox.innerHTML = `<div class="mensaje-exito mb-3" role="alert">${escapeHtml(msg)}</div>`;
    }

    const flashSuccess = sessionStorage.getItem("gc_flash_success");
    if (flashSuccess) {
        showSuccess(flashSuccess);
        sessionStorage.removeItem("gc_flash_success");
    }

    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (alertBox) alertBox.innerHTML = "";

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value.trim();

            if (!email || !password) {
                showError("Por favor, rellena todos los campos.");
                return;
            }

            try {
                const authResponse = await apiRequest("/auth/login", {
                    method: "POST",
                    body: JSON.stringify({ email, password }),
                });

                saveSession(authResponse);
                window.location.href = "index.html";
            } catch (err) {
                showError(err.message || "El correo o la contraseña son incorrectos.");
            }
        });
    }

    const registerForm = document.getElementById("register-form");
    if (registerForm) {
        registerForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (alertBox) alertBox.innerHTML = "";

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value.trim();

            if (!name || !email || !password) {
                showError("Por favor, rellena todos los campos.");
                return;
            }

            if (password.length < 6) {
                showError("La contraseña debe tener al menos 6 caracteres.");
                return;
            }

            try {
                const authResponse = await apiRequest("/auth/register", {
                    method: "POST",
                    body: JSON.stringify({ name, email, password }),
                });

                if (authResponse && authResponse.token) {
                    saveSession(authResponse);
                    sessionStorage.setItem("gc_flash_success", "¡Registro completado con éxito!");
                    window.location.href = "index.html";
                } else {
                    sessionStorage.setItem("gc_flash_success", "¡Registro completado con éxito!");
                    window.location.href = "login.html";
                }
            } catch (err) {
                showError(err.message || "No se pudo completar el registro.");
            }
        });
    }
});