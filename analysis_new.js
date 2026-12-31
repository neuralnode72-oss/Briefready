// BRIEFREADY: rule-based brief review. No AI model, nothing leaves the browser.
const $ = id => document.getElementById(id);
const KEY = "briefreadyDraft";

let replies = [];      // { text, answers }
let sentences = [];    // { text, fromReply, answers }
let findings = [];
let analysed = "";     // request used for the last analysis
let builtBrief = "";   // last generated brief, to detect manual edits

const SAMPLE = "I need a modern website for my bakery quickly. It should have a contact form. I will send photos.";

const FEATURES = [
  ["Website or app", /\b(website|web ?app|mobile app|online store|e-commerce store)\b/i],
  ["Contact form", /\bcontact (us )?(form|page)\b/i],
  ["Login system", /\b(login|log in|sign in|user accounts?)\b/i],
  ["Online payment", /\b(payment gateway|online payments?|checkout|pay online)\b/i],
  ["Product display", /\b(products?|product catalog(ue)?)\b/i],
  ["Client provides photos", /\b(send|provide|share)\b.{0,15}\b(photos|images|pictures)\b/i],
  ["Booking system", /\b(booking|reservations?|appointments?)\b/i],
  ["Admin panel", /\badmin (panel|dashboard)\b/i],
  ["Mobile-friendly design", /\b(responsive|mobile[- ]friendly|all devices)\b/i],
  ["Search", /\bsearch (bar|feature|functionality)\b/i],
  ["Blog section", /\b(blog|news section)\b/i]
];

const VAGUE = {
  "modern": "Can you share a website whose design you like?",
  "quickly": "What exact date do you need it by?",
  "asap": "What exact date do you need it by?",
  "soon": "What date do you mean by soon?",
  "simple": "Which pages and features must it include?",
  "beautiful": "Which colours, style or examples do you like?",
  "attractive": "Which colours, style or examples do you like?",
  "professional": "What does a professional look mean for you?",
  "user friendly": "What should visitors be able to do easily?",
  "fast": "Do you mean fast delivery or fast loading?",
  "cheap": "What budget range do you have?",
  "affordable": "What budget range do you have?",
  "premium": "What would make it feel premium to you?"
};

const DATE = "\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|\\b(?:jan|feb|mar|apr|may|june?|july?|aug|sep|oct|nov|dec)[a-z]*\\s+\\d{1,2}\\b|\\b\\d{1,2}[/-]\\d{1,2}(?:[/-]\\d{2,4})?\\b|\\b\\d+\\s*(?:days?|weeks?|months?)\\b";

// Listed in priority order
const MISSING = [
  ["Deadline", new RegExp(DATE + "|\\btomorrow\\b|\\bnext (week|month)\\b", "i"), "What is the exact completion date?"],
  ["Website pages", /\b(pages|homepage|home page|about page|services page)\b/i, "Which pages do you need?"],
  ["Completion criteria", /\b(acceptance|completion) criteria|finished when|complete when|done when\b/i, "How will we decide the project is done?"],
  ["Purpose", /\b(purpose|goal|so that|want customers|to sell|to show)\b/i, "What should the website help you achieve?"],
  ["Text content", /\b(content|text|copywriting)\b/i, "Who will write the website text?"],
  ["Budget", /\bbudget\b|(₹|\$|\brs\.?|\binr)\s*\d|\d\s*(rs|rupees|inr|dollars)\b/i, "What is your budget range?"],
  ["Hosting and domain", /\b(hosting|domain|deployment)\b/i, "Who will arrange the domain and hosting?"],
  ["Maintenance", /\b(maintenance|support|after launch)\b/i, "Do you need support after launch?"]
];

const split = text => text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean);
const clean = s => s.toLowerCase().replace(/’/g, "'");

function isNegated(sentence, match) {
  return /\b(no|not|don't|dont|doesn't|without|never)\b[^.,;!?]{0,25}$/.test(clean(sentence.slice(0, match.index)).split(/\bbut\b/).pop());
}

