"use strict";

// ---------- Saving and loading ----------

// localStorage is like a labelled drawer. This is the label on our drawer.
const STORAGE_KEY = "practice-cards";

// All the app's data is one list of categories, which looks like this:
// [{ name: "Scales", cards: [{ text: "G major" }, { text: "D minor" }] }]
let isFirstOpening = false;
let categories = loadCategories();

// The category open on the cards screen, or null when none is open.
let openCategory = null;

function loadCategories() {
  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      // Nothing saved yet, so begin with the cards in starter-cards.js.
      isFirstOpening = true;
      return makeStarterCategories();
    }

    const data = JSON.parse(saved); // Turn the saved text back into a list.
    const isValid = Array.isArray(data) && data.every((category) =>
      typeof category?.name === "string" &&
      Array.isArray(category.cards) &&
      category.cards.every((card) => typeof card?.text === "string"));
    if (!isValid) throw new Error("Saved cards are not in the expected format");
    return data;
  } catch (error) {
    console.error(error);
    showMessage("Your saved cards could not be read.");
    // Keep the unreadable text, so the next save doesn't destroy it.
    try {
      if (saved !== null) localStorage.setItem(STORAGE_KEY + "-unreadable", saved);
    } catch (copyError) {
      console.error(copyError);
    }
    return [];
  }
}

// Turns the simple lists in starter-cards.js into the app's own format.
function makeStarterCategories() {
  return STARTER_CATEGORIES.map(({ name, cards }) => ({
    name: name,
    cards: cards.map((text) => ({ text: text })),
  }));
}

function save() {
  try {
    // localStorage only holds text, so JSON.stringify turns the list into text.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
    hideMessage();
  } catch (error) {
    console.error(error);
    showMessage("Your last change could not be saved on this device.");
  }
}

// ---------- Small helpers ----------

// Finds one thing on the page by its id.
function find(id) {
  return document.getElementById(id);
}

function showMessage(text) {
  find("message").textContent = text;
  find("message").hidden = false;
}

function hideMessage() {
  find("message").hidden = true;
}

function countCards(number) {
  return number === 1 ? "1 card" : `${number} cards`;
}

// What to call a card in messages, since a blank one has no text to show.
function describeCard(card) {
  return card.text === "" ? "Blank card" : card.text;
}

function makeButton(text, description, whenTapped) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.setAttribute("aria-label", description); // Read out by screen readers.
  button.addEventListener("click", whenTapped);
  return button;
}

// Makes a text box tall enough to show everything typed in it.
function fitHeight(box) {
  box.style.height = "auto";
  const borders = box.offsetHeight - box.clientHeight;
  box.style.height = `${box.scrollHeight + borders}px`;
}

// Saves a box on every keystroke, but ignores it while it is blank, so text
// can't be wiped by accident. If left blank, the last saved text comes back.
function saveWhileTyping(box, getText, setText) {
  box.addEventListener("input", () => {
    const text = box.value.trim();
    if (text === "") return;
    setText(text);
    save();
  });
  box.addEventListener("blur", () => {
    box.value = getText();
    if (box.tagName === "TEXTAREA") fitHeight(box);
  });
}

// Shows one screen and hides the others.
function showScreen(id) {
  for (const screen of document.querySelectorAll("main")) {
    screen.hidden = screen.id !== id;
  }
  window.scrollTo(0, 0);
}

// ---------- Landing page ----------

find("home-play-button").addEventListener("click", startPlaying);
find("home-edit-button").addEventListener("click", showCategoriesScreen);

function goHome() {
  if (openCategory !== null) addCard(); // Don't lose a card that was typed but not added.
  openCategory = null;
  letScreenSleep();
  showScreen("home-screen");
}

for (const button of document.querySelectorAll(".home-button")) {
  button.addEventListener("click", goHome);
}

// ---------- Screen 1: categories ----------

function showCategoriesScreen() {
  openCategory = null;
  showScreen("categories-screen");
  drawCategories();
}

// Clears the list on the page and builds it again from the data.
function drawCategories() {
  const list = find("category-list");
  list.replaceChildren();
  find("no-categories").hidden = categories.length > 0;

  categories.forEach((category, position) => {
    const row = document.createElement("li");

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "open-category";
    const count = document.createElement("small");
    count.textContent = countCards(category.cards.length);
    openButton.append(category.name, count);
    openButton.addEventListener("click", () => showCardsScreen(category));

    const upButton = makeButton("↑", `Move ${category.name} up`, () => moveCategory(position, -1));
    const downButton = makeButton("↓", `Move ${category.name} down`, () => moveCategory(position, 1));
    upButton.disabled = position === 0;
    downButton.disabled = position === categories.length - 1;

    row.append(openButton, upButton, downButton);
    list.append(row);
  });
}

// direction is -1 for up or 1 for down.
function moveCategory(position, direction) {
  const [category] = categories.splice(position, 1); // Take it out...
  categories.splice(position + direction, 0, category); // ...and put it back one place over.
  save();
  drawCategories();
}

