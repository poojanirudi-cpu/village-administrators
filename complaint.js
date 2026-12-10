
'use strict';


/* ============================================
   DOM ELEMENTS
============================================ */

const form =
    document.getElementById('complaintForm');

const dateInput =
    document.getElementById('submissionDate');

const complaintTypeSelect =
    document.getElementById('complaintType');

const otherTypeGroup =
    document.getElementById('otherTypeGroup');

const otherTypeInput =
    document.getElementById('otherComplaintType');

const complaintAgainst =
    document.getElementById('complaintAgainst');

const locationInput =
    document.getElementById('location');

const subjectInput =
    document.getElementById('subject');

const descriptionInput =
    document.getElementById('description');

const witnessesInput =
    document.getElementById('witnesses');

const phoneInput =
    document.getElementById('phoneNumber');

const imageUpload =
    document.getElementById('imageUpload');

const successMsg =
    document.getElementById('successMessage');

const tableBody =
    document.getElementById('recordsBody');

const backBtn =
    document.getElementById('backBtn');


/* ============================================
   STORAGE
============================================ */

const STORAGE_KEY = 'complaintRecords';

let complaints = [];


/* ============================================
   GET TODAY'S DATE
============================================ */

function getToday() {

    const today = new Date();

    const year =
        today.getFullYear();

    const month =
        String(today.getMonth() + 1)
            .padStart(2, '0');

    const day =
        String(today.getDate())
            .padStart(2, '0');

    return `${year}-${month}-${day}`;
}


const today = getToday();

dateInput.value = today;


/* ============================================
   COMPLAINT TYPE - OTHER
============================================ */

complaintTypeSelect.addEventListener(
    'change',
    function () {

        if (this.value === 'Other') {

            otherTypeGroup.style.display =
                'grid';

            otherTypeInput.required =
                true;

        } else {

            otherTypeGroup.style.display =
                'none';

            otherTypeInput.required =
                false;

            otherTypeInput.value = '';
        }

    }
);


/* ============================================
   LOAD RECORDS
============================================ */

function loadRecords() {

    const stored =
        localStorage.getItem(STORAGE_KEY);


    if (!stored) {

        complaints = [];

        renderTable();

        return;
    }


    try {

        const data =
            JSON.parse(stored);


        if (Array.isArray(data)) {

            complaints = data;

        } else {

            complaints = [];
        }

    } catch (error) {

        console.error(
            'Could not load complaint records:',
            error
        );

        complaints = [];
    }


    renderTable();
}


/* ============================================
   SAVE RECORDS
============================================ */

function saveRecords() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(complaints)
    );

    renderTable();
}


/* ============================================
   DISPLAY TABLE
============================================ */


/* ============================================
   DISPLAY TABLE WITH DELETE OPTION
============================================ */

function renderTable() {

    tableBody.innerHTML = '';

    /* No records */

    if (complaints.length === 0) {

        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 7;
        cell.textContent = 'No complaint records available.';
        cell.style.textAlign = 'center';
        cell.style.color = '#888888';
        cell.style.fontStyle = 'italic';

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    /* Display records */

    complaints.forEach(function (complaint, index) {

        const row = document.createElement('tr');

        /* Serial Number */

        const sno = document.createElement('td');
        sno.textContent = index + 1;
        row.appendChild(sno);

        /* Status */

        const status = document.createElement('td');

        status.textContent = complaint.status || 'Pending';

        status.className =
            complaint.status === 'Resolved'
                ? 'status-not-pending'
                : 'status-pending';

        row.appendChild(status);

        /* Subject */

        const subject = document.createElement('td');
        subject.textContent = complaint.subject || '';
        row.appendChild(subject);

        /* Officer Name */

        const officer = document.createElement('td');
        officer.textContent = complaint.officer || '';
        row.appendChild(officer);

        /* Officer Phone */

        const phone = document.createElement('td');
        phone.textContent = complaint.officerPhone || '';
        row.appendChild(phone);

        /* Date */

        const date = document.createElement('td');
        date.textContent = complaint.date || '';
        row.appendChild(date);

        /* Delete Action */

        const action = document.createElement('td');

        const deleteBtn = document.createElement('button');

        deleteBtn.type = 'button';
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '&#128465;';
        deleteBtn.title = 'Delete Complaint';
        deleteBtn.setAttribute(
            'aria-label',
            'Delete complaint ' + (index + 1)
        );

        /* Delete Confirmation */

        deleteBtn.addEventListener('click', function () {

            const confirmDelete = confirm(
                'Are you sure you want to delete this complaint permanently?'
            );

            if (confirmDelete) {

                complaints.splice(index, 1);

                saveRecords();

                alert('Complaint deleted successfully.');
            }

        });

        action.appendChild(deleteBtn);
        row.appendChild(action);

        tableBody.appendChild(row);

    });

}


    /* Display records */

    complaints.forEach(
        function (complaint, index) {

            const row =
                document.createElement('tr');


            /* Serial Number */

            const sno =
                document.createElement('td');

            sno.textContent =
                index + 1;

            row.appendChild(sno);


            /* Status */

            const status =
                document.createElement('td');

            status.textContent =
                complaint.status || 'Pending';

            status.className =
                complaint.status === 'Resolved'
                    ? 'status-not-pending'
                    : 'status-pending';

            row.appendChild(status);


            /* Subject */

            const subject =
                document.createElement('td');

            subject.textContent =
                complaint.subject || '';

            row.appendChild(subject);


            /* Officer */

            const officer =
                document.createElement('td');

            officer.textContent =
                complaint.officer || '';

            row.appendChild(officer);


            /* Officer Phone */

            const phone =
                document.createElement('td');

            phone.textContent =
                complaint.officerPhone || '';

            row.appendChild(phone);


            /* Date */

            const date =
                document.createElement('td');

            date.textContent =
                complaint.date || '';

            row.appendChild(date);


            tableBody.appendChild(row);

        }
    );
}


