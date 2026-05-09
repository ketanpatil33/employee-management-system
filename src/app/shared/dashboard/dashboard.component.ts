import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { Chart, ChartConfiguration, Plugin, TooltipItem, registerables } from 'chart.js';
import { AuthService } from '../../core/services/auth.service';
import { EmployeeService } from '../../core/services/employee.service';
import { Employee } from '../../core/models/employee.model';

interface DepartmentChartItem {
  department: string;
  count: number;
  percent: number;
  color: string;
}

interface HiringTrendItem {
  label: string;
  count: number;
}

interface ActivityItem {
  title: string;
  description: string;
  tag: string;
}

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('departmentChartCanvas')
  private departmentChartCanvas?: ElementRef<HTMLCanvasElement>;

  @ViewChild('hiringTrendCanvas')
  private hiringTrendCanvas?: ElementRef<HTMLCanvasElement>;

  username = '';
  employees: Employee[] = [];
  departmentChartItems: DepartmentChartItem[] = [];
  hiringTrendItems: HiringTrendItem[] = [];
  hiringTrendWidth = 640;

  private departmentChart?: Chart<'doughnut'>;
  private hiringTrendChart?: Chart<'line'>;
  private viewReady = false;
  private renderHandle?: ReturnType<typeof setTimeout>;

  private readonly preferredDepartments = ['Sales', 'HR', 'IT', 'Marketing'];
  private readonly departmentColorMap: Record<string, string> = {
    Sales: '#0F172A',
    HR: '#14B8A6',
    IT: '#22C55E',
    Marketing: '#F59E0B',
    Finance: '#0EA5E9',
    Operations: '#334155'
  };
  private readonly fallbackColors = ['#06B6D4', '#84CC16', '#F97316', '#8B5CF6', '#EC4899', '#64748B'];

  constructor(
    private authService: AuthService,
    private employeeService: EmployeeService,
    private router: Router,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.username = this.authService.getUser() || 'User';
    this.loadEmployees();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderCharts();
  }

  ngOnDestroy(): void {
    if (this.renderHandle) {
      clearTimeout(this.renderHandle);
    }

    this.destroyCharts();
  }

  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe({
      next: (employees) => {
        this.employees = employees;
        this.updateChartData();
        this.renderCharts();
      }
    });
  }

  get departmentCount(): number {
    return new Set(this.employees.map((employee) => employee.department)).size;
  }

  get totalPayroll(): number {
    return this.employees.reduce((total, employee) => total + Number(employee.salary || 0), 0);
  }

  get averageSalary(): number {
    return this.employees.length ? this.totalPayroll / this.employees.length : 0;
  }

  get highestSalary(): number {
    return Math.max(0, ...this.employees.map((employee) => Number(employee.salary || 0)));
  }

  get latestHiringYear(): string {
    const years = this.employees
      .map((employee) => new Date(employee.hireDate).getFullYear())
      .filter((year) => !Number.isNaN(year));

    return years.length ? String(Math.max(...years)) : 'N/A';
  }

  get payrollMeterWidth(): number {
    if (!this.highestSalary || !this.employees.length) {
      return 0;
    }

    return Math.min(100, Math.round((this.averageSalary / this.highestSalary) * 100));
  }

  private getDepartmentChartItems(): DepartmentChartItem[] {
    const departmentCounts = this.employees.reduce<Record<string, number>>((acc, employee) => {
      acc[employee.department] = (acc[employee.department] || 0) + 1;
      return acc;
    }, {});

    const departments = Object.entries(departmentCounts)
      .sort(([left], [right]) => this.sortDepartments(left, right))
      .map(([department, count]) => department);

    const usedColors = new Set<string>();

    return departments.map((department, index) => {
      const count = departmentCounts[department];
      const color = this.resolveDepartmentColor(department, index, usedColors);

      return {
        department,
        count,
        percent: this.employees.length ? Number(((count / this.employees.length) * 100).toFixed(1)) : 0,
        color
      };
    });
  }

  private getHiringTrendItems(): HiringTrendItem[] {
    const counts = this.employees.reduce<Record<string, number>>((acc, employee) => {
      const year = new Date(employee.hireDate).getFullYear();
      if (!Number.isNaN(year)) {
        acc[String(year)] = (acc[String(year)] || 0) + 1;
      }
      return acc;
    }, {});

    const years = Object.keys(counts).map(Number);

    if (!years.length) {
      return [];
    }

    const startYear = Math.min(...years);
    const endYear = Math.max(...years);
    const trend: HiringTrendItem[] = [];

    for (let year = startYear; year <= endYear; year += 1) {
      trend.push({
        label: String(year),
        count: counts[String(year)] || 0
      });
    }

    return trend;
  }

  get activityItems(): ActivityItem[] {
    return this.employees.slice(0, 5).map((employee) => ({
      title: `${employee.firstName} ${employee.lastName}`,
      description: `${employee.position} joined ${employee.department} on ${this.formatDate(employee.hireDate)}`,
      tag: this.getInitials(employee)
    }));
  }

  addEmployee(): void {
    this.router.navigate(['/employees/new']);
  }

  viewEmployees(): void {
    this.router.navigate(['/employees']);
  }

  getInitials(employee: Employee): string {
    return `${employee.firstName.charAt(0)}${employee.lastName.charAt(0)}`.toUpperCase();
  }

  private renderCharts(): void {
    if (!this.viewReady) {
      return;
    }

    if (this.renderHandle) {
      clearTimeout(this.renderHandle);
    }

    this.renderHandle = setTimeout(() => {
      this.renderHandle = undefined;
      this.ngZone.runOutsideAngular(() => {
        this.renderDepartmentChart();
        this.renderHiringTrendChart();
      });
    });
  }

  private renderDepartmentChart(): void {
    if (!this.departmentChartCanvas) {
      return;
    }

    this.departmentChart?.destroy();
    this.departmentChart = undefined;

    if (!this.departmentChartItems.length) {
      return;
    }

    const centerTextPlugin: Plugin<'doughnut'> = {
      id: 'centerText',
      afterDraw: (chart) => {
        const meta = chart.getDatasetMeta(0);
        const firstArc = meta.data[0];

        if (!firstArc) {
          return;
        }

        const { ctx } = chart;
        const { x, y } = firstArc;

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#0F172A';
        ctx.font = '900 2rem Inter, Arial, sans-serif';
        ctx.fillText(String(this.employees.length), x, y - 10);
        ctx.fillStyle = '#64748B';
        ctx.font = '700 0.8rem Inter, Arial, sans-serif';
        ctx.fillText('Total', x, y + 18);
        ctx.restore();
      }
    };

    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels: this.departmentChartItems.map((item) => item.department),
        datasets: [
          {
            data: this.departmentChartItems.map((item) => item.count),
            backgroundColor: this.departmentChartItems.map((item) => item.color),
            borderColor: '#FFFFFF',
            borderWidth: 6,
            hoverBorderWidth: 6,
            hoverOffset: 10,
            spacing: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        animation: {
          duration: 900,
          easing: 'easeOutCubic'
        },
        layout: {
          padding: 10
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            titleColor: '#FFFFFF',
            bodyColor: '#E2E8F0',
            padding: 12,
            displayColors: true,
            callbacks: {
              label: (context: TooltipItem<'doughnut'>) => {
                const value = Number(context.raw || 0);
                const total = context.dataset.data.reduce((sum, item) => sum + Number(item), 0);
                const percent = total ? ((value / total) * 100).toFixed(1) : '0.0';
                return `${value} employees (${percent}%)`;
              }
            }
          }
        }
      },
      plugins: [centerTextPlugin]
    };

    this.departmentChart = new Chart(this.departmentChartCanvas.nativeElement, config);
  }

  private renderHiringTrendChart(): void {
    if (!this.hiringTrendCanvas) {
      return;
    }

    this.hiringTrendChart?.destroy();
    this.hiringTrendChart = undefined;

    if (!this.hiringTrendItems.length) {
      return;
    }

    const context = this.hiringTrendCanvas.nativeElement.getContext('2d');

    if (!context) {
      return;
    }

    const gradient = context.createLinearGradient(0, 0, 0, 320);
    gradient.addColorStop(0, 'rgba(20, 184, 166, 0.28)');
    gradient.addColorStop(1, 'rgba(20, 184, 166, 0.02)');

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels: this.hiringTrendItems.map((item) => item.label),
        datasets: [
          {
            data: this.hiringTrendItems.map((item) => item.count),
            borderColor: '#14B8A6',
            backgroundColor: gradient,
            fill: true,
            tension: 0.42,
            borderWidth: 3,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#FFFFFF',
            pointBorderColor: '#14B8A6',
            pointBorderWidth: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 1000,
          easing: 'easeOutCubic'
        },
        interaction: {
          intersect: false,
          mode: 'index'
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            titleColor: '#FFFFFF',
            bodyColor: '#E2E8F0',
            padding: 12,
            callbacks: {
              label: (context: TooltipItem<'line'>) => `${context.parsed.y} employees`
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              autoSkip: false,
              maxRotation: 0,
              minRotation: 0,
              color: '#64748B',
              font: {
                size: 12,
                weight: 700
              }
            },
            title: {
              display: true,
              text: 'Hiring Year',
              color: '#475569',
              font: {
                size: 12,
                weight: 700
              }
            }
          },
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
              color: '#64748B',
              font: {
                size: 12,
                weight: 700
              }
            },
            grid: {
              color: 'rgba(148, 163, 184, 0.18)'
            },
            border: {
              display: false
            },
            title: {
              display: true,
              text: 'Employees Hired',
              color: '#475569',
              font: {
                size: 12,
                weight: 700
              }
            }
          }
        }
      }
    };

    this.hiringTrendChart = new Chart(this.hiringTrendCanvas.nativeElement, config);
  }

  private destroyCharts(): void {
    this.departmentChart?.destroy();
    this.hiringTrendChart?.destroy();
  }

  private updateChartData(): void {
    this.departmentChartItems = this.getDepartmentChartItems();
    this.hiringTrendItems = this.getHiringTrendItems();
    this.hiringTrendWidth = Math.max(640, this.hiringTrendItems.length * 112);
  }

  private sortDepartments(left: string, right: string): number {
    const leftIndex = this.preferredDepartments.indexOf(left);
    const rightIndex = this.preferredDepartments.indexOf(right);

    if (leftIndex !== -1 || rightIndex !== -1) {
      if (leftIndex === -1) {
        return 1;
      }

      if (rightIndex === -1) {
        return -1;
      }

      return leftIndex - rightIndex;
    }

    return left.localeCompare(right);
  }

  private resolveDepartmentColor(department: string, index: number, usedColors: Set<string>): string {
    const mappedColor = this.departmentColorMap[department];

    if (mappedColor && !usedColors.has(mappedColor)) {
      usedColors.add(mappedColor);
      return mappedColor;
    }

    const fallbackColor = this.fallbackColors.find((color) => !usedColors.has(color)) ?? this.fallbackColors[index % this.fallbackColors.length];
    usedColors.add(fallbackColor);
    return fallbackColor;
  }

  private formatDate(date: string): string {
    return new Intl.DateTimeFormat('en', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  }
}
