async function getStays() {
    const result = document.getElementById('result');
    result.innerHTML = '<p class="placeholder">Loading stays...</p>';

    try {
        const response = await fetch(`${API}/stays`, {
            method: 'GET',
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch stays');
        }

        if (!data.data || data.data.length === 0) {
            result.innerHTML = '<p class="placeholder">No stays found.</p>';
            return;
        }

        result.innerHTML = '';

        data.data.forEach(stay => {
            const card = document.createElement('div');
            card.className = 'stay-card';
            card.innerHTML = `
                <img src="${esc(stay.IMAGE || 'images/default.svg')}" alt="${esc(stay.TITLE)}">
                <h3>${esc(stay.TITLE)}</h3>
                <p><strong>City:</strong> ${esc(stay.CITY)}</p>
                <p><strong>Max guests:</strong> ${esc(stay.MAX_GUESTS)}</p>
                <p class="price">${Number(stay.PRICE_PER_NIGHT).toFixed(0)} EGP / night</p>
                <a href="stay.html?id=${Number(stay.ID)}">View details</a>
            `;
            result.appendChild(card);
        });

    } catch (error) {
        const msg = error instanceof TypeError
            ? 'Cannot connect to server. Is the backend running?'
            : error.message;
        result.innerHTML = `<p class="error">${esc(msg)}</p>`;
        console.error('Error fetching stays:', error);
    }
}

// show the last stay the user opened (saved in a cookie by the server)
async function getLastViewed() {
    try {
        const response = await fetch(`${API}/stays/last-viewed`, { credentials: 'include' });

        if (!response.ok) {
            return; // no last viewed stay
        }

        const data = await response.json();
        const stay = data.data;

        document.getElementById('lastViewedCard').innerHTML = `
            <div class="stay-card">
                <h3>${esc(stay.TITLE)}</h3>
                <p><strong>City:</strong> ${esc(stay.CITY)}</p>
                <p class="price">${Number(stay.PRICE_PER_NIGHT).toFixed(0)} EGP / night</p>
                <a href="stay.html?id=${Number(stay.ID)}">View again</a>
            </div>
        `;
        document.getElementById('lastViewed').style.display = 'block';
    } catch (error) {
        console.error(error);
    }
}

// when the page opens
async function startPage() {
    getStays();
    getLastViewed();
}

startPage();
