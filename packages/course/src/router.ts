import { createRouter, createWebHashHistory } from 'vue-router'

// Hash history: a SCORM package is served as static files from an LMS path,
// so there is no server to rewrite deep links.
export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'dashboard', component: () => import('./views/DashboardView.vue') },
    { path: '/lesson/:id', name: 'lesson', component: () => import('./views/LessonView.vue'), props: true },
    { path: '/activity/microscope', name: 'microscope', component: () => import('./activities/MicroscopeLab.vue') },
    { path: '/activity/label-cell', name: 'label-cell', component: () => import('./activities/LabelCell.vue') },
    { path: '/activity/quiz', name: 'quiz', component: () => import('./activities/ChapterQuiz.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
