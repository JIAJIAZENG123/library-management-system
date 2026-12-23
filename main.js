function initializeLocalStorage() {
    if (!localStorage.getItem('initialized')) {
        const initialBooks = [
            { 
                id: 1, 
                title: '三体', 
                author: '刘慈欣', 
                isbn: '9787536692930', 
                category: '科幻', 
                stock: 5, 
                description: '地球文明向宇宙发出信息，被三体世界捕获，三体人决定入侵地球。',
                image_url: 'https://img1.doubanio.com/view/subject/s/public/s2768378.jpg'
            },
            { 
                id: 2, 
                title: '活着', 
                author: '余华', 
                isbn: '9787506365437', 
                category: '文学', 
                stock: 3, 
                description: '讲述了农村人福贵悲惨的人生，展示了中国人在困境中的坚强。',
                image_url: 'https://img2.doubanio.com/view/subject/s/public/s29053580.jpg'
            },
            { 
                id: 3, 
                title: '解忧杂货店', 
                author: '东野圭吾', 
                isbn: '9787544267618', 
                category: '小说', 
                stock: 4, 
                description: '在一家僻静的杂货店，写下烦恼投进去，第二天就会得到回答。',
                image_url: 'https://img2.doubanio.com/view/subject/s/public/s27264181.jpg'
            },
            { 
                id: 4, 
                title: '围城', 
                author: '钱钟书', 
                isbn: '9787020090006', 
                category: '文学', 
                stock: 2, 
                description: '讽刺小说，描写了抗战初期知识分子的群像。',
                image_url: 'https://ts3.tc.mm.bing.net/th/id/OIP-C.j3uEDeLxdycQf8hoUdmC-gHaLn?rs=1&pid=ImgDetMain&o=7&rm=3'
            },
            { 
                id: 5, 
                title: 'Vue.js前端开发实战', 
                author: '张益辉、曹艳琴', 
                isbn: '9787121302954', 
                category: '教育', 
                stock: 8, 
                description: '该书以Vue.js框架为核心，面向初学者系统讲解现代前端开发技术。',
                image_url: 'https://www.tup.tsinghua.edu.cn/upload/bigbookimg3/102409-01.jpg'
            }
        ];
        
        const initialUsers = [
            { 
                id: 1, 
                username: 'admin', 
                password: 'admin123', 
                email: 'admin@library.com', 
                isAdmin: true 
            },
            { 
                id: 2, 
                username: '张三', 
                password: '123456', 
                email: 'zhangsan@example.com', 
                isAdmin: false 
            }
        ];
        
        const initialBorrowRecords = [
            { 
                id: 1, 
                userId: 2, 
                username: '张三', 
                bookId: 3, 
                bookTitle: '解忧杂货店', 
                borrowDate: new Date('2025-06-10').toISOString(), 
                returnDate: new Date('2025-07-10').toISOString(), 
                returned: false 
            }
        ];
        
      
        localStorage.setItem('books', JSON.stringify(initialBooks));
        localStorage.setItem('users', JSON.stringify(initialUsers));
        localStorage.setItem('borrowRecords', JSON.stringify(initialBorrowRecords));
        localStorage.setItem('initialized', 'true');
        localStorage.setItem('nextBookId', '6');
        localStorage.setItem('nextUserId', '3');
        localStorage.setItem('nextBorrowId', '2');
    }
}

initializeLocalStorage();

const dataService = {
    getBooks() {
        return JSON.parse(localStorage.getItem('books') || '[]');
    },
    
    getBookById(id) {
        const books = this.getBooks();
        return books.find(book => book.id === parseInt(id));
    },

    getBooksByCategory(category) {
        const books = this.getBooks();
        return category ? books.filter(book => book.category === category) : books;
    },

    addBook(book) {
        const books = this.getBooks();
        const nextId = parseInt(localStorage.getItem('nextBookId') || '1');
        
        book.id = nextId;
        books.push(book);
        
        localStorage.setItem('books', JSON.stringify(books));
        localStorage.setItem('nextBookId', (nextId + 1).toString());
        
        return book;
    },
    
    updateBook(book) {
        const books = this.getBooks();
        const index = books.findIndex(b => b.id === book.id);
        
        if (index !== -1) {
            books[index] = book;
            localStorage.setItem('books', JSON.stringify(books));
            return book;
        }
        
        return null;
    },

    deleteBook(id) {
        const books = this.getBooks();
        const newBooks = books.filter(book => book.id !== parseInt(id));
        
        localStorage.setItem('books', JSON.stringify(newBooks));
        
        return newBooks.length < books.length;
    },

    getUsers() {
        return JSON.parse(localStorage.getItem('users') || '[]');
    },

    getUserById(id) {
        const users = this.getUsers();
        return users.find(user => user.id === parseInt(id));
    },

    validateUser(username, password) {
        const users = this.getUsers();
        return users.find(user => user.username === username && user.password === password);
    },

    addUser(user) {
        const users = this.getUsers();
        const nextId = parseInt(localStorage.getItem('nextUserId') || '1');

        if (users.some(u => u.username === user.username)) {
            return { error: '用户名已存在' };
        }

        if (users.some(u => u.email === user.email)) {
            return { error: '邮箱已存在' };
        }
        
        user.id = nextId;
        user.isAdmin = user.isAdmin || false;
        users.push(user);
        
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('nextUserId', (nextId + 1).toString());
        
        return user;
    },

    updateUser(user) {
        const users = this.getUsers();
        const index = users.findIndex(item => item.id === user.id);

        if (index === -1) return null;

        users[index] = { ...users[index], ...user };
        localStorage.setItem('users', JSON.stringify(users));
        return users[index];
    },

    updateAccount(account) {
        const users = this.getUsers();
        const index = users.findIndex(user => user.id === account.id);
        if (index === -1) return { error: '账号不存在' };
        if (users[index].isAdmin) return { error: '管理员账号不能在此修改' };

        const username = account.username.trim();
        const email = account.email.trim();
        if (users.some(user => user.id !== account.id && user.username.toLowerCase() === username.toLowerCase())) {
            return { error: '用户名已存在' };
        }
        if (users.some(user => user.id !== account.id && user.email.toLowerCase() === email.toLowerCase())) {
            return { error: '邮箱已存在' };
        }

        const updated = { ...users[index], username, email };
        if (account.password) updated.password = account.password;
        users[index] = updated;
        localStorage.setItem('users', JSON.stringify(users));

        const records = this.getBorrowRecords().map(record =>
            record.userId === account.id ? { ...record, username } : record
        );
        localStorage.setItem('borrowRecords', JSON.stringify(records));
        const messages = this.getMessages().map(message =>
            message.userId === account.id ? { ...message, name: username } : message
        );
        localStorage.setItem('messages', JSON.stringify(messages));
        return updated;
    },

    deleteUser(id) {
        const user = this.getUserById(id);
        if (!user) return { error: '账号不存在' };
        if (user.isAdmin) return { error: '管理员账号不能删除' };
        if (this.getBorrowRecords().some(record => record.userId === user.id && !record.returned)) {
            return { error: '该读者仍有未归还图书，暂时不能删除' };
        }

        const users = this.getUsers().filter(item => item.id !== user.id);
        localStorage.setItem('users', JSON.stringify(users));
        return { success: true };
    },

    getBorrowRecords() {
        return JSON.parse(localStorage.getItem('borrowRecords') || '[]');
    },

    getBorrowRecordsByUser(userId) {
        const records = this.getBorrowRecords();
        return records.filter(record => record.userId === parseInt(userId));
    },
 
    searchBorrowRecords(query) {
        const records = this.getBorrowRecords();
        query = query.toLowerCase();
        
        return records.filter(record => 
            record.bookTitle.toLowerCase().includes(query) || 
            record.username.toLowerCase().includes(query)
        );
    },
    
    borrowBook(userId, bookId) {
        const user = this.getUserById(userId);
        const book = this.getBookById(bookId);
        
        if (!user || !book) {
            return { error: '用户或图书不存在' };
        }
        
        if (book.stock <= 0) {
            return { error: '图书库存不足' };
        }
     
        book.stock -= 1;
        this.updateBook(book);
     
        const records = this.getBorrowRecords();
        const nextId = parseInt(localStorage.getItem('nextBorrowId') || '1');
        
        const borrowDate = new Date();
        const returnDate = new Date();
        returnDate.setDate(returnDate.getDate() + 30); 
        const record = {
            id: nextId,
            userId: user.id,
            username: user.username,
            bookId: book.id,
            bookTitle: book.title,
            borrowDate: borrowDate.toISOString(),
            returnDate: returnDate.toISOString(),
            returned: false
        };
        
        records.push(record);
        
        localStorage.setItem('borrowRecords', JSON.stringify(records));
        localStorage.setItem('nextBorrowId', (nextId + 1).toString());
        
        return record;
    },
    
    // 归还图书
    returnBook(recordId) {
        const records = this.getBorrowRecords();
        const index = records.findIndex(r => r.id === parseInt(recordId));
        
        if (index === -1) {
            return { error: '借阅记录不存在' };
        }
        
        if (records[index].returned) {
            return { error: '图书已经归还' };
        }
        
        // 更新借阅记录
        records[index].returned = true;
        localStorage.setItem('borrowRecords', JSON.stringify(records));
        
        // 更新图书库存
        const book = this.getBookById(records[index].bookId);
        if (book) {
            book.stock += 1;
            this.updateBook(book);
        }
        
        return records[index];
    },
    
    getMessages() {
        return JSON.parse(localStorage.getItem('messages') || '[]');
    },

    addMessage(message) {
        const messages = this.getMessages();
        const nextId = parseInt(localStorage.getItem('nextMessageId') || '1');
        const record = {
            id: nextId,
            name: message.name,
            bookTitle: message.bookTitle,
            content: message.content,
            userId: message.userId || null,
            authorRole: message.authorRole || 'guest',
            createdAt: new Date().toISOString()
        };

        messages.unshift(record);
        localStorage.setItem('messages', JSON.stringify(messages));
        localStorage.setItem('nextMessageId', (nextId + 1).toString());
        return record;
    },

    replyToMessage(id, content) {
        const messages = this.getMessages();
        const index = messages.findIndex(message => message.id === id);
        if (index === -1) return null;

        messages[index].reply = {
            content,
            repliedAt: new Date().toISOString()
        };
        localStorage.setItem('messages', JSON.stringify(messages));
        return messages[index];
    },

    // 获取所有图书分类
    getCategories() {
        const books = this.getBooks();
        const categories = new Set();
        
        books.forEach(book => categories.add(book.category));
        
        return Array.from(categories);
    }
};


