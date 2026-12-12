// get the id from the link, example: stay.html?id=3
const stayId = new URLSearchParams(window.location.search).get('id');
let pricePerNight = 0;

// ===== stay details =====
async function getStay() {
    const details = document.getElementById('stayDetails');

    try {
        const response = await fetch(`${API}/stays/${stayId}`, {
            method: 'GET',
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch the stay');
        }

        const stay = data.data;
        pricePerNight = Number(stay.PRICE_PER_NIGHT);

        details.innerHTML = `
            <img class="stay-image" src="${esc(stay.IMAGE || 'images/default.svg')}" alt="${esc(stay.TITLE)}">
            <div class="box" style="margin-top:20px">
                <h2>${esc(stay.TITLE)}</h2>
                <p><strong>City:</strong> ${esc(stay.CITY)}</p>
                <p><strong>Host:</strong> ${esc(stay.HOST_NAME)}</p>
                <p><strong>Max guests:</strong> ${esc(stay.MAX_GUESTS)}</p>
                <p>${esc(stay.DESCRIPTION)}</p>
                <p class="price">${pricePerNight.toFixed(0)} EGP / night</p>
            </div>
        `;
    } catch (error) {
        const msg = error instanceof TypeError
            ? 'Cannot connect to server. Is the backend running?'
            : error.message;
        details.innerHTML = `<p class="error">${esc(msg)}</p>`;
    }
}

// ===== booking =====

// show nights and total price when the dates change
function showTotal() {
    const checkIn = document.getElementById('checkIn').value;
    const checkOut = document.getElementById('checkOut').value;
    const total = document.getElementById('totalPrice');

    if (!checkIn || !checkOut) {
        total.innerText = '';
        return;
    }

    const oneDay = 24 * 60 * 60 * 1000;
    const nights = (new Date(checkOut) - new Date(checkIn)) / oneDay;

    if (nights > 0) {
        total.innerText = nights + ' nights x ' + pricePerNight + ' = ' + (nights * pricePerNight) + ' EGP';
    } else {
        total.innerText = '';
    }
}

document.getElementById('checkIn').addEventListener('change', showTotal);
document.getElementById('checkOut').addEventListener('change', showTotal);

document.getElementById('bookingForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const checkIn = document.getElementById('checkIn').value;
    const checkOut = document.getElementById('checkOut').value;
    const guests = document.getElementById('bookingGuests').value;
    const bookingErr = document.getElementById('bookingErr');
    const bookingMsg = document.getElementById('bookingMsg');
    bookingMsg.innerText = '';

    if (!checkIn || !checkOut) {
        bookingErr.innerText = 'Please choose both dates';
        return;
    } else bookingErr.innerText = '';

    try {
        const res = await fetch(`${API}/bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ stayId, checkIn, checkOut, guests })
        });

        const data = await res.json().catch(() => ({}));

        if (res.status === 401) {
            window.location.href = 'login.html'; // not logged in
            return;
        }

        if (res.ok) {
            bookingMsg.innerText = 'Booking confirmed! Total: ' + data.data.totalPrice + ' EGP. See it in My Trips.';
        } else {
            bookingErr.innerText = data.message || 'Booking failed';
        }
    } catch (err) {
        bookingErr.innerText = 'Could not connect to server. Is the backend running?';
    }
});

// when the page opens
async function startPage() {
    // dates in the past can not be picked
    const today = new Date().toISOString().slice(0, 10);
    document.getElementById('checkIn').min = today;
    document.getElementById('checkOut').min = today;

    await getStay();
}

startPage();
