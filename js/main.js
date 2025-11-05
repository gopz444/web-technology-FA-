async function loadPosts(){
  const res = await fetch(API_BASE + '/posts');
  const posts = await res.json();
  const container = document.getElementById('posts');
  container.innerHTML = '';
  // create post columns and stagger animation on each
  posts.forEach((p, i) => {
    const col = document.createElement('div');
    col.className = 'col-12 mb-4';
    col.innerHTML = `
      <div class='card p-4'>
        <h3>${p.title}</h3>
        <div class="text-muted mb-3">by ${p.author.username} · ${new Date(p.createdAt).toLocaleString()}</div>
        <p class="mb-4" style="color: #666">${p.content.slice(0,200)}...</p>
        <div>
          <a class='read-btn' href='post.html?id=${p._id}'>Read</a>
        </div>
      </div>
    `;
    // Add a slight delay to each card for a staggered entrance
    col.style.opacity = '0';
    col.style.transform = 'translateY(20px)';
    col.style.transition = 'all 0.3s ease';
    container.appendChild(col);
    
    setTimeout(() => {
      col.style.opacity = '1';
      col.style.transform = 'translateY(0)';
    }, i * 100);
  });
}

function updateAuthUI(){
  const token = localStorage.getItem('token');
  const btnLogin = document.getElementById('btn-login');
  const btnLogout = document.getElementById('btn-logout');
  const btnNew = document.getElementById('btn-new');
  if(btnLogin) btnLogin.classList.toggle('d-none', !!token);
  if(btnLogout) btnLogout.classList.toggle('d-none', !token);
  // show New Post only to logged-in users
  if(btnNew) btnNew.classList.toggle('d-none', !token);
}

// wire nav buttons safely (some pages may not have them)
const btnNew = document.getElementById('btn-new');
const btnLogin = document.getElementById('btn-login');
const btnLogout = document.getElementById('btn-logout');
if(btnNew) btnNew.addEventListener('click', ()=> location.href='editor.html');
if(btnLogin) btnLogin.addEventListener('click', ()=> location.href='login.html');
if(btnLogout) btnLogout.addEventListener('click', ()=>{
  // client-side logout: remove token and refresh UI
  localStorage.removeItem('token');
  updateAuthUI();
  // redirect to home
  location.href = 'index.html';
});

updateAuthUI();

loadPosts();
