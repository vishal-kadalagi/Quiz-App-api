// script.js
class QuizApp {
    constructor() {
        // Sample quiz questions
        this.questions = [
            {
                id: 1,
                question: "What does HTML stand for?",
                options: [
                    "Hyper Text Markup Language",
                    "High Tech Modern Language",
                    "Home Tool Markup Language",
                    "Hyperlink and Text Markup Language"
                ],
                correctAnswer: 0
            },
            {
                id: 2,
                question: "Which CSS property is used to change the text color?",
                options: [
                    "font-color",
                    "text-color",
                    "color",
                    "fgcolor"
                ],
                correctAnswer: 2
            },
            {
                id: 3,
                question: "What is the correct way to declare a JavaScript variable?",
                options: [
                    "variable myVar;",
                    "var myVar;",
                    "declare myVar;",
                    "Both A and B"
                ],
                correctAnswer: 1
            },
            {
                id: 4,
                question: "Which method is used to add an element to the end of an array in JavaScript?",
                options: [
                    "append()",
                    "push()",
                    "add()",
                    "insert()"
                ],
                correctAnswer: 1
            },
            {
                id: 5,
                question: "What does API stand for?",
                options: [
                    "Application Programming Interface",
                    "Android Programming Interface",
                    "Advanced Programming Interface",
                    "Application Process Integration"
                ],
                correctAnswer: 0
            }
        ];

        // Initialize state
        this.currentQuestionIndex = 0;
        this.userAnswers = new Array(this.questions.length).fill(null);
        this.scores = new Array(this.questions.length).fill(false);
        
        // Load saved progress from localStorage
        this.loadProgress();
        
        // Get DOM elements
        this.initializeElements();
        
        // Render the first question
        this.renderQuestion();
        
        // Add event listeners
        this.addEventListeners();
        
        // Update progress bar
        this.updateProgressBar();
    }

    initializeElements() {
        this.questionNumberEl = document.getElementById('question-number');
        this.questionTextEl = document.getElementById('question-text');
        this.optionsContainerEl = document.getElementById('options-container');
        this.feedbackSectionEl = document.getElementById('feedback-section');
        this.feedbackMessageEl = document.getElementById('feedback-message');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.submitBtn = document.getElementById('submit-btn');
        this.quizContainerEl = document.getElementById('quiz-container');
        this.resultsContainerEl = document.getElementById('results-container');
        this.scoreEl = document.getElementById('score');
        this.totalQuestionsEl = document.getElementById('total-questions');
        this.reviewListEl = document.getElementById('review-list');
        this.restartBtn = document.getElementById('restart-btn');
        this.progressEl = document.getElementById('progress');
        this.progressTextEl = document.getElementById('progress-text');
    }

