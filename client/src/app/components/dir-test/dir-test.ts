import { Component, signal, viewChild, viewChildren, ElementRef, OnDestroy, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dir-test',
  imports: [FormsModule],
  templateUrl: './dir-test.html'
})
export class DirTest implements AfterViewInit, OnDestroy {
  flag = signal(true);
  mode = signal('pending');
  count = signal(0);
  users = signal([
    { id: 1, name: 'Ali', age: 20 },
    { id: 2, name: 'Sara', age: 25 },
    { id: 3, name: 'Omar', age: 16 }
  ]);
  input = viewChild<ElementRef<HTMLInputElement>>('input');
  items = viewChildren<ElementRef<HTMLInputElement>>('item');

  private timer = setInterval(() => {
    console.log('interval working');
  }, 1000);

  ngAfterViewInit(): void {
    this.input()?.nativeElement.focus();
    console.log(this.items());
  }

  increase() {
    this.count.update(v => v + 1);
  }

  toggle() {
    this.flag.update(v => !v);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
