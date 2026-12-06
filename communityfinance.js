
'use strict';

/* =========================================================
   COMMUNITY FINANCE - THE VILLAGE ADMINISTRATOR
   ========================================================= */

/* ---------------- CONFIGURATION ---------------- */

const CONFIG = {
    account: {
        holder: 'Village Community Fund',
        upiId: 'your-authorised-upi@bank',
        bank: 'Your Bank Name',
        accountNo: 'YOUR_ACCOUNT_NUMBER',
        ifsc: 'YOUR_IFSC_CODE'
    },

    quickAmounts: [100, 500, 1000, 2000],
    soonDays: 3
};

const STORE_KEY = 'communityFinance.v1';

const $ = (selector, root = document) =>
    root.querySelector(selector);

const inr = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

const METHOD_LABEL = {
    gpay: 'Google Pay',
    phonepe: 'PhonePe',
    paytm: 'Paytm',
    bhim: 'BHIM UPI',
    upi: 'Other UPI app',
    bank: 'Bank Transfer',
    cash: 'Cash'
};

const reduceMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------------- HELPER FUNCTIONS ---------------- */

function uid() {
    return Math.random().toString(36).slice(2, 11);
}

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function esc(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function isoDaysFromNow(days) {
    const date = new Date();

    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + days);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function fmtDate(value) {
    if (!value) return '';

    const parts = value.slice(0, 10).split('-');

    if (parts.length !== 3) return '';

    return new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    ).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

function toast(message) {
    const element = $('#toast');

    if (!element) return;

    element.textContent = message;
    element.classList.add('show');

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        element.classList.remove('show');
    }, 2500);
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


/* ---------------- DEMO DATA ---------------- */

function seed() {

    const contribution = (
        name, amount, method, daysAgo, ref
    ) => ({
        id: uid(),
        name,
        amount,
        method,
        ref,
        date: isoDaysFromNow(daysAgo)
    });

    const expense = (item, amount, daysAgo) => ({
        id: uid(),
        item,
        amount,
        date: isoDaysFromNow(daysAgo)
    });

    return [

        {
            id: 'old-age-home',

            title: 'Old age home donation drive',

            purpose:
                'Winter blankets, medicines and monthly meals for the residents of the village old age home.',

            target: 50000,

            deadline: isoDaysFromNow(18),

            upiId: CONFIG.account.upiId,

            contributions: [

                contribution(
                    'Ramesh Patil', 5000, 'gpay', -12,
                    '412398076512'
                ),

                contribution(
                    'Sunita Devi', 10000, 'phonepe', -10,
                    '508811230945'
                ),

                contribution(
                    'Anonymous', 2500, 'cash', -9, ''
                ),

                contribution(
                    'Mahesh Kulkarni', 7500, 'paytm', -7,
                    '330129845567'
                ),

                contribution(
                    'Gram Mahila Mandal', 5000, 'cash', -5, ''
                ),

                contribution(
                    'Anil Shinde', 5000, 'upi', -3,
                    '221908347610'
                ),

                contribution(
                    'Anonymous', 2500, 'gpay', -1,
                    '611245098834'
                )
            ],

            expenses: [
                expense('Winter blankets (40)', 6200, -6),
                expense('Medicines for the quarter', 4800, -2)
            ]
        },

        {
            id: 'school-roof',

            title: 'School roof repair fund',

            purpose:
                'Replace the leaking roof of the primary school before the next monsoon.',

            target: 60000,

            deadline: isoDaysFromNow(-4),

            upiId: CONFIG.account.upiId,

            contributions: [

                contribution(
                    'Panchayat members', 20000, 'cash', -30, ''
                ),

                contribution(
                    'Vijay Jadhav', 10000, 'gpay', -22,
                    '710044215890'
                ),

                contribution(
                    'Savita Pawar', 7000, 'phonepe', -15,
                    '490122987341'
                ),

                contribution(
                    'Anonymous', 5000, 'paytm', -9,
                    '120934576612'
                )
            ],

            expenses: [
                expense('Roofing sheets', 12000, -14)
            ]
        }
    ];
}


/* ---------------- LOCAL STORAGE ---------------- */

