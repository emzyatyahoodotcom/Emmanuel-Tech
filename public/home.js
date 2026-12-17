           /*home.html*/
let carousel = document.querySelector("#carousel");
let track = document.querySelector("#carouselTrack");
let dots = document.querySelectorAll(".dot");
let heading = document.querySelector(".heading");

let originalCards = [...track.children];
let totalCards = originalCards.length;

let currentIndex = 1;
let carouselTimer;

const pauseTime = 3000;

/* clone first and last child */
const firstClone = originalCards[0].cloneNode(true);
const lastClone = originalCards[totalCards - 1].cloneNode(true);

track.appendChild(firstClone);
track.insertBefore(lastClone, track.firstChild);

 /*Get card movement distance*/
 function getStep() {
    const card = track.children[0];
    const style = getComputedStyle(track);
    const gap = parseFloat(style.columnGap);
    return card.getBoundingClientRect().width + gap;
 }

 /* move track*/
 function moveTrack(animate = true) {
    track.style.transition = animate
    ? "transform 650ms ease-in-out"
    : "none";

    const distance = getStep() * currentIndex;

    track.style.transform = 
    `translateX(-${distance}px)`;
 }

  /* update dot */
function updateDots() {
    dots.forEach((dot, index) => {
        dot.classList.toggle("active",
            index === (currentIndex - 1 + totalCards) % totalCards
        );
    }); 
}

/* show cards */
function showCard(index) {
    currentIndex = index;
    moveTrack(true);
    updateDots();
}

/* infinite loop */
track.addEventListener("transitionend", () => {
    if (currentIndex === totalCards + 1) {

        currentIndex = 1;
        moveTrack(false);
    }
    if (currentIndex === 0) {
        currentIndex = totalCards;
        moveTrack(false);
    }
});

/* autoplay */
function startCarousel() {

    clearTimeout(carouselTimer);
    carouselTimer = setTimeout(() => {
        showCard(currentIndex + 1);
        startCarousel();
    }, pauseTime)
}

/* reset autoplay after manual swipe */
function restartCarousel() {
    clearTimeout(carouselTimer);
    startCarousel();
}


/* swipe support */
let startx = 0;
let endx = 0;
let isDragging = false;
let suppressClick = false;

carousel.addEventListener("pointerdown", (event) => {
    startx = event.clientx;
    endx = startx;
    isDragging = true;

    carousel.setPointerCapture(event.pointerId);
});

carousel.addEventListener("pointermove", (event) => {
    if (!isDragging) return;
    endx = event.clientx;
});

carousel.addEventListener("pointerup", () => {
    if (!isDragging) return;
    isDragging = false;

    const difference = startx - endx;
    if (Math.abs(difference) > 50) {
        suppressClick = true;

        if (difference > 0) {
            showCard(currentIndex + 1);
        }
        else {
            showCard(currentIndex - 1);
        }
        restartCarousel();
    }
});


carousel.addEventListener("pointercancel", () => {
    isDragging = false;
})

/* prevent click after swiping */
carousel.addEventListener("click", (event) => {
    if (suppressClick) {
        event.preventDefault();
        event.stopPropagation();

        suppressClick = false;
    }
}, true);

/* keep positiion correct on resize */
window.addEventListener("resize", () => {
    moveTrack(false);
});

/* initial position */
moveTrack(false);
startCarousel();



// get the logout button
const logoutButton = document.querySelector(".logout");

// handle logout button click
logoutButton.addEventListener("click", async function () {
    try {
        const response = await fetch("/logout", {
            method: "post"
        });

        const result = await response.json();
        if (response.ok) {
            window.location.href = "/";
        }
            else {
                alert(result.message);
            }
        }
        catch (error) {
            console.error("Logout error:", error);
            alert("Unable to log out. Please try again.");
        }
});