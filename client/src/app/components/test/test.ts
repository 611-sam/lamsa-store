import { Component, Input, OnChanges, OnInit, DoCheck, AfterContentInit, AfterContentChecked, AfterViewInit, AfterViewChecked, OnDestroy, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-test',
  imports: [],
  templateUrl: './test.html'
})
export class Test implements OnChanges, OnInit, DoCheck, AfterContentInit, AfterContentChecked, AfterViewInit, AfterViewChecked, OnDestroy {
  @Input() data = '';

  constructor() {
    console.log('inside constructor');
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log('changes');
    console.log(changes);
  }

  ngOnInit(): void {
    console.log('Inside on init');
  }

  ngDoCheck(): void {
    console.log('Inside do check');
  }

  ngAfterContentInit(): void {
    console.log('Inside content init');
  }

  ngAfterContentChecked(): void {
    console.log('Inside content check');
  }

  ngAfterViewInit(): void {
    console.log('Inside view init');
  }

  ngAfterViewChecked(): void {
    console.log('Inside view Check');
  }

  ngOnDestroy(): void {
    console.log('Inside destroy');
  }
}
