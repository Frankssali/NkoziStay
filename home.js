/* =====================================================================
   home.js  -  HOME PAGE (index.html)
   =====================================================================
   What this page does:
     1. Loads all hostels (with their extra photos) from the database
     2. Draws one card per hostel
     3. Lets the visitor search / filter by gender policy
     4. Opens a photo gallery for a hostel
     5. Lets a logged-in STUDENT book a room
   ===================================================================== */

let allHostels = [];       // every hostel loaded from the database
let currentUser = null;    // the logged-in person (or null)


// ---------- START: runs once when the page opens ----------
async function startHomePage() {
    currentUser = await getCurrentUser();
    updateNavbar(currentUser);

    await loadHostels();

    // Search as the visitor types or changes the dropdown
    document.getElementById("searchInput").addEventListener("input", filterHostels);
    document.getElementById("genderFilter").addEventListener("change", filterHostels);
    document.getElementById("bookingForm").addEventListener("submit", submitBooking);
}


// ---------- 1. LOAD HOSTELS FROM THE DATABASE ----------
// "*, hostel_images(...)" means: take every column of the hostel AND
// bring along its related photos from the hostel_images table.
async function loadHostels() {
    const { data, error } = await db
        .from("hostels")
        .select("*, hostel_images(image_url, caption)")
        .order("created_at", { ascending: true });

    if (error) {
        const message = error.code === "42501"
            ? "Cannot read hostels: database permissions are missing. Run sql/1_schema.sql in Supabase SQL Editor."
            : `Could not load hostels: ${error.message}`;
        document.getElementById("hostelGrid").textContent = message;
        console.error(error);
        return;
    }

    allHostels = data;
    filterHostels();       // draws the cards (with the current search text)
}


// ---------- 2. DRAW THE HOSTEL CARDS ----------
function renderHostels(list) {
    const grid = document.getElementById("hostelGrid");
    grid.innerHTML = "";

    if (list.length === 0) {
        grid.innerHTML = "<p>No hostels match your search.</p>";
        return;
    }

    list.forEach((hostel) => {
        // Amenities are stored as a list, e.g. ["Wi-Fi", "Water Tank"]
        const amenitiesHTML = hostel.amenities
            .map((item) => `<span class="amenity-tag">${escapeHtml(item)}</span>`)
            .join("");

        // Main photo (or a grey box if the owner has not uploaded one)
        const photoHTML = hostel.cover_image_url
            ? `<img src="${escapeHtml(hostel.cover_image_url)}" alt="${escapeHtml(hostel.name)}">`
            : `<span class="no-photo">No photo yet</span>`;

        // Number of extra room photos for the gallery button
        const photoCount = hostel.hostel_images.length + (hostel.cover_image_url ? 1 : 0);
        const soldOut = hostel.rooms_available <= 0;

        const card = document.createElement("div");
        card.className = "hostel-card";
        card.innerHTML = `
            <div class="hostel-img-box">
                ${photoHTML}
                <span class="badge-gender">${escapeHtml(hostel.gender_policy)}</span>
            </div>
            <div class="hostel-body">
                <h3>${escapeHtml(hostel.name)}</h3>
                <p class="location-text">📍 ${escapeHtml(hostel.location)}</p>
                <p class="price-tag">UGX ${Number(hostel.price).toLocaleString()} / Semester</p>
                <div class="amenities-list">${amenitiesHTML}</div>
                <p class="rooms-left">Rooms Available: <span>${hostel.rooms_available}</span></p>
                <button class="btn-secondary full-width gallery-btn"
                        onclick="openGallery(${hostel.id})">📷 View photos (${photoCount})</button>
                <button class="btn-primary full-width"
                        onclick="openBookingModal(${hostel.id})" ${soldOut ? "disabled" : ""}>
                    ${soldOut ? "Fully Booked" : "Book Room Now"}
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}


// ---------- 3. SEARCH + FILTER ----------
// The hostels are already in memory (allHostels), so filtering is instant.
function filterHostels() {
    const keyword = document.getElementById("searchInput").value.toLowerCase();
    const gender = document.getElementById("genderFilter").value;

    const matches = allHostels.filter((h) => {
        const nameOrPlaceMatches =
            h.name.toLowerCase().includes(keyword) ||
            h.location.toLowerCase().includes(keyword);
        const genderMatches = gender === "All" || h.gender_policy === gender;
        return nameOrPlaceMatches && genderMatches;
    });

    renderHostels(matches);
}


// ---------- 4. PHOTO GALLERY ----------
function openGallery(hostelId) {
    const hostel = allHostels.find((h) => h.id === hostelId);

    // Cover photo first, then the room photos
    const photos = [];
    if (hostel.cover_image_url) photos.push({ url: hostel.cover_image_url, caption: "Main photo" });
    hostel.hostel_images.forEach((p) => photos.push({ url: p.image_url, caption: p.caption }));

    document.getElementById("galleryTitle").textContent = hostel.name + " - Photos";
    document.getElementById("galleryGrid").innerHTML = photos.length === 0
        ? "<p>The owner has not uploaded photos yet.</p>"
        : photos.map((p) => `
            <figure>
                <img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.caption)}">
                ${p.caption ? `<figcaption>${escapeHtml(p.caption)}</figcaption>` : ""}
            </figure>`).join("");

    document.getElementById("galleryModal").style.display = "flex";
}

function closeGallery() {
    document.getElementById("galleryModal").style.display = "none";
}


// ---------- 5. BOOKING ----------
function openBookingModal(hostelId) {
    // Only logged-in students can book (the database enforces this too)
    if (!currentUser) {
        alert("Please log in as a student to book a room.");
        window.location.href = "login.html";
        return;
    }
    if (currentUser.role !== "student") {
        alert("Hostel owner accounts cannot book rooms. Please use a student account.");
        return;
    }

    const hostel = allHostels.find((h) => h.id === hostelId);

    // Pre-fill the form with what we already know about the student
    document.getElementById("studentName").value = currentUser.full_name;
    document.getElementById("studentPhone").value = currentUser.phone || "";
    document.getElementById("bookingHostelId").value = hostel.id;
    document.getElementById("modalHostelName").textContent = "Book " + hostel.name;
    document.getElementById("modalHostelPrice").textContent =
        "UGX " + Number(hostel.price).toLocaleString() + " / Semester";
    document.getElementById("bookingModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("bookingModal").style.display = "none";
}

async function submitBooking(e) {
    e.preventDefault();

    // Save the booking. A database trigger automatically reduces the
    // hostel's rooms_available by 1 (and refuses if no rooms are left).
    const { error } = await db.from("bookings").insert({
        hostel_id: Number(document.getElementById("bookingHostelId").value),
        student_id: currentUser.id,
        student_name: document.getElementById("studentName").value.trim(),
        reg_no: document.getElementById("studentRegNo").value.trim(),
        phone: document.getElementById("studentPhone").value.trim(),
        room_type: document.getElementById("roomType").value
    });

    if (error) {
        alert("Booking failed: " + error.message);
        return;
    }

    alert("Room reserved! The hostel custodian will contact you shortly.");
    e.target.reset();
    closeModal();
    await loadHostels();     // reload so "Rooms Available" shows the new number
}

startHomePage();
