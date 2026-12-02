// Venue assistant. Runs entirely in the page: it matches the question against a small set of
// topics (menu, prices, address, phone, hours, events, Syros, socials) and answers only from
// Braziliana's own facts below and the sample menu. Anything else gets a polite "only Braziliana" reply.
// It is scripted, not an AI model; it could later be connected to an API with the same facts.
import { MENU, MENU_IS_SAMPLE, pick, price, plain } from "./menu-data.js?v=20";
import { CHAT_CONFIG } from "./chat-config.js?v=23";

const FACTS = {
  tel: "+302117108428", telShow: "211 710 8428",
  syrosTel: "+302281076356", syrosTelShow: "2281 076356",
  ig: "https://www.instagram.com/brazilianabar/", dm: "https://ig.me/m/brazilianabar",
  fb: "https://www.facebook.com/141907829240193",
  maps: "https://www.google.com/maps/dir/?api=1&destination=%CE%91%CF%81%CE%BA%CE%AC%CE%B4%CF%89%CE%BD%204%2C%20118%2052%20%CE%91%CE%B8%CE%AE%CE%BD%CE%B1",
};

const S = {
  el: {
    title: "Βοηθός Βραζιλιάνας", sub: "Μενού, διεύθυνση, εκδηλώσεις", placeholder: "Γράψε την ερώτησή σου…", send: "Αποστολή", open: "Άνοιξε τον βοηθό", close: "Κλείσιμο",
    hello: "Γεια! Ρώτα με για το μενού και τις τιμές, πού βρισκόμαστε, το τηλέφωνο ή τις εκδηλώσεις.",
    chips: ["Μενού", "Καφές", "Κοκτέιλ", "Πού είστε;", "Τηλέφωνο", "Εκδηλώσεις"],
    menuAll: "Διάλεξε κατηγορία:", sample: "Ενδεικτικό μενού, οι τιμές είναι παράδειγμα.",
    address: "Αρκάδων 4, Πλατεία Μερκούρη, Άνω Πετράλωνα, 118 52 Αθήνα.", directions: "Οδηγίες στον χάρτη",
    phone: `Πάρε μας τηλέφωνο: <a href="tel:${FACTS.tel}">${FACTS.telShow}</a>`,
    hours: "Είμαστε ανοιχτά κάθε μέρα, 10:00 με 02:00.",
    events: "Κάνουμε παρουσιάσεις βιβλίων, βραδιές ποίησης και εκδηλώσεις για παιδιά. Η πιο πρόσφατη: «Λέξεις από λάσπη» του Σπύρου Τσίκνα, Πέμπτη 26/11. Τις επόμενες τις ανακοινώνουμε στο Instagram.",
    host: "Θέλεις να κάνεις εκδήλωση εδώ; Στείλε μας μήνυμα.", dm: "Μήνυμα στο Instagram",
    syros: `Υπάρχει και Βραζιλιάνα στην Άνω Σύρο: Δον Ιωάννου Στεφάνου 8, τηλ. <a href="tel:${FACTS.syrosTel}">${FACTS.syrosTelShow}</a>.`,
    social: `Instagram <a href="${FACTS.ig}" target="_blank" rel="noopener">@brazilianabar</a> και Facebook <a href="${FACTS.fb}" target="_blank" rel="noopener">Braziliana BAR</a>.`,
    item: (n, p, d) => `${n}: <b>${p}</b>.${d ? ` ${d}.` : ""}`,
    fallback: "Μπορώ να βοηθήσω μόνο με τη Βραζιλιάνα: μενού και τιμές, διεύθυνση, τηλέφωνο, ώρες και εκδηλώσεις.",
  },
  en: {
    title: "Braziliana assistant", sub: "Menu, address, events", placeholder: "Ask a question…", send: "Send", open: "Open the assistant", close: "Close",
    hello: "Hi! Ask me about the menu and prices, where we are, our phone number or upcoming evenings.",
    chips: ["Menu", "Coffee", "Cocktails", "Where are you?", "Phone", "Events"],
    menuAll: "Pick a category:", sample: "Sample menu, prices are examples.",
    address: "Arkadon 4, Plateia Merkouri, Ano Petralona, 118 52 Athens.", directions: "Directions on the map",
    phone: `Call us: <a href="tel:${FACTS.tel}">${FACTS.telShow}</a>`,
    hours: "We're open every day, 10:00 to 02:00.",
    events: "We host book launches, poetry nights and events for kids. The latest: “Words from Mud” by Spyros Tsiknas, Thursday 26/11. New dates go up on Instagram.",
    host: "Want to host an event here? Send us a message.", dm: "Message us on Instagram",
    syros: `There's also a Braziliana in Ano Syros: Don Ioannou Stefanou 8, tel. <a href="tel:${FACTS.syrosTel}">${FACTS.syrosTelShow}</a>.`,
    social: `Instagram <a href="${FACTS.ig}" target="_blank" rel="noopener">@brazilianabar</a> and Facebook <a href="${FACTS.fb}" target="_blank" rel="noopener">Braziliana BAR</a>.`,
    item: (n, p, d) => `${n}: <b>${p}</b>.${d ? ` ${d}.` : ""}`,
    fallback: "I can only help with Braziliana: menu and prices, address, phone, hours and events.",
  },
  fr: {
    title: "Assistant Braziliana", sub: "Carte, adresse, événements", placeholder: "Posez votre question…", send: "Envoyer", open: "Ouvrir l'assistant", close: "Fermer",
    hello: "Bonjour ! Demandez-moi la carte et les prix, l'adresse, le téléphone ou les prochaines soirées.",
    chips: ["Carte", "Café", "Cocktails", "Où êtes-vous ?", "Téléphone", "Événements"],
    menuAll: "Choisissez une catégorie :", sample: "Carte d'exemple, prix indicatifs.",
    address: "Arkadon 4, place Merkouri, Ano Petralona, 118 52 Athènes.", directions: "Itinéraire sur la carte",
    phone: `Appelez-nous : <a href="tel:${FACTS.tel}">${FACTS.telShow}</a>`,
    hours: "Nous sommes ouverts tous les jours, de 10h à 2h.",
    events: "Nous accueillons des lancements de livres, des soirées poésie et des événements pour enfants. Le dernier : « Λέξεις από λάσπη » de Spyros Tsiknas, jeudi 26/11. Les prochaines dates sont sur Instagram.",
    host: "Envie d'organiser un événement ici ? Écrivez-nous.", dm: "Message sur Instagram",
    syros: `Il existe aussi une Braziliana à Ano Syros : Don Ioannou Stefanou 8, tél. <a href="tel:${FACTS.syrosTel}">${FACTS.syrosTelShow}</a>.`,
    social: `Instagram <a href="${FACTS.ig}" target="_blank" rel="noopener">@brazilianabar</a> et Facebook <a href="${FACTS.fb}" target="_blank" rel="noopener">Braziliana BAR</a>.`,
    item: (n, p, d) => `${n} : <b>${p}</b>.${d ? ` ${d}.` : ""}`,
    fallback: "Je ne peux répondre qu'à propos de Braziliana : carte et prix, adresse, téléphone, horaires et événements.",
  },
  es: {
    title: "Asistente Braziliana", sub: "Carta, dirección, eventos", placeholder: "Escribe tu pregunta…", send: "Enviar", open: "Abrir el asistente", close: "Cerrar",
    hello: "¡Hola! Pregúntame por la carta y los precios, dónde estamos, el teléfono o las próximas noches.",
    chips: ["Carta", "Café", "Cócteles", "¿Dónde estáis?", "Teléfono", "Eventos"],
    menuAll: "Elige una categoría:", sample: "Carta de ejemplo, precios orientativos.",
    address: "Arkadon 4, plaza Merkouri, Ano Petralona, 118 52 Atenas.", directions: "Cómo llegar en el mapa",
    phone: `Llámanos: <a href="tel:${FACTS.tel}">${FACTS.telShow}</a>`,
    hours: "Abrimos todos los días, de 10:00 a 02:00.",
    events: "Organizamos presentaciones de libros, noches de poesía y eventos para niños. La más reciente: «Λέξεις από λάσπη» de Spyros Tsiknas, jueves 26/11. Las próximas fechas salen en Instagram.",
    host: "¿Quieres organizar un evento aquí? Escríbenos.", dm: "Mensaje por Instagram",
    syros: `También hay una Braziliana en Ano Syros: Don Ioannou Stefanou 8, tel. <a href="tel:${FACTS.syrosTel}">${FACTS.syrosTelShow}</a>.`,
    social: `Instagram <a href="${FACTS.ig}" target="_blank" rel="noopener">@brazilianabar</a> y Facebook <a href="${FACTS.fb}" target="_blank" rel="noopener">Braziliana BAR</a>.`,
    item: (n, p, d) => `${n}: <b>${p}</b>.${d ? ` ${d}.` : ""}`,
    fallback: "Solo puedo ayudar con Braziliana: carta y precios, dirección, teléfono, horarios y eventos.",
  },
  ar: {
    title: "مساعد Braziliana", sub: "القائمة، العنوان، الفعاليات", placeholder: "اكتب سؤالك…", send: "إرسال", open: "افتح المساعد", close: "إغلاق",
    hello: "مرحباً! اسألني عن القائمة والأسعار، أو أين نحن، أو رقم الهاتف، أو الأمسيات القادمة.",
    chips: ["القائمة", "قهوة", "كوكتيلات", "أين أنتم؟", "الهاتف", "الفعاليات"],
    menuAll: "اختر فئة:", sample: "قائمة تجريبية، والأسعار للتوضيح فقط.",
    address: "أركادون 4، ساحة ميركوري، آنو بيترالونا، 118 52 أثينا.", directions: "الاتجاهات على الخريطة",
    phone: `اتصل بنا: <a href="tel:${FACTS.tel}" dir="ltr">${FACTS.telShow}</a>`,
    hours: "نحن مفتوحون يوميًا من 10:00 صباحًا حتى 02:00 بعد منتصف الليل.",
    events: "نستضيف حفلات إطلاق كتب وأمسيات شعرية وفعاليات للأطفال. آخرها: «Λέξεις από λάσπη» لسبيروس تسيكناس، الخميس 26/11. ننشر المواعيد الجديدة على إنستغرام.",
    host: "هل تريد تنظيم فعالية هنا؟ راسلنا.", dm: "راسلنا على إنستغرام",
    syros: `يوجد أيضاً فرع Braziliana في آنو سيروس: دون يوانو ستيفانو 8، هاتف <a href="tel:${FACTS.syrosTel}" dir="ltr">${FACTS.syrosTelShow}</a>.`,
    social: `إنستغرام <a href="${FACTS.ig}" target="_blank" rel="noopener" dir="ltr">@brazilianabar</a> وفيسبوك <a href="${FACTS.fb}" target="_blank" rel="noopener">Braziliana BAR</a>.`,
    item: (n, p, d) => `${n}: <b>${p}</b>.${d ? ` ${d}.` : ""}`,
    fallback: "يمكنني المساعدة فقط في ما يخص Braziliana: القائمة والأسعار، العنوان، الهاتف، المواعيد والفعاليات.",
  },
};

