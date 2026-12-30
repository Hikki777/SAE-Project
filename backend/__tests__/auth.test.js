/**
 * Tests de Autenticación
 * Verifican el flujo de login y protección de rutas
 */

const request = require('supertest');
const bcrypt = require('bcryptjs');
const prisma = require('../prismaClient');

// Importar app sin iniciar el servidor
let app;

beforeAll(async () => {
  // Importar app después de configurar env
  app = require('../server');
  
  // Limpiar base de datos de test
  await prisma.usuario.deleteMany({});
  
  // Crear usuario de prueba
  const hash = await bcrypt.hash('password123', 10);
  await prisma.usuario.create({
    data: {
      email: 'test@test.com',
      hash_pass: hash,
      rol: 'admin',
      activo: true
    }
  });
});

afterAll(async () => {
  // Limpiar y cerrar conexiones
  await prisma.usuario.deleteMany({});
  await prisma.$disconnect();
});

describe('POST /api/auth/login', () => {
  test('debe retornar 400 si faltan credenciales', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({});
    
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('debe retornar 400 con identificador vacío', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        identifier: '',
        password: 'password123'
      });
    
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error', 'Errores de validación');
  });

  test('debe retornar 401 con credenciales incorrectas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        identifier: 'test@test.com',
        password: 'wrong-password'
      });
    
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error', 'Credenciales inválidas');
  });

  test('debe retornar token con credenciales correctas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        identifier: 'test@test.com',
        password: 'password123'
      });
    
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('user');
    expect(res.body.user).toHaveProperty('email', 'test@test.com');
    expect(res.body.user).toHaveProperty('rol', 'admin');
  });

  test('debe publicar el limite de intentos configurado para pruebas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({});
    
    expect(res.headers['ratelimit-limit']).toBe('1000');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  let token;

  beforeAll(async () => {
    // Obtener token válido
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        identifier: 'test@test.com',
        password: 'password123'
      });
    
    token = res.body.accessToken;
  });

  test('debe retornar 401 sin token', async () => {
    const res = await request(app)
      .get('/api/auth/me');
    
    expect(res.status).toBe(401);
  });

  test('debe retornar 401 con token inválido', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer token-invalido');
    
    expect(res.status).toBe(401);
  });

  test('debe retornar perfil de usuario con token válido', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('email', 'test@test.com');
    expect(res.body).toHaveProperty('rol', 'admin');
    expect(res.body).toHaveProperty('activo', true);
  });
});
