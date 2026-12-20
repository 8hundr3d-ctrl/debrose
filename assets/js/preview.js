// Universal Preview Loader for DeBrose
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// Supabase Configuration
const supabase = createClient(
  "https://juyftsvwgyeudjrpekvb.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp1eWZ0c3Z3Z3lldWRqcnBla3ZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE2MjcwNzEsImV4cCI6MjA2NzIwMzA3MX0.FEJpM04STlwj3VKvEmnKFWgHzq0bhf2hcvCRbPRWKwA"
);

// DOM Elements
const loadingSpinner = document.getElementById("loadingSpinner");
const previewContent = document.getElementById("preview-content");
const trailerCard = document.getElementById("trailerCard");
const commentsSection = document.getElementById("commentsSection");
const platformLogoMap = {
  netflix: "assets/svg/netflix.svg",
  hulu: "assets/svg/hulu.svg",
  "t.me": "assets/svg/telegram.svg",
  crunchyroll: "assets/svg/crunchyroll.svg",
  stan: "assets/svg/stan.svg",
  bilibili: "assets/svg/bilibili.svg",
  justwatch: "assets/svg/justwatch.svg",
  apple: "assets/svg/apple-tv.svg",
  moviebox: "assets/svg/moviebox.svg",
  naijaprey: "assets/svg/naijaprey.svg",
  netnaija: "assets/svg/netnaija.svg",
  net9ja: "assets/svg/netnaija.svg",
  hbo: "assets/svg/hbo.svg",
  hbomax: "assets/svg/hbomax.svg",
  nkiri: "assets/svg/nkiri.svg",
  primevideo: "assets/svg/primevideo.svg",
  waploaded: "assets/svg/waploaded.svg",
  animepahe: "assets/svg/animepahe.svg",
  "1hd": "assets/svg/1hd.svg",
  fzmovies: "assets/svg/fz.svg",
  mobiletvshows: "assets/svg/fz.svg",
};

//LOGOS FOR BUTTONS
function getWatchLogo(link) {
  for (const keyword in platformLogoMap) {
    if (link.toLowerCase().includes(keyword)) {
      return `<img src="${platformLogoMap[keyword]}" alt="Platform Logo" class="platform-logo">`;
    }
  }
  // Fallback to play-circle icon
  return `<i class="fas fa-play-circle fallback-icon"></i>`;
}

function getDownloadLogo(link) {
  for (const keyword in platformLogoMap) {
    if (link.toLowerCase().includes(keyword)) {
      return `<img src="${platformLogoMap[keyword]}" alt="Platform Logo" class="platform-logo">`;
    }
  }
  // Fallback to standard download icon
  return `<i class="fas fa-download fallback-icon"></i>`;
}

// Main Load Function with Robust Error Handling
async function loadPreview() {
  try {
    showLoadingState();

    const urlParams = new URLSearchParams(window.location.search);
    const type = urlParams.get("type") || "movie";
    const id = urlParams.get("id");
    const title = urlParams.get("title");

    if (!id && !title) {
      throw new Error(
        "Missing required parameters. Please access through proper navigation."
      );
    }

    if (id) {
      await loadByTypeAndId(type, id);
    } else {
      await searchByTitle(title, type);
    }
  } catch (error) {
    console.error("Loading Error:", error);
    showError(error.message);
  }
}

async function loadByTypeAndId(type, id) {
  try {
    const filenameMap = {
      movie: "movies.json",
      series: "series.json",
      anime: "anime.json",
    };

    const jsonFile = `assets/${filenameMap[type] || "movies.json"}`;
    const response = await fetch(jsonFile);

    if (!response.ok) {
      throw new Error(`Failed to load ${type} data (HTTP ${response.status})`);
    }

    const items = await response.json();

    if (!Array.isArray(items)) {
      throw new Error(`Invalid data format in ${jsonFile}`);
    }

    const item = items[parseInt(id)];

    if (!item) {
      throw new Error(`Item not found at position ${id}`);
    }

    displayItem(item, type);
  } catch (error) {
    console.error(`Error loading ${type} item:`, error);
    throw error;
  }
}

