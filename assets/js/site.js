(() => {
  "use strict";

  // 1. Mobile Navigation Overlay
  const menuOverlay = document.getElementById("mobile-menu");
  const openMenuBtns = document.querySelectorAll("[data-menu-open]");
  const closeMenuBtns = document.querySelectorAll("[data-menu-close]");

  function openMenu() {
    if (!menuOverlay) return;
    menuOverlay.classList.add("is-open");
    menuOverlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("menu-open");
    openMenuBtns.forEach((b) => b.setAttribute("aria-expanded", "true"));
  }

  function closeMenu() {
    if (!menuOverlay) return;
    menuOverlay.classList.remove("is-open");
    menuOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
    openMenuBtns.forEach((b) => b.setAttribute("aria-expanded", "false"));
  }

  openMenuBtns.forEach((btn) => btn.addEventListener("click", openMenu));
  closeMenuBtns.forEach((btn) => btn.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menuOverlay && menuOverlay.classList.contains("is-open")) {
      closeMenu();
    }
  });

  // 2. Companies Page: Expandable Rows + Column Sorting
  const companiesList = document.getElementById("companies-list");
  if (companiesList) {
    const STAGE_RANK = {
      "Incubation": 1,
      "Pre-Seed": 2,
      "Seed": 3,
      "Series A": 4,
      "Series B": 5,
      "Series C": 6,
      "Series D": 7,
      "Series J": 8,
      "Growth": 9,
      "Acquired": 10,
      "IPO": 11
    };

    companiesList.addEventListener("click", (e) => {
      const btn = e.target.closest(".company-summary");
      if (!btn) return;
      const row = btn.closest(".company-row");
      if (!row) return;
      const isOpen = row.classList.contains("is-open");
      row.classList.toggle("is-open", !isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));
    });

    const sortNameBtn = document.getElementById("sort-name");
    const sortStageBtn = document.getElementById("sort-stage");
    let sortKey = "name";
    let sortDir = "asc";

    function applySort(key) {
      if (sortKey === key) {
        sortDir = sortDir === "asc" ? "desc" : "asc";
      } else {
        sortKey = key;
        sortDir = "asc";
      }

      const rows = Array.from(companiesList.querySelectorAll(".company-row"));
      rows.sort((a, b) => {
        if (sortKey === "name") {
          const an = (a.dataset.name || "").toLowerCase();
          const bn = (b.dataset.name || "").toLowerCase();
          const cmp = an.localeCompare(bn);
          return sortDir === "asc" ? cmp : -cmp;
        } else {
          const as = STAGE_RANK[a.dataset.stage] ?? 99;
          const bs = STAGE_RANK[b.dataset.stage] ?? 99;
          if (as !== bs) return sortDir === "asc" ? as - bs : bs - as;
          const an = (a.dataset.name || "").toLowerCase();
          const bn = (b.dataset.name || "").toLowerCase();
          return an.localeCompare(bn);
        }
      });

      const frag = document.createDocumentFragment();
      rows.forEach((r) => frag.appendChild(r));
      companiesList.appendChild(frag);

      if (sortNameBtn) {
        sortNameBtn.classList.toggle("is-active", sortKey === "name");
        sortNameBtn.classList.toggle("is-desc", sortKey === "name" && sortDir === "desc");
        sortNameBtn.setAttribute(
          "aria-sort",
          sortKey === "name" ? (sortDir === "asc" ? "ascending" : "descending") : "none"
        );
      }
      if (sortStageBtn) {
        sortStageBtn.classList.toggle("is-active", sortKey === "stage");
        sortStageBtn.classList.toggle("is-desc", sortKey === "stage" && sortDir === "desc");
        sortStageBtn.setAttribute(
          "aria-sort",
          sortKey === "stage" ? (sortDir === "asc" ? "ascending" : "descending") : "none"
        );
      }
    }

    if (sortNameBtn) sortNameBtn.addEventListener("click", () => applySort("name"));
    if (sortStageBtn) sortStageBtn.addEventListener("click", () => applySort("stage"));
  }

  // 3. Founder Wall Desktop (Hover + Click Pin)
  const wallRows = document.getElementById("founder-wall-rows");
  const quoteStage = document.getElementById("founder-quote-stage");
  const quoteYear = document.getElementById("founder-quote-year");
  const quoteText = document.getElementById("founder-quote-text");

  if (wallRows && quoteStage && quoteYear && quoteText) {
    const chips = Array.from(wallRows.querySelectorAll(".founder-chip"));
    let pinnedChip = null;

    function showChip(chip) {
      if (!chip) {
        wallRows.classList.remove("has-active");
        chips.forEach((c) => c.classList.remove("is-active"));
        quoteStage.classList.remove("is-visible");
        return;
      }
      wallRows.classList.add("has-active");
      chips.forEach((c) => c.classList.toggle("is-active", c === chip));
      quoteYear.textContent = chip.dataset.invested || "";
      quoteText.textContent = chip.dataset.quote || "";
      quoteStage.classList.add("is-visible");
    }

    chips.forEach((chip) => {
      chip.addEventListener("mouseenter", () => showChip(chip));
      chip.addEventListener("focus", () => showChip(chip));
      chip.addEventListener("click", () => {
        if (pinnedChip === chip) {
          pinnedChip = null;
          showChip(null);
        } else {
          pinnedChip = chip;
          showChip(chip);
        }
      });
    });

    wallRows.addEventListener("mouseleave", () => {
      showChip(pinnedChip);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && pinnedChip) {
        pinnedChip = null;
        showChip(null);
      }
    });
  }

  // 4. Founder Wall Mobile (Accordion with dimming of inactive rows)
  const founderAccList = document.getElementById("founder-accordion-list");
  if (founderAccList) {
    founderAccList.addEventListener("click", (e) => {
      const btn = e.target.closest(".founder-acc-btn");
      if (!btn) return;
      const item = btn.closest(".founder-acc-item");
      if (!item) return;
      const wasOpen = item.classList.contains("is-open");

      // Close others for crisp single-focus dimming like live site
      founderAccList.querySelectorAll(".founder-acc-item.is-open").forEach((other) => {
        if (other !== item) {
          other.classList.remove("is-open");
          const ob = other.querySelector(".founder-acc-btn");
          if (ob) ob.setAttribute("aria-expanded", "false");
        }
      });

      item.classList.toggle("is-open", !wasOpen);
      btn.setAttribute("aria-expanded", String(!wasOpen));
      founderAccList.classList.toggle("has-open", !wasOpen);
    });
  }
})();
