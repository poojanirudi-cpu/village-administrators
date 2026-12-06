

// ======================================
// SIMPLY CALENDAR - ADMINISTRATOR
// ======================================

// DOM ELEMENTS

const monthYear = document.getElementById("monthYear");
const calendarDays = document.getElementById("calendarDays");

const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const todayBtn = document.getElementById("todayBtn");

const eventForm = document.getElementById("eventForm");
const eventTitle = document.getElementById("eventTitle");
const eventDate = document.getElementById("eventDate");
const eventTime = document.getElementById("eventTime");
const eventCategory = document.getElementById("eventCategory");
const eventDescription = document.getElementById("eventDescription");

const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formHeading = document.getElementById("formHeading");

const upcomingEvents = document.getElementById("upcomingEvents");
const eventCount = document.getElementById("eventCount");
const notificationBtn = document.getElementById("notificationBtn");

// ======================================
// DATE AND EVENT DATA
// ======================================

const currentDate = new Date();

let displayedMonth = currentDate.getMonth();
let displayedYear = currentDate.getFullYear();

let selectedDate = formatDate(currentDate);

let events = JSON.parse(
    localStorage.getItem("villageCalendarEvents") || "[]"
);

let editingEventId = null;

// Notification timers
let notificationTimers = [];

// Generate date in local timezone
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Save events in local storage
function saveEvents() {
    localStorage.setItem(
        "villageCalendarEvents",
        JSON.stringify(events)
    );
}

// ======================================
// CALENDAR DISPLAY
// ======================================

function renderCalendar() {

    calendarDays.innerHTML = "";

    const firstDay = new Date(
        displayedYear,
        displayedMonth,
        1
    ).getDay();

    const lastDate = new Date(
        displayedYear,
        displayedMonth + 1,
        0
    ).getDate();

    const previousMonthLastDate = new Date(
        displayedYear,
        displayedMonth,
        0
    ).getDate();

    monthYear.textContent = new Date(
        displayedYear,
        displayedMonth
    ).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    // Previous month's dates
    for (let i = firstDay - 1; i >= 0; i--) {

        const day = previousMonthLastDate - i;

        const date = new Date(
            displayedYear,
            displayedMonth - 1,
            day
        );

        createDayElement(date, true);
    }

    // Current month's dates
    for (let day = 1; day <= lastDate; day++) {

        const date = new Date(
            displayedYear,
            displayedMonth,
            day
        );

        createDayElement(date, false);
    }

    // Next month's dates to complete the calendar
    const totalCells = calendarDays.children.length;
    const remainingCells = (7 - (totalCells % 7)) % 7;

    for (let day = 1; day <= remainingCells; day++) {

        const date = new Date(
            displayedYear,
            displayedMonth + 1,
            day
        );

        createDayElement(date, true);
    }
}

// Create an individual calendar cell
function createDayElement(date, isOtherMonth) {

    const dateString = formatDate(date);

    const dayElement = document.createElement("div");
    dayElement.classList.add("calendar-day");

    if (isOtherMonth) {
        dayElement.classList.add("other-month");
    }

    if (dateString === formatDate(new Date())) {
        dayElement.classList.add("today");
    }

    if (dateString === selectedDate) {
        dayElement.classList.add("selected");
    }

    const dayEvents = events.filter(
        event => event.date === dateString
    );

    if (dayEvents.length > 0) {
        dayElement.classList.add("has-event");
    }

    const dayNumber = document.createElement("span");
    dayNumber.className = "day-number";
    dayNumber.textContent = date.getDate();

    dayElement.appendChild(dayNumber);

    // Display up to two events in a date cell
    dayEvents.slice(0, 2).forEach(event => {

        const eventLabel = document.createElement("span");

        eventLabel.className = "day-event";
        eventLabel.textContent = event.title;

        dayElement.appendChild(eventLabel);
    });

    if (dayEvents.length > 2) {

        const more = document.createElement("span");

        more.className = "day-event";
        more.textContent = `+${dayEvents.length - 2} more`;

        dayElement.appendChild(more);
    }

    dayElement.addEventListener("click", () => {

        selectedDate = dateString;

        // Update calendar month if another month is selected
        displayedMonth = date.getMonth();
        displayedYear = date.getFullYear();

        eventDate.value = selectedDate;

        resetForm();
        renderCalendar();
    });

    calendarDays.appendChild(dayElement);
}

