

saveButton.addEventListener("click", function () {
  const campaignData = getCampaignData();

  // Validate campaign title
  if (!campaignData.title) {
    alert("Please enter the Election Campaign Title.");
    document.getElementById("campaignTitle").focus();
    return;
  }

  // Validate election date
  if (!campaignData.date) {
    alert("Please select the Election Date.");
    document.getElementById("campaignDate").focus();
    return;
  }

  // Get the total number of displayed candidate cards
  const totalCandidates = candidateLayout.querySelectorAll(
    ".candidate-card"
  ).length;

  // Check that at least one candidate exists
  if (totalCandidates === 0) {
    alert("Please add at least one candidate.");
    return;
  }

  // Count and validate every displayed candidate
  let completedCandidates = 0;

  for (let i = 0; i < campaignData.candidates.length; i++) {
    const candidate = campaignData.candidates[i];

    if (
      candidate.name &&
      candidate.age &&
      Number(candidate.age) >= 18 &&
      Number(candidate.age) <= 120 &&
      candidate.party &&
      candidate.photo
    ) {
      completedCandidates++;
    } else {
      alert(
        `Candidate ${i + 1} is incomplete. Please fill in the Name, Age, Party Name and upload a photograph.`
      );
      return;
    }
  }

  // Compare displayed and completed candidate cards
  if (completedCandidates !== totalCandidates) {
    alert("Please complete all candidate cards before saving.");
    return;
  }

  // Save campaign only when every card is complete
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(campaignData)
    );

    saveMessage.textContent = "Campaign saved successfully!";
    saveMessage.style.color = "#287c57";

  } catch (error) {
    saveMessage.textContent =
      "Unable to save. Please try smaller photographs.";

    saveMessage.style.color = "#c14e4e";
  }

function loadCampaign() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (!savedData) {
    // Display four candidate cards by default
    createCandidate();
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

    if (Array.isArray(campaignData.candidates)) {
      campaignData.candidates.forEach(candidate => {
        createCandidate(candidate);
      });
    }
  } catch (error) {
    console.error("Unable to load campaign:", error);

    createCandidate();
    createCandidate();
    createCandidate();
    createCandidate();
  }
}

loadCampaign();

});