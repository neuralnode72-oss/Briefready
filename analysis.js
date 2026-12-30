// briefready  analysis logic requirement
/* =========================================
   BRIEFREADY
   Main JavaScript Functionality
========================================= */

// GET HTML ELEMENTS

const requestInput = document.getElementById("requestInput");
const analyseBtn = document.getElementById("analyseBtn");
const sampleBtn = document.getElementById("sampleBtn");
const results = document.getElementById("results");

const charCount = document.getElementById("charCount");
const inputError = document.getElementById("inputError");

const stats = document.getElementById("stats");
const sourceText = document.getElementById("sourceText");
const findings = document.getElementById("findings");
const findingCount = document.getElementById("findingCount");

const briefOutput = document.getElementById("briefOutput");
const checklist = document.getElementById("checklist");
const questions = document.getElementById("questions");

const copyBriefBtn = document.getElementById("copyBriefBtn");
const saveBtn = document.getElementById("saveBtn");
const saveStatus = document.getElementById("saveStatus");

const clientReply = document.getElementById("clientReply");
const addReplyBtn = document.getElementById("addReplyBtn");

const conflicts = document.getElementById("conflicts");
const reanalyzeBtn = document.getElementById("reanalyzeBtn");


// GLOBAL DATA

let currentFindings = [];
let currentSentences = [];
let currentRequest = "";


// SAMPLE REQUEST

const sampleRequest = `
I need a modern website for my bakery quickly.
It should have a contact form.
I will send photos.
I also want customers to see our products.
`;


// LOAD SAMPLE

sampleBtn.addEventListener("click", () => {

    requestInput.value = sampleRequest.trim();

    updateCharacterCount();

    inputError.textContent = "";

});


// CHARACTER COUNT

requestInput.addEventListener("input", updateCharacterCount);

function updateCharacterCount() {

    const length = requestInput.value.length;

    charCount.textContent = `${length} characters`;

}


// SPLIT REQUEST INTO SENTENCES

function splitSentences(text) {

    return text
        .replace(/\s+/g, " ")
        .trim()
        .split(/(?<=[.!?])\s+/)
        .filter(sentence => sentence.length > 0);

}


// REQUIREMENT RULES

// These rules identify information explicitly mentioned
// in the client's request.

const requirementRules = [

    {
        name: "Project type",
        pattern: /\b(website|web\s*app|web application|mobile app|application|e-commerce store|online store)\b/i
    },

    {
        name: "Contact form",
        pattern: /\b(contact form|contact page|contact us form)\b/i
    },

    {
        name: "Login system",
        pattern: /\b(login|log in|sign in|authentication|user account)\b/i
    },

    {
        name: "Payment system",
        pattern: /\b(payment gateway|online payment|payments|checkout|pay online)\b/i
    },

    {
        name: "Product display",
        pattern: /\b(products|product catalogue|product catalog|product listing|product display)\b/i
    },

    {
        name: "Client-provided photos",
        pattern: /\b(i will send photos|we will provide photos|client will provide images|photos will be provided|provide photos)\b/i
    },

    {
        name: "Booking system",
        pattern: /\b(booking system|appointment booking|reservations|book appointments)\b/i
    },

    {
        name: "Admin dashboard",
        pattern: /\b(admin dashboard|admin panel|administrator panel)\b/i
    },

    {
        name: "Responsive design",
        pattern: /\b(responsive|mobile friendly|mobile-friendly|all devices)\b/i
    },

    {
        name: "Search functionality",
        pattern: /\b(search bar|search functionality|search feature)\b/i
    },

    {
        name: "Blog section",
        pattern: /\b(blog|articles|news section)\b/i
    },

    {
        name: "Social media integration",
        pattern: /\b(social media integration|instagram integration|facebook integration)\b/i
    },

    {
        name: "Delivery system",
        pattern: /\b(delivery tracking|delivery system|shipping tracking)\b/i
    },

    {
        name: "Client-provided content",
        pattern: /\b(i will provide the content|we will provide the content|client provides content)\b/i
    }

];


// VAGUE WORDS

