async function getTrips() {
    const result = document.getElementById('result');

    try {
        const response = await fetch(`${API}/bookings/my`, {
            method: 'GET',
            credentials: 'include'
        });

        // Not logged in -> send the user to login
        if (response.status === 401) {
            window.location.href = 'login.html';
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch trips');
        }

        if (!data.data || data.data.length === 0) {
            result.innerHTML = '<p class="placeholder">You have no trips yet. <a href="index.html">Find a stay</a></p>';
            return;
        }

        let rows = '';
        data.data.forEach(booking => {
            rows += `
                <tr>
                    <td><a href="stay.html?id=${Number(booking.STAY_ID)}">${esc(booking.TITLE)}</a></td>
                    <td>${esc(booking.CITY)}</td>
                    <td>${esc(booking.CHECK_IN)}</td>
                    <td>${esc(booking.CHECK_OUT)}</td>
                    <td>${esc(booking.GUESTS)}</td>
                    <td>${Number(booking.TOTAL_PRICE).toFixed(0)} EGP</td>
                    <td><button onclick="cancelTrip(${Number(booking.ID)})">Cancel</button></td>
                </tr>
            `;
        });

        result.innerHTML = `
            <table>
                <tr><th>Stay</th><th>City</th><th>Check-in</th><th>Check-out</th><th>Guests</th><th>Total</th><th></th></tr>
                ${rows}
            </table>
        `;

    } catch (error) {
        const msg = error instanceof TypeError
            ? 'Cannot connect to server. Is the backend running?'
            : error.message;
        result.innerHTML = `<p class="error">${esc(msg)}</p>`;
    }
}

async function cancelTrip(id) {
    if (!confirm('Do you want to cancel this booking?')) return;

    const response = await fetch(`${API}/bookings/${id}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    const data = await response.json();

    document.getElementById('tripsMsg').innerText = data.message;
    getTrips();
}

getTrips();
