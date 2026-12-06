

const editButton = document.getElementById("editButton");
const saveMessage = document.getElementById("saveMessage");

const editableFields = [
    "candidateQuote",
    "candidateIntro",
    "background",
    "education",
    "workExperience"
];

const PROFILE_STORAGE_KEY = "lakshmiCandidateProfile";

// Read candidate information from the saved election campaign,
// if this page was opened by clicking a candidate card.
function loadCandidateFromCampaign() {
    const params = new URLSearchParams(window.location.search);
    const candidateId = params.get("candidate");

    if (!candidateId) return;

    try {
        const campaign = JSON.parse(
            localStorage.getItem("electionCampaignData")
        );

        const candidate = campaign?.candidates?.find(
            item => String(item.id) === candidateId
        );

        if (candidate) {
            if (candidate.name) {
                document.getElementById("candidateName").textContent =
                    candidate.name;
            }

            if (candidate.age) {
                document.getElementById("candidateAge").textContent =
                    candidate.age + " Years";
            }

            if (candidate.party) {
                document.getElementById("candidateParty").textContent =
                    candidate.party;
            }

            if (candidate.photo) {
                document.querySelector(".candidate-photo").src =
                    candidate.photo;
            }
        }
    } catch (error) {
        console.error("Unable to load campaign candidate:", error);
    }
}

// Load saved editable profile sections.
function loadProfile() {
    try {
        const savedProfile = JSON.parse(
            localStorage.getItem(PROFILE_STORAGE_KEY)
        );

        if (!savedProfile) return;

        editableFields.forEach(id => {
            const element = document.getElementById(id);

            if (element && savedProfile[id] !== undefined) {
                element.innerHTML = savedProfile[id];
            }
        });
    } catch (error) {
        console.error("Unable to load profile:", error);
    }
}

// Toggle edit mode.
editButton.addEventListener("click", () => {
    const isEditing = editButton.dataset.editing === "true";

    if (!isEditing) {
        editableFields.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.contentEditable = "true";
        });

        editButton.textContent = "✓ Save Profile";
        editButton.dataset.editing = "true";
        saveMessage.textContent = "Edit the highlighted profile sections.";
    } else {
        saveProfile();
    }
});

// Save edited profile details.
function saveProfile() {
    const profile = {};

    editableFields.forEach(id => {
        const element = document.getElementById(id);

        if (element) {
            profile[id] = element.innerHTML;
            element.contentEditable = "false";
        }
    });

    try {
        localStorage.setItem(
            PROFILE_STORAGE_KEY,
            JSON.stringify(profile)
        );

        editButton.textContent = "✎ Edit Profile";
        editButton.dataset.editing = "false";
        saveMessage.textContent = "✓ Profile changes saved successfully!";
    } catch (error) {
        saveMessage.textContent =
            "Unable to save changes. Please try shorter text.";
    }
}

loadCandidateFromCampaign();
loadProfile();