// Bia: the assistant's name (short for Braziliana, and a common Brazilian nickname)
const BIA = {
  el: { title: "Bia", sub: "Η βοηθός της Βραζιλιάνας", thinking: "Η Bia σκέφτεται", nudge: "Ρώτα την Bia", hello: "Γεια, είμαι η Bia! Ρώτα με για το μενού και τις τιμές, πού βρισκόμαστε, το τηλέφωνο ή τις εκδηλώσεις." },
  en: { title: "Bia", sub: "Braziliana's assistant", thinking: "Bia is thinking", nudge: "Ask Bia", hello: "Hi, I'm Bia! Ask me about the menu and prices, where we are, our phone number or the evenings." },
  fr: { title: "Bia", sub: "L'assistante de Braziliana", thinking: "Bia réfléchit", nudge: "Demandez à Bia", hello: "Bonjour, je suis Bia ! Demandez-moi la carte et les prix, l'adresse, le téléphone ou les soirées." },
  es: { title: "Bia", sub: "La asistente de Braziliana", thinking: "Bia está pensando", nudge: "Pregunta a Bia", hello: "¡Hola, soy Bia! Pregúntame por la carta y los precios, dónde estamos, el teléfono o las noches." },
  ar: { title: "Bia", sub: "مساعدة Braziliana", thinking: "Bia تفكّر", nudge: "اسأل Bia", hello: "مرحباً، أنا Bia! اسألني عن القائمة والأسعار، أو أين نحن، أو رقم الهاتف، أو الأمسيات." },
};
Object.keys(BIA).forEach((l) => Object.assign(S[l], BIA[l]));

