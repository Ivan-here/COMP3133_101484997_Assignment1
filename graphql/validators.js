const { checkSchema, validationResult } = require("express-validator");
const validator = require("validator");

function runValidation(schema, data) {
    const req = { body: data };
    return Promise.all(checkSchema(schema).map(v => v.run(req))).then(() => {
        const result = validationResult(req);
        if (!result.isEmpty()) {
            const err = new Error("Validation failed");
            err.code = "BAD_USER_INPUT";
            err.details = result.array();
            throw err;
        }
        return req.body;
    });
}

const signupSchema = {
    username: { in: ["body"], isString: true, notEmpty: true },
    email: {
        in: ["body"],
        custom: {
            options: (v) => validator.isEmail(v),
            errorMessage: "Invalid email",
        },
    },
    password: { in: ["body"], isString: true, isLength: { options: { min: 6 } } },
};

const loginSchema = {
    usernameOrEmail: { in: ["body"], isString: true, notEmpty: true },
    password: { in: ["body"], isString: true, notEmpty: true },
};

const employeeCreateSchema = {
    first_name: { in: ["body"], isString: true, notEmpty: true },
    last_name:  { in: ["body"], isString: true, notEmpty: true },
    email: {
        in: ["body"],
        custom: { options: (v) => validator.isEmail(v), errorMessage: "Invalid email" },
    },
    gender: {
        in: ["body"],
        isIn: { options: [["Male", "Female", "Other"]] },
        errorMessage: "gender must be Male/Female/Other",
    },
    designation: { in: ["body"], isString: true, notEmpty: true },
    salary: {
        in: ["body"],
        isFloat: { options: { min: 1000 } },
        errorMessage: "salary must be >= 1000",
    },
    date_of_joining: { in: ["body"], isISO8601: true, errorMessage: "date_of_joining must be a date" },
    department: { in: ["body"], isString: true, notEmpty: true },
};

module.exports = {
    runValidation,
    signupSchema,
    loginSchema,
    employeeCreateSchema,
};