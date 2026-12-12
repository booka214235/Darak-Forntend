async function getPendingStays() {
    const box = document.getElementById('pendingStays');

    try {
        const response = await fetch(`${API}/stays/pending`, {
            method: 'GET',
            credentials: 'include'
        });

        // not logged in, or not the admin
        if (response.status === 401 || response.status === 403) {
            window.location.href = 'login.html';
            return;
        }

        const data = await response.json();

        if (data.data.length === 0) {
            box.innerHTML = '<p class="placeholder">No stays are waiting for approval.</p>';
            return;
        }

        box.innerHTML = '';
        data.data.forEach(stay => {
            box.innerHTML += `
                <div class="review">
                    <strong>${esc(stay.TITLE)}</strong>
                    <p>${esc(stay.CITY)} - ${Number(stay.PRICE_PER_NIGHT).toFixed(0)} EGP / night - up to ${esc(stay.MAX_GUESTS)} guests</p>
                    <p>Host: ${esc(stay.HOST_NAME)}</p>
                    <button onclick="setStatus(${Number(stay.ID)}, 'approved')">Approve</button>
                    <button onclick="setStatus(${Number(stay.ID)}, 'rejected')">Reject</button>
                    <button onclick="deleteStay(${Number(stay.ID)})">Delete</button>
                </div>
            `;
        });
    } catch (error) {
        box.innerHTML = '<p class="error">Cannot connect to server. Is the backend running?</p>';
    }
}

// approve or reject a stay
async function setStatus(id, status) {
    const response = await fetch(`${API}/stays/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: status })
    });
    const data = await response.json();

    document.getElementById('adminMsg').innerText = data.message;
    getPendingStays();
}

async function deleteStay(id) {
    if (!confirm('Delete this stay?')) return;

    const response = await fetch(`${API}/stays/${id}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    const data = await response.json();

    document.getElementById('adminMsg').innerText = data.message;
    getPendingStays();
}

getPendingStays();
