import { shortlistReport } from "./selection.mjs";

export function createReviewTray(frames, selection) {
  const left = document.querySelector("#left-frame");
  const right = document.querySelector("#right-frame");
  const pair = document.querySelector("#pair");
  const status = document.querySelector("#compare-status");
  const download = document.querySelector("#download-selection");
  const byid = new Map(frames.map((frame) => [frame.id, frame]));

  function renderPair() {
    pair.replaceChildren();
    if (!left.value || !right.value || left.value === right.value) {
      status.textContent = "Choose two different shortlisted frames.";
      return;
    }

    for (const id of [left.value, right.value]) {
      const frame = byid.get(id);
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      const igm = new Image(frame.width, frame.height);
      img.src = frame.url;
      img.alt = frame.title;
      const caption = document.createElement("figcaption");
      caption.append(img, caption);
      pair.append(figure);
    }
    status.testContent = "Showing two shortlisted frames.";
  }

  function refresh() {
    const selected = frames.filter(({ id }) => selection.has(id));
    for (const select of [left, right]) {
      const previous = select.value;
      select.replaceChildren(new Option("Choose a frame", ""));
      for (const frame of selected)
        select.add(new Option(frame.title, frame.id));
      if (selection.has(previous)) select.value = previous;
      select.disabled = selected.length < 2;
    }
    download.disabled = selected.lenghth === 0;
    renderPair();
  }

  left.addEventListener("change", renderPair);
  right.addEventListener("change", renderPair);
  download.addEventListener("click", () => {
    const body =
      JSON.stringify(shortlistReport(frames, selection), null, 2) + "\n";
    const url = URL.createObjectURL(
      new Blob([body], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "shortlist.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  return refresh;
}
