// Initialize global variables
let allItems = [];
let selectedGenres = new Set();
let selectedYear = "";
let selectedType = "all"; // all | movie | series | anime
const spinner = document.getElementById("loadingSpinner");
let currentPage = 1;
const itemsPerPage = 6; // Adjust based on your layout

// Load data from JSON files
Promise.all([
  fetch("assets/movies.json").then(handleResponse),
  fetch("assets/series.json").then(handleResponse),
  fetch("assets/anime.json").then(handleResponse),
])
  .then(([movies, series, anime]) => {
    spinner.style.display = "none";
    allItems = [
      ...movies.map((m) => ({ ...m, type: "movie" })),
      ...series.map((s) => ({ ...s, type: "series" })),
      ...anime.map((a) => ({ ...a, type: "anime" })),
    ];
    renderGenreAndYearFilters();
    filterAndRender();
    renderReviewSection();
    renderTrendingText();
  })
  .catch((err) => {
    spinner.innerHTML = `<p class="text-danger">Failed to load content 😢</p><pre class="text-white small">${err.message}</pre>`;
  });

// Helper function to handle fetch responses
function handleResponse(res) {
  if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
  return res.json();
}

// Render genre and year filters with rounded-pill buttons
function renderGenreAndYearFilters() {
  const genres = new Set();
  const years = new Set();

  allItems.forEach((item) => {
    if (item.genre) genres.add(item.genre.trim().toLowerCase());

    // Normalize year values while maintaining original structure
    if (item.year) {
      // Convert to string, trim whitespace, then back to number for consistent sorting
      const normalizedYear = parseInt(String(item.year).trim(), 10);
      if (!isNaN(normalizedYear)) {
        years.add(normalizedYear);
      }
    }
  });

  const genreBox = document.getElementById("genreCheckboxes");
  genreBox.innerHTML = "";
  [...genres].sort().forEach((genre) => {
    const btn = document.createElement("button");
    btn.className = "btn btn-outline-light rounded-pill btn-sm me-2 mb-2";
    btn.textContent = genre.charAt(0).toUpperCase() + genre.slice(1);
    btn.onclick = () => toggleGenre(genre, btn);
    btn.setAttribute("data-genre", genre);
    genreBox.appendChild(btn);
  });

  const yearSelect = document.getElementById("yearFilter");
  yearSelect.innerHTML = `<option value="">All Years</option>`;
  [...years]
    .sort((a, b) => b - a) // Still sorts numerically
    .forEach((year) => {
      yearSelect.innerHTML += `<option value="${year}">${year}</option>`;
    });

  const typeTabs = document.getElementById("typeTabs");
  if (typeTabs) {
    typeTabs.innerHTML = `
      <button class="btn btn-sm btn-outline-light rounded-pill active" data-type="all">🎯 All</button>
      <button class="btn btn-sm btn-outline-light rounded-pill" data-type="movie">🎬 Movies</button>
      <button class="btn btn-sm btn-outline-light rounded-pill" data-type="series">📺 Series</button>
      <button class="btn btn-sm btn-outline-light rounded-pill" data-type="anime">🎞️ Anime</button>
    `;

    typeTabs.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        typeTabs
          .querySelectorAll("button")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedType = btn.getAttribute("data-type");
        currentPage = 1;
        filterAndRender();
      });
    });
  }
}

// Toggle genre selection
function toggleGenre(genre, btn) {
  if (selectedGenres.has(genre)) {
    selectedGenres.delete(genre);
    btn.classList.remove("active");
  } else {
    selectedGenres.add(genre);
    btn.classList.add("active");
  }
  currentPage = 1; // Reset to first page when changing filters
  filterAndRender();
}

