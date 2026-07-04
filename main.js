document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // 1. DYNAMIC NEXT PRAYER COUNTDOWN TIMER & LIVE API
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
    // Real-time Prayer Times Fetching (Aladhan API)
    // ==========================================
    const CACHE_KEY_TIMES = "masjid_prayer_times";
    const CACHE_KEY_DATE = "masjid_prayer_date";

    function getTodayString() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    function formatTime12h(timeStr) {
        if (!timeStr) return "—";
        const cleanTime = timeStr.split(" ")[0];
        const [hoursStr, minutesStr] = cleanTime.split(":");
        const hours = parseInt(hoursStr);
        const ampm = hours >= 12 ? "PM" : "AM";
        const displayHours = hours % 12 || 12;
        return `${displayHours}:${minutesStr} ${ampm}`;
    }

    function addMinutesToTime(timeStr, minsToAdd) {
        const cleanTime = timeStr.split(" ")[0];
        const [hoursStr, minutesStr] = cleanTime.split(":");
        let hours = parseInt(hoursStr);
        let minutes = parseInt(minutesStr);
        
        minutes += minsToAdd;
        if (minutes >= 60) {
            hours += Math.floor(minutes / 60);
            minutes = minutes % 60;
        }
        hours = hours % 24;
        
        const hStr = String(hours).padStart(2, "0");
        const mStr = String(minutes).padStart(2, "0");
        return `${hStr}:${mStr}`;
    }

    function applyFetchedTimings(data) {
        const timings = data.timings;
        const hijri = data.date.hijri;

        // 1. Update the in-memory array for next prayer countdown
        prayerTimes[0].time = addMinutesToTime(timings.Fajr, 15);
        prayerTimes[0].adhan = timings.Fajr;
        prayerTimes[0].display = formatTime12h(prayerTimes[0].time);

        prayerTimes[1].time = addMinutesToTime(timings.Dhuhr, 15);
        prayerTimes[1].adhan = timings.Dhuhr;
        prayerTimes[1].display = formatTime12h(prayerTimes[1].time);

        prayerTimes[2].time = addMinutesToTime(timings.Asr, 15);
        prayerTimes[2].adhan = timings.Asr;
        prayerTimes[2].display = formatTime12h(prayerTimes[2].time);

        prayerTimes[3].time = addMinutesToTime(timings.Maghrib, 10);
        prayerTimes[3].adhan = timings.Maghrib;
        prayerTimes[3].display = formatTime12h(prayerTimes[3].time);

        prayerTimes[4].time = addMinutesToTime(timings.Isha, 15);
        prayerTimes[4].adhan = timings.Isha;
        prayerTimes[4].display = formatTime12h(prayerTimes[4].time);

        // Run countdown update immediately with new timings
        updateNextPrayerTimer();

        // 2. Update UI tables (homepage and prayer-times page)
        const fajrAdhan = formatTime12h(timings.Fajr);
        const sunrise = formatTime12h(timings.Sunrise);
        const dhuhrAdhan = formatTime12h(timings.Dhuhr);
        const asrAdhan = formatTime12h(timings.Asr);
        const maghribAdhan = formatTime12h(timings.Maghrib);
        const ishaAdhan = formatTime12h(timings.Isha);

        // Update Homepage Rows (single span per row)
        const homepageRows = document.querySelectorAll(".rows .row");
        homepageRows.forEach(row => {
            const nameEl = row.querySelector("b");
            if (!nameEl) return;
            const name = nameEl.textContent.trim();
            const spans = row.querySelectorAll("span");
            if (spans.length < 1) return;

            if (name === "Fajr") {
                spans[0].textContent = fajrAdhan;
            } else if (name === "Dhuhr") {
                spans[0].textContent = dhuhrAdhan;
            } else if (name === "Asr") {
                spans[0].textContent = asrAdhan;
            } else if (name === "Maghrib") {
                spans[0].textContent = maghribAdhan;
            } else if (name === "Isha") {
                spans[0].textContent = ishaAdhan;
            }
        });

        // Update Timetable Page Rows (spans[1] is the time column)
        const timetableRows = document.querySelectorAll(".timetable .time-line:not(.header)");
        timetableRows.forEach(row => {
            const spanFirst = row.querySelector("span:first-child");
            if (!spanFirst) return;
            const text = spanFirst.textContent.trim();
            const spans = row.querySelectorAll("span");
            if (spans.length < 2) return;

            if (text.includes("Fajr")) {
                spans[1].textContent = fajrAdhan;
            } else if (text.includes("Sunrise")) {
                spans[1].textContent = sunrise;
            } else if (text.includes("Dhuhr")) {
                spans[1].textContent = dhuhrAdhan;
            } else if (text.includes("Asr")) {
                spans[1].textContent = asrAdhan;
            } else if (text.includes("Maghrib")) {
                spans[1].textContent = maghribAdhan;
            } else if (text.includes("Isha")) {
                spans[1].textContent = ishaAdhan;
            }
        });

        // 3. Update scrolling marquees (all pages)
        const marquees = document.querySelectorAll(".prayer-announcement .announcement-item");
        marquees.forEach(item => {
            if (item.textContent.includes("Namaz Timings:")) {
                item.innerHTML = `<i class="fa-solid fa-mosque"></i> Namaz Timings: Fajr ${fajrAdhan} | Dhuhr ${dhuhrAdhan} | Asr ${asrAdhan} | Maghrib ${maghribAdhan} | Isha ${ishaAdhan} | Jumu'ah 1:15 PM`;
            }
        });

        // 4. Update Hijri Dates
        if (hijri) {
            const hijriString = `${hijri.day} ${hijri.month.en} ${hijri.year}`;
            const weekday = hijri.weekday?.en || "";
            
            const hijriElements = document.querySelectorAll(".hijri");
            hijriElements.forEach(el => {
                if (el.textContent.includes("|")) {
                    el.textContent = `${hijriString} AH | ${weekday}`;
                } else {
                    el.textContent = `${hijriString} AH`;
                }
            });

            const nextFootFooters = document.querySelectorAll(".next-foot");
            nextFootFooters.forEach(foot => {
                const spans = foot.querySelectorAll("span");
                if (spans.length >= 3) {
                    spans[2].textContent = `${hijriString} AH`;
                }
            });
        }

        console.log("🕌 [Masjid App] Applied Prayer Timings:", {
            Fajr: fajrAdhan,
            Sunrise: sunrise,
            Dhuhr: dhuhrAdhan,
            Asr: asrAdhan,
            Maghrib: maghribAdhan,
            Isha: ishaAdhan,
            HijriDate: hijri ? `${hijri.day} ${hijri.month.en} ${hijri.year} AH (${hijri.weekday?.en})` : "N/A"
        });
    }
    const CACHE_KEY_SOURCE = "masjid_prayer_source";

    async function loadLivePrayerTimes() {
        console.log("🕌 [Masjid App] Initializing prayer times manager...");
        
        const cachedDate = localStorage.getItem(CACHE_KEY_DATE);
        const cachedTimes = localStorage.getItem(CACHE_KEY_TIMES);
        const cachedSource = localStorage.getItem(CACHE_KEY_SOURCE);
        const todayStr = getTodayString();
        
        // Only load from cache if it was successfully "detected" for today
        if (cachedDate === todayStr && cachedTimes && cachedSource === "detected") {
            try {
                const parsed = JSON.parse(cachedTimes);
                console.log("🕌 [Masjid App] Found valid cached timings for today (" + todayStr + ")");
                applyFetchedTimings(parsed);
                return;
            } catch (e) {
                console.error("🕌 [Masjid App] Cache parsing error, cleaning cache:", e);
                localStorage.removeItem(CACHE_KEY_TIMES);
                localStorage.removeItem(CACHE_KEY_DATE);
                localStorage.removeItem(CACHE_KEY_SOURCE);
            }
        }

        console.log("🕌 [Masjid App] No valid 'detected' cache found. Attempting to retrieve live location...");

        // Layer 1: Try Browser Geolocation first (accurate, bypassing tracker blockers)
        if (navigator.geolocation) {
            console.log("🕌 [Masjid App] Requesting browser geolocation...");
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    console.log("🕌 [Masjid App] Geolocation approved. Coordinates:", lat, lon);
                    await fetchPrayerTimesFromAPI(lat, lon, "Browser Geolocation");
                },
                async (geoError) => {
                    console.warn("🕌 [Masjid App] Geolocation denied or failed (Code: " + geoError.code + "). Trying IP lookup...");
                    await fallbackToIPLookup();
                },
                { enableHighAccuracy: false, timeout: 4000 }
            );
        } else {
            console.log("🕌 [Masjid App] Geolocation not supported by this browser. Trying IP lookup...");
            await fallbackToIPLookup();
        }
    }

    async function fallbackToIPLookup() {
        // Layer 2: Try FreeIPAPI (CORS open, rarely blocked by adblockers)
        try {
            console.log("🕌 [Masjid App] Fetching location via freeipapi.com...");
            const ipResponse = await fetch("https://freeipapi.com/api/json");
            if (!ipResponse.ok) throw new Error("freeipapi failed");
            const ipData = await ipResponse.json();
            const lat = ipData.latitude;
            const lon = ipData.longitude;
            if (lat && lon) {
                console.log(`🕌 [Masjid App] IP location detected via FreeIPAPI: ${ipData.cityName}, ${ipData.countryName}`);
                await fetchPrayerTimesFromAPI(lat, lon, "FreeIPAPI");
                return;
            }
        } catch (e1) {
            console.warn("🕌 [Masjid App] FreeIPAPI failed:", e1);
        }

        // Layer 3: Try IPAPI.co as secondary geo-IP
        try {
            console.log("🕌 [Masjid App] Fetching location via ipapi.co...");
            const ipResponse = await fetch("https://ipapi.co/json/");
            if (!ipResponse.ok) throw new Error("ipapi.co failed");
            const ipData = await ipResponse.json();
            const lat = ipData.latitude;
            const lon = ipData.longitude;
            if (lat && lon) {
                console.log(`🕌 [Masjid App] IP location detected via IPAPI.co: ${ipData.city}, ${ipData.country_name}`);
                await fetchPrayerTimesFromAPI(lat, lon, "IPAPI.co");
                return;
            }
        } catch (e2) {
            console.warn("🕌 [Masjid App] IPAPI.co failed:", e2);
        }

        // Layer 4: Fall back to London timings
        console.warn("🕌 [Masjid App] All location detection failed. Loading London default...");
        await fetchDefaultLondonTimings();
    }

    async function fetchPrayerTimesFromAPI(lat, lon, source) {
        try {
            const todayStr = getTodayString();
            console.log(`🕌 [Masjid App] Fetching timings from Aladhan API via ${source} for coordinates: ${lat}, ${lon}`);
            const response = await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=2`);
            if (!response.ok) throw new Error("Aladhan API response error");
            const data = await response.json();

            if (data.code === 200 && data.data) {
                localStorage.setItem(CACHE_KEY_DATE, todayStr);
                localStorage.setItem(CACHE_KEY_TIMES, JSON.stringify(data.data));
                localStorage.setItem(CACHE_KEY_SOURCE, "detected");
                console.log(`🕌 [Masjid App] Timings fetched and cached successfully via ${source}.`);
                applyFetchedTimings(data.data);
            } else {
                throw new Error("Invalid API response format");
            }
        } catch (err) {
            console.error(`🕌 [Masjid App] Error fetching Aladhan timings for ${lat}, ${lon}:`, err);
            await fetchDefaultLondonTimings();
        }
    }

    async function fetchDefaultLondonTimings() {
        try {
            console.log("🕌 [Masjid App] Querying default London timetable from API...");
            const response = await fetch(`https://api.aladhan.com/v1/timingsByCity?city=London&country=United Kingdom&method=2`);
            if (response.ok) {
                const data = await response.json();
                if (data.code === 200 && data.data) {
                    console.log("🕌 [Masjid App] Static default London times loaded successfully.");
                    // Mark as default so we retry next reload instead of getting locked to default times
                    localStorage.setItem(CACHE_KEY_DATE, getTodayString());
                    localStorage.setItem(CACHE_KEY_TIMES, JSON.stringify(data.data));
                    localStorage.setItem(CACHE_KEY_SOURCE, "default");
                    applyFetchedTimings(data.data);
                }
            }
        } catch (e) {
            console.error("🕌 [Masjid App] Ultimate London fallback failed:", e);
        }
    }

    // Trigger API load
    loadLivePrayerTimes();    // ==========================================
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

    // ==========================================
    // 11. MOBILE SIDEBAR NAVIGATION
    // ==========================================
    const hamburgerBtn = document.getElementById("masjidHamburger");
    const sidebarCloseBtn = document.getElementById("masjidSidebarClose");
    const sidebarOverlay = document.getElementById("masjidOverlay");
    const masjidSidebar = document.getElementById("masjidSidebar");

    if (hamburgerBtn && masjidSidebar && sidebarOverlay) {
        // Toggle Sidebar
        hamburgerBtn.addEventListener("click", () => {
            masjidSidebar.classList.add("open");
            sidebarOverlay.classList.add("active");
            document.body.classList.add("sidebar-open");
        });

        // Close Sidebar
        const closeSidebar = () => {
            masjidSidebar.classList.remove("open");
            sidebarOverlay.classList.remove("active");
            document.body.classList.remove("sidebar-open");
        };

        if (sidebarCloseBtn) {
            sidebarCloseBtn.addEventListener("click", closeSidebar);
        }

        sidebarOverlay.addEventListener("click", closeSidebar);

        // Sidebar Submenu toggle
        const submenuToggles = masjidSidebar.querySelectorAll(".submenu-toggle");
        submenuToggles.forEach(toggle => {
            toggle.addEventListener("click", (e) => {
                e.preventDefault();
                const parentLi = toggle.parentElement;
                const submenu = parentLi.querySelector(".submenu");
                const isOpen = parentLi.classList.contains("open");

                // Toggle menu state
                if (isOpen) {
                    parentLi.classList.remove("open");
                    if (submenu) submenu.classList.remove("open");
                } else {
                    parentLi.classList.add("open");
                    if (submenu) submenu.classList.add("open");
                }
            });
        });

        // Close sidebar when link is clicked
        const sidebarLinks = masjidSidebar.querySelectorAll(".sidebar-links a:not(.submenu-toggle)");
        sidebarLinks.forEach(link => {
            link.addEventListener("click", closeSidebar);
        });
    }

    // ==========================================
    // 12. DUA WIDGET TABS
    // ==========================================
    const duaTabButtons = document.querySelectorAll(".dua-tab-btn");
    const duaContents = document.querySelectorAll(".dua-content");

    duaTabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            duaTabButtons.forEach(b => b.classList.remove("active"));
            duaContents.forEach(c => c.classList.remove("active"));

            btn.classList.add("active");
            const duaId = btn.getAttribute("data-dua");
            const targetContent = document.getElementById(`dua-${duaId}`);
            if (targetContent) {
                targetContent.classList.add("active");
            }
        });
    });

    // ==========================================
    // 13. ASK THE IMAM Q&A ACCORDION
    // ==========================================
    const qnaHeaders = document.querySelectorAll(".qna-header");
    qnaHeaders.forEach(header => {
        header.addEventListener("click", () => {
            const item = header.parentElement;
            const body = item.querySelector(".qna-body");
            const isOpen = item.classList.contains("open");

            // Close all items
            document.querySelectorAll(".qna-item").forEach(i => {
                i.classList.remove("open");
                const itemBody = i.querySelector(".qna-body");
                if (itemBody) itemBody.style.maxHeight = null;
            });

            // Toggle clicked item
            if (!isOpen) {
                item.classList.add("open");
                if (body) body.style.maxHeight = body.scrollHeight + "px";
            }
        });
    });

    // ==========================================
    // 14. NEW HOMEPAGE FORMS HANDLERS
    // ==========================================
    
    // Ask the Imam Form
    const askImamForm = document.querySelector("#ask-imam-form");
    const askImamSuccess = document.querySelector("#imam-success");
    if (askImamForm) {
        askImamForm.addEventListener("submit", (e) => {
            e.preventDefault();
            askImamForm.style.display = "none";
            if (askImamSuccess) {
                askImamSuccess.style.display = "flex";
            }
        });
    }

    // Volunteer Signup Form
    const volunteerForm = document.querySelector("#volunteer-form");
    const volunteerSuccess = document.querySelector("#vol-success");
    if (volunteerForm) {
        volunteerForm.addEventListener("submit", (e) => {
            e.preventDefault();
            volunteerForm.style.display = "none";
            if (volunteerSuccess) {
                volunteerSuccess.style.display = "flex";
            }
        });
    }
});
