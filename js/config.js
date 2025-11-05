const API_BASE = 'http://localhost:4000/api';

// Check if API is reachable
async function checkAPI() {
  try {
    const response = await fetch(API_BASE + '/auth/ping');
    return response.ok;
  } catch (error) {
    console.error('API connection error:', error);
    return false;
  }
}

// Enhanced auth header function with validation
function authHeader() {
  const token = localStorage.getItem('token');
  if (!token) return {};
  
  try {
    // Basic JWT validation (check if it's a valid format)
    const parts = token.split('.');
    if (parts.length !== 3) {
      console.warn('Invalid token format detected');
      localStorage.removeItem('token');
      return {};
    }
    return { 'Authorization': 'Bearer ' + token };
  } catch (error) {
    console.error('Token validation error:', error);
    localStorage.removeItem('token');
    return {};
  }
}