// ... 之前的 dataService 代码保持不变 ...

// 定义 Vue 组件
const Home = {
    props: ['currentUser'],
    template: `
        <section class="home-page">
            <div class="page-intro">
                <div>
                    <p class="eyebrow">BOOK COLLECTION</p>
                    <h1>馆藏图书</h1>
                    <p class="page-description">按分类浏览，或搜索书名、作者，找到想读的书。</p>
                </div>
                <div class="collection-total">
                    <strong>{{ books.length }}</strong>
                    种馆藏图书
                </div>
            </div>

            <div class="home-layout">
                <aside class="category-sidebar">
                    <div class="sidebar-heading">
                        <h2>图书分类</h2>
                        <span>按类别查找</span>
                    </div>
                    <ul class="category-list">
                        <li>
                            <button type="button" class="category-button" @click="selectCategory('')" :class="{ active: selectedCategory === '' }">
                                <span>全部图书</span><span class="category-count">{{ books.length }}</span>
                            </button>
                        </li>
                        <li>
                            <button type="button" class="category-button" @click="selectCategory('小说')" :class="{ active: selectedCategory === '小说' }">
                                <span>小说</span><span class="category-count">{{ categoryCount('小说') }}</span>
                            </button>
                        </li>
                        <li>
                            <button type="button" class="category-button" @click="selectCategory('文学')" :class="{ active: selectedCategory === '文学' }">
                                <span>文学</span><span class="category-count">{{ categoryCount('文学') }}</span>
                            </button>
                        </li>
                        <li>
                            <button type="button" class="category-button" @click="selectCategory('历史')" :class="{ active: selectedCategory === '历史' }">
                                <span>历史</span><span class="category-count">{{ categoryCount('历史') }}</span>
                            </button>
                        </li>
                        <li>
                            <button type="button" class="category-button" @click="selectCategory('烹饪美食')" :class="{ active: selectedCategory === '烹饪美食' }">
                                <span>烹饪美食</span><span class="category-count">{{ categoryCount('烹饪美食') }}</span>
                            </button>
                        </li>
                        <li>
                            <button type="button" class="category-button" @click="selectCategory('自然科学')" :class="{ active: selectedCategory === '自然科学' }">
                                <span>自然科学</span><span class="category-count">{{ categoryCount('自然科学') }}</span>
                            </button>
                        </li>
                        <li v-for="category in filteredCategories" :key="category">
                            <button type="button" class="category-button" @click="selectCategory(category)" :class="{ active: selectedCategory === category }">
                                <span>{{ category }}</span><span class="category-count">{{ categoryCount(category) }}</span>
                            </button>
                        </li>
                    </ul>
                    <div class="sidebar-note">
                        <strong>借阅说明</strong>
                        <p>每本图书借期为 30 天，请在应还日期前归还。</p>
                    </div>
                </aside>

                <div class="main-content-area">
                    <div class="collection-toolbar">
                        <div class="search-box">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
                                <circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4"></path>
                            </svg>
                            <input type="search" v-model="searchQuery" placeholder="搜索书名、作者或分类" aria-label="搜索馆藏图书" @input="filterBooks">
                        </div>
                        <span class="result-count">找到 {{ filteredBooks.length }} 本</span>
                    </div>

                    <div class="books-container" v-if="filteredBooks.length">
                        <article v-for="book in filteredBooks" :key="book.id" class="book-card">
                            <router-link :to="'/book/' + book.id" class="book-image" :aria-label="'查看《' + book.title + '》详情'">
                                <img v-if="book.image_url && !brokenCoverIds.includes(book.id)" :src="book.image_url" :alt="book.title + '封面'" loading="lazy" @error="brokenCoverIds.push(book.id)">
                                <span v-else class="cover-placeholder"><span>{{ book.title }}</span><small>{{ book.author }}</small></span>
                            </router-link>
                            <div class="book-info">
                                <div class="book-heading">
                                    <span class="category-tag">{{ book.category }}</span>
                                    <span class="stock" :class="{ 'out-of-stock': book.stock <= 0 }">
                                        {{ book.stock > 0 ? '可借 ' + book.stock + ' 本' : '暂无库存' }}
                                    </span>
                                </div>
                                <h3><router-link :to="'/book/' + book.id">{{ book.title }}</router-link></h3>
                                <p class="book-author">{{ book.author }} 著</p>
                                <p class="book-description">{{ book.description || '暂无图书简介。' }}</p>
                                <div class="book-card-footer">
                                    <span class="book-isbn">ISBN {{ book.isbn }}</span>
                                    <router-link :to="'/book/' + book.id" class="view-details">查看详情 <span aria-hidden="true">→</span></router-link>
                                </div>
                            </div>
                        </article>
                    </div>

                    <div class="empty-state" v-else>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4M8.5 11h5"></path>
                        </svg>
                        <h3>没有找到匹配的图书</h3>
                        <p>换个关键词，或查看其他分类。</p>
                        <button type="button" class="button-secondary" @click="resetFilters">查看全部图书</button>
                    </div>
                </div>
            </div>
        </section>
    `,
    data() {
        return {
            books: [],
            categories: [],
            selectedCategory: '',
            searchQuery: '',
            filteredBooks: [],
            brokenCoverIds: []
        };
    },
    computed: {
        filteredCategories() {
            const hardcodedCategories = ['小说', '文学', '历史', '烹饪美食', '自然科学'];
            return this.categories.filter(cat => !hardcodedCategories.includes(cat));
        }
    },
    created() {
        this.loadBooks();
    },
    methods: {
        loadBooks() {
            this.books = dataService.getBooks();
            this.categories = dataService.getCategories();
            this.filterBooks();
        },
        selectCategory(category) {
            this.selectedCategory = category;
            this.filterBooks();
        },
        categoryCount(category) {
            return this.books.filter(book => book.category === category).length;
        },
        resetFilters() {
            this.selectedCategory = '';
            this.searchQuery = '';
            this.filterBooks();
        },
        filterBooks() {
            let result = this.books;

            if (this.selectedCategory) {
                result = result.filter(book => book.category === this.selectedCategory);
            }

            if (this.searchQuery) {
                const query = this.searchQuery.toLowerCase();
                result = result.filter(book =>
                    book.title.toLowerCase().includes(query) ||
                    book.author.toLowerCase().includes(query) ||
                    book.category.toLowerCase().includes(query)
                );
            }

            this.filteredBooks = result;
        }
    }
};

const BookDetail = {
    props: ['currentUser'],
    template: `
        <div class="main-content book-detail-page">
            <template v-if="book">
                <router-link to="/" class="back-link"><span aria-hidden="true">←</span> 返回馆藏图书</router-link>
                <div class="detail-layout">
                    <div class="detail-cover">
                        <img v-if="book.image_url && !coverError" :src="book.image_url" :alt="book.title + '封面'" @error="coverError = true">
                        <span v-else class="cover-placeholder"><span>{{ book.title }}</span><small>{{ book.author }}</small></span>
                    </div>
                    <div class="detail-info">
                        <span class="category-tag">{{ book.category }}</span>
                        <h1>{{ book.title }}</h1>
                        <p class="detail-author">{{ book.author }} 著</p>
                        <p class="detail-description">{{ book.description || '暂无图书简介。' }}</p>
                        <dl class="book-detail-meta">
                            <div><dt>ISBN</dt><dd>{{ book.isbn }}</dd></div>
                            <div><dt>图书编号</dt><dd>{{ String(book.id).padStart(4, '0') }}</dd></div>
                            <div><dt>馆藏分类</dt><dd>{{ book.category }}</dd></div>
                            <div><dt>剩余库存</dt><dd>{{ book.stock }} 本</dd></div>
                        </dl>
                        <div class="availability-panel">
                            <span class="availability-dot" :class="{ empty: book.stock <= 0 }"></span>
                            <div>
                                <strong>{{ book.stock > 0 ? '当前可以借阅' : '暂时无可借副本' }}</strong>
                                <p>馆藏剩余 {{ book.stock }} 本 · 借期 30 天</p>
                            </div>
                        </div>
                        <div v-if="currentUser" class="book-actions">
                            <button v-if="!isBorrowed" @click="borrowBook" :disabled="book.stock <= 0">
                                {{ book.stock <= 0 ? '暂无可借' : '确认借阅' }}
                            </button>
                            <button v-else class="button-secondary" @click="returnBook">归还图书</button>
                            <router-link to="/borrow-records" class="text-link">查看我的借阅记录</router-link>
                        </div>
                        <div v-else class="message-box">
                            <p>登录后即可借阅图书</p>
                            <router-link to="/login" class="text-link">前往登录</router-link>
                        </div>
                    </div>
                </div>
            </template>
            <div v-else class="message-box">
                <p>没有找到这本图书，它可能已被移除。</p>
                <router-link to="/" class="text-link">返回馆藏图书</router-link>
            </div>
        </div>
    `,
    data() {
        return {
            book: null,
            borrowRecord: null,
            coverError: false
        };
    },
    computed: {
        isBorrowed() {
            if (!this.currentUser) return false;
            const records = dataService.getBorrowRecordsByUser(this.currentUser.id);
            return records.some(record => 
                record.bookId === this.book.id && !record.returned
            );
        }
    },
    created() {
        this.loadBook();
    },
    methods: {
        loadBook() {
            const bookId = this.$route.params.id;
            this.coverError = false;
            this.book = dataService.getBookById(bookId);
            if (this.currentUser && this.book) {
                const records = dataService.getBorrowRecordsByUser(this.currentUser.id);
                this.borrowRecord = records.find(record => 
                    record.bookId === this.book.id && !record.returned
                );
            }
        },
        borrowBook() {
            if (!this.currentUser) return;
            const result = dataService.borrowBook(this.currentUser.id, this.book.id);
            if (result.error) {
                alert(result.error);
            } else {
                alert('借阅成功');
                this.loadBook();
            }
        },
        returnBook() {
            if (!this.borrowRecord) return;
            const result = dataService.returnBook(this.borrowRecord.id);
            if (result.error) {
                alert(result.error);
            } else {
                alert('归还成功');
                this.loadBook();
            }
        }
    },
    watch: {
        '$route'(to, from) {
            if (to.params.id !== from.params.id) {
                this.loadBook();
            }
        }
    }
};

