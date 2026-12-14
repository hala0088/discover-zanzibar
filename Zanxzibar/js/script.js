const attractions = [
	{
		id: "stone-town",
		name: "Stone Town",
		category: "history",
		location: "Zanzibar City, west coast",
		image: "stone-town.jpg",
		imageAlt: "Historic buildings and carved doors in Stone Town",
		description: "Explore narrow lanes, carved doors, lively markets and the island's Swahili heritage.",
		whyVisit: "Stone Town brings together centuries of African, Arab, Persian, Indian and European influence in a living historic centre.",
		thingsToDo: "Walk the old lanes, visit the waterfront and local markets, and take time to notice the architecture.",
		tip: "Wear comfortable shoes, dress respectfully and ask permission before photographing people."
	},
	{
		id: "forodhani-gardens",
		name: "Forodhani Gardens",
		category: "culture",
		location: "Stone Town waterfront",
		image: "1000291788.jpg",
		imageAlt: "A view of the ocean near Zanzibar",
		description: "Enjoy the waterfront atmosphere and sample local dishes at the evening food market.",
		whyVisit: "Forodhani is a lively place to experience local food and the evening rhythm of Stone Town.",
		thingsToDo: "Stroll the waterfront and try local street food from the evening stalls.",
		tip: "Ask about ingredients and prices before ordering, and choose food that is freshly prepared."
	},
	{
		id: "prison-island",
		name: "Prison Island",
		category: "nature",
		location: "Changuu Island, off Stone Town",
		image: "prison-island.jpg",
		imageAlt: "A giant tortoise on Prison Island",
		description: "Take a boat trip to meet giant tortoises and explore the island's historic sites.",
		whyVisit: "The short island trip combines coastal scenery, wildlife and local history.",
		thingsToDo: "Arrange a boat from Stone Town, explore the island and observe tortoises without disturbing them.",
		tip: "Use a licensed boat operator and agree the return time before departure."
	},
	{
		id: "jozani-forest",
		name: "Jozani Forest",
		category: "nature",
		location: "Jozani Chwaka Bay, central Unguja",
		image: "jozani-forest.jpg",
		imageAlt: "The natural landscape of Jozani Forest",
		description: "Walk forest trails and mangroves in the home of the Zanzibar red colobus.",
		whyVisit: "Jozani offers a different view of Zanzibar's landscapes and native wildlife.",
		thingsToDo: "Follow the marked trails and learn about the forest and mangroves with a local guide.",
		tip: "Wear comfortable shoes, bring water and follow park staff's wildlife guidance."
	},
	{
		id: "nungwi-beach",
		name: "Nungwi Beach",
		category: "beach",
		location: "Northern Zanzibar",
		image: "nungwi-beach.jpg",
		imageAlt: "Nungwi Beach on the Zanzibar coast",
		description: "Enjoy white sand, clear water, traditional dhow boats and northern-coast sunsets.",
		whyVisit: "Nungwi is a popular base for relaxed beach days and boat trips.",
		thingsToDo: "Swim when conditions are safe, walk the shore and watch the boats return at sunset.",
		tip: "Check sea conditions and tides before swimming or arranging a boat trip."
	},
	{
		id: "paje-beach",
		name: "Paje Beach",
		category: "beach",
		location: "South-east Zanzibar",
		image: "1000291788.jpg",
		imageAlt: "A beach hut above the ocean",
		description: "Discover a breezy coastline known for kitesurfing, tidal walks and relaxed island life.",
		whyVisit: "Paje's open shoreline and steady breezes make it a favourite for beach activities.",
		thingsToDo: "Walk the shore at a suitable tide or book a lesson with a qualified local kitesurfing instructor.",
		tip: "Tides affect swimming and beach access. Check conditions and use a qualified instructor."
	}
];

const categoryNames = {
	beach: "Beach",
	history: "History",
	nature: "Nature",
	culture: "Culture"
};
const favoriteStorageKey = "island-time-favourites";
const allowedFavoritePages = new Map([
	["stone-town", ["explore.html", "explore.html#stone-town"]],
	["forodhani-gardens", ["explore.html#forodhani-gardens"]],
	["prison-island", ["explore.html", "explore.html#prison-island"]],
	["jozani-forest", ["explore.html#jozani-forest"]],
	["nungwi-beach", ["explore.html#nungwi-beach"]],
	["paje-beach", ["explore.html#paje-beach"]],
	["nungwi", ["explore.html"]],
	["the-rock", ["explore.html"]],
	["kendwa", ["explore.html"]],
	["jozani", ["explore.html"]]
]);

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("primary-nav");
if (menuToggle && nav) {
	function closeMenu() {
		nav.classList.remove("open");
		menuToggle.setAttribute("aria-expanded", "false");
		menuToggle.setAttribute("aria-label", "Open menu");
	}
	menuToggle.addEventListener("click", () => {
		const open = nav.classList.toggle("open");
		menuToggle.setAttribute("aria-expanded", String(open));
		menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
	});
	nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
	document.addEventListener("keydown", event => {
		if (event.key === "Escape") closeMenu();
	});
	window.addEventListener("resize", () => {
		if (window.innerWidth > 650) closeMenu();
	});
}

