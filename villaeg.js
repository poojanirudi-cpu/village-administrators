/* =====================================================
   THE VILLAGE ADMINISTRATORS
   JAVASCRIPT
===================================================== */


/* =====================================================
   MOBILE MENU
===================================================== */

function toggleMenu() {

    const nav = document.getElementById("navMenu");

    if (nav.style.display === "flex") {

        nav.style.display = "none";

    } else {

        nav.style.display = "flex";

        nav.style.flexDirection = "column";

        nav.style.position = "absolute";

        nav.style.top = "82px";

        nav.style.left = "0";

        nav.style.right = "0";

        nav.style.padding = "25px";

        nav.style.background = "white";

        nav.style.boxShadow = "0 15px 30px rgba(0,0,0,0.08)";

    }

}


/* =====================================================
   SMOOTH SCROLL
===================================================== */

function scrollToSection(id) {

    document.getElementById(id).scrollIntoView({
        behavior: "smooth"
    });

}


/* =====================================================
   LOGIN MODAL
===================================================== */

function openLogin() {

    document
        .getElementById("loginModal")
        .classList.add("active");

    document.body.style.overflow = "hidden";

}


function closeLogin() {

    document
        .getElementById("loginModal")
        .classList.remove("active");

    document.body.style.overflow = "";

}


/* =====================================================
   SIGNUP MODAL
===================================================== */

function openSignup() {

    document
        .getElementById("signupModal")
        .classList.add("active");

    document.body.style.overflow = "hidden";

}


function closeSignup() {

    document
        .getElementById("signupModal")
        .classList.remove("active");

    document.body.style.overflow = "";

}


function switchToSignup() {

    closeLogin();

    setTimeout(() => {

        openSignup();

    }, 200);

}


/* =====================================================
   CLOSE MODAL WHEN CLICKING OUTSIDE
===================================================== */

document.addEventListener("click", function(event) {

    const loginModal =
        document.getElementById("loginModal");

    const signupModal =
        document.getElementById("signupModal");

    if (event.target === loginModal) {

        closeLogin();

    }

    if (event.target === signupModal) {

        closeSignup();

    }

});


/* =====================================================
   PASSWORD SHOW / HIDE
===================================================== */

function togglePassword(inputId, button) {

    const input =
        document.getElementById(inputId);

    if (input.type === "password") {

        input.type = "text";

        button.textContent = "🙈";

    } else {

        input.type = "password";

        button.textContent = "👁";

    }

}


/* =====================================================
   TELANGANA DISTRICT → MANDAL DATA
===================================================== */

