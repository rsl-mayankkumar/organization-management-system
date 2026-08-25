import { Designation } from "./Designation";

export interface EmployeeInput {
  id: string;
  name: string;
  dateOfBirth: string;
  designation: Designation;
  reportsTo: string | null;
  reportees?: string[];
}

export abstract class Employee {
  public readonly id: string;
  public name: string;
  public dateOfBirth: string;
  public readonly designation: Designation;
  public reportsTo: string | null;
  public reportees: string[];

  protected constructor(input: EmployeeInput) {
    this.id = input.id;
    this.name = input.name;
    this.dateOfBirth = input.dateOfBirth;
    this.designation = input.designation;
    this.reportsTo = input.reportsTo;
    this.reportees = input.reportees ?? [];
  }
}

export class Engineer extends Employee {
  public constructor(input: Omit<EmployeeInput, "designation" | "reportees">) {
    super({
      ...input,
      designation: Designation.Engineer,
      reportees: []
    });
  }
}

export class Lead extends Employee {
  public constructor(input: Omit<EmployeeInput, "designation">) {
    super({
      ...input,
      designation: Designation.Lead
    });
  }
}

export class Manager extends Employee {
  public constructor(input: Omit<EmployeeInput, "designation">) {
    super({
      ...input,
      designation: Designation.Manager
    });
  }
}

export class Director extends Employee {
  public constructor(input: Omit<EmployeeInput, "designation">) {
    super({
      ...input,
      designation: Designation.Director
    });
  }
}

export class CEO extends Employee {
  public constructor(input: Omit<EmployeeInput, "designation" | "reportsTo">) {
    super({
      ...input,
      designation: Designation.CEO,
      reportsTo: null
    });
  }
}
