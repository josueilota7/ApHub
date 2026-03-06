document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação
    const user = checkAuth();
    if (!user) return;

    // Configurar informações do usuário
    document.body.setAttribute('data-role', user.role);
    document.getElementById('userName').textContent = user.name;

    // Configurar tema
    setupTheme();

    // Configurar funcionalidades da rede social
    setupSocialFeatures();

    // Configurar navegação da barra lateral
    setupSidebarNavigation();

    // Menu mobile: abrir/fechar nav com botão
    setupMobileNav();

    // Configurar botão de logout
    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
});

// Configurar tema
function setupTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', currentTheme);

    themeToggle.addEventListener('click', () => {
        const newTheme = document.body.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeButton(newTheme);
    });
}

// Atualizar botão de tema
function updateThemeButton(theme) {
    const themeIcon = document.getElementById('themeToggle').querySelector('i');
    const themeText = document.getElementById('themeToggle').querySelector('span');
    
    themeIcon.className = 'uil uil-sun';
    themeText.textContent = theme === 'light' ? 'Tema Escuro' : 'Tema Claro';
}

// Fechar menu mobile (usado pelo overlay, botão fechar e links da nav)
function closeNav() {
    document.body.classList.remove('nav-open');
    const btnMenu = document.getElementById('btnMenuMobile');
    const overlay = document.getElementById('navOverlay');
    if (btnMenu) btnMenu.setAttribute('aria-expanded', 'false');
    if (overlay) overlay.setAttribute('aria-hidden', 'true');
}

// Configurar navegação da barra lateral
function setupSidebarNavigation() {
    const navLinks = document.querySelectorAll('.left-sidebar nav a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            closeNav();
        });
    });
}

// Menu mobile: botão abre/fecha nav; overlay fecha nav
function setupMobileNav() {
    const btnMenu = document.getElementById('btnMenuMobile');
    const btnFechar = document.getElementById('btnFecharNav');
    const overlay = document.getElementById('navOverlay');

    function openNav() {
        document.body.classList.add('nav-open');
        if (btnMenu) btnMenu.setAttribute('aria-expanded', 'true');
        if (overlay) overlay.setAttribute('aria-hidden', 'false');
    }

    if (btnMenu) btnMenu.addEventListener('click', function () {
        if (document.body.classList.contains('nav-open')) closeNav();
        else openNav();
    });
    if (btnFechar) btnFechar.addEventListener('click', closeNav);
    if (overlay) overlay.addEventListener('click', closeNav);

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && document.body.classList.contains('nav-open')) closeNav();
    });
}

// Configurar funcionalidades da rede social
function setupSocialFeatures() {
    // Configurar criação de posts
    setupCreatePost();

    // Configurar interações com posts
    setupPostInteractions();

    // Carregar posts mockados
    loadMockPosts();
}

// Configurar criação de posts
function setupCreatePost() {
    const createPostForm = document.querySelector('.create-post');
    const postInput = createPostForm.querySelector('textarea');
    const postButton = createPostForm.querySelector('.post-btn');

    postButton.addEventListener('click', () => {
        const content = postInput.value.trim();
        if (content) {
            createPost(content);
            postInput.value = '';
        }
    });
}

// Criar novo post
function createPost(content) {
    const user = JSON.parse(localStorage.getItem('userSession'));
    const post = {
        id: Date.now(),
        author: user.name,
        foto: user.foto,
        content: content,
        timestamp: new Date().toISOString(),
        likes: 0,
        comments: []
    };

    // Adicionar post ao início do feed
    const postsContainer = document.querySelector('.posts');
    const postElement = createPostElement(post);
    postsContainer.insertBefore(postElement, postsContainer.firstChild);
}

// Criar elemento de post
function createPostElement(post) {
    const article = document.createElement('article');
    article.className = 'post';
    article.setAttribute('data-post-id', post.id);

    article.innerHTML = `
        <div class="post-header">
            <img src="${post.foto}" class="user-avatar">
            <div class="post-info">
                <h3>${post.author}</h3>
                <span class="post-time">${formatTimestamp(post.timestamp)}</span>
            </div>
        </div>
        <div class="post-content">
            <p>${post.content}</p>
        </div>
        <div class="post-actions">
            <button class="like-btn"><i class="uil uil-heart"></i> (${post.likes})</button>
            <button class="comment-btn uil uil-comment-dots"></button>
            <button class="share-btn uil uil-share-alt"></button>
        </div>
        <div class="comments"></div>
    `;

    return article;
}

