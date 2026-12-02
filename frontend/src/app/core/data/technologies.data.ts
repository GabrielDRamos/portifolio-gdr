/**
 * Technology registry: normalized ids used by projects (`technologies`, `primaryTechnologies`)
 * mapped to their display label. Register a new id here once before using it in a project.
 */
export const TECHNOLOGIES = {
  angular: { label: 'Angular' },
  typescript: { label: 'TypeScript' },
  tailwind: { label: 'Tailwind CSS' },
  threejs: { label: 'Three.js' },
  java: { label: 'Java' },
  'spring-boot': { label: 'Spring Boot' },
  postgresql: { label: 'PostgreSQL' },
  kotlin: { label: 'Kotlin' },
  'android-sdk': { label: 'Android SDK' },
  retrofit: { label: 'Retrofit' },
  coroutines: { label: 'Coroutines' },
  nodejs: { label: 'Node.js' },
  express: { label: 'Express' },
  mysql: { label: 'MySQL' },
  javascript: { label: 'JavaScript' },
  'html-css': { label: 'HTML & CSS' },
  'digital-ocean': { label: 'Digital Ocean' },
  php: { label: 'PHP' },
  laravel: { label: 'Laravel' },
  react: { label: 'React' },
  axios: { label: 'Axios' },
  'react-router': { label: 'React Router' },
  'rest-api': { label: 'API REST' },
} as const satisfies Record<string, { label: string }>;

export type TechnologyId = keyof typeof TECHNOLOGIES;

export function technologyLabel(id: TechnologyId): string {
  return TECHNOLOGIES[id].label;
}
