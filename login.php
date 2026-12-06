<?php
session_start();
include 'db.php';

$message = "";

if (isset($_POST['login'])) {

    $email = trim($_POST['email']);
    $password = $_POST['password'];

    $stmt = $conn->prepare(
        "SELECT id, name, email, password FROM users WHERE email = ? LIMIT 1"
    );

    $stmt->bind_param("s", $email);
    $stmt->execute();

    $result = $stmt->get_result();

    if ($result->num_rows === 1) {

        $user = $result->fetch_assoc();

        if (password_verify($password, $user['password'])) {

            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_email'] = $user['email'];

            header("Location: dashboard.php");
            exit();

        } else {

            $message = "Incorrect password.";

        }

    } else {

        $message = "Email address not found.";

    }

    $stmt->close();
}
?>

<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Login | The Village Administrator</title>

    <link rel="stylesheet" href="login.css">

    <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
    >

</head>

<body>

<div class="login-container">

    <div class="login-card">

        <div class="login-icon">
            <i class="fas fa-user"></i>
        </div>

        <h1>Welcome Back</h1>

        <p class="subtitle">
            Login to The Village Administrator
        </p>

        <?php if (!empty($message)): ?>

            <div class="error-message">
                <i class="fas fa-circle-exclamation"></i>
                <?php echo htmlspecialchars($message); ?>
            </div>

        <?php endif; ?>

        <form method="POST">

            <div class="form-group">

                <label for="email">
                    <i class="fas fa-envelope"></i>
                    Gmail
                </label>

                <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="example@gmail.com"
                    required
                >

            </div>


            <div class="form-group">

                <label for="password">
                    <i class="fas fa-lock"></i>
                    Password
                </label>

                <div class="password-box">

                    <input
                        type="password"
                        id="password"
                        name="password"
                        placeholder="Enter your password"
                        required
                    >

                    <button
                        type="button"
                        onclick="togglePassword()"
                    >
                        <i class="fas fa-eye" id="eye"></i>
                    </button>

                </div>

            </div>


            <button
                type="submit"
                name="login"
                class="login-btn"
            >
                <i class="fas fa-right-to-bracket"></i>
                Login
            </button>

        </form>


        <div class="signup-link">

            Don't have an account?

            <a href="signup.php">
                Create Account
            </a>

        </div>

        <div class="home-link">

            <a href="index.html">
                <i class="fas fa-house"></i>
                Back to Home
            </a>

        </div>

    </div>

</div>


<script>

function togglePassword() {

    const password =
        document.getElementById("password");

    const eye =
        document.getElementById("eye");

    if (password.type === "password") {

        password.type = "text";

        eye.classList.remove("fa-eye");
        eye.classList.add("fa-eye-slash");

    } else {

        password.type = "password";

        eye.classList.remove("fa-eye-slash");
        eye.classList.add("fa-eye");
    }
}

</script>

</body>
</html>
