const { gql } = require("apollo-server-express");

module.exports = gql`
  scalar Date

  type ErrorDetail {
    field: String
    message: String
  }

  type User {
    _id: ID!
    username: String!
    email: String!
    created_at: Date
    updated_at: Date
  }

  type Employee {
    _id: ID!
    first_name: String!
    last_name: String!
    email: String!
    gender: String!
    designation: String!
    salary: Float!
    date_of_joining: Date!
    department: String!
    employee_photo: String
    created_at: Date
    updated_at: Date
  }

  type AuthResponse {
    success: Boolean!
    message: String!
    user: User
    errors: [ErrorDetail!]
  }

  type EmployeeResponse {
    success: Boolean!
    message: String!
    employee: Employee
    errors: [ErrorDetail!]
  }

  type EmployeesResponse {
    success: Boolean!
    message: String!
    employees: [Employee!]
    errors: [ErrorDetail!]
  }

  input SignupInput {
    username: String!
    email: String!
    password: String!
  }

  input LoginInput {
    usernameOrEmail: String!
    password: String!
  }

  input CreateEmployeeInput {
    first_name: String!
    last_name: String!
    email: String!
    gender: String!
    designation: String!
    salary: Float!
    date_of_joining: Date!
    department: String!
    employee_photo_base64: String
  }

  input UpdateEmployeeInput {
    first_name: String
    last_name: String
    email: String
    gender: String
    designation: String
    salary: Float
    date_of_joining: Date
    department: String
    employee_photo_base64: String
  }

  type Query {
    login(input: LoginInput!): AuthResponse!
    getAllEmployees: EmployeesResponse!
    getEmployeeById(eid: ID!): EmployeeResponse!
    searchEmployees(designation: String, department: String): EmployeesResponse!
  }

  type Mutation {
    signup(input: SignupInput!): AuthResponse!
    addEmployee(input: CreateEmployeeInput!): EmployeeResponse!
    updateEmployee(eid: ID!, input: UpdateEmployeeInput!): EmployeeResponse!
    deleteEmployee(eid: ID!): EmployeeResponse!
  }
`;