const BorrowRecords = {
    props: ['currentUser'],
    template: `
        <section class="main-content records-page">
            <div class="page-header">
                <div>
                    <p class="eyebrow">BORROWING HISTORY</p>
                    <h1>借阅记录</h1>
                    <p>{{ currentUser && currentUser.isAdmin ? '查看全部读者的图书借阅情况。' : '查看借出日期、应还日期和归还状态。' }}</p>
                </div>
            </div>
            <div class="table-toolbar">
                <div class="search-box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
                        <circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4"></path>
                    </svg>
                    <input type="search" v-model="searchQuery" placeholder="搜索书名或借阅人" aria-label="搜索借阅记录">
                </div>
                <select class="record-filter" v-model="statusFilter" aria-label="按状态筛选">
                    <option value="">全部状态</option><option value="borrowing">借阅中</option><option value="returned">已归还</option>
                </select>
                <input class="record-filter record-date-filter" type="date" v-model="dateFilter" aria-label="按借出日期筛选">
                <button v-if="hasFilters" type="button" class="filter-clear" @click="clearFilters">清除筛选</button>
                <span class="result-count">共 {{ filteredRecords.length }} 条记录</span>
            </div>
            <div class="table-scroll" v-if="filteredRecords.length">
                <table class="records-table">
                    <thead>
                        <tr>
                            <th>书名</th>
                            <th>借阅人</th>
                            <th>借出日期</th>
                            <th>应还日期</th>
                            <th>状态</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="record in filteredRecords" :key="record.id" :class="{overdue: isOverdue(record) && !record.returned}">
                            <td class="book-title-cell">{{ record.bookTitle }}</td>
                            <td>{{ record.username }}</td>
                            <td class="date-cell">{{ formatDate(record.borrowDate) }}</td>
                            <td class="date-cell">{{ formatDate(record.returnDate) }}</td>
                            <td>
                                <span class="status-badge" :class="record.returned ? 'status-returned' : (isOverdue(record) ? 'status-overdue' : 'status-borrowing')">
                                    {{ record.returned ? '已归还' : (isOverdue(record) ? '已逾期' : '借阅中') }}
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="empty-state" v-else>
                <h3>{{ hasFilters ? '没有匹配的借阅记录' : '还没有借阅记录' }}</h3>
                        <p>{{ hasFilters ? '请调整筛选条件后重试。' : '借阅图书后，记录会显示在这里。' }}</p>
                        <router-link v-if="!hasFilters && !(currentUser && currentUser.isAdmin)" to="/" class="text-link">去馆藏图书看看</router-link>
            </div>
        </section>
    `,
    data() {
        return {
            records: [],
            searchQuery: '',
            statusFilter: '',
            dateFilter: ''
        };
    },
    computed: {
        hasFilters() {
            return !!(this.searchQuery || this.statusFilter || this.dateFilter);
        },
        filteredRecords() {
            const query = this.searchQuery.trim().toLowerCase();
            return this.records.filter(record => {
                const matchesQuery = !query || record.bookTitle.toLowerCase().includes(query) || record.username.toLowerCase().includes(query);
                const matchesStatus = !this.statusFilter || (this.statusFilter === 'returned' ? record.returned : !record.returned);
                const matchesDate = !this.dateFilter || this.dateKey(new Date(record.borrowDate)) === this.dateFilter;
                return matchesQuery && matchesStatus && matchesDate;
            });
        }
    },
    created() {
        this.applyRouteFilters();
        this.loadRecords();
    },
    watch: {
        '$route'() {
            this.applyRouteFilters();
        }
    },
    methods: {
        applyRouteFilters() {
            this.statusFilter = this.$route.query.status || '';
            this.dateFilter = this.$route.query.date || '';
        },
        clearFilters() {
            this.searchQuery = '';
            this.statusFilter = '';
            this.dateFilter = '';
            if (Object.keys(this.$route.query).length) this.$router.replace({ query: {} });
        },
        dateKey(date) {
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return date.getFullYear() + '-' + month + '-' + day;
        },
        loadRecords() {
            if (this.currentUser && this.currentUser.isAdmin) {
                this.records = dataService.getBorrowRecords();
            } else if (this.currentUser) {
                this.records = dataService.getBorrowRecordsByUser(this.currentUser.id);
            } else {
                this.records = [];
            }
        },
        formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString();
        },
        isOverdue(record) {
            if (record.returned) return false;
            const today = new Date();
            const returnDate = new Date(record.returnDate);
            return today > returnDate;
        }
    }
};

