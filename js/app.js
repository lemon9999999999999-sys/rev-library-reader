// Initialize the app
let reader;

document.addEventListener('DOMContentLoaded', () => {
    reader = new BookReader();
    renderLibrary();
});

function renderLibrary() {
    const booksGrid = document.getElementById('booksGrid');
    booksGrid.innerHTML = '';

    BOOKS.forEach(book => {
        const bookCard = createBookCard(book);
        booksGrid.appendChild(bookCard);
    });
}

function createBookCard(book) {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `
        <div class="book-cover">${book.emoji}</div>
        <div class="book-info">
            <div class="book-title">${book.title}</div>
            <div class="book-author">${book.author}</div>
            <div class="book-pages">${book.pages.length} صفحة</div>
        </div>
    `;

    card.addEventListener('click', () => openBook(book.id));
    return card;
}

function openBook(bookId) {
    reader.loadBook(bookId);
    document.getElementById('library-view').classList.remove('active');
    document.getElementById('reader-view').classList.add('active');
}