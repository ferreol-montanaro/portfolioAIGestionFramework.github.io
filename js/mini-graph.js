/** Mini interactive knowledge graph — Observer-style inspector demo */

const NODES = [
  { id: "agent", label: "architecte_biblio", type: "agent", x: 70, y: 160, r: 22, color: "#e05aad",
    meta: { Type: "agent", Agent: "architecte_biblio", Session: "lab-fulltest", Importance: "—", Synthèse: "Agent orchestrateur du projet lab.", Source: "—", Lignes: "—" } },
  { id: "tour1", label: "Tour 1", type: "tour", x: 180, y: 90, r: 14, color: "#4a7dff",
    meta: { Type: "tour", Agent: "architecte_biblio", Session: "lab-fulltest", Importance: "—", Synthèse: "Premier tour de conversation.", Source: "journal session", Lignes: "—" } },
  { id: "req2", label: "Requête 2", type: "requête", x: 280, y: 70, r: 12, color: "#3ecfff",
    meta: { Type: "requête", Agent: "architecte_biblio", Session: "lab-fulltest", Tour: "2", Importance: "—", Synthèse: "Demande de stratégie de migration.", Source: "user input", Lignes: "—" } },
  { id: "rep2", label: "Réponse 2", type: "réponse", x: 380, y: 110, r: 13, color: "#f0a04b",
    meta: { Type: "réponse", Agent: "architecte_biblio", Session: "lab-fulltest", Tour: "2", Importance: "0.92", Synthèse: "Proposition d’architecture hybride avec migration progressive.", Source: "llm response", Lignes: "—" } },
  { id: "concept", label: "Architecture Hybride", type: "concept", x: 480, y: 180, r: 16, color: "#3dd68c",
    meta: { Type: "concept", Agent: "architecte_biblio", Session: "lab-fulltest", Tour: "3", Importance: "1.00", Synthèse: "Combinaison monolithe initial pour développement rapide avec migration progressive vers microservices.", Source: "architecture_hybride.md", Lignes: "21–93" } },
  { id: "tool", label: "Outil 3.1", type: "outil", x: 300, y: 220, r: 11, color: "#e05aad",
    meta: { Type: "outil", Agent: "architecte_biblio", Session: "lab-fulltest", Tour: "3", Importance: "—", Synthèse: "Appel d’outil de lecture de fichier.", Source: "tool:read_file", Lignes: "—" } },
  { id: "theme", label: "Migration", type: "thème", x: 520, y: 80, r: 13, color: "#9b7bff",
    meta: { Type: "thème", Agent: "memory_demo", Session: "lab-fulltest", Importance: "0.85", Synthèse: "Thème regroupant les concepts de migration progressive.", Source: "mémoire distillée", Lignes: "—" } },
  { id: "preuve", label: "Preuve 1", type: "preuve", x: 420, y: 260, r: 11, color: "#5ee0b0",
    meta: { Type: "preuve confirmée", Agent: "architecte_biblio", Session: "lab-fulltest", Importance: "1.00", Synthèse: "Catalogue riche → PostgreSQL ; IoT → InfluxDB.", Source: "architecture_hybride.md", Lignes: "40–55" } },
];

const EDGES = [
  ["agent", "tour1"],
  ["tour1", "req2"],
  ["req2", "rep2"],
  ["rep2", "concept"],
  ["rep2", "tool"],
  ["concept", "theme"],
  ["concept", "preuve"],
  ["tool", "concept"],
  ["agent", "tool"],
];

function renderInspector(el, node) {
  if (!node) {
    el.innerHTML = `
      <p class="inspector__title">Observer / Inspecteur</p>
      <p class="inspector__placeholder">Cliquez un nœud pour voir sa provenance.</p>`;
    return;
  }
  const rows = Object.entries(node.meta)
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join("");
  el.innerHTML = `
    <p class="inspector__title">CONTENU · ${node.type}</p>
    <p class="inspector__name">${node.label}</p>
    <dl>${rows}</dl>`;
}

export function initMiniGraph(container, inspector) {
  if (!container) return;

  const W = 600;
  const H = 340;
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", "Graphe mémoire simplifié");

  const edgeEls = new Map();
  const nodeEls = new Map();

  const edgeGroup = document.createElementNS(svgNS, "g");
  EDGES.forEach(([a, b]) => {
    const na = NODES.find((n) => n.id === a);
    const nb = NODES.find((n) => n.id === b);
    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("x1", na.x);
    line.setAttribute("y1", na.y);
    line.setAttribute("x2", nb.x);
    line.setAttribute("y2", nb.y);
    line.classList.add("graph-edge");
    line.dataset.a = a;
    line.dataset.b = b;
    edgeGroup.appendChild(line);
    edgeEls.set(`${a}-${b}`, line);
  });
  svg.appendChild(edgeGroup);

  const nodeGroup = document.createElementNS(svgNS, "g");
  NODES.forEach((node) => {
    const g = document.createElementNS(svgNS, "g");
    g.classList.add("graph-node");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", `${node.type} ${node.label}`);
    g.dataset.id = node.id;

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", node.x);
    circle.setAttribute("cy", node.y);
    circle.setAttribute("r", node.r);
    circle.setAttribute("fill", node.color);
    circle.setAttribute("stroke", "rgba(255,255,255,0.25)");
    circle.setAttribute("stroke-width", "1.5");

    const text = document.createElementNS(svgNS, "text");
    text.setAttribute("x", node.x);
    text.setAttribute("y", node.y + node.r + 14);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("fill", "#9aabc4");
    text.setAttribute("font-size", "10");
    text.setAttribute("font-family", "IBM Plex Sans, sans-serif");
    text.textContent = node.label;

    g.appendChild(circle);
    g.appendChild(text);
    nodeGroup.appendChild(g);
    nodeEls.set(node.id, g);
  });
  svg.appendChild(nodeGroup);
  container.appendChild(svg);

  function highlight(id) {
    edgeEls.forEach((line) => {
      const lit = line.dataset.a === id || line.dataset.b === id;
      line.classList.toggle("is-lit", lit);
    });
    nodeEls.forEach((el, nid) => {
      el.classList.toggle("is-active", nid === id);
    });
    const node = NODES.find((n) => n.id === id);
    renderInspector(inspector, node);
  }

  function clear() {
    edgeEls.forEach((line) => line.classList.remove("is-lit"));
    nodeEls.forEach((el) => el.classList.remove("is-active"));
  }

  nodeEls.forEach((el, id) => {
    el.addEventListener("mouseenter", () => highlight(id));
    el.addEventListener("focus", () => highlight(id));
    el.addEventListener("click", () => highlight(id));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        highlight(id);
      }
    });
  });

  container.addEventListener("mouseleave", () => {
    /* keep last selection for keyboard users; only clear if nothing focused */
    if (!container.querySelector(".graph-node:focus")) {
      /* keep lit state — intentional */
    }
  });

  // Default: show concept (matches Image 6 narrative)
  highlight("concept");
}