function analyse() {
  const request = $("requestInput").value.trim();
  $("inputError").textContent = "";
  if (request.length < 10) {
    $("inputError").textContent = "Please enter a longer client request.";
    return false;
  }
  const edited = builtBrief && $("briefOutput").value !== builtBrief;
  if (edited && !confirm("This rebuilds the brief and replaces your edits. Continue?")) return false;
  if (analysed && request !== analysed) replies = [];
  analysed = request;

  sentences = split(request).map(text => ({ text }));
  replies.forEach(r => split(r.text).forEach(text =>
    sentences.push({ text, fromReply: true, answers: r.answers })));

  findings = [];
  const wanted = new Set(), rejected = new Set();
  const add = (label, title, index, question = "") =>
    findings.push({ label, title, index, question, proof: index < 0 ? "" : sentences[index].text });

  sentences.forEach((s, i) => {
    const hedged = /\b(maybe|might|not sure|possibly)\b/i.test(s.text);
    FEATURES.forEach(([name, pattern]) => {
      const match = pattern.exec(s.text);
      if (!match) return;
      if (hedged) add("Unclear", name, i, `Do you definitely need: ${name.toLowerCase()}?`);
      else if (isNegated(s.text, match)) rejected.add(name);
      else { wanted.add(name); add("Confirmed", name, i); }
    });
    Object.keys(VAGUE).forEach(word => {
      if (new RegExp(`\\b${word}\\b`, "i").test(s.text)) add("Unclear", `"${word}"`, i, VAGUE[word]);
    });
  });

  MISSING.forEach(([title, pattern, question]) => {
    const i = sentences.findIndex(s =>pattern.test(s.text));
    const s = sentences[i];
    const unsure = s?.fromReply && /\b(no|not|don't|maybe)\b/i.test(s.text);
    if( i< 0 || unsure) add("Missing", title, -1 ,question);
    else if(s.fromReply && s.answers !== title) add("Confirmed",title,i);
  });
  // A reply the user linked to a question closes that point, quoting the reply
  replies.forEach(r => {
    if (!r.answers) return;
    findings = findings.filter(f => !(f.title === r.answers && f.label !== "Confirmed"));
    const i = sentences.findIndex(s => s.answers === r.answers);
    add("Confirmed", r.answers, i);
    findings[findings.length - 1].proof = r.text;
  });

  render();
  showConflicts(wanted, rejected);
  $("results").classList.remove("hidden");
  return true;
}

// Only features and pages are things to build (not budget, deadline etc.)
const isDeliverable = f => f.title === "Website pages" || FEATURES.some(([name]) => name === f.title);

const byLabel = label => findings.filter(f => f.label === label);
const openItems = () => [...byLabel("Missing"), ...byLabel("Unclear")];

function render() {
  $("stats").innerHTML = ["Confirmed", "Unclear", "Missing"].map(l =>
    `<div class="stat ${l.toLowerCase()}"><strong>${byLabel(l).length}</strong><span>${l}</span></div>`).join("");
  showSource(-1);

  $("findingCount").textContent = `${findings.length} findings`;
  $("findings").replaceChildren(...findings.map(f => {
    const card = document.createElement("div");
    card.className = "finding";
    card.tabIndex = 0;
    card.innerHTML = `<div class="finding-top"><span class="status ${f.label.toLowerCase()}">${f.label}</span><strong></strong></div><p class="proof"></p>`;
    card.querySelector("strong").textContent = f.title;
    card.querySelector("p").textContent = f.proof ? `"${f.proof}"` : "Not mentioned in the request.";
    const open = () => {
      document.querySelectorAll(".finding").forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      showSource(f.index, f.label);
    };
    card.onclick = open;
    card.onkeydown = e => { if (e.key === "Enter") open(); };
    return card;
  }));

  const list = (items, line) => items.length ? items.map(line).join("\n") : "- To be confirmed";
  builtBrief = `PROJECT BRIEF

ORIGINAL REQUEST
"${analysed}"
${replies.map(r => `\nCLIENT REPLY\n"${r.text}"`).join("\n")}

CONFIRMED
${list(byLabel("Confirmed"), f => `- ${f.title}: "${f.proof}"`)}

UNCLEAR (to be confirmed)
${list(byLabel("Unclear"), f => `- ${f.title}: "${f.proof}"`)}

MISSING (to be confirmed)
${list(byLabel("Missing"), f => `- ${f.title}`)}

DELIVERABLES
${list(byLabel("Confirmed").filter(isDeliverable), f => `- ${f.title}`)}

QUESTIONS FOR THE CLIENT
${list(openItems(), (f, i) => `${i + 1}. ${f.question}`)}
`;
  $("briefOutput").value = builtBrief;

  const deliverables = [...new Set(byLabel("Confirmed").filter(isDeliverable).map(f => f.title))];
  $("checklist").replaceChildren(...deliverables.map(name => {
    const row = document.createElement("div");
    row.className = "check-item";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.setAttribute("aria-label", name);
    const text = document.createElement("span");
    text.contentEditable = "true";
    text.textContent = name;
    row.append(box, text);
    return row;
  }));

  $("questions").replaceChildren(...openItems().map((f, i) => {
    const card = document.createElement("div");
    card.className = "question";
    card.innerHTML = `<span class="priority">${i < 3 ? "HIGH" : "NEXT"}</span><div><p></p><small></small></div>`;
    card.querySelector("p").textContent = f.question;
    card.querySelector("small").textContent = `Related to: ${f.title}`;
    return card;
  }));

  const options = openItems().map(f => new Option(f.question, f.title));
  $("answerFor").replaceChildren(new Option("General reply", ""), ...options);
}

function showSource(active, label) {
  $("sourceText").replaceChildren(...sentences.map((s, i) => {
    const el = document.createElement(i === active ? "mark" : "span");
    if (i === active && label === "Unclear") el.className = "unclear-mark";
    el.textContent = (s.fromReply ? "[Reply] " : "") + s.text + " ";
    return el;
  }));
}

function showConflicts(wanted, rejected) {
  const all = sentences.map(s => s.text).join(" ");
  const dates = [...new Set((all.match(new RegExp(DATE, "gi")) || []).map(d => d.toLowerCase()))];
  const warnings = [];
  if (dates.length > 1) warnings.push(`Different deadlines: ${dates.join(", ")}.`);
  wanted.forEach(name => {
    if (rejected.has(name)) warnings.push(`${name} is both requested and refused.`);
  });
  $("conflicts").textContent = warnings.length ? "⚠ Please verify. " + warnings.join(" ") : "";
  $("conflicts").classList.toggle("hidden", !warnings.length);
}

const count = () => $("charCount").textContent = `${$("requestInput").value.length} characters`;
const run = () => { if (analyse()) $("results").scrollIntoView({ behavior: "smooth" }); };

// Dropdown so a short reply like "Home, About, Contact" answers the right question
const answerFor = document.createElement("select");
answerFor.id = "answerFor";
answerFor.setAttribute("aria-label", "Which question does this reply answer?");
answerFor.style.cssText = "width:100%;padding:10px;margin-bottom:10px";
$("clientReply").before(answerFor);

$("requestInput").oninput = count;
$("sampleBtn").onclick = () => { $("requestInput").value = SAMPLE; count(); };
$("analyseBtn").onclick = run;
$("reanalyzeBtn").onclick = run;

$("addReplyBtn").onclick = () => {
  const text = $("clientReply").value.trim();
  if (!text) return alert("Please enter the client's reply first.");
  replies.push({ text, answers: answerFor.value });
  if (analyse()) $("clientReply").value = "";
  else replies.pop();
};

$("copyBriefBtn").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("briefOutput").value);
  } catch {
    $("briefOutput").select();
    document.execCommand("copy");
  }
  $("copyBriefBtn").textContent = "Copied ✓";
  setTimeout(() => $("copyBriefBtn").textContent = "Copy brief ↗", 2000);
};

$("saveBtn").onclick = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ request: analysed, replies, brief: $("briefOutput").value }));
    $("saveStatus").textContent = "Draft saved on this device ✓";
  } catch {
    $("saveStatus").textContent = "Unable to save in this browser.";
  }
};

try {
  const draft = JSON.parse(localStorage.getItem(KEY));
  if (draft?.request) {
    $("requestInput").value = draft.request;
    replies = draft.replies || [];
    if (analyse() && draft.brief) $("briefOutput").value = draft.brief;
  }
} catch (error) {
  console.error("Could not restore draft:", error);
}
count();