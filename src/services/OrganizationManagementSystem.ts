import { Designation, REPORTING_HIERARCHY } from "../models/Designation";
import { CEO, Director, Employee, EmployeeInput, Engineer, Lead, Manager } from "../models/Employee";

export interface UpdateEmployeeInput {
  name?: string;
  dateOfBirth?: string;
  reportsTo?: string | null;
  reportees?: string[];
}

export class OrganizationManagementSystem {
  private readonly employees: Map<string, Employee>;

  public constructor() {
    this.employees = new Map<string, Employee>();
  }

  public addEmployee(employee: Employee): void {
    this.validateNewEmployee(employee);
    this.validateEmployeeRelationships(employee, employee.reportees);

    this.employees.set(employee.id, employee);
    this.syncSupervisorReportee(employee.id, null, employee.reportsTo);
  }

  public updateEmployee(id: string, updates: UpdateEmployeeInput): void {
    const employee: Employee | undefined = this.employees.get(id);

    if (!employee) {
      throw new Error(`Employee with id "${id}" does not exist.`);
    }

    const previousReportsTo: string | null = employee.reportsTo;
    const nextReportsTo: string | null = updates.reportsTo === undefined ? employee.reportsTo : updates.reportsTo;
    const nextReportees: string[] = updates.reportees === undefined ? employee.reportees : updates.reportees;

    const updatedEmployee: Employee = this.createEmployeeByDesignation({
      id: employee.id,
      name: updates.name ?? employee.name,
      dateOfBirth: updates.dateOfBirth ?? employee.dateOfBirth,
      designation: employee.designation,
      reportsTo: nextReportsTo,
      reportees: nextReportees
    });

    this.validateEmployeeRelationships(updatedEmployee, nextReportees);

    employee.name = updatedEmployee.name;
    employee.dateOfBirth = updatedEmployee.dateOfBirth;
    employee.reportsTo = updatedEmployee.reportsTo;
    employee.reportees = [...updatedEmployee.reportees];

    this.syncSupervisorReportee(employee.id, previousReportsTo, employee.reportsTo);
  }

  public deleteEmployee(id: string): void {
    const employee: Employee | undefined = this.employees.get(id);

    if (!employee) {
      throw new Error(`Employee with id "${id}" does not exist.`);
    }

    if (employee.reportees.length > 0) {
      throw new Error(`Employee with id "${id}" has reportees and cannot be deleted.`);
    }

    this.employees.delete(id);
    this.removeReporteeFromAllEmployees(id);
  }

  public getAllEmployees(): Employee[] {
    return Array.from(this.employees.values()).map((employee: Employee) => this.cloneEmployee(employee));
  }

  public getEmployeeById(id: string): Employee {
    const employee: Employee | undefined = this.employees.get(id);

    if (!employee) {
      throw new Error(`Employee with id "${id}" does not exist.`);
    }

    return this.cloneEmployee(employee);
  }

  private validateNewEmployee(employee: Employee): void {
    if (this.employees.has(employee.id)) {
      throw new Error(`Employee with id "${employee.id}" already exists.`);
    }

    if (employee.designation === Designation.CEO && this.hasCEO()) {
      throw new Error("Only one CEO can exist in the organization.");
    }
  }

  private validateEmployeeRelationships(employee: Employee, reportees: string[]): void {
    this.validateRequiredFields(employee);
    this.validateDateOfBirth(employee.dateOfBirth);
    this.validateReportsTo(employee);
    this.validateReportees(employee, reportees);
  }

  private validateRequiredFields(employee: Employee): void {
    if (!employee.id.trim()) {
      throw new Error("Employee id is required.");
    }

    if (!employee.name.trim()) {
      throw new Error("Employee name is required.");
    }

    if (!employee.dateOfBirth.trim()) {
      throw new Error("Employee dateOfBirth is required.");
    }
  }

