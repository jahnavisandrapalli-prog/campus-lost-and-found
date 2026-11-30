import { apiRequest, getToken } from './api.js';
import { initNavbar } from './notifications.js';

if (!getToken()) window.location.href = '/login.html';
initNavbar();

const reportForm = document.getElementById('report-form');
const alertBox = document.getElementById('report-alert');

reportForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const payload = {
      type: document.getElementById('type').value,
      title: document.getElementById('title').value,
      category: document.getElementById('category').value,
      location: document.getElementById('location').value,
      date: document.getElementById('date').value,
      description: document.getElementById('description').value,
      imageUrl: document.getElementById('imageUrl').value
    };

    await apiRequest('/items', 'POST', payload);
    alertBox.textContent = 'Item reported successfully! Redirecting...';
    alertBox.className = 'alert success';
    setTimeout(() => window.location.href = '/dashboard.html', 1200);
  } catch (err) {
    alertBox.textContent = err.message;
    alertBox.className = 'alert error';
  }
});
