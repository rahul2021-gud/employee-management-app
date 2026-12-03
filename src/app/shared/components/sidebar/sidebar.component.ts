import { Component, input, output, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside 
      [class.w-64]="isOpen()" 
      [class.w-20]="!isOpen()" 
      class="h-screen sticky top-0 bg-slate-900 text-slate-300 transition-all duration-300 flex flex-col justify-between border-r border-slate-800 z-30 select-none">
      
      <!-- Logo & Brand Header -->
      <div>
        <div class="h-16 flex items-center px-4 gap-3 border-b border-slate-800/80">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 font-extrabold text-xl shrink-0">
            E
          </div>
          @if (isOpen()) {
            <div class="flex flex-col overflow-hidden transition-opacity duration-200">
              <span class="font-bold text-white text-base tracking-tight truncate">EmpPulse Prashant Reviewing</span>
              <span class="text-xs text-indigo-400 font-medium">Enterprise Portal</span>
            </div>
          }
        </div>

        <!-- Navigation Links -->
        <nav class="p-3 space-y-1.5 mt-4">
          <a
            routerLink="/dashboard"
            routerLinkActive="bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
            [routerLinkActiveOptions]="{ exact: true }"
            class="flex items-center gap-3.5 px-3 py-2.5 rounded-xl font-medium text-sm transition-all text-slate-400 hover:text-white hover:bg-slate-800/80 group">
            <svg class="w-5 h-5 shrink-0 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
            </svg>
            @if (isOpen()) {
              <span class="truncate">Executive Dashboard</span>
            }
          </a>

          <a
            routerLink="/employees"
            routerLinkActive="bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
            class="flex items-center gap-3.5 px-3 py-2.5 rounded-xl font-medium text-sm transition-all text-slate-400 hover:text-white hover:bg-slate-800/80 group">
            <svg class="w-5 h-5 shrink-0 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            @if (isOpen()) {
              <span class="truncate">Employee Directory</span>
            }
          </a>
        </nav>
      </div>

      <!-- Bottom User / Toggle Section -->
      <div class="p-3 border-t border-slate-800 space-y-2">
        <button
          (click)="toggleCollapse.emit()"
          type="button"
          class="w-full flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-medium transition-colors cursor-pointer">
          <svg class="w-5 h-5 transition-transform" [class.rotate-180]="!isOpen()" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/>
          </svg>
          @if (isOpen()) {
            <span class="ml-2">Collapse Sidebar</span>
          }
        </button>

        <!-- Current User Profile from JSON via AuthService -->
        <div class="flex items-center gap-3 p-2 rounded-xl bg-slate-800/60 border border-slate-700/50">
          <img
            [src]="authService.currentUser().avatar"
            [alt]="authService.currentUser().name"
            class="w-8 h-8 rounded-full object-cover ring-1 ring-slate-600 shrink-0"
          />
          @if (isOpen()) {
            <div class="flex flex-col truncate">
              <span class="text-xs font-semibold text-white truncate">{{ authService.currentUser().name }}</span>
              <span class="text-[10px] text-indigo-400 font-medium capitalize">{{ authService.currentUser().role }}</span>
            </div>
          }
        </div>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  isOpen = input<boolean>(true);
  toggleCollapse = output<void>();
  readonly authService = inject(AuthService);
}
