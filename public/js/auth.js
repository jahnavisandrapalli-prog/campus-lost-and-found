import { apiRequest } from './api.js';
import { initNavbar } from './notifications.js';

initNavbar();

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const alertBox = document.getElementById('auth-alert');

function showAlert(msg, type) {
  alertBox.textContent = msg;
  alertBox.className = `alert ${type}`;
}

document.getElementById('show-login').addEventListener('click', () => {
  loginForm.style.display = 'block';
  registerForm.style.display = 'none';
  alertBox.className = 'alert';
});

document.getElementById('show-register').addEventListener('click', () => {
  loginForm.style.display = 'none';
  registerForm.style.display = 'block';
  alertBox.className = 'alert';
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const data = await apiRequest('/auth/login', 'POST', { email, password });

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    window.location.href = data.user.role === 'admin' ? '/admin.html' : '/dashboard.html';
  } catch (err) {
    showAlert(err.message, 'error');
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    await apiRequest('/auth/register', 'POST', { name, email, password });

    showAlert('Registration successful! Please log in now.', 'success');
    registerForm.reset();
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
  } catch (err) {
    showAlert(err.message, 'error');
  }
});
