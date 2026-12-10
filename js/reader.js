class BookReader {
    constructor() {
        this.currentBook = null;
        this.currentPageIndex = 0;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.isDragging = false;
        this.dragOffset = 0;
        this.setupEventListeners();
    }

    setupEventListeners() {
        const bookReader = document.getElementById('bookReader');
        const leftPage = document.getElementById('leftPage');
        const rightPage = document.getElementById('rightPage');

        // Touch events
        bookReader.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        bookReader.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        bookReader.addEventListener('touchend', (e) => this.handleTouchEnd(e));

        // Mouse events for desktop
        bookReader.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        bookReader.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        bookReader.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        bookReader.addEventListener('mouseleave', (e) => this.handleMouseUp(e));

        // Button events
        document.getElementById('prevBtn').addEventListener('click', () => this.previousPage());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextPage());
        document.getElementById('pageSlider').addEventListener('input', (e) => this.goToPage(parseInt(e.target.value)));
        document.getElementById('backBtn').addEventListener('click', () => this.closeReader());
    }

    handleTouchStart(e) {
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        this.isDragging = true;
    }

    handleTouchMove(e) {
        if (!this.isDragging) return;
        
        const currentX = e.touches[0].clientX;
        const currentY = e.touches[0].clientY;
        const deltaX = currentX - this.touchStartX;
        const deltaY = currentY - this.touchStartY;

        // Only process horizontal swipes
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            e.preventDefault();
            this.dragOffset = deltaX;
            this.updatePageTransform();
        }
    }

    handleTouchEnd(e) {
        this.isDragging = false;
        this.processDrag();
    }

    handleMouseDown(e) {
        this.touchStartX = e.clientX;
        this.touchStartY = e.clientY;
        this.isDragging = true;
    }

    handleMouseMove(e) {
        if (!this.isDragging) return;
        
        const currentX = e.clientX;
        const currentY = e.clientY;
        const deltaX = currentX - this.touchStartX;
        const deltaY = currentY - this.touchStartY;

        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            this.dragOffset = deltaX;
            this.updatePageTransform();
        }
    }

    handleMouseUp(e) {
        this.isDragging = false;
        this.processDrag();
    }

    updatePageTransform() {
        const rightPage = document.getElementById('rightPage');
        const percentage = (this.dragOffset / window.innerWidth) * 100;
        rightPage.style.transform = `perspective(1000px) rotateY(${-percentage * 0.5}deg)`;
    }

    processDrag() {
        const threshold = window.innerWidth * 0.2;

        if (this.dragOffset > threshold) {
            // Swiped right - go to previous page
            this.previousPage();
        } else if (this.dragOffset < -threshold) {
            // Swiped left - go to next page
            this.nextPage();
        }

        // Reset
        this.dragOffset = 0;
        this.resetPageTransform();
    }

    resetPageTransform() {
        const rightPage = document.getElementById('rightPage');
        rightPage.style.transform = 'perspective(1000px) rotateY(0deg)';
    }

    loadBook(bookId) {
        const book = getBook(bookId);
        if (!book) return;

        this.currentBook = book;
        this.currentPageIndex = 0;
        this.updateDisplay();
    }

    updateDisplay() {
        if (!this.currentBook) return;

        // Update title and page counter
        document.getElementById('bookTitle').textContent = this.currentBook.title;
        document.getElementById('totalPages').textContent = this.currentBook.pages.length;

        // Update pages
        this.updatePages();

        // Update slider
        const totalPages = this.currentBook.pages.length;
        document.getElementById('pageSlider').max = totalPages - 1;
        document.getElementById('pageSlider').value = this.currentPageIndex;

        // Update button states
        document.getElementById('prevBtn').disabled = this.currentPageIndex === 0;
        document.getElementById('nextBtn').disabled = this.currentPageIndex >= this.currentBook.pages.length - 1;

        // Update current page display
        document.getElementById('currentPage').textContent = this.currentPageIndex + 1;
    }

    updatePages() {
        const leftContent = document.getElementById('leftContent');
        const rightContent = document.getElementById('rightContent');
        const leftPageNum = document.querySelector('.left-page .page-number');
        const rightPageNum = document.querySelector('.right-page .page-number');

        // Left page (even page number)
        const leftPageIndex = this.currentPageIndex;
        if (leftPageIndex < this.currentBook.pages.length) {
            leftContent.textContent = this.currentBook.pages[leftPageIndex];
            leftPageNum.textContent = leftPageIndex + 1;
        } else {
            leftContent.textContent = '';
            leftPageNum.textContent = '';
        }

        // Right page (odd page number)
        const rightPageIndex = this.currentPageIndex + 1;
        if (rightPageIndex < this.currentBook.pages.length) {
            rightContent.textContent = this.currentBook.pages[rightPageIndex];
            rightPageNum.textContent = rightPageIndex + 1;
        } else {
            rightContent.textContent = '';
            rightPageNum.textContent = '';
        }
    }

    nextPage() {
        if (this.currentPageIndex + 2 < this.currentBook.pages.length) {
            this.currentPageIndex += 2;
            this.animatePageFlip();
            this.updateDisplay();
        }
    }

    previousPage() {
        if (this.currentPageIndex > 0) {
            this.currentPageIndex -= 2;
            this.animatePageFlip();
            this.updateDisplay();
        }
    }

    goToPage(pageIndex) {
        if (pageIndex >= 0 && pageIndex < this.currentBook.pages.length) {
            this.currentPageIndex = pageIndex;
            this.updateDisplay();
        }
    }

    animatePageFlip() {
        const rightPage = document.getElementById('rightPage');
        rightPage.classList.add('flipping');
        setTimeout(() => {
            rightPage.classList.remove('flipping');
        }, 600);
    }

    closeReader() {
        document.getElementById('reader-view').classList.remove('active');
        document.getElementById('library-view').classList.add('active');
        this.currentBook = null;
    }
}