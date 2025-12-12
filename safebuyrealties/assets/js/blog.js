// BLOG.JS — SafeBuy Realties Blog Functionality (Extracted from index.html + Enhanced)
// Handles search, category filtering, and interactions

document.addEventListener('DOMContentLoaded', () => {
  console.log('SafeBuy Blog Loaded — Ready for premium interactions');

  // === EXTRACTED SEARCH FUNCTION ===
  const searchForm = document.querySelector('.search-form');
  const searchInput = document.getElementById('search-input');
  const posts = document.querySelectorAll('.post-card');

  function searchPosts(e) {
    e.preventDefault();
    const query = searchInput.value.toLowerCase().trim();
    posts.forEach(post => {
      const title = post.querySelector('.post-title').textContent.toLowerCase();
      const excerpt = post.querySelector('.post-excerpt').textContent.toLowerCase();
      const visible = title.includes(query) || excerpt.includes(query);
      post.style.display = visible ? 'block' : 'none';
    });
  }

  if (searchForm) {
    searchForm.addEventListener('submit', searchPosts);
  }

  // === ENHANCED LIVE SEARCH (on typing) ===
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      posts.forEach(post => {
        const title = post.querySelector('.post-title').textContent.toLowerCase();
        const excerpt = post.querySelector('.post-excerpt').textContent.toLowerCase();
        const visible = title.includes(query) || excerpt.includes(query) || query === '';
        post.style.opacity = visible ? '1' : '0.5';
        post.style.transform = visible ? 'scale(1)' : 'scale(0.98)';
      });
    });
  }

  // === EXTRACTED CATEGORY FILTER SIMULATION ===
  document.querySelectorAll('.categories-list a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Filtering by category... (Demo — full version in admin panel)');
    });
  });

  // === ENHANCED HOVER EFFECTS (premium polish) ===
  posts.forEach(post => {
    post.addEventListener('mouseenter', () => {
      post.style.transform = 'translateY(-8px) scale(1.02)';
    });
    post.addEventListener('mouseleave', () => {
      post.style.transform = 'translateY(0) scale(1)';
    });
  });

  // === PAGINATION CLICK HANDLER (demo) ===
  document.querySelectorAll('.page-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.page-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      alert('Loading page ' + btn.textContent + ' (Demo)');
    });
  });

  // === SHARE BUTTONS (future-ready) ===
  document.querySelectorAll('.post-link').forEach(link => {
    link.addEventListener('click', () => {
      if (link.href.includes('blog-single')) {
        console.log('Tracking click:', link.href);
        // Future: gtag('event', 'blog_click', { 'post': link.href });
      }
    });
  });
});