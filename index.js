let myLibrary = [];

// Array with SVGs then used for creating buttons
// Each BTN is an object having properties:
// label (string), classList (array, optional) and content (string with HTML content)
// !! To change the label (title and aria-hidden attributes) only change the label property
// !! Make sure to add class="icon" to the SVG
const ACTION_BTNS = [
  {
    label: "Add a bookmark",
    get svg() {
      return `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
                  <title>${this.label}</title>
                  <path d="M17,18L12,15.82L7,18V5H17M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z" />
                </svg>`;
    },
  },

  {
    label: "Edit book",
    get svg() {
      return `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
                  <title>${this.label}</title>
                  <path
                    d="M14.06,9L15,9.94L5.92,19H5V18.08L14.06,9M17.66,3C17.41,3 17.15,3.1 16.96,3.29L15.13,5.12L18.88,8.87L20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18.17,3.09 17.92,3 17.66,3M14.06,6.19L3,17.25V21H6.75L17.81,9.94L14.06,6.19Z" />
                </svg>`;
    },
  },

  {
    // This button has two states, for checking the book read or for unchecking it, it needs to be handled while shown
    isCheck: true,
    labelCheck: "Mark as read",
    labelUnCheck: "Mark as not read",
    classList: [],
    action: "toggleRead",
    get svgCheck() {
      return `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
                  <title>${this.labelCheck}</title>
                  <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z" />
                </svg>`;
    },
    get svgUnCheck() {
      return `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
                  <title>${this.labelUnCheck}</title>
                  <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
                </svg>`;
    },
  },

  {
    label: "Delete book",
    classList: ["delete"],
    action: "delete",
    get svg() {
      return `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
                  <title>${this.label}</title>
                  <path
                    d="M14.12,10.47L12,12.59L9.87,10.47L8.46,11.88L10.59,14L8.47,16.12L9.88,17.53L12,15.41L14.12,17.53L15.53,16.12L13.41,14L15.53,11.88L14.12,10.47M15.5,4L14.5,3H9.5L8.5,4H5V6H19V4H15.5M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19M8,9H16V19H8V9Z" />
                </svg>`;
    },
  },
];

// Testing with 20 books
for (let i = 0; i < 20; i++) {
  addBookToLibrary(
    `Book ${i}`,
    `Author unknown ${i}`,
    Math.round(Math.random() * 3000),
    Math.round(Math.random() * 1000),
    i % 2 === 0 ? true : false,
    i % 2 !== 0 ? Math.round(Math.random() * 1000) : false,
  );
}

displayBooks(myLibrary);

// HEADER BUTTONS FUNCTIONALITIES

// Add book functionality
const addBookBtn = document.querySelector("#add-book");

// Bookmark input visibility toggler into the Add Book modal
const bookmarkCheckbox = document.querySelector("#bookmark-open");
bookmarkCheckbox.addEventListener("change", bookmarkToggle);

// When book is checked as read, disable bookmark input
const readCheckbox = document.querySelector("#read");
readCheckbox.addEventListener("change", bookmarkToggleDisable);

addBookBtn.addEventListener("click", () => {
  const form = document.querySelector("#add-book-form");
  if (hasError(form)) return;

  const title = form["title"].value;
  const author = form["author"].value;
  const year = form["year"].value;
  const pages = form["pages"].value;
  const read = form["read"].checked;
  let bookmark = null;
  if (form["bookmark-open"].checked) {
    bookmark = form["bookmark"].value;
  }

  const newBook = addBookToLibrary(title, author, year, pages, read, bookmark);
  // Display only the new book, the others are already in the page
  displayNewBook(newBook);

  form.reset();
  bookmarkToggle(); // Important to be after the reset of the form
  bookmarkToggleDisable();
  closeModal("#add-book-modal");

  function hasError(f) {
    return f.querySelectorAll(":invalid").length > 0;
  }
});
// Reset form when clicking on cancel button
const addBookCloseBtn = document.querySelector("#add-book-close");
addBookCloseBtn.addEventListener("click", () => {
  const form = document.querySelector("#add-book-form");
  form.reset();
  bookmarkToggle();
  bookmarkToggleDisable();
  closeModal("#add-book-modal");
});

