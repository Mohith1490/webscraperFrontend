document.addEventListener("DOMContentLoaded", () => {
  const tagsInput = document.getElementById("tagsInput");
  const tagsDisplay = document.getElementById("tagsDisplay");
  const scrapeBtn = document.getElementById("scrapeBtn");
  const platformOptions = document.querySelectorAll(".platform-option");
  const form = document.getElementById("scraperForm");
  const loading = document.getElementById("loading");
  const results = document.getElementById("results");
  const jsonOutput = document.getElementById("jsonOutput");
  const jsonResults = document.getElementById("jsonResults");
  const downloadBtn = document.getElementById("downloadBtn");

  let tags = [];
  let selectedPlatform = "web";

  // Helper to render tags
  function renderTags() {
    tagsDisplay.innerHTML = "";
    if (tags.length === 0) {
      tagsDisplay.innerHTML =
        '<span style="color: #999; font-style: italic;">Your tags will appear here...</span>';
      return;
    }

    tags.forEach((tag, index) => {
      const tagEl = document.createElement("div");
      tagEl.className = "tag";
      tagEl.innerHTML = `
        ${tag}
        <span class="remove" data-index="${index}">&times;</span>
      `;
      tagsDisplay.appendChild(tagEl);
    });
  }

  // Add tags on Enter or Comma
  tagsInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === "," || e.keyCode === 188) {
      e.preventDefault();
      const value = tagsInput.value.trim().replace(/,$/, "");
      if (value && !tags.includes(value)) {
        tags.push(value);
        renderTags();
        tagsInput.value = "";
        updateScrapeBtnState();
      }
    }
  });

  // Remove tag on click
  tagsDisplay.addEventListener("click", (e) => {
    if (e.target.classList.contains("remove")) {
      const index = parseInt(e.target.dataset.index, 10);
      tags.splice(index, 1);
      renderTags();
      updateScrapeBtnState();
    }
  });

  // Platform selection
  platformOptions.forEach((option) => {
    option.addEventListener("click", () => {
      platformOptions.forEach((opt) => opt.classList.remove("selected"));
      option.classList.add("selected");
      selectedPlatform = option.dataset.platform;
      updateScrapeBtnState();
    });
  });

  // Enable/disable scrape button
  function updateScrapeBtnState() {
    scrapeBtn.disabled = !(tags.length > 0 && selectedPlatform);
  }

  // Form submission
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    results.style.display = "block";
    loading.style.display = "block";
    jsonResults.style.display = "none";

    try {
      const response = await fetch("http://localhost:3000/api/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tags,
          platform: selectedPlatform,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Scraping failed.");
      }

      // Display scraped data
      loading.style.display = "none";
      jsonResults.style.display = "block";
      jsonOutput.textContent = JSON.stringify(data, null, 2);

      // Download button
      downloadBtn.onclick = () => {
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `scraped-${selectedPlatform}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      };
    } catch (error) {
      loading.style.display = "none";
      alert("Error: " + error.message);
    }
  });
});
