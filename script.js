

const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* =========================================================
   MENU / NAVEGACIÓN
========================================================= */

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = document.querySelectorAll(".nav-link");


menuToggle.addEventListener("click", function () {

    navMenu.classList.toggle("active");
    menuToggle.classList.toggle("active");

    const isOpen = navMenu.classList.contains("active");
    menuToggle.setAttribute("aria-expanded", isOpen);

});


navLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        navMenu.classList.remove("active");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");

        navLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        this.classList.add("active");

    });

});


/* Resaltar el link activo según la sección visible */

const navSections = Array.from(navLinks)
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

if (navSections.length) {

    const navObserver = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    navLinks.forEach((link) => {
                        link.classList.toggle(
                            "active",
                            link.dataset.nav === entry.target.id
                        );
                    });

                }

            });

        },
        { rootMargin: "-45% 0px -50% 0px" }
    );

    navSections.forEach((section) => navObserver.observe(section));

}


/* =========================================================
   BARRA DE PROGRESO DE SCROLL
========================================================= */

const scrollProgress = document.getElementById("scrollProgress");

function updateScrollProgress() {

    const scrollTop = window.scrollY;
    const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
        scrollProgress.style.width = `${percent}%`;
    }

}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
updateScrollProgress();


/* =========================================================
   REVELAR ELEMENTOS AL HACER SCROLL
========================================================= */

const revealItems = document.querySelectorAll(".reveal");

if (revealItems.length) {

    const revealObserver = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {
                    entry.target.classList.add("in-view");
                    revealObserver.unobserve(entry.target);
                }

            });

        },
        { threshold: 0.15 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));

}


/* =========================================================
   HERO — SCROLL HINT Y PARALLAX SUAVE
========================================================= */

const heroScrollHint = document.getElementById("heroScrollHint");

if (heroScrollHint) {

    heroScrollHint.addEventListener("click", () => {

        const about = document.getElementById("acerca");

        if (about) {
            about.scrollIntoView({ behavior: "smooth" });
        }

    });

}

if (!prefersReducedMotion) {

    const heroSection = document.querySelector(".hero");
    const shards = document.querySelectorAll(".ice-shard");

    if (heroSection && shards.length) {

        heroSection.addEventListener("mousemove", (event) => {

            const x = (event.clientX / window.innerWidth) - 0.5;
            const y = (event.clientY / window.innerHeight) - 0.5;

            shards.forEach((shard, index) => {

                const depth = (index + 1) * 6;

                shard.style.transform =
                    `translate(${x * depth}px, ${y * depth}px)`;

            });

        });

    }

}


/* =========================================================
   TABS "ACERCA DE MELTEC"
========================================================= */

const aboutTabButtons =
    document.querySelectorAll(".about-tab-btn");

const aboutTabPanels =
    document.querySelectorAll(".about-tab-panel");

aboutTabButtons.forEach((button) => {

    button.addEventListener("click", () => {

        const target = button.dataset.tab;

        aboutTabButtons.forEach((btn) => {
            btn.classList.toggle("active", btn === button);
            btn.setAttribute(
                "aria-selected",
                btn === button ? "true" : "false"
            );
        });

        aboutTabPanels.forEach((panel) => {
            panel.classList.toggle(
                "active",
                panel.dataset.panel === target
            );
        });

    });

});


/* =========================================================
   MURO INTERACTIVO MELTEC
========================================================= */

const postIts = document.querySelectorAll(".post-it");
const postModal = document.getElementById("postModal");
const modalClose = document.getElementById("modalClose");
const modalOverlay = document.querySelector(".modal-overlay");
const postForm = document.getElementById("postForm");
const postMessage = document.getElementById("postMessage");
const characterCount = document.getElementById("characterCount");

let selectedPost = null;


/* Cargar mensajes guardados */

postIts.forEach((post) => {

    const postId = post.dataset.post;
    const savedMessage = localStorage.getItem(`meltec-post-${postId}`);

    if (savedMessage) {
        post.querySelector(".post-text").textContent = savedMessage;
    }

});


/* Abrir modal */

