
/* ==========================================
   VILLAGE ADMINISTRATOR
   COMMUNITY FUND MANAGEMENT
========================================== */

const STORAGE_KEY = "villageCommunityFunds";
const FINANCE_STORAGE_KEY = "villageCommunityFinance.v2";

/* ==========================================
   INITIAL FUND DATA
========================================== */

let funds = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
    {
        id: 1,
        name: "Village Road Development",
        category: "Village Development",
        description: "Support the repair and improvement of village roads.",
        target: 100000,
        collected: 35000,
        deadline: "2026-12-31",
        status: "Active"
    },
    {
        id: 2,
        name: "Education Support Fund",
        category: "Education",
        description: "Provide educational materials and support to village students.",
        target: 50000,
        collected: 18000,
        deadline: "2026-12-20",
        status: "Active"
    },
    {
        id: 3,
        name: "Clean Drinking Water",
        category: "Water Supply",
        description: "Improve drinking water facilities and village water infrastructure.",
        target: 75000,
        collected: 25000,
        deadline: "2027-01-15",
        status: "Paused"
    }
];

/* ==========================================
   CATEGORY ICONS
========================================== */

const icons = {
    "Village Development": "🏘️",
    "Education": "🎓",
    "Healthcare": "🏥",
    "Health": "🏥",
    "Water Supply": "💧",
    "Old Age Support": "👴",
    "Emergency Support": "🤝",
    "Road Development": "🛣️",
    "Other": "🌱"
};

/* ==========================================
   COMMON FUNCTIONS
========================================== */

function saveFunds() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(funds));
}

