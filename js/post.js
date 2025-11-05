const urlParams = new URLSearchParams(window.location.search);
const id = urlParams.get('id');
async function load(){
  const res = await fetch(API_BASE + '/posts/' + id);
  const data = await res.json();
  const p = data.post;
  document.getElementById('title').innerText = p.title;
  document.getElementById('meta').innerText = 'By ' + p.author.username + ' · ' + new Date(p.createdAt).toLocaleString();
  document.getElementById('content').innerHTML = p.content;
  document.getElementById('likeCount').innerText = p.likes.length;
  document.getElementById('dislikeCount').innerText = p.dislikes.length;
  const cm = document.getElementById('comments');
  cm.innerHTML = '';
  // determine current user id from token (if present)
  function getUserIdFromToken(){
    const t = localStorage.getItem('token');
    if(!t) return null;
    try{
      const payload = t.split('.')[1];
      // base64url -> base64
      const b64 = payload.replace(/-/g,'+').replace(/_/g,'/');
      const json = atob(b64);
      const obj = JSON.parse(json);
      return obj.id || obj.userId || null;
    }catch(e){ return null; }
  }
  const curId = getUserIdFromToken();
  data.comments.forEach(c=>{
    const d = document.createElement('div');
    d.className = 'mb-3 p-3 bg-white rounded-3';
    const authorName = c.author && (c.author.username || c.author.name) || 'anon';
    const authorId = c.author && (c.author._id || c.author.id || c.author) || null;
    d.innerHTML = `
      <div class="d-flex justify-content-between align-items-start">
        <div><b>${authorName}</b><div class="text-muted" style="font-size:.9rem">${new Date(c.createdAt).toLocaleString()}</div></div>
        <div id="comment-actions-${c._id}"></div>
      </div>
      <div class="mt-2">${c.text}</div>
      <div class="mt-2 d-flex align-items-center gap-2">
        <button class="btn btn-sm btn-outline-primary like-btn" data-comment-id="${c._id}" title="${curId ? 'Like this comment' : 'Login to like comments'}">
          <i class="bi bi-heart${c.likes && c.likes.includes(curId) ? '-fill' : ''} me-1"></i>
          <span class="like-count">${c.likeCount || 0}</span>
        </button>
      </div>
    `;
    cm.appendChild(d);
    // Add like button click handler
    const likeBtn = d.querySelector('.like-btn');
    if (likeBtn) {
      // Check if user has already liked this comment
      const isLiked = c.likes && c.likes.includes(curId);
      if (isLiked) {
        likeBtn.classList.remove('btn-outline-primary');
        likeBtn.classList.add('btn-primary');
      }

      likeBtn.addEventListener('click', async () => {
        try {
          if (!localStorage.getItem('token')) {
            alert('Please login to like comments');
            return;
          }
          
          const commentId = likeBtn.dataset.commentId;
          const res = await fetch(API_BASE + '/comments/' + commentId + '/like', {
            method: 'POST',
            headers: authHeader()
          });
          
          if (res.ok) {
            const data = await res.json();
            const countSpan = likeBtn.querySelector('.like-count');
            if (countSpan) {
              countSpan.textContent = data.likeCount;
            }
            
            // Toggle active state
            if (data.liked) {
              likeBtn.classList.remove('btn-outline-primary');
              likeBtn.classList.add('btn-primary');
              likeBtn.classList.add('active');
            } else {
              likeBtn.classList.add('btn-outline-primary');
              likeBtn.classList.remove('btn-primary');
              likeBtn.classList.remove('active');
            }
          }
        } catch (err) {
          console.error('Error toggling like:', err);
          alert('Failed to like comment. Please try again.');
        }
      });
    }

    // if current user is the author, show delete button
    if(curId && authorId && curId.toString() === authorId.toString()){
      const act = document.getElementById('comment-actions-' + c._id);
      const btn = document.createElement('button');
      btn.className = 'btn btn-sm btn-outline-danger';
      btn.innerText = 'Delete';
      btn.addEventListener('click', async ()=>{
        if(!confirm('Delete this comment?')) return;
        try{
          const res = await fetch(API_BASE + '/comments/' + c._id, { method: 'DELETE', headers: authHeader() });
          
          // Add click handler for like button
          const likeBtn = d.querySelector('.like-btn');
          if (likeBtn) {
            likeBtn.addEventListener('click', async () => {
              try {
                if (!localStorage.getItem('token')) {
                  alert('Please login to like comments');
                  return;
                }
                
                const commentId = likeBtn.dataset.commentId;
                const res = await fetch(API_BASE + '/comments/' + commentId + '/like', {
                  method: 'POST',
                  headers: authHeader()
                });
                
                if (res.ok) {
                  const data = await res.json();
                  const countSpan = likeBtn.querySelector('.like-count');
                  if (countSpan) {
                    countSpan.textContent = data.likeCount;
                  }
                  
                  // Toggle active state
                  if (data.liked) {
                    likeBtn.classList.add('active');
                    likeBtn.classList.remove('btn-outline-primary');
                    likeBtn.classList.add('btn-primary');
                  } else {
                    likeBtn.classList.remove('active');
                    likeBtn.classList.add('btn-outline-primary');
                    likeBtn.classList.remove('btn-primary');
                  }
                }
              } catch (err) {
                console.error('Error toggling like:', err);
              }
            });
          }
          if(res.ok){
            load();
            return;
          }
          // try to parse JSON error body, fallback to status text
          let errBody = null;
          try{ errBody = await res.json(); } catch(e) { /* ignore */ }
          console.error('Delete failed', res.status, errBody);
          alert((errBody && (errBody.message || errBody.error)) || ('Delete failed: ' + res.statusText + ' (' + res.status + ')'));
        }catch(networkErr){
          console.error('Network error while deleting comment', networkErr);
          alert('Network error while deleting comment — check server/CORS and your network console');
        }
      });
      act.appendChild(btn);
    }
  });
}
document.getElementById('likeBtn').addEventListener('click', async ()=>{
  await fetch(API_BASE + '/posts/' + id + '/like',{method:'POST', headers: authHeader()});
  load();
});
document.getElementById('dislikeBtn').addEventListener('click', async ()=>{
  await fetch(API_BASE + '/posts/' + id + '/dislike',{method:'POST', headers: authHeader()});
  load();
});
document.getElementById('addComment').addEventListener('click', async ()=>{
  const text = document.getElementById('commentText').value;
  if(!text || !text.trim()) return alert('Enter a comment');
  await fetch(API_BASE + '/comments',{method:'POST', headers: Object.assign({'Content-Type':'application/json'}, authHeader()), body: JSON.stringify({postId:id, text})});
  document.getElementById('commentText').value = '';
  load();
});
load();
