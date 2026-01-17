# Global Dream Connect - Frontend Quiz & Backend API Test

This project contains both the frontend quiz component and backend API as required for the Global Dream Connect frontend intern test.

## Project Structure

```
├── frontend/
│   ├── index.html          # Main quiz interface
│   ├── styles.css          # Styling for the quiz
│   └── script.js           # JavaScript logic for the quiz
├── server.js               # Node.js/Express backend API
├── package.json            # Project dependencies and scripts
├── integration-test.html   # Test page to demonstrate API functionality
└── README.md               # This file
```

## Frontend Quiz Component

### Features Implemented:
- 5 multiple-choice questions stored in a JS array
- One question displayed at a time with radio buttons for options
- Next/previous navigation buttons and submit button
- Progress bar showing question number/total
- Immediate feedback per question (correct/incorrect highlighting)
- Score summary on completion
- localStorage to save progress
- Fully responsive design for mobile/desktop
- Accessible with keyboard navigation
- Ability to revisit questions

### How to Use:
1. Open `frontend/index.html` in a web browser
2. Navigate through questions using Previous/Next buttons
3. Select answers and get immediate feedback
4. Submit the quiz to see your results
5. Your progress is saved automatically in localStorage

## Backend API

### Endpoints:
- `POST /courses` - Create course with lessons/quizzes
- `GET /courses/:id` - Fetch course details
- `POST /courses/:id/progress` - Update user progress (userId, lessonId)
- `GET /courses/:id/progress/:userId` - Get user progress report

### Features Implemented:
- Basic auth middleware simulation (API key header)
- Input validation
- Return scores for quizzes in progress
- Error handling (404, 400)
- In-memory data storage (could be replaced with a database)

### API Key:
- Required header: `x-api-key: gdctest123`

## Setup and Installation

1. Make sure you have Node.js installed on your machine
2. Clone or download this repository
3. Navigate to the project directory
4. Install dependencies:
```bash
npm install
```

## Running the Application

### Backend Server:
```bash
npm start
```
or for development with auto-restart:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Frontend:
Simply open `frontend/index.html` in a web browser.

## Testing the API

You can use the `integration-test.html` file to test the API endpoints, or use a tool like Postman or curl:

### Example curl commands:

#### Create a course:
```bash
curl -X POST http://localhost:3000/courses \
  -H "Content-Type: application/json" \
  -H "x-api-key: gdctest123" \
  -d '{
    "title": "Sample Course",
    "lessons": [
      {
        "title": "Introduction",
        "content": "Basic introduction to the topic",
        "quiz": [
          {
            "question": "What is the capital of France?",
            "options": ["London", "Berlin", "Paris", "Madrid"],
            "correctAnswer": 2
          }
        ]
      }
    ]
  }'
```

#### Get course details:
```bash
curl -X GET http://localhost:3000/courses/1 \
  -H "x-api-key: gdctest123"
```

## Technologies Used

- HTML5, CSS3, JavaScript (ES6+) for the frontend
- Node.js with Express.js for the backend
- localStorage for saving progress in the frontend
- In-memory data storage for the backend (could be replaced with a database)

## Error Handling

The application includes proper error handling:
- Frontend: Validation of user inputs and graceful handling of localStorage errors
- Backend: Proper HTTP status codes (400, 401, 404) and error messages

## Responsive Design

The frontend is fully responsive and works on both desktop and mobile devices:
- Adjusts layout based on screen size
- Touch-friendly controls
- Readable text sizes on all devices

## Accessibility

The quiz application includes accessibility features:
- Keyboard navigation support
- ARIA labels and descriptions
- Proper semantic HTML
- Sufficient color contrast
- Support for reduced motion preferences