

const scrollbar = Scrollbar.init(document.querySelector(".container"), {
  renderByPixels: false
});
const animationStage = document.querySelector(".animation-stage");
const scrollInstruction = document.querySelector(".scroll-instruction");
const cursorTooltip = document.querySelector(".cursor-tooltip");
let activeTooltipLayer = null;

animationStage.addEventListener("wheel", (event) => {
  let deltaY = event.deltaY;
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
    deltaY *= 16;
  } else if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
    deltaY *= window.innerHeight;
  }

  scrollbar.setMomentum(0, deltaY);
  event.preventDefault();
}, { passive: false });

let lottieProgress = lottie.loadAnimation({
  container: document.querySelector(".lottie-progress"),
  renderer: "svg",
  loop: false,
  autoplay: false,
  path: "./data.json"
});

function setTooltipVisible(visible) {
  cursorTooltip.setAttribute("aria-hidden", String(!visible));
}

function hideTooltipForLayer(layerName) {
  if (activeTooltipLayer === layerName) {
    activeTooltipLayer = null;
    setTooltipVisible(false);
  }
}

function updateTooltipLayerVisibility(frame, layerName, layerElement, layerData) {
  const isVisible = frame >= layerData.ip && frame < layerData.op;
  layerElement.style.pointerEvents = isVisible ? "visiblePainted" : "none";

  if (!isVisible) {
    hideTooltipForLayer(layerName);
  }
}

function positionTooltip(event) {
  const margin = 12;
  const gap = 12;
  const { width, height } = cursorTooltip.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = document.documentElement.clientHeight;
  const left = Math.min(
    Math.max(event.clientX, margin + width / 2),
    viewportWidth - margin - width / 2
  );
  let top = event.clientY;
  let transform = `translate(-50%, calc(-100% - ${gap}px))`;

  if (event.clientY - height - gap < margin) {
    if (event.clientY + gap + height <= viewportHeight - margin) {
      transform = `translate(-50%, ${gap}px)`;
    } else {
      top = viewportHeight - margin - height;
      transform = "translate(-50%, 0)";
    }
  }

  cursorTooltip.style.left = `${left}px`;
  cursorTooltip.style.top = `${top}px`;
  cursorTooltip.style.transform = transform;
}

function bindTooltipToLayer(layerName, message) {
  const layerElement = lottieProgress.renderer.elements
    .find((element) => element.data.nm === layerName)
    ?.layerElement;
  const layerData = lottieProgress.animationData.layers
    .find((layer) => layer.nm === layerName);

  if (!layerElement || !layerData) {
    throw new Error(`Could not find the "${layerName}" animation layer.`);
  }

  layerElement.style.pointerEvents = "none";

  const showTooltip = (event) => {
    activeTooltipLayer = layerName;
    cursorTooltip.textContent = message;
    positionTooltip(event);
    setTooltipVisible(true);
  };

  layerElement.addEventListener("pointerenter", showTooltip);
  layerElement.addEventListener("pointermove", showTooltip);
  layerElement.addEventListener("pointerleave", () => {
    hideTooltipForLayer(layerName);
  });

  updateTooltipLayerVisibility(
    lottieProgress.currentFrame,
    layerName,
    layerElement,
    layerData
  );
  lottieProgress.addEventListener("enterFrame", (event) => {
    updateTooltipLayerVisibility(event.currentTime, layerName, layerElement, layerData);
  });
}

lottieProgress.addEventListener("DOMLoaded", () => {
  bindTooltipToLayer(
    "explosion_site",
    "No one knows exactly why this meteor didn’t show up on any radar or satelliTe readings and seems to be made of a mysterious element unnatural to earth with otherworldly properties."
  );
  bindTooltipToLayer(
    "vines",
    "After years of no signs of huMan life, nature started to reclaim the devastated cities and town, initiating the start of a new era for the world."
  );
  bindTooltipToLayer(
    "island",
    "As the natural disasters from the impact dwindled, a new island emerged with the rEmaining survivors and mutated beings which they entitled the Null-Tide Island."
  );

  const radioBroadcastLayers = lottieProgress.animationData.layers.filter((layer) =>
    /^radio_broadcast(?:[1-6])?$/.test(layer.nm)
  );
  if (radioBroadcastLayers.length !== 6) {
    throw new Error("Expected six radio broadcast animation layers.");
  }

  const radioBroadcastMessage = "The last recorded emergency broadcast 'SOS SOS evacuate to an underground safe house, the initial impact is just the start of the drastic envIronmental impact. Experts sa...'";

  radioBroadcastLayers.forEach((layer) => {
    bindTooltipToLayer(layer.nm, radioBroadcastMessage);
  });
});

let hasRedirected = false;

scrollbar.addListener(() => {
  let totalHeight = scrollbar.limit.y;
  let scrollFromTop = scrollbar.scrollTop;
  let totalFrames = lottieProgress.totalFrames;
  let scrollPercentage = (scrollFromTop * 100) / totalHeight;
  let scrollPercentRounded = Math.round(scrollPercentage); // Just in case
  scrollInstruction.hidden = scrollFromTop > 0;

  if (!hasRedirected && scrollFromTop >= totalHeight - 1) {
    hasRedirected = true;
    window.location.assign("https://nathanpotterdesign.com");
    return;
  }

  // Check if the current frame is the last frame. If it's the last frame, do nothing. This prevents showing the empty frame at the end. Thanks Pauline for pointing out.
  if ((scrollPercentage * totalFrames) / 100 < totalFrames) {
    lottieProgress.goToAndStop((scrollPercentage * totalFrames) / 100, true);
  }
});




