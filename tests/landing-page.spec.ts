import { test, expect } from '@playwright/test';

test.describe('Landing Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/Arc/);
  });

  test('should display main title "Arc - Room Scanner"', async ({ page }) => {
    const title = page.getByRole('heading', { name: /Arc - Room Scanner/i });
    await expect(title).toBeVisible();
  });

  test('should display subtitle text', async ({ page }) => {
    const subtitle = page.getByText(/Transform your physical spaces into interactive 3D models/i);
    await expect(subtitle).toBeVisible();
  });

  test('should display all three feature cards', async ({ page }) => {
    // Image Capture card
    const imageCard = page.getByText('Image Capture');
    await expect(imageCard).toBeVisible();

    // AI Processing card
    const aiCard = page.getByText('AI Processing');
    await expect(aiCard).toBeVisible();

    // 3D Visualization card
    const visualCard = page.getByText('3D Visualization');
    await expect(visualCard).toBeVisible();
  });

  test('should display feature card descriptions', async ({ page }) => {
    // Check Image Capture description
    const imageCaptureDesc = page.getByText(/Capture your room with a simple photo/i);
    await expect(imageCaptureDesc).toBeVisible();

    // Check AI Processing description
    const aiProcessingDesc = page.getByText(/Advanced machine learning models detect objects/i);
    await expect(aiProcessingDesc).toBeVisible();

    // Check 3D Visualization description
    const visualizationDesc = page.getByText(/View and interact with your room in stunning 3D/i);
    await expect(visualizationDesc).toBeVisible();
  });

  test('should have "Start Scanning" button', async ({ page }) => {
    const scanButton = page.getByRole('link', { name: /Start Scanning/i });
    await expect(scanButton).toBeVisible();
  });

  test('should have "View Gallery" button', async ({ page }) => {
    const galleryButton = page.getByRole('link', { name: /View Gallery/i });
    await expect(galleryButton).toBeVisible();
  });

  test('"Start Scanning" button should navigate to /scanner', async ({ page }) => {
    const scanButton = page.getByRole('link', { name: /Start Scanning/i });
    await scanButton.click();
    await expect(page).toHaveURL('/scanner');
  });

  test('"View Gallery" button should navigate to /gallery', async ({ page }) => {
    const galleryButton = page.getByRole('link', { name: /View Gallery/i });
    await galleryButton.click();
    await expect(page).toHaveURL('/gallery');
  });

  test('should display CTA section', async ({ page }) => {
    const ctaHeading = page.getByText(/Ready to scan your space/i);
    await expect(ctaHeading).toBeVisible();
  });

  test('should display tech stack info', async ({ page }) => {
    const techStack = page.getByText(/Powered by Next.js, Three.js, TensorFlow.js/i);
    await expect(techStack).toBeVisible();
  });

  test('should display feature icons', async ({ page }) => {
    // Check that icons are rendered (by checking their parent containers)
    const featureCards = page.locator('.bg-white.dark\\:bg-slate-800.rounded-lg.p-6');
    await expect(featureCards).toHaveCount(3);
  });

  test('should have no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Filter out known acceptable errors (like WebGL warnings)
    const criticalErrors = errors.filter(
      (error) => !error.includes('WebGL') && !error.includes('THREE')
    );

    expect(criticalErrors).toHaveLength(0);
  });

  test('should be responsive - mobile view', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    const title = page.getByRole('heading', { name: /Arc - Room Scanner/i });
    await expect(title).toBeVisible();

    const scanButton = page.getByRole('link', { name: /Start Scanning/i });
    await expect(scanButton).toBeVisible();
  });

  test('should be responsive - tablet view', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');

    const title = page.getByRole('heading', { name: /Arc - Room Scanner/i });
    await expect(title).toBeVisible();

    const featureCards = page.locator('.bg-white.dark\\:bg-slate-800.rounded-lg.p-6');
    await expect(featureCards).toHaveCount(3);
  });
});
