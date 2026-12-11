// when we edit a stay this has its id, when we add a new one it is null
let editingId = null;

// my stays are saved here so the Edit button can fill the form
let myStays = [];

async function getMyStays() {
    const box = document.getElementById('myStays');

    try {
        const response = await fetch(`${API}/stays/my-stays`, {
            method: 'GET',
            credentials: 'include'
        });

        // not logged in, or not a host
        if (response.status === 401 || response.status === 403) {
            window.location.href = 'login.html';
            return;
        }

        const data = await response.json();
        myStays = data.data;

        if (myStays.length === 0) {
            box.innerHTML = '<p class="placeholder">You have no stays yet. Add one with the form.</p>';
            return;
        }

        box.innerHTML = '';
        myStays.forEach(stay => {
            box.innerHTML += `
                <div class="review">
                    <a href="stay.html?id=${Number(stay.ID)}">${esc(stay.TITLE)}</a>
                    <p>${esc(stay.CITY)} - ${Number(stay.PRICE_PER_NIGHT).toFixed(0)} EGP / night</p>
                    <p><strong>Status:</strong> ${esc(stay.STATUS)}</p>
                    <button onclick="startEdit(${Number(stay.ID)})">Edit</button>
                    <button onclick="deleteStay(${Number(stay.ID)})">Delete</button>
                </div>
            `;
        });
    } catch (error) {
        box.innerHTML = '<p class="error">Cannot connect to server. Is the backend running?</p>';
    }
}

async function getHostBookings() {
    const box = document.getElementById('hostBookings');

    const response = await fetch(`${API}/bookings/host`, { credentials: 'include' });
    if (!response.ok) return;

    const data = await response.json();

    if (data.data.length === 0) {
        box.innerHTML = '<p class="placeholder">No bookings yet.</p>';
        return;
    }

    let rows = '';
    data.data.forEach(booking => {
        rows += `
            <tr>
                <td>${esc(booking.TITLE)}</td>
                <td>${esc(booking.GUEST_NAME)}</td>
                <td>${esc(booking.CHECK_IN)}</td>
                <td>${esc(booking.CHECK_OUT)}</td>
                <td>${esc(booking.GUESTS)}</td>
                <td>${Number(booking.TOTAL_PRICE).toFixed(0)} EGP</td>
            </tr>
        `;
    });

    box.innerHTML = `
        <table>
            <tr><th>Stay</th><th>Guest</th><th>Check-in</th><th>Check-out</th><th>Guests</th><th>Total</th></tr>
            ${rows}
        </table>
    `;
}

// put a stay in the form so the host can edit it
function startEdit(id) {
    const stay = myStays.find(s => s.ID === id);
    editingId = id;

    document.getElementById('title').value = stay.TITLE;
    document.getElementById('city').value = stay.CITY;
    document.getElementById('description').value = stay.DESCRIPTION;
    document.getElementById('price').value = Number(stay.PRICE_PER_NIGHT);
    document.getElementById('maxGuests').value = stay.MAX_GUESTS;
    document.getElementById('image').value = stay.IMAGE;

    document.getElementById('formTitle').innerText = 'Edit: ' + stay.TITLE;
    document.getElementById('cancelEdit').style.display = 'inline-block';
    window.scrollTo(0, 0);
}

function clearForm() {
    document.getElementById('stayForm').reset();
    editingId = null;
    document.getElementById('formTitle').innerText = 'Add a new stay';
    document.getElementById('cancelEdit').style.display = 'none';
}

document.getElementById('cancelEdit').addEventListener('click', clearForm);

async function deleteStay(id) {
    if (!confirm('Delete this stay? Its bookings and reviews will be deleted too.')) return;

    const response = await fetch(`${API}/stays/${id}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    const data = await response.json();

    document.getElementById('stayMsg').innerText = data.message;
    getMyStays();
    getHostBookings();
}

document.getElementById('stayForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const stayErr = document.getElementById('stayErr');
    const stayMsg = document.getElementById('stayMsg');
    stayMsg.innerText = '';

    const stay = {
        title: document.getElementById('title').value.trim(),
        city: document.getElementById('city').value.trim(),
        description: document.getElementById('description').value.trim(),
        price: document.getElementById('price').value,
        maxGuests: document.getElementById('maxGuests').value,
        image: document.getElementById('image').value.trim()
    };

    // add a new stay (POST) or edit one (PUT)
    let url = `${API}/stays`;
    let method = 'POST';
    if (editingId) {
        url = `${API}/stays/${editingId}`;
        method = 'PUT';
    }

    try {
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(stay)
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            stayErr.innerText = '';
            stayMsg.innerText = data.message;
            clearForm();
            getMyStays();
        } else {
            stayErr.innerText = data.message || 'Saving failed';
        }
    } catch (err) {
        stayErr.innerText = 'Could not connect to server. Is the backend running?';
    }
});

getMyStays();
getHostBookings();