postIts.forEach((post) => {

    post.addEventListener("click", () => {

        selectedPost = post;
        const postId = post.dataset.post;
        const savedMessage = localStorage.getItem(`meltec-post-${postId}`);

        postMessage.value = savedMessage || "";

        updateCharacterCount();
        postModal.classList.add("active");
        postModal.setAttribute("aria-hidden", "false");

        setTimeout(() => {
            postMessage.focus();
        }, 100);

    });

});


/* Cerrar modal */

function closeModal() {

    postModal.classList.remove("active");
    postModal.setAttribute("aria-hidden", "true");
    selectedPost = null;
    postMessage.value = "";
    updateCharacterCount();

}

modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", closeModal);

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape" && postModal.classList.contains("active")) {
        closeModal();
    }

});


/* Contador de caracteres */

postMessage.addEventListener("input", updateCharacterCount);

function updateCharacterCount() {
    characterCount.textContent = `${postMessage.value.length} / 120`;
}


/* Enviar mensaje */

postForm.addEventListener("submit", (event) => {

    event.preventDefault();

    if (!selectedPost) {
        return;
    }

    const message = postMessage.value.trim();

    if (!message) {
        return;
    }

    const postId = selectedPost.dataset.post;

    localStorage.setItem(`meltec-post-${postId}`, message);

    selectedPost.querySelector(".post-text").textContent = message;

    closeModal();

});


/* =========================================================
   CARRUSEL DE PRODUCTOS MELTEC
========================================================= */

const productsTrack = document.getElementById("productsTrack");
const productsPrev = document.getElementById("productsPrev");
const productsNext = document.getElementById("productsNext");
const productsIndicators = document.querySelectorAll(".indicator");

let currentPosition = 0;
const totalPositions = 4;


function updateProductsCarousel() {

    const card = productsTrack.querySelector(".product-card");
    const cardWidth = card.offsetWidth;
    const gap = 25;
    const movement = currentPosition * (cardWidth + gap);

    productsTrack.style.transform = `translateX(-${movement}px)`;

    productsIndicators.forEach((indicator, index) => {
        indicator.classList.toggle("active", index === currentPosition);
    });

}


productsNext.addEventListener("click", () => {

    currentPosition++;

    if (currentPosition >= totalPositions) {
        currentPosition = 0;
    }

    updateProductsCarousel();

});


productsPrev.addEventListener("click", () => {

    currentPosition--;

    if (currentPosition < 0) {
        currentPosition = totalPositions - 1;
    }

    updateProductsCarousel();

});


productsIndicators.forEach((indicator, index) => {

    indicator.addEventListener("click", () => {
        currentPosition = index;
        updateProductsCarousel();
    });

});


updateProductsCarousel();

window.addEventListener("resize", updateProductsCarousel);


/* =========================================================
   ANIMACIÓN DEL CTA AL HACER SCROLL
========================================================= */

const ctaSection = document.querySelector(".cta-meltec");

const ctaObserver = new IntersectionObserver(

    (entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {
                ctaSection.classList.add("visible");
            }

        });

    },

    { threshold: 0.25 }

);

if (ctaSection) {
    ctaObserver.observe(ctaSection);
}


/* Botón del CTA */

const ctaButton = document.getElementById("ctaButton");

ctaButton.addEventListener("click", () => {

    const chatbot = document.getElementById("chatbot");

    if (chatbot) {
        chatbot.scrollIntoView({ behavior: "smooth", block: "start" });
    }

});


/* =========================================================
   PREGUNTAS SUGERIDAS DEL CHAT
========================================================= */

const suggestionButtons = document.querySelectorAll(".suggestion-button");
const chatSuggestionHint = document.getElementById("chatSuggestionHint");

suggestionButtons.forEach((button) => {

    button.addEventListener("click", async () => {

        const text = button.textContent.trim();

        try {

            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
            }

            if (chatSuggestionHint) {

                chatSuggestionHint.textContent =
                    "Pregunta copiada. Pégala en el chat de abajo ↓";

                chatSuggestionHint.classList.add("show");

                clearTimeout(chatSuggestionHint._hideTimeout);

                chatSuggestionHint._hideTimeout = setTimeout(() => {
                    chatSuggestionHint.classList.remove("show");
                }, 2600);

            }

        } catch (error) {

            /* Si el portapapeles no está disponible, no hacemos nada más */

        }

    });

});


/* =========================================================
   PROCESO DE DESCONGELAMIENTO
========================================================= */

