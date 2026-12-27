import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const preguntas = JSON.parse(readFileSync('data/preguntas.json', 'utf-8'));

test.describe('Resultado con el test completo (77 respuestas)', () => {  
  test.beforeEach(async ({ page }) => {
    const respuestas = Object.fromEntries(
      preguntas.map((p) => [p.id, p.tipo === 'aptitud' ? p.opciones[0] : 3])
    );

    await page.goto('/resultado');
    await page.evaluate(
      (r) => sessionStorage.setItem('respuestas', JSON.stringify(r)),
      respuestas
    );
    await page.reload();
  });

  test('muestra un h1 de resultados y 10 carreras en una lista', async ({ page }) => {
    
    await expect(
      page.getByRole('heading', { level: 1, name: /¡Listo!/ })
    ).toBeVisible();

    await expect(page.locator('ol > li')).toHaveCount(10);
  });

  test('el ancho de cada barra coincide con su porcentaje', async ({ page }) => {
    const filas = page.locator('ol > li');
    await expect(filas).toHaveCount(10);

    for (let i = 0; i < 10; i++) {
      const fila = filas.nth(i);
      const textoPorcentaje = await fila.locator('p').nth(1).textContent();
      const porcentaje = parseFloat(textoPorcentaje);
      const ancho = await fila
        .locator('.origin-left')
        .evaluate((el) => parseFloat(el.style.width));

      expect(
        Math.abs(porcentaje - ancho),
        `Fila ${i + 1}: el texto dice ${porcentaje}% y la barra mide ${ancho}%`
      ).toBeLessThanOrEqual(0.5);
    }
  });

  test('el h1 de resultados aparece con la animación "aparecer"', async ({ page }) => {
    const titulo = page.getByRole('heading', { level: 1, name: /¡Listo!/ });

    await expect(titulo).toBeVisible();

    await expect(titulo).toHaveCSS('animation-name', 'aparecer');
  });

  test('sin reduce, las filas suben (animation-name subir)', async ({ page }) => {
    const filas = page.locator('ol > li');

    await expect(filas).toHaveCount(10);

    await expect(filas.nth(0)).toHaveCSS('animation-name', 'subir');
    await expect(filas.nth(9)).toHaveCSS('animation-name', 'subir');
  });

  test('sin reducir movimiento, la barra de la fila 1 usa la animación crecer', async ({ page }) => {
    const barra = page.locator('.origin-left').nth(0);
    await expect(barra).toHaveCSS('animation-name', 'crecer');
  });

  test('el retraso de las barras 1 y 2 sigue index * paso + duración de la fila', async ({ page }) => {
    const barras = page.locator('.origin-left');
    await expect(barras.nth(0)).toHaveCSS('animation-delay', '0.28s');
    await expect(barras.nth(1)).toHaveCSS('animation-delay', '0.53s');
  });

  test('el retraso de las filas 1 y 10 sigue index * paso', async ({ page }) => {
    const filas = page.locator('ol > li');
    await expect(filas.nth(0)).toHaveCSS('animation-delay', '0s');
    await expect(filas.nth(9)).toHaveCSS('animation-delay', '2.25s');
  });

  test('el diálogo del nombre no tiene animación', async ({ page }) => {
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();
    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    await expect(dialogo).toHaveCSS('animation-name', 'none');
  });

  test('el diálogo de reiniciar no tiene animación', async ({ page }) => {
    await page.getByRole('button', { name: 'Reiniciar test' }).click();
    const dialogo = page.getByRole('dialog', { name: '¿Quieres reiniciar el test?' });
    await expect(dialogo).toHaveCSS('animation-name', 'none');
  });

  test('"Guardar en PDF" abre el diálogo y el foco cae en el campo del nombre', async ({ page }) => {
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();

    await expect(
      page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' })
    ).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Tu nombre' })).toBeFocused();
  });

  test('Escape cierra el diálogo del nombre y el foco vuelve a "Guardar en PDF"', async ({ page }) => {
    const boton = page.getByRole('button', { name: 'Guardar en PDF' });
    await boton.click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    await expect(dialogo).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(dialogo).toBeHidden();
    await expect(boton).toBeFocused();
  });

  test('Cancelar cierra el diálogo del nombre y el foco vuelve a "Guardar en PDF"', async ({ page }) => {
    const boton = page.getByRole('button', { name: 'Guardar en PDF' });
    await boton.click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    await expect(dialogo).toBeVisible();

    await dialogo.getByRole('button', { name: 'Cancelar' }).click();

    await expect(dialogo).toBeHidden();
    await expect(boton).toBeFocused();
  });

  test('Un nombre con caracteres no permitidos muestra el error y deja el foco en el campo', async ({ page }) => {
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    const campo = dialogo.getByRole('textbox', { name: 'Tu nombre' });

    await campo.fill('Ana123');
    await dialogo.getByRole('button', { name: 'Descargar PDF' }).click();

    await expect(dialogo.locator('p[role="alert"]')).toHaveText(/Estás usando caracteres no permitidos/);
    await expect(campo).toHaveAttribute('aria-invalid', 'true');
    await expect(campo).toBeFocused();
  });

  test('El error del nombre desaparece al escribir', async ({ page }) => {
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    const campo = dialogo.getByRole('textbox', { name: 'Tu nombre' });
    const alerta = dialogo.locator('p[role="alert"]');

    await campo.fill('Ana123');
    await dialogo.getByRole('button', { name: 'Descargar PDF' }).click();
    await expect(alerta).toBeVisible();

    await campo.fill('Ana');
    await expect(alerta).toHaveCount(0);
  });

  test('El error del nombre no sobrevive a cerrar y reabrir el diálogo', async ({ page }) => {
    const abrir = page.getByRole('button', { name: 'Guardar en PDF' });
    await abrir.click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    const campo = dialogo.getByRole('textbox', { name: 'Tu nombre' });
    const alerta = dialogo.locator('p[role="alert"]');

    await campo.fill('Ana123');
    await dialogo.getByRole('button', { name: 'Descargar PDF' }).click();
    await expect(alerta).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialogo).toBeHidden();

    await abrir.click();
    await expect(dialogo).toBeVisible();
    await expect(alerta).toHaveCount(0);
    await expect(campo).toHaveValue('');
  });

  test('Cancelar no envía el formulario del nombre', async ({ page }) => {
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    const cancelar = dialogo.getByRole('button', { name: 'Cancelar' });

    await expect(cancelar).toHaveAttribute('type', 'button');
  });

  test('Descargar sin nombre baja un PDF sin segmento de nombre en el archivo', async ({ page }) => {
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });

    const descargaPendiente = page.waitForEvent('download');
    await dialogo.getByRole('button', { name: 'Descargar PDF' }).click();
    const descarga = await descargaPendiente;

    expect(descarga.suggestedFilename()).toMatch(/^Orientame-resultado-\d{4}-\d{2}-\d{2}\.pdf$/);
  });

  test('Descargar con nombre baja un PDF con el nombre limpio en el archivo', async ({ page }) => {
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    await dialogo.getByRole('textbox', { name: 'Tu nombre' }).fill('María Ñañez');

    const descargaPendiente = page.waitForEvent('download');
    await dialogo.getByRole('button', { name: 'Descargar PDF' }).click();
    const descarga = await descargaPendiente;

    expect(descarga.suggestedFilename()).toMatch(/^Orientame-resultado-Maria-Nanez-\d{4}-\d{2}-\d{2}\.pdf$/);
  });

  test('Doble clic en "Descargar PDF" baja un solo archivo', async ({ page }) => {
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });

    let descargas = 0;
    page.on('download', () => {
      descargas += 1;
    });

    await dialogo.getByRole('button', { name: 'Descargar PDF' }).dblclick();
    await expect(dialogo).toBeHidden();
    await page.waitForTimeout(1000);

    expect(descargas).toBe(1);
  });

  test('Sin conexión, "Descargar PDF" muestra el error y deja el diálogo abierto', async ({ page, context }) => {
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    const boton = dialogo.getByRole('button', { name: 'Descargar PDF' });

    await context.setOffline(true);
    await boton.click();

    await expect(dialogo.locator('p[role="alert"]')).toHaveText(/No se pudo generar tu PDF/);
    await expect(dialogo).toBeVisible();
    await expect(boton).toHaveText('Descargar PDF');
  });

  test('Las dos listas de /resultado llevan role="list"', async ({ page }) => {
    const carreras = page.locator('ol');
    await expect(carreras).toHaveCount(1);
    await expect(carreras).toHaveAttribute('role', 'list');

    const consejos = page.locator('ul');
    await expect(consejos).toHaveCount(1);
    await expect(consejos).toHaveAttribute('role', 'list');
  });

  test('A 320 px el diálogo del nombre no desborda en horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByRole('button', { name: 'Guardar en PDF' }).click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres poner tu nombre en el documento PDF?' });
    await expect(dialogo).toBeVisible();

    const desborde = await dialogo.evaluate((d) => d.scrollWidth - d.clientWidth);
    expect(desborde).toBe(0);
  });

  test('A 320 px el diálogo de reiniciar no desborda en horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByRole('button', { name: 'Reiniciar test' }).click();

    const dialogo = page.getByRole('dialog', { name: '¿Quieres reiniciar el test?' });
    await expect(dialogo).toBeVisible();

    const desborde = await dialogo.evaluate((d) => d.scrollWidth - d.clientWidth);
    expect(desborde).toBe(0);
  });

  test('En alto contraste, "Guardar en PDF" oculta el relleno y conserva su borde', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });

    const boton = page.getByRole('button', { name: 'Guardar en PDF' });
    await expect(boton).toBeVisible();

    await expect(boton).toHaveCSS('border-top-width', '2px');
    const displayBefore = await boton.evaluate(
      (el) => getComputedStyle(el, '::before').display
    );
    expect(displayBefore).toBe('none');
  });
});

