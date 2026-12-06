/* =========================================================
   THE VILLAGE ADMINISTRATOR
   RESIDENT LOGIN SYSTEM
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.querySelector(".login-form");

    if (!loginForm) {
        console.error("Login form not found.");
        return;
    }


    /* =====================================================
       LOGIN FORM SUBMISSION
    ===================================================== */

    loginForm.addEventListener("submit", function (event) {

        // Stop login.php from opening
        event.preventDefault();


        /* =================================================
           GET INPUT VALUES
        ================================================= */

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        const rememberMe =
            document.querySelector(
                'input[name="remember"]'
            ).checked;


        /* =================================================
           BASIC VALIDATION
        ================================================= */

        if (email === "") {
            showMessage(
                "Please enter your email address.",
                "error"
            );
            return;
        }

        if (password === "") {
            showMessage(
                "Please enter your password.",
                "error"
            );
            return;
        }


        /* =================================================
           GET REGISTERED RESIDENT
        ================================================= */

        const storedUser =
            localStorage.getItem("residentUser");


        // No account found
        if (!storedUser) {

            showMessage(
                "No resident account found. Please create an account first.",
                "error"
            );

            return;
        }


        let resident;

        try {
            resident = JSON.parse(storedUser);
        } catch (error) {

            console.error(
                "Unable to read resident account.",
                error
            );

            showMessage(
                "Account data is corrupted. Please register again.",
                "error"
            );

            return;
        }


        /* =================================================
           CHECK EMAIL
        ================================================= */

        const emailMatches =
            resident.email &&
            resident.email.toLowerCase() ===
            email.toLowerCase();


        if (!emailMatches) {

            showMessage(
                "Incorrect email or password.",
                "error"
            );

            return;
        }


        /* =================================================
           CHECK PASSWORD
        ================================================= */

        if (resident.password !== password) {

            showMessage(
                "Incorrect email or password.",
                "error"
            );

            return;
        }


        /* =================================================
           LOGIN SUCCESS
        ================================================= */

        localStorage.setItem(
            "isLoggedIn",
            "true"
        );

        localStorage.setItem(
            "currentResidentId",
            resident.id
        );


        /* =================================================
           REMEMBER ME
        ================================================= */

        if (rememberMe) {

            localStorage.setItem(
                "rememberMe",
                "true"
            );

        } else {

            localStorage.removeItem(
                "rememberMe"
            );
        }


        /* =================================================
           SUCCESS MESSAGE
        ================================================= */

        showMessage(
            "Login successful! Opening your dashboard...",
            "success"
        );


        /* =================================================
           REDIRECT
        ================================================= */

        setTimeout(function () {

            window.location.href =
                "user-dashboard.html";

        }, 800);

    });


    /* =====================================================
       MESSAGE FUNCTION
    ===================================================== */

    function showMessage(message, type) {

        let messageBox =
            document.querySelector(".login-message");

        if (!messageBox) {

            messageBox =
                document.createElement("div");

            messageBox.className =
                "login-message";

            loginForm.parentNode.insertBefore(
                messageBox,
                loginForm
            );
        }

        messageBox.textContent = message;

        messageBox.className =
            "login-message " + type;

        messageBox.style.display = "block";
    }

});