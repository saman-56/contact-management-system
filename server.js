const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// File path for contacts
const CONTACTS_FILE = path.join(__dirname, 'data', 'contacts.json');

// Helper to read/write contacts
const readContacts = () => {
    if (!fs.existsSync(CONTACTS_FILE)) return [];
    return JSON.parse(fs.readFileSync(CONTACTS_FILE));
};

const saveContacts = (contacts) => {
    fs.writeFileSync(CONTACTS_FILE, JSON.stringify(contacts, null, 2));
};

// API endpoints
app.get('/api/contacts', (req, res) => {
    const contacts = readContacts();
    res.json(contacts);
});

app.post('/api/contacts', (req, res) => {
    const contacts = readContacts();
    const { name, phone, email } = req.body;
    const newContact = { id: Date.now(), name, phone, email };
    contacts.push(newContact);
    saveContacts(contacts);
    res.json(newContact);
});

app.put('/api/contacts/:id', (req, res) => {
    const contacts = readContacts();
    const id = parseInt(req.params.id);
    const { name, phone, email } = req.body;
    const index = contacts.findIndex(c => c.id === id);
    if (index !== -1) {
        contacts[index] = { id, name, phone, email };
        saveContacts(contacts);
        res.json(contacts[index]);
    } else res.status(404).json({ error: 'Contact not found' });
});

app.delete('/api/contacts/:id', (req, res) => {
    let contacts = readContacts();
    const id = parseInt(req.params.id);
    contacts = contacts.filter(c => c.id !== id);
    saveContacts(contacts);
    res.json({ success: true });
});

// Start server
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