function load() {

    try {

        const raw = localStorage.getItem(STORE_KEY);

        if (raw) {

            const data = JSON.parse(raw);

            if (Array.isArray(data)) {
                return data;
            }
        }

    } catch (error) {
        console.error('Storage loading error:', error);
    }

    return seed();
}

let drives = load();

function save() {

    try {

        localStorage.setItem(
            STORE_KEY,
            JSON.stringify(drives)
        );

    } catch (error) {

        console.error('Storage saving error:', error);

        toast('Unable to save data in this browser');
    }
}


/* ---------------- GLOBAL VARIABLES ---------------- */

let adminMode = false;

let payDrive = null;

let pending = null;

let awaitingRef = false;

let animToken = 0;

const celebrated = new Set();


/* ---------------- DOM ELEMENTS ---------------- */

const viewList = $('#view-list');
const viewDetail = $('#view-detail');

const payDialog = $('#payDialog');
const payForm = $('#payForm');

const driveDialog = $('#driveDialog');
const driveForm = $('#driveForm');

const field = name =>
    payForm.elements.namedItem(name);


/* ---------------- DRIVE STATISTICS ---------------- */

function stats(drive) {

    const raised = drive.contributions.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );

    const spent = (drive.expenses || []).reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );

    const percentage = drive.target
        ? (raised / drive.target) * 100
        : 0;

    const deadline = new Date(
        drive.deadline + 'T23:59:59'
    );

    const daysLeft = Math.ceil(
        (deadline - new Date()) / 86400000
    );

    const complete = raised >= drive.target;

    const expired = !complete && deadline < new Date();

    const soon =
        !complete &&
        !expired &&
        daysLeft <= CONFIG.soonDays;

    return {
        raised,
        spent,
        percentage,
        daysLeft,
        complete,
        expired,
        soon,
        short: Math.max(0, drive.target - raised)
    };
}


/* ---------------- STATUS BADGES ---------------- */

function badge(status) {

    if (status.complete) {
        return '<span class="badge badge--ok">Target met</span>';
    }

    if (status.expired) {
        return '<span class="badge badge--late">Deadline passed</span>';
    }

    if (status.soon) {
        return '<span class="badge badge--soon">Closing soon</span>';
    }

    return '<span class="badge">Open</span>';
}

function deadlineText(drive, status) {

    if (status.complete) return 'Completed';

    if (status.expired) {
        return `Ended ${fmtDate(drive.deadline)}`;
    }

    if (status.daysLeft <= 0) {
        return 'Closes today';
    }

    return `${status.daysLeft} days left`;
}


/* ---------------- DEADLINE ALERTS ---------------- */

function renderAlerts(list) {

    const box = $('#alerts');

    if (!box) return;

    box.innerHTML = list.map(drive => {

        const status = stats(drive);

        if (status.expired) {

            return `
                <div class="alert alert--late">
                    <strong>Deadline missed:</strong>
                    "${esc(drive.title)}" ended on
                    ${fmtDate(drive.deadline)}.
                    Still needs ${inr.format(status.short)}.
                </div>
            `;
        }

        if (status.soon) {

            return `
                <div class="alert alert--soon">
                    <strong>Closing soon:</strong>
                    "${esc(drive.title)}" needs
                    ${inr.format(status.short)} more.
                </div>
            `;
        }

        return '';

    }).join('');
}


/* ---------------- BROWSER NOTIFICATIONS ---------------- */

function browserNotify() {

    if (!('Notification' in window)) return;

    if (Notification.permission !== 'granted') return;

    const today = isoDaysFromNow(0);

    drives.forEach(drive => {

        const status = stats(drive);

        if (!status.expired && !status.soon) return;

        const key =
            `cf-notified-${drive.id}-${today}`;

        if (localStorage.getItem(key)) return;

        localStorage.setItem(key, '1');

        new Notification(
            status.expired
                ? 'Deadline missed'
                : 'Deadline approaching',
            {
                body: `${drive.title} needs ${inr.format(status.short)} more.`
            }
        );
    });
}

$('#notifyBtn').addEventListener('click', async () => {

    if (!('Notification' in window)) {
        return toast('Notifications are not supported');
    }

    try {

        const permission =
            await Notification.requestPermission();

        if (permission === 'granted') {

            toast('Deadline alerts enabled');

            browserNotify();

        } else {

            toast('Notification permission denied');
        }

    } catch (error) {

        toast('Unable to enable notifications');
    }
});


