import { jest } from '@jest/globals';

const mockExecute = jest.fn();
jest.mock('@libsql/client', () => ({
  createClient: () => ({
    execute: mockExecute
  })
}));

import '../index.js';

describe('Endpoints de Contacto', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /contactos', () => {
    test('debería obtener todos los contactos correctamente', async () => {
      const contactosEjemplo = [
        { id: 1, nombre: 'Juan Pérez', email: 'juan@email.com', mensaje: 'Hola' },
        { id: 2, nombre: 'Ana García', email: 'ana@email.com', mensaje: 'Mensaje de prueba' }
      ];

      mockExecute.mockResolvedValueOnce({ rows: contactosEjemplo });

      const response = await fetch('http://localhost:8000/contactos');
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual(contactosEjemplo);
      expect(mockExecute).toHaveBeenCalledWith('SELECT * FROM contacto');
    });

    test('debería manejar errores al obtener contactos', async () => {
      mockExecute.mockRejectedValueOnce(new Error('Error de base de datos'));

      const response = await fetch('http://localhost:8000/contactos');
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Error al obtener los contactos' });
    });
  });

  describe('POST /contacto', () => {
    test('debería guardar un contacto correctamente', async () => {
      const nuevoContacto = {
        nombre: 'María López',
        email: 'maria@email.com',
        mensaje: 'Mensaje de prueba'
      };

      mockExecute.mockResolvedValueOnce({});

      const response = await fetch('http://localhost:8000/contacto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(nuevoContacto)
      });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ mensaje: 'Contacto guardado correctamente' });
      expect(mockExecute).toHaveBeenCalledWith(
        'INSERT INTO contacto (nombre, email, mensaje) VALUES (?, ?, ?)',
        [nuevoContacto.nombre, nuevoContacto.email, nuevoContacto.mensaje]
      );
    });

    test('debería rechazar datos incompletos', async () => {
      const contactoIncompleto = {
        nombre: 'María López',
        mensaje: 'Mensaje de prueba'
      };

      const response = await fetch('http://localhost:8000/contacto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contactoIncompleto)
      });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Datos incompletos' });
      expect(mockExecute).not.toHaveBeenCalled();
    });

    test('debería manejar errores al guardar contacto', async () => {
      const nuevoContacto = {
        nombre: 'María López',
        email: 'maria@email.com',
        mensaje: 'Mensaje de prueba'
      };

      mockExecute.mockRejectedValueOnce(new Error('Error de base de datos'));

      const response = await fetch('http://localhost:8000/contacto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(nuevoContacto)
      });
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Error al guardar el contacto' });
    });
  });
});