const favoritesNavLink = document.querySelector('#primary-nav a[href="my-places.html"]');
if (favoritesNavLink && !favoritesNavLink.querySelector("[data-favorites-count]")) {
	const countBadge = document.createElement("span");
	countBadge.className = "favorites-nav-count";
	countBadge.dataset.favoritesCount = "";
	countBadge.textContent = "0";
	countBadge.setAttribute("aria-live", "polite");
	favoritesNavLink.append(" ", countBadge);
}

const favoriteStatusNodes = [...document.querySelectorAll("[data-favorites-status]")];
const favoritesList = document.getElementById("favorites-list");
const favoritesEmpty = document.getElementById("favorites-empty");
let savedPlaces = [];

function setFavoriteStatus(message) {
	favoriteStatusNodes.forEach(node => {
		node.textContent = message;
	});
}

function isValidSavedPlace(place) {
	return place &&
		typeof place.id === "string" &&
		allowedFavoritePages.get(place.id)?.includes(place.href) &&
		["name", "category", "location", "description", "image"].every(key =>
			typeof place[key] === "string" && place[key].trim()
		) &&
		place.image.startsWith("../media/images/") &&
		/^[a-zA-Z0-9._-]+\.jpg$/i.test(place.image.slice("../media/images/".length));
}

function updateFavoriteCounts() {
	const count = savedPlaces.length;
	document.querySelectorAll("[data-favorites-count]").forEach(node => {
		node.textContent = String(count);
		node.setAttribute("aria-label", `${count} saved ${count === 1 ? "attraction" : "attractions"}`);
	});
	const total = document.getElementById("favorites-total");
	if (total) total.textContent = String(count);
}

function createFavoriteButton(place, imagePath, href) {
	const button = document.createElement("button");
	button.type = "button";
	button.className = "favorite-toggle";
	button.dataset.favoriteId = place.id;
	button.dataset.favoriteName = place.name;
	button.dataset.favoriteCategory = categoryNames[place.category] || place.category;
	button.dataset.favoriteLocation = place.location;
	button.dataset.favoriteDescription = place.description;
	button.dataset.favoriteImage = imagePath;
	button.dataset.favoriteHref = href;
	button.textContent = "♡";
	button.setAttribute("aria-pressed", "false");
	button.setAttribute("aria-label", `Add ${place.name} to My Places`);
	return button;
}

function createAttractionCard(place) {
	const card = document.createElement("article");
	card.className = "attraction-listing-card";
	card.id = place.id;
	card.dataset.category = place.category;

	const image = document.createElement("img");
	image.src = `../media/images/${place.image}`;
	image.alt = place.imageAlt;
	image.loading = "lazy";

	const copy = document.createElement("div");
	copy.className = "attraction-listing-copy";

	const category = document.createElement("p");
	category.className = "listing-category";
	category.textContent = categoryNames[place.category];

	const name = document.createElement("h2");
	name.textContent = place.name;

	const location = document.createElement("p");
	location.className = "listing-location";
	location.textContent = place.location;

	const description = document.createElement("p");
	description.className = "listing-description";
	description.textContent = place.description;

	const details = document.createElement("details");
	details.className = "attraction-details";
	const summary = document.createElement("summary");
	summary.textContent = "VIEW DETAILS";
	const detailCopy = document.createElement("div");
	detailCopy.className = "attraction-detail-copy";
	[
		["Why visit?", place.whyVisit],
		["What to see and do", place.thingsToDo],
		["Visitor tip", place.tip]
	].forEach(([heading, text]) => {
		const section = document.createElement("section");
		const title = document.createElement("h3");
		title.textContent = heading;
		const paragraph = document.createElement("p");
		paragraph.textContent = text;
		section.append(title, paragraph);
		detailCopy.appendChild(section);
	});
	details.append(summary, detailCopy);

	const actions = document.createElement("div");
	actions.className = "listing-actions";
	const favorite = createFavoriteButton(
		place,
		`../media/images/${place.image}`,
		`explore.html#${place.id}`
	);
	actions.appendChild(favorite);
	copy.append(category, name, location, description, details, actions);
	card.append(image, copy);
	return card;
}

