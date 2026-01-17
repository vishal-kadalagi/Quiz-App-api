const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// In-memory data storage (would typically use a database in production)
let courses = [];
let userProgress = {};

// Initialize sample data
const initializeSampleData = () => {
    courses = [
        {
            id: 1,
            title: "JavaScript Fundamentals",
            lessons: [
                {
                    id: 1,
                    title: "Variables and Data Types",
                    content: "Learn about JavaScript variables, data types, and basic syntax.",
                    quiz: [
                        {
                            id: 1,
                            question: "Which keyword is used to declare a constant variable in JavaScript?",
                            options: ["var", "let", "const", "define"],
                            correctAnswer: 2
                        },
                        {
                            id: 2,
                            question: "What is the data type of null in JavaScript?",
                            options: ["null", "object", "undefined", "boolean"],
                            correctAnswer: 1
                        }
                    ]
                },
                {
                    id: 2,
                    title: "Functions and Scope",
                    content: "Understanding functions, scope, and closures in JavaScript.",
                    quiz: [
                        {
                            id: 1,
                            question: "What is the difference between var and let in JavaScript?",
                            options: [
                                "var is block-scoped, let is function-scoped",
                                "var is function-scoped, let is block-scoped",
                                "There is no difference",
                                "var can be reassigned, let cannot"
                            ],
                            correctAnswer: 1
                        }
                    ]
                }
            ]
        },
        {
            id: 2,
            title: "React Basics",
            lessons: [
                {
                    id: 1,
                    title: "Components and JSX",
                    content: "Learn about React components and JSX syntax.",
                    quiz: [
                        {
                            id: 1,
                            question: "What does JSX stand for?",
                            options: [
                                "JavaScript XML",
                                "Java Syntax Extension",
                                "JavaScript Extension",
                                "JSON XML"
                            ],
                            correctAnswer: 0
                        }
                    ]
                }
            ]
        }
    ];
};

initializeSampleData();

// Authentication middleware simulation
const authenticateAPIKey = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey || apiKey !== 'gdctest123') {
        return res.status(401).json({ error: 'Unauthorized: Invalid API key' });
    }
    
    next();
};

// Validation helper
const validateCourse = (course) => {
    if (!course.title || typeof course.title !== 'string' || course.title.trim() === '') {
        return { valid: false, error: 'Course title is required and must be a non-empty string' };
    }
    
    if (!course.lessons || !Array.isArray(course.lessons)) {
        return { valid: false, error: 'Lessons array is required' };
    }
    
    for (let i = 0; i < course.lessons.length; i++) {
        const lesson = course.lessons[i];
        if (!lesson.title || typeof lesson.title !== 'string' || lesson.title.trim() === '') {
            return { valid: false, error: `Lesson ${i + 1} must have a title` };
        }
        
        if (lesson.quiz && Array.isArray(lesson.quiz)) {
            for (let j = 0; j < lesson.quiz.length; j++) {
                const quiz = lesson.quiz[j];
                if (!quiz.question || typeof quiz.question !== 'string' || quiz.question.trim() === '') {
                    return { valid: false, error: `Quiz question ${j + 1} in lesson ${i + 1} must have a question` };
                }
                
                if (!Array.isArray(quiz.options) || quiz.options.length < 2) {
                    return { valid: false, error: `Quiz question ${j + 1} in lesson ${i + 1} must have at least 2 options` };
                }
                
                if (typeof quiz.correctAnswer !== 'number' || quiz.correctAnswer < 0 || quiz.correctAnswer >= quiz.options.length) {
                    return { valid: false, error: `Quiz question ${j + 1} in lesson ${i + 1} must have a valid correct answer index` };
                }
            }
        }
    }
    
    return { valid: true };
};

