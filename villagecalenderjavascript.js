
/* =========================================
   VILLAGE COMMUNITY CALENDAR
   JAVASCRIPT
========================================= */

const ADMIN_PASSWORD = "village123";

const STORAGE_KEY = "villageCalendar.events.v1";
const NOTIFIED_KEY = "villageCalendar.notified.v1";

const $ = id => document.getElementById(id);

const CATEGORY_LABEL = {
    festival: "🎉 Festival",
    meeting: "📋 Meeting",
    sports: "⚽ Sports",
    culture: "🎭 Culture",
    personal: "👤 Personal",
    other: "📌 Other"
};

let events = [];
let isAdmin = false;
let viewDate = new Date();
let selectedISO = todayISO();
let editingId = null;

let notifiedIds = new Set(
    JSON.parse(localStorage.getItem(NOTIFIED_KEY) || "[]")
);

/* =========================================
   DATE HELPERS
========================================= */

function pad(n) {
    return String(n).padStart(2, "0");
}

function toISO(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function todayISO() {
    return toISO(new Date());
}

function parseISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
}

function daysFromToday(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return toISO(d);
}

function formatLong(iso) {
    return parseISO(iso).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function formatShort(iso) {
    return parseISO(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
    });
}

function formatTime(time) {
    if (!time) return "";

    const [h, m] = time.split(":").map(Number);
    const d = new Date();

    d.setHours(h, m, 0, 0);

    return d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function uid() {
    return "evt_" + Date.now().toString(36) +
        Math.random().toString(36).slice(2, 7);
}

function sortByTime(a, b) {
    return (a.time || "99:99").localeCompare(b.time || "99:99");
}

/* =========================================
   STORAGE
========================================= */

function saveEvents() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
        showToast("Unable to save events.", "error");
    }
}

function saveNotified() {
    localStorage.setItem(
        NOTIFIED_KEY,
        JSON.stringify([...notifiedIds])
    );
}

function seedEvents() {
    const base = {
        remind: 30,
        owner: "admin",
        createdAt: Date.now()
    };

    return [
        {
            ...base,
            id: uid(),
            title: "Village Clean-up Drive",
            date: daysFromToday(1),
            time: "08:00",
            category: "meeting",
            desc: "Meet at the panchayat office."
        },
        {
            ...base,
            id: uid(),
            title: "Village Festival",
            date: daysFromToday(3),
            time: "06:30",
            category: "festival",
            desc: "Everyone is welcome to participate."
        },
        {
            ...base,
            id: uid(),
            title: "Youth Cricket Match",
            date: daysFromToday(7),
            time: "16:00",
            category: "sports",
            desc: "Village ground. All are welcome."
        },
        {
            ...base,
            id: uid(),
            title: "Gram Sabha Meeting",
            date: daysFromToday(12),
            time: "18:00",
            category: "meeting",
            desc: "Discussion about village development."
        },
        {
            ...base,
            id: uid(),
            title: "Cultural Programme",
            date: daysFromToday(18),
            time: "19:30",
            category: "culture",
            desc: "Community hall."
        }
    ];
}

function loadEvents() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (stored === null) {
            events = seedEvents();
            saveEvents();
        } else {
            events = JSON.parse(stored);

            if (!Array.isArray(events)) {
                events = [];
            }
        }
    } catch (error) {
        events = [];
        showToast("Could not load saved events.", "error");
    }
}

/* =========================================
   CALENDAR ELEMENTS
========================================= */

const calendarGrid = $("calendarGrid");
const monthLabel = $("monthLabel");
const dayEventsEl = $("dayEvents");
const dayPanelTitle = $("dayPanelTitle");
const upcomingList = $("upcomingList");

const eventModal = $("eventModal");
const adminModal = $("adminModal");
const toastWrap = $("toastWrap");

/* =========================================
   RENDER CALENDAR
========================================= */

