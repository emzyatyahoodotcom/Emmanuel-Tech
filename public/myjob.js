let Password = document.querySelector("#Password");
let button = document.querySelector(".showpassword button ");
button.addEventListener("click", function() {
    if (
        Password.type === "password") {
        Password.type = "text";
        button.textContent = "hide";
    }
    else {
        Password.type = "password";
        button.textContent = "show";
    }

});
let ConfirmPassword = document.querySelector("#ConfirmPassword");
let buttonSecond = document.querySelector(".second button");
buttonSecond.addEventListener("click", function() {
        if (ConfirmPassword.type === "password") {
        ConfirmPassword.type = "text";
        buttonSecond.textContent = "hide";
    }
    else {
        ConfirmPassword.type = "password";
        buttonSecond.textContent = "show";
    }});
/* registerForm.addEventListener("submit", function(event) {
    event.preventDefault();
    if (Password.value !== ConfirmPassword.value) {
        alert("passwords do not match");
        return;
    }
}); */
                                        /**privacyPolicy **/

let privacyPollicy = document.querySelector(".privacyPollicy");
let displayForm = document.querySelector(".displayForm");
privacyPollicy.addEventListener("click", function() {
    setTimeout(function () {
    displayForm.style.display = "block";
    }, 2000);
    history.pushState({privacyPolicy: true}, "", "#dialog");
    })
    window.addEventListener("popstate", function() {
        displayForm.style.display = "none";
    
});

                                        /*termsAndConditions */
let termsAndConditions = document.querySelector(".termsAndConditions");
let Conditions = document.querySelector(".Conditions");
Conditions.addEventListener("click", function() {
    setTimeout(function () {
        termsAndConditions.style.display = "block";
    }, 2000);
    history.pushState({termsAndCondition: true}, "", "#dialoge");
    })
    window.addEventListener("popstate", function() {
        termsAndConditions.style.display = "none";
});


                                       /**secondform */
let secondform = document.querySelector(".secondform");
let firstform = document.querySelector(".firstform");
let createaccount = document.querySelector("#createaccount");
let login = document.querySelector(".login");
login.addEventListener("click", function() {
    setTimeout(function () {
    firstform.style.display = "none";
    secondform.style.display = "flex";
    }, 2000);
     history.pushState({termsAndCondition: true}, "", "#dialoge");
})
window.addEventListener("popstate", function() {
    secondform.style.display = "none";
    firstform.style.display = "flex";
});
createaccount.addEventListener("click", function() {
    setTimeout(function () {
    secondform.style.display = "none";
    firstform.style.display = "flex";
    }, 2000);
})


let loginpass = document.querySelector(".loginpass");
let loginpassword = document.querySelector("#loginpassword");
let loginpassbutton = document.querySelector(".loginpass button");
loginpassbutton.addEventListener("click", function() {
        if (loginpassword.type === "password") {
        loginpassword.type = "text";
        loginpassbutton.textContent = "hide";
    }
    else {
        loginpassword.type = "password";
        loginpassbutton.textContent = "show";
    }});

    let loginForm = document.querySelector("#loginForm");

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    let formData = new FormData(loginForm);

    let response = await fetch("/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: formData.get("email"),
            password: formData.get("password")
        })
    });

    let result = await response.json();

    if (response.ok) {
        window.location.href = "/home.html";
    } else {
        alert(result.message);
    }

});

// Get the registration form
const registerForm = document.querySelector("#registerForm");

// Handle registration form submission
registerForm.addEventListener("submit", async function (event) {
    // Stop the browser from refreshing the page
    event.preventDefault();

    // Get the values entered into the form
    const fullName = document.querySelector("#FullName").value.trim();
    const email = document.querySelector("#EmailAddress").value.trim();
    const phone = document.querySelector("#PhoneNumber").value.trim();
    const password = document.querySelector("#Password").value;
    const confirmPassword = document.querySelector("#ConfirmPassword").value;
    const terms = document.querySelector("#checkbox").checked;

    // Prepare the information to send to the server
    const userData = {
        fullName: fullName,
        email: email,
        phone: phone,
        password: password,
        confirmPassword: confirmPassword,
        terms: terms
    };

    try {
        // Send the registration information to the backend
        const response = await fetch("/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        });

        // Receive the server's response
        const result = await response.json();

        // Check whether registration was successful
        if (response.ok) {
            alert(result.message);
            registerForm.reset();
        } else {
            alert(result.message);
        }

        
    } catch (error) {
        // Handle connection errors
        console.error("Registration error:", error);
        alert("Unable to connect to the server. Please try again.");
    }
});

                     /*  forgotpassword */

let forgotpassword = document.querySelector(".forgotpassword");
if (forgotpassword) {
forgotpassword.addEventListener("click", function (event) {
    event.preventDefault();

    setTimeout( function () {
        window.location.href = "forgot_password.html";
    },3000);
          });
}
  