const Admin = {
    props: ['currentUser'],
    template: `
        <section class="main-content admin-page">
            <div class="admin-header">
                <div>
                    <p class="eyebrow">COLLECTION MANAGEMENT</p>
                    <h1>图书管理</h1>
                    <p>维护馆藏信息、图书分类和可借库存。</p>
                </div>
                <button v-if="currentUser && currentUser.isAdmin" type="button" class="admin-button" @click="openAddModal">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14"></path>
                    </svg>
                    添加图书
                </button>
            </div>

            <div v-if="currentUser && currentUser.isAdmin">
                <div class="table-toolbar">
                    <div class="search-box admin-search">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4"></path>
                        </svg>
                        <input type="search" v-model="searchQuery" placeholder="搜索书名、作者、ISBN 或分类" aria-label="搜索管理图书" @input="filterBooks">
                    </div>
                    <select class="record-filter" v-model="categoryFilter" @change="filterBooks" aria-label="按分类筛选图书">
                        <option value="">全部图书分类</option>
                        <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
                    </select>
                    <span class="result-count">共 {{ filteredBooks.length }} 种图书</span>
                </div>

                <div class="admin-table-container" v-if="filteredBooks.length">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>书名</th>
                                <th>作者</th>
                                <th>ISBN</th>
                                <th>分类</th>
                                <th>库存</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="book in filteredBooks" :key="book.id">
                                <td class="book-title-cell">{{ book.title }}</td>
                                <td>{{ book.author }}</td>
                                <td class="date-cell">{{ book.isbn }}</td>
                                <td><span class="category-tag">{{ book.category }}</span></td>
                                <td><span class="stock-number">{{ book.stock }}</span> 本</td>
                                <td class="admin-actions-cell">
                                    <button type="button" class="action-button edit-button" @click="editBook(book)">编辑</button>
                                    <button type="button" class="action-button delete-button" @click="deleteBook(book.id)">删除</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="empty-state" v-else>
                    <h3>没有找到匹配的图书</h3>
                    <p>请尝试其他关键词。</p>
                </div>

                <!-- 添加图书模态框 -->
                <div class="modal-overlay" v-if="showAddModal" @click.self="closeAddModal">
                    <div class="modal-container">
                        <div class="modal-header">
                            <h3>添加新图书</h3>
                            <button class="modal-close" @click="closeAddModal">&times;</button>
                        </div>
                        <div class="modal-body">
                            <form @submit.prevent="addBook" class="book-form">
                                <div class="form-group">
                                    <label>书名</label>
                                    <input type="text" v-model="newBook.title" placeholder="输入图书标题" required>
                                </div>
                                <div class="form-row">
                                    <div class="form-group">
                                        <label>作者</label>
                                        <input type="text" v-model="newBook.author" placeholder="输入作者姓名" required>
                                    </div>
                                    <div class="form-group">
                                        <label>ISBN</label>
                                        <input type="text" v-model="newBook.isbn" placeholder="输入ISBN编码" required>
                                    </div>
                                </div>
                                <div class="form-row">
                                    <div class="form-group">
                                        <label>分类</label>
                                        <select v-model="newBook.category" required>
                                            <option value="" disabled>选择分类</option>
                                            <option>小说</option>
                                            <option>文学</option>
                                            <option>历史</option>
                                            <option>烹饪美食</option>
                                            <option>自然科学</option>
                                            <option>教育</option>
                                            <option>科幻</option>
                                            <option>其他</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <label>库存</label>
                                        <input type="number" v-model="newBook.stock" min="0" required>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>图书封面链接（可选）</label>
                                    <input type="url" v-model="newBook.image_url" placeholder="输入有效的图片URL">
                                </div>
                                <div class="form-group">
                                    <label>描述</label>
                                    <textarea v-model="newBook.description" placeholder="输入图书描述" rows="4"></textarea>
                                </div>
                                <div class="modal-actions">
                                    <button type="button" class="cancel-button" @click="closeAddModal">取消</button>
                                    <button type="submit" class="submit-button">添加图书</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                <!-- 编辑图书模态框 -->
                <div class="modal-overlay" v-if="showEditModal" @click.self="cancelEdit">
                    <div class="modal-container">
                        <div class="modal-header">
                            <h3>编辑图书</h3>
                            <button class="modal-close" @click="cancelEdit">&times;</button>
                        </div>
                        <div class="modal-body">
                            <form @submit.prevent="updateBook" class="book-form" v-if="editingBook">
                                <div class="form-group">
                                    <label>书名</label>
                                    <input type="text" v-model="editingBook.title" placeholder="输入图书标题" required>
                                </div>
                                <div class="form-row">
                                    <div class="form-group">
                                        <label>作者</label>
                                        <input type="text" v-model="editingBook.author" placeholder="输入作者姓名" required>
                                    </div>
                                    <div class="form-group">
                                        <label>ISBN</label>
                                        <input type="text" v-model="editingBook.isbn" placeholder="输入ISBN编码" required>
                                    </div>
                                </div>
                                <div class="form-row">
                                    <div class="form-group">
                                        <label>分类</label>
                                        <select v-model="editingBook.category" required>
                                            <option value="" disabled>选择分类</option>
                                            <option>小说</option>
                                            <option>文学</option>
                                            <option>历史</option>
                                            <option>烹饪美食</option>
                                            <option>自然科学</option>
                                            <option>教育</option>
                                            <option>科幻</option>
                                            <option>其他</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <label>库存</label>
                                        <input type="number" v-model="editingBook.stock" min="0" required>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>图书封面链接（可选）</label>
                                    <input type="url" v-model="editingBook.image_url" placeholder="输入有效的图片URL">
                                </div>
                                <div class="form-group">
                                    <label>描述</label>
                                    <textarea v-model="editingBook.description" placeholder="输入图书描述" rows="4"></textarea>
                                </div>
                                <div class="modal-actions">
                                    <button type="button" class="cancel-button" @click="cancelEdit">取消</button>
                                    <button type="submit" class="submit-button">保存更改</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            <div v-else class="no-permission">
                <h2>暂无管理权限</h2>
                <p>当前账号为普通读者，请使用管理员账号登录。</p>
            </div>
        </section>
    `,
    data() {
        return {
            books: [],
            filteredBooks: [],
            searchQuery: '',
            categoryFilter: '',
            showAddModal: false,
            showEditModal: false,
            newBook: {
                title: '',
                author: '',
                isbn: '',
                category: '',
                stock: 0,
                description: '',
                image_url: ''
            },
            editingBook: null
        };
    },
    computed: {
        categories() {
            return [...new Set(this.books.map(book => book.category))];
        }
    },
    created() {
        this.categoryFilter = this.$route.query.category || '';
        this.loadBooks();
        this.filterBooks();
    },
    watch: {
        '$route'(to) {
            this.categoryFilter = to.query.category || '';
            this.filterBooks();
        }
    },
    methods: {
        loadBooks() {
            this.books = dataService.getBooks();
            this.filteredBooks = [...this.books];
        },
        filterBooks() {
            const query = this.searchQuery.trim().toLowerCase();
            this.filteredBooks = this.books.filter(book => {
                const matchesCategory = !this.categoryFilter || book.category === this.categoryFilter;
                const matchesQuery = !query || book.title.toLowerCase().includes(query) ||
                    book.author.toLowerCase().includes(query) || book.isbn.toLowerCase().includes(query) ||
                    book.category.toLowerCase().includes(query);
                return matchesCategory && matchesQuery;
            });
        },
        openAddModal() {
            this.resetNewBook();
            this.showAddModal = true;
        },
        closeAddModal() {
            this.showAddModal = false;
            this.resetNewBook();
        },
        addBook() {
            // 确保分类已选择
            if (!this.newBook.category) {
                alert('请选择一个分类');
                return;
            }
            
            // 默认图书封面
            if (!this.newBook.image_url) {
                this.newBook.image_url = 'https://via.placeholder.com/150x200?text=无封面';
            }
            
            const result = dataService.addBook({ ...this.newBook });
            if (result.error) {
                alert(result.error);
            } else {
                this.books.push(result);
                this.filterBooks(); // 保留当前分类和搜索筛选
                this.closeAddModal();
                // 显示成功消息
                alert('图书添加成功！');
            }
        },
        resetNewBook() {
            this.newBook = {
                title: '',
                author: '',
                isbn: '',
                category: '',
                stock: 0,
                description: '',
                image_url: ''
            };
        },
        editBook(book) {
            this.editingBook = { ...book };
            this.showEditModal = true;
        },
        updateBook() {
            // 确保分类已选择
            if (!this.editingBook.category) {
                alert('请选择一个分类');
                return;
            }
            
            // 默认图书封面
            if (!this.editingBook.image_url) {
                this.editingBook.image_url = 'https://via.placeholder.com/150x200?text=无封面';
            }
            
            const result = dataService.updateBook(this.editingBook);
            if (result) {
                const index = this.books.findIndex(b => b.id === this.editingBook.id);
                if (index !== -1) {
                    this.books.splice(index, 1, result);
                    this.filterBooks(); // 保留当前分类和搜索筛选
                }
                this.cancelEdit();
                // 显示成功消息
                alert('图书更新成功！');
            }
        },
        cancelEdit() {
            this.editingBook = null;
            this.showEditModal = false;
        },
        deleteBook(id) {
            if (confirm('确定要删除这本图书吗？此操作不可恢复。')) {
                const success = dataService.deleteBook(id);
                if (success) {
                    this.books = this.books.filter(book => book.id !== id);
                    this.filteredBooks = this.filteredBooks.filter(book => book.id !== id);
                    alert('图书已成功删除！');
                } else {
                    alert('删除失败，可能此图书正在被借阅中。');
                }
            }
        }
    }
};

const Login = {
    template: `
        <div class="auth-container">
            <section class="auth-intro">
                <router-link to="/login" class="auth-brand">
                    <span class="brand-mark" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3.5 5.5c3.2-.8 6-.2 8.5 1.8v12c-2.5-2-5.3-2.6-8.5-1.8z"/>
                            <path d="M20.5 5.5c-3.2-.8-6-.2-8.5 1.8v12c2.5-2 5.3-2.6 8.5-1.8z"/>
                        </svg>
                    </span>
                    <span class="brand-text"><strong>图书馆</strong><small>图书借阅管理系统</small></span>
                </router-link>
                <div class="auth-intro-content">
                    <p class="auth-kicker">READ · BORROW · RETURN</p>
                    <h1>找一本好书，<br>慢慢读。</h1>
                    <p class="auth-intro-description">查找馆藏、在线借阅、查看归还日期。把手续变简单，把时间留给阅读。</p>
                    <div class="auth-features">
                        <div class="auth-feature"><span>01</span><strong>馆藏检索</strong></div>
                        <div class="auth-feature"><span>02</span><strong>在线借阅</strong></div>
                        <div class="auth-feature"><span>03</span><strong>归还记录</strong></div>
                    </div>
                </div>
                <p class="auth-intro-footer">JAVA 开发综合实战 · 期末项目</p>
            </section>
            <section class="auth-panel">
                <div class="auth-card">
                    <div class="auth-header">
                        <span class="auth-eyebrow">WELCOME BACK</span>
                        <h2>登录账号</h2>
                        <p class="auth-subtitle">使用你的账号进入图书馆</p>
                    </div>
                    <form @submit.prevent="login" class="auth-form">
                        <div class="form-group">
                            <label for="login-username">用户名</label>
                            <input id="login-username" type="text" v-model="username" placeholder="请输入用户名" autocomplete="username" required>
                        </div>
                        <div class="form-group">
                            <label for="login-password">密码</label>
                            <input id="login-password" type="password" v-model="password" placeholder="请输入密码" autocomplete="current-password" required>
                        </div>
                        <button type="submit" class="auth-button">登录</button>
                    </form>
                    <p v-if="error" class="error" role="alert">{{ error }}</p>
                    <div class="auth-footer">
                        <p>还没有账号？<router-link to="/register" class="auth-link">注册读者账号</router-link></p>
                    </div>
                    <p class="guest-message-entry">想推荐好书？<router-link to="/messages" class="auth-link">以游客身份去留言 <span aria-hidden="true">→</span></router-link></p>
                    <div class="demo-accounts">
                        <p class="demo-title">演示账号</p>
                        <div class="demo-account"><span>管理员</span><code>admin / admin123</code></div>
                        <div class="demo-account"><span>普通读者</span><code>张三 / 123456</code></div>
                    </div>
                </div>
                <p class="auth-copyright">© 2026 图书借阅管理系统</p>
            </section>
        </div>
    `,
    data() {
        return {
            username: '',
            password: '',
            error: ''
        };
    },
    methods: {
        login() {
            const user = dataService.validateUser(this.username, this.password);
            if (user) {
                this.$emit('login', user);
                this.$router.push(user.isAdmin ? '/admin' : '/');
            } else {
                this.error = '用户名或密码错误';
            }
        }
    }
};

