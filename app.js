// ১০টি ডিফল্ট বইয়ের ডেটাবেস
const initialBooks = [
    { title: "Atomic Habits", author: "James Clear", color: "from-indigo-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true },
    { title: "The Psychology of Money", author: "Morgan Housel", color: "from-emerald-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true },
    { title: "Rich Dad Poor Dad", author: "Robert T. Kiyosaki", color: "from-amber-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true },
    { title: "Deep Work", author: "Cal Newport", color: "from-rose-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true },
    { title: "The Alchemist", author: "Paulo Coelho", color: "from-violet-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true },
    { title: "Can't Hurt Me", author: "David Goggins", color: "from-cyan-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true },
    { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", color: "from-sky-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true },
    { title: "Zero to One", author: "Peter Thiel", color: "from-teal-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true },
    { title: "The Subtle Art of Not Giving a F*ck", author: "Mark Manson", color: "from-orange-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true },
    { title: "Show Your Work!", author: "Austin Kleon", color: "from-fuchsia-950 to-slate-950", coverImg: "", timestamp: "System", isDefault: true }
];

// Admin System Configuration
let isAdminMode = false;
const ADMIN_PASSWORD = "admin123";

// IndexedDB Setup
const dbName = "BukuSystemDB";
let db;
const request = indexedDB.open(dbName, 2);

request.onupgradeneeded = function(e) {
    db = e.target.result;
    if (!db.objectStoreNames.contains("vault_books")) {
        db.createObjectStore("vault_books", { keyPath: "id", autoIncrement: true });
    }
};
request.onsuccess = function(e) { db = e.target.result; renderBooks(); };

// DOM Selectors
const booksContainer = document.getElementById('books-container');
const bookCount = document.getElementById('book-count');
const searchBox = document.getElementById('search-box');
const clearSearch = document.getElementById('clear-search');
const uploadModal = document.getElementById('upload-modal');
const openUploadBtn = document.getElementById('open-upload-btn');
const closeUploadBtn = document.getElementById('close-upload-btn');
const modalBgOverlay = document.getElementById('modal-bg-overlay');
const uploadForm = document.getElementById('upload-form');

const bookFileInput = document.getElementById('book-file');
const fileLabel = document.getElementById('file-label');
const uploadIcon = document.getElementById('upload-icon');

const bookCoverInput = document.getElementById('book-cover');
const coverLabel = document.getElementById('cover-label');
const coverIcon = document.getElementById('cover-icon');

const adminLoginForm = document.getElementById('admin-login-form');
const adminLogoutBtn = document.getElementById('admin-logout-btn');
const adminBadge = document.getElementById('admin-badge');
const adminPassInput = document.getElementById('admin-pass');

// Modal Toggles
openUploadBtn.addEventListener('click', () => uploadModal.classList.remove('hidden'));
closeUploadBtn.addEventListener('click', () => uploadModal.classList.add('hidden'));
modalBgOverlay.addEventListener('click', () => uploadModal.classList.add('hidden'));

// Admin Authentication Handler
adminLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (adminPassInput.value === ADMIN_PASSWORD) {
        isAdminMode = true;
        adminBadge.className = "inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20";
        adminBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Admin Root Active`;
        adminLoginForm.classList.add('hidden');
        adminLogoutBtn.classList.remove('hidden');
        adminPassInput.value = '';
        renderBooks(); // Rerender to show delete buttons
    } else {
        alert("Incorrect Admin Signature Token!");
    }
});

adminLogoutBtn.addEventListener('click', () => {
    isAdminMode = false;
    adminBadge.className = "inline-flex items-center gap-1.5 text-xs text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20";
    adminBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span> Guest Mode`;
    adminLoginForm.classList.remove('hidden');
    adminLogoutBtn.classList.add('hidden');
    renderBooks(); // Hide delete buttons
});

// Input Display Listeners
bookFileInput.addEventListener('change', (e) => {
    if(e.target.files[0]) {
        fileLabel.textContent = e.target.files[0].name;
        fileLabel.className = "text-xs text-indigo-400 font-medium truncate";
        uploadIcon.className = "fa-solid fa-file-pdf text-xl text-indigo-400 mb-1 block";
    }
});

bookCoverInput.addEventListener('change', (e) => {
    if(e.target.files[0]) {
        coverLabel.textContent = e.target.files[0].name;
        coverLabel.className = "text-xs text-emerald-400 font-medium truncate";
        coverIcon.className = "fa-regular fa-image text-xl text-emerald-400 mb-1 block";
    }
});

// Create and Save Book Data Flow
uploadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('book-title').value;
    const author = document.getElementById('book-author').value;
    const pdfFile = bookFileInput.files[0];
    const coverFile = bookCoverInput.files[0];

    if (!pdfFile) return;

    const processAndSave = (coverBase64 = "") => {
        const newBook = {
            title, author, coverImg: coverBase64,
            color: "from-slate-900 to-slate-950",
            fileName: pdfFile.name, fileBlob: pdfFile,
            timestamp: new Date().toLocaleDateString(), isDefault: false
        };

        const transaction = db.transaction(["vault_books"], "readwrite");
        transaction.objectStore("vault_books").add(newBook).onsuccess = function() {
            uploadForm.reset();
            fileLabel.textContent = "Select document PDF";
            fileLabel.className = "text-xs text-slate-400";
            uploadIcon.className = "fa-solid fa-file-pdf text-xl text-slate-600 mb-1 block";
            
            coverLabel.textContent = "Select custom cover artwork";
            coverLabel.className = "text-xs text-slate-500";
            coverIcon.className = "fa-regular fa-image text-xl text-slate-600 mb-1 block";

            uploadModal.classList.add('hidden');
            renderBooks();
        };
    };

    if (coverFile) {
        const reader = new FileReader();
        reader.readAsDataURL(coverFile);
        reader.onload = () => processAndSave(reader.result);
    } else {
        processAndSave("");
    }
});

// Upgraded Engine Architecture Search & Filter Rendering
function renderBooks() {
    const rawSearch = searchBox.value.toLowerCase().trim();
    booksContainer.innerHTML = '';
    
    if (rawSearch !== "") clearSearch.classList.remove('hidden');
    else clearSearch.classList.add('hidden');

    db.transaction(["vault_books"], "readonly").objectStore("vault_books").getAll().onsuccess = function(e) {
        let allBooks = [...initialBooks, ...e.target.result];

        // Advanced Search Algorithm (Checks subsets and splits strings for accuracy)
        if (rawSearch !== "") {
            allBooks = allBooks.filter(book => {
                const titleMatch = book.title.toLowerCase().includes(rawSearch);
                const authorMatch = book.author.toLowerCase().includes(rawSearch);
                const queryWords = rawSearch.split(" ");
                const advancedMatch = queryWords.every(word => 
                    book.title.toLowerCase().includes(word) || book.author.toLowerCase().includes(word)
                );
                return titleMatch || authorMatch || advancedMatch;
            });
        }

        bookCount.textContent = `${allBooks.length} Item${allBooks.length === 1 ? '' : 's'}`;

        allBooks.forEach(book => {
            const card = document.createElement('div');
            card.className = "glass-card p-4 rounded-2xl flex flex-col justify-between group hover:border-indigo-500/30 transition-all duration-300 relative overflow-hidden";
            
            // Render system design or client uploaded cover art
            const coverRender = book.coverImg 
                ? `<img src="${book.coverImg}" class="w-full h-full object-cover rounded-xl transition-transform duration-500 group-hover:scale-105" alt="Cover">`
                : `<div class="w-full h-full bg-gradient-to-br ${book.color} rounded-xl p-4 flex flex-col justify-between border border-slate-900">
                    <span class="text-[8px] self-start bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase font-bold tracking-widest">PDF</span>
                    <h4 class="font-heading text-sm text-slate-200 line-clamp-3 leading-tight mt-auto">${book.title}</h4>
                   </div>`;

            card.innerHTML = `
                <div>
                    <div class="h-44 w-full bg-slate-950 rounded-xl mb-3.5 relative overflow-hidden border border-slate-900">
                        ${coverRender}
                        <div class="absolute top-2 right-2 text-[9px] bg-slate-950/60 backdrop-blur-md text-slate-400 px-2 py-0.5 rounded border border-slate-800">${book.timestamp}</div>
                    </div>
                    <h3 class="font-heading text-sm text-white group-hover:text-indigo-400 transition-colors line-clamp-1 mb-0.5 px-0.5">${book.title}</h3>
                    <p class="text-[11px] text-slate-500 mb-4 px-0.5">by ${book.author}</p>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="${book.isDefault ? `triggerDefaultDownload('${book.title}')` : `downloadUploadedBook(${book.id})`}" class="flex-1 bg-slate-900/80 hover:bg-indigo-600 text-slate-300 hover:text-white text-xs font-medium py-2.5 rounded-xl border border-slate-800 hover:border-indigo-500 cursor-pointer flex items-center justify-center gap-2">
                        <i class="fa-solid fa-arrow-down-long"></i> Download
                    </button>
                    ${(isAdminMode) ? `
                    <button onclick="${book.isDefault ? `deleteDefaultBook('${book.title}')` : `deleteBook(${book.id})`}" class="bg-rose-950/30 hover:bg-rose-600 border border-rose-900/40 hover:border-rose-500 text-rose-400 hover:text-white p-2.5 rounded-xl cursor-pointer transition-all" title="Admin Remove">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                    ` : ''}
                </div>
            `;
            booksContainer.appendChild(card);
        });
    };
}

// Live Search Listeners
searchBox.addEventListener('input', renderBooks);
clearSearch.addEventListener('click', () => { searchBox.value = ''; renderBooks(); });

// File Output Logic Engines
function triggerDefaultDownload(title) {
    const docContent = `%PDF-1.4 \n1 0 obj\n<< /Title (${title}) >>\nendobj\nxref\n0 1\ntrailer\n<< /Root 1 0 R >>\n%%EOF`;
    const blob = new Blob([docContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}_Premium.pdf`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    a.remove();
}

function downloadUploadedBook(id) {
    db.transaction(["vault_books"], "readonly").objectStore("vault_books").get(id).onsuccess = function(e) {
        const book = e.target.result;
        const url = URL.createObjectURL(book.fileBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = book.fileName;
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(url);
        a.remove();
    };
}

// Admin Delete Processes
function deleteBook(id) {
    db.transaction(["vault_books"], "readwrite").objectStore("vault_books").delete(id).onsuccess = function() {
        renderBooks();
    };
}

function deleteDefaultBook(title) {
    const idx = initialBooks.findIndex(b => b.title === title);
    if(idx > -1) {
        initialBooks.splice(idx, 1);
        renderBooks();
    }
}