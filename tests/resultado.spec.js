import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const preguntas = JSON.parse(readFileSync('data/preguntas.json', 'utf-8'));

test.describe('Resultado con el test completo', () => {
  test('muestra un h1 de resultados y 10 carreras en una lista', async ({ page }) => {
    
    const respuestas = Object.fromEntries(
      preguntas.map((p) => [p.id, p.tipo === 'aptitud' ? p.opciones[0] : 3])
    );

    await page.goto('/resultado');
    await page.evaluate(
      (r) => sessionStorage.setItem('respuestas', JSON.stringify(r)),
      respuestas
    );
    await page.reload();
    
    await expect(
      page.getByRole('heading', { level: 1, name: /¡Listo!/ })
    ).toBeVisible();

    await expect(page.locator('ol > li')).toHaveCount(10);
  });
});

test('el ancho de cada barra coincide con su porcentaje', async ({ page }) => {
  const respuestas = Object.fromEntries(
    preguntas.map((p) => [p.id, p.tipo === 'aptitud' ? p.opciones[0] : 3])
  );

  await page.goto('/resultado');
  await page.evaluate(
    (r) => sessionStorage.setItem('respuestas', JSON.stringify(r)),
    respuestas
  );
  await page.reload();
  
  const filas = page.locator('ol > li');
  await expect(filas).toHaveCount(10);

  for (let i = 0; i < 10; i++) {
    const fila = filas.nth(i);
    const textoPorcentaje = await fila.locator('p').nth(1).textContent(); // "84%"
    const porcentaje = parseFloat(textoPorcentaje);                       // 84
    const ancho = await fila.locator('.origin-left').evaluate(
      (el) => parseFloat(el.style.width)                                  // 83.7
    );

    expect(Math.abs(porcentaje - ancho)).toBeLessThanOrEqual(0.5);
  }
});