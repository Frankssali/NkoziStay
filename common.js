
function escapeHtml(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}


function showAlert(element, message, type) {
    element.textContent = message;
    element.className = "alert " + (type === "success" ? "alert-success" : "alert-error");
}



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
async function uploadImage(file, userId) {
    // Basic checks before uploading (the bucket repeats them for safety)
    if (!file.type.startsWith("image/")) {
        throw new Error(`"${file.name}" is not an image.`);
    }
    if (file.size > 3 * 1024 * 1024) {
        throw new Error(`"${file.name}" is bigger than 3 MB. Please choose a smaller photo.`);
    }

    
    const safeName = file.name.replace(/[^a-zA-Z0-9.]/g, "-");
    const filePath = `${userId}/${Date.now()}-${safeName}`;

    const { error } = await db.storage.from(IMAGE_BUCKET).upload(filePath, file);
    if (error) throw new Error("Upload failed: " + error.message);

    
    const { data } = db.storage.from(IMAGE_BUCKET).getPublicUrl(filePath);
    return data.publicUrl;
}
