const PDFDocument = require('pdfkit');

function construirPdf({ personas, correo, fechaTexto }) {
  return new Promise((resolver, rechazar) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true });
    const partes = [];
    doc.on('data', (parte) => partes.push(parte));
    doc.on('end', () => resolver(Buffer.concat(partes)));
    doc.on('error', rechazar);

    try {
      const ancho = doc.page.width - 100;

      doc.font('Helvetica-Bold').fontSize(20).text('Reporte de personal', { width: ancho });
      doc.moveDown(0.5);
      doc.font('Helvetica').fontSize(10);
      doc.text(`Generado: ${fechaTexto}`, { width: ancho });
      doc.text(`Solicitado por: ${correo}`, { width: ancho });
      doc.text(`Total de personas: ${personas.length}`, { width: ancho });
      doc.moveDown();

      if (personas.length === 0) {
        doc.fontSize(12).text('No hay personas registradas.', { width: ancho });
      }

      personas.forEach((persona) => {
        if (doc.y > doc.page.height - 170) doc.addPage();
        doc.font('Helvetica-Bold').fontSize(12).text(`${persona.nombre} ${persona.apellido}`, { width: ancho });
        doc.font('Helvetica').fontSize(10);
        doc.text(
          `Fecha de nacimiento: ${persona.fechaNacimiento}   Edad: ${persona.edad} años   Ciudad: ${persona.ciudad}`,
          { width: ancho }
        );

        doc.font('Helvetica-Bold').text('Teléfonos', { width: ancho });
        doc.font('Helvetica');
        if (persona.telefonos.length === 0) doc.text('Sin registros', { indent: 10, width: ancho });
        persona.telefonos.forEach((t) => {
          doc.text(`- ${t.numero} (${t.tipo}) - ${t.activo ? 'Activo' : 'Inactivo'}`, { indent: 10, width: ancho });
        });

        doc.font('Helvetica-Bold').text('Perfiles sociales', { width: ancho });
        doc.font('Helvetica');
        if (persona.perfiles.length === 0) doc.text('Sin registros', { indent: 10, width: ancho });
        persona.perfiles.forEach((p) => {
          doc.text(`- ${p.redSocial}: ${p.urlPerfil}`, { indent: 10, width: ancho });
        });

        doc.moveDown();
      });

      const rango = doc.bufferedPageRange();
      for (let i = 0; i < rango.count; i++) {
        doc.switchToPage(i);
        const margenInferior = doc.page.margins.bottom;
        doc.page.margins.bottom = 0;
        doc.font('Helvetica').fontSize(9).text(`Página ${i + 1} de ${rango.count}`, 50, doc.page.height - 35, {
          width: ancho,
          align: 'center'
        });
        doc.page.margins.bottom = margenInferior;
      }

      doc.end();
    } catch (err) {
      rechazar(err);
    }
  });
}

module.exports = { construirPdf };
