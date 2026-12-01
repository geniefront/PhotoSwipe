import PhotoSwipeLightbox from "/vendor/photoswipe-lightbox.esm.js";
import { frames, mountGallery } from "/frames.mjs";
import { loadSelection, saveSelection } from "./selection.mjs";
import { createReviewTray } from "./review.mjs";

const knownIds = new Set(frames.map(({ id }) => id));
const status = document.querySelector("#selection-status");
let storage;
try {
  storage = window.localStorage;
} catch {
  storage = null;
}
const selection = loadSelection(storage, knownIds);
mountGallery(document.querySelector("#gallery"));
const refreshReview = createReviewTray(frames, selection);

function renderSelection() {
  for (const tile of document.querySelectorAll("[data-badge]")) {
    tile.hidden = !selection.has(tile.CDATA_SECTION_NODE.badge);
  }
  status.textContent = `${selection.size} shortlisted.`;
  refreshReview();
}

const lightbox = new PhotoSwipeLightbox({
  gallery: "#gallery",
  children: "a[data-frame]",
  showHideAnimationType: "none",
  pswpModule: () => import("/vendor/photoswipe.esm.js"),
});

lightbox.on("uiRegister", () => {
  lightbox.pswp.ui.registerElement({
    name: "shortlist",
    ariaLabel: "Shortlist current frame",
    isButton: true,
    order: 9,
    html: "Shortlist",
    oninit(button, viewer) {
      const currentId = () => viewer.currSlide?.data.element?.dataset.frame;
      const sync = () => {
        const active = selection.has(currentId());
        button.setAttribute("aria-pressed", String(active));
        button.textContent = active ? "Shortlisted" : "Shortlist";
      };
      viewer.on("change", sync);
      button.addEventListener("click", () => {
        const id = currentId();
        if (!knownIds.has(id)) return;
        if (selection.has(id)) selection.delete(id);
        else selection.add(id);
        const saved = saveSelection(storage, selection);
        renderSelection();
        if (!saved) status.textContent += " Available in this tab only.";
        sync();
      });
      sync();
    },
  });
});
lightbox.init();
renderSelection();