async function searchByTitle(title, preferredType) {
  try {
    const filenameMap = {
      movie: "movies.json",
      series: "series.json",
      anime: "anime.json",
    };

    const types = ["movie", "series", "anime"];

    const normalize = (str) =>
      str
        .toLowerCase()
        .replace(/[^a-z0-9]/gi, "")
        .trim();

    const decodedTitle = decodeURIComponent(title || "");
    const normalizedQuery = normalize(decodedTitle);

    console.log("📦 Decoded title:", decodedTitle);
    console.log("🔑 Normalized query:", normalizedQuery);

    for (const type of types) {
      try {
        const jsonFile = `assets/${filenameMap[type] || "movies.json"}`;
        console.log(`📂 Fetching from ${jsonFile}...`);

        const response = await fetch(jsonFile);

        if (!response.ok) {
          console.warn(
            `❌ Failed to fetch ${jsonFile} - HTTP ${response.status}`
          );
          continue;
        }

        const items = await response.json();
        console.log(`📄 Loaded ${items.length} items from ${jsonFile}`);

        // 🎯 STEP 1: Exact title match (case-insensitive, trimmed)
        const exactMatch = items.find(
          (item) =>
            item.title?.toLowerCase().trim() ===
            decodedTitle.toLowerCase().trim()
        );

        if (exactMatch) {
          console.log(`🎯 Exact match found in ${type}: "${exactMatch.title}"`);
          return displayItem(exactMatch, type);
        }

        // 🔍 STEP 2: Strict normalized match (no includes!)
        for (const item of items) {
          const normalizedItemTitle = normalize(item.title || "");
          console.log(
            `🔁 Comparing "${normalizedItemTitle}" with "${normalizedQuery}"`
          );
          if (normalizedItemTitle === normalizedQuery) {
            console.log(
              `✅ Normalized match found in ${type}: "${item.title}"`
            );
            return displayItem(item, type);
          }
        }

        console.log(`⚠️ No match found in ${jsonFile}`);
      } catch (err) {
        console.warn(`🚨 Error searching ${type} data:`, err);
      }
    }

    throw new Error(
      `❌ "${decodedTitle}" not found in any collection (movies, series, anime).`
    );
  } catch (error) {
    console.error("🔴 Search Error:", error);
    showError(error.message);
    throw error;
  }
}

