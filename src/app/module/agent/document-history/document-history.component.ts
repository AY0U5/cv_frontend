import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { CvStorageService } from '../../../shared/services/cv-storage.service';
import { ThemeService } from '../../../shared/services/theme.service';
import { ToastService } from '../../../shared/services/toast.service';
import { LayoutService } from '../../../shared/services/layout.service';

@Component({
  selector: 'app-document-history',
  templateUrl: './document-history.component.html'
})
export class DocumentHistoryComponent implements OnInit {
  cvs: any[] = [];
  letters: any[] = [];

  isLoading: boolean = true;
  activeTab: 'cvs' | 'letters' = 'cvs';
  searchQuery: string = '';

  pendingDelete: { id: string; type: 'cv' | 'letter'; name: string } | null = null;
  isDeleting: boolean = false;

  constructor(
    private storageService: CvStorageService,
    public themeService: ThemeService,
    private toast: ToastService,
    public layout: LayoutService
  ) {}

  ngOnInit(): void {
    this.loadDocuments();
  }

  loadDocuments(): void {
    this.isLoading = true;
    forkJoin({
      cvs: this.storageService.getCvs(),
      letters: this.storageService.getLetters()
    }).subscribe({
      next: (results) => {
        this.cvs = Array.isArray(results.cvs) ? results.cvs : [];
        this.letters = Array.isArray(results.letters) ? results.letters : [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de chargement:', err);
        this.toast.error('Failed to load documents.');
        this.isLoading = false;
      }
    });
  }

  get filteredCvs(): any[] {
    if (!this.searchQuery.trim()) return this.cvs;
    const q = this.searchQuery.toLowerCase();
    return this.cvs.filter(cv => (cv.filename || '').toLowerCase().includes(q));
  }

  get filteredLetters(): any[] {
    if (!this.searchQuery.trim()) return this.letters;
    const q = this.searchQuery.toLowerCase();
    return this.letters.filter(l => (l.filename || '').toLowerCase().includes(q));
  }

  downloadDocument(id: string, type: 'cv' | 'letter'): void {
    const request = type === 'cv'
      ? this.storageService.getCvDownloadUrl(id)
      : this.storageService.getLetterDownloadUrl(id);

    request.subscribe({
      next: (res) => {
        if (res?.download_url) {
          window.open(res.download_url, '_blank', 'noopener');
        } else {
          this.toast.error('No download URL provided.');
        }
      },
      error: () => this.toast.error('Failed to get download link.')
    });
  }

  promptDelete(doc: any, type: 'cv' | 'letter'): void {
    this.pendingDelete = {
      id: doc.id,
      type,
      name: doc.filename || (type === 'cv' ? 'Resume' : 'Cover Letter')
    };
  }

  cancelDelete(): void {
    if (!this.isDeleting) {
      this.pendingDelete = null;
    }
  }

  confirmDelete(): void {
    if (!this.pendingDelete || this.isDeleting) return;
    this.isDeleting = true;
    const { id, type } = this.pendingDelete;

    const request = type === 'cv'
      ? this.storageService.deleteCv(id)
      : this.storageService.deleteLetter(id);

    request.subscribe({
      next: () => {
        this.isDeleting = false;
        this.pendingDelete = null;
        this.toast.success('Document deleted successfully.');
        this.loadDocuments();
      },
      error: () => {
        this.isDeleting = false;
        this.pendingDelete = null;
        this.toast.error('Failed to delete document.');
      }
    });
  }
}