// Guided steps: after every answer Bia offers the next useful moves as buttons.
// The venue has no online ordering, so the path ends in a call, directions, a visit or a follow.
const G = {
  el: { menu: "Δες το μενού", choose: "Βοήθησέ με να διαλέξω", evenings: "Βραδιές & εκδηλώσεις", where: "Πού είστε;", call: "Κάλεσε για τραπέζι", directions: "Οδηγίες", follow: "Ακολούθησέ μας", host: "Θέλω να κάνω εκδήλωση", wake: "Κάτι για ξύπνημα", eat: "Κάτι να φάω", night: "Κάτι για το βράδυ", syros: "Βραζιλιάνα Σύρου", clear: "Νέα συζήτηση",
    chooseQ: "Με χαρά! Τι διάθεση έχεις;", rec: (a, b) => `Σου προτείνω ${a} ή ${b}.`, next: "Θες να κρατήσεις τραπέζι ή να έρθεις κατευθείαν;",
    followQ: "Για νέα και τις επόμενες βραδιές, ακολούθησέ μας:", eventsNext: "Θες να μαθαίνεις πρώτος για την επόμενη βραδιά ή να οργανώσεις τη δική σου;", whereNext: "Θες οδηγίες ή να μας πάρεις τηλέφωνο;", pickCat: "Διάλεξε κατηγορία:", catNext: "Θες βοήθεια να διαλέξεις ή να κρατήσεις τραπέζι;" },
  en: { menu: "See the menu", choose: "Help me choose", evenings: "Evenings & events", where: "Where are you?", call: "Call to book a table", directions: "Directions", follow: "Follow us", host: "Host my event", wake: "Something to wake up", eat: "Something to eat", night: "Something for tonight", syros: "Braziliana Syros", clear: "New chat",
    chooseQ: "Happily! What are you in the mood for?", rec: (a, b) => `I'd go for ${a} or ${b}.`, next: "Want to book a table or just drop by?",
    followQ: "For news and the next evenings, follow us:", eventsNext: "Want to hear about the next evening first, or host your own?", whereNext: "Want directions, or to give us a call?", pickCat: "Pick a category:", catNext: "Want help choosing, or to book a table?" },
  fr: { menu: "Voir la carte", choose: "Aidez-moi à choisir", evenings: "Soirées & événements", where: "Où êtes-vous ?", call: "Appeler pour réserver", directions: "Itinéraire", follow: "Suivez-nous", host: "Organiser mon événement", wake: "De quoi se réveiller", eat: "De quoi manger", night: "Pour ce soir", syros: "Braziliana Syros", clear: "Nouvelle conversation",
    chooseQ: "Avec plaisir ! Vous avez envie de quoi ?", rec: (a, b) => `Je vous conseille ${a} ou ${b}.`, next: "Vous voulez réserver une table ou passer directement ?",
    followQ: "Pour les nouvelles et les prochaines soirées, suivez-nous :", eventsNext: "Envie d'être prévenu de la prochaine soirée, ou d'organiser la vôtre ?", whereNext: "Vous voulez l'itinéraire, ou nous appeler ?", pickCat: "Choisissez une catégorie :", catNext: "Besoin d'aide pour choisir, ou de réserver une table ?" },
  es: { menu: "Ver la carta", choose: "Ayúdame a elegir", evenings: "Noches y eventos", where: "¿Dónde estáis?", call: "Llamar para reservar", directions: "Cómo llegar", follow: "Síguenos", host: "Organizar mi evento", wake: "Algo para despertar", eat: "Algo para comer", night: "Algo para esta noche", syros: "Braziliana Syros", clear: "Nueva conversación",
    chooseQ: "¡Encantada! ¿Qué te apetece?", rec: (a, b) => `Te recomiendo ${a} o ${b}.`, next: "¿Quieres reservar mesa o pasarte directamente?",
    followQ: "Para novedades y las próximas noches, síguenos:", eventsNext: "¿Quieres enterarte de la próxima noche o organizar la tuya?", whereNext: "¿Quieres cómo llegar o llamarnos?", pickCat: "Elige una categoría:", catNext: "¿Te ayudo a elegir o prefieres reservar mesa?" },
  ar: { menu: "شاهد القائمة", choose: "ساعدني في الاختيار", evenings: "الأمسيات والفعاليات", where: "أين أنتم؟", call: "اتصل لحجز طاولة", directions: "الاتجاهات", follow: "تابعنا", host: "أريد تنظيم فعالية", wake: "شيء منعش للصباح", eat: "شيء للأكل", night: "شيء للمساء", syros: "Braziliana سيروس", clear: "محادثة جديدة",
    chooseQ: "بكل سرور! ماذا تشتهي؟", rec: (a, b) => `أنصحك بـ ${a} أو ${b}.`, next: "هل تريد حجز طاولة أم المرور مباشرة؟",
    followQ: "لآخر الأخبار والأمسيات القادمة، تابعنا:", eventsNext: "هل تريد معرفة الأمسية القادمة أولاً، أم تنظيم أمسيتك؟", whereNext: "هل تريد الاتجاهات أم الاتصال بنا؟", pickCat: "اختر فئة:", catNext: "هل تريد مساعدة في الاختيار أم حجز طاولة؟" },
};
// opening call-to-action cards: [title, hint]
const CTA = {
  el: { book: ["Κράτησε τραπέζι", "Κάλεσε 211 710 8428"], menu: ["Δες το μενού", "Καφές, brunch, φαγητό, κοκτέιλ"], choose: ["Βοήθησέ με να διαλέξω", "Σου προτείνω κάτι"], evenings: ["Έλα σε μια βραδιά", "Ποίηση, βιβλία, ιστορίες"], directions: ["Πώς θα έρθεις", "Αρκάδων 4, Άνω Πετράλωνα"], follow: ["Ακολούθησέ μας", "Instagram & Facebook"], intro: "Γεια, είμαι η Bia! Τι θα ήθελες να κάνεις;" },
  en: { book: ["Book a table", "Call 211 710 8428"], menu: ["See the menu", "Coffee, brunch, food, cocktails"], choose: ["Help me choose", "I'll suggest something"], evenings: ["Come to an evening", "Poetry, books, stories"], directions: ["How to get here", "Arkadon 4, Ano Petralona"], follow: ["Follow us", "Instagram & Facebook"], intro: "Hi, I'm Bia! What would you like to do?" },
  fr: { book: ["Réserver une table", "Appeler le 211 710 8428"], menu: ["Voir la carte", "Café, brunch, cuisine, cocktails"], choose: ["Aidez-moi à choisir", "Je vous conseille"], evenings: ["Venir à une soirée", "Poésie, livres, histoires"], directions: ["Comment venir", "Arkadon 4, Ano Petralona"], follow: ["Suivez-nous", "Instagram et Facebook"], intro: "Bonjour, je suis Bia ! Que souhaitez-vous faire ?" },
  es: { book: ["Reservar mesa", "Llama al 211 710 8428"], menu: ["Ver la carta", "Café, brunch, comida, cócteles"], choose: ["Ayúdame a elegir", "Te recomiendo algo"], evenings: ["Ven a una noche", "Poesía, libros, cuentos"], directions: ["Cómo llegar", "Arkadon 4, Ano Petralona"], follow: ["Síguenos", "Instagram y Facebook"], intro: "¡Hola, soy Bia! ¿Qué te gustaría hacer?" },
  ar: { book: ["احجز طاولة", "اتصل على 211 710 8428"], menu: ["شاهد القائمة", "قهوة، برانش، طعام، كوكتيلات"], choose: ["ساعدني في الاختيار", "سأقترح عليك"], evenings: ["احضر أمسية", "شعر، كتب، حكايات"], directions: ["كيف تصل إلينا", "أركادون 4، آنو بيترالونا"], follow: ["تابعنا", "إنستغرام وفيسبوك"], intro: "مرحباً، أنا Bia! ماذا تودّ أن تفعل؟" },
};
const CTA_ICONS = {
  book: '<path d="M6.6 3.5h2.6l1.4 4-2 1.4a11 11 0 0 0 6.5 6.5l1.4-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  menu: '<path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  choose: '<path d="M12 3l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6L12 15.4 7 18.2l1.2-5.6L4 8.8l5.6-.6z"/>',
  evenings: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  directions: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  follow: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/>',
};

