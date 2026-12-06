```javascript
/* ============================================
   VILLAGE COMMUNITY CALENDAR
   JavaScript - Without Admin Functions
============================================ */

const STORAGE_KEY = "villageCalendarEvents";
const NOTIFIED_KEY = "villageCalendarNotified";

const CATEGORY_LABEL = {
    community: "Community",
    personal: "Personal"
};

/* ============================================
   STATE
============================================ */

let events = [];
let viewDate = new Date();
let selectedISO = toISO(new Date());
let editingId = null;
let notifiedIds = new Set();

/* ============================================
   DOM ELEMENTS
============================================ */

const monthYear = document.getElementById("monthYear");
const calendarGrid = document.getElementById("calendarGrid");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const todayBtn = document.getElementById("todayBtn");

const dayEvents = document.getElementById("dayEvents");
const addEventBtn = document.getElementById("addEventBtn");
const upcomingList = document.getElementById("upcomingList");

const eventModal = document.getElementById("eventModal");
const eventForm = document.getElementById("eventForm");

const fTitle = document.getElementById("fTitle");
const fDate = document.getElementById("fDate");
const fTime = document.getElementById("fTime");
const fCategory = document.getElementById("fCategory");
const fRemind = document.getElementById("fRemind");
const fDesc = document.getElementById("fDesc");

const ownerNote = document.getElementById("ownerNote");
const cancelBtn = document.getElementById("cancelBtn");
const notifyBtn = document.getElementById("notifyBtn");

/* ============================================
   DATE HELPERS
============================================ */

function toISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseISO(iso) {
    const [year, month, day] = iso.split("-").map(Number);

    return new Date(year, month - 1, day);
}

function formatDate(iso) {
    return parseISO(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function formatMonth(date) {
    return date.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });
}

function sameMonth(date1, date2) {
    return (
        date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth()
    );
}

/* ============================================
   SAMPLE EVENTS
============================================ */

function createSampleEvents() {
    const today = new Date();

    function futureDate(days) {
        const date = new Date(today);
        date.setDate(date.getDate() + days);

        return toISO(date);
    }

    return [
        {
            id: "sample-1",
            title: "Village Cleanliness Drive",
            date: futureDate(2),
            time: "08:00",
            category: "community",
            remind: true,
            desc: "Join the village cleanliness and sanitation programme."
        },
        {
            id: "sample-2",
            title: "Gram Sabha Meeting",
            date: futureDate(5),
            time: "10:00",
            category: "community",
            remind: true,
            desc: "Community meeting to discuss village development."
        },
        {
            id: "sample-3",
            title: "Tree Plantation",
            date: futureDate(8),
            time: "07:30",
            category: "community",
            remind: false,
            desc: "Plant trees in designated village public areas."
        },
        {
            id: "sample-4",
            title: "Village Sports Day",
            date: futureDate(12),
            time: "09:00",
            category: "community",
            remind: true,
            desc: "Village sports and recreational activities."
        },
        {
            id: "sample-5",
            title: "Personal Reminder",
            date: futureDate(3),
            time: "18:00",
            category: "personal",
            remind: false,
            desc: "Add your personal reminder here."
        }
    ];
}

/* ============================================
   LOCAL STORAGE
============================================ */

function loadEvents() {
    try {
        const savedEvents = localStorage.getItem(STORAGE_KEY);

        if (savedEvents) {
            events = JSON.parse(savedEvents);
        } else {
            events = createSampleEvents();
            saveEvents();
        }
    } catch (error) {
        console.error("Unable to load events:", error);
        events = createSampleEvents();
    }

    try {
        const savedNotifications = JSON.parse(
            localStorage.getItem(NOTIFIED_KEY) || "[]"
        );

        notifiedIds = new Set(savedNotifications);
    } catch (error) {
        notifiedIds = new Set();
    }
}

function saveEvents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

function saveNotifiedIds() {
    localStorage.setItem(
        NOTIFIED_KEY,
        JSON.stringify([...notifiedIds])
    );
}

/* ============================================
   EVENT HELPERS
============================================ */

function getEventsForDate(iso) {
    return events
        .filter(event => event.date === iso)
        .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
}

function getEventDateTime(event) {
    return new Date(`${event.date}T${event.time || "00:00"}:00`);
}

function createId() {
    return (
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 9)
    );
}

/* ============================================
   RENDER CALENDAR
============================================ */

function renderCalendar() {
    monthYear.textContent = formatMonth(viewDate);
    calendarGrid.innerHTML = "";

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const startingDay = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const previousMonthDays = new Date(year, month, 0).getDate();

    const totalCells = Math.ceil(
        (startingDay + daysInMonth) / 7
    ) * 7;

    for (let index = 0; index < totalCells; index++) {
        const dayNumber = index - startingDay + 1;

        let cellDate;
        let isOutsideMonth = false;

        if (dayNumber < 1) {
            cellDate = new Date(
                year,
                month - 1,
                previousMonthDays + dayNumber
            );

            isOutsideMonth = true;
        } else if (dayNumber > daysInMonth) {
            cellDate = new Date(
                year,
                month + 1,
                dayNumber - daysInMonth
            );

            isOutsideMonth = true;
        } else {
            cellDate = new Date(year, month, dayNumber);
        }

        const iso = toISO(cellDate);
        const cellEvents = getEventsForDate(iso);

        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "calendar-day";
        cell.setAttribute("aria-label", formatDate(iso));

        if (isOutsideMonth) {
            cell.classList.add("outside-month");
        }

        if (iso === toISO(new Date())) {
            cell.classList.add("today");
        }

        if (iso === selectedISO) {
            cell.classList.add("selected");
        }

        const number = document.createElement("span");
        number.className = "day-number";
        number.textContent = cellDate.getDate();

        cell.appendChild(number);

        if (cellEvents.length > 0) {
            const dots = document.createElement("span");
            dots.className = "event-dots";

            cellEvents.slice(0, 4).forEach(event => {
                const dot = document.createElement("span");

                dot.className = `dot ${event.category || "community"}`;
                dot.title = event.title;

                dots.appendChild(dot);
            });

            cell.appendChild(dots);
        }

        cell.addEventListener("click", () => {
            selectedISO = iso;

            if (!sameMonth(cellDate, viewDate)) {
                viewDate = new Date(
                    cellDate.getFullYear(),
                    cellDate.getMonth(),
                    1
                );
            }

            renderAll();
        });

        calendarGrid.appendChild(cell);
    }
}

/* ============================================
   RENDER SELECTED DAY
============================================ */

function renderDayPanel() {
    const selectedDate = parseISO(selectedISO);

    const heading = document.getElementById("selectedDate");

    if (heading) {
        heading.textContent = selectedDate.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    dayEvents.innerHTML = "";

    const todaysEvents = getEventsForDate(selectedISO);

    if (todaysEvents.length === 0) {
        dayEvents.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📅</div>
                <p>No events scheduled for this day.</p>
                <span>Add an event to get started.</span>
            </div>
        `;

        return;
    }

    todaysEvents.forEach(event => {
        const item = document.createElement("article");
        item.className = `event-item ${event.category || "community"}`;

        const timeText = event.time
            ? new Date(`2000-01-01T${event.time}:00`).toLocaleTimeString(
                "en-IN",
                {
                    hour: "numeric",
                    minute: "2-digit"
                }
            )
            : "All day";

        item.innerHTML = `
            <div class="event-item-header">
                <span class="event-time"></span>
                <span class="event-category"></span>
            </div>

            <h4 class="event-title"></h4>

            <p class="event-description"></p>

            <div class="event-actions">
                <button type="button" class="edit-event-btn">
                    Edit
                </button>

                <button type="button" class="delete-event-btn">
                    Delete
                </button>
            </div>
        `;

        item.querySelector(".event-time").textContent = timeText;

        item.querySelector(".event-category").textContent =
            CATEGORY_LABEL[event.category] || "Community";

        item.querySelector(".event-title").textContent = event.title;

        item.querySelector(".event-description").textContent =
            event.desc || "No description provided.";

        item.querySelector(".edit-event-btn").addEventListener("click", () => {
            openEventModal(event);
        });

        item.querySelector(".delete-event-btn").addEventListener("click", () => {
            deleteEvent(event.id);
        });

        dayEvents.appendChild(item);
    });
}

