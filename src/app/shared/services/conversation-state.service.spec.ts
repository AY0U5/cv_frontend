import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ConversationStateService } from './conversation-state.service';
import { environment } from '../../../environments/environments';

describe('ConversationStateService (Database API Persistence)', () => {
  let service: ConversationStateService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}api/conversations`;

  beforeEach(() => {
    spyOn(localStorage, 'getItem').and.returnValue(null);
    spyOn(localStorage, 'setItem');
    spyOn(localStorage, 'removeItem');

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ConversationStateService,
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });

    service = TestBed.inject(ConversationStateService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads conversations from GET /api/conversations and selects the most recent conversation messages', () => {
    service.loadConversations().subscribe();

    const listReq = httpMock.expectOne(`${baseUrl}?limit=50&offset=0`);
    expect(listReq.request.method).toBe('GET');
    listReq.flush([
      { id: 'conv-1', title: 'Backend Python', message_count: 2, created_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-01T10:05:00Z' },
      { id: 'conv-2', title: 'Older chat', message_count: 1, created_at: '2026-11-30T10:00:00Z', updated_at: '2026-11-30T10:00:00Z' }
    ]);

    const msgReq = httpMock.expectOne(`${baseUrl}/conv-1/messages?limit=100&offset=0`);
    expect(msgReq.request.method).toBe('GET');
    msgReq.flush([
      { id: 'm-1', role: 'user', content: 'Find Python jobs', created_at: '2026-12-01T10:00:00Z' },
      { id: 'm-2', role: 'assistant', content: 'Here are 3 jobs.', created_at: '2026-12-01T10:05:00Z' }
    ]);

    let active: any = null;
    service.activeConversation$.subscribe(c => active = c);
    expect(active?.id).toBe('conv-1');
    expect(active?.messages.length).toBe(2);
    expect(active?.messages[1].content).toBe('Here are 3 jobs.');
  });

  it('creates a conversation and sends a message via POST /api/conversations/{id}/messages', () => {
    let responsePayload: any = null;
    service.sendMessage('Je cherche un poste Data Engineer').subscribe(res => responsePayload = res);

    const createReq = httpMock.expectOne(baseUrl);
    expect(createReq.request.method).toBe('POST');
    createReq.flush({
      id: 'conv-new',
      title: 'Je cherche un poste Data Engineer',
      message_count: 0,
      created_at: '2026-12-09T10:00:00Z',
      updated_at: '2026-12-09T10:00:00Z'
    });

    const sendReq = httpMock.expectOne(`${baseUrl}/conv-new/messages`);
    expect(sendReq.request.method).toBe('POST');
    expect(sendReq.request.body).toEqual({ content: 'Je cherche un poste Data Engineer' });
    sendReq.flush({
      conversation_id: 'conv-new',
      user_message: { id: 'u1', role: 'user', content: 'Je cherche un poste Data Engineer', created_at: '2026-12-09T10:00:01Z' },
      assistant_message: { id: 'a1', role: 'assistant', content: 'Voici 2 offres.', created_at: '2026-12-09T10:00:02Z' },
      jobs_found: [{ job_offer_id: 'job-1', title: 'Data Engineer', company: 'Acme' }],
      recommended_actions: [],
      applications: [],
      pending_confirmation: null,
      document: null
    });

    expect(responsePayload?.jobs_found?.length).toBe(1);

    let active: any = null;
    service.activeConversation$.subscribe(c => active = c);
    expect(active?.messages.length).toBe(2);
    expect(active?.messages[1].jobs_found?.length).toBe(1);
  });

  it('deletes a conversation via DELETE /api/conversations/{id}', () => {
    service.loadConversations().subscribe();
    httpMock.expectOne(`${baseUrl}?limit=50&offset=0`).flush([
      { id: 'conv-1', title: 'One', message_count: 0, updated_at: '2026-12-02T10:00:00Z' },
      { id: 'conv-2', title: 'Two', message_count: 0, updated_at: '2026-12-01T10:00:00Z' }
    ]);
    httpMock.expectOne(`${baseUrl}/conv-1/messages?limit=100&offset=0`).flush([]);

    service.deleteConversation('conv-1').subscribe();
    const delReq = httpMock.expectOne(`${baseUrl}/conv-1`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);

    httpMock.expectOne(`${baseUrl}/conv-2/messages?limit=100&offset=0`).flush([]);

    let activeId: string | null = null;
    service.activeConversationId$.subscribe(id => activeId = id);
    expect(activeId).toBe('conv-2');
  });
});
