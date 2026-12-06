
const form = document.getElementById("noticeForm");
const noticeList = document.getElementById("noticeList");

let notices = JSON.parse(localStorage.getItem("villageNotices")) || [];
let editId = null;

function saveNotices() {
    localStorage.setItem("villageNotices", JSON.stringify(notices));
}

function displayNotices() {
    noticeList.innerHTML = "";

    document.getElementById("totalNotices").textContent =
        notices.length;

    document.getElementById("importantNotices").textContent =
        notices.filter(n => n.important).length;

    if (notices.length === 0) {
        noticeList.innerHTML = `
        <div class="empty">
            <span>📭</span>
            <h3>No Notices Yet</h3>
            <p>Published notices will appear here.</p>
        </div>`;
        return;
    }

    notices.forEach(notice => {
        const card = document.createElement("div");

        card.className = notice.important
            ? "notice-card urgent"
            : "notice-card";

        const top = document.createElement("div");
        top.className = "notice-top";

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = notice.category;

        const date = document.createElement("span");
        date.className = "notice-date";
        date.textContent = notice.date;

        top.append(category, date);

        const heading = document.createElement("h3");
        heading.textContent =
            (notice.important ? "⭐ " : "") + notice.title;

        const description = document.createElement("p");
        description.textContent = notice.description;

        const actions = document.createElement("div");
        actions.className = "notice-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "✏️ Edit";
        editButton.addEventListener("click", () => editNotice(notice.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "🗑 Delete";
        deleteButton.addEventListener("click", () => deleteNotice(notice.id));

        actions.append(editButton, deleteButton);
        card.append(top, heading, description, actions);
        noticeList.appendChild(card);
    });
}

form.addEventListener("submit", function(e) {
    e.preventDefault();

    const notice = {
        id: editId || Date.now(),
        title: document.getElementById("title").value.trim(),
        category: document.getElementById("category").value,
        date: document.getElementById("date").value,
        description: document.getElementById("description").value.trim(),
        important: document.getElementById("important").checked
    };

    if (!notice.title || !notice.description) {
        alert("Please fill in all details.");
        return;
    }

    if (editId) {
        notices = notices.map(n =>
            n.id === editId ? notice : n
        );
        editId = null;
    } else {
        notices.unshift(notice);
    }

    saveNotices();
    displayNotices();
    form.reset();

    document.querySelector(".publish-btn").textContent =
        "📢 Publish Notice";
});

function editNotice(id) {
    const notice = notices.find(n => n.id === id);
    if (!notice) return;

    document.getElementById("title").value = notice.title;
    document.getElementById("category").value = notice.category;
    document.getElementById("date").value = notice.date;
    document.getElementById("description").value = notice.description;
    document.getElementById("important").checked = notice.important;

    editId = id;

    document.querySelector(".publish-btn").textContent =
        "💾 Update Notice";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteNotice(id) {
    if (confirm("Are you sure you want to delete this notice?")) {
        notices = notices.filter(n => n.id !== id);
        saveNotices();
        displayNotices();
    }
}

displayNotices();