function renderCalendar() {

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    monthLabel.textContent = viewDate.toLocaleDateString(
        "en-IN",
        {
            month: "long",
            year: "numeric"
        }
    );

    const firstDay = new Date(year, month, 1).getDay();

    const daysInMonth = new Date(
        year,
        month + 1,
        0
    ).getDate();

    const daysInPrev = new Date(
        year,
        month,
        0
    ).getDate();

    const today = todayISO();

    let html = "";

    // Previous month dates

    for (let i = firstDay - 1; i >= 0; i--) {

        html += `
            <div class="day other-month">
                <span class="day-num">${daysInPrev - i}</span>
            </div>
        `;
    }

    // Current month dates

    for (let d = 1; d <= daysInMonth; d++) {

        const iso = toISO(new Date(year, month, d));

        const dayEvents = events
            .filter(e => e.date === iso)
            .sort(sortByTime);

        const classes = ["day"];

        if (iso === today) {
            classes.push("today");
        }

        if (iso === selectedISO) {
            classes.push("selected");
        }

        let chips = "";

        dayEvents.slice(0, 2).forEach(ev => {

            chips += `
                <span class="chip ${ev.owner}">
                    ${escapeHtml(ev.title)}
                </span>
            `;
        });

        if (dayEvents.length > 2) {

            chips += `
                <span class="chip more">
                    +${dayEvents.length - 2} more
                </span>
            `;
        }

        html += `
            <div class="${classes.join(" ")}" data-date="${iso}">
                <span class="day-num">${d}</span>
                <div class="chips">${chips}</div>
            </div>
        `;
    }

    // Next month dates

    const totalCells = firstDay + daysInMonth;
    const remainder = totalCells % 7;

    if (remainder !== 0) {

        for (let i = 1; i <= 7 - remainder; i++) {

            html += `
                <div class="day other-month">
                    <span class="day-num">${i}</span>
                </div>
            `;
        }
    }

    calendarGrid.innerHTML = html;
}

/* =========================================
   SELECTED DAY EVENTS
========================================= */

function renderDayPanel() {

    dayPanelTitle.textContent = formatLong(selectedISO);

    const dayEvents = events
        .filter(e => e.date === selectedISO)
        .sort(sortByTime);

    if (dayEvents.length === 0) {

        dayEventsEl.innerHTML = `
            <div class="empty">
                No events on this day.<br>
                Tap "Add New Event" to create one.
            </div>
        `;

        return;
    }

    dayEventsEl.innerHTML = dayEvents.map(ev => {

        const canManage = ev.owner === "user" || isAdmin;

        const meta = [
            ev.time ? formatTime(ev.time) : "All day",
            CATEGORY_LABEL[ev.category] || CATEGORY_LABEL.other,
            ev.remind > 0 ? `🔔 ${ev.remind} min` : ""
        ].filter(Boolean).join(" · ");

        const actions = canManage
            ? `
                <div class="ev-actions">
                    <button class="edit"
                        data-edit="${escapeHtml(ev.id)}"
                        title="Edit event">✏️</button>

                    <button class="del"
                        data-del="${escapeHtml(ev.id)}"
                        title="Delete event">🗑️</button>
                </div>
            `
            : `<span class="lock">🔒 Community</span>`;

        return `
            <div class="event-item ${ev.owner}">
                <div class="ev-main">

                    <div class="ev-title">
                        ${escapeHtml(ev.title)}
                    </div>

                    <div class="ev-meta">
                        ${meta}
                    </div>

                    ${ev.desc ? `
                        <div class="ev-desc">
                            ${escapeHtml(ev.desc)}
                        </div>
                    ` : ""}

                </div>

                ${actions}
            </div>
        `;

    }).join("");
}

/* =========================================
   UPCOMING EVENTS
========================================= */

function renderUpcoming() {

    const today = todayISO();

    const upcoming = events
        .filter(e => e.date >= today)
        .sort((a, b) =>
            a.date.localeCompare(b.date) ||
            sortByTime(a, b)
        )
        .slice(0, 8);

    if (upcoming.length === 0) {

        upcomingList.innerHTML = `
            <div class="empty">
                No upcoming events available.
            </div>
        `;

        return;
    }

    upcomingList.innerHTML = upcoming.map(ev => {

        return `
            <div class="event-item ${ev.owner}"
                data-jump="${ev.date}"
                style="cursor:pointer">

                <div class="ev-main">

                    <div class="ev-title">
                        ${escapeHtml(ev.title)}
                    </div>

                    <div class="ev-meta">
                        ${formatShort(ev.date)}
                        ${ev.time ? " · " + formatTime(ev.time) : ""}
                        · ${CATEGORY_LABEL[ev.category] || ""}
                    </div>

                </div>

            </div>
        `;

    }).join("");
}

/* =========================================
   RENDER EVERYTHING
========================================= */

function renderAll() {
    renderCalendar();
    renderDayPanel();
    renderUpcoming();
}

/* =========================================
   EVENT MODAL
========================================= */

