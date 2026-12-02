/* ============================================================
   The Royal Gateway — invitation engine
   All content is read from data/invitation.json
   ============================================================ */

(function () {
  "use strict";

  const DATA_URL = "data/invitation.json";
  const state = { data: null, active: 0, galleryCount: 0 };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const get = (obj, path) =>
    path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

  const setText = (el, text) => {
    if (el && text !== undefined && text !== null) el.textContent = text;
  };

  const escapeHtml = (value) =>
    String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  /* ------------------------------------------------------------
     Boot
     ------------------------------------------------------------ */

  async function boot() {
    let data;
    try {
      const res = await fetch(DATA_URL, { cache: "no-cache" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      data = await res.json();
    } catch (error) {
      console.error("Could not load " + DATA_URL, error);
      showDataError();
      return;
    }

    state.data = data;
    document.title = `${data.couple.groomName} & ${data.couple.brideName} — Wedding Invitation`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", data.couple.welcomeMessage || "");

    bindText(data);
    splitLetterElements();

    renderCouple(data);
    renderStory(data);
    renderFamily(data);
    renderEvents(data);
    renderGallery(data);
    renderVenues(data);
    renderRsvp(data);
    renderWishes(data);
    renderContacts(data);

    applySettings(data);
    setupGate(data);
    setupPetals(data);
    setupReveals();
    setupCountdown(data);
    setupScratch(data);
    setupGallery(data);
    setupTimeline();
    setupScrollChrome();
    setupMusic(data);
    setupRsvpForm(data);
    setupWishForm(data);
    setupHashtag(data);
  }

  function showDataError() {
    const gate = $("#gate");
    if (!gate) return;
    const box = document.createElement("div");
    box.style.cssText =
      "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:20;max-width:22rem;padding:1.2rem 1.4rem;border-radius:.8rem;background:#fff9eb;color:#6d0a1d;font-family:system-ui,sans-serif;font-size:.82rem;line-height:1.5;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.4)";
    box.innerHTML =
      "<strong style='display:block;margin-bottom:.35rem'>Invitation data not loaded</strong>" +
      "Please serve this folder over HTTP (for example <code>python -m http.server</code> or <code>npx serve</code>) so that <code>data/invitation.json</code> can be read. Opening index.html straight from disk blocks local file requests.";
    gate.appendChild(box);
  }

  /* ------------------------------------------------------------
     Text binding
     ------------------------------------------------------------ */

  function bindText(data) {
    $$("[data-bind]").forEach((el) => {
      const value = get(data, el.getAttribute("data-bind"));
      if (value !== undefined && value !== null) el.textContent = value;
    });
    $$("[data-bind-placeholder]").forEach((el) => {
      const value = get(data, el.getAttribute("data-bind-placeholder"));
      if (value) el.setAttribute("placeholder", value);
    });
    const hashtag = $("#hashtagText");
    if (hashtag && data.couple.hashtag) hashtag.textContent = data.couple.hashtag;
  }

  function splitLetterElements() {
    $$("[data-letters]").forEach((el) => {
      if (!el.closest(".hero")) el.setAttribute("data-reveal", "");
      const text = el.textContent.trim();
      const words = text.split(/\s+/);
      el.textContent = "";
      let index = 0;
      words.forEach((word, w) => {
        const wrap = document.createElement("span");
        wrap.style.display = "inline-block";
        wrap.style.whiteSpace = "nowrap";
        Array.from(word).forEach((char) => {
          const span = document.createElement("span");
          span.className = "letter";
          span.textContent = char;
          span.style.transitionDelay = 60 + index * 45 + "ms";
          wrap.appendChild(span);
          index += 1;
        });
        el.appendChild(wrap);
        if (w < words.length - 1) el.appendChild(document.createTextNode(" "));
        index += 0;
      });
    });
  }

  /* ------------------------------------------------------------
     Jharokha (painted palace window) portraits
     ------------------------------------------------------------ */

  let frameCounter = 0;

  const ARCH_CLIP =
    "M0 1 L0 0.32 C0 0.24 0.15 0.15 0.30 0.09 C0.40 0.05 0.45 0 0.5 0 C0.55 0 0.60 0.05 0.70 0.09 C0.85 0.15 1 0.24 1 0.32 L1 1 Z";

  const ARCH_BODY =
    "M17 118 L17 47 C17 39 22 32 28 26 C34 20 42 15 50 15 C58 15 66 20 72 26 C78 32 83 39 83 47 L83 118 Z";

  function mirrorShapes(id) {
    const shapes = [];
    const diamond = (x, y) =>
      `<path d="M${x} ${y - 1.9} L${x + 1.5} ${y} L${x} ${y + 1.9} L${x - 1.5} ${y} Z" fill="url(#mirror-${id})" stroke="#fffdf4" stroke-width=".28" opacity=".92"/>`;
    for (let y = 51; y <= 113; y += 6.2) {
      shapes.push(diamond(9.4, y), diamond(90.6, y));
    }
    for (let x = 11.5; x <= 89; x += 6.2) shapes.push(diamond(x, 122.5));
    return shapes.join("");
  }

  function jharokha(opts) {
    const id = "arch" + ++frameCounter;
    const focus = opts.focus ? opts.focus.split(" ")[0] : "50%";
    const focusY = opts.focus ? (opts.focus.split(" ")[1] || "50%") : "50%";
    return `
      <div class="jharokha">
        <div class="jharokha-photo" style="--clip:url(#${id})">
          <div class="jharokha-zoom" style="--fx:${focus};--fy:${focusY}">
            <img src="${escapeHtml(opts.src)}" alt="${escapeHtml(opts.alt || "")}" loading="lazy" decoding="async" style="--zoom:${opts.zoom || 1.04};object-position:${focus} ${focusY}">
          </div>
        </div>
        <svg class="jharokha-frame" viewBox="0 0 100 129.5" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id="${id}" clipPathUnits="objectBoundingBox"><path d="${ARCH_CLIP}"></path></clipPath>
            <linearGradient id="paint-${id}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.34" stop-color="#2f6fd6"></stop>
              <stop offset="0.34" stop-color="#f8c21b"></stop>
            </linearGradient>
            <pattern id="dots-${id}" width="5.2" height="5.2" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.85" fill="#fff6dd" opacity=".85"></circle>
            </pattern>
            <linearGradient id="mirror-${id}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffffff"></stop>
              <stop offset="45%" stop-color="#c9d3dc"></stop>
              <stop offset="55%" stop-color="#8796a3"></stop>
              <stop offset="100%" stop-color="#eef3f7"></stop>
            </linearGradient>
          </defs>
          <path fill-rule="evenodd" fill="url(#paint-${id})" d="M0 0 H100 V129.5 H0 Z ${ARCH_BODY}"></path>
          <path fill-rule="evenodd" fill="url(#dots-${id})" opacity=".55" d="M0 0 H100 V129.5 H0 Z ${ARCH_BODY}"></path>
          <rect x="4" y="4" width="92" height="121.5" rx="1" fill="none" stroke="#fffdf4" stroke-width=".7"></rect>
          <line x1="4" y1="47" x2="14" y2="47" stroke="#fffdf4" stroke-width=".6"></line>
          <line x1="86" y1="47" x2="96" y2="47" stroke="#fffdf4" stroke-width=".6"></line>
          <path d="${ARCH_BODY}" fill="none" stroke="#c98a00" stroke-width="3.4"></path>
          <path d="${ARCH_BODY}" fill="none" stroke="#fffdf4" stroke-width=".6"></path>
          <path d="${ARCH_BODY}" fill="none" stroke="#fffdf4" stroke-width="1.25" stroke-linecap="round" stroke-dasharray="0 2.4"></path>
          <path d="M18 9.5 Q 28 4 38 8.5 Q 42 10.5 44 7" fill="none" stroke="#fffdf4" stroke-width=".8" stroke-linecap="round" stroke-dasharray="0 1.8"></path>
          <path d="M82 9.5 Q 72 4 62 8.5 Q 58 10.5 56 7" fill="none" stroke="#fffdf4" stroke-width=".8" stroke-linecap="round" stroke-dasharray="0 1.8"></path>
          <circle cx="50" cy="7.5" r="1.6" fill="#fffdf4"></circle>
          <circle cx="50" cy="7.5" r="0.75" fill="#ef4f7e"></circle>
          <circle cx="50" cy="119.5" r="1.1" fill="#fffdf4" opacity=".85"></circle>
          ${mirrorShapes(id)}
        </svg>
      </div>`;
  }

  /* ------------------------------------------------------------
     Couple
     ------------------------------------------------------------ */

  function renderCouple(data) {
    const groom = $('[data-person="groom"]');
    const bride = $('[data-person="bride"]');
    if (!groom || !bride) return;

    groom.innerHTML =
      jharokha({
        src: data.media.heroImage || "assets/images/gallery/couple.jpg",
        alt: data.couple.groomFullName,
        focus: "81% 26%",
        zoom: 1.85
      }) +
      `<p class="couple-label">${escapeHtml(data.families.groomLabel)}</p>
       <h3 class="couple-name">${escapeHtml(data.couple.groomFullName)}</h3>
       <p class="couple-parents">${escapeHtml(data.families.groomParentsLabel)} ${escapeHtml(data.families.groomParents)}</p>`;

    bride.innerHTML =
      jharokha({
        src: data.media.heroImage || "assets/images/gallery/couple.jpg",
        alt: data.couple.brideFullName,
        focus: "19% 34%",
        zoom: 1.85
      }) +
      `<p class="couple-label">${escapeHtml(data.families.brideLabel)}</p>
       <h3 class="couple-name">${escapeHtml(data.couple.brideFullName)}</h3>
       <p class="couple-parents">${escapeHtml(data.families.brideParentsLabel)} ${escapeHtml(data.families.brideParents)}</p>`;
  }

  /* ------------------------------------------------------------
     Love story
     ------------------------------------------------------------ */

  function renderStory(data) {
    const list = $("#storyList");
    if (!list) return;
    list.innerHTML = (data.story || [])
      .map(
        (item, i) => `
      <li class="story-item" data-reveal>
        <div class="story-photo">
          ${jharokha({ src: item.image, alt: item.title, focus: item.focus || "50% 50%" })}
        </div>
        <div class="story-copy">
          <span class="story-year">${escapeHtml(item.year || "")}</span>
          <p class="story-date">${escapeHtml(item.date || "")}</p>
          <h3 class="story-title">${escapeHtml(item.title || "")}</h3>
          <span class="story-rule" aria-hidden="true"></span>
          <p class="story-text">${escapeHtml(item.description || "")}</p>
        </div>
      </li>`
      )
      .join("");
  }

  /* ------------------------------------------------------------
     Family
     ------------------------------------------------------------ */

  function familyCard(member, side, photo) {
    const portrait = member.image || photo;
    const words = String(member.name).split(/\s+/);
    const letters = words
      .map(
        (word) =>
          `<span class="word">${Array.from(word)
            .map(
              (char, i) =>
                `<span class="letter" style="transition-delay:${40 + i * 45}ms">${escapeHtml(char)}</span>`
            )
            .join("")}</span>`
      )
      .join(" ");
    return `
      <div class="family-card" data-reveal>
        ${jharokha({ src: portrait, alt: member.name, focus: "50% 26%", zoom: 1.02 })}
        <span class="family-badge">${escapeHtml(member.role)}</span>
        <h4 class="family-name">${letters}</h4>
      </div>`;
  }

  function renderFamily(data) {
    const members = (data.families && data.families.members) || { groom: [], bride: [] };
    const groomWrap = $("#familyGroom");
    const brideWrap = $("#familyBride");
    if (groomWrap) {
      groomWrap.innerHTML = (members.groom || [])
        .map((m) => familyCard(m, "groom", "assets/images/family-man.webp"))
        .join("");
    }
    if (brideWrap) {
      brideWrap.innerHTML = (members.bride || [])
        .map((m) => familyCard(m, "bride", "assets/images/family-woman.webp"))
        .join("");
    }
  }

  /* ------------------------------------------------------------
     Festivities — velvet scrolls
     ------------------------------------------------------------ */

  function renderEvents(data) {
    const list = $("#eventsList");
    if (!list) return;
    const label = data.labels || {};
    const events = (data.events || []).filter((ev) => ev.enabled !== false);

    list.innerHTML = events
      .map(
        (ev, i) => `
      <li class="timeline-item">
        <span class="timeline-dot" aria-hidden="true"></span>
        <p class="timeline-date">${escapeHtml(ev.displayDate || "")}</p>
        <div class="timeline-body">
          <article class="scrollcard" data-scrollcard>
            <div class="scroll-interior">
              <img class="body" src="assets/images/scroll/body.webp" alt="">
              <div class="scroll-content">
                <p class="ev-no">${escapeHtml(label.eventWord || "Event")} ${i + 1}</p>
                <span class="ev-emoji" aria-hidden="true">${escapeHtml(ev.emoji || "❖")}</span>
                <h3>${escapeHtml(ev.name)}</h3>
                ${ev.note ? `<p class="ev-note">${escapeHtml(ev.note)}</p>` : ""}
                <div class="ev-rule" aria-hidden="true">❖</div>
                <p class="ev-meta">${escapeHtml(ev.displayDate || "")}</p>
                <p class="ev-meta">${escapeHtml(ev.time || "")}</p>
                ${ev.venue ? `<p class="ev-meta ev-venue">${escapeHtml(ev.venue)}</p>` : ""}
                ${
                  ev.dressCode
                    ? `<div class="ev-dress"><small>${escapeHtml(label.dressCodeLabel || "Dress code")}</small><b>${escapeHtml(ev.dressCode)}</b></div>`
                    : ""
                }
              </div>
            </div>
            <img class="scroll-top" src="assets/images/scroll/top.webp" alt="">
            <img class="scroll-bottom" src="assets/images/scroll/bottom.webp" alt="">
          </article>
        </div>
      </li>`
      )
      .join("");
  }

  /* ------------------------------------------------------------
     Gallery
     ------------------------------------------------------------ */

  function renderGallery(data) {
    const track = $("#galleryTrack");
    const thumbs = $("#galleryThumbs");
    if (!track || !thumbs) return;
    const items = data.gallery || [];
    state.galleryCount = items.length;

    track.querySelectorAll(".gallery-slide").forEach((el) => el.remove());

    items.forEach((item, i) => {
      const slide = document.createElement("div");
      slide.className = "gallery-slide";
      slide.innerHTML = `
        <div class="gallery-slide-inner">
          <div class="gallery-frame">
            <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.caption || "")}" loading="lazy" decoding="async" style="object-position:${escapeHtml(item.focus || "50% 50%")}">
          </div>
        </div>`;
      slide.addEventListener("click", () => {
        if (i !== state.active) setGallery(i);
      });
      track.appendChild(slide);

      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.className = "thumb";
      thumb.setAttribute("aria-label", item.caption || "Photo " + (i + 1));
      thumb.innerHTML = `<img src="${escapeHtml(item.src)}" alt="" loading="lazy">`;
      thumb.addEventListener("click", () => setGallery(i));
      thumbs.appendChild(thumb);
    });

    setGallery(0, true);
  }

  function setGallery(index, instant) {
    const n = state.galleryCount;
    if (!n) return;
    state.active = ((index % n) + n) % n;
    const slides = $$(".gallery-slide");
    slides.forEach((slide, i) => {
      let d = i - state.active;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const abs = Math.abs(d);
      const inner = slide.querySelector(".gallery-slide-inner");
      if (abs > 3) {
        slide.style.opacity = "0";
        slide.style.zIndex = "1";
        slide.style.pointerEvents = "none";
        slide.style.transform = `translateX(calc(-50% + ${d * 100}%))`;
        if (inner) inner.style.transform = "translateZ(-380px) scale(.8)";
        return;
      }
      const rotate = Math.max(-80, Math.min(80, -d * 32));
      const depth = -Math.min(abs, 3) * 140;
      const scale = abs === 0 ? 1 : abs === 1 ? 0.88 : 0.82;
      const opacity = abs === 0 ? 1 : abs === 1 ? 0.6 : abs === 2 ? 0.18 : 0;
      slide.style.transform = `translateX(calc(-50% + ${d * 100}%))`;
      slide.style.zIndex = String(10 - abs * 3);
      slide.style.opacity = String(opacity);
      slide.style.pointerEvents = abs <= 2 ? "auto" : "none";
      if (inner) {
        inner.style.transition = instant
          ? "none"
          : "transform .78s cubic-bezier(.22,.75,.25,1), opacity .6s ease";
        inner.style.transform = `translateZ(${depth}px) scale(${scale}) rotateY(${rotate}deg)`;
        inner.style.opacity = String(opacity);
      }
      if (instant && inner) requestAnimationFrame(() => (inner.style.transition = ""));
    });

    const data = state.data;
    if (data && data.gallery && data.gallery[state.active]) {
      setText($("#galleryCaption"), data.gallery[state.active].caption || "");
    }
    setText(
      $("#galleryCounter"),
      String(state.active + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0")
    );
    const bar = $("#galleryBar");
    if (bar) bar.style.transform = `scaleX(${(state.active + 1) / n})`;
    $$(".thumb").forEach((t, i) => {
      t.classList.toggle("is-active", i === state.active);
      t.setAttribute("aria-current", i === state.active ? "true" : "false");
    });
  }

  function setupGallery(data) {
    const stage = $("#galleryStage");
    if (!stage) return;
    const prev = $("#galleryPrev");
    const next = $("#galleryNext");
    if (prev) prev.addEventListener("click", () => setGallery(state.active - 1));
    if (next) next.addEventListener("click", () => setGallery(state.active + 1));

    let startX = null;
    let delta = 0;
    stage.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
      delta = 0;
      stage.classList.add("is-dragging");
    });
    stage.addEventListener("pointermove", (e) => {
      if (startX === null) return;
      delta = e.clientX - startX;
    });
    const finish = () => {
      if (startX === null) return;
      stage.classList.remove("is-dragging");
      if (Math.abs(delta) > 44) setGallery(state.active + (delta < 0 ? 1 : -1));
      startX = null;
      delta = 0;
    };
    stage.addEventListener("pointerup", finish);
    stage.addEventListener("pointercancel", finish);
    stage.addEventListener("pointerleave", finish);

    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") setGallery(state.active - 1);
      if (e.key === "ArrowRight") setGallery(state.active + 1);
    });
    stage.tabIndex = 0;

    if (reducedMotion) return;
    let auto = setInterval(() => {
      if (document.hidden) return;
      setGallery(state.active + 1);
    }, 6500);
    stage.addEventListener("pointerdown", () => clearInterval(auto), { once: true });
  }

  /* ------------------------------------------------------------
     Venues
     ------------------------------------------------------------ */

  function venueCard(venue, data) {
    const label = data.labels || {};
    const image = (data.events || []).find(
      (ev) => (ev.name || "").toLowerCase().indexOf(String(venue.celebration || "").toLowerCase()) === 0
    );
    const photo = image && image.image ? image.image : "assets/images/gallery/mandap.jpg";
    const map = venue.mapEmbedUrl && !/YOUR_|GOOGLE_MAPS_EMBED_URL/i.test(venue.mapEmbedUrl)
      ? `<div class="map-embed"><iframe src="${escapeHtml(venue.mapEmbedUrl)}" title="Map to ${escapeHtml(venue.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`
      : `<div class="mini-map">
           <span class="compass">N</span>
           <span class="pin"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"/></svg></span>
           <div class="map-caption"><strong>${escapeHtml(venue.venueName)}</strong><small>${escapeHtml(venue.address)}</small></div>
         </div>`;

    return `
      <article class="venue-card" data-reveal>
        <div class="venue-inner">
          <div class="venue-border" aria-hidden="true"></div>
          <div class="venue-border-inner" aria-hidden="true"></div>
          <span class="venue-gem tl" aria-hidden="true"></span>
          <span class="venue-gem tr" aria-hidden="true"></span>
          <span class="venue-gem bl" aria-hidden="true"></span>
          <span class="venue-gem br" aria-hidden="true"></span>
          <div class="venue-content">
            <div class="venue-visual">
              <img src="${escapeHtml(photo)}" alt="${escapeHtml(venue.venueName)}" loading="lazy" decoding="async">
            </div>
            <div class="venue-copy">
              <p class="venue-join">${escapeHtml(label.joinUsAt || "Join us at")}</p>
              <h3 class="venue-name">${escapeHtml(venue.venueName)}</h3>
              <div class="venue-orn" aria-hidden="true">❖</div>
              <p class="venue-celebration">${escapeHtml(label.celebrationLabel || "Celebration")}</p>
              <h4>${escapeHtml(venue.celebration || "")}</h4>
              <dl class="venue-meta">
                <div><dt>${escapeHtml(label.addressLabel || "Address")}</dt><dd>${escapeHtml(venue.address)}</dd></div>
                <div><dt>${escapeHtml(label.dateLabel || "Date")}</dt><dd>${escapeHtml(venue.date)}</dd></div>
                <div><dt>${escapeHtml(label.timeLabel || "Time")}</dt><dd>${escapeHtml(venue.time)}</dd></div>
              </dl>
              <div class="venue-actions">
                <a class="btn-gold" href="${escapeHtml(venue.mapsUrl || "#")}" target="_blank" rel="noopener noreferrer">
                  ${escapeHtml(label.directionsLabel || "Get Directions")}
                </a>
              </div>
              ${map}
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderVenues(data) {
    const list = $("#venueList");
    if (!list) return;
    let venues = data.venues || [];
    if (!venues.length && data.venue) {
      venues = [
        {
          celebration: "Wedding",
          venueName: data.venue.name,
          address: data.venue.address,
          date: data.wedding.longDate || data.wedding.displayDate,
          time: data.wedding.time,
          mapsUrl: data.venue.googleMapsUrl,
          mapEmbedUrl: data.venue.mapEmbedUrl
        }
      ];
    }
    list.innerHTML = venues.map((v) => venueCard(v, data)).join("");
  }

  /* ------------------------------------------------------------
     RSVP
     ------------------------------------------------------------ */

  function renderRsvp(data) {
    const rsvp = data.rsvp || {};
    const seal = $("#rsvpSeal");
    if (seal && rsvp.eyebrow) seal.textContent = rsvp.eyebrow;

    const wrap = $("#attendGrid");
    if (wrap) {
      wrap.innerHTML = (rsvp.attendOptions || [])
        .map(
          (opt, i) => `
        <label class="attend-option">
          <input type="radio" name="attend" value="${escapeHtml(opt.value)}"${i === 0 ? " checked" : ""}>
          <span class="attend-face">
            <strong>${escapeHtml(opt.label)}</strong>
            ${opt.hint ? `<small>${escapeHtml(opt.hint)}</small>` : ""}
          </span>
        </label>`
        )
        .join("");
    }

    const guests = $("#rsvpGuests");
    if (guests) {
      const max = Number(rsvp.guestCount) || 5;
      guests.innerHTML = Array.from(
        { length: max },
        (_, i) => `<option value="${i + 1}">${i + 1}</option>`
      ).join("");
    }
  }

  function setupRsvpForm(data) {
    const form = $("#rsvpForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const note = $("#rsvpNote");
      const name = $("#rsvpName");
      const attend = form.querySelector('input[name="attend"]:checked');
      if (!name || !name.value.trim()) {
        if (name) name.focus();
        if (note) {
          note.textContent = "Please share your name first.";
          note.classList.add("is-visible");
        }
        return;
      }
      const payload = {
        name: name.value.trim(),
        attend: attend ? attend.value : "accept",
        guests: $("#rsvpGuests") ? $("#rsvpGuests").value : "1",
        message: $("#rsvpMessage") ? $("#rsvpMessage").value.trim() : "",
        at: new Date().toISOString()
      };
      try {
        const key = "rgw-rsvp-" + (data.couple.hashtag || "invitation");
        localStorage.setItem(key, JSON.stringify(payload));
      } catch (err) {
        /* storage is optional */
      }

      if (note) {
        note.textContent = data.rsvp.successMessage || "Thank you!";
        note.classList.add("is-visible");

        const number = String(
          data.rsvp.whatsappNumber || data.contact.whatsappNumber || ""
        ).replace(/[^\d]/g, "");
        if (data.rsvp.sendToWhatsApp && number) {
          const text =
            `RSVP — ${payload.name}\n` +
            `Attending: ${payload.attend === "accept" ? "Yes" : "No"}\n` +
            `Guests: ${payload.guests}` +
            (payload.message ? `\n\n${payload.message}` : "");
          const link = document.createElement("a");
          link.href = `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.className = "form-note-link";
          link.textContent = "Send on WhatsApp";
          note.appendChild(document.createElement("br"));
          note.appendChild(link);
        }
      }
      form.reset();
      const first = form.querySelector('input[name="attend"]');
      if (first) first.checked = true;
    });
  }

  /* ------------------------------------------------------------
     Wishes wall
     ------------------------------------------------------------ */

  function wishCard(wish, extra) {
    return `
      <article class="wish-card"${extra || ""}>
        <p class="wish-quote">“${escapeHtml(wish.message)}”</p>
        <p class="wish-by">— ${escapeHtml(wish.name)}${wish.relation ? `<small>${escapeHtml(wish.relation)}</small>` : ""}</p>
      </article>`;
  }

  function renderWishes(data) {
    const list = $("#wishList");
    if (!list) return;
    list.innerHTML = ((data.wishes && data.wishes.items) || []).map((w) => wishCard(w)).join("");
    let stored = [];
    try {
      stored = JSON.parse(localStorage.getItem("rgw-wishes") || "[]");
    } catch (err) {
      stored = [];
    }
    if (Array.isArray(stored) && stored.length) {
      list.insertAdjacentHTML("afterbegin", stored.map((w) => wishCard(w)).join(""));
    }
  }

  function setupWishForm(data) {
    const form = $("#wishForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#wishName");
      const relation = $("#wishRelation");
      const message = $("#wishMessage");
      const note = $("#wishNote");
      if (!name.value.trim() || !message.value.trim()) {
        if (note) {
          note.textContent = "Please add your name and a few words.";
          note.classList.add("is-visible");
        }
        return;
      }
      const wish = {
        name: name.value.trim(),
        relation: relation.value.trim(),
        message: message.value.trim()
      };
      const list = $("#wishList");
      if (list) list.insertAdjacentHTML("afterbegin", wishCard(wish));
      try {
        const stored = JSON.parse(localStorage.getItem("rgw-wishes") || "[]");
        stored.unshift(wish);
        localStorage.setItem("rgw-wishes", JSON.stringify(stored.slice(0, 40)));
      } catch (err) {
        /* storage is optional */
      }
      form.reset();
      if (note) {
        note.textContent = (data.wishes && data.wishes.thankYou) || "Thank you!";
        note.classList.add("is-visible");
      }
    });
  }

  /* ------------------------------------------------------------
     Contacts
     ------------------------------------------------------------ */

  function renderContacts(data) {
    const grid = $("#contactGrid");
    if (!grid) return;
    grid.innerHTML = (data.contacts || [])
      .map((person) => {
        const initials = String(person.name)
          .split(/\s+/)
          .map((w) => w.charAt(0))
          .join("")
          .slice(0, 2);
        const number = String(person.phone || "").replace(/\s/g, "");
        const wa = String(person.whatsapp || person.phone || "").replace(/[^\d]/g, "");
        return `
        <article class="contact-card" data-reveal>
          <div class="contact-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
          <div class="contact-main">
            <h3>${escapeHtml(person.name)}</h3>
            <p>${escapeHtml(person.role || "")}</p>
            <div class="contact-actions">
              <a class="btn-ghost" href="tel:${escapeHtml(number)}">${escapeHtml((data.labels && data.labels.callLabel) || "Call")}</a>
              <a class="btn-ghost" href="https://wa.me/${escapeHtml(wa)}" target="_blank" rel="noopener noreferrer">${escapeHtml((data.labels && data.labels.whatsappLabel) || "WhatsApp")}</a>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------
     Settings — hide what the couple turned off
     ------------------------------------------------------------ */

  function applySettings(data) {
    const s = data.settings || {};
    const hide = (sel, condition) => {
      if (condition) {
        const el = $(sel);
        if (el) el.hidden = true;
      }
    };
    hide("#countdown-block", s.showCountdown === false || data.wedding.countdownEnabled === false);
    hide("#scratch", s.showScratch === false || data.wedding.scratchEnabled === false);
    hide("#story", s.showStory === false);
    hide("#events", s.showEvents === false);
    hide("#gallery", s.showGallery === false);
    hide("#venues", s.showMap === false && s.showVenues === false);
    hide("#family", s.showFamilyDetails === false);
    hide("#rsvp", s.showRSVP === false || data.rsvp.enabled === false);
    hide("#wishes", s.showWishes === false);
    hide("#contact", s.showContacts === false);
  }

  /* ------------------------------------------------------------
     Gate
     ------------------------------------------------------------ */

  function setupGate(data) {
    const gate = $("#gate");
    const button = $("#gateOpen");
    if (!gate || !button) return;

    if (reducedMotion) {
      gate.remove();
      document.body.classList.remove("is-locked");
      $$(".hero-name").forEach((el) => el.classList.add("is-in"));
      return;
    }

    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      gate.classList.add("is-opening");
      const petals = $("#petals");
      if (petals && data.settings.showPetals !== false) petals.classList.add("is-live");
      $$(".hero-name").forEach((el) => el.classList.add("is-in"));

      window.setTimeout(() => {
        gate.classList.add("is-zooming");
        document.body.classList.remove("is-locked");
      }, 950);
      window.setTimeout(() => {
        gate.classList.add("is-leaving");
        document.getElementById("invitation").removeAttribute("aria-hidden");
        startMusic(data);
        revealVisible();
      }, 1900);
      window.setTimeout(() => {
        gate.remove();
        window.scrollTo(0, 0);
      }, 2650);
    };

    button.addEventListener("click", open);
    gate.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
    button.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------
     Petals + floating gold dust
     ------------------------------------------------------------ */

  function setupPetals(data) {
    if (reducedMotion) return;
    if (data.settings && data.settings.showPetals === false) return;
    const layer = $("#petals");
    if (!layer) return;

    const petalSVG = (id) => `
      <svg width="100%" height="100%" viewBox="0 0 24 24" aria-hidden="true" style="display:block;width:100%;height:100%">
        <defs>
          <radialGradient id="petal-${id}" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stop-color="#ff7f98"></stop>
            <stop offset="50%" stop-color="#e0244f"></stop>
            <stop offset="100%" stop-color="#8e0d2c"></stop>
          </radialGradient>
        </defs>
        <path d="M12 2 C 19 5 22 12 18 18 C 15 22 9 22 6 18 C 2 12 5 5 12 2 Z" fill="url(#petal-${id})"></path>
        <path d="M12 4 C 10 9 10 14 12 20" stroke="#ffd0da" stroke-width="0.8" fill="none" opacity="0.5"></path>
      </svg>`;

    let html = "";
    for (let i = 0; i < 14; i += 1) {
      const left = [0, 37, 74, 11, 48, 85, 22, 59, 96, 33, 70, 7, 44, 81][i];
      const size = 18 + (i % 6) * 4;
      const time = 12 + (i % 5) * 2;
      const delay = (i * 0.9).toFixed(1);
      const turn = i % 2 === 0 ? -300 : 300;
      const tumble = 3 + (i % 4);
      html += `<span class="petal" style="left:${left}%;width:${size}px;height:${size}px;--t:${time}s;--d:${delay}s;--rgw-turn:${turn}deg">
        <span style="--tt:${tumble}s">${petalSVG("p" + i)}</span>
      </span>`;
    }
    for (let i = 0; i < 10; i += 1) {
      html += `<span class="dust" style="left:${7 + i * 9}%;--t:${7 + (i % 5) * 1.6}s;--d:${(i * 0.55).toFixed(2)}s"></span>`;
    }
    layer.innerHTML = html;
  }

  /* ------------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------------ */

  let revealObserver;
  function setupReveals() {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      $$("[data-reveal]").forEach((el) => el.classList.add("is-in"));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    $$("[data-reveal]").forEach((el) => revealObserver.observe(el));
  }

  function revealVisible() {
    $$("[data-reveal]").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) el.classList.add("is-in");
    });
  }

  /* ------------------------------------------------------------
     Countdown
     ------------------------------------------------------------ */

  function setupCountdown(data) {
    const wrap = $("#countdown");
    if (!wrap) return;
    if (data.settings.showCountdown === false || data.wedding.countdownEnabled === false) return;
    const labels = data.labels || {};
    const target = new Date(data.wedding.dateTime || data.wedding.date + "T00:00:00");
    if (Number.isNaN(target.getTime())) return;

    wrap.innerHTML = [
      ["days", labels.days || "Days"],
      ["hours", labels.hours || "Hours"],
      ["minutes", labels.minutes || "Minutes"],
      ["seconds", labels.seconds || "Seconds"]
    ]
      .map(
        ([key, label], i) =>
          `<div class="count-cell" style="--t:${6 + i}s;--d:${i * 0.4}s"><b data-count="${key}">00</b><span>${escapeHtml(label)}</span></div>`
      )
      .join("");

    const fields = {
      days: $('[data-count="days"]'),
      hours: $('[data-count="hours"]'),
      minutes: $('[data-count="minutes"]'),
      seconds: $('[data-count="seconds"]')
    };

    const tick = () => {
      const diff = target.getTime() - Date.now();
      if (diff <= 0) {
        setText(fields.days, "00");
        setText(fields.hours, "00");
        setText(fields.minutes, "00");
        setText(fields.seconds, "00");
        return;
      }
      const total = Math.floor(diff / 1000);
      const days = Math.floor(total / 86400);
      const hours = Math.floor((total % 86400) / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const seconds = total % 60;
      setText(fields.days, String(days).padStart(2, "0"));
      setText(fields.hours, String(hours).padStart(2, "0"));
      setText(fields.minutes, String(minutes).padStart(2, "0"));
      setText(fields.seconds, String(seconds).padStart(2, "0"));
    };
    tick();
    window.setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------
     Scratch card
     ------------------------------------------------------------ */

  function setupScratch(data) {
    const card = $("#scratchCard");
    const canvas = $("#scratchCanvas");
    if (!card || !canvas) return;
    if (data.settings.showScratch === false || data.wedding.scratchEnabled === false) {
      card.closest("section").hidden = true;
      return;
    }

    const ctx = canvas.getContext("2d");
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let drawing = false;
    let revealed = false;
    let started = false;
    let strokes = 0;

    const paint = () => {
      const rect = card.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const w = canvas.width;
      const h = canvas.height;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#b16f23");
      grad.addColorStop(0.32, "#e2ae54");
      grad.addColorStop(0.5, "#f7dfa4");
      grad.addColorStop(0.68, "#d9a244");
      grad.addColorStop(1, "#a9661f");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // jali lattice
      const step = Math.max(22, w / 9);
      ctx.strokeStyle = "rgba(255, 249, 235, 0.38)";
      ctx.lineWidth = Math.max(1, dpr);
      for (let x = -h; x < w + h; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.lineTo(x + h, 0);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(255, 249, 235, 0.16)";
      for (let y = step / 2; y < h; y += step) {
        for (let x = step / 2; x < w; x += step) {
          ctx.beginPath();
          ctx.arc(x, y, Math.max(1.4, step * 0.07), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // inner frame
      ctx.strokeStyle = "rgba(255, 249, 235, 0.75)";
      ctx.lineWidth = 2 * dpr;
      const pad = 9 * dpr;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

      // wording
      ctx.fillStyle = "rgba(72, 30, 8, 0.82)";
      ctx.textAlign = "center";
      const mid = h / 2;
      ctx.font = `700 ${Math.round(w * 0.085)}px "Cinzel Decorative", serif`;
      ctx.fillText("SCRATCH", w / 2, mid - w * 0.03);
      ctx.font = `italic ${Math.round(w * 0.055)}px "Cormorant Garamond", serif`;
      ctx.fillStyle = "rgba(80, 38, 12, 0.7)";
      ctx.fillText("to reveal our date", w / 2, mid + w * 0.045);

      ctx.strokeStyle = "rgba(255, 249, 235, 0.6)";
      ctx.lineWidth = dpr;
      ctx.beginPath();
      ctx.moveTo(w / 2 - w * 0.16, mid + w * 0.085);
      ctx.lineTo(w / 2 + w * 0.16, mid + w * 0.085);
      ctx.stroke();

      ctx.globalCompositeOperation = "destination-out";
    };

    const revealAll = () => {
      if (revealed) return;
      revealed = true;
      canvas.style.transition = "opacity .7s ease";
      canvas.style.opacity = "0";
      card.classList.add("is-revealed");
      if ("vibrate" in navigator) navigator.vibrate(18);
    };

    const checkProgress = () => {
      if (revealed) return;
      const w = canvas.width;
      const h = canvas.height;
      const dataArr = ctx.getImageData(0, 0, w, h).data;
      let clear = 0;
      let total = 0;
      const stride = 16;
      for (let i = 3; i < dataArr.length; i += 4 * stride) {
        total += 1;
        if (dataArr[i] < 40) clear += 1;
      }
      if (total && clear / total > 0.45) revealAll();
    };

    const pos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const point = e.touches ? e.touches[0] : e;
      return {
        x: (point.clientX - rect.left) * dpr,
        y: (point.clientY - rect.top) * dpr
      };
    };

    const start = (e) => {
      if (revealed || e.button === 2) return;
      drawing = true;
      started = true;
      const p = pos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineWidth = Math.max(26, canvas.width * 0.075);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineTo(p.x + 0.1, p.y + 0.1);
      ctx.stroke();
      if (e.cancelable && e.type === "pointerdown") e.preventDefault();
    };

    const move = (e) => {
      if (!drawing || revealed) return;
      const p = pos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      strokes += 1;
      if (strokes % 14 === 0) checkProgress();
      if (e.cancelable) e.preventDefault();
    };

    const end = () => {
      if (!drawing) return;
      drawing = false;
      checkProgress();
    };

    canvas.addEventListener("pointerdown", start);
    canvas.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    canvas.addEventListener("pointerleave", end);
    const revealBtn = $("#scratchReveal");
    if (revealBtn) revealBtn.addEventListener("click", revealAll);

    paint();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!started) paint();
      });
    }

    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (started) return;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        paint();
      }, 220);
    });
  }

  /* ------------------------------------------------------------
     Timeline: unrolling scrolls + travelling camel
     ------------------------------------------------------------ */

  function setupTimeline() {
    const timeline = $("#timeline");
    if (!timeline) return;
    const cards = $$("[data-scrollcard]", timeline);
    const car = $("#timelineCar");
    const line = $("#timelineProgress");
    const items = $$(".timeline-item", timeline);
    if (!cards.length) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const start = vh * 0.94;
        const end = vh * 0.34;
        const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        card.style.setProperty("--p", p.toFixed(3));
      });

      const rect = timeline.getBoundingClientRect();
      const total = rect.height;
      const travelled = Math.min(1, Math.max(0, (vh * 0.55 - rect.top) / Math.max(1, total - vh * 0.3)));
      if (car) {
        const max = Math.max(0, total - car.offsetHeight - 8);
        car.style.transform = `translate(-50%, ${(travelled * max).toFixed(1)}px)`;
      }
      if (line) line.style.transform = `scaleY(${travelled.toFixed(3)})`;

      items.forEach((item) => {
        const r = item.getBoundingClientRect();
        item.classList.toggle("is-hot", r.top < vh * 0.6 && r.bottom > vh * 0.2);
      });
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ------------------------------------------------------------
     Scroll chrome (progress bar)
     ------------------------------------------------------------ */

  function setupScrollChrome() {
    const bar = $("#progress");
    if (!bar) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    };
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ------------------------------------------------------------
     Music
     ------------------------------------------------------------ */

  let audioEl = null;
  let musicWanted = false;

  function setupMusic(data) {
    const button = $("#musicBtn");
    audioEl = $("#bgMusic");
    if (!button || !audioEl) return;
    const src = data.media && data.media.backgroundMusic;
    if (data.settings.showMusic === false || !src) {
      button.hidden = true;
      return;
    }
    audioEl.src = src;
    button.hidden = false;
    if (data.media.musicTitle) button.title = data.media.musicTitle;

    const markPlaying = (playing) => {
      button.classList.toggle("is-playing", playing);
      button.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
    };

    button.addEventListener("click", () => {
      if (audioEl.paused) {
        audioEl.volume = 0.55;
        audioEl.play().then(() => {
          musicWanted = true;
          markPlaying(true);
        }).catch(() => {
          button.hidden = true;
        });
      } else {
        audioEl.pause();
        markPlaying(false);
      }
    });

    audioEl.addEventListener("error", () => { button.hidden = true; });
    audioEl.addEventListener("play", () => markPlaying(true));
    audioEl.addEventListener("pause", () => markPlaying(false));
    audioEl.setAttribute("preload", "metadata");
  }

  function startMusic(data) {
    if (!audioEl || !data.settings.showMusic) return;
    audioEl.volume = 0;
    audioEl.play().then(() => {
      musicWanted = true;
      const target = 0.5;
      let vol = 0;
      const fade = setInterval(() => {
        vol = Math.min(target, vol + 0.04);
        audioEl.volume = vol;
        if (vol >= target) clearInterval(fade);
      }, 120);
      const btn = $("#musicBtn");
      if (btn) {
        btn.classList.add("is-playing");
        btn.setAttribute("aria-label", "Pause background music");
      }
    }).catch(() => {
      // autoplay blocked or file missing — the button stays available
    });
  }

  /* ------------------------------------------------------------
     Hashtag copy
     ------------------------------------------------------------ */

  function setupHashtag(data) {
    const button = $("#hashtagBtn");
    if (!button) return;
    button.addEventListener("click", () => {
      const tag = data.couple.hashtag || "";
      const done = () => {
        const note = $("#copyNote");
        if (note) note.textContent = "Hashtag copied";
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(tag).then(done).catch(done);
      } else {
        const input = document.createElement("textarea");
        input.value = tag;
        document.body.appendChild(input);
        input.select();
        try { document.execCommand("copy"); } catch (err) { /* ignore */ }
        document.body.removeChild(input);
        done();
      }
    });
  }

  window.addEventListener("pageshow", (event) => {
    // If the browser restored a half-played gate from the back/forward cache, start clean.
    if (event.persisted) window.location.reload();
  });

  document.addEventListener("DOMContentLoaded", boot);
})();
