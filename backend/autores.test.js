import { jest } from '@jest/globals';

const mockExecute = jest.fn();
jest.mock('@libsql/client', () => ({
  createClient: () => ({
    execute: mockExecute
  })
}));

import '../index.js';

describe('Endpoints de Autores', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /autores', () => {
    test('debería obtener todos los autores correctamente', async () => {
      const autoresEjemplo = [
        {
          id_autor: "172-32-1176",
          nombre: "White",
          apellido: "Johnson",
          telefono: "408-496-7223",
          direccion: "10932 Bigge Rd.",
          ciudad: "Menlo Park",
          estado: "CA",
          codigo_postal: "94025",
          contratado: true
        },
        {
          id_autor: "213-46-8915",
          nombre: "Green",
          apellido: "Marjorie",
          telefono: "415-986-7020",
          direccion: "309 63rd St. #411",
          ciudad: "Oakland",
          estado: "CA",
          codigo_postal: "94618",
          contratado: true
        }
      ];

      mockExecute.mockResolvedValueOnce({ rows: autoresEjemplo });

      const response = await fetch('http://localhost:8000/autores');
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual(autoresEjemplo);
      expect(mockExecute).toHaveBeenCalledWith('SELECT * FROM autores');
    });

    test('debería manejar errores al obtener autores', async () => {
      mockExecute.mockRejectedValueOnce(new Error('Error de base de datos'));

      const response = await fetch('http://localhost:8000/autores');
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Error al obtener los autores' });
    });
  });
});