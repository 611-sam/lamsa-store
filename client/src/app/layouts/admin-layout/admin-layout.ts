import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggle } from '../../components/theme-toggle/theme-toggle';
import { Sidebar } from '../../components/sidebar/sidebar';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, Sidebar, ThemeToggle],
  templateUrl: './admin-layout.html'
})
export class AdminLayout {}