// ======================================
// MONTH NAVIGATION
// ======================================

prevMonth.addEventListener("click", () => {

    displayedMonth--;

    if (displayedMonth < 0) {
        displayedMonth = 11;
        displayedYear--;
    }

    renderCalendar();
});

nextMonth.addEventListener("click", () => {

    displayedMonth++;

    if (displayedMonth > 11) {
        displayedMonth = 0;
        displayedYear++;
    }

    renderCalendar();
});

todayBtn.addEventListener("click", () => {

    const today = new Date();

    displayedMonth = today.getMonth();
    displayedYear = today.getFullYear();

    selectedDate = formatDate(today);

    eventDate.value = selectedDate;

    resetForm();
    renderCalendar();
});

// ======================================
// ADD AND EDIT EVENTS
// ======================================

eventForm.addEventListener("submit", function(e) {

    e.preventDefault();

    const title = eventTitle.value.trim();
    const date = eventDate.value;
    const time = eventTime.value;

    if (!title || !date || !time) {
        alert("Please fill in all required fields.");
        return;
    }

    const eventData = {
        id: editingEventId || Date.now().toString(),

        title: title,

        date: date,

        time: time,

        category: eventCategory.value,

        description: eventDescription.value.trim()
    };

    if (editingEventId !== null) {

        // Update existing event
        events = events.map(event =>
            event.id === editingEventId
                ? eventData
                : event
        );

        alert("Event updated successfully!");

    } else {

        // Add a new event
        events.push(eventData);

        alert("New village event added successfully!");
    }

    saveEvents();

    selectedDate = date;

    const savedDate = new Date(date + "T12:00:00");

    displayedMonth = savedDate.getMonth();
    displayedYear = savedDate.getFullYear();

    resetForm();

    renderCalendar();
    renderUpcomingEvents();
    scheduleNotifications();
});

// ======================================
// EDIT EVENT
// ======================================

