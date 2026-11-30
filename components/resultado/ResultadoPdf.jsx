import { Document, Page, Text, View, Font, StyleSheet } from '@react-pdf/renderer';

Font.register({
  family: 'Literata',
  src: '/fonts/Literata-Medium.ttf',
  fontWeight: 500,
});

const estilos = StyleSheet.create({
  pagina: { padding: 48, fontFamily: 'Helvetica', color: '#1E2027' },
  logo: { fontFamily: 'Literata', fontWeight: 500, fontSize: 24 },
  logoPe: { color: '#8A6516' },
  titulo: {
    fontFamily: 'Literata',
    fontWeight: 500,
    fontSize: 18,
    lineHeight: 1.3,
    marginTop: 24,
  },
  datos: { fontSize: 11, marginTop: 24 },
  lista: { marginTop: 24 },
  fila: { marginBottom: 14 },
  filaTexto: { flexDirection: 'row', justifyContent: 'space-between' },
  nombreCarrera: { fontSize: 12 },
  porcentaje: { fontSize: 12, fontFamily: 'Helvetica-Bold' },
  pista: { height: 6, marginTop: 5, borderRadius: 3, backgroundColor: '#E3E3E3' },
  relleno: { height: 6, borderRadius: 3, backgroundColor: '#8A6516' },
  cierre: { fontSize: 11, lineHeight: 1.4, marginTop: 20 },
});

export default function ResultadoPdf({ nombre, fecha, carreras }) {
  return (
    <Document>
      <Page size="A4" style={estilos.pagina}>
        <Text style={estilos.logo}>
          Orientame<Text style={estilos.logoPe}>.pe</Text>
        </Text>
        <Text style={estilos.titulo}>
          Estas son las 10 carreras que mejor encajan contigo
        </Text>

        <Text style={estilos.datos}>
          {nombre === '' ? fecha : `${nombre} · ${fecha}`}
        </Text>
        <View style={estilos.lista}>
          {carreras.map((carrera, index) => (
            <View key={carrera.carreraId} style={estilos.fila}>
              <View style={estilos.filaTexto}>
                <Text style={estilos.nombreCarrera}>
                  {index + 1}. {carrera.nombre}
                </Text>
                <Text style={estilos.porcentaje}>{Math.round(carrera.total)}%</Text>
              </View>
              <View style={estilos.pista}>
                <View style={[estilos.relleno, { width: `${carrera.total}%` }]} />
              </View>
            </View>
          ))}
        </View>

        <Text style={estilos.cierre}>
          Usa este resultado como referencia para explorar tus opciones, no como algo
          que debas cumplir al pie de la letra.
        </Text>
      </Page>
    </Document>
  );
}