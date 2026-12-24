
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


// Local Storage

let patients = JSON.parse(localStorage.getItem("patients") || "[]");

let appointments = JSON.parse(
    localStorage.getItem("appointments") || "[]"
);

const doctors = [
    { id: 1, name: "Dr. Ahmed Khan", department: "Cardiology", fee: 2000 },
    { id: 2, name: "Dr. Ayesha Malik", department: "Dermatology", fee: 1500 },
    { id: 3, name: "Dr. Ali Hassan", department: "Neurology", fee: 2500 },
    { id: 4, name: "Dr. Fatima Noor", department: "Pediatrics", fee: 1800 },
    { id: 5, name: "Dr. Usman Shah", department: "Orthopedics", fee: 2200 },
    { id: 6, name: "Dr. Sara Ahmed", department: "General Medicine", fee: 1200 }
];

function saveData() {
    localStorage.setItem("patients", JSON.stringify(patients));
    localStorage.setItem("appointments", JSON.stringify(appointments));
}

function byId(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    const element = document.createElement("div");
    element.textContent = String(value);
    return element.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function newID(prefix) {
    return prefix + "-" + crypto.randomUUID().slice(0, 8);
}

// PATIENT MANAGEMENT

let editingPatient = null;
const patientForm = byId("patientForm");

function renderPatients() {
    const table = byId("patientTable");
    if (!table) return;

    const search = byId("patientSearch").value.toLowerCase();

    const filtered = patients.filter(p =>
        [p.name, p.id, p.cnic, p.phone]
            .join(" ").toLowerCase().includes(search)
    );

    table.innerHTML = filtered.map(p => `
        <tr>
            <td>${escapeHTML(p.id)}</td>
            <td>${escapeHTML(p.name)}</td>
            <td>${escapeHTML(p.age)}</td>
            <td>${escapeHTML(p.gender)}</td>
            <td>${escapeHTML(p.phone)}</td>
            <td>
                <button class="edit-btn"
                    onclick="editPatient('${p.id}')">Edit</button>
                <button class="delete-btn"
                    onclick="deletePatient('${p.id}')">Delete</button>
            </td>
        </tr>
    `).join("") || `
        <tr><td colspan="6" class="empty-message">
            No patients found
        </td></tr>
    `;
}

if (patientForm) {

    patientForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const patient = {
            id: editingPatient || newID("MRN"),
            name: byId("patientName").value.trim(),
            age: byId("patientAge").value,
            gender: byId("patientGender").value,
            cnic: byId("patientCnic").value,
            phone: byId("patientPhone").value,
            emergency: byId("emergencyPhone").value
        };

        if (!patient.name) {
            alert("Please enter a valid patient name.");
            return;
        }

        const duplicate = patients.some(p =>
            p.cnic === patient.cnic && p.id !== editingPatient
        );

        if (duplicate) {
            alert("A patient with this CNIC already exists.");
            return;
        }

        if (editingPatient) {
            patients = patients.map(p =>
                p.id === editingPatient ? patient : p
            );
        } else {
            patients.push(patient);
        }

        saveData();
        alert("Patient record saved successfully!");

        editingPatient = null;
        patientForm.reset();
        byId("patientSubmit").textContent = "Register Patient";

        renderPatients();
    });

    byId("patientSearch").addEventListener("input", renderPatients);
    renderPatients();
}

function editPatient(id) {
    const p = patients.find(p => p.id === id);
    if (!p) return;

    editingPatient = id;

    byId("patientName").value = p.name;
    byId("patientAge").value = p.age;
    byId("patientGender").value = p.gender;
    byId("patientCnic").value = p.cnic;
    byId("patientPhone").value = p.phone;
    byId("emergencyPhone").value = p.emergency;

    byId("patientSubmit").textContent = "Update Patient";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deletePatient(id) {

    if (appointments.some(a => a.patientId === id)) {
        alert("Cannot delete a patient with appointment records.");
        return;
    }

    if (confirm("Delete this demo patient record?")) {
        patients = patients.filter(p => p.id !== id);

        if (editingPatient === id) {
            editingPatient = null;
            patientForm.reset();
            byId("patientSubmit").textContent = "Register Patient";
        }

        saveData();
        renderPatients();
    }
}

// DOCTOR SEARCH

function renderDoctors() {
    const grid = byId("doctorGrid");
    if (!grid) return;

    const search = byId("doctorSearch").value.toLowerCase();

    grid.innerHTML = doctors.filter(d =>
        (d.name + " " + d.department).toLowerCase().includes(search)
    ).map(d => `
        <div class="doctor-card">
            <div class="doctor-avatar">Γ£Ü</div>
            <h2>${d.name}</h2>
            <p>${d.department}</p>
            <p>Consultation Fee: PKR ${d.fee}</p>
            <span class="status">Available for booking</span>
            <a class="btn" href="appointments.html?doctor=${d.id}">
                Book Appointment
            </a>
        </div>
    `).join("") || "<p>No doctors found.</p>";
}

if (byId("doctorGrid")) {
    byId("doctorSearch").addEventListener("input", renderDoctors);
    renderDoctors();
}

// APPOINTMENT MANAGEMENT

let editingAppointment = null;
const appointmentForm = byId("appointmentForm");

const slots = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30"
];

function todayDate() {
    const d = new Date();
    return d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0");
}