/* ============================================
   IMAGE VALIDATION
============================================ */

function validateImage(file) {

    if (!file) {
        return true;
    }


    const allowedTypes = [
        'image/jpeg',
        'image/png'
    ];


    const maxSize =
        5 * 1024 * 1024;


    /* File type */

    if (!allowedTypes.includes(file.type)) {

        alert(
            'Unsupported file type. Please upload a JPG, JPEG, or PNG image.'
        );

        return false;
    }


    /* File size */

    if (file.size > maxSize) {

        alert(
            'File is too large. Maximum size is 5MB.'
        );

        return false;
    }


    return true;
}


/* ============================================
   FORM SUBMISSION
============================================ */

form.addEventListener(
    'submit',
    function (event) {

        event.preventDefault();


        /* ----------------------------------------
           COMPLAINT TYPE
        ---------------------------------------- */

        const selectedType =
            complaintTypeSelect.value;


        if (!selectedType) {

            alert(
                'Please select a complaint type.'
            );

            complaintTypeSelect.focus();

            return;
        }


        let finalType =
            selectedType;


        /* Other */

        if (selectedType === 'Other') {

            const otherValue =
                otherTypeInput.value.trim();


            if (!otherValue) {

                alert(
                    'Please specify your complaint type.'
                );

                otherTypeInput.focus();

                return;
            }


            finalType =
                otherValue;
        }


        /* ----------------------------------------
           GET VALUES
        ---------------------------------------- */

        const against =
            complaintAgainst.value.trim();

        const location =
            locationInput.value.trim();

        const subject =
            subjectInput.value.trim();

        const description =
            descriptionInput.value.trim();

        const witnesses =
            witnessesInput.value.trim();

        const phone =
            phoneInput.value.trim();

        const date =
            dateInput.value;


        /* ----------------------------------------
           VALIDATION
        ---------------------------------------- */

        if (!against) {

            alert(
                'Please enter the person or department the complaint is against.'
            );

            complaintAgainst.focus();

            return;
        }


        if (!location) {

            alert(
                'Please enter the location of the incident.'
            );

            locationInput.focus();

            return;
        }


        if (!subject) {

            alert(
                'Please enter a subject for the complaint.'
            );

            subjectInput.focus();

            return;
        }


        if (!description) {

            alert(
                'Please enter a description.'
            );

            descriptionInput.focus();

            return;
        }


        if (!phone) {

            alert(
                'Please enter your phone number.'
            );

            phoneInput.focus();

            return;
        }


        if (!date) {

            alert(
                'Please select a date of submission.'
            );

            dateInput.focus();

            return;
        }


        /* ----------------------------------------
           IMAGE VALIDATION
        ---------------------------------------- */

        if (imageUpload.files.length > 0) {

            const file =
                imageUpload.files[0];


            if (!validateImage(file)) {
                return;
            }
        }


        /* ----------------------------------------
           CREATE COMPLAINT
        ---------------------------------------- */

        const newComplaint = {

            type: finalType,

            against: against,

            location: location,

            subject: subject,

            description: description,

            witnesses: witnesses,

            phone: phone,

            date: date,

            status: 'Pending',

            officer: '',

            officerPhone: ''

        };


        /* ----------------------------------------
           ADD COMPLAINT
        ---------------------------------------- */

        complaints.push(
            newComplaint
        );


        /* ----------------------------------------
           SAVE
        ---------------------------------------- */

        saveRecords();


        /* ----------------------------------------
           SUCCESS MESSAGE
        ---------------------------------------- */

        successMsg.textContent =
            'Complaint submitted successfully.';

        successMsg.style.display =
            'block';


        setTimeout(
            function () {

                successMsg.style.display =
                    'none';

            },
            4000
        );


        /* ----------------------------------------
           RESET FORM
        ---------------------------------------- */

        form.reset();


        /* Restore today's date */

        dateInput.value =
            today;


        /* Hide Other */

        otherTypeGroup.style.display =
            'none';

        otherTypeInput.required =
            false;

        otherTypeInput.value =
            '';


        /* Clear image */

        imageUpload.value =
            '';


        /* ----------------------------------------
           SCROLL TO RECORDS
        ---------------------------------------- */

        const recordSection =
            document.querySelector(
                '.records-section'
            );


        if (recordSection) {

            recordSection.scrollIntoView({

                behavior: 'smooth',

                block: 'start'

            });
        }

    }
);