const descongelamientoSection = document.getElementById("descongelamiento");

const processSteps = document.querySelectorAll(".process-step");

const contentNumber = document.getElementById("contentNumber");
const contentLabel = document.getElementById("contentLabel");
const contentTitle = document.getElementById("contentTitle");
const contentDescription = document.getElementById("contentDescription");
const reflectionQuestion = document.getElementById("reflectionQuestion");

const reflectionInput = document.getElementById("reflectionInput");
const charCounter = document.getElementById("charCounter");

const saveReflection = document.getElementById("saveReflection");

const completeStep = document.getElementById("completeStep");
const completeText = document.getElementById("completeText");

const processContent = document.getElementById("processContent");

const processProgress = document.getElementById("processProgress");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

const actionBox = document.getElementById("actionBox");
const actionText = document.getElementById("actionText");
const newAction = document.getElementById("newAction");

const finalMessage = document.getElementById("finalMessage");
const restartProcess = document.getElementById("restartProcess");


const processData = {

    1: {
        label: "PRIMER PASO",
        title: "¿ESTÁS CONGELADO?",
        description:
            "Antes de cambiar algo, necesitas reconocer que existe algo que quieres cambiar. Estar quieto no siempre significa estar mal, pero permanecer en el mismo lugar sin saber por qué puede convertirse en un patrón.",
        question: "¿Qué parte de tu vida sientes que está detenida?"
    },

    2: {
        label: "SEGUNDO PASO",
        title: "DESCUBRIR EL PORQUÉ",
        description:
            "Ahora que reconoces aquello que quieres cambiar, es momento de mirar un poco más profundo. ¿Qué miedo, pensamiento, experiencia o hábito puede estar manteniéndote en el mismo lugar?",
        question: "¿Qué crees que está provocando que permanezcas en el mismo lugar?"
    },

    3: {
        label: "TERCER PASO",
        title: "HAZ ALGO DIFERENTE",
        description:
            "No necesitas transformar toda tu vida de un día para otro. El movimiento puede comenzar con algo pequeño. Una decisión, una conversación, diez minutos o simplemente hacer aquello que llevas tiempo posponiendo.",
        question: "¿Qué pequeña acción puedes realizar hoy para comenzar a moverte?"
    },

    4: {
        label: "CUARTO PASO",
        title: "CONECTA CON EL CAMBIO",
        description:
            "Cambiar no debería sentirse solamente como una obligación. En esta etapa comienzas a descubrir qué te gusta de esa nueva dirección y por qué quieres continuar. El cambio empieza a sentirse más tuyo.",
        question: "¿Qué parte de este cambio comienza a gustarte?"
    },

    5: {
        label: "QUINTO PASO",
        title: "VOLVER A ELEGIR",
        description:
            "Descongelar no significa que nunca volverás a sentirte detenido. Significa descubrir que puedes reconocerlo, cuestionarlo y volver a elegir cómo quieres avanzar.",
        question: "¿Qué quieres llevar contigo después de este proceso?"
    }

};


const actions = [
    "Haz durante 10 minutos algo que llevas tiempo posponiendo.",
    "Escribe una cosa que quieres cambiar y una pequeña acción para comenzar.",
    "Haz hoy algo de una manera diferente a como normalmente lo haces.",
    "Dedica 10 minutos a aprender algo que siempre te ha generado curiosidad.",
    "Habla con alguien sobre algo que llevas tiempo pensando.",
    "Elimina durante un día un hábito que sientes que te está frenando.",
    "Escribe qué harías si no tuvieras miedo de equivocarte.",
    "Haz una pequeña cosa que tu versión del futuro agradecería."
];


let currentStep = 1;

let completedSteps =
    JSON.parse(localStorage.getItem("meltecCompletedSteps")) || [];

let savedReflections =
    JSON.parse(localStorage.getItem("meltecReflections")) || {};


