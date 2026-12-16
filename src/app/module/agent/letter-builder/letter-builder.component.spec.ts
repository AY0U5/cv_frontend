import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';

import { LetterBuilderComponent } from './letter-builder.component';
import { ComponentsModule } from '../../../components/components.module';

describe('LetterBuilderComponent', () => {
  let component: LetterBuilderComponent;
  let fixture: ComponentFixture<LetterBuilderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LetterBuilderComponent],
      imports: [
        FormsModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        RouterTestingModule,
        TranslateModule.forRoot(),
        ComponentsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LetterBuilderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.letterForm.get('cv_profile.name')).toBeTruthy();
    expect(component.letterForm.get('cv_profile.email')).toBeTruthy();
    expect(component.letterForm.get('cv_profile.phone')).toBeTruthy();
  });
});
