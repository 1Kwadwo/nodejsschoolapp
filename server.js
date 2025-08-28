const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database setup
const db = new sqlite3.Database('./school_applications.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    initDatabase();
  }
});

// Initialize database tables
function initDatabase() {
  db.serialize(() => {
    // Create applications table
    db.run(`CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT NOT NULL,
      email TEXT NOT NULL,
      program TEXT NOT NULL,
      status TEXT DEFAULT 'Pending',
      submitted_date DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Insert sample data if table is empty
    db.get("SELECT COUNT(*) as count FROM applications", (err, row) => {
      if (err) {
        console.error('Error checking applications:', err);
      } else if (row.count === 0) {
        const sampleApplications = [
          ['John Doe', 'john@example.com', 'Medicine', 'Pending'],
          ['Jane Smith', 'jane@example.com', 'Law', 'Pending'],
          ['Mike Johnson', 'mike@example.com', 'Medicine', 'Rejected']
        ];

        const stmt = db.prepare('INSERT INTO applications (student_name, email, program, status) VALUES (?, ?, ?, ?)');
        sampleApplications.forEach(app => stmt.run(app));
        stmt.finalize();
        console.log('Sample data inserted.');
      }
    });
  });
}

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API Routes
app.get('/api/applications', (req, res) => {
  db.all('SELECT * FROM applications ORDER BY submitted_date DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.get('/api/stats', (req, res) => {
  db.all(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 'Under Review' THEN 1 ELSE 0 END) as under_review,
      SUM(CASE WHEN status = 'Accepted' THEN 1 ELSE 0 END) as accepted,
      SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) as rejected
    FROM applications
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows[0]);
  });
});

app.post('/api/applications', (req, res) => {
  const { student_name, email, program } = req.body;
  
  if (!student_name || !email || !program) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }

  db.run(
    'INSERT INTO applications (student_name, email, program) VALUES (?, ?, ?)',
    [student_name, email, program],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Application submitted successfully' });
    }
  );
});

app.put('/api/applications/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Pending', 'Under Review', 'Accepted', 'Rejected'].includes(status)) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }

  db.run(
    'UPDATE applications SET status = ? WHERE id = ?',
    [status, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Application not found' });
        return;
      }
      res.json({ message: 'Status updated successfully' });
    }
  );
});

app.delete('/api/applications/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM applications WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }
    res.json({ message: 'Application deleted successfully' });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to view the application`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});