// [Previous imports and supabase config remain the same...]
function displayItem(item, type) {
  try {
    const mediaData = normalizeData(item, type);

    const typeColor =
      type === "movie" ? "primary" : type === "series" ? "success" : "warning";
    const pill = (icon, text, extraClass = "bg-secondary") =>
      `<span class="badge rounded-pill ${extraClass} me-2 mb-2"><i class="${icon} me-1"></i>${text}</span>`;

    const studioPill = mediaData.studio
      ? pill(
          "fas fa-video",
          mediaData.studio,
          "border border-info bg-dark text-info"
        )
      : "";

    const infoRow = [
      pill(
        "fas fa-calendar-alt",
        mediaData.year,
        "border border-light bg-dark text-light"
      ),
      pill(
        "fas fa-star",
        mediaData.rating,
        "border border-warning bg-dark text-warning"
      ),
      pill(
        "fas fa-film",
        mediaData.genre,
        "border border-light bg-secondary text-light"
      ),
      pill(
        "fas fa-layer-group",
        mediaData.type.toUpperCase(),
        `bg-${typeColor}`
      ),
      studioPill,
    ].join(" ");

    setElementContent(
      "preview-title",
      `${mediaData.title}<br><div class="mt-2">${infoRow}</div>`,
      "text-light"
    );
    setElementContent(
      "preview-description",
      mediaData.description,
      "text-light"
    );
    const posterImg = document.getElementById("preview-poster");
    posterImg.src = mediaData.image;
    posterImg.onerror = () => {
      posterImg.src = "assets/no-image.jpg";
      posterImg.className = "img-fluid rounded bg-dark";
    };

    const reviewContent = mediaData.review
      ? mediaData.review.replace(/\n\n/g, "</p><p>")
      : "No review available yet.";
    setElementContent(
      "preview-review",
      `
      <div class="card bg-dark text-light border-info">
        <div class="card-body">
          <h5 class="text-info"><i class="fas fa-star"></i> Review</h5>
          <p>${reviewContent}</p>
        </div>
      </div>
      `
    );

    const malIdPill =
      type === "anime" && mediaData.mal_id
        ? pill(
            "fas fa-hashtag",
            `MAL ID: ${mediaData.mal_id}`,
            "border border-info bg-dark text-info"
          )
        : "";

    const detailRows = [
      pill("fas fa-calendar-alt", `Year: ${mediaData.year}`),
      pill("fas fa-info-circle", `Status: ${mediaData.status}`),
      pill("fas fa-clock", `Duration: ${mediaData.runtime}`),
      mediaData.tags.length
        ? pill("fas fa-tags", `Tags: ${mediaData.tags.join(", ")}`)
        : "",
      mediaData.seasons
        ? pill("fas fa-tv", `Seasons: ${mediaData.seasons}`)
        : "",
      mediaData.episodes
        ? pill("fas fa-list-ol", `Episodes: ${mediaData.episodes}`)
        : "",
      mediaData.studio
        ? pill("fas fa-video", `Studio: ${mediaData.studio}`)
        : "",
      malIdPill,
    ].join(" ");

    setElementContent("preview-details", detailRows);

    if (mediaData.trailer) {
      trailerCard.classList.remove("d-none");
      document.getElementById("trailerEmbed").src = mediaData.trailer;
    } else {
      trailerCard.classList.add("d-none");
    }

    const buttonColor = typeColor;
    const buttons = [];

    if (mediaData.links.Watch1) {
      const logo = getWatchLogo(mediaData.links.Watch1);
      buttons.push(`
        <a href="${mediaData.links.Watch1}" 
           class="btn btn-outline-${buttonColor} me-2 mb-2 text-light rounded-pill d-flex align-items-center gap-2" 
           target="_blank">
          ${logo}
          Watch Now 1
        </a>
      `);
    }

    if (mediaData.links.Watch2) {
      const logo = getWatchLogo(mediaData.links.Watch2);
      buttons.push(`
        <a href="${mediaData.links.Watch2}" 
           class="btn btn-outline-${buttonColor} me-2 mb-2 text-light rounded-pill d-flex align-items-center gap-2" 
           target="_blank">
          ${logo}
          Watch Now 2
        </a>
      `);
    }

    mediaData.links.downloads.forEach((link, i) => {
      const logo = getDownloadLogo(link);
      buttons.push(`
        <a href="${link}" 
           class="btn btn-${buttonColor} me-2 mb-2 text-light rounded-pill d-flex align-items-center gap-2" 
           target="_blank">
          ${logo}
          Download ${i + 1}
        </a>
      `);
    });

    buttons.push(`
      <button class="btn btn-outline-light rounded-pill me-2 mb-2" onclick="copyCurrentLink()">
        <i class="fas fa-copy me-1"></i> Copy Link
      </button>
    `);

    buttons.push(`
      <button id="watchlistBtn" class="btn btn-outline-warning mb-2 text-light rounded-pill">
        <i class="fas fa-bookmark me-1"></i> Watchlist
      </button>
    `);

    setElementContent("preview-links", buttons.join(""));

    document.getElementById("watchlistBtn")?.addEventListener("click", () => {
      addToWatchlist(mediaData.title, type);
    });

    updateMetaTags(mediaData);
    loadComments(mediaData.title);
    hideLoadingState();
  } catch (error) {
    console.error("Display Error:", error);
    throw new Error("Failed to display content");
  }
}

