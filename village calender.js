
   --------------------------------------------------------- */
const ADMIN_PASSWORD = 'village123';               // ← change this
const STORAGE_KEY    = 'villageCalendar.events.v1';
const NOTIFIED_KEY   = 'villageCalendar.notified.v1';

const CATEGORY_LABEL = {
  festival: '🎉 Festival',
  meeting:  '📋 Meeting',
  sports:   '⚽ Sports',
  culture:  '🎭 Culture',
  personal: '👤 Personal',
  other:    '📌 Other'
};

/* ---------------------------------------------------------
   2. STATE
   --------------------------------------------------------- */
let events      = [];
let isAdmin     = false;
let viewDate    = new Date();          // month currently displayed
let selectedISO = todayISO();          // day currently selected
let editingId   = null;                // event being edited
let notifiedIds = new Set(JSON.parse(localStorage.getItem(NOTIFIED_KEY) || '[]'));

/* ---------------------------------------------------------
   3. DOM SHORTCUTS
   --------------------------------------------------------- */
const $ = (id) => document.getElementById(id);

const calendarGrid  = $('calendarGrid');
const monthLabel    = $('monthLabel');
const dayEventsEl   = $('dayEvents');
const dayPanelTitle = $('dayPanelTitle');
const upcomingList  = $('upcomingList');
const eventModal    = $('eventModal');
const adminModal    = $('adminModal');
const toastWrap     = $('toastWrap');

/* ---------------------------------------------------------
   4. DATE HELPERS
   --------------------------------------------------------- */
function pad(n){ return String(n).padStart(2, '0'); }