/* ============================================
   BACK BUTTON
============================================ */

backBtn.addEventListener(
    'click',
    function () {

        window.history.back();

    }
);


/* ============================================
   INITIAL LOAD
============================================ */

loadRecords();






'use strict';

/* ============================================
   DOM ELEMENTS
============================================ */

const form = document.getElementById('complaintForm');
const dateInput = document.getElementById('submissionDate');
const complaintTypeSelect = document.getElementById('complaintType');
const otherTypeGroup = document.getElementById('otherTypeGroup');
const otherTypeInput = document.getElementById('otherComplaintType');
const complaintAgainst = document.getElementById('complaintAgainst');
const locationInput = document.getElementById('location');
const subjectInput = document.getElementById('subject');
const descriptionInput = document.getElementById('description');
const witnessesInput = document.getElementById('witnesses');
const phoneInput = document.getElementById('phoneNumber');
const imageUpload = document.getElementById('imageUpload');
const successMsg = document.getElementById('successMessage');
const tableBody = document.getElementById('recordsBody');

/* ============================================
   STORAGE
============================================ */

const STORAGE_KEY = 'complaintRecords';

let complaints = [];

/* ============================================
   TODAY'S DATE
============================================ */

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

const today = getToday();
dateInput.value = today;

/* ============================================
   COMPLAINT TYPE - OTHER
============================================ */

complaintTypeSelect.addEventListener('change', function () {

    if (this.value === 'Other') {
        otherTypeGroup.style.display = 'grid';
        otherTypeInput.required = true;
    } else {
        otherTypeGroup.style.display = 'none';
        otherTypeInput.required = false;
        otherTypeInput.value = '';
    }

});

/* ============================================
   LOAD RECORDS
============================================ */

function loadRecords() {

    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
        complaints = [];
        renderTable();
        return;
    }

    try {
        const data = JSON.parse(stored);

        complaints = Array.isArray(data) ? data : [];

    } catch (error) {
        console.error('Could not load complaint records:', error);
        complaints = [];
    }

    renderTable();
}

/* ============================================
   SAVE RECORDS
============================================ */

function saveRecords() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(complaints)
    );

    renderTable();
}

/* ============================================
   DISPLAY TABLE WITH DELETE OPTION
============================================ */