const Register = {
    template: `
        <div class="auth-container">
            <section class="auth-intro">
                <router-link to="/login" class="auth-brand">
                    <span class="brand-mark" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3.5 5.5c3.2-.8 6-.2 8.5 1.8v12c-2.5-2-5.3-2.6-8.5-1.8z"/>
                            <path d="M20.5 5.5c-3.2-.8-6-.2-8.5 1.8v12c2.5-2 5.3-2.6 8.5-1.8z"/>
                        </svg>
                    </span>
                    <span class="brand-text"><strong>图书馆</strong><small>图书借阅管理系统</small></span>
                </router-link>
                <div class="auth-intro-content">
                    <p class="auth-kicker">READ · BORROW · RETURN</p>
                    <h1>找一本好书，<br>慢慢读。</h1>
                    <p class="auth-intro-description">注册读者账号，查询馆藏并管理自己的借阅记录。</p>
                    <div class="auth-features">
                        <div class="auth-feature"><span>01</span><strong>馆藏检索</strong></div>
                        <div class="auth-feature"><span>02</span><strong>在线借阅</strong></div>
                        <div class="auth-feature"><span>03</span><strong>归还记录</strong></div>
                    </div>
                </div>
                <p class="auth-intro-footer">JAVA 开发综合实战 · 期末项目</p>
            </section>
            <section class="auth-panel">
                <div class="auth-card">
                    <div class="auth-header">
                        <span class="auth-eyebrow">CREATE AN ACCOUNT</span>
                        <h2>注册读者账号</h2>
                        <p class="auth-subtitle">填写以下信息，开始借阅图书</p>
                    </div>
                    <form @submit.prevent="register" class="auth-form">
                        <div class="form-group">
                            <label for="register-username">用户名</label>
                            <input id="register-username" type="text" v-model="user.username" placeholder="至少 3 个字符" autocomplete="username" required>
                            <p v-if="errors.username" class="error">{{ errors.username }}</p>
                        </div>
                        <div class="form-group">
                            <label for="register-email">邮箱</label>
                            <input id="register-email" type="email" v-model="user.email" placeholder="name@example.com" autocomplete="email" required>
                            <p v-if="errors.email" class="error">{{ errors.email }}</p>
                        </div>
                        <div class="form-group">
                            <label for="register-password">密码</label>
                            <input id="register-password" type="password" v-model="user.password" placeholder="至少 6 个字符" autocomplete="new-password" required>
                            <p v-if="errors.password" class="error">{{ errors.password }}</p>
                        </div>
                        <div class="form-group">
                            <label for="register-confirm-password">确认密码</label>
                            <input id="register-confirm-password" type="password" v-model="confirmPassword" placeholder="请再次输入密码" autocomplete="new-password" required>
                            <p v-if="errors.confirmPassword" class="error">{{ errors.confirmPassword }}</p>
                        </div>
                        <button type="submit" class="auth-button">注册</button>
                    </form>
                    <div class="auth-footer">
                        <p>已有账号？<router-link to="/login" class="auth-link">返回登录</router-link></p>
                    </div>
                </div>
                <p class="auth-copyright">© 2026 图书借阅管理系统</p>
            </section>
        </div>
    `,
    data() {
        return {
            user: {
                username: '',
                email: '',
                password: ''
            },
            confirmPassword: '',
            errors: {}
        };
    },
    methods: {
        validate() {
            this.errors = {};
            
            // 用户名验证
            if (!this.user.username) {
                this.errors.username = '请输入用户名';
            } else if (this.user.username.length < 3) {
                this.errors.username = '用户名至少需要3个字符';
            }
            
            // 邮箱验证
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!this.user.email) {
                this.errors.email = '请输入邮箱';
            } else if (!emailRegex.test(this.user.email)) {
                this.errors.email = '邮箱格式不正确';
            }
            
            // 密码验证
            if (!this.user.password) {
                this.errors.password = '请输入密码';
            } else if (this.user.password.length < 6) {
                this.errors.password = '密码至少需要6个字符';
            }
            
            // 确认密码验证
            if (!this.confirmPassword) {
                this.errors.confirmPassword = '请确认密码';
            } else if (this.user.password !== this.confirmPassword) {
                this.errors.confirmPassword = '两次输入的密码不一致';
            }
            
            return Object.keys(this.errors).length === 0;
        },
        register() {
            if (!this.validate()) return;
            
            const result = dataService.addUser(this.user);
            if (result.error) {
                alert(result.error);
            } else {
                alert('注册成功，请登录');
                this.$router.push('/login');
            }
        }
    }
};

const Profile = {
    props: ['currentUser'],
    template: `
        <section class="profile-page" v-if="currentUser">
            <div class="profile-hero">
                <div class="profile-identity">
                    <div class="profile-avatar">
                        <img v-if="currentUser.avatar" :src="currentUser.avatar" alt="用户头像">
                        <span v-else>{{ currentUser.username.charAt(0) }}</span>
                    </div>
                    <div>
                        <p class="eyebrow">READER PROFILE</p>
                        <h1>{{ currentUser.username }}</h1>
                        <p>{{ currentUser.isAdmin ? '图书馆管理员' : '普通读者' }} · {{ currentUser.email }}</p>
                    </div>
                </div>
                <button type="button" class="button-secondary" @click="$emit('open-avatar')">更换头像</button>
            </div>

            <div class="profile-stats">
                <div class="profile-stat"><strong>{{ records.length }}</strong><span>累计借阅</span></div>
                <div class="profile-stat"><strong>{{ activeBorrowCount }}</strong><span>当前借阅</span></div>
                <div class="profile-stat"><strong>{{ returnedCount }}</strong><span>已归还</span></div>
            </div>

            <div class="profile-details-grid">
                <section class="profile-panel">
                    <div class="profile-panel-heading">
                        <h2>个人简介</h2>
                        <span v-if="bioStatus && !editingBio" class="form-status">{{ bioStatus }}</span>
                        <button v-if="!editingBio" type="button" class="text-button" @click="startBioEdit">编辑简介</button>
                    </div>
                    <p v-if="!editingBio" class="profile-bio-text" :class="{ empty: !currentUser.bio }">
                        {{ currentUser.bio || '还没有填写个人简介，介绍一下自己和喜欢的阅读方向吧。' }}
                    </p>
                    <div v-else class="bio-editor">
                        <textarea v-model="bio" maxlength="200" placeholder="例如：喜欢文学和科幻，最近在补经典小说。"></textarea>
                        <div class="bio-editor-meta"><span>{{ bio.length }} / 200</span></div>
                        <p v-if="bioError" class="error" role="alert">{{ bioError }}</p>
                        <div class="bio-actions">
                            <button type="button" class="cancel-button" @click="editingBio = false">取消</button>
                            <button type="button" @click="saveBio">保存简介</button>
                        </div>
                    </div>
                </section>

                <section class="profile-panel account-panel">
                    <div class="profile-panel-heading"><h2>账号信息</h2></div>
                    <dl class="account-list">
                        <div><dt>用户名</dt><dd>{{ currentUser.username }}</dd></div>
                        <div><dt>邮箱</dt><dd>{{ currentUser.email }}</dd></div>
                        <div><dt>账号类型</dt><dd>{{ currentUser.isAdmin ? '管理员' : '普通读者' }}</dd></div>
                    </dl>
                </section>
            </div>

            <section class="reading-history">
                <div class="profile-panel-heading">
                    <div><h2>我的阅读足迹</h2><p>这里展示你借阅过的图书。</p></div>
                    <span class="result-count">{{ readingBooks.length }} 种图书</span>
                </div>
                <div class="reading-list" v-if="readingBooks.length">
                    <article class="reading-item" v-for="item in readingBooks" :key="item.record.bookId">
                        <div class="reading-book-main">
                            <span class="category-tag">{{ item.book ? item.book.category : '馆藏图书' }}</span>
                            <h3>
                                <router-link v-if="item.book" :to="'/book/' + item.book.id">{{ item.record.bookTitle }}</router-link>
                                <span v-else>{{ item.record.bookTitle }}</span>
                            </h3>
                            <p>{{ item.book ? item.book.author + ' 著' : '这本图书已下架' }}</p>
                        </div>
                        <div class="reading-date"><span>最近借阅</span>{{ formatDate(item.record.borrowDate) }}</div>
                        <span class="status-badge" :class="item.record.returned ? 'status-returned' : 'status-borrowing'">
                            {{ item.record.returned ? '已归还' : '借阅中' }}
                        </span>
                        <router-link v-if="item.book" :to="'/book/' + item.book.id" class="text-link">查看图书</router-link>
                        <span v-else></span>
                    </article>
                </div>
                <div class="empty-state" v-else>
                    <h3>还没有阅读足迹</h3>
                    <p>借阅一本图书后，它会出现在这里。</p>
                    <router-link to="/" class="text-link">去馆藏图书看看</router-link>
                </div>
            </section>
        </section>
    `,
    data() {
        return {
            bio: '',
            editingBio: false,
            bioStatus: '',
            bioError: ''
        };
    },
    computed: {
        records() {
            return this.currentUser ? dataService.getBorrowRecordsByUser(this.currentUser.id) : [];
        },
        activeBorrowCount() {
            return this.records.filter(record => !record.returned).length;
        },
        returnedCount() {
            return this.records.filter(record => record.returned).length;
        },
        readingBooks() {
            const latestRecords = new Map();
            this.records.forEach(record => {
                const previous = latestRecords.get(record.bookId);
                if (!previous || new Date(record.borrowDate) > new Date(previous.borrowDate)) {
                    latestRecords.set(record.bookId, record);
                }
            });
            return Array.from(latestRecords.values())
                .sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate))
                .map(record => ({ record, book: dataService.getBookById(record.bookId) }));
        }
    },
    methods: {
        startBioEdit() {
            this.bio = this.currentUser.bio || '';
            this.bioError = '';
            this.bioStatus = '';
            this.editingBio = true;
        },
        saveBio() {
            const content = this.bio.trim();
            if (content.length > 200) {
                this.bioError = '个人简介不能超过 200 个字符。';
                return;
            }

            try {
                const result = dataService.updateUser({ ...this.currentUser, bio: content });
                if (!result) {
                    this.bioError = '保存失败，请重新登录后再试。';
                    return;
                }
                this.$emit('profile-updated', result);
                this.bio = content;
                this.bioStatus = '简介已保存';
                this.editingBio = false;
            } catch (error) {
                this.bioError = '保存失败，请稍后重试。';
            }
        },
        formatDate(dateString) {
            return new Date(dateString).toLocaleDateString('zh-CN');
        }
    }
};