/* ---------------- PAGE ROUTING ---------------- */

function route() {

    animToken++;

    const match = location.hash.match(
        /^#\/drive\/(.+)$/
    );

    let drive = null;

    if (match) {

        try {
            const id = decodeURIComponent(match[1]);

            drive = drives.find(item => item.id === id);

        } catch (error) {
            drive = null;
        }
    }

    if (drive) {

        showDetail(drive);

    } else {

        showList();
    }
}

window.addEventListener('hashchange', route);


/* ---------------- COLLECTION DRIVE LIST ---------------- */

function showList() {

    viewDetail.hidden = true;

    viewList.hidden = false;

    renderAlerts(drives);

    const cards = drives.map(drive => {

        const status = stats(drive);

        const percentage = Math.min(
            100,
            status.percentage
        );

        return `

            <a class="drive-card"
               href="#/drive/${encodeURIComponent(drive.id)}">

                <div class="card-top">

                    <h3>${esc(drive.title)}</h3>

                    ${badge(status)}

                </div>

                <p>${esc(drive.purpose)}</p>

                <div class="bar"
                     role="img"
                     aria-label="${Math.floor(percentage)}% raised">

                    <span style="width:${percentage}%"></span>

                </div>

                <div class="card-meta">

                    <div>
                        <strong>${inr.format(status.raised)}</strong>
                        of ${inr.format(drive.target)}
                    </div>

                    <span>${deadlineText(drive, status)}</span>

                </div>

            </a>

        `;

    }).join('');

    viewList.innerHTML = `

        <div class="section-head">

            <div>
                <h2>Collection drives</h2>

                <p>
                    Choose a drive to see its purpose,
                    accounts and progress.
                </p>
            </div>

            ${
                adminMode
                ? '<button type="button" class="primary" id="newDriveBtn">New drive</button>'
                : ''
            }

        </div>

        <div class="drive-list">

            ${cards || '<p>No collection drives available.</p>'}

        </div>

        ${
            adminMode
            ? `
                <p class="hint" style="margin-top:1.5rem">

                    <button type="button"
                            class="ghost"
                            id="resetBtn">

                        Reset demo data

                    </button>

                </p>
            `
            : ''
        }

    `;

    const newButton = $('#newDriveBtn');

    if (newButton) {
        newButton.addEventListener('click', openDriveDialog);
    }

    const resetButton = $('#resetBtn');

    if (resetButton) {
        resetButton.addEventListener('click', resetData);
    }
}


/* ---------------- PIGGY BANK SVG ---------------- */

function pigSvg(id) {

    return `

    <svg class="pig"
         viewBox="0 0 400 300"
         role="img"
         aria-label="Piggy bank showing fundraising progress">

        <defs>

            <clipPath id="bodyClip-${id}">

                <ellipse cx="200" cy="170"
                         rx="130" ry="88"/>

            </clipPath>

        </defs>

        <ellipse cx="200" cy="270"
                 rx="125" ry="9"
                 fill="rgba(30,43,27,.14)"/>

        <g id="pigBody">

            <path d="M74 152 C48 138 42 170 62 168 C76 166 70 154 60 158"
                  fill="none"
                  stroke="#C48882"
                  stroke-width="6"
                  stroke-linecap="round"/>

            <rect x="116" y="228"
                  width="36" height="42"
                  rx="13" fill="#C48882"/>

            <rect x="248" y="228"
                  width="36" height="42"
                  rx="13" fill="#C48882"/>

            <path d="M268 104 L302 84 L306 126 Z"
                  fill="#C48882"/>

            <ellipse cx="200" cy="170"
                     rx="130" ry="88"
                     fill="#E6C3BD"/>

            <g clip-path="url(#bodyClip-${id})">

                <rect class="level"
                      id="level"
                      x="60" y="82"
                      width="290" height="176"
                      fill="#D39A94"
                      style="transform:translateY(176px)"/>

            </g>

            <ellipse cx="338" cy="178"
                     rx="26" ry="22"
                     fill="#C98B86"/>

            <ellipse cx="329" cy="178"
                     rx="3.5" ry="5"
                     fill="#7B4A47"/>

            <ellipse cx="347" cy="178"
                     rx="3.5" ry="5"
                     fill="#7B4A47"/>

            <circle cx="298" cy="148"
                    r="5" fill="#3A2A28"/>

            <rect x="172" y="82"
                  width="56" height="9"
                  rx="4.5" fill="#3A2A28"/>

            <text class="pct-text"
                  id="pctText"
                  x="190" y="192"
                  text-anchor="middle">0%</text>

            <text class="pct-sub"
                  x="190" y="220"
                  text-anchor="middle">
                of target raised
            </text>

        </g>

    </svg>

    `;
}


