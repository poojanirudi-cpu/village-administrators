
// ==========================================
// COMPLAINT RECORDS - ADMINISTRATOR DASHBOARD
// ==========================================

// STORAGE KEY
const STORAGE_KEY = "villageComplaints";

// DOM ELEMENTS
const tableBody = document.getElementById("complaintTableBody");
const emptyMessage = document.getElementById("emptyMessage");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const resolvedCount = document.getElementById("resolvedCount");

const recordCount = document.getElementById("recordCount");

const complaintModal = document.getElementById("complaintModal");
const modalContent = document.getElementById("modalContent");

const officerModal = document.getElementById("officerModal");
const officerForm = document.getElementById("officerForm");

let complaints = [];
let selectedComplaintId = null;

// ==========================================
// LOAD COMPLAINTS
// ==========================================

function loadComplaints() {

    try {
        complaints = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (!Array.isArray(complaints)) {
            complaints = [];
        }

    } catch (error) {
        console.error("Unable to load complaint records:", error);
        complaints = [];
    }

    renderDashboard();
}

// ==========================================
// SAVE COMPLAINTS
// ==========================================

function saveComplaints() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(complaints)
    );

    renderDashboard();
}

// ==========================================
// CURRENT DATE
// ==========================================

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// ==========================================
// DATE FORMATTING
// ==========================================

function formatDate(date) {

    if (!date) return "-";

    const parsedDate = new Date(date + "T12:00:00");

    if (Number.isNaN(parsedDate.getTime())) {
        return "-";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// ==========================================
// SAFE TEXT HELPER
// ==========================================

function createTextCell(value, className = "") {

    const td = document.createElement("td");

    td.textContent = value || "-";

    if (className) {
        td.className = className;
    }

    return td;
}

// ==========================================
// DASHBOARD SUMMARY
// ==========================================

function updateSummary() {

    const total = complaints.length;

    const pending = complaints.filter(
        complaint => complaint.status === "pending"
    ).length;

    const resolved = complaints.filter(
        complaint => complaint.status === "resolved"
    ).length;

    totalCount.textContent = total;
    pendingCount.textContent = pending;
    resolvedCount.textContent = resolved;
}

// ==========================================
// CREATE STATUS CELL
// ==========================================

function createStatusCell(isActive, label) {

    const td = document.createElement("td");

    const indicator = document.createElement("span");

    indicator.className = isActive
        ? "status-check active"
        : "status-check inactive";

    indicator.textContent = isActive ? "✓" : "—";

    td.appendChild(indicator);

    const text = document.createElement("span");

    text.className = "status-text";
    text.textContent = isActive ? label : "";

    td.appendChild(text);

    return td;
}

// ==========================================
// CREATE BUTTON
// ==========================================

function createButton(text, className, action, id) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = text;
    button.className = className;

    button.dataset.action = action;
    button.dataset.id = id;

    return button;
}

// ==========================================
// RENDER COMPLAINT TABLE
// ==========================================

function renderComplaints() {

    tableBody.innerHTML = "";

    const searchValue = searchInput.value
        .trim()
        .toLowerCase();

    const filterValue = statusFilter.value;

    const filteredComplaints = complaints.filter(complaint => {

        const username = String(complaint.username || "").toLowerCase();
        const subject = String(complaint.subject || "").toLowerCase();

        const matchesSearch =
            username.includes(searchValue) ||
            subject.includes(searchValue);

        const matchesStatus =
            filterValue === "all" ||
            complaint.status === filterValue;

        return matchesSearch && matchesStatus;
    });

    filteredComplaints.forEach((complaint, index) => {

        const row = document.createElement("tr");

        // SERIAL NUMBER
        row.appendChild(
            createTextCell(index + 1)
        );

        // USERNAME
        row.appendChild(
            createTextCell(complaint.username)
        );

        // SUBJECT
        row.appendChild(
            createTextCell(complaint.subject)
        );

        // STATUS - NOT PENDING
        row.appendChild(
            createStatusCell(
                complaint.status === "resolved",
                "Resolved"
            )
        );

        // STATUS - PENDING
        row.appendChild(
            createStatusCell(
                complaint.status === "pending",
                "Pending"
            )
        );

        // OFFICER NAME
        const officerCell = document.createElement("td");

        if (complaint.officerName) {

            const name = document.createElement("span");

            name.className = "officer-name";
            name.textContent = complaint.officerName;

            officerCell.appendChild(name);

        } else {

            officerCell.textContent = "Not Assigned";
        }

        row.appendChild(officerCell);

        // OFFICER PHONE NUMBER
        row.appendChild(
            createTextCell(complaint.officerPhone)
        );

        // DATE OF SUBMISSION
        row.appendChild(
            createTextCell(
                formatDate(complaint.submissionDate)
            )
        );

        // DATE OF RESPONSE
        row.appendChild(
            createTextCell(
                formatDate(complaint.responseDate)
            )
        );

        // COMPLAINT FORM BUTTON
        const formCell = document.createElement("td");

        formCell.appendChild(
            createButton(
                "📄 View Form",
                "view-btn",
                "view",
                complaint.id
            )
        );

        row.appendChild(formCell);

        // ACTION BUTTONS
        const actionCell = document.createElement("td");

        actionCell.className = "action-cell";

        actionCell.appendChild(
            createButton(
                complaint.officerName
                    ? "Change Officer"
                    : "Assign Officer",
                "assign-btn",
                "assign",
                complaint.id
            )
        );

        if (complaint.status === "pending") {

            actionCell.appendChild(
                createButton(
                    "✓ Resolve",
                    "resolve-btn",
                    "resolve",
                    complaint.id
                )
            );

        } else {

            actionCell.appendChild(
                createButton(
                    "↺ Reopen",
                    "pending-btn",
                    "reopen",
                    complaint.id
                )
            );
        }

        row.appendChild(actionCell);

        tableBody.appendChild(row);
    });

    // EMPTY MESSAGE
    emptyMessage.style.display =
        filteredComplaints.length === 0 ? "block" : "none";

    recordCount.textContent =
        `Showing ${filteredComplaints.length} of ${complaints.length} records`;
}

// ==========================================
// RENDER COMPLETE DASHBOARD
// ==========================================

function renderDashboard() {

    updateSummary();
    renderComplaints();
}

// ==========================================
// VIEW COMPLAINT FORM / DETAILS
// ==========================================

function viewComplaint(id) {

    const complaint = complaints.find(
        item => String(item.id) === String(id)
    );

    if (!complaint) return;

    modalContent.innerHTML = "";

    const details = [
        ["Username", complaint.username],
        ["Subject", complaint.subject],
        ["Complaint Description", complaint.description],
        ["Date of Submission", formatDate(complaint.submissionDate)],
        ["Status", complaint.status],
        ["Officer Assigned", complaint.officerName],
        ["Officer Phone Number", complaint.officerPhone],
        ["Date of Response", formatDate(complaint.responseDate)],
        ["Administrator Response", complaint.response]
    ];

    details.forEach(([label, value]) => {

        const row = document.createElement("div");

        row.className = "detail-row";

        const heading = document.createElement("strong");

        heading.textContent = label;

        const content = document.createElement("p");

        content.textContent = value || "Not provided";

        row.appendChild(heading);
        row.appendChild(content);

        modalContent.appendChild(row);
    });

    complaintModal.classList.add("show");
}

// CLOSE COMPLAINT POPUP
document.getElementById("closeModal").addEventListener(
    "click",
    () => complaintModal.classList.remove("show")
);

// ==========================================
// ASSIGN OFFICER
// ==========================================

function openOfficerModal(id) {

    const complaint = complaints.find(
        item => String(item.id) === String(id)
    );

    if (!complaint) return;

    selectedComplaintId = id;

    document.getElementById("officerName").value =
        complaint.officerName || "";

    document.getElementById("officerPhone").value =
        complaint.officerPhone || "";

    officerModal.classList.add("show");
}

// CLOSE OFFICER POPUP
document.getElementById("closeOfficerModal").addEventListener(
    "click",
    () => {
        officerModal.classList.remove("show");
        selectedComplaintId = null;
    }
);

// SAVE OFFICER DETAILS
officerForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const complaint = complaints.find(
        item => String(item.id) === String(selectedComplaintId)
    );

    if (!complaint) return;

    complaint.officerName =
        document.getElementById("officerName").value.trim();

    complaint.officerPhone =
        document.getElementById("officerPhone").value.trim();

    saveComplaints();

    officerModal.classList.remove("show");

    selectedComplaintId = null;

    officerForm.reset();

    alert("Officer assigned successfully!");
});

