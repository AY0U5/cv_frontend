import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { PLATFORM_ID } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ConversationHistoryComponent } from './conversation-history.component';
import { ConversationStateService } from '../../shared/services/conversation-state.service';
import { SharedIconsModule } from '../../shared/shared-icons.module';
import { environment } from '../../../environments/environments';

describe('ConversationHistoryComponent', () => {
  let component: ConversationHistoryComponent;
  let fixture: ComponentFixture<ConversationHistoryComponent>;
  let convState: ConversationStateService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}api/conversations`;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConversationHistoryComponent],
      imports: [FormsModule, SharedIconsModule, HttpClientTestingModule],
      providers: [
        ConversationStateService,
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ConversationHistoryComponent);
    component = fixture.componentInstance;
    convState = TestBed.inject(ConversationStateService);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    const initReq = httpMock.expectOne(`${baseUrl}?limit=50&offset=0`);
    initReq.flush([
      { id: 'c1', title: 'Chat 1', message_count: 2, updated_at: '2026-12-02T10:00:00Z' },
      { id: 'c2', title: 'Chat 2', message_count: 1, updated_at: '2026-12-01T10:00:00Z' }
    ]);
    httpMock.expectOne(`${baseUrl}/c1/messages?limit=100&offset=0`).flush([]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create ConversationHistoryComponent', () => {
    expect(component).toBeTruthy();
  });

  it('opens Delete All dialog, cancels, and confirms deletion via DELETE API', () => {
    component.openDeleteAllDialog();
    expect(component.showDeleteAllDialog).toBeTrue();

    component.cancelDeleteAll();
    expect(component.showDeleteAllDialog).toBeFalse();

    component.openDeleteAllDialog();
    component.confirmDeleteAll();

    httpMock.expectOne(`${baseUrl}/c1`).flush(null);
    httpMock.expectOne(`${baseUrl}/c2`).flush(null);

    expect(component.showDeleteAllDialog).toBeFalse();
    expect(convState['conversationsSubject'].value.length).toBe(0);
  });
});
