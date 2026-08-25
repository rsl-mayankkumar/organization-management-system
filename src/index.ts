import { CEO, Director, Engineer, Lead, Manager } from "./models/Employee";
import { OrganizationManagementSystem } from "./services/OrganizationManagementSystem";

function markMockTitle(title: string): void {
  console.log(`\n=== ${title} ===`);
}

function manageMockAction(title: string, action: () => void): void {
  markMockTitle(title);

  try {
    action();
    console.log("Success");
  } catch (error) {
    const message: string = error instanceof Error ? error.message : "Unknown error";
    console.log(`Error: ${message}`);
  }
}

function makeMockOutput(data: unknown): void {
  console.log(JSON.stringify(data, null, 2));
}

function main(): void {
  const organization: OrganizationManagementSystem = new OrganizationManagementSystem();

  manageMockAction("Add CEO", () => {
    organization.addEmployee(new CEO({
      id: "CEO-1",
      name: "Maya Sharma",
      dateOfBirth: "01/10/1975",
      reportees: []
    }));
  });

  manageMockAction("Add Director", () => {
    organization.addEmployee(new Director({
      id: "DIR-1",
      name: "Mohan Rao",
      dateOfBirth: "04/22/1980",
      reportsTo: "CEO-1",
      reportees: []
    }));
  });

  manageMockAction("Add Manager", () => {
    organization.addEmployee(new Manager({
      id: "MGR-1",
      name: "Meera Verma",
      dateOfBirth: "09/18/1986",
      reportsTo: "DIR-1",
      reportees: []
    }));
  });

  manageMockAction("Add Lead", () => {
    organization.addEmployee(new Lead({
      id: "LEAD-1",
      name: "Manav Nair",
      dateOfBirth: "11/03/1990",
      reportsTo: "MGR-1",
      reportees: []
    }));
  });

  manageMockAction("Add Engineer", () => {
    organization.addEmployee(new Engineer({
      id: "ENG-1",
      name: "Mira Menon",
      dateOfBirth: "02/14/1996",
      reportsTo: "LEAD-1"
    }));
  });

  manageMockAction("Retrieve All Employees", () => {
    makeMockOutput(organization.getAllEmployees());
  });

  manageMockAction("Retrieve Employee By ID", () => {
    makeMockOutput(organization.getEmployeeById("ENG-1"));
  });

  manageMockAction("Update Existing Employee", () => {
    organization.updateEmployee("ENG-1", {
      name: "Mira Menon Updated",
      dateOfBirth: "02/15/1996"
    });
    makeMockOutput(organization.getEmployeeById("ENG-1"));
  });

  manageMockAction("Reject Duplicate Employee ID", () => {
    organization.addEmployee(new Engineer({
      id: "ENG-1",
      name: "Milan Duplicate",
      dateOfBirth: "08/08/1998",
      reportsTo: "LEAD-1"
    }));
  });

  manageMockAction("Reject Multiple CEOs", () => {
    organization.addEmployee(new CEO({
      id: "CEO-2",
      name: "Madhav CEO",
      dateOfBirth: "05/05/1970",
      reportees: []
    }));
  });

  manageMockAction("Reject Invalid Reporting Relationship", () => {
    organization.addEmployee(new Engineer({
      id: "ENG-2",
      name: "Manish Wrong Reporting",
      dateOfBirth: "03/09/1997",
      reportsTo: "MGR-1"
    }));
  });

  manageMockAction("Reject Incorrect Date Format", () => {
    organization.addEmployee(new Engineer({
      id: "ENG-3",
      name: "Mahesh Invalid Date",
      dateOfBirth: "1997-03-09",
      reportsTo: "LEAD-1"
    }));
  });

  manageMockAction("Reject Update For Non-existent Employee", () => {
    organization.updateEmployee("UNKNOWN-1", {
      name: "Mohit Missing"
    });
  });

  manageMockAction("Reject Deleting Employee With Reportees", () => {
    organization.deleteEmployee("LEAD-1");
  });

  manageMockAction("Delete Employee Without Reportees", () => {
    organization.deleteEmployee("ENG-1");
    makeMockOutput(organization.getAllEmployees());
  });
}

main();