function openEventModal(id = null) {

    editingId = id;

    const titleEl = $("modalTitle");
    const noteEl = $("ownerNote");

    if (id) {

        const ev = events.find(e => e.id === id);

        if (!ev) return;

        if (ev.owner === "admin" && !isAdmin) {
            showToast("Only admin can edit community events.", "error");
            return;
        }

        titleEl.textContent = "Edit Event";

        $("fTitle").value = ev.title;
        $("fDate").value = ev.date;
        $("fTime").value = ev.time || "";
        $("fCategory").value = ev.category;
        $("fRemind").value = String(ev.remind ?? 0);
        $("fDesc").value = ev.desc || "";

        noteEl.textContent = ev.owner === "admin"
            ? "🔒 Community event — visible to everyone."
            : "👤 Personal event — saved on this device.";

    } else {

        titleEl.textContent = "Add Event";

        $("fTitle").value = "";
        $("fDate").value = selectedISO;
        $("fTime").value = "";
        $("fCategory").value = isAdmin ? "festival" : "personal";
        $("fRemind").value = "30";
        $("fDesc").value = "";

        noteEl.textContent = isAdmin
            ? "🛡️ You are adding a community event."
            : "👤 This will be saved as your personal event.";
    }

    eventModal.classList.remove("hidden");

    $("fTitle").focus();
}

function closeEventModal() {
    eventModal.classList.add("hidden");
    editingId = null;
}

/* =========================================
   SAVE EVENT
========================================= */

$("eventForm").addEventListener("submit", e => {

    e.preventDefault();

    const title = $("fTitle").value.trim();
    const date = $("fDate").value;
    const time = $("fTime").value;
    const category = $("fCategory").value;
    const remind = Number($("fRemind").value) || 0;
    const desc = $("fDesc").value.trim();

    if (!title || !date) {
        showToast("Please fill in the required fields.", "error");
        return;
    }

    if (editingId) {

        const index = events.findIndex(e => e.id === editingId);

        if (index === -1) return;

        if (events[index].owner === "admin" && !isAdmin) {
            showToast("You cannot edit community events.", "error");
            closeEventModal();
            return;
        }

        events[index] = {
            ...events[index],
            title,
            date,
            time,
            category,
            remind,
            desc
        };

        notifiedIds.delete(editingId);

        saveNotified();

        showToast("Event updated successfully.", "success");

    } else {

        events.push({
            id: uid(),
            title,
            date,
            time,
            category,
            remind,
            desc,
            owner: isAdmin ? "admin" : "user",
            createdAt: Date.now()
        });

        showToast(
            isAdmin
                ? "Community event added."
                : "Personal event added.",
            "success"
        );
    }

    saveEvents();

    selectedISO = date;
    viewDate = parseISO(date);

    closeEventModal();

    renderAll();
    checkReminders();
});

/* =========================================
   DELETE EVENT
========================================= */

function deleteEvent(id) {

    const ev = events.find(e => e.id === id);

    if (!ev) return;

    if (ev.owner === "admin" && !isAdmin) {
        showToast("Only admin can delete community events.", "error");
        return;
    }

    if (!confirm(`Delete "${ev.title}"?`)) return;

    events = events.filter(e => e.id !== id);

    notifiedIds.delete(id);

    saveNotified();
    saveEvents();

    renderAll();

    showToast("Event deleted successfully.", "success");
}

/* =========================================
   CALENDAR NAVIGATION
========================================= */

calendarGrid.addEventListener("click", e => {

    const cell = e.target.closest(".day");

    if (!cell || !cell.dataset.date) return;

    selectedISO = cell.dataset.date;

    renderAll();
});

$("prevBtn").addEventListener("click", () => {

    viewDate = new Date(
        viewDate.getFullYear(),
        viewDate.getMonth() - 1,
        1
    );

    renderCalendar();
});

$("nextBtn").addEventListener("click", () => {

    viewDate = new Date(
        viewDate.getFullYear(),
        viewDate.getMonth() + 1,
        1
    );

    renderCalendar();
});

$("todayBtn").addEventListener("click", () => {

    viewDate = new Date();
    selectedISO = todayISO();

    renderAll();
});

/* =========================================
   EVENT ACTIONS
========================================= */

dayEventsEl.addEventListener("click", e => {

    const editBtn = e.target.closest("[data-edit]");
    const delBtn = e.target.closest("[data-del]");

    if (editBtn) {
        openEventModal(editBtn.dataset.edit);
    }

    if (delBtn) {
        deleteEvent(delBtn.dataset.del);
    }
});