const mandalData = {

    "Adilabad": [
        "Adilabad",
        "Bela",
        "Bheempur",
        "Boath",
        "Gudihathnoor",
        "Ichoda",
        "Indervelly",
        "Jainad",
        "Mavala",
        "Narnoor",
        "Sirikonda",
        "Talamadugu",
        "Tamsi",
        "Utnoor"
    ],

    "Bhadradri Kothagudem": [
        "Aswaraopeta",
        "Burgampahad",
        "Chunchupally",
        "Dammapeta",
        "Dummugudem",
        "Kothagudem",
        "Manuguru",
        "Palvancha",
        "Sujathanagar",
        "Tekulapalle",
        "Yellandu"
    ],

    "Hyderabad": [
        "Amberpet",
        "Asifnagar",
        "Bahadurpura",
        "Bandlaguda",
        "Charminar",
        "Khairatabad",
        "Nampally",
        "Saidabad",
        "Secunderabad",
        "Shaikpet",
        "Tirumalagiri"
    ],

    "Jagtial": [
        "Beerpur",
        "Buggaram",
        "Dharmapuri",
        "Gollapalli",
        "Ibrahimpatnam",
        "Jagtial",
        "Kodimial",
        "Korutla",
        "Mallial",
        "Metpalli",
        "Pegadapalli",
        "Raikal"
    ],

    "Jangaon": [
        "Bachannapet",
        "Chilpur",
        "Devaruppula",
        "Jangaon",
        "Kodakandla",
        "Lingalaghanpur",
        "Narmetta",
        "Palakurthi",
        "Raghunathpalle",
        "Station Ghanpur",
        "Zaffergadh"
    ],

    "Karimnagar": [
        "Chigurumamidi",
        "Choppadandi",
        "Gangadhara",
        "Ganneruvaram",
        "Huzurabad",
        "Jammikunta",
        "Karimnagar",
        "Manakondur",
        "Ramadugu",
        "Veenavanka"
    ],

    "Khammam": [
        "Bonakal",
        "Chinthakani",
        "Enkoor",
        "Kamepalli",
        "Khammam Rural",
        "Khammam Urban",
        "Konijerla",
        "Kusumanchi",
        "Madhira",
        "Nelakondapalli",
        "Raghunathapalem",
        "Wyra"
    ],

    "Mahbubnagar": [
        "Addakal",
        "Bhoothpur",
        "Chinna Chintakunta",
        "Devarakadra",
        "Gandeed",
        "Hanwada",
        "Mahbubnagar",
        "Midjil",
        "Moosapet",
        "Nawabpet",
        "Rajapur"
    ],

    "Mancherial": [
        "Bellampalli",
        "Bheemaram",
        "Chennur",
        "Dandepalli",
        "Hajipur",
        "Jaipur",
        "Luxettipet",
        "Mancherial",
        "Naspur",
        "Vemanpalli"
    ],

    "Medak": [
        "Alladurg",
        "Chegunta",
        "Havelighanpur",
        "Kowdipalli",
        "Kulcharam",
        "Medak",
        "Narsapur",
        "Nizampet",
        "Papannapet",
        "Ramayampet",
        "Shankarampet"
    ],

    "Medchal–Malkajgiri": [
        "Alwal",
        "Bachupally",
        "Dundigal",
        "Ghatkesar",
        "Kapra",
        "Keesara",
        "Kukatpally",
        "Medchal",
        "Malkajgiri",
        "Quthbullapur",
        "Shamirpet",
        "Uppal"
    ],

    "Nagarkurnool": [
        "Achampet",
        "Amrabad",
        "Bijinepally",
        "Kalwakurthy",
        "Kodair",
        "Nagarkurnool",
        "Pentlavelli",
        "Telkapalle",
        "Tadoor",
        "Uppununthala"
    ],

    "Nalgonda": [
        "Adavidevulapally",
        "Chandur",
        "Chityal",
        "Devarakonda",
        "Gundlapalle",
        "Kanagal",
        "Kattangur",
        "Miryalaguda",
        "Nalgonda",
        "Nakrekal",
        "Narketpalle"
    ],

    "Nizamabad": [
        "Armoor",
        "Balkonda",
        "Bheemgal",
        "Dichpally",
        "Jakranpalle",
        "Kammarpalle",
        "Kotgiri",
        "Makloor",
        "Mendora",
        "Nandipet",
        "Nizamabad"
    ],

    "Peddapalli": [
        "Anthargaon",
        "Dharmaram",
        "Eligaid",
        "Julapalli",
        "Kamanpur",
        "Manthani",
        "Odela",
        "Peddapalli",
        "Ramagundam",
        "Srirampur"
    ],

    "Rangareddy": [
        "Abdullapurmet",
        "Chevella",
        "Farooqnagar",
        "Gandipet",
        "Hayathnagar",
        "Ibrahimpatnam",
        "Kandukur",
        "Maheshwaram",
        "Rajendranagar",
        "Shabad",
        "Shamshabad",
        "Shankarpalle"
    ],

    "Sangareddy": [
        "Ameenpur",
        "Andole",
        "Gummadidala",
        "Hathnoora",
        "Jinnaram",
        "Kandi",
        "Kondapur",
        "Munipally",
        "Patancheru",
        "Ramachandrapuram",
        "Sadasivpet",
        "Sangareddy",
        "Zaheerabad"
    ],

    "Siddipet": [
        "Bejjanki",
        "Cherial",
        "Doulthabad",
        "Dubbak",
        "Gajwel",
        "Husnabad",
        "Koheda",
        "Komuravelli",
        "Markook",
        "Siddipet",
        "Thoguta"
    ],

    "Suryapet": [
        "Atmakur",
        "Chivvemla",
        "Huzurnagar",
        "Kodad",
        "Mattampalle",
        "Mellacheruvu",
        "Munagala",
        "Nadigudem",
        "Nereducherla",
        "Suryapet",
        "Thirumalagiri"
    ],

    "Vikarabad": [
        "Bantwaram",
        "Basheerabad",
        "Bomraspet",
        "Dharur",
        "Doma",
        "Kodangal",
        "Kulkacherla",
        "Marpalle",
        "Pargi",
        "Tandur",
        "Vikarabad"
    ],

    "Wanaparthy": [
        "Amarchintha",
        "Atmakur",
        "Ghanpur",
        "Gopalpet",
        "Kothakota",
        "Madanapur",
        "Pangal",
        "Pebbair",
        "Revally",
        "Srirangapur",
        "Wanaparthy"
    ],

    "Warangal": [
        "Atmakur",
        "Chennaraopet",
        "Duggondi",
        "Geesugonda",
        "Khanapur",
        "Nallabelly",
        "Narsampet",
        "Parvathagiri",
        "Rayaparthy",
        "Sangem",
        "Wardhannapet",
        "Warangal"
    ],

    "Yadadri Bhuvanagiri": [
        "Alair",
        "Atmakur",
        "Bhongir",
        "Bommalaramaram",
        "Choutuppal",
        "Motakondur",
        "Mothkur",
        "Pochampally",
        "Ramannapet",
        "Turkapally",
        "Valigonda",
        "Yadagirigutta"
    ]

};