/* ---------------- PIGGY BANK PROGRESS ---------------- */

function setPig(raised, drive) {

    const level = $('#level');

    const text = $('#pctText');

    if (!level || !text) return;

    const percentage = drive.target
        ? (raised / drive.target) * 100
        : 0;

    const shown = Math.min(
        100,
        Math.floor(percentage)
    );

    text.textContent = shown + '%';

    level.style.transform =
        `translateY(${176 * (1 - clamp(percentage, 0, 100) / 100)}px)`;
}


/* ---------------- DETAIL PAGE ---------------- */

function showDetail(drive) {

    viewList.hidden = true;

    viewDetail.hidden = false;

    const status = stats(drive);

    renderAlerts([drive]);

    const account = CONFIG.account;

    const contributions = [
        ...drive.contributions
    ].sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    const expenses = [
        ...(drive.expenses || [])
    ].sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    viewDetail.innerHTML = `

        ${
            drives.length > 1
            ? '<a class="back" href="#/">← All drives</a>'
            : ''
        }

        <div class="drive-head">

            <div class="title-row">

                <h2>${esc(drive.title)}</h2>

                ${badge(status)}

            </div>

            <p class="purpose">${esc(drive.purpose)}</p>

        </div>


        <div class="drive-grid">

            <div class="stage-card">

                <div class="stage" id="stage">

                    <div class="coin-area" id="coinArea"></div>

                    ${pigSvg(drive.id)}

                </div>

            </div>


            <div class="facts">

                <div class="fact-row">

                    <div class="fact">

                        <small>Raised</small>

                        <strong id="raisedVal">
                            ${inr.format(status.raised)}
                        </strong>

                    </div>

                    <div class="fact">

                        <small>Target</small>

                        <strong>
                            ${inr.format(drive.target)}
                        </strong>

                    </div>

                </div>


                <div class="fact-row">

                    <div class="fact">

                        <small>Still needed</small>

                        <strong>
                            ${inr.format(status.short)}
                        </strong>

                    </div>

                    <div class="fact">

                        <small>Deadline</small>

                        <strong style="font-size:1.1rem">
                            ${fmtDate(drive.deadline)}
                        </strong>

                        <small>
                            ${deadlineText(drive, status)}
                        </small>

                    </div>

                </div>


                <button type="button"
                        class="primary"
                        id="contributeBtn"
                        ${status.expired ? 'disabled' : ''}>

                    ${
                        status.complete
                        ? 'Contribute more'
                        : status.expired
                        ? 'Drive has ended'
                        : 'Contribute'
                    }

                </button>

                ${
                    status.expired && adminMode
                    ? '<small class="hint">This drive has ended.</small>'
                    : ''
                }

            </div>

        </div>


        <section class="block">

            <h3>Where the money goes</h3>

            <p>
                Contributions are received in this community account.
                Every payment and expense is listed below.
            </p>

            <div class="account-grid">

                <div>
                    <small>Account holder</small>
                    <span>${esc(account.holder)}</span>
                </div>

                <div>
                    <small>UPI ID</small>

                    <span id="upiText">
                        ${esc(drive.upiId)}
                    </span>

                    <button type="button"
                            class="copy-btn"
                            id="copyUpi">
                        Copy
                    </button>
                </div>

                <div>
                    <small>Bank</small>
                    <span>${esc(account.bank)}</span>
                </div>

                <div>
                    <small>Account number</small>
                    <span>${esc(account.accountNo)}</span>
                </div>

                <div>
                    <small>IFSC</small>
                    <span>${esc(account.ifsc)}</span>
                </div>

            </div>

        </section>


        <section class="block">

            <h3>Contributions</h3>

            <p>
                ${contributions.length}
                payment(s) received.
                Cash payments are marked.
            </p>

            <div class="table-wrap">

                <table>

                    <thead>

                        <tr>
                            <th>Date</th>
                            <th>Name</th>
                            <th>Method</th>
                            <th>Reference</th>
                            <th class="num">Amount</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${
                            contributions.map(item => `

                                <tr>

                                    <td>${fmtDate(item.date)}</td>

                                    <td>${esc(item.name)}</td>

                                    <td>

                                        <span class="method-tag ${
                                            item.method === 'cash'
                                            ? 'method-tag--cash'
                                            : ''
                                        }">

                                            ${METHOD_LABEL[item.method] || esc(item.method)}

                                        </span>

                                    </td>

                                    <td>
                                        ${
                                            item.ref
                                            ? '••••' + esc(item.ref.slice(-4))
                                            : '—'
                                        }
                                    </td>

                                    <td class="num">
                                        ${inr.format(item.amount)}
                                    </td>

                                </tr>

                            `).join('')

                            || '<tr><td colspan="5">No contributions yet.</td></tr>'
                        }

                    </tbody>

                </table>

            </div>

        </section>


        <section class="block">

            <h3>Expenses</h3>

            <p>How the collected money has been spent.</p>

            <div class="summary-line">

                <span>
                    Collected
                    <b>${inr.format(status.raised)}</b>
                </span>

                <span>
                    Spent
                    <b>${inr.format(status.spent)}</b>
                </span>

                <span>
                    In hand
                    <b>${inr.format(status.raised - status.spent)}</b>
                </span>

            </div>


            ${
                adminMode
                ? `

                    <form class="inline-form" id="expenseForm">

                        <label>
                            Item
                            <input name="item"
                                   required
                                   maxlength="80">
                        </label>

                        <label>
                            Amount (₹)
                            <input name="amount"
                                   type="number"
                                   min="1"
                                   step="1"
                                   required>
                        </label>

                        <button type="submit" class="primary">
                            Add expense
                        </button>

                    </form>

                `
                : ''
            }


            <div class="table-wrap">

                <table>

                    <thead>

                        <tr>
                            <th>Date</th>
                            <th>Item</th>
                            <th class="num">Amount</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${
                            expenses.map(item => `

                                <tr>

                                    <td>${fmtDate(item.date)}</td>

                                    <td>${esc(item.item)}</td>

                                    <td class="num">
                                        ${inr.format(item.amount)}
                                    </td>

                                </tr>

                            `).join('')

                            || '<tr><td colspan="3">No expenses recorded yet.</td></tr>'
                        }

                    </tbody>

                </table>

            </div>

        </section>

    `;


    /* Set piggy bank progress */

    setPig(status.raised, drive);


    /* Contribution button */

    const contributeButton = $('#contributeBtn');

    if (contributeButton) {

        contributeButton.addEventListener('click', () => {
            openPay(drive);
        });
    }


    /* Copy UPI */

    const copyButton = $('#copyUpi');

    if (copyButton) {

        copyButton.addEventListener('click', async () => {

            try {

                await navigator.clipboard.writeText(drive.upiId);

                toast('UPI ID copied successfully');

            } catch (error) {

                toast('Please copy the UPI ID manually');

            }

        });
    }


    /* Add expense */

    const expenseForm = $('#expenseForm');

    if (expenseForm) {

        expenseForm.addEventListener('submit', event => {

            event.preventDefault();

            const form = event.target;

            const item = form.elements.namedItem('item').value.trim();

            const amount = Number(
                form.elements.namedItem('amount').value
            );

            if (!item || !Number.isSafeInteger(amount) || amount <= 0) {
                return toast('Enter valid expense details');
            }

            drive.expenses = drive.expenses || [];

            drive.expenses.push({

                id: uid(),

                item,

                amount,

                date: new Date().toISOString()

            });

            save();

            showDetail(drive);

            toast('Expense added successfully');

        });
    }


    /* Target celebration */

    if (status.complete && !celebrated.has(drive.id)) {

        celebrated.add(drive.id);

        launchConfetti();
    }
}


