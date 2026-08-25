# Organization Management System

This project is a simple Organization Management System built using only TypeScript and OOP concepts. It runs as a Node.js console program and demonstrates all required CRUD operations with mock data.

## Project Setup

Install dependencies:

```bash
npm install
```

Build the TypeScript code:

```bash
npm run build
```

Run the compiled program:

```bash
npm start
```

Run directly in development mode:

```bash
npm run dev
```

## Project Structure

```text
organization-management-system/
  src/
    index.ts
    models/
      Designation.ts
      Employee.ts
    services/
      OrganizationManagementSystem.ts
  package.json
  tsconfig.json
  README.md
```

- `src/models/Designation.ts`: Contains employee designations and the allowed reporting hierarchy.
- `src/models/Employee.ts`: Contains the base employee class and designation-specific employee classes.
- `src/services/OrganizationManagementSystem.ts`: Contains CRUD operations and validation logic.
- `src/index.ts`: Contains mock data and console execution examples for all required functionalities.

## Design Approach

The app uses a base abstract `Employee` class and separate classes for `Engineer`, `Lead`, `Manager`, `Director`, and `CEO`. The `OrganizationManagementSystem` class stores employees in memory using a `Map`, where the employee ID is the unique key.

The reporting hierarchy is:

```text
Engineer -> Lead -> Manager -> Director -> CEO
```

Main validations handled:

- Employee ID must be unique.
- Only one CEO can exist.
- CEO cannot report to anyone.
- Each designation must report to the correct designation.
- Engineer cannot have reportees.
- Reportees must exist and must match the correct lower-level designation.
- Required fields cannot be empty.
- `dateOfBirth` must be in `mm/dd/yyyy` format and must be a valid date.
- Updating a non-existent employee returns an error.
- Deleting an employee with reportees is rejected.

## Assumptions

- Data is stored in memory only.
- Deleting an employee with reportees is rejected instead of reassigning reportees.
- Employee designation cannot be changed during update because that would require hierarchy restructuring.
- The demo program in `src/index.ts` shows add, update, delete, retrieve all, retrieve by ID, and validation errors.