function formatMoney(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

/* ==========================================
   FINANCE STORAGE
========================================== */

function getFinanceData() {
    try {
        return JSON.parse(
            localStorage.getItem(FINANCE_STORAGE_KEY)
        ) || {};
    } catch (error) {
        return {};
    }
}

function getAdminTransactions() {
    const data = getFinanceData();

    if (Array.isArray(data)) {
        return data;
    }

    return Array.isArray(data.transactions)
        ? data.transactions
        : [];
}

function saveAdminTransactions(transactions) {
    const data = getFinanceData();

    if (Array.isArray(data)) {
        localStorage.setItem(
            FINANCE_STORAGE_KEY,
            JSON.stringify({ transactions })
        );
    } else {
        data.transactions = transactions;

        localStorage.setItem(
            FINANCE_STORAGE_KEY,
            JSON.stringify(data)
        );
    }
}

/* ==========================================
   TRANSACTION STATUS
========================================== */

function getTransactionStatus(transaction) {
    const status = String(
        transaction.status || "pending"
    ).toLowerCase();

    if (status === "verified" || status === "rejected") {
        return status;
    }

    return "pending";
}

/* ==========================================
   GET FUND TRANSACTIONS
========================================== */

function getFundTransactions(fund) {

    return getAdminTransactions().filter(transaction => {

        const transactionFund =
            transaction.fundName ||
            transaction.cause ||
            "";

        return transactionFund.trim().toLowerCase() ===
            fund.name.trim().toLowerCase();

    });
}

/* ==========================================
   FUND CONTRIBUTION DETAILS
========================================== */

function getFundContributionDetails(fund) {

    const transactions = getFundTransactions(fund);

    // Only verified transactions are counted.

    const verifiedTransactions = transactions.filter(
        transaction =>
            getTransactionStatus(transaction) === "verified"
    );

    // Calculate total verified donations.

    const collected = verifiedTransactions.reduce(
        (total, transaction) => {

            return total + Number(transaction.amount || 0);

        }, 0
    );

    // Calculate progress percentage.

    const percentage = Number(fund.target) > 0
        ? Math.min(
            (collected / Number(fund.target)) * 100,
            100
        )
        : 0;

    // Calculate unique verified contributors.

    const contributorCount = new Set(
        verifiedTransactions.map(transaction => {

            return transaction.residentId ||
                transaction.userId ||
                transaction.email ||
                transaction.name ||
                transaction.residentName ||
                transaction.reference ||
                transaction.transactionId ||
                transaction.id;

        })
    ).size;

    // Calculate remaining amount.

    const remainingAmount = Math.max(
        0,
        Number(fund.target) - collected
    );

    return {
        transactions,
        verifiedTransactions,
        collected,
        percentage,
        contributorCount,
        remainingAmount
    };
}

/* ==========================================
   CONTRIBUTION SHARE
========================================== */

function getResidentShare(transaction, fund) {

    const details = getFundContributionDetails(fund);

    if (
        getTransactionStatus(transaction) !== "verified" ||
        details.collected <= 0
    ) {
        return 0;
    }

    return (
        Number(transaction.amount || 0) /
        details.collected
    ) * 100;
}

/* ==========================================
   DASHBOARD STATISTICS
========================================== */

function updateStats() {

    document.getElementById("totalFunds").textContent =
        funds.length;

    const target = funds.reduce(
        (sum, fund) =>
            sum + Number(fund.target || 0),
        0
    );

    // Use verified transactions instead of old stored values.

    const collected = funds.reduce(
        (sum, fund) => {

            const details = getFundContributionDetails(fund);

            return sum + details.collected;

        }, 0
    );

    const active = funds.filter(
        fund => fund.status === "Active"
    ).length;

    document.getElementById("totalTarget").textContent =
        formatMoney(target);

    document.getElementById("totalCollected").textContent =
        formatMoney(collected);

    document.getElementById("activeFunds").textContent =
        active;
}

/* ==========================================
   RENDER COMMUNITY FUND CARDS
========================================== */

function renderFunds() {

    const grid = document.getElementById("fundGrid");

    const search = document.getElementById("searchFund")
        .value.toLowerCase();

    const filter = document.getElementById("filterStatus").value;

    const filtered = funds.filter(fund => {

        const matchesSearch =
            fund.name.toLowerCase().includes(search) ||
            fund.category.toLowerCase().includes(search) ||
            fund.description.toLowerCase().includes(search);

        const matchesStatus =
            filter === "all" || fund.status === filter;

        return matchesSearch && matchesStatus;

    });

    grid.innerHTML = "";

    if (filtered.length === 0) {

        grid.innerHTML = `
            <div class="empty-state">
                <h3>No community funds found</h3>
                <p>Create a new fund or change your search filters.</p>
            </div>
        `;

        updateStats();
        return;
    }

    filtered.forEach(fund => {

        // Get verified contribution information.

        const details = getFundContributionDetails(fund);

        const collected = details.collected;
        const percentage = details.percentage;
        const contributorCount = details.contributorCount;
        const remainingAmount = details.remainingAmount;

        const icon = icons[fund.category] || "💰";

        const statusClass =
            fund.status.toLowerCase() === "active"
                ? "active"
                : fund.status.toLowerCase();

        grid.innerHTML += `

            <div class="fund-card">

                <!-- CARD HEADER -->

                <div class="fund-card-header">

                    <div class="fund-icon">
                        ${icon}
                    </div>

                    <span class="status-badge ${statusClass}">
                        ${escapeHTML(fund.status)}
                    </span>

                </div>

                <!-- FUND INFORMATION -->

                <h3>${escapeHTML(fund.name)}</h3>

                <span class="fund-category">
                    ${escapeHTML(fund.category)}
                </span>

                <p class="fund-description">
                    ${escapeHTML(fund.description)}
                </p>

                <!-- AMOUNT COLLECTED -->

                <div class="amount-row">

                    <span>Amount Collected</span>

                    <strong>
                        ${formatMoney(collected)}
                    </strong>

                </div>

                <!-- PROGRESS LABEL -->

                <div class="fund-progress-label">

                    <span>Fund Target Progress</span>

                    <strong>
                        ${percentage.toFixed(1)}%
                    </strong>

                </div>

                <!-- PROGRESS BAR -->

                <div class="progress-track">

                    <div
                        class="progress-fill"
                        style="width:${percentage}%"
                    ></div>

                </div>

                <!-- TARGET AMOUNT -->

                <div class="amount-row">

                    <span>Target Amount</span>

                    <strong>
                        ${formatMoney(fund.target)}
                    </strong>

                </div>

                <!-- CONTRIBUTION INFORMATION -->

                <div class="contribution-info">

                    <p>
                        👥 Verified Contributors:

                        <strong>
                            ${contributorCount}
                        </strong>
                    </p>

                    <p>
                        💰 Remaining Amount:

                        <strong>
                            ${formatMoney(remainingAmount)}
                        </strong>
                    </p>

                    <p>
                        📈 Fund Progress:

                        <strong>
                            ${percentage.toFixed(1)}% completed
                        </strong>
                    </p>

                </div>

                <!-- DEADLINE -->

                <div class="fund-deadline">

                    📅 Deadline:

                    <strong>
                        ${escapeHTML(fund.deadline || "Not specified")}
                    </strong>

                </div>

                <!-- FUND ACTIONS -->

                <div class="fund-actions">

                    <button
                        class="edit-btn"
                        data-action="edit"
                        data-id="${escapeHTML(fund.id)}"
                    >
                        ✏️ Edit
                    </button>

                    <button
                        class="status-btn"
                        data-action="status"
                        data-id="${escapeHTML(fund.id)}"
                    >
                        ${
                            fund.status === "Active"
                                ? "⏸ Pause"
                                : fund.status === "Paused"
                                    ? "▶ Activate"
                                    : "Closed"
                        }
                    </button>

                    <button
                        class="delete-btn"
                        data-action="delete"
                        data-id="${escapeHTML(fund.id)}"
                    >
                        🗑 Delete
                    </button>

                </div>

            </div>

        `;

    });

    updateStats();
}

/* ==========================================
   CREATE NEW FUND
========================================== */

function openForm() {

    document.getElementById("fundForm").reset();

    document.getElementById("fundId").value = "";

    document.getElementById("formTitle").textContent =
        "Create Community Fund";

    document.getElementById("saveBtn").textContent =
        "Create Fund";

    document.getElementById("fundStatus").value =
        "Active";

    document.getElementById("fundModal").classList.add("show");
}

function closeForm() {

    document.getElementById("fundModal")
        .classList.remove("show");

}

/* ==========================================
   EDIT FUND
========================================== */

function editFund(id) {

    const fund = funds.find(
        item => String(item.id) === String(id)
    );

    if (!fund) return;

    document.getElementById("fundId").value = fund.id;

    document.getElementById("fundName").value = fund.name;

    document.getElementById("fundCategory").value =
        fund.category;

    document.getElementById("fundDescription").value =
        fund.description;

    document.getElementById("fundTarget").value =
        fund.target;

    document.getElementById("fundDeadline").value =
        fund.deadline;

    document.getElementById("fundStatus").value =
        fund.status;

    document.getElementById("formTitle").textContent =
        "Edit Community Fund";

    document.getElementById("saveBtn").textContent =
        "Save Changes";

    document.getElementById("fundModal")
        .classList.add("show");
}

/* ==========================================
   SAVE FUND FORM
========================================== */

document.getElementById("fundForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const id = document.getElementById("fundId").value;

        const name = document.getElementById("fundName")
            .value.trim();

        const category = document.getElementById("fundCategory")
            .value;

        const description = document.getElementById("fundDescription")
            .value.trim();

        const target = Number(
            document.getElementById("fundTarget").value
        );

        const deadline = document.getElementById("fundDeadline")
            .value;

        const status = document.getElementById("fundStatus")
            .value;

        if (
            !name ||
            !category ||
            !description ||
            !Number.isFinite(target) ||
            target <= 0 ||
            !deadline
        ) {

            showToast("Please enter all valid fund details.");
            return;

        }

        if (id) {

            const index = funds.findIndex(
                fund => String(fund.id) === String(id)
            );

            if (index !== -1) {

                funds[index] = {
                    ...funds[index],
                    name,
                    category,
                    description,
                    target,
                    deadline,
                    status
                };

            }

            showToast("Community fund updated successfully!");

        } else {

            funds.unshift({

                id: Date.now(),

                name,
                category,
                description,
                target,

                collected: 0,

                deadline,
                status

            });

            showToast("New community fund created successfully!");

        }

        saveFunds();

        renderFunds();

        closeForm();

    });