find("add-category-form").addEventListener("submit", (event) => {
  event.preventDefault(); // Stops the browser reloading the page.
  const box = find("new-category-name");
  const name = box.value.trim();
  if (name === "") return;

  categories.push({ name: name, cards: [] });
  save();
  box.value = "";
  drawCategories();
});

// ---------- Screen 2: cards in one category ----------

function showCardsScreen(category) {
  openCategory = category;
  showScreen("cards-screen");
  find("category-name").value = category.name;
  find("new-card-text").value = "";
  fitHeight(find("new-card-text"));
  drawCards();
}

function drawCards() {
  const list = find("card-list");
  list.replaceChildren();
  find("card-count").textContent = countCards(openCategory.cards.length);

  openCategory.cards.forEach((card) => {
    const row = document.createElement("li");

    const box = document.createElement("textarea");
    box.rows = 1;
    box.value = card.text;
    box.placeholder = "Blank card";
    box.setAttribute("aria-label", "Card text");
    box.addEventListener("input", () => fitHeight(box));
    saveWhileTyping(box, () => card.text, (text) => { card.text = text; });

    const deleteButton = makeButton("✕", `Delete card: ${describeCard(card)}`, () => deleteCard(card));

    row.append(box, deleteButton);
    list.append(row);
    fitHeight(box); // Only works once the box is on the page.
  });
}

// Adds whatever is in the "New card" box, unless it is blank.
function addCard() {
  const box = find("new-card-text");
  const text = box.value.trim();
  if (text === "") return;

  openCategory.cards.unshift({ text: text }); // unshift puts it at the top.
  save();
  box.value = "";
  fitHeight(box);
  drawCards();
}

function deleteCard(card) {
  if (!confirm(`Delete this card?\n\n${describeCard(card)}`)) return;
  openCategory.cards = openCategory.cards.filter((other) => other !== card);
  save();
  drawCards();
}

find("add-card-form").addEventListener("submit", (event) => {
  event.preventDefault();
  addCard();
  find("new-card-text").focus(); // Ready to type the next card.
});

find("new-card-text").addEventListener("input", (event) => fitHeight(event.target));

find("back-button").addEventListener("click", () => {
  addCard(); // Don't lose a card that was typed but not added.
  showCategoriesScreen();
});

saveWhileTyping(
  find("category-name"),
  () => openCategory?.name ?? "",
  (name) => { openCategory.name = name; }
);

find("delete-category").addEventListener("click", () => {
  const { name, cards } = openCategory;
  if (!confirm(`Delete "${name}" and its ${countCards(cards.length)}? This can't be undone.`)) return;
  categories = categories.filter((category) => category !== openCategory);
  save();
  showCategoriesScreen();
});

// ---------- Screen 3: Play mode ----------

const LARGEST_TEXT = 76; // Card text sizes, in pixels.
const SMALLEST_TEXT = 22;

// The cards shown since Play mode was opened. The last one is on screen now.
// Each entry remembers the card, its category and the section of photo behind it.
let shown = [];

function startPlaying() {
  shown = [];
  showScreen("play-screen");

  const hasCards = categories.some((category) => category.cards.length > 0);
  find("play-area").hidden = !hasCards;
  find("previous-button").hidden = !hasCards;
  find("no-cards").hidden = hasCards;

  if (hasCards) {
    nextCard();
    keepScreenAwake();
  }
}

function stopPlaying() {
  showCategoriesScreen();
  letScreenSleep();
}

// Finds the next category in order that has cards, skipping empty ones.
function nextCategory() {
  // With no card on screen yet, this is -1, so the search starts at the first category.
  const current = shown.length > 0 ? categories.indexOf(shown.at(-1).category) : -1;

  for (let step = 1; step <= categories.length; step++) {
    // % gives the remainder after dividing, which wraps the end round to the start.
    const category = categories[(current + step) % categories.length];
    if (category.cards.length > 0) return category;
  }
}

// Every card has an equal chance, whatever was shown before.
function randomCard(cards) {
  // Math.random() gives a number from 0 up to, but not including, 1.
  return cards[Math.floor(Math.random() * cards.length)];
}

function nextCard() {
  const category = nextCategory();
  shown.push({
    category: category,
    card: randomCard(category.cards),
    section: randomSection(shown.at(-1)?.section),
  });
  drawPlayCard();
}

function previousCard() {
  if (shown.length < 2) return;
  shown.pop(); // Remove the card on screen, leaving the one before it.
  drawPlayCard();
}

function drawPlayCard() {
  const text = find("play-text");
  const card = shown.at(-1).card;
  text.textContent = card.text;
  find("play-card").setAttribute("aria-label", describeCard(card));
  find("previous-button").disabled = shown.length < 2;
  find("play-area").scrollTop = 0;
  fitPlayText();
  showSection(shown.at(-1).section);

  // The text fades in and the card grows slightly, so a tap is noticeable
  // even if the same card, or another blank one, comes up.
  const timing = { duration: 250, easing: "ease-out" };
  text.animate({ opacity: [0, 1] }, timing);
  find("play-area").animate({ transform: ["scale(0.96)", "scale(1)"] }, timing);
}

