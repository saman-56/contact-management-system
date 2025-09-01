const contactForm = document.getElementById('contact-form');
const contactList = document.getElementById('contact-list');
const searchInput = document.getElementById('search');

let contacts = [];

// Fetch contacts
async function fetchContacts() {
  const res = await fetch('/api/contacts');
  contacts = await res.json();
  renderContacts(contacts);
}

// Render contacts as cards
function renderContacts(list) {
  contactList.innerHTML = '';
  list.forEach(c => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-info">
        <span><strong>${c.name}</strong></span>
        <span>📞 ${c.phone}</span>
        <span>✉️ ${c.email}</span>
      </div>
      <div class="card-actions">
        <button class="favorite" onclick="toggleFavorite(${c.id})">
          <i class="${c.favorite ? 'fas' : 'far'} fa-star"></i>
        </button>
        <button class="edit" onclick="editContact(${c.id})">
          <i class="fas fa-edit"></i>
        </button>
        <button class="delete" onclick="deleteContact(${c.id})">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `;
    contactList.appendChild(card);
  });
}

// Add contact
contactForm.addEventListener('submit', async e => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const phone = document.getElementById('phone').value;
  const email = document.getElementById('email').value;

  await fetch('/api/contacts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone, email, favorite: false })
  });

  contactForm.reset();
  fetchContacts();
});

// Delete contact
async function deleteContact(id) {
  await fetch(`/api/contacts/${id}`, { method: 'DELETE' });
  fetchContacts();
}

// Edit contact
async function editContact(id) {
  const contact = contacts.find(c => c.id === id);
  const newName = prompt('Name:', contact.name);
  const newPhone = prompt('Phone:', contact.phone);
  const newEmail = prompt('Email:', contact.email);

  if(newName && newPhone && newEmail) {
    await fetch(`/api/contacts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, phone: newPhone, email: newEmail, favorite: contact.favorite || false })
    });
    fetchContacts();
  }
}

// Toggle favorite
async function toggleFavorite(id) {
  const contact = contacts.find(c => c.id === id);
  await fetch(`/api/contacts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...contact, favorite: !contact.favorite })
  });
  fetchContacts();
}

// Search
searchInput.addEventListener('input', () => {
  const filtered = contacts.filter(c => c.name.toLowerCase().includes(searchInput.value.toLowerCase()));
  renderContacts(filtered);
});

// Init
fetchContacts();
