export function nombreDeArchivo(nombre, fechaIso) {
  const parteNombre = nombre
    .normalize('NFD')
    .replace(/\s+/g, '-')
    .replace(/[^A-Za-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return parteNombre === ''
    ? `Orientame-resultado-${fechaIso}.pdf`
    : `Orientame-resultado-${parteNombre}-${fechaIso}.pdf`;
}