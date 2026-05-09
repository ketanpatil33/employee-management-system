import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EmployeeService } from '../../core/services/employee.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { DeleteConfirmDialogComponent } from '../../shared/delete-confirm-dialog/delete-confirm-dialog.component';
import { Employee } from '../../core/models/employee.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss']
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  loading = false;
  searchQuery = '';
  selectedDepartment = 'All';
  sortColumn: keyof Employee | 'employee' = 'employee';
  sortDirection: 'asc' | 'desc' = 'asc';
  pageSize = 10;
  pageIndex = 0;

  displayedColumns: string[] = [
    'employee',
    'email',
    'department',
    'salary',
    'hireDate',
    'actions'
  ];

  constructor(
    private employeeService: EmployeeService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService
      .getEmployees()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
      next: (data) => {
        this.employees = data;
        this.applyFilter();
      },
      error: () => {
        this.snackBar.open('Failed to load employees', 'Close', {
          duration: 2000
        });
      }
    });
  }

  applyFilter(): void {
    const query = this.searchQuery.trim().toLowerCase();
    const department = this.selectedDepartment;

    this.filteredEmployees = this.employees
      .filter((employee) => department === 'All' || employee.department === department)
      .filter((employee) => {
        if (!query) {
          return true;
        }

        return [
          employee.firstName,
          employee.lastName,
          employee.email,
          employee.position,
          employee.department
        ]
          .join(' ')
          .toLowerCase()
          .includes(query);
      })
      .sort((first, second) => this.compareEmployees(first, second));

    this.pageIndex = 0;
  }

  onSearchChange(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    this.applyFilter();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.applyFilter();
  }

  onDepartmentChange(): void {
    this.applyFilter();
  }

  sortBy(column: keyof Employee | 'employee'): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.applyFilter();
  }

  editEmployee(employee: Employee): void {
    this.router.navigate(['/employees/edit', employee.id]);
  }

  deleteEmployee(employee: Employee): void {
    const dialogRef = this.dialog.open(DeleteConfirmDialogComponent, {
      width: '400px',
      data: { name: `${employee.firstName} ${employee.lastName}` }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result && employee.id) {
        this.performDelete(employee.id);
      }
    });
  }

  performDelete(id: number): void {
    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        this.snackBar.open('Employee deleted successfully!', 'Close', {
          duration: 2000
        });
        this.loadEmployees();
      },
      error: () => {
        this.snackBar.open('Failed to delete employee', 'Close', {
          duration: 2000
        });
      }
    });
  }

  addEmployee(): void {
    this.router.navigate(['/employees/new']);
  }

  get paginatedEmployees(): Employee[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredEmployees.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredEmployees.length / this.pageSize);
  }

  get totalPayroll(): number {
    return this.employees.reduce((total, employee) => total + Number(employee.salary || 0), 0);
  }

  get departmentCount(): number {
    return new Set(this.employees.map((employee) => employee.department)).size;
  }

  get averageSalary(): number {
    return this.employees.length ? this.totalPayroll / this.employees.length : 0;
  }

  get departments(): string[] {
    return ['All', ...Array.from(new Set(this.employees.map((employee) => employee.department))).sort()];
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  getInitials(employee: Employee): string {
    return `${employee.firstName.charAt(0)}${employee.lastName.charAt(0)}`.toUpperCase();
  }

  trackByEmployeeId(index: number, employee: Employee): number {
    return employee.id ?? index;
  }

  getSortIndicator(column: keyof Employee | 'employee'): string {
    if (this.sortColumn !== column) {
      return '';
    }

    return this.sortDirection === 'asc' ? 'Asc' : 'Desc';
  }

  getDepartmentClass(department: string): string {
    return `department-${department.toLowerCase().replace(/\s+/g, '-')}`;
  }

  private compareEmployees(first: Employee, second: Employee): number {
    const firstValue = this.getSortValue(first);
    const secondValue = this.getSortValue(second);
    const direction = this.sortDirection === 'asc' ? 1 : -1;

    if (firstValue < secondValue) {
      return -1 * direction;
    }

    if (firstValue > secondValue) {
      return 1 * direction;
    }

    return 0;
  }

  private getSortValue(employee: Employee): string | number {
    if (this.sortColumn === 'employee') {
      return `${employee.firstName} ${employee.lastName}`.toLowerCase();
    }

    if (this.sortColumn === 'salary') {
      return Number(employee.salary || 0);
    }

    if (this.sortColumn === 'hireDate') {
      return new Date(employee.hireDate).getTime();
    }

    return String(employee[this.sortColumn] || '').toLowerCase();
  }
}