upcomingList.addEventListener("click", e => {

    const item = e.target.closest("[data-jump]");

    if (!item) return;

    selectedISO = item.dataset.jump;
    viewDate = parseISO(selectedISO);

    renderAll();
});

$("addEventBtn").addEventListener("click", () => {
    openEventModal();
});

$("cancelBtn").addEventListener("click", closeEventModal);

eventModal.addEventListener("click", e => {

    if (e.target === eventModal) {
        closeEventModal();
    }
});

/* =========================================
   ADMIN LOGIN
========================================= */

$("adminBtn").addEventListener("click", () => {

    if (isAdmin) {

        isAdmin = false;

        updateRoleUI();
        renderAll();

        showToast("Admin logged out.");

        return;
    }

    $("adminPass").value = "";
    $("adminError").textContent = "";

    adminModal.classList.remove("hidden");
    $("adminPass").focus();
});

$("adminForm").addEventListener("submit", e => {

    e.preventDefault();

    if ($("adminPass").value === ADMIN_PASSWORD) {

        isAdmin = true;

        adminModal.classList.add("hidden");

        updateRoleUI();
        renderAll();

        showToast("Admin login successful.", "success");

    } else {

        $("adminError").textContent =
            "Incorrect password. Please try again.";

        $("adminPass").value = "";
    }
});

$("adminCancelBtn").addEventListener("click", () => {
    adminModal.classList.add("hidden");
});

adminModal.addEventListener("click", e => {

    if (e.target === adminModal) {
        adminModal.classList.add("hidden");
    }
});

function updateRoleUI() {

    $("roleLabel").textContent = isAdmin
        ? "🛡️ Admin Mode — Managing Community Events"
        : "Viewing as Guest — You can add personal events";

    $("adminBtn").textContent = isAdmin
        ? "Logout (Admin)"
        : "🔐 Admin Login";
}

/* =========================================
   NOTIFICATIONS
========================================= */

$("notifyBtn").addEventListener("click", async () => {

    if (!("Notification" in window)) {
        showToast("Browser notifications are not supported.", "error");
        return;
    }

    if (Notification.permission === "granted") {
        showToast("Notifications are already enabled.", "success");
        return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {

        showToast("Notifications enabled successfully.", "success");

        new Notification("Village Community Calendar", {
            body: "Event reminders are now enabled."
        });

    } else {

        showToast("Notification permission was not granted.", "error");
    }
});

/* =========================================
   REMINDERS
========================================= */

function fireNotification(ev, eventDate) {

    const label = `${ev.title} — ${
        eventDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        })
    }`;

    if (
        "Notification" in window &&
        Notification.permission === "granted"
    ) {
        try {
            new Notification("🏡 Village Calendar Reminder", {
                body: label,
                tag: ev.id
            });
        } catch (error) {
            console.log("Notification could not be displayed.");
        }
    }

    showToast("🔔 Reminder: " + label, "success");
}

function checkReminders() {

    const now = new Date();

    events.forEach(ev => {

        const remind = Number(ev.remind);

        if (!remind || remind <= 0) return;
        if (notifiedIds.has(ev.id)) return;
        if (!ev.time) return;

        const eventDate = parseISO(ev.date);

        const [h, m] = ev.time.split(":").map(Number);

        eventDate.setHours(h, m, 0, 0);

        const remindAt = new Date(
            eventDate.getTime() - remind * 60000
        );

        const windowEnd = new Date(
            remindAt.getTime() + 30000
        );

        if (now >= remindAt && now <= windowEnd) {

            fireNotification(ev, eventDate);

            notifiedIds.add(ev.id);

            saveNotified();
        }
    });
}

/* =========================================
   TOAST MESSAGES
========================================= */

function showToast(message, type = "") {

    const el = document.createElement("div");

    el.className = "toast " + type;
    el.textContent = message;

    toastWrap.appendChild(el);

    setTimeout(() => {

        el.style.transition = "opacity .3s, transform .3s";
        el.style.opacity = "0";
        el.style.transform = "translateX(20px)";

        setTimeout(() => el.remove(), 320);

    }, 4000);
}

/* =========================================
   KEYBOARD ESCAPE
========================================= */

document.addEventListener("keydown", e => {

    if (e.key !== "Escape") return;

    closeEventModal();
    adminModal.classList.add("hidden");
});

/* =========================================
   INITIALIZATION
========================================= */

(function init() {

    loadEvents();

    updateRoleUI();

    renderAll();

    checkReminders();

    setInterval(checkReminders, 30000);

})();
