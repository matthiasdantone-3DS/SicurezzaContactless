// Oggetti contactless supportati
const OBJECTS = [
  { id: "card", name: "Carta di pagamento", icon: "💳" },
  { id: "badge", name: "Badge / tessera accesso", icon: "🪪" },
  { id: "keychain", name: "Portachiavi NFC", icon: "🔑" },
  { id: "tag", name: "Tag NFC su oggetti", icon: "🏷️" },
  { id: "phone", name: "Smartphone con NFC", icon: "📱" },
  { id: "watch", name: "Smartwatch", icon: "⌚" }
];

// Domande guidate. Ogni opzione ha un punteggio di rischio 0 (basso) .. 2 (alto).
const QUESTIONS = [
  {
    id: "place",
    text: "Dove tieni di solito gli oggetti contactless?",
    options: [
      { label: "Tasca anteriore o borsa chiusa", value: 0 },
      { label: "Zaino o giacca", value: 1 },
      { label: "Tasca posteriore dei pantaloni", value: 2 },
      { label: "In vista o appesi", value: 2 }
    ]
  },
  {
    id: "shield",
    text: "Usi una custodia che blocca i segnali (RFID-blocking)?",
    options: [
      { label: "Sì, sempre", value: 0 },
      { label: "A volte", value: 1 },
      { label: "No, mai", value: 2 }
    ]
  },
  {
    id: "unattended",
    text: "Lasci mai gli oggetti incustoditi (tavolo, auto, ufficio)?",
    options: [
      { label: "Mai", value: 0 },
      { label: "Raramente", value: 1 },
      { label: "Spesso", value: 2 }
    ]
  },
  {
    id: "notifications",
    text: "Hai attivato le notifiche per ogni transazione o accesso?",
    options: [
      { label: "Sì, notifiche push", value: 0 },
      { label: "Solo email", value: 1 },
      { label: "No", value: 2 }
    ]
  },
  {
    id: "limitKnow",
    text: "Conosci il limite giornaliero di spesa contactless della tua carta?",
    options: [
      { label: "Sì", value: 0 },
      { label: "No", value: 2 }
    ]
  },
  {
    id: "limitSet",
    text: "Hai impostato un limite di spesa giornaliero basso?",
    options: [
      { label: "Sì", value: 0 },
      { label: "No", value: 2 },
      { label: "Non so come fare", value: 2 }
    ]
  },
  {
    id: "statement",
    text: "Controlli l'estratto conto almeno una volta a settimana?",
    options: [
      { label: "Sì", value: 0 },
      { label: "No", value: 2 }
    ]
  },
  {
    id: "share",
    text: "Condividi badge o portachiavi con altre persone?",
    options: [
      { label: "No", value: 0 },
      { label: "Sì, a volte", value: 1 },
      { label: "Sì, spesso", value: 2 }
    ]
  },
  {
    id: "nfcToggle",
    text: "Disabiliti NFC sul telefono quando non paghi?",
    appliesTo: ["phone", "watch"],
    options: [
      { label: "Sì", value: 0 },
      { label: "No", value: 1 },
      { label: "Non so come fare", value: 2 }
    ]
  },
  {
    id: "blockKnow",
    text: "Sai come bloccare subito la carta o l'account in caso di furto?",
    options: [
      { label: "Sì", value: 0 },
      { label: "No", value: 2 }
    ]
  },
  {
    id: "cluster",
    text: "Tieni più oggetti contactless nello stesso posto?",
    options: [
      { label: "No", value: 0 },
      { label: "Sì", value: 1 }
    ]
  },
  {
    id: "pin",
    text: "Cambi il PIN periodicamente?",
    appliesTo: ["card", "phone", "watch", "badge"],
    options: [
      { label: "Sì", value: 0 },
      { label: "No", value: 2 },
      { label: "Non applicabile", value: 0 }
    ]
  }
];

// Filtra le domande in base agli oggetti selezionati
function getQuestions(selectedIds) {
  return QUESTIONS.filter(q => {
    if (!q.appliesTo) return true;
    return q.appliesTo.some(id => selectedIds.includes(id));
  });
}

function riskLevel(score, max) {
  const ratio = max > 0 ? score / max : 0;
  if (ratio < 0.34) return "basso";
  if (ratio < 0.67) return "medio";
  return "alto";
}

function riskClass(level) {
  if (level === "basso") return "risk-low";
  if (level === "medio") return "risk-med";
  return "risk-high";
}

// Consigli pratici in base alle risposte e agli oggetti
function buildAdvice(selectedIds, answers) {
  const advice = [];
  const byId = {};
  answers.forEach(a => { byId[a.id] = a.value; });

  if (byId.shield !== 0) advice.push("Compra una custodia schermata (RFID-blocking) e usala quando non paghi.");
  if (byId.place >= 1) advice.push("Tieni gli oggetti in tasca anteriore o in borsa chiusa, mai in tasca posteriore.");
  if (byId.unattended >= 1) advice.push("Non lasciare mai gli oggetti incustoditi, nemmeno per poco.");
  if (byId.notifications !== 0) advice.push("Attiva le notifiche push per ogni transazione e accesso.");
  if (byId.limitKnow !== 0 || byId.limitSet !== 0) advice.push("Imposta un limite di spesa giornaliero basso e impara come cambiarlo.");
  if (byId.statement !== 0) advice.push("Controlla l'estratto conto almeno una volta a settimana.");
  if (byId.share !== 0) advice.push("Non condividere badge o portachiavi con nessuno.");
  if (byId.nfcToggle !== undefined && byId.nfcToggle !== 0) advice.push("Disabilita NFC sul telefono quando non paghi.");
  if (byId.blockKnow !== 0) advice.push("Salva il numero per bloccare subito carta e account in caso di furto.");
  if (byId.cluster !== 0) advice.push("Separa gli oggetti contactless per ridurre il rischio di lettura incrociata.");
  if (byId.pin !== undefined && byId.pin !== 0) advice.push("Cambia il PIN periodicamente e non usare codici facili.");

  if (selectedIds.includes("card")) advice.push("Per la carta: attiva il blocco contactless nell'app della banca se disponibile.");
  if (selectedIds.includes("badge")) advice.push("Per il badge: segnala subito allocazione o furto al responsabile.");
  if (selectedIds.includes("keychain") || selectedIds.includes("tag")) advice.push("Per i tag NFC: usa solo tag con protezione in scrittura e non salvare dati sensibili.");
  if (selectedIds.includes("phone") || selectedIds.includes("watch")) advice.push("Per telefono/smartwatch: usa blocco schermo forte e aggiorna il sistema.");

  // Rimuovi duplicati
  return [...new Set(advice)];
}
