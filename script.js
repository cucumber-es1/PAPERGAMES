
let games = [];
let activeCategory = "";
let currentGameId = null;

const searchInput = document.getElementById("searchInput");
const gameDetails = document.getElementById("gameDetails");
const detailCategory = document.getElementById("detailCategory");
const detailCover = document.getElementById("detailCover");
const detailTitle = document.getElementById("detailTitle");
const detailPlatform = document.getElementById("detailPlatform");
const detailSize = document.getElementById("detailSize");
const detailDescription = document.getElementById("detailDescription");
const detailDownloadBtn = document.getElementById("detailDownloadBtn");

const requirementsSection = document.getElementById("requirementsSection");
const minReqList = document.getElementById("minReqList");
const recReqList = document.getElementById("recReqList");

const commentForm = document.getElementById("commentForm");
const commentAuthor = document.getElementById("commentAuthor");
const commentText = document.getElementById("commentText");
const commentsList = document.getElementById("commentsList");
const commentsCount = document.getElementById("commentsCount");

function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
}

function createGameCard(game) {
    const fallbackIcon = escapeHTML(game.icon || "🎮");
    const coverContent = game.cover
        ? `<img src="${escapeHTML(game.cover)}" alt="${escapeHTML(game.name)}" loading="lazy" onerror="this.outerHTML='${fallbackIcon}'">`
        : fallbackIcon;

    return `
        <article class="game-card" data-id="${escapeHTML(game.id)}">
            <div class="game-cover">
                ${coverContent}
            </div>
            <div class="game-info">
                <h3>${escapeHTML(game.name)}</h3>
                <span>${escapeHTML(game.category)} • ${escapeHTML(game.platform || "PC")}</span>
                <p>${escapeHTML(game.description)}</p>
                <div class="card-download-tag">⬇ View & Download</div>
            </div>
        </article>
    `;
}

function displayGames(list, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = list.length
        ? list.map(createGameCard).join("")
        : "<p>No games found.</p>";
}

function renderSections() {
    const popularGames = [...games]
        .sort((a, b) => (b.popular || 0) - (a.popular || 0))
        .slice(0, 4);

    displayGames(popularGames, "popularGames");
    displayGames(games.slice(-4).reverse(), "newGames");
    applyCatalogFilters(false);
}

function updateCatalogHeading(searchTerm) {
    const titleEl = document.getElementById("allGamesTitle");
    if (!titleEl) return;

    if (searchTerm) {
        titleEl.textContent = "Search Results";
    } else if (activeCategory) {
        titleEl.textContent = `${activeCategory} Games`;
    } else {
        titleEl.textContent = "All Games";
    }
}

function applyCatalogFilters(shouldScroll = false) {
    const query = (searchInput?.value || "").toLowerCase().trim();

    const filtered = games.filter(game => {
        const matchesQuery =
            !query ||
            (game.name || "").toLowerCase().includes(query) ||
            (game.category || "").toLowerCase().includes(query) ||
            (game.description || "").toLowerCase().includes(query);

        const matchesCategory =
            !activeCategory ||
            (game.category || "").toLowerCase() === activeCategory.toLowerCase();

        return matchesQuery && matchesCategory;
    });

    updateCatalogHeading(query);
    displayGames(filtered, "allGames");

    if (shouldScroll) {
        document.getElementById("categories")?.scrollIntoView({
            behavior: "smooth"
        });
    }
}

// RENDER SYSTEM REQUIREMENTS
function renderReqList(listElement, specs) {
    if (!listElement) return;

    if (!specs) {
        listElement.innerHTML = "<li>Not specified</li>";
        return;
    }

    listElement.innerHTML = `
        <li><strong>OS:</strong> ${escapeHTML(specs.os || "N/A")}</li>
        <li><strong>CPU:</strong> ${escapeHTML(specs.cpu || "N/A")}</li>
        <li><strong>RAM:</strong> ${escapeHTML(specs.ram || "N/A")}</li>
        <li><strong>GPU:</strong> ${escapeHTML(specs.gpu || "N/A")}</li>
        <li><strong>Storage:</strong> ${escapeHTML(specs.storage || "N/A")}</li>
    `;
}

