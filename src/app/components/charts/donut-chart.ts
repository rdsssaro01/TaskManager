import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

interface DonutData {
    label: string;
    value: number;
    color: string;
    percentage: number;
}

@Component({
    selector: 'app-donut-chart',
    standalone: true,
    template: `
    <div class="relative" [style.width.px]="size" [style.height.px]="size">
      <svg [attr.width]="size" [attr.height]="size" [attr.viewBox]="'0 0 ' + size + ' ' + size">
        <!-- Background circle -->
        <circle 
          [attr.cx]="size / 2" 
          [attr.cy]="size / 2" 
          [attr.r]="radius"
          fill="none"
          stroke="#f1f5f9"
          [attr.stroke-width]="strokeWidth"
        />
        
        <!-- Progress rings -->
        @for (ring of rings; track ring.label; let i = $index) {
          <circle 
            [attr.cx]="size / 2" 
            [attr.cy]="size / 2" 
            [attr.r]="getRadiusForRing(i)"
            fill="none"
            [attr.stroke]="ring.color"
            [attr.stroke-width]="ringStrokeWidth"
            [attr.stroke-dasharray]="ring.dashArray"
            [attr.stroke-dashoffset]="ring.dashOffset"
            stroke-linecap="round"
            [style.transform]="'rotate(-90deg)'"
            [style.transform-origin]="'center'"
            class="transition-all duration-500"
          />
        }
      </svg>
      
      <!-- Center content -->
      <div class="absolute inset-0 flex items-center justify-center">
        <div class="text-center">
          <ng-content></ng-content>
        </div>
      </div>
    </div>
  `,
    styles: [`
    :host {
      display: block;
    }
  `]
})
export class DonutChartComponent implements OnChanges {
    @Input() data: DonutData[] = [];
    @Input() size = 200;
    @Input() strokeWidth = 30;
    @Input() ringStrokeWidth = 8;
    @Input() ringGap = 12;

    rings: { label: string; color: string; dashArray: string; dashOffset: number }[] = [];
    radius = 0;

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['data'] || changes['size']) {
            this.calculateRings();
        }
    }

    private calculateRings(): void {
        this.radius = (this.size - this.strokeWidth) / 2;

        if (!this.data || this.data.length === 0) {
            this.rings = [];
            return;
        }

        this.rings = this.data.map((item, index) => {
            const ringRadius = this.getRadiusForRing(index);
            const circumference = 2 * Math.PI * ringRadius;
            const progress = item.percentage / 100;
            const dashArray = `${circumference * progress} ${circumference}`;
            const dashOffset = 0;

            return {
                label: item.label,
                color: item.color,
                dashArray,
                dashOffset
            };
        });
    }

    getRadiusForRing(index: number): number {
        const baseRadius = this.radius - this.strokeWidth / 2;
        return baseRadius - (index * this.ringGap);
    }
}