const AccountManagement = {
    props: ['currentUser'],
    template: `
        <section class="main-content admin-page">
            <div class="admin-header">
                <div>
                    <p class="eyebrow">ACCOUNT MANAGEMENT</p>
                    <h1>账号管理</h1>
                    <p>维护普通读者账号，管理员账号固定保留。</p>
                </div>
                <button v-if="isAdmin" type="button" class="admin-button" @click="openAdd">新增读者</button>
            </div>
            <div v-if="isAdmin">
                <div class="table-toolbar">
                    <div class="search-box admin-search">
                        <input type="search" v-model="searchQuery" placeholder="搜索用户名或邮箱" aria-label="搜索账号">
                    </div>
                    <span class="result-count">共 {{ users.length }} 个账号 · {{ readerCount }} 名读者</span>
                </div>
                <p v-if="actionMessage" class="form-status-message account-action-message">{{ actionMessage }}</p>
                <div class="admin-table-container" v-if="filteredUsers.length">
                    <table class="admin-table account-table">
                        <thead><tr><th>用户名</th><th>邮箱</th><th>角色</th><th>借阅记录</th><th>操作</th></tr></thead>
                        <tbody>
                            <tr v-for="user in filteredUsers" :key="user.id">
                                <td class="book-title-cell">{{ user.username }}</td>
                                <td class="account-email">{{ user.email }}</td>
                                <td><span class="account-role" :class="user.isAdmin ? 'role-admin' : 'role-reader'">{{ user.isAdmin ? '管理员' : '普通读者' }}</span></td>
                                <td>{{ recordCount(user.id) }} 条</td>
                                <td class="admin-actions-cell">
                                    <template v-if="!user.isAdmin">
                                        <button type="button" class="action-button edit-button" @click="openEdit(user)">编辑</button>
                                        <button type="button" class="action-button delete-button" @click="removeAccount(user)">删除</button>
                                    </template>
                                    <span v-else class="protected-account">系统保护</span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="empty-state" v-else><h3>没有匹配的账号</h3><p>请尝试其他用户名或邮箱。</p></div>

                <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
                    <div class="modal-container account-modal">
                        <div class="modal-header">
                            <h3>{{ editingId ? '编辑读者账号' : '新增读者账号' }}</h3>
                            <button type="button" class="modal-close" @click="closeModal">&times;</button>
                        </div>
                        <div class="modal-body">
                            <form class="book-form" @submit.prevent="saveAccount">
                                <div class="form-group"><label>用户名</label><input type="text" v-model="form.username" maxlength="20" required></div>
                                <div class="form-group"><label>邮箱</label><input type="email" v-model="form.email" required></div>
                                <div class="form-group">
                                    <label>{{ editingId ? '重置密码（留空则不修改）' : '登录密码' }}</label>
                                    <input type="password" v-model="form.password" minlength="6" :required="!editingId" placeholder="至少 6 位">
                                </div>
                                <p v-if="formError" class="error">{{ formError }}</p>
                                <div class="modal-actions">
                                    <button type="button" class="cancel-button" @click="closeModal">取消</button>
                                    <button type="submit" class="submit-button">{{ editingId ? '保存更改' : '创建账号' }}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            <div v-else class="no-permission"><h2>暂无管理员权限</h2><p>账号管理仅向管理员开放。</p></div>
        </section>
    `,
    data() {
        return {
            users: [],
            records: [],
            searchQuery: '',
            showModal: false,
            editingId: null,
            form: { username: '', email: '', password: '' },
            formError: '',
            actionMessage: ''
        };
    },
    computed: {
        isAdmin() {
            return !!(this.currentUser && this.currentUser.isAdmin);
        },
        readerCount() {
            return this.users.filter(user => !user.isAdmin).length;
        },
        filteredUsers() {
            const query = this.searchQuery.trim().toLowerCase();
            if (!query) return this.users;
            return this.users.filter(user => user.username.toLowerCase().includes(query) || user.email.toLowerCase().includes(query));
        }
    },
    created() {
        if (this.isAdmin) this.loadData();
    },
    methods: {
        loadData() {
            this.users = dataService.getUsers();
            this.records = dataService.getBorrowRecords();
        },
        recordCount(userId) {
            return this.records.filter(record => record.userId === userId).length;
        },
        openAdd() {
            this.editingId = null;
            this.form = { username: '', email: '', password: '' };
            this.formError = '';
            this.showModal = true;
        },
        openEdit(user) {
            this.editingId = user.id;
            this.form = { username: user.username, email: user.email, password: '' };
            this.formError = '';
            this.showModal = true;
        },
        closeModal() {
            this.showModal = false;
            this.formError = '';
        },
        saveAccount() {
            const username = this.form.username.trim();
            const email = this.form.email.trim();
            const password = this.form.password.trim();
            this.formError = '';
            if (!username || !email) {
                this.formError = '用户名和邮箱不能为空。';
                return;
            }
            if ((!this.editingId || password) && password.length < 6) {
                this.formError = '密码至少需要 6 位。';
                return;
            }

            const result = this.editingId
                ? dataService.updateAccount({ id: this.editingId, username, email, password })
                : dataService.addUser({ username, email, password, isAdmin: false });
            if (result.error) {
                this.formError = result.error;
                return;
            }
            this.loadData();
            this.closeModal();
            this.actionMessage = this.editingId ? '读者账号已更新。' : '读者账号已创建。';
        },
        removeAccount(user) {
            if (!confirm('确定删除读者“' + user.username + '”吗？历史借阅记录会保留。')) return;
            const result = dataService.deleteUser(user.id);
            if (result.error) {
                alert(result.error);
                return;
            }
            this.loadData();
            this.actionMessage = '读者账号已删除。';
        }
    }
};

