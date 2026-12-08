import bcrypt from 'bcrypt';
import { body, validationResult } from 'express-validator';

import { createUser, authenticateUser, getAllUsers } from '../models/users.js';
import { getProjectsByVolunteerId } from '../models/volunteers.js';

const SALT_ROUNDS = 10;

// Define validation and sanitization rules for the registration form
const registrationValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required')
        .isLength({ min: 3, max: 100 })
        .withMessage('Name must be between 3 and 100 characters'),
    body('email')
        .normalizeEmail()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters')
];

const showUserRegistrationForm = async (req, res) => {
    const title = 'Register';

    res.render('register', { title });
};

const processUserRegistrationForm = async (req, res) => {
    const results = validationResult(req);
    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/register');
    }

    const { name, email, password } = req.body;

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    await createUser(name, email, passwordHash);

    req.flash('success', 'Registration successful! You can now log in.');
    res.redirect('/');
};

const showLoginForm = async (req, res) => {
    const title = 'Login';

    res.render('login', { title });
};

const processLoginForm = async (req, res) => {
    const { email, password } = req.body;

    const user = await authenticateUser(email, password);

    if (user) {
        req.session.user = user;
        req.flash('success', 'Login successful!');
        console.log('User logged in:', user);
        return res.redirect('/dashboard');
    }

    req.flash('error', 'Invalid email or password.');
    res.redirect('/login');
};

const processLogout = async (req, res) => {
    delete req.session.user;
    req.flash('success', 'You have been logged out.');
    res.redirect('/login');
};

const requireLogin = (req, res, next) => {
    if (req.session.user) {
        return next();
    }

    req.flash('error', 'You must be logged in to view that page.');
    res.redirect('/login');
};

const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session.user) {
            req.flash('error', 'You must be logged in to view that page.');
            return res.redirect('/login');
        }

        if (req.session.user.role_name === role) {
            return next();
        }

        req.flash('error', 'You do not have permission to view that page.');
        res.redirect('/dashboard');
    };
};

const showDashboard = async (req, res) => {
    const { user_id, name, email } = req.session.user;
    const volunteeredProjects = await getProjectsByVolunteerId(user_id);
    const title = 'Dashboard';

    res.render('dashboard', { title, name, email, volunteeredProjects });
};

const showUsersPage = async (req, res) => {
    const users = await getAllUsers();
    const title = 'Registered Users';

    res.render('users', { title, users });
};

export {
    showUserRegistrationForm,
    processUserRegistrationForm,
    registrationValidation,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    showUsersPage
};
