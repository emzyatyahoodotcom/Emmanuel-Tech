


// Get the login form
const loginForm = document.querySelector(".secondform form");
console.log("login form found:", loginForm);

// Handle login form submission
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Get the login details
    const email = document.querySelector("#emailaddress").value.trim();
    const password = document.querySelector("#loginpassword").value;

    // Prepare login information
    const loginData = {
        email: email,
        password: password
    };

    try {
        // Send login information to the backend
        const response = await fetch("/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(loginData)
        });

        // Receive the server's response
        const result = await response.json();

       
        if (response.ok) {
    window.location.href = "/home.html";
} else {
    alert(result.message);
}

    } catch (error) {
        console.error("Login error:", error);
        alert("Unable to connect to the server. Please try again.");
    }
});