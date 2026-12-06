
'use strict';

/* =========================================
   COMMUNITY FINANCE
   THE VILLAGE ADMINISTRATOR
========================================= */

/* CONFIGURATION */

const CONFIG = {
    storageKey: 'villageCommunityFinance.v2',
    overallTarget: 200000
};

const METHODS = {
    gpay: 'Google Pay',
    phonepe: 'PhonePe',
    paytm: 'Paytm',
    bhim: 'BHIM UPI',
    bank: 'Bank Transfer',
    cash: 'Cash'
};

const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

const $ = selector => document.querySelector(selector);

const esc = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[char]));


/* DONATION INITIATIVES */

const initiatives = [
    {
        id: 'old-age',
        title: 'Old Age Home Support',
        icon: '👵',
        description:
            'Support elderly residents with nutritious meals, medicines and essential supplies.',
        target: 50000
    },
    {
        id: 'school',
        title: 'School Development',
        icon: '🏫',
        description:
            'Improve classrooms, school facilities, learning materials and student resources.',
        target: 60000
    },
    {
        id: 'village',
        title: 'Village Development',
        icon: '🌳',
        description:
            'Help improve village infrastructure, public spaces and community facilities.',
        target: 50000
    },
    {
        id: 'water',
        title: 'Water Supply Improvement',
        icon: '💧',
        description:
            'Support drinking water facilities, pipeline maintenance and clean water access.',
        target: 40000
    }
];


/* LOCAL STORAGE */

function loadTransactions() {

    try {
        const stored = localStorage.getItem(CONFIG.storageKey);

        if (stored) {
            const parsed = JSON.parse(stored);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }

    } catch (error) {
        console.error('Unable to load transactions:', error);
    }

    return [];
}

let transactions = loadTransactions();

function saveTransactions() {

    try {
        localStorage.setItem(
            CONFIG.storageKey,
            JSON.stringify(transactions)
        );

    } catch (error) {
        console.error('Unable to save transactions:', error);
        toast('Unable to save transaction data.');
    }
}


/* APPLICATION STATE */

let selectedInitiative = null;
let adminMode = false;


/* HELPERS */

function uid() {
    return 'CF' + Date.now().toString(36).toUpperCase() +
        Math.random().toString(36).slice(2, 6).toUpperCase();
}

function dateText(date) {

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

}

function initiativeTotal(id) {

    return transactions
        .filter(item => item.initiativeId === id)
        .reduce((sum, item) => sum + Number(item.amount), 0);
}

function totalRaised() {

    return transactions.reduce(
        (sum, item) => sum + Number(item.amount),
        0
    );
}

function toast(message) {

    const element = $('#toast');

    element.textContent = message;

    element.classList.add('show');

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        element.classList.remove('show');
    }, 2800);
}


/* RENDER DONATION CARDS */

function renderInitiatives() {

    const grid = $('#donationGrid');

    grid.innerHTML = initiatives.map(item => {

        const raised = initiativeTotal(item.id);

        const percentage = Math.min(
            100,
            (raised / item.target) * 100
        );

        return `

            <article class="donation-card">

                <div class="donation-art">
                    <span>${item.icon}</span>
                </div>

                <div class="donation-info">

                    <h3>${esc(item.title)}</h3>

                    <p>${esc(item.description)}</p>

                    <div class="donation-numbers">

                        <strong>${currency.format(raised)}</strong>

                        <span>
                            Target ${currency.format(item.target)}
                        </span>

                    </div>

                    <div class="donation-progress">
                        <span style="width:${percentage}%"></span>
                    </div>

                    <button
                        type="button"
                        class="donate-btn"
                        data-donate="${item.id}">

                        Contribute Now →

                    </button>

                </div>

            </article>

        `;

    }).join('');

}


/* PIGGY BANK PROGRESS */

