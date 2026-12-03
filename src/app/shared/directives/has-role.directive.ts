import { Directive, inject, TemplateRef, ViewContainerRef, effect, input } from '@angular/core';
import { AuthService, UserRole } from '../../core/services/auth.service';

/**
 * Enterprise Structural Directive for Role-Based Access Control (RBAC)
 * 
 * Usage:
 *  <button *appHasRole="['ADMIN', 'HR']">Edit</button>
 *  <button *appHasRole="'ADMIN'">Delete</button>
 * 
 * Automatically reacts whenever the user's role signal changes in AuthService!
 */
@Directive({
  selector: '[appHasRole]',
  standalone: true,
})
export class HasRoleDirective {
  private authService = inject(AuthService);
  private viewContainer = inject(ViewContainerRef);
  private templateRef = inject(TemplateRef<unknown>);

  // Signal input: accepts single role or array of roles
  appHasRole = input.required<UserRole[] | UserRole>();

  constructor() {
    // Reactive effect: automatically runs whenever appHasRole or authService.currentRole updates
    effect(() => {
      const rawRole = this.appHasRole();
      const allowedRoles: UserRole[] = Array.isArray(rawRole) ? rawRole : [rawRole];
      const currentRole = this.authService.currentRole();

      const hasAccess = allowedRoles.includes(currentRole);

      if (hasAccess) {
        if (this.viewContainer.length === 0) {
          this.viewContainer.createEmbeddedView(this.templateRef);
        }
      } else {
        this.viewContainer.clear(); // Removes element completely from DOM
      }
    });
  }
}
