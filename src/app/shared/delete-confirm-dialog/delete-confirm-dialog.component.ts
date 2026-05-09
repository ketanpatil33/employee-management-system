import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-delete-confirm-dialog',
  template: `
    <div class="dialog-icon">
      !
    </div>
    <h2 mat-dialog-title>Delete Employee</h2>
    <mat-dialog-content>
      <p>Are you sure you want to delete <strong>{{ data.name }}</strong>?</p>
      <span>This action cannot be undone.</span>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="warn" [mat-dialog-close]="true">
        Delete
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      :host {
        display: block;
        padding-top: 8px;
      }

      .dialog-icon {
        width: 52px;
        height: 52px;
        display: grid;
        place-items: center;
        margin: 0 auto 8px;
        border-radius: 8px;
        color: #FFFFFF;
        background: #0F172A;
      }

      .dialog-icon {
        font-size: 24px;
        font-weight: 900;
      }

      h2 {
        text-align: center;
        color: var(--text);
        font-weight: 900;
      }

      p {
        margin: 8px 0 6px;
        text-align: center;
        color: var(--text);
      }

      strong {
        color: #0F172A;
      }

      span {
        display: block;
        text-align: center;
        color: var(--muted);
        font-size: 13px;
      }

      mat-dialog-actions {
        padding-top: 18px;
      }

      button {
        font-weight: 800;
      }
    `
  ]
})
export class DeleteConfirmDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: { name: string }) {}
}