/* ============================================
   RENDER UPCOMING EVENTS
============================================ */

function renderUpcoming() {
    upcomingList.innerHTML = "";

    const now = new Date();

    const upcomingEvents = events
        .filter(event => getEventDateTime(event) >= now)
        .sort((a, b) => getEventDateTime(a) - getEventDateTime(b))
        .slice(0, 6);

    if (upcomingEvents.length === 0) {
        upcomingList.innerHTML = `
            <div class="empty-state">
                <p>No upcoming events.</p>
            </div>
        `;

        return;
    }

    upcomingEvents.forEach(event => {
        const item = document.createElement("button");

        item.type = "button";
        item.className = "upcoming-item";

        item.innerHTML = `
            <span class="upcoming-date"></span>

            <span class="upcoming-details">
                <strong class="upcoming-title"></strong>
                <small class="upcoming-time"></small>
            </span>
        `;

        const date = parseISO(event.date);

        item.querySelector(".upcoming-date").innerHTML = `
            <span>${date.toLocaleDateString("en-IN", {
                month: "short"
            })}</span>
            <strong>${date.getDate()}</strong>
        `;

        item.querySelector(".upcoming-title").textContent = event.title;

        item.querySelector(".upcoming-time").textContent =
            event.time || "All day";

        item.addEventListener("click", () => {
            selectedISO = event.date;

            viewDate = new Date(
                date.getFullYear(),
                date.getMonth(),
                1
            );

            renderAll();
        });

        upcomingList.appendChild(item);
    });
}

/* ============================================
   RENDER EVERYTHING
============================================ */

function renderAll() {
    renderCalendar();
    renderDayPanel();
    renderUpcoming();
}

