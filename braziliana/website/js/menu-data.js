// Braziliana's real menu, transcribed from the 12 menu pages posted on the venue's Google Maps
// listing (checked 2 Dec 2026). Names are kept as printed on the menu; obvious typos in the
// descriptions are fixed. Greek wording is ours; the printed menu itself is in English (plus Greek
// for beer and spirits). The photos are not dated, so prices may have changed since.
export const MENU_IS_SAMPLE = false;
export const MENU_SOURCE = "Google Maps menu photos, checked 2 Dec 2026";

// n: name, p: price in EUR (an array when there are sizes), v: what the sizes are, d: description
const i = (n, p, d = {}, v = null) => ({ n: typeof n === "string" ? { en: n } : n, p, d, v });
const SD = { en: "single / double", el: "μονός / διπλός" };
const GB = { en: "glass / bottle", el: "ποτήρι / μπουκάλι" };

export const MENU = [
  {
    id: "coffee", icon: "coffee",
    name: { el: "Καφές", en: "Coffee", fr: "Café", es: "Café", ar: "قهوة" },
    items: [
      i({ en: "Greek coffee", el: "Ελληνικός καφές" }, [2, 3], {}, SD),
      i({ en: "Frappé", el: "Φραπέ" }, 3.5),
      i({ en: "Filter coffee", el: "Καφές φίλτρου" }, 3),
      i("Americano", [2.5, 3.5], {}, SD),
      i("Espresso", [2, 3.5], {}, SD),
      i("Freddo espresso", 3.5),
      i("Cappuccino", [3.5, 4], {}, SD),
      i("Freddo cappuccino", 4, { en: "Oat milk +0.50 €", el: "Γάλα βρώμης +0,50 €" }),
      i({ en: "Milk chocolate", el: "Σοκολάτα γάλακτος" }, 4, { en: "Hazelnut, strawberry or salted caramel", el: "Φουντούκι, φράουλα ή αλατισμένη καραμέλα" }),
      i({ en: "Bitter chocolate", el: "Σοκολάτα bitter" }, 4),
      i({ en: "White hazelnut chocolate", el: "Λευκή σοκολάτα φουντούκι" }, 4),
      i({ en: "Cocoa", el: "Κακάο" }, 4),
    ],
  },
  {
    id: "brunch", icon: "brunch",
    name: { el: "Brunch", en: "Brunch", fr: "Brunch", es: "Brunch", ar: "برانش" },
    items: [
      i({ en: "Scrambled eggs", el: "Αυγά scrambled" }, 7, { en: "3 eggs, multigrain bread, mushrooms, cherry tomatoes, chives", el: "3 αυγά, ψωμί πολύσπορο, μανιτάρια, ντοματίνια, σχοινόπρασο" }),
      i({ en: "Fried eggs", el: "Αυγά τηγανητά" }, 6.5, { en: "2 eggs, multigrain bread, rocket salad, cherry tomatoes", el: "2 αυγά, ψωμί πολύσπορο, σαλάτα ρόκα, ντοματίνια" }),
      i("Veggie toast", 7, { en: "Multigrain bread, olive oil, mustard seeds, avocado, carrot, rocket, pumpkin seeds. With a boiled egg: 8 €", el: "Πολύσπορο ψωμί, ελαιόλαδο, μουσταρδόσπορος, αβοκάντο, καρότο, ρόκα, κολοκυθόσποροι. Με βραστό αυγό: 8 €" }),
      i({ en: "Kayanas", el: "Καγιανάς" }, 7, { en: "3 eggs with tomato and feta, multigrain bread", el: "3 αυγά με ντομάτα και φέτα, ψωμί πολύσπορο" }),
      i({ en: "Yogurt", el: "Γιαούρτι" }, 6, { en: "Homemade granola, seasonal fruit and honey", el: "Σπιτική γκρανόλα, φρούτα εποχής και μέλι" }),
    ],
  },
  {
    id: "food", icon: "food",
    name: { el: "Κουζίνα", en: "Kitchen", fr: "Cuisine", es: "Cocina", ar: "المطبخ" },
    items: [
      i({ en: "Cretan pie", el: "Κρητική πίτα" }, 4.5),
      i({ en: "Honey & sesame pie", el: "Πίτα με μέλι και σουσάμι" }, 4.5),
      i({ en: "Fennel pie", el: "Μαραθόπιτα" }, 5),
      i({ en: "Grilled talagani cheese", el: "Ταλαγάνι ψητό" }, 6, { en: "Tomato chutney", el: "Τσάτνεϊ ντομάτας" }),
      i({ en: "Dakos", el: "Ντάκος" }, 8, { en: "Barley rusk, tomato, feta, olive oil, capers", el: "Κριθαροκουλούρα, ντομάτα, φέτα, ελαιόλαδο, κάπαρη" }),
      i({ en: "Green salad with chicken", el: "Πράσινη σαλάτα με κοτόπουλο" }, 9, { en: "Mixed greens, mushrooms, parmesan, roast chicken, croutons, balsamic vinaigrette", el: "Ανάμεικτα πράσινα, μανιτάρια, παρμεζάνα, ψητό κοτόπουλο, κρουτόν, βινεγκρέτ βαλσάμικο" }),
      i({ en: "Quinoa bio salad", el: "Σαλάτα κινόα βιολογική" }, 7, { en: "Fresh vegetables, lime and orange dressing", el: "Φρέσκα λαχανικά, σάλτσα λάιμ και πορτοκάλι" }),
      i({ en: "Falafel (air fryer)", el: "Φαλάφελ (air fryer)" }, 7, { en: "Yogurt sauce, green salad with carrot", el: "Σάλτσα γιαουρτιού, πράσινη σαλάτα με καρότο" }),
      i({ en: "Handmade chicken nuggets (air fryer)", el: "Χειροποίητες κοτομπουκιές (air fryer)" }, 6.5, { en: "With paprika sauce", el: "Με σάλτσα πάπρικας" }),
      i({ en: "Chicken patty", el: "Μπιφτέκι κοτόπουλο" }, 7.5, { en: "With ginger soy sauce", el: "Με σάλτσα σόγιας και τζίντζερ" }),
      i({ en: "Village sausages of Makrakomi", el: "Χωριάτικα λουκάνικα Μακρακώμης" }, 8, { en: "With coleslaw and mustard sauce", el: "Με κολσλόου και σάλτσα μουστάρδας" }),
      i({ en: "Soup of the day (vegan)", el: "Σούπα ημέρας (vegan)" }, 6, { en: "Vegetable soup with turmeric and orange", el: "Σούπα λαχανικών με κουρκουμά και πορτοκάλι" }),
    ],
  },
  {
    id: "pinsa", icon: "pinsa",
    name: { el: "Pinsa", en: "Pinsa", fr: "Pinsa", es: "Pinsa", ar: "بينسا" },
    note: { en: "Ancient Roman pizza recipe: lighter thanks to three flours (rice, soy, wheat) and a long rise.", el: "Αρχαία ρωμαϊκή συνταγή πίτσας: πιο ελαφριά χάρη στα τρία αλεύρια (ρύζι, σόγια, σιτάρι) και τη μακριά ωρίμανση." },
    items: [
      i("Pinsa Margarita", 11, { en: "Tomato sauce, mozzarella, fresh basil", el: "Σάλτσα ντομάτας, μοτσαρέλα, φρέσκος βασιλικός" }),
      i("Pinsa Prosciutto", 15, { en: "Tomato sauce, mozzarella, prosciutto, rocket", el: "Σάλτσα ντομάτας, μοτσαρέλα, προσούτο, ρόκα" }),
      i("Pinsa Sausage", 14, { en: "Tomato sauce, mozzarella, sautéed sausage, fresh mushrooms", el: "Σάλτσα ντομάτας, μοτσαρέλα, σοταρισμένο λουκάνικο, φρέσκα μανιτάρια" }),
      i("Pinsa Vegan", 11, { en: "Tomato sauce, zucchini, red pepper, onion, rocket, mushrooms", el: "Σάλτσα ντομάτας, κολοκυθάκι, κόκκινη πιπεριά, κρεμμύδι, ρόκα, μανιτάρια" }),
      i("Pinsa Fig jam", 13, { en: "Mozzarella, blue cheese, fig jam", el: "Μοτσαρέλα, μπλε τυρί, μαρμελάδα σύκο" }),
      i("Pinsa Garlic bread", 8, { en: "Garlic olive oil, parmesan, oregano", el: "Ελαιόλαδο με σκόρδο, παρμεζάνα, ρίγανη" }),
      i({ en: "Pinsa extras", el: "Έξτρα υλικά" }, 2, { en: "Mushrooms, bacon, mozzarella or parmesan", el: "Μανιτάρια, μπέικον, μοτσαρέλα ή παρμεζάνα" }),
    ],
  },
  {
    id: "burgers", icon: "burger",
    name: { el: "Burgers", en: "Burgers", fr: "Burgers", es: "Hamburguesas", ar: "برغر" },
    note: { en: "All burgers come with fresh fries.", el: "Όλα τα burgers σερβίρονται με φρέσκες πατάτες." },
    items: [
      i("Beef", 12, { en: "100% beef patty, cheddar, bacon jam, green salad, truffle mayo, tomato", el: "100% μοσχαρίσιο μπιφτέκι, τσένταρ, μαρμελάδα μπέικον, πράσινη σαλάτα, μαγιονέζα τρούφας, ντομάτα" }),
      i("Chicken", 12, { en: "Chicken patty marinated in ginger and soy, green salad, smoked cheese, grilled mushrooms, sweet chilli", el: "Μπιφτέκι κοτόπουλο μαριναρισμένο σε τζίντζερ και σόγια, πράσινη σαλάτα, καπνιστό τυρί, ψητά μανιτάρια, sweet chilli" }),
      i("Vegan", 12, { en: "Beetroot, sweet potato, mushroom, quinoa and lime patty, vegan truffle mayo, pickles, tomato chutney, sweet chilli, avocado, vegan bun", el: "Μπιφτέκι από παντζάρι, γλυκοπατάτα, μανιτάρια, κινόα και λάιμ, vegan μαγιονέζα τρούφας, τουρσί, τσάτνεϊ ντομάτας, sweet chilli, αβοκάντο, vegan ψωμί" }),
    ],
  },
  {
    id: "cocktails", icon: "cocktails",
    name: { el: "Κοκτέιλ", en: "Cocktails", fr: "Cocktails", es: "Cócteles", ar: "كوكتيلات" },
    items: [
      i("Aperol Spritz", 7),
      i("Spicy Bramble", 8, { en: "Gin, lemon, ginger, crème de mûre", el: "Τζιν, λεμόνι, τζίντζερ, κρέμα μούρων" }),
      i("Spicy Passion", 8.5, { en: "Cachaça, passion fruit, lemon, chilli", el: "Cachaça, φρούτα του πάθους, λεμόνι, τσίλι" }),
      i("Jim Sparow", 8, { en: "Vodka, mastiha liqueur, lime, ginger syrup, pink pepper", el: "Βότκα, λικέρ μαστίχα, λάιμ, σιρόπι τζίντζερ, ροζ πιπέρι" }),
      i("Mojito", 8, { en: "Also ginger or strawberry", el: "Και με τζίντζερ ή φράουλα" }),
      i("Frozen Daiquiri", 8),
      i("Caipirinha", 8),
      i("Margarita", 8),
      i("Negroni", 8),
      i("Bloody Mary", 8.5),
      i("Paloma", 8.5),
      i("Mai Tai", 8.5, { en: "White and dark rum, lime, almond syrup, Angostura, fresh pineapple", el: "Λευκό και σκούρο ρούμι, λάιμ, σιρόπι αμυγδάλου, Angostura, φρέσκος ανανάς" }),
      i("Espresso Martini", 8),
      i("Old Fashioned", 10),
      i("Zombie", 10),
    ],
  },
  {
    id: "juices", icon: "juice",
    name: { el: "Χυμοί & τσάι", en: "Juices & tea", fr: "Jus & thés", es: "Zumos y tés", ar: "عصائر وشاي" },
    items: [
      i({ en: "Classic orange juice", el: "Χυμός πορτοκάλι" }, 4),
      i({ en: "Mixed fruit juice", el: "Χυμός ανάμεικτος" }, 4.5),
      i("Detox", 5.5, { en: "Beetroot, carrot, green apple, ginger, lime", el: "Παντζάρι, καρότο, πράσινο μήλο, τζίντζερ, λάιμ" }),
      i("Wellness", 5, { en: "Green apple, pineapple, ginger, lime", el: "Πράσινο μήλο, ανανάς, τζίντζερ, λάιμ" }),
      i("Hydration", 5, { en: "Cucumber, pineapple, apple, celery", el: "Αγγούρι, ανανάς, μήλο, σέλινο" }),
      i("Immunizer", 5, { en: "Orange, apple, carrot", el: "Πορτοκάλι, μήλο, καρότο" }),
      i({ en: "Homemade lemonade", el: "Σπιτική λεμονάδα" }, 3.5, { en: "Plain or with ginger", el: "Σκέτη ή με τζίντζερ" }),
      i({ en: "Hot tea", el: "Ζεστό τσάι" }, 3.5, { en: "Green, black, apple & lemon, apple & cinnamon, caramel", el: "Πράσινο, μαύρο, μήλο & λεμόνι, μήλο & κανέλα, καραμέλα" }),
      i({ en: "Iced tea", el: "Παγωμένο τσάι" }, 3.5, { en: "Lemon or peach", el: "Λεμόνι ή ροδάκινο" }),
      i({ en: "Homemade iced tea", el: "Σπιτικό παγωμένο τσάι" }, 4.5, { en: "Verbena, hibiscus or homemade lemonade", el: "Λουίζα, ιβίσκος ή σπιτική λεμονάδα" }),
      i({ en: "Herbal tea", el: "Βότανα" }, 3.5, { en: "Mountain tea, chamomile, verbena, lemon balm, sage, hibiscus, nettle, mint, dittany, mixed", el: "Τσάι του βουνού, χαμομήλι, λουίζα, μελισσόχορτο, φασκόμηλο, ιβίσκος, τσουκνίδα, μέντα, δίκταμο, ανάμεικτα" }),
    ],
  },
  {
    id: "beer", icon: "beer",
    name: { el: "Μπύρα & ποτά", en: "Beer & spirits", fr: "Bières & spiritueux", es: "Cerveza y licores", ar: "بيرة ومشروبات" },
    items: [
      i("Fischer Pilsener draft", [3.5, 4.5], {}, { en: "300 / 400 ml", el: "300 / 400 ml" }),
      i({ en: "Nymfi lager draft", el: "Νύμφη lager βαρέλι" }, [3, 5], {}, { en: "250 / 500 ml", el: "250 / 500 ml" }),
      i("Alpha Lager 500 ml", 4),
      i("Mamos Pilsener 500 ml", 4.5),
      i("Erdinger Weiss 500 ml", 6),
      i("Noctua Pale Ale 500 ml", 6),
      i("Lagunitas IPA 355 ml", 6),
      i("Murphy's Stout 500 ml", 6),
      i({ en: "Milokleftis cider 330 ml", el: "Μηλοκλέφτης 330 ml" }, 4),
      i("Sol 330 ml", 5),
      i("Heineken 0% 330 ml", 4),
      i({ en: "Spirit", el: "Απλό ποτό" }, 7),
      i({ en: "Special spirit *", el: "Σπέσιαλ ποτό *" }, [8, 9]),
      i({ en: "Special spirit **", el: "Σπέσιαλ ποτό **" }, [10, 11]),
      i({ en: "Raki", el: "Ρακί" }, [4, 8], {}, { en: "100 / 250 ml", el: "100 / 250 ml" }),
      i({ en: "Rakomelo", el: "Ρακόμελο" }, [5, 10], {}, { en: "100 / 250 ml", el: "100 / 250 ml" }),
      i({ en: "Ouzo Plomari", el: "Ούζο Πλωμάρι" }, [4, 8.5], {}, { en: "glass / 200 ml", el: "ποτήρι / 200 ml" }),
      i({ en: "Shot", el: "Σφηνάκι απλό" }, 3),
      i({ en: "Special shot *", el: "Σφηνάκι σπέσιαλ *" }, [4, 5]),
      i("Three Cents ginger / pink grapefruit", 4.5),
      i({ en: "Soft drinks", el: "Αναψυκτικά" }, 3.5),
      i({ en: "Sourotí sparkling water", el: "Σουρωτή" }, 3.5),
    ],
  },
  {
    id: "wine", icon: "wine",
    name: { el: "Κρασί", en: "Wine", fr: "Vins", es: "Vinos", ar: "نبيذ" },
    items: [
      i({ en: "Dasakli Winery, house wine", el: "Κτήμα Δασακλή, χύμα" }, [4, 8], { en: "White Moschofilero, rosé or red Agiorgitiko", el: "Λευκό Μοσχοφίλερο, ροζέ ή κόκκινο Αγιωργίτικο" }, { en: "glass / 0.5 l", el: "ποτήρι / 0,5 l" }),
      i("Porto", 6),
      i({ en: "Mulled wine with spices and honey", el: "Ζεστό κρασί με μπαχαρικά και μέλι" }, 5),
      i("Sangria", 5),
      i("Paraga white dry", [5, 24], { en: "Roditis, Malagousia", el: "Ροδίτης, Μαλαγουζιά" }, GB),
      i("Paraga Flowers rosé dry", [5, 24], { en: "Syrah, Xinomavro", el: "Syrah, Ξινόμαυρο" }, GB),
      i("Paraga red dry", [5, 26], { en: "Merlot, Syrah, Xinomavro", el: "Merlot, Syrah, Ξινόμαυρο" }, GB),
    ],
  },
  {
    id: "dessert", icon: "dessert",
    name: { el: "Γλυκά", en: "Dessert", fr: "Desserts", es: "Postres", ar: "حلويات" },
    items: [
      i({ en: "Chocolate banana cake", el: "Κέικ σοκολάτα μπανάνα" }, 4.5),
      i({ en: "Peanut butter “mosaic”", el: "Μωσαϊκό με φυστικοβούτυρο" }, 4),
      i({ en: "Dessert of the day", el: "Γλυκό ημέρας" }, 4.5),
      i({ en: "Homemade energy bars", el: "Σπιτικές μπάρες ενέργειας" }, 2.5),
    ],
  },
];

