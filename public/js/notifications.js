import { apiRequest, getToken, getCurrentUser, logout } from './api.js';

export function initNavbar() {
  const navLinks = document.getElementById('nav-links');
  if (!navLinks) return;

  const user = getCurrentUser();
  if (user) {
    navLinks.innerHTML = `
      <a href="/index.html">Home</a>
      <a href="/report.html">Report Item</a>
      <a href="/dashboard.html">My Dashboard</a>
      ${user.role === 'admin' ? '<a href="/admin.html">Admin Panel</a>' : ''}
      <div class="notif-wrapper">
        <button class="notif-btn" id="notif-toggle">🔔 <span class="notif-badge" id="notif-count">0</span></button>
        <div class="notif-dropdown" id="notif-dropdown">
          <div class="notif-header">
            <span>Notifications</span>
            <button class="btn-sm btn" id="mark-all-read">Mark all read</button>
          </div>
          <div id="notif-list"><div class="notif-item">Loading...</div></div>
        </div>
      </div>
      <button class="link-btn" id="logout-btn">Logout (${user.name.split(' ')[0]})</button>
    `;

    document.getElementById('logout-btn').addEventListener('click', logout);
    setupNotifications();
  } else {
    navLinks.innerHTML = `
      <a href="/index.html">Home</a>
      <a href="/login.html">Login / Register</a>
    `;
  }
}

async function setupNotifications() {
  const toggleBtn = document.getElementById('notif-toggle');
  const dropdown = document.getElementById('notif-dropdown');
  const markAllBtn = document.getElementById('mark-all-read');

  toggleBtn.addEventListener('click', () => {
    dropdown.classList.toggle('show');
  });

  markAllBtn.addEventListener('click', async () => {
    await apiRequest('/notifications/read-all', 'PATCH');
    loadNotifications();
  });

  await loadNotifications();
}

export async function loadNotifications() {
  if (!getToken()) return;
  try {
    const notifications = await apiRequest('/notifications');
    const unreadCount = notifications.filter(n => !n.isRead).length;
    document.getElementById('notif-count').textContent = unreadCount;

    const list = document.getElementById('notif-list');
    if (notifications.length === 0) {
      list.innerHTML = '<div class="notif-item">No notifications yet.</div>';
      return;
    }

    list.innerHTML = notifications.map(n => `
      <div class="notif-item ${n.isRead ? '' : 'unread'}" data-id="${n._id}">
        <div>${n.message}</div>
        <small style="color:#64748b">${new Date(n.createdAt).toLocaleString()}</small>
      </div>
    `).join('');

    list.querySelectorAll('.notif-item').forEach(el => {
      el.addEventListener('click', async () => {
        const id = el.getAttribute('data-id');
        if (id) {
          await apiRequest(`/notifications/${id}/read`, 'PATCH');
          loadNotifications();
        }
      });
    });
  } catch (err) {
    console.error('Failed to load notifications', err);
  }
}