function updatePiggyBank() {

    const raised = totalRaised();

    const percentage = Math.min(
        100,
        (raised / CONFIG.overallTarget) * 100
    );

    $('#piggyTotal').textContent =
        currency.format(raised);

    $('#pigPercentage').textContent =
        Math.floor(percentage) + '%';

    $('#pigFill').style.transform =
        `translateY(${175 * (1 - percentage / 100)}px)`;

    $('#heroTotal').textContent =
        currency.format(raised);

    $('#heroDonors').textContent =
        transactions.length;

    $('#heroDrives').textContent =
        initiatives.length;

    $('#overallPercent').textContent =
        Math.floor(percentage) + '%';

    $('#overallProgress').style.width =
        percentage + '%';

    $('#progressRaised').textContent =
        currency.format(raised) + ' raised';

    $('#progressTarget').textContent =
        currency.format(CONFIG.overallTarget) + ' target';
}


/* PAYMENT DIALOG */

function openPayment(initiativeId) {

    selectedInitiative = initiatives.find(
        item => item.id === initiativeId
    );

    if (!selectedInitiative) return;

    $('#selectedCause').textContent =
        selectedInitiative.title;

    $('#selectedDescription').textContent =
        selectedInitiative.description;

    $('#paymentForm').reset();

    $('.amount-options button.active')?.classList.remove('active');

    $('#paymentDialog').showModal();
}


/* INITIATIVE SELECTION */

$('#donationGrid').addEventListener('click', event => {

    const button = event.target.closest('[data-donate]');

    if (!button) return;

    openPayment(button.dataset.donate);

});


/* CLOSE DIALOG */

$('#closePayment').addEventListener('click', () => {
    $('#paymentDialog').close();
});

$('#paymentDialog').addEventListener('click', event => {

    if (event.target === $('#paymentDialog')) {
        $('#paymentDialog').close();
    }

});


/* QUICK AMOUNTS */

document.querySelectorAll('[data-amount]').forEach(button => {

    button.addEventListener('click', () => {

        document.querySelectorAll('[data-amount]').forEach(item => {
            item.classList.remove('active');
        });

        button.classList.add('active');

        $('#paymentForm').elements.amount.value =
            button.dataset.amount;

    });

});


/* FALLING CURRENCY ANIMATION */

function dropMoney() {

    const container = $('#moneyRain');

    const numberOfNotes = 32;

    for (let i = 0; i < numberOfNotes; i++) {

        const note = document.createElement('div');

        note.className = 'money-note';

        note.textContent = '₹';

        note.style.left = Math.random() * 100 + '%';

        note.style.setProperty(
            '--duration',
            (3 + Math.random() * 3) + 's'
        );

        note.style.animationDelay =
            (Math.random() * 1.8) + 's';

        note.style.width =
            (55 + Math.random() * 20) + 'px';

        container.appendChild(note);

        note.addEventListener('animationend', () => {
            note.remove();
        });

    }

}


/* COIN CELEBRATION */

function coinCelebration() {

    const container = $('.piggy-container');

    for (let i = 0; i < 12; i++) {

        const coin = document.createElement('div');

        coin.className = 'floating-coin';

        coin.textContent = '₹';

        coin.style.left = (10 + Math.random() * 80) + '%';

        coin.style.top = (15 + Math.random() * 65) + '%';

        coin.style.animationDuration =
            (1.5 + Math.random() * 2) + 's';

        container.appendChild(coin);

        setTimeout(() => coin.remove(), 3000);

    }

}


/* RECORD CONTRIBUTION */

