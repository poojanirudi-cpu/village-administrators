
<?php
ini_set('display_errors', '1');
ini_set('display_startup_errors', '1');
error_reporting(E_ALL);

require_once 'db.php';

$message = "";
$message_type = "";

if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST["save"])) {

    $name = trim($_POST["name"] ?? "");
    $email = trim($_POST["email"] ?? "");
    $phone = trim($_POST["phone"] ?? "");
    $permanent = trim($_POST["permanent"] ?? "");
    $current = trim($_POST["current"] ?? "");
    $district = trim($_POST["district"] ?? "");
    $ward_input = trim($_POST["ward"] ?? "");
    $password = $_POST["password"] ?? "";
    $confirm_password = $_POST["confirm_password"] ?? "";

    if (
        $name === "" ||
        $email === "" ||
        $phone === "" ||
        $district === "" ||
        $password === "" ||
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

    } elseif (strlen($password) < 6) {
        $message = "Password must contain at least 6 characters.";
        $message_type = "error";

    } elseif ($password !== $confirm_password) {
        $message = "Passwords do not match.";
        $message_type = "error";

    } elseif (
        $ward_input !== "" &&
        (!ctype_digit($ward_input) || (int)$ward_input < 1)
    ) {
        $message = "Enter a valid ward number.";
        $message_type = "error";

    } else {

        $ward = ($ward_input === "") ? null : (int)$ward_input;

        // Check whether the email is already registered.
        $check = $conn->prepare(
            "SELECT id FROM users WHERE email = ?"
        );

        if (!$check) {
            $message = "Unable to check the email. Please check your database.";
            $message_type = "error";

        } else {
            $check->bind_param("s", $email);

            if (!$check->execute()) {
                $message = "Unable to check the email.";
                $message_type = "error";

            } else {
                $check->store_result();

                if ($check->num_rows > 0) {
                    $message = "This email is already registered.";
                    $message_type = "error";

                } else {
                    $hashed_password = password_hash(
                        $password,
                        PASSWORD_DEFAULT
                    );

                    $stmt = $conn->prepare(
                        "INSERT INTO users
                        (name, email, phone, permanent_address,
                         current_address, district, ward, password)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
                    );

                    if (!$stmt) {
                        $message = "Unable to prepare registration. Check your users table.";
                        $message_type = "error";

                    } else {
                        $stmt->bind_param(
                            "ssssssis",
                            $name,
                            $email,
                            $phone,
                            $permanent,
                            $current,
                            $district,
                            $ward,
                            $hashed_password
                        );

                        if ($stmt->execute()) {
                            $message = "Registration successful! You can now log in.";
                            $message_type = "success";
                        } else {
                            if ($stmt->errno === 1062) {
                                $message = "This email is already registered.";
                            } else {
                                $message = "Registration failed. Please check your database table.";
                            }

                            $message_type = "error";
                        }

                        $stmt->close();
                    }
                }
            }

            $check->close();
        }
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Village Administrator - Sign Up</title>

    <link rel="stylesheet" href="signup.css">
</head>

<body>

    <div class="signup-container">

        <h2>Create Your Account</h2>
        <p class="subtitle">
            Join The Village Administrators community
        </p>

        <?php if ($message !== ""): ?>
            <div class="message <?php echo htmlspecialchars($message_type); ?>"
                 role="alert">
                <?php echo htmlspecialchars($message); ?>
            </div>
        <?php endif; ?>

        <form action="signup.php" method="POST">

            <label for="name">Full Name *</label>
            <input
                type="text"
                id="name"
                name="name"
                maxlength="100"
                autocomplete="name"
                required
            >

            <label for="email">Email Address *</label>
            <input
                type="email"
                id="email"
                name="email"
                maxlength="150"
                autocomplete="email"
                required
            >

            <label for="phone">Phone Number *</label>
            <input
                type="tel"
                id="phone"
                name="phone"
                pattern="[0-9]{10}"
                maxlength="10"
                inputmode="numeric"
                placeholder="Enter 10-digit phone number"
                autocomplete="tel"
                required
            >

            <label for="permanent">Permanent Address</label>
            <textarea
                id="permanent"
                name="permanent"
                rows="3"
                autocomplete="street-address"
            ></textarea>

            <label for="current">Current Address</label>
            <textarea
                id="current"
                name="current"
                rows="3"
            ></textarea>

            <label for="district">District *</label>
            <select id="district" name="district" required>
                <option value="">Select District</option>
                <option value="Adilabad">Adilabad</option>
                <option value="Bhadradri Kothagudem">Bhadradri Kothagudem</option>
                <option value="Hanumakonda">Hanumakonda</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Jagtial">Jagtial</option>
                <option value="Jangaon">Jangaon</option>
                <option value="Jayashankar Bhupalpally">Jayashankar Bhupalpally</option>
                <option value="Jogulamba Gadwal">Jogulamba Gadwal</option>
                <option value="Kamareddy">Kamareddy</option>
                <option value="Karimnagar">Karimnagar</option>
                <option value="Khammam">Khammam</option>
                <option value="Kumuram Bheem Asifabad">Kumuram Bheem Asifabad</option>
                <option value="Mahabubabad">Mahabubabad</option>
                <option value="Mahabubnagar">Mahabubnagar</option>
                <option value="Mancherial">Mancherial</option>
                <option value="Medak">Medak</option>
                <option value="Medchal-Malkajgiri">Medchal-Malkajgiri</option>
                <option value="Mulugu">Mulugu</option>
                <option value="Nagarkurnool">Nagarkurnool</option>
                <option value="Nalgonda">Nalgonda</option>
                <option value="Narayanpet">Narayanpet</option>
                <option value="Nirmal">Nirmal</option>
                <option value="Nizamabad">Nizamabad</option>
                <option value="Peddapalli">Peddapalli</option>
                <option value="Rajanna Sircilla">Rajanna Sircilla</option>
                <option value="Rangareddy">Rangareddy</option>
                <option value="Sangareddy">Sangareddy</option>
                <option value="Siddipet">Siddipet</option>
                <option value="Suryapet">Suryapet</option>
                <option value="Vikarabad">Vikarabad</option>
                <option value="Wanaparthy">Wanaparthy</option>
                <option value="Warangal">Warangal</option>
                <option value="Yadadri Bhuvanagiri">Yadadri Bhuvanagiri</option>
            </select>

            <label for="ward">Ward Number (Optional)</label>
            <input
                type="number"
                id="ward"
                name="ward"
                min="1"
                step="1"
                placeholder="Enter ward number"
            >

            <label for="password">Create Password *</label>
            <input
                type="password"
                id="password"
                name="password"
                minlength="6"
                autocomplete="new-password"
                required
            >

            <label for="confirm_password">Confirm Password *</label>
            <input
                type="password"
                id="confirm_password"
                name="confirm_password"
                minlength="6"
                autocomplete="new-password"
                required
            >

            <button type="submit" name="save" value="1">
                Save and Submit
            </button>

        </form>

        <p class="login-link">
            Already have an account?
            <a href="login.php">Login</a>
        </p>

    </div>

</body>
</html>
```