function showStep(step) {

    currentStep = step;
    const data = processData[step];

    /* Tematización visual por etapa */

    if (descongelamientoSection) {
        descongelamientoSection.dataset.stage = step;
    }

    processContent.classList.remove("change");
    void processContent.offsetWidth;
    processContent.classList.add("change");

    contentNumber.textContent = String(step).padStart(2, "0");
    contentLabel.textContent = data.label;
    contentTitle.textContent = data.title;
    contentDescription.textContent = data.description;
    reflectionQuestion.textContent = data.question;

    reflectionInput.value = savedReflections[step] || "";

    updateCounter();

    processSteps.forEach((button) => {

        const buttonStep = Number(button.dataset.step);

        button.classList.toggle("active", buttonStep === step);

        button.classList.toggle(
            "completed",
            completedSteps.includes(buttonStep)
        );

    });

    if (completedSteps.includes(step)) {

        completeStep.classList.add("completed-button");
        completeText.textContent = "ETAPA COMPLETADA ✓";

    } else {

        completeStep.classList.remove("completed-button");
        completeText.textContent = "MARCAR ETAPA COMO COMPLETADA";

    }

    if (step === 3) {

        actionBox.classList.add("show");
        showRandomAction();

    } else {

        actionBox.classList.remove("show");

    }

    updateProgress();

}


processSteps.forEach((button) => {

    button.addEventListener("click", () => {
        const step = Number(button.dataset.step);
        showStep(step);
    });

});


function updateCounter() {

    const length = reflectionInput.value.length;
    charCounter.textContent = `${length} / 250`;

}

reflectionInput.addEventListener("input", updateCounter);


saveReflection.addEventListener("click", () => {

    savedReflections[currentStep] = reflectionInput.value.trim();

    localStorage.setItem(
        "meltecReflections",
        JSON.stringify(savedReflections)
    );

    saveReflection.innerHTML = "GUARDADO ✓";

    setTimeout(() => {
        saveReflection.innerHTML =
            'GUARDAR REFLEXIÓN <span>→</span>';
    }, 1800);

});


completeStep.addEventListener("click", () => {

    if (completedSteps.includes(currentStep)) {
        return;
    }

    completedSteps.push(currentStep);
    completedSteps.sort((a, b) => a - b);

    localStorage.setItem(
        "meltecCompletedSteps",
        JSON.stringify(completedSteps)
    );

    showStep(currentStep);

    if (completedSteps.length === 5) {

        setTimeout(() => {
            showFinalMessage();
        }, 700);

    }

});


function updateProgress() {

    const total = completedSteps.length;

    progressText.textContent = `${total} / 5`;

    const percentage = (total / 5) * 100;

    progressBar.style.width = `${percentage}%`;

    if (total <= 1) {
        processProgress.style.width = "0%";
    } else {
        const linePercentage = ((total - 1) / 4) * 100;
        processProgress.style.width = `${linePercentage}%`;
    }

}


function showRandomAction() {

    const randomIndex = Math.floor(Math.random() * actions.length);
    actionText.textContent = actions[randomIndex];

}

newAction.addEventListener("click", showRandomAction);


