
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const role = loginForm.querySelector("select").value;

        sessionStorage.setItem("userRole", role);

        window.location.href = "dashboard.html";
    });
}

const userRole = document.getElementById("userRole");

if (userRole) {
    userRole.textContent =
        sessionStorage.getItem("userRole") || "Demo User";
}

function logout() {
    sessionStorage.clear();
    window.location.href = "index.html";
}