const vagueWords = [

    "modern",
    "quickly",
    "asap",
    "soon",
    "beautiful",
    "attractive",
    "simple",
    "user friendly",
    "user-friendly",
    "professional",
    "best",
    "cheap",
    "affordable",
    "high quality",
    "easy to use",
    "fast",
    "advanced",
    "creative",
    "good looking",
    "minimal",
    "premium"

];


// ANALYSE BUTTON

analyseBtn.addEventListener("click", analyseRequest);

reanalyzeBtn.addEventListener("click", analyseRequest);


function analyseRequest() {

    const text = requestInput.value.trim();

    inputError.textContent = "";

    if (text.length < 10) {

        inputError.textContent =
            "Please enter a longer client request before analysing.";

        return;

    }

    currentRequest = text;

    currentSentences = splitSentences(text);

    currentFindings = [];

    // FIND CONFIRMED REQUIREMENTS

    findConfirmed();

    // FIND UNCLEAR REQUIREMENTS

    findUnclear();

    // FIND MISSING REQUIREMENTS

    findMissing();

    // DISPLAY RESULTS

    displayStats();

    displayOriginalRequest();

    displayFindings();

    generateBrief();

    generateChecklist();

    generateQuestions();

    detectConflicts();

    results.classList.remove("hidden");

    results.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// CONFIRMED REQUIREMENTS

function findConfirmed() {

    requirementRules.forEach(rule => {

        currentSentences.forEach((sentence, index) => {

            if (rule.pattern.test(sentence)) {

                currentFindings.push({

                    label: "Confirmed",

                    title: rule.name,

                    proof: sentence,

                    sentenceIndex: index,

                    question: ""

                });

            }

        });

    });

}


// UNCLEAR REQUIREMENTS

function findUnclear() {

    currentSentences.forEach((sentence, index) => {

        const lowerSentence = sentence.toLowerCase();

        vagueWords.forEach(word => {

            const escapedWord = word.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const pattern = new RegExp(
                `\\b${escapedWord}\\b`,
                "i"
            );

            if (pattern.test(lowerSentence)) {

                const alreadyExists = currentFindings.some(
                    item =>
                        item.label === "Unclear" &&
                        item.sentenceIndex === index &&
                        item.title === word
                );

                if (!alreadyExists) {

                    currentFindings.push({

                        label: "Unclear",

                        title: `Vague term: "${word}"`,

                        proof: sentence,

                        sentenceIndex: index,

                        question: getVagueQuestion(word)

                    });

                }

            }

        });

    });

}


// QUESTIONS FOR VAGUE WORDS

function getVagueQuestion(word) {

    const questionMap = {

        modern:
            "Can you share an example of a website design you consider modern?",

        quickly:
            "What is the exact date by which the project should be completed?",

        asap:
            "What is your required completion date?",

        soon:
            "What date do you mean by soon?",

        beautiful:
            "What visual style, colours or references do you prefer?",

        attractive:
            "Can you share examples of designs you find attractive?",

        simple:
            "Which features and pages should be included in the simple design?",

        "user friendly":
            "What should users be able to do easily on the website?",

        "user-friendly":
            "What should users be able to do easily on the website?",

        professional:
            "What does a professional design mean for your business?",

        best:
            "What specific results or features are most important?",

        cheap:
            "What is your expected budget?",

        affordable:
            "What budget range do you have in mind?",

        "high quality":
            "What quality standards should the final project meet?",

        "easy to use":
            "Which tasks should users be able to complete easily?",

        fast:
            "What loading or performance expectations do you have?",

        advanced:
            "Which advanced features do you specifically need?",

        creative:
            "Do you have any creative design references?",

        "good looking":
            "What visual style would you prefer?",

        minimal:
            "Which elements should be kept and which should be excluded?",

        premium:
            "What features or design elements should make it feel premium?"

    };

    return questionMap[word] ||
        "Can you provide more specific details about this requirement?";

}


// MISSING REQUIREMENTS

function findMissing() {

    const lowerText = currentRequest.toLowerCase();

    const missingRules = [

        {
            title: "Website pages",
            pattern: /\b(pages?|homepage|home page|about page|services page)\b/i,
            question: "Which pages should the website contain?"
        },

        {
            title: "Budget",
            pattern: /\b(budget|₹\s*\d|rs\.?\s*\d|inr|dollars|\$\s*\d)\b/i,
            question: "What is your expected project budget?"
        },

        {
            title: "Deadline",
            pattern: /\b(deadline|by\s+\d|before\s+\d|on\s+\d|january|february|march|april|may|june|july|august|september|october|november|december)\b/i,
            question: "What is the exact project completion date?"
        },

        {
            title: "Content ownership",
            pattern: /\b(content|text|copywriting|written content|content provided)\b/i,
            question: "Who will write and provide the website text?"
        },

        {
            title: "Design references",
            pattern: /\b(design reference|reference website|inspiration website|example website|design sample)\b/i,
            question: "Can you share websites whose design you like?"
        },

        {
            title: "Completion criteria",
            pattern: /\b(acceptance criteria|completion criteria|finished when|project complete when)\b/i,
            question: "How will we decide that the project is complete?"
        },

        {
            title: "Hosting and domain",
            pattern: /\b(hosting|domain|server|deployment)\b/i,
            question: "Who will arrange the domain and hosting?"
        },

        {
            title: "Maintenance",
            pattern: /\b(maintenance|support|updates|after launch)\b/i,
            question: "Will you require maintenance or support after launch?"
        }

    ];

    missingRules.forEach(rule => {

        const exists = rule.pattern.test(lowerText);

        if (!exists) {

            currentFindings.push({

                label: "Missing",

                title: rule.title,

                proof: "",

                sentenceIndex: -1,

                question: rule.question

            });

        }

    });

}


// DISPLAY STATISTICS

function displayStats() {

    const confirmed = currentFindings.filter(
        item => item.label === "Confirmed"
    ).length;

    const unclear = currentFindings.filter(
        item => item.label === "Unclear"
    ).length;

    const missing = currentFindings.filter(
        item => item.label === "Missing"
    ).length;

    stats.innerHTML = `

        <div class="stat confirmed">
            <strong>${confirmed}</strong>
            <span>Confirmed requirements</span>
        </div>

        <div class="stat unclear">
            <strong>${unclear}</strong>
            <span>Unclear requirements</span>
        </div>

        <div class="stat missing">
            <strong>${missing}</strong>
            <span>Missing requirements</span>
        </div>

    `;

}


// DISPLAY ORIGINAL REQUEST WITH CLICK TO PROOF

function displayOriginalRequest() {

    sourceText.innerHTML = "";

    currentSentences.forEach((sentence, index) => {

        const span = document.createElement("span");

        span.textContent = sentence + " ";

        span.dataset.index = index;

        sourceText.appendChild(span);

    });

}


// DISPLAY FINDINGS

function displayFindings() {

    findings.innerHTML = "";

    findingCount.textContent =
        `${currentFindings.length} findings`;

    currentFindings.forEach((item, index) => {

        const card = document.createElement("div");

        card.className = "finding";

        const proof = item.proof
            ? `<p class="proof">"${escapeHTML(item.proof)}"</p>`
            : `<p>No supporting text found in the request.</p>`;

        card.innerHTML = `

            <div class="finding-top">

                <span class="status ${item.label.toLowerCase()}">
                    ${item.label}
                </span>

                <strong>${escapeHTML(item.title)}</strong>

            </div>

            ${proof}

        `;

        card.addEventListener("click", () => {

            highlightProof(item, card);

        });

        findings.appendChild(card);

    });

}


// ESCAPE HTML TO PREVENT INJECTED MARKUP

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"

        };

        return entities[character];

    });

}


