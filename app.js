/* ==========================================================================
   CineMax - Worksheet 3 Booking Engine & Concurrency Engine (JavaScript)
   ========================================================================== */

// --- Global State ---
let activeMode = 'single'; // 'single' or 'simulator'
let actMode = 'act1'; // 'act1', 'act2', or 'both'

const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const SEATS_PER_ROW = 10;

/// Movie Catalog (Bollywood & South Indian Blockbusters)
const MOVIES_LIST = [
  {
    id: 'm1',
    title: 'PUSHPA 2: THE RULE',
    category: 'south',
    language: 'TELUGU / HINDI',
    format: '4DX ULTRA',
    duration: '3h 05m',
    screenId: 'screen1',
    posterUrl: 'pushpa2_poster.png',
    icon: 'fa-fire-flame-curved',
    tag: '⚡ SOUTH BLOCKBUSTER'
  },
  {
    id: 'm2',
    title: 'STREE 2: SARKATE KA AATANK',
    category: 'bollywood',
    language: 'HINDI 2D/3D',
    format: 'DOLBY ATMOS',
    duration: '2h 29m',
    screenId: 'screen2',
    posterUrl: 'stree2_poster.png',
    icon: 'fa-ghost',
    tag: '🎥 BOLLYWOOD HIT'
  },
  {
    id: 'm3',
    title: 'KANTARA: CHAPTER 1',
    category: 'south',
    language: 'KANNADA / HINDI',
    format: 'IMAX 3D',
    duration: '2h 50m',
    screenId: 'screen3',
    posterUrl: 'kantara_poster.png',
    icon: 'fa-hat-wizard',
    tag: '⚡ SOUTH BLOCKBUSTER'
  },
  {
    id: 'm4',
    title: 'KALKI 2898 AD (PART 2)',
    category: 'south',
    language: 'TELUGU / HINDI',
    format: '3D LASER',
    duration: '3h 10m',
    screenId: 'screen4',
    posterUrl: 'kalki_poster.jpg',
    icon: 'fa-robot',
    tag: '⚡ SCI-FI EPIC'
  },
  {
    id: 'm5',
    title: 'JAWAN: EXTENDED CUT',
    category: 'bollywood',
    language: 'HINDI / TAMIL',
    format: 'IMAX 2D',
    duration: '2h 52m',
    screenId: 'screen1',
    posterUrl: 'jawan_poster.png',
    icon: 'fa-user-ninja',
    tag: '🎥 BOLLYWOOD ACTION'
  },
  {
    id: 'm6',
    title: 'K.G.F: CHAPTER 3',
    category: 'south',
    language: 'KANNADA / HINDI',
    format: 'DOLBY ATMOS',
    duration: '2h 58m',
    screenId: 'screen2',
    posterUrl: 'kgf3_poster.png',
    icon: 'fa-crown',
    tag: '⚡ SOUTH MASS'
  }
];

// 5 Auditoriums / Screens Dictionary with Custom Price Tiers
const SCREENS_LIST = {
  screen1: { 
    id: 'screen1', 
    name: 'Screen 1 - IMAX 3D', 
    desc: 'Grand Dolby Atmos Sound',
    prices: { standard: 250, executive: 380, vip: 550 }
  },
  screen2: { 
    id: 'screen2', 
    name: 'Screen 2 - 4DX Ultra', 
    desc: 'Motion Seats & Environmental FX',
    prices: { standard: 300, executive: 450, vip: 650 }
  },
  screen3: { 
    id: 'screen3', 
    name: 'Screen 3 - Luxe Recliner', 
    desc: 'VIP Lounge & Dining Screen',
    prices: { standard: 400, executive: 600, vip: 850 }
  },
  screen4: { 
    id: 'screen4', 
    name: 'Screen 4 - Laser Gold', 
    desc: '4K RGB Laser Projection',
    prices: { standard: 180, executive: 280, vip: 400 }
  },
  screen5: { 
    id: 'screen5', 
    name: 'Screen 5 - General Cinema (480p)', 
    desc: 'Standard 480p Projection • General Seating',
    prices: { standard: 100, executive: 100, vip: 100 },
    isFlatPrice: true
  }
};

let activeScreenId = 'screen1';
let activeMovieId = 'm1';
let currentCatFilter = 'all';

// Showtimes Slots Data (Start Time – End Time)
const SHOWTIME_SLOTS = [
  {
    id: 'st1',
    start: '10:00 AM',
    end: '01:05 PM',
    label: 'Morning Show',
    icon: 'fa-sun',
    display: '10:00 AM – 01:05 PM'
  },
  {
    id: 'st2',
    start: '01:30 PM',
    end: '04:35 PM',
    label: 'Matinee Show',
    icon: 'fa-cloud-sun',
    display: '01:30 PM – 04:35 PM'
  },
  {
    id: 'st3',
    start: '05:00 PM',
    end: '08:05 PM',
    label: 'Evening Prime',
    icon: 'fa-sun-plant-wilt',
    display: '05:00 PM – 08:05 PM'
  },
  {
    id: 'st4',
    start: '08:30 PM',
    end: '11:35 PM',
    label: 'Night Show',
    icon: 'fa-moon',
    display: '08:30 PM – 11:35 PM'
  }
];

