# School Application System

A modern, responsive web application for managing school applications with an admin dashboard. Built with Node.js, Express, SQLite, and vanilla JavaScript.

## Features

### Dashboard

- **Statistics Overview**: Real-time counts of total, pending, under review, accepted, and rejected applications
- **Recent Applications**: Display of the 3 most recent applications
- **Quick Actions**: Add new applications, export data, and refresh functionality

### Application Management

- **View All Applications**: Complete list with filtering capabilities
- **Add New Applications**: Simple form to submit new student applications
- **Edit Application Status**: Update application status (Pending, Under Review, Accepted, Rejected)
- **Delete Applications**: Remove applications from the system
- **Export Data**: Download applications as CSV file

### User Interface

- **Modern Design**: Clean, professional interface with blue accent colors
- **Responsive Layout**: Works on desktop, tablet, and mobile devices
- **Tab Navigation**: Easy switching between dashboard and applications views
- **Real-time Updates**: Automatic data refresh and notifications

## Technology Stack

- **Backend**: Node.js + Express
- **Database**: SQLite (file-based, perfect for Render deployment)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Icons**: Font Awesome
- **Styling**: Custom CSS with modern design principles

## Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

## Installation

1. **Clone or download the project files**

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Start the development server**:

   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

## Project Structure

```
school-application-system/
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── README.md             # This file
├── public/               # Frontend files
│   ├── index.html        # Main HTML file
│   ├── styles.css        # CSS styles
│   └── script.js         # JavaScript functionality
└── school_applications.db # SQLite database (created automatically)
```

## API Endpoints

### GET `/api/applications`

Returns all applications in the system.

### GET `/api/stats`

Returns application statistics (total, pending, under review, accepted, rejected).

### POST `/api/applications`

Creates a new application.

```json
{
  "student_name": "John Doe",
  "email": "john@example.com",
  "program": "Medicine"
}
```

### PUT `/api/applications/:id/status`

Updates the status of an application.

```json
{
  "status": "Accepted"
}
```

### DELETE `/api/applications/:id`

Deletes an application.

## Database Schema

The application uses SQLite with a single table:

```sql
CREATE TABLE applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_name TEXT NOT NULL,
  email TEXT NOT NULL,
  program TEXT NOT NULL,
  status TEXT DEFAULT 'Pending',
  submitted_date DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Deployment on Render

This application is designed to be easily deployed on Render.com:

### 1. Prepare for Deployment

- The application is already configured for Render deployment
- SQLite database will be created automatically
- No external API keys or credentials required

### 2. Deploy on Render

1. **Create a new Web Service** on Render
2. **Connect your GitHub repository** (or upload the files)
3. **Configure the service**:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
4. **Deploy**

### 3. Environment Variables

No environment variables are required. The application will:

- Use `process.env.PORT` if available (Render provides this)
- Default to port 3000 for local development
- Create the SQLite database automatically

### 4. Database Persistence

- The SQLite database file (`school_applications.db`) will be created automatically
- On Render, the database will persist between deployments
- Sample data is automatically inserted on first run

## Development

### Running in Development Mode

```bash
npm run dev
```

This uses nodemon for automatic server restart on file changes.

### Running in Production Mode

```bash
npm start
```

### Adding New Features

1. **Backend**: Add new routes in `server.js`
2. **Frontend**: Update HTML, CSS, and JavaScript files in the `public/` directory
3. **Database**: Modify the `initDatabase()` function in `server.js` for schema changes

## Sample Data

The application comes with sample data:

- John Doe (Medicine, Pending)
- Jane Smith (Law, Pending)
- Mike Johnson (Medicine, Rejected)

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

This project is open source and available under the MIT License.

## Support

For issues or questions:

1. Check the browser console for error messages
2. Verify all dependencies are installed correctly
3. Ensure the server is running on the correct port
4. Check that the database file has proper write permissions

## Future Enhancements

Potential improvements for future versions:

- User authentication and authorization
- Email notifications
- File uploads for documents
- Advanced filtering and search
- Data visualization charts
- Multi-language support
- API rate limiting
- Input validation and sanitization