// Filter and render content based on selected filters with pagination
function filterAndRender() {
  selectedYear = document.getElementById("yearFilter")?.value;

  const filtered = allItems.filter((item) => {
    const itemGenre = item.genre?.trim().toLowerCase() || "";
    const genreMatch =
      selectedGenres.size === 0 || selectedGenres.has(itemGenre);
    const yearMatch = !selectedYear || item.year == selectedYear; // Changed === to == for loose comparison
    const typeMatch = selectedType === "all" || item.type === selectedType;
    return genreMatch && yearMatch && typeMatch;
  });

  renderContent(
    "movie-cards",
    filtered.filter((i) => i.type === "movie"),
    "btn-primary"
  );
  renderContent(
    "series-cards",
    filtered.filter((i) => i.type === "series"),
    "btn-success"
  );
  renderContent(
    "anime-cards",
    filtered.filter((i) => i.type === "anime"),
    "btn-warning"
  );

  renderPagination(filtered);
}
// Render content cards
function renderContent(containerId, list, buttonClass) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  list.slice(0, 6).forEach((item) => {
    if (!item.img) return;

    const encodedTitle = encodeURIComponent(item.title);
    const imageUrl = item.img.startsWith("http")
      ? item.img
      : `assets/${item.img}`;
    const previewUrl = `preview.html?title=${encodedTitle}`;
    const ratingText = item.rating
      ? `<i class="fas fa-star text-warning me-1"></i> ${item.rating} / 10`
      : `<i class="fas fa-star text-dark me-1"></i> Unrated`;
    const trendingEmoji = item.trending === true ? "🔥 " : "";

    container.innerHTML += `
      <div class="col-12 col-sm-6 col-md-4 mb-4">
        <div class="card h-100">
          <a href="${previewUrl}">
            <div class="image-wrapper" style="height: 400px;">
              <img src="${imageUrl}" 
                   alt="${item.title}" 
                   loading="lazy"
                   style="width: 100%; height: 100%; object-fit: cover; border-top-left-radius: 10px; border-top-right-radius: 10px;"
                   onerror="this.onerror=null;this.style.display='none';">
            </div>
          </a>
          <div class="card-body">
            <h5 class="card-title">${trendingEmoji}${item.title}</h5>
            <p class="card-text text-dark">${item.genre || "No genre"} | ${
      item.year || ""
    }</p>
            <p class="card-text text-warning">${ratingText}</p>
            <div class="d-flex flex-wrap gap-2">
              <a href="${previewUrl}" class="btn btn-sm ${buttonClass} rounded-pill">Preview</a>
              <button class="btn btn-sm btn-outline-dark rounded-pill" onclick="addToWatchlist('${encodedTitle}', '${
      item.type
    }')">⭐ Watchlist</button>
              <button class="btn btn-sm btn-outline-secondary rounded-pill" onclick="shareItem('${
                item.title
              }', '${previewUrl}')">🔗 Share</button>
            </div>
          </div>
        </div>
      </div>
    `;
  });
}

// Render pagination controls
function renderPagination(filteredItems) {
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginationContainers = document.querySelectorAll(
    ".pagination-container"
  );

  if (totalPages <= 1) {
    paginationContainers.forEach((container) => (container.innerHTML = ""));
    return;
  }

  const paginationHTML = `
    <nav aria-label="Page navigation">
      <ul class="pagination justify-content-center flex-wrap">
        <li class="page-item ${currentPage === 1 ? "disabled" : ""}">
          <button class="page-link rounded-pill mx-1" onclick="changePage(${
            currentPage - 1
          })" ${currentPage === 1 ? "disabled" : ""}>
            &laquo; Prev
          </button>
        </li>
        ${Array.from(
          { length: totalPages },
          (_, i) => `
          <li class="page-item ${i + 1 === currentPage ? "active" : ""}">
            <button class="page-link rounded-pill mx-1" onclick="changePage(${
              i + 1
            })">
              ${i + 1}
            </button>
          </li>
        `
        ).join("")}
        <li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
          <button class="page-link rounded-pill mx-1" onclick="changePage(${
            currentPage + 1
          })" ${currentPage === totalPages ? "disabled" : ""}>
            Next &raquo;
          </button>
        </li>
      </ul>
    </nav>
  `;

  paginationContainers.forEach((container) => {
    container.innerHTML = paginationHTML;
  });
}

