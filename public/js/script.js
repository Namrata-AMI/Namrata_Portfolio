
/* =========================================
   GRIT BY NAMRATA
   SMOOTH HORIZONTAL WORKS GALLERY
========================================= */

function initWorksGalleries() {

    if (!window.gsap || !window.ScrollTrigger) {
        console.error("GSAP or ScrollTrigger is missing.");
        return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    gsap.registerPlugin(ScrollTrigger);

    // Remove previous Works animations before rebuilding
    ScrollTrigger.getAll().forEach(trigger => {
        if (trigger.vars.id?.startsWith("works-category-")) {
            trigger.kill();
        }
    });

    gsap.utils.toArray(".project-category").forEach((category, index) => {

        const gallery = category.querySelector(".works-gallery");
        const track = category.querySelector(".works-track");

        if (!gallery || !track) return;

        const getDistance = () => {
            return Math.max(
                0,
                track.scrollWidth - gallery.clientWidth
            );
        };

        // Reset previous transform before measuring
        gsap.set(track, { x: 0 });

        if (getDistance() <= 2) {
            console.warn(`Category ${index + 1}: no horizontal overflow.`);
            return;
        }

        gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",

            scrollTrigger: {
                id: `works-category-${index}`,
                trigger: category,

                start: "top top",

                end: () => `+=${getDistance() * 1.55}`,

                pin: true,
                pinSpacing: true,

                scrub: 0.6,
                anticipatePin: 1,

                invalidateOnRefresh: true
            }
        });

    });

    ScrollTrigger.refresh();
}

// Wait until the page and its images have loaded
window.addEventListener("load", () => {
    initWorksGalleries();
    initAboutReveal();
    initManifestoReveal();
}, { once: true });


// Recalculate when the browser is resized
let resizeTimer;

window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
        ScrollTrigger.refresh();
    }, 250);
});


















/* =========================================
   ABOUT SECTION — SCROLL REVEAL
========================================= */

function initAboutReveal() {

    if (!window.gsap || !window.ScrollTrigger) return;

    const gsap = window.gsap;

    gsap.registerPlugin(window.ScrollTrigger);

    const about = document.querySelector(".about-section");

    if (!about) return;

    // Animate the top label
    gsap.from(".about-topline", {
        y: 35,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
            trigger: about,
            start: "top 80%",
            toggleActions: "play none none none"
        }
    });

    // Animate the introduction
    gsap.from(".about-intro > *", {
        y: 55,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".about-intro",
            start: "top 78%",
            toggleActions: "play none none none"
        }
    });

    // Slide in the right-side details
    gsap.from(".about-detail-item", {
        x: 65,
        opacity: 0,
        duration: 0.9,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".about-details",
            start: "top 78%",
            toggleActions: "play none none none"
        }
    });

    // Reveal technology tags
    gsap.from(".about-tools-list span", {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
            trigger: ".about-tools",
            start: "top 85%",
            toggleActions: "play none none none"
        }
    });

}








/* =========================================
   MANIFESTO — WORDS REVEAL ON SCROLL
========================================= */

function initManifestoReveal() {

    if (!window.gsap || !window.ScrollTrigger) return;

    const gsap = window.gsap;
    const section = document.querySelector(".manifesto-section");

    if (!section) return;

    gsap.to(section.querySelectorAll(".manifesto-word"), {
        opacity: 1,
        y: 0,
        stagger: 0.12,
        ease: "none",

        scrollTrigger: {
            trigger: section,
            start: "top 75%",
            end: "bottom 30%",
            scrub: 1
        }
    });
}