// POST /courses: Create course with lessons/quizzes
app.post('/courses', authenticateAPIKey, (req, res) => {
    try {
        const { title, lessons } = req.body;
        
        const course = {
            id: courses.length + 1, // Simple ID generation
            title,
            lessons: lessons.map((lesson, index) => ({
                ...lesson,
                id: index + 1
            }))
        };
        
        const validation = validateCourse(course);
        if (!validation.valid) {
            return res.status(400).json({ error: validation.error });
        }
        
        courses.push(course);
        res.status(201).json({
            message: 'Course created successfully',
            course: course
        });
    } catch (error) {
        console.error('Error creating course:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /courses/:id: Fetch course details
app.get('/courses/:id', authenticateAPIKey, (req, res) => {
    try {
        const courseId = parseInt(req.params.id);
        const course = courses.find(c => c.id === courseId);
        
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }
        
        res.json(course);
    } catch (error) {
        console.error('Error fetching course:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /courses/:id/progress: Update user progress (userId, lessonId)
app.post('/courses/:id/progress', authenticateAPIKey, (req, res) => {
    try {
        const courseId = parseInt(req.params.id);
        const { userId, lessonId, answers } = req.body;
        
        // Validate inputs
        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }
        
        if (!lessonId) {
            return res.status(400).json({ error: 'Lesson ID is required' });
        }
        
        const course = courses.find(c => c.id === courseId);
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }
        
        const lesson = course.lessons.find(l => l.id === lessonId);
        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' });
        }
        
        // Calculate quiz score if answers are provided
        let score = null;
        if (answers && Array.isArray(answers) && lesson.quiz && lesson.quiz.length > 0) {
            let correctCount = 0;
            lesson.quiz.forEach((quizQuestion, index) => {
                if (answers[index] !== undefined && answers[index] === quizQuestion.correctAnswer) {
                    correctCount++;
                }
            });
            score = lesson.quiz.length > 0 ? Math.round((correctCount / lesson.quiz.length) * 100) : 0;
        }
        
        // Initialize user progress if it doesn't exist
        if (!userProgress[userId]) {
            userProgress[userId] = {};
        }
        
        if (!userProgress[userId][courseId]) {
            userProgress[userId][courseId] = {
                completedLessons: [],
                scores: {}
            };
        }
        
        // Update progress
        if (!userProgress[userId][courseId].completedLessons.includes(lessonId)) {
            userProgress[userId][courseId].completedLessons.push(lessonId);
        }
        
        if (score !== null) {
            userProgress[userId][courseId].scores[lessonId] = score;
        }
        
        res.json({
            message: 'Progress updated successfully',
            progress: userProgress[userId][courseId]
        });
    } catch (error) {
        console.error('Error updating progress:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /courses/:id/progress/:userId: Get user progress report
app.get('/courses/:id/progress/:userId', authenticateAPIKey, (req, res) => {
    try {
        const courseId = parseInt(req.params.id);
        const userId = req.params.userId;
        
        const course = courses.find(c => c.id === courseId);
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }
        
        // Check if user has any progress for this course
        if (!userProgress[userId] || !userProgress[userId][courseId]) {
            return res.json({
                userId: userId,
                courseId: courseId,
                completedLessons: [],
                totalLessons: course.lessons.length,
                scores: {},
                overallScore: 0,
                completionPercentage: 0
            });
        }
        
        const progress = userProgress[userId][courseId];
        const totalLessons = course.lessons.length;
        const completedCount = progress.completedLessons.length;
        const completionPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
        
        // Calculate overall score based on completed lessons with scores
        let overallScore = 0;
        if (Object.keys(progress.scores).length > 0) {
            const totalScores = Object.values(progress.scores).reduce((sum, score) => sum + score, 0);
            overallScore = Object.keys(progress.scores).length > 0 ? 
                Math.round(totalScores / Object.keys(progress.scores).length) : 0;
        }
        
        res.json({
            userId: userId,
            courseId: courseId,
            completedLessons: progress.completedLessons,
            totalLessons: totalLessons,
            scores: progress.scores,
            overallScore: overallScore,
            completionPercentage: completionPercentage
        });
    } catch (error) {
        console.error('Error fetching progress:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /courses: Fetch all courses (public endpoint)
app.get('/courses', authenticateAPIKey, (req, res) => {
    try {
        res.json(courses);
    } catch (error) {
        console.error('Error fetching courses:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Handle 404 for undefined routes
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API endpoints:`);
    console.log(`  POST   /courses`);
    console.log(`  GET    /courses/:id`);
    console.log(`  POST   /courses/:id/progress`);
    console.log(`  GET    /courses/:id/progress/:userId`);
    console.log(`  GET    /courses`);
    console.log(`\nAPI Key required: x-api-key: gdctest123`);
});

module.exports = app;