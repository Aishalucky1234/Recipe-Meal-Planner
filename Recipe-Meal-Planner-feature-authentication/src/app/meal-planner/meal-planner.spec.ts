import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MealPlanner } from './meal-planner';

describe('MealPlanner', () => {
  let component: MealPlanner;
  let fixture: ComponentFixture<MealPlanner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MealPlanner],
      imports: [ReactiveFormsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(MealPlanner);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