/* =====================================================
   LOAD MANDALS
===================================================== */

function loadMandals() {

    const district =
        document.getElementById("district").value;

    const mandal =
        document.getElementById("mandal");

    mandal.innerHTML = "";

    if (!district) {

        mandal.innerHTML =
            '<option value="">Select District First</option>';

        return;

    }

    const defaultOption =
        document.createElement("option");

    defaultOption.value = "";

    defaultOption.textContent =
        "Select Mandal";

    mandal.appendChild(defaultOption);


    const list =
        mandalData[district] || [];


    list.forEach(function(item) {

        const option =
            document.createElement("option");

        option.value = item;

        option.textContent = item;

        mandal.appendChild(option);

    });


    /* Useful fallback for districts not yet expanded */

    if (list.length === 0) {

        const option =
            document.createElement("option");

        option.value = "Other";

        option.textContent =
            "Other / Select Manually";

        mandal.appendChild(option);

    }

}


/* =====================================================
   SIGNUP SUBMISSION
===================================================== */

function submitSignup(event) {

    event.preventDefault();


    const password =
        document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;


    /* Password validation */

    if (password !== confirmPassword) {

        showToast(
            "Error",
            "Passwords do not match."
        );

        return;

    }


    /* Password strength */

    if (password.length < 8) {

        showToast(
            "Error",
            "Password must contain at least 8 characters."
        );

        return;

    }


    /* Get user information */

    const user = {

        name:
            document.getElementById("fullName").value,

        email:
            document.getElementById("email").value,

        phone:
            document.getElementById("phone").value,

        permanentAddress:
            document.getElementById("permanentAddress").value,

        currentAddress:
            document.getElementById("currentAddress").value,

        district:
            document.getElementById("district").value,

        mandal:
            document.getElementById("mandal").value,

        ward:
            document.getElementById("ward").value

    };


    /* Demo storage */

    localStorage.setItem(
        "villageCitizen",
        JSON.stringify(user)
    );


    /* Reset */

    document
        .getElementById("signupForm")
        .reset();


    document
        .getElementById("mandal")
        .innerHTML =
        '<option value="">Select District First</option>';


    closeSignup();


    showToast(
        "Success!",
        "Your citizen account has been created successfully."
    );

}


/* =====================================================
   LOGIN
===================================================== */

function loginUser(event) {

    event.preventDefault();


    const username =
        document.getElementById("loginUser").value;


    const storedUser =
        localStorage.getItem("villageCitizen");


    if (storedUser) {

        const user =
            JSON.parse(storedUser);


        if (
            username === user.email ||
            username === user.phone
        ) {

            closeLogin();

            showToast(
                "Welcome!",
                "Login successful. Dashboard access granted."
            );

            return;

        }

    }


    showToast(
        "Login",
        "Demo login successful. Backend authentication can be connected later."
    );

    closeLogin();

}


/* =====================================================
   TOAST MESSAGE
===================================================== */

function showToast(title, message) {

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    toast.querySelector("strong")
        .textContent = title;

    toastMessage.textContent = message;


    toast.classList.add("show");


    setTimeout(function() {

        toast.classList.remove("show");

    }, 4000);

}


/* =====================================================
   ESC KEY CLOSE
===================================================== */

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        closeLogin();

        closeSignup();

    }

});