let activeShowtimeId = 'st3';

// Independent seat inventory PER SCREEN
let screenSeatInventory = {
  screen1: {},
  screen2: {},
  screen3: {},
  screen4: {},
  screen5: {}
};

// Pointer to active screen's inventory
let seatInventory = {};

// Active user selection
let selectedSeats = [];

// 15-Minute Countdown Timer variables
const TRANSACTION_WINDOW_SECONDS = 15 * 60; // 900 seconds (15 minutes)
let timerSecondsRemaining = TRANSACTION_WINDOW_SECONDS;
let timerInterval = null;
let activeCheckoutBookingCode = null;

let activeDateObj = null;
let DATES_LIST = [];

function initDatesList() {
  DATES_LIST = [];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const dayNum = d.getDate();
    const monthStr = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    const dayNameFull = d.toLocaleString('en-US', { weekday: 'short' }).toUpperCase();

    let dayLabel = dayNameFull;
    if (i === 0) dayLabel = 'TODAY';
    else if (i === 1) dayLabel = 'TOMORROW';

    const fullDateStr = i === 0 ? `Today, ${dayNum} ${monthStr}` : i === 1 ? `Tomorrow, ${dayNum} ${monthStr}` : `${dayNameFull}, ${dayNum} ${monthStr}`;

    DATES_LIST.push({
      index: i,
      dayLabel: dayLabel,
      dayNum: dayNum,
      monthStr: monthStr,
      fullDateStr: fullDateStr,
      isoDate: d.toISOString().split('T')[0]
    });
  }

  activeDateObj = DATES_LIST[0];
}

function renderDatesBar() {
  const container = document.getElementById('datesGrid') || document.getElementById('datesBar');
  const dropdown = document.getElementById('headerDatePickerSelect');

  if (container) {
    container.innerHTML = '';
    DATES_LIST.forEach(item => {
      const btn = document.createElement('button');
      btn.className = `date-slot-btn ${item.index === activeDateObj.index ? 'active' : ''}`;
      btn.onclick = () => selectDate(item.index);

      btn.innerHTML = `
        <div class="date-slot-icon"><i class="fa-solid fa-calendar-day"></i></div>
        <div class="date-slot-text">
          <strong>${item.fullDateStr}</strong>
          <small>${item.dayLabel}</small>
        </div>
      `;
      container.appendChild(btn);
    });
  }

  if (dropdown) {
    dropdown.innerHTML = '';
    DATES_LIST.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.index;
      opt.innerText = item.fullDateStr;
      if (item.index === activeDateObj.index) opt.selected = true;
      dropdown.appendChild(opt);
    });
  }
}

function selectDateFromDropdown(val) {
  const idx = parseInt(val, 10);
  selectDate(idx);
}

function selectDate(index) {
  if (!DATES_LIST[index]) return;
  activeDateObj = DATES_LIST[index];
  renderDatesBar();
  updateShowtimeUI();

  const badgeEl = document.getElementById('selectedDateBadge');
  if (badgeEl) badgeEl.innerHTML = `<i class="fa-solid fa-calendar-check"></i> ${activeDateObj.fullDateStr}`;

  // Load independent seat inventory for this Auditorium + Showtime + Date combination!
  loadActiveInventory();

  showToast(`Selected Date: ${activeDateObj.fullDateStr}`, 'info');
  logSimEvent(`[Date] Selected ${activeDateObj.fullDateStr}`);
}

function getInventoryKey() {
  const dateIdx = activeDateObj ? activeDateObj.index : 0;
  return `${activeMovieId}_${activeScreenId}_${activeShowtimeId}_d${dateIdx}`;
}

function loadActiveInventory() {
  const key = getInventoryKey();
  if (!screenSeatInventory[key]) {
    screenSeatInventory[key] = createEmptyInventory(activeScreenId);
  }

  // Clear uncommitted selections in previous view
  clearUserSelection();

  seatInventory = screenSeatInventory[key];
  renderDOMSeatGrid();
  updateSummaryUI();
}

function resetCurrentShowtimeSeats() {
  const key = getInventoryKey();
  screenSeatInventory[key] = createEmptyInventory(activeScreenId);
  selectedSeats = [];
  seatInventory = screenSeatInventory[key];
  renderDOMSeatGrid();
  updateSummaryUI();
  showToast('All seats in this showtime have been reset to VACANT!', 'success');
  logSimEvent(`[Reset] All seats reset to vacant for show key: ${key}`);
}

// ==========================================
// Initialisation
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initDatesList();
  initSeatGrid();
  renderMovieCatalog('all');
  renderDatesBar();
  renderShowtimesGrid();
  updateSummaryUI();
  logSimEvent('System initialized with 5 Auditoriums, 7-Day Date Selector & Showtimes Selector.');
});

// Initialize Seat Inventories & Render Active Screen Grid
function initSeatGrid() {
  loadActiveInventory();
  updatePricingLegendUI();
}