// CLICK TO PROOF

function highlightProof(item, selectedCard) {

    document.querySelectorAll(".finding").forEach(card => {

        card.classList.remove("active");

    });

    selectedCard.classList.add("active");

    displayOriginalRequest();

    if (item.sentenceIndex < 0) {

        return;

    }

    const spans = sourceText.querySelectorAll("span");

    const target = spans[item.sentenceIndex];

    if (target) {

        const mark = document.createElement("mark");

        if (item.label === "Unclear") {

            mark.classList.add("unclear-mark");

        }

        mark.textContent = target.textContent;

        target.replaceWith(mark);

        mark.scrollIntoView({

            behavior: "smooth",

            block: "nearest"

        });

    }

}


// GENERATE PROJECT BRIEF

function generateBrief() {

    const confirmed = currentFindings.filter(
        item => item.label === "Confirmed"
    );

    const unclear = currentFindings.filter(
        item => item.label === "Unclear"
    );

    const missing = currentFindings.filter(
        item => item.label === "Missing"
    );

    let brief = `BRIEFREADY — PROJECT BRIEF

PROJECT OVERVIEW
${currentRequest}

CONFIRMED REQUIREMENTS
`;

    if (confirmed.length === 0) {

        brief += "No requirements have been identified as confirmed.\n";

    } else {

        confirmed.forEach(item => {

            brief += `- ${item.title}\n`;

        });

    }

    brief += `

UNCLEAR REQUIREMENTS
`;

    if (unclear.length === 0) {

        brief += "No vague terms detected by the current rules.\n";

    } else {

        unclear.forEach(item => {

            brief += `- ${item.title}\n`;

        });

    }

    brief += `

MISSING INFORMATION
`;

    if (missing.length === 0) {

        brief += "No missing items detected by the current rules.\n";

    } else {

        missing.forEach(item => {

            brief += `- ${item.title}\n`;

        });

    }

    brief += `

PROJECT STATUS
To be confirmed by the client.

IMPORTANT
This brief is generated from the available request.
All requirements must be reviewed and approved by both parties.
No quotation or confirmation is automatically generated.
`;

    briefOutput.value = brief;

}