  private validateDateOfBirth(dateOfBirth: string): void {
    const datePattern: RegExp = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/;

    if (!datePattern.test(dateOfBirth)) {
      throw new Error("dateOfBirth must be in mm/dd/yyyy format.");
    }

    const [month, day, year]: number[] = dateOfBirth.split("/").map((part: string) => Number(part));
    const date: Date = new Date(year, month - 1, day);

    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
      throw new Error("dateOfBirth must be a valid calendar date.");
    }
  }

  private validateReportsTo(employee: Employee): void {
    const expectedManagerDesignation: Designation | null = REPORTING_HIERARCHY[employee.designation];

    if (expectedManagerDesignation === null) {
      if (employee.reportsTo !== null) {
        throw new Error("CEO must not report to anyone.");
      }

      return;
    }

    if (!employee.reportsTo) {
      throw new Error(`${employee.designation} must report to a ${expectedManagerDesignation}.`);
    }

    const manager: Employee | undefined = this.employees.get(employee.reportsTo);

    if (!manager) {
      throw new Error(`reportsTo employee id "${employee.reportsTo}" does not exist.`);
    }

    if (manager.designation !== expectedManagerDesignation) {
      throw new Error(`${employee.designation} must report to a ${expectedManagerDesignation}.`);
    }
  }

  private validateReportees(employee: Employee, reportees: string[]): void {
    const expectedReporteeDesignation: Designation | null = this.getExpectedReporteeDesignation(employee.designation);
    const uniqueReportees: Set<string> = new Set<string>(reportees);

    if (uniqueReportees.size !== reportees.length) {
      throw new Error("Reportees list must not contain duplicate employee ids.");
    }

    if (employee.designation === Designation.Engineer && reportees.length > 0) {
      throw new Error("Engineer cannot have reportees.");
    }

    for (const reporteeId of reportees) {
      const reportee: Employee | undefined = this.employees.get(reporteeId);

      if (!reportee) {
        throw new Error(`Reportee employee id "${reporteeId}" does not exist.`);
      }

      if (reportee.id === employee.id) {
        throw new Error("Employee cannot be their own reportee.");
      }

      if (reportee.designation !== expectedReporteeDesignation) {
        throw new Error(`${employee.designation} can only have ${expectedReporteeDesignation} reportees.`);
      }

      if (reportee.reportsTo !== employee.id) {
        throw new Error(`Reportee "${reporteeId}" must have reportsTo set to "${employee.id}".`);
      }
    }
  }

  private syncSupervisorReportee(employeeId: string, previousReportsTo: string | null, currentReportsTo: string | null): void {
    if (previousReportsTo) {
      const previousManager: Employee | undefined = this.employees.get(previousReportsTo);

      if (previousManager) {
        previousManager.reportees = previousManager.reportees.filter((reporteeId: string) => reporteeId !== employeeId);
      }
    }

    if (currentReportsTo) {
      const currentManager: Employee | undefined = this.employees.get(currentReportsTo);

      if (currentManager && !currentManager.reportees.includes(employeeId)) {
        currentManager.reportees.push(employeeId);
      }
    }
  }

  private removeReporteeFromAllEmployees(employeeId: string): void {
    for (const employee of this.employees.values()) {
      employee.reportees = employee.reportees.filter((reporteeId: string) => reporteeId !== employeeId);
    }
  }

  private createEmployeeByDesignation(input: EmployeeInput): Employee {
    switch (input.designation) {
      case Designation.Engineer:
        return new Engineer({
          id: input.id,
          name: input.name,
          dateOfBirth: input.dateOfBirth,
          reportsTo: input.reportsTo
        });
      case Designation.Lead:
        return new Lead(input);
      case Designation.Manager:
        return new Manager(input);
      case Designation.Director:
        return new Director(input);
      case Designation.CEO:
        return new CEO({
          id: input.id,
          name: input.name,
          dateOfBirth: input.dateOfBirth,
          reportees: input.reportees
        });
      default:
        return this.assertNever(input.designation);
    }
  }

  private getExpectedReporteeDesignation(designation: Designation): Designation | null {
    switch (designation) {
      case Designation.Engineer:
        return null;
      case Designation.Lead:
        return Designation.Engineer;
      case Designation.Manager:
        return Designation.Lead;
      case Designation.Director:
        return Designation.Manager;
      case Designation.CEO:
        return Designation.Director;
      default:
        return this.assertNever(designation);
    }
  }

  private hasCEO(): boolean {
    return Array.from(this.employees.values()).some((employee: Employee) => employee.designation === Designation.CEO);
  }

  private cloneEmployee(employee: Employee): Employee {
    return this.createEmployeeByDesignation({
      id: employee.id,
      name: employee.name,
      dateOfBirth: employee.dateOfBirth,
      designation: employee.designation,
      reportsTo: employee.reportsTo,
      reportees: [...employee.reportees]
    });
  }

  private assertNever(value: never): never {
    throw new Error(`Unsupported designation: ${value}`);
  }
}