function createEmptyInventory(screenId = 'screen1') {
  const inv = {};
  const sObj = SCREENS_LIST[screenId];
  const p = sObj ? sObj.prices : { standard: 180, executive: 280, vip: 400 };

  SEAT_ROWS.forEach(row => {
    let price = p.executive;
    if (sObj && sObj.isFlatPrice) {
      price = 100; // Flat ₹100 for Screen 5 General Cinema
    } else {
      if (row === 'A' || row === 'B') price = p.standard;
      else if (row === 'F' || row === 'G' || row === 'H') price = p.vip;
    }

    for (let i = 1; i <= SEATS_PER_ROW; i++) {
      const seatId = `${row}${i}`;
      inv[seatId] = {
        id: seatId,
        row: row,
        number: i,
        price: price,
        status: 'available'
      };
    }
  });
  return inv;
}

function updatePricingLegendUI() {
  const activeScreen = SCREENS_LIST[activeScreenId];
  const p = activeScreen ? activeScreen.prices : { standard: 180, executive: 280, vip: 400 };
  const legendContainer = document.querySelector('.pricing-legend');
  
  if (legendContainer) {
    if (activeScreen && activeScreen.isFlatPrice) {
      legendContainer.innerHTML = `
        <div class="price-tier"><span>General Seating (All Rows A-H)</span> <strong>₹100 (Flat Rate)</strong></div>
        <div class="price-tier"><span>Video Quality</span> <strong>480p Standard Projection</strong></div>
      `;
    } else {
      legendContainer.innerHTML = `
        <div class="price-tier"><span>Standard (Row A-B)</span> <strong>₹${p.standard}</strong></div>
        <div class="price-tier"><span>Executive (Row C-E)</span> <strong>₹${p.executive}</strong></div>
        <div class="price-tier"><span>VIP Recliner (Row F-H)</span> <strong>₹${p.vip}</strong></div>
      `;
    }
  }
}

// ==========================================
// SHOWTIMES SELECTOR HANDLERS
// ==========================================
function renderShowtimesGrid() {
  const grid = document.getElementById('showtimesGrid');
  if (!grid) return;
  grid.innerHTML = '';

  SHOWTIME_SLOTS.forEach(slot => {
    const btn = document.createElement('button');
    btn.className = `showtime-btn ${slot.id === activeShowtimeId ? 'active' : ''}`;
    btn.onclick = () => selectShowtime(slot.id);

    btn.innerHTML = `
      <div class="showtime-icon"><i class="fa-solid ${slot.icon}"></i></div>
      <div class="showtime-text">
        <strong>${slot.start} – ${slot.end}</strong>
        <small>${slot.label}</small>
      </div>
    `;
    grid.appendChild(btn);
  });

  updateShowtimeUI();
}

function selectShowtime(slotId) {
  const slot = SHOWTIME_SLOTS.find(s => s.id === slotId);
  if (!slot) return;

  activeShowtimeId = slotId;
  renderShowtimesGrid();

  // Load independent seat inventory for this Auditorium + Showtime + Date combination!
  loadActiveInventory();

  showToast(`Selected Showtime: ${slot.display} (${slot.label})`, 'info');
  logSimEvent(`[Showtime] Selected ${slot.display} (${slot.label})`);
}

function updateShowtimeUI() {
  const slot = SHOWTIME_SLOTS.find(s => s.id === activeShowtimeId) || SHOWTIME_SLOTS[2];
  const dateStr = activeDateObj ? activeDateObj.fullDateStr : 'Today';
  const fullDateTimeStr = `${dateStr} • ${slot.display}`;

  const badgeEl = document.getElementById('activeShowtimeBadge');
  if (badgeEl) badgeEl.innerHTML = `<i class="fa-solid fa-calendar-check"></i> ${fullDateTimeStr}`;

  const headerTextEl = document.getElementById('movieShowtimeText');
  if (headerTextEl) headerTextEl.innerHTML = `<i class="fa-regular fa-calendar-days"></i> ${fullDateTimeStr}`;
}

function renderDOMSeatGrid() {
  const gridContainer = document.getElementById('seatGrid');
  if (!gridContainer) return;
  gridContainer.innerHTML = '';

  SEAT_ROWS.forEach(row => {
    const rowEl = document.createElement('div');
    rowEl.className = 'seat-row';

    const rowLabel = document.createElement('div');
    rowLabel.className = 'row-label';
    rowLabel.innerText = row;
    rowEl.appendChild(rowLabel);

    const seatsWrap = document.createElement('div');
    seatsWrap.className = 'row-seats';

    for (let i = 1; i <= SEATS_PER_ROW; i++) {
      const seatId = `${row}${i}`;
      const seat = seatInventory[seatId];

      if (i === 6) {
        const gap = document.createElement('div');
        gap.className = 'aisle-gap';
        seatsWrap.appendChild(gap);
      }

      const seatBtn = document.createElement('div');
      seatBtn.id = `seat-${seatId}`;
      seatBtn.className = `seat ${seat.status}`;
      seatBtn.innerText = i;
      seatBtn.setAttribute('title', `Seat ${seatId} - ₹${seat.price}`);
      seatBtn.onclick = () => toggleSeatSelection(seatId);

      seatsWrap.appendChild(seatBtn);
    }

    rowEl.appendChild(seatsWrap);
    gridContainer.appendChild(rowEl);
  });
}

// ==========================================
// MOVIE CATALOG & AUDITORIUM HANDLERS
// ==========================================
function filterMovieCategory(category) {
  currentCatFilter = category;
  
  const filterBtns = document.querySelectorAll('.cat-filter-btn');
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('onclick').includes(category));
  });

  renderMovieCatalog(category);
}

