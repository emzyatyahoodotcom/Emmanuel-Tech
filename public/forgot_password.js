               /* fetch method post request for forgot password */

const forgetpasswordform = document.querySelector("#forgetpasswordform");
if (forgetpasswordform) {

forgetpasswordform.addEventListener("submit", async function (event) {
    event.preventDefault();
    console.log(forgetpasswordform)

    const email = forgetpasswordform.elements.email.value.trim();

    try {
        const response = await fetch("http://localhost:3000/forgot-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ 
                email: email
            })
        });

        const result = await response.json();

document.querySelector("#message").textContent = result.message;

} catch (error) {
    console.error(error);

document.querySelector("#message").textContent = "unable to connect to the server. Please try again.";

}
});
}