function refreshSlots() {
    const doctor = Number(byId("appointmentDoctor").value);
    const date = byId("appointmentDate").value;

    const available = doctor && date ? slots.filter(time =>
        new Date(date + "T" + time) > new Date() &&
        !appointments.some(a =>
            a.doctorId === doctor &&
            a.date === date &&
            a.time === time &&
            a.status === "Confirmed" &&
            a.id !== editingAppointment
        )
    ) : [];

    byId("appointmentTime").innerHTML =
        '<option value="">Select time slot</option>' +
        available.map(time =>
            `<option value="${time}">${time}</option>`
        ).join("");
}

function renderAppointments() {
    const table = byId("appointmentTable");
    if (!table) return;

    table.innerHTML = appointments.map(a => {

        const patient = patients.find(p => p.id === a.patientId);
        const doctor = doctors.find(d => d.id === a.doctorId);

        return `
            <tr>
                <td>${escapeHTML(a.id)}</td>
                <td>${escapeHTML(patient?.name || "Unknown")}</td>
                <td>${escapeHTML(doctor?.name || "Unknown")}</td>
                <td>${escapeHTML(a.date)}</td>
                <td>${escapeHTML(a.time)}</td>
                <td>
                    <span class="status ${a.status === "Cancelled" ? "cancelled" : ""}">
                        ${escapeHTML(a.status)}
                    </span>
                </td>
                <td>
                    ${a.status === "Confirmed" ? `
                        <button class="edit-btn"
                            onclick="editAppointment('${a.id}')">
                            Reschedule
                        </button>
                        <button class="delete-btn"
                            onclick="cancelAppointment('${a.id}')">
                            Cancel
                        </button>
                    ` : "ΓÇö"}
                </td>
            </tr>
        `;
    }).join("") || `
        <tr><td colspan="7" class="empty-message">
            No appointments booked
        </td></tr>
    `;
}

if (appointmentForm) {

    byId("appointmentPatient").innerHTML =
        '<option value="">Select patient</option>' +
        patients.map(p =>
            `<option value="${p.id}">${escapeHTML(p.name)} (${p.id})</option>`
        ).join("");

    byId("appointmentDoctor").innerHTML =
        '<option value="">Select doctor</option>' +
        doctors.map(d =>
            `<option value="${d.id}">${d.name} - ${d.department}</option>`
        ).join("");

    byId("appointmentDate").min = todayDate();

    const selectedDoctor =
        new URLSearchParams(window.location.search).get("doctor");

    if (selectedDoctor) {
        byId("appointmentDoctor").value = selectedDoctor;
    }

    byId("appointmentDoctor").addEventListener("change", refreshSlots);
    byId("appointmentDate").addEventListener("change", refreshSlots);

    appointmentForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const appointment = {
            id: editingAppointment || newID("APT"),
            patientId: byId("appointmentPatient").value,
            doctorId: Number(byId("appointmentDoctor").value),
            date: byId("appointmentDate").value,
            time: byId("appointmentTime").value,
            status: "Confirmed"
        };

        if (new Date(appointment.date + "T" + appointment.time) <= new Date()) {
            alert("Please select a future appointment.");
            refreshSlots();
            return;
        }

        const conflict = appointments.some(a =>
            a.doctorId === appointment.doctorId &&
            a.date === appointment.date &&
            a.time === appointment.time &&
            a.status === "Confirmed" &&
            a.id !== editingAppointment
        );

        if (conflict) {
            alert("This slot is already booked.");
            refreshSlots();
            return;
        }

        if (editingAppointment) {
            appointments = appointments.map(a =>
                a.id === editingAppointment ? appointment : a
            );
        } else {
            appointments.push(appointment);
        }

        saveData();

        alert("Appointment confirmed! Token: " + appointment.id);

        editingAppointment = null;
        appointmentForm.reset();

        byId("appointmentSubmit").textContent = "Confirm Appointment";

        refreshSlots();
        renderAppointments();
    });

    refreshSlots();
    renderAppointments();
}

function canModifyAppointment(a) {
    return new Date(a.date + "T" + a.time).getTime() -
        Date.now() >= 2 * 60 * 60 * 1000;
}

function editAppointment(id) {
    const a = appointments.find(a => a.id === id);
    if (!a || a.status !== "Confirmed") return;

    if (!canModifyAppointment(a)) {
        alert("Rescheduling is allowed up to 2 hours before the appointment.");
        return;
    }

    editingAppointment = id;

    byId("appointmentPatient").value = a.patientId;
    byId("appointmentDoctor").value = a.doctorId;
    byId("appointmentDate").value = a.date;

    refreshSlots();

    byId("appointmentTime").value = a.time;
    byId("appointmentSubmit").textContent = "Update Appointment";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelAppointment(id) {
    const a = appointments.find(a => a.id === id);
    if (!a || a.status !== "Confirmed") return;

    if (!canModifyAppointment(a)) {
        alert("Cancellation is allowed up to 2 hours before the appointment.");
        return;
    }

    if (confirm("Cancel this appointment?")) {
        a.status = "Cancelled";

        if (editingAppointment === id) {
            editingAppointment = null;
            appointmentForm.reset();
            byId("appointmentSubmit").textContent = "Confirm Appointment";
        }

        saveData();
        refreshSlots();
        renderAppointments();
    }
}