// COMMENTS STORAGE
function getComments(gameId) {
    try {
        const raw = localStorage.getItem(`papergames_comments_${gameId}`);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveComment(gameId, author, text) {
    const existing = getComments(gameId);

    existing.unshift({
        author,
        text,
        date: new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric"
        })
    });

    localStorage.setItem(
        `papergames_comments_${gameId}`,
        JSON.stringify(existing)
    );
}

function renderComments(gameId) {
    if (!commentsList || !commentsCount) return;

    const comments = getComments(gameId);
    commentsCount.textContent = String(comments.length);

    if (!comments.length) {
        commentsList.innerHTML = `
            <p class="no-comments">
                No comments yet. Be the first to share your thoughts!
            </p>
        `;
        return;
    }

    commentsList.innerHTML = comments.map(c => `
        <div class="comment-item">
            <div class="comment-item-header">
                <strong>${escapeHTML(c.author)}</strong>
                <span>${escapeHTML(c.date)}</span>
            </div>
            <p>${escapeHTML(c.text)}</p>
        </div>
    `).join("");
}

// OPEN & CLOSE GAME DETAILS
function openGameDetails(game) {
    currentGameId = game.id;

    detailCategory.textContent = game.category;
    detailTitle.textContent = game.name;
    detailPlatform.textContent = `Platform: ${game.platform || "PC"}`;
    detailSize.textContent = `Size: ${game.size || "N/A"}`;
    detailDescription.textContent = game.description || "";
    detailDownloadBtn.href = game.downloadUrl || "#";

    const fallbackIcon = escapeHTML(game.icon || "🎮");

    if (game.cover) {
        detailCover.innerHTML = `
            <img
                src="${escapeHTML(game.cover)}"
                alt="${escapeHTML(game.name)}"
                onerror="this.outerHTML='${fallbackIcon}'"
            >
        `;
    } else {
        detailCover.textContent = game.icon || "🎮";
    }

    if (game.requirements) {
        requirementsSection.classList.remove("hidden");
        renderReqList(minReqList, game.requirements.minimum);
        renderReqList(recReqList, game.requirements.recommended);
    } else {
        requirementsSection.classList.add("hidden");
    }

    renderComments(game.id);

    gameDetails.classList.remove("hidden");
    gameDetails.scrollIntoView({ behavior: "smooth" });
}

function closeGameDetails() {
    currentGameId = null;
    gameDetails.classList.add("hidden");
}

document.getElementById("closeDetails")
    ?.addEventListener("click", closeGameDetails);

// SUBMIT COMMENT
commentForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!currentGameId) return;

    const author = commentAuthor.value.trim();
    const text = commentText.value.trim();

    if (!author || !text) return;

    saveComment(currentGameId, author, text);
    commentText.value = "";
    renderComments(currentGameId);
});

// SEARCH EVENTS
document.getElementById("searchButton")
    ?.addEventListener("click", () => applyCatalogFilters(true));

searchInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        applyCatalogFilters(true);
    }
});

searchInput?.addEventListener("input", () => applyCatalogFilters(false));

// CATEGORY FILTER
document.querySelectorAll(".category-card").forEach(button => {
    button.addEventListener("click", () => {
        const selected = button.dataset.category || "";
        activeCategory = activeCategory === selected ? "" : selected;
        applyCatalogFilters(true);
    });
});

// CARD CLICK HANDLER
document.addEventListener("click", function (event) {
    const card = event.target.closest(".game-card");
    if (!card) return;

    const gameId = card.dataset.id;
    const game = games.find(g => String(g.id) === String(gameId));

    if (!game) return;

    openGameDetails(game);
});

// LOAD GAMES
async function loadGames() {
    try {
        const response = await fetch("games.json");

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const rawGames = Array.isArray(data) ? data : (data.games || []);

        // UPDATE OLD CATEGORY NAMES
        rawGames.forEach(game => {
            if (game.category === "Arcade") {
                game.category = "Simulator";
            }

            if (game.category === "Puzzle") {
                game.category = "Intelligence";
            }
        });

        games = rawGames.filter(
            g => g.downloadUrl && g.downloadUrl.trim() !== ""
        );

        renderSections();

    } catch (err) {
        console.error("Failed to load games.json:", err);

        document.getElementById("allGames").innerHTML =
            "<p>Unable to load games.json. Run the project via Live Server in VS Code.</p>";
    }
}

loadGames();