// GENERATE CHECKLIST

function generateChecklist() {

    checklist.innerHTML = "";

    const tasks = [

        "Confirm the required website pages",

        "Finalise the required features",

        "Confirm the design and visual style",

        "Collect all images and content",

        "Agree on the project deadline",

        "Confirm the project budget",

        "Define project completion criteria",

        "Review and approve the final brief"

    ];

    tasks.forEach(task => {

        const label = document.createElement("label");

        label.className = "check-item";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        const span = document.createElement("span");

        span.textContent = task;

        label.appendChild(checkbox);

        label.appendChild(span);

        checklist.appendChild(label);

    });

}


// GENERATE PRIORITY QUESTIONS

function generateQuestions() {

    questions.innerHTML = "";

    const missing = currentFindings.filter(
        item => item.label === "Missing"
    );

    const unclear = currentFindings.filter(
        item => item.label === "Unclear"
    );

    const allQuestions = [

        ...missing.map(item => ({

            text: item.question,

            reason: item.title

        })),

        ...unclear.map(item => ({

            text: item.question,

            reason: item.title

        }))

    ];

    // Avoid duplicate questions

    const uniqueQuestions = [

        ...new Map(

            allQuestions.map(item => [

                item.text.toLowerCase(),

                item

            ])

        ).values()

    ];

    uniqueQuestions.forEach((item, index) => {

        const card = document.createElement("div");

        card.className = "question";

        card.innerHTML = `

            <span class="priority">
                ${index < 3 ? "HIGH" : "NEXT"}
            </span>

            <div>

                <p>${escapeHTML(item.text)}</p>

                <small>
                    Related to: ${escapeHTML(item.reason)}
                </small>

            </div>

        `;

        questions.appendChild(card);

    });

    if (uniqueQuestions.length === 0) {

        questions.textContent =
            "No clarification questions were generated by the current rules.";

    }

}


// DETECT CONFLICTS

function detectConflicts() {

    conflicts.innerHTML = "";

    conflicts.classList.add("hidden");

    const datePatterns = [

        /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/g,

        /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b/gi,

        /\b(?:today|tomorrow|next week|next month|end of month)\b/gi

    ];

    let dates = [];

    datePatterns.forEach(pattern => {

        const matches = currentRequest.match(pattern);

        if (matches) {

            dates.push(...matches);

        }

    });

    dates = [...new Set(dates.map(date => date.toLowerCase()))];

    if (dates.length > 1) {

        conflicts.classList.remove("hidden");

        conflicts.textContent =
            "⚠ Possible deadline conflict: multiple date expressions were found (" +
            dates.join(", ") +
            "). Please verify whether these refer to the same deadline or different milestones.";

    }

}


