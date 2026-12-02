import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DEFAULT_SEO } from '../../core/config/site.config';
import { PortfolioService } from '../../core/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar';
import { SiteFooterComponent } from '../../shared/components/site-footer/site-footer';
import { AboutSectionComponent } from './sections/about';
import { ContactSectionComponent } from './sections/contact';
import { EducationSectionComponent } from './sections/education';
import { ExperienceSectionComponent } from './sections/experience';
import { HeroSectionComponent } from './sections/hero';
import { ProjectsSectionComponent } from './sections/projects';
import { TechnologiesSectionComponent } from './sections/technologies';

@Component({
  selector: 'app-home',
  imports: [
    NavbarComponent,
    SiteFooterComponent,
    HeroSectionComponent,
    ProjectsSectionComponent,
    ExperienceSectionComponent,
    AboutSectionComponent,
    EducationSectionComponent,
    TechnologiesSectionComponent,
    ContactSectionComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-dvh overflow-x-clip bg-canvas text-ink">
      <a
        href="#conteudo"
        class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-3 focus:text-canvas"
      >
        Pular para o conteúdo
      </a>

      <app-navbar [brand]="profile().brand" [brandSuffix]="profile().brandSuffix" [resume]="profile().resume" />

      <!-- Ordem: apresentação + arquitetura → projetos → experiência → sobre e formação → tecnologias → contato -->
      <main id="conteudo" class="mx-auto max-w-6xl px-5 sm:px-8">
        <app-hero-section />
        <app-projects-section />
        <app-experience-section />
        <app-about-section />
        <app-education-section />
        <app-technologies-section />
        <app-contact-section />
      </main>

      <app-site-footer [fullName]="profile().fullName" />
    </div>
  `,
})
export class HomeComponent {
  protected readonly profile = inject(PortfolioService).profile;

  constructor() {
    inject(SeoService).update({ title: DEFAULT_SEO.title, description: DEFAULT_SEO.description, path: '/' });
  }
}
