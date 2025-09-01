import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-spinner',
  templateUrl: './spinner.html',
  standalone: false,
  styleUrls: ['./spinner.scss']
})
export class SpinnerComponent {
  @Input() message: string = 'Loading...';
}