// ==========================================
// UPDATE COMPLAINT STATUS
// ==========================================

function updateComplaintStatus(id, newStatus) {

    const complaint = complaints.find(
        item => String(item.id) === String(id)
    );

    if (!complaint) return;

    if (newStatus === "resolved") {

        const confirmation = confirm(
            "Are you sure this complaint has been resolved?"
        );

        if (!confirmation) return;

        complaint.status = "resolved";

        complaint.responseDate = new Date().toLocaleDateString("en-CA");

        const response = prompt(
            "Enter the response or resolution details (optional):"
        );

        complaint.response = response || "";

    } else {

        const confirmation = confirm(
            "Do you want to reopen this complaint?"
        );

        if (!confirmation) return;

        complaint.status = "pending";

        complaint.responseDate = "";
        complaint.response = "";
    }

    saveComplaints();
}

// ==========================================
// TABLE ACTION HANDLING
// ==========================================

tableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "view") {
        viewComplaint(id);
    }

    if (action === "assign") {
        openOfficerModal(id);
    }

    if (action === "resolve") {
        updateComplaintStatus(id, "resolved");
    }

    if (action === "reopen") {
        updateComplaintStatus(id, "pending");
    }
});

// ==========================================
// SEARCH AND FILTER
// ==========================================

searchInput.addEventListener("input", renderComplaints);

statusFilter.addEventListener("change", renderComplaints);

// ==========================================
// REFRESH RECORDS
// ==========================================

document.getElementById("refreshBtn").addEventListener(
    "click",
    loadComplaints
);

// ==========================================
// SYNC RECORDS FROM OTHER TABS
// ==========================================

window.addEventListener("storage", function(event) {

    if (event.key === STORAGE_KEY) {
        loadComplaints();
    }
});

// ==========================================
// CLOSE MODALS WHEN CLICKING OUTSIDE
// ==========================================

[complaintModal, officerModal].forEach(modal => {

    modal.addEventListener("click", function(event) {

        if (event.target === modal) {
            modal.classList.remove("show");
        }
    });
});

// ==========================================
// INITIALIZE PAGE
// ==========================================

loadComplaints();