/* ============ 1s44c.com — interactions ============ */

// ---------- terminal typing ----------
const TERM_LINES = [
  { prompt: true, text: "whoami" },
  { out: "isaac rallo — developer & entrepreneur" },
  { prompt: true, text: "cat ./now" },
  { out: "> shipping <hl>thingery.dev</hl> — open item DB + MCP server" },
  { out: "> running a fleet of AI agents (paperclip)" },
  { out: "> venice, italy — UTC+1" },
  { prompt: true, text: "ls ventures/" },
  { out: "<hl>noctis/</hl>  <hl>thingery/</hl>  <hl>2eeet/</hl>  <hl>plutohash/</hl>  <hl>agent-fleet/</hl>" },
];

function buildLine(line) {
  const span = document.createElement("span");
  if (line.prompt) {
    span.innerHTML =
      '<span class="prompt">isaac@1s44c</span><span class="out"> ~ % </span>' +
      '<span class="cmd"></span>';
    span.dataset.cmd = line.text;
  } else {
    span.className = "out";
    span.dataset.out = line.out;
  }
  return span;
}

function initTerminal() {
  const body = document.getElementById("termBody");
  if (!body) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cursor = document.createElement("span");
  cursor.className = "term-cursor";

  if (reduce) {
    TERM_LINES.forEach((line) => {
      const el = buildLine(line);
      if (line.prompt) el.querySelector(".cmd").textContent = line.text;
      else el.innerHTML = line.out;
      body.appendChild(el);
    });
    (body.lastElementChild || body).appendChild(cursor);
    return;
  }

  let li = 0;
  function nextLine() {
    if (li >= TERM_LINES.length) {
      (body.lastElementChild || body).appendChild(cursor);
      return;
    }
    const line = TERM_LINES[li++];
    const el = buildLine(line);
    body.appendChild(el);

    if (line.prompt) {
      // type the command char by char
      const cmdEl = el.querySelector(".cmd");
      let ci = 0;
      (function typeChar() {
        if (ci <= line.text.length) {
          cmdEl.textContent = line.text.slice(0, ci++);
          setTimeout(typeChar, 34 + Math.random() * 40);
        } else {
          setTimeout(nextLine, 260);
        }
      })();
    } else {
      // output appears at once, then a short pause
      el.innerHTML = line.out;
      setTimeout(nextLine, 170);
    }
  }

  // start when terminal is visible
  const term = document.getElementById("terminal");
  const io = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        io.disconnect();
        setTimeout(nextLine, 350);
      }
    },
    { threshold: 0.3 }
  );
  io.observe(term);
}

// ---------- scroll reveals ----------
function initReveals() {
  const els = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  els.forEach((el) => io.observe(el));
}

// ---------- nav ----------
function initNav() {
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  const links = document.getElementById("navLinks");

  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      burger.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    })
  );
}

// ---------- year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- github live feed ----------
function timeAgo(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 3600) return Math.max(1, Math.floor(s / 60)) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  if (s < 30 * 86400) return Math.floor(s / 86400) + "d ago";
  return iso.slice(0, 10);
}

function esc(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function initGitHub() {
  const log = document.getElementById("ghLog");
  if (!log) return;

  // profile stats
  fetch("https://api.github.com/users/isaac1972", { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((u) => {
      document.getElementById("ghSince").textContent = new Date(u.created_at).getUTCFullYear();
      document.getElementById("ghRepos").textContent = u.public_repos;
      document.getElementById("ghFollowers").textContent = u.followers;
    })
    .catch(() => {});

  // recent public commits (the events API ships empty commit payloads, so we
  // read the repos directly). Add repos here as new public projects appear;
  // private ones 404 for anonymous visitors and are skipped gracefully.
  const GH_REPOS = ["thingery/thingery"];
  Promise.allSettled(
    GH_REPOS.map((repo) =>
      fetch(`https://api.github.com/repos/${repo}/commits?author=isaac1972&per_page=50`, {
        headers: { Accept: "application/vnd.github+json" },
      })
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((commits) => ({ repo, commits }))
    )
  )
    .then((results) => {
      const lines = [];
      for (const res of results) {
        if (res.status !== "fulfilled") continue;
        const { repo, commits } = res.value;
        for (const c of commits) {
          const msg = (c.commit?.message || "").split("\n")[0].trim();
          if (!msg || /^merge\b/i.test(msg)) continue;
          const date = c.commit?.author?.date || c.commit?.committer?.date;
          lines.push({ date, repo, text: msg.slice(0, 72) });
        }
      }
      lines.sort((a, b) => new Date(b.date) - new Date(a.date));
      const top = lines.slice(0, 6);
      if (!top.length) {
        log.innerHTML =
          '<span class="out">$ no recent public commits — see github.com/isaac1972</span>';
        return;
      }
      log.innerHTML =
        '<span class="out">$ git log --author="isaac" --no-merges</span>\n' +
        top
          .map(
            (l) =>
              '<span class="gh-date">' + timeAgo(l.date) + "</span>  " +
              '<span class="gh-repo">' + esc(l.repo) + "</span>\n  " +
              esc(l.text)
          )
          .join("\n");
    })
    .catch(() => {
      log.innerHTML =
        '<span class="out">$ github api unreachable (rate limit?) — github.com/isaac1972</span>';
    });
}

initTerminal();
initReveals();
initNav();
initGitHub();