function editEvent(id) {

    const event = events.find(
        item => item.id === id
    );

    if (!event) return;

    editingEventId = id;

    eventTitle.value = event.title;
    eventDate.value = event.date;
    eventTime.value = event.time;
    eventCategory.value = event.category;
    eventDescription.value = event.description;

    formHeading.textContent = "Edit Event";

    saveBtn.textContent = "Save Changes";

    cancelEditBtn.hidden = false;

    selectedDate = event.date;

    const date = new Date(event.date + "T12:00:00");

    displayedMonth = date.getMonth();
    displayedYear = date.getFullYear();

    renderCalendar();

    // Scroll to the event form
    document.querySelector(".event-card").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ======================================
// DELETE EVENT
// ======================================

function deleteEvent(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    events = events.filter(
        event => event.id !== id
    );

    saveEvents();

    if (editingEventId === id) {
        resetForm();
    }

    renderCalendar();
    renderUpcomingEvents();
    scheduleNotifications();
}

// ======================================
// RESET EVENT FORM
// ======================================

function resetForm() {

    eventForm.reset();

    editingEventId = null;

    formHeading.textContent = "Add New Event";

    saveBtn.textContent = "+ Add Event";

    cancelEditBtn.hidden = true;

    eventDate.value = selectedDate;
}

cancelEditBtn.addEventListener("click", resetForm);

// ======================================
// UPCOMING EVENTS DISPLAY
// ======================================

function renderUpcomingEvents() {

    upcomingEvents.innerHTML = "";

    const today = formatDate(new Date());

    const futureEvents = events
        .filter(event => event.date >= today)
        .sort((a, b) => {

            const dateA = new Date(
                `${a.date}T${a.time}`
            );

            const dateB = new Date(
                `${b.date}T${b.time}`
            );

            return dateA - dateB;
        });

    eventCount.textContent = futureEvents.length;

    if (futureEvents.length === 0) {

        upcomingEvents.innerHTML =
            '<p class="empty-message">No upcoming events.</p>';

        return;
    }

    futureEvents.forEach(event => {

        const item = document.createElement("div");

        item.className = "upcoming-item";

        const title = document.createElement("h4");
        title.textContent = event.title;

        const category = document.createElement("span");
        category.className = "category-tag";
        category.textContent = event.category;

        const dateText = document.createElement("p");
        dateText.textContent = "📅 " +
            new Date(event.date + "T12:00:00").toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                }
            );

        const timeText = document.createElement("p");
        timeText.textContent = "🕒 " + event.time;

        const description = document.createElement("p");
        description.textContent =
            event.description || "No description provided.";

        const actions = document.createElement("div");
        actions.className = "event-actions";

        const editButton = document.createElement("button");

        editButton.className = "edit-btn";
        editButton.textContent = "✏ Edit";

        editButton.addEventListener("click", () => {
            editEvent(event.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "🗑 Delete";

        deleteButton.addEventListener("click", () => {
            deleteEvent(event.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        item.appendChild(category);
        item.appendChild(title);
        item.appendChild(dateText);
        item.appendChild(timeText);
        item.appendChild(description);
        item.appendChild(actions);

        upcomingEvents.appendChild(item);
    });
}

// ======================================
// BROWSER NOTIFICATIONS
// ======================================

notificationBtn.addEventListener("click", async () => {

    if (!("Notification" in window)) {

        alert("Your browser does not support notifications.");
        return;
    }

    if (!window.isSecureContext) {

        alert(
            "Notifications require HTTPS or localhost. " +
            "Please open the website in a secure context."
        );

        return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {

        notificationBtn.textContent = "🔔 Notifications Enabled";

        notificationBtn.classList.add("enabled");

        alert("Notifications enabled successfully!");

        scheduleNotifications();

    } else {

        alert(
            "Notification permission was not granted. " +
            "Please enable notifications in your browser settings."
        );
    }
});

// Schedule alerts for future events.
// These timers work while this webpage remains open.
function scheduleNotifications() {

    // Clear previous timers
    notificationTimers.forEach(timer => clearTimeout(timer));

    notificationTimers = [];

    if (
        !("Notification" in window) ||
        Notification.permission !== "granted"
    ) {
        return;
    }

    const now = Date.now();

    events.forEach(event => {

        const eventDateTime = new Date(
            `${event.date}T${event.time}`
        ).getTime();

        const delay = eventDateTime - now;

        // Schedule notification only for future events
        if (delay > 0 && delay <= 2147483647) {

            const timer = setTimeout(() => {

                new Notification("Village Event Reminder", {
                    body: `${event.title} is starting now!`,
                    tag: `village-event-${event.id}`
                });

            }, delay);

            notificationTimers.push(timer);
        }
    });
}

// ======================================
// INITIALIZE CALENDAR
// ======================================

eventDate.value = selectedDate;

renderCalendar();

renderUpcomingEvents();

scheduleNotifications();

// Restore notification button appearance
if (
    "Notification" in window &&
    Notification.permission === "granted"
) {

    notificationBtn.textContent = "🔔 Notifications Enabled";

    notificationBtn.classList.add("enabled");
}

// Refresh upcoming events and calendar when returning to the tab
document.addEventListener("visibilitychange", () => {

    if (!document.hidden) {

        renderCalendar();
        renderUpcomingEvents();
        scheduleNotifications();
    }
});