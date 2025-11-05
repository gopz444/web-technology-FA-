document.getElementById('save').addEventListener('click', async ()=>{
  const title = document.getElementById('title').value;
  const content = document.getElementById('content').value;
  const tags = document.getElementById('tags').value.split(',').map(t=>t.trim()).filter(Boolean);
  const res = await fetch(API_BASE + '/posts', {
    method:'POST',
    headers: Object.assign({'Content-Type':'application/json'}, authHeader()),
    body: JSON.stringify({title, content, tags})
  });
  if(res.ok) location.href='index.html';
  else alert('Error: ' + (await res.text()));
});
