const form = document.getElementById('postForm');
const input = document.getElementById('postText');
const feed = document.getElementById('feedList');
const count = document.getElementById('charCount');
const STORAGE_KEY = 'ay-media-demo-posts-v1';

document.getElementById('year').textContent = new Date().getFullYear();
input.addEventListener('input', () => count.textContent = input.value.length);

function readPosts() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}
function savePosts(posts) { localStorage.setItem(STORAGE_KEY, JSON.stringify(posts)); }

function renderPosts() {
  const posts = readPosts();
  feed.innerHTML = '';
  if (!posts.length) {
    feed.innerHTML = '<div class="empty">No posts yet. Be the first to share an idea.</div>';
    return;
  }
  posts.forEach(post => {
    const card = document.createElement('article');
    card.className = 'post';
    const head = document.createElement('div');
    head.className = 'post-head';
    const avatar = document.createElement('div');
    avatar.className = 'mini-avatar';
    avatar.textContent = 'AY';
    const identity = document.createElement('div');
    const name = document.createElement('b');
    name.textContent = 'AY Media member';
    const date = document.createElement('small');
    date.textContent = new Date(post.createdAt).toLocaleString();
    identity.append(name, date);
    head.append(avatar, identity);
    const body = document.createElement('p');
    body.textContent = post.text;
    const like = document.createElement('button');
    like.className = 'like-btn' + (post.liked ? ' liked' : '');
    like.type = 'button';
    like.textContent = post.liked ? '♥ Liked' : '♡ Like';
    like.addEventListener('click', () => {
      const current = readPosts();
      const item = current.find(p => p.id === post.id);
      if (item) item.liked = !item.liked;
      savePosts(current);
      renderPosts();
    });
    card.append(head, body, like);
    feed.append(card);
  });
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  const posts = readPosts();
  posts.unshift({ id: Date.now().toString(), text, createdAt: Date.now(), liked: false });
  savePosts(posts.slice(0, 50));
  input.value = '';
  count.textContent = '0';
  renderPosts();
});
document.getElementById('themeBtn').addEventListener('click', () => {
  document.body.classList.toggle('light');
});
renderPosts();
