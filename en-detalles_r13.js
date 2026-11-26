(() => {
  const story = document.querySelector("#ADVIENTO .advent-story");
  if (!story) return;
  const image = story.querySelector("img");
  const source = story.querySelector("source");
  const button = story.querySelector("button");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const gif = image.getAttribute("src");
  const still = image.dataset.poster;

  function showStill(active) {
    image.setAttribute("src", active ? still : gif);
    source.media = active ? "all" : "print";
    button.toggleAttribute("data-still", active);
    button.setAttribute("aria-label", active ? "Play Advent animation" : "Show Advent still");
  }

  showStill(reducedMotion.matches);
  button.hidden = false;
  button.addEventListener("click", () => showStill(!button.hasAttribute("data-still")));
  reducedMotion.addEventListener("change", event => showStill(event.matches));
})();
