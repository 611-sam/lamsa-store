import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.html'
})
export class Contact {
  name = signal('');
  email = signal('');
  message = signal('');

  // There is no mailbox behind the site yet, so the form opens the visitor's own
  // mail app with everything filled in. Nothing is stored or silently dropped.
  send() {
    if (!this.name().trim() || !this.message().trim()) {
      toast.error('Please add your name and a message');
      return;
    }
    const subject = encodeURIComponent(`Message from ${this.name().trim()}`);
    const body = encodeURIComponent(`${this.message().trim()}\n\n- ${this.name().trim()} ${this.email().trim()}`);
    window.location.href = `mailto:hello@lamsa.store?subject=${subject}&body=${body}`;
    toast.success('Opening your mail app');
  }
}
