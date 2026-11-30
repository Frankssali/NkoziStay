async function startStudentDashboard() {
    const user = await getCurrentUser();
    updateNavbar(user);

    if (!user || user.role !== "student") {
        document.getElementById("studentAccessDenied").classList.remove("hidden");
        return;
    }

    document.getElementById("dashboardWelcome").textContent =
        `Welcome, ${user.full_name}. Here are your hostel bookings.`;
    await loadStudentBookings(user.id);
}

async function loadStudentBookings(studentId) {
    const alertBox = document.getElementById("studentBookingsAlert");
    const container = document.getElementById("studentBookingsList");
    const { data: bookings, error } = await db
        .from("bookings")
        .select("id, room_type, status, owner_message, created_at, hostels(name, location)")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false });

    if (error) {
        showAlert(alertBox, "Could not load your bookings: " + error.message, "error");
        console.error(error);
        return;
    }

    if (bookings.length === 0) {
        container.innerHTML =
            '<div class="card"><p>You have no bookings yet. <a href="index.html">Browse hostels</a> to make a reservation.</p></div>';
        return;
    }

    container.innerHTML = bookings.map((booking) => {
        const statusMessage = booking.status === "confirmed"
            ? "The owner confirmed your booking."
            : booking.status === "cancelled"
                ? "This booking was cancelled."
                : "Your booking is waiting for the owner's confirmation.";
        const ownerMessage = booking.owner_message
            ? `<div class="owner-message-box">
                   <strong>Message from the owner</strong>
                   <p>${escapeHtml(booking.owner_message).replace(/\r?\n/g, "<br>")}</p>
               </div>`
            : "";
        const hostelName = booking.hostels ? booking.hostels.name : "Hostel";
        const hostelLocation = booking.hostels ? booking.hostels.location : "";

        return `
            <article class="student-booking-card">
                <div class="student-booking-header">
                    <h2>${escapeHtml(hostelName)}</h2>
                    <span class="status status-${escapeHtml(booking.status)}">${escapeHtml(booking.status)}</span>
                </div>
                ${hostelLocation ? `<p>${escapeHtml(hostelLocation)}</p>` : ""}
                <p><strong>Room:</strong> ${escapeHtml(booking.room_type)}</p>
                <p><strong>Requested:</strong> ${new Date(booking.created_at).toLocaleDateString()}</p>
                <p>${statusMessage}</p>
                ${ownerMessage}
            </article>
        `;
    }).join("");
}

startStudentDashboard();