const AdminDashboard = {
    props: ['currentUser'],
    template: `
        <section class="dashboard-page" v-if="isAdmin">
            <div class="page-intro dashboard-intro">
                <div>
                    <p class="eyebrow">ADMIN WORKSPACE</p>
                    <h1>管理工作台</h1>
                    <p class="page-description">馆藏、借阅和读者留言概览。</p>
                </div>
                <div class="dashboard-date">{{ todayText }}</div>
            </div>

            <div class="dashboard-metrics">
                <router-link to="/admin/books" class="metric-card metric-card-link">
                    <span class="metric-label">图书种类</span>
                    <strong>{{ books.length }}<small>种</small></strong>
                    <span class="metric-subtext">{{ categorySegments.length }} 个馆藏分类</span>
                </router-link>
                <router-link to="/admin/books" class="metric-card metric-card-link">
                    <span class="metric-label">馆藏总册数</span>
                    <strong>{{ totalCopies }}<small>册</small></strong>
                    <span class="metric-subtext">当前可借 {{ availableCopies }} 册</span>
                </router-link>
                <router-link to="/admin/accounts" class="metric-card metric-card-link">
                    <span class="metric-label">注册读者</span>
                    <strong>{{ readerCount }}<small>人</small></strong>
                    <span class="metric-subtext">进入账号管理</span>
                </router-link>
                <router-link :to="{ path: '/borrow-records', query: { status: 'borrowing' } }" class="metric-card metric-card-link">
                    <span class="metric-label">当前在借</span>
                    <strong>{{ activeRecords.length }}<small>册</small></strong>
                    <span class="metric-subtext">查看未归还记录</span>
                </router-link>
                <router-link to="/messages" class="metric-card metric-card-link">
                    <span class="metric-label">留言总数</span>
                    <strong>{{ messageCount }}<small>条</small></strong>
                    <span class="metric-subtext">游客 {{ guestMessageCount }} · 读者 {{ readerMessageCount }}</span>
                </router-link>
            </div>

            <div class="dashboard-charts">
                <section class="chart-panel category-chart-panel">
                    <div class="chart-panel-heading">
                        <div><h2>图书分类分布</h2><p>按馆藏图书种类统计</p></div>
                        <router-link to="/admin/books" class="text-link">管理图书</router-link>
                    </div>
                    <div class="category-chart-content" v-if="books.length">
                        <div class="donut-wrapper">
                            <svg class="donut-chart" viewBox="0 0 200 200" role="img" aria-label="图书分类分布饼图">
                                <circle class="donut-base" cx="100" cy="100" r="70"></circle>
                                <circle v-for="(segment, index) in categorySegments" :key="segment.name" class="donut-segment" cx="100" cy="100" r="70"
                                    :stroke="segment.color" :stroke-dasharray="segment.dashArray" :stroke-dashoffset="segment.dashOffset"
                                    :style="{ animationDelay: (index * 0.08) + 's' }" @click="goToCategory(segment.name)">
                                    <title>{{ segment.name }}：{{ segment.count }} 种，占 {{ segment.percentage }}%，点击查看图书</title>
                                </circle>
                                <text class="donut-total" x="100" y="96" text-anchor="middle">{{ books.length }}</text>
                                <text class="donut-label" x="100" y="118" text-anchor="middle">种图书</text>
                            </svg>
                        </div>
                        <div class="chart-legend">
                            <div class="legend-item" v-for="segment in categorySegments" :key="segment.name" role="button" tabindex="0" @click="goToCategory(segment.name)" @keydown.enter="goToCategory(segment.name)">
                                <span class="legend-color" :style="{ backgroundColor: segment.color }"></span>
                                <span class="legend-name">{{ segment.name }}</span>
                                <strong>{{ segment.count }} 种</strong>
                                <span class="legend-percent">{{ segment.percentage }}%</span>
                            </div>
                        </div>
                    </div>
                    <div class="empty-state" v-else><h3>暂无馆藏数据</h3><p>添加图书后会自动生成分类分布。</p></div>
                </section>

                <section class="chart-panel trend-chart-panel">
                    <div class="chart-panel-heading">
                        <div><h2>近 7 日借阅趋势</h2><p>按每日实际借出图书册数统计</p></div>
                        <router-link to="/borrow-records" class="trend-total">共 {{ recentBorrowTotal }} 册 · 查看记录</router-link>
                    </div>
                    <div class="trend-chart-wrapper">
                        <svg class="trend-chart" viewBox="0 0 660 230" role="img" aria-label="近七日借阅趋势折线图">
                            <line class="trend-grid-line" x1="42" y1="20" x2="636" y2="20"></line>
                            <line class="trend-grid-line" x1="42" y1="105" x2="636" y2="105"></line>
                            <line class="trend-grid-line" x1="42" y1="190" x2="636" y2="190"></line>
                            <text class="trend-axis-value" x="30" y="24" text-anchor="end">{{ trendMax }}</text>
                            <text class="trend-axis-value" x="30" y="194" text-anchor="end">0</text>
                            <polygon class="trend-area" :points="trendAreaPoints"></polygon>
                            <polyline class="trend-line" :points="trendPoints"></polyline>
                            <g v-for="(point, index) in trendPointsData" :key="point.key">
                                <circle class="trend-point" :cx="point.x" :cy="point.y" r="4.5" :style="{ animationDelay: (0.35 + index * 0.08) + 's' }" @click="goToBorrowDate(point.key)">
                                    <title>{{ point.fullDate }}：借阅 {{ point.count }} 册，点击查看当日记录</title>
                                </circle>
                                <text class="trend-value" :x="point.x" :y="point.y - 12" text-anchor="middle">{{ point.count }}</text>
                                <text class="trend-day" :x="point.x" y="216" text-anchor="middle">{{ point.label }}</text>
                            </g>
                        </svg>
                    </div>
                </section>
            </div>
        </section>
        <div class="no-permission" v-else>
            <h2>暂无管理员权限</h2>
            <p>工作台仅向管理员开放，普通读者请使用馆藏和借阅功能。</p>
        </div>
    `,
    data() {
        return {
            books: [],
            users: [],
            records: [],
            messages: []
        };
    },
    computed: {
        isAdmin() {
            return !!(this.currentUser && this.currentUser.isAdmin);
        },
        todayText() {
            return new Date().toLocaleDateString('zh-CN', {
                year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
            });
        },
        activeRecords() {
            return this.records.filter(record => !record.returned);
        },
        availableCopies() {
            return this.books.reduce((total, book) => total + book.stock, 0);
        },
        totalCopies() {
            return this.books.reduce((total, book) => {
                const borrowed = this.activeRecords.filter(record => record.bookId === book.id).length;
                return total + book.stock + borrowed;
            }, 0);
        },
        readerCount() {
            return this.users.filter(user => !user.isAdmin).length;
        },
        messageCount() {
            return this.messages.length;
        },
        guestMessageCount() {
            return this.messages.filter(message => !message.userId).length;
        },
        readerMessageCount() {
            return this.messages.filter(message => message.userId).length;
        },
        categorySegments() {
            const counts = {};
            this.books.forEach(book => {
                counts[book.category] = (counts[book.category] || 0) + 1;
            });

            const colors = ['#315b49', '#a65f3f', '#748c60', '#bf8a4b', '#6f7f96', '#9a6b73', '#4f7b7a', '#b29b72'];
            const circumference = 2 * Math.PI * 70;
            let offset = 0;
            return Object.keys(counts).map((name, index) => {
                const count = counts[name];
                const length = count / this.books.length * circumference;
                const segment = {
                    name,
                    count,
                    color: colors[index % colors.length],
                    percentage: Math.round(count / this.books.length * 1000) / 10,
                    dashArray: length + ' ' + (circumference - length),
                    dashOffset: -offset
                };
                offset += length;
                return segment;
            });
        },
        trendData() {
            const result = [];
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            for (let offset = 6; offset >= 0; offset--) {
                const date = new Date(today);
                date.setDate(today.getDate() - offset);
                const key = this.dateKey(date);
                const count = this.records.filter(record => this.dateKey(new Date(record.borrowDate)) === key).length;
                result.push({
                    key,
                    count,
                    label: offset === 0 ? '今天' : (date.getMonth() + 1) + '/' + date.getDate(),
                    fullDate: date.toLocaleDateString('zh-CN')
                });
            }
            return result;
        },
        trendMax() {
            return Math.max(2, ...this.trendData.map(item => item.count));
        },
        recentBorrowTotal() {
            return this.trendData.reduce((total, item) => total + item.count, 0);
        },
        trendPointsData() {
            return this.trendData.map((item, index) => ({
                ...item,
                x: 42 + index * (594 / 6),
                y: 190 - item.count / this.trendMax * 170
            }));
        },
        trendPoints() {
            return this.trendPointsData.map(point => point.x + ',' + point.y).join(' ');
        },
        trendAreaPoints() {
            return '42,190 ' + this.trendPoints + ' 636,190';
        }
    },
    created() {
        if (!this.isAdmin) return;
        this.books = dataService.getBooks();
        this.users = dataService.getUsers();
        this.records = dataService.getBorrowRecords();
        this.messages = dataService.getMessages();
    },
    methods: {
        goToCategory(category) {
            this.$router.push({ path: '/admin/books', query: { category } });
        },
        goToBorrowDate(date) {
            this.$router.push({ path: '/borrow-records', query: { date } });
        },
        dateKey(date) {
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return date.getFullYear() + '-' + month + '-' + day;
        }
    }
};