/* ---------------- COIN ANIMATION ---------------- */

function dropCoin(area, height) {

    return new Promise(resolve => {

        const coin = document.createElement('div');

        coin.className = 'coin';

        coin.textContent = '₹';

        area.appendChild(coin);

        const jitter = Math.random() * 52 - 26;

        const animation = coin.animate([

            {
                transform:
                    `translate(${jitter}px,-60px) rotateY(0deg)`
            },

            {
                transform:
                    `translate(0px,${height}px) rotateY(540deg)`
            }

        ], {

            duration: 850,

            easing: 'cubic-bezier(.5,0,.9,.6)',

            fill: 'forwards'

        });

        animation.onfinish = () => {

            coin.remove();

            resolve();

        };

        animation.oncancel = () => {

            coin.remove();

            resolve();

        };

    });
}


/* ---------------- PAYMENT ANIMATION ---------------- */

async function playPayment(drive, amount, before) {

    const token = ++animToken;

    const after = before + amount;

    const targetMet =
        before < drive.target && after >= drive.target;

    if (reduceMotion) {

        showDetail(drive);

        if (targetMet) {
            launchConfetti();
        }

        return;
    }

    const area = $('#coinArea');

    const pig = $('#pigBody');

    if (!area || !pig) {

        showDetail(drive);

        return;
    }

    const coins = clamp(
        Math.round(amount / Math.max(1, drive.target / 25)),
        1,
        12
    );

    let shown = before;

    const jobs = [];

    for (let i = 0; i < coins; i++) {

        if (token !== animToken) return;

        jobs.push(

            dropCoin(area, area.clientHeight).then(() => {

                if (token !== animToken) return;

                shown += amount / coins;

                setPig(shown, drive);

                pig.animate([

                    { transform: 'translateY(0)' },

                    { transform: 'translateY(4px)' },

                    { transform: 'translateY(0)' }

                ], {

                    duration: 220,

                    easing: 'ease-out'

                });

            })

        );

        await sleep(Math.max(120, 700 / coins));
    }

    await Promise.all(jobs);

    if (token !== animToken) return;

    await sleep(400);

    showDetail(drive);

    if (targetMet) {

        celebrated.add(drive.id);

        launchConfetti();

        toast('Congratulations! Fundraising target reached!');
    }
}