function renderAttractions() {
	const listing = document.getElementById("attraction-listing");
	const search = document.getElementById("attraction-search");
	const count = document.getElementById("attraction-results-count");
	const empty = document.getElementById("no-attractions-found");
	if (!listing || !search || !count || !empty) return;

	const activeFilter = document.querySelector("[data-attraction-filter].is-selected");
	const selectedCategory = activeFilter?.dataset.attractionFilter || "all";
	const query = search.value.trim().toLowerCase();
	const visible = attractions.filter(place => {
		const matchesCategory = selectedCategory === "all" || place.category === selectedCategory;
		const searchable = `${place.name} ${categoryNames[place.category]} ${place.location} ${place.description}`.toLowerCase();
		return matchesCategory && searchable.includes(query);
	});

	listing.replaceChildren(...visible.map(createAttractionCard));
	count.textContent = `Showing ${visible.length} of ${attractions.length} attractions.`;
	empty.hidden = visible.length > 0;
	updateFavoriteButtons();
}

const attractionListing = document.getElementById("attraction-listing");
if (attractionListing) {
	const filterButtons = [...document.querySelectorAll("[data-attraction-filter]")];
	const search = document.getElementById("attraction-search");
	const requestedCategory = new URLSearchParams(window.location.search).get("category");
	if (filterButtons.some(button => button.dataset.attractionFilter === requestedCategory)) {
		filterButtons.forEach(button => {
			const selected = button.dataset.attractionFilter === requestedCategory;
			button.classList.toggle("is-selected", selected);
			button.setAttribute("aria-pressed", String(selected));
		});
	}
	filterButtons.forEach(button => button.addEventListener("click", () => {
		filterButtons.forEach(filter => {
			const selected = filter === button;
			filter.classList.toggle("is-selected", selected);
			filter.setAttribute("aria-pressed", String(selected));
		});
		renderAttractions();
	}));
	search.addEventListener("input", renderAttractions);
	renderAttractions();

	if (window.location.hash) {
		const cardId = decodeURIComponent(window.location.hash.slice(1));
		const card = document.getElementById(cardId);
		const details = card?.querySelector("details");
		if (card && details) {
			details.open = true;
			card.scrollIntoView({ block: "start" });
		}
	}
}

function updateFavoriteButtons() {
	document.querySelectorAll(".favorite-toggle[data-favorite-id]").forEach(button => {
		const saved = savedPlaces.some(place => place.id === button.dataset.favoriteId);
		button.textContent = saved ? "♥" : "♡";
		button.setAttribute("aria-pressed", String(saved));
		button.setAttribute(
			"aria-label",
			`${saved ? "Remove" : "Add"} ${button.dataset.favoriteName} ${saved ? "from" : "to"} My Places`
		);
	});
}

function renderSavedPlaces() {
	if (!favoritesList) return;
	favoritesList.replaceChildren();
	if (favoritesEmpty) favoritesEmpty.hidden = savedPlaces.length > 0;
	savedPlaces.forEach(place => {
		const card = document.createElement("article");
		card.className = "attraction-listing-card";
		const image = document.createElement("img");
		image.src = place.image;
		image.alt = "";
		image.loading = "lazy";
		const copy = document.createElement("div");
		copy.className = "attraction-listing-copy";
		const category = document.createElement("p");
		category.className = "listing-category";
		category.textContent = place.category.toUpperCase();
		const name = document.createElement("h2");
		name.textContent = place.name;
		const location = document.createElement("p");
		location.className = "listing-location";
		location.textContent = place.location;
		const description = document.createElement("p");
		description.className = "listing-description";
		description.textContent = place.description;
		const actions = document.createElement("div");
		actions.className = "listing-actions";
		const details = document.createElement("a");
		details.href = place.href;
		details.textContent = "VIEW DETAILS";
		const remove = document.createElement("button");
		remove.type = "button";
		remove.className = "favorite-toggle";
		remove.dataset.favoriteId = place.id;
		remove.dataset.favoriteName = place.name;
		remove.dataset.favoriteCategory = place.category;
		remove.dataset.favoriteLocation = place.location;
		remove.dataset.favoriteDescription = place.description;
		remove.dataset.favoriteImage = place.image;
		remove.dataset.favoriteHref = place.href;
		remove.textContent = "♥";
		remove.setAttribute("aria-pressed", "true");
		remove.setAttribute("aria-label", `Remove ${place.name} from My Places`);
		actions.append(details, remove);
		copy.append(category, name, location, description, actions);
		card.append(image, copy);
		favoritesList.appendChild(card);
	});
}

