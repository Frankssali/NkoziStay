/* =====================================================================
   common.js  -  SMALL HELPERS USED BY EVERY PAGE
   =====================================================================
   Loaded on all pages (after config.js). Contains:
     1. escapeHtml()      - protects the page from malicious text
     2. showAlert()       - shows a green / red message box
     3. getCurrentUser()  - who is logged in right now?
     4. updateNavbar()    - shows "Hi, Name" + Logout in the top menu
     5. uploadImage()     - uploads a photo file to Supabase Storage
   ===================================================================== */


// ---------- 1. SAFETY HELPER ----------
// Hostel names etc. are typed by users and saved in the database. Before
// we place them inside the page we "escape" special characters such as
// < and >, so nobody can sneak HTML/JavaScript into the site (XSS attack).
function escapeHtml(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}


// ---------- 2. MESSAGE BOX ----------
// type is "success" (green) or "error" (red)
function showAlert(element, message, type) {
    element.textContent = message;
    element.className = "alert " + (type === "success" ? "alert-success" : "alert-error");
}


// ---------- 3. WHO IS LOGGED IN? ----------
// Supabase remembers the login in the browser. We ask for the session,
// then read that person's row from the "profiles" table (name, role...).
// Returns the profile, or null if nobody is logged in.
async function getCurrentUser() {
    const { data } = await db.auth.getSession();
    if (!data.session) return null;                      // not logged in

    const { data: profile } = await db
        .from("profiles")
        .select("*")
        .eq("id", data.session.user.id)
        .single();

    return profile;   // { id, full_name, email, phone, role }
}


// ---------- 4. TOP MENU ----------
// If someone is logged in, replace "Login / Register" with "Hi, Name / Logout".
function updateNavbar(user) {
    const authNavItem = document.getElementById("authNavItem");
    const regNavItem = document.getElementById("regNavItem");
    if (!user || !authNavItem || !regNavItem) return;

    const firstName = user.full_name.split(" ")[0];
    authNavItem.innerHTML =
        `<span style="color:#d4af37; font-weight:bold;">Hi, ${escapeHtml(firstName)} (${user.role})</span>`;
    regNavItem.innerHTML =
        `<a href="#" onclick="logoutUser()" class="btn-nav">Logout</a>`;
}

async function logoutUser() {
    await db.auth.signOut();
    window.location.href = "login.html";
}


// ---------- 5. PHOTO UPLOAD ----------
// Takes a file chosen with <input type="file">, sends it to Supabase
// Storage and returns the public web address (URL) of the uploaded photo.
// That URL is what we save in the database (cover_image_url / image_url).
//
// Photos are stored in a folder named after the owner's user id, e.g.
//   hostel-images/3f2a.../1700000000000-room.jpg
// and the storage rules only allow owners to write inside their own folder.
async function uploadImage(file, userId) {
    // Basic checks before uploading (the bucket repeats them for safety)
    if (!file.type.startsWith("image/")) {
        throw new Error(`"${file.name}" is not an image.`);
    }
    if (file.size > 3 * 1024 * 1024) {
        throw new Error(`"${file.name}" is bigger than 3 MB. Please choose a smaller photo.`);
    }

    // Make a unique, safe file name (time + name without strange characters)
    const safeName = file.name.replace(/[^a-zA-Z0-9.]/g, "-");
    const filePath = `${userId}/${Date.now()}-${safeName}`;

    const { error } = await db.storage.from(IMAGE_BUCKET).upload(filePath, file);
    if (error) throw new Error("Upload failed: " + error.message);

    // Ask Supabase for the public link of the file we just uploaded
    const { data } = db.storage.from(IMAGE_BUCKET).getPublicUrl(filePath);
    return data.publicUrl;
}
