import { apiRequest, getCurrentUser } from './api.js';
import { initNavbar } from './notifications.js';

const user = getCurrentUser();
if (!user || user.role !== 'admin') {
  alert('Admin access only');
  window.location.href = '/index.html';
}
initNavbar();

async function loadAdminData() {
  // Stats
  const stats = await apiRequest('/admin/stats');
  document.getElementById('stat-total').textContent = stats.totalItems;
  document.getElementById('stat-open').textContent = stats.openItems;
  document.getElementById('stat-resolved').textContent = stats.resolvedItems;
  document.getElementById('stat-pending').textContent = stats.pendingClaims;
  document.getElementById('stat-users').textContent = stats.totalUsers;

  // All Claims
  const claims = await apiRequest('/claims/all');
  document.getElementById('admin-claims-body').innerHTML = claims.map(c => `
    <tr>
      <td>${c.item ? c.item.title : 'Deleted'}</td>
      <td>${c.claimant ? c.claimant.name : 'Unknown'}</td>
      <td>${c.proofDescription}</td>
      <td><strong>${c.status.toUpperCase()}</strong></td>
      <td>
        ${c.status === 'pending' ? `
          <button class="btn btn-sm btn-success admin-claim-btn" data-id="${c._id}" data-status="approved">Approve</button>
          <button class="btn btn-sm btn-danger admin-claim-btn" data-id="${c._id}" data-status="rejected">Reject</button>
        ` : 'Completed'}
      </td>
    </tr>
  `).join('');

  document.querySelectorAll('.admin-claim-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      await apiRequest(`/claims/${btn.dataset.id}`, 'PATCH', { status: btn.dataset.status });
      loadAdminData();
    });
  });

  // All Items
  const items = await apiRequest('/items');
  document.getElementById('admin-items-body').innerHTML = items.map(i => `
    <tr>
      <td>${i.title}</td>
      <td>${i.type.toUpperCase()}</td>
      <td>${i.category}</td>
      <td>${i.reportedBy ? i.reportedBy.name : 'Unknown'}</td>
      <td>${i.status.toUpperCase()}</td>
      <td>
        <button class="btn btn-sm btn-danger admin-del-btn" data-id="${i._id}">Delete</button>
      </td>
    </tr>
  `).join('');

  document.querySelectorAll('.admin-del-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Permanently delete item?')) {
        await apiRequest(`/items/${btn.dataset.id}`, 'DELETE');
        loadAdminData();
      }
    });
  });
}

loadAdminData();
