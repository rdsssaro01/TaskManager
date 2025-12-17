import { Component, Input, OnChanges, SimpleChanges, ElementRef, ViewChild, AfterViewInit } from '@angular/core';

interface ChartData {
    label: string;
    value: number;
    color: string;
    percentage: number;
}

@Component({
    selector: 'app-pie-chart',
    standalone: true,
    template: `
    <div class="relative" [style.width.px]="size" [style.height.px]="size">
      <svg #svgRef [attr.width]="size" [attr.height]="size" [attr.viewBox]="'0 0 ' + size + ' ' + size">
        @for (segment of segments; track segment.label) {
          <path 
            [attr.d]="segment.path" 
            [attr.fill]="segment.color"
            class="transition-all duration-300 hover:opacity-80 cursor-pointer"
            [attr.stroke]="'white'"
            [attr.stroke-width]="2"
          />
        }
      </svg>
      
      <!-- Center hole for donut chart -->
      @if (donut) {
        <div class="absolute inset-0 flex items-center justify-center">
          <div 
            [style.width.px]="size * 0.5" 
            [style.height.px]="size * 0.5" 
            class="bg-white rounded-full flex items-center justify-center shadow-inner">
            <div class="text-center">
              <div class="text-2xl font-bold text-gray-800">{{ total }}</div>
              <div class="text-xs text-gray-500">Total</div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
    styles: [`
    :host {
      display: block;
    }
  `]
})
export class PieChartComponent implements OnChanges, AfterViewInit {
    @Input() data: ChartData[] = [];
    @Input() size = 200;
    @Input() donut = false;

    @ViewChild('svgRef') svgRef!: ElementRef<SVGElement>;

    segments: { path: string; color: string; label: string }[] = [];
    total = 0;

    ngAfterViewInit(): void {
        this.calculateSegments();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['data'] || changes['size']) {
            this.calculateSegments();
        }
    }

    private calculateSegments(): void {
        if (!this.data || this.data.length === 0) {
            this.segments = [];
            this.total = 0;
            return;
        }

        this.total = this.data.reduce((sum, item) => sum + item.value, 0);

        if (this.total === 0) {
            this.segments = [];
            return;
        }

        const cx = this.size / 2;
        const cy = this.size / 2;
        const radius = this.size / 2 - 5;
        const innerRadius = this.donut ? radius * 0.6 : 0;

        let startAngle = -90; // Start from top
        this.segments = [];

        for (const item of this.data) {
            if (item.value === 0) continue;

            const angle = (item.value / this.total) * 360;
            const endAngle = startAngle + angle;

            const path = this.describeArc(cx, cy, radius, innerRadius, startAngle, endAngle);

            this.segments.push({
                path,
                color: item.color,
                label: item.label
            });

            startAngle = endAngle;
        }
    }

    private describeArc(cx: number, cy: number, outerRadius: number, innerRadius: number, startAngle: number, endAngle: number): string {
        const start = this.polarToCartesian(cx, cy, outerRadius, endAngle);
        const end = this.polarToCartesian(cx, cy, outerRadius, startAngle);
        const innerStart = this.polarToCartesian(cx, cy, innerRadius, endAngle);
        const innerEnd = this.polarToCartesian(cx, cy, innerRadius, startAngle);

        const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;

        if (innerRadius === 0) {
            // Pie slice
            return [
                'M', cx, cy,
                'L', end.x, end.y,
                'A', outerRadius, outerRadius, 0, largeArcFlag, 1, start.x, start.y,
                'Z'
            ].join(' ');
        } else {
            // Donut segment
            return [
                'M', end.x, end.y,
                'A', outerRadius, outerRadius, 0, largeArcFlag, 1, start.x, start.y,
                'L', innerStart.x, innerStart.y,
                'A', innerRadius, innerRadius, 0, largeArcFlag, 0, innerEnd.x, innerEnd.y,
                'Z'
            ].join(' ');
        }
    }

    private polarToCartesian(cx: number, cy: number, radius: number, angleInDegrees: number): { x: number; y: number } {
        const angleInRadians = (angleInDegrees * Math.PI) / 180;
        return {
            x: cx + radius * Math.cos(angleInRadians),
            y: cy + radius * Math.sin(angleInRadians)
        };
    }
}