$('#paymentForm').addEventListener('submit', event => {

    event.preventDefault();

    const form = event.currentTarget;

    if (!selectedInitiative) {
        return toast('Please select a donation initiative.');
    }

    const name = form.elements.name.value.trim();

    const amount = Number(form.elements.amount.value);

    const method = form.elements.method.value;

    const reference =
        form.elements.reference.value.trim();

    const anonymous =
        form.elements.anonymous.checked;

    if (!name) {
        return toast('Please enter your name.');
    }

    if (
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        amount > 1000000
    ) {
        return toast('Please enter a valid amount.');
    }

    if (reference.length > 40) {
        return toast('Reference number is too long.');
    }

    const transaction = {

        id: uid(),

        initiativeId: selectedInitiative.id,

        initiative: selectedInitiative.title,

        name: anonymous ? 'Anonymous' : name,

        amount,

        method,

        reference,

        date: new Date().toISOString(),

        status: 'pending'

    };

    transactions.unshift(transaction);

    saveTransactions();

    $('#paymentDialog').close();

    renderAll();

    dropMoney();

    coinCelebration();

    toast(
        'Contribution recorded successfully! Pending verification.'
    );

});


/* RENDER TRANSACTION HISTORY */

function renderTransactions() {

    const body = $('#transactionBody');

    const search = $('#transactionSearch').value
        .trim()
        .toLowerCase();

    const filter = $('#transactionFilter').value;

    const filtered = transactions.filter(item => {

        const matchesSearch =
            item.id.toLowerCase().includes(search) ||
            item.name.toLowerCase().includes(search) ||
            item.initiative.toLowerCase().includes(search);

        const matchesStatus =
            filter === 'all' || item.status === filter;

        return matchesSearch && matchesStatus;

    });

    $('#totalTransactions').textContent =
        transactions.length;

    $('#totalTransactionAmount').textContent =
        currency.format(totalRaised());

    $('#pendingCount').textContent =
        transactions.filter(item => item.status === 'pending').length;

    if (!filtered.length) {

        body.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    No matching transactions found.
                </td>
            </tr>
        `;

        return;
    }

    body.innerHTML = filtered.map(item => {

        return `

            <tr>

                <td>${esc(item.id)}</td>

                <td>${esc(item.initiative)}</td>

                <td>${esc(item.name)}</td>

                <td>${esc(METHODS[item.method] || item.method)}</td>

                <td>${dateText(item.date)}</td>

                <td>${currency.format(item.amount)}</td>

                <td>

                    <span class="status ${item.status}">
                        ${item.status === 'verified'
                            ? 'Verified'
                            : 'Pending'}
                    </span>

                    ${
                        adminMode && item.status === 'pending'
                        ? `
                            <br>
                            <button class="verify-btn"
                                    data-verify="${esc(item.id)}">
                                Verify
                            </button>
                        `
                        : ''
                    }

                </td>

            </tr>

        `;

    }).join('');

}


/* SEARCH AND FILTER */

$('#transactionSearch').addEventListener(
    'input',
    renderTransactions
);

$('#transactionFilter').addEventListener(
    'change',
    renderTransactions
);


/* ADMINISTRATOR VERIFICATION */

$('#transactionBody').addEventListener('click', event => {

    const button = event.target.closest('[data-verify]');

    if (!button) return;

    if (!adminMode) {
        return toast('Administrator access required.');
    }

    const id = button.dataset.verify;

    const transaction = transactions.find(
        item => item.id === id
    );

    if (!transaction) {
        return toast('Transaction not found.');
    }

    transaction.status = 'verified';

    saveTransactions();

    renderAll();

    toast('Transaction marked as verified.');

});


/* ADMIN MODE */

$('#adminToggle').addEventListener('click', () => {

    adminMode = !adminMode;

    $('#adminToggle').textContent =
        `Admin: ${adminMode ? 'On' : 'Off'}`;

    $('#adminToggle').setAttribute(
        'aria-pressed',
        String(adminMode)
    );

    renderTransactions();

});


/* REFRESH ALL SECTIONS */

function renderAll() {

    renderInitiatives();

    updatePiggyBank();

    renderTransactions();

}


/* INITIALIZE */

renderAll();

console.log(
    'Community Finance application loaded successfully.'
);