function toISO(date){
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
function todayISO(){ return toISO(new Date()); }

function parseISO(iso){
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function daysFromToday(n){
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISO(d);
}

function formatLong(iso){
  return parseISO(iso).toLocaleDateString(undefined, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
}
function formatShort(iso){
  return parseISO(iso).toLocaleDateString(undefined, {
    day: 'numeric', month: 'short'
  });
}
function formatTime(t){
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(str){
  return String(str || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function uid(){
  return 'evt_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function sortByTime(a, b){
  return (a.time || '99:99').localeCompare(b.time || '99:99');
}

/* ---------------------------------------------------------
   5. STORAGE
   --------------------------------------------------------- */
function loadEvents(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    events = raw ? JSON.parse(raw) : [];
  }catch(err){
    console.error('Could not read stored events', err);
    events = [];
  }
  if (!Array.isArray(events)) events = [];
  if (events.length === 0){
    events = seedEvents();
    saveEvents();
  }
}

function saveEvents(){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }catch(err){
    console.error('Could not save events', err);
    showToast('Storage full — event could not be saved.', 'error');
  }
}

function saveNotified(){
  localStorage.setItem(NOTIFIED_KEY, JSON.stringify([...notifiedIds]));
}

/* Starter community events so the calendar isn't empty */
function seedEvents(){
  const base = { remind: 30, owner: 'admin', createdAt: Date.now() };
  return [
    { ...base, id: uid(), title: 'Village Clean-up Drive',   date: daysFromToday(1),  time: '08:00', category: 'meeting',  desc: 'Meet at the panchayat office. Bring gloves.' },
    { ...base, id: uid(), title: 'Ganesh Chaturthi Pooja',   date: daysFromToday(3),  time: '06:30', category: 'festival', desc: 'Decorations start at dawn in the main square.' },
    { ...base, id: uid(), title: 'Youth Cricket Match',      date: daysFromToday(7),  time: '16:00', category: 'sports',   desc: 'Village ground — North XI vs South XI.' },
    { ...base, id: uid(), title: 'Gram Sabha Meeting',       date: daysFromToday(12), time: '18:00', category: 'meeting',  desc: 'Discussion on the new water pipeline.' },
    { ...base, id: uid(), title: 'Folk Dance Evening',       date: daysFromToday(18), time: '19:30', category: 'culture',  desc: 'Community hall. All families welcome.' }
  ];
}

/* ---------------------------------------------------------
   6. RENDERING — CALENDAR
   --------------------------------------------------------- */
function renderCalendar(){
  const year  = viewDate.getFullYear();
  const month = viewDate.getMonth();

  monthLabel.textContent = viewDate.toLocaleDateString(undefined, {
    month: 'long', year: 'numeric'
  });

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev  = new Date(year, month, 0).getDate();
  const today       = todayISO();

  let html = '';

  /* leading days from previous month */
  for (let i = firstDay - 1; i >= 0; i--){
    html += `<div class="day other-month"><span class="day-num">${daysInPrev - i}</span></div>`;
  }

  /* days of current month */
  for (let d = 1; d <= daysInMonth; d++){
    const iso = toISO(new Date(year, month, d));
    const dayEvents = events.filter(e => e.date === iso).sort(sortByTime);

    const classes = ['day'];
    if (iso === today)       classes.push('today');
    if (iso === selectedISO) classes.push('selected');

    let chips = '';
    dayEvents.slice(0, 2).forEach(ev => {
      chips += `<span class="chip ${ev.owner}">${escapeHtml(ev.title)}</span>`;
    });
    if (dayEvents.length > 2){
      chips += `<span class="chip more">+${dayEvents.length - 2} more</span>`;
    }

    html += `
      <div class="${classes.join(' ')}" data-date="${iso}">
        <span class="day-num">${d}</span>
        <div class="chips">${chips}</div>
      </div>`;
  }

  /* trailing days to fill the final row */
  const totalCells = firstDay + daysInMonth;
  const remainder  = totalCells % 7;
  if (remainder !== 0){
    for (let i = 1; i <= 7 - remainder; i++){
      html += `<div class="day other-month"><span class="day-num">${i}</span></div>`;
    }
  }

  calendarGrid.innerHTML = html;
}

/* ---------------------------------------------------------
   7. RENDERING — DAY PANEL
   --------------------------------------------------------- */
function renderDayPanel(){
  dayPanelTitle.textContent = formatLong(selectedISO);

  const dayEvents = events.filter(e => e.date === selectedISO).sort(sortByTime);

  if (dayEvents.length === 0){
    dayEventsEl.innerHTML = `<div class="empty">No events on this day.<br>Tap “Add Event” to create one.</div>`;
    return;
  }

  dayEventsEl.innerHTML = dayEvents.map(ev => {
    const canManage = ev.owner === 'user' || isAdmin;

    const meta = [
      ev.time ? formatTime(ev.time) : 'All day',
      CATEGORY_LABEL[ev.category] || CATEGORY_LABEL.other,
      ev.remind > 0 ? `🔔 ${ev.remind}m` : ''
    ].filter(Boolean).join(' · ');

    const actions = canManage
      ? `<div class="ev-actions">
           <button class="edit" data-edit="${ev.id}" title="Edit">✏️</button>
           <button class="del"  data-del="${ev.id}"  title="Delete">🗑️</button>
         </div>`
      : `<span class="lock" title="Only admins can change community events">🔒 Community</span>`;

    return `
      <div class="event-item ${ev.owner}">
        <div class="ev-main">
          <div class="ev-title">${escapeHtml(ev.title)}</div>
          <div class="ev-meta">${meta}</div>
          ${ev.desc ? `<div class="ev-desc">${escapeHtml(ev.desc)}</div>` : ''}
        </div>
        ${actions}
      </div>`;
  }).join('');
}

/* ---------------------------------------------------------
   8. RENDERING — UPCOMING
   --------------------------------------------------------- */
function renderUpcoming(){
  const today = todayISO();

  const upcoming = events
    .filter(e => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || sortByTime(a, b))
    .slice(0, 8);

  if (upcoming.length === 0){
    upcomingList.innerHTML = `<div class="empty">Nothing coming up.</div>`;
    return;
  }

  upcomingList.innerHTML = upcoming.map(ev => `
    <div class="event-item ${ev.owner}" data-jump="${ev.date}" style="cursor:pointer">
      <div class="ev-main">
        <div class="ev-title">${escapeHtml(ev.title)}</div>
        <div class="ev-meta">
          ${formatShort(ev.date)}${ev.time ? ' · ' + formatTime(ev.time) : ''}
          · ${CATEGORY_LABEL[ev.category] || ''}
        </div>
      </div>
    </div>`).join('');
}

/* ---------------------------------------------------------
   9. RENDER EVERYTHING
   --------------------------------------------------------- */
function renderAll(){
  renderCalendar();
  renderDayPanel();
  renderUpcoming();
}

/* ---------------------------------------------------------
   10. EVENT MODAL
   --------------------------------------------------------- */
function openEventModal(id = null){
  editingId = id;

  const titleEl = $('modalTitle');
  const noteEl  = $('ownerNote');

  if (id){
    const ev = events.find(e => e.id === id);
    if (!ev) return;

    if (ev.owner === 'admin' && !isAdmin){
      showToast('Community events can only be edited by an admin.', 'error');
      return;
    }

    titleEl.textContent = 'Edit Event';
    $('fTitle').value    = ev.title;
    $('fDate').value     = ev.date;
    $('fTime').value     = ev.time || '';
    $('fCategory').value = ev.category;
    $('fRemind').value   = String(ev.remind ?? 0);
    $('fDesc').value     = ev.desc || '';

    noteEl.textContent = ev.owner === 'admin'
      ? '🔒 Community event — visible to everyone in the village.'
      : '👤 Personal event — only stored on this device.';
  } else {
    titleEl.textContent  = 'Add Event';
    $('fTitle').value    = '';
    $('fDate').value     = selectedISO;
    $('fTime').value     = '';
    $('fCategory').value = isAdmin ? 'festival' : 'personal';
    $('fRemind').value   = '30';
    $('fDesc').value     = '';

    noteEl.textContent = isAdmin
      ? '🔒 You are adding a community event (everyone can see it).'
      : '👤 This will be saved as your personal event.';
  }

  eventModal.classList.remove('hidden');
  setTimeout(() => $('fTitle').focus(), 40);
}

function closeEventModal(){
  eventModal.classList.add('hidden');
  editingId = null;
}

/* ---------------------------------------------------------
   11. SAVE / DELETE EVENTS
   --------------------------------------------------------- */
$('eventForm').addEventListener('submit', (e) => {
  e.preventDefault();

  const title = $('fTitle').value.trim();
  const date  = $('fDate').value;
  const time  = $('fTime').value;
  const cat   = $('fCategory').value;
  const rem   = Number($('fRemind').value) || 0;
  const desc  = $('fDesc').value.trim();

  if (!title){ showToast('Please enter an event title.', 'error'); return; }
  if (!date){  showToast('Please choose a date.', 'error'); return; }

  if (editingId){
    const idx = events.findIndex(ev => ev.id === editingId);
    if (idx === -1) return;

    if (events[idx].owner === 'admin' && !isAdmin){
      showToast('You cannot edit community events.', 'error');
      closeEventModal();
      return;
    }

    events[idx] = { ...events[idx], title, date, time, category: cat, remind: rem, desc };

    /* allow the reminder to fire again after an edit */
    notifiedIds.delete(editingId);
    saveNotified();

    showToast('Event updated.', 'success');
  } else {
    events.push({
      id: uid(),
      title, date, time,
      category: cat,
      remind: rem,
      desc,
      owner: isAdmin ? 'admin' : 'user',
      createdAt: Date.now()
    });
    showToast(isAdmin ? 'Community event added.' : 'Personal event added.', 'success');
  }

  saveEvents();
  selectedISO = date;
  viewDate    = parseISO(date);
  closeEventModal();
  renderAll();
  checkReminders();
});

function deleteEvent(id){
  const ev = events.find(e => e.id === id);
  if (!ev) return;

  if (ev.owner === 'admin' && !isAdmin){
    showToast('You cannot delete community events.', 'error');
    return;
  }

  if (!confirm(`Delete “${ev.title}”?`)) return;

  events = events.filter(e => e.id !== id);
  notifiedIds.delete(id);
  saveNotified();
  saveEvents();
  renderAll();
  showToast('Event deleted.', 'success');
}

/* ---------------------------------------------------------
   12. CALENDAR INTERACTION
   --------------------------------------------------------- */
calendarGrid.addEventListener('click', (e) => {
  const cell = e.target.closest('.day');
  if (!cell || !cell.dataset.date) return;      // ignore greyed-out days

  selectedISO = cell.dataset.date;
  renderAll();
});

$('prevBtn').addEventListener('click', () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
  renderCalendar();
});

$('nextBtn').addEventListener('click', () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
  renderCalendar();
});

$('todayBtn').addEventListener('click', () => {
  viewDate    = new Date();
  selectedISO = todayISO();
  renderAll();
});

/* Day-panel actions (edit / delete) */
dayEventsEl.addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit]');
  const delBtn  = e.target.closest('[data-del]');

  if (editBtn) openEventModal(editBtn.dataset.edit);
  if (delBtn)  deleteEvent(delBtn.dataset.del);
});