function normalizeData(item, type) {
  if (type === "movie") {
    return {
      title: item.title || "Untitled",
      type: "movie",
      image: item.img || "",
      year: item.year || "Unknown",
      genre: item.genre || "Unknown",
      rating: item.rating || "0.0",
      description: item.description || "No description available",
      trailer: item.trailer || "",
      review: item.review || "",
      runtime: item.duration || "",
      seasons: null,
      episodes: null,
      status: item.status || "Released",
      tags: item.tags || [],
      studio: item.studio || "",
      links: {
        Watch1: item.links?.Watch1 || null,
        Watch2: item.links?.Watch2 || null,
        downloads: [
          item.links?.download1,
          item.links?.download2,
          item.links?.download3,
        ].filter((link) => typeof link === "string" && link),
      },
    };
  }

  if (type === "series") {
    return {
      title: item.title || "Untitled",
      type: "series",
      image: item.img || "",
      year: item.year || "Unknown",
      genre: item.genre || "Unknown",
      rating: item.rating || "0.0",
      description: item.description || "No description available",
      trailer: item.trailer || "",
      review: item.review || "",
      runtime: item.duration || "",
      seasons: item.seasons || "?",
      episodes: item.episodes || "?",
      status: item.status || "Unknown",
      tags: item.tags || [],
      studio: item.studio || "",
      links: {
        Watch1: item.links?.Watch1 || null,
        Watch2: item.links?.Watch2 || null,
        downloads: [
          item.links?.download1,
          item.links?.download2,
          item.links?.download3,
        ].filter((link) => typeof link === "string" && link),
      },
    };
  }

  if (type === "anime") {
    return {
      title: item.title || "Untitled",
      type: "anime",
      image: item.img || "",
      year: item.year || "Unknown",
      genre: item.genre || "Unknown",
      rating: item.rating || "0.0",
      description: item.description || "No description available",
      trailer: item.trailer || "",
      review: item.review || "",
      runtime: item.duration || "",
      seasons: item.seasons || "?",
      episodes: item.episodes || "?",
      status: item.status || "Unknown",
      tags: item.tags || [],
      studio: item.studio || "",
      mal_id: item.mal_id || "",
      links: {
        Watch1: item.links?.Watch1 || null,
        Watch2: item.links?.Watch2 || null,
        downloads: [
          item.links?.download1,
          item.links?.download2,
          item.links?.download3,
        ].filter((link) => typeof link === "string" && link),
      },
    };
  }

  // fallback
  return {
    title: item.title || "Untitled",
    type,
    image: item.img || "",
    year: item.year || "Unknown",
    genre: item.genre || "Unknown",
    rating: item.rating || "0.0",
    description: item.description || "No description available",
    trailer: item.trailer || "",
    review: item.review || "",
    runtime: "",
    seasons: null,
    episodes: null,
    status: "Unknown",
    tags: [],
    studio: "",
    mal_id: "",
    links: {
      Watch1: null,
      Watch2: null,
      downloads: [],
    },
  };
}

async function loadComments(title) {
  try {
    // Show comments section and clear existing content
    commentsSection.classList.remove("d-none");
    const commentList = document.getElementById("commentsList");
    commentList.innerHTML =
      '<div class="text-center py-3"><i class="fas fa-spinner fa-spin"></i></div>';

    // Clean the title for better matching
    const cleanTitle = title
      .trim()
      .replace(/[^a-zA-Z0-9\s]/g, "") // Remove special characters
      .replace(/\s+/g, " ") // Collapse multiple spaces
      .toLowerCase();

    // Fetch comments from Supabase with case-insensitive matching
    // Only select the columns we render - never ip_address or other private fields
    const { data, error } = await supabase
      .from("comments")
      .select("title, text, user, timestamp")
      .ilike("title", `%${cleanTitle}%`) // Case-insensitive partial match
      .order("timestamp", { ascending: false })
      .limit(50);

    if (error) throw error;

    // Clear loading spinner
    commentList.innerHTML = "";

    // Handle no comments case
    if (!data || data.length === 0) {
      commentList.innerHTML = `
        <div class="text-center py-3 text-white">
          <i class="far fa-comment-dots me-2"></i>
          No comments yet
        </div>
      `;
      return;
    }

    // Display comments (textContent, not innerHTML, to prevent XSS)
    data.forEach((comment) => {
      const date = new Date(comment.timestamp).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      const div = document.createElement("div");
      div.className = "card bg-dark border-secondary mb-2";

      const body = document.createElement("div");
      body.className = "card-body p-2 text-light";

      const textP = document.createElement("p");
      textP.className = "mb-1";
      textP.textContent = comment.text;

      const meta = document.createElement("small");
      meta.className = "text-secondary";
      meta.textContent = `${comment.user || "Anonymous"} • ${date}`;

      body.appendChild(textP);
      body.appendChild(meta);
      div.appendChild(body);
      commentList.appendChild(div);
    });
  } catch (error) {
    console.error("Comments Error:", error);
    commentsSection.classList.remove("d-none");
    document.getElementById("commentsList").innerHTML = `
      <div class="alert alert-dark text-danger border-danger">
        <i class="fas fa-exclamation-triangle me-2"></i>
        Failed to load comments
      </div>
    `;
  }
}