/* ==========================================
   CHANGE FUND STATUS
========================================== */

function changeStatus(id) {

    const fund = funds.find(
        item => String(item.id) === String(id)
    );

    if (!fund) return;

    if (fund.status === "Closed") {

        showToast("Closed funds cannot be reactivated here.");
        return;

    }

    fund.status =
        fund.status === "Active"
            ? "Paused"
            : "Active";

    saveFunds();

    renderFunds();

    showToast("Fund status updated.");

}

/* ==========================================
   DELETE FUND
========================================== */

function deleteFund(id) {

    const fund = funds.find(
        item => String(item.id) === String(id)
    );

    if (!fund) return;

    if (!confirm(
        `Are you sure you want to delete "${fund.name}"?`
    )) {
        return;
    }

    funds = funds.filter(
        item => String(item.id) !== String(id)
    );

    saveFunds();

    renderFunds();

    showToast("Fund deleted successfully.");

}

/* ==========================================
   FUND CARD BUTTON EVENTS
========================================== */

document.getElementById("fundGrid")
    .addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        if (action === "edit") {
            editFund(id);
        }

        if (action === "status") {
            changeStatus(id);
        }

        if (action === "delete") {
            deleteFund(id);
        }

    });

/* ==========================================
   SEARCH AND FILTER FUNDS
========================================== */

