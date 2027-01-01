# Practice Cards: specification

## Purpose

A flashcard app for instrumental practice. You write short prompts, such as "G major, two octaves, slurred", and group them into categories. While practising, you see one large card at a time and tap for the next. The app goes through your categories in order, picking a random card from each.

It runs on an iPhone, installs to the Home Screen and works offline.

## Landing page

- The app opens on a full-screen photo with its name and two buttons: **Play** and **Edit cards**.
- Every Edit and Play screen has a **Home** button that returns here. A card typed but not yet added is added first.

## Design: Open sky

- The background photo fills the screen: the whole scene on the landing page, and only its deep blue sky behind Edit mode.
- In Play mode, each new card has a different random section of the photo behind it, filling the screen. A blue tint, stronger over pale areas, keeps the text readable. **Previous** brings back the same section.
- Type is Futura, which comes with the iPhone, in white. Buttons use white and the dark blue of the sea.
- The card has one fine white line as its border.
- The design is the same in light and dark mode.

## Edit mode

- Add, rename, delete and reorder categories. Play mode follows their order here.
- Add, edit and delete cards within a category. Cards are one-sided, plain text, and can have several lines.
- Changes save automatically.
- Pressing Add card with an empty box does nothing, and clearing a card or category name brings back its last text. This prevents accidents.
- The starter set includes one deliberately blank card per category. It shows as "Blank card" in Edit mode.
- Deleting a card or category asks for confirmation. Deleting a category also deletes its cards.

## Starter cards

- The first time the app opens on a device, it copies in the cards from `starter-cards.js`.
- This happens only when nothing is saved yet. Edited and deleted starter cards stay that way.
- Later changes to `starter-cards.js` do not reach a device that already has saved cards.
- The starter cards are public once the app is published. Cards added in the app are not.

## Play mode

- Shows one large card containing only its text, in clear type. No category name is shown.
- Opening Play mode shows a random card from the first category. Tap the card for one from the next category.
- A blank card shows an empty card. Tap it for the next one, as usual.
- Long text shrinks to fit, then scrolls if it is still too long.
- Each tap plays a brief animation, so you can tell it worked even if the same card comes up again.
- **Previous** goes back through the cards shown since Play mode was opened. Tapping the card after going back draws a new random card from the category after the one on screen.
- The screen stays awake during Play mode where the iPhone allows it. If it can't, the app still works normally.
- If there are no cards, a message links to Edit mode.
- There is no timer and there are no settings.

### How cards are chosen

- Categories take turns in order. After the last, it returns to the first.
- Within each category, the card is picked completely at random, like a random number generator. Every card in that category has an equal chance, whatever was shown before, so cards can repeat.
- Empty categories are skipped.
- If only one category has cards, every card comes from it, and the same card can appear twice in a row.
- The app does not track which cards have been seen or save your place. Each visit to Play mode starts at the first category.

Example: with categories A, B and C, a session might go A39, B21, C12, A03, B21, C40. The letters and numbers only illustrate the order; the screen shows just the card's text.

## Storage

- Everything is saved on the phone using `localStorage`, the browser's built-in storage for small amounts of data. There are no accounts, and your cards are not uploaded.
- Cards do not sync between devices.
- Deleting the app or clearing its website data can permanently erase the cards. This version has no backup.
- Cards entered in Safari may not appear in the installed app. Install the app first, then add your cards there.

## Files

| File | Job |
| --- | --- |
| `index.html` | The structure: what is on the page |
| `style.css` | The appearance: sizes, colours and layout |
| `starter-cards.js` | The cards the app starts with |
| `app.js` | The behaviour: editing, saving and choosing cards |
| `manifest.webmanifest` | The app's name, icon and full-screen setting |
| `sw.js` | The service worker: a helper script that keeps a copy of the app for offline use |
| `images/background.jpg` | The background photo: a 3000px copy with all metadata removed. The original is never added to Git |
| `icons/` | Home Screen icons |

Plain HTML, CSS and JavaScript, with no frameworks or build step. It will be hosted on GitHub Pages.

## Build steps

1. **Edit mode:** create and save categories and cards. Check they survive a page reload.
2. **Play mode:** add the large card, category rotation, random selection and Previous.
3. **Phone features:** add the icon, offline support and screen-awake support.
4. **Publish:** put the files on GitHub Pages and install the app on the iPhone.

Each step is tested and explained before the next begins.

## Finished when

- Categories and cards can be added, edited and deleted, and remain after closing the app.
- Play mode takes categories in order and draws a random card from each, with repeats allowed. It works with no cards, one card and empty categories.
- Play mode shows the card's text without its category name.
- The app installs on the iPhone and opens in airplane mode.

## Not in this version

Timer, shuffling all categories together, preventing repeats, saving your place, backup and restore, choosing categories before playing, two-sided cards, images, audio and syncing.
