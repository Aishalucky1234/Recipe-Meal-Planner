import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FollowingFeed } from './following-feed';

describe('FollowingFeed', () => {
  let component: FollowingFeed;
  let fixture: ComponentFixture<FollowingFeed>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FollowingFeed],
    }).compileComponents();

    fixture = TestBed.createComponent(FollowingFeed);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