document.getElementById("searchFund")
    .addEventListener("input", renderFunds);

document.getElementById("filterStatus")
    .addEventListener("change", renderFunds);

/* ==========================================
   CLOSE MODAL
========================================== */

document.getElementById("fundModal")
    .addEventListener("click", function(event) {

        if (event.target === this) {
            closeForm();
        }

    });

/* ==========================================
   ADMIN TRANSACTION MANAGEMENT
========================================== */

function getTransactionDate(transaction) {

    const date =
        transaction.date ||
        transaction.createdAt ||
        transaction.timestamp;

    if (!date) return "Not available";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
        ? String(date)
        : parsed.toLocaleString("en-IN");

}

/* ==========================================
   RENDER TRANSACTION STATISTICS
========================================== */

function renderAdminTransactions() {

    const transactions = getAdminTransactions();

    const tbody = document.getElementById(
        "adminTransactionBody"
    );

    if (!tbody) return;

    const search = document.getElementById(
        "transactionSearch"
    ).value.toLowerCase();

    const filter = document.getElementById(
        "transactionStatusFilter"
    ).value;

    const verified = transactions.filter(
        t => getTransactionStatus(t) === "verified"
    );

    const pending = transactions.filter(
        t => getTransactionStatus(t) === "pending"
    );

    const rejected = transactions.filter(
        t => getTransactionStatus(t) === "rejected"
    );

    const verifiedAmount = verified.reduce(
        (sum, t) => sum + Number(t.amount || 0),
        0
    );

    const pendingAmount = pending.reduce(
        (sum, t) => sum + Number(t.amount || 0),
        0
    );

    // Update transaction statistics.

    document.getElementById("adminTotalTransactions")
        .textContent = transactions.length;

    document.getElementById("adminVerifiedAmount")
        .textContent = formatMoney(verifiedAmount);

    document.getElementById("adminPendingAmount")
        .textContent = formatMoney(pendingAmount);

    document.getElementById("adminRejectedCount")
        .textContent = rejected.length;

    // Search and filter.

    const filtered = transactions.filter(transaction => {

        const status = getTransactionStatus(transaction);

        const searchable = [

            transaction.id,
            transaction.transactionId,
            transaction.name,
            transaction.residentName,
            transaction.fundName,
            transaction.cause,
            transaction.method,
            transaction.reference,
            transaction.utr

        ].join(" ").toLowerCase();

        return searchable.includes(search) &&
            (filter === "all" || status === filter);

    });

    tbody.innerHTML = "";

    if (filtered.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="10" class="no-transactions">
                    No transactions found.
                </td>
            </tr>
        `;

        return;
    }

    // Generate transaction table rows.

    filtered.forEach((transaction, index) => {

        const status = getTransactionStatus(transaction);

        const transactionId =
            transaction.transactionId ||
            transaction.id ||
            "TXN-" + (index + 1);

        const resident =
            transaction.name ||
            transaction.residentName ||
            "Resident";

        const fundName =
            transaction.fundName ||
            transaction.cause ||
            "Community Fund";

        const method =
            transaction.method ||
            transaction.paymentMethod ||
            "Not specified";

        const reference =
            transaction.reference ||
            transaction.utr ||
            "Not provided";

        const amount = Number(transaction.amount || 0);

        // Find corresponding fund.

        const fund = funds.find(item =>
            item.name.trim().toLowerCase() ===
            fundName.trim().toLowerCase()
        );

        // Calculate contribution share.

        const share = fund
            ? getResidentShare(transaction, fund)
            : 0;

        const row = document.createElement("tr");

        row.innerHTML = `

            <td class="transaction-id">
                ${escapeHTML(transactionId)}
            </td>

            <td>
                ${escapeHTML(resident)}
            </td>

            <td>
                ${escapeHTML(fundName)}
            </td>

            <td class="transaction-amount">
                ${formatMoney(amount)}
            </td>

            <td class="contribution-share">
                ${
                    status === "verified"
                        ? share.toFixed(1) + "%"
                        : "—"
                }
            </td>

            <td class="payment-method">
                ${escapeHTML(method)}
            </td>

            <td>
                ${escapeHTML(getTransactionDate(transaction))}
            </td>

            <td>
                ${escapeHTML(reference)}
            </td>

            <td>
                <span class="transaction-status ${status}">
                    ${status}
                </span>
            </td>

            <td>

                ${
                    status === "pending"

                    ? `
                        <button
                            class="verify-btn"
                            data-action="verify"
                            data-id="${escapeHTML(transactionId)}"
                        >
                            Verify
                        </button>

                        <button
                            class="reject-btn"
                            data-action="reject"
                            data-id="${escapeHTML(transactionId)}"
                        >
                            Reject
                        </button>
                    `

                    : `
                        <span>
                            ${
                                status === "verified"
                                    ? "Completed"
                                    : "Rejected"
                            }
                        </span>
                    `
                }

            </td>

        `;

        tbody.appendChild(row);

    });

}

/* ==========================================
   VERIFY OR REJECT TRANSACTIONS
========================================== */

function updateTransactionStatus(id, newStatus) {

    const transactions = getAdminTransactions();

    const transaction = transactions.find(t =>
        String(t.transactionId || t.id) === String(id)
    );

    if (!transaction) {

        showToast("Transaction not found.");
        return;

    }

    if (getTransactionStatus(transaction) !== "pending") {

        showToast("This transaction has already been processed.");
        return;

    }

    const action =
        newStatus === "verified"
            ? "verify"
            : "reject";

    if (!confirm(
        `Are you sure you want to ${action} this transaction?`
    )) {
        return;
    }

    transaction.status = newStatus;

    saveAdminTransactions(transactions);

    // Refresh transactions and fund progress.

    renderAdminTransactions();

    renderFunds();

    showToast(
        newStatus === "verified"
            ? "Transaction verified successfully!"
            : "Transaction rejected."
    );

}

/* ==========================================
   TRANSACTION BUTTON EVENTS
========================================== */

document.getElementById("adminTransactionBody")
    .addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        if (action === "verify") {

            updateTransactionStatus(id, "verified");

        }

        if (action === "reject") {

            updateTransactionStatus(id, "rejected");

        }

    });

/* ==========================================
   TRANSACTION SEARCH AND FILTER
========================================== */

document.getElementById("transactionSearch")
    .addEventListener("input", renderAdminTransactions);

document.getElementById("transactionStatusFilter")
    .addEventListener("change", renderAdminTransactions);

/* ==========================================
   INITIAL PAGE LOAD
========================================== */

saveFunds();

renderFunds();

renderAdminTransactions();

/* ==========================================
   END OF COMMUNITY FUND MANAGEMENT
========================================== */

