const API_URL = "https://692dfc54e5f67cd80a4d961b.mockapi.io/guests"; 

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("guestTableBody")) {
        loadGuests();
    }
    if (document.getElementById("roomStatus")) {
        loadRoomDashboard();
    }
});

const form = document.getElementById("guestForm");
if (form) form.addEventListener("submit", saveGuest);

// GET
async function getGuests() {
    const res = await fetch(API_URL);
    return await res.json();
}

// CREATE / UPDATE
async function saveGuest(e) {
    e.preventDefault();

    const id = document.getElementById("guestId").value;
    const nome = document.getElementById("guestName").value;
    const quarto = document.getElementById("guestRoom").value;
    const checkIn = document.getElementById("checkIn").value;
    const checkOut = document.getElementById("checkOut").value;

    const guests = await getGuests();

    const conflict = guests.some(g => {
        if (id && g.id === id) return false;

        const guestIn = new Date(g.checkIn);
        const guestOut = new Date(g.checkOut);
        const newIn = new Date(checkIn);
        const newOut = new Date(checkOut);

        return (g.quarto == quarto) && (newIn <= guestOut) && (newOut >= guestIn);
    });

    if (conflict) {
        alert("❌ O quarto já está reservado nesse período.");
        return;
    }

    const guestData = { nome, quarto, checkIn, checkOut };

    if (id) {
        await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(guestData)
        });
    } else {
        await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(guestData)
        });
    }

    form.reset();
    loadGuests();
    loadRoomDashboard();
}

// READ
async function loadGuests() {
    const guests = await getGuests();
    const tableBody = document.getElementById("guestTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    guests.forEach(guest => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${guest.id}</td>
            <td>${guest.nome}</td>
            <td>${guest.quarto}</td>
            <td>${guest.checkIn}</td>
            <td>${guest.checkOut}</td>
            <td>
                <button class="btn btn-success btn-sm" onclick="editGuest('${guest.id}')">Editar</button>
                <button class="btn btn-danger btn-sm" onclick="deleteGuest('${guest.id}')">Excluir</button>
            </td>
        `;

        tableBody.appendChild(tr);
    });
}

// EDIT
async function editGuest(id) {
    const res = await fetch(`${API_URL}/${id}`);
    const guest = await res.json();

    document.getElementById("guestId").value = guest.id;
    document.getElementById("guestName").value = guest.nome;
    document.getElementById("guestRoom").value = guest.quarto;
    document.getElementById("checkIn").value = guest.checkIn;
    document.getElementById("checkOut").value = guest.checkOut;
}

// DELETE
async function deleteGuest(id) {
    if (!confirm("Tem certeza que deseja excluir este hóspede?")) return;

    await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
    });

    loadGuests();
    loadRoomDashboard();
}

// QUARTOS
async function loadRoomDashboard() {
    const guests = await getGuests();
    const dashboard = document.getElementById("roomStatus");
    if (!dashboard) return;

    dashboard.innerHTML = "";

    const totalRooms = 20;

    for (let i = 1; i <= totalRooms; i++) {
        const occupied = guests.find(g => Number(g.quarto) === i);

        const div = document.createElement("div");
        div.className = "col-md-3";

        div.innerHTML = `
            <div class="p-3 text-center room-card ${occupied ? 'room-occupied' : 'room-free'}">
                <h4>Quarto ${i}</h4>
                <p>${occupied ? "OCUPADO" : "LIVRE"}</p>
                ${occupied ? `<small>Hóspede: ${occupied.nome}</small>` : ""}
            </div>
        `;

        dashboard.appendChild(div);
    }
}