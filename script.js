function settingsMenuClick() {
    document.querySelector('.dropdownmenu').classList.toggle('dropdownmenu-height');
}

function triggerMediaInput() {
    document.getElementById('mediaInput').click();
}

function toggleChatDropdown() {
    const chat = document.getElementById('chatDropdown');
    chat.style.display = (chat.style.display === 'flex') ? 'none' : 'flex';
}

document.getElementById('mediaInput').addEventListener('change', function() {
    const preview = document.getElementById('mediaPreview');
    const file = this.files[0];
    preview.innerHTML = '';

    if (!file) return;

    const url = URL.createObjectURL(file);
    preview.innerHTML = file.type.startsWith('image/') ?
        `<img src="${url}">` :
        `<video src="${url}" controls></video>`;
});

function savePostToStorage(post, replace = false) {
    let posts = JSON.parse(localStorage.getItem('userPosts') || '[]');

    if (replace) {
        posts = posts.map(p => (p.id === post.id ? post : p));
    } else {
        posts.unshift(post);
    }

    localStorage.setItem('userPosts', JSON.stringify(posts));
}

function deletePostFromStorage(postId) {
    const posts = JSON.parse(localStorage.getItem('userPosts') || '[]');
    const updated = posts.filter(post => post.id !== postId);
    localStorage.setItem('userPosts', JSON.stringify(updated));
}

function loadSavedPosts() {
    const posts = JSON.parse(localStorage.getItem('userPosts') || '[]');
    posts.forEach(post => renderPost(post, true));
}

function createPost() {
    const text = document.getElementById('postText').value.trim();
    const mediaInput = document.getElementById('mediaInput');
    const file = mediaInput.files[0];

    if (!text && !file) {
        alert("Post cannot be empty!");
        return;
    }

    const id = Date.now();
    const timestamp = new Date().toLocaleString();

    const post = {
        id,
        text,
        media: null,
        mediaType: null,
        timestamp,
        likes: 0,
        comments: []
    };

    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            post.media = e.target.result;
            post.mediaType = file.type.startsWith('image/') ? 'image' : 'video';
            savePostToStorage(post);
            renderPost(post, true);
        };
        reader.readAsDataURL(file);
    } else {
        savePostToStorage(post);
        renderPost(post, true);
    }

    document.getElementById('postText').value = '';
    mediaInput.value = '';
    document.getElementById('mediaPreview').innerHTML = '';
}

function renderPost(post, insertAtTop = true) {
    const postContainer = document.createElement('div');
    postContainer.className = 'post_container';
    postContainer.setAttribute('data-id', post.id);

    const mediaHTML = post.media ?
        (post.mediaType === 'image' ?
            `<img src="${post.media}" class="postimg">` :
            `<video src="${post.media}" class="postimg" controls></video>`) :
        '';

    postContainer.innerHTML = `
        <div class="post-header">
            <div class="user_prof">
                <img src="/images/453178253_471506465671661_2781666950760530985_n.png" alt="Profile Picture">
                <div>
                    <p>User</p>
                    <span>${post.timestamp}</span>
                </div>
            </div>
            <div class="post-options">
                <i class="fas fa-trash delete-post-btn" title="Delete Post"></i>
            </div>
        </div>
        <p class="post_content">${post.text}</p>
        ${mediaHTML}
        <div class="post_reacts">
            <div class="reactions"><span><i class="fas fa-thumbs-up"></i> <span class="like-count">${post.likes}</span></span></div>
            <div class="comment-share-count"><span class="comment-count">${post.comments.length} comments</span><span>0 shares</span></div>
        </div>
        <div class="post-actions">
            <div class="activity_icons">
                <div class="like_button" data-liked="false">
                    <i class="far fa-thumbs-up"></i><span>Like</span>
                </div>
                <div class="comment_button"><i class="far fa-comment"></i><span>Comment</span></div>
                <div class="share-button"><i class="far fa-share-square"></i><span>Share</span></div>
            </div>
        </div>
        <div class="comment_section">
            <div class="comment-input-container">
                <img src="/images/453178253_471506465671661_2781666950760530985_n.png" alt="Profile Picture">
                <div class="comment-input-wrapper">
                    <input type="text" class="comment_input" placeholder="Write a comment...">
                    <div class="comment-actions">
                        <i class="far fa-smile"></i>
                        <i class="fas fa-camera"></i>
                        <i class="far fa-paper-plane submit_comment_btn"></i>
                    </div>
                </div>
            </div>
            <div class="comments_list">
                ${post.comments.map(c => `
                    <div class="user_prof">
                        <img src="/images/453178253_471506465671661_2781666950760530985_n.png"><p>${c}</p>
                    </div>`).join('')}
            </div>
        </div>
    `;

    const mainContent = document.querySelector('.main_content');
    const storiesContainer = document.querySelector('.stories-container');
    const nextElem = storiesContainer.nextElementSibling;
    mainContent.insertBefore(postContainer, nextElem || null);
}

document.addEventListener('click', function (e) {
    const likeBtn = e.target.closest('.like_button');
    if (likeBtn) {
        const postElem = likeBtn.closest('.post_container');
        const icon = likeBtn.querySelector('i');
        const countSpan = postElem.querySelector('.like-count');
        const postId = parseInt(postElem.getAttribute('data-id'));
        let count = parseInt(countSpan.textContent);
        const liked = likeBtn.getAttribute('data-liked') === 'true';

        const posts = JSON.parse(localStorage.getItem('userPosts') || '[]');
        const post = posts.find(p => p.id === postId);

        if (!liked) {
            icon.classList.replace('far', 'fas');
            count++;
            likeBtn.setAttribute('data-liked', 'true');
        } else {
            icon.classList.replace('fas', 'far');
            count--;
            likeBtn.setAttribute('data-liked', 'false');
        }

        countSpan.textContent = count;
        if (post) {
            post.likes = count;
            savePostToStorage(post, true);
        }
    }

    // DELETE POST
    if (e.target.classList.contains('delete-post-btn')) {
        const postElem = e.target.closest('.post_container');
        const postId = parseInt(postElem.getAttribute('data-id'));
        postElem.remove();
        deletePostFromStorage(postId);
    }

    // COMMENT SUBMIT
    if (e.target.classList.contains('submit_comment_btn')) {
        const postElem = e.target.closest('.post_container');
        const postId = parseInt(postElem.getAttribute('data-id'));
        const input = postElem.querySelector('.comment_input');
        const text = input.value.trim();
        const list = postElem.querySelector('.comments_list');
        const countSpan = postElem.querySelector('.comment-count');

        if (text) {
            const comment = document.createElement('div');
            comment.className = 'user_prof';
            comment.innerHTML = `
                <img src="/images/453178253_471506465671661_2781666950760530985_n.png"><p>${text}</p>
            `;
            list.appendChild(comment);

            let count = parseInt(countSpan.textContent) || 0;
            countSpan.textContent = `${count + 1} comments`;
            input.value = '';

            const posts = JSON.parse(localStorage.getItem('userPosts') || '[]');
            const post = posts.find(p => p.id === postId);
            if (post) {
                post.comments.push(text);
                savePostToStorage(post, true);
            }
        }
    }
});

const backToTopBtn = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
    backToTopBtn.classList.toggle('visible', window.scrollY > 200);
});
backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

window.addEventListener('DOMContentLoaded', loadSavedPosts);