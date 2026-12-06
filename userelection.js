

const STORAGE_KEY = "electionCampaignData";

const candidateLayout = document.getElementById("candidateLayout");
const campaignTitle = document.getElementById("campaignTitle");
const campaignDate = document.getElementById("campaignDate");
const emptyMessage = document.getElementById("emptyMessage");

// Default information shown until the admin saves campaign details.
const defaultCandidates = [
    {
        id: "candidate-lakshmi",
        name: "Lakshmi Prasanna Kumari",
        age: "32",
        party: "Gram Ekta Dal",
        photo: ""
    },
    {
        id: "candidate-chaitanya",
        name: "Chaitanya Kumar Reddy",
        age: "35",
        party: "Pragathi Praksha",
        photo: ""
    },
    {
        id: "candidate-venkata",
        name: "Venkata Satyanarayana Rao",
        age: "37",
        party: "Kisan Praja Vikas Party",
        photo: ""
    }
];

// Create a candidate card.
function createCandidateCard(candidate, index) {
    const card = document.createElement("article");
    card.className = "candidate-card";

    const number = document.createElement("span");
    number.className = "candidate-number";
    number.textContent = `CANDIDATE ${index + 1}`;

    // Fixed photograph area - no upload control.
    const photoSlot = document.createElement("div");
    photoSlot.className = "photo-slot";

    if (candidate.photo) {
        const image = document.createElement("img");
        image.src = candidate.photo;
        image.alt = candidate.name || "Candidate photograph";
        photoSlot.appendChild(image);
    } else {
        const placeholder = document.createElement("span");
        placeholder.className = "photo-placeholder";
        placeholder.textContent = "👤";
        photoSlot.appendChild(placeholder);
    }

    const name = document.createElement("h3");
    name.textContent = candidate.name || "Candidate Name";

    const info = document.createElement("div");
    info.className = "candidate-info";

    addInfoRow(info, "AGE", candidate.age ? `${candidate.age} Years` : "Not provided");
    addInfoRow(info, "PARTY NAME", candidate.party || "Not provided");

    const hint = document.createElement("p");
    hint.className = "profile-hint";
    hint.textContent = "View Candidate Profile →";

    card.append(number, photoSlot, name, info, hint);

    // Open the candidate's profile page.
    card.addEventListener("click", function () {
        const id = encodeURIComponent(candidate.id || "");
        window.location.href =
            `candidate-details.html?candidate=${id}`;
    });

    candidateLayout.appendChild(card);
}

// Create a detail row.
function addInfoRow(container, label, value) {
    const row = document.createElement("div");
    row.className = "info-row";

    const labelElement = document.createElement("span");
    labelElement.className = "info-label";
    labelElement.textContent = label;

    const valueElement = document.createElement("span");
    valueElement.className = "info-value";
    valueElement.textContent = value;

    row.append(labelElement, valueElement);
    container.appendChild(row);
}

// Load campaign information saved by the admin.
function loadCampaign() {
    let campaignData = null;

    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData) {
            campaignData = JSON.parse(savedData);
        }
    } catch (error) {
        console.error("Unable to read campaign information:", error);
    }

    // Use saved admin information when available.
    const title = campaignData?.title?.trim();
    campaignTitle.textContent = title || "Sarpanch Elections";

    if (campaignData?.date) {
        const date = new Date(campaignData.date + "T00:00:00");

        campaignDate.textContent = "Election Date: " +
            date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric"
            });
    } else {
        campaignDate.textContent = "";
    }

    let candidates = defaultCandidates;

    if (
        campaignData &&
        Array.isArray(campaignData.candidates)
    ) {
        candidates = campaignData.candidates;
    }

    candidateLayout.innerHTML = "";

    if (candidates.length === 0) {
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    candidates.forEach((candidate, index) => {
        createCandidateCard(candidate, index);
    });
}

// Start the page.
loadCampaign();