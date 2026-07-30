export const CAPABILITIES = [
  {
    title: "Exploreaza codul",
    description:
      "Gaseste rapid fisiere, simboluri, dependinte si fluxuri importante.",
    tags: ["search", "architecture"],
  },
  {
    title: "Scrie functionalitati",
    description:
      "Transforma o cerinta in cod clar, integrat cu structura proiectului.",
    tags: ["code", "feature"],
  },
  {
    title: "Adauga teste",
    description:
      "Creeaza scenarii automate pentru comportamentul nou si cazurile limita.",
    tags: ["tests", "quality"],
  },
  {
    title: "Investigheaza erori",
    description:
      "Urmareste cauza unei probleme si propune o corectie verificabila.",
    tags: ["debug", "fix"],
  },
  {
    title: "Lucreaza cu Git",
    description:
      "Creeaza branch-uri, commit-uri concise si Pull Request-uri documentate.",
    tags: ["git", "pull request"],
  },
  {
    title: "Documenteaza",
    description:
      "Actualizeaza instructiunile si explica deciziile importante din cod.",
    tags: ["docs", "readme"],
  },
];

const WORKFLOWS = {
  feature: {
    label: "Functionalitate noua",
    steps: [
      "Exploreaza structura si identifica punctele de integrare.",
      "Creeaza un branch feat/ cu un nume descriptiv.",
      "Implementeaza cerinta folosind conventiile proiectului.",
      "Adauga teste pentru comportamentul nou si cazurile limita.",
      "Creeaza un commit clar si publica branch-ul.",
      "Deschide un Pull Request cu rezumat si dovezi de verificare.",
    ],
  },
  bugfix: {
    label: "Corectie de eroare",
    steps: [
      "Reproduce problema si urmareste cauza reala.",
      "Creeaza un branch fix/ izolat de main.",
      "Adauga un test care evidentiaza comportamentul incorect.",
      "Corecteaza cauza fara sa schimbi comportamente fara legatura.",
      "Ruleaza testele si publica un commit focalizat.",
      "Deschide un Pull Request care explica problema si solutia.",
    ],
  },
  documentation: {
    label: "Documentatie",
    steps: [
      "Identifica instructiunile absente sau neactualizate.",
      "Creeaza un branch docs/ pentru schimbare.",
      "Actualizeaza exemplele si comenzile verificabile.",
      "Verifica linkurile si coerenta cu implementarea curenta.",
      "Creeaza commit-ul si publica branch-ul.",
      "Deschide un Pull Request pregatit pentru review.",
    ],
  },
};

export function buildWorkflow(scenario) {
  const workflow = WORKFLOWS[scenario];

  if (!workflow) {
    throw new RangeError(`Scenariul "${scenario}" nu este suportat.`);
  }

  return {
    label: workflow.label,
    steps: [...workflow.steps],
  };
}

export function filterCapabilities(query, capabilities = CAPABILITIES) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);

  if (terms.length === 0) {
    return capabilities;
  }

  return capabilities.filter((capability) => {
    const searchableText = [
      capability.title,
      capability.description,
      ...capability.tags,
    ]
      .join(" ")
      .toLocaleLowerCase();

    return terms.every((term) => searchableText.includes(term));
  });
}

function createCapabilityCard(capability) {
  const card = document.createElement("article");
  card.className = "capability-card";

  const title = document.createElement("h3");
  title.textContent = capability.title;

  const description = document.createElement("p");
  description.textContent = capability.description;

  const tags = document.createElement("ul");
  tags.className = "tags";
  tags.setAttribute("aria-label", "Etichete");

  capability.tags.forEach((tag) => {
    const item = document.createElement("li");
    item.textContent = tag;
    tags.append(item);
  });

  card.append(title, description, tags);
  return card;
}

function requireElement(id) {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`Elementul obligatoriu #${id} lipseste din pagina.`);
  }

  return element;
}

function initializeCatalog() {
  const form = requireElement("capability-search");
  const queryInput = requireElement("query");
  const grid = requireElement("capability-grid");
  const resultCount = requireElement("result-count");

  const render = () => {
    const capabilities = filterCapabilities(queryInput.value);
    const cards = capabilities.map(createCapabilityCard);

    if (cards.length === 0) {
      const emptyState = document.createElement("p");
      emptyState.className = "empty-state";
      emptyState.textContent = "Nu am gasit rezultate. Incearca un alt termen.";
      grid.replaceChildren(emptyState);
    } else {
      grid.replaceChildren(...cards);
    }

    resultCount.textContent = `${capabilities.length} rezultate`;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    render();
  });
  queryInput.addEventListener("input", render);
  render();
}

function initializeWorkflowBuilder() {
  const form = requireElement("workflow-form");
  const scenarioSelect = requireElement("scenario");
  const label = requireElement("workflow-label");
  const stepList = requireElement("workflow-steps");

  const render = () => {
    const workflow = buildWorkflow(scenarioSelect.value);
    const items = workflow.steps.map((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    });

    label.textContent = workflow.label;
    stepList.replaceChildren(...items);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    render();
  });
  scenarioSelect.addEventListener("change", render);
  render();
}

if (typeof document !== "undefined") {
  initializeCatalog();
  initializeWorkflowBuilder();
}