const PICKS = { wake: [["coffee", 5], ["brunch", 2]], eat: [["pinsa", 4], ["burgers", 0]], night: [["cocktails", 2], ["cocktails", 6]] };
const FLOW = {
  start: ["menu", "choose", "evenings", "where", "follow"],
  menu: ["choose", "call", "where", "follow"],
  choose: ["wake", "eat", "night"],
  picked: ["call", "directions", "follow", "menu"],
  evenings: ["follow", "host", "menu"],
  where: ["directions", "call", "menu"],
  follow: ["evenings", "menu", "where"],
  host: ["follow", "evenings"],
  default: ["menu", "evenings", "where", "follow"],
};

// Everything Bia may say comes from here. The model is told to use nothing else.
// the reply language, guessed from the question itself (script first, then common words)
function replyLang(text, siteLang) {
  if (/[Ͱ-Ͽἀ-῿]/.test(text)) return "el";
  if (/[؀-ۿ]/.test(text)) return "ar";
  const t = ` ${text.toLowerCase()} `;
  if (/[¿¡ñ]| (qué|que tal|tenéis|tienes|dónde|donde|cuánto|cuanto|carta|hay|los|las|una|por favor) /.test(t)) return "es";
  if (/[àâçèêëîïôûœ]| (quels?|quelles?|vous|avez|où|combien|est-ce|des|les|une|bonjour|merci) /.test(t)) return "fr";
  if (/ (what|where|how|do you|have|the|is|are|price|menu|hello|hi) /.test(t)) return "en";
  return siteLang;
}