// COPY PROJECT BRIEF

copyBriefBtn.addEventListener("click", async () => {

    try {

        await navigator.clipboard.writeText(briefOutput.value);

        copyBriefBtn.textContent = "Copied ✓";

        setTimeout(() => {

            copyBriefBtn.textContent = "Copy brief ↗";

        }, 2000);

    } catch (error) {

        briefOutput.select();

        document.execCommand("copy");

        copyBriefBtn.textContent = "Copied ✓";

    }

});


// SAVE DRAFT USING LOCAL STORAGE

saveBtn.addEventListener("click", () => {

    const draft = {

        request: currentRequest,

        brief: briefOutput.value,

        savedAt: new Date().toISOString()

    };

    try {

        localStorage.setItem(
            "briefreadyDraft",
            JSON.stringify(draft)
        );

        saveStatus.textContent = "Draft saved on this device ✓";

    } catch (error) {

        saveStatus.textContent = "Unable to save draft in this browser.";

    }

});


// RESTORE SAVED DRAFT

function loadSavedDraft() {

    try {

        const saved = localStorage.getItem("briefreadyDraft");

        if (!saved) return;

        const draft = JSON.parse(saved);

        if (draft.request) {

            requestInput.value = draft.request;

            updateCharacterCount();

        }

    } catch (error) {

        console.error("Could not restore saved draft:", error);

    }

}


// ANSWER LOOP

addReplyBtn.addEventListener("click", () => {

    const reply = clientReply.value.trim();

    if (!reply) {

        alert("Please enter the client's reply first.");

        return;

    }

    // Add the client's reply to the original request

    const updatedRequest =

        currentRequest +

        "\n\nCLIENT REPLY:\n" +

        reply;

    requestInput.value = updatedRequest;

    updateCharacterCount();

    clientReply.value = "";

    // Analyse the updated request again

    analyseRequest();

});


// INITIALISE APPLICATION

loadSavedDraft();

updateCharacterCount();

function detectRisks(request) {
    const text = request.toLowerCase();
    const risks = [];

    if (
        text.includes("budget not") ||
        text.includes("haven't finalised the budget") ||
        text.includes("budget isn't finalised")
    ) {
        risks.push({
            title: "Budget Risk",
            level: "High",
            reason: "The client has not finalised the budget.",
            suggestion: "Confirm the budget before starting the project."
        });
    }

    if (
        text.includes("3 weeks") ||
        text.includes("2 weeks") ||
        text.includes("urgent") ||
        text.includes("as soon as possible")
    ) {
        risks.push({
            title: "Timeline Risk",
            level: "Medium",
            reason: "The requested deadline may be challenging.",
            suggestion: "Check whether the timeline matches the project scope."
        });
    }

    if (
        text.includes("later") ||
        text.includes("will share") ||
        text.includes("not provided")
    ) {
        risks.push({
            title: "Missing Assets Risk",
            level: "Medium",
            reason: "Some required assets have not been provided.",
            suggestion: "Ask the client to share all required assets."
        });
    }

    if (
        text.includes("not sure") ||
        text.includes("maybe") ||
        text.includes("i'm not sure") ||
        text.includes("not decided")
    ) {
        risks.push({
            title: "Unclear Requirements",
            level: "Medium",
            reason: "Some project requirements are uncertain.",
            suggestion: "Clarify these requirements before development."
        });
    }

    return risks;
}

function displayRisks(request) {
    const container = document.getElementById("riskResults");
    const risks = detectRisks(request);

    container.innerHTML = "";

    if (risks.length === 0) {
        container.innerHTML =
            "<p>No obvious risks detected. Review the brief manually.</p>";
        return;
    }

    risks.forEach(risk => {
        const card = document.createElement("div");

        card.className =
            "risk-card " + risk.level.toLowerCase();

        card.innerHTML = `
            <h3>${risk.title}</h3>
            <p>${risk.reason}</p>
            <p><strong>Suggested action:</strong>
            ${risk.suggestion}</p>
            <p class="risk-level">Risk: ${risk.level}</p>
        `;

        container.appendChild(card);
    });
}
