
const candidateLayout = document.getElementById("candidateLayout");
const addCandidateButton = document.getElementById("addCandidate");
const saveButton = document.getElementById("saveCampaign");
const saveMessage = document.getElementById("saveMessage");

const STORAGE_KEY = "electionCampaignData";

let candidateCounter = 0;

// Create a candidate card
function createCandidate(data = {}) {
  candidateCounter++;

  const candidateId =
    data.id || `candidate-${Date.now()}-${candidateCounter}`;

  const card = document.createElement("article");
  card.className = "candidate-card";
  card.dataset.candidateId = candidateId;

  card.innerHTML = `
    <p class="candidate-number"></p>

    <div class="photo-wrapper">
      <label class="photo-circle" for="photo-${candidateCounter}">
        <span class="photo-placeholder">+</span>
        <img alt="Candidate photograph">
      </label>

      <input
        type="file"
        id="photo-${candidateCounter}"
        class="photo-input"
        accept="image/*"
      >

      <span class="upload-hint">Upload Photo</span>
    </div>

    <div class="details">
      <label>
        Name:
        <input
          type="text"
          class="candidate-name"
          placeholder="Enter candidate name"
        >
      </label>

      <label>
        Age:
        <input
          type="number"
          class="candidate-age"
          placeholder="Enter age"
          min="1"
          max="120"
        >
      </label>

      <label>
        Party Name:
        <input
          type="text"
          class="candidate-party"
          placeholder="Enter party name"
        >
      </label>
    </div>

    <button type="button" class="remove-button">
      Remove Candidate
    </button>
  `;

  // Restore saved details
  card.querySelector(".candidate-name").value = data.name || "";
  card.querySelector(".candidate-age").value = data.age || "";
  card.querySelector(".candidate-party").value = data.party || "";

  // Restore saved photograph
  if (data.photo) {
    showPhoto(card, data.photo);
  }

  // Upload photograph
  const photoInput = card.querySelector(".photo-input");

  photoInput.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      this.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
      showPhoto(card, event.target.result);
    };

    reader.onerror = function () {
      alert("Unable to read this image. Please try another file.");
    };

    reader.readAsDataURL(file);
  });

  // Remove candidate
  card.querySelector(".remove-button").addEventListener(
    "click",
    function (event) {
      event.stopPropagation();

      if (confirm("Are you sure you want to remove this candidate?")) {
        card.remove();
        updateCandidateNumbers();
      }
    }
  );

  // Open the future candidate profile page
  card.addEventListener("click", function (event) {
    if (
      event.target.closest("input") ||
      event.target.closest("label") ||
      event.target.closest("button")
    ) {
      return;
    }

    const id = encodeURIComponent(candidateId);

    window.location.href =
      `candidate-details.html?candidate=${id}`;
  });

  // Keep Add Candidate at the end
  candidateLayout.insertBefore(card, addCandidateButton);

  updateCandidateNumbers();
}

// Display candidate photograph
function showPhoto(card, imageData) {
  const image = card.querySelector(".photo-circle img");
  const placeholder = card.querySelector(".photo-placeholder");

  image.src = imageData;
  image.style.display = "block";
  placeholder.style.display = "none";
}

// Update candidate numbering
function updateCandidateNumbers() {
  const cards = candidateLayout.querySelectorAll(".candidate-card");

  cards.forEach((card, index) => {
    card.querySelector(".candidate-number").textContent =
      `CANDIDATE ${index + 1}`;
  });
}

// Add another candidate
addCandidateButton.addEventListener("click", function () {
  createCandidate();

  saveMessage.textContent = "";
});

// Get all candidate details
function getCampaignCandidates() {
  const cards = candidateLayout.querySelectorAll(".candidate-card");
  const candidates = [];

  cards.forEach(card => {
    const name = card.querySelector(".candidate-name").value.trim();
    const age = card.querySelector(".candidate-age").value.trim();
    const party = card.querySelector(".candidate-party").value.trim();

    const image = card.querySelector(".photo-circle img");

    const photo =
      image.style.display === "block" ? image.src : "";

    candidates.push({
      id: card.dataset.candidateId,
      name,
      age,
      party,
      photo
    });
  });

  return candidates;
}

// Save campaign with validation
saveButton.addEventListener("click", function () {
  saveMessage.textContent = "";

  const allCandidates = getCampaignCandidates();

  const completedCandidates = [];
  const incompleteCandidates = [];

  allCandidates.forEach(candidate => {
    const hasName = candidate.name !== "";
    const hasAge = candidate.age !== "";
    const hasParty = candidate.party !== "";
    const hasPhoto = candidate.photo !== "";

    const completelyEmpty =
      !hasName && !hasAge && !hasParty && !hasPhoto;

    const allDetailsFilled =
      hasName && hasAge && hasParty;

    // Ignore a completely empty card
    if (completelyEmpty) {
      return;
    }

    // Save only candidates with all three details
    if (allDetailsFilled) {
      completedCandidates.push(candidate);
    } else {
      // A partially filled card must be completed or removed
      incompleteCandidates.push(candidate);
    }
  });

  // Block saving if a candidate card is incomplete
  if (incompleteCandidates.length > 0) {
    saveMessage.textContent =
      "Please complete or remove every partially filled candidate card.";

    saveMessage.style.color = "#c14e4e";
    return;
  }

  // Require at least one completed candidate
  if (completedCandidates.length === 0) {
    saveMessage.textContent =
      "Please enter at least one complete candidate before saving.";

    saveMessage.style.color = "#c14e4e";
    return;
  }

  // Prepare campaign data
  const campaignData = {
    title: document.getElementById("campaignTitle").value.trim(),
    date: document.getElementById("campaignDate").value,
    candidates: completedCandidates
  };

  try {
    // Save completed candidates only
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(campaignData)
    );

    // Remove empty cards from the webpage
    const completedIds = new Set(
      completedCandidates.map(candidate => candidate.id)
    );

    const cards = candidateLayout.querySelectorAll(".candidate-card");

    cards.forEach(card => {
      if (!completedIds.has(card.dataset.candidateId)) {
        card.remove();
      }
    });

    updateCandidateNumbers();

    saveMessage.textContent =
      `Campaign saved successfully! ${completedCandidates.length} candidate(s) saved.`;

    saveMessage.style.color = "#287c57";

  } catch (error) {
    console.error("Campaign saving failed:", error);

    saveMessage.textContent =
      "Unable to save. Try using smaller candidate photographs.";

    saveMessage.style.color = "#c14e4e";
  }
});

// Load previously saved campaign
function loadCampaign() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (!savedData) {
    // New campaign: show three candidate cards
    createCandidate();
    createCandidate();
    createCandidate();
    return;
  }

  try {
    const campaignData = JSON.parse(savedData);

    document.getElementById("campaignTitle").value =
      campaignData.title || "";

    document.getElementById("campaignDate").value =
      campaignData.date || "";

    if (
      Array.isArray(campaignData.candidates) &&
      campaignData.candidates.length > 0
    ) {
      // Restore only previously saved candidates
      campaignData.candidates.forEach(candidate => {
        createCandidate(candidate);
      });
    } else {
      createCandidate();
      createCandidate();
      createCandidate();
    }

  } catch (error) {
    console.error("Unable to load campaign:", error);

    createCandidate();
    createCandidate();
    createCandidate();
  }
}

// Start webpage
loadCampaign();