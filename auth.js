/* =====================================================================
   auth.js  -  REGISTER and LOGIN pages
   =====================================================================
   Uses Supabase Auth, which stores the (encrypted) password for us.
   Our own details (name, phone, role) travel with the sign-up request
   and a database trigger copies them into the "profiles" table.
   ===================================================================== */

async function startAuthPage() {
    // Show "Hi, Name" in the menu if someone is already logged in
    updateNavbar(await getCurrentUser());

    if (document.getElementById("registerForm")) setupRegisterForm();
    if (document.getElementById("loginForm")) setupLoginForm();
}


// ---------- REGISTER ----------
function setupRegisterForm() {
    const form = document.getElementById("registerForm");
    const alertBox = document.getElementById("registerAlert");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();                       // stop the page from reloading

        // 1. Reading what the user typed
        const fullName = document.getElementById("regName").value.trim();
        const email = document.getElementById("regEmail").value.trim().toLowerCase();
        const phone = document.getElementById("regPhone").value.trim();
        const role = document.getElementById("regRole").value;      // student / owner
        const password = document.getElementById("regPassword").value;

        // 2. Ask Supabase to create the account.
        //    "data" = extra details saved with the account.
        const { data, error } = await db.auth.signUp({
            email: email,
            password: password,
            options: { data: { full_name: fullName, phone: phone, role: role } }
        });

        // 3. Show the result
        if (error) {
            showAlert(alertBox, error.message, "error");
            return;
        }

        if (!data.session) {
            showAlert(
                alertBox,
                "Registration successful! Please check your email and confirm your address before logging in.",
                "success"
            );
            return;
        }

        await db.auth.signOut();   // make the user log in once, on purpose
        showAlert(alertBox, "Registration successful! Redirecting to login...", "success");
        setTimeout(() => { window.location.href = "login.html"; }, 1200);
    });
}


// ---------- LOGIN ----------
function setupLoginForm() {
    const form = document.getElementById("loginForm");
    const alertBox = document.getElementById("loginAlert");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        // 1. Supabase checks the email + password
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) {
            const message = error.code === "email_not_confirmed"
                ? "Please confirm your email address using the link we sent before signing in."
                : "Invalid email or password. Please try again.";
            showAlert(alertBox, message, "error");
            return;
        }

        // 2. Find out the role, then send them to the right page
        const user = await getCurrentUser();
        showAlert(alertBox, "Login successful! Redirecting...", "success");

        setTimeout(() => {
            if (user && user.role === "owner") {
                window.location.href = "owner.html";   // owners manage hostels
            } else {
                window.location.href = "dashboard.html";
            }
        }, 800);
    });
}

startAuthPage();