/* ---------------- CONFETTI ---------------- */

function launchConfetti(duration = 5000) {

    if (reduceMotion) return;

    const canvas = $('#confetti');

    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;

    const width = canvas.width = window.innerWidth * dpr;

    const height = canvas.height = window.innerHeight * dpr;

    const colors = [
        '#C9A24B',
        '#3C5636',
        '#D39A94',
        '#E9E3D2',
        '#6F8F9B',
        '#9C4A3A'
    ];

    const pieces = Array.from({ length: 160 }, () => ({

        x: Math.random() * width,

        y: Math.random() * height - height,

        w: (7 + Math.random() * 5) * dpr,

        h: (10 + Math.random() * 8) * dpr,

        vx: (Math.random() * 2 - 1) * dpr,

        vy: (2.5 + Math.random() * 3) * dpr,

        rotation: Math.random() * Math.PI * 2,

        color: colors[
            Math.floor(Math.random() * colors.length)
        ]

    }));

    const start = performance.now();

    function frame(now) {

        const elapsed = now - start;

        ctx.clearRect(0, 0, width, height);

        const fade = elapsed > duration - 1000
            ? clamp((duration - elapsed) / 1000, 0, 1)
            : 1;

        ctx.globalAlpha = fade;

        pieces.forEach(piece => {

            piece.x += piece.vx;

            piece.y += piece.vy;

            piece.rotation += 0.04;

            if (piece.y > height + 20) {
                piece.y = -20;
                piece.x = Math.random() * width;
            }

            ctx.save();

            ctx.translate(piece.x, piece.y);

            ctx.rotate(piece.rotation);

            ctx.fillStyle = piece.color;

            ctx.fillRect(
                -piece.w / 2,
                -piece.h / 2,
                piece.w,
                piece.h
            );

            ctx.restore();

        });

        if (elapsed < duration) {

            requestAnimationFrame(frame);

        } else {

            ctx.clearRect(0, 0, width, height);

            ctx.globalAlpha = 1;
        }
    }

    requestAnimationFrame(frame);
}