// Clear all functionality
const clearAllBtn = document.querySelector("#clear-all");
clearAllBtn.addEventListener("click", () => {
  // Fill the modal with function-specific information
  const confirmModal = openDangerModal(
    "#danger-modal",
    "Are you sure you want to delete all the books into the library?",
    "Delete all",
  );

  // The confirm button has an HTML attribute 'value' set to 'confirm'
  confirmModal.addEventListener(
    "close",
    () => {
      if (confirmModal.returnValue === "confirm") {
        clearAll(myLibrary);
      }
    },
    { once: true }, // remove eventListener once the modal is closed
  );
});

// ACTIONS BUTTONS FUNCTIONALITIES INSIDE THE CARDS
// Add one event listener for all the cards, with the idea of calling the function with the name in the data-action attribute
const bookContainer = document.querySelector(".book-container");
bookContainer.addEventListener("click", (e) => {
  // Catch the action button, will be null if the click is up in the DOM tree
  const actionBtn = e.target.closest(".action-btn");
  // Exclude click event not on interested buttons
  if (actionBtn === null) return;

  const action = actionBtn.getAttribute("data-action");
  const card = actionBtn.closest(".book-card");

  // Delete book action button
  if (action === "delete") {
    // Fill the modal with function-specific information
    const confirmModal = openDangerModal(
      "#danger-modal",
      "Are you sure you want to delete this book?",
      "Delete",
    );

    // The confirm button has an HTML attribute 'value' set to 'confirm'
    confirmModal.addEventListener(
      "close",
      () => {
        if (confirmModal.returnValue === "confirm") {
          actions[action](card);
        }
      },
      { once: true }, // remove eventListener once the modal is closed
    );
  }

  // Toggle read status action button
  if (action === "toggleRead") {
    const id = card.getAttribute("data-id");
    const book = myLibrary.find((e) => e.id === id);
    book.toggleRead();
    toggleCardStatus(card);
  }
});

// TODO: add color property and bookmark (last page read)
// Can this constructor be into the addBookToLibrary function?
function Book(title, author, year, pages, read, bookmark = null) {
  /**
   * Create a new instance of Book
   *
   * @param {string} title - the title of the book
   * @param {string} author - the author of the book
   * @param {number} pages - total number of pages of the book
   * @param {number} year - year of publishing
   * @param {boolean} read - true if the book has been read, false otherwise
   * @param {number} [bookmark = null] - page of eventual bookmark, null by default
   */

  if (!new.target) {
    throw Error("Object constructor called without 'new' operator");
  }
  this.title = title;
  this.author = author;
  this.year = year;
  this.pages = pages;
  this.read = read;
  this.bookmark = bookmark;
}

Book.prototype.toggleRead = function () {
  /**
   * Toggles book's status
   * Assumes that a read book doesn't have any bookmark, so it removes it if there is
   */
  this.read = !this.read;
  if (this.read) {
    this.bookmark = null;
  }
};

function addBookToLibrary(title, author, year, pages, read, bookmark = null) {
  /**
   * Create a new instance of Book and add it to myLibrary
   * A unique ID is assigned to each new book
   * !! Assumes the existance of a global array called myLibrary
   *
   * @param {string} title - the title of the book
   * @param {string} author - the author of the book
   * @param {number} year - year of publishing
   * @param {number} pages - total number of pages of the book
   * @param {boolean} read - true if the book has benn read, false otherwise
   * @param {number} [bookmark = null] - page of eventual bookmark, null by default
   *
   * @return {Book} - the book just added
   */

  const newBook = new Book(title, author, year, pages, read, bookmark);
  newBook.id = crypto.randomUUID();
  myLibrary.push(newBook);

  return newBook;
}

