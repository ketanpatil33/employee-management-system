import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { Employee } from '../models/employee.model';
import { environment } from '../../../environments/environment';

const STORAGE_KEY = 'ems-employees';

const DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: 1,
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+91 98765 43210',
    position: 'Senior Developer',
    department: 'IT',
    salary: 85000,
    hireDate: '2020-01-15'
  },
  {
    id: 2,
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    phone: '+91 98765 43211',
    position: 'Product Manager',
    department: 'Marketing',
    salary: 75000,
    hireDate: '2019-06-20'
  },
  {
    id: 3,
    firstName: 'Bob',
    lastName: 'Johnson',
    email: 'bob.johnson@example.com',
    phone: '+91 98765 43212',
    position: 'HR Manager',
    department: 'HR',
    salary: 65000,
    hireDate: '2018-03-10'
  }
];

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = `${environment.apiUrl}/employees`;

  constructor(private http: HttpClient) {}

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl).pipe(
      tap((employees) => this.saveLocalEmployees(employees)),
      catchError(() => of(this.getLocalEmployees()))
    );
  }

  getEmployee(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => of(this.getLocalEmployees().find((employee) => employee.id === id) as Employee))
    );
  }

  createEmployee(employee: Employee): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, employee).pipe(
      catchError(() => of(this.createLocalEmployee(employee)))
    );
  }

  updateEmployee(id: number, employee: Employee): Observable<Employee> {
    return this.http.put<Employee>(`${this.apiUrl}/${id}`, employee).pipe(
      catchError(() => of(this.updateLocalEmployee(id, employee)))
    );
  }

  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => {
        this.deleteLocalEmployee(id);
        return of(undefined);
      }),
      map(() => undefined)
    );
  }

  private getLocalEmployees(): Employee[] {
    const storedEmployees = localStorage.getItem(STORAGE_KEY);

    if (!storedEmployees) {
      this.saveLocalEmployees(DEFAULT_EMPLOYEES);
      return DEFAULT_EMPLOYEES;
    }

    return JSON.parse(storedEmployees) as Employee[];
  }

  private saveLocalEmployees(employees: Employee[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
  }

  private createLocalEmployee(employee: Employee): Employee {
    const employees = this.getLocalEmployees();
    const nextId = Math.max(0, ...employees.map((item) => item.id ?? 0)) + 1;
    const newEmployee = { ...employee, id: nextId };

    this.saveLocalEmployees([newEmployee, ...employees]);
    return newEmployee;
  }

  private updateLocalEmployee(id: number, employee: Employee): Employee {
    const updatedEmployee = { ...employee, id };
    const employees = this.getLocalEmployees().map((item) =>
      item.id === id ? updatedEmployee : item
    );

    this.saveLocalEmployees(employees);
    return updatedEmployee;
  }

  private deleteLocalEmployee(id: number): void {
    const employees = this.getLocalEmployees().filter((employee) => employee.id !== id);
    this.saveLocalEmployees(employees);
  }
}
