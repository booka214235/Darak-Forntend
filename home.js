const welcomeText = document.getElementById("welcomeText");
const roleText = document.getElementById("roleText");
const logoutBtn = document.getElementById("logoutBtn");
const updateForm = document.getElementById("updateForm");

async function loadUser() {
  try {
    const res = await fetch(`${API}/auth/me`, {
      method: "GET",
      credentials: "include" // send cookie
    });

    if (res.status === 401) {
      window.location.href = "login.html"; // not logged in
      return;
    }

    const data = await res.json();
    welcomeText.textContent = "Welcome " + data.user.USERNAME;
    roleText.textContent = data.user.EMAIL + " (" + data.user.ROLE + ")";
    document.getElementById("newName").value = data.user.USERNAME;

    // show the right buttons for the role
    if (data.user.ROLE === "guest") {
      document.getElementById("tripsBtn").style.display = "inline-block";
    }
    if (data.user.ROLE === "host") {
      document.getElementById("hostBtn").style.display = "inline-block";
    }
    if (data.user.ROLE === "admin") {
      document.getElementById("adminBtn").style.display = "inline-block";
    }
    logoutBtn.style.display = "inline-block";
    updateForm.style.display = "block";
  } catch (err) {
    welcomeText.textContent = "Cannot connect to server";
  }
}

logoutBtn.addEventListener("click", async () => {
  await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" });
  window.location.href = "login.html";
});

// update my name or password
updateForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("newName").value.trim();
  const currentPassword = document.getElementById("currentPassword").value; // never trim passwords
  const newPassword = document.getElementById("newPassword").value;
  const updateErr = document.getElementById("updateErr");

  try {
    const res = await fetch(`${API}/users/me`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, currentPassword, newPassword })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      updateErr.innerText = "";
      document.getElementById("currentPassword").value = "";
      document.getElementById("newPassword").value = "";
      alert(data.message);
      loadUser();
    } else {
      updateErr.innerText = data.message || "Update failed";
    }
  } catch (err) {
    console.error(err);
    updateErr.innerText = "Could not connect to server. Is the backend running?";
  }
});

loadUser();