    addEventListeners() {
        this.nextBtn.addEventListener('click', () => this.goToNext());
        this.prevBtn.addEventListener('click', () => this.goToPrev());
        this.submitBtn.addEventListener('click', () => this.submitQuiz());
        this.restartBtn.addEventListener('click', () => this.restartQuiz());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                if (this.currentQuestionIndex < this.questions.length - 1) {
                    this.goToNext();
                } else if (this.currentQuestionIndex === this.questions.length - 1) {
                    this.submitQuiz();
                }
            } else if (e.key === 'ArrowLeft') {
                if (this.currentQuestionIndex > 0) {
                    this.goToPrev();
                }
            }
        });
    }

    renderQuestion() {
        const currentQuestion = this.questions[this.currentQuestionIndex];
        
        // Update question number and text
        this.questionNumberEl.textContent = `Question ${this.currentQuestionIndex + 1}`;
        this.questionTextEl.textContent = currentQuestion.question;
        
        // Clear previous options
        this.optionsContainerEl.innerHTML = '';
        
        // Add new options
        currentQuestion.options.forEach((option, index) => {
            const optionDiv = document.createElement('div');
            optionDiv.className = 'option-item';
            optionDiv.setAttribute('data-index', index);
            
            // Check if this option was selected by the user
            if (this.userAnswers[this.currentQuestionIndex] === index) {
                optionDiv.classList.add('selected');
                
                // If we've already answered this question, show if it's correct/incorrect
                if (this.scores[this.currentQuestionIndex] !== null) {
                    if (index === currentQuestion.correctAnswer) {
                        optionDiv.classList.add('correct');
                    } else if (index === this.userAnswers[this.currentQuestionIndex]) {
                        optionDiv.classList.add('incorrect');
                    }
                }
            }
            
            optionDiv.innerHTML = `
                <input type="radio" id="option${index}" name="option" value="${index}" 
                    ${this.userAnswers[this.currentQuestionIndex] === index ? 'checked' : ''}
                    aria-label="${option}"
                    aria-describedby="question-${currentQuestion.id}-desc">
                <label for="option${index}">${option}</label>
                <span class="sr-only">(${index === currentQuestion.correctAnswer ? 'Correct' : 'Incorrect'} answer)</span>
            `;
            
            // Add click event to select option
            optionDiv.addEventListener('click', () => {
                this.selectOption(index);
            });
            
            this.optionsContainerEl.appendChild(optionDiv);
        });
        
        // Add ARIA description for screen readers
        this.questionTextEl.id = `question-${currentQuestion.id}-desc`;
        
        // Update button states
        this.updateButtonStates();
        
        // Show feedback if question was already answered
        if (this.userAnswers[this.currentQuestionIndex] !== null) {
            this.showFeedback(this.currentQuestionIndex);
        } else {
            this.hideFeedback();
        }
    }

    selectOption(optionIndex) {
        this.userAnswers[this.currentQuestionIndex] = optionIndex;
        
        // Save progress to localStorage
        this.saveProgress();
        
        // Update UI to reflect selection
        this.renderQuestion();
        
        // Show immediate feedback
        this.showFeedback(this.currentQuestionIndex);
    }

    showFeedback(questionIndex) {
        const question = this.questions[questionIndex];
        const userAnswer = this.userAnswers[questionIndex];
        
        if (userAnswer !== null) {
            const isCorrect = userAnswer === question.correctAnswer;
            this.scores[questionIndex] = isCorrect;
            
            this.feedbackMessageEl.textContent = isCorrect 
                ? "Correct! Well done." 
                : `Incorrect. The correct answer is: ${question.options[question.correctAnswer]}`;
            
            this.feedbackSectionEl.className = `feedback-section ${isCorrect ? 'correct' : 'incorrect'}`;
            this.feedbackSectionEl.style.display = 'block';
        }
    }

    hideFeedback() {
        this.feedbackSectionEl.style.display = 'none';
    }

    goToNext() {
        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
            this.renderQuestion();
            this.updateProgressBar();
        }
    }

    goToPrev() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.renderQuestion();
            this.updateProgressBar();
        }
    }

    updateButtonStates() {
        // Disable prev button on first question
        this.prevBtn.disabled = this.currentQuestionIndex === 0;
        
        // Show/hide submit button on last question
        if (this.currentQuestionIndex === this.questions.length - 1) {
            this.nextBtn.style.display = 'none';
            this.submitBtn.style.display = 'inline-block';
        } else {
            this.nextBtn.style.display = 'inline-block';
            this.submitBtn.style.display = 'none';
        }
    }

    updateProgressBar() {
        const progressPercentage = ((this.currentQuestionIndex + 1) / this.questions.length) * 100;
        this.progressEl.style.width = `${progressPercentage}%`;
        this.progressTextEl.textContent = `Question ${this.currentQuestionIndex + 1} of ${this.questions.length}`;
    }

    calculateScore() {
        return this.scores.filter(score => score === true).length;
    }

    submitQuiz() {
        // Ensure all questions have been answered (or marked as unanswered)
        for (let i = 0; i < this.questions.length; i++) {
            if (this.userAnswers[i] === null) {
                this.userAnswers[i] = -1; // Mark as unanswered
                this.scores[i] = false;
            }
        }
        
        // Calculate final score
        const score = this.calculateScore();
        
        // Show results
        this.showResults(score);
        
        // Save final results to localStorage
        this.saveProgress();
    }

    showResults(score) {
        this.quizContainerEl.style.display = 'none';
        this.resultsContainerEl.style.display = 'block';
        
        this.scoreEl.textContent = `${score} out of ${this.questions.length}`;
        this.totalQuestionsEl.textContent = this.questions.length;
        
        // Populate review section
        this.populateReviewSection();
    }

    populateReviewSection() {
        this.reviewListEl.innerHTML = '';
        
        this.questions.forEach((question, index) => {
            const li = document.createElement('li');
            li.className = `review-item ${this.scores[index] ? 'correct' : 'incorrect'}`;
            
            const userAnswer = this.userAnswers[index];
            let userAnswerText = userAnswer === -1 ? 'Unanswered' : question.options[userAnswer];
            if (userAnswer === -1) userAnswerText = 'Unanswered';
            
            li.innerHTML = `
                <div class="question">${index + 1}. ${question.question}</div>
                <div class="your-answer">Your answer: ${userAnswerText}</div>
                <div class="correct-answer">Correct answer: ${question.options[question.correctAnswer]}</div>
            `;
            
            this.reviewListEl.appendChild(li);
        });
    }

    restartQuiz() {
        // Reset state
        this.currentQuestionIndex = 0;
        this.userAnswers = new Array(this.questions.length).fill(null);
        this.scores = new Array(this.questions.length).fill(null);
        
        // Clear localStorage
        localStorage.removeItem('quizProgress');
        
        // Show quiz container and hide results
        this.quizContainerEl.style.display = 'block';
        this.resultsContainerEl.style.display = 'none';
        
        // Render first question
        this.renderQuestion();
        this.updateProgressBar();
    }

    saveProgress() {
        const progressData = {
            currentQuestionIndex: this.currentQuestionIndex,
            userAnswers: this.userAnswers,
            scores: this.scores
        };
        
        localStorage.setItem('quizProgress', JSON.stringify(progressData));
    }

    loadProgress() {
        const savedProgress = localStorage.getItem('quizProgress');
        
        if (savedProgress) {
            try {
                const progressData = JSON.parse(savedProgress);
                this.currentQuestionIndex = progressData.currentQuestionIndex || 0;
                this.userAnswers = progressData.userAnswers || new Array(this.questions.length).fill(null);
                this.scores = progressData.scores || new Array(this.questions.length).fill(null);
            } catch (e) {
                console.error('Error loading progress:', e);
            }
        }
    }
}

// Initialize the quiz app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new QuizApp();
});