if (document.querySelector(".favorite-toggle") || favoritesList || favoritesNavLink) {
	try {
		const stored = JSON.parse(localStorage.getItem(favoriteStorageKey) || "[]");
		if (!Array.isArray(stored)) throw new Error("Saved places have an invalid format.");
		savedPlaces = stored
			.filter(place => !place || !["old-fort", "house-of-wonders"].includes(place.id))
			.map(place => {
				const migratedPlace = place && typeof place.image === "string" && place.image.startsWith("picture/")
					? { ...place, image: `../media/images/${place.image.slice("picture/".length)}` }
					: place;
				const currentAttraction = migratedPlace &&
					attractions.find(attraction => attraction.id === migratedPlace.id);
				return currentAttraction
					? { ...migratedPlace, image: `../media/images/${currentAttraction.image}` }
					: migratedPlace;
			});
		if (savedPlaces.some(place => !isValidSavedPlace(place))) {
			throw new Error("Saved places have an invalid format.");
		}
		if (JSON.stringify(savedPlaces) !== JSON.stringify(stored)) {
			try {
				localStorage.setItem(favoriteStorageKey, JSON.stringify(savedPlaces));
			} catch (error) {
				setFavoriteStatus("Saved places were updated for this visit, but could not be saved in this browser.");
			}
		}
	} catch (error) {
		savedPlaces = [];
		setFavoriteStatus("Saved places could not be read. You can still add favourites during this visit.");
	}

	document.addEventListener("click", event => {
		if (!(event.target instanceof Element)) return;
		const button = event.target.closest(".favorite-toggle[data-favorite-id]");
		if (!(button instanceof HTMLButtonElement)) return;
		const place = {
			id: button.dataset.favoriteId,
			name: button.dataset.favoriteName,
			category: button.dataset.favoriteCategory,
			location: button.dataset.favoriteLocation,
			description: button.dataset.favoriteDescription,
			image: button.dataset.favoriteImage,
			href: button.dataset.favoriteHref
		};
		if (!isValidSavedPlace(place)) {
			setFavoriteStatus("This place could not be saved because its information is incomplete.");
			return;
		}
		const alreadySaved = savedPlaces.some(item => item.id === place.id);
		savedPlaces = alreadySaved
			? savedPlaces.filter(item => item.id !== place.id)
			: [...savedPlaces, place];
		try {
			localStorage.setItem(favoriteStorageKey, JSON.stringify(savedPlaces));
			setFavoriteStatus(alreadySaved ? "Removed from My Places." : "Saved to My Places on this device.");
		} catch (error) {
			setFavoriteStatus("The favourite is available during this visit, but this browser could not save it.");
		}
		updateFavoriteButtons();
		updateFavoriteCounts();
		renderSavedPlaces();
	});
	updateFavoriteButtons();
	updateFavoriteCounts();
	renderSavedPlaces();
}

const nextPhrase = document.getElementById("next-phrase");
if (nextPhrase) {
	const phrases = [
		["Jambo!", "Hello!"],
		["Asante", "Thank you"],
		["Tafadhali", "Please"],
		["Pole pole", "Slowly, take it easy"]
	];
	let phraseIndex = 0;
	nextPhrase.addEventListener("click", () => {
		phraseIndex = (phraseIndex + 1) % phrases.length;
		document.getElementById("phrase-text").textContent = phrases[phraseIndex][0];
		document.getElementById("phrase-meaning").textContent = phrases[phraseIndex][1];
	});
}

const enquiryForm = document.getElementById("enquiry-form");
if (enquiryForm) {
	const formStatus = document.getElementById("form-status");
	enquiryForm.addEventListener("invalid", () => {
		formStatus.textContent = "Please complete every field and enter a valid email address.";
	}, true);
	enquiryForm.addEventListener("input", () => {
		formStatus.textContent = "";
	});
	enquiryForm.addEventListener("submit", event => {
		event.preventDefault();
		if (!enquiryForm.checkValidity()) {
			enquiryForm.reportValidity();
			formStatus.textContent = "Please complete every field and enter a valid email address.";
			return;
		}
		formStatus.textContent = "Thanks! Your enquiry is valid, but this front-end demo does not send messages.";
		enquiryForm.reset();
	});
}

const backToTop = document.createElement("button");
backToTop.type = "button";
backToTop.className = "back-to-top";
backToTop.textContent = "TOP";
backToTop.setAttribute("aria-label", "Back to top");
backToTop.hidden = true;
document.body.appendChild(backToTop);
function updateBackToTopVisibility() {
	backToTop.hidden = window.scrollY < 450;
}
window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
backToTop.addEventListener("click", () => {
	window.scrollTo({ top: 0, behavior: "smooth" });
});
updateBackToTopVisibility();
