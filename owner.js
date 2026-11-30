/* =====================================================================
   owner.js  -  HOSTEL OWNER PORTAL (owner.html)
   =====================================================================
   What this page does (only for users whose role = "owner"):
     1. Register a NEW hostel, uploading its photos as files
     2. List the owner's own hostels, change room numbers, delete
     3. Show student bookings and let the owner confirm / cancel them
   ===================================================================== */

let owner = null;    // the logged-in owner's profile


// ---------- START ----------
async function startOwnerPage() {
    owner = await getCurrentUser();
    updateNavbar(owner);

    const accessDenied = document.getElementById("ownerAccessDenied");
    const dashboard = document.getElementById("ownerDashboard");

    // Guard: visitors, students and logged-out users see "access only" box
    if (!owner || owner.role !== "owner") {
        accessDenied.classList.remove("hidden");
        dashboard.classList.add("hidden");
        return;
    }

    accessDenied.classList.add("hidden");
    dashboard.classList.remove("hidden");
    document.getElementById("ownerWelcomeText").textContent =
        `Logged in as ${owner.full_name} (${owner.email})`;

    // Photo previews + form submit
    document.getElementById("newHostelCover").addEventListener("change", previewPhotos);
    document.getElementById("newHostelRoomPhotos").addEventListener("change", previewPhotos);
    document.getElementById("addHostelForm").addEventListener("submit", registerHostel);

    await loadMyHostels();
    await loadBookings();
}


// ---------- PHOTO PREVIEW ----------
// Shows small thumbnails of the files the owner picked, BEFORE uploading,
// so they can see they chose the right pictures.
function previewPhotos(e) {
    const previewBox = document.getElementById(e.target.dataset.preview);
    previewBox.innerHTML = "";

    for (const file of e.target.files) {
        const img = document.createElement("img");
        img.src = URL.createObjectURL(file);    // temporary local link to the file
        previewBox.appendChild(img);
    }
}


// ---------- 1. REGISTER A NEW HOSTEL ----------
async function registerHostel(e) {
    e.preventDefault();
    const form = e.target;
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    button.textContent = "Uploading photos, please wait...";

    try {
        // Step A: upload the cover photo -> we get back its web address
        const coverFile = document.getElementById("newHostelCover").files[0];
        const coverUrl = await uploadImage(coverFile, owner.id);

        // Step B: save the hostel's details in the "hostels" table
        const { data: hostel, error } = await db.from("hostels").insert({
            owner_id: owner.id,
            name: document.getElementById("newHostelName").value.trim(),
            location: document.getElementById("newHostelLocation").value.trim(),
            description: document.getElementById("newHostelDescription").value.trim(),
            price: Number(document.getElementById("newHostelPrice").value),
            gender_policy: document.getElementById("newHostelGender").value,
            rooms_available: Number(document.getElementById("newHostelRooms").value),
            amenities: document.getElementById("newHostelAmenities").value
                .split(",").map((a) => a.trim()).filter((a) => a !== ""),
            cover_image_url: coverUrl
        }).select().single();          // .select().single() gives us the saved row (and its new id)

        if (error) throw new Error(error.message);

        // Step C: upload each room photo and link it to the new hostel
        const roomFiles = document.getElementById("newHostelRoomPhotos").files;
        const imageRows = [];
        for (let i = 0; i < roomFiles.length; i++) {
            const url = await uploadImage(roomFiles[i], owner.id);
            imageRows.push({ hostel_id: hostel.id, image_url: url, caption: "Room photo " + (i + 1) });
        }
        if (imageRows.length > 0) {
            const { error: imgError } = await db.from("hostel_images").insert(imageRows);
            if (imgError) throw new Error(imgError.message);
        }

        // Step D: clean the form and refresh the lists
        form.reset();
        document.getElementById("coverPreview").innerHTML = "";
        document.getElementById("roomPreview").innerHTML = "";
        await loadMyHostels();
        alert(hostel.name + " has been added and is now live on the Home page!");

    } catch (err) {
        alert("Could not save the hostel: " + err.message);
    }

    button.disabled = false;
    button.textContent = "Publish Hostel to Home Page";
}


// ---------- 2. MY HOSTELS ----------
async function loadMyHostels() {
    const container = document.getElementById("ownerHostelList");

    // Only this owner's hostels (owner_id = my id), newest first
    const { data: hostels, error } = await db
        .from("hostels")
        .select("*, hostel_images(id, image_url)")
        .eq("owner_id", owner.id)
        .order("created_at", { ascending: false });

    if (error) {
        container.innerHTML = "<p class='subtitle'>Could not load your hostels.</p>";
        return;
    }
    if (hostels.length === 0) {
        container.innerHTML = "<p class='subtitle'>You have not registered any hostel yet.</p>";
        return;
    }

    container.innerHTML = hostels.map((h) => `
        <div class="owner-item">
            <div class="owner-item-info">
                ${h.cover_image_url ? `<img class="thumb" src="${escapeHtml(h.cover_image_url)}" alt="">` : ""}
                <div>
                    <strong>${escapeHtml(h.name)}</strong> (${escapeHtml(h.gender_policy)})<br>
                    <small>UGX ${Number(h.price).toLocaleString()} |
                           Rooms Left: ${h.rooms_available} |
                           Photos: ${h.hostel_images.length + (h.cover_image_url ? 1 : 0)}</small>
                </div>
            </div>
            <div>
                <button class="btn-small btn-update" onclick="changeRooms(${h.id}, ${h.rooms_available}, 1)">+1 Room</button>
                <button class="btn-small btn-update" onclick="changeRooms(${h.id}, ${h.rooms_available}, -1)">-1 Room</button>
                <button class="btn-small btn-danger" onclick="deleteHostel(${h.id})">Delete</button>
            </div>
        </div>
    `).join("");
}

