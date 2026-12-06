/* =========================================================
   THE VILLAGE ADMINISTRATOR
   RESIDENT SIGNUP
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const signupForm = document.querySelector(".signup-form");

    if (!signupForm) {
        console.error("Signup form not found.");
        return;
    }

    signupForm.addEventListener("submit", function (event) {

        event.preventDefault();

        // Get form values
        const name =
            document.querySelector("#name")?.value.trim() || "";

        const email =
            document.querySelector("#email")?.value.trim() || "";

        const phone =
            document.querySelector("#phone")?.value.trim() || "";

        const password =
            document.querySelector("#password")?.value || "";

        const address =
            document.querySelector("#address")?.value.trim() || "";

        const village =
            document.querySelector("#village")?.value.trim() || "";

        // Validate
        if (name === "") {
            showMessage("Please enter your full name.", "error");
            return;
        }

        if (email === "") {
            showMessage("Please enter your email address.", "error");
            return;
        }

        if (phone === "") {
            showMessage("Please enter your phone number.", "error");
            return;
        }

        if (password === "") {
            showMessage("Please create a password.", "error");
            return;
        }

        if (password.length < 6) {
            showMessage(
                "Password must contain at least 6 characters.",
                "error"
            );
            return;
        }

        // Check whether email already exists
        const existingUser =
            JSON.parse(localStorage.getItem("residentUser"));

        if (
            existingUser &&
            existingUser.email.toLowerCase() === email.toLowerCase()
        ) {
            showMessage(
                "An account with this email already exists.",
                "error"
            );
            return;
        }

        // Create resident object
        const resident = {
            id: "RES-" + Date.now(),

            name: name,

            email: email,

            phone: phone,

            address: address,

            village: village,

            password: password,

            registeredAt: new Date().toISOString()
        };

        // Save resident
        localStorage.setItem(
            "residentUser",
            JSON.stringify(resident)
        );

        // Create login session
        localStorage.setItem(
            "isLoggedIn",
            "true"
        );

        // Save current user ID
        localStorage.setItem(
            "currentResidentId",
            resident.id
        );

        // Success message
        showMessage(
            "Registration successful! Opening your dashboard...",
            "success"
        );

        // Redirect to dashboard
        setTimeout(function () {

            window.location.href =
                "user-dashboard.html";

        }, 1000);
    });


    /* =====================================================
       SHOW MESSAGE
    ===================================================== */

    function showMessage(message, type) {

        let messageBox =
            document.querySelector(".message");

        // Create message box if it doesn't exist
        if (!messageBox) {

            messageBox =
                document.createElement("div");

            messageBox.className = "message";

            signupForm.parentNode.insertBefore(
                messageBox,
                signupForm
            );
        }

        messageBox.className =
            "message " + type;

        messageBox.innerHTML =
            type === "success"
                ? `<i class="fa-solid fa-circle-check"></i>
                   <span>${message}</span>`
                : `<i class="fa-solid fa-circle-exclamation"></i>
                   <span>${message}</span>`;

        messageBox.style.display = "flex";
    }

});