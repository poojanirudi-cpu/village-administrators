
<?php
/* =========================================================
   DATABASE CONNECTION
========================================================= */

$servername = "localhost";
$username   = "root";
$dbpassword = "pooja2609@";
$dbname     = "village_admin";

$conn = new mysqli(
    $servername,
    $username,
    $dbpassword,
    $dbname
);

if ($conn->connect_error) {
    die("Database connection failed: " . $conn->connect_error);
}

$conn->set_charset("utf8mb4");

$message = "";
$message_type = "";


/* =========================================================
   PROCESS REGISTRATION
========================================================= */

if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST["save"])) {

    $name      = trim($_POST["name"] ?? "");
    $email     = trim($_POST["email"] ?? "");
    $phone     = trim($_POST["phone"] ?? "");

    $permanent = trim($_POST["permanent"] ?? "");
    $current   = trim($_POST["current"] ?? "");

    $district  = trim($_POST["district"] ?? "");
    $ward      = trim($_POST["ward"] ?? "");

    $user_password    = $_POST["password"] ?? "";
    $confirm_password = $_POST["confirm_password"] ?? "";


    /* Validate required fields */

    if (
        $name === "" ||
        $email === "" ||
        $phone === "" ||
        $district === "" ||
        $user_password === "" ||
        $confirm_password === ""
    ) {
        $message = "Please fill in all required fields.";
        $message_type = "error";

    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {

        $message = "Please enter a valid email address.";
        $message_type = "error";

    } elseif (!preg_match('/^[0-9]{10}$/', $phone)) {

        $message = "Enter a valid 10-digit phone number.";
        $message_type = "error";

    } elseif (strlen($user_password) < 6) {

        $message = "Password must contain at least 6 characters.";
        $message_type = "error";

    } elseif ($user_password !== $confirm_password) {

        $message = "Passwords do not match.";
        $message_type = "error";

    } else {

        /* Hash password before saving */

        $hashed_password = password_hash(
            $user_password,
            PASSWORD_DEFAULT
        );


        /* Insert registration details without Mandal */

        $stmt = $conn->prepare(
            "INSERT INTO users
            (
                name,
                email,
                phone,
                permanent_address,
                current_address,
                district,
                ward,
                password
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        );

        if ($stmt === false) {

            $message = "Unable to prepare registration. Please check your database table.";
            $message_type = "error";

        } else {

            /*
             * Seven string parameters and one integer/string ward value.
             * Ward is optional; save NULL when left empty.
             */

            $ward_value = ($ward === "") ? null : (int)$ward;

            $stmt->bind_param(
                "ssssssis",
                $name,
                $email,
                $phone,
                $permanent,
                $current,
                $district,
                $ward_value,
                $hashed_password
            );

            if ($stmt->execute()) {

                $message = "Your registration has been successfully completed!";
                $message_type = "success";

            } elseif ($stmt->errno === 1062) {

                $message = "This email is already registered. Please log in.";
                $message_type = "error";

            } else {

                $message = "Registration failed. Please check your database settings and try again.";
                $message_type = "error";
            }

            $stmt->close();
        }
    }
}
?>
