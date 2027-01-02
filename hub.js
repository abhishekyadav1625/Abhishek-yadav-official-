
/* ==========================================
   AY MEDIA HUB — SOCIAL ENGINE 2.0
   Voice That Roars | Ideas. People. Future.
========================================== */

const AY = {
  version: "2.0",
  name: "AY Media",
  tagline: "Voice That Roars",
  user: null,
  posts: [],
  following: new Set(),

  init() {
    this.load();
    this.render();
    this.bindEvents();
    console.log("AY Media Hub initialized");
  },

  load() {
    try {
      this.posts = JSON.parse(
        localStorage.getItem("ay_posts") || "[]"
      );
      this.following = new Set(
        JSON.parse(localStorage.getItem("ay_following") || "[]")
      );
    } catch (error) {
      this.posts = [];
      this.following = new Set();
    }
  },

  save() {
    localStorage.setItem("ay_posts", JSON.stringify(this.posts));
    localStorage.setItem(
      "ay_following",
      JSON.stringify([...this.following])
    );
  },

  createPost(text, image = "") {
    if (!text.trim() && !image) return;

    const post = {
      id: Date.now(),
      author: this.user || "AY Media Member",
      text: text.trim(),
      image,
      likes: [],
      comments: [],
      date: new Date().toISOString()
    };

    this.posts.unshift(post);
    this.save();
    this.render();
  },

  likePost(id) {
    const post = this.posts.find(p => p.id === id);
    if (!post) return;

    const user = this.user || "Guest";
    const index = post.likes.indexOf(user);

    if (index === -1) post.likes.push(user);
    else post.likes.splice(index, 1);

    this.save();
    this.render();
  },

  commentPost(id, comment) {
    const post = this.posts.find(p => p.id === id);
    if (!post || !comment.trim()) return;

    post.comments.push({
      author: this.user || "Guest",
      text: comment.trim(),
      date: new Date().toISOString()
    });

    this.save();
    this.render();
  },

  follow(name) {
    if (this.following.has(name)) {
      this.following.delete(name);
    } else {
      this.following.add(name);
    }

    this.save();
    this.render();
  },

  render() {
    const feed = document.getElementById("ay-feed");
    const count = document.getElementById("ay-post-count");
    const followers = document.getElementById("ay-following-count");

    if (count) count.textContent = this.posts.length;
    if (followers) followers.textContent = this.following.size;

    if (!feed) return;

    feed.innerHTML = this.posts.length
      ? this.posts.map(post => `
        <article class="ay-post" data-id="${post.id}">
          <div class="ay-post-header">
            <div class="ay-avatar">
              ${this.escape(post.author.charAt(0).toUpperCase())}
            </div>
            <div>
              <strong>${this.escape(post.author)}</strong>
              <small>${new Date(post.date).toLocaleString()}</small>
            </div>
          </div>

          <p>${this.escape(post.text)}</p>

          ${post.image ? `
            <img class="ay-post-image"
                 src="${this.escape(post.image)}"
                 alt="Community post image">
          ` : ""}

          <div class="ay-post-actions">
            <button data-like="${post.id}">
              ♥ ${post.likes.length}
            </button>
            <button data-comment="${post.id}">
              Comments ${post.comments.length}
            </button>
          </div>

          <div class="ay-comments">
            ${post.comments.map(c => `
              <p><strong>${this.escape(c.author)}:</strong>
              ${this.escape(c.text)}</p>
            `).join("")}
          </div>

          <form data-comment-form="${post.id}">
            <input name="comment"
                   placeholder="Write a comment..."
                   maxlength="500" required>
            <button type="submit">Send</button>
          </form>
        </article>
      `).join("")
      : `<div class="ay-empty">
          <h3>Your community starts here.</h3>
          <p>Share your first idea with AY Media.</p>
        </div>`;
  },

  escape(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  },

  bindEvents() {
    const feed = document.getElementById("ay-feed");

    if (feed && !feed.dataset.ayBound) {
      feed.dataset.ayBound = "true";

      feed.addEventListener("click", event => {
        const like = event.target.closest("[data-like]");
        if (like) this.likePost(Number(like.dataset.like));
      });

      feed.addEventListener("submit", event => {
        const form = event.target.closest("[data-comment-form]");
        if (!form) return;

        event.preventDefault();
        this.commentPost(
          Number(form.dataset.commentForm),
          new FormData(form).get("comment")
        );
      });
    }

    const postForm = document.getElementById("ay-post-form");

    if (postForm && !postForm.dataset.ayBound) {
      postForm.dataset.ayBound = "true";

      postForm.addEventListener("submit", event => {
        event.preventDefault();
        const data = new FormData(postForm);

        this.createPost(
          data.get("text") || "",
          data.get("image") || ""
        );

        postForm.reset();
      });
    }
  }
};

window.AY = AY;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => AY.init());
} else {
  AY.init();
}