/* ---------------- PAYMENT DIALOG ---------------- */

$('#chips').innerHTML = CONFIG.quickAmounts.map(amount => `

    <button type="button" data-amt="${amount}">
        ${inr.format(amount)}
    </button>

`).join('');


$('#chips').addEventListener('click', event => {

    const button = event.target.closest('button[data-amt]');

    if (!button) return;

    field('amount').value = button.dataset.amt;

    updatePayUi();
});


function openPay(drive) {

    payDrive = drive;

    awaitingRef = false;

    pending = null;

    payForm.reset();

    $('#refStep').hidden = true;

    field('ref').required = false;

    $('#amountSet').disabled = false;

    $('#methodSet').disabled = false;

    $('#payDriveName').textContent = drive.title;

    updatePayUi();

    payDialog.showModal();
}


function currentMethod() {

    const selected = payForm.querySelector(
        'input[name="method"]:checked'
    );

    return selected ? selected.value : 'upi';
}


function updatePayUi() {
    const method = currentMethod();
    const amount = Number(field('amount').value);
    const amountText = amount > 0 ? inr.format(amount) : '';

    const button = $('#paySubmit');
    const hint = $('#methodHint');

    if (awaitingRef) {
        button.textContent = 'Confirm contribution';

        if (pending && pending.method === 'bank') {
            hint.textContent =
                'Transfer the amount to the community bank account shown on the drive page. Enter your bank transaction UTR/reference number below.';
        } else {
            hint.textContent =
                'Complete the payment in your selected app, then enter the transaction reference number below.';
        }

        return;
    }

    if (method === 'cash') {
        button.textContent = 'Record cash contribution';
        hint.textContent =
            'Hand the cash to the authorised village administrator.';
    } else if (method === 'bank') {
        button.textContent = 'Continue with bank transfer';
        hint.textContent =
            'Use the community bank account details displayed on the collection drive page. After transferring, enter your 12-digit UTR/reference number.';
    } else {
        button.textContent = `Pay ${amountText} with ${METHOD_LABEL[method]}`;
        hint.textContent =
            'Continue to your selected UPI payment app. Complete the payment there before entering your transaction reference.';
    }
}


payForm.addEventListener('input', updatePayUi);

$('#payCancel').addEventListener('click', () => {

    payDialog.close();

});


/* ---------------- UPI PAYMENT LINK ---------------- */
function upiLink(method, drive, amount) {
    const params = new URLSearchParams({
        pa: drive.upiId,
        pn: CONFIG.account.holder,
        am: String(amount),
        cu: 'INR',
        tn: drive.title
    });

    const schemes = {
        gpay: 'tez://upi/pay?',
        phonepe: 'phonepe://pay?',
        paytm: 'paytmmp://pay?',
        bhim: 'upi://pay?',
        upi: 'upi://pay?'
    };

    return (schemes[method] || 'upi://pay?') + params.toString();
}


/* ---------------- PAYMENT FORM SUBMISSION ---------------- */

payForm.addEventListener('submit', event => {

    event.preventDefault();

    if (!awaitingRef) {

        if (!payForm.reportValidity()) return;

        const amount = Number(field('amount').value);

        if (!Number.isSafeInteger(amount) || amount <= 0) {
            return toast('Enter a valid contribution amount');
        }

        const data = {

            name: field('name').value.trim(),

            isPublic: field('public').checked,

            amount: amount,

            method: currentMethod()

        };

        if (data.method === 'cash') {
    return finalizePayment({
        ...data,
        ref: ''
    });
}

pending = data;

/* Bank transfer: show the reference field without opening a UPI app */
if (data.method === 'bank') {
    awaitingRef = true;

    $('#amountSet').disabled = true;
    $('#methodSet').disabled = true;
    $('#refStep').hidden = false;

    field('ref').required = true;
    field('ref').focus();

    updatePayUi();
    return;
}

/* UPI payment methods */
const link = document.createElement('a');

link.href = upiLink(
    data.method,
    payDrive,
    data.amount
);

link.style.display = 'none';

document.body.appendChild(link);
link.click();
link.remove();

awaitingRef = true;

$('#amountSet').disabled = true;
$('#methodSet').disabled = true;
$('#refStep').hidden = false;

field('ref').required = true;
field('ref').focus();

updatePayUi();
return;

        pending = data;

        

        link.style.display = 'none';

        document.body.appendChild(link);

        link.click();

        link.remove();

        awaitingRef = true;

        $('#amountSet').disabled = true;

        $('#methodSet').disabled = true;

        $('#refStep').hidden = false;

        field('ref').required = true;

        field('ref').focus();

        updatePayUi();

        return;
    }

    if (!payForm.reportValidity()) return;

    const reference = field('ref').value.trim();

    finalizePayment({

        ...pending,

        ref: reference

    });
});


