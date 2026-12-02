INSERT INTO personal_management.usuario (nombre, apellido, fecha_nacimiento, ciudad) VALUES
('Laura', 'Gómez Ruiz', '1995-03-14', 'Medellín'),
('Andrés', 'Pérez Londoño', '1990-11-02', 'Bogotá'),
('Camila', 'Muñoz Vélez', '2000-07-25', 'Cali'),
('Sebastián', 'Ríos Torres', '1988-01-30', 'Envigado');

INSERT INTO personal_management.telefono (numero, tipo, activo, usuario_id) VALUES
('3001234567', 'Celular', TRUE, 1),
('6044445555', 'Fijo', TRUE, 1),
('3109876543', 'Trabajo', FALSE, 2),
('+573205551234', 'Celular', TRUE, 3);

INSERT INTO personal_management.red_social (nombre) VALUES ('Facebook'), ('Instagram'), ('LinkedIn');

INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil) VALUES
(1, 1, 'https://facebook.com/laura.gomez'),
(3, 1, 'https://linkedin.com/in/laura-gomez'),
(2, 3, 'https://instagram.com/camila.munoz');
