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

const WORKFLOW_PROGRESS_STORAGE_PREFIX =
  "github-copilot-demo.workflow-progress.v1";

function getWorkflowDefinition(scenario) {
  const workflow = WORKFLOWS[scenario];

  if (!workflow) {
    throw new RangeError(`Scenariul "${scenario}" nu este suportat.`);
  }

  return workflow;
}

export function buildWorkflow(scenario) {
  const workflow = getWorkflowDefinition(scenario);

  return {
    label: workflow.label,
    steps: [...workflow.steps],
  };
}

export function normalizeCompletedSteps(completedSteps, totalSteps) {
  if (!Number.isInteger(totalSteps) || totalSteps < 0) {
    throw new RangeError(
      "Numarul total de pasi trebuie sa fie un intreg nenegativ.",
    );
  }

  if (
    completedSteps === null ||
    completedSteps === undefined ||
    typeof completedSteps[Symbol.iterator] !== "function"
  ) {
    throw new TypeError("Pasii finalizati trebuie sa fie iterabili.");
  }

  const normalizedSteps = [...new Set(completedSteps)];
  const hasInvalidStep = normalizedSteps.some(
    (stepIndex) =>
      !Number.isInteger(stepIndex) ||
      stepIndex < 0 ||
      stepIndex >= totalSteps,
  );

  if (hasInvalidStep) {
    throw new RangeError("Un pas finalizat este in afara fluxului.");
  }

  return normalizedSteps.sort((first, second) => first - second);
}

export function calculateWorkflowProgress(completedSteps, totalSteps) {
  const normalizedSteps = normalizeCompletedSteps(completedSteps, totalSteps);
  const completedCount = normalizedSteps.length;

  return {
    completedCount,
    totalCount: totalSteps,
    percentage:
      totalSteps === 0 ? 0 : Math.round((completedCount / totalSteps) * 100),
  };
}

function getWorkflowProgressStorageKey(scenario) {
  getWorkflowDefinition(scenario);
  return `${WORKFLOW_PROGRESS_STORAGE_PREFIX}:${scenario}`;
}

function parseStoredWorkflowProgress(serializedProgress, totalSteps) {
  if (serializedProgress === null) {
    return [];
  }

  if (typeof serializedProgress !== "string") {
    throw new TypeError("Progresul salvat trebuie sa fie text.");
  }

  let completedSteps;

  try {
    completedSteps = JSON.parse(serializedProgress);
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }

    throw new TypeError("Progresul salvat nu este JSON valid.");
  }

  if (!Array.isArray(completedSteps)) {
    throw new TypeError("Progresul salvat trebuie sa contina o lista de pasi.");
  }

  try {
    return normalizeCompletedSteps(completedSteps, totalSteps);
  } catch (error) {
    if (error instanceof RangeError || error instanceof TypeError) {
      throw new TypeError("Progresul salvat contine pasi invalizi.");
    }

    throw error;
  }
}

function requireStorageMethod(storage, methodName) {
  if (!storage || typeof storage[methodName] !== "function") {
    throw new TypeError(`Storage-ul trebuie sa ofere metoda ${methodName}().`);
  }
}

export function loadWorkflowProgress(storage, scenario) {
  requireStorageMethod(storage, "getItem");
  const workflow = getWorkflowDefinition(scenario);
  const storedProgress = storage.getItem(
    getWorkflowProgressStorageKey(scenario),
  );

  return parseStoredWorkflowProgress(storedProgress, workflow.steps.length);
}

