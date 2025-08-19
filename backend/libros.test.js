import { jest } from '@jest/globals';

const mockExecute = jest.fn();
jest.mock('@libsql/client', () => ({
  createClient: () => ({
    execute: mockExecute
  })
}));

import '../index.js';

describe('Endpoints de Libros', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /libros', () => {
    test('debería obtener todos los libros correctamente', async () => {
      const librosEjemplo = [
        {
          avance: 2275,
          contrato: "1",
          fecha_pub: "1989-06-15 12:00:00",
          id_pub: "0736",
          id_titulo: "PS2091",
          notas: "Carefully researched study of the effects of strong emotions on the body. Metabolic charts included.",
          precio: 11,
          tipo: "psychology",
          titulo: "Is Anger the Enemy?",
          total_ventas: 2045
        },
        {
          avance: 6000,
          contrato: "1",
          fecha_pub: "1990-10-05 12:00:00",
          id_pub: "0736",
          id_titulo: "PS2106",
          notas: "New exercise, meditation, and nutritional techniques that can reduce the shock of daily interactions. Popular audience. Sample menus included, exercise video available separately.",
          precio: 7,
          tipo: "psychology",
          titulo: "Life Without Fear",
          total_ventas: 111
        }
      ];

      mockExecute.mockResolvedValueOnce({ rows: librosEjemplo });

      const response = await fetch('http://localhost:8000/libros');
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual(librosEjemplo);
      expect(mockExecute).toHaveBeenCalledWith('SELECT * FROM titulos');
    });

    test('debería manejar errores al obtener libros', async () => {
      mockExecute.mockRejectedValueOnce(new Error('Error de base de datos'));

      const response = await fetch('http://localhost:8000/libros');
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Error al obtener los libros' });
    });

    test('debería obtener libros por categoría correctamente', async () => {
      const librosPsychology = [
        {
          avance: 2275,
          contrato: "1",
          fecha_pub: "1989-06-15 12:00:00",
          id_pub: "0736",
          id_titulo: "PS2091",
          notas: "Carefully researched study of the effects of strong emotions on the body. Metabolic charts included.",
          precio: 11,
          tipo: "psychology",
          titulo: "Is Anger the Enemy?",
          total_ventas: 2045
        }
      ];

      mockExecute.mockResolvedValueOnce({ rows: librosPsychology });

      const response = await fetch('http://localhost:8000/libros/categoria/psychology');
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual(librosPsychology);
      expect(mockExecute).toHaveBeenCalledWith('SELECT * FROM titulos WHERE tipo = ?', ['psychology']);
    });

    test('debería manejar errores al obtener libros por categoría', async () => {
      mockExecute.mockRejectedValueOnce(new Error('Error de base de datos'));

      const response = await fetch('http://localhost:8000/libros/categoria/psychology');
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Error al obtener los libros por categoría' });
    });
  });
});