/* ---------------- SAVE CONTRIBUTION ---------------- */

function finalizePayment(data) {

    const drive = payDrive;

    if (!drive) {
        return toast('Please select a collection drive');
    }

    if (!Number.isSafeInteger(data.amount) || data.amount <= 0) {
        return toast('Invalid contribution amount');
    }

if (
    data.method !== 'cash' &&
    !/^\d{12}$/.test(data.ref || '')
) {
    return toast('Enter a valid 12-digit transaction reference number');
}

    const before = stats(drive).raised;

    drive.contributions.push({

        id: uid(),

        name: data.isPublic
            ? data.name
            : 'Anonymous',

        amount: data.amount,

        method: data.method,

        ref: data.ref,

        date: new Date().toISOString()

    });

    save();

    payDialog.close();

    playPayment(drive, data.amount, before);

    toast(
        data.method === 'cash'
            ? 'Cash contribution recorded'
            : 'Contribution recorded'
    );

    pending = null;

    awaitingRef = false;
}


/* ---------------- ADMINISTRATOR MODE ---------------- */

$('#adminToggle').addEventListener('click', event => {

    adminMode = !adminMode;

    event.currentTarget.setAttribute(
        'aria-pressed',
        String(adminMode)
    );

    event.currentTarget.textContent =
        `Administrator mode: ${adminMode ? 'on' : 'off'}`;

    route();

});


/* ---------------- CREATE NEW DRIVE ---------------- */

function openDriveDialog() {

    driveForm.reset();

    driveForm.elements.namedItem('upiId').value =
        CONFIG.account.upiId;

    driveForm.elements.namedItem('deadline').min =
        isoDaysFromNow(0);

    driveDialog.showModal();
}


$('#driveCancel').addEventListener('click', () => {

    driveDialog.close();

});


driveForm.addEventListener('submit', event => {

    event.preventDefault();

    const form = driveForm.elements;

    if (!adminMode) {
        return toast('Administrator access required');
    }

    const title = form.namedItem('title').value.trim();

    const purpose = form.namedItem('purpose').value.trim();

    const target = Number(form.namedItem('target').value);

    const deadline = form.namedItem('deadline').value;

    const upiId = form.namedItem('upiId').value.trim();

    if (
        !title ||
        !purpose ||
        !Number.isSafeInteger(target) ||
        target <= 0 ||
        !deadline ||
        !upiId
    ) {
        return toast('Please enter valid drive details');
    }

    if (deadline < isoDaysFromNow(0)) {
        return toast('Please select a valid deadline');
    }

    const drive = {

        id: uid(),

        title,

        purpose,

        target,

        deadline,

        upiId,

        contributions: [],

        expenses: []

    };

    drives.push(drive);

    save();

    driveDialog.close();

    location.hash =
        '#/drive/' + encodeURIComponent(drive.id);

    route();

    toast('New collection drive created');
});


/* ---------------- RESET DEMO DATA ---------------- */

function resetData() {

    if (!adminMode) {
        return toast('Administrator access required');
    }

    const confirmed = confirm(
        'Reset all drives and payments to the original demo data?'
    );

    if (!confirmed) return;

    localStorage.removeItem(STORE_KEY);

    drives = seed();

    celebrated.clear();

    location.hash = '#/';

    route();

    toast('Demo data has been reset');
}


/* ---------------- INITIALIZE WEBSITE ---------------- */

route();

browserNotify();

console.log(
    'Community Finance JavaScript loaded successfully.'
);
