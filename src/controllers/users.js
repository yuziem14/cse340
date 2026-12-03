import bcrypt from 'bcrypt';
import { body, validationResult } from 'express-validator';

import { createUser } from '../models/users.js';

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
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters')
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

export {
    showUserRegistrationForm,
    processUserRegistrationForm,
    registrationValidation
};
