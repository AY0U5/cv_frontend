import { Component, Input } from '@angular/core';
import {JobSearchService} from "../../shared/services/job-search.service";

@Component({
  selector: 'app-job-carousel',
  templateUrl: './job-carousel.component.html'
})
export class JobCarouselComponent {
  jobs: any[] = [
/*    {
      id: 1,
      title: 'Développeur Full Stack',
      company: 'Smart Service',
      location: 'Paris, France (Hybride)',
      contractType: 'CDI',
      salary: '45k€ - 55k€',
      description: 'Développement d\'une plateforme d\'apprentissage en ligne. Forte expertise requise sur Angular, Spring Boot et la gestion de thèmes dynamiques (Tailwind CSS).',
      postedAt: '2026-09-01T08:00:00Z',
      matchScore: 95,
      tags: ['Angular', 'Spring Boot', 'Tailwind CSS']
    },
    {
      id: 2,
      title: 'Ingénieur Frontend (Angular)',
      company: 'TechFlow Solutions',
      location: '100% Télétravail',
      contractType: 'Freelance',
      salary: '400€ - 500€ / jour',
      description: 'Création d\'interfaces UI/UX fluides avec prise en charge du mode sombre (Dark Mode) et intégration de l\'i18n via ngx-translate.',
      postedAt: '2026-09-02T10:30:00Z',
      matchScore: 88,
      tags: ['Angular', 'TypeScript', 'UI/UX', 'i18n']
    },
    {
      id: 3,
      title: 'Lead Tech Frontend',
      company: 'InnovateTech',
      location: 'Lyon, France (Présentiel)',
      contractType: 'CDI',
      salary: '60k€ - 70k€',
      description: 'Pilotage de l\'équipe frontend, conception de l\'architecture des composants (Split-screen) et optimisation des performances de rendu.',
      postedAt: '2026-08-28T14:15:00Z',
      matchScore: 72,
      tags: ['Management', 'Architecture', 'Performance']
    },
    {
      id: 4,
      title: 'Développeur Web Junior',
      company: 'Digital Start',
      location: 'Bordeaux, France (Hybride)',
      contractType: 'CDD',
      salary: '32k€ - 38k€',
      description: 'Intégration de maquettes responsives et développement de formulaires dynamiques sous Angular 17+.',
      postedAt: '2026-09-03T09:00:00Z',
      matchScore: 65,
      tags: ['HTML/CSS', 'Angular', 'JavaScript']
    }*/
  ];
  isLoadingJobs: boolean = false;

  @Input() set searchContext(context: any) {
    if (context && Object.keys(context).length > 0) {
      this.triggerJobSearch(context);
    }
  }

  constructor(private jobSearchService: JobSearchService) {}

  triggerJobSearch(context: any): void {
    this.isLoadingJobs = true;
    this.jobSearchService.searchJobs({ context, page: 1, page_size: 20, sort: 'relevance' }).subscribe({
      next: (res) => {
        this.isLoadingJobs = false;
        this.jobs = res.results || [];
      },
      error: () => {
        this.isLoadingJobs = false;
      }
    });
  }

  toggleFavorite(job: any): void {
    if (job.is_saved) {
      this.jobSearchService.removeFavorite(job.id).subscribe(() => job.is_saved = false);
    } else {
      this.jobSearchService.saveFavorite(job.id).subscribe(() => job.is_saved = true);
    }
  }

  openApplyModal(job: any): void {
    // Logique modal / Apply
  }
}