/* ============================================
   OPEN EVENT FORM
============================================ */

function openEventModal(event = null) {
    editingId = event ? event.id : null;

    eventForm.reset();

    if (event) {
        fTitle.value = event.title;
        fDate.value = event.date;
        fTime.value = event.time || "";
        fCategory.value = event.category || "community";
        fRemind.checked = Boolean(event.remind);
        fDesc.value = event.desc || "";
    } else {
        fDate.value = selectedISO;
        fTime.value = "09:00";
        fCategory.value = "community";
        fRemind.checked = false;
    }

    const modalTitle = document.getElementById("modalTitle");

    if (modalTitle) {
        modalTitle.textContent = event ? "Edit Event" : "Add New Event";
    }

    if (ownerNote) {
        ownerNote.textContent =
            "Events are stored in this browser on this device.";
    }

    eventModal.classList.add("open");
    eventModal.setAttribute("aria-hidden", "false");

    fTitle.focus();
}

function closeEventModal() {
    eventModal.classList.remove("open");
    eventModal.setAttribute("aria-hidden", "true");

    editingId = null;
}

/* ============================================
   SAVE EVENT
============================================ */

eventForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = fTitle.value.trim();
    const date = fDate.value;

    if (!title || !date) {
        alert("Please enter an event title and date.");
        return;
    }

    const eventData = {
        id: editingId || createId(),
        title: title,
        date: date,
        time: fTime.value,
        category: fCategory.value || "community",
        remind: fRemind.checked,
        desc: fDesc.value.trim()
    };

    if (editingId) {
        const index = events.findIndex(item => item.id === editingId);

        if (index !== -1) {
            events[index] = eventData;
        }
    } else {
        events.push(eventData);
    }

    selectedISO = date;

    const selectedDate = parseISO(date);

    viewDate = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        1
    );

    saveEvents();
    closeEventModal();
    renderAll();
});

/* ============================================
   DELETE EVENT
============================================ */

function deleteEvent(id) {
    const eventToDelete = events.find(event => event.id === id);

    if (!eventToDelete) {
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete "${eventToDelete.title}"?`
    );

    if (!confirmed) {
        return;
    }

    events = events.filter(event => event.id !== id);

    saveEvents();
    renderAll();
}

/* ============================================
   CALENDAR NAVIGATION
============================================ */

prevBtn.addEventListener("click", () => {
    viewDate = new Date(
        viewDate.getFullYear(),
        viewDate.getMonth() - 1,
        1
    );

    renderAll();
});

nextBtn.addEventListener("click", () => {
    viewDate = new Date(
        viewDate.getFullYear(),
        viewDate.getMonth() + 1,
        1
    );

    renderAll();
});

todayBtn.addEventListener("click", () => {
    const today = new Date();

    viewDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    selectedISO = toISO(today);

    renderAll();
});

/* ============================================
   ADD EVENT BUTTON
============================================ */

addEventBtn.addEventListener("click", () => {
    openEventModal();
});

/* ============================================
   CLOSE EVENT MODAL
============================================ */

cancelBtn.addEventListener("click", closeEventModal);

eventModal.addEventListener("click", event => {
    if (event.target === eventModal) {
        closeEventModal();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeEventModal();
    }
});

/* ============================================
   EVENT REMINDERS
============================================ */

async function requestNotificationPermission() {
    if (!("Notification" in window)) {
        alert("Your browser does not support notifications.");
        return;
    }

    if (Notification.permission === "granted") {
        alert("Notifications are already enabled.");
        return;
    }

    if (Notification.permission === "denied") {
        alert(
            "Notifications are blocked. Enable them in your browser settings."
        );
        return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
        alert("Notifications enabled successfully.");
    } else {
        alert("Notification permission was not granted.");
    }
}

function checkReminders() {
    if (!("Notification" in window)) {
        return;
    }

    if (Notification.permission !== "granted") {
        return;
    }

    const now = new Date();

    events.forEach(event => {
        if (!event.remind || !event.time) {
            return;
        }

        const eventDate = getEventDateTime(event);
        const reminderTime = new Date(
            eventDate.getTime() - 15 * 60 * 1000
        );

        const notificationKey = `${event.id}-${event.date}-${event.time}`;

        if (
            now >= reminderTime &&
            now < eventDate &&
            !notifiedIds.has(notificationKey)
        ) {
            new Notification("Village Calendar Reminder", {
                body: `${event.title} starts at ${event.time}.`
            });

            notifiedIds.add(notificationKey);
            saveNotifiedIds();
        }
    });
}

if (notifyBtn) {
    notifyBtn.addEventListener("click", requestNotificationPermission);
}

/* ============================================
   INITIALIZE CALENDAR
============================================ */

function initCalendar() {
    loadEvents();

    selectedISO = toISO(new Date());

    viewDate = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1
    );

    renderAll();

    checkReminders();

    // Check reminders periodically while the page is open.
    setInterval(checkReminders, 30000);
}

initCalendar();
```