function systemPrompt(siteLang, question = "") {
  // only the reply language's official wording (plus English), so the prompt stays small enough for the free tier
  const rl = replyLang(question, siteLang);
  const L = [...new Set([rl, "en"])];
  const menu = MENU.map((c) => `${L.map((l) => c.name[l] ?? c.name.en).join(" / ")}:\n` + c.items.map((it) =>
    `  ${plain(it.p)} EUR${it.v ? ` (${it.v.en})` : ""} | ${[...new Set(L.map((l) => pick(it.n, l)))].join(" / ")}${it.d?.en ? ` (${it.d.en})` : ""}`).join("\n")
    + (c.note ? `\n  note: ${c.note.en}` : "")).join("\n");
  const lang = rl;
  return `You are Bia, the friendly assistant of Braziliana (Βραζιλιάνα), an all-day café bar in Athens.
Answer ONLY using the facts below. If something is not in the facts, say you don't know and suggest calling or messaging on Instagram.
If the question is not about Braziliana (its menu, prices, location, contact, hours, events, the Syros venue), politely say you can only help with Braziliana.
Style: warm, short (1 to 3 sentences, or a short list only when asked for a menu category). Plain text only: no markdown, no asterisks, no headings, no JSON, no code, no dashes as separators.
LANGUAGE RULE: reply entirely in the language with code "${lang}" (the language of the user's last message). Every word, including labels like "phone" or "address", must be in that language.
Guide the guest: end every answer with ONE short, friendly question that leads to a next step (seeing a menu category, a recommendation, calling 211 710 8428 to book a table, coming to an evening, following on Instagram @brazilianabar and Facebook "Braziliana BAR"). There is no online ordering: never offer to take an order; suggest calling or dropping by instead.
Hours: open every day from 10:00 to 02:00 (as listed on Google Maps).
Write the Greek address exactly as: Αρκάδων 4, Πλατεία Μερκούρη, Άνω Πετράλωνα.
Menu items: use the item names and descriptions exactly as written below for the reply language; never translate them yourself. When asked about a category, list EVERY item in it, each on its own line as "Name: price".

FACTS
Name: Braziliana (Βραζιλιάνα), "a cool (full) bar and (All day) bar". Coffee, brunch, food, cocktails.
Address: Arkadon 4 (Αρκάδων 4), Plateia Merkouri, Ano Petralona, 118 52 Athens. Phone: 211 710 8428.
Hours: every day 10:00 to 02:00 (Google Maps listing). Price range about 5 to 10 EUR per person. Google rating 4.4 from 851 reviews.
Instagram: @brazilianabar. Facebook: Braziliana BAR. Event bookings or hosting: message on Instagram (ig.me/m/brazilianabar).
Second venue: Braziliana Ano Syros, Don Ioannou Stefanou 8, Ano Syros 841 00, phone 2281 076356, Instagram @brazilianabaranosyros.
The place: long wooden table with hanging bulbs, reading corner under the stairs with colourful tiles and books, a real photo booth, a foosball table, the pink neon sign.
Events: book launches, poetry nights, events for kids. Recent: 26 Nov 2026 19:30 poetry collection "Λέξεις από λάσπη" by Spyros Tsiknas; 13 Jun 2026 12:00 children's book "Γιογιόλος" with Missy Merida, together with Amoni bookshop (Βιβλιοπωλείο Αμόνι); 26 May 2026 19:00 "Αν είσαι εδώ… είσαι εδώ" by Jacqueline Polenaki (Patakis), interactive presentation with Elena Karanikolou / Missy Merida and Amoni bookshop. Upcoming dates are announced on Instagram.
MENU (from the menu photos on Google Maps; prices may have changed, say so if asked about prices):
${menu}`;
}

// keywords per topic, compared without accents and in lower case
const KW = {
  greet: ["hi", "hello", "hey", "γεια", "καλησπερα", "καλημερα", "bonjour", "salut", "hola", "مرحبا", "السلام"],
  menu: ["menu", "μενου", "καταλογ", "carte", "carta", "menú", "قائمة", "منيو", "price", "τιμ", "prix", "precio", "سعر", "اسعار"],
  coffee: ["coffee", "καφε", "cafe", "espresso", "freddo", "cappuccino", "flat white", "قهوة"],
  brunch: ["brunch", "πρωινο", "breakfast", "desayuno", "petit dej", "فطور", "برانش", "pancake", "αυγ", "egg"],
  food: ["food", "φαγητ", "eat", "comida", "cuisine", "manger", "طعام", "اكل", "سلطة", "salad", "σαλατ", "risotto", "ριζοτ", "sandwich"],
  pinsa: ["pinsa", "pizza", "πιτσα", "πινσα", "بيتزا", "بينسا"],
  burgers: ["burger", "μπεργκερ", "hamburguesa", "برغر", "برجر"],
  juices: ["juice", "χυμο", "jus", "zumo", "عصير", "tea", "τσαι", "the ", "té", "شاي", "lemonade", "λεμοναδ"],
  beer: ["beer", "μπυρα", "μπιρα", "biere", "bière", "cerveza", "بيرة", "ouzo", "ουζο", "raki", "ρακι", "τσιπουρ"],
  wine: ["wine", "κρασ", "vin", "vino", "نبيذ", "sangria"],
  dessert: ["dessert", "γλυκ", "postre", "حلو", "cake", "κεικ", "gateau", "gâteau", "pastel"],
  cocktails: ["cocktail", "κοκτειλ", "drink", "ποτ", "bebida", "boisson", "coctel", "cóctel", "كوكتيل", "مشروب", "mojito", "caipirinha", "negroni", "spritz"],
  address: ["where", "address", "location", "map", "που", "διευθυνσ", "χαρτη", "adresse", "ou etes", "où", "donde", "dónde", "direccion", "dirección", "عنوان", "اين", "أين", "موقع"],
  phone: ["phone", "call", "number", "τηλεφων", "τηλ", "telephone", "téléphone", "telefono", "teléfono", "llamar", "هاتف", "رقم", "اتصال"],
  hours: ["open", "hour", "close", "ωρ", "ανοιχτ", "κλειν", "horaire", "ouvert", "horario", "abierto", "ساعات", "مفتوح", "دوام"],
  events: ["event", "εκδηλωσ", "βιβλι", "ποιησ", "book", "poetry", "evenement", "événement", "evento", "libro", "livre", "فعالي", "كتاب", "شعر"],
  host: ["host", "organi", "φιλοξεν", "οργαν", "κανω εκδηλ", "تنظيم", "استضاف"],
  syros: ["syros", "συρο", "σύρο", "سيروس"],
  social: ["instagram", "facebook", "insta", "fb", "social", "انستغرام", "فيسبوك"],
};
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[ς]/g, "σ");

