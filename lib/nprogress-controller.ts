// lib/nprogress-controller.ts
import NProgress from 'nprogress';

NProgress.configure({
  showSpinner: false,
  minimum: 0.2,
  easing: 'ease',
  speed: 500,
  trickleSpeed: 200,
});

export const startLoading = () => {
  if (typeof window !== 'undefined') {
    requestAnimationFrame(() => {
      try {
        NProgress.start();
      } catch (error) {
        console.error('NProgress start error:', error);
      }
    });
  }
};

export const stopLoading = () => {
  if (typeof window !== 'undefined') {
    requestAnimationFrame(() => {
      try {
        NProgress.done();
      } catch (error) {
        console.error('NProgress done error:', error);
      }
    });
  }
};