// Starts with large text and shrinks it until the whole card fits.
function fitPlayText() {
  const area = find("play-area");
  const text = find("play-text");
  text.style.overflowWrap = "normal"; // Shrink long words rather than splitting them.

  for (let size = LARGEST_TEXT; size >= SMALLEST_TEXT; size -= 2) {
    text.style.fontSize = `${size}px`;
    const fits = area.scrollHeight <= area.clientHeight && text.scrollWidth <= text.clientWidth;
    if (fits) return;
  }
  // Still too long at the smallest size: the card scrolls, and long words may split.
  text.style.overflowWrap = "anywhere";
}

find("play-button").addEventListener("click", startPlaying);
find("play-card").addEventListener("click", nextCard);
find("previous-button").addEventListener("click", previousCard);
find("edit-button").addEventListener("click", stopPlaying);
find("add-cards-button").addEventListener("click", showCategoriesScreen);

// Turning the phone changes the space available, so fit the text again.
window.addEventListener("resize", () => {
  if (find("play-screen").hidden || shown.length === 0) return;
  fitPlayText();
  showSection(shown.at(-1).section);
});

// ---------- The photo behind each card ----------

// The usable part of the photo, leaving out the black film edges.
// 0 is the left or top of the picture and 1 is the right or bottom.
const PHOTO = { left: 0.03, right: 0.955, top: 0.045, bottom: 0.955 };

// Picks a random part of the photo. All three numbers are between 0 and 1.
function randomSection(previous) {
  let section;
  let tries = 0;
  do {
    section = { zoom: Math.random(), across: Math.random(), down: Math.random() };
    tries += 1;
    // Pick again if it is too close to the last one, so the change is noticeable.
  } while (previous && tries < 20 && distanceBetween(section, previous) < 0.3);
  return section;
}

function distanceBetween(a, b) {
  return Math.hypot(a.across - b.across, a.down - b.down);
}

// Works out how to draw a section so that it fills a screen of this size.
function measureSection(section, width, height) {
  // The longer side of the screen shows between 30% and 50% of the photo.
  const share = 0.3 + section.zoom * 0.2;
  const size = Math.max(width, height) / share; // The whole photo's size, in pixels.

  const spareAcross = (PHOTO.right - PHOTO.left) * size - width;
  const spareDown = (PHOTO.bottom - PHOTO.top) * size - height;
  const x = PHOTO.left * size + section.across * spareAcross;
  const y = PHOTO.top * size + section.down * spareDown;

  // The photo gets paler further down, so lower sections get a stronger blue
  // tint. This keeps the white text readable on pale sky and rock.
  const tint = Math.min(0.6, (y + height) / size);
  return { size, x, y, tint };
}

// Fades a section in over the last one, then removes the old one.
function showSection(section) {
  const holder = find("play-photos");
  const { size, x, y, tint } = measureSection(section, holder.clientWidth, holder.clientHeight);

  const layer = document.createElement("div");
  const blue = `rgb(0 45 117 / ${tint})`;
  layer.style.backgroundImage = `linear-gradient(${blue}, ${blue}), var(--photo)`;
  layer.style.backgroundSize = `auto, ${size}px`;
  layer.style.backgroundPosition = `0 0, ${-x}px ${-y}px`;
  holder.append(layer);

  const fade = layer.animate({ opacity: [0, 1] }, { duration: 400, easing: "ease-out" });
  fade.onfinish = () => {
    while (layer.previousElementSibling) layer.previousElementSibling.remove();
  };
}

// ---------- Keeping the screen awake ----------

// While we hold a "wake lock", the phone won't dim or lock by itself.
let wakeLock = null;

function shouldStayAwake() {
  const isPlaying = !find("play-screen").hidden && shown.length > 0;
  return isPlaying && document.visibilityState === "visible";
}

async function keepScreenAwake() {
  if (!("wakeLock" in navigator)) return; // This phone doesn't support it.
  if (!shouldStayAwake() || (wakeLock && !wakeLock.released)) return;
  try {
    const lock = await navigator.wakeLock.request("screen");
    // The phone can take a moment to answer, so check we still need it.
    if (shouldStayAwake() && (!wakeLock || wakeLock.released)) {
      wakeLock = lock;
    } else {
      await lock.release();
    }
  } catch (error) {
    // The phone said no, perhaps because of Low Power Mode. Play still works.
    console.info("The screen can't be kept awake:", error.message);
  }
}

function letScreenSleep() {
  wakeLock?.release();
  wakeLock = null;
}

// The phone drops the lock when you leave the app, so ask again on return.
document.addEventListener("visibilitychange", keepScreenAwake);

// ---------- Working offline ----------

// Service workers need a secure address (https), or this computer for testing.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch((error) => {
    console.error("Offline use could not be set up:", error);
  });
}

// ---------- Start the app ----------

if (isFirstOpening) save(); // Keep the starter cards on this device.
showScreen("home-screen");
