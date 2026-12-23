//PASSWORD VISILITY TOGGLE
let btns = document.querySelectorAll(".btn");
btns.forEach( function (btn) {

btn.addEventListener("click", function() {
    const newpassword = btn.previousElementSibling;
    if (newpassword.type === "password") {
        newpassword.type = "text";
        btn.textContent = "hide";
    }
    else {
        newpassword.type = "password";
        btn.textContent = "show";
    }
    });
});

// 2. SELECT THE FORM AND MESSAGE ELEMENT

const newpasswordform = document.querySelector("#newpasswordform");
const message = document.querySelector("#message");


// 3. COLLECT THE RESET TOKEN FROM THE URL

const token = new URLSearchParams(window.location.search).get("token");


// 4. CHECK WHETHER THE RESET LINK HAS A TOKEN

if (!token) {
    message.textContent = "Invalid or missing reset link.";
    newpasswordform.querySelector(".submit").disabled = true;
}


// 5. HANDLE FORM SUBMISSION

newpasswordform.addEventListener("submit", async function (event) {
    event.preventDefault();

    const password = newpasswordform.elements.newpassword.value;
    const confirmPassword = newpasswordform.elements.confirmnewpassword.value;

    // Check whether both passwords match
    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    try {
        // Send the token and new password to the backend
        const response = await fetch("/reset-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                token: token,
                password: password
            })
        });

        const result = await response.json();

        message.textContent = result.message;

        // Clear the form after a successful password reset
        if (response.ok) {
            newpasswordform.reset();

            btns.forEach(function (btn) {
                btn.textContent = "show";
            });
        }

    } catch (error) {
        console.error(error);
        message.textContent = "Unable to connect to the server. Please try again.";
    }
});