function showFinalMessage() {

    finalMessage.classList.add("show");

    setTimeout(() => {
        finalMessage.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 200);

}


restartProcess.addEventListener("click", () => {

    completedSteps = [];
    savedReflections = {};

    localStorage.removeItem("meltecCompletedSteps");
    localStorage.removeItem("meltecReflections");

    finalMessage.classList.remove("show");

    showStep(1);

    document
        .getElementById("descongelamiento")
        .scrollIntoView({ behavior: "smooth" });

});


showStep(1);


/* =========================================================
   TEST - DESCUBRE TU FASE
========================================================= */

const stageTest = document.getElementById("stageTest");
const testIntro = document.getElementById("testIntro");
const startTest = document.getElementById("startTest");

const testQuestionContainer = document.getElementById("testQuestionContainer");
const testQuestionNumber = document.getElementById("testQuestionNumber");
const testProgressPercent = document.getElementById("testProgressPercent");
const testProgressBar = document.getElementById("testProgressBar");
const testQuestionLabel = document.getElementById("testQuestionLabel");
const testQuestionText = document.getElementById("testQuestionText");
const testOptions = document.getElementById("testOptions");
const testBack = document.getElementById("testBack");
const testNext = document.getElementById("testNext");

const testResult = document.getElementById("testResult");
const resultIcon = document.getElementById("resultIcon");
const resultPhaseNumber = document.getElementById("resultPhaseNumber");
const resultTitle = document.getElementById("resultTitle");
const resultDescription = document.getElementById("resultDescription");
const goToMyStage = document.getElementById("goToMyStage");
const retakeTest = document.getElementById("retakeTest");


const stageQuestions = [

    {
        question: "¿Cómo sientes que está tu vida actualmente?",
        options: [
            { text: "Siento que estoy completamente detenido.", stage: 1 },
            { text: "Siento que algo no está funcionando, pero no sé qué.", stage: 2 },
            { text: "Sé que necesito hacer algo diferente.", stage: 3 },
            { text: "Ya estoy haciendo cambios y quiero mantenerlos.", stage: 4 },
            { text: "Siento que estoy avanzando y tomando nuevas decisiones.", stage: 5 }
        ]
    },

    {
        question: "Cuando piensas en algo que quieres cambiar, ¿qué ocurre?",
        options: [
            { text: "Lo sigo dejando para después.", stage: 1 },
            { text: "Intento entender por qué me cuesta cambiarlo.", stage: 2 },
            { text: "Estoy buscando una manera de empezar.", stage: 3 },
            { text: "Estoy empezando a disfrutar el proceso.", stage: 4 },
            { text: "Ya siento que ese cambio forma parte de mí.", stage: 5 }
        ]
    },

    {
        question: "¿Qué haces cuando reconoces que algo no está funcionando?",
        options: [
            { text: "Prefiero ignorarlo por ahora.", stage: 1 },
            { text: "Intento descubrir qué lo está causando.", stage: 2 },
            { text: "Busco una pequeña acción que pueda realizar.", stage: 3 },
            { text: "Intento conectar ese cambio con lo que realmente quiero.", stage: 4 },
            { text: "Tomo una decisión y continúo avanzando.", stage: 5 }
        ]
    },

    {
        question: "¿Cómo te relacionas con los cambios?",
        options: [
            { text: "Los cambios me generan bloqueo.", stage: 1 },
            { text: "Quiero entenderlos antes de decidir.", stage: 2 },
            { text: "Estoy dispuesto a probar algo diferente.", stage: 3 },
            { text: "Estoy encontrando cosas que me gustan de cambiar.", stage: 4 },
            { text: "Entiendo que cambiar también es parte de avanzar.", stage: 5 }
        ]
    },

    {
        question: "¿Cuál de estas frases representa mejor tu momento actual?",
        options: [
            { text: "Sé que algo está detenido, pero todavía no sé cómo moverlo.", stage: 1 },
            { text: "Quiero descubrir qué me está deteniendo.", stage: 2 },
            { text: "Quiero comenzar a hacer algo diferente.", stage: 3 },
            { text: "Quiero aprender a disfrutar y mantener mi cambio.", stage: 4 },
            { text: "Quiero seguir avanzando desde lo que ya descubrí.", stage: 5 }
        ]
    }

];


const stageResults = {

    1: {
        icon: "❄",
        title: "CONGELADO",
        description:
            "Quizás el primer paso para ti no sea cambiarlo todo. Puede ser simplemente reconocer aquello que sientes detenido. Antes de avanzar, date permiso de mirar lo que está pasando."
    },

    2: {
        icon: "◈",
        title: "DESCUBRIR",
        description:
            "Ya reconoces que existe algo que quieres cambiar. Ahora el siguiente paso es mirar más profundo y preguntarte qué puede estar detrás de aquello que te está deteniendo."
    },

    3: {
        icon: "⚡",
        title: "ACTUAR",
        description:
            "Parece que ya reconoces lo que quieres cambiar y estás listo para moverte. No necesitas hacerlo todo de una vez. Una pequeña acción también puede ser el comienzo."
    },

    4: {
        icon: "♡",
        title: "CONECTAR",
        description:
            "Ya estás haciendo cambios y ahora puedes empezar a descubrir qué significa ese proceso para ti. Conectar con el cambio puede ayudarte a hacerlo parte de tu propia historia."
    },

    5: {
        icon: "☼",
        title: "DESCONGELAR",
        description:
            "Estás en una etapa en la que reconoces que puedes elegir y avanzar de otra manera. Eso no significa que el proceso termine; significa que ahora tienes nuevas herramientas para continuar."
    }

};


let currentTestQuestion = 0;
let testAnswers = [];
let detectedStage = 1;


startTest.addEventListener("click", () => {

    testIntro.style.display = "none";
    testQuestionContainer.classList.add("show");
    currentTestQuestion = 0;
    testAnswers = [];
    renderTestQuestion();

    stageTest.scrollIntoView({ behavior: "smooth", block: "center" });

});


function renderTestQuestion() {

    const question = stageQuestions[currentTestQuestion];

    const questionNumber = currentTestQuestion + 1;
    const percentage = (questionNumber / stageQuestions.length) * 100;

    testQuestionNumber.textContent =
        `PREGUNTA ${String(questionNumber).padStart(2, "0")} / 05`;

    testProgressPercent.textContent = `${percentage}%`;
    testProgressBar.style.width = `${percentage}%`;

    testQuestionLabel.textContent =
        `PREGUNTA ${String(questionNumber).padStart(2, "0")}`;

    testQuestionText.textContent = question.question;

    testOptions.innerHTML = "";

    question.options.forEach((option, index) => {

        const label = document.createElement("label");
        label.className = "test-option";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "stageAnswer";
        input.value = option.stage;

        if (testAnswers[currentTestQuestion] === option.stage) {
            input.checked = true;
        }

        const content = document.createElement("span");
        content.className = "test-option-content";

        const letter = document.createElement("span");
        letter.className = "option-letter";
        letter.textContent = String.fromCharCode(65 + index);

        const text = document.createElement("span");
        text.className = "option-text";
        text.textContent = option.text;

        content.appendChild(letter);
        content.appendChild(text);
        label.appendChild(input);
        label.appendChild(content);
        testOptions.appendChild(label);

    });

    if (currentTestQuestion === 0) {
        testBack.style.visibility = "hidden";
    } else {
        testBack.style.visibility = "visible";
    }

    if (currentTestQuestion === stageQuestions.length - 1) {
        testNext.textContent = "VER RESULTADO →";
    } else {
        testNext.textContent = "SIGUIENTE →";
    }

}


testNext.addEventListener("click", () => {

    const selected = document.querySelector(
        'input[name="stageAnswer"]:checked'
    );

    if (!selected) {

        testOptions.classList.add("test-error");

        setTimeout(() => {
            testOptions.classList.remove("test-error");
        }, 500);

        return;

    }

    testAnswers[currentTestQuestion] = Number(selected.value);

    if (currentTestQuestion === stageQuestions.length - 1) {
        calculateTest();
        return;
    }

    currentTestQuestion++;
    renderTestQuestion();

});


testBack.addEventListener("click", () => {

    if (currentTestQuestion <= 0) {
        return;
    }

    const selected = document.querySelector(
        'input[name="stageAnswer"]:checked'
    );

    if (selected) {
        testAnswers[currentTestQuestion] = Number(selected.value);
    }

    currentTestQuestion--;
    renderTestQuestion();

});


function calculateTest() {

    const stageScores = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    testAnswers.forEach((stage) => {
        stageScores[stage]++;
    });

    detectedStage = 1;
    let highestScore = 0;

    for (let stage = 1; stage <= 5; stage++) {

        if (stageScores[stage] > highestScore) {
            highestScore = stageScores[stage];
            detectedStage = stage;
        }

    }

    showTestResult();

}


function showTestResult() {

    const result = stageResults[detectedStage];

    testQuestionContainer.classList.remove("show");

    resultIcon.textContent = result.icon;
    resultPhaseNumber.textContent =
        `FASE ${String(detectedStage).padStart(2, "0")}`;
    resultTitle.textContent = result.title;
    resultDescription.textContent = result.description;

    testResult.classList.add("show");

    localStorage.setItem("meltecDetectedStage", detectedStage);

    setTimeout(() => {
        testResult.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);

}


goToMyStage.addEventListener("click", () => {

    showStep(detectedStage);

    const processWrapper = document.querySelector(".process-wrapper");

    if (processWrapper) {
        processWrapper.scrollIntoView({ behavior: "smooth", block: "center" });
    }

});


retakeTest.addEventListener("click", () => {

    currentTestQuestion = 0;
    testAnswers = [];
    detectedStage = 1;

    testResult.classList.remove("show");
    testIntro.style.display = "block";
    testQuestionContainer.classList.remove("show");

    stageTest.scrollIntoView({ behavior: "smooth", block: "center" });

});


const previousStage = localStorage.getItem("meltecDetectedStage");

if (previousStage) {
    detectedStage = Number(previousStage);
}
