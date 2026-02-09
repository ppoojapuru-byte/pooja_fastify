document.getElementById('addressForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  const street = document.getElementById('street').value.trim();
  const city = document.getElementById('city').value.trim();
  const pincode = document.getElementById('pincode').value.trim();

  let msgBox = document.getElementById("msgBox");
  msgBox.innerHTML = "";

  if (!street || !city || !pincode) {
    return showMsg("All fields are required", "danger");
  }

  if (pincode.length !== 6) {
    return showMsg("Pincode must be 6 digits", "danger");
  }

  const formData = { street, city, pincode };

  try {
    let res = await fetch("/address/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });

    let data = await res.json();

    if (res.ok) {
      showMsg("Address created successfully!", "success");
      document.getElementById("addressForm").reset();
    } else {
      showMsg(data.message || "Failed to create address", "danger");
    }

  } catch (err) {
    showMsg("Server error: " + err.message, "danger");
  }
});

function showMsg(msg, type) {
  document.getElementById("msgBox").innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show">
      ${msg}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
}