// Change page function
function changePage(page) {
  currentPage = page;
  filterAndRender();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Render trending items with rounded-pill buttons
function renderTrendingText() {
  const container = document.getElementById("trendingList");
  container.innerHTML = "";

  const trending = allItems
    .filter((item) => item.trending === true)
    .slice(0, 12);

  trending.forEach((item) => {
    const encoded = encodeURIComponent(item.title);
    const emoji = "🔥";
    const badge = `
      <a href="preview.html?title=${encoded}" class="btn btn-sm btn-outline-light rounded-pill me-2 mb-2">
        ${emoji} ${item.title}
      </a>
    `;
    container.innerHTML += badge;
  });
}

// Render review section with rounded buttons
function renderReviewSection() {
  const container = document.getElementById("review-cards");
  if (!container) return;

  const reviewedItems = allItems.filter((item) => item.review).slice(0, 3);
  container.innerHTML = "";

  reviewedItems.forEach((item) => {
    const encodedTitle = encodeURIComponent(item.title);
    const imageUrl = item.img.startsWith("http")
      ? item.img
      : `assets/${item.img}`;

    const card = document.createElement("div");
    card.className = "col-md-4 mb-4";

    card.innerHTML = `
      <div class="card bg-black text-white h-100">
        <a href="preview.html?title=${encodedTitle}">
          <img src="${imageUrl}" alt="${
      item.title
    }" class="card-img-top" style="height: 300px; object-fit: cover;" onerror="this.onerror=null;this.style.display='none';">
        </a>
        <div class="card-body">
          <h5 class="card-title">${item.title}</h5>
          <p class="card-text text-light small">${item.review.slice(
            0,
            120
          )}...</p>
          <a href="preview.html?title=${encodedTitle}" class="btn btn-outline-light rounded-pill btn-sm">Read Full Review</a>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// Clear all filters
function clearFilters() {
  selectedGenres.clear();
  selectedYear = "";
  selectedType = "all";
  currentPage = 1;
  document.getElementById("yearFilter").value = "";
  document
    .querySelectorAll("#genreCheckboxes button")
    .forEach((btn) => btn.classList.remove("active"));
  const typeTabs = document.getElementById("typeTabs");
  if (typeTabs) {
    document
      .querySelectorAll("#typeTabs button")
      .forEach((btn) => btn.classList.remove("active"));
    document
      .querySelector('#typeTabs [data-type="all"]')
      ?.classList.add("active");
  }
  filterAndRender();
}

// Add item to watchlist
function addToWatchlist(title, type) {
  const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");

  const exists = watchlist.find((item) => item.title === title);
  if (exists) {
    alert("Already in your watchlist! ⭐");
    return;
  }

  watchlist.push({ title, type });
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  alert(`⭐ "${decodeURIComponent(title)}" added to your Watchlist!`);
}

// Share item
function shareItem(title, url) {
  const fullUrl = `${window.location.origin}/${url}`;

  if (navigator.share) {
    navigator
      .share({
        title: title,
        url: fullUrl,
      })
      .catch((err) => console.error("Share failed:", err));
  } else {
    navigator.clipboard
      .writeText(fullUrl)
      .then(() => {
        alert("🔗 Link copied to clipboard!");
      })
      .catch(() => {
        alert("❌ Failed to copy link.");
      });
  }
}

// Live search functionality
function liveSearch() {
  const keyword = document
    .getElementById("indexSearchInput")
    .value.trim()
    .toLowerCase();
  const resultBox = document.getElementById("liveSearchResults");
  resultBox.innerHTML = "";

  if (!keyword) {
    resultBox.style.display = "none";
    return;
  }

  const results = allItems.filter(
    (item) => item.title && item.title.toLowerCase().includes(keyword)
  );

  if (results.length === 0) {
    resultBox.innerHTML = `<div class="text-white px-3 py-2">No matches found 😢</div>`;
  } else {
    results.slice(0, 10).forEach((item) => {
      const fallback = item.img || "";
      const webp = fallback.replace(/\.(jpg|jpeg|png)$/i, ".webp");
      const encodedTitle = encodeURIComponent(item.title);

      resultBox.innerHTML += `
        <a href="preview.html?title=${encodedTitle}"
           class="list-group-item list-group-item-action bg-dark text-white d-flex align-items-center">
          <img src="${webp}" alt="${item.title}" loading="lazy"
               style="width: 40px; height: 60px; object-fit: cover; margin-right: 10px;"
               onerror="this.onerror=null;this.src='${fallback}'">
          <div>
            <strong>${item.title}</strong><br>
            <small class="text-light">${item.genre || ""} | ${
        item.year || ""
      }</small>
          </div>
        </a>
      `;
    });
  }

  resultBox.style.display = "block";
}

// Smart search functionality
function smartSearch(inputText) {
  const input = inputText.toLowerCase();
  const genreButtons = document.querySelectorAll("#genreCheckboxes button");

  // Try to match full title exactly
  const match = allItems.find(
    (item) => item.title && input === item.title.toLowerCase()
  );

  if (match) {
    window.location.href = `preview.html?title=${encodeURIComponent(
      match.title
    )}`;
    return;
  }

  // Fallback to smart filter
  selectedGenres.clear();
  selectedYear = "";
  selectedType = "all";
  currentPage = 1;

  if (input.includes("movie")) selectedType = "movie";
  if (input.includes("series")) selectedType = "series";
  if (input.includes("anime")) selectedType = "anime";

  const yearMatch = input.match(/\b(19|20)\d{2}\b/);
  if (yearMatch) selectedYear = yearMatch[0];

  genreButtons.forEach((btn) => {
    const genre = btn.getAttribute("data-genre").toLowerCase();
    if (input.includes(genre)) {
      selectedGenres.add(genre);
    }
  });

  // Reflect UI
  document.getElementById("yearFilter").value = selectedYear;
  genreButtons.forEach((btn) => {
    const genre = btn.getAttribute("data-genre").toLowerCase();
    btn.classList.toggle("active", selectedGenres.has(genre));
  });
  document.querySelectorAll("#typeTabs button").forEach((btn) => {
    const type = btn.getAttribute("data-type");
    btn.classList.toggle("active", type === selectedType);
  });

  filterAndRender();
  document.getElementById("liveSearchResults").style.display = "none";
}

// Initialize event listeners
// Initialize event listeners
function initEventListeners() {
  const searchInput = document.getElementById("indexSearchInput");
  const resultBox = document.getElementById("liveSearchResults");
  const clearFiltersBtn = document.getElementById("clearFiltersBtn");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const yearFilter = document.getElementById("yearFilter");

  if (searchInput && resultBox) {
    searchInput.addEventListener("input", liveSearch);
    searchInput.addEventListener("keyup", function (e) {
      if (e.key === "Enter") {
        smartSearch(this.value);
      }
    });

    window.addEventListener("click", (e) => {
      if (!searchInput.contains(e.target) && !resultBox.contains(e.target)) {
        resultBox.style.display = "none";
      }
    });
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", clearFilters);
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Add this new event listener for year filter
  if (yearFilter) {
    yearFilter.addEventListener("change", () => {
      currentPage = 1; // Reset to first page when changing year
      filterAndRender();
    });
  }
}

// Add this at the end of your preview.js file
window.copyCurrentLink = function () {
  navigator.clipboard
    .writeText(window.location.href)
    .then(() => showToast('<i class="fas fa-link"></i> Link copied!'))
    .catch(() => showToast("❌ Failed to copy link."));
};


// Initialize the application
document.addEventListener("DOMContentLoaded", function () {
  initEventListeners();
});
