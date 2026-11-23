(function () {
  const style = document.createElement("style");
  style.textContent = `
    .cursor-halo,
    .cursor-trail {
      position: fixed;
      top: 0;
      left: 0;
      border-radius: 50%;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.25s ease;
    }

    .cursor-halo {
      width: 180px;
      height: 180px;
      z-index: 9999;
      background: radial-gradient(circle, rgba(189, 101, 255, 0.22) 0%, rgba(189, 101, 255, 0.08) 35%, transparent 70%);
      filter: blur(2px);
      mix-blend-mode: screen;
    }

    .cursor-trail {
      width: 54px;
      height: 54px;
      z-index: 9998;
      border: 2px solid rgba(215, 156, 255, 0.8);
      box-shadow: 0 0 12px rgba(189, 101, 255, 0.8), 0 0 28px rgba(189, 101, 255, 0.38);
    }

    .cursor-halo.is-visible,
    .cursor-trail.is-visible {
      opacity: 1;
    }

    @media (pointer: coarse), (prefers-reduced-motion: reduce) {
      .cursor-halo,
      .cursor-trail {
        display: none;
      }
    }
  `;
  document.head.appendChild(style);

  const halo = document.createElement("div");
  halo.className = "cursor-halo";
  halo.setAttribute("aria-hidden", "true");

  const trail = document.createElement("div");
  trail.className = "cursor-trail";
  trail.setAttribute("aria-hidden", "true");

  document.body.append(halo, trail);

  let haloX = 0;
  let haloY = 0;
  let trailX = 0;
  let trailY = 0;
  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    halo.classList.add("is-visible");
    trail.classList.add("is-visible");
  });

  document.addEventListener("pointerleave", () => {
    halo.classList.remove("is-visible");
    trail.classList.remove("is-visible");
  });

  function animate() {
    haloX += (pointerX - haloX) * 0.12;
    haloY += (pointerY - haloY) * 0.12;
    trailX += (pointerX - trailX) * 0.055;
    trailY += (pointerY - trailY) * 0.055;

    halo.style.transform = `translate(${haloX}px, ${haloY}px) translate(-50%, -50%)`;
    trail.style.transform = `translate(${trailX}px, ${trailY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animate);
  }

  animate();
})();