export function saveWorkflowProgress(storage, scenario, completedSteps) {
  requireStorageMethod(storage, "setItem");
  const workflow = getWorkflowDefinition(scenario);
  const normalizedSteps = normalizeCompletedSteps(
    completedSteps,
    workflow.steps.length,
  );

  storage.setItem(
    getWorkflowProgressStorageKey(scenario),
    JSON.stringify(normalizedSteps),
  );

  return normalizedSteps;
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

function createWorkflowStep(step, index, scenario, completedSteps, onChange) {
  const item = document.createElement("li");
  const checkbox = document.createElement("input");
  const label = document.createElement("label");
  const checkboxId = `workflow-step-${scenario}-${index}`;
  const isComplete = completedSteps.has(index);

  item.classList.toggle("is-complete", isComplete);

  checkbox.id = checkboxId;
  checkbox.className = "workflow-step__checkbox";
  checkbox.type = "checkbox";
  checkbox.checked = isComplete;
  checkbox.addEventListener("change", () => {
    item.classList.toggle("is-complete", checkbox.checked);
    onChange(index, checkbox.checked);
  });

  label.className = "workflow-step__label";
  label.htmlFor = checkboxId;
  label.textContent = step;

  item.append(checkbox, label);
  return item;
}

function isStorageError(error) {
  return (
    error instanceof TypeError ||
    (typeof DOMException !== "undefined" && error instanceof DOMException)
  );
}

function initializeWorkflowBuilder() {
  const form = requireElement("workflow-form");
  const scenarioSelect = requireElement("scenario");
  const label = requireElement("workflow-label");
  const stepList = requireElement("workflow-steps");
  const progress = requireElement("workflow-progress");
  const progressLabel = requireElement("workflow-progress-label");
  const progressPercentage = requireElement("workflow-progress-percentage");
  const resetButton = requireElement("workflow-reset");
  const persistenceStatus = requireElement("workflow-persistence-status");
  let currentScenario = scenarioSelect.value;
  let currentWorkflow = buildWorkflow(currentScenario);
  let completedSteps = new Set();

  const clearPersistenceStatus = () => {
    persistenceStatus.hidden = true;
    persistenceStatus.textContent = "";
  };

  const reportPersistenceError = (message, error) => {
    persistenceStatus.textContent = message;
    persistenceStatus.hidden = false;
    console.error(message, error);
  };

  const loadCompletedSteps = () => {
    clearPersistenceStatus();

    try {
      return new Set(loadWorkflowProgress(window.localStorage, currentScenario));
    } catch (error) {
      if (!isStorageError(error)) {
        throw error;
      }

      reportPersistenceError(
        "Progresul salvat nu a putut fi citit. Checklist-ul porneste de la zero.",
        error,
      );
      return new Set();
    }
  };

  const persistCompletedSteps = () => {
    try {
      saveWorkflowProgress(
        window.localStorage,
        currentScenario,
        completedSteps,
      );
      clearPersistenceStatus();
    } catch (error) {
      if (
        typeof DOMException === "undefined" ||
        !(error instanceof DOMException)
      ) {
        throw error;
      }

      reportPersistenceError(
        "Progresul nu a putut fi salvat in acest browser.",
        error,
      );
    }
  };

  const renderProgress = () => {
    const summary = calculateWorkflowProgress(
      completedSteps,
      currentWorkflow.steps.length,
    );

    progress.max = summary.totalCount;
    progress.value = summary.completedCount;
    progressLabel.textContent = `${summary.completedCount} din ${summary.totalCount} pasi finalizati`;
    progressPercentage.textContent = `${summary.percentage}%`;
    resetButton.disabled = summary.completedCount === 0;
  };

  const handleStepChange = (stepIndex, isComplete) => {
    if (isComplete) {
      completedSteps.add(stepIndex);
    } else {
      completedSteps.delete(stepIndex);
    }

    persistCompletedSteps();
    renderProgress();
  };

  const renderSteps = () => {
    const items = currentWorkflow.steps.map((step, index) =>
      createWorkflowStep(
        step,
        index,
        currentScenario,
        completedSteps,
        handleStepChange,
      ),
    );

    stepList.replaceChildren(...items);
  };

  const render = () => {
    currentScenario = scenarioSelect.value;
    currentWorkflow = buildWorkflow(currentScenario);
    completedSteps = loadCompletedSteps();

    label.textContent = currentWorkflow.label;
    renderSteps();
    renderProgress();
  };

  resetButton.addEventListener("click", () => {
    completedSteps.clear();
    persistCompletedSteps();
    renderSteps();
    renderProgress();
  });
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