function clearAll() {
  /**
   * Clears all the books from the library
   * ATTENTION! Deletes everything from the myLibrary global array!
   */

  myLibrary = [];
  displayBooks(myLibrary);
}

/**
 * Functions for the action buttons in the cards
 * Important that they are global, for calling them with string name
 * Their names are stored as properties of an object, so they are more easily callabe
 */

const actions = {
  delete: deleteBook,
};

function deleteBook(card) {
  /**
   * Delete a book from myLibrary and from the DOM
   * @param {Element} card - DOM element of the card
   */

  // TODO: add a user confirmation for deleting (like a modal)

  const id = card.getAttribute("data-id");

  // find index of the book in my Library
  const index = myLibrary.findIndex((book) => {
    return book.id === id;
  });
  myLibrary.splice(index, 1);
  card.remove();
}

function displayBooks(library) {
  /**
   * Display book from the library array into the book-container on the page
   * Books are showed in reverse order than how they are in the library array, so that newer added books
   * are showed first (prepended in the DOM)
   * ATTENTION:  wipes out book-container in the DOM before displaying books, this function is supposed to be used
   *              to display all the books.
   *
   * @param {array} library - the array where Book objects are stored
   */

  const bookContainer = document.querySelector(".book-container");
  // Clear previous elements if there are
  bookContainer.innerHTML = "";

  for (const book of library) {
    displayNewBook(book);
  }
}

function displayNewBook(book) {
  /**
   * Display a new book into the book-container, prepending it
   * @param {Book} book - object of type book
   */

  // Book container in the DOM
  const bookContainer = document.querySelector(".book-container");

  // Card element
  const bookCard = newElement("li", null, ["book-card"]);
  bookContainer.prepend(bookCard);

  // book's id
  bookCard.setAttribute("data-id", book.id);

  // Top title
  newElement("h3", bookCard, ["book-title"], book.title);

  // Container for the rest of the content
  const bookContent = newElement("div", bookCard, ["book-content"]);

  // Book's other infos
  const author = newElement("p", bookContent, ["book-author"], "By ");
  newElement("em", author, [], book.author);

  newElement("p", bookContent, ["book-year"], `Year: ${book.year}`);

  newElement("p", bookContent, ["book-pages"], `${book.pages} pages`);

  let read, statusTextContent;
  if (book.read) {
    statusTextContent = "Read ";
    read = ["read"];
  } else {
    statusTextContent = "Not read ";
    read = ["not-read"];
  }
  const status = newElement(
    "p",
    bookContent,
    ["book-status", read],
    statusTextContent,
  );
  let bookmark = "";
  if (book.bookmark) {
    bookmark = `(bookmark: page ${book.bookmark})`;
  }
  newElement("span", status, [], bookmark);

  // Book actions
  const actions = newElement("div", bookContent, ["actions"]);

  for (const btn of ACTION_BTNS) {
    let svg;
    // Read/unread action button
    if (btn.isCheck) {
      if (book.read) {
        // display red X
        btn.classList.push("delete");
        btn.label = btn.labelUnCheck;
        svg = btn.svgUnCheck;
      } else {
        // display green V
        btn.classList.push("success");
        btn.label = btn.labelCheck;
        svg = btn.svgCheck;
      }
    } else {
      svg = btn.svg;
    }

    const newBtn = createActionBtn(svg, btn.label, btn.classList, btn.action);
    actions.append(newBtn);

    // Clear classList because up a new class is being pushed for each iteration
    if (btn.isCheck) {
      btn.classList = [];
    }
  }

  function newElement(
    childName,
    parent = null,
    classList = [],
    textContent = "",
  ) {
    /**
     * Create and append to a parent a new Element, adding classes
     * Helper function for creating the book component
     *
     * @param {string} childName - name of the HTML element to create
     * @param {Element} [parent = null] - parent to append the element to. If not provided then the element is not appended,
     *                            just returned
     * @param {array} [classList = []] - array of classes to assign to the new element (empty as default)
     * @param {string} [textContent = ""] - text content for the element (empty as default)
     *
     * @return {Element} - reference to the new element created
     */

    const newEl = document.createElement(childName);
    newEl.classList.add(...classList);
    newEl.textContent = textContent;
    if (parent) {
      parent.append(newEl);
    }
    return newEl;
  }

  function createActionBtn(icon, label, classList = [], action = null) {
    /**
     * Create an action button, with a specific icon
     *
     * @param {string} icon - SVG icon, as html text
     * @param {string} label - a label that will fill the aria-label attribute and the title of the SVG
     * @param {Array} [classList = []] - array of classes to assign to the new button (empty as default)
     * @param {string} [action = null] - name of the action that will trigger with the button, if provided, it will
     *                                      be saved in a data-action attribute
     *
     * @return {element} - The button ready to append to the DOM
     */

    const newBtn = document.createElement("button");
    newBtn.classList.add("action-btn");
    newBtn.setAttribute("type", "button");
    newBtn.setAttribute("aria-label", label);
    newBtn.classList.add(...classList);
    newBtn.innerHTML = icon;
    newBtn.setAttribute("data-action", action);

    return newBtn;
  }
}