/* Upcoming list → jump to that date */
upcomingList.addEventListener('click', (e) => {
  const item = e.target.closest('[data-jump]');
  if (!item) return;
  selectedISO = item.dataset.jump;
  viewDate    = parseISO(selectedISO);
  renderAll();
});

/* Add button */
$('addEventBtn').addEventListener('click', () => openEventModal(null));

/* Modal close buttons */
$('cancelBtn').addEventListener('click', closeEventModal);
eventModal.addEventListener('click', (e) => {
  if (e.target === eventModal) closeEventModal();
});

/* ---------------------------------------------------------
   13. ADMIN LOGIN
   --------------------------------------------------------- */
$('adminBtn').addEventListener('click', () => {
  if (isAdmin){
    isAdmin = false;
    updateRoleUI();
    renderAll();
    showToast('Logged out of admin mode.');
    return;
  }
  $('adminPass').value = '';
  $('adminError').textContent = '';
  adminModal.classList.remove('hidden');
  setTimeout(() => $('adminPass').focus(), 40);
});

$('adminForm').addEventListener('submit', (e) => {
  e.preventDefault();

  if ($('adminPass').value === ADMIN_PASSWORD){
    isAdmin = true;
    adminModal.classList.add('hidden');
    updateRoleUI();
    renderAll();
    showToast('Admin mode enabled. You can now manage community events.', 'success');
  } else {
    $('adminError').textContent = 'Incorrect password. Try again.';
    $('adminPass').value = '';
  }
});