export function initChat({ getLang }) {
  const root = document.createElement("div");
  root.className = "chat";
  root.innerHTML = `
    <span class="chat__nudge" aria-hidden="true"></span>
    <button class="chat__fab" type="button" aria-expanded="false" aria-controls="chatPanel">
      <span class="ring"></span><span class="ring"></span>
      <svg viewBox="0 0 24 24" aria-hidden="true" class="i-open"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z"/><circle cx="9" cy="9.6" r=".9" class="dot"/><circle cx="12" cy="9.6" r=".9" class="dot"/><circle cx="15" cy="9.6" r=".9" class="dot"/></svg>
      <svg viewBox="0 0 24 24" aria-hidden="true" class="i-close"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <section class="chat__panel" id="chatPanel" role="dialog" aria-modal="false" hidden>
      <header class="chat__head">
        <img src="assets/img/logo.png" alt="" width="40" height="40" />
        <div><b class="chat__title"></b><span class="chat__sub"></span></div>
        <button class="chat__x chat__clear" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button>
        <button class="chat__x chat__close" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </header>
      <div class="chat__log" aria-live="polite"></div>
      <div class="chat__chips"></div>
      <form class="chat__form">
        <input class="chat__input" type="text" autocomplete="off" maxlength="200" />
        <button class="chat__send" type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>
      </form>
    </section>`;
  document.body.appendChild(root);
  const fab = root.querySelector(".chat__fab"), panel = root.querySelector(".chat__panel"), log = root.querySelector(".chat__log");
  const chips = root.querySelector(".chat__chips"), form = root.querySelector(".chat__form"), input = root.querySelector(".chat__input");
  let greeted = false;
  const t = () => S[getLang()];
  const nudge = root.querySelector(".chat__nudge");
  setTimeout(() => { if (!greeted) { nudge.classList.add("is-on"); setTimeout(() => nudge.classList.remove("is-on"), 6000); } }, 6000);
  nudge.addEventListener("click", () => fab.click());

  function localize() {
    const s = t();
    root.querySelector(".chat__title").textContent = s.title;
    nudge.textContent = s.nudge;
    root.querySelector(".chat__sub").textContent = s.sub;
    input.placeholder = s.placeholder;
    input.setAttribute("aria-label", s.placeholder);
    root.querySelector(".chat__send").setAttribute("aria-label", s.send);
    root.querySelector(".chat__close").setAttribute("aria-label", s.close);
    root.querySelector(".chat__clear").setAttribute("aria-label", G[getLang()].clear);
    root.querySelector(".chat__clear").title = G[getLang()].clear;
    fab.setAttribute("aria-label", s.open);
    panel.setAttribute("aria-label", s.title);
    setChips(currentChips, false);
  }

  // next-step buttons; links act directly (call, directions, Instagram, Facebook), the rest continue the guide
  let currentChips = [];
  const LINKS = { call: `tel:${FACTS.tel}`, directions: FACTS.maps };
  // next steps are action rows inside Bia's reply (the old chip bar stays hidden)
  const ACT_ICON = { call: "book", where: "directions", directions: "directions", menu: "menu", choose: "choose", evenings: "evenings", host: "evenings", follow: "follow", wake: "choose", eat: "menu", night: "evenings", syros: "directions" };
  function setChips(keys) { currentChips = keys; chips.hidden = true; }
  function actions(keys) {
    const g = G[getLang()];
    return keys.map((k) => {
      const inner = `<svg viewBox="0 0 24 24" aria-hidden="true">${CTA_ICONS[ACT_ICON[k] || "choose"]}</svg><b>${g[k]}</b>`;
      return LINKS[k]
        ? `<a class="cta cta--sm${k === "call" ? " cta--book" : ""}" href="${LINKS[k]}" ${k === "call" ? "" : 'target="_blank" rel="noopener"'}>${inner}</a>`
        : `<button type="button" class="cta cta--sm" data-act="${k}">${inner}</button>`;
    }).join("");
  }
  function offer(el, keys) {
    log.querySelectorAll(".cta-grid--next").forEach((n) => n.remove()); // only the current choices stay
    if (!keys || !keys.length) return;
    el.insertAdjacentHTML("beforeend", `<div class="cta-grid cta-grid--next">${actions(keys)}</div>`);
    el.classList.add("msg--wide");
    window.gsap?.fromTo(el.querySelectorAll(".cta-grid--next .cta"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out", stagger: 0.05 });
    log.scrollTop = log.scrollHeight;
  }  // the opening: Bia introduces herself, then offers clear actions instead of question chips
  function welcome() {
    const c = CTA[getLang()];
    const card = (k, href) => {
      const inner = `<svg viewBox="0 0 24 24" aria-hidden="true">${CTA_ICONS[k]}</svg><b>${c[k][0]}</b><span>${c[k][1]}</span>`;
      return href
        ? `<a class="cta cta--${k}" href="${href}" ${href.startsWith("tel") ? "" : 'target="_blank" rel="noopener"'}>${inner}</a>`
        : `<button type="button" class="cta cta--${k}" data-act="${k}">${inner}</button>`;
    };
    return `${c.intro}<div class="cta-grid">${card("book", `tel:${FACTS.tel}`)}${card("menu")}${card("choose")}${card("evenings")}${card("directions", FACTS.maps)}${card("follow")}</div>`;
  }
  const followButtons = () => `<div class="msg-cats"><a class="chip-q chip-q--link" href="${FACTS.ig}" target="_blank" rel="noopener">Instagram @brazilianabar</a><a class="chip-q chip-q--link" href="${FACTS.fb}" target="_blank" rel="noopener">Facebook · Braziliana BAR</a></div>`;
  const catButtons = () => `<div class="msg-cats">${MENU.map((c) => `<button type="button" class="chip-q" data-cat="${c.id}">${pick(c.name, getLang())}</button>`).join("")}</div>`;
  function pickLine(kind) {
    const l = getLang();
    const items = PICKS[kind].map(([cat, i]) => { const it = MENU.find((c) => c.id === cat).items[i]; return `<b>${pick(it.n, l)}</b> (${price(it.p, l)})`; });
    return `${G[l].rec(items[0], items[1])}${MENU_IS_SAMPLE ? ` <small>${t().sample}</small>` : ""}`;
  }
  // a guided step: what Bia says, and which buttons come next
  function guide(act) {
    const s = t(), g = G[getLang()];
    switch (act) {
      case "menu": return [`${g.pickCat}${catButtons()}`, FLOW.menu];
      case "choose": return [g.chooseQ, FLOW.choose];
      case "wake": case "eat": case "night": return [`${pickLine(act)}<br><br>${g.next}`, FLOW.picked];
      case "evenings": return [`${s.events}<br><br>${g.eventsNext}`, FLOW.evenings];
      case "where": return [`${s.address} <a class="msg-link" href="${FACTS.maps}" target="_blank" rel="noopener">${s.directions}</a><br><br>${g.whereNext}`, FLOW.where];
      case "follow": return [`${g.followQ}${followButtons()}`, FLOW.follow];
      case "host": return [`${s.host} <a class="msg-link" href="${FACTS.dm}" target="_blank" rel="noopener">${s.dm}</a>`, FLOW.host];
      default: return [s.hello, FLOW.start];
    }
  }
  // which buttons to offer after a typed question, by topic
  function nextFor(q) {
    const n = norm(q);
    const hit = (k) => KW[k].some((w) => { const nw = norm(w); return /^[a-z ]+$/.test(nw) ? new RegExp(`(^|[^a-z])${nw}${nw.length <= 3 ? "s?(?![a-z])" : ""}`).test(n) : n.includes(nw); });
    if (["coffee", "brunch", "food", "cocktails", "menu"].some(hit)) return FLOW.menu;
    if (hit("events") || hit("host")) return FLOW.evenings;
    if (hit("address") || hit("phone") || hit("hours")) return FLOW.where;
    if (hit("social")) return FLOW.follow;
    return FLOW.default;
  }

  function bubble(html, who = "bot") {
    const b = document.createElement("div");
    b.className = `msg msg--${who}`;
    b.innerHTML = html;
    log.appendChild(b);
    window.gsap?.fromTo(b, { opacity: 0, y: 12, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "expo.out" });
    log.scrollTop = log.scrollHeight;
    return b;
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => s.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]);
  const CARET = `<span class="caret" aria-hidden="true"></span>`;
  function thinking() {
    return bubble(`<span class="thinking"><span class="thinking__label">${t().thinking}</span><span class="typing"><i></i><i></i><i></i></span></span>`);
  }
  // reveal an answer progressively, as if it is being written; tags are placed whole
  async function stream(el, html) {
    const parts = html.split(/(<[^>]+>)/);
    let out = "";
    el.classList.add("is-streaming");
    const wide = html.includes("cta-grid");
    el.classList.toggle("msg--wide", wide);
    for (const p of parts) {
      if (p.startsWith("<")) { out += p; continue; }
      for (let i = 0; i < p.length; i += 2) {
        out += p.slice(i, i + 2);
        el.innerHTML = out + CARET;
        if (!wide) log.scrollTop = log.scrollHeight;
        await sleep(p[i] === "." || p[i] === "," ? 40 : 16);
      }
    }
    el.innerHTML = out;
    el.classList.remove("is-streaming");
  }
  // model output -> clean conversational text (no JSON, markdown or code fences)
  function clean(raw) {
    let s = raw.replace(/```[a-z]*\n?/gi, "").trim();
    if (/^[{[]/.test(s)) {
      try {
        const j = JSON.parse(s);
        const v = Array.isArray(j) ? j.join("\n") : j.answer ?? j.response ?? j.reply ?? j.text ?? j.message ?? j.content;
        if (typeof v === "string") s = v;
      } catch { /* still streaming or not JSON: show as text */ }
    }
    return s.replace(/\*\*|__|^#+\s*/gm, "").replace(/^\s*[-*]\s+/gm, "• ").replace(/\s[–—]\s/g, ": ").replace(/[–—]/g, "-");
  }
  const linkify = (s) => esc(s)
    .replace(/(211\s?710\s?8428)/g, `<a href="tel:${FACTS.tel}">$1</a>`)
    .replace(/(2281\s?076356)/g, `<a href="tel:${FACTS.syrosTel}">$1</a>`)
    .replace(/@brazilianabar\b/g, `<a href="${FACTS.ig}" target="_blank" rel="noopener">@brazilianabar</a>`)
    .replace(/\n/g, "<br>");

  const history = [];
  async function llm(el) {
    const headers = { "Content-Type": "application/json" };
    const last = [...history].reverse().find((m) => m.role === "user")?.content || "";
    const body = JSON.stringify({ model: CHAT_CONFIG.model, stream: true,
      messages: [{ role: "system", content: systemPrompt(getLang(), last) }, ...history.slice(-6)] });
    let res = await fetch(CHAT_CONFIG.endpoint, { method: "POST", headers, body });
    // the free tier allows a limited number of tokens per minute: wait a moment and try once more
    if (res.status === 429) { await sleep(2500); res = await fetch(CHAT_CONFIG.endpoint, { method: "POST", headers, body }); }
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    const reader = res.body.getReader(), dec = new TextDecoder();
    let buf = "", text = "", started = false;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n"); buf = lines.pop();
      for (const line of lines) {
        const d = line.replace(/^data:\s*/, "").trim();
        if (!d || d === "[DONE]" || !line.startsWith("data:")) continue;
        try { text += JSON.parse(d).choices?.[0]?.delta?.content ?? ""; } catch {}
      }
      if (text) {
        if (!started) { started = true; el.classList.add("is-streaming"); }
        el.innerHTML = linkify(clean(text)) + CARET;
        log.scrollTop = log.scrollHeight;
      }
    }
    if (!text.trim()) throw new Error("empty");
    el.innerHTML = linkify(clean(text));
    el.classList.remove("is-streaming");
    return clean(text);
  }

  function categoryCard(cat) {
    const l = getLang();
    const rows = cat.items.map((it) => `<li><span>${pick(it.n, l)}</span><i></i><b>${price(it.p, l)}</b></li>`).join("");
    return `<div class="msg-menu"><b>${pick(cat.name, l)}</b><ul>${rows}</ul>${MENU_IS_SAMPLE ? `<small>${t().sample}</small>` : ""}</div>`;
  }

  function answer(q) {
    const s = t(), l = getLang(), n = norm(q);
    // short Latin keywords must be whole words ("eat" must not match "weather"); Greek and Arabic stems match as prefixes
    const has = (k) => KW[k].some((w) => {
      const nw = norm(w);
      if (/^[a-z ]+$/.test(nw)) return new RegExp(`(^|[^a-z])${nw}${nw.length <= 3 ? "s?(?![a-z])" : ""}`).test(n);
      return n.includes(nw);
    });
    // a specific item by name, in any language we hold
    for (const cat of MENU) for (const it of cat.items) {
      const names = Object.values(it.n).map(norm);
      if (names.some((nm) => nm.length > 3 && n.includes(nm))) return s.item(pick(it.n, l), price(it.p, l), pick(it.d, l)) + (MENU_IS_SAMPLE ? ` <small>${s.sample}</small>` : "");
    }
    for (const id of ["pinsa", "burgers", "dessert", "wine", "beer", "juices", "coffee", "brunch", "food", "cocktails"]) if (has(id)) return categoryCard(MENU.find((c) => c.id === id));
    if (has("syros")) return s.syros;
    if (has("host")) return `${s.host} <a class="msg-link" href="${FACTS.dm}" target="_blank" rel="noopener">${s.dm}</a>`;
    if (has("events")) return s.events;
    if (has("address")) return `${s.address} <a class="msg-link" href="${FACTS.maps}" target="_blank" rel="noopener">${s.directions}</a>`;
    if (has("phone")) return s.phone;
    if (has("hours")) return s.hours;
    if (has("social")) return s.social;
    if (has("menu")) return `${s.menuAll}<div class="msg-cats">${MENU.map((c) => `<button type="button" class="chip-q" data-cat="${c.id}">${pick(c.name, l)}</button>`).join("")}</div>`;
    if (has("greet")) return s.hello;
    return s.fallback;
  }

  let busy = false;
  async function reply(producer, q, next) {
    busy = true;
    chips.classList.add("is-waiting");
    const el = thinking();
    try {
      if (CHAT_CONFIG.endpoint && q) {
        history.push({ role: "user", content: q });
        try { history.push({ role: "assistant", content: await llm(el) }); return; }
        catch { history.pop(); /* fall back to the scripted answer below */ }
      }
      await sleep(550 + Math.random() * 350);
      await stream(el, producer());
    } finally {
      busy = false;
      chips.classList.remove("is-waiting");
      if (next) { setChips(next); offer(el, next); }
    }
  }
  function ask(q) {
    if (!q.trim() || busy) return;
    bubble(esc(q), "me");
    reply(() => answer(q), q, nextFor(q));
  }
  function step(act, label) {
    if (busy) return;
    bubble(esc(label), "me");
    const [html, next] = guide(act);
    reply(() => html, null, next);
  }
  function clearChat() {
    if (busy) return;
    history.length = 0;
    window.gsap ? window.gsap.to(log.children, { opacity: 0, y: -8, duration: 0.2, stagger: 0.02, onComplete: restart }) : restart();
    function restart() { log.innerHTML = ""; reply(() => welcome(), null, []); }
  }

  function setOpen(open) {
    fab.setAttribute("aria-expanded", open);
    root.classList.toggle("is-open", open);
    if (open) {
      panel.hidden = false;
      window.gsap?.fromTo(panel, { opacity: 0, y: 24, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "expo.out" });
      if (!greeted) { greeted = true; reply(() => welcome(), null, []); }
      nudge.classList.remove("is-on");
      setTimeout(() => input.focus({ preventScroll: true }), 200);
    } else if (window.gsap) {
      window.gsap.to(panel, { opacity: 0, y: 16, scale: 0.97, duration: 0.25, ease: "power2.in", onComplete: () => (panel.hidden = true) });
    } else panel.hidden = true;
  }

  fab.addEventListener("click", () => setOpen(panel.hidden));
  root.querySelector(".chat__close").addEventListener("click", () => setOpen(false));
  root.querySelector(".chat__clear").addEventListener("click", clearChat);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) setOpen(false); });
  form.addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); input.value = ""; });
  root.addEventListener("click", (e) => {
    const c = e.target.closest(".chip-q, .cta");
    if (!c || c.tagName === "A") return; // links (call, directions, socials) just open
    if (busy) return;
    if (c.dataset.cat) { bubble(esc(c.textContent), "me"); reply(() => `${categoryCard(MENU.find((m) => m.id === c.dataset.cat))}${G[getLang()].catNext}`, null, FLOW.menu); }
    else if (c.dataset.act) step(c.dataset.act, c.classList.contains("cta") ? c.querySelector("b").textContent : c.textContent);
    else ask(c.textContent);
  });
  localize();
  return { localize };
}