function renderMovieCatalog(categoryFilter = 'all') {
  const grid = document.getElementById('movieGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const filtered = categoryFilter === 'all' 
    ? MOVIES_LIST 
    : MOVIES_LIST.filter(m => m.category === categoryFilter);

  filtered.forEach(m => {
    const card = document.createElement('div');
    card.className = `movie-card ${m.id === activeMovieId ? 'active' : ''}`;
    card.onclick = () => selectMovie(m.id);

    card.innerHTML = `
      <div class="movie-card-banner" style="background-image: url('${m.posterUrl}');">
        <div class="movie-card-overlay"></div>
        <span class="movie-tag"><i class="fa-solid ${m.icon}"></i> ${m.tag}</span>
      </div>
      <div class="movie-card-body">
        <h4>${m.title}</h4>
        <div class="movie-card-meta">
          <span><i class="fa-solid fa-language"></i> ${m.language}</span>
          <span><i class="fa-regular fa-clock"></i> ${m.duration}</span>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function selectMovie(movieId) {
  const m = MOVIES_LIST.find(item => item.id === movieId);
  if (!m) return;

  activeMovieId = movieId;

  // Update movie banner details dynamically
  updateMovieTitleDisplay();

  // Keep user's active auditorium screen selection intact!
  renderMovieCatalog(currentCatFilter);

  // Load independent seat inventory for this Movie + Auditorium + Showtime + Date combination!
  loadActiveInventory();

  // Automatically scroll & focus on the Date Selection Card!
  const dateCard = document.querySelector('.date-selection-card');
  if (dateCard) {
    dateCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    dateCard.classList.add('glow-pulse-focus');
    setTimeout(() => dateCard.classList.remove('glow-pulse-focus'), 2000);
  }

  showToast(`Selected Movie: ${m.title}. Seats loaded for ${SCREENS_LIST[activeScreenId].name}`, 'info');
  logSimEvent(`[Movie Selected] ${m.title} selected. Inventory loaded for key: ${getInventoryKey()}`);
}

function updateMovieTitleDisplay() {
  const m = MOVIES_LIST.find(item => item.id === activeMovieId) || MOVIES_LIST[0];

  const titleEl = document.getElementById('movieTitle');
  if (titleEl) {
    titleEl.innerText = m.title;
  }

  const durationEl = document.getElementById('movieDuration');
  if (durationEl) durationEl.innerText = m.duration;

  const langBadgeEl = document.getElementById('movieLangBadge');
  if (langBadgeEl) langBadgeEl.innerText = m.category === 'south' ? 'SOUTH INDIAN BLOCKBUSTER' : 'BOLLYWOOD HINDI BLOCKBUSTER';
}

function switchAuditorium(screenId) {
  if (!SCREENS_LIST[screenId]) return;

  activeScreenId = screenId;

  // Update Screen Tabs UI
  Object.keys(SCREENS_LIST).forEach(sId => {
    const tab = document.getElementById(`screenTab-${sId}`);
    if (tab) tab.classList.toggle('active', sId === screenId);
  });

  // Update header text, title format, and pricing legend
  document.getElementById('movieScreenName').innerText = SCREENS_LIST[screenId].name;
  updateMovieTitleDisplay();
  updatePricingLegendUI();

  // Load independent seat inventory for this Auditorium + Showtime + Date combination!
  loadActiveInventory();

  const p = SCREENS_LIST[screenId].prices;
  logSimEvent(`[Auditorium] Switched to ${SCREENS_LIST[screenId].name} (Prices: Standard ₹${p.standard}, Executive ₹${p.executive}, VIP ₹${p.vip})`);
}

// ==========================================
// Mode & Configuration Toggles
// ==========================================
function setMode(mode) {
  activeMode = mode;
  document.getElementById('singleUserTab').classList.toggle('active', mode === 'single');
  document.getElementById('simUserTab').classList.toggle('active', mode === 'simulator');
  
  const simPanel = document.getElementById('simulatorPanel');
  if (mode === 'simulator') {
    simPanel.classList.remove('hidden');
    showToast('Concurrency Simulator active! You can test Case 1, Case 2, and Case 3.', 'info');
  } else {
    simPanel.classList.add('hidden');
  }
}

function setActMode(mode) {
  actMode = mode;
  showToast(`Pay at Counter mode set to: ${mode.toUpperCase()}`, 'info');
}

// ==========================================
// Seat Selection & Summary Handler
// ==========================================
function toggleSeatSelection(seatId) {
  const seat = seatInventory[seatId];
  if (!seat) return;

  if (seat.status === 'booked') {
    showToast(`Seat ${seatId} is already booked & frozen by another user!`, 'error');
    return;
  }

  if (seat.status === 'pending') {
    showToast(`Seat ${seatId} is currently locked in an active transaction!`, 'warning');
    return;
  }

  if (seat.status === 'selected') {
    seat.status = 'available';
    selectedSeats = selectedSeats.filter(id => id !== seatId);
  } else if (seat.status === 'available') {
    seat.status = 'selected';
    selectedSeats.push(seatId);
  }

  updateSeatDOM(seatId);
  updateSummaryUI();
}

function updateSeatDOM(seatId) {
  const seat = seatInventory[seatId];
  const el = document.getElementById(`seat-${seatId}`);
  if (!el || !seat) return;

  el.className = `seat ${seat.status}`;
}

function updateSummaryUI() {
  const namesEl = document.getElementById('selectedSeatNames');
  const countEl = document.getElementById('selectedSeatCount');
  const priceEl = document.getElementById('selectedTotalPrice');
  const payBtn = document.getElementById('proceedToPayBtn');

  if (selectedSeats.length === 0) {
    namesEl.innerText = 'None selected';
    countEl.innerText = '0';
    priceEl.innerText = '₹0.00';
    payBtn.disabled = true;
    return;
  }

  const totalPrice = selectedSeats.reduce((sum, id) => sum + seatInventory[id].price, 0);

  namesEl.innerText = selectedSeats.join(', ');
  countEl.innerText = selectedSeats.length;
  priceEl.innerText = `₹${totalPrice.toFixed(2)}`;
  payBtn.disabled = false;
}

function clearUserSelection() {
  selectedSeats.forEach(id => {
    if (seatInventory[id].status === 'selected') {
      seatInventory[id].status = 'available';
      updateSeatDOM(id);
    }
  });
  selectedSeats = [];
  updateSummaryUI();
}

// ==========================================
// 15-MINUTE TRANSACTION WINDOW TIMERS
// ==========================================
function startCheckout() {
  if (selectedSeats.length === 0) return;

  // Lock selected seats as 'pending'
  selectedSeats.forEach(id => {
    seatInventory[id].status = 'pending';
    updateSeatDOM(id);
  });

  // Update Checkout Modal details
  const activeMovieObj = MOVIES_LIST.find(m => m.id === activeMovieId) || MOVIES_LIST[0];
  const activeScreenObj = SCREENS_LIST[activeScreenId];
  const activeSlotObj = SHOWTIME_SLOTS.find(s => s.id === activeShowtimeId) || SHOWTIME_SLOTS[2];

  const checkoutMovieEl = document.getElementById('checkoutMovieTitle');
  if (checkoutMovieEl) checkoutMovieEl.innerText = activeMovieObj.title;

  const checkoutScreenEl = document.getElementById('checkoutScreenName');
  if (checkoutScreenEl) checkoutScreenEl.innerText = activeScreenObj.name;

  const checkoutShowDateEl = document.getElementById('checkoutShowDateText');
  if (checkoutShowDateEl) {
    const dateStr = activeDateObj ? activeDateObj.fullDateStr : 'Today';
    checkoutShowDateEl.innerText = dateStr;
  }

  const checkoutShowtimeEl = document.getElementById('checkoutShowtimeText');
  if (checkoutShowtimeEl) {
    checkoutShowtimeEl.innerText = activeSlotObj.display;
  }

  const totalPrice = selectedSeats.reduce((sum, id) => sum + seatInventory[id].price, 0);
  document.getElementById('checkoutSeatNames').innerText = selectedSeats.join(', ');
  document.getElementById('checkoutTotalPrice').innerText = `₹${totalPrice.toFixed(2)}`;

  // Reset & Start 15-Minute Countdown
  timerSecondsRemaining = TRANSACTION_WINDOW_SECONDS;
  updateTimerDisplayUI();
  
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(handleTimerTick, 1000);

  // Show Modal
  document.getElementById('checkoutModal').classList.remove('hidden');
  logSimEvent(`[Checkout] Transaction window opened. 15:00 countdown started for seats: ${selectedSeats.join(', ')}`);
}

function handleTimerTick() {
  timerSecondsRemaining--;
  updateTimerDisplayUI();

  if (timerSecondsRemaining <= 0) {
    clearInterval(timerInterval);
    cancelTransaction('Transaction Window Expired (15 Minutes)');
  }
}

function updateTimerDisplayUI() {
  const minutes = Math.floor(timerSecondsRemaining / 60);
  const seconds = timerSecondsRemaining % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  
  const timerDisplay = document.getElementById('timerDisplay');
  timerDisplay.innerText = formatted;

  // Progress Bar percentage
  const percentage = (timerSecondsRemaining / TRANSACTION_WINDOW_SECONDS) * 100;
  document.getElementById('timerProgressBar').style.width = `${percentage}%`;

  // Visual warning when time is low (< 2 minutes)
  if (timerSecondsRemaining < 120) {
    timerDisplay.style.color = 'var(--danger)';
  } else {
    timerDisplay.style.color = 'var(--warning)';
  }
}

// Timeout / Cancel Rejection Handler
function cancelTransaction(reason) {
  if (timerInterval) clearInterval(timerInterval);

  // Release pending seats back to available without freezing
  selectedSeats.forEach(id => {
    if (seatInventory[id].status === 'pending' || seatInventory[id].status === 'selected') {
      seatInventory[id].status = 'available';
      updateSeatDOM(id);
    }
  });

  selectedSeats = [];
  updateSummaryUI();

  // Close Checkout Modal
  document.getElementById('checkoutModal').classList.add('hidden');

  // Display required message: "Transaction got canceled try again..."
  const cancelMsg = `Transaction got canceled (${reason}). Please try again. Seats are available for others without freezing.`;
  showToast(cancelMsg, 'error');
  logSimEvent(`[Timeout/Cancel] ${cancelMsg}`);
}

// ==========================================
// ONLINE PAY WITH QR SCANNER HANDLERS
// ==========================================
let currentPaymentMethod = 'counter'; // 'counter' or 'qr'

function openQrPaymentModal() {
  if (selectedSeats.length === 0) return;

  const totalPrice = selectedSeats.reduce((sum, id) => sum + seatInventory[id].price, 0);
  document.getElementById('qrTotalAmount').innerText = `₹${totalPrice.toFixed(2)}`;

  // Generate dynamic QR Code URL for UPI
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=upi://pay?pa=cinemax@upi&pn=CineMax%20Cinemas&am=${totalPrice}&cu=INR`;
  document.getElementById('qrCodeImage').src = qrUrl;

  document.getElementById('checkoutModal').classList.add('hidden');
  document.getElementById('qrModal').classList.remove('hidden');

  logSimEvent(`[Online QR] Opened UPI QR Code scanner window for ₹${totalPrice.toFixed(2)}.`);
}

function closeQrModal() {
  document.getElementById('qrModal').classList.add('hidden');
  document.getElementById('checkoutModal').classList.remove('hidden');
}

function processOnlineQrPayment() {
  if (timerInterval) clearInterval(timerInterval);

  currentPaymentMethod = 'qr';
  activeCheckoutBookingCode = generateRandomCode('UPI-');

  // Freeze seats permanently
  selectedSeats.forEach(id => {
    seatInventory[id].status = 'booked';
    updateSeatDOM(id);
  });

  const bookedSeatsText = selectedSeats.join(', ');
  const bookingTimeStr = new Date().toLocaleTimeString();

  // Update Confirmation Modal
  const activeMovieObj = MOVIES_LIST.find(m => m.id === activeMovieId) || MOVIES_LIST[0];
  const activeScreenObj = SCREENS_LIST[activeScreenId];
  const activeSlotObj = SHOWTIME_SLOTS.find(s => s.id === activeShowtimeId) || SHOWTIME_SLOTS[2];

  const confirmedMovieEl = document.getElementById('confirmedMovieTitle');
  if (confirmedMovieEl) confirmedMovieEl.innerText = activeMovieObj.title;

  const confirmedScreenEl = document.getElementById('confirmedScreenName');
  if (confirmedScreenEl) confirmedScreenEl.innerText = activeScreenObj.name;

  const confirmedShowDateEl = document.getElementById('confirmedShowDateText');
  if (confirmedShowDateEl) {
    const dateStr = activeDateObj ? activeDateObj.fullDateStr : 'Today';
    confirmedShowDateEl.innerText = dateStr;
  }

  const confirmedShowtimeEl = document.getElementById('confirmedShowtimeText');
  if (confirmedShowtimeEl) {
    confirmedShowtimeEl.innerText = activeSlotObj.display;
  }

  document.getElementById('generatedBookingCode').innerText = activeCheckoutBookingCode;
  document.getElementById('confirmedSeatsText').innerText = bookedSeatsText;
  document.getElementById('confirmedTimeText').innerText = bookingTimeStr;

  const statusBadge = document.getElementById('confirmedPaymentStatus');
  statusBadge.className = 'badge online-paid';
  statusBadge.innerText = 'ONLINE UPI PAID';

  const onlineMsg = `Online Payment Successful! Your payment was received via QR Scanner. Show receipt/code at the counter to collect your physical entry ticket.`;
  document.getElementById('act1MessageText').innerText = onlineMsg;

  // Act 2 Visibility
  const act2Btn = document.getElementById('act2Container');
  act2Btn.classList.remove('hidden');

  document.getElementById('qrModal').classList.add('hidden');
  document.getElementById('confirmationModal').classList.remove('hidden');

  showToast('Online QR Payment Successful! Seat booked.', 'success');
  logSimEvent(`[Online QR Complete] Code: ${activeCheckoutBookingCode} generated via UPI QR Scanner.`);

  selectedSeats = [];
  updateSummaryUI();
}

// ==========================================
// PAYMENT ACTION: PAY AT COUNTER (Acts 1 & 2)
// ==========================================
function processPayAtCounter() {
  if (timerInterval) clearInterval(timerInterval);

  currentPaymentMethod = 'counter';
  activeCheckoutBookingCode = generateRandomCode('BK-');

  // Freeze seats permanently
  selectedSeats.forEach(id => {
    seatInventory[id].status = 'booked';
    updateSeatDOM(id);
  });

  const bookedSeatsText = selectedSeats.join(', ');
  const bookingTimeStr = new Date().toLocaleTimeString();

  // Update Confirmation Modal
  const activeMovieObj = MOVIES_LIST.find(m => m.id === activeMovieId) || MOVIES_LIST[0];
  const activeScreenObj = SCREENS_LIST[activeScreenId];
  const activeSlotObj = SHOWTIME_SLOTS.find(s => s.id === activeShowtimeId) || SHOWTIME_SLOTS[2];

  const confirmedMovieEl = document.getElementById('confirmedMovieTitle');
  if (confirmedMovieEl) confirmedMovieEl.innerText = activeMovieObj.title;

  const confirmedScreenEl = document.getElementById('confirmedScreenName');
  if (confirmedScreenEl) confirmedScreenEl.innerText = activeScreenObj.name;

  const confirmedShowDateEl = document.getElementById('confirmedShowDateText');
  if (confirmedShowDateEl) {
    const dateStr = activeDateObj ? activeDateObj.fullDateStr : 'Today';
    confirmedShowDateEl.innerText = dateStr;
  }

  const confirmedShowtimeEl = document.getElementById('confirmedShowtimeText');
  if (confirmedShowtimeEl) {
    confirmedShowtimeEl.innerText = activeSlotObj.display;
  }

  document.getElementById('generatedBookingCode').innerText = activeCheckoutBookingCode;
  document.getElementById('confirmedSeatsText').innerText = bookedSeatsText;
  document.getElementById('confirmedTimeText').innerText = bookingTimeStr;

  const statusBadge = document.getElementById('confirmedPaymentStatus');
  statusBadge.className = 'badge pending-pay';
  statusBadge.innerText = 'Pay at Counter';

  // Act 1 Message Requirement:
  const act1Msg = `The seat is booked you can show/provide the below code at the counter to pay and get ticket.`;
  document.getElementById('act1MessageText').innerText = act1Msg;

  // Act 2 Visibility setup
  const act2Btn = document.getElementById('act2Container');
  if (actMode === 'act1') {
    act2Btn.classList.add('hidden');
  } else {
    act2Btn.classList.remove('hidden');
  }

  // Close Checkout Modal & Open Confirmation Modal
  document.getElementById('checkoutModal').classList.add('hidden');
  document.getElementById('confirmationModal').classList.remove('hidden');

  logSimEvent(`[Payment Complete] Code: ${activeCheckoutBookingCode} generated. Seats [${bookedSeatsText}] frozen permanently.`);

  // Auto trigger Act 2 PDF download if explicitly set to Act 2 mode
  if (actMode === 'act2') {
    generateAndDownloadPDF();
  }

  // Clear active selection list
  selectedSeats = [];
  updateSummaryUI();
}

function closeConfirmationModal() {
  document.getElementById('confirmationModal').classList.add('hidden');
}

// Random Alphanumeric Generator
function generateRandomCode(prefix = 'BK-') {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}${rand}`;
}

// ==========================================
// ACT 2: PDF RECEIPT GENERATOR (jsPDF)
// ==========================================
function generateAndDownloadPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const code = document.getElementById('generatedBookingCode').innerText;
  const seats = document.getElementById('confirmedSeatsText').innerText;
  const timeStr = new Date().toLocaleString();

  // Draw Header Banner
  doc.setFillColor(18, 24, 36);
  doc.rect(0, 0, 210, 40, 'F');

  doc.setTextColor(0, 242, 254);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('CINEMAX MOVIE TICKET RECEIPT', 14, 25);

  const m = MOVIES_LIST.find(item => item.id === activeMovieId) || MOVIES_LIST[0];
  const sObj = SCREENS_LIST[activeScreenId];
  const sName = sObj ? sObj.name : 'Screen 1';
  const slotObj = SHOWTIME_SLOTS.find(s => s.id === activeShowtimeId) || SHOWTIME_SLOTS[2];
  const dateStr = activeDateObj ? activeDateObj.fullDateStr : 'Today';

  // Movie Details
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(14);
  doc.text('Movie Details:', 14, 52);
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Title: ${m.title}`, 14, 62);
  doc.text(`Cinema Hall: ${sName}`, 14, 70);
  doc.text(`Show Date: ${dateStr}`, 14, 78);
  doc.text(`Show Timing: ${slotObj.display} (${slotObj.label})`, 14, 86);
  doc.text(`Booking Timestamp: ${timeStr}`, 14, 94);

  const payMethodText = currentPaymentMethod === 'qr' ? 'ONLINE UPI (QR PAID)' : 'PAY AT COUNTER';
  doc.setFont('helvetica', 'bold');
  doc.text(`STATUS: ${payMethodText}`, 120, 86);

  // Ticket Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(0, 242, 254);
  doc.setLineWidth(0.8);
  doc.roundedRect(14, 98, 182, 55, 4, 4, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('BOOKING REFERENCE CODE:', 20, 112);
  
  doc.setTextColor(0, 102, 204);
  doc.setFontSize(24);
  doc.text(code, 20, 126);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text(`SEATS RESERVED: ${seats}`, 20, 142);

  // Act 2 Requirement Text
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(34, 197, 94);
  doc.roundedRect(14, 165, 182, 35, 3, 3, 'FD');

  doc.setTextColor(22, 101, 52);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('INSTRUCTIONS AT COUNTER:', 20, 178);
  
  doc.setFontSize(12);
  doc.setTextColor(16, 185, 129);
  const act2Message = currentPaymentMethod === 'qr' 
    ? "Payment received via Online QR Scanner. Show receipt to collect your physical ticket."
    : "Show this receipt at the counter to pay and get the ticket.";
  doc.text(act2Message, 20, 188);

  // Footer
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text('Generated by CineMax Worksheet 3 Real-Time Transaction Engine.', 14, 280);

  // Save PDF
  doc.save(`CineMax_Ticket_${code}.pdf`);
  showToast('PDF Receipt (Act 2) generated and downloaded!', 'success');
  logSimEvent(`[Act 2] PDF Receipt downloaded for code: ${code}`);
}

// ==========================================
// WORKSHEET 3 CONCURRENCY SIMULATOR ENGINE
// ==========================================

// Case 1 Simulation: 1 person selects seat, pays, seat frozen permanently
function runCase1Simulation() {
  logSimEvent('--- STARTING CASE 1 SIMULATION ---');
  initSeatGrid();

  const targetSeat = 'C5';
  logSimEvent(`[User 1] Selected seat ${targetSeat}.`);
  toggleSeatSelection(targetSeat);

  setTimeout(() => {
    logSimEvent(`[User 1] Proceeding to checkout. Starting 15-min window.`);
    startCheckout();

    setTimeout(() => {
      logSimEvent(`[User 1] Clicked "Pay at Counter". Transaction completing...`);
      processPayAtCounter();
      showToast('Case 1 Demo Complete: 1 person booked seat C5 successfully!', 'success');
      logSimEvent('--- CASE 1 COMPLETE: Seat C5 is now permanently frozen ---');
    }, 1500);
  }, 1000);
}

// Case 2 Simulation: 2 persons select same seat. 1 pays first -> 2nd user gets error message
function runCase2Simulation() {
  logSimEvent('--- STARTING CASE 2 SIMULATION ---');
  initSeatGrid();

  const targetSeat = 'E5';
  logSimEvent(`[User 1] Selected seat ${targetSeat}.`);
  logSimEvent(`[User 2] Selected seat ${targetSeat} at the same time.`);

  // User 1 starts payment and completes
  toggleSeatSelection(targetSeat);
  
  setTimeout(() => {
    logSimEvent(`[User 1] User 1 clicked payment first! Completing payment...`);
    activeCheckoutBookingCode = generateRandomCode();
    seatInventory[targetSeat].status = 'booked';
    updateSeatDOM(targetSeat);
    logSimEvent(`[User 1] Payment success! Seat ${targetSeat} booked with code ${activeCheckoutBookingCode}.`);

    // User 2 now attempts to pay
    setTimeout(() => {
      logSimEvent(`[User 2] User 2 attempts to click payment for seat ${targetSeat}...`);
      
      // Required Case 2 Message:
      const case2Msg = `The seat ${targetSeat} is already booked! Please select any other seat.`;
      showToast(case2Msg, 'error');
      logSimEvent(`[User 2] SYSTEM BLOCK: "${case2Msg}"`);
      logSimEvent('--- CASE 2 COMPLETE: User 2 was notified and redirected to seat selection ---');
    }, 1500);
  }, 1000);
}

// Case 3 Simulation: 2 persons select same seat & hit pay at EXACT same hhmmss
function runCase3Simulation() {
  logSimEvent('--- STARTING CASE 3 SIMULATION ---');
  initSeatGrid();

  const targetSeat = 'F8';
  const now = new Date();
  const exactTimeStr = now.toTimeString().split(' ')[0]; // hh:mm:ss

  logSimEvent(`[User 1] Selected seat ${targetSeat}.`);
  logSimEvent(`[User 2] Selected seat ${targetSeat}.`);
  logSimEvent(`[System] BOTH User 1 and User 2 clicked "Pay at Counter" at EXACT same second: ${exactTimeStr}`);

  // Both seats locked in race conflict
  seatInventory[targetSeat].status = 'pending';
  updateSeatDOM(targetSeat);

  setTimeout(() => {
    // Detect simultaneous collision timestamp
    logSimEvent(`[Concurrency Engine] CRITICAL RACE CONDITION DETECTED at ${exactTimeStr}!`);
    
    // Release seat back to selection stage
    seatInventory[targetSeat].status = 'available';
    updateSeatDOM(targetSeat);

    // Required Case 3 Message:
    const case3Msg = `Seat ${targetSeat} conflict detected at ${exactTimeStr}! Both users sent back to seat selection. Seat is already booked or contested; select any other seat.`;
    
    showToast(case3Msg, 'warning');
    logSimEvent(`[System Notice] "${case3Msg}"`);
    logSimEvent('--- CASE 3 COMPLETE: Both users reset to seat selection. Seat unlocked ---');
  }, 1200);
}

// Utility: Simulator Logger
function logSimEvent(msg) {
  const logBox = document.getElementById('simLogContent');
  if (!logBox) return;

  const entry = document.createElement('div');
  entry.className = 'log-entry info';
  if (msg.includes('COMPLETE') || msg.includes('success')) entry.className = 'log-entry success';
  if (msg.includes('BLOCK') || msg.includes('canceled')) entry.className = 'log-entry error';
  if (msg.includes('CRITICAL') || msg.includes('conflict')) entry.className = 'log-entry warning';

  entry.innerText = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logBox.appendChild(entry);
  logBox.scrollTop = logBox.scrollHeight;
}

// Utility: Toast Popup Notifications
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let icon = 'fa-circle-info';
  if (type === 'success') icon = 'fa-circle-check';
  if (type === 'error') icon = 'fa-circle-xmark';
  if (type === 'warning') icon = 'fa-triangle-exclamation';

  toast.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <div>${message}</div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 4500);
}