function bookmarkToggle() {
  /**
   * Toggles the visibility of the bookmark input field in the add book form
   */

  // bookmarkCheckbox is from global scope
  const bookmarkInput = document.querySelector("#bookmark");

  if (bookmarkCheckbox.checked) {
    bookmarkInput.removeAttribute("hidden");
  } else {
    bookmarkInput.setAttribute("hidden", "");
  }
}

function bookmarkToggleDisable() {
  /**
   * Toggle the disabled state on bookmark, depending on the value of the read checkbox
   */

  // readCheckbox and bookmarkCheckbox are in the global scope,
  if (readCheckbox.checked) {
    bookmarkCheckbox.setAttribute("disabled", "");
  } else {
    bookmarkCheckbox.removeAttribute("disabled");
  }
}

function closeModal(selector) {
  // Closes the modal with the given selector
  const dialog = document.querySelector(selector);
  dialog.close();
}

function openDangerModal(selector, text, buttonText) {
  /**
   * Opens a confirmation danger modal
   * @param {string} selector - selector for the dialog element to open
   * @param {string} text - text for the confirmation question to show
   * @param {string} buttonText - text to show in the confirmation button
   *
   * @return {element} dialog element of the DOM
   */

  const dialog = document.querySelector(selector);
  dialog.returnValue = "";

  const textPara = dialog.querySelector(".modal-text");
  textPara.textContent = text;
  const btnAction = dialog.querySelector(".btn-danger");
  btnAction.textContent = buttonText;

  dialog.showModal();
  return dialog;
}

function toggleCardStatus(card) {
  /**
   * Toggles a card status from read to not read or viceversa,
   *    changing the action button aspect and the text information
   * It does not modify the array where book objects are stored
   * @param {element} card - card element to toggle
   */

  const bookStatus = card.querySelector("p.book-status");
  const actionBtn = card.querySelector('button[data-action="toggleRead"]');

  if (actionBtn.classList.contains("success")) {
    // Toggle from unread to read
    bookStatus.childNodes[0].textContent = "Read ";
    bookStatus.childNodes[1].textContent = ""; // Span el with bookmark
    bookStatus.classList.replace("not-read", "read");

    const newBtn = ACTION_BTNS.find((e) => {
      return e.action === "toggleRead";
    });
    actionBtn.classList.replace("success", "delete");
    actionBtn.ariaLabel = newBtn.labelUnCheck;
    actionBtn.innerHTML = newBtn.svgUnCheck;
  } else {
    // Toggle from read to unread
    bookStatus.childNodes[0].textContent = "Not read ";
    bookStatus.classList.replace("read", "not-read");

    const newBtn = ACTION_BTNS.find((e) => {
      return e.action === "toggleRead";
    });
    actionBtn.classList.replace("delete", "success");
    actionBtn.ariaLabel = newBtn.labelCheck;
    actionBtn.innerHTML = newBtn.svgCheck;
  }
}