// Configurar interações com posts
function setupPostInteractions() {
    document.addEventListener('click', (e) => {
        if (e.target.matches('.like-btn')) {
            handleLike(e.target);
        } else if (e.target.matches('.comment-btn')) {
            handleComment(e.target);
        } else if (e.target.matches('.share-btn')) {
            handleShare(e.target);
        }
    });
}

// Manipular curtidas
function handleLike(button) {
    const isLiked = button.classList.contains('liked');
    const icon = button.querySelector('i');
    
    if (isLiked) {
        // Remover curtida
        button.classList.remove('liked');
        icon.classList.remove('liked');
        const currentLikes = parseInt(button.textContent.match(/\d+/) || 0);
        button.innerHTML = `<i class="uil uil-heart"></i> (${currentLikes - 1})`;
    } else {
        // Adicionar curtida
        button.classList.add('liked');
        icon.classList.add('liked');
        const currentLikes = parseInt(button.textContent.match(/\d+/) || 0);
        button.innerHTML = `<i class="uil uil-heart"></i> (${currentLikes + 1})`;
    }
}

// Manipular comentários
function handleComment(button) {
    const post = button.closest('.post');
    const commentsSection = post.querySelector('.comments');
    
    // Criar campo de comentário se não existir
    if (!post.querySelector('.comment-input')) {
        const commentForm = document.createElement('div');
        commentForm.className = 'comment-form';
        commentForm.innerHTML = `
            <div class="comment">
                <img src="./img/user.avif" alt="Sua foto" class="user-avatar">
                <div class="comment-input">
                    <input type="text" placeholder="Escreva um comentário...">
                    <button class="send-comment">Enviar</button>
                </div>
            </div>
        `;

        commentsSection.insertBefore(commentForm, commentsSection.firstChild);

        const input = commentForm.querySelector('input');
        const sendButton = commentForm.querySelector('.send-comment');

        sendButton.addEventListener('click', () => {
            const content = input.value.trim();
            if (content) {
                addComment(commentsSection, content);
                input.value = '';
            }
        });
    }
}

// Adicionar comentário
function addComment(commentsSection, content) {
    const user = JSON.parse(localStorage.getItem('userSession'));
    const commentElement = document.createElement('div');
    commentElement.className = 'comment';
    commentElement.innerHTML = `
        <img src="./img/user.avif" alt="Foto do comentarista" class="user-avatar">
        <div class="comment-content">
            <h4>${user.name}</h4>
            <p>${content}</p>
        </div>
    `;

    commentsSection.insertBefore(commentElement, commentsSection.querySelector('.comment-form').nextSibling);
}

// Manipular compartilhamentos
function handleShare(button) {
    const post = button.closest('.post');
    const postContent = post.querySelector('.post-content').textContent;
    
    // Simular compartilhamento
    alert('Post compartilhado: ' + postContent);
}

// Formatar timestamp
function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Agora mesmo';
    if (minutes < 60) return `${minutes} minutos atrás`;
    if (hours < 24) return `${hours} horas atrás`;
    if (days < 30) return `${days} dias atrás`;

    return date.toLocaleDateString();
}

// Carregar posts mockados
function loadMockPosts() {
    const mockPosts = [
        {
            foto: './img/prof-gauss.jpg',
            id: 1,
            author: 'Gauss de Sousa',
            content: 'Acabei de postar as notas da disciplina de TREI! Confiram no dashboard.',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            likes: 5,
            comments: []
        },
        {
            foto: './img/user.avif',
            id: 2,
            author: 'Danilson Panduleny',
            content: 'A segunda edição da feira ETIC se realizará no dia 7 de Junho. <br> Todos podem participar!',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            likes: 3,
            comments: []
        }
    ];

    const postsContainer = document.querySelector('.posts');
    mockPosts.forEach(post => {
        const postElement = createPostElement(post);
        postsContainer.appendChild(postElement);
    });
} 