export const pick = (obj, lang) => obj?.[lang] ?? obj?.en ?? obj?.el ?? "";
const fmt = (p, lang) => new Intl.NumberFormat(lang === "ar" ? "ar-EG" : lang, { style: "currency", currency: "EUR" }).format(p);
// one price, or "2,00 € / 3,00 €" when an item comes in two sizes
export const price = (p, lang) => (Array.isArray(p) ? p.map((x) => fmt(x, lang)).join(" / ") : fmt(p, lang));
export const plain = (p) => (Array.isArray(p) ? p.map((x) => x.toFixed(2)).join(" / ") : p.toFixed(2));

// neon line drawings for each category (pathLength=1 so they can be drawn on)
export const ICONS = {
  coffee: `<path d="M30 52h52v20a26 26 0 0 1-52 0z"/><path d="M82 58h7a11 11 0 0 1 0 22h-8"/><path d="M46 40c-6-8 6-12 0-20"/><path d="M62 40c-6-8 6-12 0-20"/><path d="M22 104h76"/>`,
  brunch: `<circle cx="60" cy="64" r="40"/><path d="M44 54c9-14 34-11 35 5 1 15-15 24-28 20-13-5-15-15-7-25z"/><circle cx="60" cy="64" r="8"/>`,
  food: `<circle cx="60" cy="64" r="30"/><path d="M22 24v26a8 8 0 0 0 8 8M14 24v22M30 24v22M22 58v48"/><path d="M100 24c-11 10-11 34 0 40v42"/>`,
  cocktails: `<path d="M26 30h68L60 68z"/><path d="M60 68v32"/><path d="M42 102h36"/><path d="M68 44l14-24"/><circle cx="84" cy="17" r="6"/>`,
  pinsa: `<path d="M24 34c24-14 48-14 72 0L60 104z"/><path d="M30 44c20-10 40-10 60 0"/><circle cx="52" cy="58" r="5"/><circle cx="68" cy="66" r="5"/><circle cx="58" cy="80" r="4"/>`,
  burger: `<path d="M22 56c0-22 76-22 76 0z"/><path d="M18 66h84"/><path d="M22 76c12 6 24-6 38 0s26 6 38 0"/><path d="M24 86h72v6a10 10 0 0 1-10 10H34a10 10 0 0 1-10-10z"/>`,
  juice: `<path d="M34 34h52l-7 70H41z"/><path d="M37 56h46"/><path d="M66 34l10-20h12"/><circle cx="60" cy="78" r="9"/>`,
  beer: `<path d="M32 36h44v62a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6z"/><path d="M76 48h10a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H76"/><path d="M30 36c0-14 14-16 20-10 6-8 22-6 24 2 8-2 12 4 10 8"/><path d="M46 56v34M62 56v34"/>`,
  wine: `<path d="M38 18h44c2 26-6 44-22 44S36 44 38 18z"/><path d="M40 38h40"/><path d="M60 62v36"/><path d="M42 102h36"/>`,
  dessert: `<path d="M24 64h72l-8 38H32z"/><path d="M24 64c2-16 18-22 36-22s34 6 36 22"/><path d="M52 42c0-10 6-18 8-24 2 6 8 14 8 24"/><circle cx="60" cy="14" r="4"/>`,
};
