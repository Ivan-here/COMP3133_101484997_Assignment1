const bcrypt = require("bcrypt");
const validator = require("validator");
const User = require("../models/User");
const Employee = require("../models/Employee");
const cloudinary = require("../conf/cloudinary");
const {
    runValidation,
    signupSchema,
    loginSchema,
    employeeCreateSchema,
} = require("./validators");

function toErrorDetails(err) {
    if (err?.details && Array.isArray(err.details)) {
        return err.details.map(d => ({ field: d.param, message: d.msg }));
    }
    if (err?.code === 11000) {
        const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "unknown";
        return [{ field, message: `${field} already exists` }];
    }
    return [{ field: null, message: err.message || "Unknown error" }];
}

async function uploadToCloudinaryIfNeeded(base64) {
    if (!base64) return null;
    const res = await cloudinary.uploader.upload(base64, {
        folder: "employees",
        resource_type: "image",
    });
    return res.secure_url;
}

module.exports = {
    Query: {
        login: async (_, { input }) => {
            try {
                await runValidation(loginSchema, input);

                const { usernameOrEmail, password } = input;
                const user = await User.findOne({
                    $or: [{ username: usernameOrEmail }, { email: usernameOrEmail }],
                });
                if (!user) {
                    return { success: false, message: "Invalid credentials", user: null, errors: [{ field: "usernameOrEmail", message: "Not found" }] };
                }
                const ok = await bcrypt.compare(password, user.password);
                if (!ok) {
                    return { success: false, message: "Invalid credentials",user: null, errors: [{ field: "password", message: "Incorrect password" }] };
                }
                return { success: true, message: "Login successful", user, errors: [] };
            } catch (err) {
                return { success: false, message: "Login failed", user: null, errors: toErrorDetails(err) };
            }
        },
        getAllEmployees: async (_, __, ctx) => {
            try {
                const employees = await Employee.find().sort({ created_at: -1 });
                return { success: true, message: "Employees fetched", employees, errors: [] };
            } catch (err) {
                return { success: false, message: "Couldn't fetch employees", employees: [], errors: toErrorDetails(err) };
            }
        },

        getEmployeeById: async (_, { eid }, ctx) => {
            try {
                const employee = await Employee.findById(eid);
                if (!employee) {
                    return { success: false, message: "Employee not found", employee: null, errors: [{ field: "eid", message: "Not found" }] };
                }
                return { success: true, message: "Employee fetched", employee, errors: [] };
            } catch (err) {
                return { success: false, message: "Couldn't fetch employee", employee: null, errors: toErrorDetails(err) };
            }
        },

        searchEmployees: async (_, { designation, department }, ctx) => {
            try {
                if (!designation && !department) {
                    return { success: false, message: "Provide designation or department", employees: [], errors: [{ field: "designation/department", message: "At least one is required" }] };
                }
                const filter = {};
                if (designation) filter.designation = designation;
                if (department) filter.department = department;
                const employees = await Employee.find(filter).sort({ created_at: -1 });
                return { success: true, message: "Search results", employees, errors: [] };
            } catch (err) {
                return { success: false, message: "Search failed", employees: [], errors: toErrorDetails(err) };
            }
        },
    },

    Mutation: {

        signup: async (_, { input }) => {
            try {
                await runValidation(signupSchema, input);

                const { username, email, password } = input;
                const hashed = await bcrypt.hash(password, 10);
                const user = await User.create({
                    username,
                    email,
                    password: hashed,
                });
                return { success: true, message: "Signup successful", user, errors: [] };
            } catch (err) {
                return { success: false, message: "Signup failed", user: null, errors: toErrorDetails(err) };
            }
        },

        addEmployee: async (_, { input }, ctx) => {
            try {
                await runValidation(employeeCreateSchema, {
                    ...input,
                    date_of_joining: new Date(input.date_of_joining).toISOString(),
                });
                if (!validator.isEmail(input.email)) {
                    throw Object.assign(new Error("Invalid email"), { code: "BAD_USER_INPUT", details: [{ param: "email", msg: "Invalid email" }] });
                }
                const photoUrl = await uploadToCloudinaryIfNeeded(input.employee_photo_base64);
                const employee = await Employee.create({
                    ...input,
                    employee_photo: photoUrl,
                });

                return { success: true, message: "Employee created", employee, errors: [] };
            } catch (err) {
                return { success: false, message: "Couldn't create employee", employee: null, errors: toErrorDetails(err) };
            }
        },

        updateEmployee: async (_, { eid, input }, ctx) => {
            try {
                const update = { ...input };
                if (update.email && !validator.isEmail(update.email)) {
                    return { success: false, message: "Invalid email", employee: null, errors: [{ field: "email", message: "Invalid email" }] };
                }
                if (update.gender && !["Male", "Female", "Other"].includes(update.gender)) {
                    return { success: false, message: "Invalid gender", employee: null, errors: [{ field: "gender", message: "Must be Male/Female/Other" }] };
                }
                if (update.salary != null && Number(update.salary) < 1000) {
                    return { success: false, message: "Invalid salary", employee: null, errors: [{ field: "salary", message: "Must be >= 1000" }] };
                }

                if (update.employee_photo_base64) {
                    const photoUrl = await uploadToCloudinaryIfNeeded(update.employee_photo_base64);
                    update.employee_photo = photoUrl;
                    delete update.employee_photo_base64;
                }
                const employee = await Employee.findByIdAndUpdate(eid, update, { new: true, runValidators: true });
                if (!employee) {
                    return { success: false, message: "Couldn't find an employee", employee: null, errors: [{ field: "eid", message: "Not found" }] };
                }
                return { success: true, message: "Employee updated", employee, errors: [] };
            } catch (err) {
                return { success: false, message: "Couldn't update employee", employee: null, errors: toErrorDetails(err) };
            }
        },
        deleteEmployee: async (_, { eid }, ctx) => {
            try {
                const employee = await Employee.findByIdAndDelete(eid);
                if (!employee) {
                    return { success: false, message: "Couldn't find an employee", employee: null, errors: [{ field: "eid", message: "Not found" }] };
                }
                return { success: true, message: "Employee deleted", employee, errors: [] };
            } catch (err) {
                return { success: false, message: "Couldn't delete employee", employee: null, errors: toErrorDetails(err) };
            }
        },
    },
};