document
  .getElementById("commentForm")
  ?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const commentText = document.getElementById("commentText").value.trim();

    if (!commentText || commentText.length > 500 || /[<>]/.test(commentText)) {
      return showToast("❌ Invalid comment.");
    }

    try {
      // Simple client-side throttle (5 minutes). For real protection,
      // add rate limiting on the Supabase side with RLS policies.
      const lastPost = parseInt(localStorage.getItem("lastCommentAt") || "0", 10);
      if (Date.now() - lastPost < 5 * 60 * 1000) {
        return showToast("⏳ Please wait before posting another comment.");
      }

      // Get the clean title for consistency
      const titleElement = document.getElementById("preview-title");
      const rawTitle = titleElement ? titleElement.textContent.trim() : "";

      const { error } = await supabase.from("comments").insert([
        {
          title: rawTitle, // Store original title
          text: commentText,
          user: "Anonymous",
          timestamp: new Date().toISOString(),
        },
      ]);

      if (error) throw error;

      localStorage.setItem("lastCommentAt", String(Date.now()));
      document.getElementById("commentText").value = "";
      showToast("✅ Comment posted!");
      loadComments(rawTitle); // Reload with original title
    } catch (error) {
      console.error("Comment Error:", error);
      showToast("❌ Failed to post comment.");
    }
  });

function updateMetaTags(item) {
  document.title = `${item.title} | DeBrose`;
  document.querySelector('meta[name="description"]').content = `${
    item.title
  } (${item.year}) - ${item.description.substring(0, 160)}...`;
  document.querySelector('meta[property="og:title"]').content = item.title;
  document.querySelector(
    'meta[property="og:description"]'
  ).content = `${item.description.substring(0, 300)}...`;
  document.querySelector('meta[property="og:image"]').content = item.image;
}
// Helper Functions
function setElementContent(id, content, className = "") {
  const element = document.getElementById(id);
  if (element) {
    element.innerHTML = content;
    if (className) element.className = className;
  }
}

function showLoadingState() {
  loadingSpinner.classList.remove("d-none");
  previewContent.classList.add("d-none");
}

function hideLoadingState() {
  loadingSpinner.classList.add("d-none");
  previewContent.classList.remove("d-none");
}

function showError(message) {
  hideLoadingState();
  previewContent.innerHTML = `
    <div class="alert alert-dark text-light border-danger">
      <h4 class="text-danger"><i class="fas fa-exclamation-triangle"></i> Error Loading Content</h4>
      <div class="mt-3">
        <a href="index.html" class="btn btn-outline-light me-2">Return Home</a>
        <a href="javascript:history.back()" class="btn btn-outline-secondary">Go Back</a>
      </div>
    </div>
  `;
  // Insert the message as text, not HTML, to prevent reflected XSS via ?title=
  const msgP = document.createElement("p");
  msgP.textContent = message;
  const alertBox = previewContent.querySelector(".alert");
  alertBox.insertBefore(msgP, alertBox.querySelector(".mt-3"));
}
// Add this at the end of your preview.js file
window.copyCurrentLink = function () {
  const url = new URL(window.location.href);
  const title = url.searchParams.get("title");
  const cleanURL = `${
    window.location.origin
  }/preview.html?title=${encodeURIComponent(title)}`;

  navigator.clipboard
    .writeText(cleanURL)
    .then(() => showToast('<i class="fas fa-link"></i> Link copied!'))
    .catch(() => showToast("❌ Failed to copy link."));
};

function addToWatchlist(title, type) {
  try {
    const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");
    if (!watchlist.some((item) => item.title === title)) {
      watchlist.push({
        title,
        type,
        addedAt: new Date().toISOString(),
      });
      localStorage.setItem("watchlist", JSON.stringify(watchlist));
      showToast('<i class="fas fa-check-circle"></i> Added to watchlist!');
    } else {
      showToast('<i class="fas fa-info-circle"></i> Already in watchlist!');
    }
  } catch (error) {
    console.error("Watchlist Error:", error);
    showToast("❌ Failed to update watchlist");
  }
}

function showToast(message) {
  const toastEl = document.getElementById("toast");
  const toastMessage = document.getElementById("toastMessage");
  toastMessage.innerHTML = message;
  const toast = new bootstrap.Toast(toastEl);
  toast.show();
}

// Add this near your other global functions
function setupRedirectPopup() {
  const popup = document.getElementById("externalPopup");
  const confirmBtn = document.getElementById("confirmRedirect");
  const cancelBtn = document.getElementById("cancelRedirect");
  let currentLink = "";

  // Add click handlers to all external links
  document.addEventListener("click", (e) => {
    if (e.target.closest('a[target="_blank"]')) {
      e.preventDefault();
      currentLink = e.target.closest("a").href;
      popup.style.display = "flex";
    }
  });

  confirmBtn.addEventListener("click", () => {
    window.open(currentLink, "_blank");
    popup.style.display = "none";
  });

  cancelBtn.addEventListener("click", () => {
    popup.style.display = "none";
  });
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  loadPreview();
  setupRedirectPopup();
});