const Messages = {
    props: ['currentUser'],
    template: `
        <section class="messages-page">
            <div class="page-intro">
                <div>
                    <p class="eyebrow">READER MESSAGES</p>
                    <h1>{{ isAdmin ? '留言管理' : '读者留言' }}</h1>
                    <p class="page-description">{{ isAdmin ? '同步查看游客和普通读者的留言，并进行回复。' : '想读什么书、希望图书馆增加什么馆藏，都可以写下来。' }}</p>
                </div>
                <div class="collection-total"><strong>{{ messages.length }}</strong>条留言</div>
            </div>

            <div class="messages-layout" :class="{ 'admin-messages-layout': isAdmin }">
                <section class="message-form-panel" v-if="!isAdmin">
                    <div class="message-panel-heading">
                        <h2>写下留言</h2>
                        <p>{{ currentUser ? '以普通读者身份留言：' + currentUser.username : '游客也可以留言，无需登录' }}</p>
                    </div>
                    <form class="message-form" @submit.prevent="submitMessage" @input="success = ''">
                        <div class="form-group">
                            <label for="message-name">你的昵称</label>
                            <input id="message-name" type="text" v-model="form.name" maxlength="20" placeholder="怎么称呼你">
                        </div>
                        <div class="form-group">
                            <label for="message-book">想看的书 <span class="optional-label">选填</span></label>
                            <input id="message-book" type="text" v-model="form.bookTitle" maxlength="80" placeholder="书名、作者或某类图书">
                        </div>
                        <div class="form-group">
                            <label for="message-content">留言内容</label>
                            <textarea id="message-content" v-model="form.content" maxlength="300" placeholder="说说你的阅读愿望或馆藏建议"></textarea>
                            <div class="message-char-count">{{ form.content.length }} / 300</div>
                        </div>
                        <p v-if="error" class="error" role="alert">{{ error }}</p>
                        <p v-if="success" class="form-status-message" role="status">{{ success }}</p>
                        <button type="submit" class="message-submit">发布留言</button>
                    </form>
                </section>

                <section class="message-list-panel">
                    <div class="message-list-heading">
                        <h2>{{ isAdmin ? '留言列表' : '留言板' }}</h2>
                        <span class="result-count">{{ isAdmin ? '游客与普通读者留言已同步' : '最新留言在前' }}</span>
                    </div>
                    <div class="message-filters" v-if="isAdmin">
                        <button type="button" :class="{ active: messageFilter === 'all' }" @click="messageFilter = 'all'">全部 {{ messages.length }}</button>
                        <button type="button" :class="{ active: messageFilter === 'guest' }" @click="messageFilter = 'guest'">游客 {{ guestMessages.length }}</button>
                        <button type="button" :class="{ active: messageFilter === 'reader' }" @click="messageFilter = 'reader'">普通读者 {{ readerMessages.length }}</button>
                    </div>
                    <div class="message-list" v-if="displayedMessages.length">
                        <article class="message-item" v-for="message in displayedMessages" :key="message.id">
                            <div class="message-item-avatar">{{ message.name.charAt(0) }}</div>
                            <div class="message-item-body">
                                <div class="message-item-meta">
                                    <div><strong>{{ message.name }}</strong><span class="message-role" :class="message.userId ? 'role-reader' : 'role-guest'">{{ messageRole(message) }}</span></div>
                                    <time>{{ formatDate(message.createdAt) }}</time>
                                </div>
                                <p v-if="message.bookTitle" class="message-book-title">想读：{{ message.bookTitle }}</p>
                                <p class="message-content">{{ message.content }}</p>
                                <div class="admin-reply" v-if="message.reply">
                                    <div class="admin-reply-meta"><strong>管理员回复</strong><time>{{ formatDate(message.reply.repliedAt) }}</time></div>
                                    <p>{{ message.reply.content }}</p>
                                </div>
                                <div class="reply-editor" v-if="isAdmin">
                                    <label :for="'reply-' + message.id">回复{{ messageRole(message) }}</label>
                                    <textarea :id="'reply-' + message.id" v-model="replyDrafts[message.id]" maxlength="300" placeholder="填写回复内容"></textarea>
                                    <p v-if="replyErrors[message.id]" class="reply-error">{{ replyErrors[message.id] }}</p>
                                    <div class="reply-actions">
                                        <span v-if="replySuccessId === message.id" class="form-status">回复已保存</span>
                                        <button type="button" class="button-secondary" @click="submitReply(message)">{{ message.reply ? '更新回复' : '发布回复' }}</button>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </div>
                    <div class="empty-state" v-else>
                        <h3>{{ isAdmin ? '当前分类暂无留言' : '留言板还是空的' }}</h3>
                        <p>{{ isAdmin ? '新的游客或读者留言会同步显示在这里。' : '来写下第一条留言，推荐一本你想读的书。' }}</p>
                    </div>
                </section>
            </div>
        </section>
    `,
    data() {
        return {
            messages: [],
            form: {
                name: '',
                bookTitle: '',
                content: ''
            },
            error: '',
            success: '',
            replyDrafts: {},
            replyErrors: {},
            replySuccessId: null,
            messageFilter: 'all'
        };
    },
    computed: {
        isAdmin() {
            return !!(this.currentUser && this.currentUser.isAdmin);
        },
        guestMessages() {
            return this.messages.filter(message => !message.userId);
        },
        readerMessages() {
            return this.messages.filter(message => message.userId);
        },
        displayedMessages() {
            if (!this.isAdmin || this.messageFilter === 'all') return this.messages;
            return this.messageFilter === 'guest' ? this.guestMessages : this.readerMessages;
        }
    },
    created() {
        this.loadMessages();
        if (this.currentUser && !this.isAdmin) {
            this.form.name = this.currentUser.username;
        }
    },
    mounted() {
        window.addEventListener('storage', this.syncMessages);
    },
    beforeDestroy() {
        window.removeEventListener('storage', this.syncMessages);
    },
    methods: {
        loadMessages() {
            this.messages = dataService.getMessages();
            this.messages.forEach(message => {
                this.$set(this.replyDrafts, message.id, message.reply ? message.reply.content : '');
            });
        },
        syncMessages(event) {
            if (event.key === 'messages') this.loadMessages();
        },
        submitMessage() {
            const name = this.form.name.trim();
            const bookTitle = this.form.bookTitle.trim();
            const content = this.form.content.trim();
            this.error = '';
            this.success = '';

            if (!name) {
                this.error = '请填写你的昵称。';
                return;
            }
            if (!content) {
                this.error = '留言内容不能为空。';
                return;
            }

            try {
                const record = dataService.addMessage({
                    name,
                    bookTitle,
                    content,
                    userId: this.currentUser ? this.currentUser.id : null,
                    authorRole: this.currentUser ? 'reader' : 'guest'
                });
                this.messages.unshift(record);
                this.form.bookTitle = '';
                this.form.content = '';
                this.success = '留言已发布，感谢你的推荐。';
            } catch (error) {
                this.error = '留言保存失败，请稍后重试。';
            }
        },
        messageRole(message) {
            if (message.authorRole === 'admin') return '管理员';
            return message.userId ? '普通读者' : '游客';
        },
        submitReply(message) {
            if (!this.isAdmin) return;

            const content = (this.replyDrafts[message.id] || '').trim();
            this.$set(this.replyErrors, message.id, '');
            this.replySuccessId = null;
            if (!content) {
                this.$set(this.replyErrors, message.id, '回复内容不能为空。');
                return;
            }

            try {
                const result = dataService.replyToMessage(message.id, content);
                if (!result) {
                    this.$set(this.replyErrors, message.id, '留言不存在，请刷新后重试。');
                    return;
                }
                const index = this.messages.findIndex(item => item.id === message.id);
                this.$set(this.messages, index, result);
                this.replySuccessId = message.id;
            } catch (error) {
                this.$set(this.replyErrors, message.id, '回复保存失败，请稍后重试。');
            }
        },
        formatDate(dateString) {
            return new Date(dateString).toLocaleString('zh-CN', {
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }
};

// 设置路由
const routes = [
    { path: '/', component: Home, props: true },
    { path: '/book/:id', component: BookDetail, props: true },
    { path: '/borrow-records', component: BorrowRecords, props: true },
    { path: '/profile', component: Profile, props: true },
    { path: '/messages', component: Messages, props: true },
    { path: '/admin', component: AdminDashboard, props: true },
    { path: '/admin/books', component: Admin, props: true },
    { path: '/admin/accounts', component: AccountManagement, props: true },
    { path: '/login', component: Login, props: true },
    { path: '/register', component: Register, props: true }
];

// 创建路由实例
const router = new VueRouter({
    routes,
    scrollBehavior() {
        return { x: 0, y: 0 };
    }
});

// 添加全局导航守卫
router.beforeEach((to, from, next) => {
    // 检查用户是否已登录
    const userData = sessionStorage.getItem('currentUser');
    const isAuthenticated = !!userData;
    
    const publicPaths = ['/login', '/register', '/messages'];

    // 登录、注册和读者留言页允许游客访问
    if (!isAuthenticated && !publicPaths.includes(to.path)) {
        next('/login');
    } else if (isAuthenticated && (to.path === '/login' || to.path === '/register')) {
        // 如果用户已登录但尝试访问登录或注册页面，则重定向到首页
        next('/');
    } else {
        next(); // 正常导航
    }
});

// 初始化 Vue 应用
const app = new Vue({
    el: '#app',
    router,
    data: {
        currentUser: null,
        showUserMenu: false,
        showAvatarModal: false,
        avatarPreview: '',
        avatarError: '',
        avatarProcessing: false
    },
    created() {
        // 检查 sessionStorage 中是否有登录用户
        const userData = sessionStorage.getItem('currentUser');
        if (userData) {
            this.currentUser = JSON.parse(userData);
        }
    },
    mounted() {
        document.addEventListener('click', this.closeUserMenu);
    },
    beforeDestroy() {
        document.removeEventListener('click', this.closeUserMenu);
    },
    methods: {
        handleLogin(user) {
            this.currentUser = user;
            // 存储用户信息到 sessionStorage
            sessionStorage.setItem('currentUser', JSON.stringify(user));
        },
        closeUserMenu() {
            this.showUserMenu = false;
        },
        handleProfileUpdate(user) {
            this.currentUser = user;
            sessionStorage.setItem('currentUser', JSON.stringify(user));
        },
        openAvatarSettings() {
            this.closeUserMenu();
            this.avatarPreview = this.currentUser.avatar || '';
            this.avatarError = '';
            this.avatarProcessing = false;
            this.showAvatarModal = true;
        },
        closeAvatarSettings() {
            if (this.$refs.avatarInput) {
                this.$refs.avatarInput.value = '';
            }
            this.showAvatarModal = false;
            this.avatarPreview = '';
            this.avatarError = '';
            this.avatarProcessing = false;
        },
        removeAvatarPreview() {
            this.avatarPreview = '';
            this.avatarError = '';
            if (this.$refs.avatarInput) {
                this.$refs.avatarInput.value = '';
            }
        },
        handleAvatarChange(event) {
            const file = event.target.files[0];
            if (!file) return;

            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                this.avatarError = '请选择 JPG、PNG 或 WebP 格式的图片。';
                event.target.value = '';
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                this.avatarError = '图片不能超过 5 MB，请重新选择。';
                event.target.value = '';
                return;
            }

            this.avatarError = '';
            this.avatarProcessing = true;
            const reader = new FileReader();
            reader.onload = () => {
                const image = new Image();
                image.onload = () => {
                    const side = Math.min(image.naturalWidth, image.naturalHeight);
                    const sourceX = (image.naturalWidth - side) / 2;
                    const sourceY = (image.naturalHeight - side) / 2;
                    const canvas = document.createElement('canvas');
                    canvas.width = 256;
                    canvas.height = 256;

                    const context = canvas.getContext('2d');
                    context.fillStyle = '#e8eee9';
                    context.fillRect(0, 0, 256, 256);
                    context.drawImage(image, sourceX, sourceY, side, side, 0, 0, 256, 256);
                    this.avatarPreview = canvas.toDataURL('image/jpeg', 0.85);
                    this.avatarProcessing = false;
                };
                image.onerror = () => {
                    this.avatarError = '图片无法读取，请更换图片后重试。';
                    this.avatarProcessing = false;
                };
                image.src = reader.result;
            };
            reader.onerror = () => {
                this.avatarError = '图片读取失败，请重新选择。';
                this.avatarProcessing = false;
            };
            reader.readAsDataURL(file);
        },
        saveAvatar() {
            const updatedUser = { ...this.currentUser, avatar: this.avatarPreview };

            try {
                const result = dataService.updateUser(updatedUser);
                if (!result) {
                    this.avatarError = '当前用户不存在，请重新登录后再试。';
                    return;
                }

                this.currentUser = result;
                sessionStorage.setItem('currentUser', JSON.stringify(result));
                this.closeAvatarSettings();
            } catch (error) {
                this.avatarError = '保存失败，浏览器存储空间不足，请更换图片后重试。';
            }
        },
        logout() {
            this.closeUserMenu();
            this.showAvatarModal = false;
            this.currentUser = null;
            sessionStorage.removeItem('currentUser');
            this.$router.push('/login');
        }
    }
});