$('adminCancelBtn').addEventListener('click', () => adminModal.classList.add('hidden'));
adminModal.addEventListener('click', (e) => {
  if (e.target === adminModal) adminModal.classList.add('hidden');
});

function updateRoleUI(){
  $('roleLabel').textContent = isAdmin
    ? '🛡️ Admin mode — managing community events'
    : 'Viewing as Guest — you can add personal events';

  $('adminBtn').textContent = isAdmin ? 'Logout (Admin)' : 'Admin Login';
}

/* ---------------------------------------------------------
   14. NOTIFICATIONS
   --------------------------------------------------------- */
$('notifyBtn').addEventListener('click', async () => {
  if (!('Notification' in window)){
    showToast('This browser does not support notifications.', 'error');
    return;
  }

  if (Notification.permission === 'granted'){
    showToast('Notifications are already enabled.', 'success');
    return;
  }

  const perm = await Notification.requestPermission();
  if (perm === 'granted'){
    showToast('Notifications enabled 🔔', 'success');
    new Notification('Village Calendar', {
      body: 'Reminders are now switched on for your events.'
    });
  } else {
    showToast('Notifications were blocked. Reminders will appear as toasts.', 'error');
  }
});

function fireNotification(ev, when){
  const label = `${ev.title} — ${when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  if ('Notification' in window && Notification.permission === 'granted'){
    try{
      new Notification('🏡 Village Calendar Reminder', {
        body: label,
        tag: ev.id
      });
    }catch(err){ /* some browsers require a service worker */ }
  }

  showToast(`🔔 ${label}`, 'success');
}

function checkReminders(){
  const now = new Date();

  events.forEach(ev => {
    const remind = Number(ev.remind);
    if (!remind || remind <= 0) return;
    if (notifiedIds.has(ev.id)) return;

    const eventDate = parseISO(ev.date);
    const [h, m] = (ev.time || '09:00').split(':').map(Number);
    eventDate.setHours(h, m, 0, 0);

    const remindAt = new Date(eventDate.getTime() - remind * 60000);
    const windowEnd = new Date(eventDate.getTime() + 10 * 60000); // 10 min grace

    if (now >= remindAt && now <= windowEnd){
      fireNotification(ev, eventDate);
      notifiedIds.add(ev.id);
      saveNotified();
    }
  });
}

/* ---------------------------------------------------------
   15. TOASTS
   --------------------------------------------------------- */
function showToast(message, type = ''){
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = message;
  toastWrap.appendChild(el);

  setTimeout(() => {
    el.style.transition = 'opacity .3s, transform .3s';
    el.style.opacity = '0';
    el.style.transform = 'translateX(20px)';
    setTimeout(() => el.remove(), 320);
  }, 4200);
}

/* ---------------------------------------------------------
   16. GLOBAL KEYBOARD
   --------------------------------------------------------- */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!eventModal.classList.contains('hidden')) closeEventModal();
  if (!adminModal.classList.contains('hidden')) adminModal.classList.add('hidden');
});

/* ---------------------------------------------------------
   17. INIT
   --------------------------------------------------------- */
(function init(){
  loadEvents();
  updateRoleUI();
  renderAll();
  checkReminders();
  setInterval(checkReminders, 30000);   // check every 30 seconds
})();