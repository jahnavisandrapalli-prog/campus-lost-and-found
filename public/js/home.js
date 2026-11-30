import { apiRequest, getCurrentUser } from './api.js';
import { initNavbar } from './notifications.js';

initNavbar();

const itemsGrid = document.getElementById('items-grid');
const claimModal = document.getElementById('claim-modal');
const claimForm = document.getElementById('claim-form');

async function loadItems() {
  const search = document.getElementById('search-input').value.trim();
  const type = document.getElementById('type-filter').value;
  const category = document.getElementById('category-filter').value;
  const location = document.getElementById('location-filter').value.trim();

  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (type) params.append('type', type);
  if (category) params.append('category', category);
  if (location) params.append('location', location);

  try {
    const items = await apiRequest(`/items?${params.toString()}`);
    renderItems(items);
  } catch (err) {
    itemsGrid.innerHTML = `<p style="color:red;">Error loading items: ${err.message}</p>`;
  }
}

function renderItems(items) {
  if (items.length === 0) {
    itemsGrid.innerHTML = '<p>No items match your search criteria.</p>';
    return;
  }

  const currentUser = getCurrentUser();

  itemsGrid.innerHTML = items.map(item => {
    const isOwner = currentUser && item.reportedBy && currentUser.id === item.reportedBy._id;
    const canClaim = currentUser && !isOwner && item.status === 'open';

    return `
      <article class="card">
        <div>
          ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.title}">` : ''}
          <div class="badges" style="margin: 0.5rem 0;">
            <span class="badge ${item.type}">${item.type}</span>
            <span class="badge category">${item.category}</span>
            ${item.status === 'resolved' ? '<span class="badge resolved">Resolved</span>' : ''}
          </div>
          <h3>${item.title}</h3>
          <p style="margin: 0.4rem 0; font-size:0.92rem;">${item.description}</p>
        </div>
        <div>
          <p class="meta"><strong>Location:</strong> ${item.location}</p>
          <p class="meta"><strong>Date:</strong> ${new Date(item.date).toLocaleDateString()}</p>
          <p class="meta"><strong>Reported by:</strong> ${item.reportedBy ? item.reportedBy.name : 'Unknown'}</p>
          ${canClaim ? `<button class="btn btn-sm claim-btn" style="margin-top:0.75rem; width:100%;" data-id="${item._id}" data-title="${item.title}">Claim This Item</button>` : ''}
          ${!currentUser && item.status === 'open' ? `<a href="/login.html" style="display:block; margin-top:0.75rem; font-size:0.85rem;">Login to claim item</a>` : ''}
        </div>
      </article>
    `;
  }).join('');

  document.querySelectorAll('.claim-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('claim-item-id').value = btn.dataset.id;
      document.getElementById('claim-item-title').textContent = `Item: ${btn.dataset.title}`;
      claimModal.classList.add('open');
    });
  });
}

document.getElementById('filter-btn').addEventListener('click', loadItems);
document.getElementById('close-modal').addEventListener('click', () => claimModal.classList.remove('open'));

claimForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const itemId = document.getElementById('claim-item-id').value;
  const proofDescription = document.getElementById('proof-desc').value;

  try {
    await apiRequest('/claims', 'POST', { itemId, proofDescription });
    alert('Claim submitted successfully! The reporter has been notified.');
    claimForm.reset();
    claimModal.classList.remove('open');
  } catch (err) {
    alert(err.message);
  }
});

loadItems();