test.describe('Resultado con "reducir movimiento" activado', () => {
  test.beforeEach(async ({ page }) => {
    
    await page.emulateMedia({ reducedMotion: 'reduce' });

    const respuestas = Object.fromEntries(
      preguntas.map((p) => [p.id, p.tipo === 'aptitud' ? p.opciones[0] : 3])
    );
    await page.goto('/resultado');
    await page.evaluate(
      (r) => sessionStorage.setItem('respuestas', JSON.stringify(r)),
      respuestas
    );
    await page.reload();
  });

  test('con reduce, las filas solo hacen fade (animation-name aparecer)', async ({ page }) => {
    const filas = page.locator('ol > li');
    
    await expect(filas).toHaveCount(10);

    await expect(filas.nth(0)).toHaveCSS('animation-name', 'aparecer');
    await expect(filas.nth(9)).toHaveCSS('animation-name', 'aparecer');
  });

  test('con reducir movimiento, la barra de la fila 1 no tiene animación', async ({ page }) => {
    const barra = page.locator('.origin-left').nth(0);
    await expect(barra).toHaveCSS('animation-name', 'none');
  });
});

test.describe('Resultado con 30 respuestas', () => {
  test.beforeEach(async ({ page }) => {
    const respuestas = Object.fromEntries(
      preguntas.slice(0,30).map((p) => [p.id, p.tipo === 'aptitud' ? p.opciones[0] : 3])
    );

    await page.goto('/resultado');
    await page.evaluate(
      (r) => sessionStorage.setItem('respuestas', JSON.stringify(r)),
      respuestas
    );
    await page.reload();
  });

  test('muestra Falta completar la pregunta N° 31 y lleva a esa pregunta', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: /Falta completar la pregunta N°\s31$/ })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Ir al test' }).click();

    await expect(page).toHaveURL(/\/test$/);
    await expect(page.getByText(/Etapa 2 de 5/)).toBeVisible();
    await expect(page.getByText('Pregunta 6 de 18')).toBeVisible();
  });  
});

test.describe('Resultado sin respuestas y con un índice viejo guardado', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/resultado');
    await page.evaluate(() => sessionStorage.setItem('indice', JSON.stringify(40)));
    await page.reload();
  });

  test('muestra Falta completar la pregunta N° 1 y lleva a la intro del test', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: /Falta completar la pregunta N°\s1$/ })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Ir al test' }).click();

    await expect(page).toHaveURL(/\/test$/);
    await expect(page.getByRole('heading', { name: /Nuevo bloque/ })).toBeVisible();
  });
});

test.describe('Títulos por ruta', () => {
  test('cada ruta tiene su propio título', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Orientame.pe — Encuentra tu carrera compatible');

    await page.goto('/test');
    await expect(page).toHaveTitle('Test vocacional — Orientame.pe');

    await page.goto('/resultado');
    await expect(page).toHaveTitle('Tus resultados — Orientame.pe');
  });
});