function renderTable() {

    tableBody.innerHTML = '';

    /* No records */

    if (complaints.length === 0) {

        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 8;
        cell.textContent = 'No complaint records available.';
        cell.style.textAlign = 'center';
        cell.style.color = '#888888';

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    /* Display records */

    complaints.forEach(function (complaint, index) {

        const row = document.createElement('tr');

        // Serial Number
        const sno = document.createElement('td');
        sno.textContent = index + 1;
        row.appendChild(sno);

        // Status
        const status = document.createElement('td');
        status.textContent = complaint.status || 'Pending';

        status.className =
            complaint.status === 'Resolved'
                ? 'status-not-pending'
                : 'status-pending';

        row.appendChild(status);

        // Subject
        const subject = document.createElement('td');
        subject.textContent = complaint.subject || '';
        row.appendChild(subject);

        // Officer Name
        const officer = document.createElement('td');
        officer.textContent = complaint.officer || '';
        row.appendChild(officer);

        // Officer Phone
        const phone = document.createElement('td');
        phone.textContent = complaint.officerPhone || '';
        row.appendChild(phone);

        // Submission Date
        const date = document.createElement('td');
        date.textContent = complaint.date || '';
        row.appendChild(date);

        // Action Column
        const action = document.createElement('td');

        // Keep existing action functionality here if you have one.
        action.textContent = '';

        row.appendChild(action);

        // Delete Column
        const deleteCell = document.createElement('td');

        const deleteBtn = document.createElement('button');

        deleteBtn.type = 'button';
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '&#128465;';
        deleteBtn.title = 'Delete Complaint';

        deleteBtn.setAttribute(
            'aria-label',
            'Delete complaint ' + (index + 1)
        );

        // Delete confirmation
        deleteBtn.addEventListener('click', function () {

            const confirmDelete = confirm(
                'Are you sure you want to delete this complaint permanently?'
            );

            if (confirmDelete) {

                complaints.splice(index, 1);

                saveRecords();

                alert('Complaint deleted successfully.');

            }

        });

        deleteCell.appendChild(deleteBtn);
        row.appendChild(deleteCell);

        tableBody.appendChild(row);

    });

}

/* ============================================
   IMAGE VALIDATION
============================================ */

function validateImage(file) {

    if (!file) return true;

    const allowedTypes = [
        'image/jpeg',
        'image/png'
    ];

    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {

        alert('Please upload a JPG, JPEG, or PNG image.');

        return false;
    }

    if (file.size > maxSize) {

        alert('File is too large. Maximum size is 5MB.');

        return false;
    }

    return true;
}

/* ============================================
   FORM SUBMISSION
============================================ */

form.addEventListener('submit', function (event) {

    event.preventDefault();

    const selectedType = complaintTypeSelect.value;

    if (!selectedType) {
        alert('Please select a complaint type.');
        complaintTypeSelect.focus();
        return;
    }

    let finalType = selectedType;

    if (selectedType === 'Other') {

        const otherValue = otherTypeInput.value.trim();

        if (!otherValue) {
            alert('Please specify your complaint type.');
            otherTypeInput.focus();
            return;
        }

        finalType = otherValue;
    }

    const against = complaintAgainst.value.trim();
    const location = locationInput.value.trim();
    const subject = subjectInput.value.trim();
    const description = descriptionInput.value.trim();
    const witnesses = witnessesInput.value.trim();
    const phone = phoneInput.value.trim();
    const date = dateInput.value;

    if (!against || !location || !subject ||
        !description || !phone || !date) {

        alert('Please fill in all required fields.');
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        alert('Please enter a valid 10-digit phone number.');
        phoneInput.focus();
        return;
    }

    if (imageUpload.files.length > 0) {

        if (!validateImage(imageUpload.files[0])) {
            return;
        }
    }

    // Create new complaint
    const newComplaint = {

        type: finalType,
        against: against,
        location: location,
        subject: subject,
        description: description,
        witnesses: witnesses,
        phone: phone,
        date: date,
        status: 'Pending',
        officer: '',
        officerPhone: ''

    };

    complaints.push(newComplaint);

    saveRecords();

    // Success message
    successMsg.textContent = 'Complaint submitted successfully.';
    successMsg.style.display = 'block';

    setTimeout(function () {
        successMsg.style.display = 'none';
    }, 4000);

    // Reset form
    form.reset();

    dateInput.value = today;

    otherTypeGroup.style.display = 'none';
    otherTypeInput.required = false;
    otherTypeInput.value = '';

    imageUpload.value = '';

    // Scroll to records
    const recordSection = document.querySelector('.records-section');

    if (recordSection) {
        recordSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

});

/* ============================================
   BACK BUTTON
============================================ */

const backBtn = document.getElementById('backBtn');

if (backBtn) {

    backBtn.addEventListener('click', function () {
        window.history.back();
    });

}

/* ============================================
   INITIAL LOAD
============================================ */

loadRecords();
