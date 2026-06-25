const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'students.json');

function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Get all students
app.get('/students', (req, res) => {
  res.json(readData());
});

// Update student
app.put('/students/:id', (req, res) => {
  const id = Number(req.params.id);
  const students = readData();
  const idx = students.findIndex(s => s.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: 'Not found' });
  }

  const updated = { ...students[idx], ...req.body };
  students[idx] = updated;

  writeData(students);
  res.json(updated);
});

// Delete student
app.post('/students', (req, res) => {
  const students = readData();
  const nextId = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
  const newStudent = {
    id: nextId,
    name: req.body.name || '',
    age: Number(req.body.age) || 0,
    email: req.body.email || ''
  };

  students.push(newStudent);
  writeData(students);
  res.status(201).json(newStudent);
});

app.delete('/students/:id', (req, res) => {
  const id = Number(req.params.id);
  const students = readData();

  const filtered = students.filter(s => s.id !== id);
  writeData(filtered);

  res.json({ success: true });
});

// Start server on port 5000
const port = 5000;

app.listen(port, () => {
  console.log(`Student API running on http://localhost:${port}`);
});