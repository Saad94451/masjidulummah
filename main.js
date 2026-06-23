document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // 1. DYNAMIC NEXT PRAYER COUNTDOWN TIMER
    // ==========================================
    const prayerTimes = [
        { name: "Fajr", time: "05:00", adhan: "04:45", display: "5:00 AM" },
        { name: "Dhuhr", time: "12:45", adhan: "12:30", display: "12:45 PM" },
        { name: "Asr", time: "17:00", adhan: "16:45", display: "5:00 PM" },
        { name: "Maghrib", time: "19:15", adhan: "19:15", display: "Sunset" },
        { name: "Isha", time: "20:30", adhan: "20:15", display: "8:30 PM" }
    ];

    const prayerTimerEl = document.querySelector(".time");
    const nextPrayerNameEl = document.querySelector(".next-card h2");
    const nextPrayerFootEl = document.querySelector(".next-foot span:first-child");

    function updateNextPrayerTimer() {
        if (!prayerTimerEl) return;

        const now = new Date();
        const currentHours = now.getHours();
        const currentMinutes = now.getMinutes();
        const currentSeconds = now.getSeconds();
        const currentTimeInSeconds = (currentHours * 3600) + (currentMinutes * 60) + currentSeconds;

        let nextPrayer = null;
        let nextPrayerTimeInSeconds = 0;
        let isNextDay = false;

        // Determine if it is Friday (Day 5) for Jumu'ah overriding Dhuhr
        const isFriday = now.getDay() === 5;
        const targetPrayers = prayerTimes.map(p => {
            if (isFriday && p.name === "Dhuhr") {
                return { name: "Jumu'ah", time: "13:15", adhan: "12:45", display: "1:15 PM" };
            }
            return p;
        });

        // Find the next prayer today
        for (let p of targetPrayers) {
            const [hours, minutes] = p.time.split(":").map(Number);
            const timeSeconds = (hours * 3600) + (minutes * 60);

            if (timeSeconds > currentTimeInSeconds) {
                nextPrayer = p;
                nextPrayerTimeInSeconds = timeSeconds;
                break;
            }
        }

        // If no prayer is left today, the next prayer is Fajr tomorrow
        if (!nextPrayer) {
            nextPrayer = targetPrayers[0];
            const [hours, minutes] = nextPrayer.time.split(":").map(Number);
            nextPrayerTimeInSeconds = (hours * 3600) + (minutes * 60) + (24 * 3600); // Add 24 hours
            isNextDay = true;
        }

        // Calculate difference
        let diffSeconds = nextPrayerTimeInSeconds - currentTimeInSeconds;

        const hoursLeft = Math.floor(diffSeconds / 3600);
        diffSeconds %= 3600;
        const minutesLeft = Math.floor(diffSeconds / 60);
        const secondsLeft = diffSeconds % 60;

        // Format times
        const displayHours = String(hoursLeft).padStart(2, "0");
        const displayMinutes = String(minutesLeft).padStart(2, "0");
        const displaySeconds = String(secondsLeft).padStart(2, "0");

        prayerTimerEl.textContent = `${displayHours}:${displayMinutes}:${displaySeconds}`;

        if (nextPrayerNameEl) {
            nextPrayerNameEl.textContent = nextPrayer.name;
        }
        if (nextPrayerFootEl) {
            nextPrayerFootEl.textContent = nextPrayer.display;
        }

        // Dynamically highlight row in Today's prayer table
        const rowElements = document.querySelectorAll(".rows .row");
        if (rowElements.length > 0) {
            rowElements.forEach(row => {
                row.classList.remove("active");
                const rowHeader = row.querySelector("b");
                if (rowHeader && rowHeader.textContent === nextPrayer.name) {
                    row.classList.add("active");
                }
            });
        }
    }

    // Run prayer clock tick
    if (prayerTimerEl) {
        updateNextPrayerTimer();
        setInterval(updateNextPrayerTimer, 1000);
    }


    // ==========================================
    // 2. FOOTER HADITH CAROUSEL
    // ==========================================
    const quotes = [
        { text: '"The best among you are those who learn the Qur\'an and teach it."', source: "Prophet Muhammad (ﷺ) [Bukhari]" },
        { text: '"Establish prayer and give zakah and bow with those who bow."', source: "Surah Al-Baqarah 2:43" },
        { text: '"Cleanliness is half of faith."', source: "Prophet Muhammad (ﷺ) [Muslim]" },
        { text: '"Allah does not look at your appearance or wealth, but at your hearts and deeds."', source: "Prophet Muhammad (ﷺ) [Muslim]" },
        { text: '"The most beloved of deeds to Allah are those that are most consistent, even if small."', source: "Prophet Muhammad (ﷺ) [Bukhari]" },
        { text: '"None of you truly believes until he loves for his brother what he loves for himself."', source: "Prophet Muhammad (ﷺ) [Bukhari]" },
        { text: '"He who builds a mosque for Allah, Allah will build for him a house in Paradise."', source: "Prophet Muhammad (ﷺ) [Bukhari & Muslim]" }
    ];

    const quoteTextEl = document.querySelector(".footer-quote-text");
    const quoteSourceEl = document.querySelector(".footer-quote-box h5 span");
    let quoteIndex = 0;

    function rotateQuotes() {
        if (!quoteTextEl) return;
        
        quoteTextEl.style.opacity = 0;
        setTimeout(() => {
            quoteIndex = (quoteIndex + 1) % quotes.length;
            quoteTextEl.textContent = quotes[quoteIndex].text;
            if (quoteSourceEl) {
                quoteSourceEl.textContent = quotes[quoteIndex].source;
            }
            quoteTextEl.style.opacity = 1;
        }, 300);
    }

    if (quoteTextEl) {
        setInterval(rotateQuotes, 10000); // Rotate every 10 seconds
    }


    // ==========================================
    // 3. FAQ ACCORDION TOGGLER
    // ==========================================
    const faqHeaders = document.querySelectorAll(".faq-header");
    faqHeaders.forEach(header => {
        header.addEventListener("click", () => {
            const item = header.parentElement;
            const body = item.querySelector(".faq-body");
            const isOpen = item.classList.contains("open");

            // Close all items
            document.querySelectorAll(".faq-item").forEach(i => {
                i.classList.remove("open");
                i.querySelector(".faq-body").style.maxHeight = null;
            });

            // Toggle clicked item
            if (!isOpen) {
                item.classList.add("open");
                body.style.maxHeight = body.scrollHeight + "px";
            }
        });
    });


    // ==========================================
    // 4. EVENT FILTERS
    // ==========================================
    const filterButtons = document.querySelectorAll(".btn-filter");
    const eventItems = document.querySelectorAll(".event-item");

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const filterValue = btn.getAttribute("data-filter");

            eventItems.forEach(item => {
                if (filterValue === "all" || item.getAttribute("data-category") === filterValue) {
                    item.style.display = "grid";
                } else {
                    item.style.display = "none";
                }
            });
        });
    });


    // ==========================================
    // 5. MADRASAH CURRICULUM TABS
    // ==========================================
    const tabButtons = document.querySelectorAll(".tab-btn");
    const tabContents = document.querySelectorAll(".tab-content");

    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            tabButtons.forEach(b => b.classList.remove("active"));
            tabContents.forEach(c => c.classList.remove("active"));

            btn.classList.add("active");
            const tabId = btn.getAttribute("data-tab");
            const targetContent = document.getElementById(tabId);
            if (targetContent) {
                targetContent.classList.add("active");
            }
        });
    });


    // ==========================================
    // 6. DONATION WIDGET INTERACTION
    // ==========================================
    const amountButtons = document.querySelectorAll(".amount-btn");
    const customAmountInput = document.querySelector("#custom-donation-amount");
    const freqButtons = document.querySelectorAll(".freq-btn");
    const projectSelect = document.querySelector("#donation-project");
    const donationForm = document.querySelector("#donation-form");
    const donationSuccess = document.querySelector("#donation-success");

    amountButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            amountButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            if (customAmountInput) {
                customAmountInput.value = btn.getAttribute("data-amount");
            }
        });
    });

    if (customAmountInput) {
        customAmountInput.addEventListener("input", () => {
            amountButtons.forEach(b => b.classList.remove("active"));
        });
    }

    freqButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            freqButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
        });
    });


    // ==========================================
    // 7. MODALS (EVENT REGISTRATION)
    // ==========================================
    const modal = document.querySelector(".modal");
    const modalClose = document.querySelector(".modal-close");
    const registerButtons = document.querySelectorAll(".btn-register-trigger");
    const eventNameInput = document.querySelector("#register-event-name");
    const eventHeadingEl = document.querySelector("#modal-event-title");
    const registerForm = document.querySelector("#register-form");
    const registerSuccess = document.querySelector("#register-success");

    registerButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const eventTitle = btn.getAttribute("data-event-title") || "Community Event";
            if (eventNameInput) eventNameInput.value = eventTitle;
            if (eventHeadingEl) eventHeadingEl.textContent = eventTitle;
            if (modal) modal.classList.add("open");
        });
    });

    if (modalClose) {
        modalClose.addEventListener("click", () => {
            if (modal) modal.classList.remove("open");
            if (registerSuccess) registerSuccess.style.display = "none";
            if (registerForm) registerForm.style.display = "block";
        });
    }

    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.classList.remove("open");
                if (registerSuccess) registerSuccess.style.display = "none";
                if (registerForm) registerForm.style.display = "block";
            }
        });
    }


    // ==========================================
    // 8. INTERACTIVE FORM HANDLERS
    // ==========================================
    
    // Donation Form
    if (donationForm) {
        donationForm.addEventListener("submit", (e) => {
            e.preventDefault();
            donationForm.style.display = "none";
            if (donationSuccess) {
                const amount = customAmountInput ? customAmountInput.value : "25";
                const project = projectSelect ? projectSelect.options[projectSelect.selectedIndex].text : "General Fund";
                donationSuccess.querySelector("span").innerHTML = `JazakAllahu Khairan! Your donation of <strong>$${amount}</strong> for the <strong>${project}</strong> has been processed successfully. May Allah reward you.`;
                donationSuccess.style.display = "flex";
            }
        });
    }

    // Event Registration Form
    if (registerForm) {
        registerForm.addEventListener("submit", (e) => {
            e.preventDefault();
            registerForm.style.display = "none";
            if (registerSuccess) {
                registerSuccess.style.display = "flex";
            }
        });
    }

    // Generic Forms (Madrasah Admission, Service Request, Newsletter, Volunteers, Contact)
    const genericForms = document.querySelectorAll(".interactive-form");
    genericForms.forEach(form => {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const successEl = form.nextElementSibling;
            form.style.display = "none";
            if (successEl && successEl.classList.contains("alert-success")) {
                successEl.style.display = "flex";
            }
        });
    });

    // Newsletter Quick Signup
    const newsletterForms = document.querySelectorAll(".newsletter-form");
    newsletterForms.forEach(form => {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const input = form.querySelector("input");
            if (input && input.value) {
                input.value = "";
                input.placeholder = "JazakAllahu Khairan!";
                const button = form.querySelector("button");
                if (button) {
                    button.textContent = "Saved";
                    button.disabled = true;
                    button.style.background = "#e6c46d";
                }
            }
        });
    });


    // ==========================================
    // 9. BACK-TO-TOP BUTTON SCROLLER
    // ==========================================
    const backToTopBtn = document.createElement("div");
    backToTopBtn.className = "back-to-top";
    backToTopBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    document.body.appendChild(backToTopBtn);

    window.addEventListener("scroll", () => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add("visible");
        } else {
            backToTopBtn.classList.remove("visible");
        }
    });

    backToTopBtn.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });


    // ==========================================
    // 10. MEDIA PAGE TABS NAVIGATION
    // ==========================================
    const mediaTabs = document.querySelectorAll(".gallery-tabs .tab-btn");
    const mediaGrids = document.querySelectorAll(".media-content-grid");

    mediaTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            mediaTabs.forEach(t => t.classList.remove("active"));
            mediaGrids.forEach(g => g.style.display = "none");

            tab.classList.add("active");
            const gridId = tab.getAttribute("data-grid");
            const targetGrid = document.getElementById(gridId);
            if (targetGrid) {
                // If grid is table or flex, set it appropriately, otherwise grid
                targetGrid.style.display = gridId === "audio-lectures" ? "block" : "grid";
            }
        });
    });
});
