import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeService } from '../../core/services/employee.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Employee } from '../../core/models/employee.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-employee-form',
  templateUrl: './employee-form.component.html',
  styleUrls: ['./employee-form.component.scss']
})
export class EmployeeFormComponent implements OnInit {
  employeeForm!: FormGroup;
  loading = false;
  isEditMode = false;
  employeeId: number | null = null;

  departments = ['IT', 'HR', 'Finance', 'Marketing', 'Operations', 'Sales'];

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.route.params.subscribe((params) => {
      if (params['id']) {
        const id = Number(params['id']);
        if (!Number.isNaN(id)) {
          this.isEditMode = true;
          this.employeeId = id;
          this.loadEmployee(id);
        }
      }
    });
  }

  initForm(): void {
    this.employeeForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      position: ['', [Validators.required, Validators.minLength(2)]],
      department: ['', Validators.required],
      salary: ['', [Validators.required, Validators.min(0)]],
      hireDate: ['', Validators.required]
    });
  }

  loadEmployee(id: number): void {
    this.loading = true;
    this.employeeService
      .getEmployee(id)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
      next: (employee) => {
        this.employeeForm.patchValue(employee);
      },
      error: () => {
        this.snackBar.open('Failed to load employee', 'Close', {
          duration: 2000
        });
      }
    });
  }

  onSubmit(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.employeeForm.value as Employee;

    if (this.isEditMode && this.employeeId) {
      this.employeeService
        .updateEmployee(this.employeeId, formValue)
        .pipe(finalize(() => (this.loading = false)))
        .subscribe({
        next: () => {
          this.snackBar.open('Employee updated successfully!', 'Close', {
            duration: 2000
          });
          this.router.navigate(['/employees']);
        },
        error: () => {
          this.snackBar.open('Failed to update employee', 'Close', {
            duration: 2000
          });
        }
      });
    } else {
      this.employeeService
        .createEmployee(formValue)
        .pipe(finalize(() => (this.loading = false)))
        .subscribe({
        next: () => {
          this.snackBar.open('Employee created successfully!', 'Close', {
            duration: 2000
          });
          this.router.navigate(['/employees']);
        },
        error: () => {
          this.snackBar.open('Failed to create employee', 'Close', {
            duration: 2000
          });
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/employees']);
  }
}
