import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FollowingFeed } from './following-feed';
import { AppModule } from '../../app-module';

describe('FollowingFeed', () => {
  let component: FollowingFeed;
  let fixture: ComponentFixture<FollowingFeed>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppModule],
    }).compileComponents();

    fixture = TestBed.createComponent(FollowingFeed);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
