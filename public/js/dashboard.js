import { apiRequest, getToken } from './api.js';
import { initNavbar, loadNotifications } from './notifications.js';

if (!getToken()) window.location.href = '/login.html';
initNavbar();

async function loadDashboard() {
  // 1. Received claims
  const received = await apiRequest('/claims/received');
  const recBody = document.getElementById('received-claims-body');
  recBody.innerHTML = received.length ? received.map(c => `
    <tr>
      <td>${c.item ? c.item.title : 'Deleted Item'}</td>
      <td>${c.claimant.name} (${c.claimant.email})</td>
      <td>${c.proofDescription}</td>
      <td><strong>${c.status.toUpperCase()}</strong></td>
      <td>
        ${c.status === 'pending' ? `
          <button class="btn btn-sm btn-success review-btn" data-id="${c._id}" data-status="approved">Approve</button>
          <button class="btn btn-sm btn-danger review-btn" data-id="${c._id}" data-status="rejected">Reject</button>
        ` : 'Reviewed'}
      </td>
    </tr>
  `).join('') : '<tr><td colspan="5">No claims received yet.</td></tr>';

  document.querySelectorAll('.review-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      await apiRequest(`/claims/${btn.dataset.id}`, 'PATCH', { status: btn.dataset.status });
      loadDashboard();
      loadNotifications();
    });
  });

  // 2. My items
  const myItems = await apiRequest('/items/my');
  const itemsBody = document.getElementById('my-items-body');
  itemsBody.innerHTML = myItems.length ? myItems.map(i => `
    <tr>
      <td>${i.title}</td>
      <td>${i.type.toUpperCase()}</td>
      <td>${i.location}</td>
      <td>${i.status.toUpperCase()}</td>
      <td>
        ${i.status === 'open' ? `<button class="btn btn-sm resolve-btn" data-id="${i._id}">Mark Resolved</button>` : ''}
        <button class="btn btn-sm btn-danger delete-btn" data-id="${i._id}">Delete</button>
      </td>
    </tr>
  `).join('') : '<tr><td colspan="5">You have not reported any items.</td></tr>';

  document.querySelectorAll('.resolve-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      await apiRequest(`/items/${btn.dataset.id}`, 'PATCH', { status: 'resolved' });
      loadDashboard();
    });
  });

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete this item?')) {
        await apiRequest(`/items/${btn.dataset.id}`, 'DELETE');
        loadDashboard();
      }
    });
  });

  // 3. My submitted claims
  const myClaims = await apiRequest('/claims/my');
  const claimsBody = document.getElementById('my-claims-body');
  claimsBody.innerHTML = myClaims.length ? myClaims.map(c => `
    <tr>
      <td>${c.item ? c.item.title : 'Deleted Item'}</td>
      <td>${c.proofDescription}</td>
      <td><strong>${c.status.toUpperCase()}</strong></td>
    </tr>
  `).join('') : '<tr><td colspan="3">You have not submitted any claims.</td></tr>';
}

loadDashboard();
