const myLibrary = [];

// TODO: add color property and bookmark (last page read)
function Book(title, author, year, pages, read) {
  /**
   * Create a new instance of Book
   *
   * @param {string} title - the title of the book
   * @param {string} author - the author of the book
   * @param {number} pages - total number of pages of the book
   * @param {number} year - year of publishing
   * @param {boolean} read - true if the book has been read, false otherwise
   */

  if (!new.target) {
    throw Error("Object constructor called without 'new' operator");
  }
  this.title = title;
  this.author = author;
  this.year = year;
  this.pages = pages;
  this.read = read;
}

function addBookToLibrary(title, author, pages, read) {
  /**
   * Create a new instance of Book and add it to myLibrary
   * A unique ID is assigned to each new book
   *
   * @param {string} title - the title of the book
   * @param {string} author - the author of the book
   * @param {number} year - year of publishing
   * @param {number} pages - total number of pages of the book
   * @param {boolean} read - true if the book has benn read, false otherwise
   */

  const newBook = new Book(title, author, pages, read);
  newBook.id = crypto.randomUUID();
  myLibrary.push(newBook);
}
