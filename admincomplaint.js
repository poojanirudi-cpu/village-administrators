
'use strict';

/* ============================================
   SETTINGS
============================================ */

/* Same key the complaint form saves to */
const STORAGE_KEY = 'complaintRecords';

const STATUS_PENDING = 'Pending';
const STATUS_NOT_PENDING = 'Not Pending';

/* ============================================
   DOM ELEMENTS
============================================ */

const tableBody = document.getElementById('adminBody');
const backBtn = document.getElementById('backBtn');

let complaints = [];

/* ============================================
   BACK BUTTON
============================================ */

backBtn.addEventListener('click', function () {

    if (window.history.length > 1) {
        window.history.back();
    } else {
        /* Change this to your admin dashboard page */
        window.location.href = 'index.html';
    }
});

/* ============================================
   STORAGE
============================================ */

function loadRecords() {

    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
        complaints = [];
        return;
    }

    try {
        const data = JSON.parse(stored);
        complaints = Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('Could not load complaint records:', error);
        complaints = [];
    }
}

function saveRecords() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
}

/* ============================================
   HELPERS
============================================ */

/* A complaint is pending until an officer is assigned */
function isPending(complaint) {
    return !(complaint.officer && complaint.officer.trim() !== '');
}

/* 2026-10-15  ->  15/10/2026 */
function formatDate(value) {

    if (!value) {
        return '';
    }

    const parts = String(value).split('-');

    if (parts.length !== 3) {
        return value;
    }

    return parts[2] + '/' + parts[1] + '/' + parts[0];
}

/* The form does not collect a username, so fall back gracefully */
function getUsername(complaint) {
    return complaint.username
        || complaint.userName
        || complaint.phoneNumber
        || 'Anonymous';
}

function makeCell(text, className) {

    const td = document.createElement('td');
    td.textContent = text;

    if (className) {
        td.className = className;
    }

    return td;
}

/* ============================================
   BUILD ONE ROW
============================================ */

function buildRow(complaint, index) {

    const row = document.createElement('tr');
    const pending = isPending(complaint);

    /* Keep stored status in step with the officer column */
    complaint.status = pending ? STATUS_PENDING : STATUS_NOT_PENDING;

    /* 1. S.No. */
    row.appendChild(makeCell(index + 1));

    /* 2. Date of submission */
    row.appendChild(makeCell(formatDate(complaint.date)));

    /* 3. Username */
    row.appendChild(makeCell(getUsername(complaint)));

    /* 4. Subject */
    row.appendChild(makeCell(complaint.subject || ''));

    /* 5 & 6. Status sub-columns */
    const pendingCell = makeCell(
        pending ? '\u2713' : '',
        'status-cell' + (pending ? ' is-pending-mark' : '')
    );
    pendingCell.setAttribute('aria-label', pending ? 'Pending' : '');

    const doneCell = makeCell(
        pending ? '' : '\u2713',
        'status-cell' + (pending ? '' : ' is-done-mark')
    );
    doneCell.setAttribute('aria-label', pending ? '' : 'Not pending');

    row.appendChild(pendingCell);
    row.appendChild(doneCell);

    /* 7. Officer assigned */
    const officerCell = document.createElement('td');

    if (pending) {
        officerCell.appendChild(buildAssignForm(index));
    } else {
        officerCell.appendChild(buildAssignedView(complaint, index));
    }

    row.appendChild(officerCell);

    return row;
}

/* ============================================
   OFFICER FORM (shown while pending)
============================================ */

function buildAssignForm(index, existing) {

    const wrap = document.createElement('div');
    wrap.className = 'officer-form';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'officer-input';
    nameInput.placeholder = 'Officer name';
    nameInput.setAttribute('aria-label', 'Officer name');

    const phoneInput = document.createElement('input');
    phoneInput.type = 'tel';
    phoneInput.className = 'officer-input';
    phoneInput.placeholder = 'Officer phone';
    phoneInput.maxLength = 10;
    phoneInput.inputMode = 'numeric';
    phoneInput.setAttribute('aria-label', 'Officer phone');

    if (existing) {
        nameInput.value = existing.officer || '';
        phoneInput.value = existing.officerPhone || '';
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'assign-btn';
    button.textContent = 'Assign';

    const error = document.createElement('div');
    error.className = 'officer-error';
    error.setAttribute('role', 'alert');

    button.addEventListener('click', function () {

        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();

        if (name === '') {
            error.textContent = 'Enter the officer name to assign.';
            return;
        }

        if (phone !== '' && !/^[0-9]{10}$/.test(phone)) {
            error.textContent = 'Phone number must be 10 digits.';
            return;
        }

        assignOfficer(index, name, phone);
    });

    /* Enter key also assigns */
    [nameInput, phoneInput].forEach(function (input) {
        input.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                button.click();
            }
        });
    });

    wrap.appendChild(nameInput);
    wrap.appendChild(phoneInput);
    wrap.appendChild(button);
    wrap.appendChild(error);

    return wrap;
}

/* ============================================
   OFFICER VIEW (shown after assignment)
============================================ */

function buildAssignedView(complaint, index) {

    const wrap = document.createElement('div');
    wrap.className = 'officer-assigned';

    const name = document.createElement('strong');
    name.textContent = complaint.officer;
    wrap.appendChild(name);

    if (complaint.officerPhone) {
        const phone = document.createElement('span');
        phone.textContent = complaint.officerPhone;
        wrap.appendChild(phone);
    }

    const change = document.createElement('button');
    change.type = 'button';
    change.className = 'change-btn';
    change.textContent = 'Change officer';

    change.addEventListener('click', function () {

        const cell = wrap.parentNode;
        cell.innerHTML = '';
        cell.appendChild(buildAssignForm(index, complaint));
    });

    wrap.appendChild(change);

    return wrap;
}

/* ============================================
   ASSIGN OFFICER
============================================ */

function assignOfficer(index, name, phone) {

    const complaint = complaints[index];

    if (!complaint) {
        return;
    }

    complaint.officer = name;
    complaint.officerPhone = phone;
    complaint.status = STATUS_NOT_PENDING;

    saveRecords();
    renderTable();
}

/* ============================================
   RENDER TABLE
============================================ */

function renderTable() {

    tableBody.innerHTML = '';

    if (complaints.length === 0) {

        const row = document.createElement('tr');
        const cell = makeCell(
            'No complaints have been submitted yet.',
            'empty-cell'
        );
        cell.colSpan = 7;

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    complaints.forEach(function (complaint, index) {
        tableBody.appendChild(buildRow(complaint, index));
    });
}

/* ============================================
   START
============================================ */

loadRecords();
renderTable();

/* Pick up new complaints submitted in another tab */
window.addEventListener('storage', function (event) {

    if (event.key === STORAGE_KEY) {
        loadRecords();
        renderTable();
    }
});
