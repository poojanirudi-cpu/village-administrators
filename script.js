// Example: simple alert when clicking login
document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.querySelector(".signup-login");
  loginBtn.addEventListener("click", () => {
    alert("Login/Signup functionality coming soon!");
  });
});
document.getElementById("signupForm").addEventListener("submit", function(e) {
  e.preventDefault();
  alert("Your login has been successful!");
  window.location.href = "login.html"; // Redirect to login page
});