// Add or remove one available room (change is +1 or -1)
async function changeRooms(hostelId, currentRooms, change) {
    const newTotal = currentRooms + change;
    if (newTotal < 0) return;                       // cannot go below zero

    await db.from("hostels").update({ rooms_available: newTotal }).eq("id", hostelId);
    await loadMyHostels();
}

async function deleteHostel(hostelId) {
    if (!confirm("Are you sure you want to remove this hostel from the website?")) return;

    // First remember the photo links, so we can delete the files afterwards
    const { data: hostel } = await db
        .from("hostels")
        .select("cover_image_url, hostel_images(image_url)")
        .eq("id", hostelId)
        .single();

    // Deleting the hostel also deletes its hostel_images rows (ON DELETE CASCADE)
    const { error } = await db.from("hostels").delete().eq("id", hostelId);
    if (error) {
        alert("Could not delete: " + error.message);
        return;
    }

    // Tidy up: remove the photo FILES from storage too
    const urls = [hostel.cover_image_url, ...hostel.hostel_images.map((p) => p.image_url)];
    const paths = urls
        .filter((u) => u && u.includes("/" + IMAGE_BUCKET + "/"))        // skip sample images in /images
        .map((u) => u.split("/" + IMAGE_BUCKET + "/")[1]);               // keep "userid/file.jpg"
    if (paths.length > 0) await db.storage.from(IMAGE_BUCKET).remove(paths);

    await loadMyHostels();
    await loadBookings();
}


// ---------- 3. BOOKINGS MADE AT MY HOSTELS ----------
// The database rules already hide other owners' bookings from us,
// so a simple "select all" only returns bookings at OUR hostels.
async function loadBookings() {
    const container = document.getElementById("ownerBookingsList");

    // "hostels(name)" fetches the name of the hostel each booking belongs to
    const { data: bookings, error } = await db
        .from("bookings")
        .select("*, hostels(name)")
        .order("created_at", { ascending: false });

    if (error) {
        container.innerHTML = "<p class='subtitle'>Could not load bookings.</p>";
        return;
    }
    if (bookings.length === 0) {
        container.innerHTML = "<p class='subtitle'>No student room bookings yet.</p>";
        return;
    }

    container.innerHTML = bookings.map((b) => `
        <div class="owner-item">
            <div>
                <strong>${escapeHtml(b.student_name)}</strong> (${escapeHtml(b.reg_no)})
                <span class="status status-${b.status}">${b.status}</span><br>
                <small>Hostel: <strong>${escapeHtml(b.hostels.name)}</strong> |
                       ${escapeHtml(b.room_type)} | Tel: ${escapeHtml(b.phone)} |
                       ${new Date(b.created_at).toLocaleDateString()}</small>
            </div>
            <div class="owner-booking-actions">
                <textarea id="ownerMessage-${b.id}" maxlength="500"
                          aria-label="Message to ${escapeHtml(b.student_name)}"
                          placeholder="Optional message for the student">${escapeHtml(b.owner_message || "")}</textarea>
                <button class="btn-small btn-update" onclick="saveOwnerMessage(${b.id})">Send message</button>
                <div>
                ${b.status === "pending"
                    ? `<button class="btn-small btn-success" onclick="setBookingStatus(${b.id}, 'confirmed')">Confirm</button>` : ""}
                ${b.status !== "cancelled"
                    ? `<button class="btn-small btn-danger" onclick="setBookingStatus(${b.id}, 'cancelled')">Cancel</button>` : ""}
                </div>
            </div>
        </div>
    `).join("");
}

async function saveOwnerMessage(bookingId) {
    const message = document.getElementById(`ownerMessage-${bookingId}`).value.trim();
    const { error } = await db
        .from("bookings")
        .update({ owner_message: message || null })
        .eq("id", bookingId);

    if (error) {
        alert("Could not send message: " + error.message);
        return;
    }

    await loadBookings();
    alert("Message sent to the student.");
}

// Confirm or cancel a booking. When cancelled, a database trigger
// gives the room back to the hostel automatically.
async function setBookingStatus(bookingId, newStatus) {
    const { error } = await db.from("bookings").update({ status: newStatus }).eq("id", bookingId);
    if (error) {
        alert("Could not update booking: " + error.message);
        return;
    }
    await loadMyHostels();     // room numbers may have changed
    await loadBookings();
}

startOwnerPage();
