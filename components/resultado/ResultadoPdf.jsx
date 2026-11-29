import { Document, Page, Text, Font, StyleSheet } from '@react-pdf/renderer';

Font.register({
  family: 'Literata',
  src: '/fonts/Literata-Medium.ttf',
  fontWeight: 500,
});

const estilos = StyleSheet.create({
  pagina: { padding: 48, fontFamily: 'Helvetica', color: '#1E2027' },
  logo: { fontFamily: 'Literata', fontWeight: 500, fontSize: 18 },
  logoPe: { color: '#8A6516' },
  titulo: {
    fontFamily: 'Literata',
    fontWeight: 500,
    fontSize: 24,
    lineHeight: 1.3,
    marginTop: 24,
  },
  datos: { fontSize: 11, marginTop: 8 },
});

export default function ResultadoPdf({ nombre, fecha }) {
  return (
    <Document>
      <Page size="A4" style={estilos.pagina}>
        <Text style={estilos.logo}>
          Orientame<Text style={estilos.logoPe}>.pe</Text>
        </Text>
        <Text style={estilos.titulo}>
          Estas son las 10 carreras{'\n'}que mejor encajan contigo
        </Text>
        <Text style={estilos.datos}>
          {nombre === '' ? fecha : `${nombre} · ${fecha}`}
        </Text>
      </Page>
    </Document>
  );
}