// Utility functions
function showAlert(message, type = 'danger') {
  const alert = document.getElementById('alert');
  alert.className = `alert alert-${type} show`;
  alert.innerText = message;
}

function hideAlert() {
  const alert = document.getElementById('alert');
  alert.className = 'alert alert-danger';
}

function validateInput(email, password) {
  if (!email || !password) {
    showAlert('Please fill in all fields');
    return false;
  }
  if (!email.includes('@') || !email.includes('.')) {
    showAlert('Please enter a valid email address');
    return false;
  }
  if (password.length < 6) {
    showAlert('Password must be at least 6 characters long');
    return false;
  }
  return true;
}

// Event listeners
document.getElementById('email').addEventListener('input', hideAlert);
document.getElementById('password').addEventListener('input', hideAlert);

document.getElementById('login').addEventListener('click', async () => {
  try {
    // Check API availability first
    const isAPIAvailable = await checkAPI();
    if (!isAPIAvailable) {
      showAlert('Server is not available. Please try again later.');
      return;
    }

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    
    if (!validateInput(email, password)) return;

    const res = await Promise.race([
      fetch(API_BASE + '/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({email, password})
      }),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 5000)
      )
    ]);

    const data = await res.json();
    
    if (res.ok) {
      localStorage.setItem('token', data.token);
      window.location.href = 'index.html';
    } else {
      showAlert(data.message || data.error || 'Invalid credentials');
    }
  } catch (error) {
    showAlert('Network error. Please try again.');
    console.error('Login error:', error);
  }
});

document.getElementById('register').addEventListener('click', async () => {
  try {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const username = email.split('@')[0];
    
    if (!validateInput(email, password)) return;

    const res = await fetch(API_BASE + '/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({username, email, password})
    });

    const data = await res.json();
    
    if (res.ok) {
      showAlert('Registration successful! You can now login.', 'success');
      document.getElementById('email').value = '';
      document.getElementById('password').value = '';
    } else {
      showAlert(data.message || data.error || 'Registration failed. Email might be already taken.');
    }
  } catch (error) {
    showAlert('Network error. Please try again.');
    console.error('Registration error:', error);
  }
});
